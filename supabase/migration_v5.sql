-- BEFORE RUNNING: execute this first and verify no unexpected values:
-- SELECT DISTINCT sector FROM briefs;

-- ================================================
-- Bharat Brief v5.0 Schema Migration
-- Run this against your live Supabase DB via SQL Editor
-- ================================================

-- 1. Add new ranking + fusion fields
ALTER TABLE briefs
  ADD COLUMN IF NOT EXISTS novelty_score int CHECK (novelty_score BETWEEN 1 AND 10),
  ADD COLUMN IF NOT EXISTS solution_gap_score int CHECK (solution_gap_score BETWEEN 1 AND 10),
  ADD COLUMN IF NOT EXISTS fused_source_count int DEFAULT 1,
  ADD COLUMN IF NOT EXISTS fused_sources jsonb DEFAULT '[]',
  ADD COLUMN IF NOT EXISTS rank_score numeric,
  ADD COLUMN IF NOT EXISTS problem_id uuid,
  ADD COLUMN IF NOT EXISTS save_count int DEFAULT 0,
  ADD COLUMN IF NOT EXISTS solver_commitment_count int DEFAULT 0;

-- 2. Make TAM optional (drop NOT NULL constraints)
ALTER TABLE briefs ALTER COLUMN tam_formula DROP NOT NULL;
ALTER TABLE briefs ALTER COLUMN tam_source DROP NOT NULL;

-- 3. Expand sector check to include legal + cyber
ALTER TABLE briefs DROP CONSTRAINT IF EXISTS briefs_sector_check;
ALTER TABLE briefs ADD CONSTRAINT briefs_sector_check CHECK (sector IN (
  'health','agri','finance','education','infra','msme',
  'climate','women','transport','water','legal','cyber'
));

-- 4. Composite ranking function
CREATE OR REPLACE FUNCTION calculate_rank_score(
  p_urgency int, p_confidence int, p_novelty int,
  p_signal_count int, p_solution_gap int
) RETURNS numeric AS $$
  SELECT (
    (p_urgency * 0.25) + (p_confidence * 0.25) + (p_novelty * 0.15) +
    (LEAST(p_signal_count, 10) * 0.20) + (p_solution_gap * 0.15)
  );
$$ LANGUAGE sql IMMUTABLE;

-- 5. Index for ranked admin review
CREATE INDEX IF NOT EXISTS briefs_rank_score_idx
  ON briefs(rank_score DESC) WHERE status = 'draft';

-- 6. Backfill rank_score for existing drafts using defaults for new columns
UPDATE briefs SET rank_score = calculate_rank_score(
  COALESCE(urgency_score, 5), COALESCE(confidence_score, 5),
  5, COALESCE(signal_count, 1), 5
) WHERE rank_score IS NULL AND status = 'draft';
