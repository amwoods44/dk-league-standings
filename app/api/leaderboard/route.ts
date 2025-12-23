import { NextResponse } from 'next/server';
import { supabase, SEASON_YEAR, LEAGUE_SIZE } from '@/lib/supabase';

export async function GET() {
    try {
        // Get all players for the season
        const { data: players, error: playersError } = await supabase
            .from('players')
            .select('id, dk_name, slug')
            .eq('season_year', SEASON_YEAR)
            .eq('active', true);

        if (playersError) {
            return NextResponse.json({ error: playersError.message }, { status: 500 });
        }

        if (!players || players.length === 0) {
            return NextResponse.json({
                standings: [],
                lastUpdated: null,
                weeksPlayed: 0,
            });
        }

        // Get all weeks with scores
        const { data: weeks, error: weeksError } = await supabase
            .from('weeks')
            .select('id, week_number, imported_at')
            .eq('season_year', SEASON_YEAR)
            .not('imported_at', 'is', null)
            .order('week_number', { ascending: true });

        if (weeksError) {
            return NextResponse.json({ error: weeksError.message }, { status: 500 });
        }

        const weeksPlayed = weeks?.length || 0;
        const lastUpdated = weeks?.[weeks.length - 1]?.imported_at || null;
        const weekIds = weeks?.map(w => w.id) || [];

        // If no weeks played, return empty standings with 0s
        if (weekIds.length === 0) {
            const standings = players.map((player, index) => ({
                seasonRank: index + 1,
                player: {
                    dkName: player.dk_name,
                    slug: player.slug,
                },
                totalStandingsPoints: 0,
                avgDkPoints: 0,
                wins: 0,
            }));

            return NextResponse.json({
                standings,
                lastUpdated: null,
                weeksPlayed: 0,
            });
        }

        // Get all week scores for played weeks
        const { data: scores, error: scoresError } = await supabase
            .from('week_scores')
            .select('player_id, raw_points, rank, standings_points')
            .in('week_id', weekIds);

        if (scoresError) {
            return NextResponse.json({ error: scoresError.message }, { status: 500 });
        }

        // Aggregate by player
        const playerStats = new Map<string, {
            totalStandingsPoints: number;
            totalRawPoints: number;
            wins: number;
            weeksPlayed: number;
        }>();

        // Initialize all players
        players.forEach(p => {
            playerStats.set(p.id, {
                totalStandingsPoints: 0,
                totalRawPoints: 0,
                wins: 0,
                weeksPlayed: 0,
            });
        });

        // Aggregate scores
        scores?.forEach(score => {
            const stats = playerStats.get(score.player_id);
            if (stats) {
                stats.totalStandingsPoints += score.standings_points;
                stats.totalRawPoints += Number(score.raw_points);
                stats.weeksPlayed += 1;
                if (score.rank === 1) {
                    stats.wins += 1;
                }
            }
        });

        // Build standings array
        const standings = players.map(player => {
            const stats = playerStats.get(player.id)!;
            return {
                player: {
                    dkName: player.dk_name,
                    slug: player.slug,
                },
                totalStandingsPoints: stats.totalStandingsPoints,
                avgDkPoints: stats.weeksPlayed > 0 ? stats.totalRawPoints / stats.weeksPlayed : 0,
                wins: stats.wins,
            };
        });

        // Sort by total standings points descending
        standings.sort((a, b) => b.totalStandingsPoints - a.totalStandingsPoints);

        // Add season rank
        const rankedStandings = standings.map((s, i) => ({
            seasonRank: i + 1,
            ...s,
        }));

        return NextResponse.json({
            standings: rankedStandings,
            lastUpdated,
            weeksPlayed,
            leagueSize: LEAGUE_SIZE,
        });
    } catch (error) {
        console.error('Leaderboard error:', error);
        return NextResponse.json(
            { error: 'Failed to fetch leaderboard' },
            { status: 500 }
        );
    }
}
