// RRB ALP CBT-2 Full Mocks (2026 Pattern) — exam-pattern full mocks for the
// CEN 01/2026 CBT-2 Part A paper (100 Qs, 90 mins, -1/3 negative marking).
// Pattern and topic weightage are based on previous papers; questions are
// set to the ALP CBT-2 Part A level. 20-mock series: Mock 01 pilot approved
// 2026-12-22, Mocks 02-06 added in Batch 1 (preview-first).
const BASE = {
  examYear: 'alp-2026-cbt2-full-mock',
  examCycle: '2026',
  cen: 'CEN 01/2026',
  exam: 'RRB ALP CBT-2 Part A',
  stage: 'CBT-2',
  positiveMarks: 1.0,
  negativeMarks: 0.33,
};

const SECTIONALS = [
  { key: 'bse', label: 'Basic Science & Engineering', questions: 45, minutes: 40, badgeColor: 'amber' },
  { key: 'maths', label: 'Mathematics', questions: 27, minutes: 25, badgeColor: 'indigo' },
  { key: 'reasoning', label: 'General Intelligence & Reasoning', questions: 28, minutes: 25, badgeColor: 'purple' },
];

// Access: Mocks 01-03 free, 04-05 login, 06 onwards Pass Pro.
// Shift-wise difficulty (like real Railway shifts): some shifts easy, some
// moderate, some tough, and in each shift a different portion is the tough
// portion. shiftLevel/toughPortion are shown only on the result screen,
// never in the title/card or before/during the test.
const MOCKS = [
  { no: '01', accessTier: 'free', shiftLevel: 'moderate', toughPortion: 'Mathematics' },
  { no: '02', accessTier: 'free', shiftLevel: 'easy', toughPortion: 'Basic Science & Engineering' },
  { no: '03', accessTier: 'free', shiftLevel: 'tough', toughPortion: 'General Intelligence & Reasoning' },
  { no: '04', accessTier: 'login', shiftLevel: 'moderate', toughPortion: 'Basic Science & Engineering' },
  { no: '05', accessTier: 'login', shiftLevel: 'easy', toughPortion: 'Mathematics' },
  { no: '06', accessTier: 'pass', shiftLevel: 'tough', toughPortion: 'Mathematics + Basic Science & Engineering' },
  { no: '07', accessTier: 'pass', shiftLevel: 'moderate', toughPortion: 'General Intelligence & Reasoning' },
  { no: '08', accessTier: 'pass', shiftLevel: 'tough', toughPortion: 'Basic Science & Engineering' },
  { no: '09', accessTier: 'pass', shiftLevel: 'easy', toughPortion: 'General Intelligence & Reasoning' },
  { no: '10', accessTier: 'pass', shiftLevel: 'moderate', toughPortion: 'Mathematics' },
  { no: '11', accessTier: 'pass', shiftLevel: 'tough', toughPortion: 'General Intelligence & Reasoning + Basic Science & Engineering' },
  { no: '12', accessTier: 'pass', shiftLevel: 'easy', toughPortion: 'Basic Science & Engineering' },
  { no: '13', accessTier: 'pass', shiftLevel: 'moderate', toughPortion: 'General Intelligence & Reasoning' },
  { no: '14', accessTier: 'pass', shiftLevel: 'tough', toughPortion: 'Mathematics' },
  { no: '15', accessTier: 'pass', shiftLevel: 'moderate', toughPortion: 'Basic Science & Engineering' },
  { no: '16', accessTier: 'pass', shiftLevel: 'easy', toughPortion: 'Mathematics' },
  { no: '17', accessTier: 'pass', shiftLevel: 'tough', toughPortion: 'General Intelligence & Reasoning' },
  { no: '18', accessTier: 'pass', shiftLevel: 'moderate', toughPortion: 'Mathematics' },
  { no: '19', accessTier: 'pass', shiftLevel: 'easy', toughPortion: 'Basic Science & Engineering' },
  { no: '20', accessTier: 'pass', shiftLevel: 'tough', toughPortion: 'Mathematics + Basic Science & Engineering' },
];

function mockTests({ no, accessTier, shiftLevel, toughPortion }) {
  const file = `./alp2026Cbt2FullMock${no}Bilingual.json`;
  const access = { accessTier, ...(accessTier === 'free' ? { isFreeDemo: true } : {}) };
  return [
    {
      ...BASE,
      ...access,
      id: `rrb-alp-cbt2-full-mock-${no}`,
      title: `ALP CBT-2 Full Mock Test ${no}`,
      subTitle: '100 Questions • 90 Minutes • Exam Pattern • Bilingual with solutions',
      description:
        'Full mock set on the latest ALP CBT-2 Part A pattern and the topic weightage of previous papers: Basic Science & Engineering 45, Mathematics 27 and General Intelligence & Reasoning 28.',
      category: 'full-mock',
      badge: 'Full Mocks • 2026 Pattern',
      badgeColor: 'teal',
      durationMinutes: 90,
      totalQuestions: 100,
      maxMarks: 100,
      sections: ['Basic Science & Engineering', 'Mathematics', 'General Intelligence & Reasoning'],
      sectionSummary: 'Part A Pattern: 45 Basic Science & Engineering • 27 Mathematics • 28 Reasoning',
      shiftLevel,
      toughPortion,
      questionSource: { file },
    },
    ...SECTIONALS.map((s) => ({
      ...BASE,
      ...access,
      id: `rrb-alp-cbt2-full-mock-${no}-sec-${s.key}`,
      title: `ALP CBT-2 Full Mock ${no}: ${s.label} Sectional`,
      subTitle: `${s.questions} Questions • ${s.label} • Bilingual with solutions`,
      category: 'sectional',
      badge: `Sectional • ${s.key === 'bse' ? 'BS&E' : s.label}`,
      badgeColor: s.badgeColor,
      durationMinutes: s.minutes,
      totalQuestions: s.questions,
      maxMarks: s.questions,
      sections: [s.label],
      sectionSummary: `Covers: ${s.label} (${s.questions} Questions)`,
      questionSource: { file, sectionFilter: s.label, reindex: true },
    })),
  ];
}

export const ALP2026_CBT2_FULL_MOCK_TESTS = MOCKS.flatMap(mockTests);
