<?php

namespace App\Http\Controllers;

use App\Enums\CategoryType;
use App\Http\Requests\StoreTransactionRequest;
use App\Models\Category;
use App\Models\Mechanic;
use App\Models\Product;
use App\Models\Service;
use App\Services\PosTransactionService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class PosController extends Controller
{
    public function __construct(
        private readonly PosTransactionService $posService
    ) {}

    /**
     * Tampilkan layar Direct POS (tanpa membocorkan buy_price ke kasir).
     */
    public function index(Request $request): Response
    {
        // Select eksplisit tanpa buy_price agar HPP tidak pernah terkirim ke halaman POS/kasir
        $products = Product::query()
            ->select(['id', 'category_id', 'sku', 'name', 'sell_price', 'stock', 'min_stock', 'unit', 'is_active'])
            ->where('is_active', true)
            ->orderBy('name')
            ->get();

        $services = Service::query()
            ->select(['id', 'category_id', 'name', 'default_price', 'is_flexible_price', 'is_active'])
            ->where('is_active', true)
            ->orderBy('name')
            ->get();

        $productCategories = Category::query()
            ->select(['id', 'name', 'type'])
            ->where('type', CategoryType::PRODUCT->value)
            ->orderBy('name')
            ->get();

        $serviceCategories = Category::query()
            ->select(['id', 'name', 'type'])
            ->where('type', CategoryType::SERVICE->value)
            ->orderBy('name')
            ->get();

        $mechanics = Mechanic::query()
            ->select(['id', 'name', 'phone', 'is_active'])
            ->where('is_active', true)
            ->orderBy('name')
            ->get();

        return Inertia::render('Pos/Index', [
            'products' => $products,
            'services' => $services,
            'productCategories' => $productCategories,
            'serviceCategories' => $serviceCategories,
            'mechanics' => $mechanics,
            'lastTransaction' => $request->session()->get('lastTransaction'),
        ]);
    }

    /**
     * Proses checkout POS secara atomik dan kembalikan nota aman (tanpa buy_price_snapshot).
     */
    public function store(StoreTransactionRequest $request): RedirectResponse
    {
        $transaction = $this->posService->checkout(
            $request->validated(),
            $request->user()->id
        );

        $safeReceipt = [
            'id' => $transaction->id,
            'invoice_no' => $transaction->invoice_no,
            'cashier_shift_id' => $transaction->cashier_shift_id,
            'user_id' => $transaction->user_id,
            'user' => $transaction->user ? [
                'id' => $transaction->user->id,
                'name' => $transaction->user->name,
            ] : null,
            'mechanic_id' => $transaction->mechanic_id,
            'mechanic' => $transaction->mechanic ? [
                'id' => $transaction->mechanic->id,
                'name' => $transaction->mechanic->name,
            ] : null,
            'transaction_type' => is_string($transaction->transaction_type)
                ? $transaction->transaction_type
                : $transaction->transaction_type->value,
            'customer_name' => $transaction->customer_name,
            'customer_phone' => $transaction->customer_phone,
            'vehicle_plate' => $transaction->vehicle_plate,
            'vehicle_model' => $transaction->vehicle_model,
            'subtotal' => $transaction->subtotal,
            'discount' => $transaction->discount,
            'total_amount' => $transaction->total_amount,
            'payment_method' => is_string($transaction->payment_method)
                ? $transaction->payment_method
                : $transaction->payment_method->value,
            'cash_received' => $transaction->cash_received,
            'cash_change' => $transaction->cash_change,
            'status' => is_string($transaction->status)
                ? $transaction->status
                : $transaction->status->value,
            'void_reason' => $transaction->void_reason,
            'created_at' => $transaction->created_at?->toISOString() ?? now()->toISOString(),
            'items' => $transaction->items->map(fn ($item) => [
                'id' => $item->id,
                'transaction_id' => $item->transaction_id,
                'item_type' => $item->item_type,
                'item_id' => $item->item_id,
                'item_name_snapshot' => $item->item_name_snapshot,
                'qty' => $item->qty,
                'sell_price_snapshot' => $item->sell_price_snapshot,
                'subtotal' => $item->subtotal,
            ])->values()->all(),
        ];

        return redirect()
            ->route('pos.index')
            ->with('success', "Transaksi {$transaction->invoice_no} berhasil disimpan.")
            ->with('lastTransaction', $safeReceipt);
    }
}
