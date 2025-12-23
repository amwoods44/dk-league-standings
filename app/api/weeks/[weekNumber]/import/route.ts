import { NextResponse } from 'next/server';
import { supabase, SEASON_YEAR, LEAGUE_SIZE } from '@/lib/supabase';

interface RouteParams {
    params: Promise<{ weekNumber: string }>;
}

interface ImportData {
    data: string; // CSV or newline-separated "name,points"
}

/**
 * Parse CSV/text import data
 */
function parseImportData(data: string): { name: string; points: number }[] {
    const lines = data
        .split(/[\r\n]+/)
        .map(line => line.trim())
        .filter(line => line && !line.toLowerCase().startsWith('name')); // Skip header

    return lines.map(line => {
        const parts = line.split(',').map(p => p.trim());
        if (parts.length < 2) {
            throw new Error(`Invalid line format: "${line}". Expected "name,points"`);
        }
        const name = parts[0];
        const points = parseFloat(parts[1]);
        if (isNaN(points)) {
            throw new Error(`Invalid points value for ${name}: "${parts[1]}"`);
        }
        return { name, points };
    });
}

/**
 * Compute competition ranking (1,2,2,4 for ties)
 */
function computeCompetitionRanks(scores: { playerId: string; points: number }[]): Map<string, number> {
    // Sort by points descending
    const sorted = [...scores].sort((a, b) => b.points - a.points);
    const ranks = new Map<string, number>();

    let currentRank = 1;
    for (let i = 0; i < sorted.length; i++) {
        if (i > 0 && sorted[i].points < sorted[i - 1].points) {
            currentRank = i + 1;
        }
        ranks.set(sorted[i].playerId, currentRank);
    }

    return ranks;
}

export async function POST(request: Request, { params }: RouteParams) {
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
            return NextResponse.json({ error: 'Week not found' }, { status: 404 });
        }

        // Check if locked
        if (week.locked) {
            return NextResponse.json(
                { error: 'Week is locked. Cannot import scores.' },
                { status: 403 }
            );
        }

        // Parse request body
        const body: ImportData = await request.json();
        if (!body.data || typeof body.data !== 'string') {
            return NextResponse.json(
                { error: 'Missing or invalid "data" field. Expected CSV string.' },
                { status: 400 }
            );
        }

        // Parse import data
        let importedScores: { name: string; points: number }[];
        try {
            importedScores = parseImportData(body.data);
        } catch (err: any) {
            return NextResponse.json({ error: err.message }, { status: 400 });
        }

        if (importedScores.length === 0) {
            return NextResponse.json(
                { error: 'No valid score data found' },
                { status: 400 }
            );
        }

        // Get all players
        const { data: players, error: playersError } = await supabase
            .from('players')
            .select('id, dk_name, slug')
            .eq('season_year', SEASON_YEAR)
            .eq('active', true);

        if (playersError || !players) {
            return NextResponse.json({ error: 'Failed to fetch players' }, { status: 500 });
        }

        // Get all aliases
        const { data: aliases } = await supabase
            .from('aliases')
            .select('alias_name, player_id');

        // Build name lookup maps (case-insensitive)
        const playerByName = new Map<string, { id: string; dk_name: string }>();
        players.forEach(p => {
            playerByName.set(p.dk_name.toLowerCase(), { id: p.id, dk_name: p.dk_name });
        });

        const playerByAlias = new Map<string, string>();
        aliases?.forEach(a => {
            playerByAlias.set(a.alias_name.toLowerCase(), a.player_id);
        });

        // Match imported names to players
        const matchedScores = new Map<string, number>(); // playerId -> points
        const unknownNames: string[] = [];

        for (const { name, points } of importedScores) {
            const nameLower = name.toLowerCase();

            // Try exact match first
            let player = playerByName.get(nameLower);

            // Try alias if no direct match
            if (!player) {
                const aliasPlayerId = playerByAlias.get(nameLower);
                if (aliasPlayerId) {
                    const actualPlayer = players.find(p => p.id === aliasPlayerId);
                    if (actualPlayer) {
                        player = { id: actualPlayer.id, dk_name: actualPlayer.dk_name };
                    }
                }
            }

            if (player) {
                matchedScores.set(player.id, points);
            } else {
                unknownNames.push(name);
            }
        }

        // If there are unknown names, return them for mapping
        if (unknownNames.length > 0) {
            return NextResponse.json({
                needsMapping: true,
                unknownNames,
                matchedCount: matchedScores.size,
                message: `${unknownNames.length} name(s) could not be matched. Add aliases or correct the names.`,
            }, { status: 422 });
        }

        // Expand to all 45 players (missing = 0 points)
        const allScores: { playerId: string; points: number }[] = players.map(player => ({
            playerId: player.id,
            points: matchedScores.get(player.id) ?? 0,
        }));

        // Compute ranks with ties
        const ranks = computeCompetitionRanks(allScores);

        // Build week_scores records
        const weekScores = allScores.map(score => {
            const rank = ranks.get(score.playerId)!;
            const basePoints = LEAGUE_SIZE - rank + 1;
            const standingsPoints = basePoints * week.multiplier;

            return {
                week_id: week.id,
                player_id: score.playerId,
                raw_points: score.points,
                rank,
                base_points: basePoints,
                standings_points: standingsPoints,
            };
        });

        // Delete existing scores for this week (transactional overwrite)
        const { error: deleteError } = await supabase
            .from('week_scores')
            .delete()
            .eq('week_id', week.id);

        if (deleteError) {
            return NextResponse.json({ error: 'Failed to clear existing scores' }, { status: 500 });
        }

        // Insert new scores
        const { error: insertError } = await supabase
            .from('week_scores')
            .insert(weekScores);

        if (insertError) {
            return NextResponse.json({ error: insertError.message }, { status: 500 });
        }

        // Update imported_at timestamp
        const { error: updateError } = await supabase
            .from('weeks')
            .update({ imported_at: new Date().toISOString() })
            .eq('id', week.id);

        if (updateError) {
            console.error('Failed to update imported_at:', updateError);
        }

        // Return computed results
        const results = weekScores.map(ws => {
            const player = players.find(p => p.id === ws.player_id)!;
            return {
                playerName: player.dk_name,
                playerSlug: player.slug,
                rawPoints: ws.raw_points,
                rank: ws.rank,
                basePoints: ws.base_points,
                standingsPoints: ws.standings_points,
            };
        }).sort((a, b) => a.rank - b.rank);

        return NextResponse.json({
            success: true,
            weekNumber,
            multiplier: week.multiplier,
            importedCount: matchedScores.size,
            totalPlayers: LEAGUE_SIZE,
            results,
        });
    } catch (error) {
        console.error('Import error:', error);
        return NextResponse.json(
            { error: 'Failed to import scores' },
            { status: 500 }
        );
    }
}
