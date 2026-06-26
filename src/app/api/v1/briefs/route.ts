import { NextRequest, NextResponse } from 'next/server';
import { supabase } from '@/lib/supabase';
import { validateApiKey } from '@/lib/api-auth';

export async function GET(req: NextRequest) {
  // Validate API key
  const auth = await validateApiKey(req);
  if (!auth.valid) return auth.error!;

  try {
    const { searchParams } = new URL(req.url);

    const sector = searchParams.get('sector');
    const state = searchParams.get('state');
    const q = searchParams.get('q');
    const source_type = searchParams.get('source_type');
    const sort = searchParams.get('sort') || 'latest';
    const page = Math.max(1, parseInt(searchParams.get('page') || '1'));
    const limit = Math.min(50, Math.max(1, parseInt(searchParams.get('limit') || '12')));
    const urgency_min = searchParams.get('urgency_min');
    const tam_min = searchParams.get('tam_min');
    const sdg = searchParams.get('sdg');

    const offset = (page - 1) * limit;

    let query = supabase
      .from('briefs')
      .select('*', { count: 'exact' })
      .eq('status', 'published');

    if (sector) query = query.in('sector', sector.split(','));
    if (state) query = query.eq('state', state);
    if (source_type) query = query.in('source_type', source_type.split(','));
    if (urgency_min) query = query.gte('urgency_score', parseInt(urgency_min));
    if (tam_min) query = query.gte('tam_value', parseInt(tam_min));
    if (sdg) query = query.contains('sdg_tags', [sdg]);
    if (q) query = query.textSearch('title', q, { type: 'websearch', config: 'english' });

    switch (sort) {
      case 'urgent':
        query = query.order('urgency_score', { ascending: false });
        break;
      case 'tam':
        query = query.order('tam_value', { ascending: false, nullsFirst: false });
        break;
      default:
        query = query.order('published_at', { ascending: false });
    }

    query = query.range(offset, offset + limit - 1);

    const { data: briefs, count, error } = await query;
    if (error) throw error;

    const total = count || 0;
    const pages = Math.ceil(total / limit);

    const filters_applied: Record<string, string | number> = {};
    if (sector) filters_applied.sector = sector;
    if (state) filters_applied.state = state;
    if (q) filters_applied.q = q;

    return NextResponse.json({
      briefs: briefs || [],
      total,
      page,
      pages,
      filters_applied,
    });
  } catch (err) {
    console.error('Public API /v1/briefs error:', err);
    return NextResponse.json(
      { error: 'Failed to fetch briefs' },
      { status: 500 }
    );
  }
}
