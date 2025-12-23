import { NextResponse } from 'next/server';
import { supabase, SEASON_YEAR } from '@/lib/supabase';

interface RouteParams {
    params: Promise<{ weekNumber: string }>;
}

export async function GET(request: Request, { params }: RouteParams) {
    try {
        const { weekNumber: weekStr } = await params;
        const weekNumber = parseInt(weekStr, 10);

        if (isNaN(weekNumber) || weekNumber < 1 || weekNumber > 21) {
            return NextResponse.json(
                { error: 'Invalid week number. Must be 1-21.' },
                { status: 400 }
            );
        }

        // Get week info
        const { data: week, error: weekError } = await supabase
            .from('weeks')
            .select('*')
            .eq('season_year', SEASON_YEAR)
            .eq('week_number', weekNumber)
            .single();

        if (weekError || !week) {
            return NextResponse.json(
                { error: 'Week not found' },
                { status: 404 }
            );
        }

        // Get scores with player info
        const { data: scores, error: scoresError } = await supabase
            .from('week_scores')
            .select(`
        id,
        raw_points,
        rank,
        base_points,
        standings_points,
        players (
          id,
          dk_name,
          slug
        )
      `)
            .eq('week_id', week.id)
            .order('rank', { ascending: true });

        if (scoresError) {
            return NextResponse.json({ error: scoresError.message }, { status: 500 });
        }

        // Format response
        const results = (scores || []).map(score => ({
            playerId: (score.players as any).id,
            playerName: (score.players as any).dk_name,
            playerSlug: (score.players as any).slug,
            rawPoints: Number(score.raw_points),
            rank: score.rank,
            basePoints: score.base_points,
            standingsPoints: score.standings_points,
        }));

        return NextResponse.json({
            week: {
                weekNumber: week.week_number,
                seasonYear: week.season_year,
                locked: week.locked,
                importedAt: week.imported_at,
                multiplier: week.multiplier,
                isDouble: week.multiplier === 2,
            },
            results,
            hasData: results.length > 0,
        });
    } catch (error) {
        console.error('Week fetch error:', error);
        return NextResponse.json(
            { error: 'Failed to fetch week data' },
            { status: 500 }
        );
    }
}
