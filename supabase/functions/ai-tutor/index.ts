// Supabase Edge Function: Unified Smart AI Tutor (Website)
// Modes: shortcut | basic | why_wrong | concept_help | photo_doubt | test_recovery | answer_key_advisor | daily_plan | saarthi_chat
// Uses shared Supabase Cache + Free-to-Paid Waterfall (_shared/aiWaterfall.ts)

import { createClient, SupabaseClient } from 'https://esm.sh/@supabase/supabase-js@2';
import {
  bumpPromptCacheHit,
  computeCacheKey,
  corsHeaders,
  getTodayIst,
  invokeGeminiVision,
  invokeTextWaterfall,
  jsonRes,
  readPromptCache,
  writePromptCache,
} from '../_shared/aiWaterfall.ts';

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

const memoryUsageFallback = new Map<string, { day: string; fresh: number; cached: number }>();

type TutorMode =
  | 'shortcut'
  | 'basic'
  | 'why_wrong'
  | 'concept_help'
  | 'photo_doubt'
  | 'test_recovery'
  | 'answer_key_advisor'
  | 'daily_plan'
  | 'saarthi_chat';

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
  return amt >= 120 || notes.includes('[MAHA VIP]') ? 'maha_vip' : 'pass_pro';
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
  if (mem && mem.day === day) return { fresh: mem.fresh, cached: mem.cached, useDb: false };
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

function inferSaarthiRoutes(query: string): Array<{ label: string; route: string }> {
  const q = query.toLowerCase();
  const routes: Array<{ label: string; route: string }> = [];
  if (q.includes('eye') || q.includes('vision') || q.includes('a-1') || q.includes('a1') || q.includes('medical') || q.includes('color') || q.includes('6/6')) {
    routes.push({ label: '👁️ A-1/A-2 Medical Eye Simulator', route: 'tools/rrb-medical-eye-test-simulator' });
  }
  if (q.includes('dv') || q.includes('obc') || q.includes('ews') || q.includes('document') || q.includes('certificate') || q.includes('caste')) {
    routes.push({ label: '📋 RRB DV & OBC/EWS Checker', route: 'tools/rrb-document-verification-checker' });
  }
  if (q.includes('answer key') || q.includes('rank') || q.includes('percentile') || q.includes('digialm') || q.includes('normalization') || q.includes('score')) {
    routes.push({ label: '📄 Answer Key Rank Predictor', route: 'tools/rrb-answer-key-calculator' });
  }
  if (q.includes('photo') || q.includes('camera') || q.includes('image') || q.includes('screenshot')) {
    routes.push({ label: '📸 AI Photo Doubt Solver', route: 'tools/ai-photo-doubt-solver' });
  }
  if (q.includes('cbat') || q.includes('psycho') || q.includes('memory test')) {
    routes.push({ label: '🧠 ALP CBAT Psycho Simulator', route: 'tools/alp-cbat-psycho-test' });
  }
  if (q.includes('cutoff') || q.includes('zone') || q.includes('patna') || q.includes('allahabad') || q.includes('prayagraj') || q.includes('mumbai')) {
    routes.push({ label: '📊 21 RRB Zone Cutoffs', route: 'tools/zone-cutoff' });
  }
  if (q.includes('maths') || q.includes('ncert') || q.includes('science') || q.includes('notes') || q.includes('shortcut') || q.includes('formula')) {
    routes.push({ label: '📚 Maths & NCERT Notes Vault', route: 'super-coaching' });
  }
  if (q.includes('pass') || q.includes('price') || q.includes('pro') || q.includes('149') || q.includes('49') || q.includes('plan')) {
    routes.push({ label: '👑 Pass Pro & Maha VIP Plans', route: 'pricing' });
  }
  return routes.slice(0, 3);
}

function buildModePrompts(
  mode: TutorMode,
  payload: Record<string, unknown>,
  langLabel: string
): { systemPrompt: string; userPrompt: string; cachePrimary: string; cacheSecondary: string; topic: string } {
  const question = String(payload.question || '').trim().slice(0, 1200);
  const options = Array.isArray(payload.options) ? payload.options.map((o) => String(o)).slice(0, 4) : [];
  const correctOption = String(payload.correctOption || '').trim().slice(0, 300);
  const userWrongOption = String(payload.userWrongOption || '').trim().slice(0, 300);
  const topic = String(payload.topic || 'Railway Exam CBT').trim().slice(0, 100);

  const systemPrompt =
    'You are RailwayPrep AI Mentor, an expert Indian Railway (RRB ALP, NTPC, Group D, Technician, RPF) CBT coach. Be crisp, accurate, calculation-friendly, positive, and output the direct answer without filler preamble.';

  if (mode === 'concept_help') {
    const title = String(payload.conceptTitle || topic).trim().slice(0, 180);
    const snippet = String(payload.conceptSnippet || question).trim().slice(0, 1000);
    return {
      systemPrompt,
      userPrompt: [
        `Topic: ${topic}`,
        `Concept / Headline: ${title}`,
        snippet ? `Details: ${snippet}` : '',
        `\nIn ${langLabel}, give a crisp Railway CBT cheat note:`,
        `1. **Easy Intuition / Real-Life Example** (2 simple lines)`,
        `2. **Exam Hall Trick or Expected 1-Mark Question + Answer**`,
        `3. **Quick Memory Takeaway** (1 line)`,
      ]
        .filter(Boolean)
        .join('\n'),
      cachePrimary: title,
      cacheSecondary: `${topic}::${snippet.slice(0, 200)}`,
      topic,
    };
  }

  if (mode === 'test_recovery') {
    const s = (payload.testSummary || {}) as Record<string, unknown>;
    const summaryText = JSON.stringify(s).slice(0, 1600);
    return {
      systemPrompt,
      userPrompt: [
        `Analyze this Indian Railway aspirant's performance telemetry:`,
        summaryText,
        `\nRespond in ${langLabel} with a laser-focused recovery roadmap:`,
        `1. **Main Score Leak Diagnosis** (spot silly/negative-marking or topic pattern in 2 lines)`,
        `2. **Next 7-Day Action Plan** (exact daily 30-min task split across weak topics & Mistake Notebook SRS)`,
        `3. **Score Jump Target** (realistic motivating +marks target if mistakes are fixed)`,
      ].join('\n'),
      cachePrimary: '',
      cacheSecondary: '',
      topic: String(s.testTitle || 'Test Recovery'),
    };
  }

  if (mode === 'answer_key_advisor') {
    const r = (payload.rankSummary || {}) as Record<string, unknown>;
    if (r.disputedQuestion) {
      return {
        systemPrompt,
        userPrompt: [
          `Draft an official RRB Answer Key Objection Representation in clear formal English (with 1-line ${langLabel} summary at top):`,
          `Exam: ${String(r.exam || 'RRB CBT')}`,
          `Question ID: ${String(r.questionId || 'N/A')} | Section: ${String(r.section || 'General')}`,
          `Question: ${String(r.disputedQuestion).slice(0, 900)}`,
          `Candidate Chosen Option: ${String(r.chosenOption || 'N/A')} | Official Marked Key: ${String(r.officialOption || 'N/A')}`,
          `\nVerify carefully whether the question appears valid for challenge or if official key looks right (be honest — do NOT encourage wasting ₹50 if official key is actually right!). Then provide a ready-to-paste Objection Justification Paragraph citing logic / NCERT / standard Railway convention.`,
        ].join('\n'),
        cachePrimary: '',
        cacheSecondary: '',
        topic: String(r.exam || 'RRB Objection'),
      };
    }

    return {
      systemPrompt,
      userPrompt: [
        `Advise this RRB candidate based on parsed Digialm Answer Key data:`,
        JSON.stringify(r).slice(0, 1400),
        `\nGive crisp practical guidance in ${langLabel}:`,
        `1. **Safe Zone & Normalization Reality Check** (2 lines using raw vs normalized vs category/zone threshold)`,
        `2. **Immediate Next 14-Day Priority** (Medical A-1/A-2 Eye Check, CBAT Psycho, DV Certificate FY Check, OR Backup Exam prep)`,
        `3. **Accuracy Booster Tip** (based on wrong-count penalty)`,
      ].join('\n'),
      cachePrimary: '',
      cacheSecondary: '',
      topic: String(r.exam || 'Answer Key Verdict'),
    };
  }

  if (mode === 'daily_plan') {
    const d = (payload.dashboardSummary || {}) as Record<string, unknown>;
    return {
      systemPrompt,
      userPrompt: [
        `Generate today's 25-minute micro-routine for this Railway aspirant:`,
        JSON.stringify(d).slice(0, 1200),
        `\nIn ${langLabel} give:`,
        `• **Today's 3-Block 25-Min Schedule** (Minute 0–10 Mistakes/SRS, Minute 10–20 Weak Topic Drill, Minute 20–25 NCERT/Formula)`,
        `• **1-Line Streak Motivation**`,
      ].join('\n'),
      cachePrimary: '',
      cacheSecondary: '',
      topic: String(d.goal || 'Daily Study Plan'),
    };
  }

  if (mode === 'saarthi_chat') {
    const query = String(payload.query || question).trim().slice(0, 800);
    return {
      systemPrompt:
        'You are "RailwayPrep AI Saarthi", helpful 24x7 mentor on railwayprep.com for RRB ALP, Technician, NTPC, Group D, JE & RPF exams. Give concise, accurate answers in Hinglish (or English if asked). Know that RailwayPrep PRO has: Free Shift-1 Mocks, Shifts 2-3 after login, ₹19 Express (15d), ₹49 Pass Pro (RAIL10 -> ₹39), ₹149 Maha Pack VIP (MAHA20 -> ₹129), Answer Key Rank Predictor, A-1/A-2 Medical Eye Test Simulator, DV OBC/EWS Crucial Date Checker, AI Photo Doubt Solver, 26 NCERT Labs & 13 Maths Mastery chapters. Never invent official RRB exam dates — advise checking live RRB notices on railwayprep.com.',
      userPrompt: `Student Question (${langLabel}): ${query}\nKeep reply under 140 words with bullet steps.`,
      cachePrimary: '',
      cacheSecondary: '',
      topic: 'AI Saarthi',
    };
  }

  // Standard PYQ / MCQ Question Modes ('shortcut' | 'basic' | 'why_wrong')
  const baseLines = [
    `Exam Topic: ${topic}`,
    `Question: ${question}`,
    options.length
      ? `Options: ${options.map((o, i) => `${String.fromCharCode(65 + i)}) ${o}`).join(' | ')}`
      : '',
    correctOption ? `Correct Answer: ${correctOption}` : '',
  ];

  if (mode === 'basic') {
    baseLines.push(
      `\nExplain in ${langLabel} for a beginner student (zero-to-hero clarity):`,
      `1. **Basic Formula / Concept** (1-2 simple lines)`,
      `2. **Step-by-Step Calculation** (clean arithmetic steps, zero skipped algebra)`,
      `3. **Quick Recap** (1 line memory takeaway)`
    );
  } else if (mode === 'why_wrong' && userWrongOption) {
    baseLines.push(
      `Student Selected Wrong Option: ${userWrongOption}`,
      `\nExplain in ${langLabel}:`,
      `1. **Why "${userWrongOption}" is a Classic CBT Trap** (pinpoint exact error in 2 lines)`,
      `2. **Correct Approach** (clean 2-3 line fix reaching ${correctOption || 'correct answer'})`,
      `3. **Next-Time Check** (1 line to avoid -0.33 negative marking)`
    );
  } else {
    baseLines.push(
      `\nExplain in ${langLabel}:`,
      `1. **Concept & Direct Logic** (2-3 clean lines)`,
      `2. **5-Second Exam Short Trick / Elimination** (fast CBT tip)`,
      `3. **Common Trap Alert** (1 line so student avoids -0.33 negative marking)`
    );
  }

  return {
    systemPrompt,
    userPrompt: baseLines.filter(Boolean).join('\n'),
    cachePrimary: mode === 'why_wrong' ? '' : question,
    cacheSecondary: mode === 'why_wrong' ? '' : correctOption,
    topic,
  };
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
    const rawMode = String(body.mode || 'shortcut').toLowerCase();
    const validModes: TutorMode[] = [
      'shortcut',
      'basic',
      'why_wrong',
      'concept_help',
      'photo_doubt',
      'test_recovery',
      'answer_key_advisor',
      'daily_plan',
      'saarthi_chat',
    ];
    const mode: TutorMode = validModes.includes(rawMode as TutorMode) ? (rawMode as TutorMode) : 'shortcut';
    const langCode = String(body.lang || 'hi').toLowerCase() === 'en' ? 'en' : 'hi';
    const langLabel = langCode === 'en' ? 'English' : 'Simple Hinglish / Hindi + Key English Terms';

    const userId = authData.user.id;
    const userEmail = String(authData.user.email || '');
    const tier = await resolveUserTier(adminClient, userId, userEmail);
    const limits = TIER_LIMITS[tier];
    const today = getTodayIst();
    const usage = await readDailyUsage(adminClient, userId, today);

    // Special Handling: Photo Doubt Multimodal Vision
    if (mode === 'photo_doubt') {
      const imageBase64 = String(body.imageBase64 || '').trim();
      const imageMimeType = String(body.imageMimeType || 'image/jpeg').trim();
      const caption = String(body.question || '').trim().slice(0, 600);
      if (!imageBase64 || imageBase64.length > 3_500_000) {
        return jsonRes({ ok: false, error: 'Please upload a valid image (max 2.5 MB).' }, 400);
      }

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
                ? `Free daily limit (${limits.freshLimit}/day) reached. Upgrade to Maha Pack VIP (₹129 with MAHA20) for daily Camera Photo Doubt Solving!`
                : `Aaj ka ${limits.freshLimit} AI doubts quota poora hua. Kal subah 12 AM IST par reset hoga!`,
          },
          429
        );
      }

      const visionPrompt = [
        caption ? `Student Note: ${caption}` : 'Read the Railway exam / Maths / Science question shown in this image carefully.',
        `\nRespond cleanly in ${langLabel}:`,
        `1. **Question Transcribed (Short)**`,
        `2. **Step-by-Step Solution**`,
        `3. **5-Second Exam Short Trick + Final Answer**`,
      ].join('\n');

      const vRes = await invokeGeminiVision({
        imageBase64,
        mimeType: imageMimeType,
        prompt: visionPrompt,
        systemPrompt:
          'You are an expert RRB (ALP, NTPC, Group D, Technician) teacher. Read printed or handwritten questions accurately from images and solve clearly without guessing unreadable digits (mention if blurry).',
        preferPremium: limits.preferPremium,
        maxOutputTokens: 700,
      });

      if (!vRes.configured) {
        return jsonRes({
          ok: true,
          configured: false,
          setup_needed: 'GEMINI_API_KEY',
          message: 'Camera Photo Doubt Solver requires Free GEMINI_API_KEY in Supabase Edge Function Secrets.',
        });
      }
      if (!vRes.text || !vRes.model) {
        return jsonRes({ ok: false, error: vRes.error || 'Could not read image clearly — please crop & retry.' }, 502);
      }

      await recordDailyUsage(adminClient, userId, today, usage.fresh + 1, usage.cached, vRes.model, usage.useDb);
      return jsonRes({
        ok: true,
        configured: true,
        cached: false,
        provider: 'gemini',
        model: vRes.model,
        mode,
        tier,
        fresh_used: usage.fresh + 1,
        fresh_limit: limits.freshLimit,
        remaining_fresh: Math.max(0, limits.freshLimit - (usage.fresh + 1)),
        explanation: vRes.text,
      });
    }

    // Text / Analytics Modes
    const built = buildModePrompts(mode, body, langLabel);
    if (
      (mode === 'shortcut' || mode === 'basic' || mode === 'why_wrong') &&
      !String(body.question || '').trim()
    ) {
      return jsonRes({ ok: false, error: 'Question text is required' }, 400);
    }

    // 1. Check Global Supabase Cache when cacheable
    const cacheKey = built.cachePrimary
      ? await computeCacheKey(mode, langCode, built.cachePrimary, built.cacheSecondary)
      : '';
    const cachedRow = await readPromptCache(adminClient, cacheKey);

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

      await bumpPromptCacheHit(adminClient, cacheKey, cachedRow.hit_count);
      await recordDailyUsage(adminClient, userId, today, usage.fresh, usage.cached + 1, cachedRow.model_used, usage.useDb);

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

    // 2. Cache miss -> enforce fresh quota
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

    // 3. Call Free-to-Paid Waterfall
    const aiRes = await invokeTextWaterfall(limits.preferPremium, built.systemPrompt, built.userPrompt, 580);
    if (!aiRes.configured) {
      return jsonRes({
        ok: true,
        configured: false,
        setup_needed: 'GEMINI_API_KEY',
        suggestedRoutes:
          mode === 'saarthi_chat' ? inferSaarthiRoutes(String(body.query || body.question || '')) : undefined,
        message:
          'Live AI Mentor requires Free GEMINI_API_KEY (or GROQ_API_KEY / SARVAM_API_KEY) in Supabase Edge Function Secrets.',
      });
    }

    if (!aiRes.text || !aiRes.model || !aiRes.provider) {
      return jsonRes(
        { ok: false, error: aiRes.error || 'AI providers busy right now — please retry in a few seconds.' },
        502
      );
    }

    if (cacheKey) {
      await writePromptCache(adminClient, {
        cacheKey,
        mode,
        lang: langCode,
        topic: built.topic,
        questionPreview: built.cachePrimary,
        modelUsed: aiRes.model,
        provider: aiRes.provider,
        explanation: aiRes.text,
      });
    }

    await recordDailyUsage(adminClient, userId, today, usage.fresh + 1, usage.cached, aiRes.model, usage.useDb);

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
      suggestedRoutes:
        mode === 'saarthi_chat' ? inferSaarthiRoutes(String(body.query || body.question || '')) : undefined,
      explanation: aiRes.text,
    });
  } catch (err) {
    return jsonRes({ ok: false, error: String((err as Error)?.message || err) }, 500);
  }
});
