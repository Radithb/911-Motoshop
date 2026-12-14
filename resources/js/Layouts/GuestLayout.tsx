import BrandLogo from '@/Components/Brand/BrandLogo';
import RacingStripeBar, {
    RacingChevrons,
} from '@/Components/Brand/RacingStripeBar';
import { Link } from '@inertiajs/react';
import { PropsWithChildren } from 'react';

export default function Guest({ children }: PropsWithChildren) {
    return (
        <div className="relative flex min-h-screen flex-col items-center justify-center overflow-hidden bg-[#090B0E] px-4 py-10 text-[#F8FAFC]">
            {/* Subtle Tri-Color Racing Diagonal Backdrop Accents */}
            <div
                aria-hidden="true"
                className="pointer-events-none absolute -top-24 -right-24 flex -rotate-12 gap-3 opacity-20"
            >
                <div className="h-[460px] w-14 bg-[#E11D2E]" />
                <div className="h-[460px] w-14 bg-white" />
                <div className="h-[460px] w-14 bg-[#1D4ED8]" />
            </div>

            <div
                aria-hidden="true"
                className="pointer-events-none absolute -bottom-28 -left-24 flex -rotate-12 gap-3 opacity-15"
            >
                <div className="h-[380px] w-12 bg-[#1D4ED8]" />
                <div className="h-[380px] w-12 bg-white" />
                <div className="h-[380px] w-12 bg-[#E11D2E]" />
            </div>

            <div className="relative z-10 flex w-full max-w-md flex-col items-center">
                <Link href="/" className="mb-6 flex flex-col items-center">
                    <BrandLogo
                        size="lg"
                        showSubtitle
                        subtitle="Workshop POS & Monitoring System"
                        className="items-center"
                    />
                </Link>

                <div className="w-full overflow-hidden rounded-2xl border border-[#232834] bg-[#13161C] shadow-2xl shadow-black/60">
                    <RacingStripeBar height="h-1" />
                    <div className="flex items-center justify-between border-b border-[#232834] bg-[#0E1117] px-6 py-3">
                        <span className="font-display text-sm font-bold italic uppercase tracking-wider text-slate-200">
                            Akses Sistem Bengkel
                        </span>
                        <RacingChevrons />
                    </div>
                    <div className="p-6">{children}</div>
                </div>
            </div>
        </div>
    );
}
