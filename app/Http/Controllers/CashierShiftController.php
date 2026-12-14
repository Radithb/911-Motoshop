<?php

namespace App\Http\Controllers;

use App\Enums\PaymentMethod;
use App\Enums\ShiftStatus;
use App\Enums\TransactionStatus;
use App\Http\Requests\CloseShiftRequest;
use App\Http\Requests\OpenShiftRequest;
use App\Models\CashierShift;
use App\Services\CashierShiftService;
use Illuminate\Http\RedirectResponse;
use Inertia\Inertia;
use Inertia\Response;

class CashierShiftController extends Controller
{
    public function __construct(
        private readonly CashierShiftService $shiftService
    ) {}

    /**
     * Kelola buka shift, tutup shift, dan riwayat setoran kasir.
     */
    public function index(): Response
    {
        $currentShift = CashierShift::query()
            ->with('user:id,name')
            ->where('status', ShiftStatus::OPEN->value)
            ->latest('opened_at')
            ->first();

        $currentSummary = $currentShift
            ? $this->shiftService->calculateShiftSummary($currentShift)
            : null;

        $paidStatus = TransactionStatus::PAID->value;
        $cashMethod = PaymentMethod::CASH->value;
        $qrisMethod = PaymentMethod::QRIS->value;
        $transferMethod = PaymentMethod::TRANSFER->value;

        $shifts = CashierShift::query()
            ->with('user:id,name')
            ->withCount([
                'transactions as paid_count' => fn ($q) => $q->where('status', $paidStatus),
            ])
            ->withSum([
                'transactions as cash_total' => fn ($q) => $q
                    ->where('status', $paidStatus)
                    ->where('payment_method', $cashMethod),
            ], 'total_amount')
            ->withSum([
                'transactions as qris_total' => fn ($q) => $q
                    ->where('status', $paidStatus)
                    ->where('payment_method', $qrisMethod),
            ], 'total_amount')
            ->withSum([
                'transactions as transfer_total' => fn ($q) => $q
                    ->where('status', $paidStatus)
                    ->where('payment_method', $transferMethod),
            ], 'total_amount')
            ->orderByDesc('opened_at')
            ->orderByDesc('id')
            ->paginate(15)
            ->withQueryString();

        return Inertia::render('Shifts/Index', [
            'currentShift' => $currentShift,
            'currentSummary' => $currentSummary,
            'shifts' => $shifts,
        ]);
    }

    public function open(OpenShiftRequest $request): RedirectResponse
    {
        $data = $request->validated();

        $this->shiftService->openShift(
            $request->user()->id,
            (float) $data['opening_cash'],
            $data['notes'] ?? null
        );

        return redirect()
            ->route('shifts.index')
            ->with('success', 'Shift kasir berhasil dibuka. Selamat bertugas!');
    }

    public function close(CloseShiftRequest $request, CashierShift $shift): RedirectResponse
    {
        $data = $request->validated();

        $this->shiftService->closeShift(
            $shift->id,
            (float) $data['actual_cash'],
            $data['notes'] ?? null
        );

        return redirect()
            ->route('shifts.index')
            ->with('success', 'Shift kasir berhasil ditutup dan rekonsiliasi kas tersimpan.');
    }
}
