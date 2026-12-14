import { PageHeading } from '@/Components/Brand/RacingStripeBar';
import Pagination from '@/Components/Master/Pagination';
import Modal from '@/Components/Modal';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { PageProps } from '@/types';
import { PaginatedData, StockPurchase, Supplier } from '@/types/models';
import { formatRupiah } from '@/utils/currency';
import { Head, Link, router } from '@inertiajs/react';
import {
    Calendar,
    Eye,
    FileText,
    Plus,
    Receipt,
    RotateCcw,
    Search,
    Truck,
    Wallet,
    X,
} from 'lucide-react';
import { FormEvent, useState } from 'react';

interface PurchaseSummary {
    total_count: number;
    total_spend: number;
}

interface PurchaseFilters {
    search: string;
    supplier_id: string;
    date_from: string;
    date_to: string;
}

function formatDateId(value: string): string {
    if (!value) return '-';
    return new Date(value).toLocaleDateString('id-ID', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
    });
}

export default function PurchasesIndex({
    purchases,
    suppliers,
    summary,
    filters,
}: PageProps<{
    purchases: PaginatedData<StockPurchase>;
    suppliers: Pick<Supplier, 'id' | 'name'>[];
    summary: PurchaseSummary;
    filters: PurchaseFilters;
}>) {
    const [search, setSearch] = useState(filters.search ?? '');
    const [supplierId, setSupplierId] = useState(filters.supplier_id ?? '');
    const [dateFrom, setDateFrom] = useState(filters.date_from ?? '');
    const [dateTo, setDateTo] = useState(filters.date_to ?? '');
    const [selectedPurchase, setSelectedPurchase] =
        useState<StockPurchase | null>(null);

    const applyFilter = (
        nextSearch = search,
        nextSupplier = supplierId,
        nextFrom = dateFrom,
        nextTo = dateTo,
    ) => {
        router.get(
            route('purchases.index'),
            {
                search: nextSearch || undefined,
                supplier_id: nextSupplier || undefined,
                date_from: nextFrom || undefined,
                date_to: nextTo || undefined,
            },
            { preserveState: true, replace: true },
        );
    };

    const handleFilterSubmit = (e: FormEvent) => {
        e.preventDefault();
        applyFilter();
    };

    const handleReset = () => {
        setSearch('');
        setSupplierId('');
        setDateFrom('');
        setDateTo('');
        router.get(route('purchases.index'));
    };

    return (
        <AuthenticatedLayout
            header={<PageHeading>Pembelian Supplier (Restock)</PageHeading>}
        >
            <Head title="Riwayat Pembelian Supplier" />

            <div className="space-y-5">
                {/* Summary KPI Cards */}
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div className="rounded-xl border border-[#232834] bg-[#13161C] p-4">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-xs font-medium text-[#94A3B8]">
                                    Total Faktur Pembelian
                                </p>
                                <p className="mt-1 text-2xl font-semibold tabular-nums text-[#F8FAFC]">
                                    {summary.total_count}
                                </p>
                                <p className="mt-0.5 text-xs text-[#64748B]">
                                    Sesuai filter aktif
                                </p>
                            </div>
                            <div className="rounded-lg border border-[#232834] bg-[#161A22] p-3 text-[#94A3B8]">
                                <FileText className="h-5 w-5" />
                            </div>
                        </div>
                    </div>

                    <div className="rounded-xl border border-[#232834] bg-[#13161C] p-4">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-xs font-medium text-[#94A3B8]">
                                    Total Belanja Restock
                                </p>
                                <p className="mt-1 text-2xl font-semibold tabular-nums text-[#F8FAFC]">
                                    {formatRupiah(summary.total_spend)}
                                </p>
                                <p className="mt-0.5 text-xs text-[#64748B]">
                                    Otomatis memperbarui stok &amp; HPP produk
                                </p>
                            </div>
                            <div className="rounded-lg border border-[#232834] bg-[#161A22] p-3 text-[#94A3B8]">
                                <Wallet className="h-5 w-5" />
                            </div>
                        </div>
                    </div>
                </div>

                {/* Filter & CTA Toolbar */}
                <div className="rounded-xl border border-[#232834] bg-[#13161C] p-4 shadow-sm">
                    <div className="flex flex-col gap-3 xl:flex-row xl:items-end xl:justify-between">
                        <form
                            onSubmit={handleFilterSubmit}
                            className="grid flex-1 grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-5"
                        >
                            <div>
                                <label className="mb-1 block text-[11px] font-medium text-[#94A3B8]">
                                    Cari Faktur / Supplier
                                </label>
                                <div className="relative">
                                    <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#94A3B8]" />
                                    <input
                                        type="text"
                                        value={search}
                                        onChange={(e) =>
                                            setSearch(e.target.value)
                                        }
                                        placeholder="No. nota / supplier..."
                                        className="w-full rounded-lg border-[#232834] bg-[#1C212B] pl-9 text-sm text-[#F8FAFC] placeholder-slate-500 focus:border-[#E11D2E] focus:ring-[#E11D2E]"
                                    />
                                </div>
                            </div>

                            <div>
                                <label className="mb-1 block text-[11px] font-medium text-[#94A3B8]">
                                    Supplier
                                </label>
                                <select
                                    value={supplierId}
                                    onChange={(e) => {
                                        setSupplierId(e.target.value);
                                        applyFilter(
                                            search,
                                            e.target.value,
                                            dateFrom,
                                            dateTo,
                                        );
                                    }}
                                    className="w-full rounded-lg border-[#232834] bg-[#1C212B] text-sm text-[#F8FAFC] focus:border-[#E11D2E] focus:ring-[#E11D2E]"
                                >
                                    <option value="">Semua Supplier</option>
                                    {suppliers.map((sup) => (
                                        <option key={sup.id} value={sup.id}>
                                            {sup.name}
                                        </option>
                                    ))}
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

                            <div className="flex items-end gap-2">
                                <button
                                    type="submit"
                                    className="flex-1 rounded-lg border border-[#232834] bg-[#1C212B] px-3 py-2 text-sm font-medium text-slate-200 hover:bg-[#252C38]"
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
                        </form>

                        <Link
                            href={route('purchases.create')}
                            className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#E11D2E] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#BE1222]"
                        >
                            <Plus className="h-4 w-4" />
                            Input Pembelian (Restock)
                        </Link>
                    </div>
                </div>

                {/* Purchases Table */}
                <div className="overflow-hidden rounded-xl border border-[#232834] bg-[#13161C] shadow-sm">
                    <div className="overflow-x-auto">
                        <table className="min-w-full divide-y divide-[#232834] text-sm">
                            <thead className="bg-[#0E1117] text-left text-xs font-semibold uppercase tracking-wider text-[#94A3B8]">
                                <tr>
                                    <th className="px-4 py-3">Tanggal</th>
                                    <th className="px-4 py-3">No. Referensi</th>
                                    <th className="px-4 py-3">Supplier</th>
                                    <th className="px-4 py-3 text-center">
                                        Jumlah Item
                                    </th>
                                    <th className="px-4 py-3 text-right">
                                        Total Biaya
                                    </th>
                                    <th className="px-4 py-3">Dicatat Oleh</th>
                                    <th className="px-4 py-3 text-right">
                                        Aksi
                                    </th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-[#232834] bg-[#13161C]">
                                {purchases.data.length === 0 ? (
                                    <tr>
                                        <td
                                            colSpan={7}
                                            className="px-4 py-10 text-center text-[#94A3B8]"
                                        >
                                            Belum ada riwayat pembelian supplier.
                                        </td>
                                    </tr>
                                ) : (
                                    purchases.data.map((purchase) => (
                                        <tr
                                            key={purchase.id}
                                            className="hover:bg-[#1C212B]/60"
                                        >
                                            <td className="whitespace-nowrap px-4 py-3 text-[#94A3B8]">
                                                <span className="inline-flex items-center gap-1.5">
                                                    <Calendar className="h-3.5 w-3.5 text-[#94A3B8]" />
                                                    {formatDateId(
                                                        purchase.purchase_date,
                                                    )}
                                                </span>
                                            </td>
                                            <td className="whitespace-nowrap px-4 py-3 font-mono text-xs font-semibold text-[#F8FAFC]">
                                                {purchase.reference_no ||
                                                    `#PB-${purchase.id}`}
                                            </td>
                                            <td className="px-4 py-3">
                                                <div className="flex items-center gap-2 font-medium text-[#F8FAFC]">
                                                    <Truck className="h-4 w-4 text-[#94A3B8]" />
                                                    {purchase.supplier?.name ??
                                                        '-'}
                                                </div>
                                            </td>
                                            <td className="whitespace-nowrap px-4 py-3 text-center">
                                                <span className="rounded-full border border-[#232834] bg-[#1C212B] px-2.5 py-0.5 text-xs font-medium tabular-nums text-slate-300">
                                                    {purchase.items_count ??
                                                        purchase.items
                                                            ?.length ??
                                                        0}{' '}
                                                    item
                                                </span>
                                            </td>
                                            <td className="whitespace-nowrap px-4 py-3 text-right font-semibold tabular-nums text-[#F8FAFC]">
                                                {formatRupiah(
                                                    purchase.total_cost,
                                                )}
                                            </td>
                                            <td className="whitespace-nowrap px-4 py-3 text-[#94A3B8]">
                                                {purchase.user?.name ?? '-'}
                                            </td>
                                            <td className="whitespace-nowrap px-4 py-3 text-right">
                                                <div className="inline-flex items-center gap-1.5">
                                                    <button
                                                        type="button"
                                                        onClick={() =>
                                                            setSelectedPurchase(
                                                                purchase,
                                                            )
                                                        }
                                                        className="inline-flex items-center gap-1 rounded-lg border border-[#232834] bg-[#1C212B] px-2.5 py-1 text-xs font-medium text-slate-200 hover:border-[#E11D2E]"
                                                    >
                                                        <Eye className="h-3.5 w-3.5" />
                                                        Detail
                                                    </button>
                                                    <Link
                                                        href={route(
                                                            'purchases.show',
                                                            purchase.id,
                                                        )}
                                                        className="rounded-lg p-1.5 text-[#94A3B8] hover:bg-[#1C212B] hover:text-white"
                                                        title="Halaman detail faktur"
                                                    >
                                                        <Receipt className="h-4 w-4" />
                                                    </Link>
                                                </div>
                                            </td>
                                        </tr>
                                    ))
                                )}
                            </tbody>
                        </table>
                    </div>

                    <Pagination
                        links={purchases.links}
                        from={purchases.from}
                        to={purchases.to}
                        total={purchases.total}
                    />
                </div>
            </div>

            {/* Modal Detail Faktur Pembelian */}
            <Modal
                show={selectedPurchase !== null}
                onClose={() => setSelectedPurchase(null)}
                maxWidth="2xl"
            >
                {selectedPurchase && (
                    <div className="p-6">
                        <div className="flex items-start justify-between border-b border-[#232834] pb-4">
                            <div>
                                <h3 className="font-display text-xl font-bold italic uppercase tracking-wide text-[#F8FAFC]">
                                    Detail Faktur{' '}
                                    {selectedPurchase.reference_no ||
                                        `#PB-${selectedPurchase.id}`}
                                </h3>
                                <p className="text-xs text-[#94A3B8]">
                                    Tanggal:{' '}
                                    {formatDateId(
                                        selectedPurchase.purchase_date,
                                    )}{' '}
                                    • Supplier:{' '}
                                    {selectedPurchase.supplier?.name ?? '-'} •
                                    Oleh: {selectedPurchase.user?.name ?? '-'}
                                </p>
                            </div>
                            <button
                                type="button"
                                onClick={() => setSelectedPurchase(null)}
                                className="rounded-lg p-1.5 text-[#94A3B8] hover:bg-[#1C212B] hover:text-white"
                            >
                                <X className="h-5 w-5" />
                            </button>
                        </div>

                        {selectedPurchase.notes && (
                            <div className="mt-4 rounded-lg border border-[#232834] bg-[#0E1117] px-3 py-2 text-xs text-slate-300">
                                <span className="font-semibold text-[#F8FAFC]">
                                    Catatan:
                                </span>{' '}
                                {selectedPurchase.notes}
                            </div>
                        )}

                        <div className="mt-4 overflow-x-auto rounded-lg border border-[#232834]">
                            <table className="min-w-full divide-y divide-[#232834] text-sm">
                                <thead className="bg-[#0E1117] text-left text-xs font-semibold uppercase text-[#94A3B8]">
                                    <tr>
                                        <th className="px-3 py-2.5">SKU</th>
                                        <th className="px-3 py-2.5">
                                            Sparepart
                                        </th>
                                        <th className="px-3 py-2.5 text-center">
                                            Qty
                                        </th>
                                        <th className="px-3 py-2.5 text-right">
                                            Harga Beli
                                        </th>
                                        <th className="px-3 py-2.5 text-right">
                                            Subtotal
                                        </th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-[#232834] bg-[#13161C]">
                                    {(selectedPurchase.items ?? []).map(
                                        (item) => (
                                            <tr key={item.id}>
                                                <td className="whitespace-nowrap px-3 py-2 font-mono text-xs text-[#94A3B8]">
                                                    {item.product?.sku ?? '-'}
                                                </td>
                                                <td className="px-3 py-2 font-medium text-[#F8FAFC]">
                                                    {item.product?.name ??
                                                        `Produk #${item.product_id}`}
                                                </td>
                                                <td className="whitespace-nowrap px-3 py-2 text-center tabular-nums text-slate-300">
                                                    {item.qty}{' '}
                                                    {item.product?.unit ?? ''}
                                                </td>
                                                <td className="whitespace-nowrap px-3 py-2 text-right tabular-nums text-[#94A3B8]">
                                                    {formatRupiah(
                                                        item.unit_cost,
                                                    )}
                                                </td>
                                                <td className="whitespace-nowrap px-3 py-2 text-right font-semibold tabular-nums text-[#F8FAFC]">
                                                    {formatRupiah(
                                                        item.subtotal,
                                                    )}
                                                </td>
                                            </tr>
                                        ),
                                    )}
                                </tbody>
                                <tfoot className="bg-[#0E1117]">
                                    <tr>
                                        <td
                                            colSpan={4}
                                            className="px-3 py-2.5 text-right text-sm font-bold text-[#F8FAFC]"
                                        >
                                            Total Faktur
                                        </td>
                                        <td className="whitespace-nowrap px-3 py-2.5 text-right text-sm font-semibold tabular-nums text-[#F8FAFC]">
                                            {formatRupiah(
                                                selectedPurchase.total_cost,
                                            )}
                                        </td>
                                    </tr>
                                </tfoot>
                            </table>
                        </div>

                        <div className="mt-5 flex justify-end gap-2">
                            <Link
                                href={route(
                                    'purchases.show',
                                    selectedPurchase.id,
                                )}
                                className="rounded-lg border border-[#232834] bg-[#1C212B] px-4 py-2 text-sm font-medium text-slate-200 hover:bg-[#252C38]"
                            >
                                Buka Halaman Faktur
                            </Link>
                            <button
                                type="button"
                                onClick={() => setSelectedPurchase(null)}
                                className="rounded-lg bg-[#E11D2E] px-4 py-2 text-sm font-semibold text-white hover:bg-[#BE1222]"
                            >
                                Tutup
                            </button>
                        </div>
                    </div>
                )}
            </Modal>
        </AuthenticatedLayout>
    );
}
