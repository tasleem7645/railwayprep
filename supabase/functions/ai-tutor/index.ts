// Supabase Edge Function: AI Hindi Trick Doubt Tutor (Powered by Gemini 3.8 Flash)
// Deploy: supabase functions deploy ai-tutor --no-verify-jwt
// Secret: GEMINI_API_KEY (from Google AI Studio)
// Note: Gracefully returns { configured: false } if GEMINI_API_KEY is not set yet.

import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';
import { GoogleGenAI } from 'npm:@google/genai@^3.7.0';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
};

const FREE_DAILY_LIMIT = 2;
const dailyUsageByUser = new Map<string, { day: string; count: number }>();

function jsonRes(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, 'Content-Type': 'application/json' },
  });
}

function getTodayIst(): string {
  return new Date().toLocaleDateString('sv-SE', { timeZone: 'Asia/Kolkata' });
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  try {
    const SUPABASE_URL = Deno.env.get('SUPABASE_URL') || '';
    const SUPABASE_SERVICE_ROLE_KEY = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') || '';
    const GEMINI_API_KEY = (Deno.env.get('GEMINI_API_KEY') || '').trim();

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

    if (!GEMINI_API_KEY) {
      return jsonRes({
        ok: true,
        configured: false,
        setup_needed: 'GEMINI_API_KEY',
        message: 'Live AI Tutor requires GEMINI_API_KEY in Supabase Edge Function Secrets. Showing built-in multi-method solution meanwhile.',
      });
    }

    const userId = authData.user.id;
    const { data: prof } = await adminClient
      .from('profiles')
      .select('is_pass_pro, pass_pro_plan, pass_pro_expires_at')
      .eq('id', userId)
      .single();

    const nowMs = Date.now();
    const isProActive = Boolean(
      prof?.is_pass_pro &&
        (!prof?.pass_pro_expires_at || new Date(prof.pass_pro_expires_at).getTime() > nowMs)
    );

    const today = getTodayIst();
    if (!isProActive) {
      const rec = dailyUsageByUser.get(userId);
      const usedToday = rec && rec.day === today ? rec.count : 0;
      if (usedToday >= FREE_DAILY_LIMIT) {
        return jsonRes({
          ok: false,
          limit_reached: true,
          limit: FREE_DAILY_LIMIT,
          error: `Free daily limit (${FREE_DAILY_LIMIT}/day) reached. Upgrade to Pass Pro (₹49 / Maha Pack ₹149) for unlimited AI Trick explanations!`,
        }, 429);
      }
      dailyUsageByUser.set(userId, { day: today, count: usedToday + 1 });
    }

    const body = (await req.json().catch(() => ({}))) as Record<string, unknown>;
    const questionText = String(body.question || '').trim().slice(0, 1200);
    const options = Array.isArray(body.options) ? body.options.map((o) => String(o)).slice(0, 4) : [];
    const correctOption = String(body.correctOption || '').trim().slice(0, 300);
    const topic = String(body.topic || 'Railway Exam CBT').trim().slice(0, 100);
    const lang = String(body.lang || 'hi').toLowerCase() === 'en' ? 'English' : 'Simple Hinglish / Hindi + Key English Terms';

    if (!questionText) {
      return jsonRes({ ok: false, error: 'Question text is required' }, 400);
    }

    const prompt = [
      `Exam Topic: ${topic}`,
      `Question: ${questionText}`,
      options.length ? `Options: ${options.map((o, i) => `${String.fromCharCode(65 + i)}) ${o}`).join(' | ')}` : '',
      correctOption ? `Correct Answer: ${correctOption}` : '',
      `\nExplain in ${lang}:`,
      `1. **Concept & Direct Logic** (2-3 clean lines)`,
      `2. **5-Second Exam Short Trick / Elimination** (fast CBT tip)`,
      `3. **Common Trap Alert** (1 line so student avoids -0.33 negative marking)`,
    ]
      .filter(Boolean)
      .join('\n');

    const ai = new GoogleGenAI({ apiKey: GEMINI_API_KEY });
    const interaction = await ai.interactions.create({
      model: 'gemini-3.8-flash',
      input: prompt,
      system_instruction:
        'You are an expert Indian Railway (RRB ALP, NTPC, Group D, Technician) CBT exam coach. Keep explanations ultra crisp, accurate, calculation-friendly, and motivating.',
      store: false,
      generation_config: {
        temperature: 0.3,
        max_output_tokens: 450,
      },
    });

    const answer = String((interaction as { output_text?: string })?.output_text || '').trim();
    if (!answer) {
      return jsonRes({ ok: false, error: 'AI returned an empty response, please retry.' }, 502);
    }

    return jsonRes({
      ok: true,
      configured: true,
      model: 'gemini-3.8-flash',
      tier: isProActive ? 'vip' : 'free',
      explanation: answer,
    });
  } catch (err) {
    return jsonRes({ ok: false, error: String((err as Error)?.message || err) }, 500);
  }
});
