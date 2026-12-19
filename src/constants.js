// Single source of truth for user-facing catalog counts.
//
// These are floor ("+") claims, deliberately at or below the real catalog
// size so every surface can show the same number without overstating:
// - Mock-test catalog currently holds 6,759 tests (recounted 2026-12-19:
//   3,117 RRB — ALP 459, NTPC 1,079, Group D 775, Technician 164, JE 274,
//   RPF 366 — plus 3,642 SSC: 567 GD, 409 MTS, 498 CGL Tier-I, 160 CGL
//   Tier-II, 469 CHSL Tier-I, 63 CHSL Tier-II, 383 Delhi Police
//   Constable, 201 Selection Post Phase-13, 187 Stenographer, 174 JE Civil,
//   129 JE Electrical, 108 JE Mechanical and 294 SI Delhi Police & CAPF; src/data/featuredHomeTests.js HOME_CATALOG_COUNTS.total).
//   The 6,750+ label is RRB + SSC combined.
// - PYQ weightage corpus currently holds 21,525 questions across 220 shifts
//   (src/data/pyqWeightageStatsData.js summary.totalUniqueQuestions).
// Exact per-exam / per-chapter figures inside analytics views still come
// from their data files; headline marketing counts must use these labels.
export const TEST_COUNT_LABEL = '6,750+';
export const PYQ_COUNT_LABEL = '21,483+';
