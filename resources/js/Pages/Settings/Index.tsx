import { PageHeading } from '@/Components/Brand/RacingStripeBar';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { PageProps } from '@/types';
import { ShopSetting } from '@/types/models';
import { formatRupiah } from '@/utils/currency';
import { Head, useForm } from '@inertiajs/react';
import { Receipt, Save, Store } from 'lucide-react';
import { FormEvent } from 'react';

export default function SettingsIndex({
    setting,
}: PageProps<{ setting: ShopSetting }>) {
    const { data, setData, put, processing, errors } = useForm({
        shop_name: setting.shop_name ?? '911 Motoshop',
        address: setting.address ?? '',
        phone: setting.phone ?? '',
        receipt_footer: setting.receipt_footer ?? '',
    });

    const handleSubmit = (e: FormEvent) => {
        e.preventDefault();
        put(route('settings.update'), {
            preserveScroll: true,
        });
    };

    return (
        <AuthenticatedLayout
            header={<PageHeading>Pengaturan 911 Motoshop</PageHeading>}
        >
            <Head title="Pengaturan 911 Motoshop" />

            <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
                {/* Form Pengaturan */}
                <form
                    onSubmit={handleSubmit}
                    className="space-y-5 rounded-xl border border-[#232834] bg-[#13161C] p-6 shadow-sm lg:col-span-2"
                >
                    <div className="flex items-center gap-3 border-b border-[#232834] pb-4">
                        <div className="rounded-lg border border-[#232834] bg-[#161A22] p-2.5 text-[#94A3B8]">
                            <Store className="h-5 w-5" />
                        </div>
                        <div>
                            <h2 className="text-base font-semibold text-[#F8FAFC]">
                                Profil Bengkel &amp; Informasi Struk
                            </h2>
                            <p className="text-xs text-[#94A3B8]">
                                Data ini tampil pada header sidebar, struk thermal 58mm, dan pesan nota WhatsApp.
                            </p>
                        </div>
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-slate-300">
                            Nama Bengkel
                        </label>
                        <input
                            type="text"
                            value={data.shop_name}
                            onChange={(e) =>
                                setData('shop_name', e.target.value)
                            }
                            className="mt-1 w-full rounded-lg border-[#232834] bg-[#1C212B] text-sm text-[#F8FAFC] focus:border-[#E11D2E] focus:ring-[#E11D2E]"
                            required
                        />
                        {errors.shop_name && (
                            <p className="mt-1 text-xs text-red-400">
                                {errors.shop_name}
                            </p>
                        )}
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-slate-300">
                            No. Telepon / WhatsApp Bengkel
                        </label>
                        <input
                            type="text"
                            value={data.phone}
                            onChange={(e) => setData('phone', e.target.value)}
                            placeholder="0812-0000-0911"
                            className="mt-1 w-full rounded-lg border-[#232834] bg-[#1C212B] text-sm text-[#F8FAFC] placeholder-slate-500 focus:border-[#E11D2E] focus:ring-[#E11D2E]"
                        />
                        {errors.phone && (
                            <p className="mt-1 text-xs text-red-400">
                                {errors.phone}
                            </p>
                        )}
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-slate-300">
                            Alamat Lengkap Bengkel
                        </label>
                        <textarea
                            rows={3}
                            value={data.address}
                            onChange={(e) => setData('address', e.target.value)}
                            placeholder="Jl. Raya Bengkel No. 911"
                            className="mt-1 w-full rounded-lg border-[#232834] bg-[#1C212B] text-sm text-[#F8FAFC] placeholder-slate-500 focus:border-[#E11D2E] focus:ring-[#E11D2E]"
                        />
                        {errors.address && (
                            <p className="mt-1 text-xs text-red-400">
                                {errors.address}
                            </p>
                        )}
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-slate-300">
                            Footer Struk Thermal &amp; WhatsApp
                        </label>
                        <textarea
                            rows={3}
                            value={data.receipt_footer}
                            onChange={(e) =>
                                setData('receipt_footer', e.target.value)
                            }
                            placeholder="Terima kasih telah mempercayakan motor Anda di 911 Motoshop!"
                            className="mt-1 w-full rounded-lg border-[#232834] bg-[#1C212B] text-sm text-[#F8FAFC] placeholder-slate-500 focus:border-[#E11D2E] focus:ring-[#E11D2E]"
                        />
                        {errors.receipt_footer && (
                            <p className="mt-1 text-xs text-red-400">
                                {errors.receipt_footer}
                            </p>
                        )}
                    </div>

                    <div className="flex justify-end border-t border-[#232834] pt-4">
                        <button
                            type="submit"
                            disabled={processing}
                            className="inline-flex items-center gap-2 rounded-lg bg-[#E11D2E] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#BE1222] disabled:opacity-50"
                        >
                            <Save className="h-4 w-4" />
                            {processing ? 'Menyimpan...' : 'Simpan Pengaturan'}
                        </button>
                    </div>
                </form>

                {/* Preview Struk 58mm (Kertas thermal tetap putih teks hitam) */}
                <div className="rounded-xl border border-[#232834] bg-[#13161C] p-6">
                    <div className="mb-4 flex items-center gap-2 text-sm font-semibold text-[#F8FAFC]">
                        <Receipt className="h-4 w-4 text-[#94A3B8]" />
                        Preview Struk Thermal 58mm
                    </div>
                    <div className="rounded-xl border border-dashed border-[#232834] bg-[#090B0E] p-4">
                        <div className="mx-auto max-w-[240px] rounded bg-white p-4 font-mono text-[11px] leading-relaxed text-black shadow-md">
                            <div className="text-center">
                                <div className="text-xs font-bold uppercase">
                                    {data.shop_name || '911 MOTOSHOP'}
                                </div>
                                {data.address && (
                                    <div className="mt-0.5 text-[10px] text-slate-700">
                                        {data.address}
                                    </div>
                                )}
                                {data.phone && (
                                    <div className="text-[10px] text-slate-700">
                                        WA: {data.phone}
                                    </div>
                                )}
                            </div>
                            <div className="my-2 border-t border-dashed border-black" />
                            <div className="space-y-0.5 text-[10px]">
                                <div>No: 911-20261214-0001</div>
                                <div>Kasir: Kasir 911 Motoshop</div>
                                <div>Motor: Vario 150 (B 1234 XYZ)</div>
                            </div>
                            <div className="my-2 border-t border-dashed border-black" />
                            <div className="space-y-1 text-[10px]">
                                <div className="flex justify-between">
                                    <span>Servis CVT</span>
                                    <span>{formatRupiah(45000)}</span>
                                </div>
                                <div className="flex justify-between">
                                    <span>Oli Matic 0.8L</span>
                                    <span>{formatRupiah(55000)}</span>
                                </div>
                            </div>
                            <div className="my-2 border-t border-dashed border-black" />
                            <div className="flex justify-between font-bold">
                                <span>TOTAL</span>
                                <span>{formatRupiah(100000)}</span>
                            </div>
                            <div className="my-2 border-t border-dashed border-black" />
                            <div className="text-center text-[10px] text-slate-800">
                                {data.receipt_footer ||
                                    'Terima kasih telah mempercayakan motor Anda di 911 Motoshop!'}
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </AuthenticatedLayout>
    );
}
