import Modal from '@/Components/Modal';
import { PaymentMethod } from '@/types/models';
import { formatRupiah } from '@/utils/currency';
import { Banknote, Check, Landmark, QrCode, X } from 'lucide-react';
import { FormEvent } from 'react';

interface PaymentModalProps {
    show: boolean;
    onClose: () => void;
    totalAmount: number;
    paymentMethod: PaymentMethod;
    onPaymentMethodChange: (method: PaymentMethod) => void;
    cashReceived: string;
    onCashReceivedChange: (value: string) => void;
    processing: boolean;
    errors: Record<string, string | undefined>;
    onSubmit: (e: FormEvent) => void;
}

const QUICK_CASH_AMOUNTS = [50000, 100000, 150000, 200000, 500000];

export default function PaymentModal({
    show,
    onClose,
    totalAmount,
    paymentMethod,
    onPaymentMethodChange,
    cashReceived,
    onCashReceivedChange,
    processing,
    errors,
    onSubmit,
}: PaymentModalProps) {
    const cashReceivedNum = Number(cashReceived || 0);
    const cashChange = cashReceivedNum - totalAmount;
    const isCashInsufficient =
        paymentMethod === 'cash' && cashReceivedNum < totalAmount;

    return (
        <Modal show={show} onClose={onClose} maxWidth="md">
            <form onSubmit={onSubmit} className="p-6">
                <div className="flex items-center justify-between border-b border-[#232834] pb-4">
                    <div>
                        <h3 className="font-display text-xl font-bold italic uppercase tracking-wide text-[#F8FAFC]">
                            Pembayaran Transaksi
                        </h3>
                        <p className="text-xs text-[#94A3B8]">
                            Pilih metode pembayaran lunas (Tunai, QRIS, atau Transfer Bank).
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

                <div className="mt-4 space-y-4">
                    {/* Total Tagihan */}
                    <div className="rounded-xl border border-[#232834] bg-[#090B0E] p-4 text-center">
                        <div className="text-[11px] font-semibold uppercase tracking-widest text-[#94A3B8]">
                            Total Tagihan
                        </div>
                        <div className="mt-1 font-display text-4xl font-extrabold tabular-nums text-white">
                            {formatRupiah(totalAmount)}
                        </div>
                    </div>

                    {/* Method Selector */}
                    <div>
                        <label className="mb-2 block text-xs font-semibold uppercase tracking-wider text-[#94A3B8]">
                            Metode Pembayaran
                        </label>
                        <div className="grid grid-cols-3 gap-2">
                            <button
                                type="button"
                                onClick={() => onPaymentMethodChange('cash')}
                                className={`flex flex-col items-center gap-1.5 rounded-xl border p-3 text-xs font-bold transition ${
                                    paymentMethod === 'cash'
                                        ? 'border-[#E11D2E] bg-[#E11D2E] text-white'
                                        : 'border-[#232834] bg-[#1C212B] text-[#94A3B8] hover:border-slate-500 hover:text-white'
                                }`}
                            >
                                <Banknote className="h-5 w-5" />
                                Tunai
                            </button>
                            <button
                                type="button"
                                onClick={() => onPaymentMethodChange('qris')}
                                className={`flex flex-col items-center gap-1.5 rounded-xl border p-3 text-xs font-bold transition ${
                                    paymentMethod === 'qris'
                                        ? 'border-[#E11D2E] bg-[#E11D2E] text-white'
                                        : 'border-[#232834] bg-[#1C212B] text-[#94A3B8] hover:border-slate-500 hover:text-white'
                                }`}
                            >
                                <QrCode className="h-5 w-5" />
                                QRIS
                            </button>
                            <button
                                type="button"
                                onClick={() =>
                                    onPaymentMethodChange('transfer')
                                }
                                className={`flex flex-col items-center gap-1.5 rounded-xl border p-3 text-xs font-bold transition ${
                                    paymentMethod === 'transfer'
                                        ? 'border-[#E11D2E] bg-[#E11D2E] text-white'
                                        : 'border-[#232834] bg-[#1C212B] text-[#94A3B8] hover:border-slate-500 hover:text-white'
                                }`}
                            >
                                <Landmark className="h-5 w-5" />
                                Transfer
                            </button>
                        </div>
                        {errors.payment_method && (
                            <p className="mt-1 text-xs text-red-400">
                                {errors.payment_method}
                            </p>
                        )}
                    </div>

                    {/* Cash Input & Quick Amounts */}
                    {paymentMethod === 'cash' ? (
                        <div className="space-y-3">
                            <div>
                                <label className="block text-sm font-medium text-slate-300">
                                    Uang Tunai Diterima (Rp)
                                </label>
                                <input
                                    type="number"
                                    min={0}
                                    step="1"
                                    value={cashReceived}
                                    onChange={(e) =>
                                        onCashReceivedChange(e.target.value)
                                    }
                                    className="mt-1 w-full rounded-xl border-[#232834] bg-[#1C212B] text-lg font-bold tabular-nums text-[#F8FAFC] focus:border-[#E11D2E] focus:ring-[#E11D2E]"
                                    autoFocus
                                    required
                                />
                                {errors.cash_received && (
                                    <p className="mt-1 text-xs text-red-400">
                                        {errors.cash_received}
                                    </p>
                                )}
                            </div>

                            <div className="flex flex-wrap gap-1.5">
                                <button
                                    type="button"
                                    onClick={() =>
                                        onCashReceivedChange(
                                            String(Math.round(totalAmount)),
                                        )
                                    }
                                    className="rounded-lg border border-[#2D3340] bg-[#1C212B] px-2.5 py-1 text-xs font-semibold text-slate-200 transition hover:bg-[#232936] hover:text-white"
                                >
                                    Uang Pas
                                </button>
                                {QUICK_CASH_AMOUNTS.map((amt) => (
                                    <button
                                        key={amt}
                                        type="button"
                                        onClick={() =>
                                            onCashReceivedChange(String(amt))
                                        }
                                        className="rounded-lg border border-[#232834] bg-[#1C212B] px-2.5 py-1 text-xs font-semibold tabular-nums text-slate-200 hover:border-[#E11D2E]"
                                    >
                                        {formatRupiah(amt)}
                                    </button>
                                ))}
                            </div>

                            <div
                                className={`flex items-center justify-between rounded-xl border border-[#232834] bg-[#161A22] px-4 py-3 text-sm font-semibold ${
                                    isCashInsufficient
                                        ? 'text-red-400'
                                        : 'text-[#F8FAFC]'
                                }`}
                            >
                                <span className="flex items-center gap-2 text-[#94A3B8]">
                                    <span
                                        className={`h-2 w-2 rounded-full ${
                                            isCashInsufficient
                                                ? 'bg-red-500'
                                                : 'bg-emerald-500'
                                        }`}
                                    />
                                    {isCashInsufficient
                                        ? 'Uang Kurang'
                                        : 'Kembalian'}
                                </span>
                                <span className="text-base tabular-nums">
                                    {formatRupiah(Math.abs(cashChange))}
                                </span>
                            </div>
                        </div>
                    ) : (
                        <div className="rounded-xl border border-[#232834] bg-[#161A22] px-4 py-3 text-xs text-[#94A3B8]">
                            Pastikan dana{' '}
                            <span className="font-bold tabular-nums text-[#F8FAFC]">
                                {formatRupiah(totalAmount)}
                            </span>{' '}
                            sudah masuk via{' '}
                            <span className="font-bold uppercase text-[#F8FAFC]">
                                {paymentMethod}
                            </span>{' '}
                            sebelum menekan tombol konfirmasi.
                        </div>
                    )}

                    {errors.items && (
                        <div className="rounded-lg border border-[#232834] bg-[#161A22] px-3 py-2 text-xs text-red-400">
                            {errors.items}
                        </div>
                    )}
                </div>

                <div className="mt-6 flex justify-end gap-2 border-t border-[#232834] pt-4">
                    <button
                        type="button"
                        onClick={onClose}
                        className="rounded-xl border border-[#232834] bg-[#1C212B] px-4 py-2.5 text-sm font-medium text-slate-200 hover:bg-[#252C38]"
                    >
                        Batal
                    </button>
                    <button
                        type="submit"
                        disabled={processing || isCashInsufficient}
                        className="inline-flex items-center gap-2 rounded-xl bg-[#E11D2E] px-5 py-2.5 text-sm font-bold text-white transition hover:bg-[#C81928] disabled:cursor-not-allowed disabled:opacity-40"
                    >
                        <Check className="h-4 w-4" />
                        {processing ? 'Memproses...' : 'Konfirmasi Lunas'}
                    </button>
                </div>
            </form>
        </Modal>
    );
}
