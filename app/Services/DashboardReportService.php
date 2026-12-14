<?php

namespace App\Services;

use App\Enums\PaymentMethod;
use App\Enums\ShiftStatus;
use App\Enums\TransactionStatus;
use App\Enums\TransactionType;
use App\Models\CashierShift;
use App\Models\Product;
use App\Models\Transaction;
use Carbon\Carbon;
use Carbon\CarbonPeriod;

class DashboardReportService
{
    /**
     * Agregasi omzet bersih, HPP, laba kotor, metode pembayaran (Tunai/QRIS/Transfer),
     * tren harian, top items, alert stok menipis, riwayat shift, dan transaksi void.
     *
     * @return array<string, mixed>
     */
    public function getReport(string $preset = 'today', ?string $dateFrom = null, ?string $dateTo = null): array
    {
        [$start, $end, $resolvedPreset] = $this->resolveDateRange($preset, $dateFrom, $dateTo);

        $paidTransactions = Transaction::query()
            ->with('items:id,transaction_id,item_type,item_id,item_name_snapshot,qty,buy_price_snapshot,sell_price_snapshot,subtotal')
            ->where('status', TransactionStatus::PAID->value)
            ->whereBetween('created_at', [$start, $end])
            ->get();

        $voidCount = Transaction::query()
            ->where('status', TransactionStatus::VOID->value)
            ->whereBetween('created_at', [$start, $end])
            ->count();

        $totalRevenue = 0.0;
        $totalHpp = 0.0;
        $serviceTransactions = 0;
        $partOnlyTransactions = 0;

        $paymentTotals = [
            PaymentMethod::CASH->value => ['total' => 0.0, 'count' => 0],
            PaymentMethod::QRIS->value => ['total' => 0.0, 'count' => 0],
            PaymentMethod::TRANSFER->value => ['total' => 0.0, 'count' => 0],
        ];

        $dailyBuckets = [];
        foreach (CarbonPeriod::create($start->copy()->startOfDay(), $end->copy()->startOfDay()) as $day) {
            $key = $day->toDateString();
            $dailyBuckets[$key] = [
                'date' => $key,
                'label' => $day->translatedFormat('d M'),
                'revenue' => 0.0,
                'profit' => 0.0,
                'transactions' => 0,
            ];
        }

        $productStats = [];
        $serviceStats = [];

        foreach ($paidTransactions as $tx) {
            $txRevenue = (float) $tx->total_amount;
            $txHpp = (float) $tx->items->sum(
                fn ($item) => (int) $item->qty * (float) $item->buy_price_snapshot
            );
            $txProfit = $txRevenue - $txHpp;

            $totalRevenue += $txRevenue;
            $totalHpp += $txHpp;

            $txType = is_string($tx->transaction_type)
                ? $tx->transaction_type
                : $tx->transaction_type->value;

            if ($txType === TransactionType::SERVICE->value) {
                $serviceTransactions++;
            } else {
                $partOnlyTransactions++;
            }

            $method = is_string($tx->payment_method)
                ? $tx->payment_method
                : $tx->payment_method->value;

            if (isset($paymentTotals[$method])) {
                $paymentTotals[$method]['total'] += $txRevenue;
                $paymentTotals[$method]['count']++;
            }

            $dateKey = $tx->created_at?->toDateString();
            if ($dateKey && isset($dailyBuckets[$dateKey])) {
                $dailyBuckets[$dateKey]['revenue'] += $txRevenue;
                $dailyBuckets[$dateKey]['profit'] += $txProfit;
                $dailyBuckets[$dateKey]['transactions']++;
            }

            foreach ($tx->items as $item) {
                $qty = (int) $item->qty;
                $itemRevenue = (float) $item->subtotal;
                $itemHpp = $qty * (float) $item->buy_price_snapshot;

                if ($item->item_type === 'product') {
                    $id = $item->item_id;
                    if (! isset($productStats[$id])) {
                        $productStats[$id] = [
                            'item_id' => $id,
                            'name' => $item->item_name_snapshot,
                            'total_qty' => 0,
                            'total_revenue' => 0.0,
                            'total_profit' => 0.0,
                        ];
                    }
                    $productStats[$id]['total_qty'] += $qty;
                    $productStats[$id]['total_revenue'] += $itemRevenue;
                    $productStats[$id]['total_profit'] += ($itemRevenue - $itemHpp);
                } else {
                    $id = $item->item_id;
                    if (! isset($serviceStats[$id])) {
                        $serviceStats[$id] = [
                            'item_id' => $id,
                            'name' => $item->item_name_snapshot,
                            'total_qty' => 0,
                            'total_revenue' => 0.0,
                        ];
                    }
                    $serviceStats[$id]['total_qty'] += $qty;
                    $serviceStats[$id]['total_revenue'] += $itemRevenue;
                }
            }
        }

        $totalRevenue = round($totalRevenue, 2);
        $totalHpp = round($totalHpp, 2);
        $grossProfit = round($totalRevenue - $totalHpp, 2);
        $profitMarginPct = $totalRevenue > 0
            ? round(($grossProfit / $totalRevenue) * 100, 1)
            : 0.0;

        $paymentLabels = [
            PaymentMethod::CASH->value => 'Tunai',
            PaymentMethod::QRIS->value => 'QRIS',
            PaymentMethod::TRANSFER->value => 'Transfer Bank',
        ];

        $paymentBreakdown = collect($paymentTotals)->map(function ($row, $method) use ($totalRevenue, $paymentLabels) {
            $total = round($row['total'], 2);

            return [
                'method' => $method,
                'label' => $paymentLabels[$method],
                'total' => $total,
                'count' => $row['count'],
                'percentage' => $totalRevenue > 0 ? round(($total / $totalRevenue) * 100, 1) : 0.0,
            ];
        })->values()->all();

        $dailyTrend = collect($dailyBuckets)->map(fn ($day) => [
            'date' => $day['date'],
            'label' => $day['label'],
            'revenue' => round($day['revenue'], 2),
            'profit' => round($day['profit'], 2),
            'transactions' => $day['transactions'],
        ])->values()->all();

        $topProducts = collect($productStats)
            ->sortByDesc('total_qty')
            ->take(5)
            ->map(fn ($row) => [
                'item_id' => $row['item_id'],
                'name' => $row['name'],
                'total_qty' => $row['total_qty'],
                'total_revenue' => round($row['total_revenue'], 2),
                'total_profit' => round($row['total_profit'], 2),
            ])
            ->values()
            ->all();

        $topServices = collect($serviceStats)
            ->sortByDesc('total_qty')
            ->take(5)
            ->map(fn ($row) => [
                'item_id' => $row['item_id'],
                'name' => $row['name'],
                'total_qty' => $row['total_qty'],
                'total_revenue' => round($row['total_revenue'], 2),
            ])
            ->values()
            ->all();

        $lowStockBase = Product::query()
            ->with('category:id,name')
            ->where('is_active', true)
            ->whereColumn('stock', '<=', 'min_stock');

        $lowStockTotalCount = (clone $lowStockBase)->count();
        $lowStockProducts = $lowStockBase
            ->select(['id', 'category_id', 'sku', 'name', 'stock', 'min_stock', 'unit'])
            ->orderBy('stock')
            ->orderBy('name')
            ->limit(15)
            ->get();

        $recentClosedShifts = CashierShift::query()
            ->with('user:id,name')
            ->where('status', ShiftStatus::CLOSED->value)
            ->orderByDesc('closed_at')
            ->limit(5)
            ->get();

        $recentVoidTransactions = Transaction::query()
            ->with(['user:id,name', 'voidedBy:id,name'])
            ->where('status', TransactionStatus::VOID->value)
            ->orderByDesc('voided_at')
            ->limit(5)
            ->get()
            ->map(fn (Transaction $tx) => [
                'id' => $tx->id,
                'invoice_no' => $tx->invoice_no,
                'total_amount' => $tx->total_amount,
                'void_reason' => $tx->void_reason,
                'voided_at' => $tx->voided_at?->toISOString(),
                'cashier_name' => $tx->user?->name ?? '-',
                'voided_by_name' => $tx->voidedBy?->name ?? '-',
            ])
            ->values()
            ->all();

        return [
            'kpi' => [
                'total_revenue' => $totalRevenue,
                'total_hpp' => $totalHpp,
                'gross_profit' => $grossProfit,
                'profit_margin_pct' => $profitMarginPct,
                'total_transactions' => $paidTransactions->count(),
                'service_transactions' => $serviceTransactions,
                'part_only_transactions' => $partOnlyTransactions,
                'void_transactions' => $voidCount,
            ],
            'paymentBreakdown' => $paymentBreakdown,
            'dailyTrend' => $dailyTrend,
            'topProducts' => $topProducts,
            'topServices' => $topServices,
            'lowStockProducts' => $lowStockProducts,
            'lowStockTotalCount' => $lowStockTotalCount,
            'recentClosedShifts' => $recentClosedShifts,
            'recentVoidTransactions' => $recentVoidTransactions,
            'filters' => [
                'preset' => $resolvedPreset,
                'date_from' => $start->toDateString(),
                'date_to' => $end->toDateString(),
            ],
        ];
    }

    /**
     * @return array{0: Carbon, 1: Carbon, 2: string}
     */
    private function resolveDateRange(string $preset, ?string $dateFrom, ?string $dateTo): array
    {
        $now = now();

        if ($preset === 'custom' && $dateFrom && $dateTo) {
            try {
                $start = Carbon::parse($dateFrom)->startOfDay();
                $end = Carbon::parse($dateTo)->endOfDay();
                if ($start->greaterThan($end)) {
                    [$start, $end] = [$end->copy()->startOfDay(), $start->copy()->endOfDay()];
                }

                return [$start, $end, 'custom'];
            } catch (\Throwable) {
                // Fallback ke hari ini jika format tanggal tidak valid
            }
        }

        if ($preset === '7d') {
            return [$now->copy()->subDays(6)->startOfDay(), $now->copy()->endOfDay(), '7d'];
        }

        if ($preset === '30d') {
            return [$now->copy()->subDays(29)->startOfDay(), $now->copy()->endOfDay(), '30d'];
        }

        return [$now->copy()->startOfDay(), $now->copy()->endOfDay(), 'today'];
    }
}
