"""
Deduplicator v5.0 — implements SOURCE FUSION, not just rejection.

When a similar problem is found, we merge sources and boost confidence
rather than simply discarding the duplicate. This is a key competitive
advantage: the same underlying reality reported by 4 different sources
becomes ONE brief with confidence boosted by corroboration.
"""
from supabase import create_client
from datetime import datetime, timedelta
import os

supabase = create_client(
    os.getenv('SUPABASE_URL'),
    os.getenv('SUPABASE_SERVICE_KEY')
)


def check_similarity(signal, threshold=0.7):
    """
    Returns (is_similar: bool, existing_brief_id: str|None)
    Uses title + problem_phrase word overlap as a fast proxy.
    Production version should use pgvector embeddings.
    """
    problem_phrase = signal.get('problem_phrase', '') or signal.get('title', '')
    sector = signal.get('sector', '')

    if not problem_phrase or not sector:
        return False, None

    try:
        recent = supabase.table('briefs').select('id,title,problem_statement').eq(
            'sector', sector
        ).in_('status', ['draft', 'published']).execute()
    except Exception as e:
        print(f"  Dedup query error: {e}")
        return False, None

    phrase_words = set(problem_phrase.lower().split())
    # Remove very common words that inflate similarity
    stop_words = {'the', 'a', 'an', 'in', 'of', 'to', 'and', 'is', 'for', 'on', 'at', 'by', 'with'}
    phrase_words -= stop_words

    if not phrase_words:
        return False, None

    for existing in (recent.data or []):
        existing_text = (existing.get('title', '') + ' ' + (existing.get('problem_statement', '') or '')).lower()
        existing_words = set(existing_text.split()) - stop_words
        if not (phrase_words | existing_words):
            continue
        overlap = len(phrase_words & existing_words) / len(phrase_words | existing_words)
        if overlap > threshold:
            safe_title = existing['title'][:50].encode('ascii', errors='replace').decode('ascii')
            print(f"  Duplicate ({overlap:.0%} similar): {safe_title}")
            return True, existing['id']

    return False, None


def apply_fusion(briefs):
    """
    For briefs marked with _fuse_with, merge into existing brief
    instead of creating duplicate. Increases signal_count + confidence.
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
                    safe_title = existing.data.get('title', '')[:50].encode('ascii', errors='replace').decode('ascii')
                    print(f"  Fused into existing: {safe_title} (now {new_count} sources)")
                    continue
            except Exception as e:
                print(f"  Fusion error: {e}")
        standalone.append(brief)

    print(f"  Source fusion: {fused_count} merged into existing briefs, {len(standalone)} new")
    return standalone
