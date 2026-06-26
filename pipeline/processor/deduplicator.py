"""
Remove duplicate or near-identical briefs.
Uses title similarity (Jaccard) + sector + state matching.
"""
from supabase import create_client
from datetime import datetime, timedelta
import os

supabase = create_client(
    os.getenv('SUPABASE_URL'),
    os.getenv('SUPABASE_SERVICE_KEY')
)


def is_duplicate(brief):
    # 1. Exact slug check
    r = supabase.table('briefs').select('id').eq('slug', brief.get('slug', '')).execute()
    if r.data:
        return True

    # 2. Title similarity vs recent drafts (last 7 days)
    cutoff = (datetime.now() - timedelta(days=7)).isoformat()
    recent = supabase.table('briefs').select('id,title').eq(
        'sector', brief.get('sector', '')
    ).gte('created_at', cutoff).execute()

    title_words = set(brief.get('title', '').lower().split())

    for existing in (recent.data or []):
        existing_words = set(existing['title'].lower().split())
        if not (title_words | existing_words):
            continue
        jaccard = len(title_words & existing_words) / len(title_words | existing_words)
        if jaccard > 0.7:
            print(f"  Duplicate ({jaccard:.0%} similar): {existing['title'][:50]}")
            return True

    return False
