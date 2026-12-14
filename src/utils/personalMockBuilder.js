/**
 * AI Personal Mock — smart selection from the student's own performance.
 *
 * Reads local topic accuracy (mock stats + PYQ attempts + mistake notebook),
 * then builds a timed CBT mock weighted toward weak chapters/subjects with
 * an unseen-question bonus. Students with no history get a balanced
 * Diagnostic Mock across Maths / Reasoning / General Awareness / Science,
 * which seeds the topic stats their next personal mock is built from.
 *
 * Honest by design: this is rule-based smart selection over official PYQs
 * from shifts the student can already open — no fabricated questions, no
 * locked content, free for everyone, no login required.
 */

import { classifyQuestionTaxonomy } from './pyqTaxonomy.js';
import { buildCustomTopicQuiz } from './pyqHelper.js';
import { loadTestQuestions } from '../data/testQuestionLoader.js';
import { readTopicStats, analyzeWeakTopics } from './topicPerformance.js';
import { loadPyqProgress } from './pyqProgress.js';

export const PERSONAL_MOCK_SIZES = [10, 25, 50];
const MISTAKE_STORAGE_KEY = 'railwayprep_mistake_notebook';
const MIN_HISTORY_ANSWERED = 5;
const MAX_SHIFTS_TO_LOAD = 16;

/** Map any subject label (taxonomy / topic-stats / section) to one bucket. */
function subjectBucket(raw = '') {
  const s = String(raw || '').toLowerCase();
  if (s.includes('engineering') || s.includes('bse') || s.includes('trade') || s.startsWith('part b')) return 'bse';
  if (s.includes('science') || s.includes('physics') || s.includes('chem') || s.includes('bio')) return 'science';
  if (s.includes('math') || s.includes('quant') || s.includes('arith')) return 'math';
  if (s.includes('reason') || s.includes('intel')) return 'reasoning';
  if (s.includes('awareness') || s.includes('gk') || s.includes('current') || s === 'ga') return 'ga';
  return s;
}

function normalizeText(raw = '') {
  return String(raw || '').toLowerCase().replace(/[^a-z0-9\u0900-\u097f]+/g, ' ').trim();
}

function promptKey(q) {
  const text = q?.question?.en || q?.question?.hi || (typeof q?.question === 'string' ? q.question : '');
  return normalizeText(text).slice(0, 160);
}

function readMistakes() {
  try {
    const parsed = JSON.parse(localStorage.getItem(MISTAKE_STORAGE_KEY) || '[]');
    return Array.isArray(parsed) ? parsed.filter((m) => m && !String(m.id || '').startsWith('sample_')) : [];
  } catch {
    return [];
  }
}

/**
 * Current personal-mock profile from on-device study history.
 * Returns { hasHistory, weakTopics, subjectStats, totalAnswered, mode, ... }
 * where mode is 'personal' once enough questions have been answered,
 * otherwise 'diagnostic'.
 */
export function getPersonalMockProfile() {
  const topicStats = readTopicStats();
  const mistakes = readMistakes();
  const pyqProgress = loadPyqProgress();
  const analysis = analyzeWeakTopics({ topicStats, mistakes, pyqProgress });

  const subjectAnswered = (analysis.subjectStats || []).reduce((sum, s) => sum + Number(s.total || 0), 0);
  const pyqAttempted = Object.keys(pyqProgress.attempts || {}).length;
  // PYQ attempts with metadata are already inside subjectAnswered; take the
  // larger figure so metadata-less attempts still count toward history.
  const totalAnswered = Math.max(subjectAnswered, pyqAttempted);
  const hasHistory = totalAnswered >= MIN_HISTORY_ANSWERED;

  return {
    hasHistory,
    weakTopics: analysis.weakTopics || [],
    strongTopics: analysis.strongTopics || [],
    subjectStats: analysis.subjectStats || [],
    totalAnswered,
    mistakeCount: mistakes.length,
    pyqAttempted,
    mode: hasHistory ? 'personal' : 'diagnostic',
  };
}

/** Balanced shift pick across examYear buckets (same pattern as weakTopicQuizBuilder). */
function pickBalancedShifts(accessibleTests, limit = MAX_SHIFTS_TO_LOAD) {
  const bucketMap = new Map();
  accessibleTests.forEach((t) => {
    const key = t.examYear || (t.stage?.includes('CBT-2') ? 'cbt2' : 'alp-2026');
    if (!bucketMap.has(key)) bucketMap.set(key, []);
    bucketMap.get(key).push(t);
  });
  // NTPC / Group D first so General Awareness is well represented alongside
  // Maths, Reasoning and Science in every mode.
  const preferredOrder = ['ntpc-grad-2025', 'ntpc-grad-2024', 'ntpc-ug-2024', 'groupd-2025', 'alp-2026-cbt1', 'alp-2025-cbt1', 'alp-2025-cbt2'];
  const bucketKeys = [...new Set([...preferredOrder.filter((k) => bucketMap.has(k)), ...bucketMap.keys()])];

  const picked = [];
  let roundIdx = 0;
  while (picked.length < limit) {
    let addedInRound = false;
    for (const key of bucketKeys) {
      const list = bucketMap.get(key);
      if (roundIdx < list.length) {
        picked.push(list[roundIdx]);
        addedInRound = true;
        if (picked.length >= limit) break;
      }
    }
    if (!addedInRound) break;
    roundIdx += 1;
  }
  return picked;
}

function chapterMatchesTopic(q, weakTopic) {
  const topic = normalizeText(weakTopic?.topic);
  if (!topic) return false;
  const chapter = normalizeText(q._chapter);
  const taxTopic = normalizeText(q._topic);
  if (chapter && (chapter === topic || chapter.includes(topic) || topic.includes(chapter))) return true;
  if (taxTopic && taxTopic === topic) return true;
  return false;
}

/**
 * Score one classified question for personal mode.
 * Weak-chapter match >> weak-subject match > unseen bonus > jitter.
 */
function scorePersonalQuestion(q, { weakTopics, subjectStats, seenUids, seenPrompts }) {
  let score = Math.random() * 4; // jitter so repeat mocks vary
  const qBucket = subjectBucket(q._subject || q.section);

  weakTopics.forEach((weak, idx) => {
    const weakness = Math.max(0, 100 - Number(weak.accuracy ?? 50)) / 100; // 0..1
    const rankBoost = 1 - idx * 0.08; // earlier (worse) topics weigh more
    if (chapterMatchesTopic(q, weak)) {
      score += (60 + weakness * 40) * rankBoost;
    } else if (qBucket && qBucket === subjectBucket(weak.subject)) {
      score += (18 + weakness * 14) * rankBoost;
    }
  });

  // Subject-level weakness also counts (covers strong students with no weak
  // chapter, and reinforces the weakest subjects overall).
  const subjectStat = (subjectStats || []).find((s) => subjectBucket(s.subject) === qBucket);
  if (subjectStat && Number(subjectStat.total || 0) > 0) {
    score += Math.max(0, 75 - Number(subjectStat.accuracy || 0)) * 0.25;
  }

  const unseen = !seenUids.has(q._uid) && !seenPrompts.has(promptKey(q));
  if (unseen) score += 12;
  return { score, unseen };
}

/** Greedy pick by score with a per-chapter cap; cap relaxes if pool runs dry. */
function pickWithChapterCap(scored, size) {
  const sorted = [...scored].sort((a, b) => b.score - a.score);
  const cap = Math.max(2, Math.ceil(size * 0.4));
  const chapterCounts = new Map();
  const picked = [];
  const deferred = [];

  for (const item of sorted) {
    if (picked.length >= size) break;
    const chapterKey = `${subjectBucket(item.q._subject)}::${normalizeText(item.q._chapter)}`;
    if ((chapterCounts.get(chapterKey) || 0) >= cap) {
      deferred.push(item);
      continue;
    }
    chapterCounts.set(chapterKey, (chapterCounts.get(chapterKey) || 0) + 1);
    picked.push(item);
  }
  for (const item of deferred) {
    if (picked.length >= size) break;
    picked.push(item);
  }
  return picked;
}

/** Diagnostic pick: roughly equal Maths / Reasoning / GA / Science. */
function pickDiagnostic(scored, size) {
  const buckets = ['math', 'reasoning', 'ga', 'science'];
  const byBucket = new Map(buckets.map((b) => [b, []]));
  const others = [];
  [...scored]
    .sort((a, b) => b.score - a.score)
    .forEach((item) => {
      const bucket = subjectBucket(item.q._subject || item.q.section);
      if (byBucket.has(bucket)) byBucket.get(bucket).push(item);
      else others.push(item);
    });

  const cap = Math.max(2, Math.ceil(size * 0.4));
  const chapterCounts = new Map();
  const picked = [];
  const tryPick = (item) => {
    const chapterKey = `${subjectBucket(item.q._subject)}::${normalizeText(item.q._chapter)}`;
    if ((chapterCounts.get(chapterKey) || 0) >= cap) return false;
    chapterCounts.set(chapterKey, (chapterCounts.get(chapterKey) || 0) + 1);
    picked.push(item);
    return true;
  };

  // Round-robin across the four subjects until the mock is full.
  let progressed = true;
  while (picked.length < size && progressed) {
    progressed = false;
    for (const bucket of buckets) {
      if (picked.length >= size) break;
      const list = byBucket.get(bucket);
      while (list.length > 0) {
        const item = list.shift();
        if (tryPick(item)) {
          progressed = true;
          break;
        }
        others.push(item); // chapter-capped for now; usable as filler later
      }
    }
  }
  // Fill any shortfall (e.g. a subject missing from open shifts) from the rest.
  const filler = [...buckets.flatMap((b) => byBucket.get(b)), ...others].sort((a, b) => b.score - a.score);
  for (const item of filler) {
    if (picked.length >= size) break;
    if (!picked.includes(item)) picked.push(item);
  }
  return picked.slice(0, size);
}

/**
 * Build an AI Personal Mock (or Diagnostic Mock) test object ready for
 * CBTMockTestModal. Returns null when the open question pool is too small.
 */
export async function buildPersonalMock({ railwayTests = [], getTestAccess, size = 25, profile } = {}) {
  const safeSize = PERSONAL_MOCK_SIZES.includes(Number(size)) ? Number(size) : 25;
  const effectiveProfile = profile && typeof profile === 'object' ? profile : getPersonalMockProfile();
  const mode = effectiveProfile.mode === 'personal' ? 'personal' : 'diagnostic';
  const weakTopics = Array.isArray(effectiveProfile.weakTopics) ? effectiveProfile.weakTopics : [];
  const subjectStats = Array.isArray(effectiveProfile.subjectStats) ? effectiveProfile.subjectStats : [];

  const accessibleTests = (Array.isArray(railwayTests) ? railwayTests : []).filter((t) => {
    if (!t || t.category === 'sectional') return false;
    return getTestAccess ? getTestAccess(t) === 'open' : Boolean(t.isFreeDemo);
  });
  if (accessibleTests.length === 0) return null;

  const shifts = pickBalancedShifts(accessibleTests);
  const loadedChunks = await Promise.all(
    shifts.map(async (test) => {
      try {
        const qs = await loadTestQuestions(test);
        return (qs || []).map((q, idx) => {
          const tax = classifyQuestionTaxonomy(q);
          return {
            ...q,
            _uid: `${test.id}_${q.id || idx}`,
            _subject: tax.subject,
            _chapter: tax.chapter,
            _topic: tax.topic,
          };
        });
      } catch {
        return [];
      }
    })
  );

  // Dedupe by prompt text across shifts.
  const seenPromptKeys = new Set();
  const pool = loadedChunks.flat().filter((q) => {
    const key = promptKey(q);
    if (!key || seenPromptKeys.has(key)) return false;
    seenPromptKeys.add(key);
    return true;
  });
  if (pool.length < Math.min(safeSize, 10)) return null;

  const pyqProgress = loadPyqProgress();
  const mistakes = readMistakes();
  const seenUids = new Set([
    ...Object.keys(pyqProgress.attempts || {}),
    ...mistakes.map((m) => String(m.id || '')).filter(Boolean),
  ]);
  const seenPrompts = new Set(mistakes.map((m) => promptKey(m)).filter(Boolean));

  const scored = pool.map((q) => {
    if (mode === 'diagnostic') {
      const unseen = !seenUids.has(q._uid) && !seenPrompts.has(promptKey(q));
      return { q, unseen, score: (unseen ? 12 : 0) + Math.random() * 4 };
    }
    const { score, unseen } = scorePersonalQuestion(q, { weakTopics, subjectStats, seenUids, seenPrompts });
    return { q, score, unseen };
  });

  const picked = mode === 'diagnostic' ? pickDiagnostic(scored, safeSize) : pickWithChapterCap(scored, safeSize);
  if (picked.length < Math.min(safeSize, 10)) return null;

  const selected = picked.map((item) => item.q);
  const unseenCount = picked.filter((item) => item.unseen).length;
  const subjectMix = {};
  selected.forEach((q) => {
    const subject = q._subject || q.section || 'General';
    subjectMix[subject] = (subjectMix[subject] || 0) + 1;
  });

  const count = selected.length;
  const isDiagnostic = mode === 'diagnostic';
  // buildCustomTopicQuiz shuffles + reindexes (ids 1..n) while preserving
  // _subject/_chapter/_topic/_uid on each question for result analysis.
  const baseQuiz = buildCustomTopicQuiz({
    examLabel: 'RRB Mixed',
    subjectLabel: isDiagnostic ? 'Diagnostic Mix' : 'Weak-Topic Focus',
    chapterLabel: isDiagnostic ? 'Diagnostic Mock' : 'AI Personal Mock',
    topicLabel: isDiagnostic ? 'Diagnostic Mock' : 'AI Personal Mock',
    questions: selected,
    maxQuestions: count,
  });

  return {
    ...baseQuiz,
    id: `personal_${Date.now()}`,
    isPersonalMock: true,
    isCustomTopicQuiz: true,
    isStableTopicQuiz: false,
    isFreeDemo: true,
    title: isDiagnostic ? `Diagnostic Mock (${count} Qs)` : `AI Personal Mock (${count} Qs)`,
    subTitle: isDiagnostic
      ? 'Balanced diagnostic • your next mock will target weak topics'
      : 'Smart selection from your weak topics • +1 / -1/3 marking',
    badge: isDiagnostic ? 'Diagnostic Mock' : 'AI Personal Mock',
    badgeColor: 'amber',
    exam: 'RRB Mixed',
    stage: isDiagnostic ? 'Diagnostic Mock' : 'AI Personal Mock',
    shiftDate: 'Personalised PYQ Mock',
    durationMinutes: Math.max(10, Math.round(count * 0.9)),
    totalQuestions: count,
    totalMarks: count,
    maxMarks: count,
    positiveMarks: 1.0,
    negativeMarks: 0.33,
    personalMockMeta: {
      mode,
      size: count,
      weakTopics: weakTopics.map((w) => ({
        subject: w.subject,
        topic: w.topic,
        accuracy: Number(w.accuracy || 0),
        total: Number(w.total || 0),
      })),
      subjectMix,
      unseenCount,
      generatedAt: Date.now(),
    },
  };
}

/**
 * Per-weak-topic improvement rows for the result screen: accuracy before
 * this mock vs accuracy on that chapter inside this mock (attempted only).
 * Returns [{ subject, topic, beforeAccuracy, beforeTotal, attempted,
 *            correct, currentAccuracy|null, delta|null }]
 */
export function computePersonalMockImprovement(meta, questions = [], answers = {}) {
  const weakTopics = Array.isArray(meta?.weakTopics) ? meta.weakTopics : [];
  const safeQuestions = Array.isArray(questions) ? questions : [];

  return weakTopics.map((weak) => {
    const chapterQuestions = safeQuestions.filter((q) => chapterMatchesTopic(q, weak));
    const attemptedQuestions = chapterQuestions.filter((q) => answers?.[q.id] !== undefined);
    const correct = attemptedQuestions.filter((q) => answers[q.id] === q.correctIndex).length;
    const attempted = attemptedQuestions.length;
    const currentAccuracy = attempted > 0 ? Math.round((correct / attempted) * 100) : null;
    const beforeAccuracy = Number(weak.accuracy || 0);
    return {
      subject: weak.subject,
      topic: weak.topic,
      beforeAccuracy,
      beforeTotal: Number(weak.total || 0),
      inMock: chapterQuestions.length,
      attempted,
      correct,
      currentAccuracy,
      delta: currentAccuracy === null ? null : currentAccuracy - beforeAccuracy,
    };
  });
}
