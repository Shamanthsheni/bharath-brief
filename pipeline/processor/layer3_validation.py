"""
Layer 3: AI Validation — v5.1

Changes from v5.0:
- Geography pre-check: rejects non-India problems before burning a
  Gemini call (no extra API cost).
- DB deduplication: after AI validation, briefs that are too similar
  to existing DB records (last 14 days, same sector, pg_trgm > 0.55)
  are HARD REJECTED — not fused — to stop cross-day repeat flooding.

Still validates:
- Is this a real problem?
- Is it human-solvable?
- Within-run duplicates still trigger source fusion.
"""
import sys
import io
from google import genai
import json
import os
import time
from .deduplicator import check_similarity, is_db_duplicate

# Fix Windows cp1252 encoding
if sys.stdout.encoding and sys.stdout.encoding.lower() != 'utf-8':
    sys.stdout = io.TextIOWrapper(sys.stdout.buffer, encoding='utf-8', errors='replace')

_client = genai.Client(api_key=os.getenv('GEMINI_API_KEY'))
VALIDATE_MODEL = 'gemini-3.1-flash-lite'

from .gemini_retry import call_with_retry

# ── India Geography Check ──────────────────────────────────────────────────
# A non-exhaustive but wide list used for the fast pre-AI check.
INDIAN_STATES = {
    'andhra pradesh', 'arunachal pradesh', 'assam', 'bihar', 'chhattisgarh',
    'goa', 'gujarat', 'haryana', 'himachal pradesh', 'jharkhand', 'karnataka',
    'kerala', 'madhya pradesh', 'maharashtra', 'manipur', 'meghalaya',
    'mizoram', 'nagaland', 'odisha', 'punjab', 'rajasthan', 'sikkim',
    'tamil nadu', 'telangana', 'tripura', 'uttar pradesh', 'uttarakhand',
    'west bengal',
    # UTs
    'delhi', 'jammu', 'kashmir', 'ladakh', 'chandigarh', 'puducherry',
    'lakshadweep', 'andaman', 'nicobar', 'dadra', 'daman', 'diu',
}

INDIAN_CITIES = {
    'mumbai', 'delhi', 'bangalore', 'bengaluru', 'hyderabad', 'chennai',
    'kolkata', 'pune', 'ahmedabad', 'surat', 'jaipur', 'lucknow',
    'kanpur', 'nagpur', 'indore', 'thane', 'bhopal', 'visakhapatnam',
    'pimpri', 'patna', 'vadodara', 'ghaziabad', 'ludhiana', 'agra',
    'nashik', 'meerut', 'faridabad', 'rajkot', 'varanasi', 'srinagar',
    'aurangabad', 'dhanbad', 'amritsar', 'navi mumbai', 'allahabad',
    'prayagraj', 'howrah', 'coimbatore', 'jabalpur', 'gwalior', 'vijayawada',
    'jodhpur', 'madurai', 'raipur', 'kota', 'guwahati', 'chandigarh',
    'solapur', 'hubballi', 'tiruchirappalli', 'bareilly', 'moradabad',
    'mysuru', 'mysore', 'tiruppur', 'gurgaon', 'gurugram', 'noida',
    'aligarh', 'jalandhar', 'bhubaneswar', 'salem', 'warangal', 'guntur',
    'bhiwandi', 'saharanpur', 'gorakhpur', 'bikaner', 'amravati', 'noida',
    'jamshedpur', 'bhilai', 'cuttack', 'firozabad', 'kochi', 'nellore',
    'trichy', 'jammu', 'dehradun', 'shimla', 'mangaluru', 'mangalore',
}

INDIAN_PUBLICATIONS = {
    'the hindu', 'hindustan times', 'times of india', 'indian express',
    'deccan herald', 'deccan chronicle', 'the wire', 'scroll', 'quint',
    'ndtv', 'india today', 'news18', 'live mint', 'mint', 'business standard',
    'financial express', 'economic times', 'pib', 'pib.gov.in', 'niti',
    'niti.gov.in', 'mygov', 'mygov.in', 'indiaspend', 'gaon connection',
    'gaonconnection', 'village square', 'villagesquare', 'mongabay india',
    'down to earth', 'downtoearth', 'yourstory', 'inc42', 'entrackr',
    'the print', 'theprint', 'medianama', 'newslaundry', 'caravan',
    'frontline', 'outlook india', 'outlook', 'week', 'pioneer',
    'asian age', 'new indian express', 'telangana today', 'hans india',
}


def _is_india_relevant(article: dict) -> tuple[bool, str]:
    """
    Fast pre-AI geography check (zero API cost).
    Returns (passes: bool, rejection_reason: str | None).

    A signal passes if ANY of the following is true:
      1. "india" appears in title/text/locations.
      2. An Indian state or major city appears in locations_mentioned.
      3. source_name belongs to an Indian publication.

    Explicit non-India countries in text that lack any India anchor
    are rejected with reason "Non-India geography".
    """
    title = (article.get('title') or '').lower()
    text  = (article.get('text')  or '').lower()[:3000]
    locations = [str(l).lower() for l in (article.get('locations_mentioned') or [])]
    source_name = (article.get('source_name') or '').lower()
    combined = title + ' ' + text + ' ' + ' '.join(locations)

    # Fast positive: explicit "india" or "indian" mention
    if 'india' in combined or 'indian' in combined:
        return True, None

    # Positive: known Indian state or city in locations
    for loc in locations:
        loc_clean = loc.strip()
        if loc_clean in INDIAN_STATES or loc_clean in INDIAN_CITIES:
            return True, None
        # partial match for multi-word state names
        for state in INDIAN_STATES:
            if state in loc_clean:
                return True, None

    # Positive: sourced from an Indian publication
    for pub in INDIAN_PUBLICATIONS:
        if pub in source_name:
            return True, None

    # If none of the positive signals fired, reject
    return False, "Non-India geography"


VALIDATION_PROMPT = """You are validating whether this is a genuine, solvable problem AFFECTING PEOPLE IN INDIA.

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

GEOGRAPHY RULE (CRITICAL):
This platform covers India-specific problems ONLY.
If the problem primarily affects people in another country (USA, South Africa,
Afghanistan, EU, etc.) and has no meaningful India angle, set is_real_problem=false
and reason_if_fail="Non-India geography".
A problem is India-relevant if it affects Indian citizens, Indian businesses,
or Indian government policy — even if it originates abroad (e.g. CBAM affecting
Indian MSMEs is valid; Nebraska hospital funding is not).

RULES FOR is_human_solvable:
YES: technology, policy, product, service, or process could plausibly address it
NO: purely natural disaster with no intervention angle, or something
    already being solved effectively by existing widely-adopted systems

DO NOT reject based on geographic scale. A problem affecting one village
or one district is just as valid as one affecting multiple states.
"""


def validate_signal(article):
    # ── 0. Fast geography pre-check (no API cost) ─────────────────────────
    geo_ok, geo_reason = _is_india_relevant(article)
    if not geo_ok:
        return None  # caller prints the reason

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
    geo_rejected = 0
    db_rejected  = 0

    for i, a in enumerate(extracted_articles):
        if i > 0 and i % 50 == 0:
            time.sleep(15)

        safe_title = a.get('title', '')[:50].encode('ascii', errors='replace').decode('ascii')
        print(f"  L3 validating {i+1}/{len(extracted_articles)}: {safe_title}")

        # ── Geography pre-check ───────────────────────────────────────────
        geo_ok, geo_reason = _is_india_relevant(a)
        if not geo_ok:
            print(f"  L3 SKIP (geo): {safe_title}")
            geo_rejected += 1
            continue

        result = None
        try:
            result = validate_signal(a)
        except RuntimeError as e:
            print(f"  L3 STOPPED: {e}")
            break  # Quota hit — stop looping, return what we have
        if not result:
            continue

        # ── Cross-day DB deduplication (hard reject) ──────────────────────
        # is_db_duplicate needs problem_statement which is set in Layer 4,
        # so we use problem_phrase / title as a proxy here.
        # Full problem_statement-based dedup runs again in the uploader.
        probe = dict(result)
        probe.setdefault('problem_statement',
                         result.get('problem_phrase') or result.get('title', ''))
        if is_db_duplicate(probe, similarity_threshold=0.55):
            print(f"  L3 REJECT (db-dup): {safe_title}")
            db_rejected += 1
            continue

        # ── Within-run source fusion ──────────────────────────────────────
        is_dup, existing_id = check_similarity(result)
        if is_dup:
            result['_fuse_with'] = existing_id

        validated.append(result)
        time.sleep(2.5)  # ~24 calls/min, under 30 RPM Flash-Lite limit

    print(
        f"  Layer 3 Validation: {len(validated)}/{len(extracted_articles)} passed "
        f"(geo_rejected={geo_rejected}, db_rejected={db_rejected})"
    )
    return validated
