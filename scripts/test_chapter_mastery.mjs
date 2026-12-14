#!/usr/bin/env node
/**
 * Node checks for Group D 2024 Chapter Mastery:
 *  - smart set: 25Q, unseen-first, wrong mix (<=20%), no repeats in set,
 *    no repeats across sets until pool exhausted, revision round order
 *  - mastery formula: 0 attempted = 0%, coverage x accuracy, updates
 *    after simulated attempts (incl. part-test slice ids via originalId)
 *  - real catalog: 101 full + 404 sectional + 34 chapters / 218 parts,
 *    part sizes sum to each chapter pool (9,977 Q), slices contiguous
 *  - access: every chapter Part 1 guest-free, Parts 2+ + Continue Pro,
 *    Shift 1 guest / Shifts 2-3 login unchanged
 *  - bilingual correct position preserved in smart-set questions
 *  - cloud merge per-question latest-wins
 * Run: node scripts/test_chapter_mastery.mjs
 */
import assert from 'node:assert';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const imp = (rel) => import(pathToFileURL(path.join(ROOT, rel)).href);
const {
  buildSmartSet, buildContinuePracticeTest, computeChapterStats, recordChapterAttempt,
  mergeChapterMastery, emptyMasteryState, getChapterState, masteryKeyOf,
  loadChapterMastery, saveChapterMastery, CHAPTER_MASTERY_KEY,
} = await imp('src/utils/chapterMastery.js');
const { isGuestDemoTest, isLoginFreeTest } = await imp('src/utils/testAccess.js');
const { GROUP_D_2024_TESTS } = await imp('src/data/groupD2024TestsData.js');

let checks = 0;
const eq = (a, b, m) => { assert.deepStrictEqual(a, b, m); checks += 1; };
const ok = (c, m) => { assert.ok(c, m); checks += 1; };

// Deterministic RNG
let seed = 42;
const rng = () => { seed = (seed * 1103515245 + 12345) % 2147483648; return seed / 2147483648; };

const makePool = (n) => Array.from({ length: n }, (_, i) => ({
  id: i + 1, section: 'Mathematics', chapter: 'Algebra and Equations',
  question: { en: `Q${i + 1}`, hi: `प्र${i + 1}` },
  options: { en: ['a', 'b', 'c', 'd'], hi: ['a', 'b', 'c', 'd'] },
  correctIndex: i % 4, correctIndexHi: i % 4,
}));

// --- Smart set basics ---
const pool = makePool(120);
let state = emptyMasteryState();
let smart = buildSmartSet(pool, getChapterState(state, 'x'), { rng });
eq(smart.questions.length, 25, 'smart set is 25Q');
eq(new Set(smart.questions.map((q) => q.id)).size, 25, 'no repeats inside set');
eq(smart.mode, 'new', 'fresh chapter mode=new');
eq(smart.wrongIncluded, 0, 'no wrong to mix yet');

// Answer set 1: 20 correct, 5 wrong -> next set mixes <=5 wrong, rest unseen, no unseen repeat
const answers1 = {};
smart.questions.forEach((q, i) => { answers1[q.id] = i < 20 ? q.correctIndex : (q.correctIndex + 1) % 4; });
const seenIds1 = new Set(smart.questions.map((q) => q.id));
state = recordChapterAttempt(state, 'x', smart.questions, answers1, 1000);
let stats = computeChapterStats(120, getChapterState(state, 'x'));
eq([stats.attempted, stats.correct, stats.wrong, stats.accuracyPct, stats.masteryPct], [25, 20, 5, 80, 17], 'mastery after set1 = round(20/120*100)=17');

smart = buildSmartSet(pool, getChapterState(state, 'x'), { rng });
eq(smart.questions.length, 25, 'set2 25Q');
eq(new Set(smart.questions.map((q) => q.id)).size, 25, 'set2 no repeats');
ok(smart.wrongIncluded >= 1 && smart.wrongIncluded <= 5, `wrong mix <=20% (got ${smart.wrongIncluded})`);
eq(smart.mode, 'mixed', 'mode=mixed');
const unseenInSet2 = smart.questions.filter((q) => !seenIds1.has(q.id));
eq(unseenInSet2.length, 25 - smart.wrongIncluded, 'rest of set2 is unseen (unseen-first)');

// Exhaustion: keep answering all correct until pool seen; unseen never repeats
const allSeen = new Set(seenIds1);
let guard = 0;
while (computeChapterStats(120, getChapterState(state, 'x')).unseen > 0 && guard < 20) {
  guard += 1;
  const s = buildSmartSet(pool, getChapterState(state, 'x'), { rng });
  const ans = {};
  for (const q of s.questions) {
    ans[q.id] = q.correctIndex;
    if (!allSeen.has(q.id)) allSeen.add(q.id);
  }
  state = recordChapterAttempt(state, 'x', s.questions, ans, 1000 + guard);
}
eq(allSeen.size, 120, 'every pool question served exactly as unseen once before exhaustion');
stats = computeChapterStats(120, getChapterState(state, 'x'));
eq(stats.isComplete, true, 'chapter complete after pool exhausted');
eq(stats.unseen, 0, 'unseen=0');

// Revision round: make 3 wrong + 2 skipped in a fresh chapter, exhaust, check order
let st2 = emptyMasteryState();
const pool2 = makePool(30);
const first = buildSmartSet(pool2, getChapterState(st2, 'y'), { rng });
const ans2 = {};
first.questions.forEach((q, i) => {
  if (i < 3) ans2[q.id] = (q.correctIndex + 1) % 4; // wrong
  else if (i < 5) { /* skipped */ }
  else ans2[q.id] = q.correctIndex;
});
st2 = recordChapterAttempt(st2, 'y', first.questions, ans2, 2000);
const rest = buildSmartSet(pool2, getChapterState(st2, 'y'), { rng });
const ans3 = {};
rest.questions.forEach((q) => {
  const prev = getChapterState(st2, 'y').seen[masteryKeyOf(q)]?.status;
  if (prev === 'wrong') ans3[q.id] = (q.correctIndex + 1) % 4; // still wrong
  else if (prev === 'skipped') { /* skipped again */ }
  else ans3[q.id] = q.correctIndex;
});
st2 = recordChapterAttempt(st2, 'y', rest.questions, ans3, 3000);
eq(computeChapterStats(30, getChapterState(st2, 'y')).isComplete, true, 'small chapter complete');
const revision = buildSmartSet(pool2, getChapterState(st2, 'y'), { rng });
eq(revision.mode, 'revision', 'revision mode after exhaustion');
const revStatuses = revision.questions.map((q) => getChapterState(st2, 'y').seen[masteryKeyOf(q)].status);
eq(revStatuses.slice(0, 3), ['wrong', 'wrong', 'wrong'], 'revision: wrong first');
eq(revStatuses.slice(3, 5), ['skipped', 'skipped'], 'revision: skipped next');
eq(revision.questions.length, 25, 'revision set 25Q');

// Mastery formula edges
eq(computeChapterStats(250, { seen: {} }).masteryPct, 0, '0 attempted = 0% mastery');
eq(computeChapterStats(250, { seen: {} }).accuracyPct, 0, '0 attempted = 0% accuracy');
const half = recordChapterAttempt(emptyMasteryState(), 'z', makePool(50),
  Object.fromEntries(makePool(50).map((q, i) => [q.id, i < 25 ? q.correctIndex : (q.correctIndex + 1) % 4])), 1);
const halfStats = computeChapterStats(100, getChapterState(half, 'z'));
eq([halfStats.coveragePct, halfStats.accuracyPct, halfStats.masteryPct], [50, 50, 25], 'mastery = coverage x accuracy');

// Part-test recording via originalId (loader slice reindex) maps to pool ids
const partQuestions = makePool(50).slice(50 - 50).map((q, i) => ({ ...q, id: i + 1, originalId: q.id + 50 }));
let st3 = recordChapterAttempt(emptyMasteryState(), 'p', partQuestions,
  Object.fromEntries(partQuestions.map((q) => [q.id, q.correctIndex])), 5);
eq(Object.keys(getChapterState(st3, 'p').seen).length, 50, 'part attempt recorded 50 questions');
ok(getChapterState(st3, 'p').seen['q:51'], 'keyed by pool originalId, not test-local id');
eq(computeChapterStats(120, getChapterState(st3, 'p')).correct, 50, 'part correct counted in mastery');

// Storage round-trip (simulated localStorage)
const store = { data: {}, getItem(k) { return this.data[k] ?? null; }, setItem(k, v) { this.data[k] = v; } };
saveChapterMastery(st3, store);
ok(store.data[CHAPTER_MASTERY_KEY], 'saved under mastery key');
eq(computeChapterStats(120, getChapterState(loadChapterMastery(store), 'p')).correct, 50, 'mastery survives reload');

// Cloud merge latest-wins
const merged = mergeChapterMastery(
  { chapters: { a: { seen: { 'q:1': { status: 'correct', attempts: 2, lastAt: 10 } }, updatedAt: 10 } } },
  { chapters: { a: { seen: { 'q:1': { status: 'wrong', attempts: 1, lastAt: 5 }, 'q:2': { status: 'wrong', attempts: 1, lastAt: 5 } }, updatedAt: 5 } } }
);
eq(merged.chapters.a.seen['q:1'].status, 'correct', 'merge: latest status wins');
eq(merged.chapters.a.seen['q:2'].status, 'wrong', 'merge: cloud-only question kept');

// --- Real catalog counts + part sums ---
const full = GROUP_D_2024_TESTS.filter((t) => t.category === 'full-mock');
const sectional = GROUP_D_2024_TESTS.filter((t) => t.category === 'sectional');
const parts = GROUP_D_2024_TESTS.filter((t) => t.category === 'chapter-wise');
eq([full.length, sectional.length, parts.length, GROUP_D_2024_TESTS.length], [101, 404, 218, 723], '101 full + 404 sectional + 218 parts = 723');
const byChapter = new Map();
for (const t of parts) {
  if (!byChapter.has(t.chapterSlug)) byChapter.set(t.chapterSlug, []);
  byChapter.get(t.chapterSlug).push(t);
}
eq(byChapter.size, 34, '34 chapters');
let poolTotal = 0;
for (const [slug, list] of byChapter) {
  list.sort((a, b) => a.chapterPartNo - b.chapterPartNo);
  const poolFile = JSON.parse(fs.readFileSync(path.join(ROOT, 'src/data/groupd/chapters2024', `${slug}.json`), 'utf8'));
  poolTotal += poolFile.length;
  eq(list.reduce((s, t) => s + t.totalQuestions, 0), poolFile.length, `${slug}: part sizes sum to pool`);
  eq(list[0].chapterTotalQuestions, poolFile.length, `${slug}: chapterTotalQuestions honest`);
  eq(list.length, Math.ceil(poolFile.length / 50), `${slug}: part count = ceil(pool/50)`);
  list.forEach((t, i) => {
    eq(t.chapterPartNo, i + 1, `${slug} part numbering`);
    eq(t.questionSource.slice, [i * 50, i * 50 + t.totalQuestions], `${t.id} slice contiguous, no duplication`);
    ok(t.totalQuestions <= 50, `${t.id} <= 50Q`);
  });
}
eq(poolTotal, 9977, 'chapter pools total 9,977 deduped Q');

// --- Access gates ---
eq(parts.filter((t) => t.chapterPartNo === 1).length, 34, '34 Part 1 tests');
ok(parts.filter((t) => t.chapterPartNo === 1).every(isGuestDemoTest), 'every Part 1 guest-free');
ok(parts.filter((t) => t.chapterPartNo > 1).every((t) => !isGuestDemoTest(t) && !isLoginFreeTest(t)), 'Parts 2+ Pass Pro');
const continueProbe = buildContinuePracticeTest(
  { chapterSlug: 'maths-algebra-equations', chapter: 'Algebra and Equations', chapterTotalQuestions: 253, sections: ['Mathematics'] },
  makePool(253), emptyMasteryState(), { rng }
);
eq(isGuestDemoTest(continueProbe), false, 'Continue Practice not guest');
eq(isLoginFreeTest(continueProbe), false, 'Continue Practice not login-free -> Pass Pro');
eq(continueProbe.questions.length, 25, 'Continue test object 25Q');
eq(continueProbe.isCustomTopicQuiz, true, 'Continue excluded from leaderboard flow (personal set)');
ok(parts.every((t) => !t.isCustomTopicQuiz), 'Part tests stay leaderboard tests');
// Shift access unchanged
eq(GROUP_D_2024_TESTS.filter(isGuestDemoTest).length, 5 + 34, 'guest = Set1 full+4 sectional + 34 chapter Part 1');
eq(GROUP_D_2024_TESTS.filter(isLoginFreeTest).length, 10, 'login = Sets 2-3 full+sectionals');
ok(isGuestDemoTest(full.find((t) => t.groupDShiftNo === 1)), 'shift1 guest');
ok(!isGuestDemoTest(full.find((t) => t.groupDShiftNo === 10)), 'shift10 not guest (substring trap)');

// Bilingual correct position preserved through smart set (real chapter pool)
const realPool = JSON.parse(fs.readFileSync(path.join(ROOT, 'src/data/groupd/chapters2024/maths-algebra-equations.json'), 'utf8'));
const realTest = buildContinuePracticeTest(
  { chapterSlug: 'maths-algebra-equations', chapter: 'Algebra and Equations', chapterTotalQuestions: realPool.length, sections: ['Mathematics'] },
  realPool, emptyMasteryState(), { rng }
);
for (const q of realTest.questions) {
  const orig = realPool.find((p) => p.id === q.originalId);
  eq(q.correctIndex, orig.correctIndex, 'correctIndex unchanged');
  eq(q.correctIndexHi, orig.correctIndexHi, 'correctIndexHi unchanged');
  eq(q.options, orig.options, 'options order unchanged (EN/HI same A-D order)');
}

console.log(`chapter mastery: ${checks} checks passed`);
