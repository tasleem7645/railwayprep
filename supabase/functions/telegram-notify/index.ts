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
    `• Student: <b>${escHtml(name)}</b> (<code>${escHtml(p.user_email || 'Unknown')}</code>)\n` +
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
    `• Reporter: <code>${escHtml(r.reporter_email || 'Guest Student')}</code>\n` +
    `• Note: ${escHtml(r.issue_note || '-')}` +
    (preview ? `\n• Preview: <i>${escHtml(preview)}</i>` : '');

  const reply_markup = undefined; // Phase 1 read-only: resolve website admin se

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
    `📊 <b>RailwayPrep PRO Live Admin Stats</b>\n` +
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
  { command: 'menu', description: 'Home kholo' },
  { command: 'dashboard', description: 'Aaj ka hisaab' },
  { command: 'users', description: 'Student search' },
  { command: 'payments', description: 'Razorpay payments aur revenue' },
  { command: 'growth', description: 'Growth funnel' },
  { command: 'support', description: 'Tickets aur reports' },
  { command: 'content', description: 'Quiz / Current Affairs freshness' },
  { command: 'health', description: 'System health' },
  { command: 'alerts', description: 'Notification settings' },
  { command: 'pending', description: 'Activation pending payments' },
  { command: 'help', description: 'Madad' },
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
  sale: '🎉 Sale', payment_failed: '⚠️ Payment fail', abandoned: '🛒 Adhoora payment',
  ticket: '💬 Naya ticket', ticket_reply: '💬 Student reply', question_report: '❓ Question report',
  signup: '🆕 Naya signup', fraud: '🚨 Fraud signal', pass_expiry: '⏰ Pass expiry',
  official_update: '📢 Official update', site_down: '🔴 Site down',
};
async function alertEnabled(adminClient: SupabaseClient, kind: string): Promise<boolean> {
  try {
    const { data } = await adminClient.from('bot_alert_settings').select('enabled').eq('kind', kind).maybeSingle();
    return data ? Boolean(data.enabled) : true;
  } catch { return true; }
}
function homeKeyboard(b: { payments: number; support: number; content: number }) {
  const badge = (n: number) => (n > 0 ? ` (${n})` : '');
  return { inline_keyboard: [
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
    return { text: `🟣 <b>RailwayPrep Admin</b>\n${stats}\n\nNeeche se chuno 👇`, reply_markup: homeKeyboard(b) };
  }
  if (screen === 'dashboard') {
    return { text: await buildStatsMessage(adminClient), reply_markup: screenKeyboard(screen) };
  }
  if (screen === 'users') {
    let q = adminClient.from('profiles').select('id,full_name,target_exam,pass_pro_plan,is_pass_pro,created_at').order('created_at', { ascending: false }).limit(10);
    if (arg) q = adminClient.from('profiles').select('id,full_name,target_exam,pass_pro_plan,is_pass_pro,created_at').ilike('full_name', `%${arg}%`).limit(10);
    const { data } = await q;
    const rows = data || [];
    const lines = rows.map((u) => `• <b>${escHtml(u.full_name || 'Student')}</b> — ${escHtml(u.target_exam || 'exam nahi chuna')} · ${u.is_pass_pro ? '👑 PRO' : 'Free'} · ${istDay(u.created_at)}`);
    const kb = rows.map((u) => [{ text: `👤 ${String(u.full_name || 'Student').slice(0, 30)}`, callback_data: stampData('user', String(u.id)) }]);
    kb.push(screenKeyboard(screen).inline_keyboard[0]);
    return { text: `👥 <b>Students</b>${arg ? ` — "${escHtml(arg)}" search` : ' (naye pehle)'}\n${lines.join('\n') || 'Koi student nahi mila.'}\n\nSearch: <code>/users naam</code>${now}`, reply_markup: { inline_keyboard: kb } };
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
    return { text: `💰 <b>Payments (sirf Razorpay)</b>\n• Aaj revenue: <b>₹${sum((p) => approved(p) && istDay(p.created_at) === today)}</b>\n• Is mahine: <b>₹${sum((p) => approved(p) && istDay(p.created_at).startsWith(month))}</b>\n• Is saal: <b>₹${sum((p) => approved(p) && istDay(p.created_at).startsWith(year))}</b>\n• Kul sale: <b>${pays.filter(approved).length}</b>\n• Fail/adhoore: <b>${failed}</b>\n• Activation pending: <b>${pendingAct}</b>${pendingAct ? '\n👉 /pending dabao' : ''}${now}`, reply_markup: screenKeyboard(screen) };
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
    return { text: `📈 <b>Growth</b>\n• Aaj signup: <b>${signToday}</b> · 7 din: <b>${sign7}</b>\n• Kul students: <b>${profs.length}</b> · PRO: <b>${pro}</b>\n• 7 din test attempts: <b>${(att.data || []).length}</b>\n• Adhoore checkout (open): <b>${(leads.data || []).length}</b>${now}`, reply_markup: screenKeyboard(screen) };
  }
  if (screen === 'support') {
    const [tick, rep] = await Promise.all([
      adminClient.from('support_tickets').select('subject,status,created_at').in('status', ['open', 'pending', 'new']).order('created_at', { ascending: false }).limit(8),
      adminClient.from('question_reports').select('id').eq('status', 'open').limit(500),
    ]);
    const lines = (tick.data || []).map((t) => `• ${escHtml(String(t.subject || 'Ticket').slice(0, 60))} — ${escHtml(t.status)} · ${istDay(t.created_at)}`);
    return { text: `🎧 <b>Support</b>\n• Open tickets: <b>${(tick.data || []).length}</b>\n${lines.join('\n') || 'Koi open ticket nahi ✅'}\n• Open question reports: <b>${(rep.data || []).length}</b>\nReply website admin se hoga (bot Phase 2 me).${now}`, reply_markup: screenKeyboard(screen) };
  }
  if (screen === 'content') {
    const { data } = await adminClient.from('cms_content').select('kind,title,publish_date,status').eq('status', 'published').order('publish_date', { ascending: false }).limit(30);
    const seen = new Map<string, Record<string, unknown>>();
    for (const c of data || []) if (!seen.has(String(c.kind))) seen.set(String(c.kind), c);
    const lines = [...seen.values()].map((c) => `• ${escHtml(c.kind)}: ${escHtml(String(c.title || '').slice(0, 50))} — ${istDay(c.publish_date)}`);
    return { text: `📝 <b>Content freshness</b>\n${lines.join('\n') || 'Published content nahi mila.'}${now}`, reply_markup: screenKeyboard(screen) };
  }
  if (screen === 'health') {
    let site = '❓ check nahi hua';
    try {
      const t0 = Date.now();
      const r = await fetch('https://railwayprep.com', { method: 'HEAD' });
      site = r.ok ? `✅ Live (${Date.now() - t0}ms)` : `⚠️ HTTP ${r.status}`;
    } catch { site = '🔴 Jawab nahi de rahi'; }
    const [prof, ev] = await Promise.all([
      adminClient.from('profiles').select('id', { count: 'exact', head: true }),
      adminClient.from('payment_events').select('created_at').order('created_at', { ascending: false }).limit(1),
    ]);
    const lastEv = ev.data?.[0]?.created_at ? toIstString(ev.data[0].created_at) + ' IST' : 'koi event nahi';
    return { text: `🩺 <b>System Health</b>\n• Website: ${site}\n• Database: ${prof.error ? '🔴 dikkat' : `✅ chal raha hai (${prof.count ?? '?'} students)`}\n• Payment webhook aakhri event: ${escHtml(lastEv)}\n• Backup: roz raat 2:30, fail ho toh alag alert ata hai${now}`, reply_markup: screenKeyboard(screen) };
  }
  // alerts
  const { data } = await adminClient.from('bot_alert_settings').select('kind,enabled');
  const map = new Map((data || []).map((r) => [r.kind, Boolean(r.enabled)]));
  const kb = Object.entries(ALERT_KINDS).map(([kind, label]) => [
    { text: `${map.get(kind) === false ? '🔕' : '🔔'} ${label}`, callback_data: stampData('alttog', kind) },
  ]);
  kb.push(screenKeyboard(screen).inline_keyboard[0]);
  return { text: `🔔 <b>Notification settings</b>\nTap karke on/off karo. Digest subah 8 + raat 9 IST hamesha ayega.${now}`, reply_markup: { inline_keyboard: kb } };
}
async function buildStudentCard(adminClient: SupabaseClient, userId: string) {
  const { data: u } = await adminClient.from('profiles')
    .select('full_name,target_exam,rrb_zone,is_pass_pro,pass_pro_plan,pass_pro_expires_at,created_at,referral_count,wallet_balance_inr')
    .eq('id', userId).maybeSingle();
  if (!u) return { text: 'Student nahi mila.', reply_markup: screenKeyboard('users') };
  const [att, pay] = await Promise.all([
    adminClient.from('test_attempts').select('id', { count: 'exact', head: true }).eq('user_id', userId),
    adminClient.from('pass_pro_payments').select('amount,status').eq('user_id', userId).eq('status', 'approved'),
  ]);
  const paid = (pay.data || []).reduce((s, p) => s + Number(p.amount || 0), 0);
  return {
    text: `👤 <b>${escHtml(u.full_name || 'Student')}</b>\n• Exam: ${escHtml(u.target_exam || '-')} · Zone: ${escHtml(u.rrb_zone || '-')}\n• Pass: ${u.is_pass_pro ? `👑 PRO (${escHtml(u.pass_pro_plan || '')})` : 'Free'}${u.pass_pro_expires_at ? ` · expiry ${istDay(u.pass_pro_expires_at)}` : ''}\n• Tests diye: <b>${att.count ?? 0}</b> · Kul paid: <b>₹${paid}</b>\n• Referral: ${u.referral_count ?? 0} · Wallet: ₹${u.wallet_balance_inr ?? 0}\n• Joined: ${istDay(u.created_at)}`,
    reply_markup: screenKeyboard('users'),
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
      `🆕 <b>Naya signup</b>\nKya hua: ${escHtml(u.full_name || 'Student')} (${escHtml(u.target_exam || 'exam nahi chuna')}) jud gaya.\nTumhe kya karna hai: kuch nahi, digest me hisaab ayega.`)) { sent.push('signup'); signupCount++; }
  }
  // Naye support ticket
  const { data: tickets } = await adminClient.from('support_tickets').select('id,subject,created_at').gte('created_at', since).limit(20);
  for (const t of tickets || []) {
    if (await sendAlertOnce(adminClient, botToken, chatId, 'ticket', `ticket:${t.id}`,
      `💬 <b>Naya support ticket</b>\nKya hua: "${escHtml(String(t.subject || 'Ticket').slice(0, 80))}"\nTumhe kya karna hai: website admin me kholkar reply karo.`)) sent.push('ticket');
  }
  // Pass expiry 7 din ke andar (roz ek baar per student)
  const in7 = new Date(Date.now() + 7 * 86400 * 1000).toISOString();
  const { data: expiring } = await adminClient.from('profiles').select('id,full_name,pass_pro_expires_at')
    .eq('is_pass_pro', true).lte('pass_pro_expires_at', in7).gte('pass_pro_expires_at', new Date().toISOString()).limit(50);
  for (const u of expiring || []) {
    if (await sendAlertOnce(adminClient, botToken, chatId, 'pass_expiry', `expiry:${u.id}:${today}`,
      `⏰ <b>Pass expiry paas hai</b>\nKya hua: ${escHtml(u.full_name || 'Student')} ka Pass ${istDay(u.pass_pro_expires_at)} ko khatm hoga.\nTumhe kya karna hai: renewal reminder gaya hai ya nahi, admin me dekho.`)) sent.push('pass_expiry');
  }
  // Site down check
  try {
    const r = await fetch('https://railwayprep.com', { method: 'HEAD' });
    if (!r.ok) throw new Error(String(r.status));
  } catch {
    const hourKey = new Date().toISOString().slice(0, 13);
    if (await sendAlertOnce(adminClient, botToken, chatId, 'site_down', `sitedown:${hourKey}`,
      `🔴 <b>Site/system me dikkat</b>\nKya hua: railwayprep.com jawab nahi de rahi.\nTumhe kya karna hai: Cloudflare dashboard me deployment dekho.`)) sent.push('site_down');
  }
  return sent;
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
        await tgCall(botToken, 'answerCallbackQuery', { callback_query_id: cqId, text: 'Ye button purana ho gaya hai — /menu dabakar naya kholo.', show_alert: true });
        return jsonRes({ ok: true, expired: true });
      }
      let scr: { text: string; reply_markup: unknown };
      if (altTarget) {
        const kind = String(altTarget);
        const cur = await alertEnabled(adminClient, kind);
        await adminClient.from('bot_alert_settings').upsert({ kind, enabled: !cur, updated_at: new Date().toISOString() });
        scr = await buildScreen(adminClient, 'alerts');
      } else if (userTarget) {
        scr = await buildStudentCard(adminClient, String(userTarget));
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

    if (data.startsWith('pay_ok:')) {
      const pid = data.slice(7).trim();
      const res = await approvePaymentRecord(adminClient, sheetsCfg, pid);
      if (!res.ok) {
        await tgCall(botToken, 'answerCallbackQuery', {
          callback_query_id: cqId,
          text: `❌ ${res.error}`,
          show_alert: true,
        });
        return jsonRes(res);
      }

      const p = res.payment as Record<string, unknown>;
      const receipt = buildReceiptNo(p);
      const sheetOk = (res.sheetSync as Record<string, unknown>)?.ok;
      const doneText =
        `✅ <b>PASS PRO ACTIVATED</b>\n` +
        `• Receipt: <code>${escHtml(receipt)}</code>\n` +
        `• User: <code>${escHtml(p.user_email)}</code>\n` +
        `• Amount: <b>₹${escHtml(p.amount)}</b> | Payment ID: <code>${escHtml(p.utr_or_payment_id)}</code>\n` +
        `• Sheet + Email Receipt: ${sheetOk ? '✅ Triggered' : '⚠️ Check Sheet Webhook'}\n` +
        `🕒 <i>${escHtml(toIstString(new Date().toISOString()))} IST</i>`;

      if (chatId && msgId) {
        await tgCall(botToken, 'editMessageText', {
          chat_id: chatId,
          message_id: msgId,
          text: doneText,
          parse_mode: 'HTML',
          reply_markup: { inline_keyboard: [[{ text: '🌐 Open RailwayPrep', url: 'https://railwayprep.com' }]] },
        });
      }
      await tgCall(botToken, 'answerCallbackQuery', {
        callback_query_id: cqId,
        text: res.alreadyApproved ? 'Already active earlier!' : '🎉 Pass Pro Activated & Sheet Synced!',
      });
      return jsonRes({ ok: true, action: 'pay_ok', pid });
    }

    if (data.startsWith('pay_no:')) {
      // Legacy Reject button on old messages: manual UPI/UTR flow is closed.
      await tgCall(botToken, 'answerCallbackQuery', {
        callback_query_id: cqId,
        text: 'Ye purana button band hai — payment sirf Razorpay se hota hai, reject ki zaroorat nahi.',
        show_alert: true,
      });
      return jsonRes({ ok: true, action: 'pay_no_disabled' });
    }

    if (data.startsWith('rep_ok:') || data.startsWith('rep_no:') || data.startsWith('rep_bounty:')) {
      await tgCall(botToken, 'answerCallbackQuery', { callback_query_id: cqId, text: 'Report resolve abhi website admin se hoga — bot Phase 2 me confirm ke sath ayega.', show_alert: true });
      return jsonRes({ ok: true, action: 'rep_phase2' });
    }

    if (data === 'sync_sheets') {
      await tgCall(botToken, 'answerCallbackQuery', { callback_query_id: cqId, text: 'Sheet sync abhi band hai — raat ko apne aap refresh hota hai.', show_alert: true });
      return jsonRes({ ok: true, action: 'sync_phase2' });
      const syncRes = await syncFullLedgerToGoogleSheets(adminClient, sheetsCfg);
      const sr = (syncRes as Record<string, unknown>).sheet_response as Record<string, unknown> | undefined;
      const summary = syncRes.ok
        ? `✅ Synced ${sr?.payments_synced ?? '?'} txns + ${sr?.users_synced ?? '?'} users!`
        : `⚠️ ${syncRes.error || 'Sync failed'}`;
      await tgCall(botToken, 'answerCallbackQuery', {
        callback_query_id: cqId,
        text: summary.slice(0, 190),
        show_alert: true,
      });
      return jsonRes({ ok: true, action: 'sync_sheets', syncRes });
    }

    if (data === 'stats_refresh') {
      const statsText = await buildStatsMessage(adminClient);
      if (chatId && msgId) {
        await tgCall(botToken, 'editMessageText', {
          chat_id: chatId,
          message_id: msgId,
          text: statsText,
          parse_mode: 'HTML',
          reply_markup: screenKeyboard('dashboard'),
        });
      }
      await tgCall(botToken, 'answerCallbackQuery', { callback_query_id: cqId, text: 'Stats updated!' });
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
      text: '🛡️ <b>RailwayPrep Admin Bot</b>\n/menu — Home\n/dashboard — Aaj ka hisaab\n/users naam — Student search\n/payments · /growth · /support · /content · /health · /alerts\n/pending — Activation pending\nDigest subah 8 + raat 9 IST.' });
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
        text: '✅ Activation pending koi payment nahi hai — sab paid Pass active hain.',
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
    await tgCall(botToken, 'sendMessage', { chat_id: chatId, text: 'Sheet roz raat ko apne aap refresh hoti hai — manual sync Phase 2 me ayega.' });
    return jsonRes({ ok: true, cmd, phase2: true });
    const syncRes = await syncFullLedgerToGoogleSheets(adminClient, sheetsCfg);
    const sr = (syncRes as Record<string, unknown>).sheet_response as Record<string, unknown> | undefined;
    await tgCall(botToken, 'sendMessage', {
      chat_id: chatId,
      parse_mode: 'HTML',
      text: syncRes.ok
        ? `✅ <b>Google Sheet Synced!</b>\n• Payments: <b>${sr?.payments_synced ?? 0}</b>\n• Users CRM: <b>${sr?.users_synced ?? 0}</b>`
        : `⚠️ Sheet Sync Failed: <code>${escHtml(syncRes.error || 'Unknown')}</code>`,
    });
    return jsonRes({ ok: true, cmd });
  }

  if (cmd === '/grant') {
    await tgCall(botToken, 'sendMessage', { chat_id: chatId, text: 'Grant Pass abhi website admin se karo — bot Phase 2 me confirm ke sath ayega.' });
    return jsonRes({ ok: true, cmd, phase2: true });
    const tokens = arg.trim().split(/\s+/).filter(Boolean);
    const targetEmail = (tokens[0] || '').toLowerCase();
    const flag = (tokens[1] || '').toLowerCase();
    const wantPaid = flag === 'paid';
    const wantAdFree = wantPaid || flag === 'adfree' || flag === 'vip';
    if (!targetEmail || !targetEmail.includes('@')) {
      await tgCall(botToken, 'sendMessage', {
        chat_id: chatId,
        text: 'Usage: /grant student@gmail.com [adfree|paid]',
      });
      return jsonRes({ ok: true, cmd, invalid: true });
    }

    const { data: uRow, error: uErr } = await adminClient
      .from('profiles')
      .select('*')
      .ilike('email', targetEmail)
      .limit(1)
      .single();
    if (uErr || !uRow) {
      await tgCall(botToken, 'sendMessage', {
        chat_id: chatId,
        parse_mode: 'HTML',
        text: `❌ User <code>${escHtml(targetEmail)}</code> profiles table mein nahi mila.`,
      });
      return jsonRes({ ok: false, error: 'User not found' });
    }

    const nowIso = new Date().toISOString();
    const expiresIso = new Date(Date.now() + 547 * 86400 * 1000).toISOString();
    await adminClient
      .from('profiles')
      .update({
        is_pass_pro: true,
        pass_pro_plan: wantPaid ? 'paid' : 'admin_grant',
        pass_source: wantPaid ? 'paid' : 'admin_grant',
        pass_pro_expires_at: expiresIso,
        paid_until: wantAdFree ? expiresIso : null,
        updated_at: nowIso,
      })
      .eq('id', uRow.id);

    await syncSingleProfileToGoogleSheets(adminClient, sheetsCfg, String(uRow.id)).catch(() => {});
    await tgCall(botToken, 'sendMessage', {
      chat_id: chatId,
      parse_mode: 'HTML',
      text: `👑 <b>Pass Pro Granted!</b>\n• Student: <b>${escHtml(uRow.full_name || targetEmail)}</b> (<code>${escHtml(targetEmail)}</code>)\n• Plan: <b>${wantPaid ? 'paid' : 'admin_grant'}</b> (${wantAdFree ? 'Ad-Free' : 'With Ads'})\n• Valid: 547 Days (18 Months) + Google Sheet Synced`,
    });
    return jsonRes({ ok: true, cmd, granted: targetEmail, ad_free: wantAdFree });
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
      const { data: hashRow, error: hashErr } = await adminClient.from('site_settings').select('key,value').eq('key', 'bot_cron_secret_hash').maybeSingle();
      const digestBuf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(recv));
      const recvHash = Array.from(new Uint8Array(digestBuf)).map((b) => b.toString(16).padStart(2, '0')).join('');
      const storedHash = String(hashRow?.value || '').replace(/^"|"$/g, '').trim();
      if (!recv || !storedHash || recvHash !== storedHash) {
        return jsonRes({ ok: false, error: 'Unauthorized bot cron', has_recv: Boolean(recv), recv_len: recv.length, has_hash: Boolean(storedHash), hash_len: storedHash.length, hash_err: hashErr?.message || null, row_key: hashRow?.key || null }, 403);
      }
      const action = String(payload.action || '');
      if (action === 'morning_digest') {
        const statsText = await buildStatsMessage(adminClient);
        const tgRes = await tgCall(BOT_TOKEN, 'sendMessage', {
          chat_id: ADMIN_CHAT_ID,
          text: statsText.replace('Live Admin Stats', 'Subah ka Hisaab'),
          parse_mode: 'HTML', disable_web_page_preview: true,
          reply_markup: screenKeyboard('dashboard'),
        });
        return jsonRes({ ok: Boolean(tgRes?.ok), mode, action });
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
      const statsText = await buildStatsMessage(adminClient);
      const tgRes = await tgCall(BOT_TOKEN, 'sendMessage', {
        chat_id: ADMIN_CHAT_ID,
        text: statsText.replace('Live Admin Stats', payload.kind === 'morning' ? 'Subah ka Hisaab' : 'Nightly Business Digest'),
        parse_mode: 'HTML',
        disable_web_page_preview: true,
        reply_markup: screenKeyboard('dashboard'),
      });
      return jsonRes({ ok: Boolean(tgRes?.ok), mode: 'send_digest', telegram_response: tgRes });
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
      const tgRes = await tgCall(BOT_TOKEN, 'sendMessage', {
        chat_id: ADMIN_CHAT_ID,
        text: card.text,
        parse_mode: 'HTML',
        disable_web_page_preview: true,
        reply_markup: card.reply_markup,
      });
      return jsonRes({ ok: Boolean(tgRes?.ok), telegram_response: tgRes });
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
