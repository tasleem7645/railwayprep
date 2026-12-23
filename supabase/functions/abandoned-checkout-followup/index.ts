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
import { buildOwnerAlert } from '../_shared/ownerAlert.ts';

import { logSentEmail, providerIdFrom } from '../_shared/emailLog.ts';

const FROM = 'RailwayPrep Support <support@railwayprep.com>';

// Owner reporting (21 Dec 2026 preview): instant Telegram alerts to the
// owner via the EXISTING admin bot secrets (same ones telegram-notify
// uses; edge-function secrets are project-wide). Runs only AFTER student
// messages and never throws — an alert failure must not block a student
// follow-up. Failed alerts stay pending and retry next hourly run.
async function sendOwnerAlerts(admin: ReturnType<typeof createClient>) {
  const botToken = (Deno.env.get('TELEGRAM_ADMIN_BOT_TOKEN') || Deno.env.get('TELEGRAM_BOT_TOKEN') || '').trim();
  const chatId = (Deno.env.get('TELEGRAM_ADMIN_CHAT_ID') || '').trim();
  let alerted = 0;
  try {
    await admin.rpc('owner_alert_collect');
    if (!botToken || !chatId) return alerted;
    const { data: pending } = await admin.rpc('owner_alert_claim_pending', { p_limit: 20 });
    for (const ev of pending || []) {
      try {
        const res = await fetch(`https://api.telegram.org/bot${botToken}/sendMessage`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            chat_id: chatId,
            text: buildOwnerAlert(ev),
            parse_mode: 'HTML',
            disable_web_page_preview: true,
          }),
        });
        const body = await res.json().catch(() => ({}));
        if (!res.ok || body?.ok === false) throw new Error(`Telegram ${res.status}`);
        await admin.rpc('owner_alert_mark', { p_event_key: ev.event_key, p_ok: true });
        alerted++;
      } catch (e) {
        await admin.rpc('owner_alert_mark', {
          p_event_key: ev.event_key, p_ok: false, p_error: String(e),
        }).catch(() => {});
      }
    }
  } catch (e) {
    console.warn('Owner alerts failed (student follow-up unaffected):', String(e));
  }
  return alerted;
}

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
  await logSentEmail({ to, subject: mail.subject, type: 'abandoned', providerId: await providerIdFrom(res) });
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
        // Owner alert for this message (unique event_key, test accounts
        // filtered in SQL). Failure here never undoes the student send.
        await admin.rpc('owner_alert_enqueue', {
          p_event_key: `message_sent:${c.lead_id}:stage${stage}`,
          p_event_type: 'message_sent',
          p_lead_id: c.lead_id,
          p_stage: stage,
        }).catch(() => {});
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

    // Owner alerts last: new leads / conversions / replies collected from
    // state changes + message_sent events enqueued above.
    const ownerAlerts = await sendOwnerAlerts(admin);

    return jsonRes(
      { ok: true, candidates: (candidates || []).length, sent, skipped, failed, ownerAlerts },
      200,
      {},
    );
  } catch (e) {
    return jsonRes({ error: String(e?.message || e) }, 500, {});
  }
});
