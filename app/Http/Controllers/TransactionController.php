<?php

namespace App\Http\Controllers;

use App\Enums\TransactionStatus;
use App\Enums\UserRole;
use App\Http\Requests\VoidTransactionRequest;
use App\Models\Transaction;
use App\Models\User;
use App\Services\VoidTransactionService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;
use Inertia\Response;

class TransactionController extends Controller
{
    public function __construct(
        private readonly VoidTransactionService $voidService
    ) {}

    /**
     * Riwayat nota transaksi (Owner melihat omzet & margin; Kasir tidak menerima buy_price_snapshot/profit).
     */
    public function index(Request $request): Response
    {
        $isOwner = $request->user()->isOwner();

        $search = trim((string) $request->input('search', ''));
        $paymentMethod = (string) $request->input('payment_method', '');
        $status = (string) $request->input('status', '');
        $dateFrom = (string) $request->input('date_from', '');
        $dateTo = (string) $request->input('date_to', '');

        $baseQuery = Transaction::query()
            ->when($search !== '', function ($query) use ($search) {
                $query->where(function ($q) use ($search) {
                    $q->where('invoice_no', 'like', "%{$search}%")
                        ->orWhere('vehicle_plate', 'like', "%{$search}%")
                        ->orWhere('customer_name', 'like', "%{$search}%")
                        ->orWhere('vehicle_model', 'like', "%{$search}%");
                });
            })
            ->when($paymentMethod !== '', function ($query) use ($paymentMethod) {
                $query->where('payment_method', $paymentMethod);
            })
            ->when($status !== '', function ($query) use ($status) {
                $query->where('status', $status);
            })
            ->when($dateFrom !== '', function ($query) use ($dateFrom) {
                $query->whereDate('created_at', '>=', $dateFrom);
            })
            ->when($dateTo !== '', function ($query) use ($dateTo) {
                $query->whereDate('created_at', '<=', $dateTo);
            });

        $paidQuery = (clone $baseQuery)->where('status', TransactionStatus::PAID->value);
        $paidCount = (clone $paidQuery)->count();
        $voidCount = (clone $baseQuery)->where('status', TransactionStatus::VOID->value)->count();
        $totalOmzet = (float) (clone $paidQuery)->sum('total_amount');

        $summary = [
            'paid_count' => $paidCount,
            'void_count' => $voidCount,
            'total_omzet' => round($totalOmzet, 2),
        ];

        if ($isOwner) {
            $paidWithItems = (clone $paidQuery)
                ->with('items:id,transaction_id,qty,buy_price_snapshot')
                ->get(['id', 'total_amount']);

            $totalHpp = $paidWithItems->sum(function (Transaction $tx) {
                return $tx->items->sum(fn ($item) => (int) $item->qty * (float) $item->buy_price_snapshot);
            });

            $summary['total_profit'] = round($totalOmzet - $totalHpp, 2);
        }

        $relations = [
            'user:id,name',
            'mechanic:id,name',
            'voidedBy:id,name',
        ];
        if ($isOwner) {
            $relations[] = 'items:id,transaction_id,qty,buy_price_snapshot';
        }

        $paginator = (clone $baseQuery)
            ->with($relations)
            ->withCount('items')
            ->orderByDesc('created_at')
            ->orderByDesc('id')
            ->paginate(15)
            ->withQueryString();

        $paginator->through(function (Transaction $tx) use ($isOwner) {
            $txStatus = is_string($tx->status) ? $tx->status : $tx->status->value;
            $txType = is_string($tx->transaction_type) ? $tx->transaction_type : $tx->transaction_type->value;
            $txMethod = is_string($tx->payment_method) ? $tx->payment_method : $tx->payment_method->value;

            $row = [
                'id' => $tx->id,
                'invoice_no' => $tx->invoice_no,
                'cashier_shift_id' => $tx->cashier_shift_id,
                'user_id' => $tx->user_id,
                'user' => $tx->user ? ['id' => $tx->user->id, 'name' => $tx->user->name] : null,
                'mechanic_id' => $tx->mechanic_id,
                'mechanic' => $tx->mechanic ? ['id' => $tx->mechanic->id, 'name' => $tx->mechanic->name] : null,
                'transaction_type' => $txType,
                'customer_name' => $tx->customer_name,
                'customer_phone' => $tx->customer_phone,
                'vehicle_plate' => $tx->vehicle_plate,
                'vehicle_model' => $tx->vehicle_model,
                'subtotal' => $tx->subtotal,
                'discount' => $tx->discount,
                'total_amount' => $tx->total_amount,
                'payment_method' => $txMethod,
                'status' => $txStatus,
                'void_reason' => $tx->void_reason,
                'voided_by' => $tx->voidedBy ? ['id' => $tx->voidedBy->id, 'name' => $tx->voidedBy->name] : null,
                'voided_at' => $tx->voided_at?->toISOString(),
                'items_count' => $tx->items_count ?? 0,
                'created_at' => $tx->created_at?->toISOString() ?? '',
            ];

            if ($isOwner) {
                $hpp = $tx->items->sum(fn ($item) => (int) $item->qty * (float) $item->buy_price_snapshot);
                $row['hpp'] = round($hpp, 2);
                $row['estimated_profit'] = $txStatus === TransactionStatus::PAID->value
                    ? round((float) $tx->total_amount - $hpp, 2)
                    : 0;
            }

            return $row;
        });

        return Inertia::render('Transactions/Index', [
            'transactions' => $paginator,
            'summary' => $summary,
            'filters' => [
                'search' => $search,
                'payment_method' => $paymentMethod,
                'status' => $status,
                'date_from' => $dateFrom,
                'date_to' => $dateTo,
            ],
        ]);
    }

    /**
     * Detail nota transaksi (cetak ulang 58mm, kirim WA, dan aksi void).
     */
    public function show(Request $request, Transaction $transaction): Response
    {
        $isOwner = $request->user()->isOwner();

        $itemColumns = [
            'id',
            'transaction_id',
            'item_type',
            'item_id',
            'item_name_snapshot',
            'qty',
            'sell_price_snapshot',
            'subtotal',
        ];
        if ($isOwner) {
            $itemColumns[] = 'buy_price_snapshot';
        }

        $transaction->load([
            'user:id,name',
            'mechanic:id,name',
            'voidedBy:id,name',
            'items' => fn ($q) => $q->select($itemColumns)->orderBy('id'),
        ]);

        $txStatus = is_string($transaction->status) ? $transaction->status : $transaction->status->value;
        $txType = is_string($transaction->transaction_type) ? $transaction->transaction_type : $transaction->transaction_type->value;
        $txMethod = is_string($transaction->payment_method) ? $transaction->payment_method : $transaction->payment_method->value;

        $payload = [
            'id' => $transaction->id,
            'invoice_no' => $transaction->invoice_no,
            'cashier_shift_id' => $transaction->cashier_shift_id,
            'user_id' => $transaction->user_id,
            'user' => $transaction->user ? ['id' => $transaction->user->id, 'name' => $transaction->user->name] : null,
            'mechanic_id' => $transaction->mechanic_id,
            'mechanic' => $transaction->mechanic ? ['id' => $transaction->mechanic->id, 'name' => $transaction->mechanic->name] : null,
            'transaction_type' => $txType,
            'customer_name' => $transaction->customer_name,
            'customer_phone' => $transaction->customer_phone,
            'vehicle_plate' => $transaction->vehicle_plate,
            'vehicle_model' => $transaction->vehicle_model,
            'subtotal' => $transaction->subtotal,
            'discount' => $transaction->discount,
            'total_amount' => $transaction->total_amount,
            'payment_method' => $txMethod,
            'cash_received' => $transaction->cash_received,
            'cash_change' => $transaction->cash_change,
            'status' => $txStatus,
            'void_reason' => $transaction->void_reason,
            'voided_by' => $transaction->voidedBy ? ['id' => $transaction->voidedBy->id, 'name' => $transaction->voidedBy->name] : null,
            'voided_at' => $transaction->voided_at?->toISOString(),
            'created_at' => $transaction->created_at?->toISOString() ?? '',
            'items' => $transaction->items->map(function ($item) use ($isOwner) {
                $row = [
                    'id' => $item->id,
                    'transaction_id' => $item->transaction_id,
                    'item_type' => $item->item_type,
                    'item_id' => $item->item_id,
                    'item_name_snapshot' => $item->item_name_snapshot,
                    'qty' => $item->qty,
                    'sell_price_snapshot' => $item->sell_price_snapshot,
                    'subtotal' => $item->subtotal,
                ];

                if ($isOwner) {
                    $row['buy_price_snapshot'] = $item->buy_price_snapshot;
                }

                return $row;
            })->values()->all(),
        ];

        if ($isOwner) {
            $totalHpp = $transaction->items->sum(
                fn ($item) => (int) $item->qty * (float) $item->buy_price_snapshot
            );
            $payload['total_hpp'] = round($totalHpp, 2);
            $payload['estimated_profit'] = $txStatus === TransactionStatus::PAID->value
                ? round((float) $transaction->total_amount - $totalHpp, 2)
                : 0;
        }

        return Inertia::render('Transactions/Show', [
            'transaction' => $payload,
        ]);
    }

    /**
     * Void nota transaksi (Owner langsung; Kasir wajib PIN Owner yang valid).
     */
    public function void(VoidTransactionRequest $request, Transaction $transaction): RedirectResponse
    {
        $user = $request->user();
        $voidedById = $user->id;

        if (! $user->isOwner()) {
            $pin = (string) $request->input('owner_pin', '');

            $matchedOwner = User::query()
                ->where('role', UserRole::OWNER->value)
                ->where('is_active', true)
                ->whereNotNull('pin_code')
                ->get()
                ->first(fn (User $owner) => Hash::check($pin, (string) $owner->pin_code));

            if (! $matchedOwner) {
                throw ValidationException::withMessages([
                    'owner_pin' => 'PIN Owner tidak valid atau akun Owner belum mengatur PIN.',
                ]);
            }

            $voidedById = $matchedOwner->id;
        }

        $this->voidService->void(
            $transaction->id,
            $request->validated()['void_reason'],
            $voidedById
        );

        return back()->with(
            'success',
            "Transaksi {$transaction->invoice_no} berhasil di-VOID dan stok sparepart telah dikembalikan."
        );
    }
}
