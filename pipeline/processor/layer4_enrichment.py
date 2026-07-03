"""
Layer 4: AI Enrichment
Adds full context to validated problems — state, affected population,
validation steps, who to talk to. This is where the brief gets its
actionable substance. Uses gemini-3.1-flash-lite (only model with
meaningful quota on this free-tier key: 500 RPD).
"""
import sys
import io
from google import genai
import json
import os
import re
import time
from datetime import datetime

# Fix Windows cp1252 encoding
if sys.stdout.encoding and sys.stdout.encoding.lower() != 'utf-8':
    sys.stdout = io.TextIOWrapper(sys.stdout.buffer, encoding='utf-8', errors='replace')

_client = genai.Client(api_key=os.getenv('GEMINI_API_KEY'))
ENRICH_MODEL = 'gemini-3.1-flash-lite'

from .gemini_retry import call_with_retry

ENRICHMENT_PROMPT = """Enrich this validated problem into a full structured brief.

VALIDATED SIGNAL:
Sector: {sector}
Severity: {severity}
Problem phrase: {problem_phrase}
Locations: {locations}
Stakeholders: {stakeholders}
Source: {source_name} ({source_type}), {source_date}
Full text: {text}

Return ONLY valid JSON:
{{
  "title": "Specific journalistic title naming problem + location. Max 15 words.",
  "problem_statement": "3-4 sentences. Hyper-specific: who, where, how, since when.",
  "affected_who": "Precise demographic: role + geography + scale",
  "affected_count": integer estimate or null,
  "affected_count_source": "Citation or 'Estimated from article'",
  "frequency": "daily|weekly|monthly|seasonal|ongoing",
  "existing_attempts": "Named existing solutions, specific",
  "why_existing_fail": "Specific reasons existing solutions fail",
  "validation_steps": [
    "Specific action this week — phone number, URL, location, exact question",
    "Second specific action",
    "Third specific action"
  ],
  "who_to_talk_to": [
    "Specific role at specific org/location in India",
    "Another specific contact type",
    "Community or group where affected people gather"
  ],
  "state": "Indian state name",
  "district": "district name or null",
  "sdg_tags": ["SDG3", "SDG10"],
  "fields_that_can_solve_this": ["engineering","medicine","law","policy","design","research"],
  "include_tam": true/false,
  "tam_formula": "Formula if include_tam=true, else null",
  "tam_value": integer if include_tam=true, else null,
  "tam_source": "source if include_tam=true, else null"
}}

IMPORTANT — TAM IS OPTIONAL:
Only set include_tam=true if this is genuinely a commercially addressable
market (a product/service with payers). For policy issues, public health
systems problems, or social issues without a clear paying customer,
set include_tam=false and leave tam fields null. Do NOT invent a fake
market size just to fill the field — that reduces trust in the brief.

Never say "rural areas" — name the specific state and district.
"""


def enrich_problem(signal):
    try:
        prompt = ENRICHMENT_PROMPT.format(
            sector=signal.get('sector', ''),
            severity=signal.get('severity_indicator', ''),
            problem_phrase=signal.get('problem_phrase', ''),
            locations=signal.get('locations_mentioned', []),
            stakeholders=signal.get('stakeholders_mentioned', []),
            source_name=signal.get('source_name', ''),
            source_type=signal.get('source_type', ''),
            source_date=signal.get('source_date', ''),
            text=signal.get('text', '')[:3000]
        )
        response = call_with_retry(_client, ENRICH_MODEL, prompt, layer_name='L4')
        text = clean_json(response.text)
        brief = json.loads(text)

        brief.update({
            'sector': signal.get('sector'),
            'source_type': signal.get('source_type'),
            'source_name': signal.get('source_name'),
            'source_url': signal.get('source_url'),
            'source_date': signal.get('source_date'),
            'severity_indicator': signal.get('severity_indicator'),
            '_fuse_with': signal.get('_fuse_with'),
            'status': 'draft',
            'slug': make_slug(brief.get('title', ''), brief.get('state', 'india'))
        })

        # Clean TAM fields if not included
        if not brief.get('include_tam'):
            brief['tam_formula'] = None
            brief['tam_value'] = None
            brief['tam_source'] = None

        return brief
    except RuntimeError:
        raise  # Quota guard — let run_enrichment handle it
    except Exception as e:
        print(f"  L4 ERROR on signal '{signal.get('title', '')[:50]}': {repr(e)}")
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


def make_slug(title, state):
    slug = re.sub(r'[^a-z0-9\s-]', '', title.lower())
    slug = re.sub(r'\s+', '-', slug.strip())[:55].rstrip('-')
    state_slug = re.sub(r'[^a-z]', '-', state.lower())[:12].rstrip('-')
    return f"{slug}-{state_slug}-{datetime.now().year}"


def run_enrichment(validated_signals):
    briefs = []
    for i, signal in enumerate(validated_signals):
        safe_title = signal.get('title', '')[:50].encode('ascii', errors='replace').decode('ascii')
        print(f"  L4 enriching {i+1}/{len(validated_signals)}: {safe_title}")
        try:
            brief = enrich_problem(signal)
        except RuntimeError as e:
            print(f"  L4 STOPPED: {e}")
            break  # Quota hit — stop looping, return what we have
        if brief:
            briefs.append(brief)
        time.sleep(5)  # ~12 calls/min, under 10-15 RPM Flash limit
    print(f"  Layer 4 Enrichment: {len(briefs)} briefs enriched")
    return briefs
