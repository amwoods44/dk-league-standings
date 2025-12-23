import { ReactNode, CSSProperties } from 'react';

interface PanelCardProps {
    children: ReactNode;
    className?: string;
    style?: CSSProperties;
}

export default function PanelCard({ children, className = '', style }: PanelCardProps) {
    return (
        <div
            className={`
        bg-[var(--dk-panel)] 
        rounded-2xl 
        border border-[var(--dk-border)]
        p-6
        transition-all duration-300
        hover:border-[var(--dk-border)]/80
        ${className}
      `}
            style={style}
        >
            {children}
        </div>
    );
}
