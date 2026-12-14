import { PageHeading } from '@/Components/Brand/RacingStripeBar';
import CategoryManagerModal from '@/Components/Master/CategoryManagerModal';
import Pagination from '@/Components/Master/Pagination';
import Modal from '@/Components/Modal';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { PageProps } from '@/types';
import { Category, PaginatedData, Service } from '@/types/models';
import { formatRupiah } from '@/utils/currency';
import { Head, router, useForm } from '@inertiajs/react';
import {
    FolderTree,
    Pencil,
    Plus,
    Search,
    Trash2,
    Wrench,
    X,
} from 'lucide-react';
import { FormEvent, useState } from 'react';

interface ServiceFilters {
    search: string;
    category_id: string;
}

export default function ServicesIndex({
    services,
    categories,
    filters,
}: PageProps<{
    services: PaginatedData<Service>;
    categories: Category[];
    filters: ServiceFilters;
}>) {
    const [search, setSearch] = useState(filters.search ?? '');
    const [categoryId, setCategoryId] = useState(filters.category_id ?? '');
    const [showCategoryModal, setShowCategoryModal] = useState(false);
    const [showServiceModal, setShowServiceModal] = useState(false);
    const [editingService, setEditingService] = useState<Service | null>(null);

    const { data, setData, post, put, processing, errors, reset, clearErrors } =
        useForm({
            category_id: categories[0]?.id ? String(categories[0].id) : '',
            name: '',
            default_price: '',
            is_flexible_price: false,
            is_active: true,
        });

    const applyFilter = (nextSearch = search, nextCategory = categoryId) => {
        router.get(
            route('services.index'),
            {
                search: nextSearch || undefined,
                category_id: nextCategory || undefined,
            },
            { preserveState: true, replace: true },
        );
    };

    const handleSearchSubmit = (e: FormEvent) => {
        e.preventDefault();
        applyFilter();
    };

    const openCreateModal = () => {
        setEditingService(null);
        reset();
        clearErrors();
        setData({
            category_id: categories[0]?.id ? String(categories[0].id) : '',
            name: '',
            default_price: '0',
            is_flexible_price: false,
            is_active: true,
        });
        setShowServiceModal(true);
    };

    const openEditModal = (service: Service) => {
        setEditingService(service);
        clearErrors();
        setData({
            category_id: String(service.category_id),
            name: service.name,
            default_price: String(service.default_price),
            is_flexible_price: service.is_flexible_price,
            is_active: service.is_active,
        });
        setShowServiceModal(true);
    };

    const closeServiceModal = () => {
        setShowServiceModal(false);
        setEditingService(null);
        clearErrors();
    };

    const handleSubmit = (e: FormEvent) => {
        e.preventDefault();
        if (editingService) {
            put(route('services.update', editingService.id), {
                preserveScroll: true,
                onSuccess: () => closeServiceModal(),
            });
        } else {
            post(route('services.store'), {
                preserveScroll: true,
                onSuccess: () => closeServiceModal(),
            });
        }
    };

    const handleDelete = (service: Service) => {
        if (!window.confirm(`Hapus jasa servis "${service.name}"?`)) return;
        router.delete(route('services.destroy', service.id), {
            preserveScroll: true,
        });
    };

    return (
        <AuthenticatedLayout
            header={<PageHeading>Master Jasa Servis</PageHeading>}
        >
            <Head title="Master Jasa Servis" />

            <div className="space-y-5">
                {/* Toolbar */}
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
                                    placeholder="Cari nama jasa servis..."
                                    className="w-full rounded-lg border-[#232834] bg-[#1C212B] pl-9 text-sm text-[#F8FAFC] placeholder-slate-500 focus:border-[#E11D2E] focus:ring-[#E11D2E]"
                                />
                            </div>
                            <select
                                value={categoryId}
                                onChange={(e) => {
                                    setCategoryId(e.target.value);
                                    applyFilter(search, e.target.value);
                                }}
                                className="rounded-lg border-[#232834] bg-[#1C212B] text-sm text-[#F8FAFC] focus:border-[#E11D2E] focus:ring-[#E11D2E]"
                            >
                                <option value="">Semua Kategori Jasa</option>
                                {categories.map((cat) => (
                                    <option key={cat.id} value={cat.id}>
                                        {cat.name}
                                    </option>
                                ))}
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
                                Tambah Jasa
                            </button>
                        </div>
                    </div>
                </div>

                {/* Table */}
                <div className="overflow-hidden rounded-xl border border-[#232834] bg-[#13161C] shadow-sm">
                    <div className="overflow-x-auto">
                        <table className="min-w-full divide-y divide-[#232834] text-sm">
                            <thead className="bg-[#0E1117] text-left text-xs font-semibold uppercase tracking-wider text-[#94A3B8]">
                                <tr>
                                    <th className="px-4 py-3">Nama Jasa</th>
                                    <th className="px-4 py-3">Kategori</th>
                                    <th className="px-4 py-3 text-right">
                                        Tarif Default
                                    </th>
                                    <th className="px-4 py-3 text-center">
                                        Mode Harga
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
                                {services.data.length === 0 ? (
                                    <tr>
                                        <td
                                            colSpan={6}
                                            className="px-4 py-10 text-center text-[#94A3B8]"
                                        >
                                            Belum ada data jasa servis.
                                        </td>
                                    </tr>
                                ) : (
                                    services.data.map((service) => (
                                        <tr
                                            key={service.id}
                                            className="hover:bg-[#1C212B]/60"
                                        >
                                            <td className="px-4 py-3">
                                                <div className="flex items-center gap-2 font-medium text-[#F8FAFC]">
                                                    <Wrench className="h-4 w-4 text-[#94A3B8]" />
                                                    {service.name}
                                                </div>
                                            </td>
                                            <td className="px-4 py-3 text-[#94A3B8]">
                                                {service.category?.name ?? '-'}
                                            </td>
                                            <td className="whitespace-nowrap px-4 py-3 text-right font-semibold tabular-nums text-[#F8FAFC]">
                                                {formatRupiah(
                                                    service.default_price,
                                                )}
                                            </td>
                                            <td className="whitespace-nowrap px-4 py-3 text-center">
                                                <span
                                                    className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-semibold ${
                                                        service.is_flexible_price
                                                            ? 'border-[#2A303E] bg-[#1C212B] text-slate-200'
                                                            : 'border-[#232834] bg-[#161A22] text-[#94A3B8]'
                                                    }`}
                                                >
                                                    {service.is_flexible_price && (
                                                        <span className="h-1.5 w-1.5 rounded-full bg-blue-500" />
                                                    )}
                                                    {service.is_flexible_price
                                                        ? 'Harga Fleksibel'
                                                        : 'Harga Tetap'}
                                                </span>
                                            </td>
                                            <td className="whitespace-nowrap px-4 py-3 text-center">
                                                <span
                                                    className={`inline-flex items-center gap-1.5 rounded-full border px-2 py-0.5 text-xs font-medium ${
                                                        service.is_active
                                                            ? 'border-[#2A303E] bg-[#1C212B] text-slate-200'
                                                            : 'border-[#232834] bg-[#161A22] text-[#94A3B8]'
                                                    }`}
                                                >
                                                    {service.is_active && (
                                                        <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                                                    )}
                                                    {service.is_active
                                                        ? 'Aktif'
                                                        : 'Nonaktif'}
                                                </span>
                                            </td>
                                            <td className="whitespace-nowrap px-4 py-3 text-right">
                                                <div className="inline-flex items-center gap-1">
                                                    <button
                                                        type="button"
                                                        onClick={() =>
                                                            openEditModal(
                                                                service,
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
                                                                service,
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
                                    ))
                                )}
                            </tbody>
                        </table>
                    </div>

                    <Pagination
                        links={services.links}
                        from={services.from}
                        to={services.to}
                        total={services.total}
                    />
                </div>
            </div>

            {/* Modal Tambah / Edit Jasa */}
            <Modal
                show={showServiceModal}
                onClose={closeServiceModal}
                maxWidth="lg"
            >
                <form onSubmit={handleSubmit} className="p-6">
                    <div className="flex items-center justify-between border-b border-[#232834] pb-4">
                        <div>
                            <h3 className="font-display text-xl font-bold italic uppercase tracking-wide text-[#F8FAFC]">
                                {editingService
                                    ? 'Edit Jasa Servis'
                                    : 'Tambah Jasa Servis'}
                            </h3>
                            <p className="text-xs text-[#94A3B8]">
                                Atur tarif standar dan opsi harga fleksibel untuk pekerjaan khusus.
                            </p>
                        </div>
                        <button
                            type="button"
                            onClick={closeServiceModal}
                            className="rounded-lg p-1.5 text-[#94A3B8] hover:bg-[#1C212B] hover:text-white"
                        >
                            <X className="h-5 w-5" />
                        </button>
                    </div>

                    <div className="mt-4 space-y-4">
                        <div>
                            <label className="block text-sm font-medium text-slate-300">
                                Kategori Jasa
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
                                Nama Jasa
                            </label>
                            <input
                                type="text"
                                value={data.name}
                                onChange={(e) =>
                                    setData('name', e.target.value)
                                }
                                placeholder="Contoh: Servis CVT + Greasing / Custom Kelistrikan"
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
                                Tarif Default (Rp)
                            </label>
                            <input
                                type="number"
                                min="0"
                                step="1"
                                value={data.default_price}
                                onChange={(e) =>
                                    setData('default_price', e.target.value)
                                }
                                className="mt-1 w-full rounded-lg border-[#232834] bg-[#1C212B] text-sm tabular-nums text-[#F8FAFC] focus:border-[#E11D2E] focus:ring-[#E11D2E]"
                                required
                            />
                            {errors.default_price && (
                                <p className="mt-1 text-xs text-red-400">
                                    {errors.default_price}
                                </p>
                            )}
                        </div>

                        <div className="rounded-lg border border-[#232834] bg-[#161A22] p-3.5">
                            <label className="flex cursor-pointer items-start gap-3">
                                <input
                                    type="checkbox"
                                    checked={data.is_flexible_price}
                                    onChange={(e) =>
                                        setData(
                                            'is_flexible_price',
                                            e.target.checked,
                                        )
                                    }
                                    className="mt-0.5 rounded border-[#232834] bg-[#1C212B] text-[#E11D2E] focus:ring-[#E11D2E]"
                                />
                                <div>
                                    <div className="text-sm font-semibold text-[#F8FAFC]">
                                        Aktifkan Harga Fleksibel di POS
                                    </div>
                                    <p className="text-xs text-[#94A3B8]">
                                        Cocok untuk jasa kelistrikan, modifikasi, atau variasi yang biayanya disesuaikan tingkat kesulitan di kasir.
                                    </p>
                                </div>
                            </label>
                        </div>

                        <div>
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
                                    Jasa aktif &amp; tampil di POS
                                </span>
                            </label>
                        </div>
                    </div>

                    <div className="mt-6 flex justify-end gap-2 border-t border-[#232834] pt-4">
                        <button
                            type="button"
                            onClick={closeServiceModal}
                            className="rounded-lg border border-[#232834] bg-[#1C212B] px-4 py-2 text-sm font-medium text-slate-200 hover:bg-[#252C38]"
                        >
                            Batal
                        </button>
                        <button
                            type="submit"
                            disabled={processing}
                            className="rounded-lg bg-[#E11D2E] px-4 py-2 text-sm font-semibold text-white hover:bg-[#BE1222] disabled:opacity-50"
                        >
                            {processing ? 'Menyimpan...' : 'Simpan Jasa'}
                        </button>
                    </div>
                </form>
            </Modal>

            <CategoryManagerModal
                show={showCategoryModal}
                onClose={() => setShowCategoryModal(false)}
                type="service"
                categories={categories}
            />
        </AuthenticatedLayout>
    );
}
