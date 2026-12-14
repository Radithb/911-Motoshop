import BrandLogo from '@/Components/Brand/BrandLogo';
import RacingStripeBar from '@/Components/Brand/RacingStripeBar';
import { PageProps } from '@/types';
import { Link, router, usePage } from '@inertiajs/react';
import {
    ArrowLeftRight,
    Clock,
    History,
    LayoutDashboard,
    LogOut,
    Menu,
    Package,
    Receipt,
    Settings,
    ShoppingCart,
    Truck,
    UserCog,
    Users,
    Wrench,
    X,
} from 'lucide-react';
import { PropsWithChildren, ReactNode, useEffect, useState } from 'react';
import { Toaster, toast } from 'sonner';

interface NavItem {
    label: string;
    routeName: string;
    activePattern: string;
    icon: React.ComponentType<{ className?: string }>;
}

interface NavGroup {
    title: string;
    items: NavItem[];
}

export default function AuthenticatedLayout({
    header,
    children,
}: PropsWithChildren<{ header?: ReactNode }>) {
    const { auth, shopSetting, activeShift, flash } =
        usePage<PageProps>().props;
    const user = auth.user;
    const isOwner = user.role === 'owner';

    const [sidebarOpen, setSidebarOpen] = useState(false);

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

    const ownerGroups: NavGroup[] = [
        {
            title: 'Operasional',
            items: [
                {
                    label: 'Dashboard',
                    routeName: 'dashboard',
                    activePattern: 'dashboard',
                    icon: LayoutDashboard,
                },
                {
                    label: 'Kasir (POS)',
                    routeName: 'pos.index',
                    activePattern: 'pos.*',
                    icon: ShoppingCart,
                },
                {
                    label: 'Shift Kasir',
                    routeName: 'shifts.index',
                    activePattern: 'shifts.*',
                    icon: Clock,
                },
                {
                    label: 'Transaksi',
                    routeName: 'transactions.index',
                    activePattern: 'transactions.*',
                    icon: Receipt,
                },
            ],
        },
        {
            title: 'Master Data',
            items: [
                {
                    label: 'Sparepart',
                    routeName: 'products.index',
                    activePattern: 'products.*',
                    icon: Package,
                },
                {
                    label: 'Jasa',
                    routeName: 'services.index',
                    activePattern: 'services.*',
                    icon: Wrench,
                },
                {
                    label: 'Supplier',
                    routeName: 'suppliers.index',
                    activePattern: 'suppliers.*',
                    icon: Truck,
                },
                {
                    label: 'Mekanik',
                    routeName: 'mechanics.index',
                    activePattern: 'mechanics.*',
                    icon: UserCog,
                },
            ],
        },
        {
            title: 'Inventori',
            items: [
                {
                    label: 'Pembelian (Restock)',
                    routeName: 'purchases.index',
                    activePattern: 'purchases.*',
                    icon: ArrowLeftRight,
                },
                {
                    label: 'Kartu Stok',
                    routeName: 'stock-movements.index',
                    activePattern: 'stock-movements.*',
                    icon: History,
                },
            ],
        },
        {
            title: 'Sistem',
            items: [
                {
                    label: 'Pengguna',
                    routeName: 'users.index',
                    activePattern: 'users.*',
                    icon: Users,
                },
                {
                    label: 'Pengaturan 911 Motoshop',
                    routeName: 'settings.index',
                    activePattern: 'settings.*',
                    icon: Settings,
                },
            ],
        },
    ];

    const cashierGroups: NavGroup[] = [
        {
            title: 'Menu Kasir',
            items: [
                {
                    label: 'Kasir (POS)',
                    routeName: 'pos.index',
                    activePattern: 'pos.*',
                    icon: ShoppingCart,
                },
                {
                    label: 'Shift Kasir',
                    routeName: 'shifts.index',
                    activePattern: 'shifts.*',
                    icon: Clock,
                },
                {
                    label: 'Riwayat Transaksi',
                    routeName: 'transactions.index',
                    activePattern: 'transactions.*',
                    icon: Receipt,
                },
            ],
        },
    ];

    const navGroups = isOwner ? ownerGroups : cashierGroups;

    const handleLogout = () => {
        router.post(route('logout'));
    };

    const SidebarContent = () => (
        <div className="flex h-full flex-col border-r border-[#232834] bg-[#0E1117] text-[#F8FAFC]">
            <RacingStripeBar height="h-[3px]" />

            {/* Brand Header */}
            <div className="flex items-center justify-between border-b border-[#232834] px-5 py-4">
                <Link
                    href={isOwner ? route('dashboard') : route('shifts.index')}
                    className="flex items-center gap-3"
                >
                    <BrandLogo
                        size="sm"
                        showSubtitle
                        subtitle={shopSetting?.shop_name || '911 Motoshop'}
                    />
                </Link>
                <button
                    type="button"
                    onClick={() => setSidebarOpen(false)}
                    className="rounded-lg p-1.5 text-[#94A3B8] hover:bg-[#1C212B] hover:text-white lg:hidden"
                    aria-label="Tutup menu"
                >
                    <X className="h-5 w-5" />
                </button>
            </div>

            {/* Active Shift Indicator */}
            <div className="border-b border-[#232834] px-4 py-3">
                <Link
                    href={route('shifts.index')}
                    onClick={() => setSidebarOpen(false)}
                    className="flex items-center justify-between rounded-lg border border-[#232834] bg-[#161A22] px-3 py-2 text-xs font-medium text-slate-200 transition hover:bg-[#1C212B]"
                >
                    <span className="flex items-center gap-2">
                        <span
                            className={`h-2 w-2 rounded-full ${
                                activeShift
                                    ? 'bg-emerald-500'
                                    : 'bg-amber-500'
                            }`}
                        />
                        {activeShift ? 'Shift Aktif (OPEN)' : 'Shift Belum Dibuka'}
                    </span>
                    <Clock className="h-3.5 w-3.5 text-[#64748B]" />
                </Link>
            </div>

            {/* Navigation Groups */}
            <nav className="flex-1 space-y-5 overflow-y-auto px-3 py-4">
                {navGroups.map((group) => (
                    <div key={group.title}>
                        <div className="mb-1.5 px-3 text-[10px] font-bold uppercase tracking-[0.18em] text-[#64748B]">
                            {group.title}
                        </div>
                        <div className="space-y-1">
                            {group.items.map((item) => {
                                const Icon = item.icon;
                                const isActive = route().current(
                                    item.activePattern,
                                );

                                return (
                                    <Link
                                        key={item.routeName}
                                        href={route(item.routeName)}
                                        onClick={() => setSidebarOpen(false)}
                                        className={`group flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition ${
                                            isActive
                                                ? 'bg-[#1C212B] font-semibold text-[#F8FAFC]'
                                                : 'text-[#94A3B8] hover:bg-[#1C212B]/60 hover:text-[#F8FAFC]'
                                        }`}
                                    >
                                        <Icon
                                            className={`h-4 w-4 shrink-0 ${
                                                isActive
                                                    ? 'text-[#E11D2E]'
                                                    : 'text-[#94A3B8] group-hover:text-white'
                                            }`}
                                        />
                                        <span className="truncate">
                                            {item.label}
                                        </span>
                                    </Link>
                                );
                            })}
                        </div>
                    </div>
                ))}
            </nav>

            {/* User Footer */}
            <div className="border-t border-[#232834] bg-[#0B0E13] p-4">
                <div className="flex items-center justify-between gap-2">
                    <Link
                        href={route('profile.edit')}
                        onClick={() => setSidebarOpen(false)}
                        className="min-w-0 flex-1 rounded-lg px-2 py-1.5 transition hover:bg-[#1C212B]"
                    >
                        <div className="truncate text-sm font-semibold text-[#F8FAFC]">
                            {user.name}
                        </div>
                        <div className="mt-0.5 flex items-center gap-1.5 text-xs text-[#94A3B8]">
                            <span className="inline-block rounded border border-[#2A303E] bg-[#1C212B] px-1.5 py-0.5 text-[10px] font-semibold uppercase text-slate-200">
                                {isOwner ? 'Owner' : 'Kasir'}
                            </span>
                            <span className="truncate">{user.email}</span>
                        </div>
                    </Link>
                    <button
                        type="button"
                        onClick={handleLogout}
                        title="Keluar"
                        className="rounded-lg p-2 text-[#94A3B8] transition hover:bg-[#1C212B] hover:text-red-400"
                    >
                        <LogOut className="h-4 w-4" />
                    </button>
                </div>
            </div>
        </div>
    );

    return (
        <div className="min-h-screen bg-[#090B0E] text-[#F8FAFC]">
            <Toaster theme="dark" position="top-right" richColors closeButton />

            {/* Mobile Sidebar Overlay */}
            {sidebarOpen && (
                <div
                    className="fixed inset-0 z-40 bg-black/75 lg:hidden"
                    onClick={() => setSidebarOpen(false)}
                />
            )}

            {/* Mobile Slide-Over Sidebar */}
            <aside
                className={`no-print fixed inset-y-0 left-0 z-50 w-72 transform transition-transform duration-200 ease-in-out lg:hidden ${
                    sidebarOpen ? 'translate-x-0' : '-translate-x-full'
                }`}
            >
                <SidebarContent />
            </aside>

            {/* Desktop Fixed Sidebar */}
            <aside className="no-print hidden lg:fixed lg:inset-y-0 lg:left-0 lg:z-30 lg:block lg:w-64">
                <SidebarContent />
            </aside>

            {/* Main Content Area */}
            <div className="flex min-h-screen flex-col lg:pl-64">
                {/* Top Header */}
                <header className="no-print sticky top-0 z-20 flex h-16 items-center justify-between border-b border-[#232834] bg-[#0E1117] px-4 sm:px-6">
                    <div className="flex min-w-0 items-center gap-3">
                        <button
                            type="button"
                            onClick={() => setSidebarOpen(true)}
                            className="rounded-lg p-2 text-[#94A3B8] hover:bg-[#1C212B] hover:text-white lg:hidden"
                            aria-label="Buka menu"
                        >
                            <Menu className="h-5 w-5" />
                        </button>
                        <div className="min-w-0 truncate">{header}</div>
                    </div>

                    <div className="flex items-center gap-3">
                        <Link
                            href={route('profile.edit')}
                            className="hidden items-center gap-2 rounded-lg border border-[#232834] bg-[#1C212B] px-3 py-1.5 text-xs font-medium text-[#F8FAFC] transition hover:border-[#2D3340] sm:inline-flex"
                        >
                            <span>{user.name}</span>
                            <span className="rounded border border-[#2A303E] bg-[#161A22] px-1.5 py-0.5 text-[10px] font-semibold uppercase text-slate-200">
                                {isOwner ? 'Owner' : 'Kasir'}
                            </span>
                        </Link>
                        <button
                            type="button"
                            onClick={handleLogout}
                            className="inline-flex items-center gap-1.5 rounded-lg border border-[#2D3340] bg-[#1C212B] px-3 py-1.5 text-xs font-medium text-slate-200 transition hover:border-red-500/60 hover:bg-[#232936] hover:text-red-400"
                        >
                            <LogOut className="h-3.5 w-3.5" />
                            <span className="hidden sm:inline">Keluar</span>
                        </button>
                    </div>
                </header>

                {/* Page Content */}
                <main className="flex-1 p-4 sm:p-6">{children}</main>
            </div>
        </div>
    );
}
