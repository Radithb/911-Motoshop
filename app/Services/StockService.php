<?php

namespace App\Services;

use App\Enums\StockMovementType;
use App\Models\Product;
use App\Models\StockMovement;
use App\Models\StockPurchase;
use App\Models\StockPurchaseItem;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

class StockService
{
    /**
     * Catat pembelian stok dari supplier (restock), tambah stok produk,
     * perbarui buy_price ke unit_cost terbaru, dan catat audit kartu stok (in).
     */
    public function recordPurchase(array $data, int $userId): StockPurchase
    {
        return DB::transaction(function () use ($data, $userId) {
            $purchase = StockPurchase::create([
                'supplier_id' => $data['supplier_id'],
                'user_id' => $userId,
                'reference_no' => $data['reference_no'] ?? null,
                'purchase_date' => $data['purchase_date'],
                'total_cost' => 0,
                'notes' => $data['notes'] ?? null,
            ]);

            // Urutkan berdasarkan product_id untuk mencegah potensi deadlock saat lockForUpdate
            $items = collect($data['items'])
                ->sortBy('product_id')
                ->values();

            $totalCost = 0.0;

            foreach ($items as $item) {
                $product = Product::query()
                    ->where('id', $item['product_id'])
                    ->lockForUpdate()
                    ->firstOrFail();

                $qty = (int) $item['qty'];
                $unitCost = round((float) $item['unit_cost'], 2);
                $subtotal = round($qty * $unitCost, 2);

                $stockBefore = (int) $product->stock;
                $stockAfter = $stockBefore + $qty;

                StockPurchaseItem::create([
                    'stock_purchase_id' => $purchase->id,
                    'product_id' => $product->id,
                    'qty' => $qty,
                    'unit_cost' => $unitCost,
                    'subtotal' => $subtotal,
                ]);

                $product->update([
                    'stock' => $stockAfter,
                    'buy_price' => $unitCost,
                ]);

                $referenceLabel = $purchase->reference_no
                    ? "Restock Faktur {$purchase->reference_no}"
                    : "Restock Pembelian #{$purchase->id}";

                StockMovement::create([
                    'product_id' => $product->id,
                    'user_id' => $userId,
                    'type' => StockMovementType::IN,
                    'qty_change' => $qty,
                    'stock_before' => $stockBefore,
                    'stock_after' => $stockAfter,
                    'reference_type' => 'purchase',
                    'reference_id' => $purchase->id,
                    'notes' => $referenceLabel,
                ]);

                $totalCost += $subtotal;
            }

            $purchase->update([
                'total_cost' => round($totalCost, 2),
            ]);

            return $purchase->load(['supplier', 'user:id,name', 'items.product:id,sku,name,unit']);
        });
    }

    /**
     * Penyesuaian stok manual (Stock Opname) dengan pessimistic locking
     * dan audit log stock_movements bertipe adjustment.
     */
    public function adjustStock(
        int $productId,
        string $mode,
        int $value,
        string $notes,
        int $userId
    ): StockMovement {
        return DB::transaction(function () use ($productId, $mode, $value, $notes, $userId) {
            $product = Product::query()
                ->where('id', $productId)
                ->lockForUpdate()
                ->firstOrFail();

            $stockBefore = (int) $product->stock;

            if ($mode === 'set') {
                $stockAfter = $value;
                $qtyChange = $stockAfter - $stockBefore;
            } else {
                $qtyChange = $value;
                $stockAfter = $stockBefore + $qtyChange;
            }

            if ($stockAfter < 0) {
                throw ValidationException::withMessages([
                    'qty_change' => "Stok akhir tidak boleh kurang dari 0 (stok saat ini: {$stockBefore}).",
                ]);
            }

            if ($qtyChange === 0) {
                $field = $mode === 'set' ? 'actual_stock' : 'qty_change';
                throw ValidationException::withMessages([
                    $field => 'Stok akhir sama dengan stok saat ini, tidak ada perubahan untuk dicatat.',
                ]);
            }

            $product->update([
                'stock' => $stockAfter,
            ]);

            return StockMovement::create([
                'product_id' => $product->id,
                'user_id' => $userId,
                'type' => StockMovementType::ADJUSTMENT,
                'qty_change' => $qtyChange,
                'stock_before' => $stockBefore,
                'stock_after' => $stockAfter,
                'reference_type' => 'manual',
                'reference_id' => $product->id,
                'notes' => trim($notes),
            ]);
        });
    }
}
