import {
  getLiveUnlockMsForId,
  hasAnyQuestionSource,
  selectMixedSourceCandidates,
} from './liveMixedPaper.js';

/**
 * All-India Weekend Live Mega Mock Scheduler & State Manager (IST Timezone).
 * Runs every Saturday 00:00 IST -> Sunday 23:59:59 IST using anti-cheat multi-shift mixed papers.
 */

const IST_OFFSET_MS = 5.5 * 3600 * 1000;
const DAY_MS = 86_400_000;
const LIVE_ATTEMPTS_KEY = 'railwayprep_live_mega_attempts_v1';

/**
 * SSC board check (same convention as the leaderboard board filter:
 * test_id 'ssc-%' = SSC, everything else = Railway). The catalog passed in
 * as `railwayTests` is actually the full Railway + SSC catalog, so the
 * Weekend Mega pool must exclude SSC explicitly — Railway and SSC stay
 * separate everywhere. examYear / exam are checked too so a future SSC
 * series with a different id prefix still cannot slip into the pool.
 */
export function isSscTest(test) {
  if (!test) return false;
  return (
    String(test.id || '').toLowerCase().startsWith('ssc-') ||
    String(test.examYear || '').toLowerCase().startsWith('ssc-') ||
    /\bssc\b/i.test(String(test.exam || ''))
  );
}

function getIsoWeekPartsIst(nowMs = Date.now()) {
  const ist = new Date(nowMs + IST_OFFSET_MS);
  const dow = ist.getUTCDay(); // 0=Sun, 1=Mon..5=Fri, 6=Sat

  // Compute Monday start of current IST week
  const daysSinceMon = (dow + 6) % 7;
  const monMidnightIstMs =
    Date.UTC(ist.getUTCFullYear(), ist.getUTCMonth(), ist.getUTCDate()) - daysSinceMon * DAY_MS;

  // Compute Sat 00:00 IST -> Sun 23:59:59 IST of this Mon-Sun week
  const satStartUtcMs = monMidnightIstMs + 5 * DAY_MS - IST_OFFSET_MS;
  const sunEndUtcMs = monMidnightIstMs + 7 * DAY_MS - IST_OFFSET_MS - 1;

  // ISO week number for consistent week key across clients worldwide
  const d = new Date(Date.UTC(ist.getUTCFullYear(), ist.getUTCMonth(), ist.getUTCDate()));
  const dayNum = d.getUTCDay() || 7;
  d.setUTCDate(d.getUTCDate() + 4 - dayNum);
  const yearStart = new Date(Date.UTC(d.getUTCFullYear(), 0, 1));
  const weekNo = Math.ceil(((d - yearStart) / DAY_MS + 1) / 7);
  const weekKey = `${d.getUTCFullYear()}_w${String(weekNo).padStart(2, '0')}`;

  // Previous week key (Mon-Fri countdown / previous weekend ranklist)
  const prevD = new Date(monMidnightIstMs - 3 * DAY_MS);
  const prevYearStart = new Date(Date.UTC(prevD.getUTCFullYear(), 0, 1));
  const prevWeekNo = Math.ceil(((prevD - prevYearStart) / DAY_MS + 1) / 7);
  const prevWeekKey = `${prevD.getUTCFullYear()}_w${String(prevWeekNo).padStart(2, '0')}`;

  return {
    dow,
    weekNo,
    weekKey,
    prevWeekNo,
    prevWeekKey,
    satStartUtcMs,
    sunEndUtcMs,
    isWeekendLive: dow === 6 || dow === 0,
  };
}

export function getWeeklyMegaMockStatus(railwayTests = [], nowMs = Date.now()) {
  // Railway-only pool: SSC papers never enter the Weekend Mega Mock,
  // neither as blueprint nor as mixed-paper candidates (candidates are
  // drawn from this same pool below).
  const catalog = (Array.isArray(railwayTests) ? railwayTests : []).filter(
    (t) => t && !isSscTest(t)
  );
  const eligible = catalog.filter(
    (t) =>
      t.category !== 'sectional' &&
      t.stage !== 'CBT-2 Part B' &&
      !String(t.id || '').includes('part-b') &&
      !String(t.id || '').includes('trade') &&
      hasAnyQuestionSource(t) &&
      Number(t.totalQuestions || 0) >= 75
  );

  const pool = [...(eligible.length > 0 ? eligible : catalog)].sort((a, b) =>
    String(a.id).localeCompare(String(b.id))
  );
  const {
    weekNo,
    weekKey,
    prevWeekNo,
    prevWeekKey,
    satStartUtcMs,
    sunEndUtcMs,
    isWeekendLive,
  } = getIsoWeekPartsIst(nowMs);

  const buildMixedMegaBase = (wk, liveTestId, wkKey, unlocksAtMs) => {
    if (pool.length === 0) return null;
    const blueprint = pool[Math.abs(wk) % pool.length];
    const sameExamPool = pool.filter((t) => String(t.exam || '') === String(blueprint.exam || ''));
    const candidates = selectMixedSourceCandidates({
      liveTestId,
      blueprintTest: blueprint,
      poolTests: sameExamPool.length >= 2 ? sameExamPool : pool,
      maxSources: 10,
    });
    const shiftCount = candidates.length || 1;
    const examTag = blueprint.exam || 'Railway CBT';
    const sanitized = {
      ...blueprint,
      id: liveTestId,
      blueprintTestId: blueprint.id,
      title: `All-India Weekend Mega Mock (${wkKey.replace('_', ' • ').toUpperCase()}) — ${examTag} Mixed CBT`,
      subTitle: `${blueprint.totalQuestions} Qs • ${blueprint.durationMinutes} Mins • Multi-Shift Anti-Cheat Mix (${shiftCount} Official Shifts)`,
      badge: 'ALL-INDIA MIXED MEGA',
      badgeColor: 'amber',
      isFreeDemo: true,
      accessTier: 'free',
      isAntiCheatMixed: true,
      mixedShiftCount: shiftCount,
      liveUnlocksAtMs: unlocksAtMs,
      liveMixConfig: {
        liveTestId,
        mode: 'full',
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

  const liveTestId = `live_mega_${weekKey}`;
  const prevLiveTestId = `live_mega_${prevWeekKey}`;
  const baseShift = buildMixedMegaBase(weekNo, liveTestId, weekKey, sunEndUtcMs);
  const prevUnlockMs = getLiveUnlockMsForId(prevLiveTestId);
  const prevBaseShift = buildMixedMegaBase(prevWeekNo, prevLiveTestId, prevWeekKey, prevUnlockMs);

  const phase = isWeekendLive ? 'live' : 'upcoming';
  const countdownMs = isWeekendLive
    ? Math.max(0, sunEndUtcMs - nowMs)
    : Math.max(0, satStartUtcMs - nowMs);

  return {
    phase,
    isWeekendLive,
    poolSize: pool.length,
    weekKey,
    prevWeekKey,
    liveTestId,
    prevLiveTestId,
    baseShift,
    prevBaseShift,
    startsAtMs: satStartUtcMs,
    endsAtMs: sunEndUtcMs,
    countdownMs,
  };
}

export function createLiveMegaTestPayload(baseShift, liveTestId, weekKey = '', { practice = false } = {}) {
  if (!baseShift) return null;
  const unlocksAtMs = baseShift.liveUnlocksAtMs || getLiveUnlockMsForId(liveTestId);
  const isClosed = !unlocksAtMs || Date.now() >= unlocksAtMs;
  if (practice && isClosed) {
    return {
      ...baseShift,
      id: `live_practice_${liveTestId}`,
      liveTestId,
      baseTestId: baseShift.blueprintTestId || baseShift.id,
      isLivePractice: true,
      isPractice: true,
      isFreeDemo: true,
      isAntiCheatMixed: true,
      liveUnlocksAtMs: null,
      title: `${baseShift.title} — Practice Mode`,
      badge: 'Weekend Mega Paper — Practice Mode',
      badgeColor: 'emerald',
    };
  }
  return {
    ...baseShift,
    id: liveTestId,
    baseTestId: baseShift.blueprintTestId || baseShift.id,
    isLiveMegaMock: true,
    isFreeDemo: true,
    isAntiCheatMixed: true,
    liveUnlocksAtMs: unlocksAtMs,
    title: baseShift.title || `All-India Live Mega Mock (${weekKey.replace('_', ' • ').toUpperCase()})`,
    badge: 'ALL-INDIA MIXED MEGA',
    badgeColor: 'amber',
    shiftDate: 'Sat–Sun Scheduled All-India Test · Unlocks Sun 11:59 PM IST',
  };
}

export function reconstructMegaLiveTestById(liveTestId, railwayTests = []) {
  const m = String(liveTestId || '').trim().match(/^live_mega_(\d{4})_w(\d{2})$/);
  if (!m || !Array.isArray(railwayTests) || !railwayTests.length) return null;
  const isoYear = Number(m[1]);
  const isoWeek = Number(m[2]);
  const jan4Utc = Date.UTC(isoYear, 0, 4, 0, 0, 0);
  const jan4Dow = new Date(jan4Utc).getUTCDay() || 7;
  const week1MonIstMidnightMs = jan4Utc - (jan4Dow - 1) * DAY_MS - IST_OFFSET_MS;
  const satMidMs = week1MonIstMidnightMs + (isoWeek - 1) * 7 * DAY_MS + 5.5 * DAY_MS;
  const status = getWeeklyMegaMockStatus(railwayTests, satMidMs);
  if (!status?.baseShift) return null;
  return createLiveMegaTestPayload(status.baseShift, liveTestId, status.weekKey);
}

export function formatCountdownParts(ms = 0) {
  const totalSec = Math.max(0, Math.floor(ms / 1000));
  const days = Math.floor(totalSec / 86400);
  const hours = Math.floor((totalSec % 86400) / 3600);
  const minutes = Math.floor((totalSec % 3600) / 60);
  const seconds = totalSec % 60;
  return {
    days: String(days).padStart(2, '0'),
    hours: String(hours).padStart(2, '0'),
    minutes: String(minutes).padStart(2, '0'),
    seconds: String(seconds).padStart(2, '0'),
  };
}

export function saveLiveMegaAttemptLocal(liveTestId, summary) {
  if (!liveTestId) return;
  try {
    const raw = localStorage.getItem(LIVE_ATTEMPTS_KEY);
    const parsed = raw ? JSON.parse(raw) : {};
    const next = parsed && typeof parsed === 'object' ? parsed : {};
    next[liveTestId] = {
      ...summary,
      submittedAt: Date.now(),
    };
    localStorage.setItem(LIVE_ATTEMPTS_KEY, JSON.stringify(next));
  } catch (e) {}
}

export function getLiveMegaAttemptLocal(liveTestId) {
  if (!liveTestId) return null;
  try {
    const raw = localStorage.getItem(LIVE_ATTEMPTS_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    return parsed?.[liveTestId] || null;
  } catch (e) {
    return null;
  }
}
