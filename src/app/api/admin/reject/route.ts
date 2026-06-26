import { NextRequest, NextResponse } from 'next/server';
import { supabaseAdmin } from '@/lib/supabase';
import { validateAdmin } from '@/lib/api-auth';

export async function POST(req: NextRequest) {
  if (!validateAdmin(req)) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const body = await req.json();
    const { id } = body;

    if (!id) {
      return NextResponse.json({ error: 'Brief id is required' }, { status: 400 });
    }

    const { error } = await supabaseAdmin
      .from('briefs')
      .update({ status: 'archived' })
      .eq('id', id);

    if (error) throw error;

    return NextResponse.json({ message: 'Brief rejected' });
  } catch (err) {
    console.error('Admin reject error:', err);
    return NextResponse.json(
      { error: 'Failed to reject brief' },
      { status: 500 }
    );
  }
}
