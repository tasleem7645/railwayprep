// Lightweight homepage seed catalog (~3 KB) so `/` never preloads ~1 MB of test-series chunks.
// Full 2,642-test catalog loads lazily on first interaction, idle, or non-home navigation.

export const HOME_CATALOG_COUNTS = {
  total: 2642,
  'alp-2026-cbt1': 36,
  'ntpc-grad-2025': 144,
  'groupd-2025': 52,
  // Patched by scripts/generateGroupD2024Metadata.mjs as 2024 data lands.
  'groupd-2024': 723,
  'tech3-2024': 115,
  'ntpc-grad-2024': 282,
  'ntpc-ug-2024': 368,
  'ntpc-ug-2025': 225,
  'alp-cbt2-a': 54,
  'alp-cbt2-part-b': 77,
};

// Real per-exam counts from the full catalog (2,642 tests, verified 2026-12-14):
// NTPC 1,019 (Grad 2025 144 + Grad 2024 282 + UG 2024 368 + UG 2025 CBT-1 225); ALP 459; Group D 775
// (2025 52 + 2024 723); Technician 115; JE 274 (CBT-1 2024 77 + 2025 68 + CBT-2 2024 129).
// Whoever merges another series next must recount, not just add.
export const HOME_EXAM_TEST_COUNTS = {
  ntpc: 1019,
  alp: 459,
  groupd: 775,
  technician: 115,
  je: 274,
};

import { enrichTestsWithCycleMeta } from '../utils/testCycleMeta';

export const FEATURED_HOME_TESTS = enrichTestsWithCycleMeta([
  {
    id: 'rrb-alp-2026-cbt1-shift1',
    examYear: 'alp-2026-cbt1',
    title: 'RRB ALP 2026 CBT-1: 03 Nov Shift 1 Official Full Paper',
    subTitle: 'Original Bilingual Paper as per RRB TCS iON Official Answer Key',
    exam: 'RRB ALP 2026',
    stage: 'CBT-1',
    category: 'full-shift',
    badge: 'Official Answer Key',
    badgeColor: 'emerald',
    shiftDate: '03/11/2026',
    shiftTime: '9:00 AM - 10:00 AM',
    shiftName: '03 Nov Shift 1',
    durationMinutes: 60,
    totalQuestions: 75,
    maxMarks: 75,
    positiveMarks: 1,
    negativeMarks: 0.33,
    sections: ['All Sections', 'General Science', 'Mathematics', 'General Intelligence & Reasoning'],
    sectionDistribution: { 'General Science': 10, Mathematics: 24, 'General Intelligence & Reasoning': 41 },
    sectionSummary: 'Covers: General Science & GK (10), Maths (24), Reasoning (41)',
    questionSource: { file: './alp2026Shift1Bilingual.json' },
  },
  {
    id: 'rrb-ntpc-grad-2025-shift1',
    examYear: 'ntpc-grad-2025',
    stage: 'CBT-1',
    category: 'full-mock',
    ntpcGradShiftNo: 1,
    title: 'RRB NTPC Graduate 2025: 16 Mar Shift 1 (Paper 1)',
    titleHi: 'आरआरबी NTPC ग्रेजुएट 2025: 16 Mar Shift 1 (पेपर 1)',
    subTitle: '100 Qs • 90 Mins • GA 40 | Maths 30 | Reasoning 30',
    exam: 'RRB NTPC Graduate CEN 06/2025',
    badge: 'Shift 1 · 16 Mar Shift 1 (FREE DEMO)',
    badgeColor: 'emerald',
    isFreeDemo: true,
    shiftDate: '16 Mar 2026',
    shiftTime: '09:00 - 10:30',
    shiftName: '16 Mar 2026 Shift 1 (Paper 1)',
    durationMinutes: 90,
    totalQuestions: 100,
    maxMarks: 100,
    positiveMarks: 1,
    negativeMarks: 0.33,
    sections: ['General Awareness', 'Mathematics', 'General Intelligence & Reasoning'],
    sectionDistribution: { 'General Awareness': 40, Mathematics: 30, 'General Intelligence & Reasoning': 30 },
    sectionSummary: 'GA: 40 Qs | Maths: 30 Qs | Reasoning: 30 Qs',
    questionSource: { file: './ntpcgrad/rrbNtpcGrad2025_shift1.json' },
  },
  {
    id: 'rrb-ntpc-grad-2024-shift1',
    examYear: 'ntpc-grad-2024',
    stage: 'CBT-1',
    category: 'full-mock',
    ntpcGradShiftNo: 1,
    title: 'RRB NTPC Graduate 2024: 05 Jun Shift 1 (Paper 1)',
    titleHi: 'आरआरबी NTPC ग्रेजुएट 2024: 05 Jun Shift 1 (पेपर 1)',
    subTitle: '100 Qs • 90 Mins • GA 40 | Maths 30 | Reasoning 30',
    exam: 'RRB NTPC Graduate CEN 05/2024',
    badge: 'Shift 1 · 05 Jun Shift 1 (FREE DEMO)',
    badgeColor: 'emerald',
    isFreeDemo: true,
    shiftDate: '05 Jun 2025',
    shiftTime: '09:00 - 10:30',
    shiftName: '05 Jun 2025 Shift 1 (Paper 1)',
    durationMinutes: 90,
    totalQuestions: 100,
    maxMarks: 100,
    positiveMarks: 1,
    negativeMarks: 0.33,
    sections: ['General Awareness', 'Mathematics', 'General Intelligence & Reasoning'],
    sectionDistribution: { 'General Awareness': 40, Mathematics: 30, 'General Intelligence & Reasoning': 30 },
    sectionSummary: 'GA: 40 Qs | Maths: 30 Qs | Reasoning: 30 Qs',
    questionSource: { file: './ntpcgrad/rrbNtpcGrad2024_shift1.json' },
  },
  {
    id: 'rrb-tech3-2024-shift1',
    examYear: 'tech3-2024',
    stage: 'CBT',
    category: 'full-mock',
    tech3ShiftNo: 1,
    title: 'RRB Tech Grade III 2024: 20 Dec 2024 (Shift 2)',
    titleHi: 'आरआरबी टेक्नीशियन ग्रेड-III 2024: 20 Dec 2024 (शिफ्ट 2)',
    subTitle: '100 Qs • 90 Mins • Sci 39 | Maths 27 | Reas 24 | GA 10',
    exam: 'RRB Technician Gr-III (CEN 02/2024)',
    badge: '20 Dec S2 (FREE DEMO)',
    badgeColor: 'emerald',
    isFreeDemo: true,
    shiftDate: '20 Dec 2024',
    shiftTime: '12:45 PM - 2:15 PM',
    shiftName: '20 Dec 2024 Shift 2',
    durationMinutes: 90,
    totalQuestions: 100,
    maxMarks: 100,
    positiveMarks: 1,
    negativeMarks: 0.33,
    sections: ['General Science', 'Mathematics', 'General Intelligence & Reasoning', 'General Awareness'],
    sectionDistribution: { 'General Science': 39, Mathematics: 27, 'General Intelligence & Reasoning': 24, 'General Awareness': 10 },
    sectionSummary: 'Science: 39 Qs | Maths: 27 Qs | Reasoning: 24 Qs | GA: 10 Qs',
    questionSource: { file: './tech3/rrbTech3_2024_shift1.json' },
  },
  {
    id: 'rrb-groupd-2025-shift1',
    examYear: 'groupd-2025',
    stage: 'Level-1',
    category: 'full-mock',
    groupDShiftNo: 1,
    title: 'RRB Group D 2025: 03 Aug 2026 (Shift 1)',
    titleHi: 'आरआरबी ग्रुप डी 2025: 03 Aug 2026 (शिफ्ट 1)',
    subTitle: '100 Qs • 90 Mins • All 4 Sections Official Level-1 Question Paper',
    exam: 'RRB Group D 2025 Level-1',
    badge: '03 Aug 2026 S1 (FREE DEMO)',
    badgeColor: 'emerald',
    isFreeDemo: true,
    shiftDate: '03 Aug 2026',
    shiftTime: '9:00 AM - 10:30 AM',
    shiftName: '03 Aug 2026 Shift 1',
    durationMinutes: 90,
    totalQuestions: 100,
    maxMarks: 100,
    positiveMarks: 1,
    negativeMarks: 0.33,
    sections: ['General Science', 'Mathematics', 'General Intelligence & Reasoning', 'General Awareness & Current Affairs'],
    sectionDistribution: { 'General Science': 25, Mathematics: 25, 'General Intelligence & Reasoning': 30, 'General Awareness & Current Affairs': 20 },
    sectionSummary: 'General Science: 25 Qs | Mathematics: 25 Qs | Reasoning: 30 Qs | GA: 20 Qs',
    questionSource: { file: './groupd/rrbGroupD2025_shift1.json' },
  },
]);

let catalogPromise = null;

export function loadFullRailwayTests() {
  if (!catalogPromise) {
    catalogPromise = Promise.all([
      import('./mockTestData'),
      import('./tradeTestsData'),
      import('./alp2024Cbt2PartBTestsData'),
      import('./groupDTestsData'),
      import('./groupD2024TestsData'),
      import('./ntpcUgTestsData'),
      import('./ntpcUg2025Cbt1TestsData'),
      import('./ntpcGradTestsData'),
      import('./ntpcGrad2024TestsData'),
      import('./tech3TestsData'),
    ])
      .then(([alp, trade, partB2024, gd, gd2024, ug, ug25, g25, g24, tech3]) => enrichTestsWithCycleMeta([
        ...(alp.RAILWAY_TESTS || []),
        ...(trade.CBT2_PART_B_TESTS || []),
        ...(partB2024.ALP2024_CBT2_PART_B_TESTS || []),
        ...(gd.GROUP_D_TESTS || []),
        ...(gd2024.GROUP_D_2024_TESTS || []),
        ...(ug.NTPC_UG_TESTS || []),
        ...(ug25.NTPC_UG_2025_CBT1_TESTS || []),
        ...(g25.NTPC_GRAD_TESTS || []),
        ...(g24.NTPC_GRAD_2024_TESTS || []),
        ...(tech3.TECH3_TESTS || []),
      ]))
      .catch((err) => {
        catalogPromise = null;
        throw err;
      });
  }
  return catalogPromise;
}
