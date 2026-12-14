// Single source of truth for user-facing catalog counts.
//
// These are floor ("+") claims, deliberately at or below the real catalog
// size so every surface can show the same number without overstating:
// - Mock-test catalog currently holds 2,184 tests (verified 2026-12-14:
//   ALP 355 incl. Part A/B, NTPC 794, Group D 775, Technician 115, JE 145;
//   src/data/featuredHomeTests.js HOME_CATALOG_COUNTS.total).
// - PYQ weightage corpus currently holds 21,525 questions across 220 shifts
//   (src/data/pyqWeightageStatsData.js summary.totalUniqueQuestions).
// Exact per-exam / per-chapter figures inside analytics views still come
// from their data files; headline marketing counts must use these labels.
export const TEST_COUNT_LABEL = '2,180+';
export const PYQ_COUNT_LABEL = '21,483+';
