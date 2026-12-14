<?php

namespace App\Services;

use App\Enums\PaymentMethod;
use App\Enums\ShiftStatus;
use App\Enums\TransactionStatus;
use App\Models\CashierShift;
use App\Models\Transaction;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

class CashierShiftService
{
    /**
     * Buka shift kasir baru (maksimal 1 shift berstatus OPEN dalam satu waktu).
     */
    public function openShift(int $userId, float $openingCash, ?string $notes = null): CashierShift
    {
        return DB::transaction(function () use ($userId, $openingCash, $notes) {
            $hasOpenShift = CashierShift::query()
                ->where('status', ShiftStatus::OPEN->value)
                ->lockForUpdate()
                ->exists();

            if ($hasOpenShift) {
                throw ValidationException::withMessages([
                    'opening_cash' => 'Masih ada shift kasir yang sedang aktif (OPEN). Tutup shift aktif terlebih dahulu.',
                ]);
            }

            $cash = round($openingCash, 2);

            return CashierShift::create([
                'user_id' => $userId,
                'opened_at' => now(),
                'opening_cash' => $cash,
                'expected_cash' => $cash,
                'status' => ShiftStatus::OPEN,
                'notes' => $notes ? trim($notes) : null,
            ]);
        });
    }

    /**
     * Hitung ringkasan kas laci dan metode pembayaran non-tunai pada sebuah shift.
     *
     * @return array{
     *   cash_total: float,
     *   qris_total: float,
     *   transfer_total: float,
     *   paid_count: int,
     *   void_count: int,
     *   total_sales: float,
     *   expected_cash: float
     * }
     */
    public function calculateShiftSummary(CashierShift $shift): array
    {
        $paidTotals = Transaction::query()
            ->where('cashier_shift_id', $shift->id)
            ->where('status', TransactionStatus::PAID->value)
            ->selectRaw('payment_method, COALESCE(SUM(total_amount), 0) as total, COUNT(*) as cnt')
            ->groupBy('payment_method')
            ->get()
            ->keyBy(fn ($row) => is_string($row->payment_method) ? $row->payment_method : $row->payment_method->value);

        $cashTotal = round((float) ($paidTotals->get(PaymentMethod::CASH->value)->total ?? 0), 2);
        $qrisTotal = round((float) ($paidTotals->get(PaymentMethod::QRIS->value)->total ?? 0), 2);
        $transferTotal = round((float) ($paidTotals->get(PaymentMethod::TRANSFER->value)->total ?? 0), 2);

        $paidCount = (int) $paidTotals->sum('cnt');
        $voidCount = Transaction::query()
            ->where('cashier_shift_id', $shift->id)
            ->where('status', TransactionStatus::VOID->value)
            ->count();

        $expectedCash = round((float) $shift->opening_cash + $cashTotal, 2);
        $totalSales = round($cashTotal + $qrisTotal + $transferTotal, 2);

        return [
            'cash_total' => $cashTotal,
            'qris_total' => $qrisTotal,
            'transfer_total' => $transferTotal,
            'paid_count' => $paidCount,
            'void_count' => $voidCount,
            'total_sales' => $totalSales,
            'expected_cash' => $expectedCash,
        ];
    }

    /**
     * Tutup shift aktif, hitung expected_cash (hanya opening_cash + penjualan tunai) dan discrepancy.
     */
    public function closeShift(int $shiftId, float $actualCash, ?string $notes = null): CashierShift
    {
        return DB::transaction(function () use ($shiftId, $actualCash, $notes) {
            $shift = CashierShift::query()
                ->where('id', $shiftId)
                ->lockForUpdate()
                ->firstOrFail();

            if ($shift->status !== ShiftStatus::OPEN) {
                throw ValidationException::withMessages([
                    'actual_cash' => 'Shift kasir ini sudah ditutup sebelumnya.',
                ]);
            }

            $summary = $this->calculateShiftSummary($shift);
            $expectedCash = $summary['expected_cash'];
            $actual = round($actualCash, 2);
            $discrepancy = round($actual - $expectedCash, 2);

            $mergedNotes = $shift->notes;
            if ($notes !== null && trim($notes) !== '') {
                $mergedNotes = $mergedNotes
                    ? "{$mergedNotes}\n[Tutup Shift] ".trim($notes)
                    : trim($notes);
            }

            $shift->update([
                'closed_at' => now(),
                'expected_cash' => $expectedCash,
                'actual_cash' => $actual,
                'discrepancy' => $discrepancy,
                'status' => ShiftStatus::CLOSED,
                'notes' => $mergedNotes,
            ]);

            return $shift->fresh(['user:id,name']);
        });
    }
}
