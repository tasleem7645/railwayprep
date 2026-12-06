// Shared Free-to-Paid AI Waterfall, Multimodal Vision & Supabase Cache Helper
// Used by both ai-tutor (Website) and telegram-community (Group/DM Bot)

import { SupabaseClient } from 'https://esm.sh/@supabase/supabase-js@2';
import { GoogleGenAI } from 'npm:@google/genai@^3.7.0';

export const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, GET, OPTIONS',
};

export function jsonRes(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, 'Content-Type': 'application/json' },
  });
}

export function getTodayIst(): string {
  return new Date().toLocaleDateString('sv-SE', { timeZone: 'Asia/Kolkata' });
}

export function normalizeCacheText(str: string): string {
  return String(str || '').trim().toLowerCase().replace(/\s+/g, ' ');
}

export async function computeCacheKey(
  mode: string,
  langCode: string,
  primaryText: string,
  secondaryText = ''
): Promise<string> {
  const raw = `${mode}::${langCode}::${normalizeCacheText(primaryText)}::${normalizeCacheText(secondaryText)}`;
  const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(raw));
  return Array.from(new Uint8Array(buf))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

export interface CachedExplanation {
  explanation: string;
  model_used: string;
  provider: string;
  hit_count: number;
}

export async function readPromptCache(
  adminClient: SupabaseClient,
  cacheKey: string
): Promise<CachedExplanation | null> {
  if (!cacheKey) return null;
  try {
    const { data } = await adminClient
      .from('ai_explanation_cache')
      .select('explanation, model_used, provider, hit_count')
      .eq('cache_key', cacheKey)
      .maybeSingle();
    if (data?.explanation) return data as CachedExplanation;
  } catch {}
  return null;
}

export async function bumpPromptCacheHit(
  adminClient: SupabaseClient,
  cacheKey: string,
  currentCount: number
) {
  try {
    await adminClient
      .from('ai_explanation_cache')
      .update({
        hit_count: Number(currentCount || 1) + 1,
        updated_at: new Date().toISOString(),
      })
      .eq('cache_key', cacheKey);
  } catch {}
}

export async function writePromptCache(
  adminClient: SupabaseClient,
  entry: {
    cacheKey: string;
    mode: string;
    lang: string;
    topic: string;
    questionPreview: string;
    modelUsed: string;
    provider: string;
    explanation: string;
  }
) {
  if (!entry.cacheKey || !entry.explanation) return;
  try {
    await adminClient.from('ai_explanation_cache').upsert(
      {
        cache_key: entry.cacheKey,
        mode: entry.mode,
        lang: entry.lang,
        topic: entry.topic.slice(0, 100),
        question_preview: entry.questionPreview.slice(0, 180),
        model_used: entry.modelUsed,
        provider: entry.provider,
        explanation: entry.explanation,
        hit_count: 1,
        updated_at: new Date().toISOString(),
      },
      { onConflict: 'cache_key' }
    );
  } catch {}
}

async function callGeminiModels(
  apiKey: string,
  models: string[],
  inputPayload: unknown,
  systemPrompt: string,
  maxOutputTokens = 550
): Promise<{ text: string; model: string }> {
  const ai = new GoogleGenAI({ apiKey });
  let lastErr: unknown = null;

  for (const model of models) {
    try {
      const interaction = await ai.interactions.create({
        model,
        input: inputPayload as string,
        system_instruction: systemPrompt,
        store: false,
        generation_config: {
          max_output_tokens: maxOutputTokens,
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
  maxTokens?: number;
  isOpenAiGpt5?: boolean;
}): Promise<{ text: string; model: string }> {
  const tokens = opts.maxTokens || 650;
  const body: Record<string, unknown> = {
    model: opts.model,
    messages: [
      { role: 'system', content: opts.systemPrompt },
      { role: 'user', content: opts.userPrompt },
    ],
  };
  if (opts.isOpenAiGpt5) {
    body.max_completion_tokens = tokens;
  } else {
    body.max_tokens = tokens;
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
  userPrompt: string,
  maxTokens = 650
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
      max_tokens: maxTokens,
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

export async function invokeTextWaterfall(
  preferPremium: boolean,
  systemPrompt: string,
  userPrompt: string,
  maxTokens = 550
): Promise<{ configured: boolean; provider?: string; model?: string; text?: string; error?: string }> {
  const order = (Deno.env.get('AI_PROVIDER_ORDER') || 'gemini,sarvam,groq,mistral,openai,anthropic')
    .split(',')
    .map((p) => p.trim().toLowerCase())
    .filter(Boolean);

  const keys = {
    gemini: (Deno.env.get('GEMINI_API_KEY') || '').trim(),
    sarvam: (Deno.env.get('SARVAM_API_KEY') || '').trim(),
    groq: (Deno.env.get('GROQ_API_KEY') || '').trim(),
    mistral: (Deno.env.get('MISTRAL_API_KEY') || '').trim(),
    openai: (Deno.env.get('OPENAI_API_KEY') || '').trim(),
    anthropic: (Deno.env.get('ANTHROPIC_API_KEY') || '').trim(),
  };

  if (!order.some((p) => Boolean((keys as Record<string, string>)[p]))) {
    return { configured: false };
  }

  const geminiMain = (Deno.env.get('GEMINI_MODEL') || 'gemini-3.8-flash').trim();
  const geminiLite = (Deno.env.get('GEMINI_LITE_MODEL') || 'gemini-3.5-flash-lite').trim();
  const geminiModels = Array.from(
    new Set(preferPremium ? [geminiMain, geminiLite] : [geminiLite, geminiMain])
  );

  let lastError = 'All configured AI providers hit limit or failed';
  for (const p of order) {
    try {
      if (p === 'gemini' && keys.gemini) {
        const res = await callGeminiModels(keys.gemini, geminiModels, userPrompt, systemPrompt, maxTokens);
        return { configured: true, provider: 'gemini', model: res.model, text: res.text };
      }
      if (p === 'sarvam' && keys.sarvam) {
        const model = (Deno.env.get('SARVAM_MODEL') || 'sarvam-105b').trim();
        const res = await callOpenAiCompatibleProvider({
          url: 'https://api.sarvam.ai/v1/chat/completions',
          headers: { 'api-subscription-key': keys.sarvam, Authorization: `Bearer ${keys.sarvam}` },
          model,
          systemPrompt,
          userPrompt,
          maxTokens: Math.max(maxTokens, 650),
        });
        return { configured: true, provider: 'sarvam', model: res.model, text: res.text };
      }
      if (p === 'groq' && keys.groq) {
        const model = (Deno.env.get('GROQ_MODEL') || 'openai/gpt-oss-20b').trim();
        const res = await callOpenAiCompatibleProvider({
          url: 'https://api.groq.com/openai/v1/chat/completions',
          headers: { Authorization: `Bearer ${keys.groq}` },
          model,
          systemPrompt,
          userPrompt,
          maxTokens: Math.max(maxTokens, 650),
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
          maxTokens: Math.max(maxTokens, 650),
        });
        return { configured: true, provider: 'mistral', model: res.model, text: res.text };
      }
      if (p === 'openai' && keys.openai) {
        const model = (Deno.env.get('OPENAI_MODEL') || 'gpt-5-nano').trim();
        const res = await callOpenAiCompatibleProvider({
          url: 'https://api.openai.com/v1/chat/completions',
          headers: { Authorization: `Bearer ${keys.openai}` },
          model,
          systemPrompt,
          userPrompt,
          maxTokens: Math.max(maxTokens, 650),
          isOpenAiGpt5: model.startsWith('gpt-5'),
        });
        return { configured: true, provider: 'openai', model: res.model, text: res.text };
      }
      if (p === 'anthropic' && keys.anthropic) {
        const model = (Deno.env.get('ANTHROPIC_MODEL') || 'claude-haiku-4-5-20251001').trim();
        const res = await callAnthropicProvider(
          keys.anthropic,
          model,
          systemPrompt,
          userPrompt,
          Math.max(maxTokens, 650)
        );
        return { configured: true, provider: 'anthropic', model: res.model, text: res.text };
      }
    } catch (err) {
      lastError = `${p}: ${String((err as Error)?.message || err)}`;
    }
  }

  return { configured: true, error: lastError };
}

export async function invokeGeminiVision(opts: {
  imageBase64: string;
  mimeType: string;
  prompt: string;
  systemPrompt: string;
  preferPremium?: boolean;
  maxOutputTokens?: number;
}): Promise<{ configured: boolean; provider?: string; model?: string; text?: string; error?: string }> {
  const geminiKey = (Deno.env.get('GEMINI_API_KEY') || '').trim();
  if (!geminiKey) {
    return { configured: false };
  }

  const geminiMain = (Deno.env.get('GEMINI_MODEL') || 'gemini-3.8-flash').trim();
  const geminiLite = (Deno.env.get('GEMINI_LITE_MODEL') || 'gemini-3.5-flash-lite').trim();
  const models = Array.from(
    new Set(opts.preferPremium ? [geminiMain, geminiLite] : [geminiLite, geminiMain])
  );

  try {
    const cleanB64 = opts.imageBase64.replace(/^data:[^;]+;base64,/i, '').trim();
    const res = await callGeminiModels(
      geminiKey,
      models,
      [
        { type: 'text', text: opts.prompt },
        { type: 'image', data: cleanB64, mime_type: opts.mimeType || 'image/jpeg' },
      ],
      opts.systemPrompt,
      opts.maxOutputTokens || 650
    );
    return { configured: true, provider: 'gemini', model: res.model, text: res.text };
  } catch (err) {
    return { configured: true, error: String((err as Error)?.message || err) };
  }
}
