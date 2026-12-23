// Supabase Edge Function: Real-Time Private Admin Telegram Bot + Webhook + Instant Alerts
// Deploy: supabase functions deploy telegram-notify --no-verify-jwt
// Recommended Secrets (Option A - Private Admin Bot):
//   TELEGRAM_ADMIN_BOT_TOKEN  (dedicated @RailwayPrepAdminBot token from @BotFather)
//   TELEGRAM_ADMIN_CHAT_ID     (your numeric Telegram user ID)
//   GSHEETS_WEBHOOK_URL        (Google Apps Script /exec URL)
//   GSHEETS_WEBHOOK_SECRET     (shared secret for Apps Script sheet sync)
// Fallback Secret:
//   TELEGRAM_BOT_TOKEN         (used only for outbound alerts if TELEGRAM_ADMIN_BOT_TOKEN is unset)

import { createClient, type SupabaseClient } from 'https://esm.sh/@supabase/supabase-js@2';
import { getCorsHeaders, jsonRes as sendJsonRes } from '../_shared/cors.ts';
import {
  buildReceiptNo,
  syncFullLedgerToGoogleSheets,
  syncSinglePaymentToGoogleSheets,
  syncSingleProfileToGoogleSheets,
  toIstString,
  type SheetsSyncConfig,
} from '../_shared/ledgerSync.ts';
import { buildAbandonedDigestSection } from '../_shared/ownerAlert.ts';
import { renderStyleBCard } from './card.ts';

async function registerAdminTelegramWebhook(
  adminBotToken: string,
  supabaseUrl: string,
  serviceRoleKey: string,
  explicitSecret: string
) {
  const webhookUrl = `${supabaseUrl.replace(/\/$/, '')}/functions/v1/telegram-notify`;
  const secretToken = await computeWebhookSecret(adminBotToken, serviceRoleKey, explicitSecret);

  const [meRes, whRes, cmdRes] = await Promise.all([
    tgCall(adminBotToken, 'getMe', {}),
    tgCall(adminBotToken, 'setWebhook', {
      url: webhookUrl,
      secret_token: secretToken,
      allowed_updates: ['message', 'callback_query'],
      drop_pending_updates: false,
    }),
    tgCall(adminBotToken, 'setMyCommands', { commands: PHASE1_COMMANDS }),
    tgCall(adminBotToken, 'setChatMenuButton', { menu_button: { type: 'commands' } }),
  ]);

  return {
    ok: Boolean(whRes?.ok),
    bot_username: meRes?.result?.username || '',
    webhook_url: webhookUrl,
    telegram_response: whRes,
    commands_ok: Boolean(cmdRes?.ok),
  };
}

function escHtml(val: unknown): string {
  return String(val ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

async function computeDigestSecret(botToken: string): Promise<string> {
  if (!botToken) return '';
  const data = new TextEncoder().encode(`${botToken}:railwayprep-digest`);
  const hashBuf = await crypto.subtle.digest('SHA-256', data);
  return Array.from(new Uint8Array(hashBuf))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('')
    .slice(0, 48);
}

async function computeWebhookSecret(botToken: string, serviceKey: string, explicitSecret: string): Promise<string> {
  if (explicitSecret) return explicitSecret.replace(/[^A-Za-z0-9_-]/g, '').slice(0, 64);
  if (!botToken || !serviceKey) return '';
  const data = new TextEncoder().encode(`railwayprep-tg-admin:${botToken}:${serviceKey.slice(0, 32)}`);
  const hashBuf = await crypto.subtle.digest('SHA-256', data);
  const bytes = Array.from(new Uint8Array(hashBuf));
  const b64 = btoa(String.fromCharCode(...bytes))
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
    .replace(/=+$/g, '');
  return b64.slice(0, 48);
}

async function tgCall(botToken: string, method: string, payload: Record<string, unknown>) {
  const res = await fetch(`https://api.telegram.org/bot${botToken}/${method}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  return res.json().catch(() => ({ ok: false, description: `HTTP ${res.status}` }));
}

// Razorpay-only since 2026-12-22: a payment needs admin action only when
// money was captured (real pay_ id) but Pass activation is still pending.
// An order-only pending row is an incomplete checkout — never actionable,
// so it can never be approved into a free Pass from an old button.
function isActivationPending(p: Record<string, unknown>): boolean {
  return p.status === 'pending' && String(p.utr_or_payment_id || '').startsWith('pay_');
}

function buildPaymentCard(p: Record<string, unknown>, studentName = '') {
  const pid = String(p.id || '');
  const receipt = buildReceiptNo(p);
  const name = studentName || String(p.user_email || '').split('@')[0] || 'Aspirant';
  const istTime = toIstString(p.created_at as string | null) || toIstString(new Date().toISOString());
  const notesLine = p.notes ? `\n• Note: <i>${escHtml(p.notes)}</i>` : '';

  const text =
    `💳 <b>Pass Pro — Activation Pending</b>\n` +
    `• Receipt: <code>${escHtml(receipt)}</code>\n` +
    `• Student: <b>${escHtml(name)}</b>\n` +
    `• Amount: <b>₹${escHtml(p.amount ?? 99)}</b> (Razorpay)\n` +
    `• Payment ID: <code>${escHtml(p.utr_or_payment_id || '-')}</code>\n` +
    `• Submitted: ${escHtml(istTime)} IST` +
    notesLine;

  const reply_markup =
    isActivationPending(p) && pid
      ? {
          inline_keyboard: [
            [
              { text: '✅ Activate Pass Pro', callback_data: `pay_ok:${pid}` },
            ],
            [{ text: '🌐 Admin Queue', url: 'https://railwayprep.com' }],
          ],
        }
      : {
          inline_keyboard: [[{ text: '🌐 Open RailwayPrep', url: 'https://railwayprep.com' }]],
        };

  return { text, reply_markup };
}

function buildReportCard(r: Record<string, unknown>) {
  const rid = String(r.id || '');
  const preview = String(r.question_preview || '').trim().slice(0, 160);
  const text =
    `🚩 <b>Question Error Report</b>\n` +
    `• Issue: <b>${escHtml(r.issue_type || 'Error')}</b>\n` +
    `• Shift: ${escHtml(r.shift_title || 'PYQ')} (Q.${escHtml(r.question_no ?? '-')})\n` +
    `• Reporter: Registered student\n` +
    `• Note: ${escHtml(r.issue_note || '-')}` +
    (preview ? `\n• Preview: <i>${escHtml(preview)}</i>` : '');

  const reply_markup = rid ? { inline_keyboard: [[
      { text: '✅ Resolve', callback_data: stampData('act', `rep_resolve_${rid}`) },
      { text: '🎁 Resolve + 50 points', callback_data: stampData('act', `rep_bounty_${rid}`) },
    ], [{ text: '🗑️ Dismiss', callback_data: stampData('act', `rep_dismiss_${rid}`) }]] } : undefined;

  return { text, reply_markup };
}

async function approvePaymentRecord(
  adminClient: SupabaseClient,
  sheetsCfg: SheetsSyncConfig,
  paymentId: string
) {
  const { data: pRow, error: pErr } = await adminClient
    .from('pass_pro_payments')
    .select('*')
    .eq('id', paymentId)
    .single();
  if (pErr || !pRow) return { ok: false, error: 'Payment record not found' };

  if (pRow.status === 'approved') {
    return { ok: true, alreadyApproved: true, payment: pRow, sheetSync: null };
  }
  // Hard guard for old Telegram buttons: only a captured Razorpay payment
  // (pay_ id) may be activated. Order-only / manual rows are refused.
  if (!isActivationPending(pRow)) {
    return { ok: false, error: 'Not a paid Razorpay payment — activation refused. Incomplete checkouts need no action.' };
  }

  const nowIso = new Date().toISOString();
  const notesUpper = String(pRow.notes || '').toUpperCase();
  const amtNum = Number(pRow.amount || 99);
  const explicitPlan = String(pRow.plan_key || '').trim();
  const validityDays = explicitPlan === 'cbat_express_15d'
    ? 15
    : (explicitPlan === 'pass_pro_annual' || explicitPlan === 'maha_pack_vip')
      ? 547
      : (notesUpper.includes('15D') || notesUpper.includes('EXPRESS') || (amtNum > 0 && amtNum <= 25) ? 15 : 547);
  const expiresIso = new Date(Date.now() + validityDays * 86400 * 1000).toISOString();

  const { error: upPayErr } = await adminClient
    .from('pass_pro_payments')
    .update({ status: 'approved', verified_at: nowIso })
    .eq('id', paymentId);
  if (upPayErr) return { ok: false, error: upPayErr.message };

  const { error: upProfErr } = await adminClient
    .from('profiles')
    .update({
      is_pass_pro: true,
      pass_pro_plan: 'paid',
      pass_source: 'paid',
      pass_pro_expires_at: expiresIso,
      paid_until: expiresIso,
      updated_at: nowIso,
    })
    .eq('id', pRow.user_id);
  if (upProfErr) return { ok: false, error: upProfErr.message };

  if (Number(pRow.wallet_used_inr || 0) > 0) {
    try {
      await adminClient.rpc('_deduct_wallet_for_payment', { p_payment_id: paymentId });
    } catch {}
  }

  const sheetSync = await syncSinglePaymentToGoogleSheets(adminClient, sheetsCfg, paymentId, {
    sendReceiptEmail: true,
  }).catch((e) => ({ ok: false, error: String(e) }));

  return {
    ok: true,
    alreadyApproved: false,
    payment: { ...pRow, status: 'approved', verified_at: nowIso },
    sheetSync,
  };
}


async function buildStatsMessage(adminClient: SupabaseClient) {
  const [{ data: profiles }, { data: payments }, { data: openReports }, cacheRes] = await Promise.all([
    adminClient.from('profiles').select('id, pass_pro_plan, created_at').limit(5000),
    adminClient.from('pass_pro_payments').select('id, amount, status, created_at, utr_or_payment_id').limit(5000),
    adminClient.from('question_reports').select('id').eq('status', 'open').limit(500),
    adminClient.from('ai_explanation_cache').select('hit_count').limit(5000),
  ]);

  const profList = profiles || [];
  const payList = payments || [];
  const cacheList = !cacheRes.error && Array.isArray(cacheRes.data) ? cacheRes.data : [];
  const aiTotalHits = cacheList.reduce((s, r) => s + Number(r.hit_count || 1), 0);
  const todayIst = toIstString(new Date().toISOString()).slice(0, 10);

  const paidUsers = profList.filter((u) => u.pass_pro_plan === 'paid').length;
  const approvedPays = payList.filter((p) => p.status === 'approved');
  const pendingPays = payList.filter((p) => isActivationPending(p));
  const settledInr = approvedPays.reduce((s, p) => s + Number(p.amount || 0), 0);
  const todayUsers = profList.filter((u) => toIstString(u.created_at).slice(0, 10) === todayIst).length;

  // Owner reporting (21 Dec 2026 preview): abandoned-checkout scene in the
  // same nightly digest / /stats message. Skipped silently before the
  // owner-reporting migration is applied (converted_at column missing).
  let abandonedSection = '';
  try {
    const since = new Date(Date.now() - 3 * 24 * 3600 * 1000).toISOString();
    const [{ data: leads, error: leadsErr }, { data: tickets }] = await Promise.all([
      adminClient.from('abandoned_checkout_leads')
        .select('user_id, status, checkout_at, first_sent_at, second_sent_at, converted_at')
        .limit(5000),
      adminClient.from('support_tickets')
        .select('user_id, created_at').gte('created_at', since).limit(1000),
    ]);
    if (!leadsErr && Array.isArray(leads)) {
      const istDay = (v: unknown) => (v ? toIstString(v as string).slice(0, 10) : '');
      const yesterdayIst = istDay(new Date(Date.now() - 24 * 3600 * 1000).toISOString());
      const dayStats = (day: string) => ({
        newLeads: leads.filter((l) => istDay(l.checkout_at) === day).length,
        messagesSent: leads.filter((l) => istDay(l.first_sent_at) === day).length
          + leads.filter((l) => istDay(l.second_sent_at) === day).length,
        replies: (tickets || []).filter((t) => istDay(t.created_at) === day
          && leads.some((l) => l.user_id === t.user_id
            && new Date(t.created_at).getTime() >= new Date(l.checkout_at).getTime())).length,
        conversions: leads.filter((l) => istDay(l.converted_at) === day).length,
      });
      abandonedSection = buildAbandonedDigestSection(
        dayStats(todayIst),
        dayStats(yesterdayIst),
        leads.filter((l) => l.status === 'open').length,
      );
    }
  } catch (_e) { /* digest must never fail because of this section */ }

  return (
    `📊 <b>RailwayPrep PRO Admin Dashboard</b>\n` +
    `• Today's Signups (IST): <b>${todayUsers}</b>\n` +
    `• Total Registered Users: <b>${profList.length}</b>\n` +
    `• Paid VIP Pass Pro Users: <b>${paidUsers}</b>\n` +
    `• Settled Income: <b>₹${settledInr}</b> (${approvedPays.length} txns)\n` +
    `• Activation Pending (paid, Pass not active): <b>${pendingPays.length}</b>\n` +
    `• Open Question Reports: <b>${(openReports || []).length}</b>\n` +
    `• AI Cached Bank: <b>${cacheList.length} Qs</b> (${aiTotalHits} total serves)` +
    abandonedSection +
    `\n🕒 <i>${escHtml(toIstString(new Date().toISOString()))} IST</i>`
  );
}


// ---- Phase 1 (22 Dec 2026): read-only screens + notifications, Style B ----
// No data-changing action in Phase 1 (grant/report/sync band; Phase 2 me
// confirm+audit ke sath). Sirf emergency Activate (paid Razorpay pay_ guard)
// purana wala rakha hai, preview approval ke hisab se.
const PHASE1_COMMANDS = [
  { command: 'menu', description: 'Open home menu' },
  { command: 'dashboard', description: 'Dashboard summary' },
  { command: 'users', description: 'Search students' },
  { command: 'payments', description: 'Razorpay payments and revenue' },
  { command: 'growth', description: 'Growth summary' },
  { command: 'support', description: 'Support tickets and reports' },
  { command: 'content', description: 'Content, coupons and banners' },
  { command: 'health', description: 'System health' },
  { command: 'alerts', description: 'Notification settings' },
  { command: 'pending', description: 'Activation pending payments' },
  { command: 'help', description: 'Help and command list' },
];
type BotScreen = 'home'|'dashboard'|'users'|'payments'|'growth'|'support'|'content'|'health'|'alerts';
const CALLBACK_TTL_MS = 30 * 60 * 1000;
function stampData(prefix: string, value: string): string {
  return `${prefix}:${value}:${Math.floor(Date.now() / 60000).toString(36)}`;
}
function parseStamped(data: string, prefix: string): string | 'expired' | null {
  const m = new RegExp(`^${prefix}:([A-Za-z0-9_-]+):([0-9a-z]+)$`).exec(data);
  if (!m) return null;
  if (Date.now() - parseInt(m[2], 36) * 60000 > CALLBACK_TTL_MS) return 'expired';
  return m[1];
}
const ALERT_KINDS: Record<string, string> = {
  sale: '🎉 Sale', payment_failed: '⚠️ Payment failed', abandoned: '🛒 Incomplete payment',
  ticket: '💬 New ticket', ticket_reply: '💬 Student reply', question_report: '❓ Question report',
  signup: '🆕 New signup', fraud: '🚨 Fraud signal', pass_expiry: '⏰ Pass expiry',
  official_update: '📢 Official update', site_down: '🔴 Site down',
};
async function alertEnabled(adminClient: SupabaseClient, kind: string): Promise<boolean> {
  try {
    const { data } = await adminClient.from('bot_alert_settings').select('enabled').eq('kind', kind).maybeSingle();
    return data ? Boolean(data.enabled) : true;
  } catch { return true; }
}
const ADMIN_PANEL_BUTTON = { text: 'Open Admin Panel', web_app: { url: 'https://railwayprep.com/#admin' } };
function homeKeyboard(b: { payments: number; support: number; content: number }) {
  const badge = (n: number) => (n > 0 ? ` (${n})` : '');
  return { inline_keyboard: [
    [ADMIN_PANEL_BUTTON],
    [{ text: '📊 Dashboard', callback_data: stampData('nav', 'dashboard') },
     { text: '👥 Users', callback_data: stampData('nav', 'users') }],
    [{ text: `💰 Payments${badge(b.payments)}`, callback_data: stampData('nav', 'payments') },
     { text: '📈 Growth', callback_data: stampData('nav', 'growth') }],
    [{ text: `🎧 Support${badge(b.support)}`, callback_data: stampData('nav', 'support') },
     { text: `📝 Content${badge(b.content)}`, callback_data: stampData('nav', 'content') }],
    [{ text: '🩺 System Health', callback_data: stampData('nav', 'health') },
     { text: '🔔 Alerts', callback_data: stampData('nav', 'alerts') }],
    [{ text: '♻️ Refresh', callback_data: stampData('nav', 'home') }],
  ]};
}
function dashboardKeyboard() {
  return { inline_keyboard: [
    [ADMIN_PANEL_BUTTON],
    screenKeyboard('dashboard').inline_keyboard[0],
  ]};
}
function screenKeyboard(screen: BotScreen) {
  return { inline_keyboard: [[
    { text: '⬅️ Back', callback_data: stampData('nav', 'home') },
    { text: '🏠 Home', callback_data: stampData('nav', 'home') },
    { text: '♻️ Refresh', callback_data: stampData('nav', screen) },
  ]]};
}
const istDay = (v: unknown) => (v ? toIstString(v as string).slice(0, 10) : '');
async function getBadges(adminClient: SupabaseClient) {
  const [pay, tick, rep, cms] = await Promise.all([
    adminClient.from('pass_pro_payments').select('id,status,utr_or_payment_id').eq('status', 'pending').limit(500),
    adminClient.from('support_tickets').select('id').in('status', ['open', 'pending', 'new']).limit(500),
    adminClient.from('question_reports').select('id').eq('status', 'open').limit(500),
    adminClient.from('cms_content').select('kind,publish_date,status').eq('status', 'published').order('publish_date', { ascending: false }).limit(50),
  ]);
  const payments = (pay.data || []).filter((p) => isActivationPending(p)).length;
  const support = (tick.data || []).length + (rep.data || []).length;
  const today = istDay(new Date().toISOString());
  const kinds = new Set((cms.data || []).filter((c) => istDay(c.publish_date) === today).map((c) => c.kind));
  const content = Math.max(0, 2 - kinds.size);
  return { payments, support, content };
}
async function buildScreen(adminClient: SupabaseClient, screen: BotScreen, arg = ''): Promise<{ text: string; reply_markup: unknown }> {
  const now = `\n🕒 <i>${escHtml(toIstString(new Date().toISOString()))} IST</i>`;
  if (screen === 'home') {
    const b = await getBadges(adminClient);
    const stats = await buildStatsMessage(adminClient);
    return { text: `🟣 <b>RailwayPrep Admin</b>\n${stats}\n\nPlease select an option below.`, reply_markup: homeKeyboard(b) };
  }
  if (screen === 'dashboard') {
    return { text: await buildStatsMessage(adminClient), reply_markup: dashboardKeyboard() };
  }
  if (screen === 'users') {
    let q = adminClient.from('profiles').select('id,full_name,target_exam,pass_pro_plan,is_pass_pro,created_at').order('created_at', { ascending: false }).limit(10);
    if (arg) q = adminClient.from('profiles').select('id,full_name,target_exam,pass_pro_plan,is_pass_pro,created_at').ilike('full_name', `%${arg}%`).limit(10);
    const { data } = await q;
    const rows = data || [];
    const lines = rows.map((u) => `• <b>${escHtml(u.full_name || 'Student')}</b> — ${escHtml(u.target_exam || 'exam not selected')} · ${u.is_pass_pro ? '👑 PRO' : 'Free'} · ${istDay(u.created_at)}`);
    const kb = rows.map((u) => [{ text: `👤 ${String(u.full_name || 'Student').slice(0, 30)}`, callback_data: stampData('user', String(u.id)) }]);
    kb.push(screenKeyboard(screen).inline_keyboard[0]);
    return { text: `👥 <b>Students</b>${arg ? ` — "${escHtml(arg)}" search` : ' (newest first)'}\n${lines.join('\n') || 'No student was found.'}\n\nSearch: <code>/users name</code>${now}`, reply_markup: { inline_keyboard: kb } };
  }
  if (screen === 'payments') {
    const { data } = await adminClient.from('pass_pro_payments').select('amount,status,created_at,utr_or_payment_id,user_id').order('created_at', { ascending: false }).limit(5000);
    const pays = data || [];
    const today = istDay(new Date().toISOString());
    const month = today.slice(0, 7); const year = today.slice(0, 4);
    const sum = (f: (p: Record<string, unknown>) => boolean) => pays.filter(f).reduce((s, p) => s + Number(p.amount || 0), 0);
    const approved = (p: Record<string, unknown>) => p.status === 'approved';
    const failed = pays.filter((p) => ['failed', 'expired', 'abandoned'].includes(String(p.status))).length;
    const pendingAct = pays.filter((p) => isActivationPending(p)).length;
    return { text: `💰 <b>Payments (Razorpay only)</b>\n• Revenue today: <b>₹${sum((p) => approved(p) && istDay(p.created_at) === today)}</b>\n• This month: <b>₹${sum((p) => approved(p) && istDay(p.created_at).startsWith(month))}</b>\n• This year: <b>₹${sum((p) => approved(p) && istDay(p.created_at).startsWith(year))}</b>\n• Total sales: <b>${pays.filter(approved).length}</b>\n• Failed / incomplete: <b>${failed}</b>\n• Activation pending: <b>${pendingAct}</b>${pendingAct ? '\nUse /pending to review.' : ''}${now}`, reply_markup: { inline_keyboard: [[{ text: '🎟️ Create Coupon', callback_data: stampData('act', 'coupon_new') }], screenKeyboard(screen).inline_keyboard[0]] } };
  }
  if (screen === 'growth') {
    const since7 = new Date(Date.now() - 7 * 86400 * 1000).toISOString();
    const [prof, att, leads] = await Promise.all([
      adminClient.from('profiles').select('created_at,is_pass_pro').limit(5000),
      adminClient.from('test_attempts').select('created_at').gte('created_at', since7).limit(5000),
      adminClient.from('abandoned_checkout_leads').select('status').eq('status', 'open').limit(1000),
    ]);
    const profs = prof.data || []; const today = istDay(new Date().toISOString());
    const signToday = profs.filter((p) => istDay(p.created_at) === today).length;
    const sign7 = profs.filter((p) => String(p.created_at) >= since7).length;
    const pro = profs.filter((p) => p.is_pass_pro).length;
    return { text: `📈 <b>Growth</b>\n• Signups today: <b>${signToday}</b> · Last 7 days: <b>${sign7}</b>\n• Total students: <b>${profs.length}</b> · PRO: <b>${pro}</b>\n• Test attempts (7 days): <b>${(att.data || []).length}</b>\n• Incomplete checkouts (open): <b>${(leads.data || []).length}</b>${now}`, reply_markup: screenKeyboard(screen) };
  }
  if (screen === 'support') {
    const [tick, rep] = await Promise.all([
      adminClient.from('support_tickets').select('id,subject,status,created_at').in('status', ['open', 'answered']).order('created_at', { ascending: false }).limit(8),
      adminClient.from('question_reports').select('id,shift_title,question_no').eq('status', 'open').order('created_at', { ascending: false }).limit(5),
    ]);
    const lines = (tick.data || []).map((t) => `• ${escHtml(String(t.subject || 'Ticket').slice(0, 60))} — ${escHtml(t.status)} · ${istDay(t.created_at)}`);
    const kb: { text: string; callback_data: string }[][] = (tick.data || []).map((t) => [
      { text: `💬 ${String(t.subject || 'Support ticket').slice(0, 34)}`, callback_data: stampData('act', `ticket_${t.id}`) }]);
    for (const r of rep.data || []) kb.push([
      { text: `❓ Report Q.${r.question_no ?? '-'} — Resolve`, callback_data: stampData('act', `rep_resolve_${r.id}`) },
      { text: 'Dismiss', callback_data: stampData('act', `rep_dismiss_${r.id}`) }]);
    kb.push(screenKeyboard(screen).inline_keyboard[0]);
    return { text: `🎧 <b>Support</b>\n• Open tickets: <b>${(tick.data || []).length}</b>\n${lines.join('\n') || 'No open tickets.'}\n• Open question reports: <b>${(rep.data || []).length}</b>\nSelect a ticket or report below.${now}`, reply_markup: { inline_keyboard: kb } };
  }
  if (screen === 'content') {
    const { data } = await adminClient.from('cms_content').select('kind,title,publish_date,status').eq('status', 'published').order('publish_date', { ascending: false }).limit(30);
    const seen = new Map<string, Record<string, unknown>>();
    for (const c of data || []) if (!seen.has(String(c.kind))) seen.set(String(c.kind), c);
    const lines = [...seen.values()].map((c) => `• ${escHtml(c.kind)}: ${escHtml(String(c.title || '').slice(0, 50))} — ${istDay(c.publish_date)}`);
    const [coup, ban] = await Promise.all([
      adminClient.from('coupons').select('code,value,active,used_count,max_uses').order('created_at', { ascending: false }).limit(8),
      adminClient.from('banner_schedule').select('id,title,active').order('created_at', { ascending: false }).limit(8),
    ]);
    const kb: { text: string; callback_data: string }[][] = [
      [{ text: '🎟️ Create Coupon', callback_data: stampData('act', 'coupon_new') }]];
    for (const c of coup.data || []) kb.push([
      { text: `${c.active ? '🟢' : '⚪'} Coupon ${String(c.code).slice(0, 24)} (${c.value}%)`, callback_data: stampData('act', `coupon_toggle_${c.code}`) }]);
    for (const b of ban.data || []) kb.push([
      { text: `${b.active ? '🟢' : '⚪'} Banner: ${String(b.title || 'Banner').slice(0, 30)}`, callback_data: stampData('act', `banner_toggle_${b.id}`) }]);
    kb.push(screenKeyboard(screen).inline_keyboard[0]);
    return { text: `📝 <b>Content and controls</b>\n${lines.join('\n') || 'No published content was found.'}\n\nCoupons and banners can be managed below. Every change requires confirmation.${now}`, reply_markup: { inline_keyboard: kb } };
  }
  if (screen === 'health') {
    let site = '❓ not checked';
    try {
      const t0 = Date.now();
      const r = await fetch('https://railwayprep.com', { method: 'HEAD' });
      site = r.ok ? `✅ Live (${Date.now() - t0}ms)` : `⚠️ HTTP ${r.status}`;
    } catch { site = '🔴 No response'; }
    const [prof, ev] = await Promise.all([
      adminClient.from('profiles').select('id', { count: 'exact', head: true }),
      adminClient.from('payment_events').select('created_at').order('created_at', { ascending: false }).limit(1),
    ]);
    const lastEv = ev.data?.[0]?.created_at ? toIstString(ev.data[0].created_at) + ' IST' : 'no event recorded';
    return { text: `🩺 <b>System Health</b>\n• Website: ${site}\n• Database: ${prof.error ? '🔴 Issue detected' : `✅ Operational (${prof.count ?? '?'} students)`}\n• Last payment webhook event: ${escHtml(lastEv)}\n• Nightly backup: 2:30 AM IST, with a separate failure alert${now}`, reply_markup: screenKeyboard(screen) };
  }
  // alerts
  const { data } = await adminClient.from('bot_alert_settings').select('kind,enabled');
  const map = new Map((data || []).map((r) => [r.kind, Boolean(r.enabled)]));
  const kb = Object.entries(ALERT_KINDS).map(([kind, label]) => [
    { text: `${map.get(kind) === false ? '🔕' : '🔔'} ${label}`, callback_data: stampData('alttog', kind) },
  ]);
  kb.push(screenKeyboard(screen).inline_keyboard[0]);
  return { text: `🔔 <b>Notification settings</b>\nSelect an alert to turn it on or off. The 8:00 AM and 9:00 PM IST digests are always sent.${now}`, reply_markup: { inline_keyboard: kb } };
}
async function buildStudentCard(adminClient: SupabaseClient, userId: string) {
  const { data: u } = await adminClient.from('profiles')
    .select('full_name,target_exam,rrb_zone,is_pass_pro,pass_pro_plan,pass_pro_expires_at,created_at,referral_count,wallet_balance_inr')
    .eq('id', userId).maybeSingle();
  if (!u) return { text: 'Student record was not found.', reply_markup: screenKeyboard('users') };
  const [att, pay] = await Promise.all([
    adminClient.from('test_attempts').select('id', { count: 'exact', head: true }).eq('user_id', userId),
    adminClient.from('pass_pro_payments').select('amount,status').eq('user_id', userId).eq('status', 'approved'),
  ]);
  const paid = (pay.data || []).reduce((s, p) => s + Number(p.amount || 0), 0);
  return {
    text: `👤 <b>${escHtml(u.full_name || 'Student')}</b>\n• Exam: ${escHtml(u.target_exam || '-')} · Zone: ${escHtml(u.rrb_zone || '-')}\n• Pass: ${u.is_pass_pro ? `👑 PRO (${escHtml(u.pass_pro_plan || '')})` : 'Free'}${u.pass_pro_expires_at ? ` · expiry ${istDay(u.pass_pro_expires_at)}` : ''}\n• Tests attempted: <b>${att.count ?? 0}</b> · Total paid: <b>₹${paid}</b>\n• Referral: ${u.referral_count ?? 0} · Wallet: ₹${u.wallet_balance_inr ?? 0}\n• Joined: ${istDay(u.created_at)}`,
    reply_markup: { inline_keyboard: [
      [{ text: '👑 Grant Pass', callback_data: stampData('act', `grant_${userId}`) },
       { text: '⭐ Add Points', callback_data: stampData('act', `points_${userId}`) }],
      [{ text: '🗒️ Admin Note', callback_data: stampData('act', `note_${userId}`) },
       { text: '🔔 Notify Student', callback_data: stampData('act', `notify_${userId}`) }],
      screenKeyboard('users').inline_keyboard[0],
    ] },
  };
}
async function sendAlertOnce(adminClient: SupabaseClient, botToken: string, chatId: string, kind: string, key: string, text: string) {
  if (!(await alertEnabled(adminClient, kind))) return false;
  const { data: already } = await adminClient.from('admin_activity_log').select('id')
    .eq('action', 'bot_alert_sent').eq('detail->>key', key).limit(1);
  if (already?.length) return false;
  const res = await tgCall(botToken, 'sendMessage', { chat_id: chatId, text, parse_mode: 'HTML', disable_web_page_preview: true });
  if (res?.ok) {
    await adminClient.from('admin_activity_log').insert({ action: 'bot_alert_sent', detail: { kind, key }, actor: null });
    return true;
  }
  return false;
}
async function runAlertScan(adminClient: SupabaseClient, botToken: string, chatId: string) {
  const sent: string[] = [];
  const since = new Date(Date.now() - 20 * 60 * 1000).toISOString();
  const today = istDay(new Date().toISOString());
  // Naye signup (din me pehle 10 instant, baaki digest me)
  const { data: signups } = await adminClient.from('profiles').select('id,full_name,target_exam,created_at').gte('created_at', since).limit(20);
  const { data: sentToday } = await adminClient.from('admin_activity_log').select('id')
    .eq('action', 'bot_alert_sent').eq('detail->>kind', 'signup').gte('created_at', new Date(Date.now() - 86400 * 1000).toISOString()).limit(50);
  let signupCount = (sentToday || []).length;
  for (const u of signups || []) {
    if (signupCount >= 10) break;
    if (await sendAlertOnce(adminClient, botToken, chatId, 'signup', `signup:${u.id}`,
      `🆕 <b>New signup</b>\nKya hua: ${escHtml(u.full_name || 'Student')} (${escHtml(u.target_exam || 'exam not selected')}) ne registration kiya hai.\nTumhe kya karna hai: Koi action zaroori nahi hai; summary digest me milegi.`)) { sent.push('signup'); signupCount++; }
  }
  // Naye support ticket
  const { data: tickets } = await adminClient.from('support_tickets').select('id,subject,created_at').gte('created_at', since).limit(20);
  for (const t of tickets || []) {
    if (await sendAlertOnce(adminClient, botToken, chatId, 'ticket', `ticket:${t.id}`,
      `💬 <b>New support ticket</b>\nKya hua: "${escHtml(String(t.subject || 'Ticket').slice(0, 80))}"\nTumhe kya karna hai: Bot ke Support section se reply karein.`)) sent.push('ticket');
  }
  // Payment/refund ticket 4 ghante se zyada open (SLA alert, ek baar per ticket)
  try {
    const fourHoursAgo = new Date(Date.now() - 4 * 3600 * 1000).toISOString();
    const { data: overdue } = await adminClient.from('support_tickets')
      .select('id,ticket_no,subject,category,created_at')
      .eq('status', 'open').in('category', ['payment', 'refund'])
      .lte('created_at', fourHoursAgo).limit(20);
    for (const t of overdue || []) {
      const hours = Math.floor((Date.now() - new Date(t.created_at).getTime()) / 3600000);
      if (await sendAlertOnce(adminClient, botToken, chatId, 'ticket', `ticket_sla:${t.id}`,
        `🚨 <b>Payment support ticket overdue</b>\nKya hua: Ticket ${t.ticket_no ? `RP-${t.ticket_no}` : ''} (${escHtml(String(t.category))}) ${hours} ghante se open hai.\nTumhe kya karna hai: Admin panel ke Support Inbox se turant reply karein.`)) sent.push('ticket_sla');
    }
  } catch (_e) { /* SLA scan must never break other alerts */ }
  // Pass expiry 7 din ke andar (roz ek baar per student)
  const in7 = new Date(Date.now() + 7 * 86400 * 1000).toISOString();
  const { data: expiring } = await adminClient.from('profiles').select('id,full_name,pass_pro_expires_at')
    .eq('is_pass_pro', true).lte('pass_pro_expires_at', in7).gte('pass_pro_expires_at', new Date().toISOString()).limit(50);
  for (const u of expiring || []) {
    if (await sendAlertOnce(adminClient, botToken, chatId, 'pass_expiry', `expiry:${u.id}:${today}`,
      `⏰ <b>Pass expiry approaching</b>\nKya hua: ${escHtml(u.full_name || 'Student')} ka Pass ${istDay(u.pass_pro_expires_at)} ko expire hoga.\nTumhe kya karna hai: Renewal reminder ki sthiti admin panel me jaanch lein.`)) sent.push('pass_expiry');
  }
  // Fraud signals (alert only; any action is taken from the website admin)
  try {
    const dayAgo = new Date(Date.now() - 86400 * 1000).toISOString();
    const { data: events } = await adminClient.from('user_activity_events')
      .select('user_id,ip_hash').gte('created_at', dayAgo).not('ip_hash', 'is', null).limit(5000);
    const byHash = new Map<string, Set<string>>();
    for (const e of events || []) {
      if (!e.ip_hash || !e.user_id) continue;
      if (!byHash.has(e.ip_hash)) byHash.set(e.ip_hash, new Set());
      byHash.get(e.ip_hash)!.add(e.user_id);
    }
    for (const [hash, users] of byHash) {
      if (users.size >= 3) {
        if (await sendAlertOnce(adminClient, botToken, chatId, 'fraud', `fraud_device:${hash}:${today}`,
          `🚨 <b>Fraud signal</b>\nKya hua: Ek hi device/network se 24 ghante me ${users.size} account active hue hain.\nTumhe kya karna hai: Website admin me accounts ki jaanch karein. Bot se koi action nahi liya gaya hai.`)) sent.push('fraud');
      }
    }
    const hourAgo = new Date(Date.now() - 3600 * 1000).toISOString();
    const { data: refs } = await adminClient.from('referrals').select('referrer_id').gte('created_at', hourAgo).limit(1000);
    const refCount = new Map<string, number>();
    for (const r of refs || []) refCount.set(r.referrer_id, (refCount.get(r.referrer_id) || 0) + 1);
    for (const [referrer, count] of refCount) {
      if (count >= 5) {
        if (await sendAlertOnce(adminClient, botToken, chatId, 'fraud', `fraud_ref:${referrer}:${hourAgo.slice(0, 13)}`,
          `🚨 <b>Fraud signal</b>\nKya hua: Ek referral code se 1 ghante me ${count} signup hue hain.\nTumhe kya karna hai: Website admin me referral ki jaanch karein.`)) sent.push('fraud');
      }
    }
    const { data: pts } = await adminClient.from('points_ledger').select('user_id,delta').gte('created_at', dayAgo).limit(5000);
    const ptSum = new Map<string, number>();
    for (const r of pts || []) ptSum.set(r.user_id, (ptSum.get(r.user_id) || 0) + Number(r.delta || 0));
    for (const [uid, total] of ptSum) {
      if (total >= 1000) {
        if (await sendAlertOnce(adminClient, botToken, chatId, 'fraud', `fraud_points:${uid}:${today}`,
          `🚨 <b>Fraud signal</b>\nKya hua: Ek student ke points 24 ghante me ${total} badhe hain.\nTumhe kya karna hai: Website admin me points ledger ki jaanch karein.`)) sent.push('fraud');
      }
    }
  } catch (_e) { /* fraud scan must never break other alerts */ }
  // Official update live: only verified updates recorded as live by the
  // publishing flow (admin_activity_log action official_update_live).
  // Circulating/unverified leads never alert from here.
  try {
    const { data: official } = await adminClient.from('admin_activity_log')
      .select('id,detail,created_at').eq('action', 'official_update_live')
      .gte('created_at', since).limit(10);
    for (const o of official || []) {
      const d = (o.detail || {}) as Record<string, unknown>;
      if (await sendAlertOnce(adminClient, botToken, chatId, 'official_update', `official:${o.id}`,
        `📢 <b>Official update published</b>\nKya hua: ${escHtml(String(d.title || 'Verified exam update'))} website par publish ho gaya hai.${d.url ? `\nPage: ${escHtml(String(d.url))}` : ''}\nTumhe kya karna hai: Page kholkar ek baar jaanch lein.`)) sent.push('official_update');
    }
  } catch (_e) { /* official scan must never break other alerts */ }
  // Site down check
  try {
    const r = await fetch('https://railwayprep.com', { method: 'HEAD' });
    if (!r.ok) throw new Error(String(r.status));
  } catch {
    const hourKey = new Date().toISOString().slice(0, 13);
    if (await sendAlertOnce(adminClient, botToken, chatId, 'site_down', `sitedown:${hourKey}`,
      `🔴 <b>Website issue detected</b>\nKya hua: railwayprep.com se response nahi mil raha hai.\nTumhe kya karna hai: Cloudflare dashboard me deployment ki jaanch karein.`)) sent.push('site_down');
  }
  return sent;
}

// ---- Phase 2 (22 Dec 2026): confirm + audit actions, photo cards ----
// Every data-changing action: choose -> confirm screen -> one-time token
// (5-minute expiry, double-tap safe) -> execute -> admin_activity_log
// entry "bot_<action>". Never from the bot: refund, user deletion, bulk
// messaging, price changes. All owner-facing text is professional.
async function auditBot(adminClient: SupabaseClient, action: string, detail: Record<string, unknown>): Promise<string> {
  const { data } = await adminClient.from('admin_activity_log')
    .insert({ action: `bot_${action}`, detail, actor: null }).select('id').single();
  return String(data?.id || '');
}
function newToken(): string {
  const bytes = new Uint8Array(12);
  crypto.getRandomValues(bytes);
  return Array.from(bytes).map((b) => b.toString(16).padStart(2, '0')).join('');
}
async function createConfirm(
  adminClient: SupabaseClient, chatId: string, action: string,
  targetId: string, payload: Record<string, unknown>, summary: string,
): Promise<{ text: string; reply_markup: unknown }> {
  const token = newToken();
  const { error } = await adminClient.from('bot_pending_actions').insert({
    token, action, target_id: targetId, payload, chat_id: chatId,
    expires_at: new Date(Date.now() + 5 * 60 * 1000).toISOString(),
  });
  if (error) return { text: '⚠️ <b>Action could not be prepared.</b>\nPlease try again from /menu.', reply_markup: screenKeyboard('home') };
  return {
    text: `🛡️ <b>Please confirm</b>\n${summary}\n\nThis confirmation expires in 5 minutes. The action will be recorded in the Audit Log.`,
    reply_markup: { inline_keyboard: [[
      { text: '✅ Confirm', callback_data: `cfm:${token}` },
      { text: '❌ Cancel', callback_data: `cxl:${token}` },
    ]] },
  };
}
async function startInput(
  adminClient: SupabaseClient, chatId: string, kind: string,
  targetId: string, prompt: string,
): Promise<{ text: string; reply_markup: unknown }> {
  await adminClient.from('bot_pending_actions')
    .update({ status: 'cancelled' }).eq('chat_id', chatId).eq('status', 'awaiting_input');
  const { error } = await adminClient.from('bot_pending_actions').insert({
    token: newToken(), action: `input:${kind}`, target_id: targetId,
    payload: {}, chat_id: chatId, status: 'awaiting_input',
    expires_at: new Date(Date.now() + 10 * 60 * 1000).toISOString(),
  });
  if (error) return { text: '⚠️ <b>Action could not be prepared.</b>\nPlease try again from /menu.', reply_markup: screenKeyboard('home') };
  return {
    text: `✍️ <b>${prompt}</b>\n\nSend the text as your next message. Send /cancel to stop. Nothing will change until you confirm on the next screen.`,
    reply_markup: { inline_keyboard: [[{ text: '🏠 Home', callback_data: stampData('nav', 'home') }]] },
  };
}
async function studentName(adminClient: SupabaseClient, userId: string): Promise<string> {
  const { data } = await adminClient.from('profiles').select('full_name').eq('id', userId).maybeSingle();
  return String(data?.full_name || 'Student');
}
async function executeBotAction(
  adminClient: SupabaseClient, sheetsCfg: SheetsSyncConfig,
  action: string, targetId: string, payload: Record<string, unknown>,
): Promise<{ ok: boolean; message: string }> {
  const nowIso = new Date().toISOString();
  if (action === 'grant_pass') {
    const days = Number(payload.days || 547);
    const { data: u } = await adminClient.from('profiles')
      .select('full_name,pass_pro_plan,pass_pro_expires_at,paid_until').eq('id', targetId).maybeSingle();
    if (!u) return { ok: false, message: 'Student record was not found.' };
    const base = Math.max(Date.now(), u.pass_pro_expires_at ? new Date(u.pass_pro_expires_at).getTime() : 0);
    const expiry = new Date(base + days * 86400 * 1000).toISOString();
    const keepPaid = ['paid', 'maha_pack_vip'].includes(String(u.pass_pro_plan)) &&
      u.paid_until && new Date(u.paid_until).getTime() > Date.now();
    const { error } = await adminClient.from('profiles').update({
      is_pass_pro: true, pass_pro_expires_at: expiry,
      paid_until: keepPaid ? u.paid_until : null,
      pass_pro_plan: 'admin_grant', pass_source: 'admin_grant', updated_at: nowIso,
    }).eq('id', targetId);
    if (error) return { ok: false, message: 'Pass could not be granted. Please use the website admin panel.' };
    const auditId = await auditBot(adminClient, action, {
      user_id: targetId, student: u.full_name, days,
      old_plan: u.pass_pro_plan, old_expires_at: u.pass_pro_expires_at, new_expires_at: expiry,
    });
    return { ok: true, message: `Pass Pro granted to <b>${escHtml(u.full_name || 'Student')}</b> for ${days} days.\nValid until: <b>${istDay(expiry)}</b>\nAudit entry: <code>${escHtml(auditId.slice(0, 8))}</code>` };
  }
  if (action === 'add_points') {
    const delta = Number(payload.delta || 0);
    if (!delta || Math.abs(delta) > 10000) return { ok: false, message: 'Invalid points value.' };
    const name = await studentName(adminClient, targetId);
    const { data: before } = await adminClient.from('points_ledger').select('delta').eq('user_id', targetId).limit(5000);
    const oldBal = (before || []).reduce((s, r) => s + Number(r.delta || 0), 0);
    const { error } = await adminClient.from('points_ledger')
      .insert({ user_id: targetId, delta, reason: 'admin_adjustment', ref_id: 'bot' });
    if (error) return { ok: false, message: 'Points could not be added. Please use the website admin panel.' };
    const auditId = await auditBot(adminClient, action, {
      user_id: targetId, student: name, delta, old_balance: oldBal, new_balance: oldBal + delta,
    });
    return { ok: true, message: `<b>${delta} points</b> added for <b>${escHtml(name)}</b>.\nNew balance: <b>${oldBal + delta} points</b>\nAudit entry: <code>${escHtml(auditId.slice(0, 8))}</code>` };
  }
  if (action === 'admin_note') {
    const name = await studentName(adminClient, targetId);
    const { data: old } = await adminClient.from('admin_user_notes').select('tags,follow_up_date').eq('user_id', targetId).maybeSingle();
    const { error } = await adminClient.from('admin_user_notes').upsert({
      user_id: targetId, note: String(payload.note || '').slice(0, 4000),
      tags: old?.tags || [], follow_up_date: old?.follow_up_date || null, updated_at: nowIso,
    });
    if (error) return { ok: false, message: 'Note could not be saved. Please use the website admin panel.' };
    const auditId = await auditBot(adminClient, action, { user_id: targetId, student: name, note_changed: true });
    return { ok: true, message: `Admin note saved for <b>${escHtml(name)}</b>. This note is never shown to the student.\nAudit entry: <code>${escHtml(auditId.slice(0, 8))}</code>` };
  }
  if (action === 'notify_student') {
    const name = await studentName(adminClient, targetId);
    const { error } = await adminClient.from('user_notifications').insert({
      user_id: targetId, kind: 'admin', title: String(payload.title || 'RailwayPrep'),
      body: String(payload.body || ''), link: '/dashboard',
    });
    if (error) return { ok: false, message: 'Notification could not be sent. Please use the website admin panel.' };
    const auditId = await auditBot(adminClient, action, { user_id: targetId, student: name, title: payload.title });
    return { ok: true, message: `Notification sent to <b>${escHtml(name)}</b>.\nAudit entry: <code>${escHtml(auditId.slice(0, 8))}</code>` };
  }
  if (action === 'ticket_reply' || action === 'ticket_close') {
    const { data: t } = await adminClient.from('support_tickets').select('subject,status,user_id').eq('id', targetId).maybeSingle();
    if (!t) return { ok: false, message: 'Support ticket was not found.' };
    const patch = action === 'ticket_reply'
      ? { admin_reply: String(payload.reply || '').slice(0, 4000), status: 'answered', updated_at: nowIso }
      : { status: 'closed', updated_at: nowIso };
    const { error } = await adminClient.from('support_tickets').update(patch).eq('id', targetId);
    if (error) return { ok: false, message: 'Ticket could not be updated. Please use the website admin panel.' };
    if (action === 'ticket_reply' && t.user_id) {
      await adminClient.from('user_notifications').insert({
        user_id: t.user_id, kind: 'support', title: 'Support reply received',
        body: String(payload.reply || '').slice(0, 500), link: '/support',
      });
    }
    const auditId = await auditBot(adminClient, action, {
      ticket_id: targetId, subject: t.subject, old_status: t.status, new_status: patch.status,
    });
    return { ok: true, message: action === 'ticket_reply'
      ? `Reply sent for ticket "<b>${escHtml(String(t.subject || 'Support ticket').slice(0, 60))}</b>".\nAudit entry: <code>${escHtml(auditId.slice(0, 8))}</code>`
      : `Ticket "<b>${escHtml(String(t.subject || 'Support ticket').slice(0, 60))}</b>" closed.\nAudit entry: <code>${escHtml(auditId.slice(0, 8))}</code>` };
  }
  if (action === 'report_resolve' || action === 'report_dismiss') {
    const { data: r } = await adminClient.from('question_reports')
      .select('status,reporter_id,shift_title,question_no').eq('id', targetId).maybeSingle();
    if (!r) return { ok: false, message: 'Question report was not found.' };
    if (r.status !== 'open') return { ok: false, message: 'This report has already been handled.' };
    const newStatus = action === 'report_resolve' ? 'resolved' : 'dismissed';
    const { error } = await adminClient.from('question_reports')
      .update({ status: newStatus, resolved_at: nowIso }).eq('id', targetId);
    if (error) return { ok: false, message: 'Report could not be updated. Please use the website admin panel.' };
    let bountyNote = '';
    if (action === 'report_resolve' && Number(payload.bounty || 0) > 0 && r.reporter_id) {
      await adminClient.from('points_ledger').insert({
        user_id: r.reporter_id, delta: Number(payload.bounty),
        reason: 'report_bounty', ref_id: targetId,
      });
      bountyNote = `\nReporter bounty: <b>${Number(payload.bounty)} points</b>`;
    }
    const auditId = await auditBot(adminClient, action, {
      report_id: targetId, old_status: r.status, new_status: newStatus, bounty: Number(payload.bounty || 0),
    });
    return { ok: true, message: `Question report marked <b>${newStatus}</b>.${bountyNote}\nAudit entry: <code>${escHtml(auditId.slice(0, 8))}</code>` };
  }
  if (action === 'coupon_create') {
    const code = String(payload.code || '').toUpperCase();
    const { error } = await adminClient.from('coupons').insert({
      code, kind: 'discount', value: Number(payload.value || 0),
      max_uses: Number(payload.max_uses || 0), used_count: 0, active: true,
    });
    if (error) return { ok: false, message: 'Coupon could not be created. The code may already exist.' };
    const auditId = await auditBot(adminClient, action, { code, value: payload.value, max_uses: payload.max_uses });
    return { ok: true, message: `Coupon <b>${escHtml(code)}</b> created (${escHtml(payload.value)}% discount, ${escHtml(payload.max_uses)} uses).\nAudit entry: <code>${escHtml(auditId.slice(0, 8))}</code>` };
  }
  if (action === 'coupon_toggle') {
    const { data: c } = await adminClient.from('coupons').select('code,active').eq('code', targetId).maybeSingle();
    if (!c) return { ok: false, message: 'Coupon was not found.' };
    const { error } = await adminClient.from('coupons').update({ active: !c.active }).eq('code', targetId);
    if (error) return { ok: false, message: 'Coupon could not be updated. Please use the website admin panel.' };
    const auditId = await auditBot(adminClient, action, { code: targetId, old_active: c.active, new_active: !c.active });
    return { ok: true, message: `Coupon <b>${escHtml(targetId)}</b> is now <b>${!c.active ? 'active' : 'inactive'}</b>.\nAudit entry: <code>${escHtml(auditId.slice(0, 8))}</code>` };
  }
  if (action === 'banner_toggle') {
    const { data: b } = await adminClient.from('banner_schedule').select('title,active').eq('id', targetId).maybeSingle();
    if (!b) return { ok: false, message: 'Banner was not found.' };
    const { error } = await adminClient.from('banner_schedule').update({ active: !b.active }).eq('id', targetId);
    if (error) return { ok: false, message: 'Banner could not be updated. Please use the website admin panel.' };
    const auditId = await auditBot(adminClient, action, { banner_id: targetId, title: b.title, old_active: b.active, new_active: !b.active });
    return { ok: true, message: `Banner "<b>${escHtml(String(b.title || 'Banner').slice(0, 60))}</b>" is now <b>${!b.active ? 'visible' : 'hidden'}</b>.\nAudit entry: <code>${escHtml(auditId.slice(0, 8))}</code>` };
  }
  if (action === 'activate_payment') {
    const res = await approvePaymentRecord(adminClient, sheetsCfg, targetId);
    if (!res.ok) return { ok: false, message: escHtml(res.error || 'Activation failed.') };
    const auditId = await auditBot(adminClient, action, {
      payment_id: targetId, already_approved: Boolean(res.alreadyApproved),
    });
    return { ok: true, message: `Pass Pro activation completed for the paid Razorpay payment.\nAudit entry: <code>${escHtml(auditId.slice(0, 8))}</code>` };
  }
  return { ok: false, message: 'This action is not available from the bot.' };
}
async function sendPhotoCard(
  botToken: string, chatId: string, png: Uint8Array,
  caption: string, replyMarkup: unknown,
): Promise<boolean> {
  try {
    const form = new FormData();
    form.append('chat_id', chatId);
    form.append('caption', caption.slice(0, 1024));
    form.append('parse_mode', 'HTML');
    if (replyMarkup) form.append('reply_markup', JSON.stringify(replyMarkup));
    form.append('photo', new Blob([png.buffer as ArrayBuffer], { type: 'image/png' }), 'railwayprep-card.png');
    const res = await fetch(`https://api.telegram.org/bot${botToken}/sendPhoto`, { method: 'POST', body: form });
    const body = await res.json().catch(() => null);
    return Boolean(body?.ok);
  } catch { return false; }
}
async function dashboardCardPng(adminClient: SupabaseClient, subtitle: string): Promise<Uint8Array | null> {
  const [prof, pays, tick, rep] = await Promise.all([
    adminClient.from('profiles').select('is_pass_pro,created_at').limit(5000),
    adminClient.from('pass_pro_payments').select('amount,status,created_at').limit(5000),
    adminClient.from('support_tickets').select('id').eq('status', 'open').limit(500),
    adminClient.from('question_reports').select('id').eq('status', 'open').limit(500),
  ]);
  const profs = prof.data || [];
  const today = istDay(new Date().toISOString());
  const approved = (pays.data || []).filter((p) => p.status === 'approved');
  const income = approved.reduce((s, p) => s + Number(p.amount || 0), 0);
  return renderStyleBCard({
    title: 'RailwayPrep Admin', subtitle,
    stats: [
      { label: 'Students', value: String(profs.length) },
      { label: 'Paid PRO', value: String(profs.filter((p) => p.is_pass_pro).length), accent: true },
      { label: 'Income', value: `₹${income}` },
    ],
    rows: [
      { label: 'Signups today', value: String(profs.filter((p) => istDay(p.created_at) === today).length) },
      { label: 'Sales today', value: String(approved.filter((p) => istDay(p.created_at) === today).length) },
      { label: 'Open tickets', value: String((tick.data || []).length) },
      { label: 'Open reports', value: String((rep.data || []).length) },
    ],
    footer: `Updated ${toIstString(new Date().toISOString())} IST`,
  });
}
async function sendDashboard(
  adminClient: SupabaseClient, botToken: string, chatId: string, subtitle: string,
): Promise<boolean> {
  const statsText = await buildStatsMessage(adminClient);
  const png = await dashboardCardPng(adminClient, subtitle);
  if (png && await sendPhotoCard(botToken, chatId, png, statsText, dashboardKeyboard())) return true;
  const res = await tgCall(botToken, 'sendMessage', {
    chat_id: chatId, text: statsText, parse_mode: 'HTML',
    disable_web_page_preview: true, reply_markup: dashboardKeyboard(),
  });
  return Boolean(res?.ok);
}

async function handleTelegramWebhookUpdate(
  update: Record<string, unknown>,
  adminClient: SupabaseClient,
  sheetsCfg: SheetsSyncConfig,
  botToken: string,
  adminChatId: string,
  corsHeaders: Record<string, string>
) {
  const jsonRes = (body: unknown, status = 200) => sendJsonRes(body, status, corsHeaders);
  const cq = update.callback_query as Record<string, unknown> | undefined;
  if (cq) {
    const cqId = String(cq.id || '');
    const data = String(cq.data || '').trim();
    const fromId = String((cq.from as Record<string, unknown>)?.id || '');
    const cqMsg = (cq.message as Record<string, unknown>) || {};
    const chatId = String((cqMsg.chat as Record<string, unknown>)?.id || '');
    const msgId = Number(cqMsg.message_id || 0);

    if (!adminChatId || (fromId !== adminChatId && chatId !== adminChatId)) {
      await tgCall(botToken, 'answerCallbackQuery', {
        callback_query_id: cqId,
        text: '⛔ Unauthorized admin action.',
        show_alert: true,
      });
      return jsonRes({ ok: true, ignored: 'unauthorized' });
    }

    const navTarget = parseStamped(data, 'nav');
    const userTarget = parseStamped(data, 'user');
    const altTarget = parseStamped(data, 'alttog');
    if (navTarget || userTarget || altTarget) {
      const target = navTarget || userTarget || altTarget;
      if (target === 'expired') {
        await tgCall(botToken, 'answerCallbackQuery', { callback_query_id: cqId, text: 'This button has expired. Please open /menu and try again.', show_alert: true });
        return jsonRes({ ok: true, expired: true });
      }
      if (navTarget === 'dashboard') {
        await sendDashboard(adminClient, botToken, chatId, 'Dashboard');
        await tgCall(botToken, 'answerCallbackQuery', { callback_query_id: cqId });
        return jsonRes({ ok: true, action: 'nav_dashboard_card' });
      }
      let scr: { text: string; reply_markup: unknown };
      if (altTarget) {
        const kind = String(altTarget);
        const cur = await alertEnabled(adminClient, kind);
        await adminClient.from('bot_alert_settings').upsert({ kind, enabled: !cur, updated_at: new Date().toISOString() });
        scr = await buildScreen(adminClient, 'alerts');
      } else if (userTarget) {
        scr = await buildStudentCard(adminClient, String(userTarget));
        const stuName = await studentName(adminClient, String(userTarget));
        const png = await renderStyleBCard({
          title: 'Student Profile', subtitle: stuName.slice(0, 36),
          stats: [{ label: 'Profile', value: 'Student' }],
          rows: [{ label: 'Actions', value: 'Select below' }],
          footer: `Updated ${toIstString(new Date().toISOString())} IST`,
        });
        if (png && await sendPhotoCard(botToken, chatId, png, scr.text, scr.reply_markup)) {
          await tgCall(botToken, 'answerCallbackQuery', { callback_query_id: cqId });
          return jsonRes({ ok: true, action: 'student_card' });
        }
      } else {
        scr = await buildScreen(adminClient, String(navTarget) as BotScreen);
      }
      if (chatId && msgId) {
        const editRes = await tgCall(botToken, 'editMessageText', { chat_id: chatId, message_id: msgId, text: scr.text, parse_mode: 'HTML', disable_web_page_preview: true, reply_markup: scr.reply_markup });
        if (!editRes?.ok) {
          await tgCall(botToken, 'sendMessage', { chat_id: chatId, text: scr.text, parse_mode: 'HTML', disable_web_page_preview: true, reply_markup: scr.reply_markup });
        }
      }
      await tgCall(botToken, 'answerCallbackQuery', { callback_query_id: cqId });
      return jsonRes({ ok: true, action: 'nav' });
    }

    const actTarget = parseStamped(data, 'act');
    if (actTarget) {
      if (actTarget === 'expired') {
        await tgCall(botToken, 'answerCallbackQuery', { callback_query_id: cqId, text: 'This button has expired. Please open /menu and try again.', show_alert: true });
        return jsonRes({ ok: true, expired: true });
      }
      const act = String(actTarget);
      const sep = act.indexOf('_');
      const kind = sep > 0 ? act.slice(0, sep) : act;
      const rest = sep > 0 ? act.slice(sep + 1) : '';
      let scr: { text: string; reply_markup: unknown } | null = null;
      if (kind === 'grant') {
        const name = await studentName(adminClient, rest);
        scr = { text: `👑 <b>Grant Pass Pro</b>\nStudent: <b>${escHtml(name)}</b>\nPlease select the duration. 18 months is the standard Pass duration.`,
          reply_markup: { inline_keyboard: [
            [{ text: '30 days', callback_data: stampData('act', `dur30_${rest}`) },
             { text: '6 months', callback_data: stampData('act', `dur180_${rest}`) }],
            [{ text: '18 months (standard)', callback_data: stampData('act', `dur547_${rest}`) }],
            screenKeyboard('users').inline_keyboard[0]] } };
      } else if (kind.startsWith('dur')) {
        const days = Number(kind.slice(3));
        const name = await studentName(adminClient, rest);
        scr = await createConfirm(adminClient, chatId, 'grant_pass', rest, { days },
          `Pass Pro will be granted to <b>${escHtml(name)}</b> for <b>${days} days</b>. No payment will be taken.`);
      } else if (kind === 'points') {
        const name = await studentName(adminClient, rest);
        scr = { text: `⭐ <b>Add Points</b>\nStudent: <b>${escHtml(name)}</b>\nPlease select the points to add.`,
          reply_markup: { inline_keyboard: [
            [{ text: '10 points', callback_data: stampData('act', `pts10_${rest}`) },
             { text: '50 points', callback_data: stampData('act', `pts50_${rest}`) },
             { text: '100 points', callback_data: stampData('act', `pts100_${rest}`) }],
            [{ text: 'Custom amount', callback_data: stampData('act', `ptscustom_${rest}`) }],
            screenKeyboard('users').inline_keyboard[0]] } };
      } else if (kind.startsWith('pts') && kind !== 'ptscustom') {
        const delta = Number(kind.slice(3));
        const name = await studentName(adminClient, rest);
        scr = await createConfirm(adminClient, chatId, 'add_points', rest, { delta },
          `<b>${delta} points</b> will be added for <b>${escHtml(name)}</b>.`);
      } else if (kind === 'ptscustom') {
        scr = await startInput(adminClient, chatId, 'points_custom', rest, 'Enter the points to add (1 to 10000)');
      } else if (kind === 'note') {
        scr = await startInput(adminClient, chatId, 'admin_note', rest, 'Enter the admin note for this student');
      } else if (kind === 'notify') {
        scr = await startInput(adminClient, chatId, 'notify_student', rest, 'Enter the notification as: Title | Message');
      } else if (kind === 'ticket') {
        const { data: t } = await adminClient.from('support_tickets').select('subject,message,status').eq('id', rest).maybeSingle();
        scr = t ? { text: `💬 <b>Support Ticket</b>\n• Subject: <b>${escHtml(String(t.subject || 'Support ticket').slice(0, 80))}</b>\n• Status: ${escHtml(t.status)}\n• Message: ${escHtml(String(t.message || '').slice(0, 300))}`,
          reply_markup: { inline_keyboard: [
            [{ text: '✍️ Reply', callback_data: stampData('act', `ticketreply_${rest}`) },
             { text: '✅ Close Ticket', callback_data: stampData('act', `ticketclose_${rest}`) }],
            screenKeyboard('support').inline_keyboard[0]] } }
          : { text: 'Support ticket was not found.', reply_markup: screenKeyboard('support') };
      } else if (kind === 'ticketreply') {
        scr = await startInput(adminClient, chatId, 'ticket_reply', rest, 'Enter the reply for this support ticket');
      } else if (kind === 'ticketclose') {
        scr = await createConfirm(adminClient, chatId, 'ticket_close', rest, {}, 'This support ticket will be marked <b>closed</b>.');
      } else if (kind === 'rep') {
        const sub = rest.split('_')[0];
        const rid = rest.slice(sub.length + 1);
        if (sub === 'resolve') scr = await createConfirm(adminClient, chatId, 'report_resolve', rid, { bounty: 0 }, 'This question report will be marked <b>resolved</b>.');
        else if (sub === 'bounty') scr = await createConfirm(adminClient, chatId, 'report_resolve', rid, { bounty: 50 }, 'This question report will be marked <b>resolved</b> and the reporter will receive <b>50 points</b>.');
        else if (sub === 'dismiss') scr = await createConfirm(adminClient, chatId, 'report_dismiss', rid, {}, 'This question report will be marked <b>dismissed</b>.');
      } else if (act === 'coupon_new') {
        scr = await startInput(adminClient, chatId, 'coupon_create', '', 'Enter the coupon as: CODE DISCOUNT_PERCENT MAX_USES (example: WELCOME10 10 100)');
      } else if (kind === 'coupon' && rest.startsWith('toggle_')) {
        const code = rest.slice(7);
        scr = await createConfirm(adminClient, chatId, 'coupon_toggle', code, {}, `Coupon <b>${escHtml(code)}</b> will be switched on or off.`);
      } else if (kind === 'banner' && rest.startsWith('toggle_')) {
        scr = await createConfirm(adminClient, chatId, 'banner_toggle', rest.slice(7), {}, 'This banner will be shown or hidden on the website.');
      }
      if (scr && chatId && msgId) {
        const editRes = await tgCall(botToken, 'editMessageText', { chat_id: chatId, message_id: msgId, text: scr.text, parse_mode: 'HTML', disable_web_page_preview: true, reply_markup: scr.reply_markup });
        if (!editRes?.ok) await tgCall(botToken, 'sendMessage', { chat_id: chatId, text: scr.text, parse_mode: 'HTML', disable_web_page_preview: true, reply_markup: scr.reply_markup });
      }
      await tgCall(botToken, 'answerCallbackQuery', { callback_query_id: cqId });
      return jsonRes({ ok: true, action: 'act', kind });
    }

    if (data.startsWith('cfm:') || data.startsWith('cxl:')) {
      const token = data.slice(4).trim();
      const isConfirm = data.startsWith('cfm:');
      // Atomic claim: only the first tap on a live token proceeds.
      const { data: claimed } = await adminClient.from('bot_pending_actions')
        .update({ status: isConfirm ? 'used' : 'cancelled', used_at: new Date().toISOString() })
        .eq('token', token).eq('status', 'pending')
        .gt('expires_at', new Date().toISOString())
        .select('*').maybeSingle();
      if (!claimed) {
        await tgCall(botToken, 'answerCallbackQuery', { callback_query_id: cqId, text: 'This confirmation has expired or was already used. Please start again from /menu.', show_alert: true });
        return jsonRes({ ok: true, action: 'confirm_expired' });
      }
      let doneText: string;
      if (!isConfirm) {
        doneText = '❌ <b>Action cancelled.</b>\nNo change was made.';
      } else {
        const res = await executeBotAction(adminClient, sheetsCfg, String(claimed.action), String(claimed.target_id || ''), (claimed.payload || {}) as Record<string, unknown>);
        doneText = res.ok ? `✅ <b>Completed</b>\n${res.message}` : `⚠️ <b>Could not complete</b>\n${res.message}`;
      }
      if (chatId && msgId) {
        const editRes = await tgCall(botToken, 'editMessageText', { chat_id: chatId, message_id: msgId, text: doneText, parse_mode: 'HTML', disable_web_page_preview: true, reply_markup: screenKeyboard('home') });
        if (!editRes?.ok) await tgCall(botToken, 'sendMessage', { chat_id: chatId, text: doneText, parse_mode: 'HTML', disable_web_page_preview: true, reply_markup: screenKeyboard('home') });
      }
      await tgCall(botToken, 'answerCallbackQuery', { callback_query_id: cqId });
      return jsonRes({ ok: true, action: isConfirm ? 'confirmed' : 'cancelled' });
    }

    if (data.startsWith('pay_ok:')) {
      const pid = data.slice(7).trim();
      const scr = await createConfirm(adminClient, chatId, 'activate_payment', pid, {},
        'Pass Pro will be activated for this <b>paid Razorpay payment</b>. Incomplete checkouts cannot be activated.');
      if (chatId && msgId) {
        const editRes = await tgCall(botToken, 'editMessageText', { chat_id: chatId, message_id: msgId, text: scr.text, parse_mode: 'HTML', disable_web_page_preview: true, reply_markup: scr.reply_markup });
        if (!editRes?.ok) await tgCall(botToken, 'sendMessage', { chat_id: chatId, text: scr.text, parse_mode: 'HTML', disable_web_page_preview: true, reply_markup: scr.reply_markup });
      }
      await tgCall(botToken, 'answerCallbackQuery', { callback_query_id: cqId });
      return jsonRes({ ok: true, action: 'pay_ok_confirm', pid });
    }

    if (data.startsWith('pay_no:')) {
      // Legacy Reject button on old messages: manual UPI/UTR flow is closed.
      await tgCall(botToken, 'answerCallbackQuery', {
        callback_query_id: cqId,
        text: 'This legacy button is disabled. Payments are accepted through Razorpay only.',
        show_alert: true,
      });
      return jsonRes({ ok: true, action: 'pay_no_disabled' });
    }

    if (data.startsWith('rep_ok:') || data.startsWith('rep_no:') || data.startsWith('rep_bounty:')) {
      await tgCall(botToken, 'answerCallbackQuery', { callback_query_id: cqId, text: 'Please open /support to handle this report with confirmation.', show_alert: true });
      return jsonRes({ ok: true, action: 'rep_phase2' });
    }

    if (data === 'sync_sheets') {
      await tgCall(botToken, 'answerCallbackQuery', { callback_query_id: cqId, text: 'The Sheet refreshes automatically every night.', show_alert: true });
      return jsonRes({ ok: true, action: 'sync_nightly' });
    }

    if (data === 'stats_refresh') {
      const statsText = await buildStatsMessage(adminClient);
      if (chatId && msgId) {
        await tgCall(botToken, 'editMessageText', {
          chat_id: chatId,
          message_id: msgId,
          text: statsText,
          parse_mode: 'HTML',
          reply_markup: dashboardKeyboard(),
        });
      }
      await tgCall(botToken, 'answerCallbackQuery', { callback_query_id: cqId, text: 'Statistics updated.' });
      return jsonRes({ ok: true, action: 'stats_refresh' });
    }

    await tgCall(botToken, 'answerCallbackQuery', { callback_query_id: cqId });
    return jsonRes({ ok: true, ignored: true });
  }

  const msg = update.message as Record<string, unknown> | undefined;
  if (!msg) return jsonRes({ ok: true, ignored: true });

  const chatId = String((msg.chat as Record<string, unknown>)?.id || '');
  const fromId = String((msg.from as Record<string, unknown>)?.id || '');
  const rawText = String(msg.text || '').trim();

  if (!adminChatId || (fromId !== adminChatId && chatId !== adminChatId)) {
    await tgCall(botToken, 'sendMessage', {
      chat_id: chatId,
      text: `⛔ <b>Private Admin Bot</b>\nYour Telegram ID: <code>${escHtml(fromId)}</code>`,
      parse_mode: 'HTML',
    });
    return jsonRes({ ok: true, unauthorized_chat: chatId });
  }

  // Typed-input state (Phase 2): the owner's next plain message completes
  // the pending input, then a confirmation screen is shown. Commands
  // cancel the input state and run normally.
  if (!rawText.startsWith('/')) {
    const { data: awaiting } = await adminClient.from('bot_pending_actions')
      .select('*').eq('chat_id', chatId).eq('status', 'awaiting_input')
      .gt('expires_at', new Date().toISOString())
      .order('created_at', { ascending: false }).limit(1).maybeSingle();
    if (awaiting) {
      await adminClient.from('bot_pending_actions')
        .update({ status: 'used', used_at: new Date().toISOString() }).eq('id', awaiting.id);
      const inputKind = String(awaiting.action).replace('input:', '');
      const targetId = String(awaiting.target_id || '');
      let scr: { text: string; reply_markup: unknown } | null = null;
      const invalid = (msg: string) => ({ text: `⚠️ <b>${msg}</b>\nNo change was made. Please start again from /menu.`, reply_markup: screenKeyboard('home') });
      if (inputKind === 'points_custom') {
        const delta = Number(rawText);
        if (!Number.isInteger(delta) || delta < 1 || delta > 10000) scr = invalid('Please enter a whole number between 1 and 10000.');
        else {
          const name = await studentName(adminClient, targetId);
          scr = await createConfirm(adminClient, chatId, 'add_points', targetId, { delta },
            `<b>${delta} points</b> will be added for <b>${escHtml(name)}</b>.`);
        }
      } else if (inputKind === 'admin_note') {
        if (!rawText) scr = invalid('The note was empty.');
        else {
          const name = await studentName(adminClient, targetId);
          scr = await createConfirm(adminClient, chatId, 'admin_note', targetId, { note: rawText.slice(0, 4000) },
            `This admin note will be saved for <b>${escHtml(name)}</b>:\n<i>${escHtml(rawText.slice(0, 300))}</i>\nIt will never be shown to the student.`);
        }
      } else if (inputKind === 'notify_student') {
        const parts = rawText.split('|').map((x) => x.trim());
        if (parts.length < 2 || !parts[0] || !parts[1]) scr = invalid('Please use the format: Title | Message');
        else {
          const name = await studentName(adminClient, targetId);
          scr = await createConfirm(adminClient, chatId, 'notify_student', targetId,
            { title: parts[0].slice(0, 120), body: parts.slice(1).join('|').slice(0, 1000) },
            `This notification will be sent to <b>${escHtml(name)}</b> only:\n<b>${escHtml(parts[0].slice(0, 120))}</b>\n${escHtml(parts.slice(1).join('|').slice(0, 400))}`);
        }
      } else if (inputKind === 'ticket_reply') {
        if (!rawText) scr = invalid('The reply was empty.');
        else scr = await createConfirm(adminClient, chatId, 'ticket_reply', targetId, { reply: rawText.slice(0, 4000) },
          `This reply will be sent to the student:\n<i>${escHtml(rawText.slice(0, 400))}</i>`);
      } else if (inputKind === 'coupon_create') {
        const parts = rawText.split(/\s+/);
        const code = String(parts[0] || '').toUpperCase();
        const value = Number(parts[1]); const maxUses = Number(parts[2]);
        if (!/^[A-Z0-9_-]{3,32}$/.test(code) || !Number.isInteger(value) || value < 1 || value > 90 ||
            !Number.isInteger(maxUses) || maxUses < 1 || maxUses > 100000) {
          scr = invalid('Please use the format: CODE DISCOUNT_PERCENT MAX_USES');
        } else {
          scr = await createConfirm(adminClient, chatId, 'coupon_create', '', { code, value, max_uses: maxUses },
            `Coupon <b>${escHtml(code)}</b> will be created with <b>${value}% discount</b> and <b>${maxUses} uses</b>.`);
        }
      }
      if (scr) {
        await tgCall(botToken, 'sendMessage', { chat_id: chatId, text: scr.text, parse_mode: 'HTML', disable_web_page_preview: true, reply_markup: scr.reply_markup });
        return jsonRes({ ok: true, action: 'input', kind: inputKind });
      }
    }
  } else {
    await adminClient.from('bot_pending_actions')
      .update({ status: 'cancelled' }).eq('chat_id', chatId).eq('status', 'awaiting_input');
    if (rawText.toLowerCase().startsWith('/cancel')) {
      await tgCall(botToken, 'sendMessage', { chat_id: chatId, text: '❌ <b>Action cancelled.</b>\nNo change was made.', parse_mode: 'HTML', reply_markup: screenKeyboard('home') });
      return jsonRes({ ok: true, action: 'input_cancelled' });
    }
  }

  const [rawCmd, ...rest] = rawText.split(/\s+/);
  const cmd = rawCmd.toLowerCase().split('@')[0];
  const arg = rest.join(' ').trim();

  const screenCmds: Record<string, BotScreen> = {
    '/menu': 'home', '/start': 'home', '/dashboard': 'dashboard', '/users': 'users',
    '/payments': 'payments', '/growth': 'growth', '/support': 'support',
    '/content': 'content', '/health': 'health', '/alerts': 'alerts',
  };
  if (cmd === '/help') {
    await tgCall(botToken, 'sendMessage', { chat_id: chatId, parse_mode: 'HTML',
      text: '🛡️ <b>RailwayPrep Admin Bot</b>\n/menu — Home\n/dashboard — Dashboard summary\n/users name — Search students\n/payments · /growth · /support · /content · /health · /alerts\n/pending — Activation pending\nDigests are sent at 8:00 AM and 9:00 PM IST.' });
    return jsonRes({ ok: true, cmd });
  }
  if (cmd === '/dashboard') {
    await sendDashboard(adminClient, botToken, chatId, 'Dashboard');
    return jsonRes({ ok: true, cmd });
  }
  if (screenCmds[cmd]) {
    const scr = await buildScreen(adminClient, screenCmds[cmd], cmd === '/users' ? arg : '');
    await tgCall(botToken, 'sendMessage', { chat_id: chatId, text: scr.text, parse_mode: 'HTML', disable_web_page_preview: true, reply_markup: scr.reply_markup });
    return jsonRes({ ok: true, cmd });
  }

  if (cmd === '/stats') {
    const statsText = await buildStatsMessage(adminClient);
    await tgCall(botToken, 'sendMessage', {
      chat_id: chatId,
      text: statsText,
      parse_mode: 'HTML',
      reply_markup: {
        inline_keyboard: [
          [
            { text: '🔄 Sync Google Sheet', callback_data: 'sync_sheets' },
            { text: '♻️ Refresh Stats', callback_data: 'stats_refresh' },
          ],
        ],
      },
    });
    return jsonRes({ ok: true, cmd });
  }

  if (cmd === '/pending') {
    const { data: pendings } = await adminClient
      .from('pass_pro_payments')
      .select('*')
      .eq('status', 'pending')
      .like('utr_or_payment_id', 'pay_%')
      .order('created_at', { ascending: false })
      .limit(5);

    if (!pendings || pendings.length === 0) {
      await tgCall(botToken, 'sendMessage', {
        chat_id: chatId,
        text: '✅ There are no activation-pending payments. All paid Passes are active.',
      });
      return jsonRes({ ok: true, cmd, count: 0 });
    }

    for (const p of pendings) {
      const { data: uRow } = await adminClient.from('profiles').select('full_name').eq('id', p.user_id).single();
      const card = buildPaymentCard(p, uRow?.full_name || '');
      await tgCall(botToken, 'sendMessage', {
        chat_id: chatId,
        text: card.text,
        parse_mode: 'HTML',
        disable_web_page_preview: true,
        reply_markup: card.reply_markup,
      });
    }
    return jsonRes({ ok: true, cmd, count: pendings.length });
  }

  if (cmd === '/reports') {
    const scr = await buildScreen(adminClient, 'support');
    await tgCall(botToken, 'sendMessage', { chat_id: chatId, text: scr.text, parse_mode: 'HTML', disable_web_page_preview: true, reply_markup: scr.reply_markup });
    return jsonRes({ ok: true, cmd });
  }

  if (cmd === '/sync') {
    await tgCall(botToken, 'sendMessage', { chat_id: chatId, text: 'The Sheet refreshes automatically every night.' });
    return jsonRes({ ok: true, cmd });
  }

  if (cmd === '/grant') {
    await tgCall(botToken, 'sendMessage', { chat_id: chatId, text: 'Please open /users, select the student, and use Grant Pass. Confirmation will be requested before any change.' });
    return jsonRes({ ok: true, cmd });
  }
  return jsonRes({ ok: true, ignored: true });
}

Deno.serve(async (req) => {
  const corsHeaders = getCorsHeaders(req, {
    methods: 'POST, GET, OPTIONS',
    extraHeaders: [
      'x-sheets-secret',
      'x-telegram-bot-api-secret-token',
      'x-admin-digest-secret',
    ],
  });
  const jsonRes = (body: unknown, status = 200) => sendJsonRes(body, status, corsHeaders);

  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  const SUPABASE_URL = (Deno.env.get('SUPABASE_URL') || '').trim();
  const SUPABASE_SERVICE_ROLE_KEY = (Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') || '').trim();
  const ADMIN_BOT_TOKEN = (Deno.env.get('TELEGRAM_ADMIN_BOT_TOKEN') || '').trim();
  const FALLBACK_BOT_TOKEN = (Deno.env.get('TELEGRAM_BOT_TOKEN') || '').trim();
  const BOT_TOKEN = ADMIN_BOT_TOKEN || FALLBACK_BOT_TOKEN;
  const ADMIN_CHAT_ID = (Deno.env.get('TELEGRAM_ADMIN_CHAT_ID') || '').trim();
  const EXPLICIT_WH_SECRET = (Deno.env.get('TELEGRAM_ADMIN_WEBHOOK_SECRET') || '').trim();
  const ADMIN_EMAIL_ENV = (Deno.env.get('ADMIN_EMAIL') || '').trim().toLowerCase();
  const GSHEETS_WEBHOOK_URL = (Deno.env.get('GSHEETS_WEBHOOK_URL') || '').trim();
  const GSHEETS_WEBHOOK_SECRET = (Deno.env.get('GSHEETS_WEBHOOK_SECRET') || '').trim();

  const reqUrl = new URL(req.url);
  if (req.method === 'GET' && reqUrl.searchParams.get('mode') === 'public_stats' && SUPABASE_URL && SUPABASE_SERVICE_ROLE_KEY) {
    try {
      const adminClient = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY);
      const [uRes, tRes, akRes] = await Promise.all([
        adminClient.from('profiles').select('id', { count: 'exact', head: true }),
        adminClient.from('test_attempts').select('id', { count: 'exact', head: true }),
        adminClient.from('answer_key_shift_entries').select('id', { count: 'exact', head: true }),
      ]);
      return new Response(
        JSON.stringify({
          ok: true,
          stats: {
            registered_users: Number(uRes?.count || 0),
            test_attempts: Number(tRes?.count || 0),
            parsed_scorecards: Number(akRes?.count || 0),
          },
        }),
        {
          status: 200,
          headers: {
            ...corsHeaders,
            'Content-Type': 'application/json',
            'Cache-Control': 'public, max-age=120',
          },
        }
      );
    } catch {
      return jsonRes({ ok: true, stats: { registered_users: 0, test_attempts: 0, parsed_scorecards: 0 } });
    }
  }

  if (req.method === 'GET') {
    return jsonRes({
      ok: true,
      admin_bot_configured: Boolean(ADMIN_BOT_TOKEN),
      fallback_bot_configured: Boolean(FALLBACK_BOT_TOKEN),
      admin_chat_configured: Boolean(ADMIN_CHAT_ID),
    });
  }

  if (!SUPABASE_URL || !SUPABASE_SERVICE_ROLE_KEY) {
    return jsonRes({ ok: false, error: 'Missing Supabase server credentials' }, 500);
  }
  if (!BOT_TOKEN) {
    return jsonRes(
      { ok: false, setup_needed: 'TELEGRAM_BOT_TOKEN', error: 'Telegram bot is not set up yet. Create the bot in @BotFather and save TELEGRAM_BOT_TOKEN (and TELEGRAM_ADMIN_CHAT_ID for admin alerts) in Supabase Edge Function Secrets.' },
      500
    );
  }
  // ADMIN_CHAT_ID is only needed for admin-alert modes. Channel publishing
  // and webhook registration must work (or show setup guidance) without it —
  // the old blanket gate made publish fail with a generic error and hid the
  // register_webhook setup_needed response.

  try {
    const adminClient = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY);
    let ADMIN_EMAIL = ADMIN_EMAIL_ENV;
    if (!ADMIN_EMAIL) {
      const { data: adm } = await adminClient.from('profiles').select('email').eq('is_admin', true).limit(1).maybeSingle();
      ADMIN_EMAIL = String(adm?.email || '').toLowerCase();
    }
    const sheetsCfg: SheetsSyncConfig = {
      webhookUrl: GSHEETS_WEBHOOK_URL,
      webhookSecret: GSHEETS_WEBHOOK_SECRET,
    };
    const payload = (await req.json().catch(() => ({}))) as Record<string, unknown>;

    // 1. Incoming Telegram Webhook Update
    if (payload.update_id !== undefined) {
      if (!ADMIN_BOT_TOKEN) {
        return jsonRes({ ok: false, error: 'Dedicated TELEGRAM_ADMIN_BOT_TOKEN is required for webhooks' }, 403);
      }
      const expectedSecret = await computeWebhookSecret(ADMIN_BOT_TOKEN, SUPABASE_SERVICE_ROLE_KEY, EXPLICIT_WH_SECRET);
      const recvSecret = (req.headers.get('x-telegram-bot-api-secret-token') || '').trim();
      if (expectedSecret && recvSecret !== expectedSecret) {
        return jsonRes({ ok: false, error: 'Invalid Telegram webhook secret header' }, 401);
      }
      return await handleTelegramWebhookUpdate(
        payload,
        adminClient,
        sheetsCfg,
        ADMIN_BOT_TOKEN,
        ADMIN_CHAT_ID,
        corsHeaders
      );
    }

    const mode = String(payload.mode || '');
    if (!ADMIN_CHAT_ID && mode !== 'publish_channel_post' && mode !== 'register_webhook' && mode !== 'sync_admin_webhook') {
      return jsonRes(
        { ok: false, setup_needed: 'TELEGRAM_ADMIN_CHAT_ID', error: 'Admin alerts need TELEGRAM_ADMIN_CHAT_ID in Supabase Edge Function Secrets. Channel publishing works without it.' },
        500
      );
    }

    // 1A. Bot cron (Supabase pg_cron): subah 8 IST digest + har 15 min alert scan.
    // Secret vault me hai, uska hash site_settings me — value kahin print nahi.
    if (mode === 'bot_cron') {
      const recv = (req.headers.get('x-bot-cron-secret') || '').trim();
      const { data: hashRow } = await adminClient.from('site_settings').select('key,value').eq('key', 'bot_cron_secret_hash').maybeSingle();
      const digestBuf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(recv));
      const recvHash = Array.from(new Uint8Array(digestBuf)).map((b) => b.toString(16).padStart(2, '0')).join('');
      const storedHash = String(hashRow?.value || '').replace(/^"|"$/g, '').trim();
      if (!recv || !storedHash || recvHash !== storedHash) {
        return jsonRes({ ok: false, error: 'Unauthorized bot cron' }, 403);
      }
      const action = String(payload.action || '');
      if (action === 'morning_digest') {
        const ok = await sendDashboard(adminClient, BOT_TOKEN, ADMIN_CHAT_ID, 'Morning Summary');
        return jsonRes({ ok, mode, action });
      }
      if (action === 'alert_scan') {
        const sent = await runAlertScan(adminClient, BOT_TOKEN, ADMIN_CHAT_ID);
        return jsonRes({ ok: true, mode, action, sent });
      }
      return jsonRes({ ok: false, error: 'Unknown bot_cron action' }, 400);
    }

    // 1B. Nightly Business Digest Push (verified via TELEGRAM_ADMIN_WEBHOOK_SECRET or BOT_TOKEN SHA256 digest)
    if (mode === 'send_digest') {
      const expectedWh = await computeWebhookSecret(ADMIN_BOT_TOKEN || BOT_TOKEN, SUPABASE_SERVICE_ROLE_KEY, EXPLICIT_WH_SECRET);
      const expectedDigest = await computeDigestSecret(ADMIN_BOT_TOKEN || BOT_TOKEN);
      const recvWh = (req.headers.get('x-telegram-bot-api-secret-token') || '').trim();
      const recvDigest = (req.headers.get('x-admin-digest-secret') || '').trim();
      const authorized =
        Boolean(expectedWh && recvWh === expectedWh) ||
        Boolean(expectedDigest && recvDigest === expectedDigest);
      if (!authorized) {
        return jsonRes({ ok: false, error: 'Unauthorized digest trigger' }, 403);
      }
      const ok = await sendDashboard(adminClient, BOT_TOKEN, ADMIN_CHAT_ID,
        payload.kind === 'morning' ? 'Morning Summary' : 'Nightly Business Digest');
      return jsonRes({ ok, mode: 'send_digest' });
    }

    // 1C. Sync Admin Bot Webhook using Supabase's own runtime secrets (prevents CI/GitHub secret mismatch)
    if (mode === 'sync_admin_webhook') {
      const expectedWh = await computeWebhookSecret(ADMIN_BOT_TOKEN || BOT_TOKEN, SUPABASE_SERVICE_ROLE_KEY, EXPLICIT_WH_SECRET);
      const expectedDigest = await computeDigestSecret(ADMIN_BOT_TOKEN || BOT_TOKEN);
      const recvWh = (req.headers.get('x-telegram-bot-api-secret-token') || '').trim();
      const recvDigest = (req.headers.get('x-admin-digest-secret') || '').trim();
      const authorized =
        Boolean(expectedWh && recvWh === expectedWh) ||
        Boolean(expectedDigest && recvDigest === expectedDigest);
      if (!authorized) {
        return jsonRes({ ok: false, error: 'Unauthorized webhook sync trigger' }, 403);
      }
      if (!ADMIN_BOT_TOKEN) {
        return jsonRes({ ok: false, error: 'TELEGRAM_ADMIN_BOT_TOKEN missing in Supabase Secrets' }, 400);
      }
      const syncOut = await registerAdminTelegramWebhook(
        ADMIN_BOT_TOKEN,
        SUPABASE_URL,
        SUPABASE_SERVICE_ROLE_KEY,
        EXPLICIT_WH_SECRET
      );
      return jsonRes(syncOut);
    }

    // 2. Legacy Gmail auto-UTR verifier — permanently disabled 2026-12-22.
    // Payments are Razorpay-only; nothing may auto-approve from an email.
    if (mode === 'auto_verify_utr') {
      return jsonRes(
        { ok: false, disabled: true, error: 'auto_verify_utr is permanently disabled — payments are Razorpay-only.' },
        410
      );
    }

    // 3. Register Webhook & Bot Commands (Admin JWT required)
    if (mode === 'register_webhook') {
      const authHeader = req.headers.get('Authorization') || req.headers.get('authorization') || '';
      const token = authHeader.replace(/^Bearer\s+/i, '').trim();
      const { data: authData, error: authErr } = token
        ? await adminClient.auth.getUser(token)
        : { data: null, error: new Error('Missing token') };
      const callerEmail = String(authData?.user?.email || '').toLowerCase();
      if (authErr || callerEmail !== ADMIN_EMAIL) {
        return jsonRes({ ok: false, error: 'Admin login required' }, 403);
      }

      if (!ADMIN_BOT_TOKEN) {
        return jsonRes({
          ok: false,
          setup_needed: 'TELEGRAM_ADMIN_BOT_TOKEN',
          error: 'Create a private bot in @BotFather and save TELEGRAM_ADMIN_BOT_TOKEN in Supabase Edge Function Secrets first.',
        });
      }

      const syncOut = await registerAdminTelegramWebhook(
        ADMIN_BOT_TOKEN,
        SUPABASE_URL,
        SUPABASE_SERVICE_ROLE_KEY,
        EXPLICIT_WH_SECRET
      );

      return jsonRes(syncOut);
    }

    // 3B. Direct Channel Post Blast (Admin JWT required, keeps Bot Token server-side)
    if (mode === 'publish_channel_post') {
      const authHeader = req.headers.get('Authorization') || req.headers.get('authorization') || '';
      const token = authHeader.replace(/^Bearer\s+/i, '').trim();
      const { data: authData, error: authErr } = token
        ? await adminClient.auth.getUser(token)
        : { data: null, error: new Error('Missing token') };
      const callerEmail = String(authData?.user?.email || '').toLowerCase();
      if (authErr || callerEmail !== ADMIN_EMAIL) {
        return jsonRes({ ok: false, error: 'Admin login required' }, 403);
      }

      const ALLOWED_CHANNELS = new Set([
        '@RailwayPrep_Official',
        '@RRB_Alerts_Official',
        '@RailwayPrepDiscuss',
      ]);
      const channel = String(payload.channel || '@RailwayPrep_Official').trim();
      const message = String(payload.message || '').trim();
      const queueId = payload.queue_id ? String(payload.queue_id).trim() : '';

      if (!ALLOWED_CHANNELS.has(channel)) {
        return jsonRes({ ok: false, error: 'Unsupported Telegram channel target' }, 400);
      }
      if (!message) {
        return jsonRes({ ok: false, error: 'Message text is required' }, 400);
      }

      const CHANNEL_BOT = FALLBACK_BOT_TOKEN || ADMIN_BOT_TOKEN;
      if (!CHANNEL_BOT) {
        return jsonRes({ ok: false, error: 'No TELEGRAM_BOT_TOKEN configured in server secrets' }, 500);
      }

      // Admin text is plain text; escape it so <, > or & in a post cannot
      // make Telegram reject the message as invalid HTML.
      const escaped = message.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
      const tgRes = await tgCall(CHANNEL_BOT, 'sendMessage', {
        chat_id: channel,
        text: escaped,
        parse_mode: 'HTML',
        disable_web_page_preview: false,
      });

      const ok = Boolean(tgRes?.ok);
      const sentAt = new Date().toISOString();
      if (queueId) {
        await adminClient
          .from('telegram_queue')
          .update({
            status: ok ? 'sent' : 'failed',
            sent_at: ok ? sentAt : null,
            result: tgRes as Record<string, unknown>,
          })
          .eq('id', queueId);
      } else {
        await adminClient.from('telegram_queue').insert({
          channel,
          message,
          status: ok ? 'sent' : 'failed',
          sent_at: ok ? sentAt : null,
          result: tgRes as Record<string, unknown>,
          created_by: authData?.user?.id || null,
        });
      }

      await adminClient.from('admin_activity_log').insert({
        action: 'publish_telegram_post',
        detail: { channel, ok, queue_id: queueId || null },
        actor: authData?.user?.id || null,
      });

      return jsonRes({
        ok,
        channel,
        telegram_response: tgRes,
        error: ok ? undefined : String(tgRes?.description || 'Telegram sendMessage failed'),
      });
    }

    // 4. Real-Time Payment Alert (from PassProModal or Supabase DB Webhook)
    const table = String(payload.table || '');
    if (mode === 'payment_alert' || table === 'pass_pro_payments') {
      const paymentId = String(payload.payment_id || (payload.record as Record<string, unknown>)?.id || '').trim();
      if (!paymentId) return jsonRes({ ok: false, error: 'Missing payment_id' }, 400);

      const authHeader = req.headers.get('Authorization') || req.headers.get('authorization') || '';
      const token = authHeader.replace(/^Bearer\s+/i, '').trim();
      const headerSecret = (req.headers.get('x-sheets-secret') || '').trim();
      const hasSecretBypass = Boolean(GSHEETS_WEBHOOK_SECRET && headerSecret === GSHEETS_WEBHOOK_SECRET);

      let callerId = '';
      let callerEmail = '';
      if (!hasSecretBypass && token) {
        const { data: authData } = await adminClient.auth.getUser(token);
        callerId = String(authData?.user?.id || '');
        callerEmail = String(authData?.user?.email || '').toLowerCase();
      }

      const { data: pRow, error: pErr } = await adminClient
        .from('pass_pro_payments')
        .select('*')
        .eq('id', paymentId)
        .single();
      if (pErr || !pRow) return jsonRes({ ok: false, error: 'Payment not found' }, 404);

      if (!hasSecretBypass && callerEmail !== ADMIN_EMAIL && String(pRow.user_id) !== callerId) {
        return jsonRes({ ok: false, error: 'Forbidden' }, 403);
      }

      if (!(await alertEnabled(adminClient, isActivationPending(pRow) ? 'sale' : 'payment_failed'))) {
        return jsonRes({ ok: true, ignored: 'alert_off' });
      }
      const { data: uRow } = await adminClient.from('profiles').select('full_name').eq('id', pRow.user_id).single();
      const card = buildPaymentCard(pRow, uRow?.full_name || '');
      const png = await renderStyleBCard({
        title: 'New Sale', subtitle: 'RailwayPrep Admin',
        stats: [
          { label: 'Amount', value: `₹${Number(pRow.amount || 0)}`, accent: true },
          { label: 'Plan', value: 'Pass Pro' },
          { label: 'Status', value: isActivationPending(pRow) ? 'Pending' : 'Active' },
        ],
        rows: [{ label: 'Student', value: String(uRow?.full_name || 'Student').slice(0, 24) }],
        footer: `Updated ${toIstString(new Date().toISOString())} IST`,
      });
      if (png && await sendPhotoCard(BOT_TOKEN, ADMIN_CHAT_ID, png, card.text, card.reply_markup)) {
        return jsonRes({ ok: true, mode: 'payment_alert', card: true });
      }
      const tgRes = await tgCall(BOT_TOKEN, 'sendMessage', {
        chat_id: ADMIN_CHAT_ID,
        text: card.text,
        parse_mode: 'HTML',
        disable_web_page_preview: true,
        reply_markup: card.reply_markup,
      });
      return jsonRes({ ok: Boolean(tgRes?.ok) });
    }

    // 5. Question Error Report Alert (from ReportQuestionModal or Supabase DB Webhook)
    if (mode === 'report_alert' || table === 'question_reports') {
      const rec = (payload.record as Record<string, unknown>) || {};
      const reportId = String(payload.report_id || rec.id || '').trim();
      const questionUid = String(payload.question_uid || rec.question_uid || '').trim();

      let rRow: Record<string, unknown> | null = null;
      if (reportId) {
        const { data } = await adminClient.from('question_reports').select('*').eq('id', reportId).single();
        rRow = data;
      } else if (questionUid) {
        const { data } = await adminClient
          .from('question_reports')
          .select('*')
          .eq('question_uid', questionUid)
          .eq('status', 'open')
          .order('created_at', { ascending: false })
          .limit(1)
          .single();
        rRow = data;
      }

      if (!rRow) return jsonRes({ ok: false, error: 'Report not found' }, 404);

      const ageMs = Date.now() - new Date(String(rRow.created_at || 0)).getTime();
      if (ageMs > 15 * 60 * 1000) {
        return jsonRes({ ok: true, ignored: 'stale_report' });
      }

      // One alert per report: this mode is reachable without auth (guest
      // reports), so repeat calls must not spam the admin chat.
      const { data: already } = await adminClient
        .from('admin_activity_log')
        .select('id')
        .eq('action', 'report_alert_sent')
        .eq('detail->>report_id', String(rRow.id))
        .limit(1);
      if (already?.length) {
        return jsonRes({ ok: true, ignored: 'already_alerted' });
      }

      if (!(await alertEnabled(adminClient, 'question_report'))) {
        return jsonRes({ ok: true, ignored: 'alert_off' });
      }
      const card = buildReportCard(rRow);
      const tgRes = await tgCall(BOT_TOKEN, 'sendMessage', {
        chat_id: ADMIN_CHAT_ID,
        text: card.text,
        parse_mode: 'HTML',
        disable_web_page_preview: true,
        reply_markup: card.reply_markup,
      });
      if (tgRes?.ok) {
        await adminClient.from('admin_activity_log').insert({
          action: 'report_alert_sent',
          detail: { report_id: String(rRow.id) },
          actor: null,
        });
      }
      // Do not echo telegram_response: it contains reporter email/note/preview
      // and this mode is reachable without auth (guest reports).
      return jsonRes({ ok: Boolean(tgRes?.ok) });
    }

    return jsonRes({ ok: true, ignored: true });
  } catch (err) {
    return jsonRes({ ok: false, error: String((err as Error)?.message || err) }, 400);
  }
});
