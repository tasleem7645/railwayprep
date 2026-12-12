// Curated datasets for Traffic-Magnet Tools (Syllabus Weightage, Form Rejection Audit, 21 RRB Directory, Daily Affairs)

export const SYLLABUS_TRACKER_EXAMS = [
  {
    id: 'alp',
    name: 'RRB ALP (CEN CBT-1 & CBT-2)',
    subTitle: 'CBT-1: 75 Qs (60 Min) • CBT-2 Part A: 100 Qs (90 Min)',
    sections: [
      {
        subject: 'Mathematics',
        weightPct: 27,
        topics: [
          'Number System, BODMAS & Simplification',
          'Percentage, Profit & Loss, SI / CI',
          'Ratio, Proportion, Time-Work & Pipes',
          'Time, Speed, Distance & Trains',
          'Algebra, Geometry, Mensuration & Trigonometry',
        ],
      },
      {
        subject: 'General Intelligence & Reasoning',
        weightPct: 33,
        topics: [
          'Coding-Decoding & Analogy / Classification',
          'Number & Alphabet Series, Missing Number',
          'Syllogism, Venn Diagram & Statement-Conclusion',
          'Direction Sense, Blood Relations & Sitting Arrangement',
          'Mirror/Water Image, Counting Figures & Non-Verbal',
        ],
      },
      {
        subject: 'General Science / Basic Science & Engg',
        weightPct: 27,
        topics: [
          'Physics: Motion, Force, Work-Energy & Gravitation',
          'Physics: Light (Mirror/Lens), Electricity & Magnetism',
          'Chemistry: Reactions, Acids-Bases-Salts, Metals & Carbon',
          'Biology: Cell, Tissues, Life Processes & Human Diseases',
          'Engg Drawing, Levers, Heat, Units & Measurements (CBT-2)',
        ],
      },
      {
        subject: 'General Awareness & Current Affairs',
        weightPct: 13,
        topics: [
          'Indian Railways Static GK, Zones & Appointments',
          'Important Constitutional Articles & Amendments',
          'Science & Tech, ISRO/DRDO, Books & Sports Awards',
        ],
      },
    ],
  },
  {
    id: 'ntpc',
    name: 'RRB NTPC (UG & Graduate CBT-1)',
    subTitle: '100 Questions • 90 Minutes • 40% GA Weightage!',
    sections: [
      {
        subject: 'General Awareness (Highest Weightage!)',
        weightPct: 40,
        topics: [
          'History: Modern Freedom Struggle & Ancient Monuments',
          'Indian Polity: Fundamental Rights, Parliament & Articles',
          'Geography: Rivers, Mountain Passes, Soils & National Parks',
          'Economy, Five-Year Plans & Static GK',
          'National/International Current Affairs, Awards & Space',
        ],
      },
      {
        subject: 'Mathematics',
        weightPct: 30,
        topics: [
          'Number System, HCF-LCM & Decimals',
          'Percentage, Profit-Loss, Discount & SI/CI',
          'Time-Work, Distance, Average & Data Interpretation (DI)',
          'Trigonometry, Geometry & Mensuration (2D/3D)',
        ],
      },
      {
        subject: 'General Intelligence & Reasoning',
        weightPct: 30,
        topics: [
          'Series, Analogy, Coding & Mathematical Operations',
          'Syllogism, Data Sufficiency & Assertion-Reason',
          'Puzzles, Ranking, Venn Diagrams & Clock-Calendar',
        ],
      },
    ],
  },
  {
    id: 'groupd',
    name: 'RRB Group D (Level-1 Trackman / Pointsman)',
    subTitle: '100 Questions • 90 Minutes • NCERT Class 9–10 Heavy!',
    sections: [
      {
        subject: 'General Science (NCERT Class 9 & 10)',
        weightPct: 25,
        topics: [
          'Chemical Reactions, Equations & Periodic Table Trends',
          'Metals-Nonmetals, Carbon Compounds & Acids-Bases pH',
          'Optics (Concave/Convex Numericals) & Ohm Law Circuits',
          'Cell Biology, Reproduction, Heredity & Ecology',
        ],
      },
      {
        subject: 'General Intelligence & Reasoning',
        weightPct: 30,
        topics: [
          'Puzzles, Sitting Arrangement & Statement-Assumptions',
          'Alphabet Series, Coding & Direction Sense',
          'Syllogism, Venn Diagram & Non-Verbal Paper Folding',
        ],
      },
      {
        subject: 'Mathematics',
        weightPct: 25,
        topics: [
          'BODMAS, Fractions, Square-Cube Roots & LCM/HCF',
          'Ratio, Percentage, Mensuration & Trigonometry Basics',
          'Pipe-Cistern, Age Problems & Elementary Statistics',
        ],
      },
      {
        subject: 'General Awareness & Current Affairs',
        weightPct: 20,
        topics: [
          'Indian Constitution, Sports, Schemes & Awards',
          'Railway News, Appointments & Culture GK',
        ],
      },
    ],
  },
];

export const FORM_REJECTION_CHECKS = [
  {
    id: 'plain_bg_photo',
    question: 'Does your passport photo show your face clearly against a plain white or light background, without glasses, dark goggles or a cap?',
    fixTip: 'Photos with glasses, selfies, or a coloured or dark background are rejected directly in RRB screening.',
  },
  {
    id: 'photo_kb_size',
    question: 'Is your photo in JPEG/JPG format and within the official size limit (20-50 KB, or 30-70 KB as stated in the notification)?',
    fixTip: 'A wrong file format or a size outside the limit can fail the upload or render as invalid. Use the Photo Resizer tool to get the exact KB size.',
  },
  {
    id: 'running_signature',
    question: 'Is your signature in running hand with a black pen on plain white paper (not in all CAPITAL BLOCK LETTERS)?',
    fixTip: 'Under RRB rules, a signature written in ALL CAPITAL LETTERS is treated as invalid.',
  },
  {
    id: 'signature_kb_size',
    question: 'Is the signature image cropped cleanly and within the 10-40 KB JPEG range?',
    fixTip: 'A blurred, cropped-out or shadowed signature can stop verification at the admit-card or document-verification stage.',
  },
  {
    id: 'single_rrb_zone',
    question: 'Have you submitted only one application, to only one RRB zone, under this CEN notification?',
    fixTip: 'If the same candidate applies to more than one RRB zone, all applications can be rejected and the candidate debarred.',
  },
  {
    id: 'name_dob_match',
    question: 'Do the name, father\'s name and date of birth in your application match your Class 10 (matriculation) marksheet exactly, letter by letter?',
    fixTip: 'Even a small difference in spelling or date of birth causes serious problems later at document verification.',
  },
  {
    id: 'central_category_cert',
    question: 'If you selected OBC-NCL, EWS or SC/ST reservation, do you have a Central Government format certificate issued before the prescribed cut-off?',
    fixTip: 'A State Government OBC certificate alone is not accepted in central railway recruitment at document verification.',
  },
  {
    id: 'qualification_complete',
    question: 'Was the final result of your required degree, ITI or diploma declared on or before the application closing date?',
    fixTip: 'Candidates who are still appearing are usually not eligible; the passed marksheet is required by the closing date.',
  },
];

export const OFFICIAL_21_RRB_ZONES_LINKS = [
  { code: 'ADI', name: 'RRB Ahmedabad', url: 'https://www.rrbahmedabad.gov.in' },
  { code: 'AII', name: 'RRB Ajmer', url: 'https://www.rrbajmer.gov.in' },
  { code: 'PRYJ', name: 'RRB Prayagraj (Allahabad)', url: 'https://www.rrbald.gov.in' },
  { code: 'SBC', name: 'RRB Bengaluru', url: 'https://www.rrbbnc.gov.in' },
  { code: 'BPL', name: 'RRB Bhopal', url: 'https://rrbbhopal.gov.in' },
  { code: 'BBS', name: 'RRB Bhubaneswar', url: 'https://rrbbbs.gov.in' },
  { code: 'BSP', name: 'RRB Bilaspur', url: 'https://rrbbilaspur.gov.in' },
  { code: 'CDG', name: 'RRB Chandigarh', url: 'https://www.rrbcdg.gov.in' },
  { code: 'MAS', name: 'RRB Chennai', url: 'https://www.rrbchennai.gov.in' },
  { code: 'GKP', name: 'RRB Gorakhpur', url: 'https://www.rrbgkp.gov.in' },
  { code: 'GHY', name: 'RRB Guwahati', url: 'https://www.rrbguwahati.gov.in' },
  { code: 'SXR', name: 'RRB Jammu-Srinagar', url: 'https://www.rrbjammu.nic.in' },
  { code: 'KOAA', name: 'RRB Kolkata', url: 'https://www.rrbkolkata.gov.in' },
  { code: 'MLDT', name: 'RRB Malda', url: 'https://www.rrbmalda.gov.in' },
  { code: 'BB', name: 'RRB Mumbai', url: 'https://www.rrbmumbai.gov.in' },
  { code: 'MFP', name: 'RRB Muzaffarpur', url: 'https://www.rrbmuzaffarpur.gov.in' },
  { code: 'PNBE', name: 'RRB Patna', url: 'https://www.rrbpatna.gov.in' },
  { code: 'RNC', name: 'RRB Ranchi', url: 'https://www.rrbranchi.gov.in' },
  { code: 'SC', name: 'RRB Secunderabad', url: 'https://rrbsecunderabad.gov.in' },
  { code: 'SGUJ', name: 'RRB Siliguri', url: 'https://www.rrbsiliguri.gov.in' },
  { code: 'TVC', name: 'RRB Thiruvananthapuram', url: 'https://www.rrbthiruvananthapuram.gov.in' },
];

// Current-affairs capsules live in ./currentAffairsData.js (dated-entry structure).
export { CURRENT_AFFAIRS_CAPSULES } from './currentAffairsData.js';
