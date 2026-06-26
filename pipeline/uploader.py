"""Upload briefs to Supabase as drafts."""
from supabase import create_client
import os

supabase = create_client(
    os.getenv('SUPABASE_URL'),
    os.getenv('SUPABASE_SERVICE_KEY')
)

FIELD_MAP = [
    'title', 'slug', 'sector', 'state', 'district', 'sdg_tags',
    'source_type', 'source_url', 'source_name', 'source_date',
    'problem_statement', 'affected_who', 'affected_count',
    'affected_count_source', 'frequency',
    'tam_formula', 'tam_value', 'tam_source',
    'existing_attempts', 'why_existing_fail',
    'validation_steps', 'who_to_talk_to',
    'urgency_score', 'confidence_score', 'signal_count', 'status'
]


def upload_brief(brief):
    try:
        record = {k: brief.get(k) for k in FIELD_MAP if k in brief}
        # Ensure jsonb fields are lists
        record['validation_steps'] = record.get('validation_steps') or []
        record['who_to_talk_to'] = record.get('who_to_talk_to') or []
        record['sdg_tags'] = record.get('sdg_tags') or []
        record['status'] = 'draft'

        r = supabase.table('briefs').insert(record).execute()
        print(f"  ✓ Uploaded: {brief.get('title', '')[:60]}")
        return r.data[0] if r.data else None
    except Exception as e:
        print(f"  ✗ Upload error: {e}")
        return None
