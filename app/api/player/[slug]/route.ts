import { NextResponse } from 'next/server';
import { supabase, SEASON_YEAR, LEAGUE_SIZE } from '@/lib/supabase';

interface RouteParams {
    params: Promise<{ slug: string }>;
}

export async function GET(request: Request, { params }: RouteParams) {
    try {
        const { slug } = await params;

        if (!slug) {
            return NextResponse.json({ error: 'Slug is required' }, { status: 400 });
        }

        // Get player
        const { data: player, error: playerError } = await supabase
            .from('players')
            .select('*')
            .eq('season_year', SEASON_YEAR)
            .eq('slug', slug.toLowerCase())
            .single();

        if (playerError || !player) {
            return NextResponse.json({ error: 'Player not found' }, { status: 404 });
        }

        // Get all weeks
        const { data: weeks, error: weeksError } = await supabase
            .from('weeks')
            .select('id, week_number, multiplier, imported_at')
            .eq('season_year', SEASON_YEAR)
            .order('week_number', { ascending: true });

        if (weeksError) {
            return NextResponse.json({ error: 'Failed to fetch weeks' }, { status: 500 });
        }

        // Get all scores for this player
        const { data: scores, error: scoresError } = await supabase
            .from('week_scores')
            .select('*')
            .eq('player_id', player.id);

        if (scoresError) {
            return NextResponse.json({ error: 'Failed to fetch scores' }, { status: 500 });
        }

        // Map scores by week_id
        const scoresByWeek = new Map<string, typeof scores[0]>();
        scores?.forEach(score => {
            scoresByWeek.set(score.week_id, score);
        });

        // Build week results
        const weekResults = weeks
            ?.filter(week => week.imported_at !== null) // Only played weeks
            .map(week => {
                const score = scoresByWeek.get(week.id);
                return {
                    weekNumber: week.week_number,
                    rawPoints: score ? Number(score.raw_points) : 0,
                    rank: score?.rank ?? LEAGUE_SIZE,
                    basePoints: score?.base_points ?? 1,
                    standingsPoints: score?.standings_points ?? (week.multiplier === 2 ? 2 : 1),
                    isDouble: week.multiplier === 2,
                };
            }) || [];

        // Calculate totals
        const totalStandingsPoints = weekResults.reduce((sum, r) => sum + r.standingsPoints, 0);
        const totalRawPoints = weekResults.reduce((sum, r) => sum + r.rawPoints, 0);
        const avgDkPoints = weekResults.length > 0 ? totalRawPoints / weekResults.length : 0;
        const wins = weekResults.filter(r => r.rank === 1).length;

        // Get season rank
        const { data: allPlayers } = await supabase
            .from('players')
            .select('id')
            .eq('season_year', SEASON_YEAR)
            .eq('active', true);

        const { data: allScores } = await supabase
            .from('week_scores')
            .select('player_id, standings_points');

        // Calculate standings for all players
        const playerTotals = new Map<string, number>();
        allPlayers?.forEach(p => playerTotals.set(p.id, 0));
        allScores?.forEach(s => {
            const current = playerTotals.get(s.player_id) || 0;
            playerTotals.set(s.player_id, current + s.standings_points);
        });

        // Sort and find rank
        const sortedTotals = Array.from(playerTotals.entries())
            .sort((a, b) => b[1] - a[1]);

        const seasonRank = sortedTotals.findIndex(([id]) => id === player.id) + 1;

        return NextResponse.json({
            player: {
                dkName: player.dk_name,
                slug: player.slug,
            },
            seasonRank: seasonRank || null,
            totalStandingsPoints,
            avgDkPoints,
            wins,
            weekResults,
            weeksPlayed: weekResults.length,
        });
    } catch (error) {
        console.error('Player fetch error:', error);
        return NextResponse.json(
            { error: 'Failed to fetch player data' },
            { status: 500 }
        );
    }
}
