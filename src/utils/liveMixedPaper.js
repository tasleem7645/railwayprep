/**
 * Anti-Cheat Multi-Shift Live Test Mixer & Post-Window Result Lock Engine.
 *
 * 1) Never serves a single predictable PYQ shift in Daily Live Tests or Weekend
 *    Mega Mocks: deterministically blends balanced section quotas across 6–8
 *    distinct official shifts/tests per exam using a seeded PRNG keyed by liveTestId,
 *    strips all source shift/date metadata, and exposes spoiler-free live titles.
 * 2) Enforces Post-Window Unlock Lock (09:00 PM IST for Daily Live, Sun 23:59:59 IST
 *    for Weekend Mega): attempts, scores, solutions, paper review, and shift
 *    toppers remain sealed until the live window closes.
 */

import { isLivePortalTest } from './liveClockConfig.js';
export { isLivePortalTest };

const IST_OFFSET_MS = 5.5 * 3600 * 1000;
const DAY_MS = 86_400_000;

export function hashLiveSeed(str = '') {
  let h = 0x811c9dc5;
  const s = String(str || '');
  for (let i = 0; i < s.length; i += 1) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  return h >>> 0;
}

export function createSeededRng(seedStr) {
  let a = hashLiveSeed(seedStr) || 1;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function shuffleWithRng(arr, rng) {
  const out = [...arr];
  for (let i = out.length - 1; i > 0; i -= 1) {
    const j = Math.floor(rng() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

/**
 * Board separation (standing rule: SSC and Railway never mix).
 * The Daily/Subject/Weekend Live contests on the Railway homepage are
 * Railway-only. A test is SSC when its id/examYear is ssc-* or its exam
 * label says SSC (e.g. SSC JE must never enter the RRB JE rotation).
 * A future SSC Daily Live must opt in explicitly with board: 'ssc' and
 * its own live ids/leaderboard — it must not reuse the Railway pools.
 */
export function isSscTest(test) {
  if (!test) return false;
  return (
    /^ssc-/i.test(String(test.id || '')) ||
    /^ssc-/i.test(String(test.examYear || '')) ||
    /\bSSC\b/.test(String(test.exam || ''))
  );
}

export function isRailwayTest(test) {
  return Boolean(test) && !isSscTest(test);
}

export function testMatchesLiveBoard(test, board = 'railway') {
  return board === 'ssc' ? isSscTest(test) : isRailwayTest(test);
}

export function hasAnyQuestionSource(test) {
  if (!test?.questionSource) return false;
  if (typeof test.questionSource.file === 'string' && test.questionSource.file) return true;
  if (Array.isArray(test.questionSource.files) && test.questionSource.files.length > 0) return true;
  return false;
}

/**
 * Exact UTC unlock epoch (ms) for a Daily Live or Weekend Mega Live ID.
 * Returns null if the test ID is not a time-locked live competition ID.
 */
export function getLiveUnlockMsForId(testId, explicitUnlocksAtMs = null) {
  if (Number.isFinite(Number(explicitUnlocksAtMs)) && Number(explicitUnlocksAtMs) > 0) {
    return Number(explicitUnlocksAtMs);
  }
  const id = String(testId || '').trim();
  if (!id || id.startsWith('live_practice_')) return null;

  const compactDailyMatch = id.match(/^live_(daily|subject)_(\d{4})(\d{2})(\d{2})$/);
  if (compactDailyMatch) {
    const y = Number(compactDailyMatch[2]);
    const m = Number(compactDailyMatch[3]);
    const d = Number(compactDailyMatch[4]);
    // Unlocks at 21:00:00 IST (9:00 PM IST)
    return Date.UTC(y, m - 1, d, 21, 0, 0) - IST_OFFSET_MS;
  }

  const dailyMatch = id.match(/^live_(\d{4})-(\d{2})-(\d{2})_(full|subj)$/);
  if (dailyMatch) {
    const y = Number(dailyMatch[1]);
    const m = Number(dailyMatch[2]);
    const d = Number(dailyMatch[3]);
    // Unlocks at 21:00:00 IST (9:00 PM IST)
    return Date.UTC(y, m - 1, d, 21, 0, 0) - IST_OFFSET_MS;
  }

  const megaMatch = id.match(/^live_mega_(\d{4})_w(\d{2})$/);
  if (megaMatch) {
    const isoYear = Number(megaMatch[1]);
    const isoWeek = Number(megaMatch[2]);
    // ISO week 1 always contains Jan 4
    const jan4Utc = Date.UTC(isoYear, 0, 4, 0, 0, 0);
    const jan4Dow = new Date(jan4Utc).getUTCDay() || 7; // 1=Mon..7=Sun
    const week1MonIstMidnightMs = jan4Utc - (jan4Dow - 1) * DAY_MS;
    const targetMonIstMidnightMs = week1MonIstMidnightMs + (isoWeek - 1) * 7 * DAY_MS;
    // Unlocks Sunday 23:59:59.999 IST == Monday 00:00:00 IST minus 1 ms
    return targetMonIstMidnightMs + 7 * DAY_MS - IST_OFFSET_MS - 1;
  }

  return null;
}

/**
 * Determine whether a test / result / historical attempt has its scorecard, rank,
 * and paper view locked while the All-India Live competition window is active.
 */
export function getLiveLockState(testOrAttempt, nowMs = Date.now()) {
  const id = testOrAttempt?.id || testOrAttempt?.test_id || '';
  if (testOrAttempt?.isPractice || String(id).startsWith('live_practice_')) {
    return { isLiveEvent: false, locked: false, unlocksAtMs: null, remainingMs: 0, unlockLabel: '' };
  }
  const unlocksAtMs = getLiveUnlockMsForId(
    id,
    testOrAttempt?.liveUnlocksAtMs || testOrAttempt?.live_unlocks_at_ms || null
  );
  if (!unlocksAtMs) {
    return { isLiveEvent: false, locked: false, unlocksAtMs: null, remainingMs: 0, unlockLabel: '' };
  }
  const remainingMs = Math.max(0, unlocksAtMs - nowMs);
  const locked = remainingMs > 0;
  return {
    isLiveEvent: true,
    locked,
    unlocksAtMs,
    remainingMs,
    unlockLabel: formatLiveUnlockLabel(unlocksAtMs, nowMs),
  };
}

export function isLiveResultLocked(testOrAttempt, nowMs = Date.now()) {
  return getLiveLockState(testOrAttempt, nowMs).locked;
}

export function formatLiveUnlockLabel(unlocksAtMs, nowMs = Date.now()) {
  if (!unlocksAtMs) return '';
  const istUnlock = new Date(unlocksAtMs + IST_OFFSET_MS);
  const istNow = new Date(nowMs + IST_OFFSET_MS);
  const sameDay =
    istUnlock.getUTCFullYear() === istNow.getUTCFullYear() &&
    istUnlock.getUTCMonth() === istNow.getUTCMonth() &&
    istUnlock.getUTCDate() === istNow.getUTCDate();
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const hh24 = istUnlock.getUTCHours();
  const mm = String(istUnlock.getUTCMinutes()).padStart(2, '0');
  const ampm = hh24 >= 12 ? 'PM' : 'AM';
  const hh12 = hh24 % 12 || 12;
  if (sameDay) return `Today, ${hh12}:${mm} ${ampm} IST`;
  return `${istUnlock.getUTCDate()} ${months[istUnlock.getUTCMonth()]}, ${hh12}:${mm} ${ampm} IST`;
}

export function formatLockCountdown(ms) {
  const totalSec = Math.max(0, Math.floor(ms / 1000));
  const h = Math.floor(totalSec / 3600);
  const m = Math.floor((totalSec % 3600) / 60);
  const s = totalSec % 60;
  if (h >= 24) {
    const d = Math.floor(h / 24);
    const remH = h % 24;
    return `${d}d ${String(remH).padStart(2, '0')}h ${String(m).padStart(2, '0')}m`;
  }
  return `${String(h).padStart(2, '0')}h ${String(m).padStart(2, '0')}m ${String(s).padStart(2, '0')}s`;
}

function normalizeSectionBucket(sec = '') {
  const s = String(sec || '').trim().toLowerCase();
  if (!s) return 'General';
  if (s.includes('math') || s.includes('arith') || s.includes('quant')) return 'Mathematics';
  if (s.includes('reason') || s.includes('intelligence')) return 'General Intelligence & Reasoning';
  if (s.includes('basic science') || s.includes('engineering')) return 'Basic Science & Engineering';
  if (s.includes('computer')) return 'Basics of Computers';
  if (s.includes('science')) return 'General Science';
  if (s.includes('awareness') || s.includes('current') || s === 'ga' || s === 'gk') return 'General Awareness';
  return String(sec || 'General').trim();
}

function questionStemKey(q) {
  const en = typeof q?.question === 'object' ? q.question?.en || q.question?.hi || '' : q?.question || '';
  const stem = String(en).trim().toLowerCase().replace(/[^a-z0-9\u0900-\u097f]+/g, ' ').slice(0, 140);
  const opt = Array.isArray(q?.options?.en) ? q.options.en.join('|').toLowerCase().slice(0, 80) : '';
  return `${stem}::${opt}`;
}

function stripQuestionShiftSpoilers(q, idx, sectionOverride = null) {
  const clean = {
    ...q,
    id: idx + 1,
    shiftQuestionNo: idx + 1,
    originalId: undefined,
    section: sectionOverride || q.section || 'General',
    _mixedLive: true,
  };
  delete clean.shiftName;
  delete clean.shiftDate;
  delete clean.shiftTime;
  delete clean.heldIn;
  delete clean.paperTitle;
  delete clean.paperId;
  delete clean.sourceTestId;
  delete clean.sourceFile;
  return clean;
}

/**
 * Pick balanced candidate shift tests sharing the blueprint exam structure so the
 * mixed paper matches official question count, section pattern, and difficulty.
 */
export function selectMixedSourceCandidates({
  liveTestId,
  blueprintTest,
  poolTests = [],
  maxSources = 8,
  board = 'railway',
} = {}) {
  const cleanPool = (Array.isArray(poolTests) ? poolTests : []).filter(
    (t) => hasAnyQuestionSource(t) && testMatchesLiveBoard(t, board)
  );
  if (!cleanPool.length) return blueprintTest && testMatchesLiveBoard(blueprintTest, board) ? [blueprintTest] : [];

  const targetCount = Number(blueprintTest?.totalQuestions || 0);
  const targetSectionsKey = Array.isArray(blueprintTest?.sections)
    ? blueprintTest.sections.map((s) => normalizeSectionBucket(s)).sort().join('|')
    : '';

  // Prefer tests with matching question count AND section blueprint first
  let compatible = cleanPool.filter((t) => {
    const sameCount = targetCount > 0 ? Number(t.totalQuestions || 0) === targetCount : true;
    if (!sameCount) return false;
    if (!targetSectionsKey || !Array.isArray(t.sections)) return true;
    const secKey = t.sections.map((s) => normalizeSectionBucket(s)).sort().join('|');
    return secKey === targetSectionsKey;
  });

  if (compatible.length < 3 && targetCount > 0) {
    compatible = cleanPool.filter((t) => Math.abs(Number(t.totalQuestions || 0) - targetCount) <= 10);
  }
  if (!compatible.length) compatible = cleanPool;

  const sorted = [...compatible].sort((a, b) => String(a.id).localeCompare(String(b.id)));
  const rng = createSeededRng(`candidates_v1|${liveTestId}`);
  const shuffled = shuffleWithRng(sorted, rng);

  // Guarantee primary blueprint is available if count matching allows, mixed with K distinct other shifts
  const pickCount = Math.min(shuffled.length, Math.max(2, maxSources));
  return shuffled.slice(0, pickCount);
}

const mixedQuestionsCache = new Map();

/**
 * Deterministically assemble an anti-cheat multi-shift live test from a pool of shifts.
 */
export async function assembleLiveMixedQuestions({
  liveMixConfig,
  catalogTests = [],
  loadTestQuestions,
}) {
  if (!liveMixConfig || typeof loadTestQuestions !== 'function') return [];

  const {
    liveTestId,
    candidateIds = [],
    blueprintTestId = null,
    targetCount = 75,
    mode = 'full',
    board = 'railway',
  } = liveMixConfig;

  const cacheKey = `${liveTestId}|${blueprintTestId || ''}|${targetCount}`;
  if (mixedQuestionsCache.has(cacheKey)) {
    return mixedQuestionsCache.get(cacheKey);
  }

  const byId = new Map((catalogTests || []).map((t) => [t.id, t]));
  const candidates = candidateIds
    .map((id) => byId.get(id))
    .filter((t) => t && hasAnyQuestionSource(t) && testMatchesLiveBoard(t, board));

  if (!candidates.length && blueprintTestId && byId.get(blueprintTestId) && testMatchesLiveBoard(byId.get(blueprintTestId), board)) {
    candidates.push(byId.get(blueprintTestId));
  }
  if (!candidates.length) return [];

  const loadedSets = await Promise.all(
    candidates.map(async (t) => {
      try {
        const qs = await loadTestQuestions(t);
        return { test: t, questions: Array.isArray(qs) ? qs : [] };
      } catch {
        return { test: t, questions: [] };
      }
    })
  );

  const validSets = loadedSets.filter((s) => s.questions.length > 0);
  if (!validSets.length) return [];

  const blueprintSet =
    validSets.find((s) => s.test.id === blueprintTestId) || validSets[0];

  // Derive exact section quotas from the authentic blueprint shift
  const orderedSections = [];
  const blueprintSectionCounts = new Map();
  blueprintSet.questions.forEach((q) => {
    const rawSec = String(q.section || blueprintSet.test?.sections?.[0] || 'General').trim();
    const bucket = mode === 'subject' ? rawSec : normalizeSectionBucket(rawSec);
    if (!blueprintSectionCounts.has(bucket)) {
      orderedSections.push({ bucket, displayLabel: rawSec });
      blueprintSectionCounts.set(bucket, 0);
    }
    blueprintSectionCounts.set(bucket, blueprintSectionCounts.get(bucket) + 1);
  });

  const finalTargetTotal = Math.max(10, Number(targetCount || blueprintSet.questions.length || 75));
  const rng = createSeededRng(`assemble_v1|${liveTestId}`);
  const seenKeys = new Set();

  // Group each source paper's questions by normalized section & shuffle inside each paper
  const poolsPerSection = new Map();
  orderedSections.forEach(({ bucket }) => poolsPerSection.set(bucket, []));

  validSets.forEach((set) => {
    const perBucket = new Map();
    set.questions.forEach((q) => {
      const rawSec = String(q.section || 'General').trim();
      const bucket = mode === 'subject' ? rawSec : normalizeSectionBucket(rawSec);
      const targetBucket = poolsPerSection.has(bucket)
        ? bucket
        : orderedSections[0]?.bucket || bucket;
      if (!perBucket.has(targetBucket)) perBucket.set(targetBucket, []);
      perBucket.get(targetBucket).push(q);
    });
    perBucket.forEach((arr, bucket) => {
      poolsPerSection.set(bucket, [
        ...(poolsPerSection.get(bucket) || []),
        shuffleWithRng(arr, rng),
      ]);
    });
  });

  const selectedRaw = [];

  // For each official section, interleave round-robin across ALL loaded shifts
  for (const { bucket, displayLabel } of orderedSections) {
    const quota = blueprintSectionCounts.get(bucket) || 0;
    const shiftLists = shuffleWithRng(poolsPerSection.get(bucket) || [], rng);
    const cursors = shiftLists.map(() => 0);
    const takenForSection = [];
    let activeLists = shiftLists.length;

    while (takenForSection.length < quota && activeLists > 0) {
      let progressed = false;
      for (let i = 0; i < shiftLists.length && takenForSection.length < quota; i += 1) {
        const list = shiftLists[i];
        while (cursors[i] < list.length) {
          const candidateQ = list[cursors[i]];
          cursors[i] += 1;
          const key = questionStemKey(candidateQ);
          if (!key || seenKeys.has(key)) continue;
          seenKeys.add(key);
          takenForSection.push({ q: candidateQ, displayLabel });
          progressed = true;
          break;
        }
      }
      if (!progressed) break;
    }

    // Shuffle inside this section so adjacent questions don't expose a fixed cycle order
    const shuffledSection = shuffleWithRng(takenForSection, rng);
    selectedRaw.push(...shuffledSection);
  }

  // Fallback top-up if any section came slightly short
  if (selectedRaw.length < finalTargetTotal) {
    const leftover = [];
    validSets.forEach((set) => {
      set.questions.forEach((q) => {
        const key = questionStemKey(q);
        if (key && !seenKeys.has(key)) {
          leftover.push({ q, displayLabel: q.section || orderedSections[0]?.displayLabel || 'General' });
        }
      });
    });
    const extra = shuffleWithRng(leftover, rng);
    for (const item of extra) {
      if (selectedRaw.length >= finalTargetTotal) break;
      const key = questionStemKey(item.q);
      if (seenKeys.has(key)) continue;
      seenKeys.add(key);
      selectedRaw.push(item);
    }
  }

  const assembled = selectedRaw
    .slice(0, finalTargetTotal)
    .map((item, idx) => stripQuestionShiftSpoilers(item.q, idx, item.displayLabel));
  mixedQuestionsCache.set(cacheKey, assembled);
  return assembled;
}
