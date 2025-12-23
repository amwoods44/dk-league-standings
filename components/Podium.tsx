import Link from 'next/link';
import { format2 } from '@/lib/format';
import type { PlayerStanding } from '@/lib/standings';

interface PodiumProps {
    standings: PlayerStanding[];
}

// Medal colors and styles for positions 1, 2, 3
const podiumStyles = [
    {
        bg: 'from-yellow-500/20 via-yellow-400/10 to-amber-600/20',
        border: 'border-yellow-500/60',
        medal: '🥇',
        medalColor: 'text-yellow-400',
        size: 'py-8',
        glow: 'animate-gold-glow',
        textGlow: 'text-glow-gold',
        scale: 'md:scale-105 md:z-10',
    },
    {
        bg: 'from-gray-400/20 via-gray-300/10 to-slate-500/20',
        border: 'border-gray-400/50',
        medal: '🥈',
        medalColor: 'text-gray-300',
        size: 'py-6',
        glow: '',
        textGlow: '',
        scale: '',
    },
    {
        bg: 'from-orange-600/20 via-orange-500/10 to-amber-700/20',
        border: 'border-orange-500/50',
        medal: '🥉',
        medalColor: 'text-orange-400',
        size: 'py-6',
        glow: '',
        textGlow: '',
        scale: '',
    },
];

export default function Podium({ standings }: PodiumProps) {
    const top3 = standings.slice(0, 3);

    return (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 md:items-end">
            {top3.map((standing, index) => {
                const style = podiumStyles[index];
                return (
                    <Link
                        key={standing.player.slug}
                        href={`/player/${standing.player.slug}`}
                        className={`
              relative overflow-hidden
              bg-gradient-to-br ${style.bg}
              border-2 ${style.border}
              rounded-2xl
              ${style.size} px-6
              flex flex-col items-center justify-center
              text-center
              transition-all duration-300
              hover:scale-[1.03] hover:shadow-xl hover:shadow-[var(--dk-green)]/20
              cursor-pointer
              ${style.glow}
              ${style.scale}
              animate-fade-in-up
              ${index === 0 ? 'order-1 md:order-2' : index === 1 ? 'order-2 md:order-1' : 'order-3'}
            `}
                        style={{ animationDelay: `${index * 0.1}s` }}
                    >
                        {/* Shimmer overlay for 1st place */}
                        {index === 0 && (
                            <div className="absolute inset-0 bg-gradient-to-r from-transparent via-yellow-400/10 to-transparent animate-shimmer"
                                style={{ backgroundSize: '200% 100%', animation: 'shimmer 3s infinite' }} />
                        )}

                        {/* Rank badge */}
                        <div className={`
              absolute top-3 left-3
              w-8 h-8 rounded-full
              flex items-center justify-center
              text-sm font-bold
              ${index === 0 ? 'bg-yellow-500 text-black' :
                                index === 1 ? 'bg-gray-400 text-black' :
                                    'bg-orange-500 text-black'}
            `}>
                            {index + 1}
                        </div>

                        {/* Medal */}
                        <span className={`text-5xl ${style.medalColor} mb-3 drop-shadow-lg`}>
                            {style.medal}
                        </span>

                        {/* Player Name */}
                        <h3 className="text-xl font-bold text-[var(--dk-text)] mb-3 tracking-tight">
                            {standing.player.dkName}
                        </h3>

                        {/* Total Points - Large */}
                        <div className={`
              text-5xl font-extrabold text-[var(--dk-green)] tabular-nums mb-4
              ${index === 0 ? 'text-glow-green' : ''}
            `}>
                            {standing.totalStandingsPoints}
                        </div>

                        {/* Stats Row */}
                        <div className="flex gap-6 text-sm">
                            <div className="flex flex-col items-center">
                                <span className="tabular-nums font-bold text-lg text-[var(--dk-text)]">
                                    {standing.wins}
                                </span>
                                <span className="text-[var(--dk-text-muted)] text-xs uppercase tracking-wide">
                                    Wins
                                </span>
                            </div>
                            <div className="w-px bg-[var(--dk-border)]" />
                            <div className="flex flex-col items-center">
                                <span className="tabular-nums font-bold text-lg text-[var(--dk-text)]">
                                    {format2(standing.avgDkPoints)}
                                </span>
                                <span className="text-[var(--dk-text-muted)] text-xs uppercase tracking-wide">
                                    Avg Pts
                                </span>
                            </div>
                        </div>
                    </Link>
                );
            })}
        </div>
    );
}
