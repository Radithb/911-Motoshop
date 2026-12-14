import { PageHeading } from '@/Components/Brand/RacingStripeBar';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { PageProps } from '@/types';
import { Product, Supplier } from '@/types/models';
import { formatRupiah } from '@/utils/currency';
import { Head, Link, useForm } from '@inertiajs/react';
import { ArrowLeft, Info, Plus, Save, Trash2 } from 'lucide-react';
import { FormEvent } from 'react';

interface PurchaseLineForm {
    product_id: string;
    qty: string;
    unit_cost: string;
}

export default function PurchasesCreate({
    suppliers,
    products,
    defaultDate,
}: PageProps<{
    suppliers: Pick<Supplier, 'id' | 'name' | 'phone'>[];
    products: Product[];
    defaultDate: string;
}>) {
    const { data, setData, post, processing, errors } = useForm<{
        supplier_id: string;
        reference_no: string;
        purchase_date: string;
        notes: string;
        items: PurchaseLineForm[];
    }>({
        supplier_id: suppliers[0]?.id ? String(suppliers[0].id) : '',
        reference_no: '',
        purchase_date: defaultDate,
        notes: '',
        items: [{ product_id: '', qty: '1', unit_cost: '0' }],
    });

    const selectedProductIds = new Set(
        data.items.map((item) => item.product_id).filter(Boolean),
    );

    const updateLine = (
        index: number,
        field: keyof PurchaseLineForm,
        value: string,
    ) => {
        const nextItems = data.items.map((row, idx) => {
            if (idx !== index) return row;

            if (field === 'product_id') {
                const chosen = products.find((p) => String(p.id) === value);
                return {
                    ...row,
                    product_id: value,
                    unit_cost: chosen
                        ? String(Math.round(Number(chosen.buy_price ?? 0)))
                        : row.unit_cost,
                };
            }

            return { ...row, [field]: value };
        });

        setData('items', nextItems);
    };

    const addLine = () => {
        setData('items', [
            ...data.items,
            { product_id: '', qty: '1', unit_cost: '0' },
        ]);
    };

    const removeLine = (index: number) => {
        if (data.items.length <= 1) return;
        setData(
            'items',
            data.items.filter((_, idx) => idx !== index),
        );
    };

    const getLineSubtotal = (line: PurchaseLineForm): number => {
        const qty = Number(line.qty) || 0;
        const cost = Number(line.unit_cost) || 0;
        return Math.max(0, qty) * Math.max(0, cost);
    };

    const grandTotal = data.items.reduce(
        (sum, line) => sum + getLineSubtotal(line),
        0,
    );

    const getFieldError = (key: string): string | undefined =>
        (errors as Record<string, string | undefined>)[key];

    const handleSubmit = (e: FormEvent) => {
        e.preventDefault();
        post(route('purchases.store'));
    };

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
                    <PageHeading>Input Barang Masuk (Restock)</PageHeading>
                </div>
            }
        >
            <Head title="Input Barang Masuk (Restock)" />

            <form onSubmit={handleSubmit} className="space-y-5">
                {/* Info Banner */}
                <div className="flex items-start gap-3 rounded-xl border border-[#232834] bg-[#161A22] p-4 text-xs text-[#94A3B8]">
                    <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#94A3B8]" />
                    <div>
                        <span className="font-semibold text-[#F8FAFC]">
                            Integritas Stok &amp; HPP:
                        </span>{' '}
                        Menyimpan faktur ini akan menambah stok produk secara atomik, memperbarui{' '}
                        <code className="rounded border border-[#232834] bg-[#1C212B] px-1 text-slate-200">
                            buy_price
                        </code>{' '}
                        produk ke harga beli terbaru, dan mencatat kartu stok bertipe{' '}
                        <code className="rounded border border-[#232834] bg-[#1C212B] px-1 text-slate-200">
                            in
                        </code>
                        .
                    </div>
                </div>

                {/* Header Faktur */}
                <div className="rounded-xl border border-[#232834] bg-[#13161C] p-5 shadow-sm">
                    <h2 className="mb-4 text-sm font-bold uppercase tracking-wider text-[#F8FAFC]">
                        Informasi Faktur Pembelian
                    </h2>

                    <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
                        <div>
                            <label className="block text-sm font-medium text-slate-300">
                                Supplier
                            </label>
                            <select
                                value={data.supplier_id}
                                onChange={(e) =>
                                    setData('supplier_id', e.target.value)
                                }
                                className="mt-1 w-full rounded-lg border-[#232834] bg-[#1C212B] text-sm text-[#F8FAFC] focus:border-[#E11D2E] focus:ring-[#E11D2E]"
                                required
                            >
                                <option value="">Pilih Supplier</option>
                                {suppliers.map((sup) => (
                                    <option key={sup.id} value={sup.id}>
                                        {sup.name}
                                    </option>
                                ))}
                            </select>
                            {errors.supplier_id && (
                                <p className="mt-1 text-xs text-red-400">
                                    {errors.supplier_id}
                                </p>
                            )}
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-slate-300">
                                Tanggal Pembelian
                            </label>
                            <input
                                type="date"
                                value={data.purchase_date}
                                onChange={(e) =>
                                    setData('purchase_date', e.target.value)
                                }
                                className="mt-1 w-full rounded-lg border-[#232834] bg-[#1C212B] text-sm text-[#F8FAFC] focus:border-[#E11D2E] focus:ring-[#E11D2E]"
                                required
                            />
                            {errors.purchase_date && (
                                <p className="mt-1 text-xs text-red-400">
                                    {errors.purchase_date}
                                </p>
                            )}
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-slate-300">
                                No. Referensi / Nota Supplier
                            </label>
                            <input
                                type="text"
                                value={data.reference_no}
                                onChange={(e) =>
                                    setData('reference_no', e.target.value)
                                }
                                placeholder="Contoh: INV-SUP-202612-01"
                                className="mt-1 w-full rounded-lg border-[#232834] bg-[#1C212B] text-sm text-[#F8FAFC] placeholder-slate-500 focus:border-[#E11D2E] focus:ring-[#E11D2E]"
                            />
                            {errors.reference_no && (
                                <p className="mt-1 text-xs text-red-400">
                                    {errors.reference_no}
                                </p>
                            )}
                        </div>

                        <div className="md:col-span-3">
                            <label className="block text-sm font-medium text-slate-300">
                                Catatan Pembelian (Opsional)
                            </label>
                            <input
                                type="text"
                                value={data.notes}
                                onChange={(e) =>
                                    setData('notes', e.target.value)
                                }
                                placeholder="Catatan pengiriman, pembayaran, atau keterangan tambahan..."
                                className="mt-1 w-full rounded-lg border-[#232834] bg-[#1C212B] text-sm text-[#F8FAFC] placeholder-slate-500 focus:border-[#E11D2E] focus:ring-[#E11D2E]"
                            />
                            {errors.notes && (
                                <p className="mt-1 text-xs text-red-400">
                                    {errors.notes}
                                </p>
                            )}
                        </div>
                    </div>
                </div>

                {/* Daftar Item Pembelian */}
                <div className="rounded-xl border border-[#232834] bg-[#13161C] p-5 shadow-sm">
                    <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
                        <div>
                            <h2 className="text-sm font-bold uppercase tracking-wider text-[#F8FAFC]">
                                Daftar Sparepart Masuk
                            </h2>
                            {errors.items && (
                                <p className="mt-1 text-xs text-red-400">
                                    {errors.items}
                                </p>
                            )}
                        </div>

                        <button
                            type="button"
                            onClick={addLine}
                            className="inline-flex items-center gap-1.5 rounded-lg border border-[#232834] bg-[#1C212B] px-3.5 py-2 text-sm font-medium text-slate-200 hover:border-[#E11D2E] hover:text-white"
                        >
                            <Plus className="h-4 w-4" />
                            Tambah Sparepart
                        </button>
                    </div>

                    <div className="overflow-x-auto">
                        <table className="min-w-full divide-y divide-[#232834] text-sm">
                            <thead className="bg-[#0E1117] text-left text-xs font-semibold uppercase tracking-wider text-[#94A3B8]">
                                <tr>
                                    <th className="px-3 py-3">Sparepart</th>
                                    <th className="w-28 px-3 py-3">Qty Beli</th>
                                    <th className="w-44 px-3 py-3">
                                        Harga Beli Satuan (Rp)
                                    </th>
                                    <th className="w-40 px-3 py-3 text-right">
                                        Subtotal
                                    </th>
                                    <th className="w-14 px-3 py-3 text-center">
                                        Hapus
                                    </th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-[#232834] bg-[#13161C]">
                                {data.items.map((line, index) => {
                                    const productErr = getFieldError(
                                        `items.${index}.product_id`,
                                    );
                                    const qtyErr = getFieldError(
                                        `items.${index}.qty`,
                                    );
                                    const costErr = getFieldError(
                                        `items.${index}.unit_cost`,
                                    );

                                    return (
                                        <tr key={index} className="align-top">
                                            <td className="px-3 py-3">
                                                <select
                                                    value={line.product_id}
                                                    onChange={(e) =>
                                                        updateLine(
                                                            index,
                                                            'product_id',
                                                            e.target.value,
                                                        )
                                                    }
                                                    className="w-full min-w-[240px] rounded-lg border-[#232834] bg-[#1C212B] text-sm text-[#F8FAFC] focus:border-[#E11D2E] focus:ring-[#E11D2E]"
                                                    required
                                                >
                                                    <option value="">
                                                        -- Pilih Sparepart --
                                                    </option>
                                                    {products.map((product) => {
                                                        const pId = String(
                                                            product.id,
                                                        );
                                                        const usedElsewhere =
                                                            selectedProductIds.has(
                                                                pId,
                                                            ) &&
                                                            line.product_id !==
                                                                pId;

                                                        return (
                                                            <option
                                                                key={product.id}
                                                                value={pId}
                                                                disabled={
                                                                    usedElsewhere
                                                                }
                                                            >
                                                                {product.sku} —{' '}
                                                                {product.name}{' '}
                                                                (Stok:{' '}
                                                                {product.stock}{' '}
                                                                {product.unit})
                                                            </option>
                                                        );
                                                    })}
                                                </select>
                                                {productErr && (
                                                    <p className="mt-1 text-xs text-red-400">
                                                        {productErr}
                                                    </p>
                                                )}
                                            </td>

                                            <td className="px-3 py-3">
                                                <input
                                                    type="number"
                                                    min="1"
                                                    value={line.qty}
                                                    onChange={(e) =>
                                                        updateLine(
                                                            index,
                                                            'qty',
                                                            e.target.value,
                                                        )
                                                    }
                                                    className="w-full rounded-lg border-[#232834] bg-[#1C212B] text-sm tabular-nums text-[#F8FAFC] focus:border-[#E11D2E] focus:ring-[#E11D2E]"
                                                    required
                                                />
                                                {qtyErr && (
                                                    <p className="mt-1 text-xs text-red-400">
                                                        {qtyErr}
                                                    </p>
                                                )}
                                            </td>

                                            <td className="px-3 py-3">
                                                <input
                                                    type="number"
                                                    min="0"
                                                    step="1"
                                                    value={line.unit_cost}
                                                    onChange={(e) =>
                                                        updateLine(
                                                            index,
                                                            'unit_cost',
                                                            e.target.value,
                                                        )
                                                    }
                                                    className="w-full rounded-lg border-[#232834] bg-[#1C212B] text-sm tabular-nums text-[#F8FAFC] focus:border-[#E11D2E] focus:ring-[#E11D2E]"
                                                    required
                                                />
                                                {costErr && (
                                                    <p className="mt-1 text-xs text-red-400">
                                                        {costErr}
                                                    </p>
                                                )}
                                            </td>

                                            <td className="whitespace-nowrap px-3 py-4 text-right font-semibold tabular-nums text-[#F8FAFC]">
                                                {formatRupiah(
                                                    getLineSubtotal(line),
                                                )}
                                            </td>

                                            <td className="px-3 py-3 text-center">
                                                <button
                                                    type="button"
                                                    onClick={() =>
                                                        removeLine(index)
                                                    }
                                                    disabled={
                                                        data.items.length <= 1
                                                    }
                                                    className="rounded-lg p-2 text-[#94A3B8] hover:bg-[#1C212B] hover:text-red-400 disabled:cursor-not-allowed disabled:opacity-30"
                                                    title="Hapus baris"
                                                >
                                                    <Trash2 className="h-4 w-4" />
                                                </button>
                                            </td>
                                        </tr>
                                    );
                                })}
                            </tbody>
                        </table>
                    </div>

                    {/* Footer Grand Total & Actions */}
                    <div className="mt-6 flex flex-col items-stretch justify-between gap-4 border-t border-[#232834] pt-5 sm:flex-row sm:items-center">
                        <div>
                            <p className="text-xs font-medium uppercase tracking-wider text-[#94A3B8]">
                                Total Pembelian Faktur
                            </p>
                            <p className="font-display text-3xl font-extrabold tabular-nums text-white">
                                {formatRupiah(grandTotal)}
                            </p>
                        </div>

                        <div className="flex flex-wrap items-center justify-end gap-2">
                            <Link
                                href={route('purchases.index')}
                                className="rounded-lg border border-[#232834] bg-[#1C212B] px-4 py-2.5 text-sm font-medium text-slate-200 hover:bg-[#252C38]"
                            >
                                Batal
                            </Link>
                            <button
                                type="submit"
                                disabled={processing || suppliers.length === 0}
                                className="inline-flex items-center gap-2 rounded-lg bg-[#E11D2E] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#BE1222] disabled:opacity-50"
                            >
                                <Save className="h-4 w-4" />
                                {processing
                                    ? 'Menyimpan...'
                                    : 'Simpan Restock & Tambah Stok'}
                            </button>
                        </div>
                    </div>
                </div>
            </form>
        </AuthenticatedLayout>
    );
}
