"""
Layer 3: AI Validation — v5.0

Removed the "is it national scale?" question entirely.
A village-level problem can become tomorrow's national movement.
Rejecting local signals filters out exactly what Bharat Brief
should be best at catching early.

Now validates only:
- Is this a real problem?
- Is it human-solvable?
- Is it a duplicate of something already in the system? (triggers fusion, not rejection)
"""
import sys
import io
from google import genai
import json
import os
import time
from .deduplicator import check_similarity

# Fix Windows cp1252 encoding
if sys.stdout.encoding and sys.stdout.encoding.lower() != 'utf-8':
    sys.stdout = io.TextIOWrapper(sys.stdout.buffer, encoding='utf-8', errors='replace')

_client = genai.Client(api_key=os.getenv('GEMINI_API_KEY'))
VALIDATE_MODEL = 'gemini-2.0-flash-lite'

from .gemini_retry import call_with_retry

VALIDATION_PROMPT = """You are validating whether this is a genuine, solvable problem.

EXTRACTED SIGNAL:
Problem phrase: {problem_phrase}
Locations: {locations}
Stakeholders: {stakeholders}
Original text: {text}

Answer ONLY with valid JSON:
{{
  "is_real_problem": true/false,
  "is_human_solvable": true/false,
  "reason_if_fail": "one sentence, or null",
  "sector": "health|agri|finance|education|infra|msme|climate|women|transport|water|legal|cyber|null",
  "severity_indicator": "low|medium|high|critical"
}}

RULES FOR is_real_problem:
YES: describes suffering, shortage, failure, gap, inaccessibility, systemic issue
NO: opinion piece, political commentary, crime report, sports, entertainment,
    stock movement, celebrity news, generic awareness content

RULES FOR is_human_solvable:
YES: technology, policy, product, service, or process could plausibly address it
NO: purely natural disaster with no intervention angle, or something
    already being solved effectively by existing widely-adopted systems

DO NOT reject based on geographic scale. A problem affecting one village
or one district is just as valid as one affecting multiple states —
scale is assessed separately in the ranking layer, not here.
"""


def validate_signal(article):
    try:
        prompt = VALIDATION_PROMPT.format(
            problem_phrase=article.get('problem_phrase', ''),
            locations=article.get('locations_mentioned', []),
            stakeholders=article.get('stakeholders_mentioned', []),
            text=article.get('text', '')[:2000]
        )
        response = call_with_retry(_client, VALIDATE_MODEL, prompt, layer_name='L3')
        text = clean_json(response.text)
        result = json.loads(text)

        if result.get('is_real_problem') and result.get('is_human_solvable'):
            article['sector'] = result.get('sector', 'infra')
            article['severity_indicator'] = result.get('severity_indicator', 'medium')
            return article
        return None
    except RuntimeError:
        raise  # Quota guard — let run_validation handle it
    except Exception as e:
        print(f"  L3 ERROR on article '{article.get('title', '')[:50]}': {repr(e)}")
        return None


def clean_json(text):
    text = text.strip()
    if '```' in text:
        for p in text.split('```'):
            p = p.strip()
            if p.startswith('json'):
                return p[4:].strip()
            elif p.startswith('{'):
                return p
    return text


def run_validation(extracted_articles):
    validated = []
    for i, a in enumerate(extracted_articles):
        if i > 0 and i % 50 == 0:
            time.sleep(15)

        safe_title = a.get('title', '')[:50].encode('ascii', errors='replace').decode('ascii')
        print(f"  L3 validating {i+1}/{len(extracted_articles)}: {safe_title}")

        result = None
        try:
            result = validate_signal(a)
        except RuntimeError as e:
            print(f"  L3 STOPPED: {e}")
            break  # Quota hit — stop looping, return what we have
        if not result:
            continue

        # Duplicate check against existing drafts/published briefs
        is_dup, existing_id = check_similarity(result)
        if is_dup:
            # Don't discard — this is SOURCE FUSION, not rejection
            result['_fuse_with'] = existing_id

        validated.append(result)
        time.sleep(2.5)  # ~24 calls/min, under 30 RPM Flash-Lite limit

    print(f"  Layer 3 Validation: {len(validated)}/{len(extracted_articles)} passed")
    return validated
