// ALP CBT-2 Part B Trade Mocks (2026 Pattern) — qualifying trade mocks
// (75 Qs, 60 mins, -1/3 negative marking, 35% qualifying) set on the DGT
// ITI trade syllabus with the chapter weightage and question types of the
// previous Part B papers. Batch 1: Electrician + Fitter, 5 mocks each.
// Batch 2: Mechanic Diesel + Electronics Mechanic + Mechanic Motor
// Vehicle, 5 mocks each. Medium trades (RAC, Turner, Machinist, Wireman,
// Instrument Mechanic, Tractor Mechanic): 3 mocks each. Small trades
// (Mechanic Radio & TV, Armature & Coil Winder, Millwright Maintenance
// Mechanic): 2 mocks each.
// Access per trade: Mock 01 free, Mock 02 login, Mocks 03-05 Pass Pro;
// small trades Mock 01 free, Mock 02 Pass Pro.
const TRADES = [
  { key: 'electrician', name: 'Electrician', branch: 'Electrical', mocks: 5 },
  { key: 'fitter', name: 'Fitter', branch: 'Mechanical', mocks: 5 },
  { key: 'diesel', name: 'Mechanic Diesel', branch: 'Automobile', mocks: 5 },
  { key: 'electronics', name: 'Electronics Mechanic', branch: 'Electronics', mocks: 5 },
  { key: 'mmv', name: 'Mechanic Motor Vehicle', branch: 'Automobile', mocks: 5 },
  { key: 'rac', name: 'Refrigeration & AC Mechanic', branch: 'Mechanical', mocks: 3 },
  { key: 'turner', name: 'Turner', branch: 'Mechanical', mocks: 3 },
  { key: 'machinist', name: 'Machinist', branch: 'Mechanical', mocks: 3 },
  { key: 'wireman', name: 'Wireman', branch: 'Electrical', mocks: 3 },
  { key: 'instrument', name: 'Instrument Mechanic', branch: 'Electronics', mocks: 3 },
  { key: 'tractor', name: 'Tractor Mechanic', branch: 'Automobile', mocks: 3 },
  { key: 'radio-tv', name: 'Mechanic Radio & TV', branch: 'Electronics', mocks: 2 },
  { key: 'armature', name: 'Armature & Coil Winder', branch: 'Electrical', mocks: 2 },
  { key: 'millwright', name: 'Millwright Maintenance Mechanic', branch: 'Mechanical', mocks: 2 },
];

const ACCESS = [
  { no: '01', accessTier: 'free', badge: 'FREE', badgeColor: 'emerald' },
  { no: '02', accessTier: 'login', badge: 'FREE LOGIN', badgeColor: 'amber' },
  { no: '03', accessTier: 'pass', badge: 'PRO', badgeColor: 'blue' },
  { no: '04', accessTier: 'pass', badge: 'PRO', badgeColor: 'blue' },
  { no: '05', accessTier: 'pass', badge: 'PRO', badgeColor: 'blue' },
];

export const ALP2026_CBT2_PARTB_MOCK_TESTS = TRADES.flatMap(({ key, name, branch, mocks }) =>
  (mocks === 2 ? [ACCESS[0], ACCESS[2]] : ACCESS.slice(0, mocks)).map(({ no, accessTier, badge, badgeColor }) => ({
    id: `rrb-alp-cbt2-partb-${key}-mock-${no}`,
    examYear: 'alp-2026-cbt2-partb-mock',
    examCycle: '2026',
    cen: 'CEN 01/2026',
    stage: 'CBT-2 Part B',
    category: 'cbt2-part-b',
    trade: name,
    tradeKey: key,
    branch,
    accessTier,
    ...(accessTier === 'free' ? { isFreeDemo: true } : {}),
    title: `ALP CBT-2 Part B ${name} Mock Test ${no}`,
    subTitle: '75 Questions • 60 Minutes • Qualifying Trade Mock • Bilingual with solutions',
    description:
      `Qualifying trade mock on the DGT ITI ${name} syllabus, with the chapter weightage and question types of previous ALP CBT-2 Part B papers. Part B is qualifying only: 35% (26.25 marks) is required to qualify.`,
    exam: `RRB ALP CBT-2 Part B (${name})`,
    badge: `${name} Mock ${no} (${badge})`,
    badgeColor,
    durationMinutes: 60,
    totalQuestions: 75,
    maxMarks: 75,
    positiveMarks: 1.0,
    negativeMarks: 0.33,
    sections: [`Part B: ${name}`],
    sectionSummary: `Trade Qualifying Mock: 75 Technical Questions (35% = 26.25 Marks to Qualify)`,
    questionSource: { file: `./trades/alp2026Cbt2PartB_${key}_mock${no}.json` },
  })),
);
