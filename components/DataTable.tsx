'use client';

import { ReactNode } from 'react';
import { useRouter } from 'next/navigation';

export interface Column<T> {
    key: string;
    header: string;
    align?: 'left' | 'center' | 'right';
    render: (item: T, index: number) => ReactNode;
    bold?: boolean;
    width?: string;
}

interface DataTableProps<T> {
    columns: Column<T>[];
    data: T[];
    getRowHref?: (item: T) => string;
    highlightRow?: (item: T) => boolean;
    animateRows?: boolean;
}

export default function DataTable<T>({
    columns,
    data,
    getRowHref,
    highlightRow,
    animateRows = true,
}: DataTableProps<T>) {
    const router = useRouter();

    const handleRowClick = (item: T) => {
        if (getRowHref) {
            router.push(getRowHref(item));
        }
    };

    return (
        <div className="overflow-x-auto">
            <table className="w-full">
                <thead className="sticky top-0 z-10">
                    <tr className="bg-[var(--dk-panel)] border-b-2 border-[var(--dk-border)]">
                        {columns.map((col) => (
                            <th
                                key={col.key}
                                className={`
                  px-4 py-4
                  text-xs uppercase tracking-wider
                  text-[var(--dk-text-muted)] font-semibold
                  ${col.align === 'right' ? 'text-right' :
                                        col.align === 'center' ? 'text-center' : 'text-left'}
                  ${col.width || ''}
                `}
                            >
                                {col.header}
                            </th>
                        ))}
                    </tr>
                </thead>
                <tbody>
                    {data.map((item, rowIndex) => {
                        const isHighlighted = highlightRow?.(item);
                        return (
                            <tr
                                key={rowIndex}
                                onClick={() => handleRowClick(item)}
                                className={`
                  border-b border-[var(--dk-border)]/50
                  transition-all duration-200
                  ${rowIndex % 2 === 0 ? 'bg-[var(--dk-panel)]' : 'bg-[var(--dk-bg)]'}
                  ${getRowHref ? 'cursor-pointer hover:bg-[var(--dk-green)]/10 hover:border-[var(--dk-green)]/30' : ''}
                  ${isHighlighted ? 'bg-gradient-to-r from-yellow-500/10 to-orange-500/10 border-yellow-500/30' : ''}
                  ${animateRows ? 'animate-fade-in opacity-0' : ''}
                `}
                                style={animateRows ? { animationDelay: `${rowIndex * 0.03}s`, animationFillMode: 'forwards' } : undefined}
                            >
                                {columns.map((col) => (
                                    <td
                                        key={col.key}
                                        className={`
                      px-4 py-4
                      text-sm
                      transition-colors duration-200
                      ${col.align === 'right' ? 'text-right tabular-nums' :
                                                col.align === 'center' ? 'text-center' : 'text-left'}
                      ${col.bold ? 'font-bold text-[var(--dk-text)]' : 'text-[var(--dk-text)]'}
                      ${col.width || ''}
                    `}
                                    >
                                        {col.render(item, rowIndex)}
                                    </td>
                                ))}
                            </tr>
                        );
                    })}
                </tbody>
            </table>
        </div>
    );
}
