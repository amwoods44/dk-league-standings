-- DK League Standings Database Schema
-- Run this in Supabase SQL Editor: https://supabase.com/dashboard/project/_/sql

-- Players table
CREATE TABLE IF NOT EXISTS players (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  season_year INT NOT NULL,
  dk_name TEXT NOT NULL,
  slug TEXT NOT NULL,
  active BOOLEAN DEFAULT true,
  created_at TIMESTAMPTZ DEFAULT now(),
  UNIQUE(season_year, slug)
);

-- Weeks table
CREATE TABLE IF NOT EXISTS weeks (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  season_year INT NOT NULL,
  week_number INT NOT NULL,
  locked BOOLEAN DEFAULT false,
  imported_at TIMESTAMPTZ,
  multiplier INT NOT NULL DEFAULT 1,
  UNIQUE(season_year, week_number)
);

-- Week scores table
CREATE TABLE IF NOT EXISTS week_scores (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  week_id UUID REFERENCES weeks(id) ON DELETE CASCADE,
  player_id UUID REFERENCES players(id) ON DELETE CASCADE,
  raw_points NUMERIC NOT NULL DEFAULT 0,
  rank INT NOT NULL,
  base_points INT NOT NULL,
  standings_points INT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT now(),
  UNIQUE(week_id, player_id)
);

-- Aliases table (for name mapping during import)
CREATE TABLE IF NOT EXISTS aliases (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  alias_name TEXT UNIQUE NOT NULL,
  player_id UUID REFERENCES players(id) ON DELETE CASCADE
);

-- Indexes for performance
CREATE INDEX IF NOT EXISTS idx_players_season ON players(season_year);
CREATE INDEX IF NOT EXISTS idx_players_slug ON players(slug);
CREATE INDEX IF NOT EXISTS idx_weeks_season ON weeks(season_year);
CREATE INDEX IF NOT EXISTS idx_week_scores_week ON week_scores(week_id);
CREATE INDEX IF NOT EXISTS idx_week_scores_player ON week_scores(player_id);
CREATE INDEX IF NOT EXISTS idx_aliases_name ON aliases(alias_name);

-- Enable Row Level Security (optional but recommended)
ALTER TABLE players ENABLE ROW LEVEL SECURITY;
ALTER TABLE weeks ENABLE ROW LEVEL SECURITY;
ALTER TABLE week_scores ENABLE ROW LEVEL SECURITY;
ALTER TABLE aliases ENABLE ROW LEVEL SECURITY;

-- Allow public read access (no auth for MVP)
CREATE POLICY "Allow public read on players" ON players FOR SELECT USING (true);
CREATE POLICY "Allow public read on weeks" ON weeks FOR SELECT USING (true);
CREATE POLICY "Allow public read on week_scores" ON week_scores FOR SELECT USING (true);
CREATE POLICY "Allow public read on aliases" ON aliases FOR SELECT USING (true);

-- Allow public write access (for MVP without auth)
CREATE POLICY "Allow public insert on players" ON players FOR INSERT WITH CHECK (true);
CREATE POLICY "Allow public update on players" ON players FOR UPDATE USING (true);
CREATE POLICY "Allow public insert on weeks" ON weeks FOR INSERT WITH CHECK (true);
CREATE POLICY "Allow public update on weeks" ON weeks FOR UPDATE USING (true);
CREATE POLICY "Allow public insert on week_scores" ON week_scores FOR INSERT WITH CHECK (true);
CREATE POLICY "Allow public update on week_scores" ON week_scores FOR UPDATE USING (true);
CREATE POLICY "Allow public delete on week_scores" ON week_scores FOR DELETE USING (true);
CREATE POLICY "Allow public insert on aliases" ON aliases FOR INSERT WITH CHECK (true);
CREATE POLICY "Allow public update on aliases" ON aliases FOR UPDATE USING (true);
