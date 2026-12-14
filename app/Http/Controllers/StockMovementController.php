<?php

namespace App\Http\Controllers;

use App\Enums\StockMovementType;
use App\Models\Product;
use App\Models\StockMovement;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class StockMovementController extends Controller
{
    /**
     * Tampilkan audit log kartu stok (in, out, adjustment, void_return).
     */
    public function index(Request $request): Response
    {
        $productId = (string) $request->input('product_id', '');
        $type = (string) $request->input('type', '');
        $dateFrom = (string) $request->input('date_from', '');
        $dateTo = (string) $request->input('date_to', '');
        $search = trim((string) $request->input('search', ''));

        $baseQuery = StockMovement::query()
            ->when($productId !== '', function ($query) use ($productId) {
                $query->where('product_id', $productId);
            })
            ->when($dateFrom !== '', function ($query) use ($dateFrom) {
                $query->whereDate('created_at', '>=', $dateFrom);
            })
            ->when($dateTo !== '', function ($query) use ($dateTo) {
                $query->whereDate('created_at', '<=', $dateTo);
            })
            ->when($search !== '', function ($query) use ($search) {
                $query->where(function ($q) use ($search) {
                    $q->where('notes', 'like', "%{$search}%")
                        ->orWhereHas('product', function ($pq) use ($search) {
                            $pq->withTrashed()
                                ->where('sku', 'like', "%{$search}%")
                                ->orWhere('name', 'like', "%{$search}%");
                        });
                });
            });

        $summary = [
            'in' => (clone $baseQuery)->where('type', StockMovementType::IN->value)->count(),
            'out' => (clone $baseQuery)->where('type', StockMovementType::OUT->value)->count(),
            'adjustment' => (clone $baseQuery)->where('type', StockMovementType::ADJUSTMENT->value)->count(),
            'void_return' => (clone $baseQuery)->where('type', StockMovementType::VOID_RETURN->value)->count(),
        ];

        $movements = (clone $baseQuery)
            ->when($type !== '', function ($query) use ($type) {
                $query->where('type', $type);
            })
            ->with([
                'product' => fn ($q) => $q->withTrashed()->select('id', 'sku', 'name', 'unit'),
                'user:id,name',
            ])
            ->orderByDesc('created_at')
            ->orderByDesc('id')
            ->paginate(20)
            ->withQueryString();

        $products = Product::query()
            ->select(['id', 'sku', 'name'])
            ->orderBy('name')
            ->get();

        return Inertia::render('StockMovements/Index', [
            'movements' => $movements,
            'products' => $products,
            'summary' => $summary,
            'filters' => [
                'product_id' => $productId,
                'type' => $type,
                'date_from' => $dateFrom,
                'date_to' => $dateTo,
                'search' => $search,
            ],
        ]);
    }
}
