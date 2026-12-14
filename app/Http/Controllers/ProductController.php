<?php

namespace App\Http\Controllers;

use App\Enums\CategoryType;
use App\Enums\StockMovementType;
use App\Http\Requests\StockAdjustmentRequest;
use App\Http\Requests\StoreProductRequest;
use App\Http\Requests\UpdateProductRequest;
use App\Models\Category;
use App\Models\Product;
use App\Models\StockMovement;
use App\Services\StockService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Inertia\Inertia;
use Inertia\Response;

class ProductController extends Controller
{
    /**
     * CRUD master sparepart, filter kategori, dan status stok menipis.
     */
    public function index(Request $request): Response
    {
        $search = trim((string) $request->input('search', ''));
        $categoryId = $request->input('category_id', '');
        $stockStatus = (string) $request->input('stock_status', 'all');

        $productsQuery = Product::query()
            ->with('category:id,name,type')
            ->when($search !== '', function ($query) use ($search) {
                $query->where(function ($q) use ($search) {
                    $q->where('sku', 'like', "%{$search}%")
                        ->orWhere('name', 'like', "%{$search}%");
                });
            })
            ->when($categoryId !== '' && $categoryId !== null, function ($query) use ($categoryId) {
                $query->where('category_id', $categoryId);
            })
            ->when($stockStatus === 'low', function ($query) {
                $query->whereColumn('stock', '<=', 'min_stock');
            })
            ->when($stockStatus === 'out', function ($query) {
                $query->where('stock', '<=', 0);
            })
            ->orderBy('name');

        $products = $productsQuery->paginate(15)->withQueryString();

        $categories = Category::query()
            ->where('type', CategoryType::PRODUCT->value)
            ->withCount('products')
            ->orderBy('name')
            ->get();

        $stats = [
            'total' => Product::query()->count(),
            'active' => Product::query()->where('is_active', true)->count(),
            'low_stock' => Product::query()->whereColumn('stock', '<=', 'min_stock')->count(),
            'out_of_stock' => Product::query()->where('stock', '<=', 0)->count(),
        ];

        return Inertia::render('Products/Index', [
            'products' => $products,
            'categories' => $categories,
            'stats' => $stats,
            'filters' => [
                'search' => $search,
                'category_id' => $categoryId !== null ? (string) $categoryId : '',
                'stock_status' => $stockStatus,
            ],
        ]);
    }

    public function store(StoreProductRequest $request): RedirectResponse
    {
        $data = $request->validated();
        $data['is_active'] = $request->boolean('is_active', true);

        DB::transaction(function () use ($data, $request) {
            $product = Product::create($data);

            if ($product->stock > 0) {
                StockMovement::create([
                    'product_id' => $product->id,
                    'user_id' => $request->user()->id,
                    'type' => StockMovementType::IN,
                    'qty_change' => $product->stock,
                    'stock_before' => 0,
                    'stock_after' => $product->stock,
                    'reference_type' => 'initial_stock',
                    'reference_id' => $product->id,
                    'notes' => 'Stok awal master sparepart',
                ]);
            }
        });

        return back()->with('success', 'Sparepart berhasil ditambahkan.');
    }

    public function update(UpdateProductRequest $request, Product $product): RedirectResponse
    {
        $data = $request->validated();
        $data['is_active'] = $request->boolean('is_active', true);

        // Stok tidak diubah langsung dari edit master agar audit kartu stok tetap terjaga
        $product->update($data);

        return back()->with('success', 'Data sparepart berhasil diperbarui.');
    }

    public function adjustStock(
        StockAdjustmentRequest $request,
        Product $product,
        StockService $stockService
    ): RedirectResponse {
        $data = $request->validated();
        $mode = $data['mode'];
        $value = $mode === 'set' ? (int) $data['actual_stock'] : (int) $data['qty_change'];

        $movement = $stockService->adjustStock(
            $product->id,
            $mode,
            $value,
            $data['notes'],
            $request->user()->id
        );

        return back()->with(
            'success',
            "Stock opname {$product->name} berhasil: {$movement->stock_before} → {$movement->stock_after} {$product->unit}."
        );
    }

    public function destroy(Product $product): RedirectResponse
    {
        $product->delete();

        return back()->with('success', 'Sparepart berhasil dihapus.');
    }
}
