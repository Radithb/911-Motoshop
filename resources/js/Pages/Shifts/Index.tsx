import { PageHeading } from '@/Components/Brand/RacingStripeBar';
import Pagination from '@/Components/Master/Pagination';
import Modal from '@/Components/Modal';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { PageProps } from '@/types';
import {
    CashierShiftWithStats,
    PaginatedData,
    ShiftSummary,
} from '@/types/models';
import { formatRupiah } from '@/utils/currency';
import { Head, Link, useForm } from '@inertiajs/react';
import {
    Banknote,
    Clock,
    CreditCard,
    Landmark,
    Lock,
    Play,
    QrCode,
    ShoppingCart,
    X,
} from 'lucide-react';
import { FormEvent, useState } from 'react';

function formatDateTimeId(value: string | null): string {
    if (!value) return '-';
    return new Date(value).toLocaleString('id-ID', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
    });
}

export default function ShiftsIndex({
    currentShift,
    currentSummary,
    shifts,
}: PageProps<{
    currentShift: CashierShiftWithStats | null;
    currentSummary: ShiftSummary | null;
    shifts: PaginatedData<CashierShiftWithStats>;
}>) {
    const [showOpenModal, setShowOpenModal] = useState(false);
    const [showCloseModal, setShowCloseModal] = useState(false);

    const openForm = useForm({
        opening_cash: '0',
        notes: '',
    });

    const closeForm = useForm({
        actual_cash: '',
        notes: '',
    });

    const handleOpenSubmit = (e: FormEvent) => {
        e.preventDefault();
        openForm.post(route('shifts.open'), {
            preserveScroll: true,
            onSuccess: () => {
                setShowOpenModal(false);
                openForm.reset();
            },
        });
    };

    const openCloseDialog = () => {
        closeForm.clearErrors();
        closeForm.setData({
            actual_cash: currentSummary
                ? String(Math.round(currentSummary.expected_cash))
                : '0',
            notes: '',
        });
        setShowCloseModal(true);
    };

    const handleCloseSubmit = (e: FormEvent) => {
        e.preventDefault();
        if (!currentShift) return;
        closeForm.post(route('shifts.close', currentShift.id), {
            preserveScroll: true,
            onSuccess: () => {
                setShowCloseModal(false);
                closeForm.reset();
            },
        });
    };

    const actualCashNum = Number(closeForm.data.actual_cash || 0);
    const expectedCashNum = currentSummary?.expected_cash ?? 0;
    const previewDiscrepancy = actualCashNum - expectedCashNum;

    return (
        <AuthenticatedLayout
            header={<PageHeading>Shift Kasir &amp; Rekonsiliasi Laci</PageHeading>}
        >
            <Head title="Shift Kasir" />

            <div className="space-y-6">
                {/* Active Shift Status / Open Shift Banner */}
                {!currentShift ? (
                    <div className="rounded-xl border border-[#232834] bg-[#13161C] p-6">
                        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                            <div className="flex items-start gap-4">
                                <div className="rounded-lg border border-[#232834] bg-[#161A22] p-3 text-[#94A3B8]">
                                    <Clock className="h-6 w-6" />
                                </div>
                                <div>
                                    <h2 className="text-lg font-bold text-[#F8FAFC]">
                                        Belum Ada Shift Kasir Aktif
                                    </h2>
                                    <p className="mt-1 text-sm text-[#94A3B8]">
                                        Buka shift terlebih dahulu dengan memasukkan modal awal laci kasir sebelum menggunakan halaman Kasir (POS).
                                    </p>
                                </div>
                            </div>
                            <button
                                type="button"
                                onClick={() => {
                                    openForm.clearErrors();
                                    setShowOpenModal(true);
                                }}
                                className="inline-flex shrink-0 items-center justify-center gap-2 rounded-lg bg-[#E11D2E] px-5 py-3 text-sm font-bold text-white transition hover:bg-[#C81928]"
                            >
                                <Play className="h-4 w-4" />
                                Buka Shift Sekarang
                            </button>
                        </div>
                    </div>
                ) : (
                    <div className="space-y-5 rounded-xl border border-[#232834] bg-[#13161C] p-6">
                        <div className="flex flex-col justify-between gap-4 border-b border-[#232834] pb-5 md:flex-row md:items-center">
                            <div className="space-y-1.5">
                                <div className="flex flex-wrap items-center gap-2.5">
                                    <h2 className="text-lg font-semibold tracking-tight text-[#F8FAFC]">
                                        <span className="font-normal text-[#94A3B8]">
                                            Kasir Bertugas:{' '}
                                        </span>
                                        {currentShift.user?.name ?? '-'}
                                    </h2>
                                    <span className="inline-flex items-center gap-1.5 rounded-full border border-[#2A303E] bg-[#1C212B] px-2.5 py-0.5 text-[11px] font-medium text-slate-200">
                                        <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                                        Shift Aktif
                                    </span>
                                </div>
                                <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs tabular-nums text-[#94A3B8]">
                                    <span>
                                        Dibuka{' '}
                                        {formatDateTimeId(
                                            currentShift.opened_at,
                                        )}
                                    </span>
                                    <span className="text-[#2D3340]">•</span>
                                    <span>
                                        Transaksi Lunas:{' '}
                                        <span className="font-semibold text-[#F8FAFC]">
                                            {currentSummary?.paid_count ?? 0}
                                        </span>
                                    </span>
                                    <span className="text-[#2D3340]">•</span>
                                    <span>
                                        Void:{' '}
                                        <span
                                            className={`font-semibold ${
                                                (currentSummary?.void_count ??
                                                    0) > 0
                                                    ? 'text-red-400'
                                                    : 'text-[#F8FAFC]'
                                            }`}
                                        >
                                            {currentSummary?.void_count ?? 0}
                                        </span>
                                    </span>
                                </div>
                            </div>

                            <div className="flex flex-wrap items-center gap-2">
                                <Link
                                    href={route('pos.index')}
                                    className="inline-flex items-center gap-2 rounded-lg bg-[#E11D2E] px-4 py-2.5 text-sm font-bold text-white transition hover:bg-[#C81928]"
                                >
                                    <ShoppingCart className="h-4 w-4" />
                                    Buka Layar POS
                                </Link>
                                <button
                                    type="button"
                                    onClick={openCloseDialog}
                                    className="inline-flex items-center gap-2 rounded-lg border border-[#2D3340] bg-[#1C212B] px-4 py-2.5 text-sm font-medium text-slate-200 transition hover:border-red-500/60 hover:bg-[#232936] hover:text-red-400"
                                >
                                    <Lock className="h-4 w-4" />
                                    Tutup Shift
                                </button>
                            </div>
                        </div>

                        {/* Shift Financial Summary Cards */}
                        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-5">
                            <div className="rounded-lg border border-[#232834] bg-[#161A22] p-4">
                                <div className="flex items-center justify-between text-xs font-medium text-[#94A3B8]">
                                    <span>Modal Awal Laci</span>
                                    <Banknote className="h-4 w-4 text-[#94A3B8]" />
                                </div>
                                <p className="mt-1 text-lg font-semibold tabular-nums text-[#F8FAFC]">
                                    {formatRupiah(currentShift.opening_cash)}
                                </p>
                            </div>

                            <div className="rounded-lg border border-[#232834] bg-[#161A22] p-4">
                                <div className="flex items-center justify-between text-xs font-medium text-[#94A3B8]">
                                    <span>Penjualan Tunai</span>
                                    <Banknote className="h-4 w-4 text-[#94A3B8]" />
                                </div>
                                <p className="mt-1 text-lg font-semibold tabular-nums text-[#F8FAFC]">
                                    {formatRupiah(
                                        currentSummary?.cash_total ?? 0,
                                    )}
                                </p>
                            </div>

                            <div className="rounded-lg border border-[#232834] bg-[#161A22] p-4">
                                <div className="flex items-center justify-between text-xs font-medium text-[#94A3B8]">
                                    <span>Estimasi Kas Fisik Laci</span>
                                    <CreditCard className="h-4 w-4 text-[#94A3B8]" />
                                </div>
                                <p className="mt-1 text-lg font-semibold tabular-nums text-[#F8FAFC]">
                                    {formatRupiah(
                                        currentSummary?.expected_cash ?? 0,
                                    )}
                                </p>
                                <p className="mt-0.5 text-[11px] text-[#64748B]">
                                    Modal + Tunai (non-tunai terpisah)
                                </p>
                            </div>

                            <div className="rounded-lg border border-[#232834] bg-[#161A22] p-4">
                                <div className="flex items-center justify-between text-xs font-medium text-[#94A3B8]">
                                    <span>QRIS (Pembanding)</span>
                                    <QrCode className="h-4 w-4 text-[#94A3B8]" />
                                </div>
                                <p className="mt-1 text-lg font-semibold tabular-nums text-[#F8FAFC]">
                                    {formatRupiah(
                                        currentSummary?.qris_total ?? 0,
                                    )}
                                </p>
                                <p className="mt-0.5 text-[11px] text-[#64748B]">
                                    Tidak masuk laci tunai
                                </p>
                            </div>

                            <div className="rounded-lg border border-[#232834] bg-[#161A22] p-4">
                                <div className="flex items-center justify-between text-xs font-medium text-[#94A3B8]">
                                    <span>Transfer Bank (Pembanding)</span>
                                    <Landmark className="h-4 w-4 text-[#94A3B8]" />
                                </div>
                                <p className="mt-1 text-lg font-semibold tabular-nums text-[#F8FAFC]">
                                    {formatRupiah(
                                        currentSummary?.transfer_total ?? 0,
                                    )}
                                </p>
                                <p className="mt-0.5 text-[11px] text-[#64748B]">
                                    Tidak masuk laci tunai
                                </p>
                            </div>
                        </div>
                    </div>
                )}

                {/* Riwayat Shift Table */}
                <div className="overflow-hidden rounded-xl border border-[#232834] bg-[#13161C]">
                    <div className="border-b border-[#232834] px-5 py-4">
                        <h3 className="text-base font-bold text-[#F8FAFC]">
                            Riwayat Shift &amp; Setoran Kasir
                        </h3>
                        <p className="text-xs text-[#94A3B8]">
                            Perbandingan uang tunai fisik laci dengan ekspektasi sistem serta ringkasan QRIS &amp; Transfer.
                        </p>
                    </div>

                    <div className="overflow-x-auto">
                        <table className="min-w-full divide-y divide-[#232834] text-sm">
                            <thead className="bg-[#0E1117] text-left text-xs font-semibold uppercase tracking-wider text-[#94A3B8]">
                                <tr>
                                    <th className="px-4 py-3">Waktu Shift</th>
                                    <th className="px-4 py-3">Kasir</th>
                                    <th className="px-4 py-3 text-right">
                                        Modal Awal
                                    </th>
                                    <th className="px-4 py-3 text-right">
                                        Ekspektasi Kas
                                    </th>
                                    <th className="px-4 py-3 text-right">
                                        Kas Fisik Aktual
                                    </th>
                                    <th className="px-4 py-3 text-right">
                                        Selisih
                                    </th>
                                    <th className="px-4 py-3 text-right">
                                        QRIS / Transfer
                                    </th>
                                    <th className="px-4 py-3 text-center">
                                        Status
                                    </th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-[#232834] bg-[#13161C]">
                                {shifts.data.length === 0 ? (
                                    <tr>
                                        <td
                                            colSpan={8}
                                            className="px-4 py-10 text-center text-[#94A3B8]"
                                        >
                                            Belum ada riwayat shift kasir.
                                        </td>
                                    </tr>
                                ) : (
                                    shifts.data.map((shift) => {
                                        const discrepancy =
                                            shift.discrepancy !== null
                                                ? Number(shift.discrepancy)
                                                : null;
                                        const qris = Number(
                                            shift.qris_total ?? 0,
                                        );
                                        const transfer = Number(
                                            shift.transfer_total ?? 0,
                                        );

                                        return (
                                            <tr
                                                key={shift.id}
                                                className="hover:bg-[#1C212B]/60"
                                            >
                                                <td className="whitespace-nowrap px-4 py-3 text-xs tabular-nums">
                                                    <div className="font-medium text-[#F8FAFC]">
                                                        Buka:{' '}
                                                        {formatDateTimeId(
                                                            shift.opened_at,
                                                        )}
                                                    </div>
                                                    <div className="text-[#94A3B8]">
                                                        Tutup:{' '}
                                                        {formatDateTimeId(
                                                            shift.closed_at,
                                                        )}
                                                    </div>
                                                </td>
                                                <td className="whitespace-nowrap px-4 py-3">
                                                    <div className="font-medium text-[#F8FAFC]">
                                                        {shift.user?.name ??
                                                            '-'}
                                                    </div>
                                                    <div className="text-xs tabular-nums text-[#94A3B8]">
                                                        {shift.paid_count ?? 0}{' '}
                                                        nota lunas
                                                    </div>
                                                </td>
                                                <td className="whitespace-nowrap px-4 py-3 text-right tabular-nums text-slate-300">
                                                    {formatRupiah(
                                                        shift.opening_cash,
                                                    )}
                                                </td>
                                                <td className="whitespace-nowrap px-4 py-3 text-right font-semibold tabular-nums text-[#F8FAFC]">
                                                    {formatRupiah(
                                                        shift.expected_cash,
                                                    )}
                                                </td>
                                                <td className="whitespace-nowrap px-4 py-3 text-right tabular-nums text-slate-300">
                                                    {shift.actual_cash !== null
                                                        ? formatRupiah(
                                                              shift.actual_cash,
                                                          )
                                                        : '-'}
                                                </td>
                                                <td className="whitespace-nowrap px-4 py-3 text-right">
                                                    {discrepancy === null ? (
                                                        <span className="text-xs text-[#94A3B8]">
                                                            -
                                                        </span>
                                                    ) : (
                                                        <span
                                                            className={`inline-flex items-center gap-1.5 rounded-full border border-[#2A303E] bg-[#1C212B] px-2.5 py-0.5 text-xs font-semibold tabular-nums ${
                                                                discrepancy < 0
                                                                    ? 'text-red-400'
                                                                    : 'text-slate-200'
                                                            }`}
                                                        >
                                                            <span
                                                                className={`h-1.5 w-1.5 rounded-full ${
                                                                    discrepancy ===
                                                                    0
                                                                        ? 'bg-emerald-500'
                                                                        : discrepancy >
                                                                            0
                                                                          ? 'bg-amber-500'
                                                                          : 'bg-red-500'
                                                                }`}
                                                            />
                                                            {discrepancy > 0
                                                                ? `+${formatRupiah(discrepancy)}`
                                                                : formatRupiah(
                                                                      discrepancy,
                                                                  )}
                                                        </span>
                                                    )}
                                                </td>
                                                <td className="whitespace-nowrap px-4 py-3 text-right text-xs tabular-nums text-[#94A3B8]">
                                                    <div>
                                                        QRIS:{' '}
                                                        {formatRupiah(qris)}
                                                    </div>
                                                    <div>
                                                        TF:{' '}
                                                        {formatRupiah(transfer)}
                                                    </div>
                                                </td>
                                                <td className="whitespace-nowrap px-4 py-3 text-center">
                                                    {shift.status === 'open' ? (
                                                        <span className="inline-flex items-center gap-1.5 rounded-full border border-[#2A303E] bg-[#1C212B] px-2.5 py-0.5 text-xs font-semibold text-slate-200">
                                                            <span className="h-2 w-2 rounded-full bg-emerald-500" />
                                                            OPEN
                                                        </span>
                                                    ) : (
                                                        <span className="inline-flex rounded-full border border-[#232834] bg-[#161A22] px-2.5 py-0.5 text-xs font-semibold text-[#94A3B8]">
                                                            CLOSED
                                                        </span>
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
                        links={shifts.links}
                        from={shifts.from}
                        to={shifts.to}
                        total={shifts.total}
                    />
                </div>
            </div>

            {/* Modal Buka Shift */}
            <Modal
                show={showOpenModal}
                onClose={() => setShowOpenModal(false)}
                maxWidth="md"
            >
                <form onSubmit={handleOpenSubmit} className="p-6">
                    <div className="flex items-center justify-between border-b border-[#232834] pb-4">
                        <h3 className="font-display text-xl font-bold italic uppercase tracking-wide text-[#F8FAFC]">
                            Buka Shift Kasir Baru
                        </h3>
                        <button
                            type="button"
                            onClick={() => setShowOpenModal(false)}
                            className="rounded-lg p-1.5 text-[#94A3B8] hover:bg-[#1C212B] hover:text-white"
                        >
                            <X className="h-5 w-5" />
                        </button>
                    </div>

                    <div className="mt-4 space-y-4">
                        <div>
                            <label className="block text-sm font-medium text-slate-300">
                                Modal Awal Kas Laci (Rp)
                            </label>
                            <input
                                type="number"
                                min="0"
                                step="1"
                                value={openForm.data.opening_cash}
                                onChange={(e) =>
                                    openForm.setData(
                                        'opening_cash',
                                        e.target.value,
                                    )
                                }
                                className="mt-1 w-full rounded-lg border-[#232834] bg-[#1C212B] text-sm tabular-nums text-[#F8FAFC] focus:border-[#E11D2E] focus:ring-[#E11D2E]"
                                required
                                autoFocus
                            />
                            {openForm.errors.opening_cash && (
                                <p className="mt-1 text-xs text-red-400">
                                    {openForm.errors.opening_cash}
                                </p>
                            )}
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-slate-300">
                                Catatan Shift (Opsional)
                            </label>
                            <textarea
                                rows={2}
                                value={openForm.data.notes}
                                onChange={(e) =>
                                    openForm.setData('notes', e.target.value)
                                }
                                placeholder="Contoh: Shift pagi dengan uang pecahan kembalian..."
                                className="mt-1 w-full rounded-lg border-[#232834] bg-[#1C212B] text-sm text-[#F8FAFC] placeholder-slate-500 focus:border-[#E11D2E] focus:ring-[#E11D2E]"
                            />
                        </div>
                    </div>

                    <div className="mt-6 flex justify-end gap-2 border-t border-[#232834] pt-4">
                        <button
                            type="button"
                            onClick={() => setShowOpenModal(false)}
                            className="rounded-lg border border-[#232834] bg-[#1C212B] px-4 py-2 text-sm font-medium text-slate-200 hover:bg-[#252C38]"
                        >
                            Batal
                        </button>
                        <button
                            type="submit"
                            disabled={openForm.processing}
                            className="rounded-lg bg-[#E11D2E] px-4 py-2 text-sm font-semibold text-white hover:bg-[#BE1222] disabled:opacity-50"
                        >
                            {openForm.processing
                                ? 'Memproses...'
                                : 'Mulai Shift'}
                        </button>
                    </div>
                </form>
            </Modal>

            {/* Modal Tutup Shift */}
            <Modal
                show={showCloseModal}
                onClose={() => setShowCloseModal(false)}
                maxWidth="lg"
            >
                {currentShift && currentSummary && (
                    <form onSubmit={handleCloseSubmit} className="p-6">
                        <div className="flex items-center justify-between border-b border-[#232834] pb-4">
                            <div>
                                <h3 className="font-display text-xl font-bold italic uppercase tracking-wide text-[#F8FAFC]">
                                    Tutup Shift &amp; Rekonsiliasi Kas
                                </h3>
                                <p className="text-xs text-[#94A3B8]">
                                    Hitung uang tunai fisik di laci kasir lalu masukkan totalnya di bawah ini.
                                </p>
                            </div>
                            <button
                                type="button"
                                onClick={() => setShowCloseModal(false)}
                                className="rounded-lg p-1.5 text-[#94A3B8] hover:bg-[#1C212B] hover:text-white"
                            >
                                <X className="h-5 w-5" />
                            </button>
                        </div>

                        <div className="mt-4 space-y-4">
                            <div className="grid grid-cols-2 gap-3 rounded-xl border border-[#232834] bg-[#161A22] p-4 text-xs">
                                <div>
                                    <span className="text-[#94A3B8]">
                                        Modal Awal
                                    </span>
                                    <p className="font-semibold tabular-nums text-[#F8FAFC]">
                                        {formatRupiah(
                                            currentShift.opening_cash,
                                        )}
                                    </p>
                                </div>
                                <div>
                                    <span className="text-[#94A3B8]">
                                        Penjualan Tunai
                                    </span>
                                    <p className="font-semibold tabular-nums text-[#F8FAFC]">
                                        {formatRupiah(
                                            currentSummary.cash_total,
                                        )}
                                    </p>
                                </div>
                                <div>
                                    <span className="text-[#94A3B8]">
                                        Ekspektasi Kas Laci
                                    </span>
                                    <p className="text-sm font-semibold tabular-nums text-[#F8FAFC]">
                                        {formatRupiah(
                                            currentSummary.expected_cash,
                                        )}
                                    </p>
                                </div>
                                <div>
                                    <span className="text-[#94A3B8]">
                                        Non-Tunai (QRIS + TF)
                                    </span>
                                    <p className="font-semibold tabular-nums text-[#F8FAFC]">
                                        {formatRupiah(
                                            currentSummary.qris_total +
                                                currentSummary.transfer_total,
                                        )}
                                    </p>
                                </div>
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-slate-300">
                                    Uang Tunai Fisik Aktual di Laci (Rp)
                                </label>
                                <input
                                    type="number"
                                    min="0"
                                    step="1"
                                    value={closeForm.data.actual_cash}
                                    onChange={(e) =>
                                        closeForm.setData(
                                            'actual_cash',
                                            e.target.value,
                                        )
                                    }
                                    className="mt-1 w-full rounded-lg border-[#232834] bg-[#1C212B] text-base font-bold tabular-nums text-[#F8FAFC] focus:border-[#E11D2E] focus:ring-[#E11D2E]"
                                    required
                                    autoFocus
                                />
                                {closeForm.errors.actual_cash && (
                                    <p className="mt-1 text-xs text-red-400">
                                        {closeForm.errors.actual_cash}
                                    </p>
                                )}
                            </div>

                            <div
                                className={`flex items-center justify-between rounded-lg border border-[#232834] bg-[#161A22] px-4 py-3 text-sm font-semibold ${
                                    previewDiscrepancy < 0
                                        ? 'text-red-400'
                                        : 'text-[#F8FAFC]'
                                }`}
                            >
                                <span className="flex items-center gap-2 text-[#94A3B8]">
                                    <span
                                        className={`h-2 w-2 rounded-full ${
                                            previewDiscrepancy === 0
                                                ? 'bg-emerald-500'
                                                : previewDiscrepancy > 0
                                                  ? 'bg-amber-500'
                                                  : 'bg-red-500'
                                        }`}
                                    />
                                    Selisih Kas (Aktual - Ekspektasi)
                                </span>
                                <span className="tabular-nums">
                                    {previewDiscrepancy > 0
                                        ? `+${formatRupiah(previewDiscrepancy)} (Lebih)`
                                        : previewDiscrepancy < 0
                                          ? `${formatRupiah(previewDiscrepancy)} (Kurang)`
                                          : `${formatRupiah(0)} (Sesuai)`}
                                </span>
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-slate-300">
                                    Catatan Penutupan Shift (Opsional)
                                </label>
                                <textarea
                                    rows={2}
                                    value={closeForm.data.notes}
                                    onChange={(e) =>
                                        closeForm.setData(
                                            'notes',
                                            e.target.value,
                                        )
                                    }
                                    placeholder="Penjelasan selisih atau catatan serah terima..."
                                    className="mt-1 w-full rounded-lg border-[#232834] bg-[#1C212B] text-sm text-[#F8FAFC] placeholder-slate-500 focus:border-[#E11D2E] focus:ring-[#E11D2E]"
                                />
                            </div>
                        </div>

                        <div className="mt-6 flex justify-end gap-2 border-t border-[#232834] pt-4">
                            <button
                                type="button"
                                onClick={() => setShowCloseModal(false)}
                                className="rounded-lg border border-[#232834] bg-[#1C212B] px-4 py-2 text-sm font-medium text-slate-200 hover:bg-[#252C38]"
                            >
                                Batal
                            </button>
                            <button
                                type="submit"
                                disabled={closeForm.processing}
                                className="rounded-lg bg-[#E11D2E] px-4 py-2 text-sm font-semibold text-white hover:bg-[#BE1222] disabled:opacity-50"
                            >
                                {closeForm.processing
                                    ? 'Menyimpan...'
                                    : 'Konfirmasi Tutup Shift'}
                            </button>
                        </div>
                    </form>
                )}
            </Modal>
        </AuthenticatedLayout>
    );
}
