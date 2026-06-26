import { NextRequest, NextResponse } from 'next/server';
import { supabaseAdmin } from '@/lib/supabase';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { name, org, email } = body;

    if (!name || !email) {
      return NextResponse.json(
        { error: 'name and email are required' },
        { status: 400 }
      );
    }

    // Check if email already has a key
    const { data: existing } = await supabaseAdmin
      .from('api_keys')
      .select('api_key, tier, daily_limit')
      .eq('email', email)
      .eq('is_active', true)
      .single();

    if (existing) {
      return NextResponse.json({
        message: 'API key already exists for this email',
        api_key: existing.api_key,
        tier: existing.tier,
        daily_limit: existing.daily_limit,
      });
    }

    // Create new key
    const { data: newKey, error } = await supabaseAdmin
      .from('api_keys')
      .insert({
        name,
        org: org || null,
        email,
      })
      .select('api_key, tier, daily_limit')
      .single();

    if (error) throw error;

    return NextResponse.json({
      message: 'API key created successfully',
      api_key: newKey.api_key,
      tier: newKey.tier,
      daily_limit: newKey.daily_limit,
    }, { status: 201 });
  } catch (err) {
    console.error('API /v1/keys error:', err);
    return NextResponse.json(
      { error: 'Failed to create API key' },
      { status: 500 }
    );
  }
}
