import { PaginationLink } from '@/types/models';
import { Link } from '@inertiajs/react';

interface PaginationProps {
    links: PaginationLink[];
    from: number | null;
    to: number | null;
    total: number;
}

export default function Pagination({
    links,
    from,
    to,
    total,
}: PaginationProps) {
    if (links.length <= 3) {
        return null;
    }

    return (
        <div className="flex flex-col items-center justify-between gap-3 border-t border-[#232834] px-4 py-3 sm:flex-row">
            <div className="text-xs text-[#94A3B8]">
                Menampilkan{' '}
                <span className="font-semibold tabular-nums text-[#F8FAFC]">
                    {from ?? 0}
                </span>{' '}
                sampai{' '}
                <span className="font-semibold tabular-nums text-[#F8FAFC]">
                    {to ?? 0}
                </span>{' '}
                dari{' '}
                <span className="font-semibold tabular-nums text-[#F8FAFC]">
                    {total}
                </span>{' '}
                data
            </div>
            <div className="flex flex-wrap items-center gap-1">
                {links.map((link, index) => {
                    const label = link.label
                        .replace('&laquo; Previous', 'Sebelumnya')
                        .replace('Next &raquo;', 'Berikutnya');

                    if (!link.url) {
                        return (
                            <span
                                key={`${index}-${label}`}
                                className="rounded-lg border border-[#232834] bg-[#0E1117] px-2.5 py-1 text-xs text-slate-600"
                            >
                                {label}
                            </span>
                        );
                    }

                    return (
                        <Link
                            key={`${index}-${label}`}
                            href={link.url}
                            preserveScroll
                            preserveState
                            className={`rounded-lg border px-2.5 py-1 text-xs font-medium transition ${
                                link.active
                                    ? 'border-[#E11D2E] bg-[#E11D2E] text-white'
                                    : 'border-[#232834] bg-[#1C212B] text-[#94A3B8] hover:border-slate-500 hover:text-white'
                            }`}
                        >
                            {label}
                        </Link>
                    );
                })}
            </div>
        </div>
    );
}
