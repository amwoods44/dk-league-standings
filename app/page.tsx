'use client';

import { useEffect, useState } from 'react';
import HeaderBar from '@/components/HeaderBar';
import PanelCard from '@/components/PanelCard';
import Podium from '@/components/Podium';
import DataTable, { Column } from '@/components/DataTable';
import { format2 } from '@/lib/format';
import Link from 'next/link';

interface PlayerData {
  dkName: string;
  slug: string;
}

interface Standing {
  seasonRank: number;
  player: PlayerData;
  totalStandingsPoints: number;
  avgDkPoints: number;
  wins: number;
}

interface WeekInfo {
  weekNumber: number;
  hasData: boolean;
  isDouble: boolean;
}

interface LeaderboardData {
  standings: Standing[];
  lastUpdated: string | null;
  weeksPlayed: number;
}

// Transform API data to match Podium component's expected format
function toPodiumFormat(standings: Standing[]) {
  return standings.map(s => ({
    player: s.player,
    totalStandingsPoints: s.totalStandingsPoints,
    avgDkPoints: s.avgDkPoints,
    wins: s.wins,
    weekResults: [], // Not used by Podium
  }));
}

export default function LeaderboardPage() {
  const [data, setData] = useState<LeaderboardData | null>(null);
  const [weeks, setWeeks] = useState<WeekInfo[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function fetchData() {
      try {
        const [leaderboardRes, weeksRes] = await Promise.all([
          fetch('/api/leaderboard'),
          fetch('/api/weeks'),
        ]);

        if (!leaderboardRes.ok) {
          throw new Error('Failed to fetch leaderboard');
        }

        const leaderboardData = await leaderboardRes.json();
        setData(leaderboardData);

        if (weeksRes.ok) {
          const weeksData = await weeksRes.json();
          setWeeks(weeksData.weeks || []);
        }
      } catch (err: any) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }

    fetchData();
  }, []);

  const columns: Column<Standing>[] = [
    {
      key: 'rank',
      header: 'Rank',
      align: 'center',
      width: 'w-16',
      render: (item) => (
        <span className={`
          font-bold text-lg
          ${item.seasonRank === 1 ? 'text-yellow-400' :
            item.seasonRank === 2 ? 'text-gray-300' :
              item.seasonRank === 3 ? 'text-orange-400' : 'text-[var(--dk-text-muted)]'}
        `}>
          {item.seasonRank}
        </span>
      ),
    },
    {
      key: 'player',
      header: 'Player',
      align: 'left',
      render: (item) => (
        <span className="font-semibold text-base">{item.player.dkName}</span>
      ),
    },
    {
      key: 'totalPoints',
      header: 'Total Pts',
      align: 'right',
      bold: true,
      render: (item) => (
        <span className={`
          text-[var(--dk-green)] font-bold text-lg
          ${item.seasonRank === 1 ? 'text-glow-green' : ''}
        `}>
          {item.totalStandingsPoints}
        </span>
      ),
    },
    {
      key: 'avgPoints',
      header: 'Avg DK Pts',
      align: 'right',
      render: (item) => (
        <span className="text-[var(--dk-text-muted)]">{format2(item.avgDkPoints)}</span>
      ),
    },
    {
      key: 'wins',
      header: 'Wins',
      align: 'right',
      render: (item) => (
        <span className={item.wins > 0 ? 'text-yellow-400 font-semibold' : 'text-[var(--dk-text-muted)]'}>
          {item.wins}
        </span>
      ),
    },
  ];

  if (loading) {
    return (
      <div className="animate-fade-in">
        <HeaderBar />
        <div className="flex items-center justify-center py-20">
          <div className="text-[var(--dk-text-muted)]">Loading standings...</div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="animate-fade-in">
        <HeaderBar />
        <PanelCard className="text-center py-12">
          <div className="text-4xl mb-4">⚠️</div>
          <h2 className="text-xl font-bold mb-2">Error Loading Standings</h2>
          <p className="text-[var(--dk-text-muted)]">{error}</p>
        </PanelCard>
      </div>
    );
  }

  const standings = data?.standings || [];

  return (
    <div className="animate-fade-in">
      <HeaderBar lastUpdated={data?.lastUpdated || undefined} />

      {/* Podium */}
      <section className="mb-10">
        <Podium standings={toPodiumFormat(standings)} />
      </section>

      {/* Main standings table */}
      <PanelCard className="animate-fade-in-up" style={{ animationDelay: '0.2s' }}>
        <h2 className="text-sm font-semibold text-[var(--dk-text-muted)] uppercase tracking-wider mb-4 px-4">
          Full Standings
        </h2>
        <DataTable
          columns={columns}
          data={standings}
          getRowHref={(item) => `/player/${item.player.slug}`}
        />
      </PanelCard>

      {/* Week navigation */}
      <section className="mt-10 animate-fade-in-up" style={{ animationDelay: '0.3s' }}>
        <h2 className="text-sm font-semibold text-[var(--dk-text-muted)] uppercase tracking-wider mb-4">
          Week Results
        </h2>
        <div className="flex flex-wrap gap-3">
          {weeks.map((week, index) => (
            <Link
              key={week.weekNumber}
              href={`/week/${week.weekNumber}`}
              className={`
                px-5 py-3 rounded-xl
                text-sm font-semibold
                transition-all duration-200
                hover-lift
                ${week.isDouble
                  ? 'bg-gradient-to-r from-yellow-500/20 to-orange-500/20 border-2 border-yellow-500/50 hover:border-yellow-400'
                  : 'bg-[var(--dk-panel)] border-2 border-[var(--dk-border)] hover:border-[var(--dk-green)]/50'}
                ${!week.hasData ? 'opacity-50' : ''}
              `}
              style={{ animationDelay: `${0.4 + index * 0.05}s` }}
            >
              Week {week.weekNumber}
              {week.isDouble && (
                <span className="ml-2 text-xs text-yellow-400 font-bold">2×</span>
              )}
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
