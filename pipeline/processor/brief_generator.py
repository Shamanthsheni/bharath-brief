"""
Gemini generates a full structured problem brief from each filtered signal.
"""
import sys
import io
import google.generativeai as genai
import json
import os
import re
import time
from datetime import datetime

# Fix Windows cp1252 encoding
if sys.stdout.encoding and sys.stdout.encoding.lower() != 'utf-8':
    sys.stdout = io.TextIOWrapper(sys.stdout.buffer, encoding='utf-8', errors='replace')


genai.configure(api_key=os.getenv('GEMINI_API_KEY'))
model = genai.GenerativeModel('gemini-1.5-flash')

BRIEF_PROMPT = """You are generating a startup problem brief for Bharat Brief.

SOURCE:
- Type: {source_type}
- Name: {source_name}
- URL: {source_url}
- Date: {source_date}
- Sector: {sector}
- State: {state}

TEXT:
{text}

Generate a SPECIFIC, ACTIONABLE brief. Return ONLY valid JSON:
{{
  "title": "Journalistic title naming the problem + location + scale. Max 12 words. NOT generic.",
  "problem_statement": "2-3 sentences. Hyper-specific: demographics, location, numbers.",
  "affected_who": "Exact demographic: role, geography, income level",
  "affected_count": integer or null,
  "affected_count_source": "Citation or 'Estimated from signal'",
  "frequency": "daily|weekly|monthly|seasonal|ongoing",
  "tam_formula": "Show exact math: [X] × [Y] × [Z] = ₹N Crore. Never skip the formula.",
  "tam_value": integer in rupees or null,
  "tam_source": "Source for each number in formula",
  "existing_attempts": "Named existing solutions (be specific)",
  "why_existing_fail": "Specific reasons existing solutions fail",
  "validation_steps": [
    "Step 1: Specific action — who to call, where to go.",
    "Step 2: Another specific action doable this week.",
    "Step 3: Third specific action."
  ],
  "who_to_talk_to": [
    "Specific role in specific location",
    "Another role + where to find them",
    "Online community or offline group"
  ],
  "urgency_score": 1-10,
  "confidence_score": 1-10,
  "sdg_tags": ["SDG3", "SDG10"]
}}

RULES:
- Title must be specific and journalistic, never generic
- Never say "rural areas" — name the state and district
- TAM formula MUST show the calculation
- Validation steps MUST be doable this week in India
- If uncertain about numbers, estimate and say so
"""


def generate_brief(signal):
    try:
        prompt = BRIEF_PROMPT.format(
            source_type=signal.get('source_type', ''),
            source_name=signal.get('source_name', ''),
            source_url=signal.get('source_url', ''),
            source_date=signal.get('source_date', ''),
            sector=signal.get('sector', 'infra'),
            state=signal.get('state', 'India'),
            text=signal['text'][:3500]
        )
        response = model.generate_content(prompt)
        text = response.text.strip()
        if '```' in text:
            parts = text.split('```')
            for part in parts:
                p = part.strip()
                if p.startswith('json'):
                    text = p[4:].strip()
                    break
                elif p.startswith('{'):
                    text = p
                    break

        brief = json.loads(text)
        brief.update({
            'source_type': signal.get('source_type', ''),
            'source_name': signal.get('source_name', ''),
            'source_url': signal.get('source_url', ''),
            'source_date': signal.get('source_date', ''),
            'sector': signal.get('sector', 'infra'),
            'state': signal.get('state', 'India'),
            'district': signal.get('district'),
            'signal_count': 1,
            'status': 'draft',
            'slug': make_slug(brief.get('title', ''), signal.get('state', 'india'))
        })
        return brief
    except Exception as e:
        print(f"Brief generation error: {e}")
        return None


def make_slug(title, state):
    slug = re.sub(r'[^a-z0-9\s-]', '', title.lower())
    slug = re.sub(r'\s+', '-', slug.strip())[:55].rstrip('-')
    state_slug = re.sub(r'[^a-z]', '-', state.lower())[:12].rstrip('-')
    year = datetime.now().year
    return f"{slug}-{state_slug}-{year}"
