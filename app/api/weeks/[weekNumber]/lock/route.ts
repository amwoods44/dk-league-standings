import { NextResponse } from 'next/server';
import { supabase, SEASON_YEAR } from '@/lib/supabase';

interface RouteParams {
    params: Promise<{ weekNumber: string }>;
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
            .select('id, locked')
            .eq('season_year', SEASON_YEAR)
            .eq('week_number', weekNumber)
            .single();

        if (weekError || !week) {
            return NextResponse.json({ error: 'Week not found' }, { status: 404 });
        }

        if (week.locked) {
            return NextResponse.json({
                success: true,
                message: 'Week was already locked',
                weekNumber,
                locked: true,
            });
        }

        // Lock the week
        const { error: updateError } = await supabase
            .from('weeks')
            .update({ locked: true })
            .eq('id', week.id);

        if (updateError) {
            return NextResponse.json({ error: 'Failed to lock week' }, { status: 500 });
        }

        return NextResponse.json({
            success: true,
            message: `Week ${weekNumber} has been locked`,
            weekNumber,
            locked: true,
        });
    } catch (error) {
        console.error('Lock error:', error);
        return NextResponse.json(
            { error: 'Failed to lock week' },
            { status: 500 }
        );
    }
}
