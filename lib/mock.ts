/**
 * Mock data for DK League Standings
 * 
 * Includes:
 * - 6 players with dkName and slug
 * - 3 weeks of scores (Weeks 1, 2, 19)
 * - Edge cases:
 *   - Tie in Week 1 (players 2 and 3 have same points)
 *   - Missing player in Week 2 (Player 6 has 0 points)
 *   - Week 19 is a double-points week
 */

export interface Player {
    dkName: string;
    slug: string;
}

export interface WeekScore {
    playerId: string; // slug
    weekNumber: number;
    rawPoints: number;
}

// League size (fixed for the season)
export const LEAGUE_SIZE = 6;

// Season
export const SEASON = 2025;

// Double-points weeks
export const DOUBLE_WEEKS = [19, 20, 21];

// Last updated timestamp (mocked)
export const LAST_UPDATED = '2025-12-22T14:30:00Z';

// Players
export const PLAYERS: Player[] = [
    { dkName: 'Mike Jagielski', slug: 'mikejagielski' },
    { dkName: 'Sarah Chen', slug: 'sarahchen' },
    { dkName: 'Marcus Johnson', slug: 'marcusjohnson' },
    { dkName: 'Emily Rodriguez', slug: 'emilyrodriguez' },
    { dkName: 'Jake Thompson', slug: 'jakethompson' },
    { dkName: 'Ashley Williams', slug: 'ashleywilliams' },
];

// Raw scores by week
// Week 1: Normal week with a tie (Sarah and Marcus both have 142.50)
// Week 2: Normal week, Ashley is missing (0 points)
// Week 19: Double-points week
export const WEEK_SCORES: WeekScore[] = [
    // Week 1
    { playerId: 'mikejagielski', weekNumber: 1, rawPoints: 178.45 },
    { playerId: 'sarahchen', weekNumber: 1, rawPoints: 142.50 },
    { playerId: 'marcusjohnson', weekNumber: 1, rawPoints: 142.50 }, // Tie with Sarah
    { playerId: 'emilyrodriguez', weekNumber: 1, rawPoints: 135.20 },
    { playerId: 'jakethompson', weekNumber: 1, rawPoints: 121.85 },
    { playerId: 'ashleywilliams', weekNumber: 1, rawPoints: 98.30 },

    // Week 2
    { playerId: 'mikejagielski', weekNumber: 2, rawPoints: 156.80 },
    { playerId: 'sarahchen', weekNumber: 2, rawPoints: 189.25 },
    { playerId: 'marcusjohnson', weekNumber: 2, rawPoints: 145.60 },
    { playerId: 'emilyrodriguez', weekNumber: 2, rawPoints: 167.90 },
    { playerId: 'jakethompson', weekNumber: 2, rawPoints: 112.45 },
    { playerId: 'ashleywilliams', weekNumber: 2, rawPoints: 0 }, // Missing player

    // Week 19 (Double Points)
    { playerId: 'mikejagielski', weekNumber: 19, rawPoints: 201.35 },
    { playerId: 'sarahchen', weekNumber: 19, rawPoints: 175.80 },
    { playerId: 'marcusjohnson', weekNumber: 19, rawPoints: 188.45 },
    { playerId: 'emilyrodriguez', weekNumber: 19, rawPoints: 156.20 },
    { playerId: 'jakethompson', weekNumber: 19, rawPoints: 143.75 },
    { playerId: 'ashleywilliams', weekNumber: 19, rawPoints: 162.90 },
];

// Get all weeks that have data
export function getWeeksWithData(): number[] {
    const weeks = new Set(WEEK_SCORES.map(s => s.weekNumber));
    return Array.from(weeks).sort((a, b) => a - b);
}

// Check if a week is a double-points week
export function isDoubleWeek(weekNumber: number): boolean {
    return DOUBLE_WEEKS.includes(weekNumber);
}

// Get player by slug
export function getPlayerBySlug(slug: string): Player | undefined {
    return PLAYERS.find(p => p.slug === slug);
}
