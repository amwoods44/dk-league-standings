import StatChip from './StatChip';

const SEASON = 2025;

interface HeaderBarProps {
    title?: string;
    showSeason?: boolean;
    showTimestamp?: boolean;
    lastUpdated?: string;
}

export default function HeaderBar({
    title = 'DK League Standings',
    showSeason = true,
    showTimestamp = true,
    lastUpdated,
}: HeaderBarProps) {
    const formattedDate = lastUpdated
        ? new Date(lastUpdated).toLocaleDateString('en-US', {
            month: 'short',
            day: 'numeric',
            year: 'numeric',
            hour: 'numeric',
            minute: '2-digit',
        })
        : null;

    return (
        <header className="flex items-center justify-between py-6 px-4 md:px-0">
            <div className="flex items-center gap-4">
                <h1 className="text-2xl md:text-3xl font-bold tracking-tight">
                    {title}
                </h1>
                {showSeason && <StatChip variant="season">{SEASON}</StatChip>}
            </div>
            {showTimestamp && formattedDate && (
                <div className="text-sm text-[var(--dk-text-muted)]">
                    Last updated: {formattedDate}
                </div>
            )}
        </header>
    );
}
