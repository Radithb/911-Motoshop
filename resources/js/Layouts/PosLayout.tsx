import BrandLogo from '@/Components/Brand/BrandLogo';
import { PageProps } from '@/types';
import { Link, router, usePage } from '@inertiajs/react';
import {
    Clock,
    LayoutDashboard,
    LogOut,
    Receipt,
} from 'lucide-react';
import { PropsWithChildren, useEffect } from 'react';
import { Toaster, toast } from 'sonner';

export default function PosLayout({ children }: PropsWithChildren) {
    const { auth, shopSetting, activeShift, flash } =
        usePage<PageProps>().props;
    const isOwner = auth.user.role === 'owner';

    useEffect(() => {
        if (flash?.success) {
            toast.success(flash.success);
        }
        if (flash?.error) {
            toast.error(flash.error);
        }
        if (flash?.warning) {
            toast.warning(flash.warning);
        }
    }, [flash?.success, flash?.error, flash?.warning]);

    return (
        <div className="flex min-h-screen flex-col bg-[#090B0E] text-[#F8FAFC]">
            <Toaster theme="dark" position="top-right" richColors closeButton />

            {/* Compact Dark Motorsport POS Header (hidden on thermal print) */}
            <header className="no-print sticky top-0 z-30 border-b border-[#232834] bg-[#0E1117] text-[#F8FAFC]">
                <div className="flex h-14 items-center justify-between px-4">
                    <div className="flex items-center gap-3">
                        <Link
                            href={
                                isOwner
                                    ? route('dashboard')
                                    : route('shifts.index')
                            }
                            className="flex items-center gap-3"
                        >
                            <BrandLogo size="sm" />
                            <div className="hidden border-l border-[#232834] pl-3 sm:block">
                                <div className="text-xs font-bold leading-tight text-white">
                                    {shopSetting?.shop_name || '911 Motoshop'}
                                </div>
                                <div className="font-display text-[11px] font-bold italic uppercase tracking-wider text-[#E11D2E]">
                                    DIRECT POS KASIR
                                </div>
                            </div>
                        </Link>

                        {activeShift && (
                            <Link
                                href={route('shifts.index')}
                                className="inline-flex items-center gap-1.5 rounded-full border border-[#2A303E] bg-[#1C212B] px-2.5 py-1 text-xs font-medium text-slate-200 transition hover:bg-[#232936]"
                            >
                                <span className="h-2 w-2 rounded-full bg-emerald-500" />
                                <span>Shift Aktif</span>
                            </Link>
                        )}
                    </div>

                    <div className="flex items-center gap-2">
                        {isOwner && (
                            <Link
                                href={route('dashboard')}
                                className="inline-flex items-center gap-1.5 rounded-lg border border-transparent px-2.5 py-1.5 text-xs font-medium text-[#94A3B8] transition hover:border-[#232834] hover:bg-[#1C212B] hover:text-white"
                            >
                                <LayoutDashboard className="h-3.5 w-3.5" />
                                <span className="hidden md:inline">
                                    Dashboard
                                </span>
                            </Link>
                        )}

                        <Link
                            href={route('shifts.index')}
                            className="inline-flex items-center gap-1.5 rounded-lg border border-transparent px-2.5 py-1.5 text-xs font-medium text-[#94A3B8] transition hover:border-[#232834] hover:bg-[#1C212B] hover:text-white"
                        >
                            <Clock className="h-3.5 w-3.5" />
                            <span className="hidden sm:inline">Shift</span>
                        </Link>

                        <Link
                            href={route('transactions.index')}
                            className="inline-flex items-center gap-1.5 rounded-lg border border-transparent px-2.5 py-1.5 text-xs font-medium text-[#94A3B8] transition hover:border-[#232834] hover:bg-[#1C212B] hover:text-white"
                        >
                            <Receipt className="h-3.5 w-3.5" />
                            <span className="hidden sm:inline">Transaksi</span>
                        </Link>

                        <div className="mx-1 hidden h-5 w-px bg-[#232834] sm:block" />

                        <span className="hidden text-xs font-medium text-slate-300 lg:inline">
                            {auth.user.name}
                        </span>

                        <button
                            type="button"
                            onClick={() => router.post(route('logout'))}
                            title="Keluar"
                            className="inline-flex items-center gap-1 rounded-lg border border-[#2D3340] bg-[#1C212B] px-2.5 py-1.5 text-xs font-medium text-slate-200 transition hover:border-red-500/60 hover:bg-[#232936] hover:text-red-400"
                        >
                            <LogOut className="h-3.5 w-3.5" />
                            <span className="hidden sm:inline">Keluar</span>
                        </button>
                    </div>
                </div>
            </header>

            <main className="flex-1">{children}</main>
        </div>
    );
}
