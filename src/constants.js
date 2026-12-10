// Single source of truth for user-facing catalog counts.
//
// These are floor ("+") claims, deliberately at or below the real catalog
// size so every surface can show the same number without overstating:
// - Mock-test catalog currently holds 1,077 tests
//   (src/data/featuredHomeTests.js HOME_CATALOG_COUNTS.total).
// - PYQ weightage corpus currently holds 21,525 questions across 220 shifts
//   (src/data/pyqWeightageStatsData.js summary.totalUniqueQuestions).
// Exact per-exam / per-chapter figures inside analytics views still come
// from their data files; headline marketing counts must use these labels.
export const TEST_COUNT_LABEL = '1,075+';
export const PYQ_COUNT_LABEL = '21,483+';
