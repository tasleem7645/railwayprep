#!/usr/bin/env node
/**
 * Batch Pre-Warm Script for Top Repeated Railway PYQs -> Supabase `ai_explanation_cache`.
 * Marks generated answers as `verified = true`, `source_type = 'prewarm'` so 70-80% of student
 * clicks serve in <100ms at ₹0 live API cost.
 *
 * Usage:
 *   node scripts/prewarm_ai_cache.mjs --dry-run --limit=10
 *   GEMINI_API_KEY=... SUPABASE_URL=... SUPABASE_SERVICE_ROLE_KEY=... node scripts/prewarm_ai_cache.mjs --limit=50 --lang=hi --mode=shortcut
 */

import crypto from 'node:crypto';
import { createClient } from '@supabase/supabase-js';
import { REPEATED_PYQS_BANK } from '../src/data/repeatedPyqsBankData.js';

function parseArgs(argv) {
  const opts = { dryRun: false, limit: 25, lang: 'hi', mode: 'shortcut', delayMs: 650 };
  for (const arg of argv) {
    if (arg === '--dry-run') opts.dryRun = true;
    else if (arg.startsWith('--limit=')) opts.limit = Math.max(1, Number(arg.split('=')[1]) || 25);
    else if (arg.startsWith('--lang=')) opts.lang = arg.split('=')[1] === 'en' ? 'en' : 'hi';
    else if (arg.startsWith('--mode=')) opts.mode = arg.split('=')[1] === 'basic' ? 'basic' : 'shortcut';
    else if (arg.startsWith('--delay=')) opts.delayMs = Math.max(100, Number(arg.split('=')[1]) || 650);
  }
  return opts;
}

export function normalizeCacheText(str = '') {
  return String(str || '').trim().toLowerCase().replace(/\s+/g, ' ');
}

export function computeCacheKeySync(mode, langCode, primaryText, secondaryText = '') {
  const raw = `${mode}::${langCode}::${normalizeCacheText(primaryText)}::${normalizeCacheText(secondaryText)}`;
  return crypto.createHash('sha256').update(raw, 'utf8').digest('hex');
}

function sleep(ms) {
  return new Promise((r) => setTimeout(r, ms));
}

async function callGeminiPrewarm({ apiKey, model, question, options, correctOption, topic, mode, lang }) {
  const langLabel = lang === 'en' ? 'English' : 'Simple Hinglish / Hindi + Key English Terms';
  const baseLines = [
    `Exam Topic: ${topic}`,
    `Question: ${question}`,
    options.length ? `Options: ${options.map((o, i) => `${String.fromCharCode(65 + i)}) ${o}`).join(' | ')}` : '',
    correctOption ? `Correct Answer: ${correctOption}` : '',
    mode === 'basic'
      ? `\nExplain in ${langLabel} for a beginner student:\n1. **Basic Formula / Concept**\n2. **Step-by-Step Calculation**\n3. **Quick Recap**`
      : `\nExplain in ${langLabel}:\n1. **Concept & Direct Logic** (2-3 clean lines)\n2. **5-Second Exam Short Trick / Elimination**\n3. **Common Trap Alert** (1 line to avoid -0.33 negative marking)`,
  ]
    .filter(Boolean)
    .join('\n');

  const isMath = /(math|quant|number|percent|profit|ratio|speed|trig|geometry|algebra|ohm|physics)/i.test(
    `${topic} ${question}`
  );

  const resp = await fetch('https://generativelanguage.googleapis.com/v1beta/interactions', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-goog-api-key': apiKey,
      'Api-Revision': '2026-05-20',
    },
    body: JSON.stringify({
      model,
      input: baseLines,
      system_instruction:
        'You are RailwayPrep AI Mentor, an expert Indian Railway (RRB ALP, NTPC, Group D) CBT coach. Output clean markdown with **bold** headers and `$...$` KaTeX math.',
      store: false,
      ...(isMath ? { tools: [{ type: 'code_execution' }] } : {}),
      generation_config: {
        max_output_tokens: 1050,
        thinking_level: isMath ? 'medium' : 'low',
      },
    }),
    signal: AbortSignal.timeout(15000),
  });

  if (!resp.ok) {
    const errText = await resp.text().catch(() => '');
    throw new Error(`Gemini HTTP ${resp.status}: ${errText.slice(0, 180)}`);
  }

  const data = await resp.json();
  if (typeof data?.output_text === 'string' && data.output_text.trim()) {
    return data.output_text.trim();
  }
  if (Array.isArray(data?.steps)) {
    const text = data.steps
      .filter((s) => s?.type === 'model_output' && Array.isArray(s.content))
      .flatMap((s) => s.content)
      .filter((c) => c?.type === 'text' || typeof c?.text === 'string')
      .map((c) => String(c.text || ''))
      .join('')
      .trim();
    if (text) return text;
  }
  throw new Error('Empty output from Gemini');
}

async function main() {
  const opts = parseArgs(process.argv.slice(2));
  const items = REPEATED_PYQS_BANK
    .filter((q) => q?.question && !String(q.question?.[opts.lang] || q.question?.en || '').includes('!['))
    .slice(0, opts.limit)
    .map((q) => {
      const question = String(q.question?.[opts.lang] || q.question?.en || q.question?.hi || '').trim();
      const options = (q.options?.[opts.lang] || q.options?.en || q.options?.hi || []).slice(0, 4);
      const correctIdx = Number(q.correctIndex ?? 0);
      const correctOption = String(options[correctIdx] || '').trim();
      const topic = String(q.topic || q.subject || 'Railway PYQ').trim().slice(0, 100);
      const cacheKey = computeCacheKeySync(opts.mode, opts.lang, question, correctOption);
      return { question, options, correctOption, topic, cacheKey };
    })
    .filter((x) => x.question.length > 10);

  if (opts.dryRun) {
    console.log(`[prewarm] Dry run OK: ${items.length} repeated PYQs prepared (${opts.mode}, ${opts.lang}).`);
    console.log(`[prewarm] Sample key[0]: ${items[0]?.cacheKey} -> "${items[0]?.question.slice(0, 72)}..."`);
    return;
  }

  const geminiKey = (process.env.GEMINI_API_KEY || '').trim();
  const supaUrl = (process.env.SUPABASE_URL || process.env.VITE_SUPABASE_URL || '').trim();
  const supaServiceKey = (process.env.SUPABASE_SERVICE_ROLE_KEY || '').trim();
  const model = (process.env.GEMINI_MODEL || 'gemini-3.8-flash').trim();

  if (!geminiKey || !supaUrl || !supaServiceKey) {
    console.error('[prewarm] Missing GEMINI_API_KEY, SUPABASE_URL, or SUPABASE_SERVICE_ROLE_KEY env vars.');
    process.exitCode = 1;
    return;
  }

  const admin = createClient(supaUrl, supaServiceKey);
  const { data: existingRows } = await admin
    .from('ai_explanation_cache')
    .select('cache_key')
    .in('cache_key', items.map((i) => i.cacheKey));
  const existingSet = new Set((existingRows || []).map((r) => r.cache_key));

  const pending = items.filter((i) => !existingSet.has(i.cacheKey));
  console.log(`[prewarm] Total: ${items.length} | Already cached: ${existingSet.size} | To generate: ${pending.length}`);

  let generated = 0;
  for (const item of pending) {
    try {
      const explanation = await callGeminiPrewarm({
        apiKey: geminiKey,
        model,
        question: item.question,
        options: item.options,
        correctOption: item.correctOption,
        topic: item.topic,
        mode: opts.mode,
        lang: opts.lang,
      });

      await admin.from('ai_explanation_cache').upsert(
        {
          cache_key: item.cacheKey,
          mode: opts.mode,
          lang: opts.lang,
          topic: item.topic,
          question_preview: item.question.slice(0, 180),
          normalized_prompt: normalizeCacheText(item.question).slice(0, 600),
          model_used: model,
          provider: 'gemini',
          explanation,
          verified: true,
          source_type: 'prewarm',
          hit_count: 1,
          updated_at: new Date().toISOString(),
        },
        { onConflict: 'cache_key' }
      );
      generated += 1;
      console.log(`[prewarm] (${generated}/${pending.length}) Cached ${item.topic}`);
    } catch (err) {
      console.warn(`[prewarm] Failed "${item.question.slice(0, 50)}":`, err?.message || err);
    }
    await sleep(opts.delayMs);
  }
  console.log(`[prewarm] Finished: ${generated}/${pending.length} entries pre-warmed.`);
}

if (import.meta.url === `file://${process.argv[1]}`) {
  main();
}
