// RRB JE 2025 CBT-1 (CEN 05/2025) — 7 full shifts, subject sectionals and chapter-wise sets.
// 700 bilingual questions (Maths 30, Reasoning 25, GA 15, General Science 30 per shift), held Feb 2026,
// kept in the 2025 exam cycle. Hindi options realigned to English A-D order, correctIndex == correctIndexHi for all 700.
export const JE2025_CBT1_TESTS = [
  {
    id: 'rrb-je-2025-cbt1-mock-01', examYear: 'je-2025-cbt1', examCycle: '2025', cen: 'CEN 05/2025',
    title: 'RRB JE 2025 CBT-1: Full Mock Test (19 Feb 2026 Shift 1)',
    subTitle: '100 Qs • 90 Mins • Maths, Reasoning, General Awareness & General Science',
    exam: 'RRB JE CBT-1', stage: 'CBT-1', category: 'official', badge: 'CBT-1 • 2025', badgeColor: 'teal',
    isFreeDemo: true, accessTier: 'free', shiftDate: '19/02/2026', shiftTime: 'Shift 1 (9:00 AM - 10:30 AM)', shiftName: '19 Feb 2026 Shift 1',
    durationMinutes: 90, totalQuestions: 100, maxMarks: 100, positiveMarks: 1.0, negativeMarks: 0.33,
    sections: ['Mathematics', 'General Intelligence & Reasoning', 'General Awareness', 'General Science'],
    sectionSummary: 'CBT-1 Pattern: 30 Maths • 25 Reasoning • 15 General Awareness • 30 General Science',
    questionSource: { file: './je2025Cbt1-2026-02-19Shift1Bilingual.json' }
  },
  {
    id: 'rrb-je-2025-cbt1-sec-maths-s1', examYear: 'je-2025-cbt1', examCycle: '2025', cen: 'CEN 05/2025',
    title: 'RRB JE 2025 CBT-1: Maths Sectional (19 Feb 2026 Shift 1)',
    subTitle: '30 Questions • Maths • Bilingual with solutions',
    exam: 'RRB JE CBT-1', stage: 'CBT-1', category: 'sectional', badge: 'Sectional • Maths', badgeColor: 'indigo',
    isFreeDemo: true, accessTier: 'free', shiftDate: '19/02/2026', shiftTime: 'Shift 1 (9:00 AM - 10:30 AM)', shiftName: '19 Feb 2026 Shift 1',
    durationMinutes: 27, totalQuestions: 30, maxMarks: 30, positiveMarks: 1.0, negativeMarks: 0.33,
    sections: ['Mathematics'], sectionSummary: 'Covers: Maths (30 Questions)',
    questionSource: { file: './je2025Cbt1-2026-02-19Shift1Bilingual.json', sectionFilter: 'Mathematics', reindex: true }
  },
  {
    id: 'rrb-je-2025-cbt1-sec-reasoning-s1', examYear: 'je-2025-cbt1', examCycle: '2025', cen: 'CEN 05/2025',
    title: 'RRB JE 2025 CBT-1: Reasoning Sectional (19 Feb 2026 Shift 1)',
    subTitle: '25 Questions • Reasoning • Bilingual with solutions',
    exam: 'RRB JE CBT-1', stage: 'CBT-1', category: 'sectional', badge: 'Sectional • Reasoning', badgeColor: 'purple',
    isFreeDemo: true, accessTier: 'free', shiftDate: '19/02/2026', shiftTime: 'Shift 1 (9:00 AM - 10:30 AM)', shiftName: '19 Feb 2026 Shift 1',
    durationMinutes: 23, totalQuestions: 25, maxMarks: 25, positiveMarks: 1.0, negativeMarks: 0.33,
    sections: ['General Intelligence & Reasoning'], sectionSummary: 'Covers: Reasoning (25 Questions)',
    questionSource: { file: './je2025Cbt1-2026-02-19Shift1Bilingual.json', sectionFilter: 'General Intelligence & Reasoning', reindex: true }
  },
  {
    id: 'rrb-je-2025-cbt1-sec-ga-s1', examYear: 'je-2025-cbt1', examCycle: '2025', cen: 'CEN 05/2025',
    title: 'RRB JE 2025 CBT-1: General Awareness Sectional (19 Feb 2026 Shift 1)',
    subTitle: '15 Questions • General Awareness • Bilingual with solutions',
    exam: 'RRB JE CBT-1', stage: 'CBT-1', category: 'sectional', badge: 'Sectional • General Awareness', badgeColor: 'emerald',
    isFreeDemo: true, accessTier: 'free', shiftDate: '19/02/2026', shiftTime: 'Shift 1 (9:00 AM - 10:30 AM)', shiftName: '19 Feb 2026 Shift 1',
    durationMinutes: 14, totalQuestions: 15, maxMarks: 15, positiveMarks: 1.0, negativeMarks: 0.33,
    sections: ['General Awareness'], sectionSummary: 'Covers: General Awareness (15 Questions)',
    questionSource: { file: './je2025Cbt1-2026-02-19Shift1Bilingual.json', sectionFilter: 'General Awareness', reindex: true }
  },
  {
    id: 'rrb-je-2025-cbt1-sec-science-s1', examYear: 'je-2025-cbt1', examCycle: '2025', cen: 'CEN 05/2025',
    title: 'RRB JE 2025 CBT-1: General Science Sectional (19 Feb 2026 Shift 1)',
    subTitle: '30 Questions • General Science • Bilingual with solutions',
    exam: 'RRB JE CBT-1', stage: 'CBT-1', category: 'sectional', badge: 'Sectional • General Science', badgeColor: 'teal',
    isFreeDemo: true, accessTier: 'free', shiftDate: '19/02/2026', shiftTime: 'Shift 1 (9:00 AM - 10:30 AM)', shiftName: '19 Feb 2026 Shift 1',
    durationMinutes: 27, totalQuestions: 30, maxMarks: 30, positiveMarks: 1.0, negativeMarks: 0.33,
    sections: ['General Science'], sectionSummary: 'Covers: General Science (30 Questions)',
    questionSource: { file: './je2025Cbt1-2026-02-19Shift1Bilingual.json', sectionFilter: 'General Science', reindex: true }
  },
  {
    id: 'rrb-je-2025-cbt1-mock-02', examYear: 'je-2025-cbt1', examCycle: '2025', cen: 'CEN 05/2025',
    title: 'RRB JE 2025 CBT-1: Full Mock Test (19 Feb 2026 Shift 2)',
    subTitle: '100 Qs • 90 Mins • Maths, Reasoning, General Awareness & General Science',
    exam: 'RRB JE CBT-1', stage: 'CBT-1', category: 'official', badge: 'CBT-1 • 2025', badgeColor: 'teal',
    isFreeDemo: false, accessTier: 'pass', shiftDate: '19/02/2026', shiftTime: 'Shift 2 (12:45 PM - 2:15 PM)', shiftName: '19 Feb 2026 Shift 2',
    durationMinutes: 90, totalQuestions: 100, maxMarks: 100, positiveMarks: 1.0, negativeMarks: 0.33,
    sections: ['Mathematics', 'General Intelligence & Reasoning', 'General Awareness', 'General Science'],
    sectionSummary: 'CBT-1 Pattern: 30 Maths • 25 Reasoning • 15 General Awareness • 30 General Science',
    questionSource: { file: './je2025Cbt1-2026-02-19Shift2Bilingual.json' }
  },
  {
    id: 'rrb-je-2025-cbt1-sec-maths-s2', examYear: 'je-2025-cbt1', examCycle: '2025', cen: 'CEN 05/2025',
    title: 'RRB JE 2025 CBT-1: Maths Sectional (19 Feb 2026 Shift 2)',
    subTitle: '30 Questions • Maths • Bilingual with solutions',
    exam: 'RRB JE CBT-1', stage: 'CBT-1', category: 'sectional', badge: 'Sectional • Maths', badgeColor: 'indigo',
    isFreeDemo: false, accessTier: 'pass', shiftDate: '19/02/2026', shiftTime: 'Shift 2 (12:45 PM - 2:15 PM)', shiftName: '19 Feb 2026 Shift 2',
    durationMinutes: 27, totalQuestions: 30, maxMarks: 30, positiveMarks: 1.0, negativeMarks: 0.33,
    sections: ['Mathematics'], sectionSummary: 'Covers: Maths (30 Questions)',
    questionSource: { file: './je2025Cbt1-2026-02-19Shift2Bilingual.json', sectionFilter: 'Mathematics', reindex: true }
  },
  {
    id: 'rrb-je-2025-cbt1-sec-reasoning-s2', examYear: 'je-2025-cbt1', examCycle: '2025', cen: 'CEN 05/2025',
    title: 'RRB JE 2025 CBT-1: Reasoning Sectional (19 Feb 2026 Shift 2)',
    subTitle: '25 Questions • Reasoning • Bilingual with solutions',
    exam: 'RRB JE CBT-1', stage: 'CBT-1', category: 'sectional', badge: 'Sectional • Reasoning', badgeColor: 'purple',
    isFreeDemo: false, accessTier: 'pass', shiftDate: '19/02/2026', shiftTime: 'Shift 2 (12:45 PM - 2:15 PM)', shiftName: '19 Feb 2026 Shift 2',
    durationMinutes: 23, totalQuestions: 25, maxMarks: 25, positiveMarks: 1.0, negativeMarks: 0.33,
    sections: ['General Intelligence & Reasoning'], sectionSummary: 'Covers: Reasoning (25 Questions)',
    questionSource: { file: './je2025Cbt1-2026-02-19Shift2Bilingual.json', sectionFilter: 'General Intelligence & Reasoning', reindex: true }
  },
  {
    id: 'rrb-je-2025-cbt1-sec-ga-s2', examYear: 'je-2025-cbt1', examCycle: '2025', cen: 'CEN 05/2025',
    title: 'RRB JE 2025 CBT-1: General Awareness Sectional (19 Feb 2026 Shift 2)',
    subTitle: '15 Questions • General Awareness • Bilingual with solutions',
    exam: 'RRB JE CBT-1', stage: 'CBT-1', category: 'sectional', badge: 'Sectional • General Awareness', badgeColor: 'emerald',
    isFreeDemo: false, accessTier: 'pass', shiftDate: '19/02/2026', shiftTime: 'Shift 2 (12:45 PM - 2:15 PM)', shiftName: '19 Feb 2026 Shift 2',
    durationMinutes: 14, totalQuestions: 15, maxMarks: 15, positiveMarks: 1.0, negativeMarks: 0.33,
    sections: ['General Awareness'], sectionSummary: 'Covers: General Awareness (15 Questions)',
    questionSource: { file: './je2025Cbt1-2026-02-19Shift2Bilingual.json', sectionFilter: 'General Awareness', reindex: true }
  },
  {
    id: 'rrb-je-2025-cbt1-sec-science-s2', examYear: 'je-2025-cbt1', examCycle: '2025', cen: 'CEN 05/2025',
    title: 'RRB JE 2025 CBT-1: General Science Sectional (19 Feb 2026 Shift 2)',
    subTitle: '30 Questions • General Science • Bilingual with solutions',
    exam: 'RRB JE CBT-1', stage: 'CBT-1', category: 'sectional', badge: 'Sectional • General Science', badgeColor: 'teal',
    isFreeDemo: false, accessTier: 'pass', shiftDate: '19/02/2026', shiftTime: 'Shift 2 (12:45 PM - 2:15 PM)', shiftName: '19 Feb 2026 Shift 2',
    durationMinutes: 27, totalQuestions: 30, maxMarks: 30, positiveMarks: 1.0, negativeMarks: 0.33,
    sections: ['General Science'], sectionSummary: 'Covers: General Science (30 Questions)',
    questionSource: { file: './je2025Cbt1-2026-02-19Shift2Bilingual.json', sectionFilter: 'General Science', reindex: true }
  },
  {
    id: 'rrb-je-2025-cbt1-mock-03', examYear: 'je-2025-cbt1', examCycle: '2025', cen: 'CEN 05/2025',
    title: 'RRB JE 2025 CBT-1: Full Mock Test (19 Feb 2026 Shift 3)',
    subTitle: '100 Qs • 90 Mins • Maths, Reasoning, General Awareness & General Science',
    exam: 'RRB JE CBT-1', stage: 'CBT-1', category: 'official', badge: 'CBT-1 • 2025', badgeColor: 'teal',
    isFreeDemo: false, accessTier: 'pass', shiftDate: '19/02/2026', shiftTime: 'Shift 3 (4:30 PM - 6:00 PM)', shiftName: '19 Feb 2026 Shift 3',
    durationMinutes: 90, totalQuestions: 100, maxMarks: 100, positiveMarks: 1.0, negativeMarks: 0.33,
    sections: ['Mathematics', 'General Intelligence & Reasoning', 'General Awareness', 'General Science'],
    sectionSummary: 'CBT-1 Pattern: 30 Maths • 25 Reasoning • 15 General Awareness • 30 General Science',
    questionSource: { file: './je2025Cbt1-2026-02-19Shift3Bilingual.json' }
  },
  {
    id: 'rrb-je-2025-cbt1-sec-maths-s3', examYear: 'je-2025-cbt1', examCycle: '2025', cen: 'CEN 05/2025',
    title: 'RRB JE 2025 CBT-1: Maths Sectional (19 Feb 2026 Shift 3)',
    subTitle: '30 Questions • Maths • Bilingual with solutions',
    exam: 'RRB JE CBT-1', stage: 'CBT-1', category: 'sectional', badge: 'Sectional • Maths', badgeColor: 'indigo',
    isFreeDemo: false, accessTier: 'pass', shiftDate: '19/02/2026', shiftTime: 'Shift 3 (4:30 PM - 6:00 PM)', shiftName: '19 Feb 2026 Shift 3',
    durationMinutes: 27, totalQuestions: 30, maxMarks: 30, positiveMarks: 1.0, negativeMarks: 0.33,
    sections: ['Mathematics'], sectionSummary: 'Covers: Maths (30 Questions)',
    questionSource: { file: './je2025Cbt1-2026-02-19Shift3Bilingual.json', sectionFilter: 'Mathematics', reindex: true }
  },
  {
    id: 'rrb-je-2025-cbt1-sec-reasoning-s3', examYear: 'je-2025-cbt1', examCycle: '2025', cen: 'CEN 05/2025',
    title: 'RRB JE 2025 CBT-1: Reasoning Sectional (19 Feb 2026 Shift 3)',
    subTitle: '25 Questions • Reasoning • Bilingual with solutions',
    exam: 'RRB JE CBT-1', stage: 'CBT-1', category: 'sectional', badge: 'Sectional • Reasoning', badgeColor: 'purple',
    isFreeDemo: false, accessTier: 'pass', shiftDate: '19/02/2026', shiftTime: 'Shift 3 (4:30 PM - 6:00 PM)', shiftName: '19 Feb 2026 Shift 3',
    durationMinutes: 23, totalQuestions: 25, maxMarks: 25, positiveMarks: 1.0, negativeMarks: 0.33,
    sections: ['General Intelligence & Reasoning'], sectionSummary: 'Covers: Reasoning (25 Questions)',
    questionSource: { file: './je2025Cbt1-2026-02-19Shift3Bilingual.json', sectionFilter: 'General Intelligence & Reasoning', reindex: true }
  },
  {
    id: 'rrb-je-2025-cbt1-sec-ga-s3', examYear: 'je-2025-cbt1', examCycle: '2025', cen: 'CEN 05/2025',
    title: 'RRB JE 2025 CBT-1: General Awareness Sectional (19 Feb 2026 Shift 3)',
    subTitle: '15 Questions • General Awareness • Bilingual with solutions',
    exam: 'RRB JE CBT-1', stage: 'CBT-1', category: 'sectional', badge: 'Sectional • General Awareness', badgeColor: 'emerald',
    isFreeDemo: false, accessTier: 'pass', shiftDate: '19/02/2026', shiftTime: 'Shift 3 (4:30 PM - 6:00 PM)', shiftName: '19 Feb 2026 Shift 3',
    durationMinutes: 14, totalQuestions: 15, maxMarks: 15, positiveMarks: 1.0, negativeMarks: 0.33,
    sections: ['General Awareness'], sectionSummary: 'Covers: General Awareness (15 Questions)',
    questionSource: { file: './je2025Cbt1-2026-02-19Shift3Bilingual.json', sectionFilter: 'General Awareness', reindex: true }
  },
  {
    id: 'rrb-je-2025-cbt1-sec-science-s3', examYear: 'je-2025-cbt1', examCycle: '2025', cen: 'CEN 05/2025',
    title: 'RRB JE 2025 CBT-1: General Science Sectional (19 Feb 2026 Shift 3)',
    subTitle: '30 Questions • General Science • Bilingual with solutions',
    exam: 'RRB JE CBT-1', stage: 'CBT-1', category: 'sectional', badge: 'Sectional • General Science', badgeColor: 'teal',
    isFreeDemo: false, accessTier: 'pass', shiftDate: '19/02/2026', shiftTime: 'Shift 3 (4:30 PM - 6:00 PM)', shiftName: '19 Feb 2026 Shift 3',
    durationMinutes: 27, totalQuestions: 30, maxMarks: 30, positiveMarks: 1.0, negativeMarks: 0.33,
    sections: ['General Science'], sectionSummary: 'Covers: General Science (30 Questions)',
    questionSource: { file: './je2025Cbt1-2026-02-19Shift3Bilingual.json', sectionFilter: 'General Science', reindex: true }
  },
  {
    id: 'rrb-je-2025-cbt1-mock-04', examYear: 'je-2025-cbt1', examCycle: '2025', cen: 'CEN 05/2025',
    title: 'RRB JE 2025 CBT-1: Full Mock Test (20 Feb 2026 Shift 1)',
    subTitle: '100 Qs • 90 Mins • Maths, Reasoning, General Awareness & General Science',
    exam: 'RRB JE CBT-1', stage: 'CBT-1', category: 'official', badge: 'CBT-1 • 2025', badgeColor: 'teal',
    isFreeDemo: false, accessTier: 'pass', shiftDate: '20/02/2026', shiftTime: 'Shift 1 (9:00 AM - 10:30 AM)', shiftName: '20 Feb 2026 Shift 1',
    durationMinutes: 90, totalQuestions: 100, maxMarks: 100, positiveMarks: 1.0, negativeMarks: 0.33,
    sections: ['Mathematics', 'General Intelligence & Reasoning', 'General Awareness', 'General Science'],
    sectionSummary: 'CBT-1 Pattern: 30 Maths • 25 Reasoning • 15 General Awareness • 30 General Science',
    questionSource: { file: './je2025Cbt1-2026-02-20Shift1Bilingual.json' }
  },
  {
    id: 'rrb-je-2025-cbt1-sec-maths-s4', examYear: 'je-2025-cbt1', examCycle: '2025', cen: 'CEN 05/2025',
    title: 'RRB JE 2025 CBT-1: Maths Sectional (20 Feb 2026 Shift 1)',
    subTitle: '30 Questions • Maths • Bilingual with solutions',
    exam: 'RRB JE CBT-1', stage: 'CBT-1', category: 'sectional', badge: 'Sectional • Maths', badgeColor: 'indigo',
    isFreeDemo: false, accessTier: 'pass', shiftDate: '20/02/2026', shiftTime: 'Shift 1 (9:00 AM - 10:30 AM)', shiftName: '20 Feb 2026 Shift 1',
    durationMinutes: 27, totalQuestions: 30, maxMarks: 30, positiveMarks: 1.0, negativeMarks: 0.33,
    sections: ['Mathematics'], sectionSummary: 'Covers: Maths (30 Questions)',
    questionSource: { file: './je2025Cbt1-2026-02-20Shift1Bilingual.json', sectionFilter: 'Mathematics', reindex: true }
  },
  {
    id: 'rrb-je-2025-cbt1-sec-reasoning-s4', examYear: 'je-2025-cbt1', examCycle: '2025', cen: 'CEN 05/2025',
    title: 'RRB JE 2025 CBT-1: Reasoning Sectional (20 Feb 2026 Shift 1)',
    subTitle: '25 Questions • Reasoning • Bilingual with solutions',
    exam: 'RRB JE CBT-1', stage: 'CBT-1', category: 'sectional', badge: 'Sectional • Reasoning', badgeColor: 'purple',
    isFreeDemo: false, accessTier: 'pass', shiftDate: '20/02/2026', shiftTime: 'Shift 1 (9:00 AM - 10:30 AM)', shiftName: '20 Feb 2026 Shift 1',
    durationMinutes: 23, totalQuestions: 25, maxMarks: 25, positiveMarks: 1.0, negativeMarks: 0.33,
    sections: ['General Intelligence & Reasoning'], sectionSummary: 'Covers: Reasoning (25 Questions)',
    questionSource: { file: './je2025Cbt1-2026-02-20Shift1Bilingual.json', sectionFilter: 'General Intelligence & Reasoning', reindex: true }
  },
  {
    id: 'rrb-je-2025-cbt1-sec-ga-s4', examYear: 'je-2025-cbt1', examCycle: '2025', cen: 'CEN 05/2025',
    title: 'RRB JE 2025 CBT-1: General Awareness Sectional (20 Feb 2026 Shift 1)',
    subTitle: '15 Questions • General Awareness • Bilingual with solutions',
    exam: 'RRB JE CBT-1', stage: 'CBT-1', category: 'sectional', badge: 'Sectional • General Awareness', badgeColor: 'emerald',
    isFreeDemo: false, accessTier: 'pass', shiftDate: '20/02/2026', shiftTime: 'Shift 1 (9:00 AM - 10:30 AM)', shiftName: '20 Feb 2026 Shift 1',
    durationMinutes: 14, totalQuestions: 15, maxMarks: 15, positiveMarks: 1.0, negativeMarks: 0.33,
    sections: ['General Awareness'], sectionSummary: 'Covers: General Awareness (15 Questions)',
    questionSource: { file: './je2025Cbt1-2026-02-20Shift1Bilingual.json', sectionFilter: 'General Awareness', reindex: true }
  },
  {
    id: 'rrb-je-2025-cbt1-sec-science-s4', examYear: 'je-2025-cbt1', examCycle: '2025', cen: 'CEN 05/2025',
    title: 'RRB JE 2025 CBT-1: General Science Sectional (20 Feb 2026 Shift 1)',
    subTitle: '30 Questions • General Science • Bilingual with solutions',
    exam: 'RRB JE CBT-1', stage: 'CBT-1', category: 'sectional', badge: 'Sectional • General Science', badgeColor: 'teal',
    isFreeDemo: false, accessTier: 'pass', shiftDate: '20/02/2026', shiftTime: 'Shift 1 (9:00 AM - 10:30 AM)', shiftName: '20 Feb 2026 Shift 1',
    durationMinutes: 27, totalQuestions: 30, maxMarks: 30, positiveMarks: 1.0, negativeMarks: 0.33,
    sections: ['General Science'], sectionSummary: 'Covers: General Science (30 Questions)',
    questionSource: { file: './je2025Cbt1-2026-02-20Shift1Bilingual.json', sectionFilter: 'General Science', reindex: true }
  },
  {
    id: 'rrb-je-2025-cbt1-mock-05', examYear: 'je-2025-cbt1', examCycle: '2025', cen: 'CEN 05/2025',
    title: 'RRB JE 2025 CBT-1: Full Mock Test (20 Feb 2026 Shift 2)',
    subTitle: '100 Qs • 90 Mins • Maths, Reasoning, General Awareness & General Science',
    exam: 'RRB JE CBT-1', stage: 'CBT-1', category: 'official', badge: 'CBT-1 • 2025', badgeColor: 'teal',
    isFreeDemo: false, accessTier: 'pass', shiftDate: '20/02/2026', shiftTime: 'Shift 2 (12:45 PM - 2:15 PM)', shiftName: '20 Feb 2026 Shift 2',
    durationMinutes: 90, totalQuestions: 100, maxMarks: 100, positiveMarks: 1.0, negativeMarks: 0.33,
    sections: ['Mathematics', 'General Intelligence & Reasoning', 'General Awareness', 'General Science'],
    sectionSummary: 'CBT-1 Pattern: 30 Maths • 25 Reasoning • 15 General Awareness • 30 General Science',
    questionSource: { file: './je2025Cbt1-2026-02-20Shift2Bilingual.json' }
  },
  {
    id: 'rrb-je-2025-cbt1-sec-maths-s5', examYear: 'je-2025-cbt1', examCycle: '2025', cen: 'CEN 05/2025',
    title: 'RRB JE 2025 CBT-1: Maths Sectional (20 Feb 2026 Shift 2)',
    subTitle: '30 Questions • Maths • Bilingual with solutions',
    exam: 'RRB JE CBT-1', stage: 'CBT-1', category: 'sectional', badge: 'Sectional • Maths', badgeColor: 'indigo',
    isFreeDemo: false, accessTier: 'pass', shiftDate: '20/02/2026', shiftTime: 'Shift 2 (12:45 PM - 2:15 PM)', shiftName: '20 Feb 2026 Shift 2',
    durationMinutes: 27, totalQuestions: 30, maxMarks: 30, positiveMarks: 1.0, negativeMarks: 0.33,
    sections: ['Mathematics'], sectionSummary: 'Covers: Maths (30 Questions)',
    questionSource: { file: './je2025Cbt1-2026-02-20Shift2Bilingual.json', sectionFilter: 'Mathematics', reindex: true }
  },
  {
    id: 'rrb-je-2025-cbt1-sec-reasoning-s5', examYear: 'je-2025-cbt1', examCycle: '2025', cen: 'CEN 05/2025',
    title: 'RRB JE 2025 CBT-1: Reasoning Sectional (20 Feb 2026 Shift 2)',
    subTitle: '25 Questions • Reasoning • Bilingual with solutions',
    exam: 'RRB JE CBT-1', stage: 'CBT-1', category: 'sectional', badge: 'Sectional • Reasoning', badgeColor: 'purple',
    isFreeDemo: false, accessTier: 'pass', shiftDate: '20/02/2026', shiftTime: 'Shift 2 (12:45 PM - 2:15 PM)', shiftName: '20 Feb 2026 Shift 2',
    durationMinutes: 23, totalQuestions: 25, maxMarks: 25, positiveMarks: 1.0, negativeMarks: 0.33,
    sections: ['General Intelligence & Reasoning'], sectionSummary: 'Covers: Reasoning (25 Questions)',
    questionSource: { file: './je2025Cbt1-2026-02-20Shift2Bilingual.json', sectionFilter: 'General Intelligence & Reasoning', reindex: true }
  },
  {
    id: 'rrb-je-2025-cbt1-sec-ga-s5', examYear: 'je-2025-cbt1', examCycle: '2025', cen: 'CEN 05/2025',
    title: 'RRB JE 2025 CBT-1: General Awareness Sectional (20 Feb 2026 Shift 2)',
    subTitle: '15 Questions • General Awareness • Bilingual with solutions',
    exam: 'RRB JE CBT-1', stage: 'CBT-1', category: 'sectional', badge: 'Sectional • General Awareness', badgeColor: 'emerald',
    isFreeDemo: false, accessTier: 'pass', shiftDate: '20/02/2026', shiftTime: 'Shift 2 (12:45 PM - 2:15 PM)', shiftName: '20 Feb 2026 Shift 2',
    durationMinutes: 14, totalQuestions: 15, maxMarks: 15, positiveMarks: 1.0, negativeMarks: 0.33,
    sections: ['General Awareness'], sectionSummary: 'Covers: General Awareness (15 Questions)',
    questionSource: { file: './je2025Cbt1-2026-02-20Shift2Bilingual.json', sectionFilter: 'General Awareness', reindex: true }
  },
  {
    id: 'rrb-je-2025-cbt1-sec-science-s5', examYear: 'je-2025-cbt1', examCycle: '2025', cen: 'CEN 05/2025',
    title: 'RRB JE 2025 CBT-1: General Science Sectional (20 Feb 2026 Shift 2)',
    subTitle: '30 Questions • General Science • Bilingual with solutions',
    exam: 'RRB JE CBT-1', stage: 'CBT-1', category: 'sectional', badge: 'Sectional • General Science', badgeColor: 'teal',
    isFreeDemo: false, accessTier: 'pass', shiftDate: '20/02/2026', shiftTime: 'Shift 2 (12:45 PM - 2:15 PM)', shiftName: '20 Feb 2026 Shift 2',
    durationMinutes: 27, totalQuestions: 30, maxMarks: 30, positiveMarks: 1.0, negativeMarks: 0.33,
    sections: ['General Science'], sectionSummary: 'Covers: General Science (30 Questions)',
    questionSource: { file: './je2025Cbt1-2026-02-20Shift2Bilingual.json', sectionFilter: 'General Science', reindex: true }
  },
  {
    id: 'rrb-je-2025-cbt1-mock-06', examYear: 'je-2025-cbt1', examCycle: '2025', cen: 'CEN 05/2025',
    title: 'RRB JE 2025 CBT-1: Full Mock Test (20 Feb 2026 Shift 3)',
    subTitle: '100 Qs • 90 Mins • Maths, Reasoning, General Awareness & General Science',
    exam: 'RRB JE CBT-1', stage: 'CBT-1', category: 'official', badge: 'CBT-1 • 2025', badgeColor: 'teal',
    isFreeDemo: false, accessTier: 'pass', shiftDate: '20/02/2026', shiftTime: 'Shift 3 (4:30 PM - 6:00 PM)', shiftName: '20 Feb 2026 Shift 3',
    durationMinutes: 90, totalQuestions: 100, maxMarks: 100, positiveMarks: 1.0, negativeMarks: 0.33,
    sections: ['Mathematics', 'General Intelligence & Reasoning', 'General Awareness', 'General Science'],
    sectionSummary: 'CBT-1 Pattern: 30 Maths • 25 Reasoning • 15 General Awareness • 30 General Science',
    questionSource: { file: './je2025Cbt1-2026-02-20Shift3Bilingual.json' }
  },
  {
    id: 'rrb-je-2025-cbt1-sec-maths-s6', examYear: 'je-2025-cbt1', examCycle: '2025', cen: 'CEN 05/2025',
    title: 'RRB JE 2025 CBT-1: Maths Sectional (20 Feb 2026 Shift 3)',
    subTitle: '30 Questions • Maths • Bilingual with solutions',
    exam: 'RRB JE CBT-1', stage: 'CBT-1', category: 'sectional', badge: 'Sectional • Maths', badgeColor: 'indigo',
    isFreeDemo: false, accessTier: 'pass', shiftDate: '20/02/2026', shiftTime: 'Shift 3 (4:30 PM - 6:00 PM)', shiftName: '20 Feb 2026 Shift 3',
    durationMinutes: 27, totalQuestions: 30, maxMarks: 30, positiveMarks: 1.0, negativeMarks: 0.33,
    sections: ['Mathematics'], sectionSummary: 'Covers: Maths (30 Questions)',
    questionSource: { file: './je2025Cbt1-2026-02-20Shift3Bilingual.json', sectionFilter: 'Mathematics', reindex: true }
  },
  {
    id: 'rrb-je-2025-cbt1-sec-reasoning-s6', examYear: 'je-2025-cbt1', examCycle: '2025', cen: 'CEN 05/2025',
    title: 'RRB JE 2025 CBT-1: Reasoning Sectional (20 Feb 2026 Shift 3)',
    subTitle: '25 Questions • Reasoning • Bilingual with solutions',
    exam: 'RRB JE CBT-1', stage: 'CBT-1', category: 'sectional', badge: 'Sectional • Reasoning', badgeColor: 'purple',
    isFreeDemo: false, accessTier: 'pass', shiftDate: '20/02/2026', shiftTime: 'Shift 3 (4:30 PM - 6:00 PM)', shiftName: '20 Feb 2026 Shift 3',
    durationMinutes: 23, totalQuestions: 25, maxMarks: 25, positiveMarks: 1.0, negativeMarks: 0.33,
    sections: ['General Intelligence & Reasoning'], sectionSummary: 'Covers: Reasoning (25 Questions)',
    questionSource: { file: './je2025Cbt1-2026-02-20Shift3Bilingual.json', sectionFilter: 'General Intelligence & Reasoning', reindex: true }
  },
  {
    id: 'rrb-je-2025-cbt1-sec-ga-s6', examYear: 'je-2025-cbt1', examCycle: '2025', cen: 'CEN 05/2025',
    title: 'RRB JE 2025 CBT-1: General Awareness Sectional (20 Feb 2026 Shift 3)',
    subTitle: '15 Questions • General Awareness • Bilingual with solutions',
    exam: 'RRB JE CBT-1', stage: 'CBT-1', category: 'sectional', badge: 'Sectional • General Awareness', badgeColor: 'emerald',
    isFreeDemo: false, accessTier: 'pass', shiftDate: '20/02/2026', shiftTime: 'Shift 3 (4:30 PM - 6:00 PM)', shiftName: '20 Feb 2026 Shift 3',
    durationMinutes: 14, totalQuestions: 15, maxMarks: 15, positiveMarks: 1.0, negativeMarks: 0.33,
    sections: ['General Awareness'], sectionSummary: 'Covers: General Awareness (15 Questions)',
    questionSource: { file: './je2025Cbt1-2026-02-20Shift3Bilingual.json', sectionFilter: 'General Awareness', reindex: true }
  },
  {
    id: 'rrb-je-2025-cbt1-sec-science-s6', examYear: 'je-2025-cbt1', examCycle: '2025', cen: 'CEN 05/2025',
    title: 'RRB JE 2025 CBT-1: General Science Sectional (20 Feb 2026 Shift 3)',
    subTitle: '30 Questions • General Science • Bilingual with solutions',
    exam: 'RRB JE CBT-1', stage: 'CBT-1', category: 'sectional', badge: 'Sectional • General Science', badgeColor: 'teal',
    isFreeDemo: false, accessTier: 'pass', shiftDate: '20/02/2026', shiftTime: 'Shift 3 (4:30 PM - 6:00 PM)', shiftName: '20 Feb 2026 Shift 3',
    durationMinutes: 27, totalQuestions: 30, maxMarks: 30, positiveMarks: 1.0, negativeMarks: 0.33,
    sections: ['General Science'], sectionSummary: 'Covers: General Science (30 Questions)',
    questionSource: { file: './je2025Cbt1-2026-02-20Shift3Bilingual.json', sectionFilter: 'General Science', reindex: true }
  },
  {
    id: 'rrb-je-2025-cbt1-mock-07', examYear: 'je-2025-cbt1', examCycle: '2025', cen: 'CEN 05/2025',
    title: 'RRB JE 2025 CBT-1: Full Mock Test (25 Feb 2026 Shift 3)',
    subTitle: '100 Qs • 90 Mins • Maths, Reasoning, General Awareness & General Science',
    exam: 'RRB JE CBT-1', stage: 'CBT-1', category: 'official', badge: 'CBT-1 • 2025', badgeColor: 'teal',
    isFreeDemo: false, accessTier: 'pass', shiftDate: '25/02/2026', shiftTime: 'Shift 3 (4:30 PM - 6:00 PM)', shiftName: '25 Feb 2026 Shift 3',
    durationMinutes: 90, totalQuestions: 100, maxMarks: 100, positiveMarks: 1.0, negativeMarks: 0.33,
    sections: ['Mathematics', 'General Intelligence & Reasoning', 'General Awareness', 'General Science'],
    sectionSummary: 'CBT-1 Pattern: 30 Maths • 25 Reasoning • 15 General Awareness • 30 General Science',
    questionSource: { file: './je2025Cbt1-2026-02-25Shift3Bilingual.json' }
  },
  {
    id: 'rrb-je-2025-cbt1-sec-maths-s7', examYear: 'je-2025-cbt1', examCycle: '2025', cen: 'CEN 05/2025',
    title: 'RRB JE 2025 CBT-1: Maths Sectional (25 Feb 2026 Shift 3)',
    subTitle: '30 Questions • Maths • Bilingual with solutions',
    exam: 'RRB JE CBT-1', stage: 'CBT-1', category: 'sectional', badge: 'Sectional • Maths', badgeColor: 'indigo',
    isFreeDemo: false, accessTier: 'pass', shiftDate: '25/02/2026', shiftTime: 'Shift 3 (4:30 PM - 6:00 PM)', shiftName: '25 Feb 2026 Shift 3',
    durationMinutes: 27, totalQuestions: 30, maxMarks: 30, positiveMarks: 1.0, negativeMarks: 0.33,
    sections: ['Mathematics'], sectionSummary: 'Covers: Maths (30 Questions)',
    questionSource: { file: './je2025Cbt1-2026-02-25Shift3Bilingual.json', sectionFilter: 'Mathematics', reindex: true }
  },
  {
    id: 'rrb-je-2025-cbt1-sec-reasoning-s7', examYear: 'je-2025-cbt1', examCycle: '2025', cen: 'CEN 05/2025',
    title: 'RRB JE 2025 CBT-1: Reasoning Sectional (25 Feb 2026 Shift 3)',
    subTitle: '25 Questions • Reasoning • Bilingual with solutions',
    exam: 'RRB JE CBT-1', stage: 'CBT-1', category: 'sectional', badge: 'Sectional • Reasoning', badgeColor: 'purple',
    isFreeDemo: false, accessTier: 'pass', shiftDate: '25/02/2026', shiftTime: 'Shift 3 (4:30 PM - 6:00 PM)', shiftName: '25 Feb 2026 Shift 3',
    durationMinutes: 23, totalQuestions: 25, maxMarks: 25, positiveMarks: 1.0, negativeMarks: 0.33,
    sections: ['General Intelligence & Reasoning'], sectionSummary: 'Covers: Reasoning (25 Questions)',
    questionSource: { file: './je2025Cbt1-2026-02-25Shift3Bilingual.json', sectionFilter: 'General Intelligence & Reasoning', reindex: true }
  },
  {
    id: 'rrb-je-2025-cbt1-sec-ga-s7', examYear: 'je-2025-cbt1', examCycle: '2025', cen: 'CEN 05/2025',
    title: 'RRB JE 2025 CBT-1: General Awareness Sectional (25 Feb 2026 Shift 3)',
    subTitle: '15 Questions • General Awareness • Bilingual with solutions',
    exam: 'RRB JE CBT-1', stage: 'CBT-1', category: 'sectional', badge: 'Sectional • General Awareness', badgeColor: 'emerald',
    isFreeDemo: false, accessTier: 'pass', shiftDate: '25/02/2026', shiftTime: 'Shift 3 (4:30 PM - 6:00 PM)', shiftName: '25 Feb 2026 Shift 3',
    durationMinutes: 14, totalQuestions: 15, maxMarks: 15, positiveMarks: 1.0, negativeMarks: 0.33,
    sections: ['General Awareness'], sectionSummary: 'Covers: General Awareness (15 Questions)',
    questionSource: { file: './je2025Cbt1-2026-02-25Shift3Bilingual.json', sectionFilter: 'General Awareness', reindex: true }
  },
  {
    id: 'rrb-je-2025-cbt1-sec-science-s7', examYear: 'je-2025-cbt1', examCycle: '2025', cen: 'CEN 05/2025',
    title: 'RRB JE 2025 CBT-1: General Science Sectional (25 Feb 2026 Shift 3)',
    subTitle: '30 Questions • General Science • Bilingual with solutions',
    exam: 'RRB JE CBT-1', stage: 'CBT-1', category: 'sectional', badge: 'Sectional • General Science', badgeColor: 'teal',
    isFreeDemo: false, accessTier: 'pass', shiftDate: '25/02/2026', shiftTime: 'Shift 3 (4:30 PM - 6:00 PM)', shiftName: '25 Feb 2026 Shift 3',
    durationMinutes: 27, totalQuestions: 30, maxMarks: 30, positiveMarks: 1.0, negativeMarks: 0.33,
    sections: ['General Science'], sectionSummary: 'Covers: General Science (30 Questions)',
    questionSource: { file: './je2025Cbt1-2026-02-25Shift3Bilingual.json', sectionFilter: 'General Science', reindex: true }
  },
  {
    id: 'rrb-je-2025-cbt1-chapter-maths-algebra-and-equations', examYear: 'je-2025-cbt1', examCycle: '2025', cen: 'CEN 05/2025',
    title: 'RRB JE 2025 CBT-1: Algebra and Equations Chapter-wise Set',
    subTitle: '20 Questions • All 7 Shifts • Maths • Bilingual with solutions',
    exam: 'RRB JE CBT-1', stage: 'CBT-1', category: 'chapter-wise', badge: 'Chapter-wise • Algebra and Equations', badgeColor: 'blue',
    isFreeDemo: false, accessTier: 'pass', shiftName: 'All 7 Shifts',
    durationMinutes: 18, totalQuestions: 20, maxMarks: 20, positiveMarks: 1.0, negativeMarks: 0.33,
    sections: ['Mathematics'], sectionSummary: 'Chapter-wise practice from all 7 shifts (20 Questions)',
    questionSource: { files: [
        { file: './je2025Cbt1-2026-02-19Shift1Bilingual.json', sectionFilter: 'Mathematics', chapterFilter: 'Algebra and Equations' },
        { file: './je2025Cbt1-2026-02-19Shift2Bilingual.json', sectionFilter: 'Mathematics', chapterFilter: 'Algebra and Equations' },
        { file: './je2025Cbt1-2026-02-19Shift3Bilingual.json', sectionFilter: 'Mathematics', chapterFilter: 'Algebra and Equations' },
        { file: './je2025Cbt1-2026-02-20Shift1Bilingual.json', sectionFilter: 'Mathematics', chapterFilter: 'Algebra and Equations' },
        { file: './je2025Cbt1-2026-02-20Shift2Bilingual.json', sectionFilter: 'Mathematics', chapterFilter: 'Algebra and Equations' },
        { file: './je2025Cbt1-2026-02-20Shift3Bilingual.json', sectionFilter: 'Mathematics', chapterFilter: 'Algebra and Equations' },
        { file: './je2025Cbt1-2026-02-25Shift3Bilingual.json', sectionFilter: 'Mathematics', chapterFilter: 'Algebra and Equations' }
        ], reindex: true, dedupe: true, dedupeExact: true }
  },
  {
    id: 'rrb-je-2025-cbt1-chapter-maths-average-ages-and-statistics', examYear: 'je-2025-cbt1', examCycle: '2025', cen: 'CEN 05/2025',
    title: 'RRB JE 2025 CBT-1: Average, Ages and Statistics Chapter-wise Set',
    subTitle: '27 Questions • All 7 Shifts • Maths • Bilingual with solutions',
    exam: 'RRB JE CBT-1', stage: 'CBT-1', category: 'chapter-wise', badge: 'Chapter-wise • Average, Ages and Statistics', badgeColor: 'blue',
    isFreeDemo: false, accessTier: 'pass', shiftName: 'All 7 Shifts',
    durationMinutes: 24, totalQuestions: 27, maxMarks: 27, positiveMarks: 1.0, negativeMarks: 0.33,
    sections: ['Mathematics'], sectionSummary: 'Chapter-wise practice from all 7 shifts (27 Questions)',
    questionSource: { files: [
        { file: './je2025Cbt1-2026-02-19Shift1Bilingual.json', sectionFilter: 'Mathematics', chapterFilter: 'Average, Ages and Statistics' },
        { file: './je2025Cbt1-2026-02-19Shift2Bilingual.json', sectionFilter: 'Mathematics', chapterFilter: 'Average, Ages and Statistics' },
        { file: './je2025Cbt1-2026-02-19Shift3Bilingual.json', sectionFilter: 'Mathematics', chapterFilter: 'Average, Ages and Statistics' },
        { file: './je2025Cbt1-2026-02-20Shift1Bilingual.json', sectionFilter: 'Mathematics', chapterFilter: 'Average, Ages and Statistics' },
        { file: './je2025Cbt1-2026-02-20Shift2Bilingual.json', sectionFilter: 'Mathematics', chapterFilter: 'Average, Ages and Statistics' },
        { file: './je2025Cbt1-2026-02-20Shift3Bilingual.json', sectionFilter: 'Mathematics', chapterFilter: 'Average, Ages and Statistics' },
        { file: './je2025Cbt1-2026-02-25Shift3Bilingual.json', sectionFilter: 'Mathematics', chapterFilter: 'Average, Ages and Statistics' }
        ], reindex: true, dedupe: true, dedupeExact: true }
  },
  {
    id: 'rrb-je-2025-cbt1-chapter-maths-geometry-and-mensuration', examYear: 'je-2025-cbt1', examCycle: '2025', cen: 'CEN 05/2025',
    title: 'RRB JE 2025 CBT-1: Geometry and Mensuration Chapter-wise Set',
    subTitle: '26 Questions • All 7 Shifts • Maths • Bilingual with solutions',
    exam: 'RRB JE CBT-1', stage: 'CBT-1', category: 'chapter-wise', badge: 'Chapter-wise • Geometry and Mensuration', badgeColor: 'blue',
    isFreeDemo: false, accessTier: 'pass', shiftName: 'All 7 Shifts',
    durationMinutes: 23, totalQuestions: 26, maxMarks: 26, positiveMarks: 1.0, negativeMarks: 0.33,
    sections: ['Mathematics'], sectionSummary: 'Chapter-wise practice from all 7 shifts (26 Questions)',
    questionSource: { files: [
        { file: './je2025Cbt1-2026-02-19Shift1Bilingual.json', sectionFilter: 'Mathematics', chapterFilter: 'Geometry and Mensuration' },
        { file: './je2025Cbt1-2026-02-19Shift2Bilingual.json', sectionFilter: 'Mathematics', chapterFilter: 'Geometry and Mensuration' },
        { file: './je2025Cbt1-2026-02-19Shift3Bilingual.json', sectionFilter: 'Mathematics', chapterFilter: 'Geometry and Mensuration' },
        { file: './je2025Cbt1-2026-02-20Shift1Bilingual.json', sectionFilter: 'Mathematics', chapterFilter: 'Geometry and Mensuration' },
        { file: './je2025Cbt1-2026-02-20Shift2Bilingual.json', sectionFilter: 'Mathematics', chapterFilter: 'Geometry and Mensuration' },
        { file: './je2025Cbt1-2026-02-20Shift3Bilingual.json', sectionFilter: 'Mathematics', chapterFilter: 'Geometry and Mensuration' },
        { file: './je2025Cbt1-2026-02-25Shift3Bilingual.json', sectionFilter: 'Mathematics', chapterFilter: 'Geometry and Mensuration' }
        ], reindex: true, dedupe: true, dedupeExact: true }
  },
  {
    id: 'rrb-je-2025-cbt1-chapter-maths-number-system-and-simplification', examYear: 'je-2025-cbt1', examCycle: '2025', cen: 'CEN 05/2025',
    title: 'RRB JE 2025 CBT-1: Number System and Simplification Chapter-wise Set',
    subTitle: '48 Questions • All 7 Shifts • Maths • Bilingual with solutions',
    exam: 'RRB JE CBT-1', stage: 'CBT-1', category: 'chapter-wise', badge: 'Chapter-wise • Number System and Simplification', badgeColor: 'blue',
    isFreeDemo: false, accessTier: 'pass', shiftName: 'All 7 Shifts',
    durationMinutes: 43, totalQuestions: 48, maxMarks: 48, positiveMarks: 1.0, negativeMarks: 0.33,
    sections: ['Mathematics'], sectionSummary: 'Chapter-wise practice from all 7 shifts (48 Questions)',
    questionSource: { files: [
        { file: './je2025Cbt1-2026-02-19Shift1Bilingual.json', sectionFilter: 'Mathematics', chapterFilter: 'Number System and Simplification' },
        { file: './je2025Cbt1-2026-02-19Shift2Bilingual.json', sectionFilter: 'Mathematics', chapterFilter: 'Number System and Simplification' },
        { file: './je2025Cbt1-2026-02-19Shift3Bilingual.json', sectionFilter: 'Mathematics', chapterFilter: 'Number System and Simplification' },
        { file: './je2025Cbt1-2026-02-20Shift1Bilingual.json', sectionFilter: 'Mathematics', chapterFilter: 'Number System and Simplification' },
        { file: './je2025Cbt1-2026-02-20Shift2Bilingual.json', sectionFilter: 'Mathematics', chapterFilter: 'Number System and Simplification' },
        { file: './je2025Cbt1-2026-02-20Shift3Bilingual.json', sectionFilter: 'Mathematics', chapterFilter: 'Number System and Simplification' },
        { file: './je2025Cbt1-2026-02-25Shift3Bilingual.json', sectionFilter: 'Mathematics', chapterFilter: 'Number System and Simplification' }
        ], reindex: true, dedupe: true, dedupeExact: true }
  },
  {
    id: 'rrb-je-2025-cbt1-chapter-maths-percentage-profit-loss-and-discount', examYear: 'je-2025-cbt1', examCycle: '2025', cen: 'CEN 05/2025',
    title: 'RRB JE 2025 CBT-1: Percentage, Profit & Loss and Discount Chapter-wise Set',
    subTitle: '41 Questions • All 7 Shifts • Maths • Bilingual with solutions',
    exam: 'RRB JE CBT-1', stage: 'CBT-1', category: 'chapter-wise', badge: 'Chapter-wise • Percentage, Profit & Loss and Discount', badgeColor: 'blue',
    isFreeDemo: false, accessTier: 'pass', shiftName: 'All 7 Shifts',
    durationMinutes: 37, totalQuestions: 41, maxMarks: 41, positiveMarks: 1.0, negativeMarks: 0.33,
    sections: ['Mathematics'], sectionSummary: 'Chapter-wise practice from all 7 shifts (41 Questions)',
    questionSource: { files: [
        { file: './je2025Cbt1-2026-02-19Shift1Bilingual.json', sectionFilter: 'Mathematics', chapterFilter: 'Percentage, Profit & Loss and Discount' },
        { file: './je2025Cbt1-2026-02-19Shift2Bilingual.json', sectionFilter: 'Mathematics', chapterFilter: 'Percentage, Profit & Loss and Discount' },
        { file: './je2025Cbt1-2026-02-19Shift3Bilingual.json', sectionFilter: 'Mathematics', chapterFilter: 'Percentage, Profit & Loss and Discount' },
        { file: './je2025Cbt1-2026-02-20Shift1Bilingual.json', sectionFilter: 'Mathematics', chapterFilter: 'Percentage, Profit & Loss and Discount' },
        { file: './je2025Cbt1-2026-02-20Shift2Bilingual.json', sectionFilter: 'Mathematics', chapterFilter: 'Percentage, Profit & Loss and Discount' },
        { file: './je2025Cbt1-2026-02-20Shift3Bilingual.json', sectionFilter: 'Mathematics', chapterFilter: 'Percentage, Profit & Loss and Discount' },
        { file: './je2025Cbt1-2026-02-25Shift3Bilingual.json', sectionFilter: 'Mathematics', chapterFilter: 'Percentage, Profit & Loss and Discount' }
        ], reindex: true, dedupe: true, dedupeExact: true }
  },
  {
    id: 'rrb-je-2025-cbt1-chapter-maths-ratio-and-proportion', examYear: 'je-2025-cbt1', examCycle: '2025', cen: 'CEN 05/2025',
    title: 'RRB JE 2025 CBT-1: Ratio and Proportion Chapter-wise Set',
    subTitle: '9 Questions • All 7 Shifts • Maths • Bilingual with solutions',
    exam: 'RRB JE CBT-1', stage: 'CBT-1', category: 'chapter-wise', badge: 'Chapter-wise • Ratio and Proportion', badgeColor: 'blue',
    isFreeDemo: false, accessTier: 'pass', shiftName: 'All 7 Shifts',
    durationMinutes: 8, totalQuestions: 9, maxMarks: 9, positiveMarks: 1.0, negativeMarks: 0.33,
    sections: ['Mathematics'], sectionSummary: 'Chapter-wise practice from all 7 shifts (9 Questions)',
    questionSource: { files: [
        { file: './je2025Cbt1-2026-02-19Shift1Bilingual.json', sectionFilter: 'Mathematics', chapterFilter: 'Ratio and Proportion' },
        { file: './je2025Cbt1-2026-02-19Shift2Bilingual.json', sectionFilter: 'Mathematics', chapterFilter: 'Ratio and Proportion' },
        { file: './je2025Cbt1-2026-02-19Shift3Bilingual.json', sectionFilter: 'Mathematics', chapterFilter: 'Ratio and Proportion' },
        { file: './je2025Cbt1-2026-02-20Shift1Bilingual.json', sectionFilter: 'Mathematics', chapterFilter: 'Ratio and Proportion' },
        { file: './je2025Cbt1-2026-02-20Shift2Bilingual.json', sectionFilter: 'Mathematics', chapterFilter: 'Ratio and Proportion' },
        { file: './je2025Cbt1-2026-02-20Shift3Bilingual.json', sectionFilter: 'Mathematics', chapterFilter: 'Ratio and Proportion' },
        { file: './je2025Cbt1-2026-02-25Shift3Bilingual.json', sectionFilter: 'Mathematics', chapterFilter: 'Ratio and Proportion' }
        ], reindex: true, dedupe: true, dedupeExact: true }
  },
  {
    id: 'rrb-je-2025-cbt1-chapter-maths-simple-and-compound-interest', examYear: 'je-2025-cbt1', examCycle: '2025', cen: 'CEN 05/2025',
    title: 'RRB JE 2025 CBT-1: Simple and Compound Interest Chapter-wise Set',
    subTitle: '12 Questions • All 7 Shifts • Maths • Bilingual with solutions',
    exam: 'RRB JE CBT-1', stage: 'CBT-1', category: 'chapter-wise', badge: 'Chapter-wise • Simple and Compound Interest', badgeColor: 'blue',
    isFreeDemo: false, accessTier: 'pass', shiftName: 'All 7 Shifts',
    durationMinutes: 11, totalQuestions: 12, maxMarks: 12, positiveMarks: 1.0, negativeMarks: 0.33,
    sections: ['Mathematics'], sectionSummary: 'Chapter-wise practice from all 7 shifts (12 Questions)',
    questionSource: { files: [
        { file: './je2025Cbt1-2026-02-19Shift1Bilingual.json', sectionFilter: 'Mathematics', chapterFilter: 'Simple and Compound Interest' },
        { file: './je2025Cbt1-2026-02-19Shift2Bilingual.json', sectionFilter: 'Mathematics', chapterFilter: 'Simple and Compound Interest' },
        { file: './je2025Cbt1-2026-02-19Shift3Bilingual.json', sectionFilter: 'Mathematics', chapterFilter: 'Simple and Compound Interest' },
        { file: './je2025Cbt1-2026-02-20Shift1Bilingual.json', sectionFilter: 'Mathematics', chapterFilter: 'Simple and Compound Interest' },
        { file: './je2025Cbt1-2026-02-20Shift2Bilingual.json', sectionFilter: 'Mathematics', chapterFilter: 'Simple and Compound Interest' },
        { file: './je2025Cbt1-2026-02-20Shift3Bilingual.json', sectionFilter: 'Mathematics', chapterFilter: 'Simple and Compound Interest' },
        { file: './je2025Cbt1-2026-02-25Shift3Bilingual.json', sectionFilter: 'Mathematics', chapterFilter: 'Simple and Compound Interest' }
        ], reindex: true, dedupe: true, dedupeExact: true }
  },
  {
    id: 'rrb-je-2025-cbt1-chapter-maths-time-and-work', examYear: 'je-2025-cbt1', examCycle: '2025', cen: 'CEN 05/2025',
    title: 'RRB JE 2025 CBT-1: Time and Work Chapter-wise Set',
    subTitle: '9 Questions • All 7 Shifts • Maths • Bilingual with solutions',
    exam: 'RRB JE CBT-1', stage: 'CBT-1', category: 'chapter-wise', badge: 'Chapter-wise • Time and Work', badgeColor: 'blue',
    isFreeDemo: false, accessTier: 'pass', shiftName: 'All 7 Shifts',
    durationMinutes: 8, totalQuestions: 9, maxMarks: 9, positiveMarks: 1.0, negativeMarks: 0.33,
    sections: ['Mathematics'], sectionSummary: 'Chapter-wise practice from all 7 shifts (9 Questions)',
    questionSource: { files: [
        { file: './je2025Cbt1-2026-02-19Shift1Bilingual.json', sectionFilter: 'Mathematics', chapterFilter: 'Time and Work' },
        { file: './je2025Cbt1-2026-02-19Shift2Bilingual.json', sectionFilter: 'Mathematics', chapterFilter: 'Time and Work' },
        { file: './je2025Cbt1-2026-02-19Shift3Bilingual.json', sectionFilter: 'Mathematics', chapterFilter: 'Time and Work' },
        { file: './je2025Cbt1-2026-02-20Shift1Bilingual.json', sectionFilter: 'Mathematics', chapterFilter: 'Time and Work' },
        { file: './je2025Cbt1-2026-02-20Shift2Bilingual.json', sectionFilter: 'Mathematics', chapterFilter: 'Time and Work' },
        { file: './je2025Cbt1-2026-02-20Shift3Bilingual.json', sectionFilter: 'Mathematics', chapterFilter: 'Time and Work' },
        { file: './je2025Cbt1-2026-02-25Shift3Bilingual.json', sectionFilter: 'Mathematics', chapterFilter: 'Time and Work' }
        ], reindex: true, dedupe: true, dedupeExact: true }
  },
  {
    id: 'rrb-je-2025-cbt1-chapter-maths-time-speed-and-distance', examYear: 'je-2025-cbt1', examCycle: '2025', cen: 'CEN 05/2025',
    title: 'RRB JE 2025 CBT-1: Time, Speed and Distance Chapter-wise Set',
    subTitle: '11 Questions • All 7 Shifts • Maths • Bilingual with solutions',
    exam: 'RRB JE CBT-1', stage: 'CBT-1', category: 'chapter-wise', badge: 'Chapter-wise • Time, Speed and Distance', badgeColor: 'blue',
    isFreeDemo: false, accessTier: 'pass', shiftName: 'All 7 Shifts',
    durationMinutes: 10, totalQuestions: 11, maxMarks: 11, positiveMarks: 1.0, negativeMarks: 0.33,
    sections: ['Mathematics'], sectionSummary: 'Chapter-wise practice from all 7 shifts (11 Questions)',
    questionSource: { files: [
        { file: './je2025Cbt1-2026-02-19Shift1Bilingual.json', sectionFilter: 'Mathematics', chapterFilter: 'Time, Speed and Distance' },
        { file: './je2025Cbt1-2026-02-19Shift2Bilingual.json', sectionFilter: 'Mathematics', chapterFilter: 'Time, Speed and Distance' },
        { file: './je2025Cbt1-2026-02-19Shift3Bilingual.json', sectionFilter: 'Mathematics', chapterFilter: 'Time, Speed and Distance' },
        { file: './je2025Cbt1-2026-02-20Shift1Bilingual.json', sectionFilter: 'Mathematics', chapterFilter: 'Time, Speed and Distance' },
        { file: './je2025Cbt1-2026-02-20Shift2Bilingual.json', sectionFilter: 'Mathematics', chapterFilter: 'Time, Speed and Distance' },
        { file: './je2025Cbt1-2026-02-20Shift3Bilingual.json', sectionFilter: 'Mathematics', chapterFilter: 'Time, Speed and Distance' },
        { file: './je2025Cbt1-2026-02-25Shift3Bilingual.json', sectionFilter: 'Mathematics', chapterFilter: 'Time, Speed and Distance' }
        ], reindex: true, dedupe: true, dedupeExact: true }
  },
  {
    id: 'rrb-je-2025-cbt1-chapter-maths-trigonometry', examYear: 'je-2025-cbt1', examCycle: '2025', cen: 'CEN 05/2025',
    title: 'RRB JE 2025 CBT-1: Trigonometry Chapter-wise Set',
    subTitle: '7 Questions • All 7 Shifts • Maths • Bilingual with solutions',
    exam: 'RRB JE CBT-1', stage: 'CBT-1', category: 'chapter-wise', badge: 'Chapter-wise • Trigonometry', badgeColor: 'blue',
    isFreeDemo: false, accessTier: 'pass', shiftName: 'All 7 Shifts',
    durationMinutes: 6, totalQuestions: 7, maxMarks: 7, positiveMarks: 1.0, negativeMarks: 0.33,
    sections: ['Mathematics'], sectionSummary: 'Chapter-wise practice from all 7 shifts (7 Questions)',
    questionSource: { files: [
        { file: './je2025Cbt1-2026-02-19Shift1Bilingual.json', sectionFilter: 'Mathematics', chapterFilter: 'Trigonometry' },
        { file: './je2025Cbt1-2026-02-19Shift2Bilingual.json', sectionFilter: 'Mathematics', chapterFilter: 'Trigonometry' },
        { file: './je2025Cbt1-2026-02-19Shift3Bilingual.json', sectionFilter: 'Mathematics', chapterFilter: 'Trigonometry' },
        { file: './je2025Cbt1-2026-02-20Shift1Bilingual.json', sectionFilter: 'Mathematics', chapterFilter: 'Trigonometry' },
        { file: './je2025Cbt1-2026-02-20Shift2Bilingual.json', sectionFilter: 'Mathematics', chapterFilter: 'Trigonometry' },
        { file: './je2025Cbt1-2026-02-20Shift3Bilingual.json', sectionFilter: 'Mathematics', chapterFilter: 'Trigonometry' },
        { file: './je2025Cbt1-2026-02-25Shift3Bilingual.json', sectionFilter: 'Mathematics', chapterFilter: 'Trigonometry' }
        ], reindex: true, dedupe: true, dedupeExact: true }
  },
  {
    id: 'rrb-je-2025-cbt1-chapter-reasoning-analogy-and-odd-one-out', examYear: 'je-2025-cbt1', examCycle: '2025', cen: 'CEN 05/2025',
    title: 'RRB JE 2025 CBT-1: Analogy and Odd One Out Chapter-wise Set',
    subTitle: '18 Questions • All 7 Shifts • Reasoning • Bilingual with solutions',
    exam: 'RRB JE CBT-1', stage: 'CBT-1', category: 'chapter-wise', badge: 'Chapter-wise • Analogy and Odd One Out', badgeColor: 'blue',
    isFreeDemo: false, accessTier: 'pass', shiftName: 'All 7 Shifts',
    durationMinutes: 16, totalQuestions: 18, maxMarks: 18, positiveMarks: 1.0, negativeMarks: 0.33,
    sections: ['General Intelligence & Reasoning'], sectionSummary: 'Chapter-wise practice from all 7 shifts (18 Questions)',
    questionSource: { files: [
        { file: './je2025Cbt1-2026-02-19Shift1Bilingual.json', sectionFilter: 'General Intelligence & Reasoning', chapterFilter: 'Analogy and Odd One Out' },
        { file: './je2025Cbt1-2026-02-19Shift2Bilingual.json', sectionFilter: 'General Intelligence & Reasoning', chapterFilter: 'Analogy and Odd One Out' },
        { file: './je2025Cbt1-2026-02-19Shift3Bilingual.json', sectionFilter: 'General Intelligence & Reasoning', chapterFilter: 'Analogy and Odd One Out' },
        { file: './je2025Cbt1-2026-02-20Shift1Bilingual.json', sectionFilter: 'General Intelligence & Reasoning', chapterFilter: 'Analogy and Odd One Out' },
        { file: './je2025Cbt1-2026-02-20Shift2Bilingual.json', sectionFilter: 'General Intelligence & Reasoning', chapterFilter: 'Analogy and Odd One Out' },
        { file: './je2025Cbt1-2026-02-20Shift3Bilingual.json', sectionFilter: 'General Intelligence & Reasoning', chapterFilter: 'Analogy and Odd One Out' },
        { file: './je2025Cbt1-2026-02-25Shift3Bilingual.json', sectionFilter: 'General Intelligence & Reasoning', chapterFilter: 'Analogy and Odd One Out' }
        ], reindex: true, dedupe: true, dedupeExact: true }
  },
  {
    id: 'rrb-je-2025-cbt1-chapter-reasoning-coding-decoding-and-blood-relations', examYear: 'je-2025-cbt1', examCycle: '2025', cen: 'CEN 05/2025',
    title: 'RRB JE 2025 CBT-1: Coding-Decoding and Blood Relations Chapter-wise Set',
    subTitle: '36 Questions • All 7 Shifts • Reasoning • Bilingual with solutions',
    exam: 'RRB JE CBT-1', stage: 'CBT-1', category: 'chapter-wise', badge: 'Chapter-wise • Coding-Decoding and Blood Relations', badgeColor: 'blue',
    isFreeDemo: false, accessTier: 'pass', shiftName: 'All 7 Shifts',
    durationMinutes: 32, totalQuestions: 36, maxMarks: 36, positiveMarks: 1.0, negativeMarks: 0.33,
    sections: ['General Intelligence & Reasoning'], sectionSummary: 'Chapter-wise practice from all 7 shifts (36 Questions)',
    questionSource: { files: [
        { file: './je2025Cbt1-2026-02-19Shift1Bilingual.json', sectionFilter: 'General Intelligence & Reasoning', chapterFilter: 'Coding-Decoding and Blood Relations' },
        { file: './je2025Cbt1-2026-02-19Shift2Bilingual.json', sectionFilter: 'General Intelligence & Reasoning', chapterFilter: 'Coding-Decoding and Blood Relations' },
        { file: './je2025Cbt1-2026-02-19Shift3Bilingual.json', sectionFilter: 'General Intelligence & Reasoning', chapterFilter: 'Coding-Decoding and Blood Relations' },
        { file: './je2025Cbt1-2026-02-20Shift1Bilingual.json', sectionFilter: 'General Intelligence & Reasoning', chapterFilter: 'Coding-Decoding and Blood Relations' },
        { file: './je2025Cbt1-2026-02-20Shift2Bilingual.json', sectionFilter: 'General Intelligence & Reasoning', chapterFilter: 'Coding-Decoding and Blood Relations' },
        { file: './je2025Cbt1-2026-02-20Shift3Bilingual.json', sectionFilter: 'General Intelligence & Reasoning', chapterFilter: 'Coding-Decoding and Blood Relations' },
        { file: './je2025Cbt1-2026-02-25Shift3Bilingual.json', sectionFilter: 'General Intelligence & Reasoning', chapterFilter: 'Coding-Decoding and Blood Relations' }
        ], reindex: true, dedupe: true, dedupeExact: true }
  },
  {
    id: 'rrb-je-2025-cbt1-chapter-reasoning-mathematical-operations-direction-and-di', examYear: 'je-2025-cbt1', examCycle: '2025', cen: 'CEN 05/2025',
    title: 'RRB JE 2025 CBT-1: Mathematical Operations, Direction and DI Chapter-wise Set',
    subTitle: '22 Questions • All 7 Shifts • Reasoning • Bilingual with solutions',
    exam: 'RRB JE CBT-1', stage: 'CBT-1', category: 'chapter-wise', badge: 'Chapter-wise • Mathematical Operations, Direction and DI', badgeColor: 'blue',
    isFreeDemo: false, accessTier: 'pass', shiftName: 'All 7 Shifts',
    durationMinutes: 20, totalQuestions: 22, maxMarks: 22, positiveMarks: 1.0, negativeMarks: 0.33,
    sections: ['General Intelligence & Reasoning'], sectionSummary: 'Chapter-wise practice from all 7 shifts (22 Questions)',
    questionSource: { files: [
        { file: './je2025Cbt1-2026-02-19Shift1Bilingual.json', sectionFilter: 'General Intelligence & Reasoning', chapterFilter: 'Mathematical Operations, Direction and DI' },
        { file: './je2025Cbt1-2026-02-19Shift2Bilingual.json', sectionFilter: 'General Intelligence & Reasoning', chapterFilter: 'Mathematical Operations, Direction and DI' },
        { file: './je2025Cbt1-2026-02-19Shift3Bilingual.json', sectionFilter: 'General Intelligence & Reasoning', chapterFilter: 'Mathematical Operations, Direction and DI' },
        { file: './je2025Cbt1-2026-02-20Shift1Bilingual.json', sectionFilter: 'General Intelligence & Reasoning', chapterFilter: 'Mathematical Operations, Direction and DI' },
        { file: './je2025Cbt1-2026-02-20Shift2Bilingual.json', sectionFilter: 'General Intelligence & Reasoning', chapterFilter: 'Mathematical Operations, Direction and DI' },
        { file: './je2025Cbt1-2026-02-20Shift3Bilingual.json', sectionFilter: 'General Intelligence & Reasoning', chapterFilter: 'Mathematical Operations, Direction and DI' },
        { file: './je2025Cbt1-2026-02-25Shift3Bilingual.json', sectionFilter: 'General Intelligence & Reasoning', chapterFilter: 'Mathematical Operations, Direction and DI' }
        ], reindex: true, dedupe: true, dedupeExact: true }
  },
  {
    id: 'rrb-je-2025-cbt1-chapter-reasoning-seating-ranking-and-arrangement', examYear: 'je-2025-cbt1', examCycle: '2025', cen: 'CEN 05/2025',
    title: 'RRB JE 2025 CBT-1: Seating, Ranking and Arrangement Chapter-wise Set',
    subTitle: '20 Questions • All 7 Shifts • Reasoning • Bilingual with solutions',
    exam: 'RRB JE CBT-1', stage: 'CBT-1', category: 'chapter-wise', badge: 'Chapter-wise • Seating, Ranking and Arrangement', badgeColor: 'blue',
    isFreeDemo: false, accessTier: 'pass', shiftName: 'All 7 Shifts',
    durationMinutes: 18, totalQuestions: 20, maxMarks: 20, positiveMarks: 1.0, negativeMarks: 0.33,
    sections: ['General Intelligence & Reasoning'], sectionSummary: 'Chapter-wise practice from all 7 shifts (20 Questions)',
    questionSource: { files: [
        { file: './je2025Cbt1-2026-02-19Shift1Bilingual.json', sectionFilter: 'General Intelligence & Reasoning', chapterFilter: 'Seating, Ranking and Arrangement' },
        { file: './je2025Cbt1-2026-02-19Shift2Bilingual.json', sectionFilter: 'General Intelligence & Reasoning', chapterFilter: 'Seating, Ranking and Arrangement' },
        { file: './je2025Cbt1-2026-02-19Shift3Bilingual.json', sectionFilter: 'General Intelligence & Reasoning', chapterFilter: 'Seating, Ranking and Arrangement' },
        { file: './je2025Cbt1-2026-02-20Shift1Bilingual.json', sectionFilter: 'General Intelligence & Reasoning', chapterFilter: 'Seating, Ranking and Arrangement' },
        { file: './je2025Cbt1-2026-02-20Shift2Bilingual.json', sectionFilter: 'General Intelligence & Reasoning', chapterFilter: 'Seating, Ranking and Arrangement' },
        { file: './je2025Cbt1-2026-02-20Shift3Bilingual.json', sectionFilter: 'General Intelligence & Reasoning', chapterFilter: 'Seating, Ranking and Arrangement' },
        { file: './je2025Cbt1-2026-02-25Shift3Bilingual.json', sectionFilter: 'General Intelligence & Reasoning', chapterFilter: 'Seating, Ranking and Arrangement' }
        ], reindex: true, dedupe: true, dedupeExact: true }
  },
  {
    id: 'rrb-je-2025-cbt1-chapter-reasoning-series-and-letter-patterns', examYear: 'je-2025-cbt1', examCycle: '2025', cen: 'CEN 05/2025',
    title: 'RRB JE 2025 CBT-1: Series and Letter Patterns Chapter-wise Set',
    subTitle: '61 Questions • All 7 Shifts • Reasoning • Bilingual with solutions',
    exam: 'RRB JE CBT-1', stage: 'CBT-1', category: 'chapter-wise', badge: 'Chapter-wise • Series and Letter Patterns', badgeColor: 'blue',
    isFreeDemo: false, accessTier: 'pass', shiftName: 'All 7 Shifts',
    durationMinutes: 55, totalQuestions: 61, maxMarks: 61, positiveMarks: 1.0, negativeMarks: 0.33,
    sections: ['General Intelligence & Reasoning'], sectionSummary: 'Chapter-wise practice from all 7 shifts (61 Questions)',
    questionSource: { files: [
        { file: './je2025Cbt1-2026-02-19Shift1Bilingual.json', sectionFilter: 'General Intelligence & Reasoning', chapterFilter: 'Series and Letter Patterns' },
        { file: './je2025Cbt1-2026-02-19Shift2Bilingual.json', sectionFilter: 'General Intelligence & Reasoning', chapterFilter: 'Series and Letter Patterns' },
        { file: './je2025Cbt1-2026-02-19Shift3Bilingual.json', sectionFilter: 'General Intelligence & Reasoning', chapterFilter: 'Series and Letter Patterns' },
        { file: './je2025Cbt1-2026-02-20Shift1Bilingual.json', sectionFilter: 'General Intelligence & Reasoning', chapterFilter: 'Series and Letter Patterns' },
        { file: './je2025Cbt1-2026-02-20Shift2Bilingual.json', sectionFilter: 'General Intelligence & Reasoning', chapterFilter: 'Series and Letter Patterns' },
        { file: './je2025Cbt1-2026-02-20Shift3Bilingual.json', sectionFilter: 'General Intelligence & Reasoning', chapterFilter: 'Series and Letter Patterns' },
        { file: './je2025Cbt1-2026-02-25Shift3Bilingual.json', sectionFilter: 'General Intelligence & Reasoning', chapterFilter: 'Series and Letter Patterns' }
        ], reindex: true, dedupe: true, dedupeExact: true }
  },
  {
    id: 'rrb-je-2025-cbt1-chapter-reasoning-syllogism-and-statements', examYear: 'je-2025-cbt1', examCycle: '2025', cen: 'CEN 05/2025',
    title: 'RRB JE 2025 CBT-1: Syllogism and Statements Chapter-wise Set',
    subTitle: '11 Questions • All 7 Shifts • Reasoning • Bilingual with solutions',
    exam: 'RRB JE CBT-1', stage: 'CBT-1', category: 'chapter-wise', badge: 'Chapter-wise • Syllogism and Statements', badgeColor: 'blue',
    isFreeDemo: false, accessTier: 'pass', shiftName: 'All 7 Shifts',
    durationMinutes: 10, totalQuestions: 11, maxMarks: 11, positiveMarks: 1.0, negativeMarks: 0.33,
    sections: ['General Intelligence & Reasoning'], sectionSummary: 'Chapter-wise practice from all 7 shifts (11 Questions)',
    questionSource: { files: [
        { file: './je2025Cbt1-2026-02-19Shift1Bilingual.json', sectionFilter: 'General Intelligence & Reasoning', chapterFilter: 'Syllogism and Statements' },
        { file: './je2025Cbt1-2026-02-19Shift2Bilingual.json', sectionFilter: 'General Intelligence & Reasoning', chapterFilter: 'Syllogism and Statements' },
        { file: './je2025Cbt1-2026-02-19Shift3Bilingual.json', sectionFilter: 'General Intelligence & Reasoning', chapterFilter: 'Syllogism and Statements' },
        { file: './je2025Cbt1-2026-02-20Shift1Bilingual.json', sectionFilter: 'General Intelligence & Reasoning', chapterFilter: 'Syllogism and Statements' },
        { file: './je2025Cbt1-2026-02-20Shift2Bilingual.json', sectionFilter: 'General Intelligence & Reasoning', chapterFilter: 'Syllogism and Statements' },
        { file: './je2025Cbt1-2026-02-20Shift3Bilingual.json', sectionFilter: 'General Intelligence & Reasoning', chapterFilter: 'Syllogism and Statements' },
        { file: './je2025Cbt1-2026-02-25Shift3Bilingual.json', sectionFilter: 'General Intelligence & Reasoning', chapterFilter: 'Syllogism and Statements' }
        ], reindex: true, dedupe: true, dedupeExact: true }
  },
  {
    id: 'rrb-je-2025-cbt1-chapter-reasoning-venn-diagram-and-sets', examYear: 'je-2025-cbt1', examCycle: '2025', cen: 'CEN 05/2025',
    title: 'RRB JE 2025 CBT-1: Venn Diagram and Sets Chapter-wise Set',
    subTitle: '7 Questions • All 7 Shifts • Reasoning • Bilingual with solutions',
    exam: 'RRB JE CBT-1', stage: 'CBT-1', category: 'chapter-wise', badge: 'Chapter-wise • Venn Diagram and Sets', badgeColor: 'blue',
    isFreeDemo: false, accessTier: 'pass', shiftName: 'All 7 Shifts',
    durationMinutes: 6, totalQuestions: 7, maxMarks: 7, positiveMarks: 1.0, negativeMarks: 0.33,
    sections: ['General Intelligence & Reasoning'], sectionSummary: 'Chapter-wise practice from all 7 shifts (7 Questions)',
    questionSource: { files: [
        { file: './je2025Cbt1-2026-02-19Shift1Bilingual.json', sectionFilter: 'General Intelligence & Reasoning', chapterFilter: 'Venn Diagram and Sets' },
        { file: './je2025Cbt1-2026-02-19Shift2Bilingual.json', sectionFilter: 'General Intelligence & Reasoning', chapterFilter: 'Venn Diagram and Sets' },
        { file: './je2025Cbt1-2026-02-19Shift3Bilingual.json', sectionFilter: 'General Intelligence & Reasoning', chapterFilter: 'Venn Diagram and Sets' },
        { file: './je2025Cbt1-2026-02-20Shift1Bilingual.json', sectionFilter: 'General Intelligence & Reasoning', chapterFilter: 'Venn Diagram and Sets' },
        { file: './je2025Cbt1-2026-02-20Shift2Bilingual.json', sectionFilter: 'General Intelligence & Reasoning', chapterFilter: 'Venn Diagram and Sets' },
        { file: './je2025Cbt1-2026-02-20Shift3Bilingual.json', sectionFilter: 'General Intelligence & Reasoning', chapterFilter: 'Venn Diagram and Sets' },
        { file: './je2025Cbt1-2026-02-25Shift3Bilingual.json', sectionFilter: 'General Intelligence & Reasoning', chapterFilter: 'Venn Diagram and Sets' }
        ], reindex: true, dedupe: true, dedupeExact: true }
  },
  {
    id: 'rrb-je-2025-cbt1-chapter-ga-current-affairs-awards-and-sports', examYear: 'je-2025-cbt1', examCycle: '2025', cen: 'CEN 05/2025',
    title: 'RRB JE 2025 CBT-1: Current Affairs, Awards and Sports Chapter-wise Set',
    subTitle: '35 Questions • All 7 Shifts • General Awareness • Bilingual with solutions',
    exam: 'RRB JE CBT-1', stage: 'CBT-1', category: 'chapter-wise', badge: 'Chapter-wise • Current Affairs, Awards and Sports', badgeColor: 'blue',
    isFreeDemo: false, accessTier: 'pass', shiftName: 'All 7 Shifts',
    durationMinutes: 32, totalQuestions: 35, maxMarks: 35, positiveMarks: 1.0, negativeMarks: 0.33,
    sections: ['General Awareness'], sectionSummary: 'Chapter-wise practice from all 7 shifts (35 Questions)',
    questionSource: { files: [
        { file: './je2025Cbt1-2026-02-19Shift1Bilingual.json', sectionFilter: 'General Awareness', chapterFilter: 'Current Affairs, Awards and Sports' },
        { file: './je2025Cbt1-2026-02-19Shift2Bilingual.json', sectionFilter: 'General Awareness', chapterFilter: 'Current Affairs, Awards and Sports' },
        { file: './je2025Cbt1-2026-02-19Shift3Bilingual.json', sectionFilter: 'General Awareness', chapterFilter: 'Current Affairs, Awards and Sports' },
        { file: './je2025Cbt1-2026-02-20Shift1Bilingual.json', sectionFilter: 'General Awareness', chapterFilter: 'Current Affairs, Awards and Sports' },
        { file: './je2025Cbt1-2026-02-20Shift2Bilingual.json', sectionFilter: 'General Awareness', chapterFilter: 'Current Affairs, Awards and Sports' },
        { file: './je2025Cbt1-2026-02-20Shift3Bilingual.json', sectionFilter: 'General Awareness', chapterFilter: 'Current Affairs, Awards and Sports' },
        { file: './je2025Cbt1-2026-02-25Shift3Bilingual.json', sectionFilter: 'General Awareness', chapterFilter: 'Current Affairs, Awards and Sports' }
        ], reindex: true, dedupe: true, dedupeExact: true }
  },
  {
    id: 'rrb-je-2025-cbt1-chapter-ga-economy-and-business', examYear: 'je-2025-cbt1', examCycle: '2025', cen: 'CEN 05/2025',
    title: 'RRB JE 2025 CBT-1: Economy and Business Chapter-wise Set',
    subTitle: '11 Questions • All 7 Shifts • General Awareness • Bilingual with solutions',
    exam: 'RRB JE CBT-1', stage: 'CBT-1', category: 'chapter-wise', badge: 'Chapter-wise • Economy and Business', badgeColor: 'blue',
    isFreeDemo: false, accessTier: 'pass', shiftName: 'All 7 Shifts',
    durationMinutes: 10, totalQuestions: 11, maxMarks: 11, positiveMarks: 1.0, negativeMarks: 0.33,
    sections: ['General Awareness'], sectionSummary: 'Chapter-wise practice from all 7 shifts (11 Questions)',
    questionSource: { files: [
        { file: './je2025Cbt1-2026-02-19Shift1Bilingual.json', sectionFilter: 'General Awareness', chapterFilter: 'Economy and Business' },
        { file: './je2025Cbt1-2026-02-19Shift2Bilingual.json', sectionFilter: 'General Awareness', chapterFilter: 'Economy and Business' },
        { file: './je2025Cbt1-2026-02-19Shift3Bilingual.json', sectionFilter: 'General Awareness', chapterFilter: 'Economy and Business' },
        { file: './je2025Cbt1-2026-02-20Shift1Bilingual.json', sectionFilter: 'General Awareness', chapterFilter: 'Economy and Business' },
        { file: './je2025Cbt1-2026-02-20Shift2Bilingual.json', sectionFilter: 'General Awareness', chapterFilter: 'Economy and Business' },
        { file: './je2025Cbt1-2026-02-20Shift3Bilingual.json', sectionFilter: 'General Awareness', chapterFilter: 'Economy and Business' },
        { file: './je2025Cbt1-2026-02-25Shift3Bilingual.json', sectionFilter: 'General Awareness', chapterFilter: 'Economy and Business' }
        ], reindex: true, dedupe: true, dedupeExact: true }
  },
  {
    id: 'rrb-je-2025-cbt1-chapter-ga-geography-and-environment', examYear: 'je-2025-cbt1', examCycle: '2025', cen: 'CEN 05/2025',
    title: 'RRB JE 2025 CBT-1: Geography and Environment Chapter-wise Set',
    subTitle: '19 Questions • All 7 Shifts • General Awareness • Bilingual with solutions',
    exam: 'RRB JE CBT-1', stage: 'CBT-1', category: 'chapter-wise', badge: 'Chapter-wise • Geography and Environment', badgeColor: 'blue',
    isFreeDemo: false, accessTier: 'pass', shiftName: 'All 7 Shifts',
    durationMinutes: 17, totalQuestions: 19, maxMarks: 19, positiveMarks: 1.0, negativeMarks: 0.33,
    sections: ['General Awareness'], sectionSummary: 'Chapter-wise practice from all 7 shifts (19 Questions)',
    questionSource: { files: [
        { file: './je2025Cbt1-2026-02-19Shift1Bilingual.json', sectionFilter: 'General Awareness', chapterFilter: 'Geography and Environment' },
        { file: './je2025Cbt1-2026-02-19Shift2Bilingual.json', sectionFilter: 'General Awareness', chapterFilter: 'Geography and Environment' },
        { file: './je2025Cbt1-2026-02-19Shift3Bilingual.json', sectionFilter: 'General Awareness', chapterFilter: 'Geography and Environment' },
        { file: './je2025Cbt1-2026-02-20Shift1Bilingual.json', sectionFilter: 'General Awareness', chapterFilter: 'Geography and Environment' },
        { file: './je2025Cbt1-2026-02-20Shift2Bilingual.json', sectionFilter: 'General Awareness', chapterFilter: 'Geography and Environment' },
        { file: './je2025Cbt1-2026-02-20Shift3Bilingual.json', sectionFilter: 'General Awareness', chapterFilter: 'Geography and Environment' },
        { file: './je2025Cbt1-2026-02-25Shift3Bilingual.json', sectionFilter: 'General Awareness', chapterFilter: 'Geography and Environment' }
        ], reindex: true, dedupe: true, dedupeExact: true }
  },
  {
    id: 'rrb-je-2025-cbt1-chapter-ga-history-art-and-culture', examYear: 'je-2025-cbt1', examCycle: '2025', cen: 'CEN 05/2025',
    title: 'RRB JE 2025 CBT-1: History, Art and Culture Chapter-wise Set',
    subTitle: '17 Questions • All 7 Shifts • General Awareness • Bilingual with solutions',
    exam: 'RRB JE CBT-1', stage: 'CBT-1', category: 'chapter-wise', badge: 'Chapter-wise • History, Art and Culture', badgeColor: 'blue',
    isFreeDemo: false, accessTier: 'pass', shiftName: 'All 7 Shifts',
    durationMinutes: 15, totalQuestions: 17, maxMarks: 17, positiveMarks: 1.0, negativeMarks: 0.33,
    sections: ['General Awareness'], sectionSummary: 'Chapter-wise practice from all 7 shifts (17 Questions)',
    questionSource: { files: [
        { file: './je2025Cbt1-2026-02-19Shift1Bilingual.json', sectionFilter: 'General Awareness', chapterFilter: 'History, Art and Culture' },
        { file: './je2025Cbt1-2026-02-19Shift2Bilingual.json', sectionFilter: 'General Awareness', chapterFilter: 'History, Art and Culture' },
        { file: './je2025Cbt1-2026-02-19Shift3Bilingual.json', sectionFilter: 'General Awareness', chapterFilter: 'History, Art and Culture' },
        { file: './je2025Cbt1-2026-02-20Shift1Bilingual.json', sectionFilter: 'General Awareness', chapterFilter: 'History, Art and Culture' },
        { file: './je2025Cbt1-2026-02-20Shift2Bilingual.json', sectionFilter: 'General Awareness', chapterFilter: 'History, Art and Culture' },
        { file: './je2025Cbt1-2026-02-20Shift3Bilingual.json', sectionFilter: 'General Awareness', chapterFilter: 'History, Art and Culture' },
        { file: './je2025Cbt1-2026-02-25Shift3Bilingual.json', sectionFilter: 'General Awareness', chapterFilter: 'History, Art and Culture' }
        ], reindex: true, dedupe: true, dedupeExact: true }
  },
  {
    id: 'rrb-je-2025-cbt1-chapter-ga-indian-polity-and-constitution', examYear: 'je-2025-cbt1', examCycle: '2025', cen: 'CEN 05/2025',
    title: 'RRB JE 2025 CBT-1: Indian Polity and Constitution Chapter-wise Set',
    subTitle: '19 Questions • All 7 Shifts • General Awareness • Bilingual with solutions',
    exam: 'RRB JE CBT-1', stage: 'CBT-1', category: 'chapter-wise', badge: 'Chapter-wise • Indian Polity and Constitution', badgeColor: 'blue',
    isFreeDemo: false, accessTier: 'pass', shiftName: 'All 7 Shifts',
    durationMinutes: 17, totalQuestions: 19, maxMarks: 19, positiveMarks: 1.0, negativeMarks: 0.33,
    sections: ['General Awareness'], sectionSummary: 'Chapter-wise practice from all 7 shifts (19 Questions)',
    questionSource: { files: [
        { file: './je2025Cbt1-2026-02-19Shift1Bilingual.json', sectionFilter: 'General Awareness', chapterFilter: 'Indian Polity and Constitution' },
        { file: './je2025Cbt1-2026-02-19Shift2Bilingual.json', sectionFilter: 'General Awareness', chapterFilter: 'Indian Polity and Constitution' },
        { file: './je2025Cbt1-2026-02-19Shift3Bilingual.json', sectionFilter: 'General Awareness', chapterFilter: 'Indian Polity and Constitution' },
        { file: './je2025Cbt1-2026-02-20Shift1Bilingual.json', sectionFilter: 'General Awareness', chapterFilter: 'Indian Polity and Constitution' },
        { file: './je2025Cbt1-2026-02-20Shift2Bilingual.json', sectionFilter: 'General Awareness', chapterFilter: 'Indian Polity and Constitution' },
        { file: './je2025Cbt1-2026-02-20Shift3Bilingual.json', sectionFilter: 'General Awareness', chapterFilter: 'Indian Polity and Constitution' },
        { file: './je2025Cbt1-2026-02-25Shift3Bilingual.json', sectionFilter: 'General Awareness', chapterFilter: 'Indian Polity and Constitution' }
        ], reindex: true, dedupe: true, dedupeExact: true }
  },
  {
    id: 'rrb-je-2025-cbt1-chapter-ga-science-technology-and-space', examYear: 'je-2025-cbt1', examCycle: '2025', cen: 'CEN 05/2025',
    title: 'RRB JE 2025 CBT-1: Science, Technology and Space Chapter-wise Set',
    subTitle: '4 Questions • All 7 Shifts • General Awareness • Bilingual with solutions',
    exam: 'RRB JE CBT-1', stage: 'CBT-1', category: 'chapter-wise', badge: 'Chapter-wise • Science, Technology and Space', badgeColor: 'blue',
    isFreeDemo: false, accessTier: 'pass', shiftName: 'All 7 Shifts',
    durationMinutes: 5, totalQuestions: 4, maxMarks: 4, positiveMarks: 1.0, negativeMarks: 0.33,
    sections: ['General Awareness'], sectionSummary: 'Chapter-wise practice from all 7 shifts (4 Questions)',
    questionSource: { files: [
        { file: './je2025Cbt1-2026-02-19Shift1Bilingual.json', sectionFilter: 'General Awareness', chapterFilter: 'Science, Technology and Space' },
        { file: './je2025Cbt1-2026-02-19Shift2Bilingual.json', sectionFilter: 'General Awareness', chapterFilter: 'Science, Technology and Space' },
        { file: './je2025Cbt1-2026-02-19Shift3Bilingual.json', sectionFilter: 'General Awareness', chapterFilter: 'Science, Technology and Space' },
        { file: './je2025Cbt1-2026-02-20Shift1Bilingual.json', sectionFilter: 'General Awareness', chapterFilter: 'Science, Technology and Space' },
        { file: './je2025Cbt1-2026-02-20Shift2Bilingual.json', sectionFilter: 'General Awareness', chapterFilter: 'Science, Technology and Space' },
        { file: './je2025Cbt1-2026-02-20Shift3Bilingual.json', sectionFilter: 'General Awareness', chapterFilter: 'Science, Technology and Space' },
        { file: './je2025Cbt1-2026-02-25Shift3Bilingual.json', sectionFilter: 'General Awareness', chapterFilter: 'Science, Technology and Space' }
        ], reindex: true, dedupe: true, dedupeExact: true }
  },
  {
    id: 'rrb-je-2025-cbt1-chapter-science-biology-cell-and-heredity', examYear: 'je-2025-cbt1', examCycle: '2025', cen: 'CEN 05/2025',
    title: 'RRB JE 2025 CBT-1: Biology — Cell and Heredity Chapter-wise Set',
    subTitle: '12 Questions • All 7 Shifts • General Science • Bilingual with solutions',
    exam: 'RRB JE CBT-1', stage: 'CBT-1', category: 'chapter-wise', badge: 'Chapter-wise • Biology — Cell and Heredity', badgeColor: 'blue',
    isFreeDemo: false, accessTier: 'pass', shiftName: 'All 7 Shifts',
    durationMinutes: 11, totalQuestions: 12, maxMarks: 12, positiveMarks: 1.0, negativeMarks: 0.33,
    sections: ['General Science'], sectionSummary: 'Chapter-wise practice from all 7 shifts (12 Questions)',
    questionSource: { files: [
        { file: './je2025Cbt1-2026-02-19Shift1Bilingual.json', sectionFilter: 'General Science', chapterFilter: 'Biology — Cell and Heredity' },
        { file: './je2025Cbt1-2026-02-19Shift2Bilingual.json', sectionFilter: 'General Science', chapterFilter: 'Biology — Cell and Heredity' },
        { file: './je2025Cbt1-2026-02-19Shift3Bilingual.json', sectionFilter: 'General Science', chapterFilter: 'Biology — Cell and Heredity' },
        { file: './je2025Cbt1-2026-02-20Shift1Bilingual.json', sectionFilter: 'General Science', chapterFilter: 'Biology — Cell and Heredity' },
        { file: './je2025Cbt1-2026-02-20Shift2Bilingual.json', sectionFilter: 'General Science', chapterFilter: 'Biology — Cell and Heredity' },
        { file: './je2025Cbt1-2026-02-20Shift3Bilingual.json', sectionFilter: 'General Science', chapterFilter: 'Biology — Cell and Heredity' },
        { file: './je2025Cbt1-2026-02-25Shift3Bilingual.json', sectionFilter: 'General Science', chapterFilter: 'Biology — Cell and Heredity' }
        ], reindex: true, dedupe: true, dedupeExact: true }
  },
  {
    id: 'rrb-je-2025-cbt1-chapter-science-biology-cell-and-life-processes', examYear: 'je-2025-cbt1', examCycle: '2025', cen: 'CEN 05/2025',
    title: 'RRB JE 2025 CBT-1: Biology — Cell and Life Processes Chapter-wise Set',
    subTitle: '9 Questions • All 7 Shifts • General Science • Bilingual with solutions',
    exam: 'RRB JE CBT-1', stage: 'CBT-1', category: 'chapter-wise', badge: 'Chapter-wise • Biology — Cell and Life Processes', badgeColor: 'blue',
    isFreeDemo: false, accessTier: 'pass', shiftName: 'All 7 Shifts',
    durationMinutes: 8, totalQuestions: 9, maxMarks: 9, positiveMarks: 1.0, negativeMarks: 0.33,
    sections: ['General Science'], sectionSummary: 'Chapter-wise practice from all 7 shifts (9 Questions)',
    questionSource: { files: [
        { file: './je2025Cbt1-2026-02-19Shift1Bilingual.json', sectionFilter: 'General Science', chapterFilter: 'Biology — Cell and Life Processes' },
        { file: './je2025Cbt1-2026-02-19Shift2Bilingual.json', sectionFilter: 'General Science', chapterFilter: 'Biology — Cell and Life Processes' },
        { file: './je2025Cbt1-2026-02-19Shift3Bilingual.json', sectionFilter: 'General Science', chapterFilter: 'Biology — Cell and Life Processes' },
        { file: './je2025Cbt1-2026-02-20Shift1Bilingual.json', sectionFilter: 'General Science', chapterFilter: 'Biology — Cell and Life Processes' },
        { file: './je2025Cbt1-2026-02-20Shift2Bilingual.json', sectionFilter: 'General Science', chapterFilter: 'Biology — Cell and Life Processes' },
        { file: './je2025Cbt1-2026-02-20Shift3Bilingual.json', sectionFilter: 'General Science', chapterFilter: 'Biology — Cell and Life Processes' },
        { file: './je2025Cbt1-2026-02-25Shift3Bilingual.json', sectionFilter: 'General Science', chapterFilter: 'Biology — Cell and Life Processes' }
        ], reindex: true, dedupe: true, dedupeExact: true }
  },
  {
    id: 'rrb-je-2025-cbt1-chapter-science-biology-life-processes-and-reproduction', examYear: 'je-2025-cbt1', examCycle: '2025', cen: 'CEN 05/2025',
    title: 'RRB JE 2025 CBT-1: Biology — Life Processes and Reproduction Chapter-wise Set',
    subTitle: '11 Questions • All 7 Shifts • General Science • Bilingual with solutions',
    exam: 'RRB JE CBT-1', stage: 'CBT-1', category: 'chapter-wise', badge: 'Chapter-wise • Biology — Life Processes and Reproduction', badgeColor: 'blue',
    isFreeDemo: false, accessTier: 'pass', shiftName: 'All 7 Shifts',
    durationMinutes: 10, totalQuestions: 11, maxMarks: 11, positiveMarks: 1.0, negativeMarks: 0.33,
    sections: ['General Science'], sectionSummary: 'Chapter-wise practice from all 7 shifts (11 Questions)',
    questionSource: { files: [
        { file: './je2025Cbt1-2026-02-19Shift1Bilingual.json', sectionFilter: 'General Science', chapterFilter: 'Biology — Life Processes and Reproduction' },
        { file: './je2025Cbt1-2026-02-19Shift2Bilingual.json', sectionFilter: 'General Science', chapterFilter: 'Biology — Life Processes and Reproduction' },
        { file: './je2025Cbt1-2026-02-19Shift3Bilingual.json', sectionFilter: 'General Science', chapterFilter: 'Biology — Life Processes and Reproduction' },
        { file: './je2025Cbt1-2026-02-20Shift1Bilingual.json', sectionFilter: 'General Science', chapterFilter: 'Biology — Life Processes and Reproduction' },
        { file: './je2025Cbt1-2026-02-20Shift2Bilingual.json', sectionFilter: 'General Science', chapterFilter: 'Biology — Life Processes and Reproduction' },
        { file: './je2025Cbt1-2026-02-20Shift3Bilingual.json', sectionFilter: 'General Science', chapterFilter: 'Biology — Life Processes and Reproduction' },
        { file: './je2025Cbt1-2026-02-25Shift3Bilingual.json', sectionFilter: 'General Science', chapterFilter: 'Biology — Life Processes and Reproduction' }
        ], reindex: true, dedupe: true, dedupeExact: true }
  },
  {
    id: 'rrb-je-2025-cbt1-chapter-science-chemistry-acids-bases-and-salts', examYear: 'je-2025-cbt1', examCycle: '2025', cen: 'CEN 05/2025',
    title: 'RRB JE 2025 CBT-1: Chemistry — Acids, Bases and Salts Chapter-wise Set',
    subTitle: '14 Questions • All 7 Shifts • General Science • Bilingual with solutions',
    exam: 'RRB JE CBT-1', stage: 'CBT-1', category: 'chapter-wise', badge: 'Chapter-wise • Chemistry — Acids, Bases and Salts', badgeColor: 'blue',
    isFreeDemo: false, accessTier: 'pass', shiftName: 'All 7 Shifts',
    durationMinutes: 13, totalQuestions: 14, maxMarks: 14, positiveMarks: 1.0, negativeMarks: 0.33,
    sections: ['General Science'], sectionSummary: 'Chapter-wise practice from all 7 shifts (14 Questions)',
    questionSource: { files: [
        { file: './je2025Cbt1-2026-02-19Shift1Bilingual.json', sectionFilter: 'General Science', chapterFilter: 'Chemistry — Acids, Bases and Salts' },
        { file: './je2025Cbt1-2026-02-19Shift2Bilingual.json', sectionFilter: 'General Science', chapterFilter: 'Chemistry — Acids, Bases and Salts' },
        { file: './je2025Cbt1-2026-02-19Shift3Bilingual.json', sectionFilter: 'General Science', chapterFilter: 'Chemistry — Acids, Bases and Salts' },
        { file: './je2025Cbt1-2026-02-20Shift1Bilingual.json', sectionFilter: 'General Science', chapterFilter: 'Chemistry — Acids, Bases and Salts' },
        { file: './je2025Cbt1-2026-02-20Shift2Bilingual.json', sectionFilter: 'General Science', chapterFilter: 'Chemistry — Acids, Bases and Salts' },
        { file: './je2025Cbt1-2026-02-20Shift3Bilingual.json', sectionFilter: 'General Science', chapterFilter: 'Chemistry — Acids, Bases and Salts' },
        { file: './je2025Cbt1-2026-02-25Shift3Bilingual.json', sectionFilter: 'General Science', chapterFilter: 'Chemistry — Acids, Bases and Salts' }
        ], reindex: true, dedupe: true, dedupeExact: true }
  },
  {
    id: 'rrb-je-2025-cbt1-chapter-science-chemistry-periodic-table-and-carbon-compounds', examYear: 'je-2025-cbt1', examCycle: '2025', cen: 'CEN 05/2025',
    title: 'RRB JE 2025 CBT-1: Chemistry — Periodic Table and Carbon Compounds Chapter-wise Set',
    subTitle: '10 Questions • All 7 Shifts • General Science • Bilingual with solutions',
    exam: 'RRB JE CBT-1', stage: 'CBT-1', category: 'chapter-wise', badge: 'Chapter-wise • Chemistry — Periodic Table and Carbon Compounds', badgeColor: 'blue',
    isFreeDemo: false, accessTier: 'pass', shiftName: 'All 7 Shifts',
    durationMinutes: 9, totalQuestions: 10, maxMarks: 10, positiveMarks: 1.0, negativeMarks: 0.33,
    sections: ['General Science'], sectionSummary: 'Chapter-wise practice from all 7 shifts (10 Questions)',
    questionSource: { files: [
        { file: './je2025Cbt1-2026-02-19Shift1Bilingual.json', sectionFilter: 'General Science', chapterFilter: 'Chemistry — Periodic Table and Carbon Compounds' },
        { file: './je2025Cbt1-2026-02-19Shift2Bilingual.json', sectionFilter: 'General Science', chapterFilter: 'Chemistry — Periodic Table and Carbon Compounds' },
        { file: './je2025Cbt1-2026-02-19Shift3Bilingual.json', sectionFilter: 'General Science', chapterFilter: 'Chemistry — Periodic Table and Carbon Compounds' },
        { file: './je2025Cbt1-2026-02-20Shift1Bilingual.json', sectionFilter: 'General Science', chapterFilter: 'Chemistry — Periodic Table and Carbon Compounds' },
        { file: './je2025Cbt1-2026-02-20Shift2Bilingual.json', sectionFilter: 'General Science', chapterFilter: 'Chemistry — Periodic Table and Carbon Compounds' },
        { file: './je2025Cbt1-2026-02-20Shift3Bilingual.json', sectionFilter: 'General Science', chapterFilter: 'Chemistry — Periodic Table and Carbon Compounds' },
        { file: './je2025Cbt1-2026-02-25Shift3Bilingual.json', sectionFilter: 'General Science', chapterFilter: 'Chemistry — Periodic Table and Carbon Compounds' }
        ], reindex: true, dedupe: true, dedupeExact: true }
  },
  {
    id: 'rrb-je-2025-cbt1-chapter-science-chemistry-reactions-and-compounds', examYear: 'je-2025-cbt1', examCycle: '2025', cen: 'CEN 05/2025',
    title: 'RRB JE 2025 CBT-1: Chemistry — Reactions and Compounds Chapter-wise Set',
    subTitle: '68 Questions • All 7 Shifts • General Science • Bilingual with solutions',
    exam: 'RRB JE CBT-1', stage: 'CBT-1', category: 'chapter-wise', badge: 'Chapter-wise • Chemistry — Reactions and Compounds', badgeColor: 'blue',
    isFreeDemo: false, accessTier: 'pass', shiftName: 'All 7 Shifts',
    durationMinutes: 61, totalQuestions: 68, maxMarks: 68, positiveMarks: 1.0, negativeMarks: 0.33,
    sections: ['General Science'], sectionSummary: 'Chapter-wise practice from all 7 shifts (68 Questions)',
    questionSource: { files: [
        { file: './je2025Cbt1-2026-02-19Shift1Bilingual.json', sectionFilter: 'General Science', chapterFilter: 'Chemistry — Reactions and Compounds' },
        { file: './je2025Cbt1-2026-02-19Shift2Bilingual.json', sectionFilter: 'General Science', chapterFilter: 'Chemistry — Reactions and Compounds' },
        { file: './je2025Cbt1-2026-02-19Shift3Bilingual.json', sectionFilter: 'General Science', chapterFilter: 'Chemistry — Reactions and Compounds' },
        { file: './je2025Cbt1-2026-02-20Shift1Bilingual.json', sectionFilter: 'General Science', chapterFilter: 'Chemistry — Reactions and Compounds' },
        { file: './je2025Cbt1-2026-02-20Shift2Bilingual.json', sectionFilter: 'General Science', chapterFilter: 'Chemistry — Reactions and Compounds' },
        { file: './je2025Cbt1-2026-02-20Shift3Bilingual.json', sectionFilter: 'General Science', chapterFilter: 'Chemistry — Reactions and Compounds' },
        { file: './je2025Cbt1-2026-02-25Shift3Bilingual.json', sectionFilter: 'General Science', chapterFilter: 'Chemistry — Reactions and Compounds' }
        ], reindex: true, dedupe: true, dedupeExact: true }
  },
  {
    id: 'rrb-je-2025-cbt1-chapter-science-environment-and-ecosystem', examYear: 'je-2025-cbt1', examCycle: '2025', cen: 'CEN 05/2025',
    title: 'RRB JE 2025 CBT-1: Environment and Ecosystem Chapter-wise Set',
    subTitle: '23 Questions • All 7 Shifts • General Science • Bilingual with solutions',
    exam: 'RRB JE CBT-1', stage: 'CBT-1', category: 'chapter-wise', badge: 'Chapter-wise • Environment and Ecosystem', badgeColor: 'blue',
    isFreeDemo: false, accessTier: 'pass', shiftName: 'All 7 Shifts',
    durationMinutes: 21, totalQuestions: 23, maxMarks: 23, positiveMarks: 1.0, negativeMarks: 0.33,
    sections: ['General Science'], sectionSummary: 'Chapter-wise practice from all 7 shifts (23 Questions)',
    questionSource: { files: [
        { file: './je2025Cbt1-2026-02-19Shift1Bilingual.json', sectionFilter: 'General Science', chapterFilter: 'Environment and Ecosystem' },
        { file: './je2025Cbt1-2026-02-19Shift2Bilingual.json', sectionFilter: 'General Science', chapterFilter: 'Environment and Ecosystem' },
        { file: './je2025Cbt1-2026-02-19Shift3Bilingual.json', sectionFilter: 'General Science', chapterFilter: 'Environment and Ecosystem' },
        { file: './je2025Cbt1-2026-02-20Shift1Bilingual.json', sectionFilter: 'General Science', chapterFilter: 'Environment and Ecosystem' },
        { file: './je2025Cbt1-2026-02-20Shift2Bilingual.json', sectionFilter: 'General Science', chapterFilter: 'Environment and Ecosystem' },
        { file: './je2025Cbt1-2026-02-20Shift3Bilingual.json', sectionFilter: 'General Science', chapterFilter: 'Environment and Ecosystem' },
        { file: './je2025Cbt1-2026-02-25Shift3Bilingual.json', sectionFilter: 'General Science', chapterFilter: 'Environment and Ecosystem' }
        ], reindex: true, dedupe: true, dedupeExact: true }
  },
  {
    id: 'rrb-je-2025-cbt1-chapter-science-physics-electricity-and-magnetism', examYear: 'je-2025-cbt1', examCycle: '2025', cen: 'CEN 05/2025',
    title: 'RRB JE 2025 CBT-1: Physics — Electricity and Magnetism Chapter-wise Set',
    subTitle: '17 Questions • All 7 Shifts • General Science • Bilingual with solutions',
    exam: 'RRB JE CBT-1', stage: 'CBT-1', category: 'chapter-wise', badge: 'Chapter-wise • Physics — Electricity and Magnetism', badgeColor: 'blue',
    isFreeDemo: false, accessTier: 'pass', shiftName: 'All 7 Shifts',
    durationMinutes: 15, totalQuestions: 17, maxMarks: 17, positiveMarks: 1.0, negativeMarks: 0.33,
    sections: ['General Science'], sectionSummary: 'Chapter-wise practice from all 7 shifts (17 Questions)',
    questionSource: { files: [
        { file: './je2025Cbt1-2026-02-19Shift1Bilingual.json', sectionFilter: 'General Science', chapterFilter: 'Physics — Electricity and Magnetism' },
        { file: './je2025Cbt1-2026-02-19Shift2Bilingual.json', sectionFilter: 'General Science', chapterFilter: 'Physics — Electricity and Magnetism' },
        { file: './je2025Cbt1-2026-02-19Shift3Bilingual.json', sectionFilter: 'General Science', chapterFilter: 'Physics — Electricity and Magnetism' },
        { file: './je2025Cbt1-2026-02-20Shift1Bilingual.json', sectionFilter: 'General Science', chapterFilter: 'Physics — Electricity and Magnetism' },
        { file: './je2025Cbt1-2026-02-20Shift2Bilingual.json', sectionFilter: 'General Science', chapterFilter: 'Physics — Electricity and Magnetism' },
        { file: './je2025Cbt1-2026-02-20Shift3Bilingual.json', sectionFilter: 'General Science', chapterFilter: 'Physics — Electricity and Magnetism' },
        { file: './je2025Cbt1-2026-02-25Shift3Bilingual.json', sectionFilter: 'General Science', chapterFilter: 'Physics — Electricity and Magnetism' }
        ], reindex: true, dedupe: true, dedupeExact: true }
  },
  {
    id: 'rrb-je-2025-cbt1-chapter-science-physics-light', examYear: 'je-2025-cbt1', examCycle: '2025', cen: 'CEN 05/2025',
    title: 'RRB JE 2025 CBT-1: Physics — Light Chapter-wise Set',
    subTitle: '24 Questions • All 7 Shifts • General Science • Bilingual with solutions',
    exam: 'RRB JE CBT-1', stage: 'CBT-1', category: 'chapter-wise', badge: 'Chapter-wise • Physics — Light', badgeColor: 'blue',
    isFreeDemo: false, accessTier: 'pass', shiftName: 'All 7 Shifts',
    durationMinutes: 22, totalQuestions: 24, maxMarks: 24, positiveMarks: 1.0, negativeMarks: 0.33,
    sections: ['General Science'], sectionSummary: 'Chapter-wise practice from all 7 shifts (24 Questions)',
    questionSource: { files: [
        { file: './je2025Cbt1-2026-02-19Shift1Bilingual.json', sectionFilter: 'General Science', chapterFilter: 'Physics — Light' },
        { file: './je2025Cbt1-2026-02-19Shift2Bilingual.json', sectionFilter: 'General Science', chapterFilter: 'Physics — Light' },
        { file: './je2025Cbt1-2026-02-19Shift3Bilingual.json', sectionFilter: 'General Science', chapterFilter: 'Physics — Light' },
        { file: './je2025Cbt1-2026-02-20Shift1Bilingual.json', sectionFilter: 'General Science', chapterFilter: 'Physics — Light' },
        { file: './je2025Cbt1-2026-02-20Shift2Bilingual.json', sectionFilter: 'General Science', chapterFilter: 'Physics — Light' },
        { file: './je2025Cbt1-2026-02-20Shift3Bilingual.json', sectionFilter: 'General Science', chapterFilter: 'Physics — Light' },
        { file: './je2025Cbt1-2026-02-25Shift3Bilingual.json', sectionFilter: 'General Science', chapterFilter: 'Physics — Light' }
        ], reindex: true, dedupe: true, dedupeExact: true }
  },
  {
    id: 'rrb-je-2025-cbt1-chapter-science-physics-motion-force-heat-and-sound', examYear: 'je-2025-cbt1', examCycle: '2025', cen: 'CEN 05/2025',
    title: 'RRB JE 2025 CBT-1: Physics — Motion, Force, Heat and Sound Chapter-wise Set',
    subTitle: '22 Questions • All 7 Shifts • General Science • Bilingual with solutions',
    exam: 'RRB JE CBT-1', stage: 'CBT-1', category: 'chapter-wise', badge: 'Chapter-wise • Physics — Motion, Force, Heat and Sound', badgeColor: 'blue',
    isFreeDemo: false, accessTier: 'pass', shiftName: 'All 7 Shifts',
    durationMinutes: 20, totalQuestions: 22, maxMarks: 22, positiveMarks: 1.0, negativeMarks: 0.33,
    sections: ['General Science'], sectionSummary: 'Chapter-wise practice from all 7 shifts (22 Questions)',
    questionSource: { files: [
        { file: './je2025Cbt1-2026-02-19Shift1Bilingual.json', sectionFilter: 'General Science', chapterFilter: 'Physics — Motion, Force, Heat and Sound' },
        { file: './je2025Cbt1-2026-02-19Shift2Bilingual.json', sectionFilter: 'General Science', chapterFilter: 'Physics — Motion, Force, Heat and Sound' },
        { file: './je2025Cbt1-2026-02-19Shift3Bilingual.json', sectionFilter: 'General Science', chapterFilter: 'Physics — Motion, Force, Heat and Sound' },
        { file: './je2025Cbt1-2026-02-20Shift1Bilingual.json', sectionFilter: 'General Science', chapterFilter: 'Physics — Motion, Force, Heat and Sound' },
        { file: './je2025Cbt1-2026-02-20Shift2Bilingual.json', sectionFilter: 'General Science', chapterFilter: 'Physics — Motion, Force, Heat and Sound' },
        { file: './je2025Cbt1-2026-02-20Shift3Bilingual.json', sectionFilter: 'General Science', chapterFilter: 'Physics — Motion, Force, Heat and Sound' },
        { file: './je2025Cbt1-2026-02-25Shift3Bilingual.json', sectionFilter: 'General Science', chapterFilter: 'Physics — Motion, Force, Heat and Sound' }
        ], reindex: true, dedupe: true, dedupeExact: true }
  },
];
