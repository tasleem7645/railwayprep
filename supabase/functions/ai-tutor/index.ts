// Supabase Edge Function: Cached Multi-Provider AI Doubt Tutor
// Deploy: supabase functions deploy ai-tutor --no-verify-jwt
// Free Secrets supported: GEMINI_API_KEY, GROQ_API_KEY, MISTRAL_API_KEY, SARVAM_API_KEY
// Paid Switch Secrets (zero code change): AI_PROVIDER_ORDER, OPENAI_API_KEY, ANTHROPIC_API_KEY
// Gracefully returns { configured: false } when no API key is configured yet & cache misses.

import { createClient, SupabaseClient } from 'https://esm.sh/@supabase/supabase-js@2';
import { GoogleGenAI } from 'npm:@google/genai@^3.7.0';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
};

const ADMIN_EMAIL = 'mdtasleem7645@gmail.com';
const FREE_FRESH_LIMIT = 2;
const FREE_TOTAL_LIMIT = 5; // 2 fresh + up to 3 bonus cached doubts/day

const TIER_LIMITS: Record<string, { freshLimit: number; totalLimit: number; preferPremium: boolean }> = {
  free: { freshLimit: FREE_FRESH_LIMIT, totalLimit: FREE_TOTAL_LIMIT, preferPremium: false },
  referral_trial: { freshLimit: 5, totalLimit: 9999, preferPremium: false },
  pass_pro: { freshLimit: 15, totalLimit: 9999, preferPremium: false },
  maha_vip: { freshLimit: 50, totalLimit: 9999, preferPremium: true },
  admin: { freshLimit: 1000, totalLimit: 99999, preferPremium: true },
};

// In-memory backup only if ai_tutor_daily_usage SQL migration hasn't run yet
const memoryUsageFallback = new Map<string, { day: string; fresh: number; cached: number }>();

type TutorMode = 'shortcut' | 'basic' | 'why_wrong';

function jsonRes(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, 'Content-Type': 'application/json' },
  });
}

function getTodayIst(): string {
  return new Date().toLocaleDateString('sv-SE', { timeZone: 'Asia/Kolkata' });
}

function normalizeText(str: string): string {
  return str.trim().toLowerCase().replace(/\s+/g, ' ');
}

async function computeCacheKey(
  mode: TutorMode,
  langCode: string,
  question: string,
  correctOption: string
): Promise<string> {
  const raw = `${mode}::${langCode}::${normalizeText(question)}::${normalizeText(correctOption)}`;
  const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(raw));
  return Array.from(new Uint8Array(buf))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

async function resolveUserTier(
  adminClient: SupabaseClient,
  userId: string,
  email: string
): Promise<keyof typeof TIER_LIMITS> {
  if (email.toLowerCase() === ADMIN_EMAIL) return 'admin';

  const { data: prof } = await adminClient
    .from('profiles')
    .select('is_admin, is_pass_pro, pass_pro_plan, pass_pro_expires_at')
    .eq('id', userId)
    .maybeSingle();

  if (prof?.is_admin) return 'admin';

  const isProActive = Boolean(
    prof?.is_pass_pro &&
      (!prof?.pass_pro_expires_at || new Date(prof.pass_pro_expires_at).getTime() > Date.now())
  );
  if (!isProActive) return 'free';

  if (prof?.pass_pro_plan !== 'paid') return 'referral_trial';

  const { data: latestPay } = await adminClient
    .from('pass_pro_payments')
    .select('amount, notes')
    .eq('user_id', userId)
    .eq('status', 'approved')
    .order('created_at', { ascending: false })
    .limit(1)
    .maybeSingle();

  const notes = String(latestPay?.notes || '');
  const amt = Number(latestPay?.amount || 0);
  if (amt >= 120 || notes.includes('[MAHA VIP]')) {
    return 'maha_vip';
  }
  return 'pass_pro';
}

async function readDailyUsage(
  adminClient: SupabaseClient,
  userId: string,
  day: string
): Promise<{ fresh: number; cached: number; useDb: boolean }> {
  try {
    const { data, error } = await adminClient
      .from('ai_tutor_daily_usage')
      .select('fresh_calls, cache_hits')
      .eq('user_id', userId)
      .eq('usage_date', day)
      .maybeSingle();
    if (!error) {
      return {
        fresh: Number(data?.fresh_calls || 0),
        cached: Number(data?.cache_hits || 0),
        useDb: true,
      };
    }
  } catch {}
  const mem = memoryUsageFallback.get(userId);
  if (mem && mem.day === day) {
    return { fresh: mem.fresh, cached: mem.cached, useDb: false };
  }
  return { fresh: 0, cached: 0, useDb: false };
}

async function recordDailyUsage(
  adminClient: SupabaseClient,
  userId: string,
  day: string,
  nextFresh: number,
  nextCached: number,
  modelUsed: string,
  useDb: boolean
) {
  memoryUsageFallback.set(userId, { day, fresh: nextFresh, cached: nextCached });
  if (!useDb) return;
  try {
    await adminClient.from('ai_tutor_daily_usage').upsert(
      {
        user_id: userId,
        usage_date: day,
        fresh_calls: nextFresh,
        cache_hits: nextCached,
        last_model: modelUsed,
        updated_at: new Date().toISOString(),
      },
      { onConflict: 'user_id,usage_date' }
    );
  } catch {}
}

function buildPrompts(params: {
  mode: TutorMode;
  topic: string;
  question: string;
  options: string[];
  correctOption: string;
  userWrongOption: string;
  langLabel: string;
}) {
  const baseLines = [
    `Exam Topic: ${params.topic}`,
    `Question: ${params.question}`,
    params.options.length
      ? `Options: ${params.options.map((o, i) => `${String.fromCharCode(65 + i)}) ${o}`).join(' | ')}`
      : '',
    params.correctOption ? `Correct Answer: ${params.correctOption}` : '',
  ];

  if (params.mode === 'basic') {
    baseLines.push(
      `\nExplain in ${params.langLabel} for a beginner student (zero-to-hero clarity):`,
      `1. **Basic Formula / Concept** (1-2 simple lines)`,
      `2. **Step-by-Step Calculation** (break every number/step cleanly, no skipped algebra)`,
      `3. **Quick Recap** (1 line memory takeaway)`
    );
  } else if (params.mode === 'why_wrong' && params.userWrongOption) {
    baseLines.push(
      `Student Selected Wrong Option: ${params.userWrongOption}`,
      `\nExplain in ${params.langLabel}:`,
      `1. **Why "${params.userWrongOption}" is a Classic CBT Trap** (pinpoint the exact mistake/sign/formula error in 2 lines)`,
      `2. **Correct Approach** (clean 2-3 line fix reaching ${params.correctOption || 'the right answer'})`,
      `3. **Next-Time Check** (1 line so student avoids -0.33 negative marking)`
    );
  } else {
    baseLines.push(
      `\nExplain in ${params.langLabel}:`,
      `1. **Concept & Direct Logic** (2-3 clean lines)`,
      `2. **5-Second Exam Short Trick / Elimination** (fast CBT tip)`,
      `3. **Common Trap Alert** (1 line so student avoids -0.33 negative marking)`
    );
  }

  return {
    systemPrompt:
      'You are an expert Indian Railway (RRB ALP, NTPC, Group D, Technician) CBT exam coach. Keep explanations ultra crisp, accurate, calculation-friendly, and motivating. Output direct explanation without filler preamble.',
    userPrompt: baseLines.filter(Boolean).join('\n'),
  };
}

async function callGeminiProvider(
  apiKey: string,
  models: string[],
  systemPrompt: string,
  userPrompt: string
): Promise<{ text: string; model: string }> {
  const ai = new GoogleGenAI({ apiKey });
  let lastErr: unknown = null;

  for (const model of models) {
    try {
      const interaction = await ai.interactions.create({
        model,
        input: userPrompt,
        system_instruction: systemPrompt,
        store: false,
        generation_config: {
          max_output_tokens: 550,
        },
      });
      const text = String((interaction as { output_text?: string })?.output_text || '').trim();
      if (text) return { text, model };
    } catch (err) {
      lastErr = err;
    }
  }
  throw lastErr || new Error('Gemini provider failed');
}

async function callOpenAiCompatibleProvider(opts: {
  url: string;
  headers: Record<string, string>;
  model: string;
  systemPrompt: string;
  userPrompt: string;
  isOpenAiGpt5?: boolean;
}): Promise<{ text: string; model: string }> {
  const body: Record<string, unknown> = {
    model: opts.model,
    messages: [
      { role: 'system', content: opts.systemPrompt },
      { role: 'user', content: opts.userPrompt },
    ],
  };
  if (opts.isOpenAiGpt5) {
    body.max_completion_tokens = 650;
  } else {
    body.max_tokens = 650;
  }

  const resp = await fetch(opts.url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', ...opts.headers },
    body: JSON.stringify(body),
  });
  const data = await resp.json().catch(() => ({}));
  if (!resp.ok) {
    const errMsg = data?.error?.message || data?.message || `HTTP ${resp.status}`;
    throw new Error(String(errMsg));
  }
  const text = String(data?.choices?.[0]?.message?.content || '').trim();
  if (!text) throw new Error('Empty response from provider');
  return { text, model: opts.model };
}

async function callAnthropicProvider(
  apiKey: string,
  model: string,
  systemPrompt: string,
  userPrompt: string
): Promise<{ text: string; model: string }> {
  const resp = await fetch('https://api.anthropic.com/v1/messages', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-api-key': apiKey,
      'anthropic-version': '2023-06-01',
    },
    body: JSON.stringify({
      model,
      max_tokens: 650,
      system: systemPrompt,
      messages: [{ role: 'user', content: userPrompt }],
    }),
  });
  const data = await resp.json().catch(() => ({}));
  if (!resp.ok) {
    const errMsg = data?.error?.message || `HTTP ${resp.status}`;
    throw new Error(String(errMsg));
  }
  const text = Array.isArray(data?.content)
    ? data.content.map((c: { text?: string }) => c?.text || '').join('').trim()
    : '';
  if (!text) throw new Error('Empty Anthropic response');
  return { text, model };
}

async function invokeProviderWaterfall(
  preferPremium: boolean,
  systemPrompt: string,
  userPrompt: string
): Promise<{ configured: boolean; provider?: string; model?: string; text?: string; error?: string }> {
  const order = (Deno.env.get('AI_PROVIDER_ORDER') || 'gemini,groq,mistral,sarvam,openai,anthropic')
    .split(',')
    .map((p) => p.trim().toLowerCase())
    .filter(Boolean);

  const keys = {
    gemini: (Deno.env.get('GEMINI_API_KEY') || '').trim(),
    groq: (Deno.env.get('GROQ_API_KEY') || '').trim(),
    mistral: (Deno.env.get('MISTRAL_API_KEY') || '').trim(),
    sarvam: (Deno.env.get('SARVAM_API_KEY') || '').trim(),
    openai: (Deno.env.get('OPENAI_API_KEY') || '').trim(),
    anthropic: (Deno.env.get('ANTHROPIC_API_KEY') || '').trim(),
  };

  const hasAnyKey = order.some((p) => Boolean((keys as Record<string, string>)[p]));
  if (!hasAnyKey) {
    return { configured: false };
  }

  const geminiMain = (Deno.env.get('GEMINI_MODEL') || 'gemini-3.8-flash').trim();
  const geminiLite = (Deno.env.get('GEMINI_LITE_MODEL') || 'gemini-3.5-flash-lite').trim();
  const geminiModels = Array.from(
    new Set(preferPremium ? [geminiMain, geminiLite] : [geminiLite, geminiMain])
  );

  let lastError = 'All configured AI providers failed or hit rate limit';
  for (const p of order) {
    try {
      if (p === 'gemini' && keys.gemini) {
        const res = await callGeminiProvider(keys.gemini, geminiModels, systemPrompt, userPrompt);
        return { configured: true, provider: 'gemini', model: res.model, text: res.text };
      }
      if (p === 'groq' && keys.groq) {
        const model = (Deno.env.get('GROQ_MODEL') || 'openai/gpt-oss-20b').trim();
        const res = await callOpenAiCompatibleProvider({
          url: 'https://api.groq.com/openai/v1/chat/completions',
          headers: { Authorization: `Bearer ${keys.groq}` },
          model,
          systemPrompt,
          userPrompt,
        });
        return { configured: true, provider: 'groq', model: res.model, text: res.text };
      }
      if (p === 'mistral' && keys.mistral) {
        const model = (Deno.env.get('MISTRAL_MODEL') || 'mistral-small-latest').trim();
        const res = await callOpenAiCompatibleProvider({
          url: 'https://api.mistral.ai/v1/chat/completions',
          headers: { Authorization: `Bearer ${keys.mistral}` },
          model,
          systemPrompt,
          userPrompt,
        });
        return { configured: true, provider: 'mistral', model: res.model, text: res.text };
      }
      if (p === 'sarvam' && keys.sarvam) {
        const model = (Deno.env.get('SARVAM_MODEL') || 'sarvam-105b').trim();
        const res = await callOpenAiCompatibleProvider({
          url: 'https://api.sarvam.ai/v1/chat/completions',
          headers: { 'api-subscription-key': keys.sarvam, Authorization: `Bearer ${keys.sarvam}` },
          model,
          systemPrompt,
          userPrompt,
        });
        return { configured: true, provider: 'sarvam', model: res.model, text: res.text };
      }
      if (p === 'openai' && keys.openai) {
        const model = (Deno.env.get('OPENAI_MODEL') || 'gpt-5-nano').trim();
        const res = await callOpenAiCompatibleProvider({
          url: 'https://api.openai.com/v1/chat/completions',
          headers: { Authorization: `Bearer ${keys.openai}` },
          model,
          systemPrompt,
          userPrompt,
          isOpenAiGpt5: model.startsWith('gpt-5'),
        });
        return { configured: true, provider: 'openai', model: res.model, text: res.text };
      }
      if (p === 'anthropic' && keys.anthropic) {
        const model = (Deno.env.get('ANTHROPIC_MODEL') || 'claude-haiku-4-5-20251001').trim();
        const res = await callAnthropicProvider(keys.anthropic, model, systemPrompt, userPrompt);
        return { configured: true, provider: 'anthropic', model: res.model, text: res.text };
      }
    } catch (err) {
      lastError = `${p}: ${String((err as Error)?.message || err)}`;
    }
  }

  return { configured: true, error: lastError };
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  try {
    const SUPABASE_URL = Deno.env.get('SUPABASE_URL') || '';
    const SUPABASE_SERVICE_ROLE_KEY = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') || '';
    if (!SUPABASE_URL || !SUPABASE_SERVICE_ROLE_KEY) {
      return jsonRes({ ok: false, error: 'Missing Supabase server credentials' }, 500);
    }

    const authHeader = req.headers.get('Authorization') || req.headers.get('authorization') || '';
    const token = authHeader.replace(/^Bearer\s+/i, '').trim();
    if (!token) {
      return jsonRes({ ok: false, error: 'Login required to use AI Doubt Tutor' }, 401);
    }

    const adminClient = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY);
    const { data: authData, error: authErr } = await adminClient.auth.getUser(token);
    if (authErr || !authData?.user) {
      return jsonRes({ ok: false, error: 'Invalid session — please log in again' }, 401);
    }

    const body = (await req.json().catch(() => ({}))) as Record<string, unknown>;
    const question = String(body.question || '').trim().slice(0, 1200);
    const options = Array.isArray(body.options) ? body.options.map((o) => String(o)).slice(0, 4) : [];
    const correctOption = String(body.correctOption || '').trim().slice(0, 300);
    const userWrongOption = String(body.userWrongOption || '').trim().slice(0, 300);
    const topic = String(body.topic || 'Railway Exam CBT').trim().slice(0, 100);
    const langCode = String(body.lang || 'hi').toLowerCase() === 'en' ? 'en' : 'hi';
    const langLabel = langCode === 'en' ? 'English' : 'Simple Hinglish / Hindi + Key English Terms';
    const rawMode = String(body.mode || 'shortcut').toLowerCase();
    const mode: TutorMode =
      rawMode === 'basic' ? 'basic' : rawMode === 'why_wrong' && userWrongOption ? 'why_wrong' : 'shortcut';

    if (!question) {
      return jsonRes({ ok: false, error: 'Question text is required' }, 400);
    }

    const userId = authData.user.id;
    const userEmail = String(authData.user.email || '');
    const tier = await resolveUserTier(adminClient, userId, userEmail);
    const limits = TIER_LIMITS[tier];
    const today = getTodayIst();
    const usage = await readDailyUsage(adminClient, userId, today);

    // 1. Check Supabase Global PYQ Cache first (₹0 API cost for repeat questions)
    const isCacheableMode = mode === 'shortcut' || mode === 'basic';
    const cacheKey = isCacheableMode ? await computeCacheKey(mode, langCode, question, correctOption) : '';
    let cachedRow: { explanation: string; model_used: string; provider: string; hit_count: number } | null = null;

    if (cacheKey) {
      try {
        const { data } = await adminClient
          .from('ai_explanation_cache')
          .select('explanation, model_used, provider, hit_count')
          .eq('cache_key', cacheKey)
          .maybeSingle();
        if (data?.explanation) cachedRow = data;
      } catch {}
    }

    if (cachedRow) {
      const totalUsedToday = usage.fresh + usage.cached;
      if (tier === 'free' && totalUsedToday >= limits.totalLimit) {
        return jsonRes(
          {
            ok: false,
            limit_reached: true,
            tier,
            fresh_limit: limits.freshLimit,
            fresh_used: usage.fresh,
            error: `Aaj ke Free AI doubts poore ho gaye (${limits.freshLimit} Fresh + Cached bonus). Maha Pack VIP (₹129 with MAHA20) ya Pass Pro (₹39) se Unlimited Cached AI unlock karein!`,
          },
          429
        );
      }

      try {
        await adminClient
          .from('ai_explanation_cache')
          .update({
            hit_count: Number(cachedRow.hit_count || 1) + 1,
            updated_at: new Date().toISOString(),
          })
          .eq('cache_key', cacheKey);
      } catch {}

      await recordDailyUsage(
        adminClient,
        userId,
        today,
        usage.fresh,
        usage.cached + 1,
        cachedRow.model_used,
        usage.useDb
      );

      return jsonRes({
        ok: true,
        configured: true,
        cached: true,
        provider: cachedRow.provider,
        model: cachedRow.model_used,
        mode,
        tier,
        fresh_used: usage.fresh,
        fresh_limit: limits.freshLimit,
        remaining_fresh: Math.max(0, limits.freshLimit - usage.fresh),
        explanation: cachedRow.explanation,
      });
    }

    // 2. Cache miss: enforce per-plan fresh generation quota
    if (usage.fresh >= limits.freshLimit) {
      return jsonRes(
        {
          ok: false,
          limit_reached: true,
          tier,
          fresh_limit: limits.freshLimit,
          fresh_used: usage.fresh,
          error:
            tier === 'free'
              ? `Free daily limit (${limits.freshLimit}/day) reached. Unlock Maha Pack VIP (₹129 with MAHA20) for 50/day AI + Unlimited Cached Bank!`
              : `Aaj ka ${limits.freshLimit} fresh AI doubts quota poora hua. Kal subah 12 AM IST par reset hoga!`,
        },
        429
      );
    }

    // 3. Call Free-to-Paid Multi-Provider Waterfall
    const { systemPrompt, userPrompt } = buildPrompts({
      mode,
      topic,
      question,
      options,
      correctOption,
      userWrongOption,
      langLabel,
    });

    const aiRes = await invokeProviderWaterfall(limits.preferPremium, systemPrompt, userPrompt);
    if (!aiRes.configured) {
      return jsonRes({
        ok: true,
        configured: false,
        setup_needed: 'GEMINI_API_KEY',
        message:
          'Live AI Tutor requires GEMINI_API_KEY (Free Tier) in Supabase Edge Function Secrets. Showing built-in solution meanwhile.',
      });
    }

    if (!aiRes.text || !aiRes.model || !aiRes.provider) {
      return jsonRes(
        { ok: false, error: aiRes.error || 'AI busy right now — please retry in a few seconds.' },
        502
      );
    }

    // 4. Persist to Global Supabase Cache + DB Quota Log
    if (cacheKey) {
      try {
        await adminClient.from('ai_explanation_cache').upsert(
          {
            cache_key: cacheKey,
            mode,
            lang: langCode,
            topic,
            question_preview: question.slice(0, 180),
            model_used: aiRes.model,
            provider: aiRes.provider,
            explanation: aiRes.text,
            hit_count: 1,
            updated_at: new Date().toISOString(),
          },
          { onConflict: 'cache_key' }
        );
      } catch {}
    }

    await recordDailyUsage(
      adminClient,
      userId,
      today,
      usage.fresh + 1,
      usage.cached,
      aiRes.model,
      usage.useDb
    );

    return jsonRes({
      ok: true,
      configured: true,
      cached: false,
      provider: aiRes.provider,
      model: aiRes.model,
      mode,
      tier,
      fresh_used: usage.fresh + 1,
      fresh_limit: limits.freshLimit,
      remaining_fresh: Math.max(0, limits.freshLimit - (usage.fresh + 1)),
      explanation: aiRes.text,
    });
  } catch (err) {
    return jsonRes({ ok: false, error: String((err as Error)?.message || err) }, 500);
  }
});
