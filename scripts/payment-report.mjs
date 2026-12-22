#!/usr/bin/env node
/**
 * RailwayPrep daily payment reconciliation report.
 *
 * Usage:
 *   SUPABASE_URL=https://<project>.supabase.co \
 *   SUPABASE_SERVICE_ROLE_KEY=<service-role-key> \
 *   node scripts/payment-report.mjs [--send]
 *
 * Prints a markdown summary: activation-pending payments (paid on
 * Razorpay, Pass not active), activated today (IST),
 * Pass Pro expiring in 7 days. With --send AND both TELEGRAM_BOT_TOKEN and
 * TELEGRAM_ADMIN_CHAT_ID set, also sends it to that Telegram chat.
 * Without --send it never sends anything.
 */
const SUPABASE_URL = (process.env.SUPABASE_URL || '').replace(/\/$/, '');
const SERVICE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY || '';

if (!SUPABASE_URL || !SERVICE_KEY) {
  console.error('Missing SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY env vars.');
  process.exit(1);
}

async function rest(pathAndQuery) {
  const res = await fetch(`${SUPABASE_URL}/rest/v1/${pathAndQuery}`, {
    headers: { apikey: SERVICE_KEY, Authorization: `Bearer ${SERVICE_KEY}` },
  });
  if (!res.ok) throw new Error(`HTTP ${res.status} ${await res.text()}`);
  return res.json();
}

const istDayStart = () => {
  const now = new Date();
  const ist = new Date(now.getTime() + (5.5 * 60 + now.getTimezoneOffset()) * 60000);
  ist.setHours(0, 0, 0, 0);
  return new Date(ist.getTime() - (5.5 * 60 + now.getTimezoneOffset()) * 60000).toISOString();
};

const pending = await rest(
  'pass_pro_payments?select=id,user_email,amount,plan_key,utr_or_payment_id,created_at&status=eq.pending&utr_or_payment_id=like.pay_*&order=created_at.asc'
);
const activated = await rest(
  `pass_pro_payments?select=id,user_email,amount,plan_key,verified_at&status=in.(approved,verified)&verified_at=gte.${istDayStart()}&order=verified_at.desc`
);
const soon = new Date(Date.now() + 7 * 86400000).toISOString();
const expiring = await rest(
  `profiles?select=email,full_name,pass_pro_plan,pass_pro_expires_at&is_pass_pro=eq.true&pass_pro_expires_at=gte.${new Date().toISOString()}&pass_pro_expires_at=lt.${soon}&order=pass_pro_expires_at.asc`
);

const sum = (rows) => rows.reduce((s, r) => s + Number(r.amount || 0), 0);
const lines = [
  `# RailwayPrep payment report — ${new Date().toLocaleDateString('en-IN', { timeZone: 'Asia/Kolkata' })}`,
  '',
  `## Activation Pending (${pending.length}, ₹${sum(pending)})`,
  ...pending.map((p) => `- ${p.user_email} · ₹${p.amount} · ${p.plan_key || '-'} · Payment ID ${p.utr_or_payment_id || '-'} · ${p.created_at}`),
  '',
  `## Activated today (${activated.length}, ₹${sum(activated)})`,
  ...activated.map((p) => `- ${p.user_email} · ₹${p.amount} · ${p.plan_key || '-'} · ${p.verified_at}`),
  '',
  `## Pass Pro expiring in 7 days (${expiring.length})`,
  ...expiring.map((p) => `- ${p.email} · ${p.pass_pro_plan || '-'} · expires ${p.pass_pro_expires_at}`),
];
const report = lines.join('\n');
console.log(report);

if (process.argv.includes('--send')) {
  const token = process.env.TELEGRAM_BOT_TOKEN;
  const chatId = process.env.TELEGRAM_ADMIN_CHAT_ID;
  if (!token || !chatId) {
    console.error('--send needs TELEGRAM_BOT_TOKEN and TELEGRAM_ADMIN_CHAT_ID; not sent.');
    process.exit(1);
  }
  const res = await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ chat_id: chatId, text: report.slice(0, 4000) }),
  });
  console.log(res.ok ? 'Sent to Telegram.' : `Telegram send failed: HTTP ${res.status}`);
}
