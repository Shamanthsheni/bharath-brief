"""
URL Cache — track which URLs have been processed to avoid
re-scraping and re-sending to Gemini on subsequent pipeline runs.
Uses a simple JSON file for v1. Could move to Supabase later.
"""
import json
import os
from datetime import datetime

CACHE_FILE = os.path.join(os.path.dirname(__file__), '.url_cache.json')
MAX_CACHE_SIZE = 5000  # Rotate old entries after this many


def _load_cache():
    if not os.path.exists(CACHE_FILE):
        return {}
    try:
        with open(CACHE_FILE, 'r', encoding='utf-8') as f:
            return json.load(f)
    except (json.JSONDecodeError, IOError):
        return {}


def _save_cache(cache):
    # Rotate if too large — keep most recent entries
    if len(cache) > MAX_CACHE_SIZE:
        sorted_entries = sorted(cache.items(), key=lambda x: x[1].get('seen_at', ''), reverse=True)
        cache = dict(sorted_entries[:MAX_CACHE_SIZE // 2])

    try:
        with open(CACHE_FILE, 'w', encoding='utf-8') as f:
            json.dump(cache, f, indent=2, ensure_ascii=False)
    except IOError as e:
        print(f"  URL cache write error: {e}")


def is_seen(url):
    """Check if a URL has already been processed."""
    if not url:
        return False
    cache = _load_cache()
    return url in cache


def mark_seen(url, source_name=''):
    """Mark a URL as processed."""
    if not url:
        return
    cache = _load_cache()
    cache[url] = {
        'source_name': source_name,
        'seen_at': datetime.now().isoformat()
    }
    _save_cache(cache)


def mark_batch_seen(articles):
    """Mark a batch of articles as seen (single file write)."""
    cache = _load_cache()
    for a in articles:
        url = a.get('source_url', '')
        if url:
            cache[url] = {
                'source_name': a.get('source_name', ''),
                'seen_at': datetime.now().isoformat()
            }
    _save_cache(cache)


def get_new_articles(articles):
    """Filter a list of articles to only those not yet seen, and mark them."""
    cache = _load_cache()
    new = []
    for a in articles:
        url = a.get('source_url', '')
        if url and url not in cache:
            new.append(a)
            cache[url] = {
                'source_name': a.get('source_name', ''),
                'seen_at': datetime.now().isoformat()
            }
    _save_cache(cache)
    print(f"  URL cache: {len(new)} new / {len(articles)} total ({len(articles) - len(new)} already seen)")
    return new
