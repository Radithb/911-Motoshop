import { PaymentBreakdownItem } from '@/types/models';
import { formatRupiah } from '@/utils/currency';
import { Banknote, Landmark, QrCode } from 'lucide-react';

interface PaymentBreakdownProps {
    items: PaymentBreakdownItem[];
}

const METHOD_STYLE: Record<
    string,
    {
        bar: string;
        iconBg: string;
        icon: React.ComponentType<{ className?: string }>;
    }
> = {
    cash: {
        bar: 'bg-[#10B981]',
        iconBg: 'border border-[#232834] bg-[#161A22] text-[#94A3B8]',
        icon: Banknote,
    },
    qris: {
        bar: 'bg-[#3B82F6]',
        iconBg: 'border border-[#232834] bg-[#161A22] text-[#94A3B8]',
        icon: QrCode,
    },
    transfer: {
        bar: 'bg-[#E11D2E]',
        iconBg: 'border border-[#232834] bg-[#161A22] text-[#94A3B8]',
        icon: Landmark,
    },
};

export default function PaymentBreakdown({ items }: PaymentBreakdownProps) {
    return (
        <div className="flex h-full flex-col rounded-xl border border-[#232834] bg-[#13161C] p-5">
            <div className="mb-4">
                <h3 className="text-sm font-bold text-[#F8FAFC]">
                    Metode Pembayaran
                </h3>
                <p className="text-xs text-[#64748B]">
                    Pemisahan pemasukan Tunai, QRIS, dan Transfer Bank.
                </p>
            </div>

            <div className="flex-1 space-y-4">
                {items.map((item) => {
                    const style = METHOD_STYLE[item.method] ?? METHOD_STYLE.cash;
                    const Icon = style.icon;

                    return (
                        <div key={item.method} className="space-y-1.5">
                            <div className="flex items-center justify-between gap-2">
                                <div className="flex items-center gap-2.5">
                                    <span
                                        className={`rounded-lg p-1.5 ${style.iconBg}`}
                                    >
                                        <Icon className="h-4 w-4" />
                                    </span>
                                    <div>
                                        <div className="text-sm font-semibold text-[#F8FAFC]">
                                            {item.label}
                                        </div>
                                        <div className="text-[11px] tabular-nums text-[#94A3B8]">
                                            {item.count} transaksi (
                                            {item.percentage}%)
                                        </div>
                                    </div>
                                </div>
                                <div className="text-right text-sm font-bold tabular-nums text-[#F8FAFC]">
                                    {formatRupiah(item.total)}
                                </div>
                            </div>
                            <div className="h-2 w-full overflow-hidden rounded-full bg-[#1C212B]">
                                <div
                                    className={`h-full rounded-full transition-all ${style.bar}`}
                                    style={{
                                        width: `${Math.min(100, Math.max(0, item.percentage))}%`,
                                    }}
                                />
                            </div>
                        </div>
                    );
                })}
            </div>
        </div>
    );
}
