// Supabase Edge Function: Real-Time Community & Group AI Mentor (@RailwayPrepOfficialBot)
// Handles:
// - Group Anti-Spam + Welcome Guard (@RailwayPrepDiscuss & Notice Group)
// - Auto-Assist on Digialm Answer Key URLs
// - Real-Time AI Mentor (/ask <question>, @RailwayPrepOfficialBot <question>, Photo + /ask, reply to bot)
// - Instant Commands (/start, /help, /answerkey, /medical, /dv, /notes, /zone, /pyq, /status)
// - Supabase Global Cache (₹0 repeat cost) + 3/day Fresh Limit per Telegram User

import { createClient, SupabaseClient } from 'https://esm.sh/@supabase/supabase-js@2';
import {
  bumpPromptCacheHit,
  computeCacheKey,
  findSimilarPromptCache,
  getCorsHeaders,
  getTodayIst,
  invokeGeminiVision,
  invokeTextWaterfall,
  jsonRes as sendJsonRes,
  readPromptCache,
  submitCacheFeedback,
  writePromptCache,
} from '../_shared/aiWaterfall.ts';

const SITE_URL = 'https://railwayprep.com';
const BOT_USERNAME = 'RailwayPrepOfficialBot';
const STUDY_CHANNEL_ID = '-1002047409648';
const TG_FRESH_LIMIT = 3;
const TG_TOTAL_LIMIT = 6; // 3 fresh + up to 3 bonus cached hits per day per Telegram user

const SPAM_WORDS = [
  'crypto airdrop',
  'betting',
  '1win',
  'aviator',
  'earn money fast',
  'paid promo',
  'dm for leaks',
  'paper leak',
];

const ALLOWED_DOMAINS = [
  'railwayprep.com',
  't.me/railwayprep',
  't.me/rrb_alerts_official',
  'indianrailways.gov.in',
  'rrb.indianrailways.gov.in',
  'rrbcdg.gov.in',
  'rrbapply.gov.in',
  'rrb.digialm.com',
  'cdn.digialm.com',
];

const URL_RE = /(https?:\/\/\S+|t\.me\/\S+|telegram\.me\/\S+|wa\.me\/\S+)/gi;
const DIGIALM_RE = /https?:\/\/[^\s<>"']*digialm\.com\/[^\s<>"']+/i;
const tgMemUsage = new Map<string, { day: string; fresh: number; cached: number }>();

function escHtml(val: unknown): string {
  return String(val ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

function formatAiReplyHtml(rawText: string, cached: boolean, model: string): string {
  // Escape HTML first, then convert basic **bold** markdown cleanly to <b>...</b>
  const safe = escHtml(rawText).replace(/\*\*(.+?)\*\*/g, '<b>$1</b>');
  const tag = cached ? '⚡ Instant Cached Bank' : `🤖 AI Tutor (${escHtml(model)})`;
  return (
    `${tag}\n\n${safe.slice(0, 3200)}\n\n` +
    `🔗 <i>Save AI Tricks + Full 21,525 PYQ Bank:</i> <a href="${SITE_URL}/pyq-explorer?utm_source=tg_group_ai">RailwayPrep PYQ Explorer</a>\n` +
    `👑 <i>50/day AI + Photo Doubt Solver:</i> <a href="${SITE_URL}/pricing?utm_source=tg_group_ai">Maha VIP ₹129 (Code: MAHA20)</a>`
  );
}

function buildAiReplyMarkup(cacheKey?: string) {
  if (!cacheKey || cacheKey.length < 24) return undefined;
  const prefix = cacheKey.slice(0, 32);
  return {
    inline_keyboard: [
      [
        { text: '👍 Helpful', callback_data: `v:1:${prefix}` },
        { text: '👎 Wrong', callback_data: `v:-1:${prefix}` },
        { text: '📌 Save to Diary', callback_data: `s:${prefix}` },
      ],
    ],
  };
}

async function resolveLinkedWebTier(
  adminClient: SupabaseClient,
  tgUserId: number
): Promise<{ userId: string | null; freshLimit: number; totalLimit: number; preferPremium: boolean; tierLabel: string }> {
  try {
    const { data: link } = await adminClient
      .from('telegram_account_links')
      .select('user_id')
      .eq('tg_user_id', tgUserId)
      .maybeSingle();
    if (!link?.user_id) {
      return { userId: null, freshLimit: TG_FRESH_LIMIT, totalLimit: TG_TOTAL_LIMIT, preferPremium: false, tierLabel: 'free' };
    }
    const { data: prof } = await adminClient
      .from('profiles')
      .select('email, is_admin, is_pass_pro, pass_pro_plan, pass_pro_expires_at')
      .eq('id', link.user_id)
      .maybeSingle();

    if (prof?.is_admin || String(prof?.email || '').toLowerCase() === 'mdtasleem7645@gmail.com') {
      return { userId: link.user_id, freshLimit: 1000, totalLimit: 99999, preferPremium: true, tierLabel: 'admin' };
    }
    const isProActive = Boolean(
      prof?.is_pass_pro &&
        (!prof?.pass_pro_expires_at || new Date(prof.pass_pro_expires_at).getTime() > Date.now())
    );
    if (!isProActive) {
      return { userId: link.user_id, freshLimit: TG_FRESH_LIMIT, totalLimit: 8, preferPremium: false, tierLabel: 'linked_free' };
    }
    if (prof?.pass_pro_plan !== 'paid') {
      return { userId: link.user_id, freshLimit: 5, totalLimit: 9999, preferPremium: false, tierLabel: 'referral_trial' };
    }
    const { data: latestPay } = await adminClient
      .from('pass_pro_payments')
      .select('amount, notes')
      .eq('user_id', link.user_id)
      .eq('status', 'approved')
      .order('created_at', { ascending: false })
      .limit(1)
      .maybeSingle();
    const isMaha = Number(latestPay?.amount || 0) >= 120 || String(latestPay?.notes || '').includes('[MAHA VIP]');
    return isMaha
      ? { userId: link.user_id, freshLimit: 50, totalLimit: 9999, preferPremium: true, tierLabel: 'maha_vip' }
      : { userId: link.user_id, freshLimit: 15, totalLimit: 9999, preferPremium: false, tierLabel: 'pass_pro' };
  } catch {
    return { userId: null, freshLimit: TG_FRESH_LIMIT, totalLimit: TG_TOTAL_LIMIT, preferPremium: false, tierLabel: 'free' };
  }
}

async function sha256Hex(input: string): Promise<string> {
  const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(input));
  return Array.from(new Uint8Array(buf))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

async function tgApi(botToken: string, method: string, payload: Record<string, unknown>) {
  const resp = await fetch(`https://api.telegram.org/bot${botToken}/${method}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  return resp.json().catch(() => ({ ok: false }));
}

function isAllowedGroupText(text: string): boolean {
  const lower = text.toLowerCase();
  if (SPAM_WORDS.some((w) => lower.includes(w))) return false;
  const links = lower.match(URL_RE) || [];
  for (const link of links) {
    if (!ALLOWED_DOMAINS.some((dom) => link.includes(dom))) return false;
  }
  return true;
}

function getProtectedGroupIds(): Set<string> {
  const ids = [
    Deno.env.get('TELEGRAM_GROUP_ID') || '-1002815379745',
    Deno.env.get('TELEGRAM_NOTICE_GROUP_ID') || '-1006052201333',
  ]
    .map((x) => x.trim())
    .filter(Boolean);
  return new Set(ids);
}

async function readTgUsage(
  adminClient: SupabaseClient,
  tgUserId: number,
  day: string
): Promise<{ fresh: number; cached: number; useDb: boolean }> {
  try {
    const { data, error } = await adminClient
      .from('telegram_ai_daily_usage')
      .select('fresh_calls, cache_hits')
      .eq('tg_user_id', tgUserId)
      .eq('usage_date', day)
      .maybeSingle();
    if (!error) {
      return { fresh: Number(data?.fresh_calls || 0), cached: Number(data?.cache_hits || 0), useDb: true };
    }
  } catch {}
  const key = String(tgUserId);
  const mem = tgMemUsage.get(key);
  if (mem && mem.day === day) return { fresh: mem.fresh, cached: mem.cached, useDb: false };
  return { fresh: 0, cached: 0, useDb: false };
}

async function recordTgUsage(
  adminClient: SupabaseClient,
  tgUserId: number,
  day: string,
  nextFresh: number,
  nextCached: number,
  modelUsed: string,
  useDb: boolean
) {
  tgMemUsage.set(String(tgUserId), { day, fresh: nextFresh, cached: nextCached });
  if (!useDb) return;
  try {
    await adminClient.from('telegram_ai_daily_usage').upsert(
      {
        tg_user_id: tgUserId,
        usage_date: day,
        fresh_calls: nextFresh,
        cache_hits: nextCached,
        last_model: modelUsed,
        updated_at: new Date().toISOString(),
      },
      { onConflict: 'tg_user_id,usage_date' }
    );
  } catch {}
}

function arrayBufferToBase64(buffer: ArrayBuffer): string {
  const bytes = new Uint8Array(buffer);
  let binary = '';
  const chunk = 0x8000;
  for (let i = 0; i < bytes.length; i += chunk) {
    binary += String.fromCharCode(...bytes.subarray(i, i + chunk));
  }
  return btoa(binary);
}

async function downloadTelegramPhotoBase64(
  botToken: string,
  photos: Array<Record<string, unknown>>
): Promise<{ base64: string; mimeType: string } | null> {
  if (!Array.isArray(photos) || photos.length === 0) return null;
  // Choose balanced size under 2MB cleanly (prefer second largest or largest if <=1.8MB)
  const sorted = [...photos].sort((a, b) => Number(b.file_size || 0) - Number(a.file_size || 0));
  const chosen = sorted.find((p) => Number(p.file_size || 0) <= 1_800_000) || sorted[sorted.length - 1];
  const fileId = String(chosen?.file_id || '');
  if (!fileId) return null;

  const meta = await tgApi(botToken, 'getFile', { file_id: fileId });
  const filePath = String(meta?.result?.file_path || '');
  if (!filePath) return null;

  const fileResp = await fetch(`https://api.telegram.org/file/bot${botToken}/${filePath}`);
  if (!fileResp.ok) return null;
  const buf = await fileResp.arrayBuffer();
  if (buf.byteLength > 2_500_000) return null;

  const ext = filePath.split('.').pop()?.toLowerCase();
  const mimeType = ext === 'png' ? 'image/png' : ext === 'webp' ? 'image/webp' : 'image/jpeg';
  return { base64: arrayBufferToBase64(buf), mimeType };
}

async function handleAiAsk(opts: {
  botToken: string;
  adminClient: SupabaseClient;
  chatId: number;
  replyTo: number;
  tgUserId: number;
  queryText: string;
  photos?: Array<Record<string, unknown>>;
}) {
  const today = getTodayIst();
  const [usage, tierInfo] = await Promise.all([
    readTgUsage(opts.adminClient, opts.tgUserId, today),
    resolveLinkedWebTier(opts.adminClient, opts.tgUserId),
  ]);
  const hasPhoto = Array.isArray(opts.photos) && opts.photos.length > 0;
  const cleanQuery = opts.queryText.trim().slice(0, 900);

  if (!hasPhoto && cleanQuery.length < 4) {
    await tgApi(opts.botToken, 'sendMessage', {
      chat_id: opts.chatId,
      reply_to_message_id: opts.replyTo,
      parse_mode: 'HTML',
      text:
        `✨ <b>RailwayPrep AI Tutor Use Karein:</b>\n` +
        `• Likhein: <code>/ask Train 120m long crosses pole in 6s speed?</code>\n` +
        `• Ya kisi Maths/Science question ki <b>Photo</b> bhejkar caption me <code>/ask</code> likhein!\n` +
        `• Daily Limit (${escHtml(tierInfo.tierLabel)}): <b>${tierInfo.freshLimit} fresh doubts/day</b>`,
    });
    return;
  }

  // Handle Photo Question in Telegram
  if (hasPhoto && opts.photos) {
    if (usage.fresh >= tierInfo.freshLimit) {
      await tgApi(opts.botToken, 'sendMessage', {
        chat_id: opts.chatId,
        reply_to_message_id: opts.replyTo,
        parse_mode: 'HTML',
        text:
          `⏳ Aaj ke <b>${tierInfo.freshLimit} Telegram AI doubts</b> poore ho gaye!\n` +
          `🚀 Website par <b>Free 2/day + Camera Photo Doubt Solver</b> ke liye login karein:\n` +
          `👉 <a href="${SITE_URL}/tools/ai-photo-doubt-solver?utm_source=tg_limit">RailwayPrep Photo Doubt Solver</a>`,
      });
      return;
    }

    await tgApi(opts.botToken, 'sendChatAction', { chat_id: opts.chatId, action: 'typing' });
    const img = await downloadTelegramPhotoBase64(opts.botToken, opts.photos);
    if (!img) {
      await tgApi(opts.botToken, 'sendMessage', {
        chat_id: opts.chatId,
        reply_to_message_id: opts.replyTo,
        text: '⚠️ Photo size bahut badi hai ya load nahi hui — kripya clear cropped photo bhejein.',
      });
      return;
    }

    const vRes = await invokeGeminiVision({
      imageBase64: img.base64,
      mimeType: img.mimeType,
      prompt: [
        cleanQuery ? `Student Question/Note: ${cleanQuery}` : 'Read the Railway exam question in this image and solve it.',
        '\nExplain concisely in Hinglish (Hindi + English terms) for Telegram:',
        '1. **Question (Short)**',
        '2. **Step-by-Step Solution**',
        '3. **5-Sec CBT Short Trick + Correct Answer**',
      ].join('\n'),
      systemPrompt: 'You are @RailwayPrepOfficialBot AI coach for Indian Railway CBT exams (ALP, NTPC, Group D). Keep formatting concise for Telegram.',
      preferPremium: tierInfo.preferPremium,
      maxOutputTokens: 850,
      enableCodeExecution: true,
    });

    if (!vRes.configured) {
      await tgApi(opts.botToken, 'sendMessage', {
        chat_id: opts.chatId,
        reply_to_message_id: opts.replyTo,
        parse_mode: 'HTML',
        text:
          `ℹ️ Live Image AI abhi setup pending hai — Website par PYQ Smart-Board solution dekhein:\n` +
          `👉 <a href="${SITE_URL}/tools/ai-photo-doubt-solver?utm_source=tg_fallback">RailwayPrep AI Photo Solver</a>`,
      });
      return;
    }

    if (!vRes.text || !vRes.model) {
      const reason = escHtml((vRes.error || 'Vision API busy').slice(0, 130));
      await tgApi(opts.botToken, 'sendMessage', {
        chat_id: opts.chatId,
        reply_to_message_id: opts.replyTo,
        parse_mode: 'HTML',
        disable_web_page_preview: true,
        text:
          `⚠️ <b>Image AI abhi busy hai</b> (<code>${reason}</code>)\n` +
          `Kripya clear cropped image 10 sec baad dubara bhejein ya Website Photo Solver try karein:\n` +
          `👉 <a href="${SITE_URL}/tools/ai-photo-doubt-solver?utm_source=tg_vision_retry">RailwayPrep AI Photo Solver</a>`,
      });
      return;
    }

    const imgFingerprint = await sha256Hex(`${img.base64.slice(0, 6000)}:${img.base64.length}`);
    const photoCacheKey = await computeCacheKey('photo_doubt', 'hi', imgFingerprint, cleanQuery);
    await writePromptCache(opts.adminClient, {
      cacheKey: photoCacheKey,
      mode: 'photo_doubt',
      lang: 'hi',
      topic: 'Telegram Photo Doubt',
      questionPreview: cleanQuery || 'Telegram Photo Doubt',
      modelUsed: vRes.model,
      provider: vRes.provider || 'gemini',
      explanation: vRes.text,
      sourceType: 'vision',
    });

    await recordTgUsage(opts.adminClient, opts.tgUserId, today, usage.fresh + 1, usage.cached, vRes.model, usage.useDb);
    await tgApi(opts.botToken, 'sendMessage', {
      chat_id: opts.chatId,
      reply_to_message_id: opts.replyTo,
      parse_mode: 'HTML',
      disable_web_page_preview: true,
      text: formatAiReplyHtml(vRes.text, false, vRes.model),
      reply_markup: buildAiReplyMarkup(photoCacheKey),
    });
    return;
  }

  // Handle Text Doubt (Check Exact Cache + Number-Aware Fuzzy Cache FIRST for ₹0 repeat cost!)
  const cacheKey = await computeCacheKey('shortcut', 'hi', cleanQuery, '');
  let resolvedKey = cacheKey;
  let cachedRow = await readPromptCache(opts.adminClient, cacheKey);
  if (!cachedRow) {
    const sim = await findSimilarPromptCache(opts.adminClient, 'shortcut', 'hi', cleanQuery, 0.65);
    if (sim?.explanation) {
      cachedRow = sim;
      resolvedKey = sim.cache_key || cacheKey;
    }
  }

  if (cachedRow) {
    if (usage.fresh + usage.cached >= tierInfo.totalLimit) {
      await tgApi(opts.botToken, 'sendMessage', {
        chat_id: opts.chatId,
        reply_to_message_id: opts.replyTo,
        parse_mode: 'HTML',
        text:
          `⏳ Aaj ke Telegram AI limits poore ho gaye!\n` +
          `👑 Website par Unlimited Cached PYQs + 50/day AI paane ke liye dekhein:\n` +
          `👉 <a href="${SITE_URL}/pricing?utm_source=tg_limit">RailwayPrep Pass Pro (₹49) / Maha VIP (₹129)</a>`,
      });
      return;
    }

    await bumpPromptCacheHit(opts.adminClient, resolvedKey, cachedRow.hit_count);
    await recordTgUsage(opts.adminClient, opts.tgUserId, today, usage.fresh, usage.cached + 1, cachedRow.model_used, usage.useDb);
    await tgApi(opts.botToken, 'sendMessage', {
      chat_id: opts.chatId,
      reply_to_message_id: opts.replyTo,
      parse_mode: 'HTML',
      disable_web_page_preview: true,
      text: formatAiReplyHtml(cachedRow.explanation, true, cachedRow.model_used),
      reply_markup: buildAiReplyMarkup(resolvedKey),
    });
    return;
  }

  if (usage.fresh >= tierInfo.freshLimit) {
    await tgApi(opts.botToken, 'sendMessage', {
      chat_id: opts.chatId,
      reply_to_message_id: opts.replyTo,
      parse_mode: 'HTML',
      text:
        `⏳ Aaj ke <b>${tierInfo.freshLimit} fresh Telegram AI doubts</b> poore ho gaye!\n` +
        `💡 Website par <b>2 free AI doubts + Mistake Notebook Save</b> roz milte hain:\n` +
        `👉 <a href="${SITE_URL}/pyq-explorer?utm_source=tg_limit">RailwayPrep PYQ Explorer</a>`,
    });
    return;
  }

  await tgApi(opts.botToken, 'sendChatAction', { chat_id: opts.chatId, action: 'typing' });
  const prompt = [
    `Student Doubt: ${cleanQuery}`,
    `\nExplain concisely in Hinglish (Simple Hindi + English Terms) for Telegram:`,
    `1. **Direct Logic / Rule** (2 lines)`,
    `2. **5-Second Exam Short Trick**`,
    `3. **-0.33 Trap Alert** (1 line)`,
  ].join('\n');

  const isMath = /(\d+\s*[+\-*/=^%]|train|speed|percent|profit|loss|ratio|interest|ohm|volt|work|time|angle)/i.test(cleanQuery);
  const aiRes = await invokeTextWaterfall({
    preferPremium: tierInfo.preferPremium,
    systemPrompt:
      'You are @RailwayPrepOfficialBot, an expert Indian Railway (RRB ALP, NTPC, Group D, Technician) teacher. Keep answers crisp, calculation-accurate, under 180 words, and helpful.',
    userPrompt: prompt,
    maxTokens: 780,
    tools: isMath ? ['code_execution'] : undefined,
    thinkingLevel: 'low',
  });

  if (!aiRes.configured) {
    await tgApi(opts.botToken, 'sendMessage', {
      chat_id: opts.chatId,
      reply_to_message_id: opts.replyTo,
      parse_mode: 'HTML',
      text:
        `ℹ️ AI Engine setup pending hai. Is topic ke verified PYQs website par dekhein:\n` +
        `👉 <a href="${SITE_URL}/pyq-explorer?utm_source=tg_ai_fb">Search PYQ Smart-Board Solutions</a>`,
    });
    return;
  }

  if (!aiRes.text || !aiRes.model || !aiRes.provider) {
    const reason = escHtml((aiRes.error || 'Providers busy').slice(0, 110));
    await tgApi(opts.botToken, 'sendMessage', {
      chat_id: opts.chatId,
      reply_to_message_id: opts.replyTo,
      parse_mode: 'HTML',
      disable_web_page_preview: true,
      text:
        `⏳ AI Engine abhi heavy traffic par hai (${reason}). Thodi der baad dubara <code>/ask</code> bhejein ya verified PYQs dekhein:\n` +
        `👉 <a href="${SITE_URL}/pyq-explorer?utm_source=tg_ai_retry">Search PYQ Smart-Board Solutions</a>`,
    });
    return;
  }

  await writePromptCache(opts.adminClient, {
    cacheKey,
    mode: 'shortcut',
    lang: 'hi',
    topic: 'Telegram Group Doubt',
    questionPreview: cleanQuery,
    modelUsed: aiRes.model,
    provider: aiRes.provider,
    explanation: aiRes.text,
  });

  await recordTgUsage(opts.adminClient, opts.tgUserId, today, usage.fresh + 1, usage.cached, aiRes.model, usage.useDb);
  await tgApi(opts.botToken, 'sendMessage', {
    chat_id: opts.chatId,
    reply_to_message_id: opts.replyTo,
    parse_mode: 'HTML',
    disable_web_page_preview: true,
    text: formatAiReplyHtml(aiRes.text, false, aiRes.model),
    reply_markup: buildAiReplyMarkup(cacheKey),
  });
}

async function handleStaticCommand(
  botToken: string,
  adminClient: SupabaseClient,
  chatId: number,
  replyTo: number,
  tgUserId: number,
  tgUsername: string,
  text: string
) {
  const parts = text.trim().split(/\s+/);
  const cmd = parts[0].split('@')[0].toLowerCase();
  const arg = parts.slice(1).join(' ').trim();

  if (cmd === '/start' && arg.toLowerCase().startsWith('link_')) {
    const code = arg.slice(5).trim();
    if (!code) return true;
    const { data: codeRow } = await adminClient
      .from('telegram_link_codes')
      .select('code, user_id, expires_at')
      .eq('code', code)
      .maybeSingle();

    if (!codeRow || new Date(codeRow.expires_at).getTime() <= Date.now()) {
      await tgApi(botToken, 'sendMessage', {
        chat_id: chatId,
        reply_to_message_id: replyTo,
        parse_mode: 'HTML',
        text: `⚠️ Yeh Telegram link code expire ho gaya hai ya invalid hai. Website Dashboard → Account se naya link generate karein.`,
      });
      return true;
    }

    await adminClient.from('telegram_account_links').upsert(
      {
        tg_user_id: tgUserId,
        user_id: codeRow.user_id,
        tg_username: tgUsername || null,
        linked_at: new Date().toISOString(),
      },
      { onConflict: 'tg_user_id' }
    );
    await adminClient.from('telegram_link_codes').delete().eq('code', code);

    const tierInfo = await resolveLinkedWebTier(adminClient, tgUserId);
    await tgApi(botToken, 'sendMessage', {
      chat_id: chatId,
      reply_to_message_id: replyTo,
      parse_mode: 'HTML',
      text:
        `✅ <b>RailwayPrep Website Account Linked!</b>\n` +
        `• Active Plan: <b>${escHtml(tierInfo.tierLabel.toUpperCase())}</b>\n` +
        `• Telegram AI Limit: <b>${tierInfo.freshLimit}/day</b>\n` +
        `• Ab kisi bhi AI reply par <b>📌 Save to Diary</b> dabate hi woh aapki Website Mistake Notebook mein sync hoga!`,
    });
    return true;
  }

  if (cmd === '/start' || cmd === '/help') {
    await tgApi(botToken, 'sendMessage', {
      chat_id: chatId,
      reply_to_message_id: replyTo,
      parse_mode: 'HTML',
      disable_web_page_preview: true,
      text:
        `🚂 <b>RailwayPrep PRO Smart AI Bot</b>\n\n` +
        `• <code>/ask सवाल</code> — किसी भी Maths/Science प्रश्न की 5-Sec AI Trick पाएं (Photo भी भेज सकते हैं!)\n` +
        `• <code>/answerkey</code> — RRB Digialm Rank & Normalization Predictor\n` +
        `• <code>/medical</code> — A-1 / A-2 Ishihara + 6/6 Eye Test Simulator\n` +
        `• <code>/dv</code> — OBC-NCL / EWS Crucial Date & DV Checklist\n` +
        `• <code>/pyq topic</code> — 21,525+ Solved PYQ Explorer\n` +
        `• <code>/notes</code> — Free Maths Mastery + NCERT Science Hubs\n` +
        `• <code>/zone patna</code> — 21 RRB Zone Cutoffs & Tracker\n` +
        `• <code>/status</code> — Bot & Live Notice Check`,
    });
    return true;
  }

  if (cmd === '/answerkey') {
    await tgApi(botToken, 'sendMessage', {
      chat_id: chatId,
      reply_to_message_id: replyTo,
      parse_mode: 'HTML',
      text:
        `🧮 <b>RRB Paramedical 2026 &amp; All RRB Answer Key Rank Checker</b>\n` +
        `🎁 नए यूज़र्स को ₹10 Study Wallet Surprise Gift + Free Live Rank Card मिलता है!\n\n` +
        `बस अपनी Official Digialm Response Sheet URL यहाँ Group में paste करें या नीचे click करें:`,
      reply_markup: {
        inline_keyboard: [
          [{ text: '🏥 Paramedical 2026 Answer Key (OUT)', url: `${SITE_URL}/tools/rrb-paramedical-answer-key-calculator?utm_source=tg_cmd` }],
          [{ text: '📄 All RRB Answer Key (ALP / NTPC / Group D)', url: `${SITE_URL}/tools/rrb-answer-key-calculator?utm_source=tg_cmd` }],
        ],
      },
    });
    return true;
  }

  if (cmd === '/medical') {
    await tgApi(botToken, 'sendMessage', {
      chat_id: chatId,
      reply_to_message_id: replyTo,
      parse_mode: 'HTML',
      text: `👁️ <b>RRB ALP A-1 & NTPC Station Master A-2 Eye Test Simulator</b>\nIshihara Color Blindness Plates + 6/6 Landolt-C Acuity Test अभी check करें:`,
      reply_markup: {
        inline_keyboard: [[{ text: '👁️ Start Free Medical Eye Test', url: `${SITE_URL}/tools/rrb-medical-eye-test-simulator?utm_source=tg_cmd` }]],
      },
    });
    return true;
  }

  if (cmd === '/dv') {
    await tgApi(botToken, 'sendMessage', {
      chat_id: chatId,
      reply_to_message_id: replyTo,
      parse_mode: 'HTML',
      text: `📋 <b>RRB Document Verification (DV) & OBC-NCL / EWS Date Checker</b>\nFinancial Year crucial dates & Central Annexure checklist check करें:`,
      reply_markup: {
        inline_keyboard: [[{ text: '📋 Open DV Crucial Date Checker', url: `${SITE_URL}/tools/rrb-document-verification-checker?utm_source=tg_cmd` }]],
      },
    });
    return true;
  }

  if (cmd === '/notes' || cmd === '/pdf') {
    await tgApi(botToken, 'sendMessage', {
      chat_id: chatId,
      reply_to_message_id: replyTo,
      parse_mode: 'HTML',
      text: `📚 <b>RailwayPrep Bilingual Notes & Free Solved PDFs</b>`,
      reply_markup: {
        inline_keyboard: [
          [{ text: '📄 Free Solved Shift PDFs Hub', url: `${SITE_URL}/free-pdfs?utm_source=tg_cmd` }],
          [{ text: '📐 Maths Mastery & NCERT Class 9-10 Labs', url: `${SITE_URL}/super-coaching?utm_source=tg_cmd` }],
        ],
      },
    });
    return true;
  }

  if (cmd === '/pyq') {
    const qUrl = arg
      ? `${SITE_URL}/pyq-explorer?q=${encodeURIComponent(arg)}&utm_source=tg_pyq`
      : `${SITE_URL}/pyq-explorer?utm_source=tg_pyq`;
    await tgApi(botToken, 'sendMessage', {
      chat_id: chatId,
      reply_to_message_id: replyTo,
      parse_mode: 'HTML',
      text: `🔍 <b>21,525+ Bilingual Railway PYQs${arg ? ` — "${escHtml(arg)}"` : ''}</b>\nConcept Solution + AI Short Trick के साथ अभ्यास करें:`,
      reply_markup: { inline_keyboard: [[{ text: '⚡ Open PYQ Explorer', url: qUrl }]] },
    });
    return true;
  }

  if (cmd === '/zone') {
    const slug = (arg || '').toLowerCase().replace(/[^a-z-]/g, '');
    const zUrl = slug ? `${SITE_URL}/rrb/${slug}?utm_source=tg_zone` : `${SITE_URL}/tools/zone-cutoff?utm_source=tg_zone`;
    await tgApi(botToken, 'sendMessage', {
      chat_id: chatId,
      reply_to_message_id: replyTo,
      parse_mode: 'HTML',
      text: `📍 <b>21 RRB Zone Cutoffs & Official Tracker</b>`,
      reply_markup: { inline_keyboard: [[{ text: '📊 Open Zone Page', url: zUrl }]] },
    });
    return true;
  }

  if (cmd === '/status') {
    await tgApi(botToken, 'sendMessage', {
      chat_id: chatId,
      reply_to_message_id: replyTo,
      parse_mode: 'HTML',
      text: `✅ <b>@RailwayPrepOfficialBot Online (24×7 Real-Time AI Webhook)</b>\n• Channel: @RailwayPrep_Official\n• Alerts: @RRB_Alerts_Official\n• Website: ${SITE_URL}`,
    });
    return true;
  }

  return false;
}

Deno.serve(async (req) => {
  const corsHeaders = getCorsHeaders(req, { methods: 'POST, GET, OPTIONS' });
  const jsonRes = (body: unknown, status = 200) => sendJsonRes(body, status, corsHeaders);

  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  try {
    const url = new URL(req.url);
    const mode = url.searchParams.get('mode') || '';
    const SUPABASE_URL = Deno.env.get('SUPABASE_URL') || '';
    const SUPABASE_SERVICE_ROLE_KEY = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') || '';
    const BOT_TOKEN = (Deno.env.get('TELEGRAM_BOT_TOKEN') || '').trim();

    if (req.method === 'GET' || mode === 'health') {
      return jsonRes({
        ok: true,
        service: 'telegram-community',
        bot: `@${BOT_USERNAME}`,
        bot_token_configured: Boolean(BOT_TOKEN),
      });
    }

    if (!SUPABASE_URL || !SUPABASE_SERVICE_ROLE_KEY || !BOT_TOKEN) {
      return jsonRes({ ok: false, error: 'Missing Supabase or TELEGRAM_BOT_TOKEN env' }, 500);
    }

    const expectedSecret =
      (Deno.env.get('TELEGRAM_COMMUNITY_WEBHOOK_SECRET') || '').trim() ||
      (await sha256Hex(`${BOT_TOKEN}:community_wh_v1`)).slice(0, 48);

    // Setup Webhook Endpoint (protected by admin digest secret / admin JWT)
    if (mode === 'setup') {
      const digestSec = (req.headers.get('x-admin-digest-secret') || '').trim();
      const expectedDigest = (await sha256Hex(`${BOT_TOKEN}:admin_digest_v1`)).slice(0, 32);
      const authHeader = (req.headers.get('Authorization') || '').replace(/^Bearer\s+/i, '').trim();
      let authorized = Boolean(digestSec && digestSec === expectedDigest);
      if (!authorized && authHeader) {
        const ac = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY);
        const { data: u } = await ac.auth.getUser(authHeader);
        if (String(u?.user?.email || '').toLowerCase() === 'mdtasleem7645@gmail.com') authorized = true;
      }
      if (!authorized) return jsonRes({ ok: false, error: 'Unauthorized setup call' }, 403);

      const whRes = await tgApi(BOT_TOKEN, 'setWebhook', {
        url: `${SUPABASE_URL}/functions/v1/telegram-community`,
        secret_token: expectedSecret,
        allowed_updates: ['message', 'callback_query'],
        drop_pending_updates: false,
      });
      const cmdRes = await tgApi(BOT_TOKEN, 'setMyCommands', {
        commands: [
          { command: 'ask', description: 'Ask AI Doubt / Photo Shortcut Trick' },
          { command: 'answerkey', description: 'RRB Answer Key & Live Shift Rank' },
          { command: 'medical', description: 'A-1 / A-2 Medical Eye Test Simulator' },
          { command: 'dv', description: 'OBC-NCL / EWS Crucial Date Checker' },
          { command: 'pyq', description: 'Search 21,525+ Solved Railway PYQs' },
          { command: 'notes', description: 'Maths Mastery & NCERT Science PDFs' },
          { command: 'zone', description: 'Check 21 RRB Zone Cutoffs' },
          { command: 'status', description: 'Bot Status & Live Help' },
        ],
      });
      return jsonRes({ ok: true, webhook: whRes, commands: cmdRes });
    }

    // Verify Telegram Secret Token on incoming Webhook Updates
    const incomingSecret = (req.headers.get('x-telegram-bot-api-secret-token') || '').trim();
    if (!incomingSecret || incomingSecret !== expectedSecret) {
      return jsonRes({ ok: false, error: 'Unauthorized webhook caller' }, 401);
    }

    const update = (await req.json().catch(() => ({}))) as Record<string, unknown>;
    const adminClient = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY);
    const cq = update.callback_query as Record<string, unknown> | undefined;
    if (cq?.id) {
      const cqData = String(cq.data || '');
      const cqUserId = Number((cq.from as Record<string, unknown>)?.id || 0);
      let toast = 'Done!';

      if (cqData.startsWith('v:') && cqUserId) {
        const parts = cqData.split(':');
        const voteVal: 1 | -1 = Number(parts[1]) < 0 ? -1 : 1;
        const keyPrefix = parts[2] || '';
        const { data: row } = await adminClient
          .from('ai_explanation_cache')
          .select('cache_key')
          .like('cache_key', `${keyPrefix}%`)
          .limit(1)
          .maybeSingle();
        if (row?.cache_key) {
          await submitCacheFeedback(adminClient, {
            cacheKey: row.cache_key,
            actorKey: `tg:${cqUserId}`,
            vote: voteVal,
          });
          toast = voteVal > 0 ? '👍 Thanks for verifying!' : '👎 Flagged for quality review!';
        }
      } else if (cqData.startsWith('s:') && cqUserId) {
        const keyPrefix = cqData.slice(2);
        const { data: link } = await adminClient
          .from('telegram_account_links')
          .select('user_id')
          .eq('tg_user_id', cqUserId)
          .maybeSingle();

        if (!link?.user_id) {
          toast = 'Link Website Account in Dashboard → Account first!';
        } else {
          const { data: row } = await adminClient
            .from('ai_explanation_cache')
            .select('cache_key, topic, question_preview, explanation')
            .like('cache_key', `${keyPrefix}%`)
            .limit(1)
            .maybeSingle();
          if (row?.explanation) {
            const { data: st } = await adminClient
              .from('user_study_state')
              .select('mistakes_json, pyq_progress_json, streak_json')
              .eq('user_id', link.user_id)
              .maybeSingle();
            const existing = Array.isArray(st?.mistakes_json) ? st.mistakes_json : [];
            const id = `tg_${keyPrefix.slice(0, 14)}`;
            const already = existing.some((m: Record<string, unknown>) => m?.id === id);
            if (!already) {
              const now = Date.now();
              const nextMistakes = [
                {
                  id,
                  subject: 'Telegram AI Doubt',
                  topic: row.topic || 'Telegram Doubt',
                  question: { hi: row.question_preview || 'Telegram AI Doubt', en: row.question_preview || 'Telegram AI Doubt' },
                  options: { hi: ['Review Solution'], en: ['Review Solution'] },
                  correctIndex: 0,
                  solution: { hi: row.explanation, en: row.explanation },
                  aiTrickNote: row.explanation,
                  srsStreak: 0,
                  srsIntervalDays: 1,
                  srsReviewCount: 0,
                  srsMastered: false,
                  srsNextReviewAt: now,
                },
                ...existing,
              ].slice(0, 300);
              await adminClient.from('user_study_state').upsert(
                {
                  user_id: link.user_id,
                  mistakes_json: nextMistakes,
                  pyq_progress_json: st?.pyq_progress_json || {},
                  streak_json: st?.streak_json || {},
                  updated_at: new Date().toISOString(),
                },
                { onConflict: 'user_id' }
              );
            }
            toast = '📌 Saved to your Website Mistake Diary!';
          }
        }
      }

      await tgApi(BOT_TOKEN, 'answerCallbackQuery', {
        callback_query_id: cq.id,
        text: toast,
        show_alert: toast.startsWith('Link Website'),
      });
      return jsonRes({ ok: true });
    }

    const msg = update.message as Record<string, unknown> | undefined;
    if (!msg) return jsonRes({ ok: true });

    const chat = (msg.chat as Record<string, unknown>) || {};
    const chatId = Number(chat.id);
    const chatType = String(chat.type || '');
    const msgId = Number(msg.message_id);
    const fromUser = (msg.from as Record<string, unknown>) || {};
    const tgUserId = Number(fromUser.id || 0);
    const text = String(msg.text || msg.caption || '');
    const photos = Array.isArray(msg.photo) ? (msg.photo as Array<Record<string, unknown>>) : [];
    const protectedGroups = getProtectedGroupIds();
    const isProtectedGroup = protectedGroups.has(String(chatId));
    const isAnonAdmin = Boolean(msg.sender_chat) || Boolean(msg.is_automatic_forward);

    // 1. Real-Time Anti-Spam & Welcome in Groups
    if (isProtectedGroup && !isAnonAdmin && !fromUser.is_bot) {
      if (text && !isAllowedGroupText(text)) {
        await tgApi(BOT_TOKEN, 'deleteMessage', { chat_id: chatId, message_id: msgId });
        return jsonRes({ ok: true, action: 'deleted_spam' });
      }
      if (Array.isArray(msg.new_chat_members) && msg.new_chat_members.length > 0) {
        const names = (msg.new_chat_members as Array<Record<string, unknown>>)
          .filter((m) => !m.is_bot)
          .map((m) => String(m.first_name || 'अभ्यर्थी'))
          .join(', ');
        if (names) {
          await tgApi(BOT_TOKEN, 'sendMessage', {
            chat_id: chatId,
            reply_to_message_id: msgId,
            parse_mode: 'HTML',
            text:
              `👋 स्वागत है <b>${escHtml(names)}</b>!\n` +
              `किसी भी Maths/Science सवाल की trick के लिए <code>/ask आपका सवाल</code> लिखें या Photo भेजें • Answer Key Rank के लिए अपनी Digialm URL paste करें!`,
          });
        }
        return jsonRes({ ok: true, action: 'welcomed' });
      }
    }

    if (chatType !== 'private' && !isProtectedGroup) {
      return jsonRes({ ok: true, ignored: 'unregistered_chat' });
    }

    // 2. Auto-Assist on Digialm URL
    const digialmMatch = !text.startsWith('/') ? text.match(DIGIALM_RE) : null;
    if (digialmMatch) {
      const rawUrl = digialmMatch[0].replace(/[.,;)]+$/, '');
      const lowerUrl = rawUrl.toLowerCase();
      const isParamedical = lowerUrl.includes('33244') || lowerUrl.includes('103377') || lowerUrl.includes('paramedical');
      const isLoginPortal = /\/eforms\/configuredhtml\//i.test(rawUrl) && /login\.html/i.test(rawUrl);
      const targetPath = isParamedical ? '/tools/rrb-paramedical-answer-key-calculator' : '/tools/rrb-answer-key-calculator';
      const checkUrl = `${SITE_URL}${targetPath}?url=${encodeURIComponent(rawUrl)}&utm_source=tg_url_assist`;
      const messageText = isLoginPortal
        ? `🔐 <b>यह RRB Official Login Portal लिंक है (Response Sheet नहीं)</b>\n` +
          `1️⃣ पहले ऊपर लिंक में Roll No. + DOB से Login करें\n` +
          `2️⃣ Candidate Response tab खोलकर browser URL (या HTML) कॉपी करें\n` +
          `3️⃣ नीचे खोलकर Paste करें — ₹10 Welcome Wallet + Post-Wise Cutoff Check पाएं:`
        : `🧮 <b>1-क्लिक में अपना RRB स्कोर व लाइव Shift + Zone Rank देखें!</b>\n` +
          `आपका Digialm लिंक सुरक्षित रूप से सीधे आपके ब्राउज़र में पार्स होगा (Roll No. निजी रहता है + ₹10 Welcome Gift):`;
      await tgApi(BOT_TOKEN, 'sendMessage', {
        chat_id: chatId,
        reply_to_message_id: msgId,
        parse_mode: 'HTML',
        text: messageText,
        reply_markup: {
          inline_keyboard: [[{
            text: isLoginPortal
              ? (isParamedical ? '🏥 Open Paramedical Checker & Guide' : '🧮 Open Answer Key Checker & Guide')
              : '⚡ Check My Score & Normalized Rank',
            url: isLoginPortal ? `${SITE_URL}${targetPath}?utm_source=tg_url_assist` : checkUrl,
          }]],
        },
      });
      return jsonRes({ ok: true, action: 'digialm_assist' });
    }

    const lowerText = text.toLowerCase();
    const replyFrom = ((msg.reply_to_message as Record<string, unknown>)?.from as Record<string, unknown>) || {};
    const repliedToBot =
      Boolean(replyFrom.is_bot) && String(replyFrom.username || '').toLowerCase() === BOT_USERNAME.toLowerCase();

    // 3. Explicit /ask, @BotMention, Reply-to-Bot, or Photo Question
    const isAskCmd = lowerText.startsWith('/ask') || lowerText.includes(`@${BOT_USERNAME.toLowerCase()}`);
    const isDmQuestion = chatType === 'private' && !text.startsWith('/') && (photos.length > 0 || text.trim().length > 10);

    if (isAskCmd || (isProtectedGroup && repliedToBot && (text.length > 4 || photos.length > 0)) || isDmQuestion) {
      const stripped = text
        .replace(new RegExp(`^/ask(@${BOT_USERNAME})?\\s*`, 'i'), '')
        .replace(new RegExp(`@${BOT_USERNAME}`, 'gi'), '')
        .trim();
      await handleAiAsk({
        botToken: BOT_TOKEN,
        adminClient,
        chatId,
        replyTo: msgId,
        tgUserId,
        queryText: stripped,
        photos,
      });
      return jsonRes({ ok: true, action: 'ai_ask' });
    }

    // 4. Other Instant Commands
    if (text.startsWith('/')) {
      const tgUsername = String(fromUser.username || '');
      await handleStaticCommand(BOT_TOKEN, adminClient, chatId, msgId, tgUserId, tgUsername, text);
    }

    return jsonRes({ ok: true });
  } catch (err) {
    return jsonRes({ ok: false, error: String((err as Error)?.message || err) }, 500);
  }
});
