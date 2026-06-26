#!/usr/bin/env python3
"""
Bharat Brief Daily Pipeline
5am IST via GitHub Actions
Goal: 100+ signals → 20-30 filtered → 25 unique drafts uploaded
"""
import os
import sys
import time
from datetime import datetime
from dotenv import load_dotenv

load_dotenv()

from sources.google_news import scrape_google_news
from sources.gdelt import scrape_gdelt, scrape_gdelt_themes
from sources.reddit_public import scrape_reddit_public
from sources.rss_feeds import scrape_rss_feeds
from sources.govt_portals import scrape_govt_sources
from processor.gemini_filter import filter_signals
from processor.brief_generator import generate_brief
from processor.deduplicator import is_duplicate
from uploader import upload_brief
from notifier import send_alert


def log(msg):
    print(f"[{datetime.now().strftime('%H:%M:%S')}] {msg}")


def run():
    start = time.time()
    stats = dict(collected=0, filtered=0, generated=0, dupes=0, uploaded=0)
    errors = []

    log("=== BHARAT BRIEF PIPELINE START ===")

    # Step 1: Collect
    log("Step 1: Collecting signals...")
    signals = []
    for fn, name in [
        (scrape_google_news, "Google News"),
        (scrape_gdelt, "GDELT"),
        (scrape_gdelt_themes, "GDELT Themes"),
        (scrape_reddit_public, "Reddit Public"),
        (scrape_rss_feeds, "RSS Feeds"),
        (scrape_govt_sources, "Government"),
    ]:
        try:
            s = fn()
            signals.extend(s)
            log(f"  {name}: {len(s)}")
        except Exception as e:
            log(f"  {name} ERROR: {e}")
            errors.append(f"{name}: {str(e)}")

    stats['collected'] = len(signals)
    log(f"Total collected: {len(signals)}")

    if len(signals) == 0:
        log("No signals collected. Exiting.")
        send_alert("⚠️ Pipeline collected 0 signals. Check sources.")
        return

    # Step 2: Filter
    log("Step 2: Gemini scoring (7+ threshold)...")
    quality = filter_signals(signals, min_score=7)
    stats['filtered'] = len(quality)
    log(f"Quality signals: {len(quality)}")

    # Step 3: Generate
    log("Step 3: Generating briefs...")
    briefs = []
    for sig in quality:
        b = generate_brief(sig)
        if b:
            briefs.append(b)
            stats['generated'] += 1
            log(f"  + {b['title'][:60]}")

    # Step 4: Deduplicate
    log("Step 4: Deduplicating...")
    unique = []
    for b in briefs:
        if is_duplicate(b):
            stats['dupes'] += 1
        else:
            unique.append(b)
    log(f"Unique briefs: {len(unique)} ({stats['dupes']} removed)")

    # Step 5: Upload
    log("Step 5: Uploading drafts...")
    for b in unique:
        if upload_brief(b):
            stats['uploaded'] += 1

    duration = int(time.time() - start)
    log(f"=== DONE in {duration}s ===")
    log(f"  Collected: {stats['collected']}")
    log(f"  Filtered:  {stats['filtered']}")
    log(f"  Generated: {stats['generated']}")
    log(f"  Dupes:     {stats['dupes']}")
    log(f"  Uploaded:  {stats['uploaded']} drafts ready")

    # Send summary alert
    if errors:
        send_alert(
            f"Pipeline completed with errors:\n"
            + "\n".join(f"• {e}" for e in errors)
            + f"\n\nUploaded: {stats['uploaded']} drafts"
        )


if __name__ == '__main__':
    run()
