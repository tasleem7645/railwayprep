// Supabase Edge Function: Real-Time Private Admin Telegram Bot + Webhook + Instant Alerts
// Deploy: supabase functions deploy telegram-notify --no-verify-jwt
// Recommended Secrets (Option A - Private Admin Bot):
//   TELEGRAM_ADMIN_BOT_TOKEN  (dedicated @RailwayPrepAdminBot token from @BotFather)
//   TELEGRAM_ADMIN_CHAT_ID     (your numeric Telegram user ID)
//   GSHEETS_WEBHOOK_URL        (Google Apps Script /exec URL)
//   GSHEETS_WEBHOOK_SECRET     (shared secret for Apps Script + Gmail Auto-UTR Verifier)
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
    tgCall(adminBotToken, 'setMyCommands', {
      commands: [
        { command: 'pending', description: 'Review & approve pending UPI payments' },
        { command: 'stats', description: 'Live Users, VIP & Settled Income stats' },
        { command: 'reports', description: 'Resolve open question error reports' },
        { command: 'sync', description: 'Sync all data to Google Sheet now' },
        { command: 'grant', description: 'Grant Pass Pro: /grant email@gmail.com' },
        { command: 'help', description: 'Show admin bot commands' },
      ],
    }),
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

function buildPaymentCard(p: Record<string, unknown>, studentName = '') {
  const pid = String(p.id || '');
  const receipt = buildReceiptNo(p);
  const name = studentName || String(p.user_email || '').split('@')[0] || 'Aspirant';
  const istTime = toIstString(p.created_at as string | null) || toIstString(new Date().toISOString());
  const notesLine = p.notes ? `\n• Note: <i>${escHtml(p.notes)}</i>` : '';

  const text =
    `💳 <b>Pass Pro Payment Request</b>\n` +
    `• Receipt: <code>${escHtml(receipt)}</code>\n` +
    `• Student: <b>${escHtml(name)}</b> (<code>${escHtml(p.user_email || 'Unknown')}</code>)\n` +
    `• Amount: <b>₹${escHtml(p.amount ?? 99)}</b> (${escHtml(p.payment_method || 'upi_utr')})\n` +
    `• UTR / Ref: <code>${escHtml(p.utr_or_payment_id || '-')}</code>\n` +
    `• Submitted: ${escHtml(istTime)} IST` +
    notesLine;

  const reply_markup =
    p.status === 'pending' && pid
      ? {
          inline_keyboard: [
            [
              { text: '✅ Approve & Unlock Pass Pro', callback_data: `pay_ok:${pid}` },
              { text: '❌ Reject UTR', callback_data: `pay_no:${pid}` },
            ],
            [
              { text: '🔄 Sync Google Sheet', callback_data: 'sync_sheets' },
              { text: '🌐 Admin Queue', url: 'https://railwayprep.com' },
            ],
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

  const reply_markup =
    r.status === 'open' && rid
      ? {
          inline_keyboard: [
            [
              { text: '✅ Mark Resolved', callback_data: `rep_ok:${rid}` },
              { text: '🗑️ Dismiss Report', callback_data: `rep_no:${rid}` },
            ],
            ...(r.reporter_id
              ? [[{ text: '🏆 Resolve + 7d Bounty VIP', callback_data: `rep_bounty:${rid}` }]]
              : []),
          ],
        }
      : undefined;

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

async function rejectPaymentRecord(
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

  const nowIso = new Date().toISOString();
  const { error: upErr } = await adminClient
    .from('pass_pro_payments')
    .update({ status: 'rejected', verified_at: nowIso })
    .eq('id', paymentId);
  if (upErr) return { ok: false, error: upErr.message };

  const sheetSync = await syncSinglePaymentToGoogleSheets(adminClient, sheetsCfg, paymentId, {
    sendReceiptEmail: false,
  }).catch((e) => ({ ok: false, error: String(e) }));

  return { ok: true, payment: { ...pRow, status: 'rejected', verified_at: nowIso }, sheetSync };
}

async function buildStatsMessage(adminClient: SupabaseClient) {
  const [{ data: profiles }, { data: payments }, { data: openReports }, cacheRes] = await Promise.all([
    adminClient.from('profiles').select('id, pass_pro_plan, created_at').limit(5000),
    adminClient.from('pass_pro_payments').select('id, amount, status, created_at').limit(5000),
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
  const pendingPays = payList.filter((p) => p.status === 'pending');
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
    `• Pending UTR Queue: <b>${pendingPays.length}</b>\n` +
    `• Open Question Reports: <b>${(openReports || []).length}</b>\n` +
    `• AI Cached Bank: <b>${cacheList.length} Qs</b> (${aiTotalHits} total serves)` +
    abandonedSection +
    `\n🕒 <i>${escHtml(toIstString(new Date().toISOString()))} IST</i>`
  );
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
        `✅ <b>APPROVED &amp; PASS PRO UNLOCKED</b>\n` +
        `• Receipt: <code>${escHtml(receipt)}</code>\n` +
        `• User: <code>${escHtml(p.user_email)}</code>\n` +
        `• Amount: <b>₹${escHtml(p.amount)}</b> | UTR: <code>${escHtml(p.utr_or_payment_id)}</code>\n` +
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
        text: res.alreadyApproved ? 'Already approved earlier!' : '🎉 Pass Pro Approved & Sheet Synced!',
      });
      return jsonRes({ ok: true, action: 'pay_ok', pid });
    }

    if (data.startsWith('pay_no:')) {
      const pid = data.slice(7).trim();
      const res = await rejectPaymentRecord(adminClient, sheetsCfg, pid);
      if (!res.ok) {
        await tgCall(botToken, 'answerCallbackQuery', {
          callback_query_id: cqId,
          text: `❌ ${res.error}`,
          show_alert: true,
        });
        return jsonRes(res);
      }

      const p = res.payment as Record<string, unknown>;
      const rejText =
        `❌ <b>PAYMENT REJECTED</b>\n` +
        `• User: <code>${escHtml(p.user_email)}</code>\n` +
        `• UTR: <code>${escHtml(p.utr_or_payment_id)}</code> (₹${escHtml(p.amount)})\n` +
        `🕒 <i>${escHtml(toIstString(new Date().toISOString()))} IST</i>`;

      if (chatId && msgId) {
        await tgCall(botToken, 'editMessageText', {
          chat_id: chatId,
          message_id: msgId,
          text: rejText,
          parse_mode: 'HTML',
        });
      }
      await tgCall(botToken, 'answerCallbackQuery', { callback_query_id: cqId, text: 'Payment rejected.' });
      return jsonRes({ ok: true, action: 'pay_no', pid });
    }

    if (data.startsWith('rep_ok:') || data.startsWith('rep_no:') || data.startsWith('rep_bounty:')) {
      const isBounty = data.startsWith('rep_bounty:');
      const isResolve = data.startsWith('rep_ok:') || isBounty;
      const rid = (isBounty ? data.slice(11) : data.slice(7)).trim();
      const nextStatus = isResolve ? 'resolved' : 'dismissed';
      const nowIso = new Date().toISOString();

      const { data: rRow, error: upErr } = await adminClient
        .from('question_reports')
        .update({
          status: nextStatus,
          resolved_at: nowIso,
          ...(isBounty ? { admin_notes: 'Resolved with +7 Days Error Bounty Pass Pro' } : {}),
        })
        .eq('id', rid)
        .select('*')
        .single();

      if (upErr || !rRow) {
        await tgCall(botToken, 'answerCallbackQuery', {
          callback_query_id: cqId,
          text: `❌ Report update failed`,
          show_alert: true,
        });
        return jsonRes({ ok: false, error: upErr?.message || 'Not found' });
      }

      let bountyAwarded = false;
      if (isBounty && rRow.reporter_id) {
        const { data: repProf } = await adminClient
          .from('profiles')
          .select('id, pass_pro_plan, pass_pro_expires_at')
          .eq('id', rRow.reporter_id)
          .single();
        if (repProf) {
          const baseMs = Math.max(
            Date.now(),
            repProf.pass_pro_expires_at ? new Date(repProf.pass_pro_expires_at).getTime() : 0
          );
          const nextExp = new Date(baseMs + 7 * 86400 * 1000).toISOString();
          await adminClient
            .from('profiles')
            .update({
              is_pass_pro: true,
              pass_pro_plan: repProf.pass_pro_plan === 'paid' ? 'paid' : 'referral_trial',
              pass_pro_expires_at: nextExp,
              updated_at: nowIso,
            })
            .eq('id', repProf.id);
          await syncSingleProfileToGoogleSheets(adminClient, sheetsCfg, String(repProf.id)).catch(() => {});
          bountyAwarded = true;
        }
      }

      const doneText =
        `${isBounty ? '🏆 <b>RESOLVED + 7d BOUNTY AWARDED</b>' : isResolve ? '✅ <b>REPORT RESOLVED</b>' : '🗑️ <b>REPORT DISMISSED</b>'}\n` +
        `• Shift: ${escHtml(rRow.shift_title || 'PYQ')} (Q.${escHtml(rRow.question_no ?? '-')})\n` +
        `• Issue: ${escHtml(rRow.issue_type)}\n` +
        (bountyAwarded ? `• Reporter: <code>${escHtml(rRow.reporter_email)}</code> (+7 Days VIP)\n` : '') +
        `🕒 <i>${escHtml(toIstString(nowIso))} IST</i>`;

      if (chatId && msgId) {
        await tgCall(botToken, 'editMessageText', {
          chat_id: chatId,
          message_id: msgId,
          text: doneText,
          parse_mode: 'HTML',
        });
      }
      await tgCall(botToken, 'answerCallbackQuery', {
        callback_query_id: cqId,
        text: bountyAwarded
          ? '🏆 Resolved & +7d Pass Pro Bounty awarded!'
          : isResolve
          ? '✅ Marked Resolved!'
          : '🗑️ Report Dismissed',
      });
      return jsonRes({ ok: true, action: nextStatus, rid, bountyAwarded });
    }

    if (data === 'sync_sheets') {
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
          reply_markup: {
            inline_keyboard: [
              [
                { text: '🔄 Sync Google Sheet', callback_data: 'sync_sheets' },
                { text: '♻️ Refresh Stats', callback_data: 'stats_refresh' },
              ],
            ],
          },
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

  if (cmd === '/start' || cmd === '/help') {
    await tgCall(botToken, 'sendMessage', {
      chat_id: chatId,
      parse_mode: 'HTML',
      text:
        `🛡️ <b>RailwayPrep Private Admin Control Bot</b>\n\n` +
        `Yahan se aap 1-tap mein UPI payments approve/reject kar sakte hain aur portal stats dekh sakte hain:\n\n` +
        `• /pending — Pending UPI UTR payments dekhein &amp; approve karein\n` +
        `• /stats — Live Users, Paid VIP &amp; Total Income dekhein\n` +
        `• /reports — Open Question Error Reports resolve karein\n` +
        `• /sync — Google Sheet (Income + CRM) तुरंत sync karein\n` +
        `• <code>/grant email@gmail.com</code> — Kisi bhi student ko Pass Pro unlock dein`,
    });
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
      .order('created_at', { ascending: false })
      .limit(5);

    if (!pendings || pendings.length === 0) {
      await tgCall(botToken, 'sendMessage', {
        chat_id: chatId,
        text: '✅ Koi pending UPI payment request nahi hai.',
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
    const { data: reps } = await adminClient
      .from('question_reports')
      .select('*')
      .eq('status', 'open')
      .order('created_at', { ascending: false })
      .limit(5);

    if (!reps || reps.length === 0) {
      await tgCall(botToken, 'sendMessage', {
        chat_id: chatId,
        text: '✅ Koi open question error report nahi hai.',
      });
      return jsonRes({ ok: true, cmd, count: 0 });
    }

    for (const r of reps) {
      const card = buildReportCard(r);
      await tgCall(botToken, 'sendMessage', {
        chat_id: chatId,
        text: card.text,
        parse_mode: 'HTML',
        disable_web_page_preview: true,
        reply_markup: card.reply_markup,
      });
    }
    return jsonRes({ ok: true, cmd, count: reps.length });
  }

  if (cmd === '/sync') {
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
  const ADMIN_EMAIL = (Deno.env.get('ADMIN_EMAIL') || 'mdtasleem7645@gmail.com').toLowerCase();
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
        text: statsText.replace('Live Admin Stats', 'Nightly Business Digest'),
        parse_mode: 'HTML',
        disable_web_page_preview: true,
        reply_markup: {
          inline_keyboard: [[
            { text: '🔄 Sync Google Sheet', callback_data: 'sync_sheets' },
            { text: '♻️ Refresh Stats', callback_data: 'stats_refresh' },
          ]],
        },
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

    // 2. Auto-UTR Verifier from Gmail + Apps Script Trigger (strictly requires GSHEETS_WEBHOOK_SECRET)
    if (mode === 'auto_verify_utr') {
      const providedSecret = String(req.headers.get('x-sheets-secret') || payload.secret || '').trim();
      if (!GSHEETS_WEBHOOK_SECRET || GSHEETS_WEBHOOK_SECRET.length < 8 || providedSecret !== GSHEETS_WEBHOOK_SECRET) {
        return jsonRes(
          { ok: false, error: 'GSHEETS_WEBHOOK_SECRET (>=8 chars) required & must match to run auto_verify_utr' },
          403
        );
      }

      const rawUtr = String(payload.utr || '').replace(/[^A-Za-z0-9]/g, '').trim();
      const bankAmount = Number(payload.amount || 0);
      if (rawUtr.length < 10) {
        return jsonRes({ ok: false, error: 'Invalid UTR' }, 400);
      }

      const { data: matchPay } = await adminClient
        .from('pass_pro_payments')
        .select('*')
        .ilike('utr_or_payment_id', rawUtr)
        .eq('status', 'pending')
        .limit(1)
        .single();

      if (!matchPay) {
        return jsonRes({ ok: true, matched: false, utr: rawUtr });
      }
      if (bankAmount > 0 && bankAmount < Number(matchPay.amount || 99)) {
        await tgCall(BOT_TOKEN, 'sendMessage', {
          chat_id: ADMIN_CHAT_ID,
          parse_mode: 'HTML',
          text:
            `⚠️ <b>Partial Bank Amount Alert</b>\n` +
            `• UTR <code>${escHtml(rawUtr)}</code> matched <code>${escHtml(matchPay.user_email)}</code>\n` +
            `• Expected: ₹${escHtml(matchPay.amount)} | Bank Alert: ₹${escHtml(bankAmount)}`,
          reply_markup: buildPaymentCard(matchPay).reply_markup,
        });
        return jsonRes({ ok: true, matched: true, approved: false, reason: 'amount_mismatch' });
      }

      const res = await approvePaymentRecord(adminClient, sheetsCfg, String(matchPay.id));
      if (res.ok && !res.alreadyApproved) {
        await tgCall(BOT_TOKEN, 'sendMessage', {
          chat_id: ADMIN_CHAT_ID,
          parse_mode: 'HTML',
          text:
            `🤖 <b>Auto-Verified ₹${escHtml(matchPay.amount)} via Bank Email!</b>\n` +
            `• Student: <code>${escHtml(matchPay.user_email)}</code>\n` +
            `• UTR: <code>${escHtml(rawUtr)}</code>\n` +
            `• Pass Pro 547 Days (18M) Unlocked + Google Sheet &amp; Email Receipt Sent!`,
        });
      }
      return jsonRes({ ok: true, matched: true, approved: res.ok, payment_id: matchPay.id });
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
