import { ReactNode } from 'react';

type ChipVariant = 'season' | 'double' | 'locked' | 'default';

interface StatChipProps {
    variant?: ChipVariant;
    children: ReactNode;
    className?: string;
}

const variantStyles: Record<ChipVariant, string> = {
    season: 'bg-[var(--dk-green)] text-black font-semibold shadow-lg shadow-[var(--dk-green)]/30',
    double: 'bg-gradient-to-r from-yellow-500 to-orange-500 text-black font-bold shadow-lg shadow-yellow-500/30',
    locked: 'bg-[var(--dk-border)] text-[var(--dk-text-muted)] font-medium',
    default: 'bg-[var(--dk-border)] text-[var(--dk-text)] font-medium',
};

export default function StatChip({
    variant = 'default',
    children,
    className = '',
}: StatChipProps) {
    return (
        <span
            className={`
        inline-flex items-center
        px-3 py-1
        rounded-full
        text-xs uppercase tracking-wide
        transition-all duration-200
        hover:scale-105
        ${variantStyles[variant]}
        ${className}
      `}
        >
            {children}
        </span>
    );
}
