#!/usr/bin/env node
/**
 * Self-Healing AI Cache & Autonomous Unseen Question Generator
 * 1. Repairs cached explanations flagged with `thumbs_down >= 1` using `ai_feedback.reason` + Python verification.
 * 2. Elevates top repeated PYQs into fresh unseen 2026/27 exam-pattern variants in `ai_predicted_questions`.
 *
 * Usage:
 *   node scripts/self_heal_ai_cache.mjs --dry-run
 *   GEMINI_API_KEY=... SUPABASE_URL=... SUPABASE_SERVICE_ROLE_KEY=... node scripts/self_heal_ai_cache.mjs --heal-limit=10 --seed-predicted=5
 */

import crypto from 'node:crypto';
import { createClient } from '@supabase/supabase-js';
import { REPEATED_PYQS_BANK } from '../src/data/repeatedPyqsBankData.js';
import { normalizeCacheText } from './prewarm_ai_cache.mjs';

function parseArgs(argv) {
  const opts = { dryRun: false, healLimit: 10, seedPredicted: 4, minDown: 1, delayMs: 700 };
  for (const arg of argv) {
    if (arg === '--dry-run') opts.dryRun = true;
    else if (arg.startsWith('--heal-limit=')) opts.healLimit = Math.max(0, Number(arg.split('=')[1]) || 10);
    else if (arg.startsWith('--seed-predicted=')) opts.seedPredicted = Math.max(0, Number(arg.split('=')[1]) || 4);
    else if (arg.startsWith('--min-down=')) opts.minDown = Math.max(1, Number(arg.split('=')[1]) || 1);
    else if (arg.startsWith('--delay=')) opts.delayMs = Math.max(200, Number(arg.split('=')[1]) || 700);
  }
  return opts;
}

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

const VARIANT_JSON_SCHEMA = {
  type: 'object',
  properties: {
    exam_key: { type: 'string' },
    subject: { type: 'string' },
    topic: { type: 'string' },
    difficulty: { type: 'string' },
    question_hi: { type: 'string' },
    question_en: { type: 'string' },
    options_hi: { type: 'array', items: { type: 'string' } },
    options_en: { type: 'array', items: { type: 'string' } },
    correct_index: { type: 'integer' },
    solution_hi: { type: 'string' },
    solution_en: { type: 'string' },
  },
  required: [
    'exam_key',
    'subject',
    'topic',
    'question_hi',
    'question_en',
    'options_hi',
    'options_en',
    'correct_index',
    'solution_hi',
    'solution_en',
  ],
};

async function callGeminiInteraction({ apiKey, model, systemPrompt, userPrompt, useCode = true, responseSchema = null }) {
  const body = {
    model,
    input: userPrompt,
    system_instruction: systemPrompt,
    store: false,
    ...(useCode ? { tools: [{ type: 'code_execution' }] } : {}),
    generation_config: {
      max_output_tokens: 1200,
      thinking_level: 'medium',
    },
  };
  if (responseSchema) {
    body.response_format = {
      type: 'text',
      mime_type: 'application/json',
      schema: responseSchema,
    };
  }

  const resp = await fetch('https://generativelanguage.googleapis.com/v1beta/interactions', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-goog-api-key': apiKey,
      'Api-Revision': '2026-05-20',
    },
    body: JSON.stringify(body),
    signal: AbortSignal.timeout(20000),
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
    const txt = data.steps
      .filter((s) => s?.type === 'model_output' && Array.isArray(s.content))
      .flatMap((s) => s.content)
      .filter((c) => c?.type === 'text' || typeof c?.text === 'string')
      .map((c) => String(c.text || ''))
      .join('')
      .trim();
    if (txt) return txt;
  }
  throw new Error('Empty output from Gemini');
}

export function buildSeedVariantCandidates(limit = 5) {
  const targetExams = ['alp', 'ntpc', 'groupd', 'technician', 'je', 'rpf'];
  return REPEATED_PYQS_BANK
    .filter((q) => q?.question && !String(q.question?.en || '').includes('!['))
    .slice(0, Math.max(1, limit * 3))
    .map((q, idx) => {
      const qEn = String(q.question?.en || q.question?.hi || '').trim();
      const opts = (q.options?.en || q.options?.hi || []).slice(0, 4);
      const correctOpt = String(opts[Number(q.correctIndex ?? 0)] || '').trim();
      const examKey = targetExams[idx % targetExams.length];
      const sourceHash = crypto
        .createHash('sha256')
        .update(`${examKey}::${normalizeCacheText(qEn)}`.slice(0, 500), 'utf8')
        .digest('hex');
      return {
        examKey,
        subject: String(q.subject || 'General Science'),
        topic: String(q.topic || 'Railway CBT'),
        question: qEn,
        correctOption: correctOpt,
        sourceHash,
      };
    });
}

async function main() {
  const opts = parseArgs(process.argv.slice(2));
  const candidates = buildSeedVariantCandidates(opts.seedPredicted);

  if (opts.dryRun) {
    console.log(`[self-heal] Dry run OK: healLimit=${opts.healLimit}, seedPredicted=${opts.seedPredicted}`);
    console.log(`[self-heal] Sample unseen variant candidate (${candidates[0]?.examKey}): ${candidates[0]?.topic} -> ${candidates[0]?.sourceHash?.slice(0, 12)}`);
    return;
  }

  const geminiKey = (process.env.GEMINI_API_KEY || '').trim();
  const supaUrl = (process.env.SUPABASE_URL || process.env.VITE_SUPABASE_URL || '').trim();
  const supaServiceKey = (process.env.SUPABASE_SERVICE_ROLE_KEY || '').trim();
  const model = (process.env.GEMINI_MODEL || 'gemini-3.8-flash').trim();

  if (!geminiKey || !supaUrl || !supaServiceKey) {
    console.log('[self-heal] Skipping execution: GEMINI_API_KEY, SUPABASE_URL, or SUPABASE_SERVICE_ROLE_KEY not configured.');
    return;
  }

  const admin = createClient(supaUrl, supaServiceKey);

  // Part A: Repair thumbs-down flagged cache items
  let healedCount = 0;
  if (opts.healLimit > 0) {
    const { data: flaggedRows, error: flagErr } = await admin.rpc('find_stale_negative_ai_cache', {
      p_min_down: opts.minDown,
    });
    if (!flagErr && Array.isArray(flaggedRows)) {
      for (const row of flaggedRows.slice(0, opts.healLimit)) {
        try {
          const nextExplanation = await callGeminiInteraction({
            apiKey: geminiKey,
            model,
            systemPrompt:
              'You are RailwayPrep AI Quality Auditor. Rewrite this Railway exam solution with crystal clarity, verified steps via Python code_execution, and `$...$` KaTeX math.',
            userPrompt: [
              `Dislikes: ${row.thumbs_down} | Feedback Reason: ${row.feedback_reasons}`,
              `Topic: ${row.topic} | Lang: ${row.lang === 'en' ? 'English' : 'Hinglish'}`,
              `Question: ${row.question_preview}`,
              `Old Explanation:\n${String(row.explanation || '').slice(0, 800)}`,
              `\nReturn a concise, accurate, step-by-step fix with a 5-Second Shortcut and Common Trap Alert.`,
            ].join('\n'),
          });

          await admin
            .from('ai_explanation_cache')
            .update({
              explanation: nextExplanation,
              model_used: model,
              provider: 'gemini',
              source_type: 'self_healed',
              thumbs_down: 0,
              updated_at: new Date().toISOString(),
            })
            .eq('cache_key', row.cache_key);
          healedCount += 1;
          console.log(`[self-heal] Repaired ${row.cache_key.slice(0, 10)} (${row.topic})`);
        } catch (err) {
          console.warn(`[self-heal] Heal error for ${row.cache_key}:`, err?.message || err);
        }
        await sleep(opts.delayMs);
      }
    }
  }

  // Part B: Grow Unseen 2026/27 Exam Pattern Pool (`ai_predicted_questions`)
  let seededCount = 0;
  if (opts.seedPredicted > 0 && candidates.length > 0) {
    const { data: existingRows } = await admin
      .from('ai_predicted_questions')
      .select('source_pyq_hash')
      .in('source_pyq_hash', candidates.map((c) => c.sourceHash));
    const existingSet = new Set((existingRows || []).map((r) => r.source_pyq_hash));
    const todo = candidates.filter((c) => !existingSet.has(c.sourceHash)).slice(0, opts.seedPredicted);

    for (const c of todo) {
      try {
        const rawJson = await callGeminiInteraction({
          apiKey: geminiKey,
          model,
          systemPrompt:
            'You are Senior TCS/RRB Paper Setter for 2026-27 Railway exams. Convert historical PYQs into harder unseen multi-concept or statement-reason questions. Verify every numerical calculation with Python code_execution.',
          userPrompt: [
            `Target Exam Key: ${c.examKey} | Subject: ${c.subject} | Topic: ${c.topic}`,
            `Reference PYQ: ${c.question}`,
            `Reference Answer: ${c.correctOption}`,
            `Generate ONE brand-new unseen 2026/27 tough variant with BOTH question_hi/question_en, 4 options each, correct_index (0-3), solution_hi/solution_en.`,
          ].join('\n'),
          responseSchema: VARIANT_JSON_SCHEMA,
        });
        const cleaned = rawJson.replace(/^```(?:json)?\s*/i, '').replace(/```$/i, '').trim();
        const parsed = JSON.parse(cleaned);
        const predId = `cron_${c.sourceHash.slice(0, 12)}`;
        await admin.from('ai_predicted_questions').upsert(
          {
            id: predId,
            exam_key: c.examKey,
            subject: String(parsed.subject || c.subject).slice(0, 80),
            topic: String(parsed.topic || c.topic).slice(0, 120),
            difficulty: ['pyq_plus', 'moderate', 'hard', 'statement'].includes(String(parsed.difficulty || '').toLowerCase())
              ? String(parsed.difficulty).toLowerCase()
              : 'hard',
            question_hi: String(parsed.question_hi),
            question_en: String(parsed.question_en),
            options_hi: (parsed.options_hi || []).slice(0, 4),
            options_en: (parsed.options_en || []).slice(0, 4),
            correct_index: Math.max(0, Math.min(3, Number(parsed.correct_index || 0))),
            solution_hi: String(parsed.solution_hi || ''),
            solution_en: String(parsed.solution_en || ''),
            source_pyq_hash: c.sourceHash,
            model_used: model,
            verified: true,
            updated_at: new Date().toISOString(),
          },
          { onConflict: 'id' }
        );
        seededCount += 1;
        console.log(`[self-heal] Seeded unseen variant ${predId} (${c.examKey} • ${c.topic})`);
      } catch (err) {
        console.warn(`[self-heal] Variant seed error:`, err?.message || err);
      }
      await sleep(opts.delayMs);
    }
  }

  console.log(`[self-heal] Done. Repaired=${healedCount}, UnseenSeeded=${seededCount}`);
}

if (import.meta.url === `file://${process.argv[1]}`) {
  main();
}
