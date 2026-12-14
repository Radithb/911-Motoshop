import { PageHeading } from '@/Components/Brand/RacingStripeBar';
import KpiCards from '@/Components/Dashboard/KpiCards';
import LowStockAlert from '@/Components/Dashboard/LowStockAlert';
import PaymentBreakdown from '@/Components/Dashboard/PaymentBreakdown';
import RevenueProfitChart from '@/Components/Dashboard/RevenueProfitChart';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { PageProps } from '@/types';
import { DashboardReportProps } from '@/types/models';
import { formatRupiah } from '@/utils/currency';
import { Head, Link, router } from '@inertiajs/react';
import {
    Ban,
    Calendar,
    Clock,
    Package,
    ShoppingCart,
    Wrench,
} from 'lucide-react';
import { FormEvent, useState } from 'react';

const PRESETS = [
    { id: 'today', label: 'Hari Ini' },
    { id: '7d', label: '7 Hari' },
    { id: '30d', label: '30 Hari' },
    { id: 'custom', label: 'Custom' },
] as const;

export default function DashboardIndex({
    kpi,
    paymentBreakdown,
    dailyTrend,
    topProducts,
    topServices,
    lowStockProducts,
    lowStockTotalCount,
    recentClosedShifts,
    recentVoidTransactions,
    filters,
}: PageProps<DashboardReportProps>) {
    const [preset, setPreset] = useState(filters.preset ?? 'today');
    const [dateFrom, setDateFrom] = useState(filters.date_from ?? '');
    const [dateTo, setDateTo] = useState(filters.date_to ?? '');

    const applyPreset = (nextPreset: string) => {
        setPreset(nextPreset);
        if (nextPreset === 'custom') {
            return;
        }
        router.get(
            route('dashboard'),
            { preset: nextPreset },
            { preserveState: true, replace: true },
        );
    };

    const handleCustomSubmit = (e: FormEvent) => {
        e.preventDefault();
        router.get(
            route('dashboard'),
            {
                preset: 'custom',
                date_from: dateFrom,
                date_to: dateTo,
            },
            { preserveState: true, replace: true },
        );
    };

    return (
        <AuthenticatedLayout
            header={<PageHeading>Dashboard Monitoring Owner</PageHeading>}
        >
            <Head title="Dashboard Monitoring Owner" />

            <div className="space-y-5">
                {/* Mobile-first Filter Bar */}
                <div className="flex flex-col gap-3 rounded-2xl border border-[#232834] bg-[#13161C] p-4 shadow-sm lg:flex-row lg:items-center lg:justify-between">
                    <div className="flex flex-wrap items-center gap-2">
                        <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#94A3B8]">
                            <Calendar className="h-4 w-4 text-[#E11D2E]" />
                            Periode:
                        </span>
                        <div className="flex flex-wrap gap-1.5">
                            {PRESETS.map((p) => (
                                <button
                                    key={p.id}
                                    type="button"
                                    onClick={() => applyPreset(p.id)}
                                    className={`rounded-lg border px-3 py-1.5 text-xs font-bold transition ${
                                        preset === p.id
                                            ? 'border-[#E11D2E] bg-[#E11D2E] text-white'
                                            : 'border-[#232834] bg-[#1C212B] text-[#94A3B8] hover:border-slate-500 hover:text-white'
                                    }`}
                                >
                                    {p.label}
                                </button>
                            ))}
                        </div>
                        <span className="text-xs tabular-nums text-[#94A3B8]">
                            ({filters.date_from} s/d {filters.date_to})
                        </span>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                        {preset === 'custom' && (
                            <form
                                onSubmit={handleCustomSubmit}
                                className="flex flex-wrap items-center gap-2"
                            >
                                <input
                                    type="date"
                                    value={dateFrom}
                                    onChange={(e) =>
                                        setDateFrom(e.target.value)
                                    }
                                    className="rounded-lg border-[#232834] bg-[#1C212B] py-1.5 text-xs text-[#F8FAFC] focus:border-[#E11D2E] focus:ring-[#E11D2E]"
                                    required
                                />
                                <span className="text-xs text-[#94A3B8]">
                                    s/d
                                </span>
                                <input
                                    type="date"
                                    value={dateTo}
                                    onChange={(e) => setDateTo(e.target.value)}
                                    className="rounded-lg border-[#232834] bg-[#1C212B] py-1.5 text-xs text-[#F8FAFC] focus:border-[#E11D2E] focus:ring-[#E11D2E]"
                                    required
                                />
                                <button
                                    type="submit"
                                    className="rounded-lg bg-[#E11D2E] px-3 py-1.5 text-xs font-bold text-white hover:bg-[#BE1222]"
                                >
                                    Terapkan
                                </button>
                            </form>
                        )}

                        <Link
                            href={route('pos.index')}
                            className="inline-flex items-center gap-1.5 rounded-lg bg-[#E11D2E] px-3.5 py-2 text-xs font-bold text-white shadow-sm transition hover:bg-[#BE1222]"
                        >
                            <ShoppingCart className="h-3.5 w-3.5" />
                            Buka Kasir POS
                        </Link>
                    </div>
                </div>

                {/* KPI Cards */}
                <KpiCards kpi={kpi} />

                {/* Chart & Payment Breakdown */}
                <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
                    <div className="lg:col-span-2">
                        <RevenueProfitChart data={dailyTrend} />
                    </div>
                    <div>
                        <PaymentBreakdown items={paymentBreakdown} />
                    </div>
                </div>

                {/* Top 5 Sparepart, Top 5 Jasa & Low Stock Alert */}
                <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
                    {/* Top 5 Sparepart */}
                    <div className="rounded-xl border border-[#232834] bg-[#13161C] p-5">
                        <div className="mb-4 flex items-center gap-2">
                            <div className="rounded-lg border border-[#232834] bg-[#161A22] p-2 text-[#94A3B8]">
                                <Package className="h-4 w-4" />
                            </div>
                            <div>
                                <h3 className="text-sm font-bold text-[#F8FAFC]">
                                    Top 5 Sparepart Terlaris
                                </h3>
                                <p className="text-xs text-[#64748B]">
                                    Berdasarkan qty terjual (nota lunas).
                                </p>
                            </div>
                        </div>

                        {topProducts.length === 0 ? (
                            <p className="py-8 text-center text-xs text-[#94A3B8]">
                                Belum ada penjualan sparepart pada periode ini.
                            </p>
                        ) : (
                            <div className="divide-y divide-[#232834]">
                                {topProducts.map((item, idx) => (
                                    <div
                                        key={item.item_id}
                                        className="flex items-center justify-between gap-3 py-2.5 text-xs"
                                    >
                                        <div className="flex min-w-0 items-center gap-2.5">
                                            <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full border border-[#232834] bg-[#1C212B] font-bold tabular-nums text-[#F8FAFC]">
                                                {idx + 1}
                                            </span>
                                            <div className="min-w-0">
                                                <div className="truncate font-semibold text-[#F8FAFC]">
                                                    {item.name}
                                                </div>
                                                <div className="text-[11px] tabular-nums text-[#64748B]">
                                                    {item.total_qty} terjual
                                                </div>
                                            </div>
                                        </div>
                                        <div className="shrink-0 text-right">
                                            <div className="font-semibold tabular-nums text-[#F8FAFC]">
                                                {formatRupiah(
                                                    item.total_revenue,
                                                )}
                                            </div>
                                            {item.total_profit !== undefined && (
                                                <div className="text-[11px] font-medium tabular-nums text-[#64748B]">
                                                    Laba:{' '}
                                                    {formatRupiah(
                                                        item.total_profit,
                                                    )}
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>

                    {/* Top 5 Jasa */}
                    <div className="rounded-xl border border-[#232834] bg-[#13161C] p-5">
                        <div className="mb-4 flex items-center gap-2">
                            <div className="rounded-lg border border-[#232834] bg-[#161A22] p-2 text-[#94A3B8]">
                                <Wrench className="h-4 w-4" />
                            </div>
                            <div>
                                <h3 className="text-sm font-bold text-[#F8FAFC]">
                                    Top 5 Jasa Servis Terlaris
                                </h3>
                                <p className="text-xs text-[#64748B]">
                                    Layanan bengkel paling sering dikerjakan.
                                </p>
                            </div>
                        </div>

                        {topServices.length === 0 ? (
                            <p className="py-8 text-center text-xs text-[#94A3B8]">
                                Belum ada transaksi jasa pada periode ini.
                            </p>
                        ) : (
                            <div className="divide-y divide-[#232834]">
                                {topServices.map((item, idx) => (
                                    <div
                                        key={item.item_id}
                                        className="flex items-center justify-between gap-3 py-2.5 text-xs"
                                    >
                                        <div className="flex min-w-0 items-center gap-2.5">
                                            <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full border border-[#232834] bg-[#1C212B] font-bold tabular-nums text-[#F8FAFC]">
                                                {idx + 1}
                                            </span>
                                            <div className="min-w-0">
                                                <div className="truncate font-semibold text-[#F8FAFC]">
                                                    {item.name}
                                                </div>
                                                <div className="text-[11px] tabular-nums text-[#64748B]">
                                                    {item.total_qty} kali servis
                                                </div>
                                            </div>
                                        </div>
                                        <div className="shrink-0 font-semibold tabular-nums text-[#F8FAFC]">
                                            {formatRupiah(item.total_revenue)}
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>

                    {/* Alert Stok Menipis */}
                    <LowStockAlert
                        products={lowStockProducts}
                        totalCount={lowStockTotalCount}
                    />
                </div>

                {/* 5 Riwayat Tutup Shift Terbaru & 5 Transaksi Void Terbaru */}
                <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
                    {/* Recent Closed Shifts */}
                    <div className="rounded-xl border border-[#232834] bg-[#13161C] p-5">
                        <div className="mb-4 flex items-center justify-between">
                            <div className="flex items-center gap-2">
                                <div className="rounded-lg border border-[#232834] bg-[#161A22] p-2 text-[#94A3B8]">
                                    <Clock className="h-4 w-4" />
                                </div>
                                <div>
                                    <h3 className="text-sm font-bold text-[#F8FAFC]">
                                        5 Riwayat Tutup Shift Terbaru
                                    </h3>
                                    <p className="text-xs text-[#64748B]">
                                        Pantau selisih uang tunai laci kasir.
                                    </p>
                                </div>
                            </div>
                            <Link
                                href={route('shifts.index')}
                                className="text-xs font-semibold text-[#94A3B8] transition hover:text-[#F8FAFC]"
                            >
                                Semua Shift
                            </Link>
                        </div>

                        {recentClosedShifts.length === 0 ? (
                            <p className="py-6 text-center text-xs text-[#94A3B8]">
                                Belum ada shift yang ditutup.
                            </p>
                        ) : (
                            <div className="divide-y divide-[#232834]">
                                {recentClosedShifts.map((shift) => {
                                    const disc = Number(shift.discrepancy ?? 0);

                                    return (
                                        <div
                                            key={shift.id}
                                            className="flex flex-wrap items-center justify-between gap-2 py-2.5 text-xs"
                                        >
                                            <div>
                                                <div className="font-semibold text-[#F8FAFC]">
                                                    {shift.user?.name ?? '-'}
                                                </div>
                                                <div className="text-[11px] text-[#64748B]">
                                                    Tutup:{' '}
                                                    {shift.closed_at
                                                        ? new Date(
                                                              shift.closed_at,
                                                          ).toLocaleString(
                                                              'id-ID',
                                                          )
                                                        : '-'}
                                                </div>
                                            </div>
                                            <div className="text-right">
                                                <div className="font-semibold tabular-nums text-[#F8FAFC]">
                                                    Aktual:{' '}
                                                    {formatRupiah(
                                                        shift.actual_cash ?? 0,
                                                    )}
                                                </div>
                                                <span
                                                    className={`mt-0.5 inline-flex items-center gap-1.5 rounded-full border border-[#2A303E] bg-[#1C212B] px-2 py-0.5 text-[11px] font-semibold tabular-nums ${
                                                        disc < 0
                                                            ? 'text-red-400'
                                                            : 'text-slate-200'
                                                    }`}
                                                >
                                                    <span
                                                        className={`h-1.5 w-1.5 rounded-full ${
                                                            disc === 0
                                                                ? 'bg-emerald-500'
                                                                : disc > 0
                                                                  ? 'bg-amber-500'
                                                                  : 'bg-red-500'
                                                        }`}
                                                    />
                                                    Selisih:{' '}
                                                    {disc > 0
                                                        ? `+${formatRupiah(disc)}`
                                                        : formatRupiah(disc)}
                                                </span>
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>
                        )}
                    </div>

                    {/* Recent Void Transactions */}
                    <div className="rounded-xl border border-[#232834] bg-[#13161C] p-5">
                        <div className="mb-4 flex items-center justify-between">
                            <div className="flex items-center gap-2">
                                <div className="rounded-lg border border-[#232834] bg-[#161A22] p-2 text-[#94A3B8]">
                                    <Ban className="h-4 w-4" />
                                </div>
                                <div>
                                    <h3 className="text-sm font-bold text-[#F8FAFC]">
                                        5 Transaksi Void Terbaru
                                    </h3>
                                    <p className="text-xs text-[#64748B]">
                                        Audit pembatalan nota &amp; pengembalian stok.
                                    </p>
                                </div>
                            </div>
                            <Link
                                href={route('transactions.index', {
                                    status: 'void',
                                })}
                                className="text-xs font-semibold text-[#94A3B8] transition hover:text-[#F8FAFC]"
                            >
                                Lihat Semua
                            </Link>
                        </div>

                        {recentVoidTransactions.length === 0 ? (
                            <p className="py-6 text-center text-xs text-[#94A3B8]">
                                Tidak ada transaksi void.
                            </p>
                        ) : (
                            <div className="divide-y divide-[#232834]">
                                {recentVoidTransactions.map((tx) => (
                                    <Link
                                        key={tx.id}
                                        href={route('transactions.show', tx.id)}
                                        className="flex items-start justify-between gap-3 rounded-lg px-2 py-2.5 text-xs transition hover:bg-[#1C212B]"
                                    >
                                        <div className="min-w-0">
                                            <div className="font-mono font-bold text-[#F8FAFC]">
                                                {tx.invoice_no}
                                            </div>
                                            <div className="truncate text-[11px] text-red-400">
                                                Alasan: {tx.void_reason || '-'}
                                            </div>
                                            <div className="text-[10px] text-[#94A3B8]">
                                                Otorisasi: {tx.voided_by_name} •{' '}
                                                {tx.voided_at
                                                    ? new Date(
                                                          tx.voided_at,
                                                      ).toLocaleString('id-ID')
                                                    : '-'}
                                            </div>
                                        </div>
                                        <div className="shrink-0 font-bold tabular-nums text-[#94A3B8] line-through">
                                            {formatRupiah(tx.total_amount)}
                                        </div>
                                    </Link>
                                ))}
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </AuthenticatedLayout>
    );
}
