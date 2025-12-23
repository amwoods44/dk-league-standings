'use client';

import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import PanelCard from '@/components/PanelCard';
import StatChip from '@/components/StatChip';
import DataTable, { Column } from '@/components/DataTable';
import { format2 } from '@/lib/format';

interface WeekData {
    week: {
        weekNumber: number;
        seasonYear: number;
        locked: boolean;
        importedAt: string | null;
        multiplier: number;
        isDouble: boolean;
    };
    results: {
        playerId: string;
        playerName: string;
        playerSlug: string;
        rawPoints: number;
        rank: number;
        basePoints: number;
        standingsPoints: number;
    }[];
    hasData: boolean;
}

export default function WeekPage() {
    const params = useParams();
    const weekNumber = params.weekNumber as string;

    const [data, setData] = useState<WeekData | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        async function fetchData() {
            try {
                const res = await fetch(`/api/weeks/${weekNumber}`);
                if (!res.ok) {
                    const err = await res.json();
                    throw new Error(err.error || 'Failed to fetch week');
                }
                const weekData = await res.json();
                setData(weekData);
            } catch (err: any) {
                setError(err.message);
            } finally {
                setLoading(false);
            }
        }

        fetchData();
    }, [weekNumber]);

    const columns: Column<WeekData['results'][0]>[] = [
        {
            key: 'player',
            header: 'Player',
            align: 'left',
            render: (item) => (
                <Link
                    href={`/player/${item.playerSlug}`}
                    className="font-medium hover:text-[var(--dk-green)] transition-colors"
                >
                    {item.playerName}
                </Link>
            ),
        },
        {
            key: 'dkPoints',
            header: 'DK Points',
            align: 'right',
            render: (item) => (
                <span className={item.rawPoints === 0 ? 'text-[var(--dk-text-muted)]' : ''}>
                    {format2(item.rawPoints)}
                </span>
            ),
        },
        {
            key: 'rank',
            header: 'Rank',
            align: 'center',
            width: 'w-20',
            render: (item) => (
                <span className={`
          font-medium
          ${item.rank === 1 ? 'text-yellow-400' :
                        item.rank === 2 ? 'text-gray-300' :
                            item.rank === 3 ? 'text-orange-400' : ''}
        `}>
                    {item.rank}
                </span>
            ),
        },
        {
            key: 'basePoints',
            header: 'Base Pts',
            align: 'right',
            render: (item) => item.basePoints,
        },
        {
            key: 'standingsPoints',
            header: 'Standings Pts',
            align: 'right',
            bold: true,
            render: (item) => (
                <span className="text-[var(--dk-green)] font-bold">
                    {item.standingsPoints}
                </span>
            ),
        },
    ];

    if (loading) {
        return (
            <div className="animate-fade-in">
                <header className="py-6">
                    <Link href="/" className="text-sm text-[var(--dk-text-muted)] hover:text-[var(--dk-green)]">
                        ← Back to Standings
                    </Link>
                    <h1 className="text-4xl font-bold mt-4">Week {weekNumber}</h1>
                </header>
                <div className="flex items-center justify-center py-20">
                    <div className="text-[var(--dk-text-muted)]">Loading week data...</div>
                </div>
            </div>
        );
    }

    if (error) {
        return (
            <div className="animate-fade-in">
                <header className="py-6">
                    <Link href="/" className="text-sm text-[var(--dk-text-muted)] hover:text-[var(--dk-green)]">
                        ← Back to Standings
                    </Link>
                </header>
                <PanelCard className="text-center py-12">
                    <div className="text-4xl mb-4">📅</div>
                    <h1 className="text-2xl font-bold mb-2">Week Not Found</h1>
                    <p className="text-[var(--dk-text-muted)]">{error}</p>
                    <Link
                        href="/"
                        className="inline-block mt-6 px-6 py-2 bg-[var(--dk-green)] text-black font-semibold rounded-lg hover:bg-[var(--dk-green-dark)] transition-colors"
                    >
                        View Leaderboard
                    </Link>
                </PanelCard>
            </div>
        );
    }

    const week = data?.week;
    const results = data?.results || [];
    const isDouble = week?.isDouble || false;

    const formattedDate = week?.importedAt
        ? new Date(week.importedAt).toLocaleDateString('en-US', {
            month: 'short',
            day: 'numeric',
            year: 'numeric',
            hour: 'numeric',
            minute: '2-digit',
        })
        : null;

    return (
        <div className="animate-fade-in">
            {/* Header */}
            <header className="py-6">
                <div className="flex items-center gap-2 text-sm text-[var(--dk-text-muted)] mb-2">
                    <Link href="/" className="hover:text-[var(--dk-green)] transition-colors">
                        ← Back to Standings
                    </Link>
                </div>

                <div className="flex items-center justify-between flex-wrap gap-4">
                    <div className="flex items-center gap-4">
                        <h1 className="text-4xl font-bold">Week {weekNumber}</h1>
                        {isDouble && <StatChip variant="double">2× Points</StatChip>}
                    </div>

                    <div className="flex items-center gap-3">
                        {formattedDate && (
                            <span className="text-sm text-[var(--dk-text-muted)]">
                                Imported: {formattedDate}
                            </span>
                        )}
                        {week?.locked && <StatChip variant="locked">Locked</StatChip>}
                    </div>
                </div>
            </header>

            {/* Double points banner */}
            {isDouble && (
                <div className="mb-6 p-5 rounded-2xl bg-gradient-to-r from-yellow-500/15 to-orange-500/15 border-2 border-yellow-500/40 animate-fade-in-up shadow-lg shadow-yellow-500/10">
                    <div className="flex items-center gap-4">
                        <span className="text-4xl">🏆</span>
                        <div>
                            <p className="font-bold text-lg text-yellow-400">Playoff Week — Double Points!</p>
                            <p className="text-sm text-[var(--dk-text-muted)]">
                                All standings points are multiplied by 2× this week.
                            </p>
                        </div>
                    </div>
                </div>
            )}

            {/* No data message */}
            {!data?.hasData && (
                <PanelCard className="text-center py-12">
                    <div className="text-4xl mb-4">📊</div>
                    <h2 className="text-xl font-bold mb-2">No Scores Yet</h2>
                    <p className="text-[var(--dk-text-muted)]">
                        Scores for this week haven&apos;t been imported yet.
                    </p>
                </PanelCard>
            )}

            {/* Results table */}
            {data?.hasData && (
                <PanelCard>
                    <DataTable
                        columns={columns}
                        data={results}
                        highlightRow={(item) => item.rank === 1}
                    />
                </PanelCard>
            )}
        </div>
    );
}
