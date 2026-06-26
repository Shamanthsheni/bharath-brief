import { NextRequest, NextResponse } from 'next/server';
import { supabase } from '@/lib/supabase';

export const revalidate = 3600;

export async function GET(req: NextRequest) {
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

    const offset = (page - 1) * limit;

    // Build query
    let query = supabase
      .from('briefs')
      .select('*', { count: 'exact' })
      .eq('status', 'published');

    // Filters
    if (sector) {
      const sectors = sector.split(',');
      query = query.in('sector', sectors);
    }
    if (state) {
      query = query.eq('state', state);
    }
    if (source_type) {
      const sources = source_type.split(',');
      query = query.in('source_type', sources);
    }
    if (urgency_min) {
      query = query.gte('urgency_score', parseInt(urgency_min));
    }
    if (q) {
      query = query.textSearch('title', q, { type: 'websearch', config: 'english' });
    }

    // Sort
    switch (sort) {
      case 'urgent':
        query = query.order('urgency_score', { ascending: false });
        break;
      case 'tam':
        query = query.order('tam_value', { ascending: false, nullsFirst: false });
        break;
      default: // latest
        query = query.order('published_at', { ascending: false });
    }

    // Pagination
    query = query.range(offset, offset + limit - 1);

    const { data: briefs, count, error } = await query;

    if (error) throw error;

    const total = count || 0;
    const pages = Math.ceil(total / limit);

    const filters_applied: Record<string, string | number> = {};
    if (sector) filters_applied.sector = sector;
    if (state) filters_applied.state = state;
    if (q) filters_applied.q = q;
    if (source_type) filters_applied.source_type = source_type;
    if (urgency_min) filters_applied.urgency_min = parseInt(urgency_min);

    return NextResponse.json({
      briefs: briefs || [],
      total,
      page,
      pages,
      filters_applied,
    });
  } catch (err) {
    console.error('API /briefs error:', err);
    return NextResponse.json(
      { error: 'Failed to fetch briefs' },
      { status: 500 }
    );
  }
}
