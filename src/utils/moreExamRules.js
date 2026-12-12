// More-exams answer key checker rules (beyond RRB + SSC).
// Sources: ~/workspace/rea-analysis/exam-patterns/{REPORT,others,banking}.md
// plus official notifications verified 2026-12-12 for state exams.
// Manual-entry exams (OMR / no pre-result key): student enters correct/wrong
// counts per section from the official key; score uses these exact rules.

export const MORE_CATEGORIES = ['UR', 'EWS', 'OBC', 'SC', 'ST', 'PwBD', 'Ex-Serviceman'];

// section: { name, questions, marksPerQ, negativePerWrong, merit (default true),
//            qualifyingPct (gate), note }
// stage: { id, label, preset, sections[], meritMax, cutoffBasis, note,
//          estimator?: true (banking attempts-based, unofficial) }
// exam: { id, board, label, route, fields[], cutoffNote, objection, stages[] }

const sec = (name, questions, marksPerQ, negativePerWrong, extra = {}) => ({
  name, questions, marksPerQ, negativePerWrong,
  maxMarks: +(questions * marksPerQ).toFixed(2), merit: true, ...extra,
});

export const MORE_EXAMS = {
  // ---------- UP Police ----------
  'up-police-constable': {
    id: 'up-police-constable', board: 'up-police', label: 'UP Police Constable',
    route: '/tools/up-police-constable-answer-key-checker',
    fields: ['category', 'gender', 'booklet'],
    cutoffNote: 'Cutoff is on normalised marks, category-wise and horizontal-category-wise (women, ex-servicemen, Home Guard), and post-wise in the final result. There is no district-wise cutoff.',
    objection: 'Objections are accepted online only through uppbpb.gov.in login (roll number + date of birth + booklet serial number) with supporting evidence, usually within about 4 days of the provisional key. The Board does not publish a fixed objection fee in the notice — check the current notice before paying anything. Faulty questions are cancelled and marks redistributed pro-rata.',
    stages: [
      { id: 'written-2025', label: 'Written Exam — 2025 Cycle (No Negative Marking)', preset: 'up-police-constable-2025',
        meritMax: 300, cutoffBasis: 'Category × Horizontal Category (Normalised Marks)',
        note: '150 questions, +2 each, no negative marking in the 2025 cycle (abolished by rule amendment). Raw score shown; the official result uses normalised marks, which cannot be computed from one candidate\u2019s score.',
        sections: [sec('Written Paper (GK, Hindi, Numerical & Mental Ability, Reasoning)', 150, 2, 0)],
        qualifyingPctByCategory: { UR: 30, EWS: 25, OBC: 25, SC: 20, ST: 20 } },
      { id: 'written-2023', label: 'Written Exam — 2023 Cycle (-0.50 Negative)', preset: 'up-police-constable-2023',
        meritMax: 300, cutoffBasis: 'Category × Horizontal Category (Normalised Marks)',
        note: 'Older cycle: +2 / -0.50. Use this only for the 2023 recruitment paper.',
        sections: [sec('Written Paper', 150, 2, 0.5)],
        qualifyingPctByCategory: { UR: 30, EWS: 25, OBC: 25, SC: 20, ST: 20 } },
    ],
  },
  'up-police-si': {
    id: 'up-police-si', board: 'up-police', label: 'UP Police Sub-Inspector (SI)',
    route: '/tools/up-police-si-answer-key-checker',
    fields: ['category', 'gender', 'booklet'],
    cutoffNote: 'Cutoff is category-wise on normalised written marks; DV, PST and PET are qualifying only.',
    objection: 'Objections are accepted online through uppbpb.gov.in login with evidence within the notified window. Check the current notice for any fee.',
    stages: [
      { id: 'written', label: 'Written Exam', preset: 'up-police-si-2025',
        meritMax: 400, cutoffBasis: 'Category-wise (Normalised Marks)',
        note: '160 questions in 4 sections of 40 questions / 100 marks each, +2.5 per question with no negative marking, and a minimum 35% required in each section plus 50% aggregate to qualify.',
        sections: [
          sec('General Hindi', 40, 2.5, 0, { qualifyingPct: 35 }),
          sec('Basic Law / Constitution / General Knowledge', 40, 2.5, 0, { qualifyingPct: 35 }),
          sec('Numerical & Mental Ability', 40, 2.5, 0, { qualifyingPct: 35 }),
          sec('Mental Aptitude / IQ / Reasoning', 40, 2.5, 0, { qualifyingPct: 35 }),
        ],
        qualifyingPctByCategory: { UR: 50, EWS: 50, OBC: 50, SC: 50, ST: 50 } },
    ],
  },

  // ---------- CTET ----------
  'ctet': {
    id: 'ctet', board: 'ctet', label: 'CTET (CBSE)',
    route: '/tools/ctet-answer-key-checker',
    fields: ['category', 'booklet'],
    cutoffNote: 'CTET is a qualifying test, not a merit cutoff: 60% (90/150) is the official pass mark. Many recruiting authorities accept 55% (82/150) for SC/ST/OBC/PwD — verify with the recruiting body; it is not the official CBSE pass mark. The certificate has lifetime validity.',
    objection: 'Key challenges are accepted online only on ctet.nic.in during the short OMR/key display window, at ₹1,000 per question by card. The fee is refunded to the same card only if subject experts accept the challenge.',
    stages: [
      { id: 'paper1', label: 'Paper I (Classes I–V)', preset: 'ctet-paper1-2026',
        meritMax: 150, cutoffBasis: 'Pass Mark 90/150 (60%)',
        note: '150 questions, +1 each, no negative marking. Score equals the number of correct answers.',
        sections: [
          sec('Child Development & Pedagogy', 30, 1, 0),
          sec('Language I', 30, 1, 0),
          sec('Language II', 30, 1, 0),
          sec('Mathematics', 30, 1, 0),
          sec('Environmental Studies', 30, 1, 0),
        ],
        passMarks: 90, concessionMarks: 82 },
      { id: 'paper2-maths-science', label: 'Paper II (Classes VI–VIII) — Maths & Science', preset: 'ctet-paper2-ms-2026',
        meritMax: 150, cutoffBasis: 'Pass Mark 90/150 (60%)',
        note: '150 questions, +1 each, no negative marking.',
        sections: [
          sec('Child Development & Pedagogy', 30, 1, 0),
          sec('Language I', 30, 1, 0),
          sec('Language II', 30, 1, 0),
          sec('Mathematics & Science', 60, 1, 0),
        ],
        passMarks: 90, concessionMarks: 82 },
      { id: 'paper2-social', label: 'Paper II (Classes VI–VIII) — Social Studies', preset: 'ctet-paper2-ss-2026',
        meritMax: 150, cutoffBasis: 'Pass Mark 90/150 (60%)',
        note: '150 questions, +1 each, no negative marking.',
        sections: [
          sec('Child Development & Pedagogy', 30, 1, 0),
          sec('Language I', 30, 1, 0),
          sec('Language II', 30, 1, 0),
          sec('Social Studies / Social Science', 60, 1, 0),
        ],
        passMarks: 90, concessionMarks: 82 },
    ],
  },

  // ---------- Banking (estimator — no pre-result answer key) ----------
  'ibps-po': {
    id: 'ibps-po', board: 'banking', label: 'IBPS PO / MT', estimator: true,
    route: '/tools/ibps-po-score-estimator',
    fields: ['category'],
    cutoffNote: 'IBPS publishes no answer key before the result. This is an unofficial attempts-based estimate. Cutoff is category-wise (All India), with a sectional cutoff in every test at both Prelims and Mains. Official scores are equi-percentile normalised.',
    objection: 'IBPS has no answer-key objection process. Use the on-screen Report Question button during the exam; grievances go to cgrs.ibps.in.',
    stages: [
      { id: 'prelims', label: 'Prelims (Qualifying)', preset: 'ibps-po-prelims-2026', estimator: true,
        meritMax: 100, cutoffBasis: 'Category-wise + Sectional Cutoff',
        note: 'Prelims is qualifying only and does not count in final merit. Penalty is 1/4 of the marks of that question.',
        sections: [
          sec('English Language', 30, 1, 0.25),
          sec('Quantitative Aptitude', 35, 30 / 35, 30 / 35 / 4),
          sec('Reasoning Ability', 35, 40 / 35, 40 / 35 / 4),
        ] },
      { id: 'mains', label: 'Mains Objective (Merit /200)', preset: 'ibps-po-mains-2026', estimator: true,
        meritMax: 200, cutoffBasis: 'Category-wise + Sectional Cutoff',
        note: 'Descriptive paper (25 marks) is scored separately and cannot be estimated here. Final merit is Mains : Interview = 80 : 20.',
        sections: [
          sec('Reasoning Ability', 40, 1.5, 0.375),
          sec('General / Economy / Banking Awareness', 50, 1.2, 0.3),
          sec('English Language', 40, 0.5, 0.125),
          sec('Data Analysis & Interpretation', 40, 1.5, 0.375),
        ] },
    ],
  },
  'ibps-clerk': {
    id: 'ibps-clerk', board: 'banking', label: 'IBPS Clerk (CSA)', estimator: true,
    route: '/tools/ibps-clerk-score-estimator',
    fields: ['category', 'state'],
    cutoffNote: 'IBPS publishes no answer key before the result. This is an unofficial attempts-based estimate. Cutoff is state-wise and category-wise, with a sectional cutoff in every test. Official scores are equi-percentile normalised.',
    objection: 'IBPS has no answer-key objection process. Use the on-screen Report Question button during the exam; grievances go to cgrs.ibps.in.',
    stages: [
      { id: 'prelims', label: 'Prelims (Qualifying)', preset: 'ibps-clerk-prelims-2026', estimator: true,
        meritMax: 100, cutoffBasis: 'State × Category + Sectional Cutoff',
        note: 'Prelims is qualifying only. Penalty is 1/4 of the marks of that question (1 mark each here).',
        sections: [
          sec('English Language', 30, 1, 0.25),
          sec('Numerical Ability', 35, 1, 0.25),
          sec('Reasoning Ability', 35, 1, 0.25),
        ] },
      { id: 'mains', label: 'Mains (Merit /200)', preset: 'ibps-clerk-mains-2026', estimator: true,
        meritMax: 200, cutoffBasis: 'State × Category + Sectional Cutoff',
        note: 'No interview. Mains marks are converted to 100 for provisional allotment; the Local Language Proficiency Test is qualifying.',
        sections: [
          sec('General / Financial Awareness', 40, 1.25, 0.3125),
          sec('General English', 40, 1, 0.25),
          sec('Reasoning Ability', 40, 1.5, 0.375),
          sec('Quantitative Aptitude', 40, 1.25, 0.3125),
        ] },
    ],
  },
  'sbi-po': {
    id: 'sbi-po', board: 'banking', label: 'SBI PO', estimator: true,
    route: '/tools/sbi-po-score-estimator',
    fields: ['category'],
    cutoffNote: 'SBI publishes no answer key before the result. This is an unofficial attempts-based estimate. Prelims has no sectional cutoff (aggregate merit, category-wise); Mains has a sectional cutoff in every test including the descriptive paper.',
    objection: 'SBI has no answer-key objection process. Grievances go through the SBI helpdesk / cgrs.ibps.in.',
    stages: [
      { id: 'prelims', label: 'Phase I Prelims (Qualifying)', preset: 'sbi-po-prelims-2026', estimator: true,
        meritMax: 100, cutoffBasis: 'Category-wise (Aggregate Only)',
        note: 'Prelims is qualifying only, with no sectional cutoff. Penalty is 1/4 of the marks of that question.',
        sections: [
          sec('English Language', 40, 1, 0.25),
          sec('Quantitative Aptitude', 30, 1, 0.25),
          sec('Reasoning Ability', 30, 1, 0.25),
        ] },
      { id: 'mains', label: 'Phase II Mains Objective (Merit /200)', preset: 'sbi-po-mains-2026', estimator: true,
        meritMax: 200, cutoffBasis: 'Category-wise + Sectional Cutoff',
        note: 'Descriptive paper (30 marks) is scored separately. Fractional total penalty is rounded to the nearest integer in SBI mains.',
        roundPenalty: true,
        sections: [
          sec('Reasoning & Computer Aptitude', 40, 1.5, 0.375),
          sec('Data Analysis & Interpretation', 30, 2, 0.5),
          sec('General / Economy / Banking Awareness', 60, 1, 0.25),
          sec('English Language', 40, 0.5, 0.125),
        ] },
    ],
  },
  'sbi-clerk': {
    id: 'sbi-clerk', board: 'banking', label: 'SBI Clerk (Junior Associates)', estimator: true,
    route: '/tools/sbi-clerk-score-estimator',
    fields: ['category', 'state'],
    cutoffNote: 'SBI publishes no answer key before the result. This is an unofficial attempts-based estimate. There is no sectional cutoff at either stage; merit is state-wise and category-wise on Mains marks.',
    objection: 'SBI has no answer-key objection process. Grievances go through the SBI helpdesk / cgrs.ibps.in.',
    stages: [
      { id: 'prelims', label: 'Prelims (Qualifying)', preset: 'sbi-clerk-prelims-2026', estimator: true,
        meritMax: 100, cutoffBasis: 'State × Category (Aggregate Only)',
        note: 'Prelims is qualifying only, with no sectional cutoff.',
        sections: [
          sec('English Language', 30, 1, 0.25),
          sec('Numerical Ability', 35, 1, 0.25),
          sec('Reasoning Ability', 35, 1, 0.25),
        ] },
      { id: 'mains', label: 'Mains (Merit /200)', preset: 'sbi-clerk-mains-2026', estimator: true,
        meritMax: 200, cutoffBasis: 'State × Category (Aggregate Only)',
        note: 'No interview and no sectional cutoff; only a minimum aggregate percentage applies. Fractional total penalty is rounded to the nearest integer.',
        roundPenalty: true,
        sections: [
          sec('General / Financial Awareness', 50, 1, 0.25),
          sec('General English', 40, 1, 0.25),
          sec('Quantitative Aptitude', 50, 1, 0.25),
          sec('Reasoning & Computer Aptitude', 50, 1.2, 0.3),
        ] },
    ],
  },
  'rbi-assistant': {
    id: 'rbi-assistant', board: 'banking', label: 'RBI Assistant', estimator: true,
    route: '/tools/rbi-assistant-score-estimator',
    fields: ['category', 'state'],
    cutoffNote: 'RBI publishes no answer key before the result. This is an unofficial attempts-based estimate. Cutoff is state/office-wise and category-wise, with sectional cutoffs. Verify the pattern against the current RBI notification.',
    objection: 'RBI has no answer-key objection process for this exam.',
    stages: [
      { id: 'prelims', label: 'Prelims (Qualifying)', preset: 'rbi-assistant-prelims-2026', estimator: true,
        meritMax: 100, cutoffBasis: 'State/Office × Category + Sectional Cutoff',
        note: 'Prelims is qualifying only. Penalty is 1/4 of the marks of that question.',
        sections: [
          sec('English Language', 30, 1, 0.25),
          sec('Numerical Ability', 35, 1, 0.25),
          sec('Reasoning Ability', 35, 1, 0.25),
        ] },
      { id: 'mains', label: 'Mains (Merit /200)', preset: 'rbi-assistant-mains-2026', estimator: true,
        meritMax: 200, cutoffBasis: 'State/Office × Category + Sectional Cutoff',
        note: 'Language Proficiency Test after Mains is qualifying.',
        sections: [
          sec('Reasoning', 40, 1, 0.25),
          sec('English Language', 40, 1, 0.25),
          sec('Numerical Ability', 40, 1, 0.25),
          sec('General Awareness', 40, 1, 0.25),
          sec('Computer Knowledge', 40, 1, 0.25),
        ] },
    ],
  },

  // ---------- UPSC ----------
  'upsc-cse-prelims': {
    id: 'upsc-cse-prelims', board: 'upsc', label: 'UPSC Civil Services Prelims',
    route: '/tools/upsc-prelims-answer-key-checker',
    fields: ['category', 'booklet'],
    cutoffNote: 'Cutoff is category-wise on GS Paper I marks only, and only for candidates who qualify CSAT with at least 33% (66/200). Prelims marks do not count in the final merit. There is no normalisation and no state-wise cutoff.',
    objection: 'From CSE 2026, representations are accepted only through the online QPRep portal on upsconline.nic.in within 5 days of the exam window, with supporting documents from three authentic sources for each question. Coaching answer keys are not accepted.',
    stages: [
      { id: 'gs1', label: 'GS Paper I (Merit /200)', preset: 'upsc-cse-gs1-2026',
        meritMax: 200, cutoffBasis: 'Category-wise (GS-I Only)',
        note: '100 questions, +2 / -0.67 (one-third of question marks). Enter your booklet set and correct/wrong counts from the provisional key.',
        sections: [sec('General Studies Paper I', 100, 2, 2 / 3)] },
      { id: 'csat', label: 'GS Paper II — CSAT (Qualifying 33%)', preset: 'upsc-cse-csat-2026',
        meritMax: 200, cutoffBasis: 'Qualifying Only — 66/200 (33%)',
        note: '80 questions, +2.5 / -0.83. CSAT is qualifying only: below 66 marks, the GS-I score is not considered.',
        sections: [sec('CSAT (Aptitude)', 80, 2.5, 2.5 / 3)],
        passMarks: 66 },
    ],
  },

  // ---------- State exams ----------
  'bihar-police-constable': {
    id: 'bihar-police-constable', board: 'state', label: 'Bihar Police Constable (CSBC)',
    route: '/tools/bihar-police-constable-answer-key-checker',
    fields: ['category', 'gender', 'booklet'],
    cutoffNote: 'The written exam is qualifying only (minimum 30%); final merit is decided only by the PET (100 marks). Written marks are not counted in the final merit, so no merit rank can be predicted from the written score. Final cutoff is category-wise and gender-wise on PET marks.',
    objection: 'Objections to the provisional key are accepted through the CSBC website (csbc.bihar.gov.in) within the notified window. Verify any fee from the current CSBC notice.',
    stages: [
      { id: 'written', label: 'Written Exam (Qualifying Only)', preset: 'bihar-police-constable-2025',
        meritMax: 100, cutoffBasis: 'Qualifying — Minimum 30% (Final Merit Is PET Only)',
        note: '100 questions, +1 each. The advertisement does not mention negative marking, so none is applied here — verify against the current notice. About 5x candidates per category are called for PET.',
        sections: [sec('Written Paper (Hindi, English, Maths, Social Science, Science, GK)', 100, 1, 0)],
        passMarks: 30 },
    ],
  },
  'mp-police-constable': {
    id: 'mp-police-constable', board: 'state', label: 'MP Police Constable (MPESB)',
    route: '/tools/mp-police-constable-answer-key-checker',
    fields: ['category', 'gender'],
    cutoffNote: 'Shortlisting for PET uses the Normalised Equi-Percentile (NEP) score, so the raw score shown here is not the shortlist score. Final merit is normalised written (100) + PET (100). Cutoff is category-wise with horizontal reservation.',
    objection: 'Objections to the provisional key and response sheet are accepted through esb.mp.gov.in login, reported at ₹150 per question plus charges within 3 days of upload. Verify from the current rulebook.',
    stages: [
      { id: 'cbt', label: 'Computer Based Test (CBT)', preset: 'mp-police-constable-2026',
        meritMax: 100, cutoffBasis: 'Category × Horizontal (Normalised Percentile)',
        note: '100 questions, +1 each, no negative marking. Dropped questions are pro-rated by MPESB.',
        sections: [
          sec('General Knowledge & Reasoning', 40, 1, 0),
          sec('Intellectual & Mental Ability', 30, 1, 0),
          sec('Science & Simple Arithmetic', 30, 1, 0),
        ] },
    ],
  },
  'rajasthan-police-constable': {
    id: 'rajasthan-police-constable', board: 'state', label: 'Rajasthan Police Constable',
    route: '/tools/rajasthan-police-constable-answer-key-checker',
    fields: ['category', 'gender', 'booklet'],
    cutoffNote: 'Cutoff is district/unit-wise, post-wise, category-wise and gender-wise. Final merit for Constable (GD) is Written 150 + Special Qualification marks up to 20 = 170. Minimum written marks: 40% for UR/EWS/OBC/MBC and 36% for SC/ST (TSP/Saharia relaxations apply).',
    objection: 'Objections to the tentative key are accepted through the Rajasthan Police website within the notified window. Verify any fee from the current notice.',
    stages: [
      { id: 'written', label: 'Written Exam (OMR)', preset: 'rajasthan-police-constable-2025',
        meritMax: 150, cutoffBasis: 'District × Post × Category × Gender',
        note: '150 questions, +1 / -0.25. The CET (Senior Secondary) qualifier gate applies before this exam. Special Qualification bonus (up to 20) is added separately in final merit.',
        sections: [
          sec('Reasoning, Logic, Maths & Computer', 60, 1, 0.25),
          sec('GK, Current Affairs & Women/Children Laws', 45, 1, 0.25),
          sec('Rajasthan GK', 45, 1, 0.25),
        ],
        qualifyingPctByCategory: { UR: 40, EWS: 40, OBC: 40, SC: 36, ST: 36 } },
    ],
  },
  'upsssc-pet': {
    id: 'upsssc-pet', board: 'state', label: 'UPSSSC PET',
    route: '/tools/upsssc-pet-answer-key-checker',
    fields: ['category', 'booklet'],
    cutoffNote: 'PET is only a screening score, valid for 3 years, used to shortlist for Group-C main exams. There is no single PET cutoff; each recruitment declares its own category-wise last-shortlisted normalised score. The official score is normalised across shifts.',
    objection: 'Objections are accepted online at ₹100 per objection, refunded if accepted, during the key-display window on upsssc.gov.in.',
    stages: [
      { id: 'pet', label: 'Preliminary Eligibility Test (PET)', preset: 'upsssc-pet-2026',
        meritMax: 100, cutoffBasis: 'Screening Score Only — No Direct Cutoff',
        note: '100 questions, +1 / -0.25. Raw score shown; the official PET scorecard carries the normalised score.',
        sections: [sec('PET Paper (15 Areas)', 100, 1, 0.25)] },
    ],
  },
  'upsssc-lekhpal': {
    id: 'upsssc-lekhpal', board: 'state', label: 'UPSSSC Lekhpal (Revenue Accountant)',
    route: '/tools/upsssc-lekhpal-answer-key-checker',
    fields: ['category', 'gender', 'booklet'],
    cutoffNote: 'Cutoff is category-wise with horizontal reservation (women, ex-servicemen, DFF, PwD, sports). PET score is used only for shortlisting and is never added to the Lekhpal main exam marks.',
    objection: 'Objections are accepted online at ₹100 per question with PDF proof during the notified window on upsssc.gov.in.',
    stages: [
      { id: 'main', label: 'Main Examination', preset: 'upsssc-lekhpal-2025',
        meritMax: 100, cutoffBasis: 'Category × Horizontal Category',
        note: '100 questions, +1 / -0.25, no sectional cutoff and no interview.',
        sections: [
          sec('Part-1: Hindi, DI, Environment, History, Polity, Geography, Economy, Rural Development, Current Affairs, Science', 65, 1, 0.25),
          sec('Part-2: Computer & IT', 15, 1, 0.25),
          sec('Part-3: Uttar Pradesh GK', 20, 1, 0.25),
        ] },
    ],
  },
  'bssc-inter-cgl': {
    id: 'bssc-inter-cgl', board: 'state', label: 'Bihar SSC (BSSC) Inter Level / CGL',
    route: '/tools/bssc-answer-key-checker',
    fields: ['category', 'gender', 'booklet'],
    cutoffNote: 'Cutoff is category-wise (UR/BC/EBC/SC/ST/EWS) with women horizontal reservation, post-wise. Final merit is Mains Paper-2 only; Mains Paper-1 (Hindi) is qualifying at 30% (120/400). Verify the mode and pattern from the current BSSC notice, as the current cycle pattern is yet to be examined.',
    objection: 'Verify the objection process and fee from the current notice on bssc.bihar.gov.in when the exam is held.',
    stages: [
      { id: 'prelims', label: 'Preliminary Exam (Screening /600)', preset: 'bssc-prelims-2026',
        meritMax: 600, cutoffBasis: 'Category-wise Screening',
        note: '150 questions, +4 / -1.',
        sections: [
          sec('General Studies', 50, 4, 1),
          sec('General Science & Mathematics', 50, 4, 1),
          sec('Comprehension, Reasoning & Mental Ability', 50, 4, 1),
        ] },
      { id: 'mains', label: 'Mains Paper-2 (Merit /600)', preset: 'bssc-mains-2026',
        meritMax: 600, cutoffBasis: 'Category × Post',
        note: '150 questions, +4 / -1. Mains Paper-1 Hindi (400 marks) is qualifying only at 30%.',
        sections: [
          sec('General Studies', 50, 4, 1),
          sec('General Science & Mathematics', 50, 4, 1),
          sec('Comprehension, Reasoning & Mental Ability', 50, 4, 1),
        ] },
    ],
  },
  'dsssb-teacher': {
    id: 'dsssb-teacher', board: 'state', label: 'DSSSB Teacher (PRT / TGT / PGT)',
    route: '/tools/dsssb-answer-key-checker',
    fields: ['category', 'gender'],
    cutoffNote: 'Cutoff is post-code-wise and category-wise (OBC benefit applies to Delhi OBC only); TGT/PGT post codes are gender and subject specific. Minimum qualifying in the subject section: General/EWS 40%, OBC-Delhi 35%, SC/ST/PwBD 30%.',
    objection: 'Draft answer key and candidate response are shown in the DSSSB objection-management login; objections are filed online with documents within the notified period (reported ₹100 per question — verify from the draft-key notice).',
    stages: [
      { id: 'prt-tgt', label: 'PRT / TGT CBT (One Tier /200)', preset: 'dsssb-prt-tgt-2026',
        meritMax: 200, cutoffBasis: 'Post Code × Category',
        note: '200 questions, +1 / -0.25. Section-B subject score carries the qualifying gate.',
        sections: [
          sec('Section-A: GA, Reasoning, Maths, Hindi, English', 100, 1, 0.25),
          sec('Section-B: Subject & Teaching Methodology', 100, 1, 0.25, { qualifyingPct: 40 }),
        ] },
      { id: 'pgt', label: 'PGT CBT (One Tier /300)', preset: 'dsssb-pgt-2026',
        meritMax: 300, cutoffBasis: 'Post Code × Category',
        note: '300 questions, +1 / -0.25. Section-II subject score carries the qualifying gate.',
        sections: [
          sec('Section-I: GA, Reasoning, Maths, Hindi, English', 100, 1, 0.25),
          sec('Section-II: PG Subject & Teaching Methodology', 200, 1, 0.25, { qualifyingPct: 40 }),
        ] },
    ],
  },
};

export function getMoreExam(examId) { return MORE_EXAMS[examId] || null; }
export function getMoreStage(examId, stageId) {
  return MORE_EXAMS[examId]?.stages.find((s) => s.id === stageId) || null;
}

// Score from manual correct/wrong counts per section.
// entries: [{ correct, wrong }] aligned with stage.sections.
export function scoreManualEntry(examId, stageId, entries = [], opts = {}) {
  const exam = getMoreExam(examId);
  const stage = getMoreStage(examId, stageId);
  if (!exam || !stage) return null;
  const dropped = Math.max(0, Number(opts.droppedQuestions) || 0);
  let totalPenalty = 0;
  const sections = stage.sections.map((s, i) => {
    const correct = Math.min(s.questions, Math.max(0, Number(entries[i]?.correct) || 0));
    const wrong = Math.min(s.questions - correct, Math.max(0, Number(entries[i]?.wrong) || 0));
    const skipped = s.questions - correct - wrong;
    const penalty = wrong * s.negativePerWrong;
    totalPenalty += penalty;
    return {
      ...s, correct, wrong, skipped,
      score: +(correct * s.marksPerQ - penalty).toFixed(2),
    };
  });
  let score = sections.reduce((a, s) => a + s.score, 0);
  if (stage.roundPenalty) {
    // SBI mains: fractional total penalty rounded to nearest integer.
    const gross = sections.reduce((a, s) => a + s.correct * s.marksPerQ, 0);
    score = gross - Math.round(totalPenalty);
  }
  // Dropped-question pro-rata redistribution (UP Police formula):
  // score x total marks / valid-question marks, single-section stages only.
  let droppedNote = '';
  if (dropped > 0 && stage.sections.length === 1) {
    const s = stage.sections[0];
    const valid = Math.max(1, s.questions - dropped);
    const correct = sections[0].correct;
    score = +((correct * stage.meritMax) / valid).toFixed(2);
    droppedNote = `Pro-rata redistribution applied for ${dropped} dropped question(s): correct x ${stage.meritMax} / ${valid} valid questions.`;
  }
  score = +score.toFixed(2);
  const totalCorrect = sections.reduce((a, s) => a + s.correct, 0);
  const totalWrong = sections.reduce((a, s) => a + s.wrong, 0);
  const attempted = totalCorrect + totalWrong;
  return {
    exam, stage, sections, score, meritMax: stage.meritMax,
    totalCorrect, totalWrong,
    accuracy: attempted ? +((totalCorrect / attempted) * 100).toFixed(1) : 0,
    droppedNote,
  };
}
