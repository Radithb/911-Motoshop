import { InputHTMLAttributes } from 'react';

export default function Checkbox({
    className = '',
    ...props
}: InputHTMLAttributes<HTMLInputElement>) {
    return (
        <input
            {...props}
            type="checkbox"
            className={
                'rounded border-[#232834] bg-[#1C212B] text-[#E11D2E] shadow-sm focus:ring-[#E11D2E] focus:ring-offset-[#090B0E] ' +
                className
            }
        />
    );
}
