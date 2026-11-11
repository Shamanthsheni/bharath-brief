import { NextRequest, NextResponse } from 'next/server';
import { supabaseAdmin } from '@/lib/supabase';
import { validateAdmin } from '@/lib/api-auth';

export async function GET(req: NextRequest) {
  if (!validateAdmin(req)) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    // 1. Fetch published briefs
    const { data: published, error } = await supabaseAdmin
      .from('briefs')
      .select('*')
      .eq('status', 'published')
      .order('published_at', { ascending: false, nullsFirst: false });

    if (error) throw error;

    // 2. Calculate published metrics
    const briefs = published || [];
    const totalPublished = briefs.length;
    const totalSignals = briefs.reduce((acc, curr) => acc + (curr.signal_count || 1), 0);
    const highUrgencyCount = briefs.filter((b) => (b.urgency_score || 0) >= 8).length;

    // Sector breakdown
    const bySector: Record<string, number> = {};
    briefs.forEach((b) => {
      bySector[b.sector] = (bySector[b.sector] || 0) + 1;
    });

    return NextResponse.json({
      briefs,
      stats: {
        totalPublished,
        totalSignals,
        highUrgencyCount,
        bySector,
      },
    });
  } catch (err) {
    console.error('Admin published fetch error:', err);
    return NextResponse.json(
      { error: 'Failed to fetch published briefs' },
      { status: 500 }
    );
  }
}

export async function PATCH(req: NextRequest) {
  if (!validateAdmin(req)) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const body = await req.json();
    const { id, edits } = body;

    if (!id) {
      return NextResponse.json({ error: 'Brief id is required' }, { status: 400 });
    }

    const updateData: Record<string, unknown> = {
      updated_at: new Date().toISOString(),
    };

    if (edits && typeof edits === 'object') {
      const allowedFields = [
        'title',
        'problem_statement',
        'affected_who',
        'affected_count',
        'frequency',
        'tam_formula',
        'tam_value',
        'existing_attempts',
        'why_existing_fail',
        'urgency_score',
        'confidence_score',
        'novelty_score',
        'solution_gap_score',
        'sector',
        'state',
        'district',
      ];
      for (const [key, value] of Object.entries(edits)) {
        if (allowedFields.includes(key)) {
          updateData[key] = value;
        }
      }
    }

    const { data, error } = await supabaseAdmin
      .from('briefs')
      .update(updateData)
      .eq('id', id)
      .select()
      .single();

    if (error) throw error;

    return NextResponse.json({ message: 'Brief updated successfully', brief: data });
  } catch (err) {
    console.error('Admin published edit error:', err);
    return NextResponse.json(
      { error: 'Failed to update published brief' },
      { status: 500 }
    );
  }
}
