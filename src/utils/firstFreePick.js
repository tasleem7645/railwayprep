// First-free-test pick logic (pure, unit-checked by
// scripts/test_first_free_pick.mjs).
//
// Rules that must never regress:
//  - Board guard: an SSC preference can only ever pick an SSC paper and a
//    Railway preference only a Railway paper. No cross-board fallback —
//    when nothing matches, return null and let the UI show that exam's
//    own mocks/checker instead of another board's test.
//  - Only guest-free full papers are picked (isGuestDemoTest), so the
//    one-tap Start never hits a login wall or Pass Pro gate.
//  - A student with a saved (paused) session gets Continue/Resume, not a
//    first-free card; a paper already attempted is never re-picked.
import { examById } from './examPreferences.js';
import { isGuestDemoTest } from './testAccess.js';

// Preference id -> examYear prefixes that belong to that exam in the
// catalog. Seed entries also carry homePrefId, which wins when present.
export const PREF_EXAMYEAR_PREFIXES = {
  'rrb-alp': ['alp-'],
  'rrb-ntpc-grad': ['ntpc-grad-'],
  'rrb-ntpc-ug': ['ntpc-ug-'],
  'rrb-group-d': ['groupd-'],
  'rrb-technician': ['tech3-', 'tech1-'],
  'rrb-je': ['je-'],
  'rrb-rpf': ['rpf-'],
  'ssc-gd': ['ssc-gd-'],
  'ssc-mts': ['ssc-mts-'],
  'ssc-cgl': ['ssc-cgl'],
  'ssc-chsl': ['ssc-chsl'],
  'ssc-stenographer': ['ssc-stenographer'],
  'ssc-si-dp-capf': ['ssc-si-'],
  'ssc-jht': ['ssc-jht'],
  'ssc-dp-head-constable': ['ssc-dp-hc'],
  'ssc-dp-driver': ['ssc-dp-driver'],
  'ssc-je': ['ssc-je-'],
  'ssc-selection-post': ['ssc-selection'],
  'ssc-delhi-police': ['ssc-dp-constable'],
};

export function boardOfPref(prefId) {
  const meta = examById(prefId);
  if (!meta) return null;
  if (meta.board === 'SSC') return 'ssc';
  if (meta.board === 'Railway (RRB)') return 'railway';
  return 'other';
}

export function boardOfTest(test) {
  const ey = String(test?.examYear || '');
  const id = String(test?.id || '');
  if (ey.startsWith('ssc-') || id.startsWith('ssc-')) return 'ssc';
  if (test?.homePrefId) return boardOfPref(test.homePrefId);
  return 'railway';
}

export function testMatchesPref(test, prefId) {
  if (!test || !prefId) return false;
  if (test.homePrefId) return test.homePrefId === prefId;
  const prefixes = PREF_EXAMYEAR_PREFIXES[prefId] || [];
  const ey = String(test.examYear || '');
  return prefixes.some((p) => ey.startsWith(p));
}

function isFullPaper(test) {
  return String(test?.category || '').startsWith('full');
}

/**
 * Pick the one-tap first free full paper for a preference.
 * Returns null when: a saved session exists (Resume wins), the exam has
 * no guest-free full paper in the pool, or every match was attempted.
 */
export function pickFirstFreeTest({
  prefId,
  tests = [],
  savedSessions = [],
  attemptSummaries = {},
  isGuest = isGuestDemoTest,
} = {}) {
  if (!prefId || !Array.isArray(tests) || !tests.length) return null;
  const board = boardOfPref(prefId);
  if (!board || board === 'other') return null;
  if (Array.isArray(savedSessions) && savedSessions.some((s) => s?.testId)) return null;
  const candidates = tests.filter(
    (t) =>
      t &&
      isFullPaper(t) &&
      boardOfTest(t) === board &&
      testMatchesPref(t, prefId) &&
      isGuest(t) &&
      !attemptSummaries?.[t.id]
  );
  return candidates[0] || null;
}

// Homepage default when no exam is chosen yet: a real Railway free paper
// (NTPC Graduate) so the first screen is never blank, with the exam
// chips right there to switch in one tap.
export const DEFAULT_HOME_PREF_ID = 'rrb-ntpc-grad';
