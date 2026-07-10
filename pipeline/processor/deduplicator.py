"""
Deduplicator v5.1 — DB-backed deduplication using pg_trgm.

Cross-day duplicate rejection:
  For every candidate brief, run a pg_trgm similarity query against
  ALL briefs (draft + published) created in the last 14 days within
  the same sector.  If similarity(problem_statement, candidate) > 0.55
  the candidate is REJECTED entirely — not fused.  This prevents the
  same recurring story from flooding the queue across pipeline runs.

Source fusion (within a single run):
  When two NEW signals from the *current batch* describe the same
  problem (overlap > 0.70) they are merged into one brief with a
  boosted confidence / signal_count.  This is unchanged from v5.0.
"""
from supabase import create_client
from datetime import datetime, timedelta
import os

supabase = create_client(
    os.getenv('SUPABASE_URL'),
    os.getenv('SUPABASE_SERVICE_KEY')
)

# ── Enable pg_trgm once per process start ──────────────────────────────────
_trgm_enabled = False

def _ensure_trgm():
    global _trgm_enabled
    if _trgm_enabled:
        return
    try:
        supabase.rpc('run_sql', {'query': 'CREATE EXTENSION IF NOT EXISTS pg_trgm;'}).execute()
    except Exception:
        # RPC may not be available; try via raw query — fails silently if
        # the extension is already present or the user lacks superuser.
        pass
    _trgm_enabled = True


# ── Cross-day DB dedup ─────────────────────────────────────────────────────

def is_db_duplicate(brief, similarity_threshold=0.55):
    """
    Returns True if an existing brief in the last 14 days within the
    same sector has pg_trgm similarity > threshold on problem_statement.

    Falls back to Python word-overlap if the RPC call fails.
    """
    problem_statement = brief.get('problem_statement', '').strip()
    sector = brief.get('sector', '').strip()

    if not problem_statement or not sector:
        return False

    cutoff = (datetime.utcnow() - timedelta(days=14)).isoformat()

    # ── Attempt 1: pg_trgm via Supabase RPC ───────────────────────────────
    try:
        result = supabase.rpc('find_similar_briefs', {
            'p_problem_statement': problem_statement,
            'p_sector': sector,
            'p_cutoff': cutoff,
            'p_threshold': similarity_threshold,
        }).execute()

        matches = result.data or []
        if matches:
            first = matches[0]
            sim = first.get('similarity', 0)
            safe = first.get('title', '')[:60].encode('ascii', errors='replace').decode('ascii')
            print(f"  [DEDUP] DB match (pg_trgm {sim:.2f}): {safe}")
            return True
        return False

    except Exception as e:
        print(f"  [DEDUP] pg_trgm RPC failed ({e}), falling back to word-overlap")

    # ── Attempt 2: Python word-overlap fallback ────────────────────────────
    try:
        recent = supabase.table('briefs') \
            .select('id,title,problem_statement') \
            .eq('sector', sector) \
            .in_('status', ['draft', 'published']) \
            .gte('created_at', cutoff) \
            .execute()
    except Exception as e:
        print(f"  [DEDUP] fallback query error: {e}")
        return False

    stop_words = {'the', 'a', 'an', 'in', 'of', 'to', 'and', 'is', 'for',
                  'on', 'at', 'by', 'with', 'are', 'be', 'was', 'were'}

    candidate_words = set(problem_statement.lower().split()) - stop_words
    if not candidate_words:
        return False

    for row in (recent.data or []):
        existing_text = (
            (row.get('title') or '') + ' ' +
            (row.get('problem_statement') or '')
        ).lower()
        existing_words = set(existing_text.split()) - stop_words
        union = candidate_words | existing_words
        if not union:
            continue
        overlap = len(candidate_words & existing_words) / len(union)
        if overlap > similarity_threshold:
            safe = (row.get('title') or '')[:60].encode('ascii', errors='replace').decode('ascii')
            print(f"  [DEDUP] word-overlap match ({overlap:.0%}): {safe}")
            return True

    return False


# ── Within-run similarity (kept for source fusion) ────────────────────────

def check_similarity(signal, threshold=0.7):
    """
    Used only for within-batch source fusion.
    Returns (is_similar: bool, existing_brief_id: str|None).
    """
    problem_phrase = signal.get('problem_phrase', '') or signal.get('title', '')
    sector = signal.get('sector', '')

    if not problem_phrase or not sector:
        return False, None

    cutoff = (datetime.utcnow() - timedelta(days=14)).isoformat()

    try:
        recent = supabase.table('briefs') \
            .select('id,title,problem_statement') \
            .eq('sector', sector) \
            .in_('status', ['draft', 'published']) \
            .gte('created_at', cutoff) \
            .execute()
    except Exception as e:
        print(f"  [DEDUP] query error: {e}")
        return False, None

    stop_words = {'the', 'a', 'an', 'in', 'of', 'to', 'and', 'is', 'for',
                  'on', 'at', 'by', 'with', 'are', 'be', 'was', 'were'}
    phrase_words = set(problem_phrase.lower().split()) - stop_words

    if not phrase_words:
        return False, None

    for existing in (recent.data or []):
        existing_text = (
            (existing.get('title') or '') + ' ' +
            (existing.get('problem_statement') or '')
        ).lower()
        existing_words = set(existing_text.split()) - stop_words
        union = phrase_words | existing_words
        if not union:
            continue
        overlap = len(phrase_words & existing_words) / len(union)
        if overlap > threshold:
            safe = existing.get('title', '')[:50].encode('ascii', errors='replace').decode('ascii')
            print(f"  [DEDUP] fusion candidate ({overlap:.0%}): {safe}")
            return True, existing['id']

    return False, None


# ── Source fusion (unchanged from v5.0) ───────────────────────────────────

def apply_fusion(briefs):
    """
    For briefs marked with _fuse_with, merge into existing brief
    instead of creating duplicate.  Increases signal_count + confidence.
    """
    standalone = []
    fused_count = 0

    for brief in briefs:
        existing_id = brief.get('_fuse_with')
        if existing_id:
            try:
                existing = supabase.table('briefs').select('*').eq('id', existing_id).single().execute()
                if existing.data:
                    new_count = (existing.data.get('fused_source_count') or 1) + 1
                    new_confidence = min((existing.data.get('confidence_score') or 5) + 1, 10)
                    fused_sources = existing.data.get('fused_sources') or []
                    fused_sources.append({
                        'name': brief.get('source_name'),
                        'url': brief.get('source_url'),
                        'date': brief.get('source_date')
                    })

                    supabase.table('briefs').update({
                        'fused_source_count': new_count,
                        'confidence_score': new_confidence,
                        'signal_count': new_count,
                        'fused_sources': fused_sources
                    }).eq('id', existing_id).execute()

                    fused_count += 1
                    safe = existing.data.get('title', '')[:50].encode('ascii', errors='replace').decode('ascii')
                    print(f"  [FUSION] merged into: {safe} (now {new_count} sources)")
                    continue
            except Exception as e:
                print(f"  [FUSION] error: {e}")
        standalone.append(brief)

    print(f"  Source fusion: {fused_count} merged, {len(standalone)} new")
    return standalone
