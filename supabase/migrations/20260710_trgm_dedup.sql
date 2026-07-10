-- Migration: add pg_trgm deduplication support (run once in Supabase SQL Editor)
-- v5.1 — 2026-07-10

-- 1. Enable pg_trgm extension
CREATE EXTENSION IF NOT EXISTS pg_trgm;

-- 2. GIN index on problem_statement for fast similarity searches
CREATE INDEX IF NOT EXISTS briefs_problem_trgm_idx
  ON briefs USING gin (problem_statement gin_trgm_ops);

-- 3. RPC used by deduplicator.is_db_duplicate()
--    Returns all briefs in the last p_window_days days in the same sector
--    whose problem_statement has pg_trgm similarity > p_threshold.
CREATE OR REPLACE FUNCTION find_similar_briefs(
  p_problem_statement text,
  p_sector            text,
  p_cutoff            timestamptz,
  p_threshold         float DEFAULT 0.55
)
RETURNS TABLE (
  id          uuid,
  title       text,
  similarity  float
)
LANGUAGE sql STABLE
AS $$
  SELECT
    b.id,
    b.title,
    similarity(b.problem_statement, p_problem_statement) AS similarity
  FROM briefs b
  WHERE
    b.sector    = p_sector
    AND b.status IN ('draft', 'published')
    AND b.created_at >= p_cutoff
    AND similarity(b.problem_statement, p_problem_statement) > p_threshold
  ORDER BY similarity DESC
  LIMIT 5;
$$;
