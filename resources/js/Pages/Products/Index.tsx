import { PageHeading } from '@/Components/Brand/RacingStripeBar';
import CategoryManagerModal from '@/Components/Master/CategoryManagerModal';
import Pagination from '@/Components/Master/Pagination';
import Modal from '@/Components/Modal';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { PageProps } from '@/types';
import { Category, PaginatedData, Product } from '@/types/models';
import { formatRupiah } from '@/utils/currency';
import { Head, router, useForm } from '@inertiajs/react';
import {
    AlertTriangle,
    ClipboardCheck,
    FolderTree,
    Package,
    Pencil,
    Plus,
    Search,
    Trash2,
    X,
} from 'lucide-react';
import { FormEvent, useState } from 'react';

interface ProductStats {
    total: number;
    active: number;
    low_stock: number;
    out_of_stock: number;
}

interface ProductFilters {
    search: string;
    category_id: string;
    stock_status: string;
}

export default function ProductsIndex({
    products,
    categories,
    stats,
    filters,
}: PageProps<{
    products: PaginatedData<Product>;
    categories: Category[];
    stats: ProductStats;
    filters: ProductFilters;
}>) {
    const [search, setSearch] = useState(filters.search ?? '');
    const [categoryId, setCategoryId] = useState(filters.category_id ?? '');
    const [stockStatus, setStockStatus] = useState(
        filters.stock_status ?? 'all',
    );
    const [showCategoryModal, setShowCategoryModal] = useState(false);
    const [showProductModal, setShowProductModal] = useState(false);
    const [editingProduct, setEditingProduct] = useState<Product | null>(null);
    const [opnameProduct, setOpnameProduct] = useState<Product | null>(null);

    const opnameForm = useForm<{
        mode: 'set' | 'delta';
        actual_stock: string;
        qty_change: string;
        notes: string;
    }>({
        mode: 'set',
        actual_stock: '0',
        qty_change: '',
        notes: '',
    });

    const { data, setData, post, put, processing, errors, reset, clearErrors } =
        useForm({
            category_id: categories[0]?.id ? String(categories[0].id) : '',
            sku: '',
            name: '',
            buy_price: '0',
            sell_price: '0',
            stock: '0',
            min_stock: '5',
            unit: 'pcs',
            is_active: true,
        });

    const applyFilter = (
        nextSearch = search,
        nextCategory = categoryId,
        nextStock = stockStatus,
    ) => {
        router.get(
            route('products.index'),
            {
                search: nextSearch || undefined,
                category_id: nextCategory || undefined,
                stock_status: nextStock !== 'all' ? nextStock : undefined,
            },
            { preserveState: true, replace: true },
        );
    };

    const handleSearchSubmit = (e: FormEvent) => {
        e.preventDefault();
        applyFilter();
    };

    const openCreateModal = () => {
        setEditingProduct(null);
        reset();
        clearErrors();
        setData({
            category_id: categories[0]?.id ? String(categories[0].id) : '',
            sku: '',
            name: '',
            buy_price: '',
            sell_price: '',
            stock: '0',
            min_stock: '5',
            unit: 'pcs',
            is_active: true,
        });
        setShowProductModal(true);
    };

    const openEditModal = (product: Product) => {
        setEditingProduct(product);
        clearErrors();
        setData({
            category_id: String(product.category_id),
            sku: product.sku,
            name: product.name,
            buy_price: String(product.buy_price ?? 0),
            sell_price: String(product.sell_price),
            stock: String(product.stock),
            min_stock: String(product.min_stock),
            unit: product.unit,
            is_active: product.is_active,
        });
        setShowProductModal(true);
    };

    const closeProductModal = () => {
        setShowProductModal(false);
        setEditingProduct(null);
        clearErrors();
    };

    const handleSubmit = (e: FormEvent) => {
        e.preventDefault();
        if (editingProduct) {
            put(route('products.update', editingProduct.id), {
                preserveScroll: true,
                onSuccess: () => closeProductModal(),
            });
        } else {
            post(route('products.store'), {
                preserveScroll: true,
                onSuccess: () => closeProductModal(),
            });
        }
    };

    const handleDelete = (product: Product) => {
        if (!window.confirm(`Hapus sparepart "${product.name}"?`)) return;
        router.delete(route('products.destroy', product.id), {
            preserveScroll: true,
        });
    };

    const openOpnameModal = (product: Product) => {
        setOpnameProduct(product);
        opnameForm.clearErrors();
        opnameForm.setData({
            mode: 'set',
            actual_stock: String(product.stock),
            qty_change: '',
            notes: '',
        });
    };

    const closeOpnameModal = () => {
        setOpnameProduct(null);
        opnameForm.clearErrors();
    };

    const handleOpnameSubmit = (e: FormEvent) => {
        e.preventDefault();
        if (!opnameProduct) return;
        opnameForm.post(route('products.adjust-stock', opnameProduct.id), {
            preserveScroll: true,
            onSuccess: () => closeOpnameModal(),
        });
    };

    const opnamePreviewStock = opnameProduct
        ? opnameForm.data.mode === 'set'
            ? Number(opnameForm.data.actual_stock || 0)
            : opnameProduct.stock + Number(opnameForm.data.qty_change || 0)
        : 0;
    const opnameDelta = opnameProduct
        ? opnamePreviewStock - opnameProduct.stock
        : 0;

    return (
        <AuthenticatedLayout
            header={<PageHeading>Master Sparepart &amp; Oli</PageHeading>}
        >
            <Head title="Master Sparepart" />

            <div className="space-y-5">
                {/* Summary Stats */}
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                    <div className="rounded-xl border border-[#232834] bg-[#13161C] p-4">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-xs font-medium text-[#94A3B8]">
                                    Total Sparepart
                                </p>
                                <p className="mt-1 text-2xl font-semibold tabular-nums text-[#F8FAFC]">
                                    {stats.total}
                                </p>
                                <p className="mt-0.5 text-xs tabular-nums text-[#64748B]">
                                    {stats.active} item aktif
                                </p>
                            </div>
                            <div className="rounded-lg border border-[#232834] bg-[#161A22] p-3 text-[#94A3B8]">
                                <Package className="h-5 w-5" />
                            </div>
                        </div>
                    </div>

                    <div className="rounded-xl border border-[#232834] bg-[#13161C] p-4">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-xs font-medium text-[#94A3B8]">
                                    Stok Menipis (&le; Min Stok)
                                </p>
                                <p className="mt-1 text-2xl font-semibold tabular-nums text-[#F8FAFC]">
                                    {stats.low_stock}
                                </p>
                                <button
                                    type="button"
                                    onClick={() => {
                                        setStockStatus('low');
                                        applyFilter(search, categoryId, 'low');
                                    }}
                                    className="mt-0.5 text-xs font-medium text-[#94A3B8] underline hover:text-[#F8FAFC]"
                                >
                                    Filter stok menipis
                                </button>
                            </div>
                            <div className="rounded-lg border border-[#232834] bg-[#161A22] p-3 text-[#94A3B8]">
                                <AlertTriangle className="h-5 w-5" />
                            </div>
                        </div>
                    </div>

                    <div className="rounded-xl border border-[#232834] bg-[#13161C] p-4">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-xs font-medium text-[#94A3B8]">
                                    Stok Habis (0)
                                </p>
                                <p className="mt-1 text-2xl font-semibold tabular-nums text-[#F8FAFC]">
                                    {stats.out_of_stock}
                                </p>
                                <button
                                    type="button"
                                    onClick={() => {
                                        setStockStatus('out');
                                        applyFilter(search, categoryId, 'out');
                                    }}
                                    className="mt-0.5 text-xs font-medium text-[#94A3B8] underline hover:text-[#F8FAFC]"
                                >
                                    Filter stok habis
                                </button>
                            </div>
                            <div className="rounded-lg border border-[#232834] bg-[#161A22] p-3 text-[#94A3B8]">
                                <AlertTriangle className="h-5 w-5" />
                            </div>
                        </div>
                    </div>
                </div>

                {/* Filter & Action Toolbar */}
                <div className="rounded-xl border border-[#232834] bg-[#13161C] p-4 shadow-sm">
                    <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
                        <form
                            onSubmit={handleSearchSubmit}
                            className="flex flex-1 flex-col gap-2 sm:flex-row"
                        >
                            <div className="relative flex-1">
                                <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#94A3B8]" />
                                <input
                                    type="text"
                                    value={search}
                                    onChange={(e) => setSearch(e.target.value)}
                                    placeholder="Cari SKU atau nama sparepart..."
                                    className="w-full rounded-lg border-[#232834] bg-[#1C212B] pl-9 text-sm text-[#F8FAFC] placeholder-slate-500 focus:border-[#E11D2E] focus:ring-[#E11D2E]"
                                />
                            </div>

                            <select
                                value={categoryId}
                                onChange={(e) => {
                                    setCategoryId(e.target.value);
                                    applyFilter(
                                        search,
                                        e.target.value,
                                        stockStatus,
                                    );
                                }}
                                className="rounded-lg border-[#232834] bg-[#1C212B] text-sm text-[#F8FAFC] focus:border-[#E11D2E] focus:ring-[#E11D2E]"
                            >
                                <option value="">Semua Kategori</option>
                                {categories.map((cat) => (
                                    <option key={cat.id} value={cat.id}>
                                        {cat.name}
                                    </option>
                                ))}
                            </select>

                            <select
                                value={stockStatus}
                                onChange={(e) => {
                                    setStockStatus(e.target.value);
                                    applyFilter(
                                        search,
                                        categoryId,
                                        e.target.value,
                                    );
                                }}
                                className="rounded-lg border-[#232834] bg-[#1C212B] text-sm text-[#F8FAFC] focus:border-[#E11D2E] focus:ring-[#E11D2E]"
                            >
                                <option value="all">Semua Stok</option>
                                <option value="low">Stok Menipis</option>
                                <option value="out">Stok Habis</option>
                            </select>

                            <button
                                type="submit"
                                className="rounded-lg border border-[#232834] bg-[#1C212B] px-4 py-2 text-sm font-medium text-slate-200 hover:bg-[#252C38]"
                            >
                                Cari
                            </button>
                        </form>

                        <div className="flex flex-wrap items-center gap-2">
                            <button
                                type="button"
                                onClick={() => setShowCategoryModal(true)}
                                className="inline-flex items-center gap-1.5 rounded-lg border border-[#232834] bg-[#1C212B] px-3.5 py-2 text-sm font-medium text-slate-200 hover:bg-[#252C38]"
                            >
                                <FolderTree className="h-4 w-4" />
                                Kelola Kategori
                            </button>
                            <button
                                type="button"
                                onClick={openCreateModal}
                                className="inline-flex items-center gap-1.5 rounded-lg bg-[#E11D2E] px-4 py-2 text-sm font-semibold text-white transition hover:bg-[#BE1222]"
                            >
                                <Plus className="h-4 w-4" />
                                Tambah Sparepart
                            </button>
                        </div>
                    </div>
                </div>

                {/* Products Table */}
                <div className="overflow-hidden rounded-xl border border-[#232834] bg-[#13161C] shadow-sm">
                    <div className="overflow-x-auto">
                        <table className="min-w-full divide-y divide-[#232834] text-sm">
                            <thead className="bg-[#0E1117] text-left text-xs font-semibold uppercase tracking-wider text-[#94A3B8]">
                                <tr>
                                    <th className="px-4 py-3">SKU</th>
                                    <th className="px-4 py-3">
                                        Sparepart &amp; Kategori
                                    </th>
                                    <th className="px-4 py-3 text-right">
                                        Harga Modal (HPP)
                                    </th>
                                    <th className="px-4 py-3 text-right">
                                        Harga Jual
                                    </th>
                                    <th className="px-4 py-3 text-right">
                                        Margin
                                    </th>
                                    <th className="px-4 py-3 text-center">
                                        Stok
                                    </th>
                                    <th className="px-4 py-3 text-center">
                                        Status
                                    </th>
                                    <th className="px-4 py-3 text-right">
                                        Aksi
                                    </th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-[#232834] bg-[#13161C]">
                                {products.data.length === 0 ? (
                                    <tr>
                                        <td
                                            colSpan={8}
                                            className="px-4 py-10 text-center text-[#94A3B8]"
                                        >
                                            Tidak ada data sparepart yang cocok.
                                        </td>
                                    </tr>
                                ) : (
                                    products.data.map((product) => {
                                        const buy = Number(
                                            product.buy_price ?? 0,
                                        );
                                        const sell = Number(product.sell_price);
                                        const margin = sell - buy;
                                        const isOut = product.stock <= 0;
                                        const isLow =
                                            !isOut &&
                                            product.stock <= product.min_stock;

                                        return (
                                            <tr
                                                key={product.id}
                                                className="hover:bg-[#1C212B]/60"
                                            >
                                                <td className="whitespace-nowrap px-4 py-3 font-mono text-xs font-semibold text-[#94A3B8]">
                                                    {product.sku}
                                                </td>
                                                <td className="px-4 py-3">
                                                    <div className="font-medium text-[#F8FAFC]">
                                                        {product.name}
                                                    </div>
                                                    <div className="text-xs text-[#94A3B8]">
                                                        {product.category
                                                            ?.name ?? '-'}
                                                    </div>
                                                </td>
                                                <td className="whitespace-nowrap px-4 py-3 text-right tabular-nums text-[#94A3B8]">
                                                    {formatRupiah(buy)}
                                                </td>
                                                <td className="whitespace-nowrap px-4 py-3 text-right font-semibold tabular-nums text-[#F8FAFC]">
                                                    {formatRupiah(sell)}
                                                </td>
                                                <td className="whitespace-nowrap px-4 py-3 text-right tabular-nums">
                                                    <span
                                                        className={`text-xs font-semibold ${
                                                            margin >= 0
                                                                ? 'text-[#F8FAFC]'
                                                                : 'text-red-400'
                                                        }`}
                                                    >
                                                        {formatRupiah(margin)}
                                                    </span>
                                                </td>
                                                <td className="whitespace-nowrap px-4 py-3 text-center tabular-nums">
                                                    <div className="inline-flex flex-col items-center gap-0.5">
                                                        <span
                                                            className={`inline-flex items-center gap-1.5 rounded-full border border-[#2A303E] bg-[#1C212B] px-2.5 py-0.5 text-xs font-semibold ${
                                                                isOut
                                                                    ? 'text-red-400'
                                                                    : 'text-slate-200'
                                                            }`}
                                                        >
                                                            <span
                                                                className={`h-1.5 w-1.5 rounded-full ${
                                                                    isOut
                                                                        ? 'bg-red-500'
                                                                        : isLow
                                                                          ? 'bg-amber-500'
                                                                          : 'bg-emerald-500'
                                                                }`}
                                                            />
                                                            {product.stock}{' '}
                                                            {product.unit}
                                                        </span>
                                                        <span className="text-[11px] text-[#64748B]">
                                                            Min:{' '}
                                                            {product.min_stock}
                                                        </span>
                                                    </div>
                                                </td>
                                                <td className="whitespace-nowrap px-4 py-3 text-center">
                                                    <span
                                                        className={`inline-flex items-center gap-1.5 rounded-full border px-2 py-0.5 text-xs font-medium ${
                                                            product.is_active
                                                                ? 'border-[#2A303E] bg-[#1C212B] text-slate-200'
                                                                : 'border-[#232834] bg-[#161A22] text-[#94A3B8]'
                                                        }`}
                                                    >
                                                        {product.is_active && (
                                                            <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                                                        )}
                                                        {product.is_active
                                                            ? 'Aktif'
                                                            : 'Nonaktif'}
                                                    </span>
                                                </td>
                                                <td className="whitespace-nowrap px-4 py-3 text-right">
                                                    <div className="inline-flex items-center gap-1">
                                                        <button
                                                            type="button"
                                                            onClick={() =>
                                                                openOpnameModal(
                                                                    product,
                                                                )
                                                            }
                                                            className="inline-flex items-center gap-1 rounded-lg border border-[#2D3340] bg-[#1C212B] px-2 py-1 text-xs font-medium text-slate-200 transition hover:bg-[#232936] hover:text-white"
                                                            title="Stock Opname"
                                                        >
                                                            <ClipboardCheck className="h-3.5 w-3.5 text-[#94A3B8]" />
                                                            Opname
                                                        </button>
                                                        <button
                                                            type="button"
                                                            onClick={() =>
                                                                openEditModal(
                                                                    product,
                                                                )
                                                            }
                                                            className="rounded-lg p-1.5 text-[#94A3B8] hover:bg-[#1C212B] hover:text-white"
                                                            title="Edit"
                                                        >
                                                            <Pencil className="h-4 w-4" />
                                                        </button>
                                                        <button
                                                            type="button"
                                                            onClick={() =>
                                                                handleDelete(
                                                                    product,
                                                                )
                                                            }
                                                            className="rounded-lg p-1.5 text-[#94A3B8] hover:bg-[#1C212B] hover:text-red-400"
                                                            title="Hapus"
                                                        >
                                                            <Trash2 className="h-4 w-4" />
                                                        </button>
                                                    </div>
                                                </td>
                                            </tr>
                                        );
                                    })
                                )}
                            </tbody>
                        </table>
                    </div>

                    <Pagination
                        links={products.links}
                        from={products.from}
                        to={products.to}
                        total={products.total}
                    />
                </div>
            </div>

            {/* Modal Tambah / Edit Sparepart */}
            <Modal
                show={showProductModal}
                onClose={closeProductModal}
                maxWidth="xl"
            >
                <form onSubmit={handleSubmit} className="p-6">
                    <div className="flex items-center justify-between border-b border-[#232834] pb-4">
                        <div>
                            <h3 className="font-display text-xl font-bold italic uppercase tracking-wide text-[#F8FAFC]">
                                {editingProduct
                                    ? 'Edit Sparepart'
                                    : 'Tambah Sparepart Baru'}
                            </h3>
                            <p className="text-xs text-[#94A3B8]">
                                Lengkapi data SKU, harga modal (HPP), harga jual, dan batas stok minimum.
                            </p>
                        </div>
                        <button
                            type="button"
                            onClick={closeProductModal}
                            className="rounded-lg p-1.5 text-[#94A3B8] hover:bg-[#1C212B] hover:text-white"
                        >
                            <X className="h-5 w-5" />
                        </button>
                    </div>

                    <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
                        <div>
                            <label className="block text-sm font-medium text-slate-300">
                                Kategori
                            </label>
                            <select
                                value={data.category_id}
                                onChange={(e) =>
                                    setData('category_id', e.target.value)
                                }
                                className="mt-1 w-full rounded-lg border-[#232834] bg-[#1C212B] text-sm text-[#F8FAFC] focus:border-[#E11D2E] focus:ring-[#E11D2E]"
                                required
                            >
                                <option value="">Pilih Kategori</option>
                                {categories.map((cat) => (
                                    <option key={cat.id} value={cat.id}>
                                        {cat.name}
                                    </option>
                                ))}
                            </select>
                            {errors.category_id && (
                                <p className="mt-1 text-xs text-red-400">
                                    {errors.category_id}
                                </p>
                            )}
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-slate-300">
                                Kode SKU
                            </label>
                            <input
                                type="text"
                                value={data.sku}
                                onChange={(e) => setData('sku', e.target.value)}
                                placeholder="Contoh: OLI-YAM-001"
                                className="mt-1 w-full rounded-lg border-[#232834] bg-[#1C212B] text-sm uppercase text-[#F8FAFC] placeholder-slate-500 focus:border-[#E11D2E] focus:ring-[#E11D2E]"
                                required
                            />
                            {errors.sku && (
                                <p className="mt-1 text-xs text-red-400">
                                    {errors.sku}
                                </p>
                            )}
                        </div>

                        <div className="sm:col-span-2">
                            <label className="block text-sm font-medium text-slate-300">
                                Nama Sparepart / Oli
                            </label>
                            <input
                                type="text"
                                value={data.name}
                                onChange={(e) =>
                                    setData('name', e.target.value)
                                }
                                placeholder="Contoh: Yamalube Matic 0.8L"
                                className="mt-1 w-full rounded-lg border-[#232834] bg-[#1C212B] text-sm text-[#F8FAFC] placeholder-slate-500 focus:border-[#E11D2E] focus:ring-[#E11D2E]"
                                required
                            />
                            {errors.name && (
                                <p className="mt-1 text-xs text-red-400">
                                    {errors.name}
                                </p>
                            )}
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-slate-300">
                                Harga Modal / HPP (Rp)
                            </label>
                            <input
                                type="number"
                                min="0"
                                step="1"
                                value={data.buy_price}
                                onChange={(e) =>
                                    setData('buy_price', e.target.value)
                                }
                                className="mt-1 w-full rounded-lg border-[#232834] bg-[#1C212B] text-sm tabular-nums text-[#F8FAFC] focus:border-[#E11D2E] focus:ring-[#E11D2E]"
                                required
                            />
                            {errors.buy_price && (
                                <p className="mt-1 text-xs text-red-400">
                                    {errors.buy_price}
                                </p>
                            )}
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-slate-300">
                                Harga Jual (Rp)
                            </label>
                            <input
                                type="number"
                                min="0"
                                step="1"
                                value={data.sell_price}
                                onChange={(e) =>
                                    setData('sell_price', e.target.value)
                                }
                                className="mt-1 w-full rounded-lg border-[#232834] bg-[#1C212B] text-sm tabular-nums text-[#F8FAFC] focus:border-[#E11D2E] focus:ring-[#E11D2E]"
                                required
                            />
                            {errors.sell_price && (
                                <p className="mt-1 text-xs text-red-400">
                                    {errors.sell_price}
                                </p>
                            )}
                        </div>

                        {!editingProduct ? (
                            <div>
                                <label className="block text-sm font-medium text-slate-300">
                                    Stok Awal
                                </label>
                                <input
                                    type="number"
                                    min="0"
                                    value={data.stock}
                                    onChange={(e) =>
                                        setData('stock', e.target.value)
                                    }
                                    className="mt-1 w-full rounded-lg border-[#232834] bg-[#1C212B] text-sm tabular-nums text-[#F8FAFC] focus:border-[#E11D2E] focus:ring-[#E11D2E]"
                                    required
                                />
                                {errors.stock && (
                                    <p className="mt-1 text-xs text-red-400">
                                        {errors.stock}
                                    </p>
                                )}
                            </div>
                        ) : (
                            <div>
                                <label className="block text-sm font-medium text-slate-300">
                                    Stok Saat Ini
                                </label>
                                <div className="mt-1 rounded-lg border border-[#232834] bg-[#0E1117] px-3 py-2 text-sm tabular-nums text-[#F8FAFC]">
                                    {editingProduct.stock} {editingProduct.unit}
                                </div>
                                <p className="mt-1 text-[11px] text-[#94A3B8]">
                                    Perubahan stok dilakukan lewat Restock / Stock Opname.
                                </p>
                            </div>
                        )}

                        <div className="grid grid-cols-2 gap-3">
                            <div>
                                <label className="block text-sm font-medium text-slate-300">
                                    Min. Stok
                                </label>
                                <input
                                    type="number"
                                    min="0"
                                    value={data.min_stock}
                                    onChange={(e) =>
                                        setData('min_stock', e.target.value)
                                    }
                                    className="mt-1 w-full rounded-lg border-[#232834] bg-[#1C212B] text-sm tabular-nums text-[#F8FAFC] focus:border-[#E11D2E] focus:ring-[#E11D2E]"
                                    required
                                />
                                {errors.min_stock && (
                                    <p className="mt-1 text-xs text-red-400">
                                        {errors.min_stock}
                                    </p>
                                )}
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-slate-300">
                                    Satuan
                                </label>
                                <input
                                    type="text"
                                    value={data.unit}
                                    onChange={(e) =>
                                        setData('unit', e.target.value)
                                    }
                                    placeholder="pcs / botol / set"
                                    className="mt-1 w-full rounded-lg border-[#232834] bg-[#1C212B] text-sm text-[#F8FAFC] placeholder-slate-500 focus:border-[#E11D2E] focus:ring-[#E11D2E]"
                                    required
                                />
                                {errors.unit && (
                                    <p className="mt-1 text-xs text-red-400">
                                        {errors.unit}
                                    </p>
                                )}
                            </div>
                        </div>

                        <div className="sm:col-span-2">
                            <label className="inline-flex cursor-pointer items-center gap-2">
                                <input
                                    type="checkbox"
                                    checked={data.is_active}
                                    onChange={(e) =>
                                        setData('is_active', e.target.checked)
                                    }
                                    className="rounded border-[#232834] bg-[#1C212B] text-[#E11D2E] focus:ring-[#E11D2E]"
                                />
                                <span className="text-sm font-medium text-slate-300">
                                    Item aktif &amp; tampil di POS
                                </span>
                            </label>
                        </div>
                    </div>

                    <div className="mt-6 flex justify-end gap-2 border-t border-[#232834] pt-4">
                        <button
                            type="button"
                            onClick={closeProductModal}
                            className="rounded-lg border border-[#232834] bg-[#1C212B] px-4 py-2 text-sm font-medium text-slate-200 hover:bg-[#252C38]"
                        >
                            Batal
                        </button>
                        <button
                            type="submit"
                            disabled={processing}
                            className="rounded-lg bg-[#E11D2E] px-4 py-2 text-sm font-semibold text-white hover:bg-[#BE1222] disabled:opacity-50"
                        >
                            {processing ? 'Menyimpan...' : 'Simpan Sparepart'}
                        </button>
                    </div>
                </form>
            </Modal>

            {/* Modal Stock Opname */}
            <Modal
                show={opnameProduct !== null}
                onClose={closeOpnameModal}
                maxWidth="md"
            >
                {opnameProduct && (
                    <form onSubmit={handleOpnameSubmit} className="p-6">
                        <div className="flex items-start justify-between border-b border-[#232834] pb-4">
                            <div>
                                <h3 className="font-display text-xl font-bold italic uppercase tracking-wide text-[#F8FAFC]">
                                    Stock Opname Manual
                                </h3>
                                <p className="text-xs text-[#94A3B8]">
                                    {opnameProduct.sku} — {opnameProduct.name}
                                </p>
                            </div>
                            <button
                                type="button"
                                onClick={closeOpnameModal}
                                className="rounded-lg p-1.5 text-[#94A3B8] hover:bg-[#1C212B] hover:text-white"
                            >
                                <X className="h-5 w-5" />
                            </button>
                        </div>

                        <div className="mt-4 space-y-4">
                            <div className="flex items-center justify-between rounded-lg border border-[#232834] bg-[#0E1117] px-4 py-3">
                                <span className="text-xs font-medium text-[#94A3B8]">
                                    Stok Sistem Saat Ini
                                </span>
                                <span className="text-base font-bold tabular-nums text-[#F8FAFC]">
                                    {opnameProduct.stock} {opnameProduct.unit}
                                </span>
                            </div>

                            <div>
                                <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-[#94A3B8]">
                                    Metode Penyesuaian
                                </label>
                                <div className="grid grid-cols-2 gap-2">
                                    <button
                                        type="button"
                                        onClick={() =>
                                            opnameForm.setData('mode', 'set')
                                        }
                                        className={`rounded-lg border px-3 py-2 text-xs font-semibold transition ${
                                            opnameForm.data.mode === 'set'
                                                ? 'border-[#E11D2E] bg-[#E11D2E] text-white'
                                                : 'border-[#232834] bg-[#1C212B] text-[#94A3B8] hover:text-white'
                                        }`}
                                    >
                                        Stok Fisik Aktual
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() =>
                                            opnameForm.setData('mode', 'delta')
                                        }
                                        className={`rounded-lg border px-3 py-2 text-xs font-semibold transition ${
                                            opnameForm.data.mode === 'delta'
                                                ? 'border-[#E11D2E] bg-[#E11D2E] text-white'
                                                : 'border-[#232834] bg-[#1C212B] text-[#94A3B8] hover:text-white'
                                        }`}
                                    >
                                        Selisih (+/-)
                                    </button>
                                </div>
                            </div>

                            {opnameForm.data.mode === 'set' ? (
                                <div>
                                    <label className="block text-sm font-medium text-slate-300">
                                        Jumlah Stok Fisik Aktual (
                                        {opnameProduct.unit})
                                    </label>
                                    <input
                                        type="number"
                                        min="0"
                                        value={opnameForm.data.actual_stock}
                                        onChange={(e) =>
                                            opnameForm.setData(
                                                'actual_stock',
                                                e.target.value,
                                            )
                                        }
                                        className="mt-1 w-full rounded-lg border-[#232834] bg-[#1C212B] text-sm tabular-nums text-[#F8FAFC] focus:border-[#E11D2E] focus:ring-[#E11D2E]"
                                        required
                                    />
                                    {opnameForm.errors.actual_stock && (
                                        <p className="mt-1 text-xs text-red-400">
                                            {opnameForm.errors.actual_stock}
                                        </p>
                                    )}
                                </div>
                            ) : (
                                <div>
                                    <label className="block text-sm font-medium text-slate-300">
                                        Selisih Perubahan (+/-)
                                    </label>
                                    <input
                                        type="number"
                                        value={opnameForm.data.qty_change}
                                        onChange={(e) =>
                                            opnameForm.setData(
                                                'qty_change',
                                                e.target.value,
                                            )
                                        }
                                        placeholder="Contoh: -2 atau 5"
                                        className="mt-1 w-full rounded-lg border-[#232834] bg-[#1C212B] text-sm tabular-nums text-[#F8FAFC] placeholder-slate-500 focus:border-[#E11D2E] focus:ring-[#E11D2E]"
                                        required
                                    />
                                    {opnameForm.errors.qty_change && (
                                        <p className="mt-1 text-xs text-red-400">
                                            {opnameForm.errors.qty_change}
                                        </p>
                                    )}
                                </div>
                            )}

                            {/* Live Preview Perubahan */}
                            <div
                                className={`flex items-center justify-between rounded-lg border border-[#232834] bg-[#161A22] px-4 py-2.5 text-xs ${
                                    opnamePreviewStock < 0
                                        ? 'text-red-400'
                                        : 'text-slate-200'
                                }`}
                            >
                                <span>Hasil Stok Akhir</span>
                                <span className="font-bold tabular-nums">
                                    {opnamePreviewStock} {opnameProduct.unit} (
                                    {opnameDelta > 0
                                        ? `+${opnameDelta}`
                                        : opnameDelta}
                                    )
                                </span>
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-slate-300">
                                    Alasan Stock Opname{' '}
                                    <span className="text-red-400">*</span>
                                </label>
                                <textarea
                                    rows={3}
                                    value={opnameForm.data.notes}
                                    onChange={(e) =>
                                        opnameForm.setData(
                                            'notes',
                                            e.target.value,
                                        )
                                    }
                                    placeholder="Contoh: Hasil hitung fisik gudang / barang rusak / selisih rak"
                                    className="mt-1 w-full rounded-lg border-[#232834] bg-[#1C212B] text-sm text-[#F8FAFC] placeholder-slate-500 focus:border-[#E11D2E] focus:ring-[#E11D2E]"
                                    required
                                />
                                {opnameForm.errors.notes && (
                                    <p className="mt-1 text-xs text-red-400">
                                        {opnameForm.errors.notes}
                                    </p>
                                )}
                            </div>
                        </div>

                        <div className="mt-6 flex justify-end gap-2 border-t border-[#232834] pt-4">
                            <button
                                type="button"
                                onClick={closeOpnameModal}
                                className="rounded-lg border border-[#232834] bg-[#1C212B] px-4 py-2 text-sm font-medium text-slate-200 hover:bg-[#252C38]"
                            >
                                Batal
                            </button>
                            <button
                                type="submit"
                                disabled={
                                    opnameForm.processing ||
                                    opnamePreviewStock < 0
                                }
                                className="rounded-lg bg-[#E11D2E] px-4 py-2 text-sm font-semibold text-white hover:bg-[#BE1222] disabled:opacity-50"
                            >
                                {opnameForm.processing
                                    ? 'Menyimpan...'
                                    : 'Simpan Penyesuaian'}
                            </button>
                        </div>
                    </form>
                )}
            </Modal>

            <CategoryManagerModal
                show={showCategoryModal}
                onClose={() => setShowCategoryModal(false)}
                type="product"
                categories={categories}
            />
        </AuthenticatedLayout>
    );
}
