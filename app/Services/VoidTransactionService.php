<?php

namespace App\Services;

use App\Enums\PaymentMethod;
use App\Enums\ShiftStatus;
use App\Enums\StockMovementType;
use App\Enums\TransactionStatus;
use App\Models\CashierShift;
use App\Models\Product;
use App\Models\StockMovement;
use App\Models\Transaction;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

class VoidTransactionService
{
    /**
     * Pembatalan nota (status = void), wajib void_reason, dan pengembalian stok otomatis
     * (void_return) dengan lockForUpdate() dalam DB::transaction().
     */
    public function void(int $transactionId, string $voidReason, int $voidedByUserId): Transaction
    {
        return DB::transaction(function () use ($transactionId, $voidReason, $voidedByUserId) {
            $transaction = Transaction::query()
                ->with('items')
                ->where('id', $transactionId)
                ->lockForUpdate()
                ->firstOrFail();

            if ($transaction->status !== TransactionStatus::PAID) {
                throw ValidationException::withMessages([
                    'void_reason' => 'Transaksi ini sudah berstatus VOID.',
                ]);
            }

            $cleanReason = trim($voidReason);

            $transaction->update([
                'status' => TransactionStatus::VOID,
                'void_reason' => $cleanReason,
                'voided_by' => $voidedByUserId,
                'voided_at' => now(),
            ]);

            // Kembalikan stok seluruh item bertipe product secara terurut untuk mencegah deadlock
            $productItems = $transaction->items
                ->where('item_type', 'product')
                ->sortBy('item_id')
                ->values();

            foreach ($productItems as $item) {
                $product = Product::withTrashed()
                    ->where('id', $item->item_id)
                    ->lockForUpdate()
                    ->first();

                if (! $product) {
                    continue;
                }

                $qty = (int) $item->qty;
                $stockBefore = (int) $product->stock;
                $stockAfter = $stockBefore + $qty;

                $product->update([
                    'stock' => $stockAfter,
                ]);

                StockMovement::create([
                    'product_id' => $product->id,
                    'user_id' => $voidedByUserId,
                    'type' => StockMovementType::VOID_RETURN,
                    'qty_change' => $qty,
                    'stock_before' => $stockBefore,
                    'stock_after' => $stockAfter,
                    'reference_type' => 'void',
                    'reference_id' => $transaction->id,
                    'notes' => "Retur Void {$transaction->invoice_no}: ".mb_substr($cleanReason, 0, 180),
                ]);
            }

            // Jika transaksi dibayar tunai dan shift masih OPEN, kurangi expected_cash shift
            $paymentMethod = is_string($transaction->payment_method)
                ? $transaction->payment_method
                : $transaction->payment_method->value;

            if ($paymentMethod === PaymentMethod::CASH->value) {
                $shift = CashierShift::query()
                    ->where('id', $transaction->cashier_shift_id)
                    ->lockForUpdate()
                    ->first();

                if ($shift && $shift->status === ShiftStatus::OPEN) {
                    $shift->update([
                        'expected_cash' => max(
                            0,
                            round((float) $shift->expected_cash - (float) $transaction->total_amount, 2)
                        ),
                    ]);
                }
            }

            return $transaction->fresh(['items', 'mechanic:id,name', 'user:id,name', 'voidedBy:id,name']);
        });
    }
}
