import Modal from '@/Components/Modal';
import { ShopSetting, Transaction } from '@/types/models';
import { buildWhatsAppReceiptUrl } from '@/utils/whatsapp';
import { CheckCircle2, MessageCircle, Printer, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import ThermalReceipt from './ThermalReceipt';

interface ReceiptModalProps {
    show: boolean;
    onClose: () => void;
    transaction: Transaction | null;
    shopSetting: ShopSetting;
    cashierName: string;
}

export default function ReceiptModal({
    show,
    onClose,
    transaction,
    shopSetting,
    cashierName,
}: ReceiptModalProps) {
    const [waPhone, setWaPhone] = useState('');

    useEffect(() => {
        setWaPhone(transaction?.customer_phone ?? '');
    }, [transaction?.id, transaction?.customer_phone]);

    if (!transaction) {
        return null;
    }

    const effectiveCashierName = transaction.user?.name ?? cashierName;

    const handlePrint = () => {
        window.print();
    };

    const handleSendWhatsApp = () => {
        const txForWa: Transaction = {
            ...transaction,
            customer_phone: waPhone.trim() || transaction.customer_phone,
        };
        const url = buildWhatsAppReceiptUrl(
            txForWa,
            shopSetting,
            effectiveCashierName,
        );
        window.open(url, '_blank', 'noopener,noreferrer');
    };

    return (
        <Modal show={show} onClose={onClose} maxWidth="md">
            <div className="no-print p-6">
                <div className="flex items-start justify-between border-b border-[#232834] pb-4">
                    <div className="flex items-center gap-2.5">
                        <div className="rounded-full border border-[#232834] bg-[#161A22] p-2 text-emerald-500">
                            <CheckCircle2 className="h-5 w-5" />
                        </div>
                        <div>
                            <h3 className="font-display text-xl font-bold italic uppercase tracking-wide text-[#F8FAFC]">
                                Transaksi Berhasil!
                            </h3>
                            <p className="font-mono text-xs text-[#94A3B8]">
                                {transaction.invoice_no}
                            </p>
                        </div>
                    </div>
                    <button
                        type="button"
                        onClick={onClose}
                        className="rounded-lg p-1.5 text-[#94A3B8] hover:bg-[#1C212B] hover:text-white"
                    >
                        <X className="h-5 w-5" />
                    </button>
                </div>

                {/* Preview Struk 58mm (WAJIB bg-white text-black agar persis kertas thermal) */}
                <div className="mt-4 flex max-h-80 justify-center overflow-y-auto rounded-xl border border-dashed border-[#232834] bg-[#090B0E] p-4">
                    <div className="shadow-md">
                        <ThermalReceipt
                            transaction={transaction}
                            shopSetting={shopSetting}
                            cashierName={effectiveCashierName}
                        />
                    </div>
                </div>

                {/* Input Cepat No. WA */}
                <div className="mt-4">
                    <label className="block text-xs font-medium text-[#94A3B8]">
                        No. WhatsApp Pelanggan (untuk kirim nota digital)
                    </label>
                    <input
                        type="text"
                        value={waPhone}
                        onChange={(e) => setWaPhone(e.target.value)}
                        placeholder="Contoh: 081234567890"
                        className="mt-1 w-full rounded-lg border-[#232834] bg-[#1C212B] text-sm text-[#F8FAFC] placeholder-slate-500 focus:border-[#E11D2E] focus:ring-[#E11D2E]"
                    />
                </div>

                {/* Dua Tombol Aksi Utama */}
                <div className="mt-5 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                    <button
                        type="button"
                        onClick={handlePrint}
                        className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#E11D2E] px-4 py-3 text-sm font-bold text-white transition hover:bg-[#C81928]"
                    >
                        <Printer className="h-4 w-4" />
                        Cetak Thermal (58mm)
                    </button>

                    <button
                        type="button"
                        onClick={handleSendWhatsApp}
                        className="inline-flex items-center justify-center gap-2 rounded-xl border border-[#2D3340] bg-[#1C212B] px-4 py-3 text-sm font-semibold text-slate-200 transition hover:bg-[#232936] hover:text-white"
                    >
                        <MessageCircle className="h-4 w-4 text-emerald-500" />
                        Kirim Nota via WhatsApp
                    </button>
                </div>

                <div className="mt-3 text-center">
                    <button
                        type="button"
                        onClick={onClose}
                        className="text-xs font-medium text-[#94A3B8] underline hover:text-white"
                    >
                        Tutup &amp; Mulai Transaksi Baru
                    </button>
                </div>
            </div>
        </Modal>
    );
}
