import { PageHeading } from '@/Components/Brand/RacingStripeBar';
import Modal from '@/Components/Modal';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { PageProps } from '@/types';
import { UserAccount, UserRole } from '@/types/models';
import { Head, router, useForm } from '@inertiajs/react';
import { KeyRound, Pencil, Plus, ShieldCheck, Trash2, Users, X } from 'lucide-react';
import { FormEvent, useState } from 'react';

export default function UsersIndex({
    auth,
    users,
}: PageProps<{ users: UserAccount[] }>) {
    const [showModal, setShowModal] = useState(false);
    const [editing, setEditing] = useState<UserAccount | null>(null);

    const { data, setData, post, put, processing, errors, reset, clearErrors } =
        useForm({
            name: '',
            email: '',
            password: '',
            password_confirmation: '',
            role: 'cashier' as UserRole,
            pin_code: '',
            is_active: true,
        });

    const openCreateModal = () => {
        setEditing(null);
        reset();
        clearErrors();
        setData({
            name: '',
            email: '',
            password: '',
            password_confirmation: '',
            role: 'cashier',
            pin_code: '',
            is_active: true,
        });
        setShowModal(true);
    };

    const openEditModal = (user: UserAccount) => {
        setEditing(user);
        clearErrors();
        setData({
            name: user.name,
            email: user.email,
            password: '',
            password_confirmation: '',
            role: user.role,
            pin_code: '',
            is_active: user.is_active,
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
            put(route('users.update', editing.id), {
                preserveScroll: true,
                onSuccess: () => closeModal(),
            });
        } else {
            post(route('users.store'), {
                preserveScroll: true,
                onSuccess: () => closeModal(),
            });
        }
    };

    const handleDelete = (user: UserAccount) => {
        if (!window.confirm(`Hapus akun "${user.name}" (${user.email})?`)) {
            return;
        }
        router.delete(route('users.destroy', user.id), {
            preserveScroll: true,
        });
    };

    return (
        <AuthenticatedLayout
            header={<PageHeading>Manajemen Pengguna</PageHeading>}
        >
            <Head title="Manajemen Pengguna" />

            <div className="space-y-5">
                <div className="flex flex-col justify-between gap-3 rounded-xl border border-[#232834] bg-[#13161C] p-4 sm:flex-row sm:items-center">
                    <div className="flex items-center gap-3">
                        <div className="rounded-lg border border-[#232834] bg-[#161A22] p-2.5 text-[#94A3B8]">
                            <Users className="h-5 w-5" />
                        </div>
                        <div>
                            <h2 className="text-base font-semibold text-[#F8FAFC]">
                                Akun Owner &amp; Kasir
                            </h2>
                            <p className="text-xs text-[#94A3B8]">
                                Kelola akses login dan PIN otorisasi Void Nota (khusus Owner).
                            </p>
                        </div>
                    </div>

                    <button
                        type="button"
                        onClick={openCreateModal}
                        className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-[#E11D2E] px-4 py-2 text-sm font-semibold text-white transition hover:bg-[#BE1222]"
                    >
                        <Plus className="h-4 w-4" />
                        Tambah Pengguna
                    </button>
                </div>

                <div className="overflow-hidden rounded-xl border border-[#232834] bg-[#13161C] shadow-sm">
                    <div className="overflow-x-auto">
                        <table className="min-w-full divide-y divide-[#232834] text-sm">
                            <thead className="bg-[#0E1117] text-left text-xs font-semibold uppercase tracking-wider text-[#94A3B8]">
                                <tr>
                                    <th className="px-4 py-3">Nama</th>
                                    <th className="px-4 py-3">Email</th>
                                    <th className="px-4 py-3 text-center">
                                        Role
                                    </th>
                                    <th className="px-4 py-3 text-center">
                                        PIN Void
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
                                {users.map((user) => {
                                    const isSelf = auth.user.id === user.id;

                                    return (
                                        <tr
                                            key={user.id}
                                            className="hover:bg-[#1C212B]/60"
                                        >
                                            <td className="px-4 py-3 font-medium text-[#F8FAFC]">
                                                {user.name}
                                                {isSelf && (
                                                    <span className="ml-2 rounded border border-[#232834] bg-[#1C212B] px-1.5 py-0.5 text-[10px] font-semibold text-[#94A3B8]">
                                                        Anda
                                                    </span>
                                                )}
                                            </td>
                                            <td className="px-4 py-3 text-[#94A3B8]">
                                                {user.email}
                                            </td>
                                            <td className="whitespace-nowrap px-4 py-3 text-center">
                                                <span className="inline-flex items-center gap-1.5 rounded-full border border-[#2A303E] bg-[#1C212B] px-2.5 py-0.5 text-xs font-semibold text-slate-200">
                                                    {user.role === 'owner' ? (
                                                        <ShieldCheck className="h-3.5 w-3.5 text-[#E11D2E]" />
                                                    ) : (
                                                        <span className="h-1.5 w-1.5 rounded-full bg-blue-500" />
                                                    )}
                                                    {user.role === 'owner'
                                                        ? 'Owner'
                                                        : 'Kasir'}
                                                </span>
                                            </td>
                                            <td className="whitespace-nowrap px-4 py-3 text-center">
                                                {user.role === 'owner' ? (
                                                    <span className="inline-flex items-center gap-1.5 rounded-full border border-[#2A303E] bg-[#1C212B] px-2.5 py-0.5 text-xs font-medium text-slate-200">
                                                        <span
                                                            className={`h-1.5 w-1.5 rounded-full ${
                                                                user.has_pin
                                                                    ? 'bg-emerald-500'
                                                                    : 'bg-amber-500'
                                                            }`}
                                                        />
                                                        {user.has_pin
                                                            ? 'PIN Aktif'
                                                            : 'Belum Diatur'}
                                                    </span>
                                                ) : (
                                                    <span className="text-xs text-[#94A3B8]">
                                                        -
                                                    </span>
                                                )}
                                            </td>
                                            <td className="whitespace-nowrap px-4 py-3 text-center">
                                                <span
                                                    className={`inline-flex items-center gap-1.5 rounded-full border px-2 py-0.5 text-xs font-medium ${
                                                        user.is_active
                                                            ? 'border-[#2A303E] bg-[#1C212B] text-slate-200'
                                                            : 'border-[#232834] bg-[#161A22] text-red-400'
                                                    }`}
                                                >
                                                    <span
                                                        className={`h-1.5 w-1.5 rounded-full ${
                                                            user.is_active
                                                                ? 'bg-emerald-500'
                                                                : 'bg-red-500'
                                                        }`}
                                                    />
                                                    {user.is_active
                                                        ? 'Aktif'
                                                        : 'Nonaktif'}
                                                </span>
                                            </td>
                                            <td className="whitespace-nowrap px-4 py-3 text-right">
                                                <div className="inline-flex items-center gap-1">
                                                    <button
                                                        type="button"
                                                        onClick={() =>
                                                            openEditModal(user)
                                                        }
                                                        className="rounded-lg p-1.5 text-[#94A3B8] hover:bg-[#1C212B] hover:text-white"
                                                        title="Edit"
                                                    >
                                                        <Pencil className="h-4 w-4" />
                                                    </button>
                                                    {!isSelf && (
                                                        <button
                                                            type="button"
                                                            onClick={() =>
                                                                handleDelete(
                                                                    user,
                                                                )
                                                            }
                                                            className="rounded-lg p-1.5 text-[#94A3B8] hover:bg-[#1C212B] hover:text-red-400"
                                                            title="Hapus"
                                                        >
                                                            <Trash2 className="h-4 w-4" />
                                                        </button>
                                                    )}
                                                </div>
                                            </td>
                                        </tr>
                                    );
                                })}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>

            <Modal show={showModal} onClose={closeModal} maxWidth="lg">
                <form onSubmit={handleSubmit} className="p-6">
                    <div className="flex items-center justify-between border-b border-[#232834] pb-4">
                        <h3 className="font-display text-xl font-bold italic uppercase tracking-wide text-[#F8FAFC]">
                            {editing
                                ? 'Edit Akun Pengguna'
                                : 'Tambah Pengguna Baru'}
                        </h3>
                        <button
                            type="button"
                            onClick={closeModal}
                            className="rounded-lg p-1.5 text-[#94A3B8] hover:bg-[#1C212B] hover:text-white"
                        >
                            <X className="h-5 w-5" />
                        </button>
                    </div>

                    <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
                        <div>
                            <label className="block text-sm font-medium text-slate-300">
                                Nama Lengkap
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

                        <div>
                            <label className="block text-sm font-medium text-slate-300">
                                Email Login
                            </label>
                            <input
                                type="email"
                                value={data.email}
                                onChange={(e) =>
                                    setData('email', e.target.value)
                                }
                                className="mt-1 w-full rounded-lg border-[#232834] bg-[#1C212B] text-sm text-[#F8FAFC] focus:border-[#E11D2E] focus:ring-[#E11D2E]"
                                required
                            />
                            {errors.email && (
                                <p className="mt-1 text-xs text-red-400">
                                    {errors.email}
                                </p>
                            )}
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-slate-300">
                                Role Akses
                            </label>
                            <select
                                value={data.role}
                                onChange={(e) =>
                                    setData('role', e.target.value as UserRole)
                                }
                                disabled={editing?.id === auth.user.id}
                                className="mt-1 w-full rounded-lg border-[#232834] bg-[#1C212B] text-sm text-[#F8FAFC] focus:border-[#E11D2E] focus:ring-[#E11D2E] disabled:opacity-50"
                            >
                                <option value="cashier">Kasir (POS)</option>
                                <option value="owner">Owner (Penuh)</option>
                            </select>
                            {errors.role && (
                                <p className="mt-1 text-xs text-red-400">
                                    {errors.role}
                                </p>
                            )}
                        </div>

                        {data.role === 'owner' ? (
                            <div>
                                <label className="block text-sm font-medium text-slate-300">
                                    PIN Void Owner (6 digit)
                                </label>
                                <input
                                    type="password"
                                    inputMode="numeric"
                                    maxLength={6}
                                    value={data.pin_code}
                                    onChange={(e) =>
                                        setData(
                                            'pin_code',
                                            e.target.value.replace(/\D/g, ''),
                                        )
                                    }
                                    placeholder={
                                        editing
                                            ? 'Kosongkan jika tidak diubah'
                                            : 'Contoh: 123456'
                                    }
                                    className="mt-1 w-full rounded-lg border-[#232834] bg-[#1C212B] text-sm tabular-nums text-[#F8FAFC] placeholder-slate-500 focus:border-[#E11D2E] focus:ring-[#E11D2E]"
                                />
                                {errors.pin_code && (
                                    <p className="mt-1 text-xs text-red-400">
                                        {errors.pin_code}
                                    </p>
                                )}
                            </div>
                        ) : (
                            <div className="flex items-end pb-2 text-xs text-[#94A3B8]">
                                Kasir tidak memiliki PIN Void maupun akses HPP/Dashboard.
                            </div>
                        )}

                        <div>
                            <label className="block text-sm font-medium text-slate-300">
                                {editing
                                    ? 'Password Baru (Opsional)'
                                    : 'Password'}
                            </label>
                            <input
                                type="password"
                                value={data.password}
                                onChange={(e) =>
                                    setData('password', e.target.value)
                                }
                                placeholder={
                                    editing
                                        ? 'Kosongkan jika tidak diubah'
                                        : 'Minimal 6 karakter'
                                }
                                className="mt-1 w-full rounded-lg border-[#232834] bg-[#1C212B] text-sm text-[#F8FAFC] placeholder-slate-500 focus:border-[#E11D2E] focus:ring-[#E11D2E]"
                                required={!editing}
                            />
                            {errors.password && (
                                <p className="mt-1 text-xs text-red-400">
                                    {errors.password}
                                </p>
                            )}
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-slate-300">
                                Konfirmasi Password
                            </label>
                            <input
                                type="password"
                                value={data.password_confirmation}
                                onChange={(e) =>
                                    setData(
                                        'password_confirmation',
                                        e.target.value,
                                    )
                                }
                                className="mt-1 w-full rounded-lg border-[#232834] bg-[#1C212B] text-sm text-[#F8FAFC] focus:border-[#E11D2E] focus:ring-[#E11D2E]"
                                required={!editing || data.password.length > 0}
                            />
                        </div>

                        <div className="sm:col-span-2">
                            <label className="inline-flex cursor-pointer items-center gap-2">
                                <input
                                    type="checkbox"
                                    checked={data.is_active}
                                    disabled={editing?.id === auth.user.id}
                                    onChange={(e) =>
                                        setData('is_active', e.target.checked)
                                    }
                                    className="rounded border-[#232834] bg-[#1C212B] text-[#E11D2E] focus:ring-[#E11D2E] disabled:opacity-50"
                                />
                                <span className="text-sm font-medium text-slate-300">
                                    Akun aktif (diizinkan login)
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
                            {processing ? 'Menyimpan...' : 'Simpan Pengguna'}
                        </button>
                    </div>
                </form>
            </Modal>
        </AuthenticatedLayout>
    );
}
