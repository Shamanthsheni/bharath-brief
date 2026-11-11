import { NextRequest, NextResponse } from 'next/server';
import { supabaseAdmin } from '@/lib/supabase';
import { validateAdmin } from '@/lib/api-auth';

export async function GET(req: NextRequest) {
  if (!validateAdmin(req)) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const { searchParams } = new URL(req.url);
    const page = Math.max(1, parseInt(searchParams.get('page') || '1', 10));
    const limit = Math.min(100, Math.max(5, parseInt(searchParams.get('limit') || '20', 10)));
    const from = (page - 1) * limit;
    const to = from + limit - 1;

    // 1. Fetch paginated drafts with total exact count
    const { data: drafts, count: totalDraftsCount, error } = await supabaseAdmin
      .from('briefs')
      .select('*', { count: 'exact' })
      .eq('status', 'draft')
      .order('rank_score', { ascending: false, nullsFirst: false })
      .range(from, to);

    if (error) throw error;

    // 2. Get today's published count
    const today = new Date().toISOString().split('T')[0];
    const { count: publishedToday } = await supabaseAdmin
      .from('briefs')
      .select('*', { count: 'exact', head: true })
      .eq('status', 'published')
      .gte('published_at', `${today}T00:00:00`);

    // 3. Get total published count
    const { count: totalPublished } = await supabaseAdmin
      .from('briefs')
      .select('*', { count: 'exact', head: true })
      .eq('status', 'published');

    // 4. Get total signals processed (sum of signal_count across all briefs or published)
    const { data: signalData } = await supabaseAdmin
      .from('briefs')
      .select('signal_count');

    const totalSignals = (signalData || []).reduce((acc, curr) => acc + (curr.signal_count || 1), 0);

    // 5. Get sector breakdown across all drafts
    const { data: allDraftSectors } = await supabaseAdmin
      .from('briefs')
      .select('sector')
      .eq('status', 'draft');

    const bySector: Record<string, number> = {};
    (allDraftSectors || []).forEach((b) => {
      bySector[b.sector] = (bySector[b.sector] || 0) + 1;
    });

    // 6. Recent activity (last 5 published or archived briefs)
    const { data: recentActivity } = await supabaseAdmin
      .from('briefs')
      .select('id, title, sector, status, published_at, updated_at')
      .in('status', ['published', 'archived'])
      .order('updated_at', { ascending: false })
      .limit(6);

    const totalCount = totalDraftsCount ?? (drafts || []).length;
    const hasMore = from + (drafts || []).length < totalCount;

    return NextResponse.json({
      briefs: drafts || [],
      pagination: {
        page,
        limit,
        total: totalCount,
        hasMore,
      },
      stats: {
        drafts: totalCount,
        publishedToday: publishedToday || 0,
        published: publishedToday || 0,
        totalPublished: totalPublished || 0,
        totalSignals: totalSignals || 0,
        bySector,
      },
      recentActivity: recentActivity || [],
    });
  } catch (err) {
    console.error('Admin drafts error:', err);
    return NextResponse.json(
      { error: 'Failed to fetch drafts' },
      { status: 500 }
    );
  }
}
