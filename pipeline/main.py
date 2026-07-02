#!/usr/bin/env python3
"""
Bharat Brief Pipeline v5.1 — 7-Layer Architecture + Pre-Filter
Runs daily at 5am IST via GitHub Actions

Layer 1:   Passive Scanner (sources)
Layer 1.5: Deterministic Pre-Filter (keyword scoring, zero API calls)
Layer 2:   AI Extraction (entity extraction — 2.0-Flash-Lite)
Layer 3:   AI Validation (real? solvable? — 2.0-Flash-Lite)
Layer 4:   AI Enrichment (full brief generation — 2.5-Flash)
Layer 5:   AI Ranking (5-dimension scoring — 2.0-Flash-Lite)
Layer 6:   Admin Review (human, via web dashboard)
Layer 7:   Published Brief (after approval)
"""
import os
import sys
import io
import time
from datetime import datetime
from dotenv import load_dotenv

load_dotenv()

# Fix Windows cp1252 encoding
if sys.stdout.encoding and sys.stdout.encoding.lower() != 'utf-8':
    sys.stdout = io.TextIOWrapper(sys.stdout.buffer, encoding='utf-8', errors='replace')

from sources.google_news import scrape_google_news
from sources.gdelt import scrape_gdelt, scrape_gdelt_themes
from sources.reddit_public import scrape_reddit_public
from sources.rss_feeds import scrape_rss_feeds
from sources.govt_portals import scrape_govt_sources

from processor.layer2_extraction import run_extraction
from processor.layer3_validation import run_validation
from processor.layer4_enrichment import run_enrichment
from processor.layer5_ranking import run_ranking
from processor.deduplicator import apply_fusion
from processor.prefilter import run_prefilter
from processor.quota_guard import print_summary as print_quota_summary

from uploader import upload_brief
from url_cache import get_new_articles
from notifier import send_alert


def log(msg):
    print(f"[{datetime.now().strftime('%H:%M:%S')}] {msg}")
    sys.stdout.flush()


def run():
    start = time.time()

    log("=" * 55)
    log("  BHARAT BRIEF — 7-LAYER PIPELINE v5.0")
    log("=" * 55)

    # ── LAYER 1: Passive Scanner ──
    log("LAYER 1: Passive scanning...")
    raw = []
    for fn, name in [
        (scrape_google_news, "Google News"),
        (scrape_gdelt, "GDELT"),
        (scrape_gdelt_themes, "GDELT Themes"),
        (scrape_reddit_public, "Reddit Public"),
        (scrape_rss_feeds, "RSS Feeds"),
        (scrape_govt_sources, "Government"),
    ]:
        try:
            r = fn()
            raw.extend(r)
            log(f"  {name}: {len(r)}")
        except Exception as e:
            log(f"  {name} ERROR: {e}")

    log(f"Layer 1 complete: {len(raw)} collected")

    # Deduplicate against URL cache (skip already-processed articles)
    new_articles = get_new_articles(raw)
    log(f"After URL cache: {len(new_articles)} new articles to process")

    if len(new_articles) == 0:
        log("No new articles. Exiting.")
        send_alert("Pipeline: 0 new articles today. All URLs already seen.")
        return

    # ── LAYER 1.5: Deterministic Pre-Filter (zero API calls) ──
    log("LAYER 1.5: Keyword pre-filter (no API calls)...")
    filtered = run_prefilter(new_articles, max_articles=100)
    log(f"Layer 1.5 complete: {len(filtered)} articles pass keyword filter")

    if len(filtered) == 0:
        log("No articles passed keyword pre-filter. Exiting.")
        return

    # ── Buffer before API-heavy layers ──
    log("Waiting 180s before Layer 2...")
    time.sleep(180)

    # ── LAYER 2: AI Extraction ──
    log("LAYER 2: AI Extraction (2.0-Flash-Lite)...")
    extracted = run_extraction(filtered)
    log(f"Layer 2 complete: {len(extracted)} articles mention problems")

    if len(extracted) == 0:
        log("No problem signals extracted. Exiting.")
        return

    log("Waiting 180s before Layer 3...")
    time.sleep(180)

    # ── LAYER 3: AI Validation ──
    log("LAYER 3: AI Validation (2.0-Flash-Lite)...")
    validated = run_validation(extracted)
    log(f"Layer 3 complete: {len(validated)} validated (real + solvable)")

    if len(validated) == 0:
        log("No signals passed validation. Exiting.")
        send_alert(f"Pipeline: {len(new_articles)} articles -> {len(extracted)} extracted -> 0 validated. Check prompts.")
        return

    log("Waiting 180s before Layer 4...")
    time.sleep(180)

    # ── LAYER 4: AI Enrichment ──
    log("LAYER 4: AI Enrichment (2.5-Flash — quality model)...")
    enriched = run_enrichment(validated)
    log(f"Layer 4 complete: {len(enriched)} briefs enriched")

    if len(enriched) == 0:
        log("No briefs generated. Exiting.")
        return

    log("Waiting 180s before Layer 5...")
    time.sleep(180)

    # ── LAYER 5: AI Ranking ──
    log("LAYER 5: AI Ranking (2.0-Flash-Lite — THE MOAT)...")
    top_briefs = run_ranking(enriched, top_n=30)
    log(f"Layer 5 complete: top {len(top_briefs)} briefs selected for admin review")

    # ── Source Fusion ──
    log("Applying source fusion...")
    standalone = apply_fusion(top_briefs)

    # ── Upload to Supabase as drafts (awaiting Layer 6: Admin Review) ──
    log(f"Uploading {len(standalone)} drafts to Supabase...")
    uploaded = 0
    for brief in standalone:
        if upload_brief(brief):
            uploaded += 1

    # ── Summary ──
    duration = int(time.time() - start)

    log("=" * 55)
    log(f"  PIPELINE COMPLETE in {duration}s")
    log(f"  Collected:   {len(raw)}")
    log(f"  New:         {len(new_articles)}")
    log(f"  Pre-filter:  {len(filtered)}")
    log(f"  Extracted:   {len(extracted)}")
    log(f"  Validated:   {len(validated)}")
    log(f"  Enriched:    {len(enriched)}")
    log(f"  Ranked top:  {len(top_briefs)}")
    log(f"  Fused:       {len(top_briefs) - len(standalone)}")
    log(f"  Uploaded:    {uploaded} drafts ready for Layer 6 review")
    print_quota_summary()
    log("=" * 55)

    # Send summary notification
    if uploaded < 5:
        send_alert(
            f"⚠️ Bharat Brief: only {uploaded} briefs today.\n"
            f"Collected: {len(raw)} | Extracted: {len(extracted)} | "
            f"Validated: {len(validated)} | Ranked: {len(top_briefs)}\n"
            f"Duration: {duration}s"
        )
    else:
        send_alert(
            f"✅ Bharat Brief: {uploaded} ranked briefs ready for review.\n"
            f"Pipeline: {len(raw)} → {len(extracted)} → {len(validated)} → {len(enriched)} → top {len(top_briefs)} → {uploaded} uploaded\n"
            f"Duration: {duration}s"
        )


if __name__ == '__main__':
    run()
