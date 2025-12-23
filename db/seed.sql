-- Seed data for DK League Standings 2025 Season
-- Run this AFTER schema.sql in Supabase SQL Editor

-- Seed 45 players for 2025 season (idempotent using ON CONFLICT)
INSERT INTO players (season_year, dk_name, slug) VALUES
  (2025, 'bpbeland', 'bpbeland'),
  (2025, 'shotdude', 'shotdude'),
  (2025, 'mikeyp72', 'mikeyp72'),
  (2025, 'Jfeucht', 'jfeucht'),
  (2025, 'JP1778', 'jp1778'),
  (2025, 'simps43', 'simps43'),
  (2025, 'kempkal', 'kempkal'),
  (2025, 'Montana2799', 'montana2799'),
  (2025, 'mikejagielski', 'mikejagielski'),
  (2025, 'charlieklumb21', 'charlieklumb21'),
  (2025, 'chadcegelski', 'chadcegelski'),
  (2025, 'jamesjag3200', 'jamesjag3200'),
  (2025, 'wigsdarts', 'wigsdarts'),
  (2025, 'amwoods44', 'amwoods44'),
  (2025, 'MailmanGus', 'mailmangus'),
  (2025, 'JayB03GetAtMe', 'jayb03getatme'),
  (2025, 'nerat24', 'nerat24'),
  (2025, 'slippery007', 'slippery007'),
  (2025, 'garcbomber44', 'garcbomber44'),
  (2025, 'busch2408', 'busch2408'),
  (2025, 'jet00', 'jet00'),
  (2025, 'BERRYCOBB', 'berrycobb'),
  (2025, 'woodsr5', 'woodsr5'),
  (2025, 'bjaco', 'bjaco'),
  (2025, 'PITLAR', 'pitlar'),
  (2025, 'Biehlv2', 'biehlv2'),
  (2025, 'Waupaca1', 'waupaca1'),
  (2025, 'Minx24', 'minx24'),
  (2025, 'BGFT99', 'bgft99'),
  (2025, 'Lucaslabarbera', 'lucaslabarbera'),
  (2025, 'Clint480B', 'clint480b'),
  (2025, 'gwal20', 'gwal20'),
  (2025, 'Arches10882', 'arches10882'),
  (2025, 'mrkowalski53', 'mrkowalski53'),
  (2025, 'FantasyMaul', 'fantasymaul'),
  (2025, 'Brooktrout1971', 'brooktrout1971'),
  (2025, 'thunderdee', 'thunderdee'),
  (2025, 'Toddyg22', 'toddyg22'),
  (2025, 'KINDASKETCHY', 'kindasketchy'),
  (2025, 'hintzburger', 'hintzburger'),
  (2025, 'mr.button', 'mrbutton'),
  (2025, 'wagnergolf9', 'wagnergolf9'),
  (2025, 'jposephny1', 'jposephny1'),
  (2025, 'amb56', 'amb56'),
  (2025, 'Vanfavre', 'vanfavre')
ON CONFLICT (season_year, slug) DO NOTHING;

-- Seed weeks 1-21 for 2025 season
-- Weeks 1-18: multiplier = 1
-- Weeks 19-21: multiplier = 2 (playoffs)
INSERT INTO weeks (season_year, week_number, multiplier) VALUES
  (2025, 1, 1),
  (2025, 2, 1),
  (2025, 3, 1),
  (2025, 4, 1),
  (2025, 5, 1),
  (2025, 6, 1),
  (2025, 7, 1),
  (2025, 8, 1),
  (2025, 9, 1),
  (2025, 10, 1),
  (2025, 11, 1),
  (2025, 12, 1),
  (2025, 13, 1),
  (2025, 14, 1),
  (2025, 15, 1),
  (2025, 16, 1),
  (2025, 17, 1),
  (2025, 18, 1),
  (2025, 19, 2),
  (2025, 20, 2),
  (2025, 21, 2)
ON CONFLICT (season_year, week_number) DO NOTHING;

-- Verify seeding
SELECT 'Players seeded:' as info, COUNT(*) as count FROM players WHERE season_year = 2025;
SELECT 'Weeks seeded:' as info, COUNT(*) as count FROM weeks WHERE season_year = 2025;
