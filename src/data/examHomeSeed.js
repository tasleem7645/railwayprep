// Exam-home seed: one guest-free full paper per exam preference so the
// homepage first screen can offer a one-tap Start for the student's own
// exam (Railway and SSC alike) without loading the full catalog.
// Every entry is copied from the real catalog and verified guest-free
// (isGuestDemoTest) + full-paper by scripts/test_first_free_pick.mjs.
// Exams with no guest-free full paper in the catalog (RRB JE, RPF,
// Paramedical, Station Master, Other Exams) intentionally have no seed:
// the UI shows their own mocks/checker instead of a fake FREE card.
export const EXAM_HOME_SEED_TESTS = [
 {
  "homePrefId": "rrb-alp",
  "id": "rrb-alp-2026-cbt1-shift1",
  "examYear": "alp-2026-cbt1",
  "exam": "RRB ALP 2026",
  "stage": "CBT-1",
  "category": "full-shift",
  "title": "RRB ALP 2026 CBT-1: 03 Nov Shift 1 Official Full Paper",
  "subTitle": "Original Bilingual Paper as per RRB TCS iON Official Answer Key • CEN 01/2026 • Held in Nov 2026",
  "badge": "Official Answer Key",
  "badgeColor": "emerald",
  "shiftDate": "03/11/2026",
  "shiftTime": "9:00 AM - 10:00 AM",
  "shiftName": "03 Nov Shift 1",
  "durationMinutes": 60,
  "totalQuestions": 75,
  "maxMarks": 75,
  "positiveMarks": 1,
  "negativeMarks": 0.33,
  "sections": [
   "All Sections",
   "General Science",
   "Mathematics",
   "General Intelligence & Reasoning",
   "General Awareness"
  ],
  "sectionDistribution": {
   "General Science": 8,
   "Mathematics": 24,
   "General Intelligence & Reasoning": 41,
   "General Awareness": 2
  },
  "sectionSummary": "Covers: General Science & GK (10), Maths (24), Reasoning (41)",
  "questionSource": {
   "file": "./alp2026Shift1Bilingual.json"
  }
 },
 {
  "homePrefId": "rrb-ntpc-grad",
  "id": "rrb-ntpc-grad-2025-shift1",
  "examYear": "ntpc-grad-2025",
  "exam": "RRB NTPC Graduate CEN 06/2025",
  "stage": "CBT-1",
  "category": "full-mock",
  "title": "RRB NTPC Graduate 2025: 16 Mar Shift 1 (Paper 1)",
  "titleHi": "आरआरबी NTPC ग्रेजुएट 2025: 16 Mar Shift 1 (पेपर 1)",
  "subTitle": "100 Qs • 90 Mins • GA 40 | Maths 30 | Reasoning 30 • CEN 06/2025 • Held in Mar 2026",
  "badge": "Shift 1 · 16 Mar Shift 1 (FREE DEMO)",
  "badgeColor": "emerald",
  "isFreeDemo": true,
  "shiftDate": "16 Mar 2026",
  "shiftTime": "09:00 - 10:30",
  "shiftName": "16 Mar 2026 Shift 1 (Paper 1)",
  "durationMinutes": 90,
  "totalQuestions": 100,
  "maxMarks": 100,
  "positiveMarks": 1,
  "negativeMarks": 0.33,
  "sections": [
   "General Awareness",
   "Mathematics",
   "General Intelligence & Reasoning"
  ],
  "sectionDistribution": {
   "General Awareness": 40,
   "Mathematics": 30,
   "General Intelligence & Reasoning": 30
  },
  "sectionSummary": "GA: 40 Qs | Maths: 30 Qs | Reasoning: 30 Qs",
  "questionSource": {
   "file": "./ntpcgrad/rrbNtpcGrad2025_shift1.json"
  },
  "ntpcGradShiftNo": 1
 },
 {
  "homePrefId": "rrb-ntpc-ug",
  "id": "rrb-ntpc-ug-2024-shift1",
  "examYear": "ntpc-ug-2024",
  "exam": "RRB NTPC UG CEN 06/2024",
  "stage": "CBT-1",
  "category": "full-mock",
  "title": "RRB NTPC UG 2024: 07 Aug 2025 (Shift 1)",
  "titleHi": "आरआरबी NTPC UG 2024: 07 Aug 2025 (Shift 1)",
  "subTitle": "100 Qs • 90 Mins • GA 40 | Maths 30 | Reasoning 30 • CEN 06/2024 • Held in Aug–Sep 2025",
  "badge": "07 Aug Shift 1 (FREE DEMO)",
  "badgeColor": "emerald",
  "isFreeDemo": true,
  "shiftDate": "07 Aug 2025",
  "shiftTime": "09:00 - 10:30",
  "shiftName": "07 Aug 2025 Shift 1",
  "durationMinutes": 90,
  "totalQuestions": 100,
  "maxMarks": 100,
  "positiveMarks": 1,
  "negativeMarks": 0.33,
  "sections": [
   "General Awareness",
   "Mathematics",
   "General Intelligence & Reasoning"
  ],
  "sectionDistribution": {
   "General Awareness": 40,
   "Mathematics": 30,
   "General Intelligence & Reasoning": 30
  },
  "sectionSummary": "GA: 40 Qs | Maths: 30 Qs | Reasoning: 30 Qs",
  "questionSource": {
   "file": "./ntpcug/rrbNtpcUg2024_shift1.json"
  },
  "ntpcUgShiftNo": 1
 },
 {
  "homePrefId": "rrb-group-d",
  "id": "rrb-groupd-2025-shift1",
  "examYear": "groupd-2025",
  "exam": "RRB Group D 2025 Level-1",
  "stage": "Level-1",
  "category": "full-mock",
  "title": "RRB Group D 2025: 03 Aug 2026 (Shift 1)",
  "titleHi": "आरआरबी ग्रुप डी 2025: 03 Aug 2026 (शिफ्ट 1)",
  "subTitle": "100 Qs • 90 Mins • All 4 Sections Official Level-1 Question Paper • CEN 09/2025 • Held in Aug 2026",
  "badge": "03 Aug 2026 S1 (FREE DEMO)",
  "badgeColor": "emerald",
  "isFreeDemo": true,
  "shiftDate": "03 Aug 2026",
  "shiftTime": "9:00 AM - 10:30 AM",
  "shiftName": "03 Aug 2026 Shift 1",
  "durationMinutes": 90,
  "totalQuestions": 100,
  "maxMarks": 100,
  "positiveMarks": 1,
  "negativeMarks": 0.33,
  "sections": [
   "General Science",
   "Mathematics",
   "General Intelligence & Reasoning",
   "General Awareness & Current Affairs"
  ],
  "sectionDistribution": {
   "General Science": 25,
   "Mathematics": 25,
   "General Intelligence & Reasoning": 30,
   "General Awareness & Current Affairs": 20
  },
  "sectionSummary": "General Science: 25 Qs | Mathematics: 25 Qs | Reasoning: 30 Qs | GA: 20 Qs",
  "questionSource": {
   "file": "./groupd/rrbGroupD2025_shift1.json"
  },
  "groupDShiftNo": 1
 },
 {
  "homePrefId": "rrb-technician",
  "id": "rrb-tech3-2024-shift1",
  "examYear": "tech3-2024",
  "exam": "RRB Technician Gr-III (CEN 02/2024)",
  "stage": "CBT",
  "category": "full-mock",
  "title": "RRB Tech Grade III 2024: 20 Dec 2024 (Shift 2)",
  "titleHi": "आरआरबी टेक्नीशियन ग्रेड-III 2024: 20 Dec 2024 (शिफ्ट 2)",
  "subTitle": "100 Qs • 90 Mins • Sci 39 | Maths 27 | Reas 24 | GA 10 • CEN 02/2024 • Held in Dec 2024",
  "badge": "20 Dec S2 (FREE DEMO)",
  "badgeColor": "emerald",
  "isFreeDemo": true,
  "shiftDate": "20 Dec 2024",
  "shiftTime": "12:45 PM - 2:15 PM",
  "shiftName": "20 Dec 2024 Shift 2",
  "durationMinutes": 90,
  "totalQuestions": 100,
  "maxMarks": 100,
  "positiveMarks": 1,
  "negativeMarks": 0.33,
  "sections": [
   "General Science",
   "Mathematics",
   "General Intelligence & Reasoning",
   "General Awareness"
  ],
  "sectionDistribution": {
   "General Science": 39,
   "Mathematics": 27,
   "General Intelligence & Reasoning": 24,
   "General Awareness": 10
  },
  "sectionSummary": "Science: 39 Qs | Maths: 27 Qs | Reasoning: 24 Qs | GA: 10 Qs",
  "questionSource": {
   "file": "./tech3/rrbTech3_2024_shift1.json"
  },
  "tech3ShiftNo": 1
 },
 {
  "homePrefId": "ssc-gd",
  "id": "ssc-gd-2026-2026-04-28-shift1",
  "examYear": "ssc-gd-2026",
  "examCycle": "2026",
  "exam": "SSC GD Constable 2026",
  "stage": "CBT",
  "category": "full-mock",
  "title": "SSC GD Constable 2026: 28 Apr 2026 Shift 1 (Full Paper)",
  "subTitle": "80 Qs • 60 Mins • Reasoning, GK, Maths + English/Hindi (Part-D choice)",
  "badge": "28 Apr 2026 Shift 1 • Full Paper (FREE)",
  "badgeColor": "emerald",
  "isFreeDemo": true,
  "accessTier": "free",
  "shiftDate": "28 Apr 2026",
  "shiftName": "28 Apr 2026 Shift 1",
  "durationMinutes": 60,
  "totalQuestions": 80,
  "maxMarks": 160,
  "positiveMarks": 2,
  "negativeMarks": 0.25,
  "sections": [
   "General Intelligence & Reasoning",
   "General Knowledge & General Awareness",
   "Elementary Mathematics",
   "English / Hindi"
  ],
  "sectionDistribution": {
   "General Intelligence & Reasoning": 20,
   "General Knowledge & General Awareness": 20,
   "Elementary Mathematics": 20,
   "English / Hindi": 20
  },
  "sectionSummary": "Reasoning: 20 | GK: 20 | Maths: 20 | English/Hindi: 20",
  "questionSource": {
   "file": "./sscgd/sscGd2026-2026-04-28-shift1.json",
   "partDVariantChoice": true
  }
 },
 {
  "homePrefId": "ssc-mts",
  "id": "ssc-mts-2025-2026-02-04-shift3",
  "examYear": "ssc-mts-2025",
  "examCycle": "2025",
  "exam": "SSC MTS 2025",
  "stage": "CBT",
  "category": "full-mock",
  "title": "SSC MTS 2025: 04 Feb 2026 Shift 3 (Full Paper)",
  "subTitle": "90 Qs • 90 Mins (45+45) • Session-I qualifying (no negative) • Session-II merit (+3/−1) • English section English only",
  "badge": "04 Feb 2026 Shift 3 • Full Paper (FREE)",
  "badgeColor": "emerald",
  "isFreeDemo": true,
  "accessTier": "free",
  "shiftDate": "04 Feb 2026",
  "shiftName": "04 Feb 2026 Shift 3",
  "durationMinutes": 90,
  "totalQuestions": 90,
  "maxMarks": 270,
  "positiveMarks": 3,
  "negativeMarks": 1,
  "sections": [
   "Numerical & Mathematical Ability",
   "Reasoning Ability & Problem Solving",
   "General Awareness",
   "English Language & Comprehension"
  ],
  "sectionDistribution": {
   "Numerical & Mathematical Ability": 20,
   "Reasoning Ability & Problem Solving": 20,
   "General Awareness": 25,
   "English Language & Comprehension": 25
  },
  "sectionSummary": "Session-I: Maths 20 | Reasoning 20 || Session-II: GA 25 | English 25",
  "sectionTimers": [
   {
    "section": "Session-I",
    "sections": [
     "Numerical & Mathematical Ability",
     "Reasoning Ability & Problem Solving"
    ],
    "minutes": 45
   },
   {
    "section": "Session-II",
    "sections": [
     "General Awareness",
     "English Language & Comprehension"
    ],
    "minutes": 45
   }
  ],
  "questionSource": {
   "file": "./sscmts/sscMts2025-2026-02-04-shift3.json"
  }
 },
 {
  "homePrefId": "ssc-cgl",
  "id": "ssc-cgl-2026-tier1-2026-10-24-shift2",
  "examYear": "ssc-cgl-tier1-2026",
  "examCycle": "2026",
  "exam": "SSC CGL 2026",
  "stage": "Tier-I",
  "category": "full-mock",
  "title": "SSC CGL 2026 Tier-I: 24 Oct 2026 Shift 2 (Full Paper)",
  "subTitle": "100 Qs • 200 Marks • 60 Mins (15+15+15+15 sectional timer, 2026 pattern) • Reasoning 25 + GA 25 + Quant 25 + English 25 • +2/−0.50 • English section English only",
  "badge": "24 Oct 2026 Shift 2 • Full Paper (FREE)",
  "badgeColor": "emerald",
  "isFreeDemo": true,
  "accessTier": "free",
  "shiftDate": "24 Oct 2026",
  "shiftName": "24 Oct 2026 Shift 2",
  "durationMinutes": 60,
  "totalQuestions": 100,
  "maxMarks": 200,
  "positiveMarks": 2,
  "negativeMarks": 0.5,
  "sections": [
   "General Intelligence and Reasoning",
   "General Awareness",
   "Quantitative Aptitude",
   "English Comprehension"
  ],
  "sectionDistribution": {
   "General Intelligence and Reasoning": 25,
   "General Awareness": 25,
   "Quantitative Aptitude": 25,
   "English Comprehension": 25
  },
  "sectionSummary": "General Intelligence and Reasoning 25 | General Awareness 25 | Quantitative Aptitude 25 | English Comprehension 25",
  "sectionTimers": [
   {
    "section": "General Intelligence and Reasoning",
    "sections": [
     "General Intelligence and Reasoning"
    ],
    "minutes": 15
   },
   {
    "section": "General Awareness",
    "sections": [
     "General Awareness"
    ],
    "minutes": 15
   },
   {
    "section": "Quantitative Aptitude",
    "sections": [
     "Quantitative Aptitude"
    ],
    "minutes": 15
   },
   {
    "section": "English Comprehension",
    "sections": [
     "English Comprehension"
    ],
    "minutes": 15
   }
  ],
  "questionSource": {
   "file": "./ssccglt1/sscCgl2026Tier1-2026-10-24-shift2.json"
  }
 },
 {
  "homePrefId": "ssc-chsl",
  "id": "ssc-chsl-2025-tier1-2025-11-29-shift1",
  "examYear": "ssc-chsl-2025",
  "examCycle": "2025",
  "exam": "SSC CHSL 2025",
  "stage": "Tier-I",
  "category": "full-mock",
  "title": "SSC CHSL 2025 Tier-I: 29 Nov 2025 Shift 1 (Full Paper)",
  "subTitle": "100 Qs • 200 Marks • 60 Mins (15+15+15+15 sectional timer, 2026 pattern) • English 25 + Reasoning 25 + Quant 25 + GA 25 • +2/−0.50 • English section English only",
  "badge": "29 Nov 2025 Shift 1 • Full Paper (FREE)",
  "badgeColor": "emerald",
  "isFreeDemo": true,
  "accessTier": "free",
  "shiftDate": "29 Nov 2025",
  "shiftName": "29 Nov 2025 Shift 1",
  "durationMinutes": 60,
  "totalQuestions": 100,
  "maxMarks": 200,
  "positiveMarks": 2,
  "negativeMarks": 0.5,
  "sections": [
   "English Language",
   "General Intelligence",
   "Quantitative Aptitude",
   "General Awareness"
  ],
  "sectionDistribution": {
   "English Language": 25,
   "General Intelligence": 25,
   "Quantitative Aptitude": 25,
   "General Awareness": 25
  },
  "sectionSummary": "English 25 | General Intelligence 25 | Quantitative Aptitude 25 | General Awareness 25",
  "sectionTimers": [
   {
    "section": "English Language",
    "sections": [
     "English Language"
    ],
    "minutes": 15
   },
   {
    "section": "General Intelligence",
    "sections": [
     "General Intelligence"
    ],
    "minutes": 15
   },
   {
    "section": "Quantitative Aptitude",
    "sections": [
     "Quantitative Aptitude"
    ],
    "minutes": 15
   },
   {
    "section": "General Awareness",
    "sections": [
     "General Awareness"
    ],
    "minutes": 15
   }
  ],
  "questionSource": {
   "file": "./sscchsl/sscChsl2025Tier1-2025-11-29-shift1.json"
  }
 },
 {
  "homePrefId": "ssc-stenographer",
  "id": "ssc-stenographer-2025-08-07-shift1",
  "examYear": "ssc-stenographer",
  "examCycle": "2025",
  "exam": "SSC Stenographer Grade C&D",
  "stage": "CBE",
  "category": "full-mock",
  "title": "SSC Stenographer Grade C&D 2025: 07 Aug 2025 Shift 1 (Full Paper)",
  "subTitle": "200 Qs • 200 Marks • 120 Mins • Part-A Reasoning 50 + Part-B General Awareness 50 + Part-C English 100 (English only) • +1/−0.25 • 30+30+60 sectional timer",
  "badge": "07 Aug 2025 Shift 1 • Full Paper (FREE)",
  "badgeColor": "emerald",
  "isFreeDemo": true,
  "accessTier": "free",
  "shiftDate": "07 Aug 2025",
  "shiftName": "07 Aug 2025 Shift 1",
  "durationMinutes": 120,
  "totalQuestions": 200,
  "maxMarks": 200,
  "positiveMarks": 1,
  "negativeMarks": 0.25,
  "sections": [
   "General Intelligence & Reasoning",
   "General Awareness",
   "English Language & Comprehension"
  ],
  "sectionDistribution": {
   "General Intelligence & Reasoning": 50,
   "General Awareness": 50,
   "English Language & Comprehension": 100
  },
  "sectionSummary": "Part-A General Intelligence & Reasoning 50 | Part-B General Awareness 50 | Part-C English Language & Comprehension 100 (English only)",
  "sectionTimers": [
   {
    "section": "General Intelligence & Reasoning",
    "sections": [
     "General Intelligence & Reasoning"
    ],
    "minutes": 30
   },
   {
    "section": "General Awareness",
    "sections": [
     "General Awareness"
    ],
    "minutes": 30
   },
   {
    "section": "English Language & Comprehension",
    "sections": [
     "English Language & Comprehension"
    ],
    "minutes": 60
   }
  ],
  "questionSource": {
   "file": "./sscsteno/sscStenographer-2025-08-07-shift1.json"
  }
 },
 {
  "homePrefId": "ssc-si-dp-capf",
  "id": "ssc-si-dp-capf-p1-2024-06-29-s3",
  "examYear": "ssc-si-p1",
  "examCycle": "2024",
  "exam": "SSC SI Delhi Police & CAPF",
  "stage": "Paper-I",
  "category": "full-mock",
  "title": "SSC SI Delhi Police & CAPF 2024 Paper-I: 29 Jun 2024 Shift 3 (Full Paper)",
  "subTitle": "200 Qs • 200 Marks • 120 Mins • Part-A Reasoning 50 + Part-B General Awareness 50 + Part-C Quantitative Aptitude 50 + Part-D English 50 (English only) • +1/−0.25 • Single timer",
  "badge": "Paper-I • 29 Jun 2024 Shift 3 • Full Paper (FREE)",
  "badgeColor": "emerald",
  "isFreeDemo": true,
  "accessTier": "free",
  "shiftDate": "29 Jun 2024",
  "shiftName": "29 Jun 2024 Shift 3",
  "durationMinutes": 120,
  "totalQuestions": 200,
  "maxMarks": 200,
  "positiveMarks": 1,
  "negativeMarks": 0.25,
  "sections": [
   "General Intelligence & Reasoning",
   "General Knowledge & General Awareness",
   "Quantitative Aptitude",
   "English Language & Comprehension"
  ],
  "sectionDistribution": {
   "General Intelligence & Reasoning": 50,
   "General Knowledge & General Awareness": 50,
   "Quantitative Aptitude": 50,
   "English Language & Comprehension": 50
  },
  "sectionSummary": "Part-A Reasoning 50 | Part-B General Awareness 50 | Part-C Quantitative Aptitude 50 | Part-D English 50 (English only)",
  "questionSource": {
   "file": "./sscsi/sscSi-p1-2024-06-29-shift3.json"
  }
 },
 {
  "homePrefId": "ssc-jht",
  "id": "ssc-jht-p1-2024-12-09",
  "examYear": "ssc-jht-p1",
  "examCycle": "2024",
  "exam": "SSC JHT (Combined Hindi Translators)",
  "stage": "Paper-I",
  "category": "full-mock",
  "title": "SSC JHT (Combined Hindi Translators) 2024 Paper-I: 09 Dec 2024 (Full Paper)",
  "subTitle": "200 Qs • 200 Marks • 120 Mins (60+60 sectional timer) • Part-I General Hindi 100 (Hindi only) + Part-II General English 100 (English only) • +1/−0.25",
  "badge": "2024 Paper-I • 09 Dec 2024 • Full Paper (FREE)",
  "badgeColor": "emerald",
  "isFreeDemo": true,
  "accessTier": "free",
  "shiftDate": "09 Dec 2024",
  "shiftName": "09 Dec 2024",
  "durationMinutes": 120,
  "totalQuestions": 200,
  "maxMarks": 200,
  "positiveMarks": 1,
  "negativeMarks": 0.25,
  "sections": [
   "Part-I General Hindi",
   "Part-II General English"
  ],
  "sectionDistribution": {
   "Part-I General Hindi": 100,
   "Part-II General English": 100
  },
  "sectionSummary": "Part-I General Hindi 100 (Hindi only) | Part-II General English 100 (English only)",
  "sectionTimers": [
   {
    "section": "Part-I General Hindi",
    "sections": [
     "Part-I General Hindi"
    ],
    "minutes": 60
   },
   {
    "section": "Part-II General English",
    "sections": [
     "Part-II General English"
    ],
    "minutes": 60
   }
  ],
  "questionSource": {
   "file": "./sscjht/sscJht-p1-2024-12-09.json"
  }
 },
 {
  "homePrefId": "ssc-dp-head-constable",
  "id": "ssc-dp-hc-ministerial-2022-10-19-s1",
  "examYear": "ssc-dp-hc-ministerial",
  "examCycle": "2022",
  "exam": "SSC Delhi Police Head Constable (Ministerial)",
  "stage": "CBE",
  "category": "full-mock",
  "title": "SSC Delhi Police Head Constable (Ministerial) 2022: 2022-10-19 Shift 1 (Full Paper)",
  "subTitle": "100 Qs • 100 Marks • 90 Mins • Part-A General Awareness 20 + Part-B Quantitative Aptitude 20 + Part-C General Intelligence 25 + Part-D English Language 25 + Part-E Computer Fundamentals 10 • +1/−0.25",
  "badge": "2022 • 2022-10-19 Shift 1 • Full Paper (FREE)",
  "badgeColor": "blue",
  "isFreeDemo": true,
  "accessTier": "free",
  "shiftDate": "2022-10-19",
  "shiftName": "Shift 1",
  "durationMinutes": 90,
  "totalQuestions": 100,
  "maxMarks": 100,
  "positiveMarks": 1,
  "negativeMarks": 0.25,
  "sections": [
   "Part-A General Awareness",
   "Part-B Quantitative Aptitude",
   "Part-C General Intelligence",
   "Part-D English Language",
   "Part-E Computer Fundamentals"
  ],
  "sectionDistribution": {
   "Part-A General Awareness": 20,
   "Part-B Quantitative Aptitude": 20,
   "Part-C General Intelligence": 25,
   "Part-D English Language": 25,
   "Part-E Computer Fundamentals": 10
  },
  "sectionSummary": "Part-A General Awareness 20 | Part-B Quantitative Aptitude 20 | Part-C General Intelligence 25 | Part-D English Language 25 | Part-E Computer Fundamentals 10",
  "questionSource": {
   "file": "./sscdphc/ministerial-2022-10-19-s1.json"
  }
 },
 {
  "homePrefId": "ssc-dp-driver",
  "id": "ssc-dp-driver-2022-10-21-s1",
  "examYear": "ssc-dp-driver",
  "examCycle": "2022",
  "exam": "SSC Delhi Police Constable (Driver)",
  "stage": "CBE",
  "category": "full-mock",
  "title": "SSC Delhi Police Constable (Driver) 2022: 2022-10-21 Shift 1 (Full Paper)",
  "subTitle": "100 Qs • 100 Marks • 90 Mins • Part-A General Awareness 20 + Part-B General Intelligence 20 + Part-C Numerical Ability 10 + Part-D Road Sense & Traffic 50 • +1/−0.25",
  "badge": "2022 • 2022-10-21 Shift 1 • Full Paper (FREE)",
  "badgeColor": "blue",
  "isFreeDemo": true,
  "accessTier": "free",
  "shiftDate": "2022-10-21",
  "shiftName": "Shift 1",
  "durationMinutes": 90,
  "totalQuestions": 100,
  "maxMarks": 100,
  "positiveMarks": 1,
  "negativeMarks": 0.25,
  "sections": [
   "Part-A General Awareness",
   "Part-B General Intelligence",
   "Part-C Numerical Ability",
   "Part-D Road Sense & Traffic"
  ],
  "sectionDistribution": {
   "Part-A General Awareness": 20,
   "Part-B General Intelligence": 20,
   "Part-C Numerical Ability": 10,
   "Part-D Road Sense & Traffic": 50
  },
  "sectionSummary": "Part-A General Awareness 20 | Part-B General Intelligence 20 | Part-C Numerical Ability 10 | Part-D Road Sense & Traffic 50",
  "questionSource": {
   "file": "./sscdphc/driver-2022-10-21-s1.json"
  }
 },
 {
  "homePrefId": "ssc-je",
  "id": "ssc-je-civil-p1-2024-06-05-shift1",
  "examYear": "ssc-je-civil-p1",
  "examCycle": "2024",
  "exam": "SSC JE (Civil)",
  "stage": "Paper-I",
  "category": "full-mock",
  "title": "SSC JE Civil Paper-I 2024: 5 Jun 2024, Shift 1 (Full Paper)",
  "subTitle": "200 Qs • 200 Marks • 120 Mins • Reasoning 50 + General Awareness 50 + Civil Technical 100 • +1/−0.25 • Qualifying paper",
  "badge": "5 Jun 2024, Shift 1 • Full Paper (FREE)",
  "badgeColor": "emerald",
  "isFreeDemo": true,
  "accessTier": "free",
  "shiftDate": "05 Jun 2024",
  "shiftName": "5 Jun 2024, Shift 1",
  "durationMinutes": 120,
  "totalQuestions": 200,
  "maxMarks": 200,
  "positiveMarks": 1,
  "negativeMarks": 0.25,
  "sections": [
   "General Intelligence & Reasoning",
   "General Awareness",
   "Civil Engineering (Technical)"
  ],
  "sectionDistribution": {
   "General Intelligence & Reasoning": 50,
   "General Awareness": 50,
   "Civil Engineering (Technical)": 100
  },
  "sectionSummary": "Reasoning 50 | General Awareness 50 | Civil Engineering (Technical) 100 — Paper-I is qualifying only",
  "questionSource": {
   "file": "./sscjecivil/sscJeCivil-p1-2024-06-05-shift1.json"
  }
 },
 {
  "homePrefId": "ssc-selection-post",
  "id": "ssc-selection-post-matric-2025-07-31-shift1",
  "examYear": "ssc-selection-post-matric",
  "examCycle": "Phase-13 (2025)",
  "exam": "SSC Selection Post Matriculation",
  "stage": "Matriculation",
  "category": "full-mock",
  "title": "SSC Selection Post Matriculation Phase-13: 31 Jul 2025 Shift 1 (Full Paper)",
  "subTitle": "100 Qs • 200 Marks • 60 Mins • Part-A GI 25 + Part-B GA 25 + Part-C Quant 25 + Part-D English 25 • +2/−0.50 • 15+15+15+15 sectional timer",
  "badge": "31 Jul 2025 Shift 1 • Full Paper (FREE)",
  "badgeColor": "emerald",
  "isFreeDemo": true,
  "accessTier": "free",
  "shiftDate": "31 Jul 2025",
  "shiftName": "31 Jul 2025 Shift 1",
  "durationMinutes": 60,
  "totalQuestions": 100,
  "maxMarks": 200,
  "positiveMarks": 2,
  "negativeMarks": 0.5,
  "sections": [
   "General Intelligence",
   "General Awareness",
   "Quantitative Aptitude",
   "English Language"
  ],
  "sectionDistribution": {
   "General Intelligence": 25,
   "General Awareness": 25,
   "Quantitative Aptitude": 25,
   "English Language": 25
  },
  "sectionSummary": "Part-A General Intelligence 25 | Part-B General Awareness 25 | Part-C Quantitative Aptitude 25 | Part-D English Language 25 (English only)",
  "sectionTimers": [
   {
    "section": "General Intelligence",
    "sections": [
     "General Intelligence"
    ],
    "minutes": 15
   },
   {
    "section": "General Awareness",
    "sections": [
     "General Awareness"
    ],
    "minutes": 15
   },
   {
    "section": "Quantitative Aptitude",
    "sections": [
     "Quantitative Aptitude"
    ],
    "minutes": 15
   },
   {
    "section": "English Language",
    "sections": [
     "English Language"
    ],
    "minutes": 15
   }
  ],
  "questionSource": {
   "file": "./sscsp/sscSelectionPost-matric-2025-07-31-shift1.json"
  }
 },
 {
  "homePrefId": "ssc-delhi-police",
  "id": "ssc-dp-constable-2025-2026-01-05-shift1",
  "examYear": "ssc-dp-constable-2025",
  "examCycle": "2025",
  "exam": "SSC Delhi Police Constable 2025",
  "stage": "CBE",
  "category": "full-mock",
  "title": "SSC Delhi Police Constable 2025: 05 Jan 2026 Shift 1 (Full Paper)",
  "subTitle": "100 Qs • 100 Marks • 90 Mins • Part-A GK/CA 50 + Part-B Reasoning 25 + Part-C Numerical 15 + Part-D Computer 10 • +1/−0.25",
  "badge": "05 Jan 2026 Shift 1 • Full Paper (FREE)",
  "badgeColor": "emerald",
  "isFreeDemo": true,
  "accessTier": "free",
  "shiftDate": "05 Jan 2026",
  "shiftName": "05 Jan 2026 Shift 1",
  "durationMinutes": 90,
  "totalQuestions": 100,
  "maxMarks": 100,
  "positiveMarks": 1,
  "negativeMarks": 0.25,
  "sections": [
   "General Knowledge / Current Affairs",
   "Reasoning",
   "Numerical Ability",
   "Computer Fundamentals"
  ],
  "sectionDistribution": {
   "General Knowledge / Current Affairs": 50,
   "Reasoning": 25,
   "Numerical Ability": 15,
   "Computer Fundamentals": 10
  },
  "sectionSummary": "Part-A General Knowledge / Current Affairs 50 | Part-B Reasoning 25 | Part-C Numerical Ability 15 | Part-D Computer Fundamentals 10",
  "questionSource": {
   "file": "./sscdp/sscDpConstable2025-2026-01-05-shift1.json"
  }
 }
];
