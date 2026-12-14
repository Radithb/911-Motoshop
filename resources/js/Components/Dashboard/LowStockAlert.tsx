import { LowStockProduct } from '@/types/models';
import { Link } from '@inertiajs/react';
import { AlertTriangle, ArrowRight, PackagePlus } from 'lucide-react';

interface LowStockAlertProps {
    products: LowStockProduct[];
    totalCount: number;
}

export default function LowStockAlert({
    products,
    totalCount,
}: LowStockAlertProps) {
    return (
        <div className="flex h-full flex-col rounded-xl border border-[#232834] bg-[#13161C] p-5">
            <div className="mb-4 flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                    <div className="rounded-lg border border-[#232834] bg-[#161A22] p-2 text-[#94A3B8]">
                        <AlertTriangle className="h-4 w-4" />
                    </div>
                    <div>
                        <h3 className="text-sm font-bold text-[#F8FAFC]">
                            Alert Stok Menipis ({totalCount})
                        </h3>
                        <p className="text-xs text-[#64748B]">
                            Sparepart aktif dengan stok &le; batas minimum.
                        </p>
                    </div>
                </div>
                <Link
                    href={route('purchases.create')}
                    className="inline-flex items-center gap-1 rounded-lg bg-[#E11D2E] px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-[#C81928]"
                >
                    <PackagePlus className="h-3.5 w-3.5" />
                    Restock
                </Link>
            </div>

            {products.length === 0 ? (
                <div className="flex flex-1 items-center justify-center rounded-lg border border-dashed border-[#232834] bg-[#161A22] p-6 text-center text-xs font-medium text-[#94A3B8]">
                    Semua stok sparepart dalam kondisi aman.
                </div>
            ) : (
                <div className="flex-1 divide-y divide-[#232834] overflow-y-auto">
                    {products.map((product) => {
                        const isOut = product.stock <= 0;

                        return (
                            <div
                                key={product.id}
                                className="flex items-center justify-between gap-3 py-2.5 text-xs"
                            >
                                <div className="min-w-0">
                                    <div className="truncate font-semibold text-[#F8FAFC]">
                                        {product.name}
                                    </div>
                                    <div className="font-mono text-[11px] text-[#94A3B8]">
                                        {product.sku} •{' '}
                                        {product.category?.name ?? '-'}
                                    </div>
                                </div>

                                <div className="shrink-0 text-right">
                                    <span
                                        className={`inline-flex items-center gap-1.5 rounded-full border border-[#2A303E] bg-[#1C212B] px-2 py-0.5 text-[11px] font-semibold tabular-nums ${
                                            isOut
                                                ? 'text-red-400'
                                                : 'text-slate-200'
                                        }`}
                                    >
                                        <span
                                            className={`h-1.5 w-1.5 rounded-full ${
                                                isOut
                                                    ? 'bg-red-500'
                                                    : 'bg-amber-500'
                                            }`}
                                        />
                                        {isOut
                                            ? 'Habis (0)'
                                            : `${product.stock} ${product.unit}`}
                                    </span>
                                    <div className="mt-0.5 text-[10px] tabular-nums text-[#64748B]">
                                        Min: {product.min_stock}
                                    </div>
                                </div>
                            </div>
                        );
                    })}
                </div>
            )}

            <div className="mt-3 border-t border-[#232834] pt-3 text-right">
                <Link
                    href={route('products.index', { stock_status: 'low' })}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-[#94A3B8] transition hover:text-[#F8FAFC]"
                >
                    Lihat semua stok menipis
                    <ArrowRight className="h-3.5 w-3.5" />
                </Link>
            </div>
        </div>
    );
}
