import { NextRequest, NextResponse } from 'next/server';
import { supabase } from '@/lib/supabase';

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ slug: string }> }
) {
  try {
    const { slug } = await params;

    const { data: brief, error } = await supabase
      .from('briefs')
      .select('*')
      .eq('slug', slug)
      .eq('status', 'published')
      .single();

    if (error || !brief) {
      return NextResponse.json(
        { error: 'Brief not found' },
        { status: 404 }
      );
    }

    // Record anonymous view (fire-and-forget)
    supabase
      .from('brief_views')
      .insert({
        brief_id: brief.id,
        session_id: req.headers.get('x-forwarded-for') || 'unknown',
        referrer: req.headers.get('referer') || null,
      })
      .then(() => {});

    return NextResponse.json(brief);
  } catch (err) {
    console.error('API /briefs/[slug] error:', err);
    return NextResponse.json(
      { error: 'Failed to fetch brief' },
      { status: 500 }
    );
  }
}
