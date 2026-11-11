import { NextRequest, NextResponse } from 'next/server';
import { supabaseAdmin } from '@/lib/supabase';
import { validateAdmin } from '@/lib/api-auth';

export async function POST(req: NextRequest) {
  if (!validateAdmin(req)) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const body = await req.json();
    const { id, targetStatus = 'draft' } = body;

    if (!id) {
      return NextResponse.json({ error: 'Brief id is required' }, { status: 400 });
    }

    const { data, error } = await supabaseAdmin
      .from('briefs')
      .update({
        status: targetStatus,
        updated_at: new Date().toISOString(),
      })
      .eq('id', id)
      .select()
      .single();

    if (error) throw error;

    return NextResponse.json({
      message: `Brief moved to ${targetStatus}`,
      brief: data,
    });
  } catch (err) {
    console.error('Admin unpublish error:', err);
    return NextResponse.json(
      { error: 'Failed to unpublish brief' },
      { status: 500 }
    );
  }
}
