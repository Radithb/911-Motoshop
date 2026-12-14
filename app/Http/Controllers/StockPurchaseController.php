<?php

namespace App\Http\Controllers;

use App\Http\Requests\StorePurchaseRequest;
use App\Models\Product;
use App\Models\StockPurchase;
use App\Models\Supplier;
use App\Services\StockService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class StockPurchaseController extends Controller
{
    public function __construct(
        private readonly StockService $stockService
    ) {}

    /**
     * Daftar riwayat faktur pembelian supplier (restock).
     */
    public function index(Request $request): Response
    {
        $search = trim((string) $request->input('search', ''));
        $supplierId = (string) $request->input('supplier_id', '');
        $dateFrom = (string) $request->input('date_from', '');
        $dateTo = (string) $request->input('date_to', '');

        $baseQuery = StockPurchase::query()
            ->when($search !== '', function ($query) use ($search) {
                $query->where(function ($q) use ($search) {
                    $q->where('reference_no', 'like', "%{$search}%")
                        ->orWhereHas('supplier', fn ($sq) => $sq->where('name', 'like', "%{$search}%"));
                });
            })
            ->when($supplierId !== '', function ($query) use ($supplierId) {
                $query->where('supplier_id', $supplierId);
            })
            ->when($dateFrom !== '', function ($query) use ($dateFrom) {
                $query->whereDate('purchase_date', '>=', $dateFrom);
            })
            ->when($dateTo !== '', function ($query) use ($dateTo) {
                $query->whereDate('purchase_date', '<=', $dateTo);
            });

        $summary = [
            'total_count' => (clone $baseQuery)->count(),
            'total_spend' => (float) (clone $baseQuery)->sum('total_cost'),
        ];

        $purchases = $baseQuery
            ->with([
                'supplier:id,name,phone',
                'user:id,name',
                'items.product' => fn ($q) => $q->withTrashed()->select('id', 'sku', 'name', 'unit'),
            ])
            ->withCount('items')
            ->orderByDesc('purchase_date')
            ->orderByDesc('id')
            ->paginate(15)
            ->withQueryString();

        $suppliers = Supplier::query()
            ->select(['id', 'name'])
            ->orderBy('name')
            ->get();

        return Inertia::render('Purchases/Index', [
            'purchases' => $purchases,
            'suppliers' => $suppliers,
            'summary' => $summary,
            'filters' => [
                'search' => $search,
                'supplier_id' => $supplierId,
                'date_from' => $dateFrom,
                'date_to' => $dateTo,
            ],
        ]);
    }

    /**
     * Form input barang masuk (restock supplier).
     */
    public function create(): Response
    {
        $suppliers = Supplier::query()
            ->select(['id', 'name', 'phone'])
            ->orderBy('name')
            ->get();

        $products = Product::query()
            ->with('category:id,name')
            ->select(['id', 'category_id', 'sku', 'name', 'buy_price', 'sell_price', 'stock', 'min_stock', 'unit', 'is_active'])
            ->orderBy('name')
            ->get();

        return Inertia::render('Purchases/Create', [
            'suppliers' => $suppliers,
            'products' => $products,
            'defaultDate' => now()->toDateString(),
        ]);
    }

    /**
     * Simpan faktur pembelian supplier dan tambah stok produk secara atomik.
     */
    public function store(StorePurchaseRequest $request): RedirectResponse
    {
        $purchase = $this->stockService->recordPurchase(
            $request->validated(),
            $request->user()->id
        );

        $ref = $purchase->reference_no ?: "#{$purchase->id}";

        return redirect()
            ->route('purchases.index')
            ->with('success', "Faktur pembelian {$ref} berhasil disimpan dan stok diperbarui.");
    }

    /**
     * Detail faktur pembelian supplier.
     */
    public function show(Request $request, StockPurchase $stockPurchase): Response|JsonResponse
    {
        $stockPurchase->load([
            'supplier:id,name,phone,address',
            'user:id,name',
            'items.product' => fn ($q) => $q->withTrashed()->select('id', 'sku', 'name', 'unit'),
        ]);

        if ($request->wantsJson()) {
            return response()->json($stockPurchase);
        }

        return Inertia::render('Purchases/Show', [
            'purchase' => $stockPurchase,
        ]);
    }
}
