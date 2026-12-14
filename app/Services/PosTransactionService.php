<?php

namespace App\Services;

use App\Enums\PaymentMethod;
use App\Enums\ShiftStatus;
use App\Enums\StockMovementType;
use App\Enums\TransactionStatus;
use App\Models\CashierShift;
use App\Models\Product;
use App\Models\Service;
use App\Models\StockMovement;
use App\Models\Transaction;
use App\Models\TransactionItem;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

class PosTransactionService
{
    /**
     * Checkout atomik via DB::transaction():
     * - Validasi shift aktif & kunci produk dengan lockForUpdate()
     * - Generate nomor invoice harian 911-YYYYMMDD-XXXX
     * - Simpan price snapshot (HPP & harga jual)
     * - Potong stok produk & catat kartu stok (out)
     * - Hitung kembalian tunai / catat QRIS & Transfer
     */
    public function checkout(array $data, int $userId): Transaction
    {
        return DB::transaction(function () use ($data, $userId) {
            $shift = CashierShift::query()
                ->where('status', ShiftStatus::OPEN->value)
                ->lockForUpdate()
                ->latest('opened_at')
                ->first();

            if (! $shift) {
                throw ValidationException::withMessages([
                    'shift' => 'Tidak ada shift kasir yang aktif. Silakan buka shift terlebih dahulu.',
                ]);
            }

            $invoiceNo = $this->generateNextInvoiceNo();

            // Pre-lock seluruh produk terkait secara terurut untuk menghindari deadlock
            $productIds = collect($data['items'])
                ->where('item_type', 'product')
                ->pluck('item_id')
                ->map(fn ($id) => (int) $id)
                ->unique()
                ->sort()
                ->values();

            $lockedProducts = [];
            foreach ($productIds as $productId) {
                $product = Product::query()
                    ->where('id', $productId)
                    ->lockForUpdate()
                    ->first();

                if (! $product || ! $product->is_active) {
                    throw ValidationException::withMessages([
                        'items' => "Sparepart ID #{$productId} tidak ditemukan atau sedang nonaktif.",
                    ]);
                }

                $lockedProducts[$productId] = $product;
            }

            // Pre-fetch seluruh jasa terkait
            $serviceIds = collect($data['items'])
                ->where('item_type', 'service')
                ->pluck('item_id')
                ->map(fn ($id) => (int) $id)
                ->unique()
                ->values();

            $services = Service::query()
                ->whereIn('id', $serviceIds)
                ->get()
                ->keyBy('id');

            $remainingProductStock = [];
            foreach ($lockedProducts as $id => $product) {
                $remainingProductStock[$id] = (int) $product->stock;
            }

            $preparedItems = [];
            $subtotal = 0.0;

            foreach ($data['items'] as $rawItem) {
                $itemType = $rawItem['item_type'];
                $itemId = (int) $rawItem['item_id'];
                $qty = (int) $rawItem['qty'];

                if ($itemType === 'product') {
                    $product = $lockedProducts[$itemId];

                    if ($remainingProductStock[$itemId] < $qty) {
                        throw ValidationException::withMessages([
                            'items' => "Stok {$product->name} tidak mencukupi (tersedia: {$product->stock} {$product->unit}).",
                        ]);
                    }

                    $remainingProductStock[$itemId] -= $qty;

                    $buyPrice = round((float) $product->buy_price, 2);
                    $sellPrice = round((float) $product->sell_price, 2);
                    $lineSubtotal = round($qty * $sellPrice, 2);

                    $preparedItems[] = [
                        'item_type' => 'product',
                        'item_id' => $product->id,
                        'item_name_snapshot' => $product->name,
                        'qty' => $qty,
                        'buy_price_snapshot' => $buyPrice,
                        'sell_price_snapshot' => $sellPrice,
                        'subtotal' => $lineSubtotal,
                    ];

                    $subtotal += $lineSubtotal;
                    continue;
                }

                // Item Jasa
                /** @var Service|null $service */
                $service = $services->get($itemId);
                if (! $service || ! $service->is_active) {
                    throw ValidationException::withMessages([
                        'items' => "Jasa ID #{$itemId} tidak ditemukan atau sedang nonaktif.",
                    ]);
                }

                // Jasa non-fleksibel wajib menggunakan tarif standar DB
                if ($service->is_flexible_price && isset($rawItem['custom_price']) && $rawItem['custom_price'] !== '') {
                    $sellPrice = round((float) $rawItem['custom_price'], 2);
                } else {
                    $sellPrice = round((float) $service->default_price, 2);
                }

                $lineSubtotal = round($qty * $sellPrice, 2);

                $preparedItems[] = [
                    'item_type' => 'service',
                    'item_id' => $service->id,
                    'item_name_snapshot' => $service->name,
                    'qty' => $qty,
                    'buy_price_snapshot' => 0.0,
                    'sell_price_snapshot' => $sellPrice,
                    'subtotal' => $lineSubtotal,
                ];

                $subtotal += $lineSubtotal;
            }

            $subtotal = round($subtotal, 2);
            $discount = round((float) ($data['discount'] ?? 0), 2);

            if ($discount > $subtotal) {
                throw ValidationException::withMessages([
                    'discount' => 'Diskon tidak boleh melebihi subtotal transaksi.',
                ]);
            }

            $totalAmount = round($subtotal - $discount, 2);
            $paymentMethod = $data['payment_method'];

            $cashReceived = null;
            $cashChange = null;

            if ($paymentMethod === PaymentMethod::CASH->value) {
                $cashReceived = round((float) ($data['cash_received'] ?? 0), 2);
                if ($cashReceived < $totalAmount) {
                    throw ValidationException::withMessages([
                        'cash_received' => 'Nominal uang tunai yang diterima kurang dari total tagihan.',
                    ]);
                }
                $cashChange = round($cashReceived - $totalAmount, 2);
            }

            $plate = isset($data['vehicle_plate']) && trim((string) $data['vehicle_plate']) !== ''
                ? strtoupper(trim((string) $data['vehicle_plate']))
                : null;

            $transaction = Transaction::create([
                'invoice_no' => $invoiceNo,
                'cashier_shift_id' => $shift->id,
                'user_id' => $userId,
                'mechanic_id' => $data['mechanic_id'] ?? null,
                'transaction_type' => $data['transaction_type'],
                'customer_name' => $this->nullableTrim($data['customer_name'] ?? null),
                'customer_phone' => $this->nullableTrim($data['customer_phone'] ?? null),
                'vehicle_plate' => $plate,
                'vehicle_model' => $this->nullableTrim($data['vehicle_model'] ?? null),
                'subtotal' => $subtotal,
                'discount' => $discount,
                'total_amount' => $totalAmount,
                'payment_method' => $paymentMethod,
                'cash_received' => $cashReceived,
                'cash_change' => $cashChange,
                'status' => TransactionStatus::PAID,
            ]);

            foreach ($preparedItems as $itemRow) {
                TransactionItem::create([
                    'transaction_id' => $transaction->id,
                    ...$itemRow,
                ]);

                if ($itemRow['item_type'] === 'product') {
                    $product = $lockedProducts[$itemRow['item_id']];
                    $stockBefore = (int) $product->stock;
                    $stockAfter = $stockBefore - $itemRow['qty'];

                    $product->update(['stock' => $stockAfter]);

                    StockMovement::create([
                        'product_id' => $product->id,
                        'user_id' => $userId,
                        'type' => StockMovementType::OUT,
                        'qty_change' => -$itemRow['qty'],
                        'stock_before' => $stockBefore,
                        'stock_after' => $stockAfter,
                        'reference_type' => 'transaction',
                        'reference_id' => $transaction->id,
                        'notes' => "Penjualan POS {$invoiceNo}",
                    ]);
                }
            }

            if ($paymentMethod === PaymentMethod::CASH->value) {
                $shift->update([
                    'expected_cash' => round((float) $shift->expected_cash + $totalAmount, 2),
                ]);
            }

            return $transaction->load(['items', 'mechanic:id,name', 'user:id,name']);
        });
    }

    private function generateNextInvoiceNo(): string
    {
        $prefix = '911-'.now()->format('Ymd').'-';

        $lastInvoice = Transaction::query()
            ->where('invoice_no', 'like', "{$prefix}%")
            ->orderByDesc('invoice_no')
            ->lockForUpdate()
            ->value('invoice_no');

        $nextNumber = 1;
        if ($lastInvoice) {
            $lastSequence = (int) substr($lastInvoice, strlen($prefix));
            $nextNumber = $lastSequence + 1;
        }

        return $prefix.str_pad((string) $nextNumber, 4, '0', STR_PAD_LEFT);
    }

    private function nullableTrim(?string $value): ?string
    {
        if ($value === null) {
            return null;
        }
        $trimmed = trim($value);

        return $trimmed === '' ? null : $trimmed;
    }
}
