// Supabase Edge Function: combined welcome + ₹49 offer mail.
// Deploy: supabase functions deploy welcome-mail --no-verify-jwt
// Secrets: RESEND_API_KEY (existing). Cron secret vault me hai
// ('welcome_mail_cron_secret'), RPC welcome_mail_cron_secret_ok se verify.
// pg_cron har 5 minute bulata hai. Claim SQL me atomic hai
// (claim_welcome_mail_candidates): ek user ek hi baar, purane users
// migration me mark ho chuke hain, sirf verified-email naye signup.
// Unsubscribe: GET ?action=unsubscribe&token=<uuid> — offer mail band,
// OTP/receipt band nahi.

import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';
import { jsonRes } from '../_shared/cors.ts';
import { logSentEmail, providerIdFrom } from '../_shared/emailLog.ts';

const FROM = 'RailwayPrep <support@railwayprep.com>';

function firstName(fullName: string | null): string {
  const name = (fullName || '').trim().split(/\s+/)[0] || '';
  return name && !name.includes('@') ? name : '';
}

function buildMail(name: string, unsubscribeUrl: string) {
  const subject = name
    ? `Welcome to RailwayPrep, ${name} — your ₹40 Study Wallet is ready`
    : 'Welcome to RailwayPrep — your ₹40 Study Wallet is ready';
  const claimUrl = 'https://railwayprep.com/pass-pro?utm_source=email&utm_medium=welcome';
  const greeting = name ? `Welcome to RailwayPrep, ${name}` : 'Welcome to RailwayPrep';
  const html = `<!doctype html><html><body style="margin:0;background:#f6f7fb;font-family:Arial,Helvetica,sans-serif;color:#17233b">
<div style="max-width:560px;margin:0 auto;padding:28px 18px">
<div style="background:#ffffff;border-radius:16px;padding:28px 24px;border:1px solid #e6e9f2">
<div style="font-size:13px;font-weight:700;letter-spacing:.08em;color:#f97316">RAILWAYPREP</div>
<h1 style="font-size:24px;margin:12px 0 8px">${greeting}</h1>
<p style="font-size:15px;line-height:1.6;margin:0 0 14px">Congratulations! Your free account is ready and <b>₹40 Study Wallet</b> has been added to it.</p>
<div style="background:#fff7ed;border:1px solid #fed7aa;border-radius:12px;padding:16px;margin:0 0 16px">
<div style="font-size:13px;font-weight:700;color:#9a3412">YOUR WELCOME OFFER</div>
<div style="font-size:19px;font-weight:800;margin:6px 0">Pass Pro — 18 months for just ₹49</div>
<p style="font-size:14px;line-height:1.6;margin:0">Regular price ₹99. Your ₹40 wallet + ₹10 welcome gift brings it down to ₹49 — one payment, no auto-debit.</p>
</div>
<p style="text-align:center;margin:0 0 16px"><a href="${claimUrl}" style="display:inline-block;background:#f97316;color:#ffffff;text-decoration:none;font-weight:700;font-size:15px;padding:13px 26px;border-radius:10px">Claim ₹49 Pass Pro</a></p>
<p style="font-size:14px;line-height:1.6;margin:0 0 12px">Not ready yet? Start free — daily Live Mock at 9 AM, PYQs and notes are open for you.</p>
<p style="font-size:14px;line-height:1.6;margin:0 0 16px">Refer a friend: when they buy Pass Pro for ₹49 or more, you get a <b>₹40 Referral Credit</b> — redeem it for a free 3-month Pass. No limit.</p>
<p style="font-size:14px;margin:0">— Team RailwayPrep</p>
</div>
<p style="font-size:12px;color:#7a8499;text-align:center;margin:16px 0 0">You received this because you created a RailwayPrep account. <a href="${unsubscribeUrl}" style="color:#7a8499">Unsubscribe from offer emails</a></p>
</div></body></html>`;
  const text = `${greeting}\n\nCongratulations! Your free account is ready and ₹40 Study Wallet has been added to it.\n\nYour welcome offer\nPass Pro — 18 months for just ₹49\nRegular price ₹99. Your ₹40 wallet + ₹10 welcome gift brings it down to ₹49 — one payment, no auto-debit.\n\nClaim ₹49 Pass Pro: ${claimUrl}\n\nNot ready yet? Start free — daily Live Mock at 9 AM, PYQs and notes are open for you.\n\nRefer a friend: when they buy Pass Pro for ₹49 or more, you get a ₹40 Referral Credit — redeem it for a free 3-month Pass. No limit.\n\n— Team RailwayPrep\n\nYou received this because you created a RailwayPrep account. Unsubscribe from offer emails: ${unsubscribeUrl}`;
  return { subject, html, text };
}

Deno.serve(async (req) => {
  const url = Deno.env.get('SUPABASE_URL');
  const key = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');
  if (!url || !key) return jsonRes({ error: 'not configured' }, 500, {});
  const admin = createClient(url, key);
  const reqUrl = new URL(req.url);

  // One-click unsubscribe (login nahi chahiye, token hi saboot hai).
  if (reqUrl.searchParams.get('action') === 'unsubscribe') {
    const token = reqUrl.searchParams.get('token') || '';
    let ok = false;
    if (/^[0-9a-f-]{36}$/i.test(token)) {
      const { data } = await admin.rpc('unsubscribe_offer_email', { p_token: token });
      ok = data === true;
    }
    return new Response(
      `<!doctype html><html><body style="font-family:Arial,sans-serif;text-align:center;padding:48px 20px;color:#17233b"><h2>${ok ? 'Unsubscribed' : 'Link not valid'}</h2><p>${ok ? 'You will no longer receive offer emails from RailwayPrep. Account emails like OTP and receipts will still arrive.' : 'This unsubscribe link is not valid.'}</p><p><a href="https://railwayprep.com">railwayprep.com</a></p></body></html>`,
      { status: ok ? 200 : 400, headers: { 'Content-Type': 'text/html; charset=utf-8' } },
    );
  }

  // Cron-only send path.
  const secret = req.headers.get('x-cron-secret') || '';
  const { data: secretOk } = await admin.rpc('welcome_mail_cron_secret_ok', { p_secret: secret });
  if (!secretOk) return jsonRes({ error: 'unauthorized' }, 401, {});

  const resendKey = Deno.env.get('RESEND_API_KEY');
  if (!resendKey) return jsonRes({ error: 'RESEND_API_KEY not configured' }, 500, {});

  const { data: candidates, error } = await admin.rpc('claim_welcome_mail_candidates', { p_limit: 20 });
  if (error) return jsonRes({ error: String(error.message || error) }, 500, {});

  let sent = 0;
  let failed = 0;
  for (const c of candidates || []) {
    const unsubscribeUrl = `${url}/functions/v1/welcome-mail?action=unsubscribe&token=${c.unsubscribe_token}`;
    const mail = buildMail(firstName(c.full_name), unsubscribeUrl);
    try {
      const res = await fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: { Authorization: `Bearer ${resendKey}`, 'Content-Type': 'application/json' },
        body: JSON.stringify({
          from: FROM,
          to: [c.email],
          reply_to: 'support@railwayprep.com',
          subject: mail.subject,
          html: mail.html,
          text: mail.text,
          headers: { 'List-Unsubscribe': `<${unsubscribeUrl}>` },
        }),
      });
      if (!res.ok) throw new Error(`Resend ${res.status}`);
      await logSentEmail({
        to: c.email, subject: mail.subject, type: 'welcome',
        providerId: await providerIdFrom(res), userId: c.user_id, recipientName: c.full_name,
      });
      sent++;
    } catch (e) {
      failed++;
      console.warn('welcome mail failed, claim released for retry:', String(e));
      await admin.rpc('release_welcome_mail_claim', { p_user_id: c.user_id }).catch(() => {});
    }
  }
  return jsonRes({ ok: true, claimed: (candidates || []).length, sent, failed }, 200, {});
});
