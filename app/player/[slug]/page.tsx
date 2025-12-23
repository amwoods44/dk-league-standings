'use client';

import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import PanelCard from '@/components/PanelCard';
import StatChip from '@/components/StatChip';
import DataTable, { Column } from '@/components/DataTable';
import { format2 } from '@/lib/format';

interface PlayerData {
    player: {
        dkName: string;
        slug: string;
    };
    seasonRank: number;
    totalStandingsPoints: number;
    avgDkPoints: number;
    wins: number;
    weekResults: {
        weekNumber: number;
        rawPoints: number;
        rank: number;
        basePoints: number;
        standingsPoints: number;
        isDouble: boolean;
    }[];
    weeksPlayed: number;
}

export default function PlayerPage() {
    const params = useParams();
    const slug = params.slug as string;

    const [data, setData] = useState<PlayerData | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        async function fetchData() {
            try {
                const res = await fetch(`/api/player/${slug}`);
                if (!res.ok) {
                    const err = await res.json();
                    throw new Error(err.error || 'Failed to fetch player');
                }
                const playerData = await res.json();
                setData(playerData);
            } catch (err: any) {
                setError(err.message);
            } finally {
                setLoading(false);
            }
        }

        fetchData();
    }, [slug]);

    const columns: Column<PlayerData['weekResults'][0]>[] = [
        {
            key: 'week',
            header: 'Week',
            align: 'left',
            width: 'w-24',
            render: (item) => (
                <Link
                    href={`/week/${item.weekNumber}`}
                    className="flex items-center gap-2 hover:text-[var(--dk-green)] transition-colors"
                >
                    <span className="font-medium">Week {item.weekNumber}</span>
                    {item.isDouble && (
                        <StatChip variant="double" className="text-[10px] px-2 py-0.5">2×</StatChip>
                    )}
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
                <header className="py-8">
                    <Link href="/" className="text-sm text-[var(--dk-text-muted)] hover:text-[var(--dk-green)]">
                        ← Back to Standings
                    </Link>
                </header>
                <div className="flex items-center justify-center py-20">
                    <div className="text-[var(--dk-text-muted)]">Loading player data...</div>
                </div>
            </div>
        );
    }

    if (error || !data) {
        return (
            <div className="animate-fade-in">
                <header className="py-6">
                    <Link href="/" className="text-sm text-[var(--dk-text-muted)] hover:text-[var(--dk-green)]">
                        ← Back to Standings
                    </Link>
                </header>
                <PanelCard className="text-center py-12">
                    <div className="text-4xl mb-4">🔍</div>
                    <h1 className="text-2xl font-bold mb-2">Player Not Found</h1>
                    <p className="text-[var(--dk-text-muted)]">{error || `No player found with slug "${slug}".`}</p>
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

    const sortedResults = [...data.weekResults].sort((a, b) => a.weekNumber - b.weekNumber);

    return (
        <div className="animate-fade-in">
            {/* Header */}
            <header className="py-8">
                <div className="flex items-center gap-2 text-sm text-[var(--dk-text-muted)] mb-4">
                    <Link href="/" className="hover:text-[var(--dk-green)] transition-colors">
                        ← Back to Standings
                    </Link>
                </div>

                <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-6">
                    {/* Player name and rank */}
                    <div>
                        <div className="flex items-center gap-3 mb-2">
                            <span className="text-sm text-[var(--dk-text-muted)]">
                                #{data.seasonRank} in Season
                            </span>
                        </div>
                        <h1 className="text-4xl font-bold">{data.player.dkName}</h1>
                    </div>

                    {/* Stats */}
                    <div className="flex gap-8">
                        <div className="text-center">
                            <div className="text-4xl font-extrabold text-[var(--dk-green)] tabular-nums text-glow-green">
                                {data.totalStandingsPoints}
                            </div>
                            <div className="text-xs text-[var(--dk-text-muted)] uppercase tracking-wide">
                                Total Pts
                            </div>
                        </div>
                        <div className="text-center">
                            <div className="text-4xl font-extrabold tabular-nums">
                                {format2(data.avgDkPoints)}
                            </div>
                            <div className="text-xs text-[var(--dk-text-muted)] uppercase tracking-wide">
                                Avg DK Pts
                            </div>
                        </div>
                        <div className="text-center">
                            <div className="text-4xl font-extrabold text-yellow-400 tabular-nums text-glow-gold">
                                {data.wins}
                            </div>
                            <div className="text-xs text-[var(--dk-text-muted)] uppercase tracking-wide">
                                Wins
                            </div>
                        </div>
                    </div>
                </div>
            </header>

            {/* Weekly history */}
            <section>
                <h2 className="text-lg font-semibold text-[var(--dk-text-muted)] mb-4">
                    Weekly Results
                </h2>
                {sortedResults.length > 0 ? (
                    <PanelCard>
                        <DataTable
                            columns={columns}
                            data={sortedResults}
                            highlightRow={(item) => item.isDouble}
                        />
                    </PanelCard>
                ) : (
                    <PanelCard className="text-center py-12">
                        <div className="text-4xl mb-4">📊</div>
                        <p className="text-[var(--dk-text-muted)]">No weekly results yet.</p>
                    </PanelCard>
                )}
            </section>
        </div>
    );
}
