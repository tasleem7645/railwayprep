import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');

// Minimal localStorage polyfill for testing pure JS helpers in Node ESM
const memoryStore = new Map();
globalThis.localStorage = {
  getItem: (k) => (memoryStore.has(k) ? memoryStore.get(k) : null),
  setItem: (k, v) => memoryStore.set(k, String(v)),
  removeItem: (k) => memoryStore.delete(k),
};

const { cleanTextForSpeech, saveTrickToMistakeNotebook, MISTAKE_STORAGE_KEY } = await import(
  '../src/utils/aiMentorHelper.js'
);
const { computeCacheKeySync } = await import('./prewarm_ai_cache.mjs');

test('cleanTextForSpeech strips LaTeX commands, action markers, and formatting cleanly', () => {
  const raw =
    '### Step 1\n**Formula:** $\\frac{x^2}{4} + \\sqrt{16} \\times 2 = ₹150$ with 25% profit [[ACTION:OPEN_ROUTE|pricing|Plans]]';
  const cleaned = cleanTextForSpeech(raw);
  assert.ok(!cleaned.includes('\\frac'), 'Should not retain \\frac');
  assert.ok(!cleaned.includes('\\sqrt'), 'Should not retain \\sqrt');
  assert.ok(!cleaned.includes('[[ACTION'), 'Should strip action markers');
  assert.ok(cleaned.includes('square root of 16'), 'Should expand \\sqrt cleanly');
  assert.ok(cleaned.includes('x square by 4'), 'Should convert \\frac and ^2 cleanly');
  assert.ok(cleaned.includes('rupees 150'), 'Should expand rupee symbol');
  assert.ok(cleaned.includes('25 percent'), 'Should expand percent symbol');
});

test('saveTrickToMistakeNotebook stores structured options, correctIndex, subject, and SRS defaults', () => {
  memoryStore.clear();
  const ok = saveTrickToMistakeNotebook({
    question: 'What is the SI unit of Resistance?',
    options: ['Volt', 'Ohm', 'Ampere', 'Watt'],
    correctIndex: 1,
    subject: 'General Science',
    topic: 'Electricity',
    aiText: 'Resistance unit is Ohm (Ω).',
  });
  assert.equal(ok, true);
  const saved = JSON.parse(memoryStore.get(MISTAKE_STORAGE_KEY));
  assert.equal(saved.length, 1);
  assert.equal(saved[0].correctIndex, 1);
  assert.equal(saved[0].subject, 'General Science');
  assert.equal(saved[0].topic, 'Electricity');
  assert.deepEqual(saved[0].options, ['Volt', 'Ohm', 'Ampere', 'Watt']);
  assert.equal(saved[0].srsIntervalDays, 1);
  assert.equal(saved[0].srsMastered, false);
});

test('computeCacheKeySync is deterministic and whitespace/case normalized', () => {
  const k1 = computeCacheKeySync('shortcut', 'hi', '  Train 120m  long  ', ' 15 m/s ');
  const k2 = computeCacheKeySync('shortcut', 'hi', 'train 120m long', '15 m/s');
  assert.equal(k1, k2);
  assert.equal(k1.length, 64);
});

test('supabase_ai_tutor_cache.sql contains required idempotent tables/RPC and valid Postgres regex', () => {
  const sql = fs.readFileSync(path.join(rootDir, 'supabase_ai_tutor_cache.sql'), 'utf8');
  assert.ok(sql.includes('CREATE TABLE IF NOT EXISTS public.ai_feedback'));
  assert.ok(sql.includes('CREATE TABLE IF NOT EXISTS public.telegram_account_links'));
  assert.ok(sql.includes('CREATE TABLE IF NOT EXISTS public.telegram_link_codes'));
  assert.ok(sql.includes('CREATE OR REPLACE FUNCTION public.find_similar_ai_cache'));
  assert.ok(!sql.includes('[^\\w'), 'Must not use invalid PCRE \\w inside Postgres bracket expression');
});

test('telegram-community callback_data prefixes fit safely within Telegram 64-byte limit', () => {
  const sampleSha = 'a'.repeat(64);
  const prefix = sampleSha.slice(0, 32);
  assert.ok(Buffer.byteLength(`v:1:${prefix}`, 'utf8') <= 64);
  assert.ok(Buffer.byteLength(`v:-1:${prefix}`, 'utf8') <= 64);
  assert.ok(Buffer.byteLength(`s:${prefix}`, 'utf8') <= 64);
});

test('Edge functions export valid module markers and expected AI capabilities', () => {
  const waterfall = fs.readFileSync(path.join(rootDir, 'supabase/functions/_shared/aiWaterfall.ts'), 'utf8');
  const aiTutor = fs.readFileSync(path.join(rootDir, 'supabase/functions/ai-tutor/index.ts'), 'utf8');
  const tgBot = fs.readFileSync(path.join(rootDir, 'supabase/functions/telegram-community/index.ts'), 'utf8');

  assert.ok(waterfall.includes('invokeTextStreamWaterfall'));
  assert.ok(waterfall.includes('findSimilarPromptCache'));
  assert.ok(waterfall.includes('submitCacheFeedback'));
  assert.ok(waterfall.includes('invokeSarvamTts'));
  assert.ok(aiTutor.includes('extractSaarthiActions'));
  assert.ok(aiTutor.includes('PHOTO_DOUBT_SCHEMA'));
  assert.ok(aiTutor.includes('cbat_coach'));
  assert.ok(aiTutor.includes('flashcard_mnemonic'));
  assert.ok(tgBot.includes('resolveLinkedWebTier'));
  assert.ok(tgBot.includes("arg.toLowerCase().startsWith('link_')"));
});

test('buildCbtChallengeUrl and parseChallengeParam round-trip 1-vs-1 CBT duel links', async () => {
  const { buildCbtChallengeUrl, parseChallengeParam, resolveChallengePayload } = await import(
    '../src/utils/challengeLinkHelper.js'
  );
  const url = buildCbtChallengeUrl({
    testId: 'alp_shift_1',
    testTitle: 'RRB ALP Shift 1',
    score: 54.67,
    maxMarks: 75,
    accuracy: 82,
    challengerName: 'Aman',
  });
  const query = url.split('?')[1];
  const parsed = parseChallengeParam(`?${query}`);
  assert.equal(parsed.quizId, 'cbt');
  assert.equal(parsed.testId, 'alp_shift_1');
  assert.equal(parsed.score, 54.67);
  assert.equal(parsed.maxMarks, 75);
  assert.equal(parsed.accuracy, 82);
  assert.equal(parsed.challengerName, 'Aman');

  const resolved = resolveChallengePayload(parsed);
  assert.equal(resolved.isCbtChallenge, true);
  assert.equal(resolved.cbtChallenge.testId, 'alp_shift_1');
});

test('studyGuidesData and seoConfig include Static GK, Biology, and Reasoning guides', async () => {
  const { getAllStudyGuides } = await import('../src/data/studyGuidesData.js');
  const { VALID_ROUTE_KEYS } = await import('../src/utils/seoConfig.js');
  const slugs = new Set(getAllStudyGuides().map((g) => g.slug));
  for (const expected of [
    'static-gk-railway-100-facts',
    'biology-human-body-vitamins-railway-guide',
    'reasoning-tricks-syllogism-coding-series-guide',
  ]) {
    assert.ok(slugs.has(expected), `Missing guide ${expected}`);
    assert.ok(VALID_ROUTE_KEYS.includes(`guides/${expected}`), `Missing SEO route guides/${expected}`);
  }
});
