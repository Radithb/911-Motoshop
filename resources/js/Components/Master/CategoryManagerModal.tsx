import Modal from '@/Components/Modal';
import { Category, CategoryType } from '@/types/models';
import { router, useForm } from '@inertiajs/react';
import { Check, Pencil, Plus, Trash2, X } from 'lucide-react';
import { FormEvent, useState } from 'react';

interface CategoryManagerModalProps {
    show: boolean;
    onClose: () => void;
    type: CategoryType;
    categories: Category[];
}

export default function CategoryManagerModal({
    show,
    onClose,
    type,
    categories,
}: CategoryManagerModalProps) {
    const [editingId, setEditingId] = useState<number | null>(null);
    const [editingName, setEditingName] = useState('');

    const { data, setData, post, processing, errors, reset, clearErrors } =
        useForm({
            name: '',
            type,
        });

    const title =
        type === 'product'
            ? 'Kelola Kategori Sparepart'
            : 'Kelola Kategori Jasa';

    const handleCreate = (e: FormEvent) => {
        e.preventDefault();
        post(route('categories.store'), {
            preserveScroll: true,
            onSuccess: () => {
                reset('name');
                clearErrors();
            },
        });
    };

    const startEdit = (category: Category) => {
        setEditingId(category.id);
        setEditingName(category.name);
    };

    const cancelEdit = () => {
        setEditingId(null);
        setEditingName('');
    };

    const saveEdit = (category: Category) => {
        if (!editingName.trim()) return;
        router.put(
            route('categories.update', category.id),
            {
                name: editingName.trim(),
                type,
            },
            {
                preserveScroll: true,
                onSuccess: () => {
                    cancelEdit();
                },
            },
        );
    };

    const handleDelete = (category: Category) => {
        if (
            !window.confirm(
                `Hapus kategori "${category.name}"? Kategori yang masih dipakai tidak dapat dihapus.`,
            )
        ) {
            return;
        }
        router.delete(route('categories.destroy', category.id), {
            preserveScroll: true,
        });
    };

    return (
        <Modal show={show} onClose={onClose} maxWidth="lg">
            <div className="p-6">
                <div className="flex items-center justify-between border-b border-[#232834] pb-4">
                    <div>
                        <h3 className="font-display text-xl font-bold italic uppercase tracking-wide text-[#F8FAFC]">
                            {title}
                        </h3>
                        <p className="text-xs text-[#94A3B8]">
                            Tambah, ubah nama, atau hapus kategori yang belum dipakai.
                        </p>
                    </div>
                    <button
                        type="button"
                        onClick={onClose}
                        className="rounded-lg p-1.5 text-[#94A3B8] hover:bg-[#1C212B] hover:text-white"
                    >
                        <X className="h-5 w-5" />
                    </button>
                </div>

                {/* Form Tambah Kategori */}
                <form onSubmit={handleCreate} className="mt-4 flex gap-2">
                    <div className="flex-1">
                        <input
                            type="text"
                            value={data.name}
                            onChange={(e) => setData('name', e.target.value)}
                            placeholder="Nama kategori baru..."
                            className="w-full rounded-lg border-[#232834] bg-[#1C212B] text-sm text-[#F8FAFC] placeholder-slate-500 shadow-sm focus:border-[#E11D2E] focus:ring-[#E11D2E]"
                        />
                        {errors.name && (
                            <p className="mt-1 text-xs text-red-400">
                                {errors.name}
                            </p>
                        )}
                    </div>
                    <button
                        type="submit"
                        disabled={processing}
                        className="inline-flex h-[38px] items-center gap-1.5 rounded-lg bg-[#E11D2E] px-4 text-sm font-semibold text-white transition hover:bg-[#BE1222] disabled:opacity-50"
                    >
                        <Plus className="h-4 w-4" />
                        Tambah
                    </button>
                </form>

                {/* Daftar Kategori */}
                <div className="mt-5 max-h-72 divide-y divide-[#232834] overflow-y-auto rounded-lg border border-[#232834] bg-[#0E1117]">
                    {categories.length === 0 ? (
                        <div className="p-4 text-center text-sm text-[#94A3B8]">
                            Belum ada kategori.
                        </div>
                    ) : (
                        categories.map((category) => {
                            const count =
                                type === 'product'
                                    ? (category.products_count ?? 0)
                                    : (category.services_count ?? 0);
                            const isEditing = editingId === category.id;

                            return (
                                <div
                                    key={category.id}
                                    className="flex items-center justify-between gap-3 px-4 py-2.5"
                                >
                                    {isEditing ? (
                                        <input
                                            type="text"
                                            value={editingName}
                                            onChange={(e) =>
                                                setEditingName(e.target.value)
                                            }
                                            className="flex-1 rounded-md border-[#232834] bg-[#1C212B] py-1 text-sm text-[#F8FAFC] focus:border-[#E11D2E] focus:ring-[#E11D2E]"
                                            autoFocus
                                        />
                                    ) : (
                                        <div className="min-w-0 flex-1">
                                            <span className="text-sm font-medium text-[#F8FAFC]">
                                                {category.name}
                                            </span>
                                            <span className="ml-2 rounded-full border border-[#232834] bg-[#1C212B] px-2 py-0.5 text-[11px] tabular-nums text-[#94A3B8]">
                                                {count} item
                                            </span>
                                        </div>
                                    )}

                                    <div className="flex items-center gap-1">
                                        {isEditing ? (
                                            <>
                                                <button
                                                    type="button"
                                                    onClick={() =>
                                                        saveEdit(category)
                                                    }
                                                    className="rounded p-1.5 text-emerald-400 hover:bg-[#1C212B]"
                                                    title="Simpan"
                                                >
                                                    <Check className="h-4 w-4" />
                                                </button>
                                                <button
                                                    type="button"
                                                    onClick={cancelEdit}
                                                    className="rounded p-1.5 text-[#94A3B8] hover:bg-[#1C212B]"
                                                    title="Batal"
                                                >
                                                    <X className="h-4 w-4" />
                                                </button>
                                            </>
                                        ) : (
                                            <>
                                                <button
                                                    type="button"
                                                    onClick={() =>
                                                        startEdit(category)
                                                    }
                                                    className="rounded p-1.5 text-[#94A3B8] hover:bg-[#1C212B] hover:text-white"
                                                    title="Edit"
                                                >
                                                    <Pencil className="h-4 w-4" />
                                                </button>
                                                <button
                                                    type="button"
                                                    onClick={() =>
                                                        handleDelete(category)
                                                    }
                                                    className="rounded p-1.5 text-[#94A3B8] hover:bg-[#1C212B] hover:text-red-400"
                                                    title="Hapus"
                                                >
                                                    <Trash2 className="h-4 w-4" />
                                                </button>
                                            </>
                                        )}
                                    </div>
                                </div>
                            );
                        })
                    )}
                </div>

                <div className="mt-5 flex justify-end">
                    <button
                        type="button"
                        onClick={onClose}
                        className="rounded-lg border border-[#232834] bg-[#1C212B] px-4 py-2 text-sm font-medium text-slate-200 hover:bg-[#252C38]"
                    >
                        Tutup
                    </button>
                </div>
            </div>
        </Modal>
    );
}
