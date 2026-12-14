interface BrandLogoProps {
    size?: 'sm' | 'md' | 'lg';
    subtitle?: string;
    showSubtitle?: boolean;
    className?: string;
}

export default function BrandLogo({
    size = 'md',
    subtitle = 'POS & Monitoring Bengkel',
    showSubtitle = false,
    className = '',
}: BrandLogoProps) {
    const sizeStyles = {
        sm: {
            num: 'text-2xl leading-[0.82]',
            sub: 'text-[10px] tracking-[0.22em]',
            stripe: 'h-[2.5px] mt-1',
        },
        md: {
            num: 'text-3xl leading-[0.82]',
            sub: 'text-[11px] tracking-[0.24em]',
            stripe: 'h-[3px] mt-1',
        },
        lg: {
            num: 'text-5xl leading-[0.8]',
            sub: 'text-sm tracking-[0.26em]',
            stripe: 'h-[4px] mt-1.5',
        },
    }[size];

    return (
        <div className={`inline-flex flex-col select-none ${className}`}>
            <div className="inline-flex flex-col items-center">
                <span
                    className={`font-display font-extrabold italic tracking-tight text-white ${sizeStyles.num}`}
                >
                    911
                </span>
                <span
                    className={`font-display font-bold italic uppercase text-slate-100 ${sizeStyles.sub}`}
                >
                    MOTOSHOP
                </span>
                <div
                    className={`grid w-full -skew-x-[18deg] grid-cols-3 overflow-hidden ${sizeStyles.stripe}`}
                >
                    <span className="bg-[#E11D2E]" />
                    <span className="bg-white" />
                    <span className="bg-[#1D4ED8]" />
                </div>
            </div>
            {showSubtitle && subtitle && (
                <span className="mt-1.5 text-[11px] font-medium text-[#94A3B8]">
                    {subtitle}
                </span>
            )}
        </div>
    );
}
