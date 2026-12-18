// Single source of truth for user-facing catalog counts.
//
// These are floor ("+") claims, deliberately at or below the real catalog
// size so every surface can show the same number without overstating:
// - Mock-test catalog currently holds 4,253 tests (verified 2026-12-17:
//   3,117 RRB — ALP 459, NTPC 1,079, Group D 775, Technician 164, JE 274,
//   RPF 366 — plus 567 SSC GD, 409 SSC MTS and 160 SSC CGL Tier-II;
//   src/data/featuredHomeTests.js
//   HOME_CATALOG_COUNTS.total). The 4,780+ label is RRB + SSC combined.
// - PYQ weightage corpus currently holds 21,525 questions across 220 shifts
//   (src/data/pyqWeightageStatsData.js summary.totalUniqueQuestions).
// Exact per-exam / per-chapter figures inside analytics views still come
// from their data files; headline marketing counts must use these labels.
export const TEST_COUNT_LABEL = '4,780+';
export const PYQ_COUNT_LABEL = '21,483+';
