import { PageHeading } from '@/Components/Brand/RacingStripeBar';
import Pagination from '@/Components/Master/Pagination';
import Modal from '@/Components/Modal';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { PageProps } from '@/types';
import { Mechanic, PaginatedData } from '@/types/models';
import { Head, router, useForm } from '@inertiajs/react';
import { Pencil, Phone, Plus, Search, Trash2, UserCog, X } from 'lucide-react';
import { FormEvent, useState } from 'react';

export default function MechanicsIndex({
    mechanics,
    filters,
}: PageProps<{
    mechanics: PaginatedData<Mechanic>;
    filters: { search: string };
}>) {
    const [search, setSearch] = useState(filters.search ?? '');
    const [showModal, setShowModal] = useState(false);
    const [editing, setEditing] = useState<Mechanic | null>(null);

    const { data, setData, post, put, processing, errors, reset, clearErrors } =
        useForm({
            name: '',
            phone: '',
            is_active: true,
        });

    const handleSearchSubmit = (e: FormEvent) => {
        e.preventDefault();
        router.get(
            route('mechanics.index'),
            { search: search || undefined },
            { preserveState: true, replace: true },
        );
    };

    const openCreateModal = () => {
        setEditing(null);
        reset();
        clearErrors();
        setData({ name: '', phone: '', is_active: true });
        setShowModal(true);
    };

    const openEditModal = (mechanic: Mechanic) => {
        setEditing(mechanic);
        clearErrors();
        setData({
            name: mechanic.name,
            phone: mechanic.phone ?? '',
            is_active: mechanic.is_active,
        });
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
            put(route('mechanics.update', editing.id), {
                preserveScroll: true,
                onSuccess: () => closeModal(),
            });
        } else {
            post(route('mechanics.store'), {
                preserveScroll: true,
                onSuccess: () => closeModal(),
            });
        }
    };

    const handleDelete = (mechanic: Mechanic) => {
        if (!window.confirm(`Hapus mekanik "${mechanic.name}"?`)) return;
        router.delete(route('mechanics.destroy', mechanic.id), {
            preserveScroll: true,
        });
    };

    return (
        <AuthenticatedLayout header={<PageHeading>Master Mekanik</PageHeading>}>
            <Head title="Master Mekanik" />

            <div className="space-y-5">
                <div className="rounded-xl border border-[#232834] bg-[#13161C] p-4 shadow-sm">
                    <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                        <form
                            onSubmit={handleSearchSubmit}
                            className="flex flex-1 gap-2"
                        >
                            <div className="relative flex-1 sm:max-w-sm">
                                <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#94A3B8]" />
                                <input
                                    type="text"
                                    value={search}
                                    onChange={(e) => setSearch(e.target.value)}
                                    placeholder="Cari nama atau no. HP mekanik..."
                                    className="w-full rounded-lg border-[#232834] bg-[#1C212B] pl-9 text-sm text-[#F8FAFC] placeholder-slate-500 focus:border-[#E11D2E] focus:ring-[#E11D2E]"
                                />
                            </div>
                            <button
                                type="submit"
                                className="rounded-lg border border-[#232834] bg-[#1C212B] px-4 py-2 text-sm font-medium text-slate-200 hover:bg-[#252C38]"
                            >
                                Cari
                            </button>
                        </form>

                        <button
                            type="button"
                            onClick={openCreateModal}
                            className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-[#E11D2E] px-4 py-2 text-sm font-semibold text-white transition hover:bg-[#BE1222]"
                        >
                            <Plus className="h-4 w-4" />
                            Tambah Mekanik
                        </button>
                    </div>
                </div>

                <div className="overflow-hidden rounded-xl border border-[#232834] bg-[#13161C] shadow-sm">
                    <div className="overflow-x-auto">
                        <table className="min-w-full divide-y divide-[#232834] text-sm">
                            <thead className="bg-[#0E1117] text-left text-xs font-semibold uppercase tracking-wider text-[#94A3B8]">
                                <tr>
                                    <th className="px-4 py-3">Nama Mekanik</th>
                                    <th className="px-4 py-3">No. HP / WA</th>
                                    <th className="px-4 py-3 text-center">
                                        Total Servis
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
                                {mechanics.data.length === 0 ? (
                                    <tr>
                                        <td
                                            colSpan={5}
                                            className="px-4 py-10 text-center text-[#94A3B8]"
                                        >
                                            Belum ada data mekanik.
                                        </td>
                                    </tr>
                                ) : (
                                    mechanics.data.map((mechanic) => (
                                        <tr
                                            key={mechanic.id}
                                            className="hover:bg-[#1C212B]/60"
                                        >
                                            <td className="px-4 py-3">
                                                <div className="flex items-center gap-2 font-medium text-[#F8FAFC]">
                                                    <UserCog className="h-4 w-4 text-[#94A3B8]" />
                                                    {mechanic.name}
                                                </div>
                                            </td>
                                            <td className="whitespace-nowrap px-4 py-3 text-[#94A3B8]">
                                                {mechanic.phone ? (
                                                    <span className="inline-flex items-center gap-1.5 tabular-nums">
                                                        <Phone className="h-3.5 w-3.5 text-[#94A3B8]" />
                                                        {mechanic.phone}
                                                    </span>
                                                ) : (
                                                    '-'
                                                )}
                                            </td>
                                            <td className="whitespace-nowrap px-4 py-3 text-center">
                                                <span className="rounded-full border border-[#232834] bg-[#1C212B] px-2.5 py-0.5 text-xs font-medium tabular-nums text-slate-300">
                                                    {mechanic.transactions_count ??
                                                        0}{' '}
                                                    nota
                                                </span>
                                            </td>
                                            <td className="whitespace-nowrap px-4 py-3 text-center">
                                                <span
                                                    className={`inline-flex items-center gap-1.5 rounded-full border px-2 py-0.5 text-xs font-medium ${
                                                        mechanic.is_active
                                                            ? 'border-[#2A303E] bg-[#1C212B] text-slate-200'
                                                            : 'border-[#232834] bg-[#161A22] text-[#94A3B8]'
                                                    }`}
                                                >
                                                    {mechanic.is_active && (
                                                        <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                                                    )}
                                                    {mechanic.is_active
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
                                                                mechanic,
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
                                                                mechanic,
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
                        links={mechanics.links}
                        from={mechanics.from}
                        to={mechanics.to}
                        total={mechanics.total}
                    />
                </div>
            </div>

            <Modal show={showModal} onClose={closeModal} maxWidth="md">
                <form onSubmit={handleSubmit} className="p-6">
                    <div className="flex items-center justify-between border-b border-[#232834] pb-4">
                        <h3 className="font-display text-xl font-bold italic uppercase tracking-wide text-[#F8FAFC]">
                            {editing ? 'Edit Mekanik' : 'Tambah Mekanik Baru'}
                        </h3>
                        <button
                            type="button"
                            onClick={closeModal}
                            className="rounded-lg p-1.5 text-[#94A3B8] hover:bg-[#1C212B] hover:text-white"
                        >
                            <X className="h-5 w-5" />
                        </button>
                    </div>

                    <div className="mt-4 space-y-4">
                        <div>
                            <label className="block text-sm font-medium text-slate-300">
                                Nama Mekanik
                            </label>
                            <input
                                type="text"
                                value={data.name}
                                onChange={(e) =>
                                    setData('name', e.target.value)
                                }
                                placeholder="Contoh: Andi / Mekanik Utama"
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
                                No. HP / WhatsApp
                            </label>
                            <input
                                type="text"
                                value={data.phone}
                                onChange={(e) =>
                                    setData('phone', e.target.value)
                                }
                                placeholder="0812-xxxx-xxxx"
                                className="mt-1 w-full rounded-lg border-[#232834] bg-[#1C212B] text-sm text-[#F8FAFC] placeholder-slate-500 focus:border-[#E11D2E] focus:ring-[#E11D2E]"
                            />
                            {errors.phone && (
                                <p className="mt-1 text-xs text-red-400">
                                    {errors.phone}
                                </p>
                            )}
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
                                    Mekanik aktif (bisa dipilih di POS)
                                </span>
                            </label>
                        </div>
                    </div>

                    <div className="mt-6 flex justify-end gap-2 border-t border-[#232834] pt-4">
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
                            {processing ? 'Menyimpan...' : 'Simpan Mekanik'}
                        </button>
                    </div>
                </form>
            </Modal>
        </AuthenticatedLayout>
    );
}
