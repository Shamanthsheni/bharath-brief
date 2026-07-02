#!/usr/bin/env python3
"""
Quick local diagnostic: runs Layer 2 extraction on 5 hard-coded sample articles
using the new google-genai SDK, and prints the raw Gemini response before JSON parsing.

Run from pipeline/ directory:
    python run_local_test.py
"""
import os, sys, json
from dotenv import load_dotenv
load_dotenv()

# Ensure processor imports work as a package
sys.path.insert(0, os.path.dirname(__file__))

from google import genai

API_KEY = os.getenv('GEMINI_API_KEY')
if not API_KEY:
    print("ERROR: GEMINI_API_KEY not set in .env")
    sys.exit(1)

TEST_ARTICLES = [
    {
        "title": "Staff shortage at Telangana PHCs",
        "source_name": "The Hindu",
        "text": "Primary health centres across Telangana face severe staff shortage with 40% positions vacant. Doctors, nurses and paramedical staff posts remain unfilled for years causing patients to travel 30 km to district hospitals.",
    },
    {
        "title": "India Records 65.7 Lakh School Dropouts",
        "source_name": "Indian Express",
        "text": "The education ministry data shows 65.7 lakh students dropped out of schools in 2024-25. The highest dropout rates are in Rajasthan, Uttar Pradesh and Bihar. Girls from lower income families account for nearly 60% of dropouts.",
    },
    {
        "title": "Water crisis in Madhya Pradesh village forces women to walk 5km",
        "source_name": "NDTV",
        "text": "Women in Bundelkhand villages walk 5 kilometres daily to fetch drinking water as handpumps remain non-functional for over two years. The Jal Jeevan Mission pipes are laid but no water flows due to an incomplete pump house.",
    },
    {
        "title": "MSME credit gap in Bihar affects 2 lakh small businesses",
        "source_name": "Business Standard",
        "text": "Small businesses in Bihar struggle to access formal credit from banks. A SIDBI report estimates a Rs 12,000 crore credit gap in Bihar's MSME sector. Most micro-enterprises rely on informal moneylenders at 36% annual interest.",
    },
    {
        "title": "Farmer suicides rise in Vidarbha cotton belt",
        "source_name": "The Wire",
        "text": "Cotton farmers in Maharashtra Vidarbha region face mounting debt and crop failures due to pink bollworm infestation. 312 farmer suicides were recorded in the first half of 2025, a 28% rise over the same period last year.",
    },
]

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

MODEL = 'gemini-2.5-flash-lite'

print("=" * 60)
print(f"  SDK: google-genai (new)")
print(f"  Model: {MODEL}")
print("=" * 60)

client = genai.Client(api_key=API_KEY)

passed = 0
for i, article in enumerate(TEST_ARTICLES):
    print(f"\n[Article {i+1}] {article['title']}")
    prompt = EXTRACTION_PROMPT.format(
        source_name=article['source_name'],
        title=article['title'],
        text=article['text'],
    )
    try:
        response = client.models.generate_content(model=MODEL, contents=prompt)
        raw = response.text
        print(f"  RAW ({len(raw)} chars): {repr(raw[:400])}")

        # Try parsing
        cleaned = raw.strip()
        if '```' in cleaned:
            for p in cleaned.split('```'):
                p = p.strip()
                if p.startswith('json'):
                    cleaned = p[4:].strip()
                    break
                elif p.startswith('{'):
                    cleaned = p
                    break

        parsed = json.loads(cleaned)
        mp = parsed.get('mentions_problem')
        print(f"  PARSED OK — mentions_problem={mp}, problem_phrase={repr(parsed.get('problem_phrase', '')[:60])}")
        if mp:
            passed += 1

    except json.JSONDecodeError as e:
        print(f"  JSON PARSE ERROR: {e}")
        print(f"  Cleaned text was: {repr(cleaned[:300])}")
    except Exception as e:
        print(f"  API ERROR: {type(e).__name__}: {e}")

print()
print("=" * 60)
print(f"  RESULT: {passed}/{len(TEST_ARTICLES)} articles flagged as mentions_problem=true")
print("=" * 60)
