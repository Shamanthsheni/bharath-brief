import { NextRequest, NextResponse } from 'next/server';
import { supabaseAdmin } from '@/lib/supabase';
import { validateAdmin } from '@/lib/api-auth';

export async function GET(req: NextRequest) {
  if (!validateAdmin(req)) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    // Fetch drafts
    const { data: drafts, error } = await supabaseAdmin
      .from('briefs')
      .select('*')
      .eq('status', 'draft')
      .order('rank_score', { ascending: false, nullsFirst: false })
      .limit(50);

    if (error) throw error;

    // Get today's published count
    const today = new Date().toISOString().split('T')[0];
    const { count: publishedToday } = await supabaseAdmin
      .from('briefs')
      .select('*', { count: 'exact', head: true })
      .eq('status', 'published')
      .gte('published_at', `${today}T00:00:00`);

    // Get sector breakdown
    const bySector: Record<string, number> = {};
    (drafts || []).forEach((b) => {
      bySector[b.sector] = (bySector[b.sector] || 0) + 1;
    });

    return NextResponse.json({
      briefs: drafts || [],
      stats: {
        drafts: (drafts || []).length,
        published: publishedToday || 0,
        bySector,
      },
    });
  } catch (err) {
    console.error('Admin drafts error:', err);
    return NextResponse.json(
      { error: 'Failed to fetch drafts' },
      { status: 500 }
    );
  }
}
