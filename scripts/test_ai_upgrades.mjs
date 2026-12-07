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

test('PREDICTED_QUESTIONS_BANK contains valid bilingual unseen 2026/27 pattern questions', async () => {
  const { PREDICTED_QUESTIONS_BANK } = await import('../src/data/predictedQuestionsBank.js');
  assert.ok(Array.isArray(PREDICTED_QUESTIONS_BANK) && PREDICTED_QUESTIONS_BANK.length >= 24);
  const seenIds = new Set();
  for (const q of PREDICTED_QUESTIONS_BANK) {
    assert.ok(q.id && !seenIds.has(q.id), `Duplicate predicted id: ${q.id}`);
    seenIds.add(q.id);
    assert.ok(q.question?.hi && q.question?.en, `Missing bilingual question on ${q.id}`);
    assert.equal(q.options?.hi?.length, 4, `Expected 4 hi options on ${q.id}`);
    assert.equal(q.options?.en?.length, 4, `Expected 4 en options on ${q.id}`);
    assert.ok(q.correctIndex >= 0 && q.correctIndex <= 3, `Invalid correctIndex on ${q.id}`);
    assert.ok(['pyq_plus', 'moderate', 'hard', 'statement'].includes(q.difficulty));
    assert.ok(q.solution?.hi && q.solution?.en, `Missing bilingual solution on ${q.id}`);
  }
});

test('assembleAdaptiveQuestionsPool supports Gear 1 PYQ, Gear 2 Hybrid (40% Unseen), and Gear 3 Topper Unseen', async () => {
  const { PREDICTED_QUESTIONS_BANK } = await import('../src/data/predictedQuestionsBank.js');
  const { assembleAdaptiveQuestionsPool } = await import('../src/utils/questionTelemetry.js');

  const fakePyqs = Array.from({ length: 30 }, (_, i) => ({
    _uid: `shift1_${i + 1}`,
    _subject: i % 2 === 0 ? 'Mathematics' : 'General Science',
    _topic: i % 2 === 0 ? 'Trains' : 'Electricity',
    section: i % 2 === 0 ? 'Mathematics' : 'General Science',
    question: { en: `Official PYQ sample question #${i + 1}`, hi: `PYQ प्रश्न ${i + 1}` },
    options: { en: ['A', 'B', 'C', 'D'], hi: ['A', 'B', 'C', 'D'] },
    correctIndex: 0,
  }));

  const gear1 = assembleAdaptiveQuestionsPool({
    pyqPool: fakePyqs,
    predictedPool: PREDICTED_QUESTIONS_BANK,
    maxQuestions: 20,
    gear: 'foundation',
    targetExam: 'alp',
  });
  assert.equal(gear1.questions.length, 20);
  assert.equal(gear1.unseenCount, 0);

  const gear2 = assembleAdaptiveQuestionsPool({
    pyqPool: fakePyqs,
    predictedPool: PREDICTED_QUESTIONS_BANK,
    weakTopics: [{ subject: 'Mathematics', topic: 'Trains', accuracy: 40 }],
    maxQuestions: 20,
    gear: 'hybrid',
    targetExam: 'alp',
  });
  assert.equal(gear2.questions.length, 20);
  assert.equal(gear2.unseenCount, 8); // 40% unseen
  assert.equal(gear2.pyqCount, 12); // 60% PYQ

  const gear3 = assembleAdaptiveQuestionsPool({
    pyqPool: fakePyqs,
    predictedPool: PREDICTED_QUESTIONS_BANK,
    maxQuestions: 20,
    gear: 'topper',
    targetExam: 'ntpc',
  });
  assert.equal(gear3.questions.length, 20);
  assert.equal(gear3.unseenCount, 20);
});

test('computeExamReadinessScore adjusts recommended gear across accuracy and speed trap levels', async () => {
  const { computeExamReadinessScore, normalizeExamKey } = await import('../src/utils/questionTelemetry.js');
  assert.equal(normalizeExamKey('RRB ALP (Loco Pilot 2026)'), 'alp');
  assert.equal(normalizeExamKey('RRB NTPC Graduate Level'), 'ntpc');
  assert.equal(normalizeExamKey('Group D Level-1'), 'groupd');

  const beginner = computeExamReadinessScore({
    testAttempts: [{ accuracy: 44 }, { accuracy: 48 }],
    speedProfiles: {},
    targetExam: 'alp',
  });
  assert.equal(beginner.recommendedGear, 'foundation');

  const pro = computeExamReadinessScore({
    testAttempts: [{ accuracy: 82 }, { accuracy: 86 }, { accuracy: 79 }],
    speedProfiles: { s1: { buckets: { superfast_right: 12, ideal_right: 10, rush_mistake: 1 } } },
    targetExam: 'ntpc',
  });
  assert.equal(pro.recommendedGear, 'topper');
});

test('supabase_ai_evolution.sql and ai-tutor include self-learning telemetry and personal memory schema', () => {
  const sql = fs.readFileSync(path.join(rootDir, 'supabase_ai_evolution.sql'), 'utf8');
  for (const marker of [
    'CREATE TABLE IF NOT EXISTS public.ai_predicted_questions',
    'CREATE TABLE IF NOT EXISTS public.question_telemetry',
    'CREATE TABLE IF NOT EXISTS public.user_ai_memory',
    'CREATE OR REPLACE FUNCTION public.record_question_telemetry_batch',
    'CREATE OR REPLACE FUNCTION public.vote_predicted_question',
    'CREATE OR REPLACE FUNCTION public.find_stale_negative_ai_cache',
  ]) {
    assert.ok(sql.includes(marker), `Missing SQL block: ${marker}`);
  }

  const aiTutor = fs.readFileSync(path.join(rootDir, 'supabase/functions/ai-tutor/index.ts'), 'utf8');
  for (const modeMarker of [
    'loadUserPersonalContext',
    'saveUserChatTurnMemory',
    'TWIN_CHECK_SCHEMA',
    'NEXT_VARIANT_SCHEMA',
    'vote_predicted',
    'heal_cache',
  ]) {
    assert.ok(aiTutor.includes(modeMarker), `Missing ai-tutor capability: ${modeMarker}`);
  }
});

test('buildSeedVariantCandidates produces deterministic source hashes for self-healing evolution script', async () => {
  const { buildSeedVariantCandidates } = await import('./self_heal_ai_cache.mjs');
  const items = buildSeedVariantCandidates(3);
  assert.ok(items.length >= 3);
  assert.equal(items[0].sourceHash.length, 64);
});
