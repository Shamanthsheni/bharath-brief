import { NextRequest, NextResponse } from 'next/server';
import { supabaseAdmin } from '@/lib/supabase';
import { validateAdmin } from '@/lib/api-auth';

export async function POST(req: NextRequest) {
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
      status: 'published',
      published_at: new Date().toISOString(),
    };

    // Apply any inline edits
    if (edits && typeof edits === 'object') {
      const allowedFields = [
        'title', 'problem_statement', 'affected_who', 'affected_count',
        'frequency', 'tam_formula', 'tam_value', 'tam_source',
        'existing_attempts', 'why_existing_fail', 'validation_steps',
        'who_to_talk_to', 'urgency_score', 'confidence_score',
        'sector', 'state', 'district', 'sdg_tags',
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

    return NextResponse.json({ message: 'Brief published', brief: data });
  } catch (err) {
    console.error('Admin publish error:', err);
    return NextResponse.json(
      { error: 'Failed to publish brief' },
      { status: 500 }
    );
  }
}
