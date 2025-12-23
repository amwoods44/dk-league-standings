/**
 * Standings calculation utilities
 * 
 * Rules:
 * - Base Points = N - rank + 1 (where N = league size)
 * - Standings Points = Base Points × Multiplier
 * - Multiplier = 2 for weeks 19, 20, 21; otherwise 1
 * - Ties use standard competition ranking (1, 2, 2, 4)
 * - Missing player = 0 points, ranked last
 */

import {
    PLAYERS,
    WEEK_SCORES,
    LEAGUE_SIZE,
    DOUBLE_WEEKS,
    isDoubleWeek,
    getWeeksWithData,
    type Player
} from './mock';

export interface WeekResult {
    playerId: string;
    playerName: string;
    weekNumber: number;
    rawPoints: number;
    rank: number;
    basePoints: number;
    standingsPoints: number;
}

export interface PlayerStanding {
    player: Player;
    totalStandingsPoints: number;
    avgDkPoints: number;
    wins: number;
    weekResults: WeekResult[];
}

/**
 * Calculate rank with competition ranking (1, 2, 2, 4)
 * Higher points = better rank (rank 1 is best)
 */
function calculateCompetitionRanks(scores: { playerId: string; rawPoints: number }[]): Map<string, number> {
    // Sort by rawPoints descending
    const sorted = [...scores].sort((a, b) => b.rawPoints - a.rawPoints);
    const ranks = new Map<string, number>();

    let currentRank = 1;
    for (let i = 0; i < sorted.length; i++) {
        if (i > 0 && sorted[i].rawPoints < sorted[i - 1].rawPoints) {
            currentRank = i + 1;
        }
        ranks.set(sorted[i].playerId, currentRank);
    }

    return ranks;
}

/**
 * Get week results with rankings and points
 */
export function getWeekResults(weekNumber: number): WeekResult[] {
    // Get scores for this week, ensuring all players are included
    const weekScores = PLAYERS.map(player => {
        const score = WEEK_SCORES.find(
            s => s.playerId === player.slug && s.weekNumber === weekNumber
        );
        return {
            playerId: player.slug,
            playerName: player.dkName,
            rawPoints: score?.rawPoints ?? 0,
        };
    });

    // Calculate ranks
    const ranks = calculateCompetitionRanks(weekScores);

    // Calculate multiplier
    const multiplier = isDoubleWeek(weekNumber) ? 2 : 1;

    // Build results
    return weekScores.map(score => {
        const rank = ranks.get(score.playerId)!;
        const basePoints = LEAGUE_SIZE - rank + 1;
        const standingsPoints = basePoints * multiplier;

        return {
            playerId: score.playerId,
            playerName: score.playerName,
            weekNumber,
            rawPoints: score.rawPoints,
            rank,
            basePoints,
            standingsPoints,
        };
    }).sort((a, b) => a.rank - b.rank);
}

/**
 * Get all standings (leaderboard)
 */
export function getStandings(): PlayerStanding[] {
    const weeks = getWeeksWithData();

    // Collect all week results for each player
    const playerResults = new Map<string, WeekResult[]>();
    PLAYERS.forEach(p => playerResults.set(p.slug, []));

    weeks.forEach(weekNumber => {
        const results = getWeekResults(weekNumber);
        results.forEach(result => {
            playerResults.get(result.playerId)!.push(result);
        });
    });

    // Calculate standings for each player
    const standings: PlayerStanding[] = PLAYERS.map(player => {
        const weekResults = playerResults.get(player.slug)!;
        const totalStandingsPoints = weekResults.reduce((sum, r) => sum + r.standingsPoints, 0);
        const totalRawPoints = weekResults.reduce((sum, r) => sum + r.rawPoints, 0);
        const avgDkPoints = weekResults.length > 0 ? totalRawPoints / weekResults.length : 0;
        const wins = weekResults.filter(r => r.rank === 1).length;

        return {
            player,
            totalStandingsPoints,
            avgDkPoints,
            wins,
            weekResults,
        };
    });

    // Sort by total standings points descending
    return standings.sort((a, b) => b.totalStandingsPoints - a.totalStandingsPoints);
}

/**
 * Get player standing by slug
 */
export function getPlayerStanding(slug: string): PlayerStanding | undefined {
    const standings = getStandings();
    return standings.find(s => s.player.slug === slug);
}

/**
 * Get season rank for a player
 */
export function getPlayerSeasonRank(slug: string): number {
    const standings = getStandings();
    const index = standings.findIndex(s => s.player.slug === slug);
    return index === -1 ? -1 : index + 1;
}
