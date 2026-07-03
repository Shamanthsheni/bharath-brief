"""
Layer 5: AI Ranking — THE MOAT

Scores every enriched brief on five dimensions and computes a
composite rank_score. Only the TOP 30 reach the admin review queue.

This is the layer that determines whether Bharat Brief is genuinely
useful or just noisy. Anyone can build a scraper. Very few can build
a ranking system that consistently surfaces what matters.
"""
import sys
import io
from google import genai
import json
import os
import time

# Fix Windows cp1252 encoding
if sys.stdout.encoding and sys.stdout.encoding.lower() != 'utf-8':
    sys.stdout = io.TextIOWrapper(sys.stdout.buffer, encoding='utf-8', errors='replace')

_client = genai.Client(api_key=os.getenv('GEMINI_API_KEY'))
RANK_MODEL = 'gemini-2.0-flash-lite'

from .gemini_retry import call_with_retry

RANKING_PROMPT = """Score this problem brief on four dimensions for ranking purposes.

BRIEF:
Title: {title}
Problem: {problem_statement}
Sector: {sector}
Affected: {affected_who}
Existing attempts: {existing_attempts}
Severity indicator: {severity}

Return ONLY valid JSON:
{{
  "urgency_score": 1-10,
  "confidence_score": 1-10,
  "novelty_score": 1-10,
  "solution_gap_score": 1-10
}}

SCORING GUIDE:
urgency_score     — how time-critical is this right now? (10 = lives at risk today)
confidence_score  — how certain is this real and well-evidenced? (10 = govt data confirms)
novelty_score     — 10 = barely discussed before, 1 = well-known chronic issue
solution_gap_score — 10 = no good solutions exist, 1 = well-served by existing tools
"""


def score_brief(brief):
    try:
        prompt = RANKING_PROMPT.format(
            title=brief.get('title', ''),
            problem_statement=brief.get('problem_statement', ''),
            sector=brief.get('sector', ''),
            affected_who=brief.get('affected_who', ''),
            existing_attempts=brief.get('existing_attempts', ''),
            severity=brief.get('severity_indicator', '')
        )
        response = call_with_retry(_client, RANK_MODEL, prompt, layer_name='L5')
        text = response.text.strip()
        if '```' in text:
            for p in text.split('```'):
                p = p.strip()
                if p.startswith('json'):
                    text = p[4:].strip()
                    break
                elif p.startswith('{'):
                    text = p
                    break

        scores = json.loads(text)

        # Clamp all scores to 1-10
        for key in ['urgency_score', 'confidence_score', 'novelty_score', 'solution_gap_score']:
            val = scores.get(key, 5)
            scores[key] = max(1, min(10, int(val)))

        brief.update(scores)
        return brief
    except RuntimeError:
        raise  # Quota guard — let run_ranking handle it
    except Exception as e:
        print(f"  L5 ERROR on brief '{brief.get('title', '')[:50]}': {repr(e)}")
        # Default scores if ranking fails — don't drop the brief
        brief.update({
            'urgency_score': 5, 'confidence_score': 5,
            'novelty_score': 5, 'solution_gap_score': 5
        })
        return brief


def compute_rank_score(brief, signal_count=1):
    """Composite score — same formula as the SQL function."""
    return round(
        (brief.get('urgency_score', 5) * 0.25) +
        (brief.get('confidence_score', 5) * 0.25) +
        (brief.get('novelty_score', 5) * 0.15) +
        (min(signal_count, 10) * 0.20) +
        (brief.get('solution_gap_score', 5) * 0.15),
        2
    )


def run_ranking(briefs, top_n=30):
    """Score all briefs, return only the top N by rank_score."""
    scored = []
    for i, b in enumerate(briefs):
        safe_title = b.get('title', '')[:50].encode('ascii', errors='replace').decode('ascii')
        print(f"  L5 ranking {i+1}/{len(briefs)}: {safe_title}")
        try:
            scored.append(score_brief(b))
        except RuntimeError as e:
            print(f"  L5 STOPPED: {e}")
            break  # Quota hit — rank what we have
        time.sleep(2.5)  # ~24 calls/min, under 30 RPM Flash-Lite limit

    for b in scored:
        signal_count = b.get('fused_source_count', 1)
        b['rank_score'] = compute_rank_score(b, signal_count)

    ranked = sorted(scored, key=lambda b: b['rank_score'], reverse=True)
    top = ranked[:top_n]

    print(f"  Layer 5 Ranking: {len(scored)} scored, top {len(top)} selected")
    if top:
        print(f"  Score range: {top[-1]['rank_score']} to {top[0]['rank_score']}")
    return top
