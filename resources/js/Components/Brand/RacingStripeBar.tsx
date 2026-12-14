import { ReactNode } from 'react';

interface RacingStripeBarProps {
    height?: string;
    className?: string;
}

export default function RacingStripeBar({
    height = 'h-[3px]',
    className = '',
}: RacingStripeBarProps) {
    return (
        <div className={`grid w-full grid-cols-3 ${height} ${className}`}>
            <span className="bg-[#E11D2E]" />
            <span className="bg-white" />
            <span className="bg-[#1D4ED8]" />
        </div>
    );
}

export function RacingChevrons({ className = '' }: { className?: string }) {
    return (
        <div className={`inline-flex items-center gap-1.5 ${className}`}>
            <span className="h-3 w-4 -skew-x-[18deg] bg-[#E11D2E]" />
            <span className="h-3 w-4 -skew-x-[18deg] bg-white" />
            <span className="h-3 w-4 -skew-x-[18deg] bg-[#1D4ED8]" />
        </div>
    );
}

export function PageHeading({
    children,
    className = '',
}: {
    children: ReactNode;
    className?: string;
}) {
    return (
        <div className={`flex items-center gap-2.5 ${className}`}>
            <span
                aria-hidden="true"
                className="h-4 w-2 shrink-0 -skew-x-[18deg] bg-[#E11D2E]"
            />
            <h1 className="font-display text-xl font-extrabold italic uppercase tracking-wide text-[#F8FAFC] sm:text-2xl">
                {children}
            </h1>
        </div>
    );
}
