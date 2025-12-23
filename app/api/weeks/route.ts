import { NextResponse } from 'next/server';
import { supabase, SEASON_YEAR } from '@/lib/supabase';

export async function GET() {
    try {
        const { data: weeks, error } = await supabase
            .from('weeks')
            .select('week_number, locked, imported_at, multiplier')
            .eq('season_year', SEASON_YEAR)
            .order('week_number', { ascending: true });

        if (error) {
            return NextResponse.json({ error: error.message }, { status: 500 });
        }

        const formattedWeeks = (weeks || []).map(week => ({
            weekNumber: week.week_number,
            locked: week.locked,
            importedAt: week.imported_at,
            multiplier: week.multiplier,
            isDouble: week.multiplier === 2,
            hasData: week.imported_at !== null,
        }));

        return NextResponse.json({ weeks: formattedWeeks });
    } catch (error) {
        console.error('Weeks list error:', error);
        return NextResponse.json(
            { error: 'Failed to fetch weeks' },
            { status: 500 }
        );
    }
}
