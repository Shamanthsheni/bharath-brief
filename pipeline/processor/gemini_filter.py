"""
Gemini Flash filters 100+ raw signals down to 20-30 quality ones.
Free: 1500 requests/day. Our pipeline uses ~150 requests/day.
"""
import sys
import io
import google.generativeai as genai
import json
import os
import time

# Fix Windows cp1252 encoding for ₹ and other non-ASCII chars
if sys.stdout.encoding and sys.stdout.encoding.lower() != 'utf-8':
    sys.stdout = io.TextIOWrapper(sys.stdout.buffer, encoding='utf-8', errors='replace')

genai.configure(api_key=os.getenv('GEMINI_API_KEY'))
model = genai.GenerativeModel('gemini-1.5-flash')

FILTER_PROMPT = """You are a startup problem researcher for India.

Read this signal and score it strictly.

SOURCE: {source_name}
TITLE: {title}
TEXT: {text}

Return ONLY valid JSON, no markdown:
{{
  "is_real_problem": true/false,
  "score": 1-10,
  "reason": "one sentence",
  "sector": "health|agri|finance|education|infra|msme|climate|women|transport|water|none",
  "state": "Indian state name or null",
  "district": "district name or null",
  "problem_summary": "one sentence — the core pain"
}}

SCORING RULES:
9-10: Specific recurring problem, named location, large affected population, money/health/time loss
7-8:  Real problem, somewhat specific, identifiable affected group
5-6:  Vague problem, hard to validate, unclear who suffers
1-4:  Opinion, political debate, entertainment, not actionable
0:    Not a problem at all

BE STRICT. Only 20-25% of signals should score 7+.
Government announcements: extract the UNDERLYING problem they address.
"""


def score_signal(signal):
    try:
        prompt = FILTER_PROMPT.format(
            source_name=signal['source_name'],
            title=signal['title'],
            text=signal['text'][:2000]
        )
        response = model.generate_content(prompt)
        text = response.text.strip()
        if '```' in text:
            text = text.split('```')[1]
            if text.startswith('json'):
                text = text[4:]
        return json.loads(text.strip())
    except Exception as e:
        return {'is_real_problem': False, 'score': 0, 'reason': str(e)}


def filter_signals(signals, min_score=7):
    scored = []
    for i, signal in enumerate(signals):
        safe_title = signal['title'][:50].encode('ascii', errors='replace').decode('ascii')
        print(f"  Scoring {i+1}/{len(signals)}: {safe_title}")
        result = score_signal(signal)
        if result.get('is_real_problem') and result.get('score', 0) >= min_score:
            signal.update({
                'gemini_score': result['score'],
                'sector': result.get('sector', 'infra'),
                'state': result.get('state') or 'India',
                'district': result.get('district'),
                'problem_summary': result.get('problem_summary', ''),
            })
            scored.append(signal)
        time.sleep(0.1)
    print(f"  Filtered: {len(scored)}/{len(signals)} passed")
    return scored
