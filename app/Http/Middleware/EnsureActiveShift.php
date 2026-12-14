<?php

namespace App\Http\Middleware;

use App\Enums\ShiftStatus;
use App\Models\CashierShift;
use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class EnsureActiveShift
{
    /**
     * Pastikan ada shift kasir yang berstatus OPEN sebelum membuka halaman POS.
     */
    public function handle(Request $request, Closure $next): Response
    {
        $hasActiveShift = CashierShift::where('status', ShiftStatus::OPEN->value)->exists();

        if (! $hasActiveShift) {
            return redirect()
                ->route('shifts.index')
                ->with('warning', 'Silakan buka shift kasir terlebih dahulu sebelum memulai transaksi.');
        }

        return $next($request);
    }
}
