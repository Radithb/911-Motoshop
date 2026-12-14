import { PageHeading } from '@/Components/Brand/RacingStripeBar';
import Pagination from '@/Components/Master/Pagination';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { PageProps } from '@/types';
import {
    PaginatedData,
    Product,
    StockMovement,
    StockMovementType,
} from '@/types/models';
import { Head, Link, router } from '@inertiajs/react';
import {
    ArrowDownLeft,
    ArrowUpRight,
    ClipboardEdit,
    RotateCcw,
    Search,
    Undo2,
} from 'lucide-react';
import { FormEvent, useState } from 'react';

interface MovementSummary {
    in: number;
    out: number;
    adjustment: number;
    void_return: number;
}

interface MovementFilters {
    product_id: string;
    type: string;
    date_from: string;
    date_to: string;
    search: string;
}

const TYPE_META: Record<
    StockMovementType,
    { label: string; dotClass: string }
> = {
    in: {
        label: 'Masuk (Restock)',
        dotClass: 'bg-emerald-500',
    },
    out: {
        label: 'Keluar (POS)',
        dotClass: 'bg-blue-500',
    },
    adjustment: {
        label: 'Stock Opname',
        dotClass: 'bg-amber-500',
    },
    void_return: {
        label: 'Retur Void',
        dotClass: 'bg-red-500',
    },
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

export default function StockMovementsIndex({
    movements,
    products,
    summary,
    filters,
}: PageProps<{
    movements: PaginatedData<StockMovement>;
    products: Pick<Product, 'id' | 'sku' | 'name'>[];
    summary: MovementSummary;
    filters: MovementFilters;
}>) {
    const [productId, setProductId] = useState(filters.product_id ?? '');
    const [type, setType] = useState(filters.type ?? '');
    const [dateFrom, setDateFrom] = useState(filters.date_from ?? '');
    const [dateTo, setDateTo] = useState(filters.date_to ?? '');
    const [search, setSearch] = useState(filters.search ?? '');

    const applyFilter = (
        nextProduct = productId,
        nextType = type,
        nextFrom = dateFrom,
        nextTo = dateTo,
        nextSearch = search,
    ) => {
        router.get(
            route('stock-movements.index'),
            {
                product_id: nextProduct || undefined,
                type: nextType || undefined,
                date_from: nextFrom || undefined,
                date_to: nextTo || undefined,
                search: nextSearch || undefined,
            },
            { preserveState: true, replace: true },
        );
    };

    const handleSubmit = (e: FormEvent) => {
        e.preventDefault();
        applyFilter();
    };

    const handleReset = () => {
        setProductId('');
        setType('');
        setDateFrom('');
        setDateTo('');
        setSearch('');
        router.get(route('stock-movements.index'));
    };

    return (
        <AuthenticatedLayout header={<PageHeading>Audit Kartu Stok</PageHeading>}>
            <Head title="Audit Kartu Stok" />

            <div className="space-y-5">
                {/* Summary Type Cards */}
                <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
                    <button
                        type="button"
                        onClick={() => {
                            const next = type === 'in' ? '' : 'in';
                            setType(next);
                            applyFilter(
                                productId,
                                next,
                                dateFrom,
                                dateTo,
                                search,
                            );
                        }}
                        className={`rounded-xl border p-4 text-left transition ${
                            type === 'in'
                                ? 'border-[#E11D2E] bg-[#1C212B]'
                                : 'border-[#232834] bg-[#13161C] hover:bg-[#1C212B]'
                        }`}
                    >
                        <div className="flex items-center justify-between">
                            <span className="text-xs font-medium text-[#94A3B8]">
                                Barang Masuk (IN)
                            </span>
                            <ArrowDownLeft className="h-4 w-4 text-[#94A3B8]" />
                        </div>
                        <p className="mt-1 text-2xl font-semibold tabular-nums text-[#F8FAFC]">
                            {summary.in}
                        </p>
                    </button>

                    <button
                        type="button"
                        onClick={() => {
                            const next = type === 'out' ? '' : 'out';
                            setType(next);
                            applyFilter(
                                productId,
                                next,
                                dateFrom,
                                dateTo,
                                search,
                            );
                        }}
                        className={`rounded-xl border p-4 text-left transition ${
                            type === 'out'
                                ? 'border-[#E11D2E] bg-[#1C212B]'
                                : 'border-[#232834] bg-[#13161C] hover:bg-[#1C212B]'
                        }`}
                    >
                        <div className="flex items-center justify-between">
                            <span className="text-xs font-medium text-[#94A3B8]">
                                Terjual (OUT)
                            </span>
                            <ArrowUpRight className="h-4 w-4 text-[#94A3B8]" />
                        </div>
                        <p className="mt-1 text-2xl font-semibold tabular-nums text-[#F8FAFC]">
                            {summary.out}
                        </p>
                    </button>

                    <button
                        type="button"
                        onClick={() => {
                            const next =
                                type === 'adjustment' ? '' : 'adjustment';
                            setType(next);
                            applyFilter(
                                productId,
                                next,
                                dateFrom,
                                dateTo,
                                search,
                            );
                        }}
                        className={`rounded-xl border p-4 text-left transition ${
                            type === 'adjustment'
                                ? 'border-[#E11D2E] bg-[#1C212B]'
                                : 'border-[#232834] bg-[#13161C] hover:bg-[#1C212B]'
                        }`}
                    >
                        <div className="flex items-center justify-between">
                            <span className="text-xs font-medium text-[#94A3B8]">
                                Stock Opname
                            </span>
                            <ClipboardEdit className="h-4 w-4 text-[#94A3B8]" />
                        </div>
                        <p className="mt-1 text-2xl font-semibold tabular-nums text-[#F8FAFC]">
                            {summary.adjustment}
                        </p>
                    </button>

                    <button
                        type="button"
                        onClick={() => {
                            const next =
                                type === 'void_return' ? '' : 'void_return';
                            setType(next);
                            applyFilter(
                                productId,
                                next,
                                dateFrom,
                                dateTo,
                                search,
                            );
                        }}
                        className={`rounded-xl border p-4 text-left transition ${
                            type === 'void_return'
                                ? 'border-[#E11D2E] bg-[#1C212B]'
                                : 'border-[#232834] bg-[#13161C] hover:bg-[#1C212B]'
                        }`}
                    >
                        <div className="flex items-center justify-between">
                            <span className="text-xs font-medium text-[#94A3B8]">
                                Retur Void
                            </span>
                            <Undo2 className="h-4 w-4 text-[#94A3B8]" />
                        </div>
                        <p className="mt-1 text-2xl font-semibold tabular-nums text-[#F8FAFC]">
                            {summary.void_return}
                        </p>
                    </button>
                </div>

                {/* Filter Bar */}
                <form
                    onSubmit={handleSubmit}
                    className="grid grid-cols-1 gap-3 rounded-xl border border-[#232834] bg-[#13161C] p-4 shadow-sm sm:grid-cols-2 lg:grid-cols-6"
                >
                    <div className="lg:col-span-2">
                        <label className="mb-1 block text-[11px] font-medium text-[#94A3B8]">
                            Produk Sparepart
                        </label>
                        <select
                            value={productId}
                            onChange={(e) => {
                                setProductId(e.target.value);
                                applyFilter(
                                    e.target.value,
                                    type,
                                    dateFrom,
                                    dateTo,
                                    search,
                                );
                            }}
                            className="w-full rounded-lg border-[#232834] bg-[#1C212B] text-sm text-[#F8FAFC] focus:border-[#E11D2E] focus:ring-[#E11D2E]"
                        >
                            <option value="">Semua Produk</option>
                            {products.map((prod) => (
                                <option key={prod.id} value={prod.id}>
                                    {prod.sku} — {prod.name}
                                </option>
                            ))}
                        </select>
                    </div>

                    <div>
                        <label className="mb-1 block text-[11px] font-medium text-[#94A3B8]">
                            Tipe Mutasi
                        </label>
                        <select
                            value={type}
                            onChange={(e) => {
                                setType(e.target.value);
                                applyFilter(
                                    productId,
                                    e.target.value,
                                    dateFrom,
                                    dateTo,
                                    search,
                                );
                            }}
                            className="w-full rounded-lg border-[#232834] bg-[#1C212B] text-sm text-[#F8FAFC] focus:border-[#E11D2E] focus:ring-[#E11D2E]"
                        >
                            <option value="">Semua Tipe</option>
                            <option value="in">Masuk (Restock)</option>
                            <option value="out">Keluar (POS)</option>
                            <option value="adjustment">Stock Opname</option>
                            <option value="void_return">Retur Void</option>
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
                        <input
                            type="date"
                            value={dateTo}
                            onChange={(e) => setDateTo(e.target.value)}
                            className="w-full rounded-lg border-[#232834] bg-[#1C212B] text-sm text-[#F8FAFC] focus:border-[#E11D2E] focus:ring-[#E11D2E]"
                        />
                    </div>

                    <div>
                        <label className="mb-1 block text-[11px] font-medium text-[#94A3B8]">
                            Cari Catatan / SKU
                        </label>
                        <div className="flex gap-1.5">
                            <div className="relative flex-1">
                                <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#94A3B8]" />
                                <input
                                    type="text"
                                    value={search}
                                    onChange={(e) => setSearch(e.target.value)}
                                    placeholder="Kata kunci..."
                                    className="w-full rounded-lg border-[#232834] bg-[#1C212B] pl-8 text-sm text-[#F8FAFC] placeholder-slate-500 focus:border-[#E11D2E] focus:ring-[#E11D2E]"
                                />
                            </div>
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

                {/* Movements Table */}
                <div className="overflow-hidden rounded-xl border border-[#232834] bg-[#13161C] shadow-sm">
                    <div className="overflow-x-auto">
                        <table className="min-w-full divide-y divide-[#232834] text-sm">
                            <thead className="bg-[#0E1117] text-left text-xs font-semibold uppercase tracking-wider text-[#94A3B8]">
                                <tr>
                                    <th className="px-4 py-3">Waktu</th>
                                    <th className="px-4 py-3">Sparepart</th>
                                    <th className="px-4 py-3 text-center">
                                        Tipe
                                    </th>
                                    <th className="px-4 py-3 text-center">
                                        Sebelum
                                    </th>
                                    <th className="px-4 py-3 text-center">
                                        Perubahan
                                    </th>
                                    <th className="px-4 py-3 text-center">
                                        Sesudah
                                    </th>
                                    <th className="px-4 py-3">Pelaku</th>
                                    <th className="px-4 py-3">
                                        Catatan &amp; Referensi
                                    </th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-[#232834] bg-[#13161C]">
                                {movements.data.length === 0 ? (
                                    <tr>
                                        <td
                                            colSpan={8}
                                            className="px-4 py-10 text-center text-[#94A3B8]"
                                        >
                                            Belum ada catatan mutasi kartu stok.
                                        </td>
                                    </tr>
                                ) : (
                                    movements.data.map((m) => {
                                        const meta = TYPE_META[m.type];
                                        const isPositive = m.qty_change > 0;

                                        return (
                                            <tr
                                                key={m.id}
                                                className="hover:bg-[#1C212B]/60"
                                            >
                                                <td className="whitespace-nowrap px-4 py-3 text-xs tabular-nums text-[#94A3B8]">
                                                    {formatDateTimeId(
                                                        m.created_at,
                                                    )}
                                                </td>
                                                <td className="px-4 py-3">
                                                    <div className="font-medium text-[#F8FAFC]">
                                                        {m.product?.name ??
                                                            `Produk #${m.product_id}`}
                                                    </div>
                                                    <div className="font-mono text-[11px] text-[#94A3B8]">
                                                        {m.product?.sku ?? '-'}
                                                    </div>
                                                </td>
                                                <td className="whitespace-nowrap px-4 py-3 text-center">
                                                    <span className="inline-flex items-center gap-1.5 rounded-full border border-[#2A303E] bg-[#1C212B] px-2.5 py-0.5 text-xs font-medium text-slate-200">
                                                        <span
                                                            className={`h-1.5 w-1.5 rounded-full ${meta.dotClass}`}
                                                        />
                                                        {meta.label}
                                                    </span>
                                                </td>
                                                <td className="whitespace-nowrap px-4 py-3 text-center tabular-nums text-[#94A3B8]">
                                                    {m.stock_before}
                                                </td>
                                                <td className="whitespace-nowrap px-4 py-3 text-center">
                                                    <span
                                                        className={`inline-flex rounded-md border border-[#2A303E] bg-[#1C212B] px-2 py-0.5 text-xs font-semibold tabular-nums ${
                                                            isPositive
                                                                ? 'text-slate-200'
                                                                : 'text-red-400'
                                                        }`}
                                                    >
                                                        {isPositive
                                                            ? `+${m.qty_change}`
                                                            : m.qty_change}
                                                    </span>
                                                </td>
                                                <td className="whitespace-nowrap px-4 py-3 text-center font-bold tabular-nums text-[#F8FAFC]">
                                                    {m.stock_after}{' '}
                                                    <span className="text-xs font-normal text-[#94A3B8]">
                                                        {m.product?.unit ?? ''}
                                                    </span>
                                                </td>
                                                <td className="whitespace-nowrap px-4 py-3 text-slate-300">
                                                    {m.user?.name ?? '-'}
                                                </td>
                                                <td className="max-w-xs px-4 py-3 text-xs text-[#94A3B8]">
                                                    <div>{m.notes || '-'}</div>
                                                    {m.reference_type ===
                                                        'purchase' &&
                                                        m.reference_id && (
                                                            <Link
                                                                href={route(
                                                                    'purchases.show',
                                                                    m.reference_id,
                                                                )}
                                                                className="mt-0.5 inline-block font-medium text-slate-200 underline hover:text-white"
                                                            >
                                                                Lihat Faktur #
                                                                {m.reference_id}
                                                            </Link>
                                                        )}
                                                </td>
                                            </tr>
                                        );
                                    })
                                )}
                            </tbody>
                        </table>
                    </div>

                    <Pagination
                        links={movements.links}
                        from={movements.from}
                        to={movements.to}
                        total={movements.total}
                    />
                </div>
            </div>
        </AuthenticatedLayout>
    );
}
