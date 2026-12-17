// Supabase Edge Function: Mobile Number + Password Login via Admin Email Lookup
// Deploy: supabase functions deploy mobile-password-auth --no-verify-jwt
// Required Secrets: SUPABASE_URL, SUPABASE_ANON_KEY, SUPABASE_SERVICE_ROLE_KEY

import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';
import { getCorsHeaders } from '../_shared/cors.ts';

function normalizeIndianPhone(raw: unknown): { digits: string; e164: string } | null {
  let d = String(raw || '').replace(/\D/g, '');
  if (d.length === 12 && d.startsWith('91')) {
    d = d.slice(2);
  } else if (d.length === 11 && d.startsWith('0')) {
    d = d.slice(1);
  }
  if (!/^[6-9]\d{9}$/.test(d)) return null;
  return { digits: d, e164: `+91${d}` };
}

Deno.serve(async (req) => {
  const corsHeaders = getCorsHeaders(req, { methods: 'POST, OPTIONS' });
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }
  if (req.method !== 'POST') {
    return new Response(JSON.stringify({ error: 'Method not allowed' }), {
      status: 405,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }

  try {
    const SUPABASE_URL = Deno.env.get('SUPABASE_URL') || '';
    const SUPABASE_ANON_KEY = Deno.env.get('SUPABASE_ANON_KEY') || '';
    const SUPABASE_SERVICE_ROLE_KEY = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') || '';

    if (!SUPABASE_URL || !SUPABASE_ANON_KEY || !SUPABASE_SERVICE_ROLE_KEY) {
      return new Response(JSON.stringify({ error: 'Auth service secrets missing.' }), {
        status: 503,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    const body = await req.json().catch(() => ({}));
    const phone = normalizeIndianPhone(body?.identifier);
    const password = typeof body?.password === 'string' ? body.password : '';

    if (!phone) {
      return new Response(
        JSON.stringify({ error: 'Please enter a valid 10-digit Indian mobile number.' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }
    if (!password || password.length > 128) {
      return new Response(
        JSON.stringify({ error: 'Invalid mobile number or password.' }),
        { status: 401, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    const adminClient = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY, {
      auth: { persistSession: false, autoRefreshToken: false },
    });

    // Per-phone throttling: credential stuffing must not rely only on
    // Supabase Auth limits (all attempts share this function's egress IP).
    // 5 failures -> 15-minute lock for that number. Hash the number so the
    // attempts table does not store raw phone numbers.
    const phoneHashBuf = await crypto.subtle.digest(
      'SHA-256',
      new TextEncoder().encode(`rp-mobile-auth:${phone.digits}`)
    );
    const phoneHash = Array.from(new Uint8Array(phoneHashBuf))
      .map((b) => b.toString(16).padStart(2, '0'))
      .join('');
    const { data: attemptRow } = await adminClient
      .from('mobile_auth_attempts')
      .select('fail_count, locked_until')
      .eq('phone_hash', phoneHash)
      .maybeSingle();
    if (attemptRow?.locked_until && new Date(attemptRow.locked_until).getTime() > Date.now()) {
      return new Response(
        JSON.stringify({ error: 'Too many failed attempts. Please wait 15 minutes and try again, or use Forgot Password.' }),
        { status: 429, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }
    const recordFailure = async () => {
      try {
        const next = Number(attemptRow?.fail_count || 0) + 1;
        await adminClient.from('mobile_auth_attempts').upsert({
          phone_hash: phoneHash,
          fail_count: next >= 5 ? 0 : next,
          locked_until: next >= 5 ? new Date(Date.now() + 15 * 60 * 1000).toISOString() : null,
          updated_at: new Date().toISOString(),
        });
      } catch {}
    };

    const { data: profRow, error: profErr } = await adminClient
      .from('profiles')
      .select('id')
      .in('phone', [phone.e164, phone.digits])
      .limit(1)
      .maybeSingle();

    if (profErr || !profRow?.id) {
      await recordFailure();
      return new Response(
        JSON.stringify({ error: 'Invalid mobile number or password.' }),
        { status: 401, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    const { data: adminUserData, error: adminUserErr } = await adminClient.auth.admin.getUserById(
      profRow.id
    );
    const resolvedEmail = adminUserData?.user?.email;
    if (adminUserErr || !resolvedEmail) {
      return new Response(
        JSON.stringify({ error: 'Invalid mobile number or password.' }),
        { status: 401, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    const anonClient = createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
      auth: { persistSession: false, autoRefreshToken: false },
    });
    const { data: authData, error: signInErr } = await anonClient.auth.signInWithPassword({
      email: resolvedEmail,
      password,
    });

    if (signInErr || !authData?.session) {
      await recordFailure();
      const msg = String(signInErr?.message || '').toLowerCase();
      if (msg.includes('email not confirmed')) {
        return new Response(
          JSON.stringify({
            error: 'Please verify your email link first (check Inbox/Spam) before signing in.',
          }),
          { status: 401, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
      }
      return new Response(
        JSON.stringify({ error: 'Invalid mobile number or password.' }),
        { status: 401, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    try {
      await adminClient.from('mobile_auth_attempts').delete().eq('phone_hash', phoneHash);
    } catch {}
    return new Response(
      JSON.stringify({ session: authData.session, user: authData.user }),
      { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  } catch (err) {
    return new Response(JSON.stringify({ error: 'Unable to sign in right now. Please try again.' }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }
});
