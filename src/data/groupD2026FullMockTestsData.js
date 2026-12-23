// RRB Group D Full Mocks (2026 Pattern) — exam-pattern full mocks on the
// last held Level-1 pattern (CEN 09/2025): General Science 25,
// Mathematics 25, Reasoning 30, General Awareness & Current Affairs 20
// (100 Qs,
// 90 mins, -1/3 negative marking). Current affairs questions cover only
// the latest months and are refreshed as the exam approaches.
// 15-mock series: Mock 01 pilot (preview-first, 2026-12-22).
// SECTION-WISE ORDER RULE (user, 2026-12-22): Group D papers are NOT
// mixed like ALP — questions stay in section blocks in the real paper
// order (verified on all 149 site shift papers, 2024+2025 cycles):
// General Science 25 -> Mathematics 25 -> Reasoning 30 -> GA 20.
// Every mock in this series must follow this block order.
const BASE = {
  examYear: 'groupd-2026-full-mock',
  examCycle: '2026',
  cen: 'Level-1 Pattern',
  exam: 'RRB Group D Level-1',
  stage: 'Level-1 CBT',
  positiveMarks: 1.0,
  negativeMarks: 0.33,
};

const SECTIONALS = [
  { key: 'science', label: 'General Science', questions: 25, minutes: 22, badgeColor: 'emerald' },
  { key: 'maths', label: 'Mathematics', questions: 25, minutes: 23, badgeColor: 'indigo' },
  { key: 'reasoning', label: 'General Intelligence & Reasoning', questions: 30, minutes: 27, badgeColor: 'purple' },
  { key: 'ga', label: 'General Awareness & Current Affairs', questions: 20, minutes: 18, badgeColor: 'amber' },
];

// Access: Mocks 01-03 free, 04-05 login, 06-15 Pass Pro.
// Shift-wise difficulty (like real Railway shifts): some shifts easy, some
// moderate, some tough, and in each shift a different portion is the tough
// portion. shiftLevel/toughPortion are shown only on the result screen,
// never in the title/card or before/during the test.
const MOCKS = [
  { no: '01', accessTier: 'free', shiftLevel: 'moderate', toughPortion: 'Mathematics' },
  { no: '02', accessTier: 'free', shiftLevel: 'easy', toughPortion: 'General Intelligence & Reasoning' },
  { no: '03', accessTier: 'free', shiftLevel: 'tough', toughPortion: 'General Science' },
  { no: '04', accessTier: 'login', shiftLevel: 'moderate', toughPortion: 'General Intelligence & Reasoning' },
  { no: '05', accessTier: 'login', shiftLevel: 'easy', toughPortion: 'Mathematics' },
  { no: '06', accessTier: 'pass', shiftLevel: 'tough', toughPortion: 'Mathematics + Reasoning' },
  { no: '07', accessTier: 'pass', shiftLevel: 'moderate', toughPortion: 'General Science' },
  { no: '08', accessTier: 'pass', shiftLevel: 'easy', toughPortion: 'General Intelligence & Reasoning' },
  { no: '09', accessTier: 'pass', shiftLevel: 'tough', toughPortion: 'Mathematics + Science' },
  { no: '10', accessTier: 'pass', shiftLevel: 'moderate', toughPortion: 'General Intelligence & Reasoning' },
  { no: '11', accessTier: 'pass', shiftLevel: 'tough', toughPortion: 'Reasoning + Science' },
  { no: '12', accessTier: 'pass', shiftLevel: 'easy', toughPortion: 'Mathematics' },
  { no: '13', accessTier: 'pass', shiftLevel: 'moderate', toughPortion: 'General Science' },
  { no: '14', accessTier: 'pass', shiftLevel: 'tough', toughPortion: 'Reasoning + Mathematics' },
  { no: '15', accessTier: 'pass', shiftLevel: 'moderate', toughPortion: 'Mathematics' },
];

function mockTests({ no, accessTier, shiftLevel, toughPortion }) {
  const file = `./groupD2026FullMock${no}Bilingual.json`;
  const access = { accessTier, ...(accessTier === 'free' ? { isFreeDemo: true } : {}) };
  return [
    {
      ...BASE,
      ...access,
      id: `rrb-groupd-full-mock-${no}`,
      title: `RRB Group D Full Mock Test ${no}`,
      subTitle: '100 Questions • 90 Minutes • Exam Pattern • Bilingual with solutions',
      description:
        'Full mock set on the latest Group D Level-1 pattern and the topic weightage of previous papers: General Science 25, Mathematics 25, Reasoning 30 and General Awareness & Current Affairs 20, section-wise like the real paper, with current affairs from the latest months.',
      category: 'full-mock',
      badge: 'Full Mocks • 2026 Pattern',
      badgeColor: 'teal',
      durationMinutes: 90,
      totalQuestions: 100,
      maxMarks: 100,
      sections: [
        'General Science',
        'Mathematics',
        'General Intelligence & Reasoning',
        'General Awareness & Current Affairs',
      ],
      sectionSummary: 'Level-1 Pattern: 25 Science • 25 Maths • 30 Reasoning • 20 GA & Current Affairs',
      shiftLevel,
      toughPortion,
      questionSource: { file },
    },
    ...SECTIONALS.map((s) => ({
      ...BASE,
      ...access,
      id: `rrb-groupd-full-mock-${no}-sec-${s.key}`,
      title: `RRB Group D Full Mock ${no}: ${s.label} Sectional`,
      subTitle: `${s.questions} Questions • ${s.label} • Bilingual with solutions`,
      category: 'sectional',
      badge: `Sectional • ${s.key === 'ga' ? 'GA & Current Affairs' : s.label}`,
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

export const GROUPD2026_FULL_MOCK_TESTS = MOCKS.flatMap(mockTests);
