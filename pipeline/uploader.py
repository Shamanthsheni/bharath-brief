"""Upload briefs to Supabase as drafts — v5.0 with ranking + fusion fields."""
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
    'urgency_score', 'confidence_score',
    'novelty_score', 'solution_gap_score', 'rank_score',
    'signal_count', 'fused_source_count', 'fused_sources',
    'status'
]


def upload_brief(brief):
    try:
        record = {k: brief.get(k) for k in FIELD_MAP if k in brief}
        # Ensure jsonb fields are lists
        record['validation_steps'] = record.get('validation_steps') or []
        record['who_to_talk_to'] = record.get('who_to_talk_to') or []
        record['sdg_tags'] = record.get('sdg_tags') or []
        record['fused_sources'] = record.get('fused_sources') or []
        record['status'] = 'draft'
        record['fused_source_count'] = record.get('fused_source_count') or 1

        # Remove internal pipeline fields
        record.pop('_fuse_with', None)
        record.pop('include_tam', None)
        record.pop('severity_indicator', None)
        record.pop('fields_that_can_solve_this', None)

        r = supabase.table('briefs').insert(record).execute()
        safe_title = brief.get('title', '')[:60].encode('ascii', errors='replace').decode('ascii')
        print(f"  Uploaded: {safe_title}")
        return r.data[0] if r.data else None
    except Exception as e:
        print(f"  Upload error: {e}")
        return None
