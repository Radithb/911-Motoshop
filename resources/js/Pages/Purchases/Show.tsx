import { PageHeading } from '@/Components/Brand/RacingStripeBar';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { PageProps } from '@/types';
import { StockPurchase } from '@/types/models';
import { formatRupiah } from '@/utils/currency';
import { Head, Link } from '@inertiajs/react';
import { ArrowLeft, Calendar, Truck, User } from 'lucide-react';

export default function PurchasesShow({
    purchase,
}: PageProps<{ purchase: StockPurchase }>) {
    const refLabel = purchase.reference_no || `#PB-${purchase.id}`;

    return (
        <AuthenticatedLayout
            header={
                <div className="flex items-center gap-3">
                    <Link
                        href={route('purchases.index')}
                        className="rounded-lg p-1.5 text-[#94A3B8] hover:bg-[#1C212B] hover:text-white"
                    >
                        <ArrowLeft className="h-4 w-4" />
                    </Link>
                    <PageHeading>Detail Pembelian {refLabel}</PageHeading>
                </div>
            }
        >
            <Head title={`Faktur Pembelian ${refLabel}`} />

            <div className="space-y-5">
                <div className="grid grid-cols-1 gap-4 rounded-xl border border-[#232834] bg-[#13161C] p-5 shadow-sm sm:grid-cols-3">
                    <div className="flex items-start gap-3">
                        <div className="rounded-lg border border-[#232834] bg-[#1C212B] p-2.5 text-slate-300">
                            <Truck className="h-5 w-5" />
                        </div>
                        <div>
                            <p className="text-xs text-[#94A3B8]">Supplier</p>
                            <p className="font-semibold text-[#F8FAFC]">
                                {purchase.supplier?.name ?? '-'}
                            </p>
                            {purchase.supplier?.phone && (
                                <p className="text-xs text-[#94A3B8]">
                                    {purchase.supplier.phone}
                                </p>
                            )}
                        </div>
                    </div>

                    <div className="flex items-start gap-3">
                        <div className="rounded-lg border border-[#232834] bg-[#1C212B] p-2.5 text-slate-300">
                            <Calendar className="h-5 w-5" />
                        </div>
                        <div>
                            <p className="text-xs text-[#94A3B8]">
                                Tanggal &amp; Referensi
                            </p>
                            <p className="font-semibold text-[#F8FAFC]">
                                {new Date(
                                    purchase.purchase_date,
                                ).toLocaleDateString('id-ID', {
                                    day: '2-digit',
                                    month: 'long',
                                    year: 'numeric',
                                })}
                            </p>
                            <p className="font-mono text-xs text-[#94A3B8]">
                                {refLabel}
                            </p>
                        </div>
                    </div>

                    <div className="flex items-start gap-3">
                        <div className="rounded-lg border border-[#232834] bg-[#161A22] p-2.5 text-[#94A3B8]">
                            <User className="h-5 w-5" />
                        </div>
                        <div>
                            <p className="text-xs text-[#94A3B8]">
                                Total &amp; Petugas
                            </p>
                            <p className="text-lg font-semibold tabular-nums text-[#F8FAFC]">
                                {formatRupiah(purchase.total_cost)}
                            </p>
                            <p className="text-xs text-[#64748B]">
                                Dicatat oleh {purchase.user?.name ?? '-'}
                            </p>
                        </div>
                    </div>

                    {purchase.notes && (
                        <div className="rounded-lg border border-[#232834] bg-[#0E1117] px-3 py-2 text-xs text-slate-300 sm:col-span-3">
                            <span className="font-semibold text-[#F8FAFC]">
                                Catatan:
                            </span>{' '}
                            {purchase.notes}
                        </div>
                    )}
                </div>

                <div className="overflow-hidden rounded-xl border border-[#232834] bg-[#13161C] shadow-sm">
                    <div className="overflow-x-auto">
                        <table className="min-w-full divide-y divide-[#232834] text-sm">
                            <thead className="bg-[#0E1117] text-left text-xs font-semibold uppercase tracking-wider text-[#94A3B8]">
                                <tr>
                                    <th className="px-4 py-3">SKU</th>
                                    <th className="px-4 py-3">
                                        Nama Sparepart
                                    </th>
                                    <th className="px-4 py-3 text-center">
                                        Qty Masuk
                                    </th>
                                    <th className="px-4 py-3 text-right">
                                        Harga Beli Satuan
                                    </th>
                                    <th className="px-4 py-3 text-right">
                                        Subtotal
                                    </th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-[#232834] bg-[#13161C]">
                                {(purchase.items ?? []).map((item) => (
                                    <tr key={item.id}>
                                        <td className="whitespace-nowrap px-4 py-3 font-mono text-xs text-[#94A3B8]">
                                            {item.product?.sku ?? '-'}
                                        </td>
                                        <td className="px-4 py-3 font-medium text-[#F8FAFC]">
                                            {item.product?.name ??
                                                `Produk #${item.product_id}`}
                                        </td>
                                        <td className="whitespace-nowrap px-4 py-3 text-center tabular-nums text-slate-300">
                                            {item.qty}{' '}
                                            {item.product?.unit ?? ''}
                                        </td>
                                        <td className="whitespace-nowrap px-4 py-3 text-right tabular-nums text-[#94A3B8]">
                                            {formatRupiah(item.unit_cost)}
                                        </td>
                                        <td className="whitespace-nowrap px-4 py-3 text-right font-semibold tabular-nums text-[#F8FAFC]">
                                            {formatRupiah(item.subtotal)}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                            <tfoot className="bg-[#0E1117]">
                                <tr>
                                    <td
                                        colSpan={4}
                                        className="px-4 py-3 text-right font-bold text-[#F8FAFC]"
                                    >
                                        Total Faktur
                                    </td>
                                    <td className="whitespace-nowrap px-4 py-3 text-right text-base font-semibold tabular-nums text-[#F8FAFC]">
                                        {formatRupiah(purchase.total_cost)}
                                    </td>
                                </tr>
                            </tfoot>
                        </table>
                    </div>
                </div>
            </div>
        </AuthenticatedLayout>
    );
}
