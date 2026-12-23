// Supabase Edge Function: ONE reminder email to students who signed up
// ~24h ago but never verified the email OTP (Pending OTP).
// Deploy: supabase functions deploy pending-otp-reminder --no-verify-jwt
// Secrets: RESEND_API_KEY (existing). The cron secret lives only in
//          vault ('pending_otp_cron_secret', generated in-database by
//          20261219_admin_pending_otp.sql) and is validated through the
//          service-role-only RPC pending_otp_cron_secret_ok, so it never
//          leaves the database. If PENDING_OTP_CRON_SECRET env is set,
//          it takes precedence.
// Called daily 10:00 IST by pg_cron (x-cron-secret header). No OTP is
// sent in the reminder — the old code has expired; the student logs in
// and requests a fresh code. Each user is reminded at most once
// (pending_otp_reminders claim row). No account is ever deleted here.

import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';
import { jsonRes } from '../_shared/cors.ts';

import { logSentEmail, providerIdFrom } from '../_shared/emailLog.ts';

const FROM = 'RailwayPrep <no-reply@railwayprep.com>';
const LOGIN_URL = 'https://railwayprep.com/login';

async function sendReminder(apiKey: string, to: string, fullName: string | null) {
  const firstName = (fullName || '').trim().split(/\s+/)[0];
  const greeting = firstName ? `Hello ${firstName},` : 'Hello,';
  const text = [
    greeting,
    '',
    'Your RailwayPrep account is almost ready — it is stopped at just one step: email verification.',
    '',
    'To finish, open the login page and sign in with your email and password. We will send you a fresh 6-digit verification code; enter it and your account will be verified.',
    '',
    `Login here: ${LOGIN_URL}`,
    '',
    'After verification you can attempt free mock tests, check answer keys and track your All-India rank.',
    '',
    'If you did not create this account, you can ignore this email.',
    '',
    'RailwayPrep',
  ].join('\n');
  const res = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: { Authorization: `Bearer ${apiKey}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({
      from: FROM,
      to: [to],
      subject: 'One step left: verify your RailwayPrep account',
      text,
    }),
  });
  if (!res.ok) throw new Error(`Resend ${res.status}: ${await res.text()}`);
  await logSentEmail({ to, subject: 'One step left: verify your RailwayPrep account', type: 'otp', providerId: await providerIdFrom(res) });
}

Deno.serve(async (req) => {
  try {
    if (req.method !== 'POST') return jsonRes({ error: 'POST only' }, 405, {});
    const admin = createClient(
      Deno.env.get('SUPABASE_URL')!,
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!,
    );
    const provided = req.headers.get('x-cron-secret');
    const envSecret = Deno.env.get('PENDING_OTP_CRON_SECRET');
    let authorized = false;
    if (envSecret) {
      authorized = provided === envSecret;
    } else if (provided) {
      const { data: ok, error: okErr } = await admin.rpc(
        'pending_otp_cron_secret_ok',
        { p_secret: provided },
      );
      authorized = !okErr && ok === true;
    }
    if (!authorized) {
      return jsonRes({ error: 'Unauthorized' }, 401, {});
    }
    const resendKey = Deno.env.get('RESEND_API_KEY');
    if (!resendKey) return jsonRes({ error: 'RESEND_API_KEY not configured' }, 500, {});

    const { data: candidates, error } = await admin.rpc(
      'pending_otp_reminder_candidates',
      { p_limit: 100 },
    );
    if (error) throw error;

    let sent = 0;
    let skipped = 0;
    let failed = 0;
    for (const c of candidates || []) {
      // Claim first so a second run can never send a duplicate.
      const { data: claimed, error: claimErr } = await admin.rpc(
        'pending_otp_claim_reminder',
        { p_user_id: c.user_id },
      );
      if (claimErr || !claimed) {
        skipped++;
        continue;
      }
      try {
        await sendReminder(resendKey, c.email, c.full_name);
        sent++;
      } catch (e) {
        // Send failed: release the claim so tomorrow's run can retry.
        console.warn('Pending OTP reminder failed:', c.user_id, String(e));
        await admin.rpc('pending_otp_unclaim_reminder', { p_user_id: c.user_id });
        failed++;
      }
    }

    return jsonRes(
      { ok: true, candidates: (candidates || []).length, sent, skipped, failed },
      200,
      {},
    );
  } catch (e) {
    return jsonRes({ error: String(e?.message || e) }, 500, {});
  }
});
