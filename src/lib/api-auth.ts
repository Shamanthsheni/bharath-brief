import { NextRequest, NextResponse } from 'next/server';
import { supabaseAdmin } from './supabase';

/* ──────────────────────────────────────────────────────────
   API Key Authentication Middleware
   ────────────────────────────────────────────────────────── */

interface AuthResult {
  valid: boolean;
  error?: NextResponse;
  apiKeyId?: string;
}

/** Validate API key from X-API-Key header and enforce rate limits */
export async function validateApiKey(req: NextRequest): Promise<AuthResult> {
  const apiKey = req.headers.get('X-API-Key') || req.headers.get('x-api-key');

  if (!apiKey) {
    return {
      valid: false,
      error: NextResponse.json(
        {
          error: 'Missing API key',
          message: 'Your API key is missing, invalid, or no longer active.',
          docs: '/api-docs',
        },
        { status: 401 }
      ),
    };
  }

  // Look up the key
  const { data: keyRecord, error } = await supabaseAdmin
    .from('api_keys')
    .select('*')
    .eq('api_key', apiKey)
    .eq('is_active', true)
    .single();

  if (error || !keyRecord) {
    return {
      valid: false,
      error: NextResponse.json(
        {
          error: 'Invalid API key',
          message: 'Your API key is missing, invalid, or no longer active.',
          docs: '/api-docs',
        },
        { status: 401 }
      ),
    };
  }

  // Check if rate limit needs daily reset
  const today = new Date().toISOString().split('T')[0];
  if (keyRecord.last_reset !== today) {
    await supabaseAdmin
      .from('api_keys')
      .update({ requests_today: 0, last_reset: today })
      .eq('id', keyRecord.id);
    keyRecord.requests_today = 0;
  }

  // Enforce daily limit
  if (keyRecord.requests_today >= keyRecord.daily_limit) {
    return {
      valid: false,
      error: NextResponse.json(
        {
          error: 'Rate limit exceeded',
          message: "You've reached the request limit for your current API tier.",
          limit: keyRecord.daily_limit,
          reset: 'midnight UTC',
          docs: '/api-docs',
        },
        { status: 429 }
      ),
    };
  }

  // Increment counters
  await supabaseAdmin
    .from('api_keys')
    .update({
      requests_today: keyRecord.requests_today + 1,
      total_requests: (keyRecord.total_requests || 0) + 1,
    })
    .eq('id', keyRecord.id);

  return { valid: true, apiKeyId: keyRecord.id };
}

/** Validate admin password from Authorization header */
export function validateAdmin(req: NextRequest): boolean {
  const auth = req.headers.get('Authorization');
  if (!auth) return false;

  const password = auth.replace('Bearer ', '');
  return password === process.env.ADMIN_PASSWORD;
}
