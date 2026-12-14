// RRB ALP 2024 CBT-2 Part A (CEN 01/2024) — 4 full shifts, subject sectionals and chapter-wise sets.
// 5 source-incomplete questions are labelled practice replacements in the question data.
export const ALP2024_CBT2_PART_A_TESTS = [
  {
    id: 'rrb-alp-2024-cbt2-part-a-mock-01', examYear: 'alp-2024-cbt2', examCycle: '2024', cen: 'CEN 01/2024',
    title: 'RRB ALP 2024 CBT-2 Part A: Full Mock Test (02 May 2025 Shift 1)',
    subTitle: '100 Qs • 90 Mins • Basic Science & Engineering, Maths, Reasoning & General Awareness',
    exam: 'RRB ALP CBT-2 Part A', stage: 'CBT-2', category: 'official', badge: 'CBT-2 Part A • 2024', badgeColor: 'teal',
    isFreeDemo: true, accessTier: 'free', shiftDate: '02/05/2025', shiftTime: 'Shift 1 (09:30 AM - 12:00 PM)', shiftName: '02 May 2025 Shift 1',
    durationMinutes: 90, totalQuestions: 100, maxMarks: 100, positiveMarks: 1.0, negativeMarks: 0.33,
    sections: ['Basic Science & Engineering', 'Mathematics', 'General Intelligence & Reasoning', 'General Awareness'],
    sectionSummary: 'Part A Pattern: 40 BS&E • 25 Maths • 25 Reasoning • 10 General Awareness',
    questionSource: { file: './alp2024Cbt2PartA-2025-05-02Shift1Bilingual.json' }
  },
  {
    id: 'rrb-alp-2024-cbt2-part-a-sec-bse-s1', examYear: 'alp-2024-cbt2', examCycle: '2024', cen: 'CEN 01/2024',
    title: 'RRB ALP 2024 CBT-2 Part A: BS&E Sectional (02 May 2025 Shift 1)',
    subTitle: '40 Questions • BS&E • Bilingual with solutions',
    exam: 'RRB ALP CBT-2 Part A', stage: 'CBT-2', category: 'sectional', badge: 'Sectional • BS&E', badgeColor: 'amber',
    isFreeDemo: true, accessTier: 'free', shiftDate: '02/05/2025', shiftTime: 'Shift 1 (09:30 AM - 12:00 PM)', shiftName: '02 May 2025 Shift 1',
    durationMinutes: 35, totalQuestions: 40, maxMarks: 40, positiveMarks: 1.0, negativeMarks: 0.33,
    sections: ['Basic Science & Engineering'], sectionSummary: 'Covers: BS&E (40 Questions)',
    questionSource: { file: './alp2024Cbt2PartA-2025-05-02Shift1Bilingual.json', sectionFilter: 'Basic Science & Engineering', reindex: true }
  },
  {
    id: 'rrb-alp-2024-cbt2-part-a-sec-maths-s1', examYear: 'alp-2024-cbt2', examCycle: '2024', cen: 'CEN 01/2024',
    title: 'RRB ALP 2024 CBT-2 Part A: Maths Sectional (02 May 2025 Shift 1)',
    subTitle: '25 Questions • Maths • Bilingual with solutions',
    exam: 'RRB ALP CBT-2 Part A', stage: 'CBT-2', category: 'sectional', badge: 'Sectional • Maths', badgeColor: 'indigo',
    isFreeDemo: true, accessTier: 'free', shiftDate: '02/05/2025', shiftTime: 'Shift 1 (09:30 AM - 12:00 PM)', shiftName: '02 May 2025 Shift 1',
    durationMinutes: 25, totalQuestions: 25, maxMarks: 25, positiveMarks: 1.0, negativeMarks: 0.33,
    sections: ['Mathematics'], sectionSummary: 'Covers: Maths (25 Questions)',
    questionSource: { file: './alp2024Cbt2PartA-2025-05-02Shift1Bilingual.json', sectionFilter: 'Mathematics', reindex: true }
  },
  {
    id: 'rrb-alp-2024-cbt2-part-a-sec-reasoning-s1', examYear: 'alp-2024-cbt2', examCycle: '2024', cen: 'CEN 01/2024',
    title: 'RRB ALP 2024 CBT-2 Part A: Reasoning Sectional (02 May 2025 Shift 1)',
    subTitle: '25 Questions • Reasoning • Bilingual with solutions',
    exam: 'RRB ALP CBT-2 Part A', stage: 'CBT-2', category: 'sectional', badge: 'Sectional • Reasoning', badgeColor: 'purple',
    isFreeDemo: true, accessTier: 'free', shiftDate: '02/05/2025', shiftTime: 'Shift 1 (09:30 AM - 12:00 PM)', shiftName: '02 May 2025 Shift 1',
    durationMinutes: 25, totalQuestions: 25, maxMarks: 25, positiveMarks: 1.0, negativeMarks: 0.33,
    sections: ['General Intelligence & Reasoning'], sectionSummary: 'Covers: Reasoning (25 Questions)',
    questionSource: { file: './alp2024Cbt2PartA-2025-05-02Shift1Bilingual.json', sectionFilter: 'General Intelligence & Reasoning', reindex: true }
  },
  {
    id: 'rrb-alp-2024-cbt2-part-a-sec-ga-s1', examYear: 'alp-2024-cbt2', examCycle: '2024', cen: 'CEN 01/2024',
    title: 'RRB ALP 2024 CBT-2 Part A: General Awareness Sectional (02 May 2025 Shift 1)',
    subTitle: '10 Questions • General Awareness • Bilingual with solutions',
    exam: 'RRB ALP CBT-2 Part A', stage: 'CBT-2', category: 'sectional', badge: 'Sectional • General Awareness', badgeColor: 'emerald',
    isFreeDemo: true, accessTier: 'free', shiftDate: '02/05/2025', shiftTime: 'Shift 1 (09:30 AM - 12:00 PM)', shiftName: '02 May 2025 Shift 1',
    durationMinutes: 10, totalQuestions: 10, maxMarks: 10, positiveMarks: 1.0, negativeMarks: 0.33,
    sections: ['General Awareness'], sectionSummary: 'Covers: General Awareness (10 Questions)',
    questionSource: { file: './alp2024Cbt2PartA-2025-05-02Shift1Bilingual.json', sectionFilter: 'General Awareness', reindex: true }
  },
  {
    id: 'rrb-alp-2024-cbt2-part-a-mock-02', examYear: 'alp-2024-cbt2', examCycle: '2024', cen: 'CEN 01/2024',
    title: 'RRB ALP 2024 CBT-2 Part A: Full Mock Test (02 May 2025 Shift 2)',
    subTitle: '100 Qs • 90 Mins • Basic Science & Engineering, Maths, Reasoning & General Awareness',
    exam: 'RRB ALP CBT-2 Part A', stage: 'CBT-2', category: 'official', badge: 'CBT-2 Part A • 2024', badgeColor: 'teal',
    isFreeDemo: false, accessTier: 'pass', shiftDate: '02/05/2025', shiftTime: 'Shift 2 (02:30 PM - 05:00 PM)', shiftName: '02 May 2025 Shift 2',
    durationMinutes: 90, totalQuestions: 100, maxMarks: 100, positiveMarks: 1.0, negativeMarks: 0.33,
    sections: ['Basic Science & Engineering', 'Mathematics', 'General Intelligence & Reasoning', 'General Awareness'],
    sectionSummary: 'Part A Pattern: 40 BS&E • 25 Maths • 25 Reasoning • 10 General Awareness',
    questionSource: { file: './alp2024Cbt2PartA-2025-05-02Shift2Bilingual.json' }
  },
  {
    id: 'rrb-alp-2024-cbt2-part-a-sec-bse-s2', examYear: 'alp-2024-cbt2', examCycle: '2024', cen: 'CEN 01/2024',
    title: 'RRB ALP 2024 CBT-2 Part A: BS&E Sectional (02 May 2025 Shift 2)',
    subTitle: '40 Questions • BS&E • Bilingual with solutions',
    exam: 'RRB ALP CBT-2 Part A', stage: 'CBT-2', category: 'sectional', badge: 'Sectional • BS&E', badgeColor: 'amber',
    isFreeDemo: false, accessTier: 'pass', shiftDate: '02/05/2025', shiftTime: 'Shift 2 (02:30 PM - 05:00 PM)', shiftName: '02 May 2025 Shift 2',
    durationMinutes: 35, totalQuestions: 40, maxMarks: 40, positiveMarks: 1.0, negativeMarks: 0.33,
    sections: ['Basic Science & Engineering'], sectionSummary: 'Covers: BS&E (40 Questions)',
    questionSource: { file: './alp2024Cbt2PartA-2025-05-02Shift2Bilingual.json', sectionFilter: 'Basic Science & Engineering', reindex: true }
  },
  {
    id: 'rrb-alp-2024-cbt2-part-a-sec-maths-s2', examYear: 'alp-2024-cbt2', examCycle: '2024', cen: 'CEN 01/2024',
    title: 'RRB ALP 2024 CBT-2 Part A: Maths Sectional (02 May 2025 Shift 2)',
    subTitle: '25 Questions • Maths • Bilingual with solutions',
    exam: 'RRB ALP CBT-2 Part A', stage: 'CBT-2', category: 'sectional', badge: 'Sectional • Maths', badgeColor: 'indigo',
    isFreeDemo: false, accessTier: 'pass', shiftDate: '02/05/2025', shiftTime: 'Shift 2 (02:30 PM - 05:00 PM)', shiftName: '02 May 2025 Shift 2',
    durationMinutes: 25, totalQuestions: 25, maxMarks: 25, positiveMarks: 1.0, negativeMarks: 0.33,
    sections: ['Mathematics'], sectionSummary: 'Covers: Maths (25 Questions)',
    questionSource: { file: './alp2024Cbt2PartA-2025-05-02Shift2Bilingual.json', sectionFilter: 'Mathematics', reindex: true }
  },
  {
    id: 'rrb-alp-2024-cbt2-part-a-sec-reasoning-s2', examYear: 'alp-2024-cbt2', examCycle: '2024', cen: 'CEN 01/2024',
    title: 'RRB ALP 2024 CBT-2 Part A: Reasoning Sectional (02 May 2025 Shift 2)',
    subTitle: '25 Questions • Reasoning • Bilingual with solutions',
    exam: 'RRB ALP CBT-2 Part A', stage: 'CBT-2', category: 'sectional', badge: 'Sectional • Reasoning', badgeColor: 'purple',
    isFreeDemo: false, accessTier: 'pass', shiftDate: '02/05/2025', shiftTime: 'Shift 2 (02:30 PM - 05:00 PM)', shiftName: '02 May 2025 Shift 2',
    durationMinutes: 25, totalQuestions: 25, maxMarks: 25, positiveMarks: 1.0, negativeMarks: 0.33,
    sections: ['General Intelligence & Reasoning'], sectionSummary: 'Covers: Reasoning (25 Questions)',
    questionSource: { file: './alp2024Cbt2PartA-2025-05-02Shift2Bilingual.json', sectionFilter: 'General Intelligence & Reasoning', reindex: true }
  },
  {
    id: 'rrb-alp-2024-cbt2-part-a-sec-ga-s2', examYear: 'alp-2024-cbt2', examCycle: '2024', cen: 'CEN 01/2024',
    title: 'RRB ALP 2024 CBT-2 Part A: General Awareness Sectional (02 May 2025 Shift 2)',
    subTitle: '10 Questions • General Awareness • Bilingual with solutions',
    exam: 'RRB ALP CBT-2 Part A', stage: 'CBT-2', category: 'sectional', badge: 'Sectional • General Awareness', badgeColor: 'emerald',
    isFreeDemo: false, accessTier: 'pass', shiftDate: '02/05/2025', shiftTime: 'Shift 2 (02:30 PM - 05:00 PM)', shiftName: '02 May 2025 Shift 2',
    durationMinutes: 10, totalQuestions: 10, maxMarks: 10, positiveMarks: 1.0, negativeMarks: 0.33,
    sections: ['General Awareness'], sectionSummary: 'Covers: General Awareness (10 Questions)',
    questionSource: { file: './alp2024Cbt2PartA-2025-05-02Shift2Bilingual.json', sectionFilter: 'General Awareness', reindex: true }
  },
  {
    id: 'rrb-alp-2024-cbt2-part-a-mock-03', examYear: 'alp-2024-cbt2', examCycle: '2024', cen: 'CEN 01/2024',
    title: 'RRB ALP 2024 CBT-2 Part A: Full Mock Test (06 May 2025 Shift 1)',
    subTitle: '100 Qs • 90 Mins • Basic Science & Engineering, Maths, Reasoning & General Awareness',
    exam: 'RRB ALP CBT-2 Part A', stage: 'CBT-2', category: 'official', badge: 'CBT-2 Part A • 2024', badgeColor: 'teal',
    isFreeDemo: false, accessTier: 'pass', shiftDate: '06/05/2025', shiftTime: 'Shift 1 (09:30 AM - 12:00 PM)', shiftName: '06 May 2025 Shift 1',
    durationMinutes: 90, totalQuestions: 100, maxMarks: 100, positiveMarks: 1.0, negativeMarks: 0.33,
    sections: ['Basic Science & Engineering', 'Mathematics', 'General Intelligence & Reasoning', 'General Awareness'],
    sectionSummary: 'Part A Pattern: 40 BS&E • 25 Maths • 25 Reasoning • 10 General Awareness',
    questionSource: { file: './alp2024Cbt2PartA-2025-05-06Shift1Bilingual.json' }
  },
  {
    id: 'rrb-alp-2024-cbt2-part-a-sec-bse-s3', examYear: 'alp-2024-cbt2', examCycle: '2024', cen: 'CEN 01/2024',
    title: 'RRB ALP 2024 CBT-2 Part A: BS&E Sectional (06 May 2025 Shift 1)',
    subTitle: '40 Questions • BS&E • Bilingual with solutions',
    exam: 'RRB ALP CBT-2 Part A', stage: 'CBT-2', category: 'sectional', badge: 'Sectional • BS&E', badgeColor: 'amber',
    isFreeDemo: false, accessTier: 'pass', shiftDate: '06/05/2025', shiftTime: 'Shift 1 (09:30 AM - 12:00 PM)', shiftName: '06 May 2025 Shift 1',
    durationMinutes: 35, totalQuestions: 40, maxMarks: 40, positiveMarks: 1.0, negativeMarks: 0.33,
    sections: ['Basic Science & Engineering'], sectionSummary: 'Covers: BS&E (40 Questions)',
    questionSource: { file: './alp2024Cbt2PartA-2025-05-06Shift1Bilingual.json', sectionFilter: 'Basic Science & Engineering', reindex: true }
  },
  {
    id: 'rrb-alp-2024-cbt2-part-a-sec-maths-s3', examYear: 'alp-2024-cbt2', examCycle: '2024', cen: 'CEN 01/2024',
    title: 'RRB ALP 2024 CBT-2 Part A: Maths Sectional (06 May 2025 Shift 1)',
    subTitle: '25 Questions • Maths • Bilingual with solutions',
    exam: 'RRB ALP CBT-2 Part A', stage: 'CBT-2', category: 'sectional', badge: 'Sectional • Maths', badgeColor: 'indigo',
    isFreeDemo: false, accessTier: 'pass', shiftDate: '06/05/2025', shiftTime: 'Shift 1 (09:30 AM - 12:00 PM)', shiftName: '06 May 2025 Shift 1',
    durationMinutes: 25, totalQuestions: 25, maxMarks: 25, positiveMarks: 1.0, negativeMarks: 0.33,
    sections: ['Mathematics'], sectionSummary: 'Covers: Maths (25 Questions)',
    questionSource: { file: './alp2024Cbt2PartA-2025-05-06Shift1Bilingual.json', sectionFilter: 'Mathematics', reindex: true }
  },
  {
    id: 'rrb-alp-2024-cbt2-part-a-sec-reasoning-s3', examYear: 'alp-2024-cbt2', examCycle: '2024', cen: 'CEN 01/2024',
    title: 'RRB ALP 2024 CBT-2 Part A: Reasoning Sectional (06 May 2025 Shift 1)',
    subTitle: '25 Questions • Reasoning • Bilingual with solutions',
    exam: 'RRB ALP CBT-2 Part A', stage: 'CBT-2', category: 'sectional', badge: 'Sectional • Reasoning', badgeColor: 'purple',
    isFreeDemo: false, accessTier: 'pass', shiftDate: '06/05/2025', shiftTime: 'Shift 1 (09:30 AM - 12:00 PM)', shiftName: '06 May 2025 Shift 1',
    durationMinutes: 25, totalQuestions: 25, maxMarks: 25, positiveMarks: 1.0, negativeMarks: 0.33,
    sections: ['General Intelligence & Reasoning'], sectionSummary: 'Covers: Reasoning (25 Questions)',
    questionSource: { file: './alp2024Cbt2PartA-2025-05-06Shift1Bilingual.json', sectionFilter: 'General Intelligence & Reasoning', reindex: true }
  },
  {
    id: 'rrb-alp-2024-cbt2-part-a-sec-ga-s3', examYear: 'alp-2024-cbt2', examCycle: '2024', cen: 'CEN 01/2024',
    title: 'RRB ALP 2024 CBT-2 Part A: General Awareness Sectional (06 May 2025 Shift 1)',
    subTitle: '10 Questions • General Awareness • Bilingual with solutions',
    exam: 'RRB ALP CBT-2 Part A', stage: 'CBT-2', category: 'sectional', badge: 'Sectional • General Awareness', badgeColor: 'emerald',
    isFreeDemo: false, accessTier: 'pass', shiftDate: '06/05/2025', shiftTime: 'Shift 1 (09:30 AM - 12:00 PM)', shiftName: '06 May 2025 Shift 1',
    durationMinutes: 10, totalQuestions: 10, maxMarks: 10, positiveMarks: 1.0, negativeMarks: 0.33,
    sections: ['General Awareness'], sectionSummary: 'Covers: General Awareness (10 Questions)',
    questionSource: { file: './alp2024Cbt2PartA-2025-05-06Shift1Bilingual.json', sectionFilter: 'General Awareness', reindex: true }
  },
  {
    id: 'rrb-alp-2024-cbt2-part-a-mock-04', examYear: 'alp-2024-cbt2', examCycle: '2024', cen: 'CEN 01/2024',
    title: 'RRB ALP 2024 CBT-2 Part A: Full Mock Test (06 May 2025 Shift 2)',
    subTitle: '100 Qs • 90 Mins • Basic Science & Engineering, Maths, Reasoning & General Awareness',
    exam: 'RRB ALP CBT-2 Part A', stage: 'CBT-2', category: 'official', badge: 'CBT-2 Part A • 2024', badgeColor: 'teal',
    isFreeDemo: false, accessTier: 'pass', shiftDate: '06/05/2025', shiftTime: 'Shift 2 (02:30 PM - 05:00 PM)', shiftName: '06 May 2025 Shift 2',
    durationMinutes: 90, totalQuestions: 100, maxMarks: 100, positiveMarks: 1.0, negativeMarks: 0.33,
    sections: ['Basic Science & Engineering', 'Mathematics', 'General Intelligence & Reasoning', 'General Awareness'],
    sectionSummary: 'Part A Pattern: 40 BS&E • 25 Maths • 25 Reasoning • 10 General Awareness',
    questionSource: { file: './alp2024Cbt2PartA-2025-05-06Shift2Bilingual.json' }
  },
  {
    id: 'rrb-alp-2024-cbt2-part-a-sec-bse-s4', examYear: 'alp-2024-cbt2', examCycle: '2024', cen: 'CEN 01/2024',
    title: 'RRB ALP 2024 CBT-2 Part A: BS&E Sectional (06 May 2025 Shift 2)',
    subTitle: '40 Questions • BS&E • Bilingual with solutions',
    exam: 'RRB ALP CBT-2 Part A', stage: 'CBT-2', category: 'sectional', badge: 'Sectional • BS&E', badgeColor: 'amber',
    isFreeDemo: false, accessTier: 'pass', shiftDate: '06/05/2025', shiftTime: 'Shift 2 (02:30 PM - 05:00 PM)', shiftName: '06 May 2025 Shift 2',
    durationMinutes: 35, totalQuestions: 40, maxMarks: 40, positiveMarks: 1.0, negativeMarks: 0.33,
    sections: ['Basic Science & Engineering'], sectionSummary: 'Covers: BS&E (40 Questions)',
    questionSource: { file: './alp2024Cbt2PartA-2025-05-06Shift2Bilingual.json', sectionFilter: 'Basic Science & Engineering', reindex: true }
  },
  {
    id: 'rrb-alp-2024-cbt2-part-a-sec-maths-s4', examYear: 'alp-2024-cbt2', examCycle: '2024', cen: 'CEN 01/2024',
    title: 'RRB ALP 2024 CBT-2 Part A: Maths Sectional (06 May 2025 Shift 2)',
    subTitle: '25 Questions • Maths • Bilingual with solutions',
    exam: 'RRB ALP CBT-2 Part A', stage: 'CBT-2', category: 'sectional', badge: 'Sectional • Maths', badgeColor: 'indigo',
    isFreeDemo: false, accessTier: 'pass', shiftDate: '06/05/2025', shiftTime: 'Shift 2 (02:30 PM - 05:00 PM)', shiftName: '06 May 2025 Shift 2',
    durationMinutes: 25, totalQuestions: 25, maxMarks: 25, positiveMarks: 1.0, negativeMarks: 0.33,
    sections: ['Mathematics'], sectionSummary: 'Covers: Maths (25 Questions)',
    questionSource: { file: './alp2024Cbt2PartA-2025-05-06Shift2Bilingual.json', sectionFilter: 'Mathematics', reindex: true }
  },
  {
    id: 'rrb-alp-2024-cbt2-part-a-sec-reasoning-s4', examYear: 'alp-2024-cbt2', examCycle: '2024', cen: 'CEN 01/2024',
    title: 'RRB ALP 2024 CBT-2 Part A: Reasoning Sectional (06 May 2025 Shift 2)',
    subTitle: '25 Questions • Reasoning • Bilingual with solutions',
    exam: 'RRB ALP CBT-2 Part A', stage: 'CBT-2', category: 'sectional', badge: 'Sectional • Reasoning', badgeColor: 'purple',
    isFreeDemo: false, accessTier: 'pass', shiftDate: '06/05/2025', shiftTime: 'Shift 2 (02:30 PM - 05:00 PM)', shiftName: '06 May 2025 Shift 2',
    durationMinutes: 25, totalQuestions: 25, maxMarks: 25, positiveMarks: 1.0, negativeMarks: 0.33,
    sections: ['General Intelligence & Reasoning'], sectionSummary: 'Covers: Reasoning (25 Questions)',
    questionSource: { file: './alp2024Cbt2PartA-2025-05-06Shift2Bilingual.json', sectionFilter: 'General Intelligence & Reasoning', reindex: true }
  },
  {
    id: 'rrb-alp-2024-cbt2-part-a-sec-ga-s4', examYear: 'alp-2024-cbt2', examCycle: '2024', cen: 'CEN 01/2024',
    title: 'RRB ALP 2024 CBT-2 Part A: General Awareness Sectional (06 May 2025 Shift 2)',
    subTitle: '10 Questions • General Awareness • Bilingual with solutions',
    exam: 'RRB ALP CBT-2 Part A', stage: 'CBT-2', category: 'sectional', badge: 'Sectional • General Awareness', badgeColor: 'emerald',
    isFreeDemo: false, accessTier: 'pass', shiftDate: '06/05/2025', shiftTime: 'Shift 2 (02:30 PM - 05:00 PM)', shiftName: '06 May 2025 Shift 2',
    durationMinutes: 10, totalQuestions: 10, maxMarks: 10, positiveMarks: 1.0, negativeMarks: 0.33,
    sections: ['General Awareness'], sectionSummary: 'Covers: General Awareness (10 Questions)',
    questionSource: { file: './alp2024Cbt2PartA-2025-05-06Shift2Bilingual.json', sectionFilter: 'General Awareness', reindex: true }
  },
  {
    id: 'rrb-alp-2024-cbt2-part-a-chapter-basic-electricity', examYear: 'alp-2024-cbt2', examCycle: '2024', cen: 'CEN 01/2024',
    title: 'RRB ALP 2024 CBT-2 Part A: Basic Electricity Chapter-wise Set',
    subTitle: '33 Questions • All 4 Shifts • Basic Science & Engineering • Bilingual with solutions',
    exam: 'RRB ALP CBT-2 Part A', stage: 'CBT-2', category: 'chapter-wise', badge: 'Chapter-wise • Basic Electricity', badgeColor: 'blue',
    isFreeDemo: false, accessTier: 'pass', shiftName: 'All 4 Shifts',
    durationMinutes: 30, totalQuestions: 33, maxMarks: 33, positiveMarks: 1.0, negativeMarks: 0.33,
    sections: ['Basic Science & Engineering'], sectionSummary: 'Chapter-wise practice from all 4 shifts (33 Questions)',
    questionSource: { files: [
        { file: './alp2024Cbt2PartA-2025-05-02Shift1Bilingual.json', sectionFilter: 'Basic Science & Engineering', chapterFilter: 'Basic Electricity' },
        { file: './alp2024Cbt2PartA-2025-05-02Shift2Bilingual.json', sectionFilter: 'Basic Science & Engineering', chapterFilter: 'Basic Electricity' },
        { file: './alp2024Cbt2PartA-2025-05-06Shift1Bilingual.json', sectionFilter: 'Basic Science & Engineering', chapterFilter: 'Basic Electricity' },
        { file: './alp2024Cbt2PartA-2025-05-06Shift2Bilingual.json', sectionFilter: 'Basic Science & Engineering', chapterFilter: 'Basic Electricity' }
    ], reindex: true, dedupe: true }
  },
  {
    id: 'rrb-alp-2024-cbt2-part-a-chapter-engineering-drawing', examYear: 'alp-2024-cbt2', examCycle: '2024', cen: 'CEN 01/2024',
    title: 'RRB ALP 2024 CBT-2 Part A: Engineering Drawing Chapter-wise Set',
    subTitle: '18 Questions • All 4 Shifts • Basic Science & Engineering • Bilingual with solutions',
    exam: 'RRB ALP CBT-2 Part A', stage: 'CBT-2', category: 'chapter-wise', badge: 'Chapter-wise • Engineering Drawing', badgeColor: 'blue',
    isFreeDemo: false, accessTier: 'pass', shiftName: 'All 4 Shifts',
    durationMinutes: 16, totalQuestions: 18, maxMarks: 18, positiveMarks: 1.0, negativeMarks: 0.33,
    sections: ['Basic Science & Engineering'], sectionSummary: 'Chapter-wise practice from all 4 shifts (18 Questions)',
    questionSource: { files: [
        { file: './alp2024Cbt2PartA-2025-05-02Shift1Bilingual.json', sectionFilter: 'Basic Science & Engineering', chapterFilter: 'Engineering Drawing' },
        { file: './alp2024Cbt2PartA-2025-05-02Shift2Bilingual.json', sectionFilter: 'Basic Science & Engineering', chapterFilter: 'Engineering Drawing' },
        { file: './alp2024Cbt2PartA-2025-05-06Shift1Bilingual.json', sectionFilter: 'Basic Science & Engineering', chapterFilter: 'Engineering Drawing' },
        { file: './alp2024Cbt2PartA-2025-05-06Shift2Bilingual.json', sectionFilter: 'Basic Science & Engineering', chapterFilter: 'Engineering Drawing' }
    ], reindex: true, dedupe: true }
  },
  {
    id: 'rrb-alp-2024-cbt2-part-a-chapter-heat-and-temperature', examYear: 'alp-2024-cbt2', examCycle: '2024', cen: 'CEN 01/2024',
    title: 'RRB ALP 2024 CBT-2 Part A: Heat and Temperature Chapter-wise Set',
    subTitle: '27 Questions • All 4 Shifts • Basic Science & Engineering • Bilingual with solutions',
    exam: 'RRB ALP CBT-2 Part A', stage: 'CBT-2', category: 'chapter-wise', badge: 'Chapter-wise • Heat and Temperature', badgeColor: 'blue',
    isFreeDemo: false, accessTier: 'pass', shiftName: 'All 4 Shifts',
    durationMinutes: 25, totalQuestions: 27, maxMarks: 27, positiveMarks: 1.0, negativeMarks: 0.33,
    sections: ['Basic Science & Engineering'], sectionSummary: 'Chapter-wise practice from all 4 shifts (27 Questions)',
    questionSource: { files: [
        { file: './alp2024Cbt2PartA-2025-05-02Shift1Bilingual.json', sectionFilter: 'Basic Science & Engineering', chapterFilter: 'Heat and Temperature' },
        { file: './alp2024Cbt2PartA-2025-05-02Shift2Bilingual.json', sectionFilter: 'Basic Science & Engineering', chapterFilter: 'Heat and Temperature' },
        { file: './alp2024Cbt2PartA-2025-05-06Shift1Bilingual.json', sectionFilter: 'Basic Science & Engineering', chapterFilter: 'Heat and Temperature' },
        { file: './alp2024Cbt2PartA-2025-05-06Shift2Bilingual.json', sectionFilter: 'Basic Science & Engineering', chapterFilter: 'Heat and Temperature' }
    ], reindex: true, dedupe: true }
  },
  {
    id: 'rrb-alp-2024-cbt2-part-a-chapter-occupational-safety-and-workshop-practice', examYear: 'alp-2024-cbt2', examCycle: '2024', cen: 'CEN 01/2024',
    title: 'RRB ALP 2024 CBT-2 Part A: Occupational Safety and Workshop Practice Chapter-wise Set',
    subTitle: '20 Questions • All 4 Shifts • Basic Science & Engineering • Bilingual with solutions',
    exam: 'RRB ALP CBT-2 Part A', stage: 'CBT-2', category: 'chapter-wise', badge: 'Chapter-wise • Occupational Safety and Workshop Practice', badgeColor: 'blue',
    isFreeDemo: false, accessTier: 'pass', shiftName: 'All 4 Shifts',
    durationMinutes: 18, totalQuestions: 20, maxMarks: 20, positiveMarks: 1.0, negativeMarks: 0.33,
    sections: ['Basic Science & Engineering'], sectionSummary: 'Chapter-wise practice from all 4 shifts (20 Questions)',
    questionSource: { files: [
        { file: './alp2024Cbt2PartA-2025-05-02Shift1Bilingual.json', sectionFilter: 'Basic Science & Engineering', chapterFilter: 'Occupational Safety and Workshop Practice' },
        { file: './alp2024Cbt2PartA-2025-05-02Shift2Bilingual.json', sectionFilter: 'Basic Science & Engineering', chapterFilter: 'Occupational Safety and Workshop Practice' },
        { file: './alp2024Cbt2PartA-2025-05-06Shift1Bilingual.json', sectionFilter: 'Basic Science & Engineering', chapterFilter: 'Occupational Safety and Workshop Practice' },
        { file: './alp2024Cbt2PartA-2025-05-06Shift2Bilingual.json', sectionFilter: 'Basic Science & Engineering', chapterFilter: 'Occupational Safety and Workshop Practice' }
    ], reindex: true, dedupe: true }
  },
  {
    id: 'rrb-alp-2024-cbt2-part-a-chapter-units-and-measurements', examYear: 'alp-2024-cbt2', examCycle: '2024', cen: 'CEN 01/2024',
    title: 'RRB ALP 2024 CBT-2 Part A: Units and Measurements Chapter-wise Set',
    subTitle: '25 Questions • All 4 Shifts • Basic Science & Engineering • Bilingual with solutions',
    exam: 'RRB ALP CBT-2 Part A', stage: 'CBT-2', category: 'chapter-wise', badge: 'Chapter-wise • Units and Measurements', badgeColor: 'blue',
    isFreeDemo: false, accessTier: 'pass', shiftName: 'All 4 Shifts',
    durationMinutes: 22, totalQuestions: 25, maxMarks: 25, positiveMarks: 1.0, negativeMarks: 0.33,
    sections: ['Basic Science & Engineering'], sectionSummary: 'Chapter-wise practice from all 4 shifts (25 Questions)',
    questionSource: { files: [
        { file: './alp2024Cbt2PartA-2025-05-02Shift1Bilingual.json', sectionFilter: 'Basic Science & Engineering', chapterFilter: 'Units and Measurements' },
        { file: './alp2024Cbt2PartA-2025-05-02Shift2Bilingual.json', sectionFilter: 'Basic Science & Engineering', chapterFilter: 'Units and Measurements' },
        { file: './alp2024Cbt2PartA-2025-05-06Shift1Bilingual.json', sectionFilter: 'Basic Science & Engineering', chapterFilter: 'Units and Measurements' },
        { file: './alp2024Cbt2PartA-2025-05-06Shift2Bilingual.json', sectionFilter: 'Basic Science & Engineering', chapterFilter: 'Units and Measurements' }
    ], reindex: true, dedupe: true }
  },
  {
    id: 'rrb-alp-2024-cbt2-part-a-chapter-work-power-energy-and-motion', examYear: 'alp-2024-cbt2', examCycle: '2024', cen: 'CEN 01/2024',
    title: 'RRB ALP 2024 CBT-2 Part A: Work, Power, Energy and Motion Chapter-wise Set',
    subTitle: '34 Questions • All 4 Shifts • Basic Science & Engineering • Bilingual with solutions',
    exam: 'RRB ALP CBT-2 Part A', stage: 'CBT-2', category: 'chapter-wise', badge: 'Chapter-wise • Work, Power, Energy and Motion', badgeColor: 'blue',
    isFreeDemo: false, accessTier: 'pass', shiftName: 'All 4 Shifts',
    durationMinutes: 31, totalQuestions: 34, maxMarks: 34, positiveMarks: 1.0, negativeMarks: 0.33,
    sections: ['Basic Science & Engineering'], sectionSummary: 'Chapter-wise practice from all 4 shifts (34 Questions)',
    questionSource: { files: [
        { file: './alp2024Cbt2PartA-2025-05-02Shift1Bilingual.json', sectionFilter: 'Basic Science & Engineering', chapterFilter: 'Work, Power, Energy and Motion' },
        { file: './alp2024Cbt2PartA-2025-05-02Shift2Bilingual.json', sectionFilter: 'Basic Science & Engineering', chapterFilter: 'Work, Power, Energy and Motion' },
        { file: './alp2024Cbt2PartA-2025-05-06Shift1Bilingual.json', sectionFilter: 'Basic Science & Engineering', chapterFilter: 'Work, Power, Energy and Motion' },
        { file: './alp2024Cbt2PartA-2025-05-06Shift2Bilingual.json', sectionFilter: 'Basic Science & Engineering', chapterFilter: 'Work, Power, Energy and Motion' }
    ], reindex: true, dedupe: true }
  },
  {
    id: 'rrb-alp-2024-cbt2-part-a-chapter-computer-it-and-e-governance', examYear: 'alp-2024-cbt2', examCycle: '2024', cen: 'CEN 01/2024',
    title: 'RRB ALP 2024 CBT-2 Part A: Computer, IT and E-Governance Chapter-wise Set',
    subTitle: '18 Questions • All 4 Shifts • General Awareness • Bilingual with solutions',
    exam: 'RRB ALP CBT-2 Part A', stage: 'CBT-2', category: 'chapter-wise', badge: 'Chapter-wise • Computer, IT and E-Governance', badgeColor: 'blue',
    isFreeDemo: false, accessTier: 'pass', shiftName: 'All 4 Shifts',
    durationMinutes: 16, totalQuestions: 18, maxMarks: 18, positiveMarks: 1.0, negativeMarks: 0.33,
    sections: ['General Awareness'], sectionSummary: 'Chapter-wise practice from all 4 shifts (18 Questions)',
    questionSource: { files: [
        { file: './alp2024Cbt2PartA-2025-05-02Shift1Bilingual.json', sectionFilter: 'General Awareness', chapterFilter: 'Computer, IT and E-Governance' },
        { file: './alp2024Cbt2PartA-2025-05-02Shift2Bilingual.json', sectionFilter: 'General Awareness', chapterFilter: 'Computer, IT and E-Governance' },
        { file: './alp2024Cbt2PartA-2025-05-06Shift1Bilingual.json', sectionFilter: 'General Awareness', chapterFilter: 'Computer, IT and E-Governance' },
        { file: './alp2024Cbt2PartA-2025-05-06Shift2Bilingual.json', sectionFilter: 'General Awareness', chapterFilter: 'Computer, IT and E-Governance' }
    ], reindex: true, dedupe: true }
  },
  {
    id: 'rrb-alp-2024-cbt2-part-a-chapter-environment-energy-and-general-awareness', examYear: 'alp-2024-cbt2', examCycle: '2024', cen: 'CEN 01/2024',
    title: 'RRB ALP 2024 CBT-2 Part A: Environment, Energy and General Awareness Chapter-wise Set',
    subTitle: '22 Questions • All 4 Shifts • General Awareness • Bilingual with solutions',
    exam: 'RRB ALP CBT-2 Part A', stage: 'CBT-2', category: 'chapter-wise', badge: 'Chapter-wise • Environment, Energy and General Awareness', badgeColor: 'blue',
    isFreeDemo: false, accessTier: 'pass', shiftName: 'All 4 Shifts',
    durationMinutes: 20, totalQuestions: 22, maxMarks: 22, positiveMarks: 1.0, negativeMarks: 0.33,
    sections: ['General Awareness'], sectionSummary: 'Chapter-wise practice from all 4 shifts (22 Questions)',
    questionSource: { files: [
        { file: './alp2024Cbt2PartA-2025-05-02Shift1Bilingual.json', sectionFilter: 'General Awareness', chapterFilter: 'Environment, Energy and General Awareness' },
        { file: './alp2024Cbt2PartA-2025-05-02Shift2Bilingual.json', sectionFilter: 'General Awareness', chapterFilter: 'Environment, Energy and General Awareness' },
        { file: './alp2024Cbt2PartA-2025-05-06Shift1Bilingual.json', sectionFilter: 'General Awareness', chapterFilter: 'Environment, Energy and General Awareness' },
        { file: './alp2024Cbt2PartA-2025-05-06Shift2Bilingual.json', sectionFilter: 'General Awareness', chapterFilter: 'Environment, Energy and General Awareness' }
    ], reindex: true, dedupe: true }
  },
  {
    id: 'rrb-alp-2024-cbt2-part-a-chapter-analogy-odd-one-out-and-number-patterns', examYear: 'alp-2024-cbt2', examCycle: '2024', cen: 'CEN 01/2024',
    title: 'RRB ALP 2024 CBT-2 Part A: Analogy, Odd One Out and Number Patterns Chapter-wise Set',
    subTitle: '18 Questions • All 4 Shifts • General Intelligence & Reasoning • Bilingual with solutions',
    exam: 'RRB ALP CBT-2 Part A', stage: 'CBT-2', category: 'chapter-wise', badge: 'Chapter-wise • Analogy, Odd One Out and Number Patterns', badgeColor: 'blue',
    isFreeDemo: false, accessTier: 'pass', shiftName: 'All 4 Shifts',
    durationMinutes: 18, totalQuestions: 18, maxMarks: 18, positiveMarks: 1.0, negativeMarks: 0.33,
    sections: ['General Intelligence & Reasoning'], sectionSummary: 'Chapter-wise practice from all 4 shifts (18 Questions)',
    questionSource: { files: [
        { file: './alp2024Cbt2PartA-2025-05-02Shift1Bilingual.json', sectionFilter: 'General Intelligence & Reasoning', chapterFilter: 'Analogy, Odd One Out and Number Patterns' },
        { file: './alp2024Cbt2PartA-2025-05-02Shift2Bilingual.json', sectionFilter: 'General Intelligence & Reasoning', chapterFilter: 'Analogy, Odd One Out and Number Patterns' },
        { file: './alp2024Cbt2PartA-2025-05-06Shift1Bilingual.json', sectionFilter: 'General Intelligence & Reasoning', chapterFilter: 'Analogy, Odd One Out and Number Patterns' },
        { file: './alp2024Cbt2PartA-2025-05-06Shift2Bilingual.json', sectionFilter: 'General Intelligence & Reasoning', chapterFilter: 'Analogy, Odd One Out and Number Patterns' }
    ], reindex: true, dedupe: true }
  },
  {
    id: 'rrb-alp-2024-cbt2-part-a-chapter-coding-decoding-and-blood-relations', examYear: 'alp-2024-cbt2', examCycle: '2024', cen: 'CEN 01/2024',
    title: 'RRB ALP 2024 CBT-2 Part A: Coding-Decoding and Blood Relations Chapter-wise Set',
    subTitle: '13 Questions • All 4 Shifts • General Intelligence & Reasoning • Bilingual with solutions',
    exam: 'RRB ALP CBT-2 Part A', stage: 'CBT-2', category: 'chapter-wise', badge: 'Chapter-wise • Coding-Decoding and Blood Relations', badgeColor: 'blue',
    isFreeDemo: false, accessTier: 'pass', shiftName: 'All 4 Shifts',
    durationMinutes: 12, totalQuestions: 13, maxMarks: 13, positiveMarks: 1.0, negativeMarks: 0.33,
    sections: ['General Intelligence & Reasoning'], sectionSummary: 'Chapter-wise practice from all 4 shifts (13 Questions)',
    questionSource: { files: [
        { file: './alp2024Cbt2PartA-2025-05-02Shift1Bilingual.json', sectionFilter: 'General Intelligence & Reasoning', chapterFilter: 'Coding-Decoding and Blood Relations' },
        { file: './alp2024Cbt2PartA-2025-05-02Shift2Bilingual.json', sectionFilter: 'General Intelligence & Reasoning', chapterFilter: 'Coding-Decoding and Blood Relations' },
        { file: './alp2024Cbt2PartA-2025-05-06Shift1Bilingual.json', sectionFilter: 'General Intelligence & Reasoning', chapterFilter: 'Coding-Decoding and Blood Relations' },
        { file: './alp2024Cbt2PartA-2025-05-06Shift2Bilingual.json', sectionFilter: 'General Intelligence & Reasoning', chapterFilter: 'Coding-Decoding and Blood Relations' }
    ], reindex: true, dedupe: true }
  },
  {
    id: 'rrb-alp-2024-cbt2-part-a-chapter-mathematical-operations-direction-and-di', examYear: 'alp-2024-cbt2', examCycle: '2024', cen: 'CEN 01/2024',
    title: 'RRB ALP 2024 CBT-2 Part A: Mathematical Operations, Direction and DI Chapter-wise Set',
    subTitle: '15 Questions • All 4 Shifts • General Intelligence & Reasoning • Bilingual with solutions',
    exam: 'RRB ALP CBT-2 Part A', stage: 'CBT-2', category: 'chapter-wise', badge: 'Chapter-wise • Mathematical Operations, Direction and DI', badgeColor: 'blue',
    isFreeDemo: false, accessTier: 'pass', shiftName: 'All 4 Shifts',
    durationMinutes: 14, totalQuestions: 15, maxMarks: 15, positiveMarks: 1.0, negativeMarks: 0.33,
    sections: ['General Intelligence & Reasoning'], sectionSummary: 'Chapter-wise practice from all 4 shifts (15 Questions)',
    questionSource: { files: [
        { file: './alp2024Cbt2PartA-2025-05-02Shift1Bilingual.json', sectionFilter: 'General Intelligence & Reasoning', chapterFilter: 'Mathematical Operations, Direction and DI' },
        { file: './alp2024Cbt2PartA-2025-05-02Shift2Bilingual.json', sectionFilter: 'General Intelligence & Reasoning', chapterFilter: 'Mathematical Operations, Direction and DI' },
        { file: './alp2024Cbt2PartA-2025-05-06Shift1Bilingual.json', sectionFilter: 'General Intelligence & Reasoning', chapterFilter: 'Mathematical Operations, Direction and DI' },
        { file: './alp2024Cbt2PartA-2025-05-06Shift2Bilingual.json', sectionFilter: 'General Intelligence & Reasoning', chapterFilter: 'Mathematical Operations, Direction and DI' }
    ], reindex: true, dedupe: true }
  },
  {
    id: 'rrb-alp-2024-cbt2-part-a-chapter-seating-and-floor-arrangement', examYear: 'alp-2024-cbt2', examCycle: '2024', cen: 'CEN 01/2024',
    title: 'RRB ALP 2024 CBT-2 Part A: Seating and Floor Arrangement Chapter-wise Set',
    subTitle: '14 Questions • All 4 Shifts • General Intelligence & Reasoning • Bilingual with solutions',
    exam: 'RRB ALP CBT-2 Part A', stage: 'CBT-2', category: 'chapter-wise', badge: 'Chapter-wise • Seating and Floor Arrangement', badgeColor: 'blue',
    isFreeDemo: false, accessTier: 'pass', shiftName: 'All 4 Shifts',
    durationMinutes: 13, totalQuestions: 14, maxMarks: 14, positiveMarks: 1.0, negativeMarks: 0.33,
    sections: ['General Intelligence & Reasoning'], sectionSummary: 'Chapter-wise practice from all 4 shifts (14 Questions)',
    questionSource: { files: [
        { file: './alp2024Cbt2PartA-2025-05-02Shift1Bilingual.json', sectionFilter: 'General Intelligence & Reasoning', chapterFilter: 'Seating and Floor Arrangement' },
        { file: './alp2024Cbt2PartA-2025-05-02Shift2Bilingual.json', sectionFilter: 'General Intelligence & Reasoning', chapterFilter: 'Seating and Floor Arrangement' },
        { file: './alp2024Cbt2PartA-2025-05-06Shift1Bilingual.json', sectionFilter: 'General Intelligence & Reasoning', chapterFilter: 'Seating and Floor Arrangement' },
        { file: './alp2024Cbt2PartA-2025-05-06Shift2Bilingual.json', sectionFilter: 'General Intelligence & Reasoning', chapterFilter: 'Seating and Floor Arrangement' }
    ], reindex: true, dedupe: true }
  },
  {
    id: 'rrb-alp-2024-cbt2-part-a-chapter-series-and-letter-patterns', examYear: 'alp-2024-cbt2', examCycle: '2024', cen: 'CEN 01/2024',
    title: 'RRB ALP 2024 CBT-2 Part A: Series and Letter Patterns Chapter-wise Set',
    subTitle: '29 Questions • All 4 Shifts • General Intelligence & Reasoning • Bilingual with solutions',
    exam: 'RRB ALP CBT-2 Part A', stage: 'CBT-2', category: 'chapter-wise', badge: 'Chapter-wise • Series and Letter Patterns', badgeColor: 'blue',
    isFreeDemo: false, accessTier: 'pass', shiftName: 'All 4 Shifts',
    durationMinutes: 26, totalQuestions: 29, maxMarks: 29, positiveMarks: 1.0, negativeMarks: 0.33,
    sections: ['General Intelligence & Reasoning'], sectionSummary: 'Chapter-wise practice from all 4 shifts (29 Questions)',
    questionSource: { files: [
        { file: './alp2024Cbt2PartA-2025-05-02Shift1Bilingual.json', sectionFilter: 'General Intelligence & Reasoning', chapterFilter: 'Series and Letter Patterns' },
        { file: './alp2024Cbt2PartA-2025-05-02Shift2Bilingual.json', sectionFilter: 'General Intelligence & Reasoning', chapterFilter: 'Series and Letter Patterns' },
        { file: './alp2024Cbt2PartA-2025-05-06Shift1Bilingual.json', sectionFilter: 'General Intelligence & Reasoning', chapterFilter: 'Series and Letter Patterns' },
        { file: './alp2024Cbt2PartA-2025-05-06Shift2Bilingual.json', sectionFilter: 'General Intelligence & Reasoning', chapterFilter: 'Series and Letter Patterns' }
    ], reindex: true, dedupe: true }
  },
  {
    id: 'rrb-alp-2024-cbt2-part-a-chapter-syllogism-and-statements', examYear: 'alp-2024-cbt2', examCycle: '2024', cen: 'CEN 01/2024',
    title: 'RRB ALP 2024 CBT-2 Part A: Syllogism and Statements Chapter-wise Set',
    subTitle: '9 Questions • All 4 Shifts • General Intelligence & Reasoning • Bilingual with solutions',
    exam: 'RRB ALP CBT-2 Part A', stage: 'CBT-2', category: 'chapter-wise', badge: 'Chapter-wise • Syllogism and Statements', badgeColor: 'blue',
    isFreeDemo: false, accessTier: 'pass', shiftName: 'All 4 Shifts',
    durationMinutes: 8, totalQuestions: 9, maxMarks: 9, positiveMarks: 1.0, negativeMarks: 0.33,
    sections: ['General Intelligence & Reasoning'], sectionSummary: 'Chapter-wise practice from all 4 shifts (9 Questions)',
    questionSource: { files: [
        { file: './alp2024Cbt2PartA-2025-05-02Shift1Bilingual.json', sectionFilter: 'General Intelligence & Reasoning', chapterFilter: 'Syllogism and Statements' },
        { file: './alp2024Cbt2PartA-2025-05-02Shift2Bilingual.json', sectionFilter: 'General Intelligence & Reasoning', chapterFilter: 'Syllogism and Statements' },
        { file: './alp2024Cbt2PartA-2025-05-06Shift1Bilingual.json', sectionFilter: 'General Intelligence & Reasoning', chapterFilter: 'Syllogism and Statements' },
        { file: './alp2024Cbt2PartA-2025-05-06Shift2Bilingual.json', sectionFilter: 'General Intelligence & Reasoning', chapterFilter: 'Syllogism and Statements' }
    ], reindex: true, dedupe: true }
  },
  {
    id: 'rrb-alp-2024-cbt2-part-a-chapter-algebra-and-equations', examYear: 'alp-2024-cbt2', examCycle: '2024', cen: 'CEN 01/2024',
    title: 'RRB ALP 2024 CBT-2 Part A: Algebra and Equations Chapter-wise Set',
    subTitle: '13 Questions • All 4 Shifts • Mathematics • Bilingual with solutions',
    exam: 'RRB ALP CBT-2 Part A', stage: 'CBT-2', category: 'chapter-wise', badge: 'Chapter-wise • Algebra and Equations', badgeColor: 'blue',
    isFreeDemo: false, accessTier: 'pass', shiftName: 'All 4 Shifts',
    durationMinutes: 12, totalQuestions: 13, maxMarks: 13, positiveMarks: 1.0, negativeMarks: 0.33,
    sections: ['Mathematics'], sectionSummary: 'Chapter-wise practice from all 4 shifts (13 Questions)',
    questionSource: { files: [
        { file: './alp2024Cbt2PartA-2025-05-02Shift1Bilingual.json', sectionFilter: 'Mathematics', chapterFilter: 'Algebra and Equations' },
        { file: './alp2024Cbt2PartA-2025-05-02Shift2Bilingual.json', sectionFilter: 'Mathematics', chapterFilter: 'Algebra and Equations' },
        { file: './alp2024Cbt2PartA-2025-05-06Shift1Bilingual.json', sectionFilter: 'Mathematics', chapterFilter: 'Algebra and Equations' },
        { file: './alp2024Cbt2PartA-2025-05-06Shift2Bilingual.json', sectionFilter: 'Mathematics', chapterFilter: 'Algebra and Equations' }
    ], reindex: true, dedupe: true }
  },
  {
    id: 'rrb-alp-2024-cbt2-part-a-chapter-average-ages-and-statistics', examYear: 'alp-2024-cbt2', examCycle: '2024', cen: 'CEN 01/2024',
    title: 'RRB ALP 2024 CBT-2 Part A: Average, Ages and Statistics Chapter-wise Set',
    subTitle: '9 Questions • All 4 Shifts • Mathematics • Bilingual with solutions',
    exam: 'RRB ALP CBT-2 Part A', stage: 'CBT-2', category: 'chapter-wise', badge: 'Chapter-wise • Average, Ages and Statistics', badgeColor: 'blue',
    isFreeDemo: false, accessTier: 'pass', shiftName: 'All 4 Shifts',
    durationMinutes: 8, totalQuestions: 9, maxMarks: 9, positiveMarks: 1.0, negativeMarks: 0.33,
    sections: ['Mathematics'], sectionSummary: 'Chapter-wise practice from all 4 shifts (9 Questions)',
    questionSource: { files: [
        { file: './alp2024Cbt2PartA-2025-05-02Shift1Bilingual.json', sectionFilter: 'Mathematics', chapterFilter: 'Average, Ages and Statistics' },
        { file: './alp2024Cbt2PartA-2025-05-02Shift2Bilingual.json', sectionFilter: 'Mathematics', chapterFilter: 'Average, Ages and Statistics' },
        { file: './alp2024Cbt2PartA-2025-05-06Shift1Bilingual.json', sectionFilter: 'Mathematics', chapterFilter: 'Average, Ages and Statistics' },
        { file: './alp2024Cbt2PartA-2025-05-06Shift2Bilingual.json', sectionFilter: 'Mathematics', chapterFilter: 'Average, Ages and Statistics' }
    ], reindex: true, dedupe: true }
  },
  {
    id: 'rrb-alp-2024-cbt2-part-a-chapter-mensuration-and-geometry', examYear: 'alp-2024-cbt2', examCycle: '2024', cen: 'CEN 01/2024',
    title: 'RRB ALP 2024 CBT-2 Part A: Mensuration and Geometry Chapter-wise Set',
    subTitle: '13 Questions • All 4 Shifts • Mathematics • Bilingual with solutions',
    exam: 'RRB ALP CBT-2 Part A', stage: 'CBT-2', category: 'chapter-wise', badge: 'Chapter-wise • Mensuration and Geometry', badgeColor: 'blue',
    isFreeDemo: false, accessTier: 'pass', shiftName: 'All 4 Shifts',
    durationMinutes: 12, totalQuestions: 13, maxMarks: 13, positiveMarks: 1.0, negativeMarks: 0.33,
    sections: ['Mathematics'], sectionSummary: 'Chapter-wise practice from all 4 shifts (13 Questions)',
    questionSource: { files: [
        { file: './alp2024Cbt2PartA-2025-05-02Shift1Bilingual.json', sectionFilter: 'Mathematics', chapterFilter: 'Mensuration and Geometry' },
        { file: './alp2024Cbt2PartA-2025-05-02Shift2Bilingual.json', sectionFilter: 'Mathematics', chapterFilter: 'Mensuration and Geometry' },
        { file: './alp2024Cbt2PartA-2025-05-06Shift1Bilingual.json', sectionFilter: 'Mathematics', chapterFilter: 'Mensuration and Geometry' },
        { file: './alp2024Cbt2PartA-2025-05-06Shift2Bilingual.json', sectionFilter: 'Mathematics', chapterFilter: 'Mensuration and Geometry' }
    ], reindex: true, dedupe: true }
  },
  {
    id: 'rrb-alp-2024-cbt2-part-a-chapter-number-system-and-simplification', examYear: 'alp-2024-cbt2', examCycle: '2024', cen: 'CEN 01/2024',
    title: 'RRB ALP 2024 CBT-2 Part A: Number System and Simplification Chapter-wise Set',
    subTitle: '7 Questions • All 4 Shifts • Mathematics • Bilingual with solutions',
    exam: 'RRB ALP CBT-2 Part A', stage: 'CBT-2', category: 'chapter-wise', badge: 'Chapter-wise • Number System and Simplification', badgeColor: 'blue',
    isFreeDemo: false, accessTier: 'pass', shiftName: 'All 4 Shifts',
    durationMinutes: 6, totalQuestions: 7, maxMarks: 7, positiveMarks: 1.0, negativeMarks: 0.33,
    sections: ['Mathematics'], sectionSummary: 'Chapter-wise practice from all 4 shifts (7 Questions)',
    questionSource: { files: [
        { file: './alp2024Cbt2PartA-2025-05-02Shift1Bilingual.json', sectionFilter: 'Mathematics', chapterFilter: 'Number System and Simplification' },
        { file: './alp2024Cbt2PartA-2025-05-02Shift2Bilingual.json', sectionFilter: 'Mathematics', chapterFilter: 'Number System and Simplification' },
        { file: './alp2024Cbt2PartA-2025-05-06Shift1Bilingual.json', sectionFilter: 'Mathematics', chapterFilter: 'Number System and Simplification' },
        { file: './alp2024Cbt2PartA-2025-05-06Shift2Bilingual.json', sectionFilter: 'Mathematics', chapterFilter: 'Number System and Simplification' }
    ], reindex: true, dedupe: true }
  },
  {
    id: 'rrb-alp-2024-cbt2-part-a-chapter-percentage-profit-loss-and-discount', examYear: 'alp-2024-cbt2', examCycle: '2024', cen: 'CEN 01/2024',
    title: 'RRB ALP 2024 CBT-2 Part A: Percentage, Profit & Loss and Discount Chapter-wise Set',
    subTitle: '29 Questions • All 4 Shifts • Mathematics • Bilingual with solutions',
    exam: 'RRB ALP CBT-2 Part A', stage: 'CBT-2', category: 'chapter-wise', badge: 'Chapter-wise • Percentage, Profit & Loss and Discount', badgeColor: 'blue',
    isFreeDemo: false, accessTier: 'pass', shiftName: 'All 4 Shifts',
    durationMinutes: 26, totalQuestions: 29, maxMarks: 29, positiveMarks: 1.0, negativeMarks: 0.33,
    sections: ['Mathematics'], sectionSummary: 'Chapter-wise practice from all 4 shifts (29 Questions)',
    questionSource: { files: [
        { file: './alp2024Cbt2PartA-2025-05-02Shift1Bilingual.json', sectionFilter: 'Mathematics', chapterFilter: 'Percentage, Profit & Loss and Discount' },
        { file: './alp2024Cbt2PartA-2025-05-02Shift2Bilingual.json', sectionFilter: 'Mathematics', chapterFilter: 'Percentage, Profit & Loss and Discount' },
        { file: './alp2024Cbt2PartA-2025-05-06Shift1Bilingual.json', sectionFilter: 'Mathematics', chapterFilter: 'Percentage, Profit & Loss and Discount' },
        { file: './alp2024Cbt2PartA-2025-05-06Shift2Bilingual.json', sectionFilter: 'Mathematics', chapterFilter: 'Percentage, Profit & Loss and Discount' }
    ], reindex: true, dedupe: true }
  },
  {
    id: 'rrb-alp-2024-cbt2-part-a-chapter-ratio-and-proportion', examYear: 'alp-2024-cbt2', examCycle: '2024', cen: 'CEN 01/2024',
    title: 'RRB ALP 2024 CBT-2 Part A: Ratio and Proportion Chapter-wise Set',
    subTitle: '6 Questions • All 4 Shifts • Mathematics • Bilingual with solutions',
    exam: 'RRB ALP CBT-2 Part A', stage: 'CBT-2', category: 'chapter-wise', badge: 'Chapter-wise • Ratio and Proportion', badgeColor: 'blue',
    isFreeDemo: false, accessTier: 'pass', shiftName: 'All 4 Shifts',
    durationMinutes: 5, totalQuestions: 6, maxMarks: 6, positiveMarks: 1.0, negativeMarks: 0.33,
    sections: ['Mathematics'], sectionSummary: 'Chapter-wise practice from all 4 shifts (6 Questions)',
    questionSource: { files: [
        { file: './alp2024Cbt2PartA-2025-05-02Shift1Bilingual.json', sectionFilter: 'Mathematics', chapterFilter: 'Ratio and Proportion' },
        { file: './alp2024Cbt2PartA-2025-05-02Shift2Bilingual.json', sectionFilter: 'Mathematics', chapterFilter: 'Ratio and Proportion' },
        { file: './alp2024Cbt2PartA-2025-05-06Shift1Bilingual.json', sectionFilter: 'Mathematics', chapterFilter: 'Ratio and Proportion' },
        { file: './alp2024Cbt2PartA-2025-05-06Shift2Bilingual.json', sectionFilter: 'Mathematics', chapterFilter: 'Ratio and Proportion' }
    ], reindex: true, dedupe: true }
  },
  {
    id: 'rrb-alp-2024-cbt2-part-a-chapter-simple-and-compound-interest', examYear: 'alp-2024-cbt2', examCycle: '2024', cen: 'CEN 01/2024',
    title: 'RRB ALP 2024 CBT-2 Part A: Simple and Compound Interest Chapter-wise Set',
    subTitle: '3 Questions • All 4 Shifts • Mathematics • Bilingual with solutions',
    exam: 'RRB ALP CBT-2 Part A', stage: 'CBT-2', category: 'chapter-wise', badge: 'Chapter-wise • Simple and Compound Interest', badgeColor: 'blue',
    isFreeDemo: false, accessTier: 'pass', shiftName: 'All 4 Shifts',
    durationMinutes: 5, totalQuestions: 3, maxMarks: 3, positiveMarks: 1.0, negativeMarks: 0.33,
    sections: ['Mathematics'], sectionSummary: 'Chapter-wise practice from all 4 shifts (3 Questions)',
    questionSource: { files: [
        { file: './alp2024Cbt2PartA-2025-05-02Shift1Bilingual.json', sectionFilter: 'Mathematics', chapterFilter: 'Simple and Compound Interest' },
        { file: './alp2024Cbt2PartA-2025-05-02Shift2Bilingual.json', sectionFilter: 'Mathematics', chapterFilter: 'Simple and Compound Interest' },
        { file: './alp2024Cbt2PartA-2025-05-06Shift1Bilingual.json', sectionFilter: 'Mathematics', chapterFilter: 'Simple and Compound Interest' },
        { file: './alp2024Cbt2PartA-2025-05-06Shift2Bilingual.json', sectionFilter: 'Mathematics', chapterFilter: 'Simple and Compound Interest' }
    ], reindex: true, dedupe: true }
  },
  {
    id: 'rrb-alp-2024-cbt2-part-a-chapter-time-and-work', examYear: 'alp-2024-cbt2', examCycle: '2024', cen: 'CEN 01/2024',
    title: 'RRB ALP 2024 CBT-2 Part A: Time and Work Chapter-wise Set',
    subTitle: '8 Questions • All 4 Shifts • Mathematics • Bilingual with solutions',
    exam: 'RRB ALP CBT-2 Part A', stage: 'CBT-2', category: 'chapter-wise', badge: 'Chapter-wise • Time and Work', badgeColor: 'blue',
    isFreeDemo: false, accessTier: 'pass', shiftName: 'All 4 Shifts',
    durationMinutes: 7, totalQuestions: 8, maxMarks: 8, positiveMarks: 1.0, negativeMarks: 0.33,
    sections: ['Mathematics'], sectionSummary: 'Chapter-wise practice from all 4 shifts (8 Questions)',
    questionSource: { files: [
        { file: './alp2024Cbt2PartA-2025-05-02Shift1Bilingual.json', sectionFilter: 'Mathematics', chapterFilter: 'Time and Work' },
        { file: './alp2024Cbt2PartA-2025-05-02Shift2Bilingual.json', sectionFilter: 'Mathematics', chapterFilter: 'Time and Work' },
        { file: './alp2024Cbt2PartA-2025-05-06Shift1Bilingual.json', sectionFilter: 'Mathematics', chapterFilter: 'Time and Work' },
        { file: './alp2024Cbt2PartA-2025-05-06Shift2Bilingual.json', sectionFilter: 'Mathematics', chapterFilter: 'Time and Work' }
    ], reindex: true, dedupe: true }
  },
  {
    id: 'rrb-alp-2024-cbt2-part-a-chapter-time-speed-and-distance', examYear: 'alp-2024-cbt2', examCycle: '2024', cen: 'CEN 01/2024',
    title: 'RRB ALP 2024 CBT-2 Part A: Time, Speed and Distance Chapter-wise Set',
    subTitle: '9 Questions • All 4 Shifts • Mathematics • Bilingual with solutions',
    exam: 'RRB ALP CBT-2 Part A', stage: 'CBT-2', category: 'chapter-wise', badge: 'Chapter-wise • Time, Speed and Distance', badgeColor: 'blue',
    isFreeDemo: false, accessTier: 'pass', shiftName: 'All 4 Shifts',
    durationMinutes: 8, totalQuestions: 9, maxMarks: 9, positiveMarks: 1.0, negativeMarks: 0.33,
    sections: ['Mathematics'], sectionSummary: 'Chapter-wise practice from all 4 shifts (9 Questions)',
    questionSource: { files: [
        { file: './alp2024Cbt2PartA-2025-05-02Shift1Bilingual.json', sectionFilter: 'Mathematics', chapterFilter: 'Time, Speed and Distance' },
        { file: './alp2024Cbt2PartA-2025-05-02Shift2Bilingual.json', sectionFilter: 'Mathematics', chapterFilter: 'Time, Speed and Distance' },
        { file: './alp2024Cbt2PartA-2025-05-06Shift1Bilingual.json', sectionFilter: 'Mathematics', chapterFilter: 'Time, Speed and Distance' },
        { file: './alp2024Cbt2PartA-2025-05-06Shift2Bilingual.json', sectionFilter: 'Mathematics', chapterFilter: 'Time, Speed and Distance' }
    ], reindex: true, dedupe: true }
  },
  {
    id: 'rrb-alp-2024-cbt2-part-a-chapter-trigonometry', examYear: 'alp-2024-cbt2', examCycle: '2024', cen: 'CEN 01/2024',
    title: 'RRB ALP 2024 CBT-2 Part A: Trigonometry Chapter-wise Set',
    subTitle: '3 Questions • All 4 Shifts • Mathematics • Bilingual with solutions',
    exam: 'RRB ALP CBT-2 Part A', stage: 'CBT-2', category: 'chapter-wise', badge: 'Chapter-wise • Trigonometry', badgeColor: 'blue',
    isFreeDemo: false, accessTier: 'pass', shiftName: 'All 4 Shifts',
    durationMinutes: 5, totalQuestions: 3, maxMarks: 3, positiveMarks: 1.0, negativeMarks: 0.33,
    sections: ['Mathematics'], sectionSummary: 'Chapter-wise practice from all 4 shifts (3 Questions)',
    questionSource: { files: [
        { file: './alp2024Cbt2PartA-2025-05-02Shift1Bilingual.json', sectionFilter: 'Mathematics', chapterFilter: 'Trigonometry' },
        { file: './alp2024Cbt2PartA-2025-05-02Shift2Bilingual.json', sectionFilter: 'Mathematics', chapterFilter: 'Trigonometry' },
        { file: './alp2024Cbt2PartA-2025-05-06Shift1Bilingual.json', sectionFilter: 'Mathematics', chapterFilter: 'Trigonometry' },
        { file: './alp2024Cbt2PartA-2025-05-06Shift2Bilingual.json', sectionFilter: 'Mathematics', chapterFilter: 'Trigonometry' }
    ], reindex: true, dedupe: true }
  },
];
