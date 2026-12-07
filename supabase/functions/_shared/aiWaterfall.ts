// Shared Free-to-Paid AI Waterfall, Multimodal Vision, Streaming, Tools & Supabase Cache Helper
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

export async function sha256Hex(raw: string): Promise<string> {
  const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(raw));
  return Array.from(new Uint8Array(buf))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

export async function computeCacheKey(
  mode: string,
  langCode: string,
  primaryText: string,
  secondaryText = ''
): Promise<string> {
  const raw = `${mode}::${langCode}::${normalizeCacheText(primaryText)}::${normalizeCacheText(secondaryText)}`;
  return sha256Hex(raw);
}

export interface CachedExplanation {
  cache_key?: string;
  explanation: string;
  model_used: string;
  provider: string;
  hit_count: number;
  verified?: boolean;
  thumbs_up?: number;
  thumbs_down?: number;
  structured_json?: Record<string, unknown> | null;
  sim_score?: number;
}

export async function readPromptCache(
  adminClient: SupabaseClient,
  cacheKey: string
): Promise<CachedExplanation | null> {
  if (!cacheKey) return null;
  try {
    const { data, error } = await adminClient
      .from('ai_explanation_cache')
      .select('cache_key, explanation, model_used, provider, hit_count, verified, thumbs_up, thumbs_down, structured_json')
      .eq('cache_key', cacheKey)
      .maybeSingle();
    if (!error && data?.explanation) {
      const up = Number(data.thumbs_up || 0);
      const down = Number(data.thumbs_down || 0);
      if (down > up + 1 && !data.verified) return null;
      return data as CachedExplanation;
    }
    // Fallback if new columns haven't been migrated yet
    if (error) {
      const { data: legacy } = await adminClient
        .from('ai_explanation_cache')
        .select('explanation, model_used, provider, hit_count')
        .eq('cache_key', cacheKey)
        .maybeSingle();
      if (legacy?.explanation) return legacy as CachedExplanation;
    }
  } catch {}
  return null;
}

export async function findSimilarPromptCache(
  adminClient: SupabaseClient,
  mode: string,
  langCode: string,
  primaryText: string,
  minScore = 0.64
): Promise<CachedExplanation | null> {
  const norm = normalizeCacheText(primaryText);
  if (norm.length < 20) return null;
  try {
    const { data, error } = await adminClient.rpc('find_similar_ai_cache', {
      p_mode: mode,
      p_lang: langCode,
      p_query: norm.slice(0, 450),
      p_min_score: minScore,
    });
    if (!error && Array.isArray(data) && data.length > 0 && data[0]?.explanation) {
      return data[0] as CachedExplanation;
    }
  } catch {}
  return null;
}

export async function bumpPromptCacheHit(
  adminClient: SupabaseClient,
  cacheKey: string,
  currentCount: number
) {
  if (!cacheKey) return;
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
    verified?: boolean;
    sourceType?: string;
    structuredJson?: Record<string, unknown> | null;
  }
) {
  if (!entry.cacheKey || !entry.explanation) return;
  const norm = normalizeCacheText(entry.questionPreview).slice(0, 600);
  const baseRow = {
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
  };
  try {
    const { error } = await adminClient.from('ai_explanation_cache').upsert(
      {
        ...baseRow,
        verified: Boolean(entry.verified),
        source_type: entry.sourceType || 'live',
        structured_json: entry.structuredJson || null,
        normalized_prompt: norm,
      },
      { onConflict: 'cache_key' }
    );
    if (error) {
      await adminClient.from('ai_explanation_cache').upsert(baseRow, { onConflict: 'cache_key' });
    }
  } catch {}
}

export async function submitCacheFeedback(
  adminClient: SupabaseClient,
  opts: { cacheKey: string; actorKey: string; vote: 1 | -1; reason?: string }
): Promise<{ ok: boolean; thumbsUp?: number; thumbsDown?: number; invalidated?: boolean }> {
  if (!opts.cacheKey || !opts.actorKey) return { ok: false };
  try {
    await adminClient.from('ai_feedback').upsert(
      {
        cache_key: opts.cacheKey,
        actor_key: opts.actorKey,
        vote: opts.vote,
        reason: opts.reason ? String(opts.reason).slice(0, 240) : null,
      },
      { onConflict: 'cache_key,actor_key' }
    );

    const { data: votes } = await adminClient
      .from('ai_feedback')
      .select('vote')
      .eq('cache_key', opts.cacheKey);

    const thumbsUp = Array.isArray(votes) ? votes.filter((v) => Number(v.vote) === 1).length : 0;
    const thumbsDown = Array.isArray(votes) ? votes.filter((v) => Number(v.vote) === -1).length : 0;
    const invalidated = thumbsDown >= thumbsUp + 2;

    if (invalidated) {
      await adminClient
        .from('ai_explanation_cache')
        .delete()
        .eq('cache_key', opts.cacheKey)
        .eq('verified', false);
    } else {
      await adminClient
        .from('ai_explanation_cache')
        .update({
          thumbs_up: thumbsUp,
          thumbs_down: thumbsDown,
          verified: thumbsUp >= 2 && thumbsDown === 0 ? true : undefined,
          updated_at: new Date().toISOString(),
        })
        .eq('cache_key', opts.cacheKey);
    }

    return { ok: true, thumbsUp, thumbsDown, invalidated };
  } catch {
    return { ok: false };
  }
}

export function collectProviderKeys(primaryVar: string, extraVars: string[] = []): string[] {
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

export interface ChatTurn {
  role: 'user' | 'assistant';
  text: string;
}

export type BuiltinTool = 'code_execution' | 'google_search';

export interface InvokeTextOptions {
  preferPremium?: boolean;
  systemPrompt: string;
  userPrompt: string;
  history?: ChatTurn[];
  maxTokens?: number;
  tools?: BuiltinTool[];
  thinkingLevel?: 'minimal' | 'low' | 'medium' | 'high';
  responseSchema?: Record<string, unknown>;
}

type VisionOrTextInput =
  | string
  | Array<{ type: 'text'; text: string } | { type: 'image'; data: string; mime_type: string }>;

function supportsThinkingLevel(model: string): boolean {
  return /(gemini-3\.[1568]|gemini-4|gemini-2\.5)/i.test(model);
}

function normalizeThinkingLevel(
  model: string,
  requested?: 'minimal' | 'low' | 'medium' | 'high'
): 'minimal' | 'low' | 'medium' | 'high' | undefined {
  if (!requested) return undefined;
  const supportsMinimal = /(gemini-3\.[156]-flash|gemini-3-flash)/i.test(model);
  if (requested === 'minimal' && !supportsMinimal) return 'low';
  return requested;
}

function supportsServerTools(model: string): boolean {
  return /(gemini-3\.8|gemini-4|gemini-3-flash|gemini-2\.5)/i.test(model);
}

function formatHistoryContext(history?: ChatTurn[], userPrompt = ''): string {
  if (!Array.isArray(history) || history.length === 0) return userPrompt;
  const recent = history
    .slice(-8)
    .map((m) => `${m.role === 'assistant' ? 'AI Mentor' : 'Student'}: ${String(m.text || '').slice(0, 500)}`)
    .join('\n');
  return `[Previous Conversation Context]\n${recent}\n\n[Current Student Message]\n${userPrompt}`;
}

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
        .filter((p) => typeof p?.text === 'string' && !p?.thought)
        .map((p) => String(p?.text || ''))
        .join('')
        .trim();
      if (genText) return genText;
    }
  }
  return '';
}

async function consumeSseResponse(
  resp: Response,
  parser: (eventType: string, payload: Record<string, unknown>) => string
): Promise<string> {
  const reader = resp.body?.getReader();
  if (!reader) return '';
  const decoder = new TextDecoder();
  let buffer = '';
  let currentEvent = '';
  let fullText = '';

  try {
    while (true) {
      const { value, done } = await reader.read();
      if (done) break;
      buffer += decoder.decode(value, { stream: true });
      const lines = buffer.split(/\r?\n/);
      buffer = lines.pop() || '';
      for (const rawLine of lines) {
        const line = rawLine.trim();
        if (!line) {
          currentEvent = '';
          continue;
        }
        if (line.startsWith('event:')) {
          currentEvent = line.slice(6).trim();
          continue;
        }
        if (!line.startsWith('data:')) continue;
        const dataStr = line.slice(5).trim();
        if (!dataStr || dataStr === '[DONE]') continue;
        try {
          const parsed = JSON.parse(dataStr) as Record<string, unknown>;
          const chunk = parser(currentEvent, parsed);
          if (chunk) fullText += chunk;
        } catch {}
      }
    }
  } finally {
    try {
      reader.releaseLock();
    } catch {}
  }
  return fullText.trim();
}

async function callGeminiSingleAttempt(opts: {
  apiKey: string;
  model: string;
  inputPayload: VisionOrTextInput;
  history?: ChatTurn[];
  systemPrompt: string;
  maxOutputTokens: number;
  timeoutMs: number;
  deadlineMs: number;
  tools?: BuiltinTool[];
  thinkingLevel?: 'minimal' | 'low' | 'medium' | 'high';
  responseSchema?: Record<string, unknown>;
  onDelta?: (chunk: string) => void;
}): Promise<{ text: string; httpStatus: number }> {
  const allowTools = Boolean(opts.tools?.length && supportsServerTools(opts.model));
  const useStream = Boolean(opts.onDelta && !opts.responseSchema);
  const effectiveThinking = normalizeThinkingLevel(opts.model, opts.thinkingLevel);

  const buildInteractionBody = (withToolsAndThinking: boolean) => {
    const effectiveInput =
      typeof opts.inputPayload === 'string'
        ? formatHistoryContext(opts.history, opts.inputPayload)
        : opts.inputPayload;

    const genConfig: Record<string, unknown> = {
      max_output_tokens: opts.maxOutputTokens,
    };
    if (withToolsAndThinking && effectiveThinking && supportsThinkingLevel(opts.model)) {
      genConfig.thinking_level = effectiveThinking;
    }

    const reqBody: Record<string, unknown> = {
      model: opts.model,
      input: effectiveInput,
      system_instruction: opts.systemPrompt,
      store: false,
      generation_config: genConfig,
    };
    if (withToolsAndThinking && allowTools && opts.tools) {
      reqBody.tools = opts.tools.map((t) => ({ type: t }));
    }
    if (opts.responseSchema) {
      reqBody.response_format = {
        type: 'text',
        mime_type: 'application/json',
        schema: opts.responseSchema,
      };
    }
    if (useStream) {
      reqBody.stream = true;
    }
    return reqBody;
  };

  let interactionErr = '';
  for (const useAdvanced of allowTools || effectiveThinking ? [true, false] : [false]) {
    const remMs = opts.deadlineMs - Date.now();
    if (remMs < 2000) {
      throw new Error(interactionErr || 'Gemini time budget reached');
    }
    try {
      const endpoint = useStream
        ? 'https://generativelanguage.googleapis.com/v1beta/interactions?alt=sse'
        : 'https://generativelanguage.googleapis.com/v1beta/interactions';

      const interResp = await fetch(endpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-goog-api-key': opts.apiKey,
          'Api-Revision': '2026-05-20',
          ...(useStream ? { Accept: 'text/event-stream' } : {}),
        },
        body: JSON.stringify(buildInteractionBody(useAdvanced)),
        signal: AbortSignal.timeout(Math.min(opts.timeoutMs, remMs)),
      });

      if (interResp.ok) {
        if (useStream && opts.onDelta && interResp.headers.get('content-type')?.includes('text/event-stream')) {
          const streamed = await consumeSseResponse(interResp, (_ev, p) => {
            const evType = String(p?.event_type || _ev || '');
            const delta = p?.delta as Record<string, unknown> | undefined;
            if ((evType === 'step.delta' || evType === 'content.delta') && delta?.type === 'text' && typeof delta?.text === 'string') {
              opts.onDelta!(delta.text);
              return delta.text;
            }
            return '';
          });
          if (streamed) return { text: streamed, httpStatus: interResp.status };
          interactionErr = 'interactions SSE: empty stream';
          break;
        }

        const interData = (await interResp.json().catch(() => ({}))) as Record<string, unknown>;
        const text = extractGeminiText(interData);
        if (text) return { text, httpStatus: interResp.status };
        interactionErr = 'interactions: empty output';
        break;
      }

      const interData = (await interResp.json().catch(() => ({}))) as Record<string, unknown>;
      const errObj = interData?.error as Record<string, unknown> | undefined;
      const errMsg = String(errObj?.message || interData?.message || `HTTP ${interResp.status}`);
      if (interResp.status === 429 || interResp.status === 403 || interResp.status === 401) {
        const e = new Error(`HTTP ${interResp.status}: ${errMsg}`) as Error & { status?: number };
        e.status = interResp.status;
        throw e;
      }
      interactionErr = `interactions HTTP ${interResp.status}: ${errMsg}`;
      if (interResp.status !== 400 || !useAdvanced) break;
    } catch (err) {
      const status = (err as { status?: number })?.status;
      if (status === 429 || status === 403 || status === 401) throw err;
      interactionErr = String((err as Error)?.message || err);
      // Do not waste another full timeout retrying interactions without thinking/tools on network timeout
      break;
    }
  }

  // Fallback: Standard generateContent REST endpoint (only if sufficient provider budget remains)
  const gcRemainingMs = opts.deadlineMs - Date.now();
  if (gcRemainingMs < 2200) {
    throw new Error(interactionErr || 'Gemini time budget reached');
  }

  const currentParts =
    typeof opts.inputPayload === 'string'
      ? [{ text: opts.inputPayload }]
      : opts.inputPayload.map((item) =>
          item.type === 'text'
            ? { text: item.text }
            : { inlineData: { mimeType: item.mime_type || 'image/jpeg', data: item.data } }
        );

  const contents = [
    ...(Array.isArray(opts.history)
      ? opts.history.slice(-8).map((h) => ({
          role: h.role === 'assistant' ? 'model' : 'user',
          parts: [{ text: String(h.text || '').slice(0, 600) }],
        }))
      : []),
    { role: 'user', parts: currentParts },
  ];

  const generationConfig: Record<string, unknown> = {
    maxOutputTokens: opts.maxOutputTokens,
  };
  if (effectiveThinking && supportsThinkingLevel(opts.model)) {
    generationConfig.thinkingConfig = {
      thinkingLevel: effectiveThinking.toUpperCase(),
    };
  }
  if (opts.responseSchema) {
    generationConfig.responseMimeType = 'application/json';
    generationConfig.responseSchema = opts.responseSchema;
  }

  const gcUrl = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(opts.model)}:generateContent`;
  const gcResp = await fetch(gcUrl, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-goog-api-key': opts.apiKey,
    },
    body: JSON.stringify({
      systemInstruction: { parts: [{ text: opts.systemPrompt }] },
      contents,
      generationConfig,
    }),
    signal: AbortSignal.timeout(Math.min(opts.timeoutMs, gcRemainingMs)),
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
  if (opts.onDelta) opts.onDelta(gcText);
  return { text: gcText, httpStatus: gcResp.status };
}

async function callGeminiModels(
  apiKeys: string[],
  models: string[],
  inputPayload: VisionOrTextInput,
  systemPrompt: string,
  maxOutputTokens = 950,
  opts: {
    perCallTimeoutMs?: number;
    overallBudgetMs?: number;
    history?: ChatTurn[];
    tools?: BuiltinTool[];
    thinkingLevel?: 'minimal' | 'low' | 'medium' | 'high';
    responseSchema?: Record<string, unknown>;
    onDelta?: (chunk: string) => void;
  } = {}
): Promise<{ text: string; model: string }> {
  const orderedKeys = rotateKeys(apiKeys);
  const started = Date.now();
  const budgetMs = opts.overallBudgetMs ?? 12500;
  const deadlineMs = started + budgetMs;
  const perCallTimeoutMs = opts.perCallTimeoutMs ?? 6500;
  let lastErr: unknown = null;

  for (const apiKey of orderedKeys) {
    for (const model of models) {
      const rem = deadlineMs - Date.now();
      if (rem < 2000) {
        throw lastErr || new Error('Gemini time budget reached');
      }
      try {
        const res = await callGeminiSingleAttempt({
          apiKey,
          model,
          inputPayload,
          history: opts.history,
          systemPrompt,
          maxOutputTokens,
          timeoutMs: Math.min(perCallTimeoutMs, rem),
          deadlineMs,
          tools: opts.tools,
          thinkingLevel: opts.thinkingLevel,
          responseSchema: opts.responseSchema,
          onDelta: opts.onDelta,
        });
        if (res.text) return { text: res.text, model };
      } catch (err) {
        lastErr = err;
        const status = (err as { status?: number })?.status;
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
  history?: ChatTurn[];
  maxTokens?: number;
  isOpenAiGpt5?: boolean;
  timeoutMs?: number;
  responseSchema?: Record<string, unknown>;
  imagePart?: { data: string; mimeType: string };
  onDelta?: (chunk: string) => void;
}): Promise<{ text: string; model: string }> {
  const tokens = opts.maxTokens || 950;
  const messages: Array<Record<string, unknown>> = [
    { role: 'system', content: opts.systemPrompt },
    ...(Array.isArray(opts.history)
      ? opts.history.slice(-8).map((h) => ({
          role: h.role === 'assistant' ? 'assistant' : 'user',
          content: String(h.text || '').slice(0, 600),
        }))
      : []),
  ];

  if (opts.imagePart) {
    messages.push({
      role: 'user',
      content: [
        { type: 'text', text: opts.userPrompt },
        {
          type: 'image_url',
          image_url: { url: `data:${opts.imagePart.mimeType};base64,${opts.imagePart.data}` },
        },
      ],
    });
  } else {
    messages.push({ role: 'user', content: opts.userPrompt });
  }

  const useStream = Boolean(opts.onDelta && !opts.responseSchema && !opts.imagePart);
  const body: Record<string, unknown> = {
    model: opts.model,
    messages,
  };
  if (opts.isOpenAiGpt5) {
    body.max_completion_tokens = tokens;
  } else {
    body.max_tokens = tokens;
  }
  if (opts.responseSchema) {
    body.response_format = { type: 'json_object' };
  }
  if (useStream) {
    body.stream = true;
  }

  const resp = await fetch(opts.url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', ...opts.headers },
    body: JSON.stringify(body),
    signal: AbortSignal.timeout(opts.timeoutMs || 9500),
  });

  if (!resp.ok) {
    const data = await resp.json().catch(() => ({}));
    const errMsg = data?.error?.message || data?.message || `HTTP ${resp.status}`;
    const e = new Error(String(errMsg)) as Error & { status?: number };
    e.status = resp.status;
    throw e;
  }

  if (useStream && opts.onDelta && resp.headers.get('content-type')?.includes('text/event-stream')) {
    const streamed = await consumeSseResponse(resp, (_ev, p) => {
      const choices = p?.choices as Array<Record<string, unknown>> | undefined;
      const delta = choices?.[0]?.delta as Record<string, unknown> | undefined;
      if (typeof delta?.content === 'string' && delta.content) {
        opts.onDelta!(delta.content);
        return delta.content;
      }
      return '';
    });
    if (!streamed) throw new Error('Empty stream from provider');
    return { text: streamed, model: opts.model };
  }

  const data = await resp.json().catch(() => ({}));
  const text = String(data?.choices?.[0]?.message?.content || '').trim();
  if (!text) throw new Error('Empty response from provider');
  if (opts.onDelta) opts.onDelta(text);
  return { text, model: opts.model };
}

async function callAnthropicProvider(
  apiKey: string,
  model: string,
  systemPrompt: string,
  userPrompt: string,
  history?: ChatTurn[],
  maxTokens = 950,
  timeoutMs = 9000
): Promise<{ text: string; model: string }> {
  const messages = [
    ...(Array.isArray(history)
      ? history.slice(-8).map((h) => ({
          role: h.role === 'assistant' ? 'assistant' : 'user',
          content: String(h.text || '').slice(0, 600),
        }))
      : []),
    { role: 'user', content: userPrompt },
  ];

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
      messages,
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

async function runTextWaterfallCore(
  opts: InvokeTextOptions & { onDelta?: (chunk: string) => void }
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

  const maxTokens = opts.maxTokens || 950;
  const geminiMain = (Deno.env.get('GEMINI_MODEL') || 'gemini-3.8-flash').trim();
  const geminiLite = (Deno.env.get('GEMINI_LITE_MODEL') || 'gemini-3.5-flash-lite').trim();
  const preferMainFirst = Boolean(opts.preferPremium || opts.tools?.length || opts.responseSchema);
  const geminiModels = Array.from(
    new Set(
      preferMainFirst
        ? [geminiMain, geminiLite, 'gemini-2.5-flash']
        : [geminiLite, geminiMain, 'gemini-2.5-flash']
    )
  );

  const deadline = Date.now() + 28000;
  const hasFallbackProviders = order.some((p) => p !== 'gemini' && (keyPools[p] || []).length > 0);
  const errors: string[] = [];

  for (const p of order) {
    const remainingGlobalMs = deadline - Date.now();
    if (remainingGlobalMs <= 1500) {
      errors.push(`${p}: skipped (timeout budget)`);
      break;
    }
    const keys = keyPools[p] || [];
    if (keys.length === 0) continue;

    try {
      if (p === 'gemini') {
        const geminiCap = hasFallbackProviders
          ? opts.tools?.length
            ? 14500
            : 12000
          : Math.max(8000, remainingGlobalMs - 1000);
        const res = await callGeminiModels(keys, geminiModels, opts.userPrompt, opts.systemPrompt, maxTokens, {
          perCallTimeoutMs: opts.tools?.length ? 8500 : 6500,
          overallBudgetMs: Math.min(geminiCap, Math.max(5000, remainingGlobalMs - (hasFallbackProviders ? 12000 : 1000))),
          history: opts.history,
          tools: opts.tools,
          thinkingLevel: opts.thinkingLevel,
          responseSchema: opts.responseSchema,
          onDelta: opts.onDelta,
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
            systemPrompt: opts.systemPrompt,
            userPrompt: opts.userPrompt,
            history: opts.history,
            maxTokens: Math.max(maxTokens, 950),
            timeoutMs: 8500,
            responseSchema: opts.responseSchema,
            onDelta: opts.onDelta,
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
                systemPrompt: opts.systemPrompt,
                userPrompt: opts.userPrompt,
                history: opts.history,
                maxTokens: Math.max(maxTokens, 950),
                timeoutMs: 8000,
                responseSchema: opts.responseSchema,
                onDelta: opts.onDelta,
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
            systemPrompt: opts.systemPrompt,
            userPrompt: opts.userPrompt,
            history: opts.history,
            maxTokens: Math.max(maxTokens, 900),
            timeoutMs: 8500,
            responseSchema: opts.responseSchema,
            onDelta: opts.onDelta,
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
          systemPrompt: opts.systemPrompt,
          userPrompt: opts.userPrompt,
          history: opts.history,
          maxTokens: Math.max(maxTokens, 950),
          isOpenAiGpt5: model.startsWith('gpt-5'),
          timeoutMs: 8500,
          responseSchema: opts.responseSchema,
          onDelta: opts.onDelta,
        });
        return { configured: true, provider: 'openai', model: res.model, text: res.text };
      }

      if (p === 'anthropic') {
        const model = (Deno.env.get('ANTHROPIC_MODEL') || 'claude-haiku-4-5-20251001').trim();
        const res = await callAnthropicProvider(
          keys[0],
          model,
          opts.systemPrompt,
          opts.userPrompt,
          opts.history,
          Math.max(maxTokens, 950),
          8500
        );
        if (opts.onDelta) opts.onDelta(res.text);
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

// Backwards-compatible wrapper supporting both positional args & structured options object
export async function invokeTextWaterfall(
  preferPremiumOrOpts: boolean | InvokeTextOptions,
  systemPrompt?: string,
  userPrompt?: string,
  maxTokens = 950
): Promise<{ configured: boolean; provider?: string; model?: string; text?: string; error?: string }> {
  if (typeof preferPremiumOrOpts === 'object' && preferPremiumOrOpts !== null) {
    return runTextWaterfallCore(preferPremiumOrOpts);
  }
  return runTextWaterfallCore({
    preferPremium: preferPremiumOrOpts,
    systemPrompt: systemPrompt || '',
    userPrompt: userPrompt || '',
    maxTokens,
  });
}

export async function invokeTextStreamWaterfall(
  opts: InvokeTextOptions,
  onDelta: (chunk: string) => void
): Promise<{ configured: boolean; provider?: string; model?: string; text?: string; error?: string }> {
  return runTextWaterfallCore({ ...opts, onDelta });
}

const ALLOWED_IMAGE_HOSTS = [
  'railwayprep.com',
  'www.railwayprep.com',
  'rrb.digialm.com',
  'cdn.digialm.com',
  'xzzupkexiztaustarwff.supabase.co',
];

function arrayBufferToBase64(buffer: ArrayBuffer): string {
  const bytes = new Uint8Array(buffer);
  let binary = '';
  const chunk = 0x8000;
  for (let i = 0; i < bytes.length; i += chunk) {
    binary += String.fromCharCode(...bytes.subarray(i, i + chunk));
  }
  return btoa(binary);
}

export async function fetchAllowlistedImageBase64(
  imageUrl: string
): Promise<{ base64: string; mimeType: string } | null> {
  const raw = String(imageUrl || '').trim();
  if (!raw) return null;
  let fullUrl = raw;
  if (raw.startsWith('/')) {
    fullUrl = `https://railwayprep.com${raw}`;
  }
  try {
    const parsed = new URL(fullUrl);
    if (parsed.protocol !== 'https:') return null;
    if (!ALLOWED_IMAGE_HOSTS.some((h) => parsed.hostname === h || parsed.hostname.endsWith(`.${h}`))) {
      return null;
    }
    const resp = await fetch(parsed.toString(), { signal: AbortSignal.timeout(5500) });
    if (!resp.ok) return null;
    const buf = await resp.arrayBuffer();
    if (buf.byteLength === 0 || buf.byteLength > 2_500_000) return null;
    const ct = resp.headers.get('content-type') || '';
    const mimeType = ct.includes('png') ? 'image/png' : ct.includes('webp') ? 'image/webp' : 'image/jpeg';
    return { base64: arrayBufferToBase64(buf), mimeType };
  } catch {
    return null;
  }
}

export async function invokeGeminiVision(opts: {
  imageBase64?: string;
  imageUrl?: string;
  mimeType?: string;
  prompt: string;
  systemPrompt: string;
  preferPremium?: boolean;
  maxOutputTokens?: number;
  enableCodeExecution?: boolean;
  responseSchema?: Record<string, unknown>;
}): Promise<{ configured: boolean; provider?: string; model?: string; text?: string; error?: string }> {
  let cleanB64 = String(opts.imageBase64 || '').replace(/^data:[^;]+;base64,/i, '').trim();
  let mimeType = String(opts.mimeType || 'image/jpeg').trim();

  if (!cleanB64 && opts.imageUrl) {
    const fetched = await fetchAllowlistedImageBase64(opts.imageUrl);
    if (fetched) {
      cleanB64 = fetched.base64;
      mimeType = fetched.mimeType;
    }
  }
  if (!cleanB64) {
    return { configured: true, error: 'Image missing or inaccessible' };
  }

  const geminiKeys = collectProviderKeys('GEMINI_API_KEY', [
    'GEMINI_API_KEYS',
    'GEMINI_API_KEY_2',
    'GEMINI_API_KEY_3',
    'GEMINI_API_KEY_4',
    'GEMINI_API_KEY_5',
  ]);
  const groqKeys = collectProviderKeys('GROQ_API_KEY', ['GROQ_API_KEYS', 'GROQ_API_KEY_2']);
  const openaiKeys = collectProviderKeys('OPENAI_API_KEY');

  if (geminiKeys.length === 0 && groqKeys.length === 0 && openaiKeys.length === 0) {
    return { configured: false };
  }

  let lastErr = '';
  if (geminiKeys.length > 0) {
    const geminiMain = (Deno.env.get('GEMINI_MODEL') || 'gemini-3.8-flash').trim();
    const geminiLite = (Deno.env.get('GEMINI_LITE_MODEL') || 'gemini-3.5-flash-lite').trim();
    const models = Array.from(
      new Set(
        opts.preferPremium || opts.enableCodeExecution
          ? [geminiMain, geminiLite, 'gemini-2.5-flash']
          : [geminiLite, geminiMain, 'gemini-2.5-flash']
      )
    );

    try {
      const res = await callGeminiModels(
        geminiKeys,
        models,
        [
          { type: 'text', text: opts.prompt },
          { type: 'image', data: cleanB64, mime_type: mimeType },
        ],
        opts.systemPrompt,
        opts.maxOutputTokens || 1100,
        {
          perCallTimeoutMs: 13500,
          overallBudgetMs: 22000,
          tools: opts.enableCodeExecution ? ['code_execution'] : undefined,
          thinkingLevel: opts.preferPremium ? 'medium' : 'low',
          responseSchema: opts.responseSchema,
        }
      );
      return { configured: true, provider: 'gemini', model: res.model, text: res.text };
    } catch (err) {
      lastErr = String((err as Error)?.message || err);
    }
  }

  // Vision Fallback 1: Groq Multimodal Vision (Llama 4 Scout)
  if (groqKeys.length > 0) {
    const groqVisionModel = (Deno.env.get('GROQ_VISION_MODEL') || 'meta-llama/llama-4-scout-17b-16e-instruct').trim();
    for (const gk of rotateKeys(groqKeys)) {
      try {
        const res = await callOpenAiCompatibleProvider({
          url: 'https://api.groq.com/openai/v1/chat/completions',
          headers: { Authorization: `Bearer ${gk}` },
          model: groqVisionModel,
          systemPrompt: opts.systemPrompt,
          userPrompt: opts.prompt,
          maxTokens: opts.maxOutputTokens || 1000,
          timeoutMs: 11000,
          responseSchema: opts.responseSchema,
          imagePart: { data: cleanB64, mimeType },
        });
        return { configured: true, provider: 'groq', model: res.model, text: res.text };
      } catch (err) {
        lastErr = String((err as Error)?.message || err);
      }
    }
  }

  // Vision Fallback 2: OpenAI Multimodal
  if (openaiKeys.length > 0) {
    try {
      const oaModel = (Deno.env.get('OPENAI_VISION_MODEL') || Deno.env.get('OPENAI_MODEL') || 'gpt-5-nano').trim();
      const res = await callOpenAiCompatibleProvider({
        url: 'https://api.openai.com/v1/chat/completions',
        headers: { Authorization: `Bearer ${openaiKeys[0]}` },
        model: oaModel,
        systemPrompt: opts.systemPrompt,
        userPrompt: opts.prompt,
        maxTokens: opts.maxOutputTokens || 1000,
        isOpenAiGpt5: oaModel.startsWith('gpt-5'),
        timeoutMs: 11000,
        responseSchema: opts.responseSchema,
        imagePart: { data: cleanB64, mimeType },
      });
      return { configured: true, provider: 'openai', model: res.model, text: res.text };
    } catch (err) {
      lastErr = String((err as Error)?.message || err);
    }
  }

  return { configured: true, error: lastErr || 'Vision providers failed' };
}

export async function invokeSarvamTts(opts: {
  text: string;
  lang?: 'hi' | 'en';
}): Promise<{ available: boolean; audioBase64?: string; mimeType?: string }> {
  const sarvamKeys = collectProviderKeys('SARVAM_API_KEY', ['SARVAM_API_KEYS', 'SARVAM_API_KEY_2']);
  if (sarvamKeys.length === 0) return { available: false };
  const cleanText = String(opts.text || '').trim().slice(0, 1200);
  if (!cleanText) return { available: false };

  const langCode = opts.lang === 'en' ? 'en-IN' : 'hi-IN';
  const attempts = [
    { model: 'bulbul:v4-flash', speaker: opts.lang === 'en' ? 'simran_en_customer' : 'kavya_hi_conversational' },
    { model: 'bulbul:v3', speaker: 'ritu' },
  ];

  for (const key of rotateKeys(sarvamKeys)) {
    for (const att of attempts) {
      try {
        const resp = await fetch('https://api.sarvam.ai/text-to-speech', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'api-subscription-key': key,
          },
          body: JSON.stringify({
            text: cleanText,
            target_language_code: langCode,
            language_code: langCode,
            model: att.model,
            speaker: att.speaker,
            pace: 1.0,
            speech_sample_rate: 16000,
          }),
          signal: AbortSignal.timeout(7000),
        });
        if (!resp.ok) continue;
        const data = (await resp.json().catch(() => ({}))) as { audios?: string[] };
        const audio = Array.isArray(data?.audios) ? data.audios[0] : '';
        if (audio) {
          return { available: true, audioBase64: audio, mimeType: 'audio/wav' };
        }
      } catch {}
    }
  }
  return { available: false };
}
