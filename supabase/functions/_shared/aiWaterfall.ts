// Shared Free-to-Paid AI Waterfall, Multimodal Vision & Supabase Cache Helper
// Used by both ai-tutor (Website) and telegram-community (Group/DM Bot)

import { SupabaseClient } from 'https://esm.sh/@supabase/supabase-js@2';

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

function collectProviderKeys(primaryVar: string, extraVars: string[] = []): string[] {
  const seen = new Set<string>();
  for (const name of [primaryVar, ...extraVars]) {
    const raw = (Deno.env.get(name) || '').trim();
    if (!raw) continue;
    for (const part of raw.split(/[\s,;]+/)) {
      const k = part.trim();
      if (k) seen.add(k);
    }
  }
  return Array.from(seen);
}

function rotateKeys(keys: string[]): string[] {
  if (keys.length <= 1) return keys;
  const start = Math.floor(Math.random() * keys.length);
  return [...keys.slice(start), ...keys.slice(0, start)];
}

type VisionOrTextInput =
  | string
  | Array<{ type: 'text'; text: string } | { type: 'image'; data: string; mime_type: string }>;

function extractGeminiText(data: Record<string, unknown>): string {
  if (!data || typeof data !== 'object') return '';
  if (typeof data.output_text === 'string' && data.output_text.trim()) {
    return data.output_text.trim();
  }
  if (Array.isArray(data.outputs)) {
    const parts = (data.outputs as Array<Record<string, unknown>>)
      .filter((o) => o && (o.type === 'text' || typeof o.text === 'string'))
      .map((o) => String(o.text || ''))
      .join('')
      .trim();
    if (parts) return parts;
  }
  if (Array.isArray(data.steps)) {
    const stepText = (data.steps as Array<Record<string, unknown>>)
      .filter((s) => s?.type === 'model_output' && Array.isArray(s.content))
      .flatMap((s) => s.content as Array<Record<string, unknown>>)
      .filter((c) => c?.type === 'text' || typeof c?.text === 'string')
      .map((c) => String(c.text || ''))
      .join('')
      .trim();
    if (stepText) return stepText;
  }
  if (Array.isArray(data.candidates) && data.candidates.length > 0) {
    const c0 = data.candidates[0] as Record<string, unknown>;
    const content = c0?.content as Record<string, unknown> | undefined;
    if (Array.isArray(content?.parts)) {
      const genText = (content.parts as Array<Record<string, unknown>>)
        .map((p) => String(p?.text || ''))
        .join('')
        .trim();
      if (genText) return genText;
    }
  }
  return '';
}

async function callGeminiSingleAttempt(opts: {
  apiKey: string;
  model: string;
  inputPayload: VisionOrTextInput;
  systemPrompt: string;
  maxOutputTokens: number;
  timeoutMs: number;
}): Promise<{ text: string; httpStatus: number }> {
  // 1. Primary: Official Gemini Interactions REST API (v1beta/interactions)
  let interactionErr = '';
  try {
    const interResp = await fetch('https://generativelanguage.googleapis.com/v1beta/interactions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-goog-api-key': opts.apiKey,
        'Api-Revision': '2026-05-20',
      },
      body: JSON.stringify({
        model: opts.model,
        input: opts.inputPayload,
        system_instruction: opts.systemPrompt,
        store: false,
        generation_config: {
          max_output_tokens: opts.maxOutputTokens,
        },
      }),
      signal: AbortSignal.timeout(opts.timeoutMs),
    });

    const interData = (await interResp.json().catch(() => ({}))) as Record<string, unknown>;
    if (interResp.ok) {
      const text = extractGeminiText(interData);
      if (text) return { text, httpStatus: interResp.status };
      interactionErr = 'interactions: empty output';
    } else {
      const errObj = interData?.error as Record<string, unknown> | undefined;
      const errMsg = String(errObj?.message || interData?.message || `HTTP ${interResp.status}`);
      if (interResp.status === 429 || interResp.status === 403 || interResp.status === 401) {
        const e = new Error(`HTTP ${interResp.status}: ${errMsg}`) as Error & { status?: number };
        e.status = interResp.status;
        throw e;
      }
      interactionErr = `interactions HTTP ${interResp.status}: ${errMsg}`;
    }
  } catch (err) {
    const status = (err as { status?: number })?.status;
    if (status === 429 || status === 403 || status === 401) throw err;
    interactionErr = String((err as Error)?.message || err);
  }

  // 2. Fallback: Standard generateContent REST endpoint (for older model aliases or key scopes)
  const parts =
    typeof opts.inputPayload === 'string'
      ? [{ text: opts.inputPayload }]
      : opts.inputPayload.map((item) =>
          item.type === 'text'
            ? { text: item.text }
            : { inlineData: { mimeType: item.mime_type || 'image/jpeg', data: item.data } }
        );

  const gcUrl = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(opts.model)}:generateContent`;
  const gcResp = await fetch(gcUrl, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-goog-api-key': opts.apiKey,
    },
    body: JSON.stringify({
      systemInstruction: { parts: [{ text: opts.systemPrompt }] },
      contents: [{ role: 'user', parts }],
      generationConfig: {
        maxOutputTokens: opts.maxOutputTokens,
      },
    }),
    signal: AbortSignal.timeout(Math.min(opts.timeoutMs, 9500)),
  });

  const gcData = (await gcResp.json().catch(() => ({}))) as Record<string, unknown>;
  if (!gcResp.ok) {
    const errObj = gcData?.error as Record<string, unknown> | undefined;
    const errMsg = String(errObj?.message || gcData?.message || `HTTP ${gcResp.status}`);
    const e = new Error(
      `HTTP ${gcResp.status} (${errMsg}${interactionErr ? `; ${interactionErr}` : ''})`
    ) as Error & { status?: number };
    e.status = gcResp.status;
    throw e;
  }

  const gcText = extractGeminiText(gcData);
  if (!gcText) {
    throw new Error(interactionErr || 'Empty response from generateContent');
  }
  return { text: gcText, httpStatus: gcResp.status };
}

async function callGeminiModels(
  apiKeys: string[],
  models: string[],
  inputPayload: VisionOrTextInput,
  systemPrompt: string,
  maxOutputTokens = 550,
  opts: { perCallTimeoutMs?: number; overallBudgetMs?: number } = {}
): Promise<{ text: string; model: string }> {
  const orderedKeys = rotateKeys(apiKeys);
  const started = Date.now();
  const budgetMs = opts.overallBudgetMs ?? 14000;
  const perCallTimeoutMs = opts.perCallTimeoutMs ?? 8500;
  let lastErr: unknown = null;

  for (const apiKey of orderedKeys) {
    for (const model of models) {
      if (Date.now() - started > budgetMs) {
        throw lastErr || new Error('Gemini time budget reached');
      }
      try {
        const res = await callGeminiSingleAttempt({
          apiKey,
          model,
          inputPayload,
          systemPrompt,
          maxOutputTokens,
          timeoutMs: perCallTimeoutMs,
        });
        if (res.text) return { text: res.text, model };
      } catch (err) {
        lastErr = err;
        const status = (err as { status?: number })?.status;
        // On quota/auth error for this key, jump directly to next key instead of retrying same key
        if (status === 429 || status === 401 || status === 403) {
          break;
        }
      }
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
  timeoutMs?: number;
}): Promise<{ text: string; model: string }> {
  const tokens = opts.maxTokens || 800;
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
    signal: AbortSignal.timeout(opts.timeoutMs || 8500),
  });
  const data = await resp.json().catch(() => ({}));
  if (!resp.ok) {
    const errMsg = data?.error?.message || data?.message || `HTTP ${resp.status}`;
    const e = new Error(String(errMsg)) as Error & { status?: number };
    e.status = resp.status;
    throw e;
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
  maxTokens = 750,
  timeoutMs = 8500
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
    signal: AbortSignal.timeout(timeoutMs),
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
  maxTokens = 650
): Promise<{ configured: boolean; provider?: string; model?: string; text?: string; error?: string }> {
  const order = (Deno.env.get('AI_PROVIDER_ORDER') || 'gemini,sarvam,groq,mistral,openai,anthropic')
    .split(',')
    .map((p) => p.trim().toLowerCase())
    .filter(Boolean);

  const keyPools: Record<string, string[]> = {
    gemini: collectProviderKeys('GEMINI_API_KEY', ['GEMINI_API_KEYS', 'GEMINI_API_KEY_2', 'GEMINI_API_KEY_3', 'GEMINI_API_KEY_4', 'GEMINI_API_KEY_5']),
    sarvam: collectProviderKeys('SARVAM_API_KEY', ['SARVAM_API_KEYS', 'SARVAM_API_KEY_2']),
    groq: collectProviderKeys('GROQ_API_KEY', ['GROQ_API_KEYS', 'GROQ_API_KEY_2']),
    mistral: collectProviderKeys('MISTRAL_API_KEY', ['MISTRAL_API_KEYS', 'MISTRAL_API_KEY_2']),
    openai: collectProviderKeys('OPENAI_API_KEY'),
    anthropic: collectProviderKeys('ANTHROPIC_API_KEY'),
  };

  if (!order.some((p) => (keyPools[p] || []).length > 0)) {
    return { configured: false };
  }

  const geminiMain = (Deno.env.get('GEMINI_MODEL') || 'gemini-3.8-flash').trim();
  const geminiLite = (Deno.env.get('GEMINI_LITE_MODEL') || 'gemini-3.5-flash-lite').trim();
  const geminiModels = Array.from(
    new Set(
      preferPremium
        ? [geminiMain, geminiLite, 'gemini-2.5-flash']
        : [geminiLite, geminiMain, 'gemini-2.5-flash']
    )
  );

  const deadline = Date.now() + 24000;
  const errors: string[] = [];

  for (const p of order) {
    if (Date.now() >= deadline) {
      errors.push(`${p}: skipped (timeout budget)`);
      break;
    }
    const keys = keyPools[p] || [];
    if (keys.length === 0) continue;

    try {
      if (p === 'gemini') {
        const res = await callGeminiModels(keys, geminiModels, userPrompt, systemPrompt, maxTokens, {
          perCallTimeoutMs: 7500,
          overallBudgetMs: Math.min(12500, Math.max(4000, deadline - Date.now() - 4000)),
        });
        return { configured: true, provider: 'gemini', model: res.model, text: res.text };
      }

      if (p === 'sarvam') {
        const model = (Deno.env.get('SARVAM_MODEL') || 'sarvam-105b').trim();
        for (const k of rotateKeys(keys)) {
          if (Date.now() >= deadline) break;
          const res = await callOpenAiCompatibleProvider({
            url: 'https://api.sarvam.ai/v1/chat/completions',
            headers: { 'api-subscription-key': k, Authorization: `Bearer ${k}` },
            model,
            systemPrompt,
            userPrompt,
            maxTokens: Math.max(maxTokens, 850),
            timeoutMs: 8000,
          });
          return { configured: true, provider: 'sarvam', model: res.model, text: res.text };
        }
      }

      if (p === 'groq') {
        const primaryModel = (Deno.env.get('GROQ_MODEL') || 'openai/gpt-oss-20b').trim();
        const groqModels = Array.from(new Set([primaryModel, 'llama-3.1-8b-instant']));
        for (const k of rotateKeys(keys)) {
          for (const gm of groqModels) {
            if (Date.now() >= deadline) break;
            try {
              const res = await callOpenAiCompatibleProvider({
                url: 'https://api.groq.com/openai/v1/chat/completions',
                headers: { Authorization: `Bearer ${k}` },
                model: gm,
                systemPrompt,
                userPrompt,
                maxTokens: Math.max(maxTokens, 900),
                timeoutMs: 7500,
              });
              return { configured: true, provider: 'groq', model: res.model, text: res.text };
            } catch (gmErr) {
              const status = (gmErr as { status?: number })?.status;
              if (status === 429 || status === 401 || status === 403) throw gmErr;
              errors.push(`groq/${gm}: ${String((gmErr as Error)?.message || gmErr).slice(0, 90)}`);
            }
          }
        }
      }

      if (p === 'mistral') {
        const model = (Deno.env.get('MISTRAL_MODEL') || 'mistral-small-latest').trim();
        for (const k of rotateKeys(keys)) {
          if (Date.now() >= deadline) break;
          const res = await callOpenAiCompatibleProvider({
            url: 'https://api.mistral.ai/v1/chat/completions',
            headers: { Authorization: `Bearer ${k}` },
            model,
            systemPrompt,
            userPrompt,
            maxTokens: Math.max(maxTokens, 750),
            timeoutMs: 8000,
          });
          return { configured: true, provider: 'mistral', model: res.model, text: res.text };
        }
      }

      if (p === 'openai') {
        const model = (Deno.env.get('OPENAI_MODEL') || 'gpt-5-nano').trim();
        const res = await callOpenAiCompatibleProvider({
          url: 'https://api.openai.com/v1/chat/completions',
          headers: { Authorization: `Bearer ${keys[0]}` },
          model,
          systemPrompt,
          userPrompt,
          maxTokens: Math.max(maxTokens, 800),
          isOpenAiGpt5: model.startsWith('gpt-5'),
          timeoutMs: 8000,
        });
        return { configured: true, provider: 'openai', model: res.model, text: res.text };
      }

      if (p === 'anthropic') {
        const model = (Deno.env.get('ANTHROPIC_MODEL') || 'claude-haiku-4-5-20251001').trim();
        const res = await callAnthropicProvider(
          keys[0],
          model,
          systemPrompt,
          userPrompt,
          Math.max(maxTokens, 750),
          8000
        );
        return { configured: true, provider: 'anthropic', model: res.model, text: res.text };
      }
    } catch (err) {
      errors.push(`${p}: ${String((err as Error)?.message || err).slice(0, 110)}`);
    }
  }

  return {
    configured: true,
    error: errors.length > 0 ? errors.join(' | ').slice(0, 380) : 'All configured AI providers hit limit or failed',
  };
}

export async function invokeGeminiVision(opts: {
  imageBase64: string;
  mimeType: string;
  prompt: string;
  systemPrompt: string;
  preferPremium?: boolean;
  maxOutputTokens?: number;
}): Promise<{ configured: boolean; provider?: string; model?: string; text?: string; error?: string }> {
  const geminiKeys = collectProviderKeys('GEMINI_API_KEY', [
    'GEMINI_API_KEYS',
    'GEMINI_API_KEY_2',
    'GEMINI_API_KEY_3',
    'GEMINI_API_KEY_4',
    'GEMINI_API_KEY_5',
  ]);
  if (geminiKeys.length === 0) {
    return { configured: false };
  }

  const geminiMain = (Deno.env.get('GEMINI_MODEL') || 'gemini-3.8-flash').trim();
  const geminiLite = (Deno.env.get('GEMINI_LITE_MODEL') || 'gemini-3.5-flash-lite').trim();
  const models = Array.from(
    new Set(
      opts.preferPremium
        ? [geminiMain, geminiLite, 'gemini-2.5-flash']
        : [geminiLite, geminiMain, 'gemini-2.5-flash']
    )
  );

  try {
    const cleanB64 = opts.imageBase64.replace(/^data:[^;]+;base64,/i, '').trim();
    const res = await callGeminiModels(
      geminiKeys,
      models,
      [
        { type: 'text', text: opts.prompt },
        { type: 'image', data: cleanB64, mime_type: opts.mimeType || 'image/jpeg' },
      ],
      opts.systemPrompt,
      opts.maxOutputTokens || 700,
      { perCallTimeoutMs: 12000, overallBudgetMs: 22000 }
    );
    return { configured: true, provider: 'gemini', model: res.model, text: res.text };
  } catch (err) {
    return { configured: true, error: String((err as Error)?.message || err) };
  }
}
