import { PageHeading } from '@/Components/Brand/RacingStripeBar';
import Modal from '@/Components/Modal';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { PageProps } from '@/types';
import { Category, CategoryType } from '@/types/models';
import { Head, router, useForm } from '@inertiajs/react';
import { FolderTree, Pencil, Plus, Trash2, X } from 'lucide-react';
import { FormEvent, useState } from 'react';

export default function CategoriesIndex({
    categories,
}: PageProps<{ categories: Category[] }>) {
    const [showModal, setShowModal] = useState(false);
    const [editing, setEditing] = useState<Category | null>(null);

    const { data, setData, post, put, processing, errors, reset, clearErrors } =
        useForm<{ name: string; type: CategoryType }>({
            name: '',
            type: 'product',
        });

    const openCreate = () => {
        setEditing(null);
        reset();
        setData({ name: '', type: 'product' });
        clearErrors();
        setShowModal(true);
    };

    const openEdit = (category: Category) => {
        setEditing(category);
        clearErrors();
        setData({ name: category.name, type: category.type });
        setShowModal(true);
    };

    const closeModal = () => {
        setShowModal(false);
        setEditing(null);
        clearErrors();
    };

    const handleSubmit = (e: FormEvent) => {
        e.preventDefault();
        if (editing) {
            put(route('categories.update', editing.id), {
                preserveScroll: true,
                onSuccess: () => closeModal(),
            });
        } else {
            post(route('categories.store'), {
                preserveScroll: true,
                onSuccess: () => closeModal(),
            });
        }
    };

    const handleDelete = (category: Category) => {
        if (!window.confirm(`Hapus kategori "${category.name}"?`)) return;
        router.delete(route('categories.destroy', category.id), {
            preserveScroll: true,
        });
    };

    return (
        <AuthenticatedLayout header={<PageHeading>Master Kategori</PageHeading>}>
            <Head title="Master Kategori" />

            <div className="space-y-4">
                <div className="flex flex-col justify-between gap-3 rounded-xl border border-[#232834] bg-[#13161C] p-4 sm:flex-row sm:items-center">
                    <div className="flex items-center gap-3">
                        <div className="rounded-lg border border-[#232834] bg-[#161A22] p-2.5 text-[#94A3B8]">
                            <FolderTree className="h-5 w-5" />
                        </div>
                        <div>
                            <h2 className="text-base font-semibold text-[#F8FAFC]">
                                Kategori Sparepart &amp; Jasa
                            </h2>
                            <p className="text-xs text-[#94A3B8]">
                                Pengelompokan item katalog POS bengkel.
                            </p>
                        </div>
                    </div>
                    <button
                        type="button"
                        onClick={openCreate}
                        className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#E11D2E] px-4 py-2 text-sm font-semibold text-white transition hover:bg-[#BE1222]"
                    >
                        <Plus className="h-4 w-4" />
                        Tambah Kategori
                    </button>
                </div>

                <div className="overflow-hidden rounded-xl border border-[#232834] bg-[#13161C] shadow-sm">
                    <div className="overflow-x-auto">
                        <table className="min-w-full divide-y divide-[#232834] text-sm">
                            <thead className="bg-[#0E1117] text-left text-xs font-semibold uppercase tracking-wider text-[#94A3B8]">
                                <tr>
                                    <th className="px-4 py-3">Nama Kategori</th>
                                    <th className="px-4 py-3">Tipe</th>
                                    <th className="px-4 py-3">Jumlah Item</th>
                                    <th className="px-4 py-3 text-right">
                                        Aksi
                                    </th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-[#232834] bg-[#13161C]">
                                {categories.length === 0 ? (
                                    <tr>
                                        <td
                                            colSpan={4}
                                            className="px-4 py-8 text-center text-[#94A3B8]"
                                        >
                                            Belum ada kategori terdaftar.
                                        </td>
                                    </tr>
                                ) : (
                                    categories.map((cat) => (
                                        <tr
                                            key={cat.id}
                                            className="hover:bg-[#1C212B]/60"
                                        >
                                            <td className="px-4 py-3 font-medium text-[#F8FAFC]">
                                                {cat.name}
                                            </td>
                                            <td className="px-4 py-3">
                                                <span className="inline-flex items-center gap-1.5 rounded-full border border-[#2A303E] bg-[#1C212B] px-2.5 py-0.5 text-xs font-semibold text-slate-200">
                                                    <span
                                                        className={`h-1.5 w-1.5 rounded-full ${
                                                            cat.type ===
                                                            'product'
                                                                ? 'bg-[#E11D2E]'
                                                                : 'bg-blue-500'
                                                        }`}
                                                    />
                                                    {cat.type === 'product'
                                                        ? 'Sparepart'
                                                        : 'Jasa'}
                                                </span>
                                            </td>
                                            <td className="px-4 py-3 tabular-nums text-[#94A3B8]">
                                                {cat.type === 'product'
                                                    ? `${cat.products_count ?? 0} sparepart`
                                                    : `${cat.services_count ?? 0} jasa`}
                                            </td>
                                            <td className="px-4 py-3 text-right">
                                                <div className="inline-flex items-center gap-1">
                                                    <button
                                                        type="button"
                                                        onClick={() =>
                                                            openEdit(cat)
                                                        }
                                                        className="rounded-lg p-1.5 text-[#94A3B8] hover:bg-[#1C212B] hover:text-white"
                                                    >
                                                        <Pencil className="h-4 w-4" />
                                                    </button>
                                                    <button
                                                        type="button"
                                                        onClick={() =>
                                                            handleDelete(cat)
                                                        }
                                                        className="rounded-lg p-1.5 text-[#94A3B8] hover:bg-[#1C212B] hover:text-red-400"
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
                </div>
            </div>

            <Modal show={showModal} onClose={closeModal} maxWidth="md">
                <form onSubmit={handleSubmit} className="p-6">
                    <div className="flex items-center justify-between border-b border-[#232834] pb-3">
                        <h3 className="font-display text-xl font-bold italic uppercase tracking-wide text-[#F8FAFC]">
                            {editing ? 'Edit Kategori' : 'Tambah Kategori'}
                        </h3>
                        <button
                            type="button"
                            onClick={closeModal}
                            className="rounded-lg p-1 text-[#94A3B8] hover:bg-[#1C212B] hover:text-white"
                        >
                            <X className="h-5 w-5" />
                        </button>
                    </div>

                    <div className="mt-4 space-y-4">
                        <div>
                            <label className="block text-sm font-medium text-slate-300">
                                Tipe Kategori
                            </label>
                            <select
                                value={data.type}
                                onChange={(e) =>
                                    setData(
                                        'type',
                                        e.target.value as CategoryType,
                                    )
                                }
                                className="mt-1 w-full rounded-lg border-[#232834] bg-[#1C212B] text-sm text-[#F8FAFC] focus:border-[#E11D2E] focus:ring-[#E11D2E]"
                            >
                                <option value="product">Sparepart / Oli</option>
                                <option value="service">Jasa Servis</option>
                            </select>
                            {errors.type && (
                                <p className="mt-1 text-xs text-red-400">
                                    {errors.type}
                                </p>
                            )}
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-slate-300">
                                Nama Kategori
                            </label>
                            <input
                                type="text"
                                value={data.name}
                                onChange={(e) =>
                                    setData('name', e.target.value)
                                }
                                className="mt-1 w-full rounded-lg border-[#232834] bg-[#1C212B] text-sm text-[#F8FAFC] focus:border-[#E11D2E] focus:ring-[#E11D2E]"
                                required
                            />
                            {errors.name && (
                                <p className="mt-1 text-xs text-red-400">
                                    {errors.name}
                                </p>
                            )}
                        </div>
                    </div>

                    <div className="mt-6 flex justify-end gap-2">
                        <button
                            type="button"
                            onClick={closeModal}
                            className="rounded-lg border border-[#232834] bg-[#1C212B] px-4 py-2 text-sm font-medium text-slate-200 hover:bg-[#252C38]"
                        >
                            Batal
                        </button>
                        <button
                            type="submit"
                            disabled={processing}
                            className="rounded-lg bg-[#E11D2E] px-4 py-2 text-sm font-semibold text-white hover:bg-[#BE1222] disabled:opacity-50"
                        >
                            {processing ? 'Menyimpan...' : 'Simpan'}
                        </button>
                    </div>
                </form>
            </Modal>
        </AuthenticatedLayout>
    );
}
