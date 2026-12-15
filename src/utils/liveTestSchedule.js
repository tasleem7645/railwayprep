import {
  getLiveUnlockMsForId,
  hasAnyQuestionSource,
  selectMixedSourceCandidates,
} from './liveMixedPaper.js';

/**
 * Daily All-India Live Test schedule (IST).
 *
 * One full-length live mock every day, rotating across the exams that have
 * real papers in the test bank (NTPC → ALP → Group D → Technician; RPF/JE
 * have no own papers in the bank yet, so they join the rotation automatically
 * if/when papers are added). Plus one subject (sectional) live test a day
 * when sectional papers exist.
 *
 * The pick is a pure function of the IST date and the test bank, so every
 * visitor sees the same paper today, the same preview for tomorrow and the
 * same closed test for yesterday — no server scheduling needed.
 *
 * Live window: 09:00–21:00 IST. Before the window students can register for
 * a reminder; during the window attempts are recorded under a per-day live
 * test id (leaderboard); after the window the same paper can still be
 * attempted as practice under its normal test id, so practice attempts never
 * pollute the live leaderboard.
 */

export const LIVE_WINDOW_START_HOUR_IST = 9;
export const LIVE_WINDOW_END_HOUR_IST = 21;

const IST_OFFSET_MS = 5.5 * 3600 * 1000;
const DAY_MS = 86_400_000;
const REGISTRATIONS_KEY = 'railwayprep_live_test_registrations_v1';
const LIVE_ATTEMPTS_KEY = 'railwayprep_live_daily_attempts_v1';

// Rotation order. Exams without papers in the bank are skipped for that day
// (the next exam in the rotation with papers is used, deterministically).
export const LIVE_EXAM_ROTATION = [
  { key: 'ntpc', label: 'RRB NTPC' },
  { key: 'alp', label: 'RRB ALP' },
  { key: 'group-d', label: 'RRB Group D' },
  { key: 'technician', label: 'RRB Technician' },
  { key: 'rpf', label: 'RPF SI & Constable' },
  { key: 'je', label: 'RRB JE' },
];

export function classifyLiveExam(test) {
  if (!test) return null;
  const hay = `${test.exam || ''} ${test.title || ''} ${test.id || ''}`.toLowerCase();
  if (hay.includes('ntpc')) return 'ntpc';
  if (hay.includes('group d') || hay.includes('groupd') || hay.includes('level-1') || hay.includes('level 1')) return 'group-d';
  if (hay.includes('technician') || hay.includes('tech grade') || hay.includes('tech3')) return 'technician';
  if (hay.includes('rpf')) return 'rpf';
  if (/\bje\b/.test(hay) || hay.includes('junior engineer')) return 'je';
  if (hay.includes('alp') || hay.includes('loco pilot')) return 'alp';
  return null;
}

function isFullLivePaper(test) {
  if (!hasAnyQuestionSource(test)) return false;
  if (test.category === 'sectional') return false;
  if (test.stage === 'CBT-2 Part B') return false;
  if (String(test.id || '').includes('part-b') || String(test.id || '').includes('trade')) return false;
  const questions = Number(test.totalQuestions || 0);
  return questions >= 75;
}

function isSubjectLivePaper(test) {
  return Boolean(
    test &&
      test.category === 'sectional' &&
      hasAnyQuestionSource(test) &&
      Number(test.totalQuestions || 0) >= 10
  );
}

// Stable string hash (FNV-1a) so the daily pick does not depend on the order
// in which the catalog happened to load.
function hashString(str) {
  let h = 0x811c9dc5;
  for (let i = 0; i < str.length; i += 1) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  return h >>> 0;
}

function pickDeterministic(pool, seed) {
  if (!pool.length) return null;
  const sorted = [...pool].sort((a, b) => String(a.id).localeCompare(String(b.id)));
  return sorted[hashString(seed) % sorted.length];
}

/** IST calendar parts for a timestamp. */
export function getIstDateParts(nowMs = Date.now()) {
  const ist = new Date(nowMs + IST_OFFSET_MS);
  const year = ist.getUTCFullYear();
  const month = ist.getUTCMonth();
  const day = ist.getUTCDate();
  const dateKey = `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
  // Whole days since epoch for the IST calendar date — the rotation index.
  const dayIndex = Math.floor(Date.UTC(year, month, day) / DAY_MS);
  const midnightUtcMs = Date.UTC(year, month, day) - IST_OFFSET_MS;
  return { year, month, day, dateKey, dayIndex, midnightUtcMs };
}

function entryForDayIndex(tests, dayIndex, nowMs) {
  const dateUtc = new Date(dayIndex * DAY_MS);
  const year = dateUtc.getUTCFullYear();
  const month = dateUtc.getUTCMonth();
  const day = dateUtc.getUTCDate();
  const dateKey = `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
  const midnightUtcMs = Date.UTC(year, month, day) - IST_OFFSET_MS;
  const startsAtMs = midnightUtcMs + LIVE_WINDOW_START_HOUR_IST * 3600 * 1000;
  const endsAtMs = midnightUtcMs + LIVE_WINDOW_END_HOUR_IST * 3600 * 1000;

  const state = nowMs < startsAtMs ? 'upcoming' : nowMs < endsAtMs ? 'live' : 'closed';

  const fullPool = (Array.isArray(tests) ? tests : []).filter(isFullLivePaper);
  // Rotate only across exams that actually have papers in the bank, in
  // rotation order — so consecutive days always feature a different exam
  // (RPF/JE join automatically once their papers exist).
  const availableExams = LIVE_EXAM_ROTATION.filter((candidate) =>
    fullPool.some((t) => classifyLiveExam(t) === candidate.key)
  );
  let exam = null;
  let examPool = [];
  if (availableExams.length) {
    exam = availableExams[((dayIndex % availableExams.length) + availableExams.length) % availableExams.length];
    examPool = fullPool.filter((t) => classifyLiveExam(t) === exam.key);
  } else if (fullPool.length) {
    exam = { key: 'railway', label: 'Railway' };
    examPool = fullPool;
  }
  const baseTest = pickDeterministic(examPool, `live-full:${dateKey}:${exam?.key || ''}`);

  const subjectPool = (Array.isArray(tests) ? tests : []).filter(isSubjectLivePaper);
  const subjectTest = pickDeterministic(subjectPool, `live-subject:${dateKey}`);

  const buildMixedSlotBase = (kind, blueprint, pool, liveTestId, titlePrefix) => {
    if (!blueprint) return null;
    const candidates = selectMixedSourceCandidates({
      liveTestId,
      blueprintTest: blueprint,
      poolTests: pool,
      maxSources: kind === 'daily' ? 8 : 6,
    });
    const shiftCount = candidates.length || 1;
    const shortDate = formatLiveDate(dateKey).split(',').slice(1).join(',').trim() || dateKey;
    const sanitized = {
      ...blueprint,
      id: liveTestId,
      blueprintTestId: blueprint.id,
      title: `${titlePrefix} (${shortDate})`,
      subTitle: `${blueprint.totalQuestions} Qs • ${blueprint.durationMinutes} Mins • Multi-Shift Anti-Cheat Mix (${shiftCount} Official Shifts)`,
      sectionSummary: `${blueprint.sectionSummary || `${blueprint.totalQuestions} Qs CBT`} • Results unlock 9:00 PM IST`,
      badge: 'Anti-Cheat Mixed Live',
      badgeColor: 'amber',
      isFreeDemo: true,
      accessTier: 'free',
      isAntiCheatMixed: true,
      mixedShiftCount: shiftCount,
      liveUnlocksAtMs: endsAtMs,
      liveMixConfig: {
        liveTestId,
        mode: kind === 'daily' ? 'full' : 'subject',
        blueprintTestId: blueprint.id,
        targetCount: Number(blueprint.totalQuestions || 75),
        candidateIds: candidates.map((c) => c.id),
      },
    };
    delete sanitized.questionSource;
    delete sanitized.shiftName;
    delete sanitized.shiftDate;
    delete sanitized.shiftTime;
    delete sanitized.heldIn;
    return sanitized;
  };

  const fullId = `live_daily_${dateKey.replace(/-/g, '')}`;
  const mixedFullBase = buildMixedSlotBase(
    'daily',
    baseTest,
    examPool,
    fullId,
    exam ? `${exam.label} All-India Live CBT` : 'All-India Live CBT'
  );

  const subjectSection = String(subjectTest?.sections?.[0] || '').trim().toLowerCase();
  const sameSubjectPool = subjectSection
    ? subjectPool.filter((t) => String(t.sections?.[0] || '').trim().toLowerCase() === subjectSection)
    : subjectPool;
  const subjectId = `live_subject_${dateKey.replace(/-/g, '')}`;
  const subjectTitleSection = (subjectTest?.sections && subjectTest.sections[0]) || 'Sectional';
  const mixedSubjectBase = buildMixedSlotBase(
    'subject',
    subjectTest,
    sameSubjectPool.length ? sameSubjectPool : subjectPool,
    subjectId,
    `Subject Live CBT: ${subjectTitleSection}`
  );

  const makeSlot = (kind, test, label) =>
    test
      ? {
          kind,
          label,
          dateKey,
          dayIndex,
          baseTest: test,
          liveTestId: `live_${kind}_${dateKey.replace(/-/g, '')}`,
          mixedShiftCount: test.mixedShiftCount || 1,
          isAntiCheatMixed: true,
          startsAtMs,
          endsAtMs,
          state,
          countdownMs:
            state === 'upcoming'
              ? Math.max(0, startsAtMs - nowMs)
              : state === 'live'
                ? Math.max(0, endsAtMs - nowMs)
                : 0,
        }
      : null;

  return {
    dateKey,
    dayIndex,
    startsAtMs,
    endsAtMs,
    state,
    exam,
    full: makeSlot('daily', mixedFullBase, exam ? `${exam.label} All-India Live Mock` : 'All-India Live Mock'),
    subject: makeSlot(
      'subject',
      mixedSubjectBase,
      subjectTest
        ? `Subject Live Test — ${(subjectTest.sections && subjectTest.sections[0]) || 'Sectional'}`
        : 'Subject Live Test'
    ),
  };
}

/**
 * Schedule around today (IST): yesterday (closed), today, and the next
 * `upcomingDays` days. `tests` should be the full catalog so every visitor
 * computes the same pick.
 */
export function getLiveTestSchedule(tests = [], nowMs = Date.now(), upcomingDays = 3) {
  const { dayIndex } = getIstDateParts(nowMs);
  const yesterday = entryForDayIndex(tests, dayIndex - 1, nowMs);
  const today = entryForDayIndex(tests, dayIndex, nowMs);
  const upcoming = [];
  for (let i = 1; i <= upcomingDays; i += 1) {
    upcoming.push(entryForDayIndex(tests, dayIndex + i, nowMs));
  }
  return { yesterday, today, upcoming };
}

/**
 * Test payload for starting a live slot. During the live window the attempt
 * is recorded under the per-day live id (its own leaderboard). As practice
 * (after close, or early practice) the normal paper id is used so the live
 * leaderboard only contains in-window attempts.
 */
export function createLiveTestPayload(slot, { practice = false } = {}) {
  if (!slot?.baseTest) return null;
  const base = slot.baseTest;
  const isClosed = Date.now() >= Number(slot.endsAtMs || 0);
  // Anti-cheat guard: practice mode is strictly forbidden before the 9:00 PM IST live window closes.
  if (practice && isClosed) {
    return {
      ...base,
      id: `live_practice_${slot.dateKey.replace(/-/g, '')}_${slot.kind}`,
      liveTestId: slot.liveTestId,
      baseTestId: base.blueprintTestId || base.id,
      isLivePractice: true,
      isPractice: true,
      isFreeDemo: true,
      isAntiCheatMixed: true,
      liveUnlocksAtMs: null,
      title: `${base.title} — Practice Mode`,
      badge: 'Live Test Paper — Practice Mode',
      badgeColor: 'emerald',
    };
  }
  return {
    ...base,
    id: slot.liveTestId,
    baseTestId: base.blueprintTestId || base.id,
    isLiveDaily: true,
    isFreeDemo: true,
    isAntiCheatMixed: true,
    liveUnlocksAtMs: slot.endsAtMs || getLiveUnlockMsForId(slot.liveTestId),
    title: base.title || `${slot.label} (${formatLiveDate(slot.dateKey)})`,
    badge: 'ALL-INDIA MIXED LIVE TEST',
    badgeColor: 'amber',
    shiftDate: `Live window ${formatLiveWindow()} IST · Result & Paper unlock 9:00 PM`,
  };
}

export function reconstructLiveTestById(testId, tests = [], nowMs = Date.now()) {
  const id = String(testId || '').trim();
  const compactMatch = id.match(/^live_(daily|subject)_(\d{4})(\d{2})(\d{2})$/);
  const practiceMatch = id.match(/^live_practice_(\d{4})(\d{2})(\d{2})_(daily|subject)$/);
  const m = compactMatch || practiceMatch;
  if (!m || !Array.isArray(tests) || !tests.length) return null;

  const isPractice = Boolean(practiceMatch);
  const kind = practiceMatch ? m[4] : m[1];
  const y = Number(practiceMatch ? m[1] : m[2]);
  const mo = Number(practiceMatch ? m[2] : m[3]);
  const d = Number(practiceMatch ? m[3] : m[4]);
  const dayIndex = Math.floor(Date.UTC(y, mo - 1, d) / DAY_MS);
  const entry = entryForDayIndex(tests, dayIndex, nowMs);
  const slot = kind === 'subject' ? entry?.subject : entry?.full;
  if (!slot) return null;
  return createLiveTestPayload(slot, { practice: isPractice });
}

export function formatLiveWindow() {
  const fmt = (h) => {
    const suffix = h >= 12 ? 'PM' : 'AM';
    const hour12 = h % 12 === 0 ? 12 : h % 12;
    return `${hour12}:00 ${suffix}`;
  };
  return `${fmt(LIVE_WINDOW_START_HOUR_IST)} – ${fmt(LIVE_WINDOW_END_HOUR_IST)}`;
}

export function formatLiveDate(dateKey) {
  const [y, m, d] = String(dateKey || '').split('-').map(Number);
  if (!y || !m || !d) return dateKey || '';
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const days = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  const dow = new Date(Date.UTC(y, m - 1, d)).getUTCDay();
  return `${days[dow]}, ${d} ${months[m - 1]} ${y}`;
}

export function formatCountdown(ms = 0) {
  const totalSec = Math.max(0, Math.floor(ms / 1000));
  const days = Math.floor(totalSec / 86400);
  const hours = Math.floor((totalSec % 86400) / 3600);
  const minutes = Math.floor((totalSec % 3600) / 60);
  const seconds = totalSec % 60;
  const pad = (n) => String(n).padStart(2, '0');
  if (days > 0) return `${days}d ${pad(hours)}h ${pad(minutes)}m`;
  return `${pad(hours)}:${pad(minutes)}:${pad(seconds)}`;
}

/* ---------------- Registration / reminder (local) ---------------- */

function readJson(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    const parsed = raw ? JSON.parse(raw) : fallback;
    return parsed && typeof parsed === 'object' ? parsed : fallback;
  } catch {
    return fallback;
  }
}

export function getLiveRegistrations() {
  return readJson(REGISTRATIONS_KEY, {});
}

export function isRegisteredForLive(liveTestId) {
  if (!liveTestId) return false;
  return Boolean(getLiveRegistrations()[liveTestId]);
}

export function registerForLive(liveTestId, meta = {}) {
  if (!liveTestId) return false;
  try {
    const next = { ...getLiveRegistrations(), [liveTestId]: { ...meta, registeredAt: Date.now() } };
    localStorage.setItem(REGISTRATIONS_KEY, JSON.stringify(next));
    return true;
  } catch {
    return false;
  }
}

export function unregisterForLive(liveTestId) {
  try {
    const next = { ...getLiveRegistrations() };
    delete next[liveTestId];
    localStorage.setItem(REGISTRATIONS_KEY, JSON.stringify(next));
  } catch {}
}

/* ---------------- Local live attempt record ---------------- */

export function saveLiveAttemptLocal(liveTestId, summary) {
  if (!liveTestId) return;
  try {
    const next = { ...readJson(LIVE_ATTEMPTS_KEY, {}), [liveTestId]: { ...summary, submittedAt: Date.now() } };
    localStorage.setItem(LIVE_ATTEMPTS_KEY, JSON.stringify(next));
  } catch {}
}

export function getLiveAttemptLocal(liveTestId) {
  if (!liveTestId) return null;
  return readJson(LIVE_ATTEMPTS_KEY, {})[liveTestId] || null;
}
