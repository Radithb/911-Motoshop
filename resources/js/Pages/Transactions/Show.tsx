import { PageHeading } from '@/Components/Brand/RacingStripeBar';
import Modal from '@/Components/Modal';
import ThermalReceipt from '@/Components/Pos/ThermalReceipt';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { PageProps } from '@/types';
import { ShopSetting, TransactionRecord } from '@/types/models';
import { formatRupiah } from '@/utils/currency';
import { buildWhatsAppReceiptUrl } from '@/utils/whatsapp';
import { Head, Link, useForm } from '@inertiajs/react';
import {
    AlertTriangle,
    ArrowLeft,
    Ban,
    KeyRound,
    MessageCircle,
    Printer,
    X,
} from 'lucide-react';
import { FormEvent, useState } from 'react';

const DEFAULT_SHOP_SETTING: ShopSetting = {
    shop_name: '911 Motoshop',
    address: null,
    phone: null,
    receipt_footer: null,
};

export default function TransactionsShow({
    auth,
    shopSetting,
    transaction,
}: PageProps<{ transaction: TransactionRecord }>) {
    const isOwner = auth.user.role === 'owner';
    const isVoid = transaction.status === 'void';
    const effectiveShop = shopSetting ?? DEFAULT_SHOP_SETTING;
    const cashierName = transaction.user?.name ?? auth.user.name;

    const [waPhone, setWaPhone] = useState(transaction.customer_phone ?? '');
    const [showVoidModal, setShowVoidModal] = useState(false);

    const voidForm = useForm({
        void_reason: '',
        owner_pin: '',
    });

    const handlePrint = () => {
        window.print();
    };

    const handleSendWhatsApp = () => {
        const txForWa: TransactionRecord = {
            ...transaction,
            customer_phone: waPhone.trim() || transaction.customer_phone,
        };
        const url = buildWhatsAppReceiptUrl(
            txForWa,
            effectiveShop,
            cashierName,
        );
        window.open(url, '_blank', 'noopener,noreferrer');
    };

    const handleVoidSubmit = (e: FormEvent) => {
        e.preventDefault();
        voidForm.post(route('transactions.void', transaction.id), {
            preserveScroll: true,
            onSuccess: () => {
                setShowVoidModal(false);
                voidForm.reset();
            },
        });
    };

    return (
        <AuthenticatedLayout
            header={
                <div className="flex items-center gap-3">
                    <Link
                        href={route('transactions.index')}
                        className="rounded-lg p-1.5 text-[#94A3B8] hover:bg-[#1C212B] hover:text-white"
                    >
                        <ArrowLeft className="h-4 w-4" />
                    </Link>
                    <PageHeading>Detail Nota {transaction.invoice_no}</PageHeading>
                </div>
            }
        >
            <Head title={`Nota ${transaction.invoice_no}`} />

            <div className="no-print space-y-5">
                {/* Void Status Alert Banner */}
                {isVoid && (
                    <div className="flex items-start gap-3 rounded-xl border border-[#232834] bg-[#161A22] p-4 text-slate-200">
                        <Ban className="mt-0.5 h-5 w-5 shrink-0 text-red-400" />
                        <div className="text-sm">
                            <div className="font-bold text-red-400">
                                TRANSAKSI DIBATALKAN (VOID)
                            </div>
                            <p className="mt-1 text-xs text-[#94A3B8]">
                                Alasan:{' '}
                                <span className="font-semibold text-[#F8FAFC]">
                                    {transaction.void_reason}
                                </span>
                            </p>
                            <p className="mt-0.5 text-xs text-[#64748B]">
                                Di-void oleh:{' '}
                                {transaction.voided_by?.name ?? '-'} pada{' '}
                                {transaction.voided_at
                                    ? new Date(
                                          transaction.voided_at,
                                      ).toLocaleString('id-ID')
                                    : '-'}
                            </p>
                        </div>
                    </div>
                )}

                <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
                    {/* Detail Transaksi & Item */}
                    <div className="space-y-5 lg:col-span-2">
                        <div className="rounded-xl border border-[#232834] bg-[#13161C] p-5 shadow-sm">
                            <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#232834] pb-4">
                                <div>
                                    <div className="font-mono text-lg font-extrabold text-[#F8FAFC]">
                                        {transaction.invoice_no}
                                    </div>
                                    <div className="text-xs text-[#94A3B8]">
                                        {new Date(
                                            transaction.created_at,
                                        ).toLocaleString('id-ID')}{' '}
                                        • Kasir: {cashierName}
                                    </div>
                                </div>
                                <span
                                    className={`inline-flex items-center gap-1.5 rounded-full border border-[#2A303E] bg-[#1C212B] px-3 py-1 text-xs font-semibold ${
                                        isVoid
                                            ? 'text-red-400'
                                            : 'text-slate-200'
                                    }`}
                                >
                                    <span
                                        className={`h-2 w-2 rounded-full ${
                                            isVoid
                                                ? 'bg-red-500'
                                                : 'bg-emerald-500'
                                        }`}
                                    />
                                    {isVoid ? 'VOID' : 'LUNAS'}
                                </span>
                            </div>

                            <div className="mt-4 grid grid-cols-2 gap-4 text-xs sm:grid-cols-4">
                                <div>
                                    <span className="text-[#94A3B8]">Tipe</span>
                                    <p className="font-semibold text-[#F8FAFC]">
                                        {transaction.transaction_type ===
                                        'service'
                                            ? 'Servis & Pasang'
                                            : 'Beli Part / Oli'}
                                    </p>
                                </div>
                                <div>
                                    <span className="text-[#94A3B8]">
                                        Pelanggan
                                    </span>
                                    <p className="font-semibold text-[#F8FAFC]">
                                        {transaction.customer_name || '-'}
                                    </p>
                                </div>
                                <div>
                                    <span className="text-[#94A3B8]">
                                        Motor / Plat
                                    </span>
                                    <p className="font-semibold text-[#F8FAFC]">
                                        {transaction.vehicle_model || '-'}{' '}
                                        {transaction.vehicle_plate
                                            ? `(${transaction.vehicle_plate})`
                                            : ''}
                                    </p>
                                </div>
                                <div>
                                    <span className="text-[#94A3B8]">
                                        Mekanik
                                    </span>
                                    <p className="font-semibold text-[#F8FAFC]">
                                        {transaction.mechanic?.name || '-'}
                                    </p>
                                </div>
                            </div>
                        </div>

                        {/* Items Table */}
                        <div className="overflow-hidden rounded-xl border border-[#232834] bg-[#13161C] shadow-sm">
                            <div className="overflow-x-auto">
                                <table className="min-w-full divide-y divide-[#232834] text-sm">
                                    <thead className="bg-[#0E1117] text-left text-xs font-semibold uppercase tracking-wider text-[#94A3B8]">
                                        <tr>
                                            <th className="px-4 py-3">Item</th>
                                            <th className="px-4 py-3 text-center">
                                                Qty
                                            </th>
                                            {isOwner && (
                                                <th className="px-4 py-3 text-right">
                                                    HPP Snapshot
                                                </th>
                                            )}
                                            <th className="px-4 py-3 text-right">
                                                Harga Satuan
                                            </th>
                                            <th className="px-4 py-3 text-right">
                                                Subtotal
                                            </th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-[#232834] bg-[#13161C]">
                                        {(transaction.items ?? []).map(
                                            (item) => (
                                                <tr key={item.id}>
                                                    <td className="px-4 py-3">
                                                        <div className="flex items-center gap-2">
                                                            <span className="rounded border border-[#2A303E] bg-[#1C212B] px-1.5 py-0.5 text-[10px] font-bold uppercase text-slate-300">
                                                                {item.item_type ===
                                                                'service'
                                                                    ? 'Jasa'
                                                                    : 'Part'}
                                                            </span>
                                                            <span className="font-medium text-[#F8FAFC]">
                                                                {
                                                                    item.item_name_snapshot
                                                                }
                                                            </span>
                                                        </div>
                                                    </td>
                                                    <td className="whitespace-nowrap px-4 py-3 text-center tabular-nums text-slate-300">
                                                        {item.qty}
                                                    </td>
                                                    {isOwner && (
                                                        <td className="whitespace-nowrap px-4 py-3 text-right tabular-nums text-[#94A3B8]">
                                                            {formatRupiah(
                                                                item.buy_price_snapshot ??
                                                                    0,
                                                            )}
                                                        </td>
                                                    )}
                                                    <td className="whitespace-nowrap px-4 py-3 text-right tabular-nums text-slate-300">
                                                        {formatRupiah(
                                                            item.sell_price_snapshot,
                                                        )}
                                                    </td>
                                                    <td className="whitespace-nowrap px-4 py-3 text-right font-semibold tabular-nums text-[#F8FAFC]">
                                                        {formatRupiah(
                                                            item.subtotal,
                                                        )}
                                                    </td>
                                                </tr>
                                            ),
                                        )}
                                    </tbody>
                                </table>
                            </div>

                            <div className="space-y-1.5 border-t border-[#232834] bg-[#0E1117] p-4 text-sm">
                                <div className="flex justify-between text-[#94A3B8]">
                                    <span>Subtotal</span>
                                    <span className="tabular-nums">
                                        {formatRupiah(transaction.subtotal)}
                                    </span>
                                </div>
                                <div className="flex justify-between text-[#94A3B8]">
                                    <span>Diskon</span>
                                    <span className="tabular-nums">
                                        -{formatRupiah(transaction.discount)}
                                    </span>
                                </div>
                                <div className="flex justify-between border-t border-[#232834] pt-2 text-base font-extrabold text-[#F8FAFC]">
                                    <span>
                                        Total (
                                        {transaction.payment_method.toUpperCase()}
                                        )
                                    </span>
                                    <span className="tabular-nums">
                                        {formatRupiah(transaction.total_amount)}
                                    </span>
                                </div>
                                {isOwner &&
                                    !isVoid &&
                                    transaction.estimated_profit !==
                                        undefined && (
                                        <div className="flex justify-between pt-1 text-xs font-semibold tabular-nums text-[#94A3B8]">
                                            <span>
                                                Estimasi Laba Kotor (Total - HPP{' '}
                                                {formatRupiah(
                                                    transaction.total_hpp ?? 0,
                                                )}
                                                )
                                            </span>
                                            <span className="text-[#F8FAFC]">
                                                {formatRupiah(
                                                    transaction.estimated_profit,
                                                )}
                                            </span>
                                        </div>
                                    )}
                            </div>
                        </div>
                    </div>

                    {/* Panel Aksi: Cetak Ulang, WA & Void */}
                    <div className="space-y-4">
                        <div className="rounded-xl border border-[#232834] bg-[#13161C] p-5 shadow-sm">
                            <h3 className="text-sm font-bold text-[#F8FAFC]">
                                Aksi Nota Transaksi
                            </h3>

                            <div className="mt-4 space-y-3">
                                <button
                                    type="button"
                                    onClick={handlePrint}
                                    className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#E11D2E] px-4 py-2.5 text-sm font-bold text-white transition hover:bg-[#C81928]"
                                >
                                    <Printer className="h-4 w-4" />
                                    Cetak Ulang Struk (58mm)
                                </button>

                                <div className="space-y-2 rounded-xl border border-[#232834] bg-[#161A22] p-3">
                                    <label className="block text-xs font-medium text-[#94A3B8]">
                                        No. WhatsApp Pelanggan
                                    </label>
                                    <input
                                        type="text"
                                        value={waPhone}
                                        onChange={(e) =>
                                            setWaPhone(e.target.value)
                                        }
                                        placeholder="0812xxxxxxxx"
                                        className="w-full rounded-lg border-[#232834] bg-[#1C212B] text-sm text-[#F8FAFC] placeholder-slate-500 focus:border-[#E11D2E] focus:ring-[#E11D2E]"
                                    />
                                    <button
                                        type="button"
                                        onClick={handleSendWhatsApp}
                                        className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-[#2D3340] bg-[#1C212B] px-4 py-2.5 text-sm font-semibold text-slate-200 transition hover:bg-[#232936] hover:text-white"
                                    >
                                        <MessageCircle className="h-4 w-4 text-emerald-500" />
                                        Kirim Ulang Nota WA
                                    </button>
                                </div>

                                {!isVoid && (
                                    <button
                                        type="button"
                                        onClick={() => {
                                            voidForm.clearErrors();
                                            setShowVoidModal(true);
                                        }}
                                        className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-[#2D3340] bg-[#1C212B] px-4 py-2.5 text-sm font-medium text-slate-200 transition hover:border-red-500/60 hover:bg-[#232936] hover:text-red-400"
                                    >
                                        <Ban className="h-4 w-4" />
                                        Void / Batalkan Nota
                                    </button>
                                )}
                            </div>
                        </div>

                        {/* Preview Struk (Thermal Paper tetap bg-white text-black) */}
                        <div className="flex justify-center rounded-xl border border-dashed border-[#232834] bg-[#090B0E] p-4">
                            <div className="shadow-md">
                                <ThermalReceipt
                                    transaction={transaction}
                                    shopSetting={effectiveShop}
                                    cashierName={cashierName}
                                />
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Modal Void Nota */}
            <Modal
                show={showVoidModal}
                onClose={() => setShowVoidModal(false)}
                maxWidth="md"
            >
                <form onSubmit={handleVoidSubmit} className="p-6">
                    <div className="flex items-start justify-between border-b border-[#232834] pb-4">
                        <div className="flex items-center gap-2.5">
                            <div className="rounded-lg border border-[#232834] bg-[#161A22] p-2 text-red-400">
                                <AlertTriangle className="h-5 w-5" />
                            </div>
                            <div>
                                <h3 className="font-display text-xl font-bold italic uppercase tracking-wide text-[#F8FAFC]">
                                    Void Nota {transaction.invoice_no}
                                </h3>
                                <p className="text-xs text-[#94A3B8]">
                                    Stok sparepart pada nota ini akan otomatis dikembalikan.
                                </p>
                            </div>
                        </div>
                        <button
                            type="button"
                            onClick={() => setShowVoidModal(false)}
                            className="rounded-lg p-1.5 text-[#94A3B8] hover:bg-[#1C212B] hover:text-white"
                        >
                            <X className="h-5 w-5" />
                        </button>
                    </div>

                    <div className="mt-4 space-y-4">
                        <div>
                            <label className="block text-sm font-medium text-slate-300">
                                Alasan Pembatalan (Void){' '}
                                <span className="text-red-400">*</span>
                            </label>
                            <textarea
                                rows={3}
                                value={voidForm.data.void_reason}
                                onChange={(e) =>
                                    voidForm.setData(
                                        'void_reason',
                                        e.target.value,
                                    )
                                }
                                placeholder="Contoh: Salah input item / pelanggan batal servis..."
                                className="mt-1 w-full rounded-lg border-[#232834] bg-[#1C212B] text-sm text-[#F8FAFC] placeholder-slate-500 focus:border-[#E11D2E] focus:ring-[#E11D2E]"
                                required
                            />
                            {voidForm.errors.void_reason && (
                                <p className="mt-1 text-xs text-red-400">
                                    {voidForm.errors.void_reason}
                                </p>
                            )}
                        </div>

                        {!isOwner && (
                            <div className="rounded-xl border border-[#232834] bg-[#161A22] p-3.5">
                                <label className="flex items-center gap-1.5 text-sm font-semibold text-slate-200">
                                    <KeyRound className="h-4 w-4 text-amber-400" />
                                    PIN Otorisasi Owner (6 Digit){' '}
                                    <span className="text-red-400">*</span>
                                </label>
                                <p className="mt-0.5 text-xs text-[#94A3B8]">
                                    Kasir wajib meminta PIN Owner untuk membatalkan transaksi.
                                </p>
                                <input
                                    type="password"
                                    inputMode="numeric"
                                    maxLength={6}
                                    value={voidForm.data.owner_pin}
                                    onChange={(e) =>
                                        voidForm.setData(
                                            'owner_pin',
                                            e.target.value.replace(/\D/g, ''),
                                        )
                                    }
                                    placeholder="Masukkan 6 digit PIN Owner"
                                    className="mt-2 w-full rounded-lg border-[#232834] bg-[#1C212B] text-center text-base font-bold tracking-widest text-[#F8FAFC] placeholder-slate-500 focus:border-[#E11D2E] focus:ring-[#E11D2E]"
                                    required
                                />
                                {voidForm.errors.owner_pin && (
                                    <p className="mt-1 text-xs text-red-400">
                                        {voidForm.errors.owner_pin}
                                    </p>
                                )}
                            </div>
                        )}
                    </div>

                    <div className="mt-6 flex justify-end gap-2 border-t border-[#232834] pt-4">
                        <button
                            type="button"
                            onClick={() => setShowVoidModal(false)}
                            className="rounded-lg border border-[#232834] bg-[#1C212B] px-4 py-2 text-sm font-medium text-slate-200 hover:bg-[#252C38]"
                        >
                            Batal
                        </button>
                        <button
                            type="submit"
                            disabled={voidForm.processing}
                            className="rounded-lg bg-[#E11D2E] px-4 py-2 text-sm font-bold text-white hover:bg-[#BE1222] disabled:opacity-50"
                        >
                            {voidForm.processing
                                ? 'Memproses...'
                                : 'Konfirmasi Void Nota'}
                        </button>
                    </div>
                </form>
            </Modal>

            {/* Root Printable 58mm Area */}
            <div className="hidden print:block">
                <ThermalReceipt
                    id="thermal-receipt-area"
                    transaction={transaction}
                    shopSetting={effectiveShop}
                    cashierName={cashierName}
                />
            </div>
        </AuthenticatedLayout>
    );
}
