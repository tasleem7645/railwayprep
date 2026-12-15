import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { ALP2024_CBT1_TESTS } from '../src/data/alp2024Cbt1TestsData.js';
import { RPF2024_SI_TESTS } from '../src/data/rpf2024TestsDataSI.js';
import { isLivePortalTest } from '../src/utils/liveClockConfig.js';
import {
  assembleLiveMixedQuestions,
  getLiveLockState,
  getLiveUnlockMsForId,
  isLiveResultLocked,
  selectMixedSourceCandidates,
} from '../src/utils/liveMixedPaper.js';
import {
  createLiveTestPayload,
  getLiveTestSchedule,
  reconstructLiveTestById,
} from '../src/utils/liveTestSchedule.js';
import {
  getWeeklyMegaMockStatus,
  reconstructMegaLiveTestById,
} from '../src/utils/liveMegaMock.js';
import {
  buildCertificateCode,
  deriveWinnerTier,
} from '../src/utils/winnerCertificateGenerator.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');

function loadRealTestQuestionsNode(t) {
  if (!t?.questionSource?.file) return [];
  const rel = t.questionSource.file.replace(/^\.\//, '');
  const full = path.join(rootDir, 'src', 'data', rel);
  const raw = JSON.parse(fs.readFileSync(full, 'utf8'));
  let list = Array.isArray(raw) ? raw : raw?.questions || [];
  if (t.questionSource.sectionFilter) {
    list = list.filter((q) => q.section === t.questionSource.sectionFilter);
  }
  return list;
}

test('Anti-Cheat Multi-Shift Mixer blends balanced sections across distinct shifts with zero source spoilers', async () => {
  const combinedCatalog = [...ALP2024_CBT1_TESTS, ...RPF2024_SI_TESTS];
  // Pick a live timestamp: 2026-12-15 14:00:00 IST (UTC +05:30 => 08:30:00Z)
  const liveNowIstMs = Date.UTC(2026, 11, 15, 8, 30, 0);

  const schedule = getLiveTestSchedule(combinedCatalog, liveNowIstMs, 2);
  const fullSlot = schedule?.today?.full;
  assert.ok(fullSlot, 'Expected full slot on daily schedule');
  assert.equal(fullSlot.state, 'live');
  assert.equal(fullSlot.isAntiCheatMixed, true);
  assert.ok(fullSlot.mixedShiftCount >= 6, `Expected >=6 shifts mixed, got ${fullSlot.mixedShiftCount}`);

  // No shift date/number spoiler in public card metadata
  assert.doesNotMatch(fullSlot.baseTest.title, /Shift\s*\d|25 Nov|02 Dec/i);
  assert.equal(fullSlot.baseTest.shiftName, undefined);

  const payload = createLiveTestPayload(fullSlot);
  assert.ok(payload.liveMixConfig, 'Payload missing liveMixConfig');
  assert.equal(payload.isAntiCheatMixed, true);

  // Also test multipart questionSource detection (RPF SI uses questionSource.files)
  assert.ok(
    combinedCatalog.some((t) => Array.isArray(t.questionSource?.files)),
    'Expected multipart RPF SI catalog tests'
  );

  // Now assemble real ALP 75-question mixed paper deterministically
  const alpFull = ALP2024_CBT1_TESTS.filter((t) => t.category === 'official');
  const candidates = selectMixedSourceCandidates({
    liveTestId: 'live_daily_20261215',
    blueprintTest: alpFull[0],
    poolTests: alpFull,
    maxSources: 8,
  });
  assert.equal(candidates.length, 8);

  const assembledA = await assembleLiveMixedQuestions({
    liveMixConfig: {
      liveTestId: 'live_daily_20261215',
      mode: 'full',
      blueprintTestId: alpFull[0].id,
      targetCount: 75,
      candidateIds: candidates.map((c) => c.id),
    },
    catalogTests: alpFull,
    loadTestQuestions: loadRealTestQuestionsNode,
  });

  assert.equal(assembledA.length, 75, 'Assembled ALP mixed paper must have exact 75 questions');

  // Verify section counts match authentic CBT-1 blueprint (20 Maths, 25 Reasoning, 20 Science, 10 GA)
  const secCounts = assembledA.reduce((acc, q) => {
    acc[q.section] = (acc[q.section] || 0) + 1;
    return acc;
  }, {});
  assert.equal(secCounts['Mathematics'], 20);
  assert.equal(secCounts['General Intelligence & Reasoning'], 25);
  assert.equal(secCounts['General Science'], 20);
  assert.equal(secCounts['General Awareness'], 10);

  // Verify zero duplicate exact questions (stem + options) & zero spoiler fields
  const uniqueQuestions = new Set(
    assembledA.map(
      (q) =>
        `${String(q.question?.en || '').trim().toLowerCase()}||${Array.isArray(q.options?.en) ? q.options.en.join('|') : ''}`
    )
  );
  assert.equal(uniqueQuestions.size, 75, 'No exact duplicate questions permitted in mixed live paper');
  assert.equal(assembledA[0].shiftName, undefined);
  assert.equal(assembledA[0].shiftDate, undefined);
  assert.equal(assembledA[0].id, 1);
  assert.equal(assembledA[74].id, 75);

  // Verify determinism for same ID vs variation for next day
  const assembledReplay = await assembleLiveMixedQuestions({
    liveMixConfig: {
      liveTestId: 'live_daily_20261215',
      mode: 'full',
      blueprintTestId: alpFull[0].id,
      targetCount: 75,
      candidateIds: candidates.map((c) => c.id),
    },
    catalogTests: alpFull,
    loadTestQuestions: loadRealTestQuestionsNode,
  });
  assert.deepEqual(
    assembledA.map((q) => q.question?.en),
    assembledReplay.map((q) => q.question?.en),
    'Replay of same liveTestId must be 100% deterministic'
  );

  const candidatesNextDay = selectMixedSourceCandidates({
    liveTestId: 'live_daily_20261216',
    blueprintTest: alpFull[0],
    poolTests: alpFull,
    maxSources: 8,
  });
  const assembledNextDay = await assembleLiveMixedQuestions({
    liveMixConfig: {
      liveTestId: 'live_daily_20261216',
      mode: 'full',
      blueprintTestId: alpFull[0].id,
      targetCount: 75,
      candidateIds: candidatesNextDay.map((c) => c.id),
    },
    catalogTests: alpFull,
    loadTestQuestions: loadRealTestQuestionsNode,
  });
  assert.notDeepEqual(
    assembledA.slice(0, 10).map((q) => q.question?.en),
    assembledNextDay.slice(0, 10).map((q) => q.question?.en),
    'Different day seed must rotate shift mix & question order'
  );
});

test('Post-Window Result & Paper Lock seals live scores until 9:00 PM IST and unlocks automatically afterwards', () => {
  // 2026-12-15 14:00:00 IST == 08:30:00 UTC
  const middayUtc = Date.UTC(2026, 11, 15, 8, 30, 0);
  // 2026-12-15 20:59:59 IST == 15:29:59 UTC
  const oneSecBeforeClose = Date.UTC(2026, 11, 15, 15, 29, 59);
  // 2026-12-15 21:00:00 IST == 15:30:00 UTC
  const exactCloseUtc = Date.UTC(2026, 11, 15, 15, 30, 0);

  assert.equal(getLiveUnlockMsForId('live_daily_20261215'), exactCloseUtc);
  assert.equal(isLiveResultLocked({ id: 'live_daily_20261215' }, middayUtc), true);
  assert.equal(isLiveResultLocked({ test_id: 'live_subject_20261215' }, oneSecBeforeClose), true);
  assert.equal(isLiveResultLocked({ id: 'live_daily_20261215' }, exactCloseUtc), false);
  assert.equal(isLiveResultLocked({ id: 'live_practice_20261215_daily' }, middayUtc), false);

  // Mega mock week 51 (Sat 19 Dec -> Sun 20 Dec 2026 close)
  const satMidUtc = Date.UTC(2026, 11, 19, 8, 0, 0);
  const monAfterUtc = Date.UTC(2026, 11, 20, 19, 0, 0); // 21 Dec 00:30 IST
  assert.equal(isLiveResultLocked({ id: 'live_mega_2026_w51' }, satMidUtc), true);
  assert.equal(isLiveResultLocked({ id: 'live_mega_2026_w51' }, monAfterUtc), false);

  const lockDetails = getLiveLockState({ test_id: 'live_daily_20261215' }, oneSecBeforeClose);
  assert.equal(lockDetails.isLiveEvent, true);
  assert.equal(lockDetails.locked, true);
  assert.equal(lockDetails.remainingMs, 1000);

  // Reconstruct daily & mega live test objects deterministically for historical review
  const rebuiltDaily = reconstructLiveTestById('live_daily_20261215', ALP2024_CBT1_TESTS, exactCloseUtc);
  assert.ok(rebuiltDaily?.liveMixConfig, 'reconstructLiveTestById must preserve liveMixConfig');
  assert.equal(rebuiltDaily.id, 'live_daily_20261215');

  const megaStatus = getWeeklyMegaMockStatus(ALP2024_CBT1_TESTS, satMidUtc);
  assert.equal(megaStatus.liveTestId, 'live_mega_2026_w51');
  const rebuiltMega = reconstructMegaLiveTestById('live_mega_2026_w51', ALP2024_CBT1_TESTS);
  assert.ok(rebuiltMega?.liveMixConfig, 'reconstructMegaLiveTestById must preserve liveMixConfig');
});

test('Winner Certificate tiers & verification codes + 9 PM Mystery Gift + SQL protections exist across modules', () => {
  assert.equal(deriveWinnerTier({ rank: 1, totalParticipants: 50 })?.key, 'GOLD_CHAMPION');
  assert.equal(deriveWinnerTier({ rank: 2, totalParticipants: 50 })?.key, 'SILVER_MEDALIST');
  assert.equal(deriveWinnerTier({ rank: 3, totalParticipants: 50 })?.key, 'BRONZE_MEDALIST');
  assert.equal(deriveWinnerTier({ rank: 10, totalParticipants: 50 })?.key, 'TOP_10_MERIT');
  assert.equal(deriveWinnerTier({ rank: 15, totalParticipants: 200, percentile: 92.9 })?.key, 'TOP_10_PCT_DISTINCTION');
  assert.equal(deriveWinnerTier({ rank: 50, totalParticipants: 100, percentile: 50.5 }), null);

  const code1 = buildCertificateCode('Aarav Sharma', 'live_daily_20261215', 1);
  const code2 = buildCertificateCode('Aarav Sharma', 'live_daily_20261215', 1);
  assert.match(code1, /^RP-[0-9A-F]{8}$/);
  assert.equal(code1, code2);

  // Structural verification of UI Lock, Gift, and SQL guards
  const resultSrc = fs.readFileSync(path.join(rootDir, 'src', 'components', 'TestResultModal.jsx'), 'utf8');
  const cardSrc = fs.readFileSync(path.join(rootDir, 'src', 'components', 'LiveTestCard.jsx'), 'utf8');
  const dashSrc = fs.readFileSync(path.join(rootDir, 'src', 'components', 'UserDashboardModal.jsx'), 'utf8');
  const streakSrc = fs.readFileSync(path.join(rootDir, 'src', 'components', 'StreakCard.jsx'), 'utf8');
  const sqlSrc = fs.readFileSync(
    path.join(rootDir, 'supabase', 'migrations', '20261215_live_anticheat_rewards_certificates.sql'),
    'utf8'
  );

  assert.ok(resultSrc.includes('Response Sheet Sealed'), 'TestResultModal missing sealed countdown screen');
  assert.ok(resultSrc.includes('LiveSurpriseScratchCard'), 'TestResultModal missing 9 PM Scratch card');
  assert.ok(resultSrc.includes('WinnerCertificateModal'), 'TestResultModal missing Winner Certificate modal');
  assert.ok(cardSrc.includes('Open Scorecard, Gift &amp; Paper') || cardSrc.includes('Open Scorecard, Gift & Paper'), 'LiveTestCard missing closed result button');
  assert.ok(dashSrc.includes('Result Sealed Until'), 'UserDashboardModal missing sealed live score guard');
  assert.ok(streakSrc.includes('14d Gift') || streakSrc.includes('walletInr'), 'StreakCard missing expanded 4-tier boxes');
  assert.ok(sqlSrc.includes('create or replace function public.live_window_unlock_at'), 'SQL missing live_window_unlock_at');
  assert.ok(sqlSrc.includes('create or replace function public.claim_live_surprise_reward'), 'SQL missing claim_live_surprise_reward');
  assert.ok(sqlSrc.includes('create or replace function public.get_live_certificate_eligibility'), 'SQL missing certificate RPC');

  // Verify global Live Contest promo & HOT badge presence across core shell surfaces
  const globalBarSrc = fs.readFileSync(path.join(rootDir, 'src', 'components', 'GlobalLiveContestBar.jsx'), 'utf8');
  const navSrc = fs.readFileSync(path.join(rootDir, 'src', 'components', 'Navbar.jsx'), 'utf8');
  const sideSrc = fs.readFileSync(path.join(rootDir, 'src', 'components', 'SidePanel.jsx'), 'utf8');
  const crossSrc = fs.readFileSync(path.join(rootDir, 'src', 'components', 'DailyCrossPromoStrip.jsx'), 'utf8');
  const testPromoSrc = fs.readFileSync(path.join(rootDir, 'src', 'components', 'TestSeriesPromo.jsx'), 'utf8');
  assert.ok(globalBarSrc.includes('HOT · LIVE CONTEST'), 'GlobalLiveContestBar missing HOT contest state');
  assert.ok(navSrc.includes('🔥 HOT'), 'Navbar missing 🔥 HOT Live Tests badge');
  assert.ok(sideSrc.includes('🔥 HOT'), 'SidePanel missing 🔥 HOT Live Contest badge');
  assert.ok(crossSrc.includes('HOT CONTEST'), 'DailyCrossPromoStrip missing HOT CONTEST promotion card');
  assert.ok(testPromoSrc.includes('HOT Live Contest'), 'TestSeriesPromo missing HOT Live Contest button');

  // Verify ALL live tests require sign-in (never playable anonymously)
  assert.equal(isLivePortalTest({ id: 'live_daily_20261215' }), true);
  assert.equal(isLivePortalTest({ id: 'live_subject_20261215' }), true);
  assert.equal(isLivePortalTest({ id: 'live_mega_2026_w51' }), true);
  assert.equal(isLivePortalTest({ id: 'live_practice_20261215_daily' }), true);
  assert.equal(isLivePortalTest({ isLiveDaily: true }), true);
  assert.equal(isLivePortalTest({ isLiveMegaMock: true }), true);
  assert.equal(isLivePortalTest({ id: 'rrb-alp-2024-cbt1-2024-11-25-shift-1', isFreeDemo: true }), false);

  const appSrc = fs.readFileSync(path.join(rootDir, 'src', 'App.jsx'), 'utf8');
  assert.ok(appSrc.includes('isLivePortalTest(test)'), 'App.jsx getTestAccess must require login for all live tests');
});
