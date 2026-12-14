/**
 * Chapter Mastery for RRB Group D 2024 chapter-wise practice.
 *
 * Mastery formula (honest, no fake numbers):
 *   attempted  = distinct chapter questions answered (latest status
 *                correct or wrong; skipped does not count as attempted)
 *   accuracy   = correct / attempted            (0 when attempted = 0)
 *   coverage   = attempted / total chapter questions
 *   mastery %  = round(100 x coverage x accuracy)
 *              = round(100 x correct / total)
 * i.e. the share of the whole chapter the student currently answers
 * correctly. 0 attempted = 0% mastery. Re-answering a wrong question
 * correctly in revision raises mastery; answering a correct one wrong
 * lowers it (latest status per question wins).
 *
 * Continue Practice smart set (25 Q):
 *   - unseen questions first (shuffled), with up to 20% of the set
 *     (5 of 25) reserved for previously-wrong questions as revision,
 *     oldest-wrong first;
 *   - no repeats inside a set, and no repeats across sets until the
 *     unseen pool is exhausted (seen state persists per question);
 *   - once every question has been seen, sets become revision rounds:
 *     wrong first, then skipped, then correct (oldest first), and the
 *     chapter shows a "Chapter complete" state.
 *
 * Progress persists in localStorage for guests and syncs for logged-in
 * students through the existing user_study_state cloud sync
 * (streak_json.chapterMastery2024, merged per question by lastAt).
 */

export const CHAPTER_MASTERY_KEY = 'railwayprep_groupd2024_chapter_mastery_v1';
export const CONTINUE_PRACTICE_SIZE = 25;
export const WRONG_MIX_RATIO = 0.2;

export function emptyMasteryState() {
  return { version: 1, chapters: {} };
}

function normalizeState(raw) {
  if (!raw || typeof raw !== 'object' || typeof raw.chapters !== 'object' || !raw.chapters) {
    return emptyMasteryState();
  }
  return { version: 1, chapters: raw.chapters };
}

export function loadChapterMastery(storage) {
  try {
    const store = storage || (typeof localStorage !== 'undefined' ? localStorage : null);
    if (!store) return emptyMasteryState();
    const raw = store.getItem(CHAPTER_MASTERY_KEY);
    return raw ? normalizeState(JSON.parse(raw)) : emptyMasteryState();
  } catch {
    return emptyMasteryState();
  }
}

export function saveChapterMastery(state, storage) {
  try {
    const store = storage || (typeof localStorage !== 'undefined' ? localStorage : null);
    if (!store) return false;
    store.setItem(CHAPTER_MASTERY_KEY, JSON.stringify(normalizeState(state)));
    return true;
  } catch {
    return false;
  }
}

/** Stable per-chapter question key: chapter-pool id (originalId after slice reindex). */
export function masteryKeyOf(question) {
  if (!question) return null;
  if (question.masteryKey) return String(question.masteryKey);
  const id = question.originalId ?? question.id;
  return id == null ? null : `q:${id}`;
}

export function getChapterState(state, slug) {
  return state?.chapters?.[slug] || { seen: {}, updatedAt: 0 };
}

export function computeChapterStats(totalQuestions, chapterState) {
  const total = Math.max(0, Number(totalQuestions) || 0);
  const seen = chapterState?.seen || {};
  let correct = 0;
  let wrong = 0;
  let skipped = 0;
  for (const entry of Object.values(seen)) {
    if (entry?.status === 'correct') correct += 1;
    else if (entry?.status === 'wrong') wrong += 1;
    else if (entry?.status === 'skipped') skipped += 1;
  }
  const attempted = correct + wrong;
  const seenCount = attempted + skipped;
  const accuracy = attempted > 0 ? correct / attempted : 0;
  const coverage = total > 0 ? attempted / total : 0;
  const masteryPct = total > 0 ? Math.round((correct / total) * 100) : 0;
  return {
    total,
    attempted,
    correct,
    wrong,
    skipped,
    seen: seenCount,
    unseen: Math.max(0, total - seenCount),
    accuracyPct: Math.round(accuracy * 100),
    coveragePct: Math.round(coverage * 100),
    masteryPct,
    isComplete: total > 0 && seenCount >= total,
  };
}

function shuffle(list, rng) {
  const arr = [...list];
  for (let i = arr.length - 1; i > 0; i -= 1) {
    const j = Math.floor(rng() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

/**
 * Build one Continue Practice set from the chapter pool.
 * Returns { questions, mode, unseenBefore, wrongIncluded } where mode is
 * 'new' (only unseen), 'mixed' (unseen + wrong revision) or 'revision'
 * (pool exhausted: wrong -> skipped -> correct, oldest first).
 */
export function buildSmartSet(pool, chapterState, { size = CONTINUE_PRACTICE_SIZE, rng = Math.random } = {}) {
  const questions = Array.isArray(pool) ? pool : [];
  const seen = chapterState?.seen || {};
  const unseen = [];
  const wrong = [];
  const skipped = [];
  const correct = [];
  for (const q of questions) {
    const entry = seen[masteryKeyOf(q)];
    if (!entry) unseen.push(q);
    else if (entry.status === 'wrong') wrong.push(q);
    else if (entry.status === 'skipped') skipped.push(q);
    else correct.push(q);
  }
  const byOldest = (a, b) =>
    Number(seen[masteryKeyOf(a)]?.lastAt || 0) - Number(seen[masteryKeyOf(b)]?.lastAt || 0);
  wrong.sort(byOldest);
  skipped.sort(byOldest);
  correct.sort(byOldest);

  const target = Math.min(size, questions.length);
  let picked;
  let mode;
  if (unseen.length === 0) {
    mode = 'revision';
    picked = [...wrong, ...skipped, ...correct].slice(0, target);
  } else {
    const wrongSlots = Math.min(wrong.length, Math.floor(target * WRONG_MIX_RATIO), Math.max(0, target - 1));
    const unseenSlots = Math.min(unseen.length, target - wrongSlots);
    picked = [...shuffle(unseen, rng).slice(0, unseenSlots), ...wrong.slice(0, wrongSlots)];
    // Top up (small unseen tail / no wrong yet) without repeats:
    // remaining unseen, then wrong, then skipped, then correct.
    if (picked.length < target) {
      const used = new Set(picked.map(masteryKeyOf));
      for (const q of [...unseen, ...wrong, ...skipped, ...correct]) {
        if (picked.length >= target) break;
        if (!used.has(masteryKeyOf(q))) {
          picked.push(q);
          used.add(masteryKeyOf(q));
        }
      }
    }
    mode = picked.some((q) => seen[masteryKeyOf(q)]?.status === 'wrong') ? 'mixed' : 'new';
    picked = shuffle(picked, rng);
  }
  return {
    questions: picked,
    mode,
    unseenBefore: unseen.length,
    wrongIncluded: picked.filter((q) => seen[masteryKeyOf(q)]?.status === 'wrong').length,
  };
}

/**
 * Record a submitted set (Continue Practice or a Part Test) into state.
 * `answers` is keyed by the test-local question id, as in CBTMockTestModal.
 * Returns a new state object (input is not mutated).
 */
export function recordChapterAttempt(state, slug, questions, answers, now = Date.now()) {
  const next = normalizeState(JSON.parse(JSON.stringify(state || emptyMasteryState())));
  const chapter = next.chapters[slug] || { seen: {}, updatedAt: 0 };
  for (const q of questions || []) {
    const key = masteryKeyOf(q);
    if (!key) continue;
    const userAns = answers ? answers[q.id] : undefined;
    const status = userAns === undefined ? 'skipped' : userAns === q.correctIndex ? 'correct' : 'wrong';
    const prev = chapter.seen[key];
    chapter.seen[key] = {
      status,
      attempts: Number(prev?.attempts || 0) + 1,
      lastAt: now,
    };
  }
  chapter.updatedAt = now;
  next.chapters[slug] = chapter;
  return next;
}

/** Per-question latest-wins merge for cloud sync (guest + logged-in). */
export function mergeChapterMastery(localRaw, cloudRaw) {
  const local = normalizeState(localRaw);
  const cloud = normalizeState(cloudRaw);
  const merged = emptyMasteryState();
  const slugs = new Set([...Object.keys(cloud.chapters), ...Object.keys(local.chapters)]);
  for (const slug of slugs) {
    const seen = {};
    const keys = new Set([
      ...Object.keys(cloud.chapters[slug]?.seen || {}),
      ...Object.keys(local.chapters[slug]?.seen || {}),
    ]);
    for (const key of keys) {
      const l = local.chapters[slug]?.seen?.[key];
      const c = cloud.chapters[slug]?.seen?.[key];
      if (!l) seen[key] = c;
      else if (!c) seen[key] = l;
      else {
        const winner = Number(l.lastAt || 0) >= Number(c.lastAt || 0) ? l : c;
        seen[key] = { ...winner, attempts: Math.max(Number(l.attempts || 0), Number(c.attempts || 0)) };
      }
    }
    merged.chapters[slug] = {
      seen,
      updatedAt: Math.max(
        Number(local.chapters[slug]?.updatedAt || 0),
        Number(cloud.chapters[slug]?.updatedAt || 0)
      ),
    };
  }
  return merged;
}

/**
 * Continue Practice test object for the existing CBT modal/result flow.
 * Personal/adaptive set: isCustomTopicQuiz + adaptive_ id keeps it out of
 * the per-test leaderboard and cloud test_attempts (like AI Personal Mock
 * personal sets), while Part Tests stay leaderboard tests. Access is Pass
 * Pro via testAccess (category chapter-wise, no part number).
 */
export function buildContinuePracticeTest(chapter, pool, state, options = {}) {
  const slug = chapter.chapterSlug;
  const chapterState = getChapterState(state, slug);
  const smart = buildSmartSet(pool, chapterState, options);
  const questions = smart.questions.map((q, idx) => ({
    ...q,
    id: idx + 1,
    shiftQuestionNo: idx + 1,
    originalId: q.originalId ?? q.id,
    masteryKey: masteryKeyOf(q),
  }));
  const stats = computeChapterStats(chapter.chapterTotalQuestions || pool.length, chapterState);
  return {
    id: `adaptive_groupd2024_${slug}_continue`,
    examYear: 'groupd-2024',
    examCycle: '2024',
    cen: 'CEN 08/2024',
    stage: 'Level-1',
    category: 'chapter-wise',
    chapter: chapter.chapter,
    chapterSlug: slug,
    chapterTotalQuestions: chapter.chapterTotalQuestions || pool.length,
    isContinuePractice: true,
    isCustomTopicQuiz: true,
    title: `RRB Group D 2024: ${chapter.chapter} — Continue Practice`,
    titleHi: `आरआरबी ग्रुप डी 2024: ${chapter.chapterHi || chapter.chapter} — अभ्यास जारी रखें`,
    subTitle: `${questions.length} Qs • ${questions.length} Mins • Smart set: unseen first + wrong-question revision`,
    exam: 'RRB Group D 2024 Level-1',
    badge: smart.mode === 'revision' ? 'Chapter Revision Round (PRO)' : 'Continue Practice (PRO)',
    badgeColor: 'blue',
    isFreeDemo: false,
    shiftName: 'Chapter Mastery',
    durationMinutes: Math.max(5, questions.length),
    totalQuestions: questions.length,
    maxMarks: questions.length,
    positiveMarks: 1.0,
    negativeMarks: 0.33,
    sections: [chapter.sections?.[0] || chapter.section].filter(Boolean),
    sectionDistribution: { [chapter.sections?.[0] || chapter.section]: questions.length },
    sectionSummary: `Mastery ${stats.masteryPct}% • ${stats.unseen} unseen questions left in this chapter`,
    questions,
    smartSetMode: smart.mode,
    unseenBefore: smart.unseenBefore,
  };
}
