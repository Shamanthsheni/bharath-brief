import { NextResponse } from 'next/server';
import { supabase } from '@/lib/supabase';

export const revalidate = 600;

export async function GET() {
  try {
    // Total count
    const { count: total } = await supabase
      .from('briefs')
      .select('*', { count: 'exact', head: true })
      .eq('status', 'published');

    // By sector
    const { data: sectorData } = await supabase
      .from('briefs')
      .select('sector')
      .eq('status', 'published');

    const by_sector: Record<string, number> = {};
    (sectorData || []).forEach((b) => {
      by_sector[b.sector] = (by_sector[b.sector] || 0) + 1;
    });

    // By state
    const { data: stateData } = await supabase
      .from('briefs')
      .select('state')
      .eq('status', 'published');

    const by_state: Record<string, number> = {};
    (stateData || []).forEach((b) => {
      by_state[b.state] = (by_state[b.state] || 0) + 1;
    });

    // By source
    const { data: sourceData } = await supabase
      .from('briefs')
      .select('source_type')
      .eq('status', 'published');

    const by_source: Record<string, number> = {};
    (sourceData || []).forEach((b) => {
      by_source[b.source_type] = (by_source[b.source_type] || 0) + 1;
    });

    // Last updated
    const { data: lastBrief } = await supabase
      .from('briefs')
      .select('published_at')
      .eq('status', 'published')
      .order('published_at', { ascending: false })
      .limit(1)
      .single();

    return NextResponse.json({
      total: total || 0,
      by_sector,
      by_state,
      by_source,
      last_updated: lastBrief?.published_at || null,
    });
  } catch (err) {
    console.error('API /briefs/stats error:', err);
    return NextResponse.json(
      { error: 'Failed to fetch stats' },
      { status: 500 }
    );
  }
}
