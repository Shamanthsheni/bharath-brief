"""
Layer 2: AI Extraction
Pulls structured entities from raw article text.
Uses gemini-3.1-flash-lite — 500 RPD on free tier, only viable option.
This is NOT validation yet — just entity extraction.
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
EXTRACT_MODEL = 'gemini-3.1-flash-lite'

from .gemini_retry import call_with_retry

EXTRACTION_PROMPT = """Extract structured entities from this article. Return ONLY JSON.

ARTICLE:
Source: {source_name}
Title: {title}
Text: {text}

{{
  "mentions_problem": true/false,
  "problem_phrase": "short phrase describing what's wrong, or null",
  "locations_mentioned": ["state/district names found"],
  "stakeholders_mentioned": ["groups of people affected or involved"],
  "organizations_mentioned": ["govt bodies, companies, NGOs mentioned"],
  "numbers_mentioned": ["any statistics or counts found in the text"]
}}

If this article does not describe any kind of problem, set mentions_problem=false
and leave other fields as empty arrays / null.
"""


def extract_entities(article, debug_raw=False):
    try:
        prompt = EXTRACTION_PROMPT.format(
            source_name=article.get('source_name', ''),
            title=article.get('title', ''),
            text=article.get('text', '')[:2000]
        )
        response = call_with_retry(_client, EXTRACT_MODEL, prompt, layer_name='L2')
        raw_text = response.text
        if debug_raw:
            print(f"  L2 RAW RESPONSE: {repr(raw_text[:500])}")
        text = clean_json(raw_text)
        result = json.loads(text)

        if not result.get('mentions_problem'):
            return None

        article.update(result)
        return article
    except RuntimeError:
        raise  # Quota guard — let run_extraction handle it
    except Exception as e:
        print(f"  L2 ERROR on article '{article.get('title', '')[:50]}': {repr(e)}")
        return None


def clean_json(text):
    text = text.strip()
    if '```' in text:
        parts = text.split('```')
        for p in parts:
            p = p.strip()
            if p.startswith('json'):
                return p[4:].strip()
            elif p.startswith('{'):
                return p
    return text


def run_extraction(articles):
    extracted = []
    for i, a in enumerate(articles):
        if i > 0 and i % 50 == 0:
            time.sleep(15)
        safe_title = a.get('title', '')[:50].encode('ascii', errors='replace').decode('ascii')
        print(f"  L2 extracting {i+1}/{len(articles)}: {safe_title}")
        debug_raw = (i < 5)  # Print raw response for first 5 articles
        try:
            result = extract_entities(a, debug_raw=debug_raw)
        except RuntimeError as e:
            print(f"  L2 STOPPED: {e}")
            break  # Quota hit — stop looping, return what we have
        if result:
            extracted.append(result)
        time.sleep(2.5)  # ~24 calls/min, under 30 RPM Flash-Lite limit
    print(f"  Layer 2 Extraction: {len(extracted)}/{len(articles)} mention problems")
    return extracted
