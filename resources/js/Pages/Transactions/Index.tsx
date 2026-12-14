import { PageHeading } from '@/Components/Brand/RacingStripeBar';
import Pagination from '@/Components/Master/Pagination';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { PageProps } from '@/types';
import { PaginatedData, TransactionRecord } from '@/types/models';
import { formatRupiah } from '@/utils/currency';
import { Head, Link, router } from '@inertiajs/react';
import {
    Ban,
    CheckCircle2,
    Eye,
    Receipt,
    RotateCcw,
    Search,
    TrendingUp,
} from 'lucide-react';
import { FormEvent, useState } from 'react';

interface TransactionSummary {
    paid_count: number;
    void_count: number;
    total_omzet: number;
    total_profit?: number;
}

interface TransactionFilters {
    search: string;
    payment_method: string;
    status: string;
    date_from: string;
    date_to: string;
}

const PAYMENT_BADGE: Record<string, string> = {
    cash: 'border border-[#2A303E] bg-[#1C212B] text-slate-200',
    qris: 'border border-[#2A303E] bg-[#1C212B] text-slate-200',
    transfer: 'border border-[#2A303E] bg-[#1C212B] text-slate-200',
};

function formatDateTimeId(value: string): string {
    return new Date(value).toLocaleString('id-ID', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
    });
}

export default function TransactionsIndex({
    auth,
    transactions,
    summary,
    filters,
}: PageProps<{
    transactions: PaginatedData<TransactionRecord>;
    summary: TransactionSummary;
    filters: TransactionFilters;
}>) {
    const isOwner = auth.user.role === 'owner';

    const [search, setSearch] = useState(filters.search ?? '');
    const [paymentMethod, setPaymentMethod] = useState(
        filters.payment_method ?? '',
    );
    const [status, setStatus] = useState(filters.status ?? '');
    const [dateFrom, setDateFrom] = useState(filters.date_from ?? '');
    const [dateTo, setDateTo] = useState(filters.date_to ?? '');

    const applyFilter = (
        nextSearch = search,
        nextPayment = paymentMethod,
        nextStatus = status,
        nextFrom = dateFrom,
        nextTo = dateTo,
    ) => {
        router.get(
            route('transactions.index'),
            {
                search: nextSearch || undefined,
                payment_method: nextPayment || undefined,
                status: nextStatus || undefined,
                date_from: nextFrom || undefined,
                date_to: nextTo || undefined,
            },
            { preserveState: true, replace: true },
        );
    };

    const handleSubmit = (e: FormEvent) => {
        e.preventDefault();
        applyFilter();
    };

    const handleReset = () => {
        setSearch('');
        setPaymentMethod('');
        setStatus('');
        setDateFrom('');
        setDateTo('');
        router.get(route('transactions.index'));
    };

    return (
        <AuthenticatedLayout
            header={<PageHeading>Riwayat Transaksi</PageHeading>}
        >
            <Head title="Riwayat Transaksi" />

            <div className="space-y-5">
                {/* Summary Cards */}
                <div
                    className={`grid grid-cols-1 gap-4 ${
                        isOwner ? 'sm:grid-cols-3' : 'sm:grid-cols-2'
                    }`}
                >
                    <div className="rounded-xl border border-[#232834] bg-[#13161C] p-4">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-xs font-medium text-[#94A3B8]">
                                    Total Nota Lunas / Void
                                </p>
                                <p className="mt-1 text-2xl font-semibold tabular-nums text-[#F8FAFC]">
                                    {summary.paid_count}{' '}
                                    <span className="text-sm font-medium text-[#64748B]">
                                        Lunas
                                    </span>{' '}
                                    •{' '}
                                    <span className="text-lg text-red-400">
                                        {summary.void_count} Void
                                    </span>
                                </p>
                            </div>
                            <div className="rounded-lg border border-[#232834] bg-[#161A22] p-3 text-[#94A3B8]">
                                <Receipt className="h-5 w-5" />
                            </div>
                        </div>
                    </div>

                    <div className="rounded-xl border border-[#232834] bg-[#13161C] p-4">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-xs font-medium text-[#94A3B8]">
                                    Total Omzet (Nota Lunas)
                                </p>
                                <p className="mt-1 text-2xl font-semibold tabular-nums text-[#F8FAFC]">
                                    {formatRupiah(summary.total_omzet)}
                                </p>
                            </div>
                            <div className="rounded-lg border border-[#232834] bg-[#161A22] p-3 text-[#94A3B8]">
                                <CheckCircle2 className="h-5 w-5" />
                            </div>
                        </div>
                    </div>

                    {isOwner && summary.total_profit !== undefined && (
                        <div className="rounded-xl border border-[#232834] bg-[#13161C] p-4">
                            <div className="flex items-center justify-between">
                                <div>
                                    <p className="text-xs font-medium text-[#94A3B8]">
                                        Estimasi Laba Kotor
                                    </p>
                                    <p className="mt-1 text-2xl font-semibold tabular-nums text-[#F8FAFC]">
                                        {formatRupiah(summary.total_profit)}
                                    </p>
                                </div>
                                <div className="rounded-lg border border-[#232834] bg-[#161A22] p-3 text-[#94A3B8]">
                                    <TrendingUp className="h-5 w-5" />
                                </div>
                            </div>
                        </div>
                    )}
                </div>

                {/* Filter Bar */}
                <form
                    onSubmit={handleSubmit}
                    className="grid grid-cols-1 gap-3 rounded-xl border border-[#232834] bg-[#13161C] p-4 shadow-sm sm:grid-cols-2 lg:grid-cols-6"
                >
                    <div className="lg:col-span-2">
                        <label className="mb-1 block text-[11px] font-medium text-[#94A3B8]">
                            Cari Invoice / Plat Nomor / Pelanggan
                        </label>
                        <div className="relative">
                            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#94A3B8]" />
                            <input
                                type="text"
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                                placeholder="911-2026... / B 1234..."
                                className="w-full rounded-lg border-[#232834] bg-[#1C212B] pl-9 text-sm text-[#F8FAFC] placeholder-slate-500 focus:border-[#E11D2E] focus:ring-[#E11D2E]"
                            />
                        </div>
                    </div>

                    <div>
                        <label className="mb-1 block text-[11px] font-medium text-[#94A3B8]">
                            Metode Bayar
                        </label>
                        <select
                            value={paymentMethod}
                            onChange={(e) => {
                                setPaymentMethod(e.target.value);
                                applyFilter(
                                    search,
                                    e.target.value,
                                    status,
                                    dateFrom,
                                    dateTo,
                                );
                            }}
                            className="w-full rounded-lg border-[#232834] bg-[#1C212B] text-sm text-[#F8FAFC] focus:border-[#E11D2E] focus:ring-[#E11D2E]"
                        >
                            <option value="">Semua Metode</option>
                            <option value="cash">Tunai</option>
                            <option value="qris">QRIS</option>
                            <option value="transfer">Transfer Bank</option>
                        </select>
                    </div>

                    <div>
                        <label className="mb-1 block text-[11px] font-medium text-[#94A3B8]">
                            Status Nota
                        </label>
                        <select
                            value={status}
                            onChange={(e) => {
                                setStatus(e.target.value);
                                applyFilter(
                                    search,
                                    paymentMethod,
                                    e.target.value,
                                    dateFrom,
                                    dateTo,
                                );
                            }}
                            className="w-full rounded-lg border-[#232834] bg-[#1C212B] text-sm text-[#F8FAFC] focus:border-[#E11D2E] focus:ring-[#E11D2E]"
                        >
                            <option value="">Semua Status</option>
                            <option value="paid">Lunas (PAID)</option>
                            <option value="void">Dibatalkan (VOID)</option>
                        </select>
                    </div>

                    <div>
                        <label className="mb-1 block text-[11px] font-medium text-[#94A3B8]">
                            Dari Tanggal
                        </label>
                        <input
                            type="date"
                            value={dateFrom}
                            onChange={(e) => setDateFrom(e.target.value)}
                            className="w-full rounded-lg border-[#232834] bg-[#1C212B] text-sm text-[#F8FAFC] focus:border-[#E11D2E] focus:ring-[#E11D2E]"
                        />
                    </div>

                    <div>
                        <label className="mb-1 block text-[11px] font-medium text-[#94A3B8]">
                            Sampai Tanggal
                        </label>
                        <div className="flex gap-1.5">
                            <input
                                type="date"
                                value={dateTo}
                                onChange={(e) => setDateTo(e.target.value)}
                                className="w-full rounded-lg border-[#232834] bg-[#1C212B] text-sm text-[#F8FAFC] focus:border-[#E11D2E] focus:ring-[#E11D2E]"
                            />
                            <button
                                type="submit"
                                className="rounded-lg bg-[#E11D2E] px-3 py-2 text-xs font-semibold text-white hover:bg-[#BE1222]"
                            >
                                Filter
                            </button>
                            <button
                                type="button"
                                onClick={handleReset}
                                title="Reset filter"
                                className="rounded-lg border border-[#232834] bg-[#1C212B] p-2 text-[#94A3B8] hover:text-white"
                            >
                                <RotateCcw className="h-4 w-4" />
                            </button>
                        </div>
                    </div>
                </form>

                {/* Table */}
                <div className="overflow-hidden rounded-xl border border-[#232834] bg-[#13161C] shadow-sm">
                    <div className="overflow-x-auto">
                        <table className="min-w-full divide-y divide-[#232834] text-sm">
                            <thead className="bg-[#0E1117] text-left text-xs font-semibold uppercase tracking-wider text-[#94A3B8]">
                                <tr>
                                    <th className="px-4 py-3">No. Invoice</th>
                                    <th className="px-4 py-3">
                                        Pelanggan &amp; Motor
                                    </th>
                                    <th className="px-4 py-3">
                                        Kasir / Mekanik
                                    </th>
                                    <th className="px-4 py-3 text-center">
                                        Metode
                                    </th>
                                    <th className="px-4 py-3 text-center">
                                        Status
                                    </th>
                                    <th className="px-4 py-3 text-right">
                                        Total
                                    </th>
                                    {isOwner && (
                                        <th className="px-4 py-3 text-right">
                                            Est. Margin
                                        </th>
                                    )}
                                    <th className="px-4 py-3 text-right">
                                        Aksi
                                    </th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-[#232834] bg-[#13161C]">
                                {transactions.data.length === 0 ? (
                                    <tr>
                                        <td
                                            colSpan={isOwner ? 8 : 7}
                                            className="px-4 py-10 text-center text-[#94A3B8]"
                                        >
                                            Belum ada transaksi yang sesuai filter.
                                        </td>
                                    </tr>
                                ) : (
                                    transactions.data.map((tx) => {
                                        const isVoid = tx.status === 'void';

                                        return (
                                            <tr
                                                key={tx.id}
                                                className="hover:bg-[#1C212B]/60"
                                            >
                                                <td className="whitespace-nowrap px-4 py-3">
                                                    <div className="font-mono text-xs font-bold text-[#F8FAFC]">
                                                        {tx.invoice_no}
                                                    </div>
                                                    <div className="text-[11px] tabular-nums text-[#94A3B8]">
                                                        {formatDateTimeId(
                                                            tx.created_at,
                                                        )}
                                                    </div>
                                                </td>
                                                <td className="px-4 py-3 text-xs">
                                                    <div className="font-semibold text-[#F8FAFC]">
                                                        {tx.customer_name ||
                                                            (tx.transaction_type ===
                                                            'part_only'
                                                                ? 'Pembeli Retail'
                                                                : 'Pelanggan Umum')}
                                                    </div>
                                                    {(tx.vehicle_plate ||
                                                        tx.vehicle_model) && (
                                                        <div className="text-[#94A3B8]">
                                                            {tx.vehicle_model ??
                                                                '-'}{' '}
                                                            (
                                                            {tx.vehicle_plate ??
                                                                '-'}
                                                            )
                                                        </div>
                                                    )}
                                                </td>
                                                <td className="px-4 py-3 text-xs text-[#94A3B8]">
                                                    <div>
                                                        Kasir:{' '}
                                                        {tx.user?.name ?? '-'}
                                                    </div>
                                                    {tx.mechanic && (
                                                        <div>
                                                            Mekanik:{' '}
                                                            {tx.mechanic.name}
                                                        </div>
                                                    )}
                                                </td>
                                                <td className="whitespace-nowrap px-4 py-3 text-center">
                                                    <span
                                                        className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold uppercase ${
                                                            PAYMENT_BADGE[
                                                                tx
                                                                    .payment_method
                                                            ] ??
                                                            'border border-[#232834] bg-[#1C212B] text-slate-300'
                                                        }`}
                                                    >
                                                        {tx.payment_method ===
                                                        'cash'
                                                            ? 'Tunai'
                                                            : tx.payment_method}
                                                    </span>
                                                </td>
                                                <td className="whitespace-nowrap px-4 py-3 text-center">
                                                    {isVoid ? (
                                                        <span className="inline-flex items-center gap-1 rounded-full border border-[#2A303E] bg-[#1C212B] px-2.5 py-0.5 text-xs font-semibold text-red-400">
                                                            <Ban className="h-3 w-3" />
                                                            VOID
                                                        </span>
                                                    ) : (
                                                        <span className="inline-flex items-center gap-1.5 rounded-full border border-[#2A303E] bg-[#1C212B] px-2.5 py-0.5 text-xs font-semibold text-slate-200">
                                                            <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                                                            LUNAS
                                                        </span>
                                                    )}
                                                </td>
                                                <td
                                                    className={`whitespace-nowrap px-4 py-3 text-right font-semibold tabular-nums ${
                                                        isVoid
                                                            ? 'text-[#64748B] line-through'
                                                            : 'text-[#F8FAFC]'
                                                    }`}
                                                >
                                                    {formatRupiah(
                                                        tx.total_amount,
                                                    )}
                                                </td>
                                                {isOwner && (
                                                    <td className="whitespace-nowrap px-4 py-3 text-right text-xs font-semibold tabular-nums">
                                                        {isVoid ? (
                                                            <span className="text-[#64748B]">
                                                                -
                                                            </span>
                                                        ) : (
                                                            <span className="text-[#F8FAFC]">
                                                                {formatRupiah(
                                                                    tx.estimated_profit ??
                                                                        0,
                                                                )}
                                                            </span>
                                                        )}
                                                    </td>
                                                )}
                                                <td className="whitespace-nowrap px-4 py-3 text-right">
                                                    <Link
                                                        href={route(
                                                            'transactions.show',
                                                            tx.id,
                                                        )}
                                                        className="inline-flex items-center gap-1 rounded-lg border border-[#232834] bg-[#1C212B] px-2.5 py-1.5 text-xs font-semibold text-slate-200 hover:border-[#E11D2E]"
                                                    >
                                                        <Eye className="h-3.5 w-3.5" />
                                                        Detail
                                                    </Link>
                                                </td>
                                            </tr>
                                        );
                                    })
                                )}
                            </tbody>
                        </table>
                    </div>

                    <Pagination
                        links={transactions.links}
                        from={transactions.from}
                        to={transactions.to}
                        total={transactions.total}
                    />
                </div>
            </div>
        </AuthenticatedLayout>
    );
}
