// Supabase Edge Function: abandoned Pass Pro checkout auto follow-up.
// Deploy: supabase functions deploy abandoned-checkout-followup --no-verify-jwt
// Secrets: RESEND_API_KEY (existing). Cron secret lives only in vault
// ('abandoned_followup_cron_secret', created by
// 20261221_abandoned_checkout_followup.sql) and is validated through the
// service-role-only RPC abandoned_followup_cron_secret_ok.
// Called hourly by pg_cron. Max 2 messages per lead (email + in-app bell
// notification each time); every guard (Pass active, payment completed,
// owner test account, student contacted support) is re-checked inside the
// atomic SQL claim, so this function can never message a converted lead.

import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';
import { jsonRes } from '../_shared/cors.ts';
import { buildAbandonedCheckoutEmail } from '../_shared/abandonedCheckoutEmail.ts';

const FROM = 'RailwayPrep Support <support@railwayprep.com>';

async function sendEmail(apiKey: string, to: string, mail: { subject: string; html: string; text: string }) {
  const res = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: { Authorization: `Bearer ${apiKey}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({
      from: FROM,
      to: [to],
      reply_to: 'support@railwayprep.com',
      subject: mail.subject,
      html: mail.html,
      text: mail.text,
    }),
  });
  if (!res.ok) throw new Error(`Resend ${res.status}: ${await res.text()}`);
}

Deno.serve(async (req) => {
  try {
    if (req.method !== 'POST') return jsonRes({ error: 'POST only' }, 405, {});
    const admin = createClient(
      Deno.env.get('SUPABASE_URL')!,
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!,
    );
    const provided = req.headers.get('x-cron-secret');
    let authorized = false;
    if (provided) {
      const { data: ok, error: okErr } = await admin.rpc(
        'abandoned_followup_cron_secret_ok',
        { p_secret: provided },
      );
      authorized = !okErr && ok === true;
    }
    if (!authorized) return jsonRes({ error: 'Unauthorized' }, 401, {});

    const resendKey = Deno.env.get('RESEND_API_KEY');
    if (!resendKey) return jsonRes({ error: 'RESEND_API_KEY not configured' }, 500, {});

    const { data: candidates, error } = await admin.rpc(
      'abandoned_followup_candidates',
      { p_limit: 50 },
    );
    if (error) throw error;

    let sent = 0;
    let skipped = 0;
    let failed = 0;
    for (const c of candidates || []) {
      const stage = c.stage === 2 ? 2 : 1;
      // Atomic claim re-checks all guards; false = converted/stopped/
      // already claimed, so nothing is sent.
      const { data: claimed, error: claimErr } = await admin.rpc(
        'abandoned_followup_claim',
        { p_lead_id: c.lead_id, p_stage: stage },
      );
      if (claimErr || !claimed) {
        skipped++;
        continue;
      }
      try {
        const mail = buildAbandonedCheckoutEmail({
          studentName: c.full_name || undefined,
          amountInr: Number(c.amount || 49),
          stage,
          failureReason: c.failure_reason,
        });
        await sendEmail(resendKey, c.email, mail);
        // In-app bell notification; dedupe_key makes a retry harmless.
        await admin.from('user_notifications').insert({
          user_id: c.user_id,
          kind: 'admin_personal',
          title: mail.notificationTitle,
          body: mail.notificationBody,
          link: '/pass-pro',
          dedupe_key: `abandoned_checkout_${c.payment_id}_stage${stage}`,
        });
        await admin.rpc('abandoned_followup_mark_sent', {
          p_lead_id: c.lead_id,
          p_stage: stage,
        });
        sent++;
      } catch (e) {
        console.warn('Abandoned follow-up failed:', c.lead_id, String(e));
        await admin.rpc('abandoned_followup_unclaim', {
          p_lead_id: c.lead_id,
          p_stage: stage,
        });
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
