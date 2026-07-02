#!/usr/bin/env python3
"""
Diagnostic: test both the OLD and NEW Gemini SDKs against 5 real articles.
Run from pipeline/ directory: python test_gemini_sdk.py
"""
import os, sys, json
from dotenv import load_dotenv
load_dotenv()

API_KEY = os.getenv('GEMINI_API_KEY')
if not API_KEY:
    print("ERROR: GEMINI_API_KEY not set in .env.local")
    sys.exit(1)

TEST_ARTICLES = [
    {"title": "Staff shortage at Telangana PHCs", "text": "Primary health centres across Telangana face severe staff shortage with 40% positions vacant."},
    {"title": "India Records 65.7 Lakh School Dropouts", "text": "The education ministry data shows 65.7 lakh students dropped out of schools in 2024-25."},
    {"title": "Water crisis in Madhya Pradesh village forces women to walk 5km", "text": "Women in Bundelkhand villages walk 5 kilometres daily to fetch drinking water."},
    {"title": "MSME credit gap in Bihar affects 2 lakh small businesses", "text": "Small businesses in Bihar struggle to access formal credit from banks."},
    {"title": "Farmer suicides rise in Vidarbha cotton belt", "text": "Cotton farmers in Maharashtra Vidarbha region face mounting debt and crop failures."},
]

PROMPT_TEMPLATE = """Extract structured entities from this article. Return ONLY JSON.

ARTICLE:
Title: {title}
Text: {text}

{{
  "mentions_problem": true/false,
  "problem_phrase": "short phrase describing what's wrong, or null",
  "locations_mentioned": ["state/district names found"],
  "stakeholders_mentioned": ["groups of people affected"]
}}
"""

# Stable model names to test
MODELS_TO_TEST = [
    "gemini-2.0-flash",
    "gemini-2.0-flash-lite",
]

print("=" * 60)
print("TEST 1: OLD SDK (google-generativeai)")
print("=" * 60)
try:
    import google.generativeai as genai_old
    genai_old.configure(api_key=API_KEY)
    print(f"  Package version: {genai_old.__version__ if hasattr(genai_old, '__version__') else 'unknown'}")

    for model_name in ["gemini-2.5-flash-lite-preview-06-17", "gemini-2.0-flash"]:
        print(f"\n  Testing model: {model_name}")
        try:
            model = genai_old.GenerativeModel(model_name)
            prompt = PROMPT_TEMPLATE.format(title=TEST_ARTICLES[0]["title"], text=TEST_ARTICLES[0]["text"])
            response = model.generate_content(prompt)
            print(f"  RAW RESPONSE TEXT: {repr(response.text[:500])}")
        except Exception as e:
            print(f"  ERROR: {type(e).__name__}: {e}")
except ImportError:
    print("  google-generativeai not installed")
except Exception as e:
    print(f"  FATAL: {type(e).__name__}: {e}")


print("\n" + "=" * 60)
print("TEST 2: NEW SDK (google-genai)")
print("=" * 60)
try:
    from google import genai
    client = genai.Client(api_key=API_KEY)
    print(f"  google-genai imported successfully")

    for model_name in MODELS_TO_TEST:
        print(f"\n  Testing model: {model_name}")
        try:
            prompt = PROMPT_TEMPLATE.format(title=TEST_ARTICLES[0]["title"], text=TEST_ARTICLES[0]["text"])
            response = client.models.generate_content(model=model_name, contents=prompt)
            print(f"  RAW RESPONSE TEXT: {repr(response.text[:500])}")
        except Exception as e:
            print(f"  ERROR: {type(e).__name__}: {e}")

    # Test all 5 articles with the first working model
    print(f"\n  --- Full 5-article test with {MODELS_TO_TEST[0]} ---")
    for i, article in enumerate(TEST_ARTICLES):
        try:
            prompt = PROMPT_TEMPLATE.format(title=article["title"], text=article["text"])
            response = client.models.generate_content(model=MODELS_TO_TEST[0], contents=prompt)
            raw = response.text
            print(f"\n  Article {i+1}: {article['title'][:50]}")
            print(f"  RAW: {repr(raw[:300])}")
            # Try parsing
            cleaned = raw.strip()
            if '```' in cleaned:
                for p in cleaned.split('```'):
                    p = p.strip()
                    if p.startswith('json'): cleaned = p[4:].strip(); break
                    elif p.startswith('{'): cleaned = p; break
            parsed = json.loads(cleaned)
            print(f"  PARSED: mentions_problem={parsed.get('mentions_problem')}")
        except Exception as e:
            print(f"  ERROR on article {i+1}: {type(e).__name__}: {e}")

except ImportError:
    print("  google-genai NOT installed. Install with: pip install google-genai")
except Exception as e:
    print(f"  FATAL: {type(e).__name__}: {e}")

print("\n" + "=" * 60)
print("DONE")
print("=" * 60)
