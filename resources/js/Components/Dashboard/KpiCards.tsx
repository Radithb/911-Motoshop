import { DashboardKpi } from '@/types/models';
import { formatRupiah } from '@/utils/currency';
import {
    BadgeDollarSign,
    PackageCheck,
    Receipt,
    TrendingUp,
} from 'lucide-react';

interface KpiCardsProps {
    kpi: DashboardKpi;
}

export default function KpiCards({ kpi }: KpiCardsProps) {
    return (
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
            {/* Omzet Bersih */}
            <div className="rounded-xl border border-[#232834] bg-[#13161C] p-4">
                <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                        <p className="text-xs font-medium text-[#94A3B8]">
                            Total Omzet Bersih
                        </p>
                        <p className="mt-1 truncate text-xl font-semibold tabular-nums text-[#F8FAFC] sm:text-2xl">
                            {formatRupiah(kpi.total_revenue)}
                        </p>
                        <p className="mt-1 text-xs tabular-nums text-[#64748B]">
                            Dari {kpi.total_transactions} transaksi lunas
                        </p>
                    </div>
                    <div className="shrink-0 rounded-lg border border-[#232834] bg-[#161A22] p-2.5 text-[#94A3B8]">
                        <BadgeDollarSign className="h-5 w-5" />
                    </div>
                </div>
            </div>

            {/* Total HPP Sparepart */}
            <div className="rounded-xl border border-[#232834] bg-[#13161C] p-4">
                <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                        <p className="text-xs font-medium text-[#94A3B8]">
                            Total HPP Sparepart
                        </p>
                        <p className="mt-1 truncate text-xl font-semibold tabular-nums text-[#F8FAFC] sm:text-2xl">
                            {formatRupiah(kpi.total_hpp)}
                        </p>
                        <p className="mt-1 text-xs text-[#64748B]">
                            Berdasarkan harga modal snapshot
                        </p>
                    </div>
                    <div className="shrink-0 rounded-lg border border-[#232834] bg-[#161A22] p-2.5 text-[#94A3B8]">
                        <PackageCheck className="h-5 w-5" />
                    </div>
                </div>
            </div>

            {/* Estimasi Laba Kotor */}
            <div className="rounded-xl border border-[#232834] bg-[#13161C] p-4">
                <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                        <p className="text-xs font-medium text-[#94A3B8]">
                            Estimasi Laba Kotor
                        </p>
                        <p className="mt-1 truncate text-xl font-semibold tabular-nums text-[#F8FAFC] sm:text-2xl">
                            {formatRupiah(kpi.gross_profit)}
                        </p>
                        <p className="mt-1 text-xs tabular-nums text-[#64748B]">
                            Margin: {kpi.profit_margin_pct}%
                        </p>
                    </div>
                    <div className="shrink-0 rounded-lg border border-[#232834] bg-[#161A22] p-2.5 text-[#94A3B8]">
                        <TrendingUp className="h-5 w-5" />
                    </div>
                </div>
            </div>

            {/* Rincian Jumlah Transaksi */}
            <div className="rounded-xl border border-[#232834] bg-[#13161C] p-4">
                <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                        <p className="text-xs font-medium text-[#94A3B8]">
                            Komposisi Transaksi
                        </p>
                        <p className="mt-1 text-xl font-semibold tabular-nums text-[#F8FAFC] sm:text-2xl">
                            {kpi.total_transactions}{' '}
                            <span className="text-xs font-medium text-[#64748B]">
                                Lunas
                            </span>
                        </p>
                        <div className="mt-1 flex flex-wrap gap-x-2 text-[11px] tabular-nums text-[#64748B]">
                            <span>Servis: {kpi.service_transactions}</span>
                            <span>•</span>
                            <span>Part: {kpi.part_only_transactions}</span>
                            {kpi.void_transactions > 0 && (
                                <>
                                    <span>•</span>
                                    <span className="font-semibold text-red-400">
                                        Void: {kpi.void_transactions}
                                    </span>
                                </>
                            )}
                        </div>
                    </div>
                    <div className="shrink-0 rounded-lg border border-[#232834] bg-[#161A22] p-2.5 text-[#94A3B8]">
                        <Receipt className="h-5 w-5" />
                    </div>
                </div>
            </div>
        </div>
    );
}
