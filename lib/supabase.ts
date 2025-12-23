import { createClient, SupabaseClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

// Create client only if credentials are available (prevents build errors)
export const supabase: SupabaseClient = supabaseUrl && supabaseAnonKey
  ? createClient(supabaseUrl, supabaseAnonKey)
  : (null as unknown as SupabaseClient); // Type assertion for build time

export function isSupabaseConfigured(): boolean {
  return Boolean(supabaseUrl && supabaseAnonKey && supabase);
}

// Database types
export interface DbPlayer {
  id: string;
  season_year: number;
  dk_name: string;
  slug: string;
  active: boolean;
  created_at: string;
}

export interface DbWeek {
  id: string;
  season_year: number;
  week_number: number;
  locked: boolean;
  imported_at: string | null;
  multiplier: number;
}

export interface DbWeekScore {
  id: string;
  week_id: string;
  player_id: string;
  raw_points: number;
  rank: number;
  base_points: number;
  standings_points: number;
  created_at: string;
}

export interface DbAlias {
  id: string;
  alias_name: string;
  player_id: string;
}

// Constants
export const SEASON_YEAR = 2025;
export const LEAGUE_SIZE = 45;
export const DOUBLE_WEEKS = [19, 20, 21];
