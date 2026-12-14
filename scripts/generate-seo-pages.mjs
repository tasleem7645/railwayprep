import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  extractGuideSlug,
  extractNcertNoteSlug,
  extractRrbZoneSlug,
  extractToolSubTab,
  isNcertNotesRoute,
  isRrbZoneRoute,
  isStudyGuideRoute,
  isToolRoute,
  isExamLandingRoute,
  isCutoffRoute,
  isPyqTopicRoute,
  extractPyqTopicSlug,
  isNotesCategoryRoute,
  extractNotesCategorySlug,
  isStudyPlanRoute,
  extractStudyPlanSlug,
  getHreflangAlternates,
  isHindiRoute,
  SEO_ROUTES,
  SITE_ORIGIN,
  LEGAL_PAGE_KEYS,
  routeKeyToLegalTab,
  TOOL_SUBROUTES,
  buildBreadcrumbListSchema,
  buildFaqPageSchema,
  LIVE_TEST_FAQS,
} from '../src/utils/seoConfig.js';
import {
  NCERT_SEO_CHAPTERS,
  RRB_ZONE_SEO_ENTRIES,
  getNcertSeoBySlug,
  getRrbZoneSeoBySlug,
  matchNoticesForZone,
} from '../src/data/seoExpansionData.js';
import {
  getLegalPolicySections,
  getPublicBusinessMeta,
} from '../src/data/legalPoliciesContent.js';
import {
  cleanMathMarkupToReadable,
  getAllStudyGuides,
  getStudyGuideBySlug,
} from '../src/data/studyGuidesData.js';
import { RAILWAY_SYLLABUS } from '../src/data/railwaySyllabusData.js';
import { getExamInfoPage, getPyqPaper, EXAM_INFO_EXAMS, EXAM_INFO_KINDS, examInfoRouteKey } from '../src/data/examInfoData.js';
import { getNtpcPost, NTPC_POSTS, MEDICAL_VISION_NOTES, ntpcPostTitle } from '../src/data/ntpcPostData.js';
import { MATHS_CHAPTER_CATALOG } from '../src/data/maths/mathsCatalog.js';
import { NCERT_CHAPTER_CATALOG } from '../src/data/ncert/ncertCatalog.js';
import {
  normalizeConfusionBreaker,
  pickLocalized,
} from '../src/utils/ncertDataHelper.js';
import { CHEATSHEETS_DATA } from '../src/data/cheatsheetsData.js';
import { RAILWAY_FLASHCARDS } from '../src/data/railwayFlashcardsData.js';
import {
  FORM_REJECTION_CHECKS,
  OFFICIAL_21_RRB_ZONES_LINKS,
  SYLLABUS_TRACKER_EXAMS,
} from '../src/data/trafficToolsData.js';
import {
  getCurrentAffairsEntries,
  formatEntryDate,
} from '../src/data/currentAffairsData.js';
import {
  PYQ_TOPICS,
  PYQ_ANALYSED_SHIFTS,
  getPyqTopicBySlug,
  getRelatedPyqTopics,
} from '../src/data/pyqTopicsData.js';
import { FREE_PDF_PACKS } from '../src/utils/freePdfBuilder.js';
import { SSC_EXAMS } from '../src/utils/sscExamRules.js';
import { MORE_EXAMS } from '../src/utils/moreExamRules.js';
import { NOTES_CATEGORIES, getNotesCategoryBySlug, notesCategoryFaqs } from '../src/data/notesCategoriesData.js';
import { getStudyPlanBySlug, studyPlanFaqs } from '../src/data/studyPlansData.js';
import { RAILWAY_AGE_BENCHMARKS, RAILWAY_PAY_LEVELS } from '../src/utils/ageAndSalaryCalculator.js';
import { PYQ_WEIGHTAGE_STATS } from '../src/data/pyqWeightageStatsData.js';
import {
  CUTOFF_CATEGORIES,
  getCutoffBenchmark,
  RRB_ZONES,
  SHIFT_DIFFICULTY_LEVELS,
} from '../src/utils/cutoffCalculator.js';
import { MONETIZATION_CONFIG } from '../src/config/monetizationConfig.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT_DIR = path.resolve(__dirname, '..');
const DIST_DIR = path.join(ROOT_DIR, 'dist');
const PUBLIC_DIR = path.join(ROOT_DIR, 'public');

const ZONE_SEO_CUTOFF_TRACKS = [
  { id: 'alp_cbt1', label: 'RRB ALP CBT-1', test: { title: 'RRB ALP CBT-1', maxMarks: 75 } },
  { id: 'alp_cbt2_a', label: 'RRB ALP CBT-2 Part A', test: { title: 'RRB ALP CBT-2 Part A', maxMarks: 100 } },
  { id: 'ntpc_ug', label: 'RRB NTPC UG CBT-1', test: { title: 'RRB NTPC UG', exam: 'RRB NTPC', maxMarks: 100 } },
  { id: 'ntpc_grad', label: 'RRB NTPC Graduate CBT-1', test: { title: 'RRB NTPC Graduate', exam: 'RRB NTPC Graduate', maxMarks: 100 } },
  { id: 'tech3', label: 'RRB Technician Gr-III', test: { title: 'RRB Technician Grade III', exam: 'Technician', maxMarks: 100 } },
  { id: 'groupd', label: 'RRB Group D Level-1', test: { title: 'RRB Group D Level-1', exam: 'Group D', maxMarks: 100 } },
];

const EXAM_LANDING_STATIC = {
  'rrb-ntpc': {
    crumb: 'RRB NTPC', cutoff: { href: '/rrb-ntpc-cutoff', label: 'NTPC expected cutoff benchmarks' },
    heading: 'RRB NTPC — CBT-1 & CBT-2 Pattern, Syllabus and Mock Tests',
    syllabusIds: ['rrb-ntpc-grad', 'rrb-ntpc-ug'],
    mockLinks: [
      { href: '/mock-tests?exam=ntpc-grad', label: 'NTPC Graduate mock tests' },
      { href: '/mock-tests?exam=ntpc-ug', label: 'NTPC UG (12th) mock tests' },
    ],
    guide: { href: '/guides/rrb-ntpc-ug-graduate-exam-guide', label: 'NTPC UG & Graduate exam guide' },
    answerKey: { href: '/tools/rrb-ntpc-answer-key-calculator', label: 'NTPC answer key score checker' },
    otherExam: { href: '/rrb-alp', label: 'RRB ALP (Assistant Loco Pilot)' },
    faqs: [
      ['What is the RRB NTPC CBT-1 exam pattern?', 'CBT-1 has 100 questions in 90 minutes: General Awareness 40, Mathematics 30 and General Intelligence & Reasoning 30. Each correct answer carries +1 mark and each wrong answer deducts 0.33 marks.'],
      ['How is NTPC CBT-2 different from CBT-1?', 'CBT-2 has 120 questions in 90 minutes: General Awareness 50, Mathematics 35 and General Intelligence & Reasoning 35. As per the syllabus data on this page, the 2nd Stage CBT score decides the final merit.'],
      ['Are NTPC mock tests available in Hindi and English?', 'Yes. The NTPC mock tests and previous-year questions on RailwayPrep are bilingual, so you can practise in Hindi or English and switch language while solving.'],
      ['Where can I see the full NTPC syllabus and selection stages?', 'The subject-wise summary is on this page, and the complete syllabus page covers eligibility, medical standards and the full selection pipeline for NTPC Graduate and UG.'],
    ],
  },
  'rrb-alp': {
    crumb: 'RRB ALP', cutoff: { href: '/rrb-alp-cutoff', label: 'ALP expected cutoff benchmarks' },
    heading: 'RRB ALP — CBT-1 & CBT-2 Pattern, Syllabus and Mock Tests',
    syllabusIds: ['rrb-alp'],
    mockLinks: [{ href: '/mock-tests?exam=alp', label: 'ALP mock tests' }],
    guide: { href: '/guides/rrb-alp-syllabus-medical-cbat', label: 'ALP syllabus, medical & CBAT guide' },
    answerKey: { href: '/tools/rrb-alp-answer-key-calculator', label: 'ALP answer key score checker' },
    otherExam: { href: '/rrb-ntpc', label: 'RRB NTPC (Graduate & UG)' },
    faqs: [
      ['What is the RRB ALP CBT-1 exam pattern?', 'CBT-1 is a screening test of 75 questions in 60 minutes: Mental Ability (Reasoning) 25, Mathematics 20, General Science 20 and General Awareness 10. Each correct answer carries +1 mark and each wrong answer deducts 0.33 marks.'],
      ['What are CBT-2 Part A and Part B in RRB ALP?', 'CBT-2 Part A has 100 questions in 90 minutes (Basic Science & Engineering, Mathematics, Reasoning and General Awareness). Part B is a 75-question trade test in 60 minutes with a mandatory 35% qualifying mark.'],
      ['What happens after ALP CBT-2?', 'Shortlisted candidates appear for the CBAT (computer-based aptitude test) with five test batteries, followed by document verification and the A-1 medical examination, as summarised in the selection stages on this page.'],
      ['Are ALP mock tests available in Hindi and English?', 'Yes. The ALP mock tests and previous-year questions on RailwayPrep are bilingual, so you can practise in Hindi or English and switch language while solving.'],
    ],
  },

  'rrb-group-d': {
    crumb: 'RRB Group D', cutoff: { href: '/rrb-group-d-cutoff', label: 'Group D expected cutoff benchmarks' },
    heading: 'RRB Group D (Level-1) — CBT Pattern, Syllabus and Mock Tests',
    syllabusIds: ['rrb-group-d'],
    mockLinks: [{ href: '/mock-tests?exam=groupd', label: 'Group D mock tests' }],
    guide: { href: '/guides/rrb-group-d-level1-rpf-guide', label: 'Group D Level-1 & RPF guide' },
    answerKey: { href: '/tools/rrb-group-d-answer-key-calculator', label: 'Group D answer key score checker' },
    otherExam: { href: '/rrb-alp', label: 'RRB ALP (Assistant Loco Pilot)' },
    faqs: [
      ['What is the RRB Group D CBT exam pattern?', 'The Group D CBT has 100 questions in 90 minutes: General Intelligence & Reasoning 30, Mathematics 25, General Science 25 and General Awareness 20. Each correct answer carries +1 mark and each wrong answer deducts 0.33 marks.'],
      ['What happens after the Group D CBT?', 'Candidates shortlisted from the CBT appear for the Physical Efficiency Test (PET), followed by document verification and the medical examination, as summarised in the selection stages on this page.'],
      ['Who can apply for RRB Group D Level-1?', 'As per the syllabus data on this page, the qualification is 10th pass, or ITI (NCVT/SCVT), or a National Apprenticeship Certificate (NAC) granted by NCVT. Always confirm post-wise eligibility in the latest official notification.'],
      ['Are Group D mock tests available in Hindi and English?', 'Yes. The Group D mock tests and previous-year questions on RailwayPrep are bilingual, so you can practise in Hindi or English and switch language while solving.'],
    ],
  },
  'rrb-rpf': {
    crumb: 'RPF SI & Constable',
    heading: 'RPF SI & Constable — CBT Pattern, Syllabus and Practice',
    syllabusIds: ['rpf-si-constable'],
    mockLinks: [
      { href: '/mock-tests?exam=ntpc-grad', label: 'NTPC practice sets (GA + Arithmetic + Reasoning)' },
      { href: '/mock-tests?exam=groupd', label: 'Group D practice sets' },
    ],
    practiceNote: 'RailwayPrep does not have a dedicated RPF mock-test track yet, so we will not label other exams papers as RPF tests. Instead, the practice sets below are built from previous-year questions in the three RPF CBT subjects — General Awareness (50 questions in the exam), Arithmetic (35) and General Intelligence & Reasoning (35). Each set opens the PYQ Explorer pre-filtered to that subject or topic, where you can start a timed 10/15/25/50-question CBT quiz from the filtered questions.',
    practiceSets: [
      { subject: 'General Awareness', examQuestions: 50, param: 'general-awareness', statsSubject: 'General Awareness & GK', topics: ['awards-sports-books', 'indian-polity', 'science-tech-computers', 'economy-banking-schemes'] },
      { subject: 'Arithmetic (Mathematics)', examQuestions: 35, param: 'mathematics', statsSubject: 'Mathematics', topics: ['number-system', 'ratio-proportion-mixture'] },
      { subject: 'General Intelligence & Reasoning', examQuestions: 35, param: 'reasoning', statsSubject: 'Reasoning & Intelligence', topics: ['analogy-classification', 'series-missing-numbers', 'coding-decoding', 'blood-relations-direction'] },
    ],
    practiceLinks: [
      { href: '/pyq/indian-polity', label: 'Indian Polity PYQs (General Awareness)' },
      { href: '/pyq/awards-sports-books', label: 'Awards, Sports & Books PYQs' },
      { href: '/pyq/analogy-classification', label: 'Analogy & Classification PYQs (Reasoning)' },
      { href: '/current-affairs', label: 'Current affairs & GK capsules' },
      { href: '/notes/general-awareness', label: 'General Awareness notes' },
    ],
    guide: { href: '/guides/rrb-group-d-level1-rpf-guide', label: 'Group D Level-1 & RPF guide' },
    answerKey: { href: '/tools/rrb-answer-key-calculator', label: 'Answer key score checker' },
    otherExam: { href: '/rrb-group-d', label: 'RRB Group D (Level-1)' },
    faqs: [
      ['What is the RPF CBT exam pattern?', 'The RPF CBT has 120 questions in 90 minutes: General Awareness 50, Arithmetic 35 and General Intelligence & Reasoning 35. Each correct answer carries +1 mark and each wrong answer deducts 0.33 marks.'],
      ['What happens after the RPF CBT?', 'Shortlisted candidates go through Physical Measurement (PMT) and the Physical Efficiency Test (PET), followed by document verification and the medical examination, as summarised in the selection stages on this page.'],
      ['Where can I practise RPF questions in Hindi and English?', 'The previous-year question bank and practice sets on RailwayPrep are bilingual, so you can practise General Awareness, Arithmetic and Reasoning in Hindi or English.'],
    ],
  },
  'rrb-technician': {
    crumb: 'RRB Technician', cutoff: { href: '/rrb-technician-cutoff', label: 'Technician expected cutoff benchmarks' },
    heading: 'RRB Technician Grade I & III — CBT Pattern, Syllabus and Mock Tests',
    syllabusIds: ['rrb-technician'],
    mockLinks: [{ href: '/mock-tests?exam=tech3', label: 'Technician mock tests' }],
    guide: { href: '/guides/rrb-technician-je-exam-guide', label: 'Technician & JE exam guide' },
    answerKey: { href: '/tools/rrb-technician-je-answer-key-calculator', label: 'Technician & JE answer key score checker' },
    otherExam: { href: '/rrb-je', label: 'RRB JE (Junior Engineer)' },
    faqs: [
      ['What is the RRB Technician Grade-III CBT pattern?', 'Grade-III has a single CBT of 100 questions in 90 minutes, with General Science carrying the highest weightage (40 questions) alongside Mathematics, Reasoning and General Awareness. Each correct answer carries +1 mark and each wrong answer deducts 0.33 marks.'],
      ['How is Technician Grade-I Signal different?', 'Grade-I Signal also has a single CBT of 100 questions in 90 minutes, but the paper includes Basic Science & Engineering and Basics of Computers & Applications along with Mathematics, Reasoning and General Awareness, as shown in the pattern table on this page.'],
      ['What happens after the Technician CBT?', 'The CBT score decides the merit; shortlisted candidates then complete document verification and the medical examination, as summarised in the selection stages on this page.'],
      ['Are Technician mock tests available in Hindi and English?', 'Yes. The Technician mock tests and previous-year questions on RailwayPrep are bilingual, so you can practise in Hindi or English and switch language while solving.'],
    ],
  },
  'rrb-je': {
    crumb: 'RRB JE',
    heading: 'RRB JE (Junior Engineer) — CBT-1 & CBT-2 Pattern, Syllabus and Practice',
    syllabusIds: ['rrb-je'],
    mockLinks: [
      { href: '/mock-tests?exam=tech3', label: 'Technician practice sets (Science + Maths)' },
      { href: '/mock-tests?exam=alp', label: 'ALP practice sets' },
    ],
    practiceNote: 'RailwayPrep does not have a dedicated JE mock-test track yet, so we will not label other exams papers as JE tests. Instead, the practice sets below are built from previous-year questions in the four JE CBT-1 subjects — Mathematics (30 questions in the exam), General Science (30), General Intelligence & Reasoning (25) and General Awareness (15). Each set opens the PYQ Explorer pre-filtered to that subject or topic, where you can start a timed 10/15/25/50-question CBT quiz from the filtered questions. For CBT-2 Technical Abilities there is no PYQ bank here yet, so revise your core engineering branch from the syllabus summary above.',
    practiceSets: [
      { subject: 'Mathematics', examQuestions: 30, param: 'mathematics', statsSubject: 'Mathematics', topics: ['number-system', 'trigonometry', 'ratio-proportion-mixture'] },
      { subject: 'General Science', examQuestions: 30, param: 'general-science', statsSubject: 'General Science', topics: [] },
      { subject: 'General Intelligence & Reasoning', examQuestions: 25, param: 'reasoning', statsSubject: 'Reasoning & Intelligence', topics: ['analogy-classification', 'series-missing-numbers', 'mathematical-operations'] },
      { subject: 'General Awareness', examQuestions: 15, param: 'general-awareness', statsSubject: 'General Awareness & GK', topics: ['science-tech-computers', 'indian-polity', 'awards-sports-books'] },
    ],
    practiceLinks: [
      { href: '/notes/maths', label: 'Maths notes & formula sheets' },
      { href: '/notes/science', label: 'Science notes (Physics, Chemistry, Biology)' },
      { href: '/pyq/trigonometry', label: 'Trigonometry PYQs' },
      { href: '/pyq/number-system', label: 'Number System PYQs' },
      { href: '/pyq/science-tech-computers', label: 'Science, Tech & Computers PYQs' },
      { href: '/rrb-technician', label: 'RRB Technician pattern & mocks' },
    ],
    guide: { href: '/guides/rrb-technician-je-exam-guide', label: 'Technician & JE exam guide' },
    answerKey: { href: '/tools/rrb-technician-je-answer-key-calculator', label: 'Technician & JE answer key score checker' },
    otherExam: { href: '/rrb-technician', label: 'RRB Technician Grade I & III' },
    faqs: [
      ['What is the RRB JE CBT-1 exam pattern?', 'CBT-1 is a screening test of 100 questions in 90 minutes: Mathematics 30, General Science 30, General Intelligence & Reasoning 25 and General Awareness 15. Each correct answer carries +1 mark and each wrong answer deducts 0.33 marks.'],
      ['What is the RRB JE CBT-2 pattern?', 'CBT-2 has 150 questions in 120 minutes, dominated by Technical Abilities (100 questions) from your core engineering branch, plus General Awareness, Physics & Chemistry, Basics of Computers and Environment & Pollution Control. A virtual calculator is available, as noted in the pattern table on this page.'],
      ['Who can apply for RRB JE?', 'As per the syllabus data on this page, the qualification is a three-year Diploma in Engineering or a Bachelor degree in the relevant engineering discipline. Always confirm post-wise eligibility in the latest official notification.'],
    ],
  },
};


// Hindi landing static copy (/hi/*). Pattern numbers mirror English entries.
const HI_LABELS = {
  home: 'होम', exams: 'रेलवे परीक्षाएँ', qualification: 'योग्यता', pattern: 'परीक्षा पैटर्न',
  subject: 'विषय', questions: 'प्रश्न', marks: 'अंक', syllabus: 'सिलेबस सारांश',
  stages: 'चयन चरण', start: 'अभ्यास शुरू करें', pyq: 'पिछले वर्षों के प्रश्न',
  pyqTopic: 'विषयवार पिछले वर्षों के प्रश्न (PYQ)',
  fullSyllabus: 'पूरा सिलेबस, योग्यता और मेडिकल मानक',
  dailyQuiz: 'आज का डेली क्विज़ (10 प्रश्न)', dailyQuizHref: '/hi/daily-quiz',
  tools: 'मुफ़्त टूल — स्कोर, कटऑफ और आंसर की चेकर',
  faq: 'अक्सर पूछे जाने वाले प्रश्न',
  practiceTitle: 'पिछले वर्षों के प्रश्नों से प्रैक्टिस सेट', practiceMore: 'और अभ्यास संसाधन',
  practiceStart: 'विषय प्रैक्टिस सेट खोलें',
  disclaimer: 'RailwayPrep एक स्वतंत्र अभ्यास पोर्टल है और भारतीय रेल या रेलवे भर्ती बोर्डों से संबद्ध नहीं है। नवीनतम अधिसूचना, तिथियाँ और योग्यता हमेशा अपने ज़ोन की आधिकारिक RRB वेबसाइट पर ज़रूर जाँचें।',
};
const EN_LABELS = {
  home: 'Home', exams: 'Railway Exams', qualification: 'Qualification', pattern: 'Exam pattern',
  subject: 'Subject', questions: 'Questions', marks: 'Marks', syllabus: 'Syllabus summary',
  stages: 'Selection stages', start: 'Start practising', pyq: 'Previous-year questions',
  pyqTopic: 'Topic-wise previous-year questions (PYQs)',
  fullSyllabus: 'Full syllabus, eligibility & medical standards',
  dailyQuiz: "Today's daily quiz (10 questions)", dailyQuizHref: '/daily-quiz',
  tools: 'Free aspirant tools — score, cutoff & answer key checkers',
  faq: 'Frequently asked questions',
  practiceTitle: 'Practice sets from previous-year questions', practiceMore: 'More practice resources',
  practiceStart: 'Open subject practice set',
  disclaimer: 'RailwayPrep is an independent practice portal and is not affiliated with Indian Railways or the Railway Recruitment Boards. Always verify the latest notification, dates and eligibility on the official RRB website for your zone.',
};
const SUBJECT_HI_STATIC = {
  'General Awareness': 'सामान्य जागरूकता',
  'General Intelligence & Reasoning': 'सामान्य बुद्धिमत्ता व रीज़निंग',
  'General Intelligence and Reasoning': 'सामान्य बुद्धिमत्ता व रीज़निंग',
  'Mathematics': 'गणित', 'Arithmetic': 'अंकगणित', 'General Science': 'सामान्य विज्ञान',
  'Mental Ability (Reasoning)': 'मानसिक योग्यता (रीज़निंग)', 'Mental Ability': 'मानसिक योग्यता',
  'Basic Science & Engineering': 'बेसिक साइंस व इंजीनियरिंग', 'Reasoning': 'रीज़निंग',
  'Trade (Relevant Trade)': 'ट्रेड (संबंधित ट्रेड)', 'Relevant Trade': 'संबंधित ट्रेड',
'General Awareness (GK, Science & Current Affairs)': 'सामान्य जागरूकता (GK, विज्ञान व करंट अफेयर्स)',
'Arithmetic (Mathematics)': 'अंकगणित (गणित)',
'General Science (10th CBSE Physics, Chemistry, Biology - 40% Weightage!)': 'सामान्य विज्ञान (10वीं CBSE भौतिकी, रसायन, जीव विज्ञान — 40% वेटेज)',
'Mathematics (Arithmetic, Algebra, Geometry, Trigonometry, Statistics)': 'गणित (अंकगणित, बीजगणित, ज्यामिति, त्रिकोणमिति, सांख्यिकी)',
'General Intelligence & Reasoning (Puzzles, Series, Syllogism, Direction)': 'सामान्य बुद्धिमत्ता व रीज़निंग (पज़ल, श्रृंखला, न्यायवाक्य, दिशा)',
'General Awareness (Current Affairs, Science & Tech, Sports, Polity)': 'सामान्य जागरूकता (करंट अफेयर्स, विज्ञान व तकनीक, खेल, राजव्यवस्था)',
'Basic Science & Engineering (Physics, Electricity & Magnetism, Electronics & Measurements)': 'बेसिक साइंस व इंजीनियरिंग (भौतिकी, विद्युत व चुंबकत्व, इलेक्ट्रॉनिक्स व मापन)',
'Basics of Computers and Applications (Architecture, OS, Networking, MS Office, Viruses)': 'कंप्यूटर व एप्लिकेशन की मूल बातें (आर्किटेक्चर, OS, नेटवर्किंग, MS Office, वायरस)',
'Mathematics (Sets, Coordinate Geometry, Trigonometry, Quadratic Eq, Statistics)': 'गणित (समुच्चय, निर्देशांक ज्यामिति, त्रिकोणमिति, द्विघात समीकरण, सांख्यिकी)',
'General Intelligence and Reasoning (Analogies, Venn, Decision Making, Syllogisms)': 'सामान्य बुद्धिमत्ता व रीज़निंग (सादृश्यता, वेन आरेख, निर्णय क्षमता, न्यायवाक्य)',
'General Awareness (Current Events, Geography, Culture, Freedom Struggle, Economy)': 'सामान्य जागरूकता (समसामयिक घटनाएँ, भूगोल, संस्कृति, स्वतंत्रता संग्राम, अर्थव्यवस्था)',
'Mathematics (Arithmetic & Advanced)': 'गणित (अंकगणित व उन्नत गणित)',
'General Science (10th CBSE Physics, Chemistry, Life Sciences)': 'सामान्य विज्ञान (10वीं CBSE भौतिकी, रसायन, जीवन विज्ञान)',
'General Awareness & Current Affairs': 'सामान्य जागरूकता व करंट अफेयर्स',
'Technical Abilities (Core Engineering Syllabus: Civil / Mech / Elect / Electronics)': 'तकनीकी योग्यता (मुख्य इंजीनियरिंग सिलेबस: सिविल / मैकेनिकल / इलेक्ट्रिकल / इलेक्ट्रॉनिक्स)',
'General Awareness (Current Affairs, History, Polity, Geography, Economy)': 'सामान्य जागरूकता (करंट अफेयर्स, इतिहास, राजव्यवस्था, भूगोल, अर्थव्यवस्था)',
'Physics & Chemistry (10th Standard CBSE Level)': 'भौतिकी व रसायन (10वीं CBSE स्तर)',
'Basics of Computers and Applications (OS, Networks, MS Office, Viruses)': 'कंप्यूटर व एप्लिकेशन की मूल बातें (OS, नेटवर्क, MS Office, वायरस)',
'Basics of Environment and Pollution Control (Pollution, Waste, Ozone, Acid Rain)': 'पर्यावरण व प्रदूषण नियंत्रण की मूल बातें (प्रदूषण, कचरा, ओज़ोन, अम्ल वर्षा)',
'General Awareness (Massive 50 Marks out of 120!)': 'सामान्य जागरूकता (120 में से 50 अंक)',
'Arithmetic & Reasoning (70 Marks Combined)': 'अंकगणित व रीज़निंग (कुल 70 अंक)',
'Technician Grade-III: General Science Dominance (40 Questions / 40 Marks!)': 'Technician Grade-III: सामान्य विज्ञान का दबदबा (40 प्रश्न / 40 अंक)',
'Technician Grade-III: Mathematics & Reasoning (25 + 25 = 50 Marks)': 'Technician Grade-III: गणित व रीज़निंग (25 + 25 = 50 अंक)',
'Technician Grade-I Signal: Basic Science & Engineering (35 Marks)': 'Technician Grade-I Signal: बेसिक साइंस व इंजीनियरिंग (35 अंक)',
'Technician Grade-I Signal: Computers & Higher Mathematics (20 + 20 = 40 Marks)': 'Technician Grade-I Signal: कंप्यूटर व उच्च गणित (20 + 20 = 40 अंक)',
'Technical Abilities (100 Marks in CBT-2 - Core Merit Decider!)': 'तकनीकी योग्यता (CBT-2 में 100 अंक — मेरिट निर्णायक)',
'Basics of Computers & Environment (20 Marks in CBT-2)': 'कंप्यूटर व पर्यावरण की मूल बातें (CBT-2 में 20 अंक)',
'1st Stage CBT Subjects (Maths: 30 | Science: 30 | Reasoning: 25 | GA: 15)': '1st Stage CBT विषय (गणित: 30 | विज्ञान: 30 | रीज़निंग: 25 | सामान्य जागरूकता: 15)',
};
EXAM_LANDING_STATIC['hi/rrb-ntpc'] = {
  ...EXAM_LANDING_STATIC['rrb-ntpc'], lang: 'hi',
  heading: 'RRB NTPC — CBT-1 और CBT-2 पैटर्न, सिलेबस और मॉक टेस्ट',
  mockLinks: [
    { href: '/mock-tests?exam=ntpc-grad', label: 'NTPC Graduate मॉक टेस्ट' },
    { href: '/mock-tests?exam=ntpc-ug', label: 'NTPC UG (12वीं) मॉक टेस्ट' },
  ],
  guide: { href: '/guides/rrb-ntpc-ug-graduate-exam-guide', label: 'NTPC UG और Graduate परीक्षा गाइड' },
  answerKey: { href: '/tools/rrb-ntpc-answer-key-calculator', label: 'NTPC आंसर की स्कोर चेकर' },
  cutoff: { href: '/rrb-ntpc-cutoff', label: 'NTPC अपेक्षित कटऑफ बेंचमार्क' },
  otherExam: { href: '/hi/rrb-alp', label: 'RRB ALP (Assistant Loco Pilot)' },
  stagesHi: [
    ['1st Stage CBT (स्क्रीनिंग)', '100 प्रश्न / 90 मिनट। Graduate और UG दोनों के लिए पहला चरण।'],
    ['2nd Stage CBT (मेरिट निर्णायक)', '120 प्रश्न / 90 मिनट। इसी चरण का स्कोर अंतिम मेरिट तय करता है।'],
    ['दस्तावेज़ सत्यापन (DV)', 'मेरिट के अनुसार बुलाए गए अभ्यर्थियों के दस्तावेज़ जाँचे जाते हैं।'],
    ['चिकित्सा परीक्षा (Medical)', 'पद के अनुसार निर्धारित मेडिकल मानक पर जाँच होती है।'],
  ],
  faqs: [
    ['RRB NTPC CBT-1 का परीक्षा पैटर्न क्या है?', 'CBT-1 में 90 मिनट में 100 प्रश्न होते हैं: सामान्य जागरूकता 40, गणित 30 और सामान्य बुद्धिमत्ता व रीज़निंग 30। हर सही उत्तर पर +1 अंक मिलता है और हर गलत उत्तर पर 0.33 अंक कटता है।'],
    ['NTPC CBT-2, CBT-1 से कैसे अलग है?', 'CBT-2 में 90 मिनट में 120 प्रश्न होते हैं: सामान्य जागरूकता 50, गणित 35 और सामान्य बुद्धिमत्ता व रीज़निंग 35। इस पेज के सिलेबस डेटा के अनुसार 2nd Stage CBT का स्कोर ही अंतिम मेरिट तय करता है।'],
    ['क्या NTPC मॉक टेस्ट हिंदी और English दोनों में हैं?', 'हाँ। RailwayPrep पर NTPC मॉक टेस्ट और पिछले वर्षों के प्रश्न द्विभाषी हैं, आप हिंदी या English में अभ्यास कर सकते हैं और हल करते समय भाषा बदल भी सकते हैं।'],
    ['पूरा NTPC सिलेबस और चयन चरण कहाँ देखें?', 'विषयवार सारांश इसी पेज पर है, और पूरा सिलेबस पेज NTPC Graduate व UG की योग्यता, मेडिकल मानक और पूरी चयन प्रक्रिया बताता है।'],
  ],
};
EXAM_LANDING_STATIC['hi/rrb-alp'] = {
  ...EXAM_LANDING_STATIC['rrb-alp'], lang: 'hi',
  heading: 'RRB ALP — CBT-1 और CBT-2 पैटर्न, सिलेबस और मॉक टेस्ट',
  mockLinks: [{ href: '/mock-tests?exam=alp', label: 'ALP मॉक टेस्ट' }],
  guide: { href: '/guides/rrb-alp-syllabus-medical-cbat', label: 'ALP सिलेबस, मेडिकल और CBAT गाइड' },
  answerKey: { href: '/tools/rrb-alp-answer-key-calculator', label: 'ALP आंसर की स्कोर चेकर' },
  cutoff: { href: '/rrb-alp-cutoff', label: 'ALP अपेक्षित कटऑफ बेंचमार्क' },
  otherExam: { href: '/hi/rrb-ntpc', label: 'RRB NTPC (Graduate और UG)' },
  stagesHi: [
    ['1st Stage CBT (स्क्रीनिंग)', '75 प्रश्न / 60 मिनट का स्क्रीनिंग टेस्ट।'],
    ['2nd Stage CBT — Part A', '100 प्रश्न / 90 मिनट: बेसिक साइंस व इंजीनियरिंग, गणित, रीज़निंग और सामान्य जागरूकता।'],
    ['2nd Stage CBT — Part B (ट्रेड)', '75 प्रश्न / 60 मिनट का ट्रेड टेस्ट, जिसमें 35% अंक लाना अनिवार्य है।'],
    ['CBAT (योग्यता परीक्षण)', 'पाँच टेस्ट बैटरियों वाला कंप्यूटर आधारित योग्यता परीक्षण।'],
    ['दस्तावेज़ सत्यापन और मेडिकल', 'CBAT के बाद दस्तावेज़ सत्यापन और A-1 मेडिकल परीक्षा होती है।'],
  ],
  faqs: [
    ['RRB ALP CBT-1 का परीक्षा पैटर्न क्या है?', 'CBT-1, 60 मिनट में 75 प्रश्नों का स्क्रीनिंग टेस्ट है: मानसिक योग्यता (रीज़निंग) 25, गणित 20, सामान्य विज्ञान 20 और सामान्य जागरूकता 10। हर सही उत्तर पर +1 अंक और हर गलत उत्तर पर 0.33 अंक कटता है।'],
    ['RRB ALP में CBT-2 Part A और Part B क्या हैं?', 'CBT-2 Part A में 90 मिनट में 100 प्रश्न होते हैं (बेसिक साइंस व इंजीनियरिंग, गणित, रीज़निंग और सामान्य जागरूकता)। Part B, 60 मिनट में 75 प्रश्नों का ट्रेड टेस्ट है जिसमें 35% अंक लाना अनिवार्य है।'],
    ['ALP CBT-2 के बाद क्या होता है?', 'चुने गए अभ्यर्थी CBAT (कंप्यूटर आधारित योग्यता परीक्षण) देते हैं, जिसमें पाँच टेस्ट बैटरियाँ होती हैं। इसके बाद दस्तावेज़ सत्यापन और A-1 मेडिकल परीक्षा होती है, जैसा इस पेज के चयन चरणों में बताया गया है।'],
    ['क्या ALP मॉक टेस्ट हिंदी और English दोनों में हैं?', 'हाँ। RailwayPrep पर ALP मॉक टेस्ट और पिछले वर्षों के प्रश्न द्विभाषी हैं, आप हिंदी या English में अभ्यास कर सकते हैं और हल करते समय भाषा बदल भी सकते हैं।'],
  ],
};
EXAM_LANDING_STATIC['hi/rrb-group-d'] = {
  ...EXAM_LANDING_STATIC['rrb-group-d'], lang: 'hi',
  heading: 'RRB Group D (Level-1) — CBT पैटर्न, सिलेबस और मॉक टेस्ट',
  mockLinks: [{ href: '/mock-tests?exam=groupd', label: 'Group D मॉक टेस्ट' }],
  guide: { href: '/guides/rrb-group-d-level1-rpf-guide', label: 'Group D Level-1 और RPF गाइड' },
  answerKey: { href: '/tools/rrb-group-d-answer-key-calculator', label: 'Group D आंसर की स्कोर चेकर' },
  cutoff: { href: '/rrb-group-d-cutoff', label: 'Group D अपेक्षित कटऑफ बेंचमार्क' },
  otherExam: { href: '/hi/rrb-alp', label: 'RRB ALP (Assistant Loco Pilot)' },
  stagesHi: [
    ['CBT (कंप्यूटर आधारित परीक्षा)', '100 प्रश्न / 90 मिनट का एकल चरण CBT।'],
    ['PET (शारीरिक दक्षता परीक्षण)', 'CBT से चुने गए अभ्यर्थी शारीरिक दक्षता परीक्षण देते हैं।'],
    ['दस्तावेज़ सत्यापन (DV)', 'मेरिट के अनुसार दस्तावेज़ों की जाँच होती है।'],
    ['चिकित्सा परीक्षा (Medical)', 'पद के अनुसार निर्धारित मेडिकल मानक पर जाँच होती है।'],
  ],
  faqs: [
    ['RRB Group D CBT का परीक्षा पैटर्न क्या है?', 'Group D CBT में 90 मिनट में 100 प्रश्न होते हैं: सामान्य बुद्धिमत्ता व रीज़निंग 30, गणित 25, सामान्य विज्ञान 25 और सामान्य जागरूकता 20। हर सही उत्तर पर +1 अंक और हर गलत उत्तर पर 0.33 अंक कटता है।'],
    ['Group D CBT के बाद क्या होता है?', 'CBT से चुने गए अभ्यर्थी शारीरिक दक्षता परीक्षण (PET) देते हैं, इसके बाद दस्तावेज़ सत्यापन और मेडिकल परीक्षा होती है, जैसा इस पेज के चयन चरणों में बताया गया है।'],
    ['RRB Group D Level-1 के लिए कौन आवेदन कर सकता है?', 'इस पेज के सिलेबस डेटा के अनुसार योग्यता 10वीं पास, या ITI (NCVT/SCVT), या NCVT द्वारा दिया गया National Apprenticeship Certificate (NAC) है। पदवार योग्यता हमेशा नवीनतम आधिकारिक अधिसूचना में ज़रूर जाँचें।'],
    ['क्या Group D मॉक टेस्ट हिंदी और English दोनों में हैं?', 'हाँ। RailwayPrep पर Group D मॉक टेस्ट और पिछले वर्षों के प्रश्न द्विभाषी हैं, आप हिंदी या English में अभ्यास कर सकते हैं और हल करते समय भाषा बदल भी सकते हैं।'],
  ],
};

EXAM_LANDING_STATIC['hi/rrb-rpf'] = {
  ...EXAM_LANDING_STATIC['rrb-rpf'], lang: 'hi',
  heading: 'RPF SI और Constable — CBT पैटर्न, सिलेबस और अभ्यास',
  mockLinks: [
    { href: '/mock-tests?exam=ntpc-grad', label: 'NTPC प्रैक्टिस सेट (सामान्य जागरूकता + अंकगणित + रीज़निंग)' },
    { href: '/mock-tests?exam=groupd', label: 'Group D प्रैक्टिस सेट' },
  ],
  practiceNote: 'RailwayPrep पर अभी RPF का अलग मॉक-टेस्ट ट्रैक नहीं है, इसलिए हम अन्य परीक्षाओं के पेपर को RPF टेस्ट नहीं कहेंगे। नीचे के प्रैक्टिस सेट RPF CBT के तीनों विषयों — सामान्य जागरूकता (परीक्षा में 50 प्रश्न), अंकगणित (35) और सामान्य बुद्धिमत्ता व रीज़निंग (35) — के पिछले वर्षों के प्रश्नों से बने हैं। हर सेट PYQ Explorer को उसी विषय या टॉपिक पर पहले से फ़िल्टर करके खोलता है, जहाँ आप फ़िल्टर किए गए प्रश्नों से 10/15/25/50 प्रश्नों का समयबद्ध CBT क्विज़ शुरू कर सकते हैं।',
  practiceLinks: [
    { href: '/pyq/indian-polity', label: 'भारतीय राजव्यवस्था PYQ (सामान्य जागरूकता)' },
    { href: '/pyq/awards-sports-books', label: 'पुरस्कार, खेल व पुस्तकें PYQ' },
    { href: '/pyq/analogy-classification', label: 'सादृश्यता व वर्गीकरण PYQ (रीज़निंग)' },
    { href: '/hi/current-affairs', label: 'करंट अफेयर्स व GK कैप्सूल' },
    { href: '/notes/general-awareness', label: 'सामान्य जागरूकता नोट्स' },
  ],
  guide: { href: '/guides/rrb-group-d-level1-rpf-guide', label: 'Group D Level-1 और RPF गाइड' },
  answerKey: { href: '/tools/rrb-answer-key-calculator', label: 'आंसर की स्कोर चेकर' },
  otherExam: { href: '/hi/rrb-group-d', label: 'RRB Group D (Level-1)' },
  stagesHi: [
    ['CBT (कंप्यूटर आधारित परीक्षा)', '120 प्रश्न / 90 मिनट। शारीरिक चरण (PET/PMT) के लिए अभ्यर्थी चुने जाते हैं।'],
    ['PMT (शारीरिक माप परीक्षण)', 'ऊँचाई और छाती का माप निर्धारित मानक के अनुसार जाँचा जाता है।'],
    ['PET (शारीरिक दक्षता परीक्षण)', 'दौड़, ऊँची कूद और लंबी कूद जैसे शारीरिक परीक्षण होते हैं।'],
    ['दस्तावेज़ सत्यापन (DV)', 'मेरिट के अनुसार दस्तावेज़ों की जाँच होती है।'],
    ['चिकित्सा परीक्षा (Medical)', 'B-1 मेडिकल मानक पर जाँच होती है।'],
  ],
  faqs: [
    ['RPF CBT का परीक्षा पैटर्न क्या है?', 'RPF CBT में 90 मिनट में 120 प्रश्न होते हैं: सामान्य जागरूकता 50, अंकगणित 35 और सामान्य बुद्धिमत्ता व रीज़निंग 35। हर सही उत्तर पर +1 अंक और हर गलत उत्तर पर 0.33 अंक कटता है।'],
    ['RPF CBT के बाद क्या होता है?', 'चुने गए अभ्यर्थी शारीरिक माप (PMT) और शारीरिक दक्षता परीक्षण (PET) से गुज़रते हैं, इसके बाद दस्तावेज़ सत्यापन और मेडिकल परीक्षा होती है, जैसा इस पेज के चयन चरणों में बताया गया है।'],
    ['RPF के प्रश्न हिंदी और English में कहाँ अभ्यास करें?', 'RailwayPrep पर पिछले वर्षों का प्रश्न बैंक और प्रैक्टिस सेट द्विभाषी हैं, आप सामान्य जागरूकता, अंकगणित और रीज़निंग का अभ्यास हिंदी या English में कर सकते हैं।'],
  ],
};
EXAM_LANDING_STATIC['hi/rrb-technician'] = {
  ...EXAM_LANDING_STATIC['rrb-technician'], lang: 'hi',
  heading: 'RRB Technician Grade I और III — CBT पैटर्न, सिलेबस और मॉक टेस्ट',
  mockLinks: [{ href: '/mock-tests?exam=tech3', label: 'Technician मॉक टेस्ट' }],
  guide: { href: '/guides/rrb-technician-je-exam-guide', label: 'Technician और JE परीक्षा गाइड' },
  answerKey: { href: '/tools/rrb-technician-je-answer-key-calculator', label: 'Technician और JE आंसर की स्कोर चेकर' },
  cutoff: { href: '/rrb-technician-cutoff', label: 'Technician अपेक्षित कटऑफ बेंचमार्क' },
  otherExam: { href: '/hi/rrb-je', label: 'RRB JE (Junior Engineer)' },
  stagesHi: [
    ['CBT (एकल चरण)', '100 प्रश्न / 90 मिनट का एकल CBT; यही स्कोर मेरिट तय करता है।'],
    ['दस्तावेज़ सत्यापन (DV)', 'मेरिट के अनुसार दस्तावेज़ों की जाँच होती है।'],
    ['चिकित्सा परीक्षा (Medical)', 'पद के अनुसार निर्धारित मेडिकल मानक पर जाँच होती है।'],
  ],
  faqs: [
    ['RRB Technician Grade-III CBT का पैटर्न क्या है?', 'Grade-III में 90 मिनट में 100 प्रश्नों का एकल CBT होता है, जिसमें सामान्य विज्ञान का वेटेज सबसे ज़्यादा (40 प्रश्न) है, साथ में गणित, रीज़निंग और सामान्य जागरूकता भी होते हैं। हर सही उत्तर पर +1 अंक और हर गलत उत्तर पर 0.33 अंक कटता है।'],
    ['Technician Grade-I Signal कैसे अलग है?', 'Grade-I Signal में भी 90 मिनट में 100 प्रश्नों का एकल CBT होता है, लेकिन पेपर में गणित, रीज़निंग और सामान्य जागरूकता के साथ बेसिक साइंस व इंजीनियरिंग और कंप्यूटर व एप्लिकेशन की मूल बातें भी शामिल हैं, जैसा इस पेज की पैटर्न तालिका में दिखाया गया है।'],
    ['Technician CBT के बाद क्या होता है?', 'CBT का स्कोर ही मेरिट तय करता है; चुने गए अभ्यर्थी फिर दस्तावेज़ सत्यापन और मेडिकल परीक्षा पूरी करते हैं, जैसा इस पेज के चयन चरणों में बताया गया है।'],
    ['क्या Technician मॉक टेस्ट हिंदी और English दोनों में हैं?', 'हाँ। RailwayPrep पर Technician मॉक टेस्ट और पिछले वर्षों के प्रश्न द्विभाषी हैं, आप हिंदी या English में अभ्यास कर सकते हैं और हल करते समय भाषा बदल भी सकते हैं।'],
  ],
};
EXAM_LANDING_STATIC['hi/rrb-je'] = {
  ...EXAM_LANDING_STATIC['rrb-je'], lang: 'hi',
  heading: 'RRB JE (Junior Engineer) — CBT-1 और CBT-2 पैटर्न, सिलेबस और अभ्यास',
  mockLinks: [
    { href: '/mock-tests?exam=tech3', label: 'Technician प्रैक्टिस सेट (विज्ञान + गणित)' },
    { href: '/mock-tests?exam=alp', label: 'ALP प्रैक्टिस सेट' },
  ],
  practiceNote: 'RailwayPrep पर अभी JE का अलग मॉक-टेस्ट ट्रैक नहीं है, इसलिए हम अन्य परीक्षाओं के पेपर को JE टेस्ट नहीं कहेंगे। नीचे के प्रैक्टिस सेट JE CBT-1 के चारों विषयों — गणित (परीक्षा में 30 प्रश्न), सामान्य विज्ञान (30), सामान्य बुद्धिमत्ता व रीज़निंग (25) और सामान्य जागरूकता (15) — के पिछले वर्षों के प्रश्नों से बने हैं। हर सेट PYQ Explorer को उसी विषय या टॉपिक पर पहले से फ़िल्टर करके खोलता है, जहाँ आप फ़िल्टर किए गए प्रश्नों से 10/15/25/50 प्रश्नों का समयबद्ध CBT क्विज़ शुरू कर सकते हैं। CBT-2 की तकनीकी योग्यता के लिए यहाँ अभी PYQ बैंक नहीं है, इसलिए अपनी मुख्य इंजीनियरिंग शाखा का अभ्यास ऊपर दिए सिलेबस सारांश से करें।',
  practiceLinks: [
    { href: '/notes/maths', label: 'गणित नोट्स व फ़ॉर्मूला शीट' },
    { href: '/notes/science', label: 'विज्ञान नोट्स (भौतिकी, रसायन, जीव विज्ञान)' },
    { href: '/pyq/trigonometry', label: 'त्रिकोणमिति PYQ' },
    { href: '/pyq/number-system', label: 'संख्या पद्धति PYQ' },
    { href: '/pyq/science-tech-computers', label: 'विज्ञान, तकनीक व कंप्यूटर PYQ' },
    { href: '/hi/rrb-technician', label: 'RRB Technician पैटर्न व मॉक टेस्ट' },
  ],
  guide: { href: '/guides/rrb-technician-je-exam-guide', label: 'Technician और JE परीक्षा गाइड' },
  answerKey: { href: '/tools/rrb-technician-je-answer-key-calculator', label: 'Technician और JE आंसर की स्कोर चेकर' },
  otherExam: { href: '/hi/rrb-technician', label: 'RRB Technician Grade I और III' },
  stagesHi: [
    ['1st Stage CBT (स्क्रीनिंग)', '100 प्रश्न / 90 मिनट: गणित 30, सामान्य विज्ञान 30, रीज़निंग 25 और सामान्य जागरूकता 15।'],
    ['2nd Stage CBT (मेरिट निर्णायक)', '150 प्रश्न / 120 मिनट, जिसमें आपकी मुख्य इंजीनियरिंग शाखा से तकनीकी योग्यता के 100 प्रश्न होते हैं।'],
    ['दस्तावेज़ सत्यापन (DV)', 'मेरिट के अनुसार दस्तावेज़ों की जाँच होती है।'],
    ['चिकित्सा परीक्षा (Medical)', 'पद के अनुसार निर्धारित मेडिकल मानक पर जाँच होती है।'],
  ],
  faqs: [
    ['RRB JE CBT-1 का परीक्षा पैटर्न क्या है?', 'CBT-1, 90 मिनट में 100 प्रश्नों का स्क्रीनिंग टेस्ट है: गणित 30, सामान्य विज्ञान 30, सामान्य बुद्धिमत्ता व रीज़निंग 25 और सामान्य जागरूकता 15। हर सही उत्तर पर +1 अंक और हर गलत उत्तर पर 0.33 अंक कटता है।'],
    ['RRB JE CBT-2 का पैटर्न क्या है?', 'CBT-2 में 120 मिनट में 150 प्रश्न होते हैं, जिनमें आपकी मुख्य इंजीनियरिंग शाखा से तकनीकी योग्यता के 100 प्रश्न सबसे ज़्यादा होते हैं, साथ में सामान्य जागरूकता, भौतिकी व रसायन, कंप्यूटर की मूल बातें और पर्यावरण व प्रदूषण नियंत्रण भी होते हैं। इस पेज की पैटर्न तालिका के अनुसार वर्चुअल कैलकुलेटर उपलब्ध रहता है।'],
    ['RRB JE के लिए कौन आवेदन कर सकता है?', 'इस पेज के सिलेबस डेटा के अनुसार योग्यता इंजीनियरिंग में तीन वर्षीय डिप्लोमा या संबंधित इंजीनियरिंग शाखा में स्नातक डिग्री है। पदवार योग्यता हमेशा नवीनतम आधिकारिक अधिसूचना में ज़रूर जाँचें।'],
  ],
};

// Cutoff benchmark pages: tracks + FAQs mirror CutoffPageView.jsx verbatim so
// the static body, FAQPage JSON-LD and SPA all show identical content.
const CUTOFF_STATIC_PAGES = {
  'rrb-ntpc-cutoff': {
    crumb: 'RRB NTPC', examHref: '/rrb-ntpc',
    tracks: [
      { label: 'NTPC Graduate CBT-1 (100 marks)', test: { exam: 'RRB NTPC Graduate', examYear: 'ntpc-grad-2025', maxMarks: 100 } },
      { label: 'NTPC UG (12th) CBT-1 (100 marks)', test: { exam: 'RRB NTPC', maxMarks: 100 } },
    ],
    faqs: [
      ['Are these the official RRB NTPC cutoffs?', 'No. These are expected safe-score benchmarks calibrated for preparation targets. The official category-wise cutoff for your zone is published by your RRB along with the CBT-1 result and scorecard.'],
      ['Why does the benchmark differ by zone?', 'Competition and vacancy counts differ across RRB zones, so the score needed for CBT-2 shortlisting is usually higher in high-competition zones such as Prayagraj and Chandigarh than in lower-competition zones.'],
      ['How should I use these numbers?', 'Treat the benchmark for your category and zone as a minimum target in full mock tests, and aim a few marks above it to allow for shift difficulty and normalization.'],
    ],
  },
  'rrb-alp-cutoff': {
    crumb: 'RRB ALP', examHref: '/rrb-alp',
    tracks: [
      { label: 'ALP CBT-1 (75 marks)', test: { title: 'RRB ALP CBT-1', maxMarks: 75 } },
      { label: 'ALP CBT-2 Part A (100 marks)', test: { stage: 'CBT-2', examYear: 'alp-2025-cbt2', maxMarks: 100 } },
    ],
    faqs: [
      ['Are these the official RRB ALP cutoffs?', 'No. These are expected safe-score benchmarks calibrated for preparation targets. The official category-wise cutoff for your zone is published by your RRB along with the result.'],
      ['What is the qualifying mark for ALP CBT-2 Part B?', 'Part B is a qualifying trade test: you must score at least 35% (26.25 out of 75) regardless of category or zone. Part B marks are not added to the merit score.'],
      ['How should I use these numbers?', 'Treat the benchmark for your category and zone as a minimum target in full mock tests, and aim a few marks above it to allow for shift difficulty and normalization.'],
    ],
  },
  'rrb-group-d-cutoff': {
    crumb: 'RRB Group D', examHref: '/rrb-group-d',
    tracks: [
      { label: 'Group D Level-1 CBT (100 marks)', test: { exam: 'Group D', examYear: 'groupd-2025', maxMarks: 100 } },
    ],
    faqs: [
      ['Are these the official RRB Group D cutoffs?', 'No. These are expected safe-score benchmarks calibrated for preparation targets. The official category-wise cutoff for your zone is published by your RRB along with the CBT result.'],
      ['Why does the benchmark differ by zone?', 'Competition and vacancy counts differ across RRB zones, so the score needed for PET shortlisting is usually higher in high-competition zones such as Prayagraj and Chandigarh than in lower-competition zones.'],
      ['How should I use these numbers?', 'Treat the benchmark for your category and zone as a minimum target in full mock tests, and aim a few marks above it to allow for shift difficulty and normalization.'],
    ],
  },
  'rrb-technician-cutoff': {
    crumb: 'RRB Technician', examHref: '/rrb-technician',
    tracks: [
      { label: 'Technician Grade-III CBT (100 marks)', test: { exam: 'Technician', examYear: 'tech3-2024', maxMarks: 100 } },
    ],
    faqs: [
      ['Are these the official RRB Technician cutoffs?', 'No. These are expected safe-score benchmarks calibrated for preparation targets. The official category-wise cutoff for your zone is published by your RRB along with the CBT result.'],
      ['Why does the benchmark differ by zone?', 'Competition and vacancy counts differ across RRB zones, so the merit score is usually higher in high-competition zones such as Prayagraj and Chandigarh than in lower-competition zones.'],
      ['How should I use these numbers?', 'Treat the benchmark for your category and zone as a minimum target in full mock tests, and aim a few marks above it to allow for shift difficulty and normalization.'],
    ],
  },
};

// Zone FAQs mirror buildZoneFaqs in RrbZonePageView.jsx verbatim.
function buildZoneStaticFaqs(zone, alpUr, groupDUr) {
  return [
    [`What is the official website of ${zone.name} (${zone.code})?`,
     `The official website of ${zone.name} is ${zone.officialUrl}, serving ${zone.railwayZone} (${zone.states}). Check it for the latest notification, admit card, result and document verification updates for this zone.`],
    [`Which railway exams are recruited through ${zone.name}?`,
     `Railway Recruitment Boards such as ${zone.name} recruit for exams including RRB NTPC, RRB ALP (Assistant Loco Pilot), RRB Group D Level-1 and RRB Technician. Always confirm the posts, eligibility and dates in the latest official notification on the zone website above.`],
    [`Where can I practise for ${zone.name} exams?`,
     'On RailwayPrep you can attempt bilingual (Hindi + English) NTPC, ALP and Group D mock tests, topic-wise previous-year questions and the free daily quiz linked on this page.'],
    [`What is the expected safe cutoff for ${zone.name} in RRB ALP and Group D?`,
     `${zone.name} falls in the ${zone.competition} competition tier. The expected UR safe-score benchmark on this page is about ${alpUr}/75 for ALP CBT-1 and about ${groupDUr}/100 for Group D Level-1. These are estimates for setting a preparation target, not official cutoffs; the official cutoff is published by ${zone.name} along with the result.`],
  ];
}

function cleanReadableText(raw = '') {
  return cleanMathMarkupToReadable(String(raw || ''))
    .replace(/\*\*/g, '')
    .replace(/`/g, '')
    .trim();
}

function escapeHtml(str = '') {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

// ---- Answer-key checker SEO content, per board/exam (no RRB template leakage) ----
const CHECKER_BOARD_BY_PREFIX = [
  ['tools/rrb-', 'rrb'],
  ['tools/ssc-', 'ssc'],
];
function checkerBoardOf(routeKey = '') {
  for (const [prefix, board] of CHECKER_BOARD_BY_PREFIX) {
    if (routeKey.startsWith(prefix)) return board;
  }
  const more = Object.values(MORE_EXAMS).find((e) => e.route === `/${routeKey}`);
  return more ? more.board : 'other';
}
function fmtMark(n) {
  return Number.isInteger(n) ? String(n) : String(+Number(n).toFixed(2));
}
function sscStageList(exam) {
  if (exam.stages) return Object.values(exam.stages);
  return [{ stageLabel: exam.stageLabel || 'Computer Based Examination (CBE)', totalQuestions: exam.totalQuestions, meritMaxMarks: exam.meritMaxMarks, sections: exam.sections || [] }];
}
function sscMarkingRows(exam) {
  return sscStageList(exam).map((stage) => {
    const parts = (stage.sections || []).map((s) =>
      `${s.name}: ${s.questions} questions, +${fmtMark(s.positive)} / ${s.negative ? `-${fmtMark(s.negative)}` : 'no negative marking'}${s.merit === false ? ' (qualifying only)' : ''}`);
    return [stage.stageLabel, `${stage.totalQuestions} questions`, parts.join('; ') || 'See the official SSC notice for the section pattern.'];
  });
}
const SSC_FIELD_LABELS = {
  state: 'State/UT of domicile', area: 'area (General / Border / Naxal-affected)', gender: 'gender',
  category: 'category', ncc: 'NCC certificate (if any)', ageGroup: 'age group',
  postGroup: 'post list / post group',
};
function checkerSeoContent(route) {
  const routeKey = route.routeKey;
  const board = checkerBoardOf(routeKey);
  if (board === 'ssc') {
    const exam = Object.values(SSC_EXAMS).find((e) => e.route === route.path);
    if (!exam) return null;
    const fields = (exam.fields || ['category']).map((f) => SSC_FIELD_LABELS[f] || f).join(', ');
    const extraNotes = [];
    if (exam.id === 'ssc-gd') {
      extraNotes.push('NCC bonus marks are added to the normalised score: NCC "C" certificate 8 marks (5% of 160), "B" certificate 4.8 marks (3%) and "A" certificate 3.2 marks (2%). Select your NCC certificate in the checker so the bonus is included.');
      extraNotes.push('The SSC GD cutoff is decided State/UT-wise, separately for area (General / Border / Naxal-affected), gender and category. There is no All-India cutoff, except for SSF posts, which are filled on an All-India basis.');
    }
    if (exam.id === 'ssc-mts') {
      extraNotes.push('Only Session-II marks (General Awareness and English, out of 150) count for merit. Session-I (Numerical Ability and Reasoning, +3 with no negative marking) is qualifying only, and both sessions must be qualified separately.');
      extraNotes.push('The SSC MTS cutoff is decided State/UT-wise, category-wise and age-group-wise on Session-II marks. For Havaldar posts the cutoff is CCA-wise and category-wise. There is no All-India cutoff.');
    }
    const howto = [
      `Log in to your SSC account at ssc.gov.in during the answer-key / response-sheet window and open the ${exam.label} response sheet. SSC does not publish a public response-sheet link, so there is no link to paste here.`,
      'Save the response-sheet page from your browser (Chrome menu → Download / Save page) as an .HTML file, or copy the full page content.',
      `Upload the saved .HTML file in the checker above, or paste the copied response-sheet content. Select the exam and stage first, then your ${fields} — the response sheet itself does not contain these details.`,
      'View your raw score with the exact marking below, section-wise marks, qualifying status, live rank among students who have checked here, and the expected cutoff estimate for your slice.',
    ];
    const normalisation = 'SSC normalises multi-shift scores by the equipercentile method (in use since June 2025): your percentile within your own shift is mapped across shifts. The exact normalised score can only be calculated by SSC across all candidates, so any normalised figure shown here is a clearly labelled estimate based on students who have checked on RailwayPrep, never the official SSC score.';
    const objection = `Objections to the tentative answer key are accepted online only, through your SSC login at ssc.gov.in, during the notified challenge window, at a fee of ₹50 per question. Keep your question ID and supporting evidence ready before the window closes.`;
    return {
      board, examLabel: exam.label, howto,
      markingRows: sscMarkingRows(exam),
      cutoffBasis: exam.cutoffBasis, cutoffNote: exam.cutoffNote, extraNotes,
      normalisation, objection,
      faqs: [
        [`How do I check my ${exam.label} answer key score?`, `Log in at ssc.gov.in during the response-sheet window, save your ${exam.label} response-sheet page as an .HTML file (or copy its content), then upload or paste it in the checker above and select the exam, stage and your ${fields}. Your score, qualifying status and live rank are calculated instantly. There is no public response-sheet link for SSC exams.`],
        [`What is the marking scheme for ${exam.label}?`, sscMarkingRows(exam).map((r) => `${r[0]} — ${r[2]}.`).join(' ')],
        [`How is the ${exam.label} cutoff decided?`, `${exam.cutoffNote} Cutoff basis: ${exam.cutoffBasis}.`],
        [`Is the normalised score shown here official?`, normalisation],
        [`How do I raise an objection to the ${exam.label} answer key?`, objection],
      ],
    };
  }
  if (board !== 'rrb') {
    const exam = Object.values(MORE_EXAMS).find((e) => e.route === route.path);
    if (!exam) return null;
    const markingRows = exam.stages.map((stage) => [
      stage.label,
      `${stage.sections.reduce((a, s) => a + s.questions, 0)} questions`,
      stage.sections.map((s) => `${s.name}: ${s.questions} questions, +${fmtMark(s.marksPerQ)} / ${s.negativePerWrong ? `-${fmtMark(s.negativePerWrong)}` : 'no negative marking'}${s.merit === false ? ' (qualifying only)' : ''}`).join('; '),
    ]);
    const howto = exam.estimator
      ? [
          `${exam.label} does not publish an answer key before the result, so there is no response sheet to upload. This is an unofficial attempts-based estimator.`,
          'Select the exam and stage above, then enter your attempts and expected accuracy section by section.',
          'View your estimated score, sectional qualifying status and live rank among students who have estimated here. Treat the figure as an estimate only; the official score is published with the result.',
        ]
      : [
          `Download the official ${exam.label} provisional answer key / response sheet from the conducting body website and match it with your question booklet set or saved responses.`,
          'Select the exam and stage above, then enter your correct and wrong answer counts section by section from the official key.',
          'View your score with the exact marking below, qualifying status, live rank among students who have checked here, and the expected cutoff estimate for your category slice.',
        ];
    return {
      board, examLabel: exam.label, howto, markingRows,
      cutoffBasis: exam.stages.map((s) => `${s.label}: ${s.cutoffBasis}`).join('; '),
      cutoffNote: exam.cutoffNote, extraNotes: exam.stages.map((s) => s.note).filter(Boolean),
      normalisation: exam.estimator
        ? 'Official scores are normalised by the conducting body across shifts; the exact normalised score cannot be calculated from one candidate\u2019s attempts. Any figure shown here is a clearly labelled unofficial estimate.'
        : 'Where the conducting body normalises scores across shifts, the exact normalised score can only be calculated by that body across all candidates. Any normalised or cutoff figure shown here is a clearly labelled estimate based on students who have checked on RailwayPrep.',
      objection: exam.objection,
      faqs: [
        [`How do I check my ${exam.label} score?`, howto.join(' ')],
        [`What is the marking scheme for ${exam.label}?`, markingRows.map((r) => `${r[0]} — ${r[2]}.`).join(' ')],
        [`How is the ${exam.label} cutoff decided?`, exam.cutoffNote],
        [`How do I raise an objection for ${exam.label}?`, exam.objection],
      ],
    };
  }
  return null;
}
function relatedCheckerLinksHtml(route) {
  const board = checkerBoardOf(route.routeKey);
  const answerKeyTools = TOOL_SUBROUTES.filter((t) => t.subTab === 'answer-key' && t.routeKey !== route.routeKey);
  const sameBoard = answerKeyTools.filter((t) => checkerBoardOf(t.routeKey) === board);
  const otherBoards = answerKeyTools.filter((t) => checkerBoardOf(t.routeKey) !== board);
  const otherTools = TOOL_SUBROUTES.filter((t) => t.subTab !== 'answer-key');
  const item = (t) => `<li><a href="${escapeHtml(t.path)}" style="color:#5eead4;">${escapeHtml(t.title.replace(' | RailwayPrep PRO', '').replace(' | RailwayPrep', ''))}</a> — ${escapeHtml(t.description)}</li>`;
  return `
      <section style="margin-top:24px;">
        <h2>${board === 'rrb' ? 'All Free Railway Aspirant Tools on RailwayPrep PRO' : 'Related Answer Key Checkers &amp; Free Tools'}</h2>
        <ul>
          ${[...sameBoard, ...otherBoards, ...otherTools].map(item).join('\n')}
        </ul>
      </section>`;
}

function buildStructuredData(route, meta, extra = {}) {
  const fullUrl = route.path === '/' ? `${SITE_ORIGIN}/` : `${SITE_ORIGIN}${route.path}`;
  const schemas = [
    {
      '@context': 'https://schema.org',
      '@type': 'EducationalOrganization',
      name: meta.brandName,
      alternateName: ['RailwayPrep', 'railwayprep.com', 'Railway Prep', 'RailwayPrep PRO'],
      url: SITE_ORIGIN,
      logo: `${SITE_ORIGIN}/logo.jpg`,
      email: meta.supportEmail,
      sameAs: [meta.telegramChannelUrl, meta.telegramGroupUrl],
    },
    {
      '@context': 'https://schema.org',
      '@type': 'WebSite',
      name: 'RailwayPrep',
      alternateName: ['RailwayPrep PRO', 'railwayprep.com', 'Railway Prep'],
      url: SITE_ORIGIN,
      potentialAction: {
        '@type': 'SearchAction',
        target: `${SITE_ORIGIN}/pyq-explorer?q={search_term_string}`,
        'query-input': 'required name=search_term_string',
      },
    },
    {
      '@context': 'https://schema.org',
      '@type': 'WebPage',
      name: route.title,
      description: route.description,
      url: fullUrl,
      inLanguage: route.lang === 'hi' ? 'hi-IN' : 'en-IN',
    },
  ];

  if (route.routeKey === 'pricing' || route.routeKey === 'home') {
    schemas.push({
      '@context': 'https://schema.org',
      '@type': 'WebApplication',
      name: 'RailwayPrep PRO CBT Simulator & Pass Pro',
      applicationCategory: 'EducationalApplication',
      operatingSystem: 'Web, Android, iOS',
      url: SITE_ORIGIN,
      description:
        'Unlimited access to 2,410+ bilingual RRB ALP, NTPC, Group D, Technician & ITI Trade CBT mock tests, 21,483+ solved PYQs, 26 NCERT interactive science labs, and solved PDF exports.',
      offers: {
        '@type': 'Offer',
        priceCurrency: 'INR',
        price: String(meta.passProPrice),
        url: `${SITE_ORIGIN}/pricing`,
      },
    });
  }

  if (route.routeKey === 'home') {
    schemas.push({
      '@context': 'https://schema.org',
      '@type': 'FAQPage',
      mainEntity: [
        {
          '@type': 'Question',
          name: 'Are Shift-1 CBT mock tests and NCERT science notes free on RailwayPrep PRO?',
          acceptedAnswer: {
            '@type': 'Answer',
            text: 'Yes. Shift-1 of every RRB exam series (ALP, NTPC Grad/UG, Group D, Technician Grade III) and all NCERT Class 9 and 10 bilingual text notes remain completely free without login.',
          },
        },
        {
          '@type': 'Question',
          name: 'How are Shifts 2 and 3 and all 2,410+ mock tests unlocked?',
          acceptedAnswer: {
            '@type': 'Answer',
            text: `Signing into a free student account immediately unlocks Shifts 2 and 3 across exams. Full access to all 2,410+ mocks, 15 ITI trade papers, and offline PDF sheets is available via Pass Pro (₹${meta.passProPrice}/year) or by inviting 4 verified friends for 90 days free.`,
          },
        },
        {
          '@type': 'Question',
          name: 'Are mock tests and 21,483+ PYQ solutions bilingual in Hindi and English?',
          acceptedAnswer: {
            '@type': 'Answer',
            text: 'Yes. Both the CBT exam simulator and the topic-wise PYQ Bank provide full Hindi and English toggle support with step-by-step explanations.',
          },
        },
      ],
    });
  }

  if (route.routeKey === 'live-tests') {
    schemas.push(buildFaqPageSchema(LIVE_TEST_FAQS));
    schemas.push(buildBreadcrumbListSchema([
      { name: 'Home', path: '/' },
      { name: 'Live Tests', path: '/live-tests' },
    ]));
  }

  if (route.routeKey === 'tools/rrb-ntpc-post-preference-generator') {
    schemas.push(buildFaqPageSchema([
      {
        q: 'What is the best RRB NTPC post preference order?',
        a: 'There is no single best order for everyone. It depends on your priorities: higher pay level, growth, work-life balance, selection chance from vacancies, desk or field work, and your medical standard. This free generator ranks Graduate (CEN 06/2026) and Undergraduate (CEN 07/2026) posts from the priorities you choose and explains every position.',
      },
      {
        q: 'Which NTPC Graduate post has the highest salary and which has the most vacancies?',
        a: 'Chief Commercial cum Ticket Supervisor is Pay Level 6 with initial pay of ₹35,400 and 127 vacancies. Goods Train Manager is Pay Level 5 with initial pay of ₹29,200 and 2,750 vacancies, the largest share of the 3,548 Graduate posts under CEN 06/2026.',
      },
      {
        q: 'Is Station Master included in the NTPC Graduate preference list?',
        a: 'No. In this cycle Station Master is a separate recruitment under CEN 08/2026 with its own CBT and CBAT aptitude test, so it is not part of the NTPC Graduate CEN 06/2026 post list.',
      },
      {
        q: 'Does medical standard affect NTPC post preference?',
        a: 'Yes. Goods Train Manager needs the A2 standard (6/9 vision without glasses) and Trains Clerk needs A3; Lasik or refractive surgery makes a candidate ineligible for A2/A3 posts. Always confirm medical and typing eligibility in the official CEN notification before locking preferences.',
      },
    ]));
    schemas.push(buildBreadcrumbListSchema([
      { name: 'Home', path: '/' },
      { name: 'Free Tools', path: '/tools' },
      { name: 'NTPC Post Preference Generator', path: '/tools/rrb-ntpc-post-preference-generator' },
    ]));
  }

  if (route.routeKey === 'pricing') {
    schemas.push({
      '@context': 'https://schema.org',
      '@type': 'FAQPage',
      mainEntity: [
        {
          '@type': 'Question',
          name: 'What is the price and validity of RailwayPrep Pass Pro?',
          acceptedAnswer: {
            '@type': 'Answer',
            text: `Pass Pro costs ₹${meta.passProPrice} INR one-time for ${meta.passProValidityDays} days (1 full year) with zero auto-recurring charges.`,
          },
        },
        {
          '@type': 'Question',
          name: 'How is digital access delivered after payment?',
          acceptedAnswer: {
            '@type': 'Answer',
            text: 'All products are 100% digital. Pass Pro unlocks on your registered portal account immediately upon payment confirmation (within seconds to 15 minutes).',
          },
        },
        {
          '@type': 'Question',
          name: 'What is the refund timeline for failed or duplicate transactions?',
          acceptedAnswer: {
            '@type': 'Answer',
            text: 'Verified duplicate or unactivated failed debits receive a 100% refund within 5 to 7 business days.',
          },
        },
      ],
    });
  }

  const examInfoPage = getExamInfoPage(route.routeKey);
  if (examInfoPage) {
    const { exam, label } = examInfoPage;
    schemas.push(buildFaqPageSchema([
      {
        q: `Where is the official ${exam.name} ${label.toLowerCase()} update published?`,
        a: `Official ${exam.name} ${label.toLowerCase()} updates are published on the Railway Recruitment Board websites. This page summarises the information from official notifications and links to the official RRB portals; always verify dates and eligibility there before applying.`,
      },
      {
        q: `Can I practise for ${exam.name} for free?`,
        a: `Yes. RailwayPrep offers free bilingual (Hindi + English) ${exam.name} practice through mock tests, previous-year questions and a daily quiz. A free mock test can be started without login.`,
      },
    ]));
    schemas.push(buildBreadcrumbListSchema([
      { name: 'Home', path: '/' },
      { name: exam.name, path: `/${exam.landingRoute}` },
      { name: label, path: route.path },
    ]));
  }

  const pyqPaper = getPyqPaper(route.routeKey);
  if (pyqPaper) {
    schemas.push(buildFaqPageSchema([
      {
        q: `How many questions are in the ${pyqPaper.title}?`,
        a: `This paper has ${pyqPaper.totalQuestions} questions to be attempted in ${pyqPaper.durationMinutes} minutes (${pyqPaper.sectionSummary}).`,
      },
      {
        q: 'Can I attempt this previous-year paper as a timed test?',
        a: 'Yes. After reading the free preview with answers on this page, you can attempt the full paper as a timed bilingual mock test on RailwayPrep.',
      },
    ]));
    schemas.push(buildBreadcrumbListSchema([
      { name: 'Home', path: '/' },
      { name: 'PYQ Explorer', path: '/pyq-explorer' },
      { name: pyqPaper.title, path: route.path },
    ]));
  }

  const ntpcPost = getNtpcPost(route.routeKey);
  if (ntpcPost) {
    schemas.push(buildFaqPageSchema(ntpcPost.faqs));
    schemas.push(buildBreadcrumbListSchema([
      { name: 'Home', path: '/' },
      { name: 'RRB NTPC', path: '/rrb-ntpc' },
      { name: ntpcPost.name, path: route.path },
    ]));
  }

  if (isExamLandingRoute(route.routeKey)) {
    const landing = EXAM_LANDING_STATIC[route.routeKey];
    const L = landing.lang === 'hi' ? HI_LABELS : EN_LABELS;
    schemas.push(buildFaqPageSchema(landing.faqs));
    schemas.push(
      buildBreadcrumbListSchema([
        { name: L.home, path: landing.lang === 'hi' ? '/hi' : '/' },
        { name: L.exams, path: '/syllabus' },
        { name: landing.crumb, path: route.path },
      ])
    );
  }

  if (isCutoffRoute(route.routeKey)) {
    const cp = CUTOFF_STATIC_PAGES[route.routeKey];
    if (cp) {
      schemas.push(buildFaqPageSchema(cp.faqs));
      schemas.push(
        buildBreadcrumbListSchema([
          { name: 'Home', path: '/' },
          { name: cp.crumb, path: cp.examHref },
          { name: 'Expected Cutoff', path: route.path },
        ])
      );
    }
  }

  if (isPyqTopicRoute(route.routeKey)) {
    const topic = getPyqTopicBySlug(extractPyqTopicSlug(route.routeKey));
    if (topic) {
      schemas.push(buildFaqPageSchema([
        {
          q: `How many ${topic.name} questions came in recent RRB papers?`,
          a: `In our analysis of ${PYQ_ANALYSED_SHIFTS} official RRB shift papers, ${topic.count.toLocaleString('en-IN')} questions were from ${topic.name} — an average of about ${topic.avgPerShift} questions per shift.`,
        },
        {
          q: `Which RRB exams ask ${topic.name} questions?`,
          a: `${topic.subject} is part of the CBT syllabus for RRB NTPC, ALP, Group D, Technician and RPF, so this topic is relevant across railway exams. Check your exam's pattern page for the exact subject weightage.`,
        },
        {
          q: 'Are the solutions available in Hindi and English?',
          a: 'Yes. Previous-year questions in the PYQ Explorer have Hindi and English toggle support with step-by-step solutions.',
        },
      ]));
      schemas.push(buildBreadcrumbListSchema([
        { name: 'Home', path: '/' },
        { name: 'PYQ Explorer', path: '/pyq-explorer' },
        { name: topic.name, path: topic.path },
      ]));
    }
  }

  if (route.routeKey === 'rrb') {
    schemas.push(
      buildBreadcrumbListSchema([
        { name: 'Home', path: '/' },
        { name: 'RRB Zones', path: '/rrb' },
      ])
    );
  }

  if (route.routeKey.startsWith('guides/')) {
    const g = getStudyGuideBySlug(extractGuideSlug(route.routeKey));
    if (g) {
      schemas.push({
        '@context': 'https://schema.org',
        '@type': 'Article',
        headline: g.title,
        description: g.description,
        mainEntityOfPage: fullUrl,
        author: { '@type': 'Organization', name: meta.brandName },
        publisher: {
          '@type': 'Organization',
          name: meta.brandName,
          logo: { '@type': 'ImageObject', url: `${SITE_ORIGIN}/logo.jpg` },
        },
      });
      schemas.push({
        '@context': 'https://schema.org',
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Home', item: `${SITE_ORIGIN}/` },
          { '@type': 'ListItem', position: 2, name: 'Study Guides', item: `${SITE_ORIGIN}/guides` },
          { '@type': 'ListItem', position: 3, name: g.title, item: fullUrl },
        ],
      });
    }
  }

  if (isStudyPlanRoute(route.routeKey)) {
    const plan = getStudyPlanBySlug(extractStudyPlanSlug(route.routeKey));
    if (plan) {
      const hi = route.routeKey.startsWith('hi/');
      schemas.push(buildFaqPageSchema(studyPlanFaqs(plan, hi ? 'hi' : 'en')));
      schemas.push(buildBreadcrumbListSchema([
        { name: hi ? 'होम' : 'Home', path: hi ? '/hi' : '/' },
        { name: plan.nameEn, path: hi ? `/hi/${plan.examRoute}` : plan.examHref },
        { name: hi ? '30-दिन अध्ययन योजना' : '30-Day Study Plan', path: route.path },
      ]));
    }
  }

  if (isNotesCategoryRoute(route.routeKey)) {
    const cat = getNotesCategoryBySlug(extractNotesCategorySlug(route.routeKey));
    if (cat) {
      schemas.push(buildFaqPageSchema(notesCategoryFaqs(cat)));
      schemas.push(buildBreadcrumbListSchema([
        { name: 'Home', path: '/' },
        { name: 'Notes', path: '/notes' },
        { name: `${cat.name} Notes`, path: cat.path },
      ]));
    }
  }

  if (route.routeKey.startsWith('notes/') && !isNotesCategoryRoute(route.routeKey)) {
    const noteMeta = getNcertSeoBySlug(extractNcertNoteSlug(route.routeKey));
    const chapterData = noteMeta ? extra.ncertDataMap?.get(noteMeta.chapterId) : null;
    if (noteMeta) {
      schemas.push({
        '@context': 'https://schema.org',
        '@type': 'LearningResource',
        name: noteMeta.title,
        description: noteMeta.description,
        educationalLevel: noteMeta.classLabel,
        learningResourceType: 'Revision Notes & Practice PYQs',
        inLanguage: ['en', 'hi'],
        url: fullUrl,
        provider: { '@type': 'Organization', name: meta.brandName, url: SITE_ORIGIN },
      });
      schemas.push({
        '@context': 'https://schema.org',
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Home', item: `${SITE_ORIGIN}/` },
          { '@type': 'ListItem', position: 2, name: 'NCERT Science Notes', item: `${SITE_ORIGIN}/notes` },
          { '@type': 'ListItem', position: 3, name: `${noteMeta.classLabel}: ${noteMeta.titleEn}`, item: fullUrl },
        ],
      });
      const samplePyqs = (chapterData?.pyqBank || chapterData?.pyqs || []).slice(0, 3);
      if (samplePyqs.length > 0) {
        schemas.push({
          '@context': 'https://schema.org',
          '@type': 'FAQPage',
          mainEntity: samplePyqs.map((q) => {
            const opts = pickLocalized(q.options, 'en');
            const correctOpt = Array.isArray(q.options?.en) ? q.options.en[q.correctIndex] : opts;
            const sol = cleanReadableText(pickLocalized(q.solution || q.explanation, 'en'));
            return {
              '@type': 'Question',
              name: cleanReadableText(pickLocalized(q.question, 'en')),
              acceptedAnswer: {
                '@type': 'Answer',
                text: `${correctOpt ? `Answer: ${cleanReadableText(correctOpt)}. ` : ''}${sol}`,
              },
            };
          }),
        });
      }
    }
  }

  if (route.routeKey.startsWith('rrb/')) {
    const zone = getRrbZoneSeoBySlug(extractRrbZoneSlug(route.routeKey));
    if (zone) {
      const alpBm = getCutoffBenchmark({ title: 'RRB ALP CBT-1', maxMarks: 75 }, zone.code);
      const groupDBm = getCutoffBenchmark({ title: 'RRB Group D Level-1', exam: 'Group D', maxMarks: 100 }, zone.code);
      schemas.push(
        buildBreadcrumbListSchema([
          { name: 'Home', path: '/' },
          { name: 'RRB Zones', path: '/rrb' },
          { name: `${zone.name} (${zone.code})`, path: route.path },
        ])
      );
      schemas.push(buildFaqPageSchema(buildZoneStaticFaqs(zone, alpBm.cutoffs.UR, groupDBm.cutoffs.UR)));
    }
  }

  if (route.routeKey === 'tools' || isToolRoute(route.routeKey)) {
    const subTab = extractToolSubTab(route.routeKey);
    const cleanTitle = route.title.replace(' | RailwayPrep PRO', '');
    schemas.push({
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Home', item: `${SITE_ORIGIN}/` },
        { '@type': 'ListItem', position: 2, name: 'Aspirant Tools', item: `${SITE_ORIGIN}/tools` },
        { '@type': 'ListItem', position: 3, name: cleanTitle, item: fullUrl },
      ],
    });
    schemas.push({
      '@context': 'https://schema.org',
      '@type': 'SoftwareApplication',
      name: cleanTitle,
      applicationCategory: 'EducationalApplication',
      operatingSystem: 'Web, Android, iOS',
      url: fullUrl,
      description: route.description,
      inLanguage: ['en', 'hi'],
      offers: {
        '@type': 'Offer',
        price: '0',
        priceCurrency: 'INR',
      },
    });

    if (subTab === 'answer-key') {
      const checkerContent = checkerSeoContent(route);
      if (checkerContent) {
        schemas.push(buildFaqPageSchema(checkerContent.faqs));
      } else schemas.push({
        '@context': 'https://schema.org',
        '@type': 'FAQPage',
        mainEntity: [
          {
            '@type': 'Question',
            name: 'How to check RRB Answer Key marks directly via Digialm URL?',
            acceptedAnswer: {
              '@type': 'Answer',
              text: 'Copy your official response sheet link from Chrome (rrb.digialm.com or cdn.digialm.com), paste it into RailwayPrep PRO Answer Key Checker, select Category, Horizontal Quota & RRB Zone, and click Calculate to view instant raw score, live shift rank, percentile and 21-zone expected cutoff.',
            },
          },
          {
            '@type': 'Question',
            name: 'What is the negative marking rule for RRB NTPC, ALP, Technician & Group D?',
            acceptedAnswer: {
              '@type': 'Answer',
              text: 'Each correct answer awards +1.00 mark, 1/3rd (-0.333) mark is deducted for each wrong answer, unattempted questions carry 0 penalty, and official dropped/bonus questions credit +1 mark.',
            },
          },
          {
            '@type': 'Question',
            name: 'Does RailwayPrep keep Roll Number and Candidate Name private?',
            acceptedAnswer: {
              '@type': 'Answer',
              text: 'Yes. Candidate Name, Roll Number, and Test Centre remain strictly inside your browser memory/localStorage and are never uploaded. Only anonymous aggregate shift scores are used for Live Shift Rank calculation.',
            },
          },
          {
            '@type': 'Question',
            name: 'Can I also inspect wrong Question IDs to raise RRB Objections?',
            acceptedAnswer: {
              '@type': 'Answer',
              text: 'Yes. After parsing your Answer Key, scroll to the Question Audit & Objection ID Tracker, filter by Wrong Only or Bonus, and copy exact Question IDs with one click.',
            },
          },
        ],
      });
    }
  }

  return schemas
    .map((obj) => `<script type="application/ld+json">${JSON.stringify(obj).replace(/</g, '\\u003c')}</script>`)
    .join('\n    ');
}

function renderHtmlTable(headers = [], rows = []) {
  if (!rows.length) return '';
  return `<div style="overflow-x:auto;margin:14px 0;"><table style="width:100%;border-collapse:collapse;border:1px solid #1e293b;font-size:13px;"><thead><tr style="background:#0f172a;color:#5eead4;">${headers
    .map((h) => `<th style="padding:8px 10px;border:1px solid #1e293b;text-align:left;">${escapeHtml(h)}</th>`)
    .join('')}</tr></thead><tbody>${rows
    .map(
      (r) =>
        `<tr>${r
          .map((c) => `<td style="padding:8px 10px;border:1px solid #1e293b;vertical-align:top;">${escapeHtml(String(c ?? ''))}</td>`)
          .join('')}</tr>`
    )
    .join('')}</tbody></table></div>`;
}

function renderGuideSectionsHtml(sections = []) {
  return sections
    .map(
      (sec) => `<section style="margin-top:22px;">
        <h2>${escapeHtml(sec.heading)}</h2>
        ${(sec.paragraphs || []).map((p) => `<p>${escapeHtml(p)}</p>`).join('\n')}
        ${sec.bullets?.length ? `<ul>${sec.bullets.map((b) => `<li>${escapeHtml(b)}</li>`).join('\n')}</ul>` : ''}
        ${sec.table ? renderHtmlTable(sec.table.headers, sec.table.rows) : ''}
        ${sec.callout ? `<p style="padding:10px 14px;background:#1e293b;border-left:4px solid #f59e0b;"><strong>Note:</strong> ${escapeHtml(sec.callout)}</p>` : ''}
      </section>`
    )
    .join('\n');
}

function buildStaticNavAndFooterHtml(meta) {
  const navLinks = [
    { href: '/', label: 'Home' },
    { href: '/mock-tests', label: 'Test Series' },
    { href: '/pyq-explorer', label: 'PYQ Bank' },
    { href: '/notes', label: 'NCERT Science Notes' },
    { href: '/guides', label: 'Study Guides' },
    { href: '/rrb', label: '21 RRB Zones' },
    { href: '/rrb-ntpc', label: 'RRB NTPC' },
    { href: '/rrb-alp', label: 'RRB ALP' },
    { href: '/rrb-group-d', label: 'RRB Group D' },
    { href: '/rrb-technician', label: 'RRB Technician' },
    { href: '/rrb-je', label: 'RRB JE' },
    { href: '/rrb-rpf', label: 'RPF SI & Constable' },
    { href: '/syllabus', label: 'Syllabus' },
    { href: '/daily-quiz', label: 'Daily Quiz' },
    { href: '/pricing', label: `Pricing (₹${meta.passProPrice})` },
    { href: '/tools', label: 'Tools' },
    { href: '/books', label: 'Books' },
  ];

  const footerLinks = [
    { href: '/about-us', label: 'About Us' },
    { href: '/pricing', label: 'Pricing' },
    { href: '/privacy-policy', label: 'Privacy Policy' },
    { href: '/terms-and-conditions', label: 'Terms & Conditions' },
    { href: '/refund-policy', label: 'Refund Policy' },
    { href: '/shipping-policy', label: 'Digital Delivery Policy' },
    { href: '/disclaimer', label: 'Disclaimer' },
    { href: '/contact-us', label: 'Contact Us' },
  ];

  return {
    header: `<header style="padding:16px 20px;border-bottom:1px solid #1e293b;background:#102A43;">
      <a href="/" style="color:#fff;font-weight:800;text-decoration:none;font-size:18px;">${escapeHtml(meta.brandName)}</a>
      <nav aria-label="Main navigation" style="margin-top:10px;display:flex;flex-wrap:wrap;gap:12px;">
        ${navLinks.map((l) => `<a href="${l.href}" style="color:#5eead4;font-size:13px;text-decoration:none;">${escapeHtml(l.label)}</a>`).join('')}
      </nav>
    </header>`,
    footer: `<footer style="padding:24px 20px;border-top:1px solid #1e293b;background:#102A43;color:#C3CCD4;font-size:12px;">
      <p>${escapeHtml(meta.brandName)} is an independent educational portal not affiliated with Ministry of Railways, RRBs, RDSO, or TCS iON.</p>
      <p>Support: <a href="mailto:${escapeHtml(meta.supportEmail)}" style="color:#5eead4;">${escapeHtml(meta.supportEmail)}</a></p>
      <nav aria-label="Legal &amp; Support Links" style="margin-top:10px;display:flex;flex-wrap:wrap;gap:12px;">
        ${footerLinks.map((l) => `<a href="${l.href}" style="color:#cbd5e1;">${escapeHtml(l.label)}</a>`).join('')}
      </nav>
    </footer>`,
  };
}

function buildFreePageDetailsHtml(baseKey, hi) {
  if (baseKey === 'tools/railway-salary-calculator') {
    const payRows = [
      ['Level 1 (Group D / Level-1)', '₹18,000', '₹31,000 – ₹35,500', 'Track Maintainer, Pointsman, Assistant'],
      ['Level 2 (NTPC 12th UG)', '₹19,900', '₹34,000 – ₹39,500', 'Junior Clerk, Trains Clerk, Accounts Clerk'],
      ['Level 2 (ALP / Technician Gr-III)', '₹19,900', '₹42,000 – ₹58,000', 'Assistant Loco Pilot (+ Kilometre Mileage Allowance)'],
      ['Level 3 (NTPC Commercial Clerk)', '₹21,700', '₹37,000 – ₹43,000', 'Commercial cum Ticket Clerk'],
      ['Level 5 (NTPC Graduate)', '₹29,200', '₹49,000 – ₹56,000', 'Goods Train Manager, Senior Clerk, Station Master Track'],
      ['Level 6 (NTPC / RRB JE / SM)', '₹35,400', '₹58,000 – ₹68,000', 'Station Master, Junior Engineer (JE), Commercial Supervisor'],
    ];
    return `
      <section style="margin-top:20px;">
        <h2>${hi ? '7वाँ वेतन आयोग (7th CPC) रेलवे पे लेवल और अनुमानित सैलरी' : '7th CPC Railway Pay Levels & In-Hand Salary Overview'}</h2>
        <p>${hi ? 'भारतीय रेलवे में मासिक सैलरी मूल वेतन (Basic Pay), महंगाई भत्ता (DA), मकान किराया भत्ता (HRA — X/Y/Z शहर के अनुसार 27%/18%/9%), और परिवहन भत्ता (TA) को मिलाकर बनती है। रनिंग स्टाफ (ALP और ट्रेन मैनेजर) को अतिरिक्त रनिंग/किलोमीटर भत्ता भी मिलता है। NPS (मूल वेतन + DA का 10%) और आयकर कटौती के बाद इन-हैंड वेतन मिलता है।' : 'Indian Railway monthly salary combines Basic Pay, Dearness Allowance (DA), House Rent Allowance (HRA based on X/Y/Z city tier), and Transport Allowance (TA), plus Running/Kilometre Allowance for ALP & Train Managers.'}</p>
        ${renderHtmlTable(
          [hi ? 'पे लेवल व पद' : 'Pay Level & Post', hi ? 'मूल वेतन' : 'Basic Pay', hi ? 'अनुमानित ग्रॉस सैलरी' : 'Est. Gross Pay', hi ? 'प्रमुख पद' : 'Key Posts'],
          payRows
        )}
        <p>${hi ? 'ध्यान दें: वास्तविक सैलरी केंद्र सरकार द्वारा घोषित नवीनतम DA दर और आपकी पोस्टिंग के शहर (X, Y, या Z श्रेणी) पर निर्भर करती है।' : 'Note: Actual net pay depends on current Central Government DA revision and posting city tier.'}</p>
      </section>`;
  }

  if (baseKey === 'tools/railway-marks-normalisation-calculator') {
    return `
      <section style="margin-top:20px;">
        <h2>${hi ? 'RRB CBT नेगेटिव मार्किंग और रॉ स्कोर फॉर्मूला' : 'RRB CBT Negative Marking & Raw Score Formula'}</h2>
        <p>${hi ? 'RRB NTPC, ALP, Technician, JE और Group D जैसी सभी CBT परीक्षाओं में प्रत्येक सही उत्तर के लिए +1 अंक मिलता है और प्रत्येक गलत उत्तर पर 1/3 (-0.333) अंक काटा जाता है। छोड़े गए प्रश्नों का कोई अंक नहीं कटता।' : 'All major RRB CBT exams award +1 mark per correct answer and deduct 1/3 (-0.333) per wrong attempt.'}</p>
        <ul>
          <li><strong>${hi ? 'रॉ स्कोर सूत्र' : 'Raw Score Formula'}:</strong> ${hi ? 'सही प्रश्न − (गलत प्रश्न ÷ 3)। यदि कोई प्रश्न रेलवे बोर्ड द्वारा रद्द (Drop) किया जाता है, तो कुल वैध प्रश्नों के आधार पर प्रो-राटा (Pro-rata) स्केलिंग लागू होती है।' : 'Correct − (Wrong ÷ 3), with pro-rata scaling for dropped questions.'}</li>
          <li><strong>${hi ? 'नॉर्मलाइज़ेशन (Normalisation)' : 'Multi-Shift Normalization'}:</strong> ${hi ? 'अलग-अलग शिफ्ट के कठिनाई स्तर को बराबर करने के लिए आधिकारिक मीन और टॉप 0.1% औसत पर आधारित मल्टी-शिफ्ट नॉर्मलाइज़ेशन फॉर्मूला उपयोग किया जाता है। कठिन शिफ्ट वाले अभ्यर्थियों के अंक सामान्यतः बढ़ते हैं।' : 'Balances difficulty variations across multiple CBT shifts using shift mean and top-0.1% benchmark.'}</li>
          <li><strong>${hi ? 'न्यूनतम पास प्रतिशत' : 'Qualifying Marks'}:</strong> ${hi ? 'सामान्यतः UR/EWS के लिए 40%, OBC/SC के लिए 30% और ST के लिए 25% न्यूनतम अर्हक अंक आवश्यक होते हैं (अंतिम मेरिट कटऑफ श्रेणी व ज़ोन के अनुसार अधिक रहती है)।' : 'Standard minimum qualifying benchmarks before zone merit comparison.'}</li>
        </ul>
        ${renderHtmlTable(
          [hi ? 'परीक्षा' : 'Exam', hi ? 'कुल प्रश्न / समय' : 'Questions / Duration', hi ? 'अंकन नियम' : 'Marking Rule'],
          [
            ['RRB NTPC CBT-1', '100 प्रश्न • 90 मिनट', '+1 सही, -1/3 गलत'],
            ['RRB ALP CBT-1', '75 प्रश्न • 60 मिनट', '+1 सही, -1/3 गलत'],
            ['RRB Group D Level-1', '100 प्रश्न • 90 मिनट', '+1 सही, -1/3 गलत'],
            ['RRB Technician / JE', '100 प्रश्न • 90 मिनट', '+1 सही, -1/3 गलत'],
          ]
        )}
      </section>`;
  }

  if (baseKey === 'tools/railway-eligibility-checker') {
    const eligRows = RAILWAY_SYLLABUS.slice(0, 6).map((ex) => [
      ex.shortName || ex.name,
      ex.ageLimit || 'CEN Age Rules (OBC +3, SC/ST +5 Yrs)',
      ex.qualification || ex.eligibilitySummary || '10th / ITI / 12th / Graduate / Engineering',
      ex.medicalStandard || 'A1 / A2 / B1 / B2 / C1',
    ]);
    return `
      <section style="margin-top:20px;">
        <h2>${hi ? 'RRB परीक्षा अनुसार आयु सीमा, शैक्षणिक योग्यता और मेडिकल मानक' : 'Post-Wise Age Limit, Education & Medical Standards'}</h2>
        <p>${hi ? 'रेलवे भर्ती बोर्ड (RRB) में आवेदन करने से पहले अपनी जन्म तिथि (सामान्यतः 1 जुलाई या 1 जनवरी की कट-ऑफ तिथि के अनुसार), श्रेणी छूट (OBC 3 वर्ष, SC/ST 5 वर्ष) और आँखों के मेडिकल मानक (A1 बिना चश्मे के 6/6, B1/B2/C1 मानक) ज़रूर जाँचें।' : 'Verify age cutoffs, category relaxations, education degrees/ITI trades, and railway visual acuity standards before applying.'}</p>
        ${renderHtmlTable(
          [hi ? 'भर्ती परीक्षा' : 'Exam', hi ? 'आयु सीमा' : 'Age Limit', hi ? 'न्यूनतम योग्यता' : 'Qualification', hi ? 'मेडिकल' : 'Medical'],
          eligRows
        )}
      </section>`;
  }

  if (baseKey === 'tools/railway-typing-test') {
    return `
      <section style="margin-top:20px;">
        <h2>${hi ? 'RRB NTPC टाइपिंग स्किल टेस्ट (TST) के आधिकारिक नियम' : 'Official RRB NTPC Typing Skill Test (TST) Rules'}</h2>
        <p>${hi ? 'जूनियर क्लर्क कम टाइपिस्ट, अकाउंट्स क्लर्क कम टाइपिस्ट और सीनियर क्लर्क जैसे पदों के लिए टाइपिंग टेस्ट केवल क्वालिफाइंग प्रकृति का होता है। बैकस्पेस, एडिटिंग टूल्स और स्पेल-चेक परीक्षा स्क्रीन में बंद रहते हैं। नीचे आधिकारिक गति और सटीकता मानक दिए गए हैं:' : 'RRB NTPC Typing Skill Test is qualifying in nature with editing keys disabled.'}</p>
        <ul>
          <li><strong>${hi ? 'न्यूनतम गति' : 'Speed'}:</strong> ${hi ? 'अंग्रेजी में कम से कम 30 शब्द प्रति मिनट (30 WPM / 1500 की-स्ट्रोक) या हिंदी में 25 शब्द प्रति मिनट (25 WPM / 1250 की-स्ट्रोक) 10 मिनट में पूरी करनी होती है।' : '30 WPM English or 25 WPM Hindi within 10 minutes.'}</li>
          <li><strong>${hi ? 'त्रुटि छूट (Mistake Rule)' : 'Mistake Allowance'}:</strong> ${hi ? 'कुल टाइप किए गए शब्दों की 5% तक त्रुटियाँ माफ़ होती हैं। 5% से अधिक गलतियों पर नेट स्पीड सूत्र से पेनल्टी लगती है।' : 'Up to 5% mistakes are ignored; excess errors reduce net WPM.'}</li>
          <li><strong>${hi ? 'हिंदी फ़ॉन्ट व कीबोर्ड' : 'Hindi Font'}:</strong> ${hi ? 'आधिकारिक RRB परीक्षा में Kruti Dev या Mangal Inscript लेआउट का विकल्प दिया जाता है, और 1 मिनट का डेमो वॉर्म-अप मिलता है।' : 'Kruti Dev or Mangal keyboard layout options in official RRB exams.'}</li>
          <li><strong>${hi ? 'पूर्ण बनाम आधी त्रुटि' : 'Full vs Half Mistake'}:</strong> ${hi ? 'शब्द छोड़ना, गलत शब्द या अतिरिक्त शब्द जोड़ना पूर्ण त्रुटि (1 Error) माना जाता है; स्पेसिंग या कैपिटलाइज़ेशन त्रुटि आधी त्रुटि (0.5 Error) मानी जाती है।' : 'Omissions/substitutions count as full errors; spacing/case mismatches count as half errors.'}</li>
        </ul>
      </section>`;
  }

  if (baseKey === 'tools/rrb-zone-finder') {
    return `
      <section style="margin-top:20px;">
        <h2>${hi ? 'सभी 21 क्षेत्रीय रेलवे भर्ती बोर्ड (RRB Zones) सूची' : 'All 21 Regional Railway Recruitment Boards Directory'}</h2>
        <p>${hi ? 'अभ्यर्थी किसी भी RRB ज़ोन से आवेदन कर सकते हैं, लेकिन प्रत्येक CEN भर्ती में एक उम्मीदवार केवल एक ही ज़ोन में आवेदन कर सकता है। ज़ोन चुनते समय कुल रिक्तियाँ, ऐतिहासिक कटऑफ और स्थानीय भाषा/पोस्टिंग प्राथमिकता ध्यान में रखनी चाहिए। नीचे सभी 21 ज़ोन, उनके कोड और प्रतिस्पर्धा स्तर दिए गए हैं:' : 'Compare regional RRB codes, cities, and historical competition tiers before choosing your application zone.'}</p>
        ${renderHtmlTable(
          [hi ? 'ज़ोन कोड' : 'Code', hi ? 'RRB ज़ोन' : 'Zone Name', hi ? 'प्रतिस्पर्धा स्तर' : 'Competition Tier', hi ? 'अनुमानित मानक' : 'Reference Range'],
          RRB_ZONES.filter((z) => z.code !== 'ALL').map((z) => [z.code, z.name, z.competition, `${z.expectedCutoff}+ अंक`])
        )}
      </section>`;
  }

  if (baseKey === 'tools/free-railway-tools') {
    return `
      <section style="margin-top:20px;">
        <h2>${hi ? 'छात्रों के लिए सभी मुफ़्त रेलवे परीक्षा टूल्स' : 'Complete Free Railway Exam Utilities'}</h2>
        <p>${hi ? 'RailwayPrep PRO पर बिना किसी लॉगिन या शुल्क के आप परीक्षा तैयारी से जुड़े सभी ज़रूरी कैलकुलेटर, ज़ोन खोजक और टाइपिंग टेस्ट उपयोग कर सकते हैं। प्रत्येक टूल आधिकारिक RRB CEN नियमों के अनुरूप तैयार किया गया है ताकि छात्र अपनी पात्रता, संभावित सैलरी और शिफ्ट रैंक की सही गणना कर सकें।' : 'Use free, no-login calculators calibrated for Railway Recruitment Board CEN exams.'}</p>
        <ul>
          <li><a href="/hi/tools/railway-eligibility-checker" style="color:#1D6FB8;">रेलवे आयु और पात्रता चेकर (Age &amp; Qualification)</a> — पद और श्रेणी के अनुसार अपनी पात्रता जाँचें</li>
          <li><a href="/hi/tools/railway-salary-calculator" style="color:#1D6FB8;">7th CPC रेलवे सैलरी कैलकुलेटर (Pay Level 1–6)</a> — बेसिक पे, DA, HRA और नेट इन-हैंड वेतन निकालें</li>
          <li><a href="/hi/tools/railway-marks-normalisation-calculator" style="color:#1D6FB8;">नेगेटिव मार्किंग (-1/3) व नॉर्मलाइज़ेशन कैलकुलेटर</a> — सही व गलत प्रश्नों से शुद्ध रॉ स्कोर निकालें</li>
          <li><a href="/hi/tools/rrb-zone-finder" style="color:#1D6FB8;">सभी 21 RRB ज़ोन खोज व आधिकारिक पोर्टल डायरेक्टरी</a> — राज्य के अनुसार नज़दीकी भर्ती बोर्ड चुनें</li>
          <li><a href="/hi/tools/railway-typing-test" style="color:#1D6FB8;">60 सेकंड व 10 मिनट रेलवे टाइपिंग स्पीड टेस्ट</a> — NTPC स्किल टेस्ट के लिए WPM व सटीकता जाँचें</li>
          <li><a href="/tools/rrb-answer-key-calculator" style="color:#1D6FB8;">Digialm आधिकारिक आंसर की URL स्कोर व रैंक चेकर</a> — अपनी आधिकारिक रिस्पॉन्स शीट का विश्लेषण करें</li>
        </ul>
      </section>`;
  }

  if (baseKey === 'contribute') {
    return `
      <section style="margin-top:20px;">
        <h2>${hi ? 'प्रश्न सुधार व योगदान दिशानिर्देश (Editorial Verification)' : 'Error Reporting & Editorial Verification Guidelines'}</h2>
        <p>${hi ? 'RailwayPrep PRO पर सभी मॉक टेस्ट प्रश्न और NCERT विज्ञान नोट्स आधिकारिक RRB उत्तर कुंजी और NCERT पाठ्यपुस्तकों से मिलाए जाते हैं। यदि आपको किसी प्रश्न में टाइपो, विकल्प त्रुटि या हिंदी-अंग्रेजी अनुवाद सुधार दिखे, तो आप क्वेश्चन रिपोर्ट या योगदान फॉर्म भेज सकते हैं। इससे अन्य लाखों अभ्यर्थियों को सटीक अध्ययन सामग्री मिलती है।' : 'Every correction submitted by students on RailwayPrep PRO goes through structured editorial verification against official RRB Digialm candidate response sheets and NCERT Class 9–10 textbooks before updating the live question bank. Accurate student feedback helps keep all 2,410+ CBT mock tests and 21,483+ PYQs error-free.'}</p>
        <ul>
          <li><strong>${hi ? 'समीक्षा के लिए क्या भेजें' : 'What to include in a submission'}:</strong> ${hi ? 'सटीक परीक्षा नाम/शिफ्ट, प्रश्न संख्या या UID, सही उत्तर का आधिकारिक संदर्भ (NCERT अध्याय/पृष्ठ संख्या या RRB आधिकारिक प्रश्न ID), और संक्षिप्त स्पष्टीकरण।' : 'Exact exam and shift title, Question ID or number, official reference citation (official RRB objection ID or NCERT chapter/section), and a clear explanation of the correction.'}</li>
          <li><strong>${hi ? 'सत्यापन प्रक्रिया व पॉइंट्स पुरस्कार' : 'Verification workflow & contributor rewards'}:</strong> ${hi ? 'हमारी एडिटोरियल टीम प्राप्त सुधारों की आधिकारिक स्रोतों से पुष्टि करती है। स्वीकृत सुधार पर छात्र को योगदान पॉइंट्स मिलते हैं (100 पॉइंट्स एकत्र होने पर 7 दिन का Pass Pro अनलॉक होता है)। स्पैम या बिना संदर्भ वाले सबमिशन अस्वीकृत कर दिए जाते हैं।' : 'Our editorial review desk checks submitted proofs against published CEN notices and textbooks. Verified fixes award contributor points (100 points unlock 7 days of Pass Pro access); unverified or duplicate submissions are filtered out.'}</li>
        </ul>
        ${renderHtmlTable(
          [hi ? 'योगदान प्रकार' : 'Submission Type', hi ? 'सत्यापन मानक' : 'Review Standard', hi ? 'अनुमानित समय' : 'Turnaround'],
          [
            [hi ? 'उत्तर कुंजी / विकल्प सुधार' : 'Answer Key / Option Correction', hi ? 'आधिकारिक RRB या NCERT प्रमाण आवश्यक' : 'Verified against RRB key or NCERT chapter', '24–48 hrs'],
            [hi ? 'नया शिफ्ट प्रश्न / व्याख्या' : 'Memory Shift Question / Solution', hi ? 'संपादकीय टीम द्वारा भाषा व तथ्य जाँच' : 'Reviewed by bilingual content editors', '48–72 hrs'],
          ]
        )}
        <p>${hi ? 'किसी भी त्वरित कॉपीराइट या त्रुटि सूचना के लिए आप सीधे support@railwayprep.com पर भी ईमेल कर सकते हैं।' : 'For urgent factual corrections or source citations, you may also write directly to support@railwayprep.com with the exact URL and Question ID.'}</p>
      </section>`;
  }

  if (baseKey === 'open-question-bank') {
    return `
      <section style="margin-top:20px;">
        <h2>${hi ? 'शिक्षकों व एजुकेशनल ब्लॉग्स के लिए ओपन PYQ उपयोग शर्तें' : 'Open Question Bank Usage & Attribution Policy'}</h2>
        <p>${hi ? 'स्वतंत्र शिक्षक, YouTube एजुकेटर्स, टेलीग्राम स्टडी ग्रुप्स और एजुकेशनल ब्लॉग बिना किसी व्यावसायिक री-सेलिंग के हमारे द्विभाषी विषयवार पिछले वर्ष के प्रश्नों (PYQ) का शैक्षणिक संदर्भ के लिए निःशुल्क उपयोग कर सकते हैं।' : 'Independent teachers, YouTube educators, study communities, and non-commercial education blogs may reference topic-wise previous-year railway questions published across RailwayPrep PRO for student classroom discussions, provided proper source credit and a clickable backlink to https://railwayprep.com are included.'}</p>
        <ul>
          <li><strong>${hi ? 'अनुमत शैक्षणिक उपयोग' : 'Permitted non-commercial uses'}:</strong> ${hi ? 'ऑनलाइन/ऑफलाइन क्लासरूम शिक्षण, निःशुल्क टेलीग्राम अभ्यास क्विज़, और छात्र रिवीज़न नोट्स (स्पष्ट स्रोत लिंक क्रेडिट https://railwayprep.com के साथ)।' : 'Classroom explanations, free live doubt-solving sessions, educational blog embeds, and printable student handouts with clear credit and link back to https://railwayprep.com.'}</li>
          <li><strong>${hi ? 'श्रेय देने का उदाहरण (Attribution)' : 'Recommended credit format'}:</strong> ${hi ? 'स्रोत: RailwayPrep PRO (https://railwayprep.com/pyq-explorer) — निःशुल्क द्विभाषी रेलवे अभ्यास पोर्टल।' : 'Source: RailwayPrep PRO (https://railwayprep.com/pyq-explorer) — Free Bilingual Railway Exam Practice Portal.'}</li>
          <li><strong>${hi ? 'प्रतिबंधित व वर्जित उपयोग' : 'Prohibited commercial uses'}:</strong> ${hi ? 'ऑटोमेटेड स्क्रैपिंग बॉट चलाना, डेटाबेस को बल्क कॉपी करके पेड ऐप/ई-बुक/PDF बंडल में बेचना, या मूल व्याख्या और NCERT डायग्राम को बिना अनुमति री-ब्रांड करना सख्त वर्जित है।' : 'Automated bulk scraping, harvesting questions for paid commercial apps or paid PDF bundles, and republishing original bilingual explanations or interactive SVG labs without written authorisation are strictly prohibited.'}</li>
        </ul>
        ${renderHtmlTable(
          [hi ? 'विषय क्षेत्र' : 'Subject Track', hi ? 'कवरेज विवरण' : 'Open Reference Coverage', hi ? 'पोर्टल लिंक' : 'Explore Bank'],
          [
            [hi ? 'भारतीय रेल व RRB सभी परीक्षाएँ' : 'Railway PYQ Explorer (21,483+ Qs)', hi ? 'ALP, NTPC, Group D, Technician व JE विषयवार शिफ्ट प्रश्न' : 'Topic-sorted ALP, NTPC, Group D, Technician & JE past shifts', 'https://railwayprep.com/pyq-explorer'],
            [hi ? 'NCERT कक्षा 9–10 विज्ञान नोट्स' : 'NCERT Class 9–10 Science Bank', hi ? 'भौतिकी, रसायन और जीव विज्ञान के रेलवे हॉटस्पॉट नोट्स' : 'Physics, Chemistry & Biology visual notes for CEN exams', 'https://railwayprep.com/notes'],
            [hi ? 'दैनिक करंट अफेयर्स व सामान्य ज्ञान' : 'Daily Railway Current Affairs', hi ? 'रेलवे बजट, योजनाएँ, पुरस्कार व प्रमुख नियुक्तियाँ' : 'Railway budget, schemes, awards & national updates', 'https://railwayprep.com/current-affairs'],
          ]
        )}
        <p>${hi ? 'यदि कोई संस्थान बड़े स्तर पर शैक्षणिक साझेदारी करना चाहता है, तो support@railwayprep.com पर संपर्क करें।' : 'Institutions or study communities seeking structured educational collaboration may reach out at support@railwayprep.com.'}</p>
      </section>`;
  }

  return '';
}

function buildStaticBodyHtml(route, policies, meta, extra = {}) {
  const { header, footer } = buildStaticNavAndFooterHtml(meta);
  let mainInner = '';

  if (LEGAL_PAGE_KEYS.includes(route.routeKey)) {
    const policyKey = routeKeyToLegalTab(route.routeKey);
    const p = policies[policyKey] || policies.privacy;
    mainInner = `
      <article>
        <h1>${escapeHtml(p.title)}</h1>
        <p>${escapeHtml(p.subtitle)}</p>
        ${p.alertBanner ? `<div><strong>${escapeHtml(p.alertBanner.title)}:</strong> ${escapeHtml(p.alertBanner.body)}</div>` : ''}
        ${p.sections
          .map(
            (s) => `
          <section style="margin-top:18px;">
            <h2>${escapeHtml(s.heading)}</h2>
            ${s.paragraphs.map((para) => `<p>${escapeHtml(para)}</p>`).join('\n')}
          </section>`
          )
          .join('\n')}
      </article>`;
  } else if (getExamInfoPage(route.routeKey) || getPyqPaper(route.routeKey)) {
    const info = getExamInfoPage(route.routeKey);
    const paper = getPyqPaper(route.routeKey);
    const exam = info ? info.exam : EXAM_INFO_EXAMS.find((e) => e.key === paper.examKey);
    const matchingSyllabi = RAILWAY_SYLLABUS.filter((s) => (exam.syllabusIds || []).includes(s.id));
    const kindLinks = EXAM_INFO_KINDS.map(({ kind, label }) =>
      `<li><a href="/${examInfoRouteKey(exam, kind)}" style="color:#1D6FB8;">${escapeHtml(exam.name)} ${escapeHtml(label)}</a></li>`).join('');
    const syllabusTableHtml = matchingSyllabi.length
      ? `<h2 style="color:#102A43;">${escapeHtml(exam.name)} Recruitment Overview &amp; Selection Pattern</h2>
        ${renderHtmlTable(
          ['Exam Track', 'Vacancies', 'Pay Scale', 'Age Limit', 'Medical Standard'],
          matchingSyllabi.map((s) => [
            s.shortName || s.name,
            s.totalVacancies || 'Per Official CEN',
            s.payScale || '7th CPC Level Matrix',
            s.ageLimit || 'Per Official CEN',
            s.medicalStandard || 'A1 / A2 / B1 / C1',
          ])
        )}
        ${matchingSyllabi.map((s) => (s.stages?.length
          ? `<h3 style="color:#102A43;">${escapeHtml(s.shortName || s.name)} CBT Stage Pattern</h3>
             <ul>${s.stages.map((st) => `<li><strong>${escapeHtml(st.stageName)}:</strong> ${st.totalQuestions || ''} Questions · ${st.durationMinutes || ''} Mins · ${escapeHtml(st.negativeMarking || '-1/3 Negative Marking')}</li>`).join('')}</ul>`
          : '')).join('')}`
      : '';
    mainInner = `
      <article style="background:#ffffff;color:#1C2733;border:1px solid #DFE3E8;border-radius:8px;padding:24px;font-size:15px;line-height:1.65;">
        <p style="margin-top:0;"><a href="/" style="color:#1D6FB8;">Home</a> › <a href="/${exam.landingRoute}" style="color:#1D6FB8;">${escapeHtml(exam.name)}</a> › ${escapeHtml(info ? info.label : 'Previous Year Paper')}</p>
        <h1 style="color:#102A43;">${escapeHtml(route.title.replace(' | RailwayPrep PRO', ''))}</h1>
        <p>${escapeHtml(route.description)}</p>
        ${paper ? `<p><strong>Paper:</strong> ${escapeHtml(paper.shiftLabel)} · ${escapeHtml(paper.cen)} · ${paper.totalQuestions} questions · ${paper.durationMinutes} minutes · ${escapeHtml(paper.sectionSummary)}. Read the free preview with answers, then attempt the full paper as a timed bilingual (Hindi + English) mock test.</p>` : `<p>Key recruitment metrics and CBT structure for ${escapeHtml(exam.fullName || exam.name)} are summarised below from official Railway Recruitment Board (RRB) CEN notices. Always verify latest dates, city intimation links, admit cards, and zone-wise results directly on the official RRB portal for your region before travelling or applying.</p>`}
        ${syllabusTableHtml}
        <h2 style="color:#102A43;">Candidate Verification Checklist</h2>
        <ul>
          <li>Check official CEN notification PDF and corrigendums on your regional RRB website (<a href="/rrb" style="color:#1D6FB8;">All 21 Official RRB Zone Portals</a>).</li>
          <li>Verify negative marking (+1 / -0.333) and shift-wise rank estimates using the <a href="/${escapeHtml(exam.answerKeyRoute || 'tools/rrb-answer-key-calculator')}" style="color:#1D6FB8;">${escapeHtml(exam.name)} Answer Key Score Checker</a>.</li>
          <li>Practice Shift 1 full-length mock tests and topic PYQs in bilingual (Hindi + English) mode to track speed and accuracy.</li>
        </ul>
        <p>
          <a href="${escapeHtml(exam.mockHref)}" style="display:inline-block;margin:0 8px 8px 0;padding:10px 18px;border-radius:8px;background:#C24E0A;color:#ffffff;font-weight:600;text-decoration:none;">Start a free ${escapeHtml(exam.name)} mock test</a>
          <a href="/pyq-explorer" style="display:inline-block;margin:0 8px 8px 0;padding:10px 18px;border-radius:8px;background:#ffffff;color:#102A43;border:1px solid #C3CCD4;font-weight:600;text-decoration:none;">Previous-year questions</a>
          <a href="/tools/rrb-answer-key-calculator" style="display:inline-block;margin:0 8px 8px 0;padding:10px 18px;border-radius:8px;background:#ffffff;color:#102A43;border:1px solid #C3CCD4;font-weight:600;text-decoration:none;">Answer key score checker</a>
          <a href="/rrb" style="display:inline-block;margin:0 8px 8px 0;padding:10px 18px;border-radius:8px;background:#ffffff;color:#102A43;border:1px solid #C3CCD4;font-weight:600;text-decoration:none;">All 21 RRB zones</a>
        </p>
        <h2 style="color:#102A43;">${escapeHtml(exam.name)} updates</h2>
        <ul>${kindLinks}</ul>
        <p>RailwayPrep is an independent practice portal and is not affiliated with Indian Railways or the Railway Recruitment Boards.</p>
      </article>`;
  } else if (getNtpcPost(route.routeKey)) {
    const post = getNtpcPost(route.routeKey);
    const kindLinks = EXAM_INFO_KINDS.map(({ kind, label }) =>
      `<li><a href="/${examInfoRouteKey(EXAM_INFO_EXAMS[0], kind)}" style="color:#1D6FB8;">RRB NTPC ${escapeHtml(label)}</a></li>`).join('');
    const siblingLinks = NTPC_POSTS.filter((p) => p.slug !== post.slug).map((p) =>
      `<li><a href="/${p.slug}" style="color:#1D6FB8;">${escapeHtml(p.name)}</a></li>`).join('');
    const summaryRows = [
      ['Recruitment', `${post.cycleLabel} — ${post.cen}`],
      ['Vacancies', post.vacancies.toLocaleString('en-IN')],
      ['Department', post.department],
      ['Pay level', `Level ${post.level}`],
      ['Initial pay', `₹${post.initialPay.toLocaleString('en-IN')} per month`],
      ['Pay scale', `₹${post.payScale}`],
      ['Qualification', post.qualification],
      ...(post.age ? [['Age limit', post.age]] : []),
      ...(post.applications ? [['Application dates', post.applications]] : []),
      ['Medical standard', post.medical],
      ['Selection stages', post.selection],
    ].map(([label, value]) =>
      `<tr><th style="padding:8px 10px;border:1px solid #DFE3E8;text-align:left;color:#102A43;">${escapeHtml(label)}</th><td style="padding:8px 10px;border:1px solid #DFE3E8;">${escapeHtml(value)}</td></tr>`).join('');
    const faqHtml = post.faqs.map((f) =>
      `<h3 style="color:#102A43;">${escapeHtml(f.q)}</h3><p>${escapeHtml(f.a)}</p>`).join('');
    mainInner = `
      <article style="background:#ffffff;color:#1C2733;border:1px solid #DFE3E8;border-radius:8px;padding:24px;font-size:15px;line-height:1.65;">
        <p style="margin-top:0;"><a href="/" style="color:#1D6FB8;">Home</a> › <a href="/rrb-ntpc" style="color:#1D6FB8;">RRB NTPC</a> › ${escapeHtml(post.name)}</p>
        <h1 style="color:#102A43;">${escapeHtml(ntpcPostTitle(post))}</h1>
        <p>${escapeHtml(route.description)}</p>
        ${post.separateRecruitment ? '<p><strong>Note:</strong> Station Master in this cycle is a separate recruitment under CEN 08/2026, not part of the NTPC Graduate CEN 06/2026 post list.</p>' : ''}
        <div style="overflow-x:auto;"><table style="width:100%;border-collapse:collapse;border:1px solid #DFE3E8;font-size:15px;"><tbody>${summaryRows}</tbody></table></div>
        <p>${escapeHtml(MEDICAL_VISION_NOTES[post.medical])}</p>
        <h2 style="color:#102A43;">What does a ${escapeHtml(post.name)} actually do?</h2>
        ${post.jobProfile.map((para) => `<p>${escapeHtml(para)}</p>`).join('')}
        <h2 style="color:#102A43;">Who should prefer this post?</h2>
        <p>${escapeHtml(post.prefer)}</p>
        <h2 style="color:#102A43;">${escapeHtml(post.name)} FAQs</h2>
        ${faqHtml}
        <p>
          <a href="/mock-tests?exam=ntpc-grad" style="display:inline-block;margin:0 8px 8px 0;padding:10px 18px;border-radius:8px;background:#C24E0A;color:#ffffff;font-weight:600;text-decoration:none;">Start a free NTPC mock test</a>
          <a href="/pyq-explorer" style="display:inline-block;margin:0 8px 8px 0;padding:10px 18px;border-radius:8px;background:#ffffff;color:#102A43;border:1px solid #C3CCD4;font-weight:600;text-decoration:none;">Previous-year questions</a>
          <a href="/tools/rrb-ntpc-answer-key-calculator" style="display:inline-block;margin:0 8px 8px 0;padding:10px 18px;border-radius:8px;background:#ffffff;color:#102A43;border:1px solid #C3CCD4;font-weight:600;text-decoration:none;">NTPC answer key checker</a>
          <a href="/notes" style="display:inline-block;margin:0 8px 8px 0;padding:10px 18px;border-radius:8px;background:#ffffff;color:#102A43;border:1px solid #C3CCD4;font-weight:600;text-decoration:none;">Study notes</a>
        </p>
        <h2 style="color:#102A43;">RRB NTPC updates</h2>
        <ul>${kindLinks}</ul>
        <h2 style="color:#102A43;">Other NTPC post-wise pages</h2>
        <ul>${siblingLinks}</ul>
        <p>RailwayPrep is an independent practice portal and is not affiliated with Indian Railways or the Railway Recruitment Boards. Vacancies, pay, eligibility and dates are final only as published in the official ${escapeHtml(post.cen)} notification on your zone RRB website.</p>
      </article>`;
  } else if (isExamLandingRoute(route.routeKey)) {
    const landing = EXAM_LANDING_STATIC[route.routeKey];
    const L = landing.lang === 'hi' ? HI_LABELS : EN_LABELS;
    const trSub = (name) => (landing.lang === 'hi' ? SUBJECT_HI_STATIC[name] || name : name);
    const counterpartHtml = landing.lang === 'hi'
      ? `<p><strong>हिंदी</strong> | <a href="/${route.routeKey.slice(3)}" style="color:#1D6FB8;">English</a></p>`
      : (EXAM_LANDING_STATIC[`hi/${route.routeKey}`]
          ? `<p><strong>English</strong> | <a href="/hi/${route.routeKey}" style="color:#1D6FB8;">हिंदी</a></p>`
          : '');
    const exams = landing.syllabusIds
      .map((id) => RAILWAY_SYLLABUS.find((e) => e.id === id))
      .filter(Boolean);
    const lightTable = (headers, rows) =>
      `<div style="overflow-x:auto;margin:12px 0;"><table style="width:100%;border-collapse:collapse;border:1px solid #DFE3E8;font-size:15px;"><thead><tr style="background:#F7F8FA;color:#102A43;">${headers
        .map((h) => `<th style="padding:8px 10px;border:1px solid #DFE3E8;text-align:left;">${escapeHtml(h)}</th>`)
        .join('')}</tr></thead><tbody>${rows
        .map(
          (r) =>
            `<tr>${r
              .map((c) => `<td style="padding:8px 10px;border:1px solid #DFE3E8;vertical-align:top;">${escapeHtml(String(c ?? ''))}</td>`)
              .join('')}</tr>`
        )
        .join('')}</tbody></table></div>`;
    mainInner = `
      <article style="background:#ffffff;color:#1C2733;border:1px solid #DFE3E8;border-radius:8px;padding:24px;font-size:15px;line-height:1.65;">
        <p style="margin-top:0;"><a href="${landing.lang === 'hi' ? '/hi' : '/'}" style="color:#1D6FB8;">${L.home}</a> › <a href="/syllabus" style="color:#1D6FB8;">${L.exams}</a> › ${escapeHtml(landing.crumb)}</p>
        ${counterpartHtml}
        <h1 style="color:#102A43;">${escapeHtml(landing.heading)}</h1>
        <p>${escapeHtml(route.description)}</p>
        <p>
          ${landing.mockLinks
            .map(
              (l, i) =>
                `<a href="${escapeHtml(l.href)}" style="display:inline-block;margin:0 8px 8px 0;padding:10px 18px;border-radius:8px;font-weight:600;text-decoration:none;${i === 0 ? 'background:#C24E0A;color:#ffffff;' : 'background:#ffffff;color:#102A43;border:1px solid #C3CCD4;'}">${escapeHtml(l.label)}</a>`
            )
            .join('')}
          <a href="/pyq-explorer" style="display:inline-block;margin:0 8px 8px 0;padding:10px 18px;border-radius:8px;font-weight:600;text-decoration:none;background:#ffffff;color:#102A43;border:1px solid #C3CCD4;">${L.pyq}</a>
        </p>
        ${landing.practiceNote ? `<section style="margin-top:22px;border:1px solid #F0C9A8;background:#FFF7EF;border-radius:8px;padding:16px;">
          <h2 style="color:#102A43;margin-top:0;">${L.practiceTitle}</h2>
          <p>${escapeHtml(landing.practiceNote)}</p>
          ${(landing.practiceSets || []).map((set) => {
            const subjectTotal = ((PYQ_WEIGHTAGE_STATS.examProfiles.find((pr) => pr.key === 'all') || {}).subjects || []).find((sb) => sb.subject === set.statsSubject)?.totalCount;
            const topics = (set.topics || []).map((slug) => getPyqTopicBySlug(slug)).filter(Boolean);
            const inExam = landing.lang === 'hi' ? `परीक्षा में ${set.examQuestions} प्रश्न` : `${set.examQuestions} questions in the exam`;
            const analysed = subjectTotal ? (landing.lang === 'hi' ? `${PYQ_ANALYSED_SHIFTS} विश्लेषित आधिकारिक RRB शिफ्ट पेपरों में इस विषय के ${subjectTotal.toLocaleString('en-IN')} प्रश्न` : `${subjectTotal.toLocaleString('en-IN')} questions from this subject in ${PYQ_ANALYSED_SHIFTS} analysed official RRB shift papers`) : '';
            return `<div style="border:1px solid #F0C9A8;background:#ffffff;border-radius:8px;padding:14px;margin-top:12px;">
            <h3 style="color:#102A43;margin:0;">${escapeHtml(trSub(set.subject))} <span style="color:#68707A;font-weight:600;">· ${inExam}</span></h3>
            ${analysed ? `<p style="color:#68707A;font-size:13px;margin:4px 0;">${analysed}</p>` : ''}
            <p><a href="/pyq-explorer?subject=${set.param}" style="display:inline-block;padding:10px 18px;border-radius:8px;background:#C24E0A;color:#ffffff;font-weight:600;text-decoration:none;">${L.practiceStart}</a></p>
            ${topics.length ? `<ul>${topics.map((t) => `<li><a href="/pyq-explorer?topic=${t.slug}" style="color:#1D6FB8;">${escapeHtml(landing.lang === 'hi' ? t.nameHi : t.name)}</a> <span style="color:#68707A;">— ${t.count.toLocaleString('en-IN')} ${landing.lang === 'hi' ? 'PYQ विश्लेषित' : 'PYQs analysed'} · ~${t.avgPerShift}/${landing.lang === 'hi' ? 'शिफ्ट' : 'shift'}</span></li>`).join('\n')}</ul>` : ''}
          </div>`;
          }).join('\n')}
          ${(landing.practiceLinks || []).length ? `<h3 style="color:#102A43;">${L.practiceMore}</h3>
          <ul>${landing.practiceLinks.map((l) => `<li><a href="${escapeHtml(l.href)}" style="color:#1D6FB8;">${escapeHtml(l.label)}</a></li>`).join('\n')}</ul>` : ''}
        </section>` : ''}
        ${exams
          .map(
            (exam) => `
        <section style="margin-top:26px;">
          <h2 style="color:#102A43;">${escapeHtml(exam.name)}</h2>
          ${exam.qualification ? `<p><strong>${L.qualification}:</strong> ${escapeHtml(exam.qualification)}</p>` : ''}
          <h3 style="color:#102A43;">${L.pattern}</h3>
          ${(exam.stages || [])
            .map(
              (stage) => `
          <h4 style="color:#102A43;margin-bottom:4px;">${escapeHtml(stage.stageName)}</h4>
          <p style="margin-top:0;color:#3D4A57;">${escapeHtml(stage.duration)} · ${escapeHtml(String(stage.totalQuestions))} ${L.questions} · ${escapeHtml(stage.marking)}</p>
          ${lightTable(
            [L.subject, L.questions, L.marks],
            (stage.table || []).map((row) => [trSub(row.subject), row.questions, row.marks])
          )}`
            )
            .join('\n')}
          <h3 style="color:#102A43;">${L.syllabus}</h3>
          ${(exam.subjectBreakdown || [])
            .map(
              (subject) => `
          <h4 style="color:#102A43;margin-bottom:4px;">${escapeHtml(trSub(subject.subject))}</h4>
          <ul>${(subject.topics || []).map((t) => `<li>${escapeHtml(t)}</li>`).join('\n')}</ul>`
            )
            .join('\n')}
          ${
            landing.lang === 'hi' && landing.stagesHi
              ? `<h3 style="color:#102A43;">${L.stages}</h3>
          <ol>${landing.stagesHi.map(([title, desc]) => `<li><strong>${escapeHtml(title)}</strong> — ${escapeHtml(desc)}</li>`).join('\n')}</ol>`
              : (exam.pipeline || []).length
                ? `<h3 style="color:#102A43;">${L.stages}</h3>
          <ol>${exam.pipeline.map((step) => `<li><strong>${escapeHtml(step.title)}</strong> — ${escapeHtml(step.desc)}</li>`).join('\n')}</ol>`
                : ''
          }
        </section>`
          )
          .join('\n')}
        <section style="margin-top:26px;">
          <h2 style="color:#102A43;">${L.start}</h2>
          <ul>
            ${landing.mockLinks.map((l) => `<li><a href="${escapeHtml(l.href)}" style="color:#1D6FB8;">${escapeHtml(l.label)}</a></li>`).join('\n')}
            <li><a href="/pyq-explorer" style="color:#1D6FB8;">${L.pyqTopic}</a></li>
            <li><a href="/syllabus" style="color:#1D6FB8;">${L.fullSyllabus}</a></li>
            <li><a href="${escapeHtml(landing.guide.href)}" style="color:#1D6FB8;">${escapeHtml(landing.guide.label)}</a></li>
            <li><a href="${escapeHtml(landing.answerKey.href)}" style="color:#1D6FB8;">${escapeHtml(landing.answerKey.label)}</a></li>
            ${landing.cutoff ? `<li><a href="${escapeHtml(landing.cutoff.href)}" style="color:#1D6FB8;">${escapeHtml(landing.cutoff.label)}</a></li>` : ''}
            <li><a href="${L.dailyQuizHref}" style="color:#1D6FB8;">${L.dailyQuiz}</a></li>
            <li><a href="/tools" style="color:#1D6FB8;">${L.tools}</a></li>
            <li><a href="/notes/maths" style="color:#1D6FB8;">Maths notes</a> · <a href="/notes/science" style="color:#1D6FB8;">Science notes</a> · <a href="/notes/reasoning" style="color:#1D6FB8;">Reasoning notes</a> · <a href="/notes/general-awareness" style="color:#1D6FB8;">General Awareness notes</a></li>
            <li><a href="${escapeHtml(landing.otherExam.href)}" style="color:#1D6FB8;">${escapeHtml(landing.otherExam.label)}</a></li>
          </ul>
        </section>
        <section style="margin-top:26px;">
          <h2 style="color:#102A43;">${L.faq}</h2>
          ${landing.faqs
            .map(
              ([q, a]) => `<details style="border-top:1px solid #EEF1F4;padding:10px 0;">
            <summary><strong>${escapeHtml(q)}</strong></summary>
            <p>${escapeHtml(a)}</p>
          </details>`
            )
            .join('\n')}
          <p style="color:#68707A;font-size:13px;">${L.disclaimer}</p>
        </section>
      </article>`;
  } else if (isCutoffRoute(route.routeKey)) {
    const cp = CUTOFF_STATIC_PAGES[route.routeKey];
    const tbl = (headers, rows) =>
      `<div style="overflow-x:auto;margin:12px 0;"><table style="width:100%;border-collapse:collapse;border:1px solid #DFE3E8;font-size:15px;"><thead><tr style="background:#F7F8FA;color:#102A43;">${headers.map((h) => `<th style="padding:8px 10px;border:1px solid #DFE3E8;text-align:left;">${escapeHtml(h)}</th>`).join('')}</tr></thead><tbody>${rows.map((r) => `<tr>${r.map((c) => `<td style="padding:8px 10px;border:1px solid #DFE3E8;vertical-align:top;">${escapeHtml(String(c ?? ''))}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
    mainInner = `
      <article style="background:#ffffff;color:#1C2733;border:1px solid #DFE3E8;border-radius:8px;padding:24px;font-size:15px;line-height:1.65;">
        <p style="margin-top:0;"><a href="/" style="color:#1D6FB8;">Home</a> › <a href="${cp.examHref}" style="color:#1D6FB8;">${escapeHtml(cp.crumb)}</a> › Expected Cutoff</p>
        <h1 style="color:#102A43;">${escapeHtml(route.title.replace(' | RailwayPrep PRO', ''))}</h1>
        <p>${escapeHtml(route.description)}</p>
        <p style="border:1px solid #F0C9A8;background:#FFF7EF;border-radius:8px;padding:12px 16px;color:#7A3E0A;">These are <strong>expected benchmarks (estimates)</strong> for setting a preparation target — not official RRB cutoffs and not previous-year official figures. Always check your official scorecard and zone RRB notice for the real cutoff.</p>
        ${cp.tracks.map((track) => {
          const trackBench = getCutoffBenchmark(track.test, 'ALL'); // label/note only
          return `<section style="margin-top:26px;">
          <h2 style="color:#102A43;">${escapeHtml(track.label)}</h2>
          <p style="color:#3D4A57;">${escapeHtml(trackBench.label)}. ${escapeHtml(trackBench.note)}</p>
          <p>Cutoff is decided zone-wise in RRB recruitment; All India rank is for comparison only.</p>
          <h3 style="color:#102A43;">Zone-wise expected cutoff benchmark by category</h3>
          ${tbl(['RRB zone', 'Competition', ...CUTOFF_CATEGORIES], RRB_ZONES.filter((z) => z.code !== 'ALL').map((zone) => {
            const bench = getCutoffBenchmark(track.test, zone.code);
            return [zone.name, zone.competition, ...CUTOFF_CATEGORIES.map((c) => bench.cutoffs[c])];
          }))}
        </section>`;
        }).join('\n')}
        <section style="margin-top:26px;">
          <h2 style="color:#102A43;">Reach the safe score</h2>
          <ul>
            <li><a href="${cp.examHref}" style="color:#1D6FB8;">${escapeHtml(cp.crumb)} pattern, syllabus &amp; mock tests</a></li>
            <li><a href="/mock-tests" style="color:#1D6FB8;">Full CBT mock tests</a></li>
            <li><a href="/pyq-explorer" style="color:#1D6FB8;">Topic-wise previous-year questions (PYQs)</a></li>
            <li><a href="/daily-quiz" style="color:#1D6FB8;">Today's daily quiz (10 questions)</a></li>
            <li><a href="/tools/rrb-cutoff-competition-archive" style="color:#1D6FB8;">Zone cutoff &amp; competition explorer tool</a></li>
          </ul>
        </section>
        <section style="margin-top:26px;">
          <h2 style="color:#102A43;">Frequently asked questions</h2>
          ${cp.faqs
            .map(
              ([q, a]) => `<details style="border-top:1px solid #EEF1F4;padding:10px 0;">
            <summary><strong>${escapeHtml(q)}</strong></summary>
            <p>${escapeHtml(a)}</p>
          </details>`
            )
            .join('\n')}
          <p style="color:#68707A;font-size:13px;">RailwayPrep is an independent practice portal and is not affiliated with Indian Railways or the Railway Recruitment Boards. Official cutoffs are published only by your zone RRB with the result.</p>
        </section>
      </article>`;
  } else if (route.routeKey === 'pricing') {
    mainInner = `
      <section>
        <h1>RailwayPrep PRO Pricing &amp; Plans (INR)</h1>
        <p>${escapeHtml(route.description)}</p>
        <h2>Free Plan — ₹0 Forever</h2>
        <p>Shift 1 full papers open without login; Shifts 2 &amp; 3 free with account login; full NCERT Class 9 &amp; 10 science text notes and daily quizzes.</p>
        <h2>Pass Pro Annual VIP — ₹${meta.passProPrice} INR / ${meta.passProValidityDays} Days (Regular ₹${meta.passProRegularPrice})</h2>
        <p>Instant digital access to 2,410+ bilingual CBT mock tests, 15 ITI trade tests, 21,483+ solved PYQs, 26 interactive NCERT Pro labs, unlimited A4 solved PDFs, and 100% ad-free study mode.</p>
        <h2>Free Referral Unlock — ₹0 (90 Days)</h2>
        <p>Invite 4 verified friends during launch campaign (first 500 aspirants) for a 90-day Pass Pro pass.</p>
        <h2>Transparent Plan Comparison</h2>
        ${renderHtmlTable(
          ['Plan Tier', 'Price (INR)', 'Access Included', 'Ad Experience'],
          [
            ['Free Starter', '₹0', 'Shift 1 mocks (no login), Shifts 2–3 (login), NCERT text notes &amp; tools', 'Standard / Limited Ads'],
            ['Referral Pass', '₹0 (4 Invites)', '90-day full test series &amp; Pro NCERT labs unlock', 'Standard / Limited Ads'],
            ['Pass Pro Annual', `₹${meta.passProPrice} / Year`, '2,410+ mocks, 21,483+ PYQs, 15 ITI trades &amp; A4 PDFs', '100% Ad-Free'],
            ['Maha Pack VIP', '₹149 / Year', 'All Pass Pro features + CBAT Psycho Pro + AI Trick Tutor', '100% Ad-Free'],
          ]
        )}
        <p>Digital delivery activated immediately online with zero shipping fees. See <a href="/shipping-policy">Digital Delivery Policy</a>, <a href="/refund-policy">Refund Policy</a>, and <a href="/contact-us">Student Support</a> for UPI or Razorpay billing assistance.</p>
      </section>`;
  } else if (route.routeKey === 'guides') {
    const guides = getAllStudyGuides();
    mainInner = `
      <article>
        <h1>Railway Exam Syllabi, Formula Handbooks &amp; Study Guides</h1>
        <p>${escapeHtml(route.description)}</p>
        ${guides
          .map(
            (g) => `<section style="margin-top:18px;padding-bottom:14px;border-bottom:1px solid #1e293b;">
              <h2><a href="${escapeHtml(g.path)}" style="color:#5eead4;text-decoration:none;">${escapeHtml(g.title)}</a></h2>
              <p><strong>${escapeHtml(g.category)}</strong> • ${escapeHtml(g.readTime)} • Updated ${escapeHtml(g.updatedAt)}</p>
              <p>${escapeHtml(g.description)}</p>
            </section>`
          )
          .join('\n')}
      </article>`;
  } else if (isStudyGuideRoute(route.routeKey)) {
    const g = getStudyGuideBySlug(extractGuideSlug(route.routeKey));
    const allGuides = getAllStudyGuides();
    if (g) {
      mainInner = `
        <article>
          <p><a href="/guides" style="color:#5eead4;">← All Railway Study Guides</a></p>
          <h1>${escapeHtml(g.title)}</h1>
          <p><strong>${escapeHtml(g.category)}</strong> • ${escapeHtml(g.readTime)} • Updated ${escapeHtml(g.updatedAt)}</p>
          <p>${escapeHtml(g.description)}</p>
          ${renderGuideSectionsHtml(g.sections)}
          <section style="margin-top:24px;padding:16px;border:1px solid #1e293b;border-radius:14px;background:#0f172a;">
            <h2>Verify Official RRB Answer Key &amp; Expected Shift Cutoff</h2>
            <p>Already appeared for this Railway CBT exam? Paste your Digialm Response Sheet URL or saved .HTML file for instant negative-marking calculation, multi-shift normalization rank, and 21-zone safety verdict:</p>
            <ul>
              <li><a href="/tools/rrb-answer-key-calculator" style="color:#5eead4;">RRB Unified Digialm Answer Key &amp; Live Shift Rank Checker</a></li>
              <li><a href="/tools/rrb-alp-answer-key-calculator" style="color:#5eead4;">RRB ALP CBT-1 &amp; CBT-2 (+ Trade Part B) Score Calculator</a></li>
              <li><a href="/tools/rrb-ntpc-answer-key-calculator" style="color:#5eead4;">RRB NTPC Graduate &amp; UG CBT-1 Answer Key Rank Predictor</a></li>
              <li><a href="/tools/rrb-group-d-answer-key-calculator" style="color:#5eead4;">RRB Group D Level-1 Score &amp; PET Shortlist Checker</a></li>
              <li><a href="/tools/rrb-technician-je-answer-key-calculator" style="color:#5eead4;">RRB Technician Grade I/III &amp; JE Answer Key Calculator</a></li>
              <li><a href="/rrb" style="color:#5eead4;">All 21 Official RRB Regional Portals &amp; Zone Cutoffs</a></li>
            </ul>
          </section>
          <section style="margin-top:26px;">
            <h2>More Railway Preparation Guides</h2>
            <ul>
              ${allGuides
                .filter((x) => x.slug !== g.slug)
                .map((x) => `<li><a href="${escapeHtml(x.path)}" style="color:#5eead4;">${escapeHtml(x.title)}</a></li>`)
                .join('\n')}
            </ul>
          </section>
        </article>`;
    }
  } else if (route.routeKey === 'syllabus') {
    mainInner = `
      <article>
        <h1>${escapeHtml(route.title)}</h1>
        <p>${escapeHtml(route.description)}</p>
        <section style="margin-top:20px;">
          <h2>All 8 Railway Recruitment Pipelines (2025–2026 CEN Notifications)</h2>
          ${renderHtmlTable(
            ['Exam Name', 'Total Vacancies', 'Pay Scale', 'Age Limit', 'Stages / Pattern'],
            RAILWAY_SYLLABUS.map((ex) => [
              ex.name,
              ex.totalVacancies,
              ex.payScale,
              ex.ageLimit,
              (ex.stages || []).map((s) => s.stageName).join(' → '),
            ])
          )}
        </section>
        <section style="margin-top:20px;">
          <h2>Detailed Exam Blueprints &amp; Medical Rules</h2>
          <ul>
            <li><a href="/rrb-ntpc" style="color:#5eead4;">RRB NTPC CBT-1 &amp; CBT-2 Pattern, Syllabus &amp; Mock Tests</a></li>
            <li><a href="/rrb-alp" style="color:#5eead4;">RRB ALP CBT-1 &amp; CBT-2 Pattern, Syllabus &amp; Mock Tests</a></li>
            <li><a href="/guides/rrb-alp-syllabus-medical-cbat" style="color:#5eead4;">RRB ALP CEN 01/2026 Complete Guide: 11,127 Vacancies, A-1 Vision &amp; 5 CBAT Batteries</a></li>
            <li><a href="/guides/rrb-ntpc-ug-graduate-exam-guide" style="color:#5eead4;">RRB NTPC UG &amp; Graduate Level Complete Pattern &amp; Post-Wise Breakup</a></li>
            <li><a href="/guides/rrb-group-d-level1-rpf-guide" style="color:#5eead4;">RRB Group D (22,195 Vacancies) &amp; RPF Syllabus Guide</a></li>
            <li><a href="/guides/rrb-technician-je-exam-guide" style="color:#5eead4;">RRB Technician Grade I/III &amp; RRB JE CBT Syllabus Guide</a></li>
          </ul>
        </section>
      </article>`;
  } else if (route.routeKey === 'super-coaching') {
    mainInner = `
      <article>
        <h1>${escapeHtml(route.title)}</h1>
        <p>${escapeHtml(route.description)}</p>
        <section style="margin-top:20px;">
          <h2>NCERT Class 9 &amp; 10 Complete 26-Chapter Bilingual Science Index</h2>
          <ul>
            ${NCERT_SEO_CHAPTERS.map(
              (c) => `<li><a href="${escapeHtml(c.path)}" style="color:#5eead4;">${escapeHtml(c.classLabel)} ${escapeHtml(c.subjectLabel)} Ch ${c.chapterNumber}: ${escapeHtml(c.titleEn)} (${escapeHtml(c.titleHi)})</a> — ${c.pyqHits}+ RRB PYQs</li>`
            ).join('\n')}
          </ul>
        </section>
        <section style="margin-top:20px;">
          <h2>Railway Mathematics Mastery Curriculum (Active Masterclasses &amp; Track Roadmap)</h2>
          ${renderHtmlTable(
            ['Ch #', 'Chapter Name', 'Track', 'Status'],
            MATHS_CHAPTER_CATALOG.map((m) => [
              `Ch ${m.chapterNumber}`,
              m.taxonomyChapterName || m.id,
              m.trackId,
              m.status === 'live' ? 'LIVE Multi-Method Solved PYQs + SVG Labs' : 'Included Upcoming Release',
            ])
          )}
        </section>
        <p>Read downloadable formula reference guides: <a href="/guides/physics-chemistry-railway-formulas" style="color:#5eead4;">Physics &amp; Chemistry Formulas</a> and <a href="/guides/maths-reasoning-railway-formulas" style="color:#5eead4;">Maths &amp; Reasoning Formulas</a>.</p>
      </article>`;
  } else if (route.routeKey === 'notes') {
    const groups = [
      { title: 'Class 9 NCERT Science Chapters (New 2026–27 Edition)', list: NCERT_SEO_CHAPTERS.filter((c) => c.classId === 'class9') },
      { title: 'Class 10 NCERT Science Chapters (Board + Railway Core)', list: NCERT_SEO_CHAPTERS.filter((c) => c.classId === 'class10') },
    ];
    mainInner = `
      <article>
        <h1>${escapeHtml(route.title)}</h1>
        <p>${escapeHtml(route.description)}</p>
        ${groups
          .map(
            (grp) => `<section style="margin-top:22px;">
              <h2>${escapeHtml(grp.title)}</h2>
              <ul>
                ${grp.list
                  .map(
                    (c) => `<li style="margin-bottom:10px;"><a href="${escapeHtml(c.path)}" style="color:#5eead4;font-weight:700;">${escapeHtml(c.subjectLabel)} Ch ${c.chapterNumber}: ${escapeHtml(c.titleEn)} (${escapeHtml(c.titleHi)})</a> — ${c.pyqHits}+ RRB PYQs • ${escapeHtml(c.taglineEn)}</li>`
                  )
                  .join('\n')}
              </ul>
            </section>`
          )
          .join('\n')}
        <p style="margin-top:20px;">Also explore <a href="/tools/ncert-chapter-quiz" style="color:#5eead4;">NCERT 26-Chapter PYQ Quizzer</a> and <a href="/free-pdfs" style="color:#5eead4;">Free Printable Science PDFs</a>.</p>
      </article>`;
  } else if (isStudyPlanRoute(route.routeKey)) {
    const plan = getStudyPlanBySlug(extractStudyPlanSlug(route.routeKey));
    const hi = route.routeKey.startsWith('hi/');
    const faqs = studyPlanFaqs(plan, hi ? 'hi' : 'en');
    mainInner = `
      <article style="background:#ffffff;color:#1C2733;border:1px solid #DFE3E8;border-radius:8px;padding:24px;font-size:15px;line-height:1.65;">
        <p style="margin-top:0;"><a href="${hi ? '/hi' : '/'}" style="color:#1D6FB8;">${hi ? 'होम' : 'Home'}</a> › <a href="${hi ? `/hi/${plan.examRoute}` : plan.examHref}" style="color:#1D6FB8;">${escapeHtml(plan.nameEn)}</a> › ${hi ? '30-दिन अध्ययन योजना' : '30-Day Study Plan'}</p>
        <h1 style="color:#102A43;">${hi ? `${escapeHtml(plan.nameHi)} 30-दिन अध्ययन योजना` : `${escapeHtml(plan.nameEn)} 30-Day Study Plan`}</h1>
        <p>${hi ? 'यह सुझाई गई दोहराव योजना सिलेबस और पिछले वर्षों के प्रश्नों के अध्याय-भार पर आधारित है — सबसे ज़्यादा पूछे जाने वाले अध्याय पहले। यह आधिकारिक कार्यक्रम नहीं है; परीक्षा तारीख़ के लिए RRB नोटिफिकेशन देखें।' : 'A suggested day-by-day revision plan built from the syllabus and previous-year chapter weightage — highest-volume chapters first. This is not an official schedule; check the RRB notification for exam dates.'}</p>
        <p>${escapeHtml(hi ? plan.patternHi : plan.patternEn)}</p>
        ${plan.days.map((d) => `
        <section style="margin-top:18px;border-top:1px solid #EEF1F4;padding-top:12px;">
          <h2 style="color:#102A43;font-size:17px;">${hi ? `दिन ${d.day}` : `Day ${d.day}`}: ${escapeHtml(hi ? d.focusHi : d.focusEn)}</h2>
          <ul>${(hi ? d.tasksHi : d.tasksEn).map((t) => `<li>${escapeHtml(t)}</li>`).join('')}</ul>
          <p>${d.links.map((l) => `<a href="${escapeHtml(l.href)}" style="color:#1D6FB8;font-weight:600;margin-right:14px;">${escapeHtml(hi ? l.labelHi || l.label : l.label)}</a>`).join('')}</p>
        </section>`).join('\n')}
        <section style="margin-top:24px;">
          <h2 style="color:#102A43;">${hi ? 'अक्सर पूछे जाने वाले प्रश्न' : 'Frequently asked questions'}</h2>
          ${faqs.map((f) => `<details style="border-top:1px solid #EEF1F4;padding:10px 0;"><summary><strong>${escapeHtml(f.q)}</strong></summary><p>${escapeHtml(f.a)}</p></details>`).join('\n')}
        </section>
      </article>`;
  } else if (isNotesCategoryRoute(route.routeKey)) {
    const cat = getNotesCategoryBySlug(extractNotesCategorySlug(route.routeKey));
    const others = NOTES_CATEGORIES.filter((c) => c.slug !== cat.slug);
    mainInner = `
      <article style="background:#ffffff;color:#1C2733;border:1px solid #DFE3E8;border-radius:8px;padding:24px;font-size:15px;line-height:1.65;">
        <p style="margin-top:0;"><a href="/" style="color:#1D6FB8;">Home</a> › <a href="/notes" style="color:#1D6FB8;">Notes</a> › ${escapeHtml(cat.name)} Notes</p>
        <h1 style="color:#102A43;">${escapeHtml(cat.name)} Notes for Railway Exams</h1>
        <p>${escapeHtml(cat.nameHi)} · ${cat.count} study items</p>
        <p>${escapeHtml(cat.blurb)}</p>
        <p>
          <a href="/mock-tests" style="display:inline-block;margin:0 8px 8px 0;padding:10px 18px;border-radius:8px;font-weight:600;text-decoration:none;background:#C24E0A;color:#ffffff;">Free mock tests</a>
          <a href="/pyq-explorer" style="display:inline-block;margin:0 8px 8px 0;padding:10px 18px;border-radius:8px;font-weight:600;text-decoration:none;background:#ffffff;color:#102A43;border:1px solid #C3CCD4;">21,483+ PYQ bank</a>
          <a href="/tools/rrb-answer-key-calculator" style="display:inline-block;margin:0 8px 8px 0;padding:10px 18px;border-radius:8px;font-weight:600;text-decoration:none;background:#ffffff;color:#102A43;border:1px solid #C3CCD4;">Answer key checker</a>
          <a href="/free-pdfs" style="display:inline-block;margin:0 8px 8px 0;padding:10px 18px;border-radius:8px;font-weight:600;text-decoration:none;background:#ffffff;color:#102A43;border:1px solid #C3CCD4;">Free formula PDF sheets</a>
          <a href="/daily-quiz" style="display:inline-block;margin:0 8px 8px 0;padding:10px 18px;border-radius:8px;font-weight:600;text-decoration:none;background:#ffffff;color:#102A43;border:1px solid #C3CCD4;">Daily quiz</a>
        </p>
        <section style="margin-top:24px;">
          <h2 style="color:#102A43;">All ${escapeHtml(cat.name)} notes &amp; guides (${cat.count})</h2>
          <ul>
            ${cat.items.map((item) => `<li style="margin-bottom:8px;"><a href="${escapeHtml(item.href)}" style="color:#1D6FB8;font-weight:600;">${escapeHtml(item.title)}</a> — ${escapeHtml(item.subtitle)}</li>`).join('\n')}
          </ul>
        </section>
        <section style="margin-top:24px;">
          <h2 style="color:#102A43;">Practise ${escapeHtml(cat.name)} PYQs</h2>
          <ul>
            ${cat.pyqLinks.map((l) => `<li><a href="${escapeHtml(l.href)}" style="color:#1D6FB8;">${escapeHtml(l.label)}</a></li>`).join('\n')}
          </ul>
          <h3 style="color:#102A43;">Other subject notes</h3>
          <ul>
            ${others.map((c) => `<li><a href="${c.path}" style="color:#1D6FB8;">${escapeHtml(c.name)} notes (${c.count})</a></li>`).join('\n')}
          </ul>
        </section>
        <section style="margin-top:24px;">
          <h2 style="color:#102A43;">Frequently asked questions</h2>
          ${notesCategoryFaqs(cat).map((f) => `<details style="border-top:1px solid #EEF1F4;padding:10px 0;"><summary><strong>${escapeHtml(f.q)}</strong></summary><p>${escapeHtml(f.a)}</p></details>`).join('\n')}
        </section>
      </article>`;
  } else if (isNcertNotesRoute(route.routeKey)) {
    const noteMeta = getNcertSeoBySlug(extractNcertNoteSlug(route.routeKey));
    const chapterData = noteMeta ? extra.ncertDataMap?.get(noteMeta.chapterId) : null;
    if (noteMeta) {
      const quickBullets = (chapterData?.quickRevision60Sec || []).map((item) =>
        cleanReadableText(pickLocalized(item, 'en'))
      );
      const quickBulletsHi = (chapterData?.quickRevision60Sec || []).map((item) =>
        cleanReadableText(pickLocalized(item, 'hi'))
      );
      const secTitles = (chapterData?.sections || []).map((s) => ({
        en: cleanReadableText(pickLocalized(s.title, 'en')),
        hi: cleanReadableText(pickLocalized(s.title, 'hi')),
        tag: cleanReadableText(pickLocalized(s.summaryTag, 'en')),
      }));
      const traps = (chapterData?.confusionBreakers || []).map((cb) => {
        const norm = normalizeConfusionBreaker(cb);
        return [
          cleanReadableText(pickLocalized(norm.heading, 'en')),
          cleanReadableText(pickLocalized(norm.leftCard, 'en')),
          cleanReadableText(pickLocalized(norm.rightCard, 'en')),
        ];
      });
      const samplePyqs = (chapterData?.pyqBank || chapterData?.pyqs || []).slice(0, 6);
      const siblingNotes = NCERT_SEO_CHAPTERS.filter(
        (n) => n.chapterId !== noteMeta.chapterId && (n.classId === noteMeta.classId || n.subjectId === noteMeta.subjectId)
      ).slice(0, 8);

      mainInner = `
        <article>
          <p><a href="/notes" style="color:#5eead4;">← All 26 NCERT Class 9 &amp; 10 Science Chapters</a> | <a href="/super-coaching" style="color:#5eead4;">Open Interactive Visual Labs</a></p>
          <h1>NCERT ${escapeHtml(noteMeta.classLabel)} ${escapeHtml(noteMeta.subjectLabel)} Chapter ${noteMeta.chapterNumber}: ${escapeHtml(noteMeta.titleEn)} (${escapeHtml(noteMeta.titleHi)})</h1>
          <p>${escapeHtml(noteMeta.taglineEn)}</p>
          <p>${escapeHtml(noteMeta.taglineHi)}</p>
          ${chapterData?.weightageBars?.length ? `<section style="margin-top:20px;">
            <h2>Railway CBT Exam Weightage Breakdown (${noteMeta.pyqHits}+ PYQ Hits)</h2>
            ${renderHtmlTable(
              ['Topic Area', 'Estimated Chapter Weightage'],
              chapterData.weightageBars.map((w) => [cleanReadableText(pickLocalized(w.label, 'en')), `${w.pct}%`])
            )}
          </section>` : ''}
          ${quickBullets.length ? `<section style="margin-top:20px;">
            <h2>60-Second Rapid Revision Highlights (English &amp; Hindi)</h2>
            <ul>${quickBullets.map((b, idx) => `<li>${escapeHtml(b)}${quickBulletsHi[idx] ? `<br/><span style="color:#94a3b8;">${escapeHtml(quickBulletsHi[idx])}</span>` : ''}</li>`).join('\n')}</ul>
          </section>` : ''}
          ${secTitles.length ? `<section style="margin-top:20px;">
            <h2>Complete Chapter Sections Covered</h2>
            <ol>${secTitles.map((s) => `<li><strong>${escapeHtml(s.en)}</strong> (${escapeHtml(s.hi)})${s.tag ? ` — ${escapeHtml(s.tag)}` : ''}</li>`).join('\n')}</ol>
          </section>` : ''}
          ${traps.length ? `<section style="margin-top:20px;">
            <h2>Common RRB Exam Traps &amp; Confusion Breakers</h2>
            ${renderHtmlTable(['Concept Pair / Trap', 'Key Fact / Truth', 'Common Exam Trap / Contrast'], traps)}
          </section>` : ''}
          ${samplePyqs.length ? `<section style="margin-top:20px;">
            <h2>Verified Railway Previous Year Questions (RRB ALP / Group D / NTPC / Technician)</h2>
            ${samplePyqs
              .map((q, idx) => {
                const qEn = cleanReadableText(pickLocalized(q.question, 'en'));
                const qHi = cleanReadableText(pickLocalized(q.question, 'hi'));
                const ans = Array.isArray(q.options?.en) ? cleanReadableText(q.options.en[q.correctIndex]) : '';
                const sol = cleanReadableText(pickLocalized(q.solution || q.explanation, 'en'));
                return `<div style="margin:12px 0;padding:12px;border:1px solid #1e293b;border-radius:8px;">
                  <p><strong>Q${idx + 1} (${escapeHtml(q.examTag || 'RRB PYQ')}):</strong> ${escapeHtml(qEn)}</p>
                  ${qHi ? `<p style="color:#cbd5e1;">${escapeHtml(qHi)}</p>` : ''}
                  <p style="color:#5eead4;"><strong>Answer:</strong> ${escapeHtml(ans)}${sol ? ` — ${escapeHtml(sol)}` : ''}</p>
                </div>`;
              })
              .join('\n')}
          </section>` : ''}
          <section style="margin-top:22px;">
            <h2>Related NCERT Class 9 &amp; 10 Science Chapter Notes</h2>
            <ul>
              ${siblingNotes.map((s) => `<li><a href="${escapeHtml(s.path)}" style="color:#5eead4;">${escapeHtml(s.classLabel)} ${escapeHtml(s.subjectLabel)} Ch ${s.chapterNumber}: ${escapeHtml(s.titleEn)}</a></li>`).join('\n')}
            </ul>
          </section>
        </article>`;
    }
  } else if (route.routeKey === 'rrb') {
    mainInner = `
      <article style="background:#ffffff;color:#1C2733;border:1px solid #DFE3E8;border-radius:8px;padding:24px;font-size:15px;line-height:1.65;">
        <p style="margin-top:0;"><a href="/" style="color:#1D6FB8;">Home</a> › RRB Zones</p>
        <h1 style="color:#102A43;">All 21 RRB Zones — Official Websites, Cutoffs &amp; Notices</h1>
        <p>Choose your Railway Recruitment Board to open its official website link, see its competition level, and check expected safe-score benchmarks for ALP, NTPC and Group D.</p>
        <section style="margin-top:20px;">
          <h2 style="color:#102A43;">All 21 Railway Recruitment Boards — Official Links, Regions &amp; Safe Cutoff Hubs</h2>
          <ul>
            ${RRB_ZONE_SEO_ENTRIES.map(
              (z) => `<li style="margin-bottom:10px;"><a href="${escapeHtml(z.path)}" style="color:#1D6FB8;font-weight:700;">${escapeHtml(z.name)} (${escapeHtml(z.code)})</a> — ${escapeHtml(z.railwayZone)} (${escapeHtml(z.states)}) • Competition: ${escapeHtml(z.competition)} • Official: <a href="${escapeHtml(z.officialUrl)}" rel="noopener noreferrer" style="color:#1D6FB8;">${escapeHtml(z.officialUrl)}</a></li>`
            ).join('\n')}
          </ul>
        </section>
      </article>`;
  } else if (isRrbZoneRoute(route.routeKey)) {
    const zone = getRrbZoneSeoBySlug(extractRrbZoneSlug(route.routeKey));
    if (zone) {
      const cutoffRows = ZONE_SEO_CUTOFF_TRACKS.map((tr) => {
        const bm = getCutoffBenchmark(tr.test, zone.code);
        return [
          tr.label,
          tr.test.maxMarks,
          ...CUTOFF_CATEGORIES.map((cat) => bm.cutoffs?.[cat] ?? '-'),
        ];
      });
      const directNotices = matchNoticesForZone(extra.liveNotices || [], zone);
      const displayNotices = (directNotices.length > 0 ? directNotices : (extra.liveNotices || [])).slice(0, 8);
      const zoneFaqs = buildZoneStaticFaqs(zone, cutoffRows[0]?.[2] ?? zone.expectedCutoff, cutoffRows[5]?.[2] ?? 62);
      const lightTable = (headers, rows) =>
        `<div style="overflow-x:auto;margin:12px 0;"><table style="width:100%;border-collapse:collapse;border:1px solid #DFE3E8;font-size:15px;"><thead><tr style="background:#F7F8FA;color:#102A43;">${headers.map((h) => `<th style="padding:8px 10px;border:1px solid #DFE3E8;text-align:left;">${escapeHtml(h)}</th>`).join('')}</tr></thead><tbody>${rows.map((r) => `<tr>${r.map((c) => `<td style="padding:8px 10px;border:1px solid #DFE3E8;vertical-align:top;">${escapeHtml(String(c ?? ''))}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;

      mainInner = `
        <article style="background:#ffffff;color:#1C2733;border:1px solid #DFE3E8;border-radius:8px;padding:24px;font-size:15px;line-height:1.65;">
          <p style="margin-top:0;"><a href="/" style="color:#1D6FB8;">Home</a> › <a href="/rrb" style="color:#1D6FB8;">RRB Zones</a> › ${escapeHtml(zone.name)} (${escapeHtml(zone.code)})</p>
          <h1 style="color:#102A43;">${escapeHtml(zone.name)} (${escapeHtml(zone.code)}) — Official Website, Notice Today 2026: Vacancy, Admit Card, Result &amp; Cutoff</h1>
          <p>${escapeHtml(zone.name)} is the Railway Recruitment Board for ${escapeHtml(zone.railwayZone)} covering ${escapeHtml(zone.states)}. Get instant zone notice alerts, verified official portal links, category-wise safe-score benchmarks for ALP, NTPC, Technician and Group D, plus free bilingual CBT mocks and PYQs without login.</p>
          <p>
            <a href="https://t.me/RRB_Alerts_Official" rel="noopener noreferrer" style="display:inline-block;margin:0 8px 8px 0;padding:10px 18px;border-radius:8px;font-weight:600;text-decoration:none;background:#C24E0A;color:#ffffff;">Get Free ${escapeHtml(zone.code)} Notice Alerts</a>
            <a href="/mock-tests" style="display:inline-block;margin:0 8px 8px 0;padding:10px 18px;border-radius:8px;font-weight:600;text-decoration:none;background:#102A43;color:#ffffff;">Attempt a Free CBT Mock</a>
            <a href="${escapeHtml(zone.officialUrl)}" rel="noopener noreferrer" style="display:inline-block;margin:0 8px 8px 0;padding:10px 18px;border-radius:8px;font-weight:600;text-decoration:none;background:#ffffff;color:#102A43;border:1px solid #C3CCD4;">Official ${escapeHtml(zone.code)} Portal</a>
            <a href="/daily-quiz" style="display:inline-block;margin:0 8px 8px 0;padding:10px 18px;border-radius:8px;font-weight:600;text-decoration:none;background:#ffffff;color:#102A43;border:1px solid #C3CCD4;">Today's Daily Quiz</a>
          </p>
          <ul>
            <li><strong>Official Website:</strong> <a href="${escapeHtml(zone.officialUrl)}" rel="noopener noreferrer" style="color:#1D6FB8;">${escapeHtml(zone.officialUrl)}</a></li>
            <li><strong>Railway Zone:</strong> ${escapeHtml(zone.railwayZone)}</li>
            <li><strong>States / Coverage:</strong> ${escapeHtml(zone.states)}</li>
            <li><strong>Competition Tier:</strong> ${escapeHtml(zone.competition)}</li>
          </ul>
          <section style="margin-top:22px;">
            <h2 style="color:#102A43;">Prepare for exams recruited through ${escapeHtml(zone.name)}</h2>
            <ul>
              <li><a href="/rrb-ntpc" style="color:#1D6FB8;">NTPC pattern &amp; syllabus</a> · <a href="/mock-tests?exam=ntpc-grad" style="color:#1D6FB8;">NTPC Graduate mock tests</a> · <a href="/mock-tests?exam=ntpc-ug" style="color:#1D6FB8;">NTPC UG (12th) mock tests</a> · <a href="/rrb-ntpc-cutoff" style="color:#1D6FB8;">NTPC expected cutoff</a></li>
              <li><a href="/rrb-alp" style="color:#1D6FB8;">ALP pattern &amp; syllabus</a> · <a href="/mock-tests?exam=alp" style="color:#1D6FB8;">ALP mock tests</a> · <a href="/rrb-alp-cutoff" style="color:#1D6FB8;">ALP expected cutoff</a></li>
              <li><a href="/rrb-group-d" style="color:#1D6FB8;">Group D pattern &amp; syllabus</a> · <a href="/mock-tests?exam=groupd" style="color:#1D6FB8;">Group D mock tests</a> · <a href="/rrb-group-d-cutoff" style="color:#1D6FB8;">Group D expected cutoff</a></li>
              <li><a href="/pyq-explorer" style="color:#1D6FB8;">Topic-wise previous-year questions (PYQs)</a> · <a href="/daily-quiz" style="color:#1D6FB8;">Today's daily quiz (10 questions)</a></li>
              <li><a href="/tools/rrb-admit-card-links" style="color:#1D6FB8;">Admit card download links for all 21 zones</a> · <a href="/cutoff-predictor" style="color:#1D6FB8;">Cutoff predictor from real answer-key scores</a></li>
            </ul>
          </section>
          <section style="margin-top:22px;">
            <h2 style="color:#102A43;">${escapeHtml(zone.name)} Expected Safe Cutoff Benchmarks</h2>
            <p>Category-wise (UR / OBC / EWS / SC / ST) safe-score targets at this zone's ${escapeHtml(zone.competition)} competition level. These are <strong>expected benchmarks (estimates)</strong> for preparation, not official RRB cutoffs.</p>
            ${lightTable(['Exam Stage', 'Max Marks', ...CUTOFF_CATEGORIES], cutoffRows)}
            <p style="color:#68707A;font-size:13px;">ALP CBT-2 Part B (ITI trade test) has a fixed official qualifying rule of 35% for all zones and categories.</p>
          </section>
          ${displayNotices.length ? `<section style="margin-top:22px;">
            <h2 style="color:#102A43;">${directNotices.length > 0 ? `${escapeHtml(zone.name)} Latest Notices` : 'Latest Railway Recruitment Board Notices'}</h2>
            <ul>
              ${displayNotices.map((n) => `<li><strong>[${escapeHtml(n.source || 'RRB')}${n.cen ? ` • CEN ${escapeHtml(n.cen)}` : ''}]</strong> ${escapeHtml(n.headline)} (${escapeHtml(n.published || '')})</li>`).join('\n')}
            </ul>
          </section>` : ''}
          <section style="margin-top:22px;">
            <h2 style="color:#102A43;">Check your ${escapeHtml(zone.name)} answer key score</h2>
            <p>After your exam, paste your Digialm answer key URL to check your score and zone rank for ${escapeHtml(zone.code)}:</p>
            <ul>
              <li><a href="/tools/rrb-alp-answer-key-calculator" style="color:#1D6FB8;">ALP CBT-1/2 (${escapeHtml(zone.code)})</a></li>
              <li><a href="/tools/rrb-ntpc-answer-key-calculator" style="color:#1D6FB8;">NTPC Grad/UG (${escapeHtml(zone.code)})</a></li>
              <li><a href="/tools/rrb-group-d-answer-key-calculator" style="color:#1D6FB8;">Group D Level-1 (${escapeHtml(zone.code)})</a></li>
              <li><a href="/tools/rrb-technician-je-answer-key-calculator" style="color:#1D6FB8;">Technician / JE (${escapeHtml(zone.code)})</a></li>
              <li><a href="/tools/rrb-answer-key-calculator" style="color:#1D6FB8;">All-in-one answer key checker</a></li>
              <li><a href="/tools/rrb-cutoff-competition-archive" style="color:#1D6FB8;">Compare all zones' cutoffs</a></li>
            </ul>
          </section>
          <section style="margin-top:22px;">
            <h2 style="color:#102A43;">${escapeHtml(zone.name)} (${escapeHtml(zone.code)}) Frequently Asked Questions</h2>
            ${zoneFaqs
              .map(
                ([q, a], i) => `<details${i === 0 ? ' open' : ''} style="border-top:1px solid #EEF1F4;padding:10px 0;">
              <summary><strong>${escapeHtml(q)}</strong></summary>
              <p>${escapeHtml(a)}</p>
            </details>`
              )
              .join('\n')}
            <p style="color:#68707A;font-size:13px;">RailwayPrep is an independent practice portal and is not affiliated with Indian Railways or the Railway Recruitment Boards. Always verify notifications, dates and eligibility on the official ${escapeHtml(zone.name)} website linked above.</p>
          </section>
          <section style="margin-top:22px;">
            <h2 style="color:#102A43;">Explore other RRB zones</h2>
            <ul>
              ${RRB_ZONE_SEO_ENTRIES.filter((z) => z.code !== zone.code)
                .map((z) => `<li><a href="${escapeHtml(z.path)}" style="color:#1D6FB8;">${escapeHtml(z.name)} (${escapeHtml(z.code)})</a> — ${escapeHtml(z.competition)} Competition</li>`)
                .join('\n')}
            </ul>
          </section>
        </article>`;
    }
  } else if (route.routeKey === 'mock-tests') {
    mainInner = `
      <article>
        <h1>${escapeHtml(route.title)}</h1>
        <p>${escapeHtml(route.description)}</p>
        <section style="margin-top:20px;">
          <h2>Official Bilingual CBT Test Series Architecture (2,410+ Tests)</h2>
          ${renderHtmlTable(
            ['Test Series Track', 'Paper Structure', 'Access Tier', 'Marking Pattern'],
            [
              ['RRB ALP 2026 CBT-1 (CEN 01/2026)', '9 Full Shifts (75 Qs / 60 Mins) + Subject Sectionals', 'Shift 1 Free (No Login) • Shifts 2–3 Free Login', '+1 Correct, -0.33 Negative'],
              ['RRB ALP 2025 CBT-1 Solved Papers', '10 Official Shift Papers + Topic Sectionals', 'Shift 1 Free • Full Series via Pass Pro / Referral', '+1 Correct, -0.33 Negative'],
              ['RRB ALP CBT-2 Part A & 15 ITI Trades', '2 Part-A Shifts (100 Qs) + 30 Technical Trade Tests', 'Part-A & Trade Shift 1 Free • 35% Trade Gauge', '+1 Correct, -0.33 Negative'],
              ['RRB NTPC Graduate CBT-1 (CEN 06/2025 & CEN 05/2024)', '71 Official Shifts (24 Mar 2026 + 47 Jun 2025 • 355 Sectionals)', 'Shift 1 + 5 Sectionals Free per Cycle', '+1 Correct, -0.33 Negative'],
              ['RRB NTPC UG CBT-1 (CEN 06/2024)', '57 Official Shifts (GA 40, Maths 30, Reasoning 30)', 'Shift 1 + 3 Sectionals Free', '+1 Correct, -0.33 Negative'],
              ['RRB Group D Level-1 (CEN 09/2025)', '48 Official 100-Q Bilingual Shifts + Sectionals', 'Shift 1 + 4 Sectionals Free', '+1 Correct, -0.33 Negative'],
              ['RRB Technician Grade III (CEN 02/2024)', '23 Full 100-Q Shifts + 92 Subject Sectionals', 'Shift 1 + 4 Sectionals Free', '+1 Correct, -0.33 Negative'],
            ]
          )}
        </section>
        <section style="margin-top:20px;">
          <h2>Official Railway Recruitment Exam Stages &amp; Passing Rules</h2>
          ${renderHtmlTable(
            ['Exam Track', 'Official Notification', 'Total Vacancies', 'Selection Stages'],
            RAILWAY_SYLLABUS.slice(0, 6).map((ex) => [
              ex.name,
              ex.notificationNo || 'Official CEN',
              ex.totalVacancies,
              (ex.stages || []).map((s) => `${s.stageName} (${s.passPercentage || ''})`).join(' | '),
            ])
          )}
        </section>
        <section style="margin-top:18px;">
          <h2>Post-Test Analytics, Mistake Notebook &amp; Offline PDFs</h2>
          <ul>
            <li>Instant raw score, +1 / -0.33 negative marking deduction analysis, accuracy percentage, and per-question speed radar.</li>
            <li>Mistake Notebook automatic capture with SM-2 Spaced Repetition (Day 1 → Day 3 → Day 7 → Day 21) CBT re-tests.</li>
            <li>Printable bilingual A4 Shift PDF exports and <a href="/guides/21-rrb-zones-expected-cutoff-guide" style="color:#5eead4;">Zone-Wise Expected Cutoff Benchmarks</a>.</li>
          </ul>
        </section>
      </article>`;
  } else if (route.routeKey === 'pyq-explorer') {
    mainInner = `
      <article>
        <h1>${escapeHtml(route.title)}</h1>
        <p>${escapeHtml(route.description)}</p>
        <section style="margin-top:20px;">
          <h2>5-Level Structured PYQ Filtering &amp; Custom Mini-CBT Generator</h2>
          <p>Browse 21,483+ official bilingual Railway previous year questions sorted step-by-step across Exam → Recruitment Cycle → Subject (Mathematics, General Science, Reasoning, General Awareness, Basic Science &amp; Engg) → Chapter → Topic.</p>
          <ul>
            <li>Launch custom 10, 15, or 25-question timed Mini CBT drills on any weak chapter.</li>
            <li>Star doubtful PYQs for instant cloud-synced bookmark revision across desktop and mobile.</li>
            <li>Sync wrong answers automatically into your Mistake Notebook for targeted Day 1 / Day 3 / Day 7 / Day 21 recall drills.</li>
          </ul>
        </section>
        <section style="margin-top:20px;">
          <h2>Quick Maths &amp; Science Formula Highlights</h2>
          ${renderHtmlTable(
            ['Subject', 'High-Yield Topic', 'Sample Golden Tip'],
            [
              ...CHEATSHEETS_DATA.physics.map((p) => ['Physics', p.topic, p.examTip]),
              ...CHEATSHEETS_DATA.chemistry.map((c) => ['Chemistry', c.topic, c.examTip]),
              ...CHEATSHEETS_DATA.maths.map((m) => ['Mathematics', m.topic, m.examTip]),
            ]
          )}
        </section>
      </article>`;
  } else if (route.routeKey === 'hi') {
    mainInner = `
      <article style="background:#ffffff;color:#1C2733;border:1px solid #DFE3E8;border-radius:8px;padding:24px;font-size:15px;line-height:1.65;">
        <p style="margin-top:0;"><strong>हिंदी</strong> | <a href="/" style="color:#1D6FB8;">English</a></p>
        <h1 style="color:#102A43;">रेलवे परीक्षा की तैयारी हिंदी में — मॉक टेस्ट, PYQ और डेली क्विज़</h1>
        <p>${escapeHtml(route.description)}</p>
        <section style="margin-top:22px;">
          <h2 style="color:#102A43;">परीक्षा चुनें</h2>
          <ul>
            <li><a href="/hi/rrb-ntpc" style="color:#1D6FB8;">RRB NTPC — CBT-1 और CBT-2 पैटर्न, सिलेबस और मॉक टेस्ट</a></li>
            <li><a href="/hi/rrb-alp" style="color:#1D6FB8;">RRB ALP — CBT-1 और CBT-2 पैटर्न, सिलेबस और मॉक टेस्ट</a></li>
            <li><a href="/hi/rrb-group-d" style="color:#1D6FB8;">RRB Group D (Level-1) — CBT पैटर्न, सिलेबस और मॉक टेस्ट</a></li>
            <li><a href="/hi/rrb-rpf" style="color:#1D6FB8;">RPF SI और Constable — CBT पैटर्न, सिलेबस और प्रैक्टिस सेट</a></li>
            <li><a href="/hi/rrb-technician" style="color:#1D6FB8;">RRB Technician Grade I और III — CBT पैटर्न, सिलेबस और मॉक टेस्ट</a></li>
            <li><a href="/hi/rrb-je" style="color:#1D6FB8;">RRB JE (Junior Engineer) — CBT-1 और CBT-2 पैटर्न, सिलेबस और प्रैक्टिस सेट</a></li>
            <li><a href="/hi/daily-quiz" style="color:#1D6FB8;">रोज़ का डेली क्विज़ (10 प्रश्न)</a></li>
          </ul>
        </section>
        <section style="margin-top:22px;">
          <h2 style="color:#102A43;">अभ्यास शुरू करें और सरकारी भर्ती विवरण देखें</h2>
          <ul>
            <li><a href="/mock-tests" style="color:#1D6FB8;">सभी 2,410+ द्विभाषी रेलवे मॉक टेस्ट</a></li>
            <li><a href="/pyq-explorer" style="color:#1D6FB8;">21,483+ विषयवार पिछले वर्षों के प्रश्न (PYQ)</a></li>
            <li><a href="/syllabus" style="color:#1D6FB8;">पूरा सिलेबस और चयन चरण</a></li>
            <li><a href="/hi/tools/free-railway-tools" style="color:#1D6FB8;">मुफ़्त सैलरी, पात्रता, टाइपिंग व नॉर्मलाइज़ेशन टूल्स</a></li>
          </ul>
          ${renderHtmlTable(
            ['भर्ती परीक्षा', 'रिक्तियाँ / अधिसूचना', 'प्रमुख चयन चरण'],
            RAILWAY_SYLLABUS.slice(0, 6).map((ex) => [
              ex.shortName || ex.name,
              `${ex.totalVacancies} (${ex.notificationNo || 'CEN'})`,
              (ex.stages || []).map((s) => s.stageName).join(' → '),
            ])
          )}
          <p style="color:#68707A;font-size:13px;">RailwayPrep एक स्वतंत्र अभ्यास पोर्टल है और भारतीय रेल या रेलवे भर्ती बोर्डों से संबद्ध नहीं है। नवीनतम अधिसूचना, तिथियाँ और योग्यता हमेशा अपने ज़ोन की आधिकारिक RRB वेबसाइट पर ज़रूर जाँचें।</p>
        </section>
      </article>`;
  } else if (route.routeKey === 'hi/daily-quiz') {
    mainInner = `
      <article style="background:#ffffff;color:#1C2733;border:1px solid #DFE3E8;border-radius:8px;padding:24px;font-size:15px;line-height:1.65;">
        <p style="margin-top:0;"><strong>हिंदी</strong> | <a href="/daily-quiz" style="color:#1D6FB8;">English</a></p>
        <h1 style="color:#102A43;">रोज़ का रेलवे डेली क्विज़ — ${new Date().toLocaleDateString('hi-IN', { day: 'numeric', month: 'long', year: 'numeric' })}</h1>
        <p>${escapeHtml(route.description)}</p>
        <p>
          <a href="/mock-tests" style="color:#1D6FB8;">पूरे CBT मॉक टेस्ट</a> ·
          <a href="/pyq-explorer" style="color:#1D6FB8;">विषयवार PYQ</a> ·
          <a href="/hi/rrb-alp" style="color:#1D6FB8;">RRB ALP</a> ·
          <a href="/hi/rrb-ntpc" style="color:#1D6FB8;">RRB NTPC</a> ·
          <a href="/hi/rrb-group-d" style="color:#1D6FB8;">RRB Group D</a> ·
          <a href="https://t.me/RailwayPrep_Official" style="color:#1D6FB8;">Telegram पर डेली क्विज़ (@RailwayPrep_Official)</a>
        </p>
        <section style="margin-top:20px;">
          <h2 style="color:#102A43;">रोज़ 10 मिनट का अभ्यास क्यों ज़रूरी है?</h2>
          <p>रोज़ का छोटा अभ्यास गणना की गति बढ़ाता है और नेगेटिव मार्किंग (-1/3) की छोटी गलतियाँ घटाता है। डेली क्विज़ या मॉक टेस्ट पूरा करने से आपकी स्टडी स्ट्रीक बनी रहती है। प्रश्न हिंदी और English दोनों में उपलब्ध हैं और हल तुरंत मिलता है।</p>
          ${renderHtmlTable(
            ['स्ट्रीक लक्ष्य', 'शर्त', 'फायदा'],
            [
              ['पहला कदम', 'पहला CBT टेस्ट या डेली क्विज़ पूरा करें', 'गति और सटीकता का बेसलाइन ट्रैकिंग'],
              ['3-दिन स्पार्क', 'लगातार 3 दिन अभ्यास करें', 'गणित व विज्ञान सूत्रों का नियमित रिवीज़न'],
              ['7-दिन फोकस', 'लगातार 7 दिन अभ्यास जारी रखें', 'Mistake Notebook से कमज़ोर टॉपिक सुधार'],
              ['रेल वॉरियर', '10+ पूरे प्रैक्टिस सेट पूरा करें', '90 मिनट की CBT परीक्षा सहनशक्ति निर्माण'],
              ['80%+ स्नाइपर', 'किसी टेस्ट में 80%+ शुद्ध सटीकता पाएँ', 'नेगेटिव मार्किंग के अनावश्यक नुकसान से बचाव'],
            ]
          )}
          <h2 style="color:#102A43;">डेली क्विज़ में शामिल प्रमुख विषय</h2>
          <ul>
            ${[...CHEATSHEETS_DATA.physics, ...CHEATSHEETS_DATA.chemistry, ...CHEATSHEETS_DATA.maths]
              .map((item) => `<li><strong>${escapeHtml(item.topic)}:</strong> ${escapeHtml(item.examTip)}</li>`)
              .join('\n')}
          </ul>
          <p><a href="/hi/tools/railway-marks-normalisation-calculator" style="color:#1D6FB8;">नॉर्मलाइज़ेशन कैलकुलेटर</a> · <a href="/hi/rrb" style="color:#1D6FB8;">सभी 21 RRB ज़ोन पोर्टल</a> · <a href="/notes" style="color:#1D6FB8;">NCERT विज्ञान नोट्स</a></p>
        </section>
      </article>`;
  } else if (route.routeKey === 'live-tests' || route.routeKey === 'challenge' || route.routeKey === 'leaderboard' || route.routeKey === 'ai-personal-mock' || route.routeKey === 'cutoff-predictor' || route.routeKey === 'shift-wise-marks-analysis') {
    const isChallenge = route.routeKey === 'challenge';
    const isLeaderboard = route.routeKey === 'leaderboard';
    const isPersonalMock = route.routeKey === 'ai-personal-mock';
    const isCutoffPredictor = route.routeKey === 'cutoff-predictor';
    const isShiftAnalysis = route.routeKey === 'shift-wise-marks-analysis';
    mainInner = `
      <article style="background:#ffffff;color:#1C2733;border:1px solid #DFE3E8;border-radius:8px;padding:24px;font-size:15px;line-height:1.65;">
        <p style="margin-top:0;"><a href="/" style="color:#1D6FB8;">Home</a> › ${isChallenge ? 'Friend Challenge' : isLeaderboard ? 'Leaderboard' : isPersonalMock ? 'AI Personal Mock' : isCutoffPredictor ? 'Cutoff Predictor' : isShiftAnalysis ? 'Shift-wise Marks Analysis' : 'Live Tests'}</p>
        <h1 style="color:#102A43;">${isChallenge ? 'Friend Challenge — Beat My Score' : isLeaderboard ? 'Leaderboard — All India Rank Based on Test Scores' : isPersonalMock ? 'AI Personal Mock Test — Built From Your Weak Topics' : isCutoffPredictor ? 'RRB Cutoff Predictor — Zone & Category Wise Estimated Cutoff' : isShiftAnalysis ? 'RRB Shift-wise Marks Analysis — Easy, Tough Shift & Normalisation Estimate' : 'Daily All-India Live Test — Free Railway Mock with Live Rank'}</h1>
        <p>${escapeHtml(route.description)}</p>
        ${isChallenge
          ? '<p>Open the challenge link your friend shared to see their score and attempt the same paper. The score in a challenge link is shared by your friend for a friendly comparison; it is not an official rank.</p>'
          : isLeaderboard
          ? '<p>Every student who attempts a mock test on RailwayPrep is included on the All India leaderboard automatically — there is no separate opt-in. Ranks are based on recorded test scores, and the board updates as new attempts are submitted. Attempt a free mock test to see where you stand.</p>'
          : isShiftAnalysis
          ? '<p>Select your exam to compare average marks across every shift, from answer-key scores students have actually submitted on RailwayPrep. Each shift shows the number of students in the sample, average, median and top marks, the share scoring above 60% marks, and an Easy, Moderate or Tough difficulty label based on how its average compares with the overall average. The estimated normalised average and expected marks change after normalisation use the crowd TCS formula and appear only when the sample is large enough; small samples are marked Early data. Download the full shift table as PDF or CSV for cutoff and merit-list analysis. This is an estimate based on RailwayPrep student data, not the official RRB normalisation, which is calculated by the Railway Recruitment Boards across all candidates and published with the result.</p>'
          : isCutoffPredictor
          ? `<p>Select your exam, RRB zone and category and enter your answer-key marks to see the estimated cutoff range from scores students have actually submitted on RailwayPrep, blended with the historical safe-score benchmark. The sample size is always shown, and small samples are labelled early estimates. You also get the marks distribution (All India, zone and category), the top 10 scores, and a downloadable marks analysis PDF for teachers, bloggers and cutoff analysis. This is an estimate based on RailwayPrep student data, not the official RRB cutoff, which is published only by your zone RRB with the result.</p>
          <h2 style="color:#102A43;">Factors That Decide Final Zone-Wise RRB Cutoffs</h2>
          <ul>
            <li><strong>Vacancy-to-Applicant Ratio:</strong> High-vacancy zones often balance higher competition; check <a href="/rrb" style="color:#1D6FB8;">All 21 Official RRB Zones</a>.</li>
            <li><strong>Shift Difficulty &amp; TCS Normalization:</strong> Tougher CBT shifts receive upward normalised adjustments relative to easier shifts.</li>
            <li><strong>Stage Shortlist Multiplier:</strong> CBT-1 typically shortlists 15×–20× vacancies for CBT-2, while Group D PET shortlists 3× vacancies.</li>
          </ul>
          ${renderHtmlTable(
            ['RRB Zone', 'Competition Tier', 'Historical Safe Score Ref.'],
            RRB_ZONES.filter((z) => z.code !== 'ALL').slice(0, 8).map((z) => [z.name, z.competition, `${z.expectedCutoff}+ Marks`])
          )}`
          : isPersonalMock
          ? `<p>Your AI Personal Mock is built from your own performance: topics where your accuracy is low get more questions, mixed with revision questions from the RailwayPrep question bank. Choose 10, 25 or 50 bilingual Hindi + English questions with +1 / -1/3 marking. It is free for everyone and needs no login; a free account syncs your progress across devices. New here? Your first test is a balanced Diagnostic Mock, and the next one targets your weak topics.</p>
          <h2 style="color:#102A43;">How Adaptive Weak-Topic Weighting Works</h2>
          ${renderHtmlTable(
            ['Practice Mode', 'Question Mix', 'Best Use Case'],
            [
              ['Quick 10-Q Sprint', 'Maths, Reasoning, General Science &amp; GA focus', 'Daily 8-minute weak-topic warm-up before sleep or commute'],
              ['Targeted 25-Q Set', 'High-error chapters weighted from your test history', 'Eliminating repeated -0.33 negative marking mistakes'],
              ['Balanced 50-Q Mini CBT', 'Mixed difficulty matching official RRB CEN ratios', 'Checking before/after accuracy growth across chapters'],
            ]
          )}
          <p>Pair your AI Personal Mock scores with <a href="/pyq-explorer" style="color:#1D6FB8;">21,483+ Topic-Wise PYQs</a>, <a href="/notes" style="color:#1D6FB8;">26 NCERT Science Visual Chapters</a>, and full timed <a href="/mock-tests" style="color:#1D6FB8;">2,410+ CBT Mock Tests</a>.</p>`
          : `<p>Every day one full-length paper from the RailwayPrep test bank becomes the All-India Live Test, rotating across RRB NTPC, RRB ALP, RRB Group D and RRB Technician. The live window is <strong>9:00 AM to 9:00 PM IST</strong>. Submit during the window to appear on that day\u2019s live leaderboard with your rank and percentile; after the window closes, the same paper stays available as a practice test with full solutions. A subject live test runs alongside the full mock. Registration for a reminder is free, and the test can be started without login in Hindi and English.</p>
        <h2 style="color:#102A43;">Live Tests FAQs</h2>
        ${LIVE_TEST_FAQS.map((f) => `<h3 style="color:#102A43;">${escapeHtml(f.q)}</h3><p>${escapeHtml(f.a)}</p>`).join('')}`}
        <p>
          <a href="/live-tests" style="display:inline-block;margin:0 8px 8px 0;padding:10px 18px;border-radius:8px;background:#C24E0A;color:#ffffff;font-weight:600;text-decoration:none;">Today\u2019s live test</a>
          <a href="/mock-tests" style="display:inline-block;margin:0 8px 8px 0;padding:10px 18px;border-radius:8px;background:#ffffff;color:#102A43;border:1px solid #C3CCD4;font-weight:600;text-decoration:none;">All mock tests</a>
          <a href="/daily-quiz" style="display:inline-block;margin:0 8px 8px 0;padding:10px 18px;border-radius:8px;background:#ffffff;color:#102A43;border:1px solid #C3CCD4;font-weight:600;text-decoration:none;">Daily quiz</a>
        </p>
        <p>RailwayPrep is an independent practice portal and is not affiliated with Indian Railways or the Railway Recruitment Boards.</p>
      </article>`;
  } else if (route.routeKey === 'daily-quiz') {
    mainInner = `
      <article>
        <p><strong>English</strong> | <a href="/hi/daily-quiz" style="color:#1D6FB8;">हिंदी</a></p>
        <h1>Daily Railway Quiz — ${new Date().toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' })}</h1>
        <p>${escapeHtml(route.description)}</p>
        <p>
          <a href="/mock-tests" style="color:#1D6FB8;">Full CBT mock tests</a> ·
          <a href="/pyq-explorer" style="color:#1D6FB8;">Topic-wise PYQs</a> ·
          <a href="/rrb-alp" style="color:#1D6FB8;">RRB ALP</a> ·
          <a href="/rrb-ntpc" style="color:#1D6FB8;">RRB NTPC</a> ·
          <a href="/rrb-group-d" style="color:#1D6FB8;">RRB Group D</a> ·
          <a href="https://t.me/RailwayPrep_Official" style="color:#1D6FB8;">Daily quiz on Telegram (@RailwayPrep_Official)</a>
        </p>
        <section style="margin-top:20px;">
          <h2>Daily Bilingual Speed Quiz &amp; Consistency Streak System</h2>
          <p>Consistent 10-minute daily revision builds calculation speed and reduces silly negative-marking errors across RRB ALP, Technician, NTPC, and Group D examinations. Completing even one daily rapid quiz or mock paper preserves your active daily streak across guest browsers and cloud-synced student accounts.</p>
          ${renderHtmlTable(
            ['Streak Milestone', 'Requirement', 'Purpose'],
            [
              ['First Step', 'Complete 1st CBT Test or Daily Quiz', 'Build baseline speed & accuracy tracking'],
              ['3-Day Spark', 'Maintain 3 consecutive study days', 'Develop daily revision discipline across Science & Maths'],
              ['7-Day Focus', 'Maintain 7 consecutive study days', 'Reinforce formulas using Mistake Notebook reviews'],
              ['Rail Warrior', 'Complete 10+ full practice sets', 'Master 90-minute CBT endurance without fatigue'],
              ['80%+ Sniper', 'Achieve 80%+ net accuracy in a test', 'Eliminate -0.33 negative-mark guesswork'],
            ]
          )}
        </section>
        <section style="margin-top:20px;">
          <h2>Core Topic Drills Covered in Daily Quizzes &amp; Telegram Rapid-3</h2>
          <ul>
            ${[...CHEATSHEETS_DATA.physics, ...CHEATSHEETS_DATA.chemistry, ...CHEATSHEETS_DATA.maths]
              .map((item) => `<li><strong>${escapeHtml(item.topic)}:</strong> ${escapeHtml(item.examTip)}</li>`)
              .join('\n')}
          </ul>
          <p>Also join the daily bilingual quiz on Telegram via <a href="https://t.me/RailwayPrep_Official" style="color:#1D6FB8;">@RailwayPrep_Official</a>.</p>
        </section>
      </article>`;
  } else if (route.routeKey === 'tools' || isToolRoute(route.routeKey)) {
    const subTab = extractToolSubTab(route.routeKey);
    const alpExam = RAILWAY_SYLLABUS.find((e) => e.id === 'rrb-alp');
    const siblingLinksHtml = subTab === 'answer-key'
      ? relatedCheckerLinksHtml(route)
      : `
      <section style="margin-top:24px;">
        <h2>All Free Railway Aspirant Tools on RailwayPrep PRO</h2>
        <ul>
          ${TOOL_SUBROUTES.map(
            (t) => `<li><a href="${escapeHtml(t.path)}" style="color:#5eead4;">${escapeHtml(t.title.replace(' | RailwayPrep PRO', ''))}</a> — ${escapeHtml(t.description)}</li>`
          ).join('\n')}
        </ul>
      </section>`;

    let specificHtml = '';
    const checkerContent = subTab === 'answer-key' ? checkerSeoContent(route) : null;
    if (checkerContent) {
      const relatedSameBoard = TOOL_SUBROUTES.filter(
        (t) => t.subTab === 'answer-key' && t.routeKey !== route.routeKey && checkerBoardOf(t.routeKey) === checkerContent.board
      ).slice(0, 8);
      specificHtml = `
        <section style="margin-top:20px;">
          <h2>How to Check ${escapeHtml(checkerContent.examLabel)} Answer Key Score</h2>
          <ol>
            ${checkerContent.howto.map((step) => `<li>${escapeHtml(step)}</li>`).join('\n')}
          </ol>
          <h2 style="margin-top:22px;">${escapeHtml(checkerContent.examLabel)} Marking Scheme</h2>
          ${renderHtmlTable(['Stage', 'Questions', 'Marking & Merit Rule'], checkerContent.markingRows)}
          <h2 style="margin-top:22px;">${escapeHtml(checkerContent.examLabel)} Cutoff — How It Is Decided</h2>
          <p><strong>Cutoff basis:</strong> ${escapeHtml(checkerContent.cutoffBasis)}</p>
          <p>${escapeHtml(checkerContent.cutoffNote)}</p>
          ${checkerContent.extraNotes.map((note) => `<p>${escapeHtml(note)}</p>`).join('\n')}
          <h2 style="margin-top:22px;">Normalisation — Estimate Only</h2>
          <p>${escapeHtml(checkerContent.normalisation)}</p>
          <h2 style="margin-top:22px;">Answer Key Objection</h2>
          <p>${escapeHtml(checkerContent.objection)}</p>
          <h2 style="margin-top:22px;">Frequently Asked Questions</h2>
          ${checkerContent.faqs.map(([q, a]) => `<h3>${escapeHtml(q)}</h3><p>${escapeHtml(a)}</p>`).join('\n')}
          ${relatedSameBoard.length ? `<h2 style="margin-top:22px;">Related ${checkerContent.board === 'ssc' ? 'SSC' : ''} Answer Key Checkers</h2>
          <ul>
            ${relatedSameBoard.map((t) => `<li><a href="${escapeHtml(t.path)}" style="color:#5eead4;">${escapeHtml(t.title.replace(' | RailwayPrep PRO', '').replace(' | RailwayPrep', ''))}</a></li>`).join('\n')}
          </ul>` : ''}
        </section>`;
    } else if (subTab === 'answer-key') {
      const EXAM_FOCUS_COPY = {
        'tools/rrb-paramedical-answer-key-calculator': {
          heading: 'RRB Paramedical Categories 2026 (CEN 05/2026) Answer Key, Post-Wise Cutoff & DV Guide',
          summary:
            'Official single-stage CBT (100 Qs / 90 Mins: Professional Ability 70, General Awareness 10, Arithmetic & Reasoning 10, General Science 10) with +1 / -0.333 negative marking across Nursing Superintendent (365), Pharmacist (118), Health & Malaria Inspector (43), Lab Assistant (31), Radiographer (25), ECG, Optometrist, Dialysis & Audiologist posts. Minimum qualifying marks: UR/EWS 40%, OBC/SC 30%, ST 25%.',
          guideHref: '/tools/rrb-document-verification-checker',
          guideTitle: 'RRB Paramedical DV & OBC-NCL / EWS Crucial Date Checklist',
        },
        'tools/rrb-alp-answer-key-calculator': {
          heading: 'RRB ALP CBT-1 & CBT-2 (Part A + 35% Trade Part B) Evaluation Guide',
          summary:
            'Because Digialm ALP CBT-1 response sheets often group all 75 questions under one generic label ("RRB ALP"), RailwayPrep PRO automatically classifies questions into Mathematics, Reasoning, General Science, and Current Affairs so you can spot weak areas instantly. For CBT-2, Part A (100 marks) and Part B Qualifying Trade (75 marks, strict 35% threshold) are separated cleanly.',
          guideHref: '/guides/rrb-alp-syllabus-medical-cbat',
          guideTitle: 'RRB ALP Syllabus, Medical A1 & CBAT Psycho Guide',
        },
        'tools/rrb-ntpc-answer-key-calculator': {
          heading: 'RRB NTPC Graduate & Undergraduate CBT-1 / CBT-2 Normalization & Merit Guide',
          summary:
            'Compare General Awareness (40 Qs), Mathematics (30 Qs), and General Intelligence & Reasoning (30 Qs) accuracy under official +1 / -0.333 Railway marking. Calibrated separately for Graduate (15× shortlisting) and 12th UG (20× shortlisting) cutoffs across all 21 RRBs.',
          guideHref: '/guides/rrb-ntpc-ug-graduate-exam-guide',
          guideTitle: 'RRB NTPC Graduate & 12th Level Complete Exam Guide',
        },
        'tools/rrb-group-d-answer-key-calculator': {
          heading: 'RRB Group D Level-1 (CEN 09/2025) Score, Percentile & PET Shortlist Guide',
          summary:
            'Check section accuracy across General Science (25 Qs), Mathematics (25 Qs), Reasoning (30 Qs), and General Awareness (20 Qs). Includes percentile estimate required for 3× PET Physical Efficiency Test qualification.',
          guideHref: '/guides/rrb-group-d-level1-rpf-guide',
          guideTitle: 'RRB Group D Level-1 PET, Document Verification & Medical Guide',
        },
        'tools/rrb-technician-je-answer-key-calculator': {
          heading: 'RRB Technician Grade I Signal, Grade III & RRB JE Answer Key Guide',
          summary:
            'Audit subject-wise net score, bonus dropped questions, Question IDs for official objections, and zone-wise UR/OBC/EWS/SC/ST safe marks for ITI Technician and Diploma/Engineering Junior Engineer tracks.',
          guideHref: '/guides/rrb-technician-je-exam-guide',
          guideTitle: 'RRB Technician Grade I/III & RRB JE Detailed Pattern Guide',
        },
      };
      const focused = EXAM_FOCUS_COPY[route.routeKey] || {
        heading: 'RRB Official TCS Normalization Formula & Multi-Dimensional Rank Engine',
        summary:
          'RailwayPrep PRO computes both Raw Ranks and Normalized Ranks across 8 distinct cohorts — Overall Exam, Shift, Category, Zone, Shift+Category, Shift+Zone, Shift+Category+Zone, and Category+Zone — without intrusive ads or forced login walls.',
        guideHref: '/guides/21-rrb-zones-expected-cutoff-guide',
        guideTitle: 'All 21 RRB Zones Expected Cutoff & Difficulty Guide',
      };

      specificHtml = `
        <section style="margin-top:20px;">
          <h2>How to Check RRB Answer Key via Direct URL or Offline .HTML</h2>
          <ol>
            <li>Open your official RRB NTPC, ALP, Group D, Technician or JE response sheet on Chrome / Mobile Browser.</li>
            <li><strong>Option A (1-Click URL):</strong> Copy the address-bar URL (<code>https://rrb.digialm.com/...</code> or <code>cdn.digialm.com</code>) and click <strong>Paste URL</strong> inside our checker — <code>rrb.digialm.com</code> links are automatically upgraded to fast <code>cdn.digialm.com</code>.</li>
            <li><strong>Option B (Saved .HTML):</strong> Save the page via Chrome <strong>⋮ → Download</strong> and upload it anytime — works even after official RRB links expire after 7 days.</li>
            <li>View section-wise marks, auto subject breakdown, dropped bonus questions, HD 1080×1350 Scorecard PNG with QR code, live crowdsourced Raw + Normalized ranks, 21 RRB cutoffs &amp; Question ID Objection Tracker.</li>
          </ol>
          <h2 style="margin-top:22px;">${escapeHtml(focused.heading)}</h2>
          <p>${escapeHtml(focused.summary)}</p>
          <p><strong>Official RRB Normalization Concept:</strong> Across multi-shift Railway CBT exams, candidate scores are normalized using the TCS/RRB shift mean and top-0.1% average adjustment so aspirants in tougher shifts do not lose rank against easier shifts. While your <em>within-shift</em> rank remains unchanged, your <em>all-shifts Overall, Category, and Zone rank</em> updates dynamically after normalization.</p>
          <h2 style="margin-top:22px;">All 21 RRB Zone Expected Safe Benchmarks &amp; Competition Tiers</h2>
          ${renderHtmlTable(
            ['Zone Code', 'RRB Region', 'Competition Tier', 'Historical Reference Cutoff'],
            RRB_ZONES.filter((z) => z.code !== 'ALL').map((z) => [z.code, z.name, z.competition, `${z.expectedCutoff}+ Marks`])
          )}
          <h2 style="margin-top:22px;">Railway CBT Official Marking Rules</h2>
          ${renderHtmlTable(
            ['Exam Track', 'Total Questions / Duration', 'Marking &amp; Shortlist Formula'],
            [
              ['RRB NTPC Graduate &amp; UG CBT-1', '100 Qs • 90 Mins (GA 40, Maths 30, Reasoning 30)', '+1 Correct, -1/3 Wrong, Bonus +1 on Dropped Qs'],
              ['RRB ALP CBT-1 / CBT-2 Pt-A', '75 Qs (60m) CBT-1 • 100 Qs (90m) Pt-A', '+1 Correct, -1/3 Wrong + 35% Trade Qualifying'],
              ['RRB Group D Level-1 (CEN 09/2025)', '100 Qs • 90 Mins (Sci 25, Maths 25, Reas 30, GA 20)', '+1 Correct, -1/3 Wrong • PET 3x Shortlist'],
              ['RRB Technician Grade-III &amp; JE', '100 Qs • 90 Mins (+1 / -0.333)', 'Zone + Category + PwBD/Ex-SM Merit Normalization'],
              ['RRB Paramedical Categories (CEN 05/2026)', '100 Qs • 90 Mins (Prof Ability 70, GA 10, Math/Reas 10, Sci 10)', '+1 Correct, -1/3 Wrong • 1:1 DV &amp; Medical Shortlist'],
            ]
          )}
          <h2 style="margin-top:22px;">Related Exam Calculators, Zone Portals &amp; Syllabus Guides</h2>
          <ul>
            <li><a href="${escapeHtml(focused.guideHref)}" style="color:#5eead4;">${escapeHtml(focused.guideTitle)}</a></li>
            <li><a href="/guides/21-rrb-zones-expected-cutoff-guide" style="color:#5eead4;">21 RRB Zones Expected Cutoff &amp; Vacancy Strategy Guide</a></li>
            <li><a href="/rrb" style="color:#5eead4;">Explore All 21 Official RRB Regional Websites &amp; Cutoffs</a></li>
            <li><a href="/tools/rrb-paramedical-answer-key-calculator" style="color:#5eead4;">RRB Paramedical Categories 2026 Answer Key &amp; Rank Checker</a></li>
            <li><a href="/tools/rrb-alp-answer-key-calculator" style="color:#5eead4;">RRB ALP Answer Key Score &amp; Trade Cutoff Calculator</a></li>
            <li><a href="/tools/rrb-ntpc-answer-key-calculator" style="color:#5eead4;">RRB NTPC CBT-1 &amp; CBT-2 Answer Key Rank Predictor</a></li>
            <li><a href="/tools/rrb-group-d-answer-key-calculator" style="color:#5eead4;">RRB Group D Answer Key Marks &amp; PET Rank Calculator</a></li>
            <li><a href="/tools/rrb-technician-je-answer-key-calculator" style="color:#5eead4;">RRB Technician Gr I/III &amp; JE Answer Key Calculator</a></li>
          </ul>
        </section>`;
    } else if (subTab === 'cheatsheets') {
      specificHtml = `
        <section style="margin-top:20px;">
          <h2>Railway Maths, Physics &amp; Chemistry Quick Formula Revision</h2>
          ${['physics', 'chemistry', 'maths']
            .map(
              (subj) => `<h3>${escapeHtml(subj.toUpperCase())} Formulas</h3><ul>${(CHEATSHEETS_DATA[subj] || [])
                .map(
                  (item) =>
                    `<li><strong>${escapeHtml(item.topic)}:</strong> ${(item.formulas || [])
                      .map((f) => `${escapeHtml(f.name)} (<code>${escapeHtml(f.formula)}</code>)`)
                      .join('; ')}</li>`
                )
                .join('\n')}</ul>`
            )
            .join('\n')}
        </section>`;
    } else if (subTab === 'eligibility') {
      specificHtml = `
        <section style="margin-top:20px;">
          <h2>RRB Recruitment Post Eligibility &amp; Medical Vision Benchmarks</h2>
          ${renderHtmlTable(
            ['Exam Track', 'Qualification / Age Note', 'Medical Standard'],
            RAILWAY_SYLLABUS.map((ex) => [
              ex.shortName || ex.name,
              ex.qualification || ex.eligibilitySummary || '10th / ITI / Diploma / Degree (CEN specific)',
              ex.medicalStandard || 'A1 / A2 / B1 / B2 / C1 per post',
            ])
          )}
        </section>`;
    } else if (subTab === 'photo-resizer') {
      specificHtml = `
        <section style="margin-top:20px;">
          <h2>Official RRB Photo &amp; Signature Dimension &amp; Size Presets</h2>
          ${renderHtmlTable(
            ['Upload Document Type', 'Dimensions', 'Allowed KB Size', 'Notes'],
            [
              ['RRB Passport Photo', '320 × 400 px (3.5×4.5 cm)', '20 KB – 50 KB', 'White/light background JPEG'],
              ['Extended Exam Photo', '350 × 450 px', '30 KB – 70 KB', 'Optional portal preset'],
              ['RRB Signature', '350 × 150 px (5×2 cm)', '10 KB – 40 KB', 'Black ink on plain white paper'],
            ]
          )}
        </section>`;
    } else if (subTab === 'age-salary') {
      specificHtml = `
        <section style="margin-top:20px;">
          <h2>1. RRB Exam Age Limits (Before OBC +3 / SC-ST +5 / PwBD Relaxation)</h2>
          ${renderHtmlTable(
            ['Exam', 'Sample Post', 'UR Age Window'],
            RAILWAY_AGE_BENCHMARKS.map((a) => [a.exam, a.post, `${a.minAge} – ${a.maxAgeUr} Years`])
          )}
        </section>
        <section style="margin-top:20px;">
          <h2>2. 7th CPC Indian Railways Entry Basic Pay Levels</h2>
          ${renderHtmlTable(
            ['Post & Pay Level', 'Entry Basic Pay', 'Running Allowance'],
            RAILWAY_PAY_LEVELS.map((p) => [p.label, `₹${p.basicPay.toLocaleString('en-IN')}`, p.supportsRunning ? 'Applicable (ALP / Guard)' : 'Non-Running'])
          )}
        </section>`;
    } else if (subTab === 'flashcards') {
      specificHtml = `
        <section style="margin-top:20px;">
          <h2>High-Yield Railway GK, Zones HQ &amp; Science Memory Deck (${RAILWAY_FLASHCARDS.length} Cards)</h2>
          <ul>
            ${RAILWAY_FLASHCARDS.slice(0, 20)
              .map((c) => `<li><strong>${escapeHtml(c.frontEn)}:</strong> ${escapeHtml(c.back)}</li>`)
              .join('\n')}
          </ul>
        </section>`;
    } else if (subTab === 'cutoff-explorer') {
      specificHtml = `
        <section style="margin-top:20px;">
          <h2>Regional RRB Competition Tiers &amp; Expected Safe Cutoff Comparison</h2>
          ${renderHtmlTable(
            ['Code', 'RRB Regional Zone', 'Competition Tier', 'Baseline Safe Benchmark'],
            RRB_ZONES.map((z) => [z.code, z.name, z.competition, `${z.expectedCutoff}+`])
          )}
        </section>`;
    } else if (subTab === 'syllabus-tracker') {
      specificHtml = `
        <section style="margin-top:20px;">
          <h2>Exam-Wise CBT Subject Weightage &amp; Syllabus Breakdown</h2>
          ${SYLLABUS_TRACKER_EXAMS.map(
            (ex) => `<h3>${escapeHtml(ex.name)}</h3><p>${escapeHtml(ex.subTitle)}</p><ul>${ex.sections
              .map((s) => `<li><strong>${escapeHtml(s.subject)} (~${s.weightPct}%):</strong> ${escapeHtml(s.topics.join('; '))}</li>`)
              .join('\n')}</ul>`
          ).join('\n')}
        </section>`;
    } else if (subTab === 'rejection-checker') {
      specificHtml = `
        <section style="margin-top:20px;">
          <h2>8 Critical RRB Application Checks to Prevent Photo / Signature Rejection</h2>
          <ul>
            ${FORM_REJECTION_CHECKS.map((c) => `<li><strong>${escapeHtml(c.question)}</strong> — ${escapeHtml(c.fixTip)}</li>`).join('\n')}
          </ul>
        </section>`;
    } else if (subTab === 'admit-links') {
      specificHtml = `
        <section style="margin-top:20px;">
          <h2>RRB NTPC Graduate City Intimation Slip 2026 Out (CEN 06/2026)</h2>
          <p>CBT-1 for 3,548 Graduate posts is scheduled on 23, 24, 28, 29, 30 and 31 December 2026. The exam city and date link is live on the official RRB website — candidates check their city about 10 days before their own exam date, so 23 December candidates can check now and later dates open phase-wise (around 14, 18, 19, 20 and 21 December respectively). The e-call letter is issued about 4 days before the exam date, around 19 December for the 23 December exam.</p>
          <p><a href="https://rrb.indianrailways.gov.in/" style="color:#1D6FB8;">Check your exam city on the official RRB website</a> — open the CEN 06/2026 city and date link and log in with your registration number and date of birth / password, as asked on the official portal. SC/ST candidates can download the travel authority from the same official link. The city intimation slip is not the admit card; the exact exam centre address comes with the e-call letter.</p>
        </section>
        <section style="margin-top:20px;">
          <h2>All 21 Official RRB Regional Websites Directory</h2>
          ${renderHtmlTable(
            ['Code', 'Railway Recruitment Board', 'Official Portal URL'],
            OFFICIAL_21_RRB_ZONES_LINKS.map((z) => [z.code, z.name, z.url])
          )}
        </section>`;
    } else if (subTab === 'ncert-quiz') {
      specificHtml = `
        <section style="margin-top:20px;">
          <h2>NCERT Class 9 &amp; Class 10 Science Chapter-Wise Railway PYQ Drills (26 Chapters)</h2>
          ${renderHtmlTable(
            ['Class', 'Subject', 'Chapter Title', 'Verified PYQ Hits'],
            NCERT_CHAPTER_CATALOG.map((c) => [c.classId, c.subjectId, c.title.en, `${c.pyqHits} Hits`])
          )}
        </section>`;
    } else if (subTab === 'pyq-weightage') {
      const combinedProfile = PYQ_WEIGHTAGE_STATS.examProfiles?.[0];
      const topChapters = (combinedProfile?.subjects || [])
        .flatMap((s) =>
          (s.chapters || [])
            .filter((c) => !String(c.chapter || '').startsWith('Miscellaneous'))
            .map((c) => [s.subject, c.chapter, `${c.count} Qs`, `${c.avgPerShift} Q/Shift`, `${c.pctInSubject}%`])
        )
        .slice(0, 28);
      const trendRows = (PYQ_WEIGHTAGE_STATS.ntpcGradTrends || [])
        .slice(0, 15)
        .map((t) => [t.subject, t.chapter, `${t.prevAvg} Q/sh`, `${t.currAvg} Q/sh`, `${t.delta > 0 ? '+' : ''}${t.delta}`]);
      specificHtml = `
        <section style="margin-top:20px;">
          <h2>Official Railway CBT Chapter-Wise Weightage Matrix (21,483+ PYQs Across ${PYQ_WEIGHTAGE_STATS.summary?.totalShifts || 220} Shifts)</h2>
          ${renderHtmlTable(
            ['Subject', 'Chapter', 'Total Official PYQs', 'Avg Qs / Shift', 'Subject Share'],
            topChapters
          )}
          <h2 style="margin-top:24px;">RRB NTPC Graduate Pattern Shift: Jun 2025 (47 Shifts) vs Mar 2026 (24 Shifts)</h2>
          ${renderHtmlTable(
            ['Subject', 'Chapter', 'Jun 2025 Avg', 'Mar 2026 Avg', 'Shift Delta'],
            trendRows
          )}
        </section>`;
    } else if (subTab === 'ntpc-preference') {
      const gradPosts = NTPC_POSTS.filter((post) => post.cen === 'CEN 06/2026');
      const ugPosts = NTPC_POSTS.filter((post) => post.cen === 'CEN 07/2026');
      const postRows = (posts) => posts.map((post) => [
        post.name,
        `Level ${post.level}`,
        `₹${post.initialPay.toLocaleString('en-IN')}`,
        post.vacancies.toLocaleString('en-IN'),
        post.medical,
        post.department,
      ]);
      specificHtml = `
        <section style="margin-top:20px;">
          <h2>How the RRB NTPC Post Preference Order Generator Works</h2>
          <p>Choose Graduate (CEN 06/2026) or Undergraduate (CEN 07/2026), pick up to two priorities — higher salary, growth and promotion, work-life balance or selection chance from vacancies — then select desk or field work and your vision/medical option. The tool ranks every post from those choices and explains each position with pay level, initial pay, vacancies and medical standard. You can copy or share the final order. Station Master is a separate recruitment under CEN 08/2026 and is not in the NTPC Graduate list.</p>
          <h2 style="margin-top:22px;">RRB NTPC Graduate Posts 2026 (CEN 06/2026, 3,548 Vacancies)</h2>
          ${renderHtmlTable(['Post', 'Pay Level', 'Initial Pay', 'Vacancies', 'Medical', 'Department'], postRows(gradPosts))}
          <h2 style="margin-top:22px;">RRB NTPC Undergraduate Posts 2026 (CEN 07/2026, 1,688 Vacancies)</h2>
          ${renderHtmlTable(['Post', 'Pay Level', 'Initial Pay', 'Vacancies', 'Medical', 'Department'], postRows(ugPosts))}
          <h2 style="margin-top:22px;">Frequently Asked Questions</h2>
          <h3>What is the best RRB NTPC post preference order?</h3>
          <p>There is no single best order for everyone. It depends on your priorities: higher pay level, growth, work-life balance, selection chance from vacancies, desk or field work, and your medical standard. This free generator ranks Graduate (CEN 06/2026) and Undergraduate (CEN 07/2026) posts from the priorities you choose and explains every position.</p>
          <h3>Which NTPC Graduate post has the highest salary and which has the most vacancies?</h3>
          <p>Chief Commercial cum Ticket Supervisor is Pay Level 6 with initial pay of ₹35,400 and 127 vacancies. Goods Train Manager is Pay Level 5 with initial pay of ₹29,200 and 2,750 vacancies, the largest share of the 3,548 Graduate posts under CEN 06/2026.</p>
          <h3>Is Station Master included in the NTPC Graduate preference list?</h3>
          <p>No. In this cycle Station Master is a separate recruitment under CEN 08/2026 with its own CBT and CBAT aptitude test, so it is not part of the NTPC Graduate CEN 06/2026 post list.</p>
          <h3>Does medical standard affect NTPC post preference?</h3>
          <p>Yes. Goods Train Manager needs the A2 standard (6/9 vision without glasses) and Trains Clerk needs A3; Lasik or refractive surgery makes a candidate ineligible for A2/A3 posts. Always confirm medical and typing eligibility in the official CEN notification before locking preferences.</p>
          <p style="margin-top:16px;">Practise with <a href="/mock-tests?exam=ntpc-grad" style="color:#1D6FB8;">free NTPC Graduate mock tests</a>, check pay with the <a href="/tools/rrb-age-salary-calculator" style="color:#1D6FB8;">salary calculator</a>, or confirm posts with the <a href="/tools/railway-eligibility-checker" style="color:#1D6FB8;">eligibility checker</a>.</p>
        </section>`;
    } else if (subTab === 'calendar') {
      specificHtml = `
        <section style="margin-top:20px;">
          <h2>RRB Recruitment Pipeline &amp; Exam Calendar Overview</h2>
          ${renderHtmlTable(
            ['Exam Track', 'Notification / Vacancies', 'Selection Stages'],
            RAILWAY_SYLLABUS.map((ex) => [
              ex.shortName || ex.name,
              `${ex.totalVacancies} (${ex.notificationNo || 'CEN Update'})`,
              (ex.stages || []).map((s) => s.stageName).join(' → '),
            ])
          )}
        </section>`;
    } else {
      specificHtml = `
        <section style="margin-top:20px;">
          <h2>1. RRB Negative Marking Score Formula &amp; Shift Normalization</h2>
          <p>All major Railway Recruitment Board CBT stages (ALP CBT-1/CBT-2, NTPC CBT-1/CBT-2, Technician Gr-I/III, Group D) award +1.00 mark per correct option and deduct 1/3rd (-0.333) mark for every wrong attempt. Shift normalization estimates: ${SHIFT_DIFFICULTY_LEVELS.map((s) => `${s.label} (${s.badge})`).join(', ')}.</p>
        </section>
        <section style="margin-top:20px;">
          <h2>2. Regional RRB Competition Tiers &amp; Expected Safe Benchmarks</h2>
          ${renderHtmlTable(
            ['Code', 'RRB Regional Zone', 'Competition Tier', 'Historical Safe Mark Estimate'],
            RRB_ZONES.map((z) => [z.code, z.name, z.competition, `${z.expectedCutoff}+`])
          )}
        </section>
        ${alpExam?.cbatDetails?.batteries?.length ? `<section style="margin-top:20px;">
          <h2>3. Stage-3 RRB ALP CBAT Psychometric Trainer (5 Mandatory Batteries)</h2>
          <p>${escapeHtml(alpExam.cbatDetails.qualifyingCriteria)} (${escapeHtml(alpExam.cbatDetails.meritContribution)}).</p>
          <ul>
            ${alpExam.cbatDetails.batteries.map((b) => `<li><strong>${escapeHtml(b.name)}:</strong> ${escapeHtml(b.desc)}</li>`).join('\n')}
          </ul>
        </section>` : ''}`;
    }

    mainInner = `
      <article>
        <h1>${escapeHtml(route.title)}</h1>
        <p>${escapeHtml(route.description)}</p>
        ${specificHtml}
        ${siblingLinksHtml}
      </article>`;
  } else if (route.routeKey === 'free-pdfs') {
    mainInner = `
      <article>
        <h1>${escapeHtml(route.title)}</h1>
        <p>${escapeHtml(route.description)}</p>
        <section style="margin-top:20px;">
          <h2>Free A4 Formula &amp; Cram PDF Packs</h2>
          <ul>
            ${FREE_PDF_PACKS.map(
              (p) => `<li><strong>${escapeHtml(p.title)} (${escapeHtml(p.titleHi)}):</strong> ${escapeHtml(p.description)}</li>`
            ).join('\n')}
          </ul>
        </section>
        <section style="margin-top:20px;">
          <h2>26 NCERT Class 9 &amp; 10 Visual Science Booklets</h2>
          <ul>
            ${NCERT_CHAPTER_CATALOG.map(
              (c) => `<li><strong>${escapeHtml(c.title.en)}</strong> (${escapeHtml(c.classId)} ${escapeHtml(c.subjectId)} — ${c.pyqHits} PYQs mapped)</li>`
            ).join('\n')}
          </ul>
        </section>
      </article>`;
  } else if (route.routeKey === 'current-affairs' || route.routeKey === 'hi/current-affairs') {
    const hi = route.routeKey.startsWith('hi/');
    const entries = getCurrentAffairsEntries();
    const todayIso = new Date().toLocaleDateString('en-CA', { timeZone: 'Asia/Kolkata' });
    const hasToday = entries.some((e) => e.date === todayIso);
    const todayLabel = new Date().toLocaleDateString(hi ? 'hi-IN' : 'en-IN', {
      day: 'numeric', month: 'long', year: 'numeric', timeZone: 'Asia/Kolkata',
    });
    mainInner = `
      <article style="background:#ffffff;color:#1C2733;border:1px solid #DFE3E8;border-radius:8px;padding:24px;font-size:15px;line-height:1.65;">
        <p style="margin-top:0;">${hi
          ? `<strong>हिंदी</strong> | <a href="/current-affairs" style="color:#1D6FB8;">English</a>`
          : `<strong>English</strong> | <a href="/hi/current-affairs" style="color:#1D6FB8;">हिंदी</a>`}</p>
        <h1 style="color:#102A43;">${hi ? `रेलवे करंट अफेयर्स — ${escapeHtml(todayLabel)}` : `Railway Current Affairs — ${escapeHtml(todayLabel)}`}</h1>
        <p>${escapeHtml(route.description)}</p>
        ${hasToday ? '' : `<p style="border:1px solid #F0C9A8;background:#FFF7EF;border-radius:8px;padding:12px 16px;color:#7A3E0A;">${hi
          ? 'आज का नया कैप्सूल अभी जोड़ा नहीं गया है — नीचे हाई-यील्ड रिवीज़न कैप्सूल हैं जो RRB पेपरों में बार-बार आते हैं। रोज़ के अपडेट Telegram चैनल पर मिलते हैं।'
          : "Today's new capsule has not been added yet — below are the high-yield revision capsules that repeat in RRB papers. Daily updates are posted on our Telegram channel."}</p>`}
        <p>
          <a href="/daily-quiz" style="color:#1D6FB8;font-weight:600;">${hi ? 'डेली क्विज़' : 'Daily quiz'}</a> ·
          <a href="/mock-tests" style="color:#1D6FB8;font-weight:600;">${hi ? 'मुफ़्त मॉक टेस्ट' : 'Free mock tests'}</a> ·
          <a href="/pyq/indian-polity" style="color:#1D6FB8;font-weight:600;">${hi ? 'राजव्यवस्था PYQ' : 'Indian Polity PYQs'}</a> ·
          <a href="/pyq/awards-sports-books" style="color:#1D6FB8;font-weight:600;">${hi ? 'पुरस्कार-खेल PYQ' : 'Awards &amp; Sports PYQs'}</a>
        </p>
        ${entries.map(
          (cap) => `<section style="margin-top:24px;">
            <h2 style="color:#102A43;">${escapeHtml(hi ? cap.titleHi : cap.titleEn)}</h2>
            <p style="color:#68707A;font-size:13px;margin-top:0;">${escapeHtml(cap.tag)} · ${escapeHtml(cap.date ? formatEntryDate(cap, hi ? 'hi' : 'en') : (hi ? `रिवीज़न कैप्सूल · ${cap.dateLabel}` : `Revision capsule · ${cap.dateLabel}`))}</p>
            <ul>${(hi && cap.pointsHi?.length ? cap.pointsHi : cap.points).map((pt) => `<li>${escapeHtml(pt)}</li>`).join('\n')}</ul>
          </section>`
        ).join('\n')}
      </article>`;
  } else if (isPyqTopicRoute(route.routeKey)) {
    const topic = getPyqTopicBySlug(extractPyqTopicSlug(route.routeKey));
    const related = getRelatedPyqTopics(topic);
    mainInner = `
      <article style="background:#ffffff;color:#1C2733;border:1px solid #DFE3E8;border-radius:8px;padding:24px;font-size:15px;line-height:1.65;">
        <p style="margin-top:0;"><a href="/" style="color:#1D6FB8;">Home</a> › <a href="/pyq-explorer" style="color:#1D6FB8;">PYQ Explorer</a> › ${escapeHtml(topic.name)}</p>
        <h1 style="color:#102A43;">${escapeHtml(topic.name)} — Railway PYQs</h1>
        <p style="color:#68707A;margin-top:0;">${escapeHtml(topic.nameHi)} · ${escapeHtml(topic.subject)}</p>
        <p>${escapeHtml(topic.blurb)}</p>
        <p>
          <a href="/pyq-explorer?topic=${topic.slug}" style="display:inline-block;margin:0 8px 8px 0;padding:10px 18px;border-radius:8px;font-weight:600;text-decoration:none;background:#C24E0A;color:#ffffff;">Practice PYQs</a>
          <a href="/mock-tests" style="display:inline-block;margin:0 8px 8px 0;padding:10px 18px;border-radius:8px;font-weight:600;text-decoration:none;background:#ffffff;color:#102A43;border:1px solid #C3CCD4;">Free mock tests</a>
          <a href="/daily-quiz" style="display:inline-block;margin:0 8px 8px 0;padding:10px 18px;border-radius:8px;font-weight:600;text-decoration:none;background:#ffffff;color:#102A43;border:1px solid #C3CCD4;">Daily quiz</a>
        </p>
        <section style="margin-top:24px;">
          <h2 style="color:#102A43;">Topic weightage in RRB papers</h2>
          <ul>
            <li><strong>${topic.count.toLocaleString('en-IN')}</strong> questions from this topic in ${PYQ_ANALYSED_SHIFTS} analysed official RRB shift papers</li>
            <li>About <strong>${topic.avgPerShift}</strong> questions per shift on average</li>
            <li><strong>${topic.pctInSubject}%</strong> share of all ${escapeHtml(topic.subject)} questions in the analysed papers</li>
          </ul>
        </section>
        ${topic.subtopics.length ? `<section style="margin-top:24px;">
          <h2 style="color:#102A43;">Most repeated subtopics</h2>
          <ul>${topic.subtopics.map((st) => `<li>${escapeHtml(st)}</li>`).join('\n')}</ul>
        </section>` : ''}
        <section style="margin-top:24px;">
          <h2 style="color:#102A43;">Exam relevance</h2>
          <p>${escapeHtml(topic.subject)} is asked in RRB NTPC, ALP, Group D, Technician and RPF CBT papers.</p>
          <ul>
            <li><a href="/rrb-ntpc" style="color:#1D6FB8;">RRB NTPC pattern, syllabus &amp; mocks</a></li>
            <li><a href="/rrb-alp" style="color:#1D6FB8;">RRB ALP pattern, syllabus &amp; mocks</a></li>
            <li><a href="/rrb-group-d" style="color:#1D6FB8;">RRB Group D pattern, syllabus &amp; mocks</a></li>
            <li><a href="/current-affairs" style="color:#1D6FB8;">Current affairs &amp; GK capsules</a></li>
          </ul>
        </section>
        <section style="margin-top:24px;">
          <h2 style="color:#102A43;">Related PYQ topics</h2>
          <ul>
            ${related.map((t) => `<li><a href="${t.path}" style="color:#1D6FB8;">${escapeHtml(t.name)}</a> — ${t.count.toLocaleString('en-IN')} PYQs, about ${t.avgPerShift} per shift</li>`).join('\n')}
          </ul>
        </section>
        <section style="margin-top:24px;">
          <h2 style="color:#102A43;">Frequently asked questions</h2>
          <details style="border-top:1px solid #EEF1F4;padding:10px 0;">
            <summary><strong>How many ${escapeHtml(topic.name)} questions came in recent RRB papers?</strong></summary>
            <p>In our analysis of ${PYQ_ANALYSED_SHIFTS} official RRB shift papers, ${topic.count.toLocaleString('en-IN')} questions were from ${escapeHtml(topic.name)} — an average of about ${topic.avgPerShift} questions per shift.</p>
          </details>
          <details style="border-top:1px solid #EEF1F4;padding:10px 0;">
            <summary><strong>Which RRB exams ask ${escapeHtml(topic.name)} questions?</strong></summary>
            <p>${escapeHtml(topic.subject)} is part of the CBT syllabus for RRB NTPC, ALP, Group D, Technician and RPF, so this topic is relevant across railway exams. Check your exam's pattern page for the exact subject weightage.</p>
          </details>
          <details style="border-top:1px solid #EEF1F4;padding:10px 0;">
            <summary><strong>Are the solutions available in Hindi and English?</strong></summary>
            <p>Yes. Previous-year questions in the PYQ Explorer have Hindi and English toggle support with step-by-step solutions.</p>
          </details>
        </section>
      </article>`;
  } else if (['tools/free-railway-tools','tools/railway-eligibility-checker','tools/railway-salary-calculator','tools/railway-marks-normalisation-calculator','tools/rrb-zone-finder','tools/railway-typing-test','contribute','open-question-bank','daily-quiz-widget','telegram-daily-question'].includes(route.routeKey.replace(/^hi\//, ''))) {
    const hi = route.lang === 'hi';
    const baseKey = route.routeKey.replace(/^hi\//, '');
    const detailsHtml = buildFreePageDetailsHtml(baseKey, hi);
    mainInner = `
      <article style="background:#ffffff;color:#1C2733;border:1px solid #DFE3E8;border-radius:8px;padding:24px;font-size:15px;line-height:1.65;">
        <p style="margin-top:0;"><a href="${hi ? '/hi' : '/'}" style="color:#1D6FB8;">${hi ? 'होम' : 'Home'}</a> › ${escapeHtml(route.title.replace(' | RailwayPrep PRO', ''))}</p>
        <h1 style="color:#102A43;">${escapeHtml(route.title.replace(' | RailwayPrep PRO', ''))}</h1>
        <p>${escapeHtml(route.description)}</p>
        ${detailsHtml}
        <p style="margin-top:16px;">
          <a href="/mock-tests" style="display:inline-block;margin:0 8px 8px 0;padding:10px 18px;border-radius:8px;background:#C24E0A;color:#ffffff;font-weight:600;text-decoration:none;">${hi ? 'मुफ़्त मॉक टेस्ट शुरू करें' : 'Start a free mock test'}</a>
          <a href="${hi ? '/hi/tools/free-railway-tools' : '/tools/free-railway-tools'}" style="display:inline-block;margin:0 8px 8px 0;padding:10px 18px;border-radius:8px;background:#ffffff;color:#102A43;border:1px solid #C3CCD4;font-weight:600;text-decoration:none;">${hi ? 'सभी मुफ़्त टूल' : 'All free tools'}</a>
          <a href="${hi ? '/hi/rrb' : '/rrb'}" style="display:inline-block;margin:0 8px 8px 0;padding:10px 18px;border-radius:8px;background:#ffffff;color:#102A43;border:1px solid #C3CCD4;font-weight:600;text-decoration:none;">${hi ? 'सभी 21 RRB ज़ोन' : 'All 21 RRB zones'}</a>
        </p>
      </article>`;
  } else if (route.routeKey === 'books') {
    mainInner = `
      <article>
        <h1>${escapeHtml(route.title)}</h1>
        <p>${escapeHtml(route.description)}</p>
        <section style="margin-top:20px;">
          <h2>Syllabus-Matched Reference Books for RRB ALP, Technician, NTPC &amp; Group D</h2>
          ${renderHtmlTable(
            ['Recommended Book Title', 'Publisher', 'Preparation Focus'],
            (MONETIZATION_CONFIG.affiliate?.recommendedBooks || []).map((b) => [
              b.title,
              b.publisher,
              b.badge,
            ])
          )}
          <h2 style="margin-top:20px;">How to Combine Printed Books with Online CBT Mocks</h2>
          ${renderHtmlTable(
            ['Subject Area', 'Recommended Study Workflow', 'Target Accuracy'],
            [
              ['General Science (Physics, Chemistry, Biology)', 'Read NCERT Class 9–10 visual chapters on /notes first, then solve chapterwise PYQ MCQs', '85%+ in CBT-1'],
              ['Mathematics &amp; Arithmetic', 'Learn short formulas from Maths Mastery Studio, then practice 30–50 timed questions daily', '80%+ under 25 mins'],
              ['General Intelligence &amp; Reasoning', 'Practice coding-decoding, syllogism &amp; puzzles chapterwise before attempting full 90-min shifts', '85%+ accuracy'],
              ['Current Affairs &amp; General Awareness', 'Follow daily capsules on /current-affairs and revise Mistake Notebook questions weekly', 'Avoid -0.33 guesswork'],
            ]
          )}
          <p>Disclosure: RailwayPrep PRO participates in the Amazon Associates program. Always check latest edition and pricing on Amazon.in before ordering. Pair printed chapterwise PYQ books with our <a href="/guides" style="color:#5eead4;">free online Study Guides</a> and <a href="/mock-tests" style="color:#5eead4;">2,410+ Bilingual CBT Mocks</a>.</p>
        </section>
      </article>`;
  } else {
    // Rich Home Page (routeKey === 'home')
    const guides = getAllStudyGuides();
    mainInner = `
      <article>
        <h1>${escapeHtml(route.title)}</h1>
        <p>${escapeHtml(route.description)}</p>
        <section style="margin-top:20px;">
          <h2>All-India Railway Recruitment Syllabus &amp; Mock Coverage</h2>
          <p><strong>RailwayPrep.com</strong> (${escapeHtml(meta.brandName)}) helps Indian Railway candidates prepare for RRB ALP, NTPC, Group D, Technician, JE &amp; RPF using 2,410+ official bilingual mock papers (+1 / -0.33 negative marking), 21,483+ solved PYQs, live Answer Key &amp; Shift Rank calculators, 26 NCERT Class 9–10 visual science labs, and interactive Maths Mastery Pro modules (weekly releases included free).</p>
          ${renderHtmlTable(
            ['Exam Track', 'Vacancies / Notification', 'Merit & Selection Pipeline'],
            RAILWAY_SYLLABUS.map((ex) => [
              ex.shortName || ex.name,
              `${ex.totalVacancies} (${ex.notificationNo || 'Official Notice'})`,
              ex.meritFormula || (ex.stages || []).map((s) => s.stageName).join(' → '),
            ])
          )}
        </section>
        <section style="margin-top:22px;">
          <h2>Essential Railway Study Guides &amp; Formula Handbooks</h2>
          <ul>
            ${guides
              .map((g) => `<li><a href="${escapeHtml(g.path)}" style="color:#5eead4;">${escapeHtml(g.title)}</a> — ${escapeHtml(g.description)}</li>`)
              .join('\n')}
          </ul>
        </section>
        <section style="margin-top:22px;">
          <h2>Core Portal Modules</h2>
          <ul>
            <li><a href="/tools/rrb-answer-key-calculator" style="color:#5eead4;">RRB Digialm Answer Key URL Checker &amp; Live Shift Rank Predictor</a> (<a href="/tools/rrb-alp-answer-key-calculator" style="color:#5eead4;">ALP</a>, <a href="/tools/rrb-ntpc-answer-key-calculator" style="color:#5eead4;">NTPC</a>, <a href="/tools/rrb-group-d-answer-key-calculator" style="color:#5eead4;">Group D</a>, <a href="/tools/rrb-technician-je-answer-key-calculator" style="color:#5eead4;">Tech/JE</a>)</li>
            <li><a href="/mock-tests" style="color:#5eead4;">2,410+ Bilingual Railway CBT Mock Tests</a> (Shift 1 free without login; Shifts 2–3 free after signup)</li>
            <li><a href="/pyq-explorer" style="color:#5eead4;">21,483+ Topic-Wise Railway PYQ Bank</a> with Star Bookmarks &amp; Mistake Notebook SRS</li>
            <li><a href="/notes" style="color:#5eead4;">26 NCERT Class 9–10 Visual Science Chapter Notes</a> &amp; <a href="/super-coaching" style="color:#5eead4;">Maths Mastery Studio</a></li>
            <li><a href="/tools" style="color:#5eead4;">All 17 Free Railway Exam Calculators, Normalization &amp; Tools</a></li>
            <li><a href="/rrb" style="color:#5eead4;">All 21 Official RRB Zone Portals, Live Notices &amp; Safe Cutoffs</a></li>
            <li><a href="/pricing" style="color:#5eead4;">Pass Pro Annual Plan (₹${meta.passProPrice}/Year INR)</a> or Free 4-Referral Unlock</li>
          </ul>
        </section>
      </article>`;
  }

  return `${header}
  <main style="max-width:960px;margin:0 auto;padding:32px 20px;color:#1C2733;line-height:1.6;">
    ${mainInner}
  </main>
  ${footer}`;
}

function buildGoogleVerificationTags() {
  const tags = [];
  const pubId = String(process.env.VITE_ADSENSE_PUB_ID || '').trim();
  const gscToken = String(process.env.VITE_GSC_VERIFICATION || '').trim();

  if (/^ca-pub-\d{10,20}$/.test(pubId) && !pubId.includes('XXXX')) {
    tags.push(`<meta name="google-adsense-account" content="${escapeHtml(pubId)}" />`);
  }
  if (gscToken && !gscToken.includes('XXXX')) {
    tags.push(`<meta name="google-site-verification" content="${escapeHtml(gscToken)}" />`);
  }
  return tags.join('\n    ');
}

function buildRouteModulePreloads(route, assetFiles = [], baseHtml = '') {
  if (!route || !Array.isArray(assetFiles) || !assetFiles.length) return '';
  const rk = String(route.routeKey || '');
  const prefixes = [];

  if (route.path === '/') {
    prefixes.push('HomePageView-');
  } else if (rk === 'mock-tests') {
    prefixes.push('TestSeriesExplorer-');
  } else if (rk === 'tools' || rk.startsWith('tools/')) {
    prefixes.push('AspirantToolsHub-');
    if (rk.includes('answer-key')) prefixes.push('AnswerKeyCheckerPanel-');
  } else if (rk === 'pricing') {
    prefixes.push('PricingPageView-');
  } else if (rk === 'pyq-explorer') {
    prefixes.push('PYQExplorerView-');
  } else if (rk === 'super-coaching' || rk.startsWith('notes')) {
    prefixes.push('SuperCoachingView-');
  } else if (rk.startsWith('guides')) {
    prefixes.push('StudyGuidesView-');
  } else if (rk === 'rrb' || rk.startsWith('rrb/')) {
    prefixes.push('RrbZonePageView-');
  } else if (isExamLandingRoute(rk)) {
    prefixes.push('ExamLandingView-');
  } else if (rk === 'syllabus') {
    prefixes.push('SyllabusView-');
  } else if (rk === 'daily-quiz' || rk === 'hi/daily-quiz') {
    prefixes.push('DailyQuizView-');
  } else if (rk === 'hi') {
    prefixes.push('HindiHomeView-');
  } else if (rk === 'free-pdfs') {
    prefixes.push('FreePdfHubView-');
  } else if (rk === 'current-affairs' || rk === 'hi/current-affairs') {
    prefixes.push('DailyAffairsView-');
  } else if (rk.startsWith('pyq/')) {
    prefixes.push('PyqTopicView-');
  } else if (rk.includes('study-plan/')) {
    prefixes.push('StudyPlanView-');
  }

  if (!prefixes.length) return '';
  const matched = assetFiles.filter(
    (f) =>
      f.endsWith('.js') &&
      prefixes.some((p) => f.startsWith(p)) &&
      !baseHtml.includes(f)
  );
  const preloads = matched.map(
    (f) => `<link rel="modulepreload" crossorigin href="/assets/${escapeHtml(f)}" />`
  );
  if (rk === 'mock-tests') {
    preloads.push('<link rel="preload" as="image" href="/images/track-alp.webp" fetchpriority="high" />');
  } else if (rk === 'pricing') {
    preloads.push('<link rel="preload" as="image" href="/images/promo-pass-pro.webp" fetchpriority="high" />');
  }
  return preloads.join('\n    ');
}

function replaceOrInsertHeadMeta(
  html,
  route,
  structuredDataHtml,
  googleHeadTagsHtml = '',
  routeModulePreloadHtml = ''
) {
  const canonicalUrl = route.path === '/' ? `${SITE_ORIGIN}/` : `${SITE_ORIGIN}${route.path}`;
  let out = html;

  if (route.path !== '/') {
    out = out.replace(
      /\s*<link\s+rel="preload"\s+as="image"\s+href="\/images\/slide-cbt-simulator\.webp"[^>]*\/?>/i,
      ''
    );
  }

  out = out.replace(/<title>[\s\S]*?<\/title>/i, `<title>${escapeHtml(route.title)}</title>`);

  // Upsert: replace the tag when the base template has it, insert it before
  // </head> when it does not.
  const upsertMeta = (attr, key, value) => {
    const tag = `<meta ${attr}="${key}" content="${escapeHtml(value)}" />`;
    const re = new RegExp(`<meta\\b[^>]*\\b${attr}="${key.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}"[^>]*>`, 'i');
    out = re.test(out) ? out.replace(re, tag) : out.replace(/<\/head>/i, `    ${tag}\n  </head>`);
  };

  upsertMeta('name', 'description', route.description);
  upsertMeta('name', 'keywords', route.keywords);
  upsertMeta('name', 'robots', route.noindex ? 'noindex, follow' : 'index, follow');
  upsertMeta('property', 'og:title', route.title);
  upsertMeta('property', 'og:description', route.description);
  upsertMeta('property', 'og:url', canonicalUrl);
  upsertMeta('property', 'og:type', route.ogType || 'website');
  upsertMeta('property', 'og:site_name', 'RailwayPrep PRO');
  upsertMeta('property', 'og:locale', route.lang === 'hi' ? 'hi_IN' : 'en_IN');
  upsertMeta('property', 'og:image', route.ogImage ? `${SITE_ORIGIN}${route.ogImage}` : `${SITE_ORIGIN}/hero-cbt-visual.jpg`);
  upsertMeta('name', 'twitter:card', 'summary_large_image');
  upsertMeta('name', 'twitter:title', route.title);
  upsertMeta('name', 'twitter:description', route.description);
  upsertMeta('name', 'twitter:image', `${SITE_ORIGIN}/hero-cbt-visual.jpg`);

  const canonicalTag = `<link rel="canonical" href="${escapeHtml(canonicalUrl)}" />`;
  const canonicalRe = /<link\b[^>]*\brel="canonical"[^>]*>/i;
  out = canonicalRe.test(out)
    ? out.replace(canonicalRe, canonicalTag)
    : out.replace(/<\/head>/i, `    ${canonicalTag}\n  </head>`);

  out = out.replace(/<html\b[^>]*\blang="[^"]*"/i, `<html lang="${route.lang === 'hi' ? 'hi' : 'en'}"`);
  const hreflangTags = getHreflangAlternates(route.routeKey)
    .map((alt) => `<link rel="alternate" hreflang="${alt.hreflang}" href="${escapeHtml(alt.href)}" />`)
    .join('\n    ');
  const headInject = [routeModulePreloadHtml, hreflangTags, structuredDataHtml, googleHeadTagsHtml]
    .filter(Boolean)
    .join('\n    ');
  out = out.replace(/<\/head>/i, `    ${headInject}\n  </head>`);
  return out;
}

function generateSitemapXml() {
  const today = new Date().toISOString().slice(0, 10);
  const items = SEO_ROUTES.filter(
    (r) => !r.excludeFromSitemap && !['404', 'not-found', 'embed/daily-quiz'].includes(r.routeKey)
  ).map((r) => {
    const loc = r.path === '/' ? `${SITE_ORIGIN}/` : `${SITE_ORIGIN}${r.path}`;
    const alternates = getHreflangAlternates(r.routeKey)
      .map((alt) => `\n    <xhtml:link rel="alternate" hreflang="${alt.hreflang}" href="${alt.href}"/>`)
      .join('');
    return `  <url>
    <loc>${loc}</loc>${alternates}
    <lastmod>${today}</lastmod>
    <changefreq>${r.changefreq}</changefreq>
    <priority>${r.priority}</priority>
  </url>`;
  }).join('\n');

  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">
${items}
</urlset>
`;
}

async function loadNcertDataMap() {
  const map = new Map();
  for (const ch of NCERT_CHAPTER_CATALOG) {
    if (typeof ch.loader !== 'function') continue;
    try {
      const mod = await ch.loader();
      const loaded =
        (mod && mod.sections ? mod : null) ||
        mod?.CH2_CELL_DATA ||
        mod?.default ||
        Object.values(mod || {}).find((v) => v && typeof v === 'object' && Array.isArray(v.sections)) ||
        Object.values(mod || {})[0];
      if (loaded) map.set(ch.id, loaded);
    } catch (err) {
      console.warn(`⚠️ SEO Generator: Failed loading ${ch.id}:`, err?.message || err);
    }
  }
  return map;
}

function loadLiveNoticesCache() {
  try {
    const raw = fs.readFileSync(path.join(PUBLIC_DIR, 'live_notices_cache.json'), 'utf8');
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed?.notices) ? parsed.notices : [];
  } catch {
    return [];
  }
}

async function main() {
  const indexHtmlPath = path.join(DIST_DIR, 'index.html');
  if (!fs.existsSync(indexHtmlPath)) {
    throw new Error('dist/index.html not found. Run vite build first.');
  }

  const baseHtml = fs.readFileSync(indexHtmlPath, 'utf8');
  const policies = getLegalPolicySections();
  const meta = getPublicBusinessMeta();
  const googleHeadTagsHtml = buildGoogleVerificationTags();
  const ncertDataMap = await loadNcertDataMap();
  const liveNotices = loadLiveNoticesCache();
  const extra = { ncertDataMap, liveNotices };
  const assetsDir = path.join(DIST_DIR, 'assets');
  const assetFiles = fs.existsSync(assetsDir) ? fs.readdirSync(assetsDir) : [];

  const pubId = String(process.env.VITE_ADSENSE_PUB_ID || '').trim();
  if (/^ca-pub-\d{10,20}$/.test(pubId) && !pubId.includes('XXXX')) {
    const sellerId = pubId.replace(/^ca-/, '');
    fs.writeFileSync(
      path.join(DIST_DIR, 'ads.txt'),
      `google.com, ${sellerId}, DIRECT, f08c47fec0942fa0\n`,
      'utf8'
    );
  }

  let generatedCount = 0;
  for (const route of SEO_ROUTES) {
    const schemaHtml = buildStructuredData(route, meta, extra);
    const bodyFallback = buildStaticBodyHtml(route, policies, meta, extra);
    const routeModulePreloadHtml = buildRouteModulePreloads(route, assetFiles, baseHtml);
    let pageHtml = replaceOrInsertHeadMeta(
      baseHtml,
      route,
      schemaHtml,
      googleHeadTagsHtml,
      routeModulePreloadHtml
    );
    // Keep the styled boot shell (critical CSS in index.html) covering the
    // crawlable fallback until React mounts and replaces #root. The fallback
    // stays in the HTML for crawlers / no-JS (noscript hides the shell) and
    // matches the app content; it is never shown pale during refresh.
    const bootShell =
      '<div class="rp-boot" role="status" aria-label="Loading RailwayPrep">' +
      '<div class="rp-boot-bar"><img src="/logo.webp" alt="" width="38" height="38" />' +
      '<div class="rp-boot-brand">Railway<span>Prep</span></div></div>' +
      '<div class="rp-boot-wrap"><div class="rp-boot-hero"><b>Your preparation, loading\u2026</b>' +
      '<small>Mock tests, PYQs, notes and answer key tools</small></div>' +
      '<div class="rp-boot-grid">' +
      '<div class="rp-skel" style="height:96px"></div>'.repeat(4) +
      '</div><div class="rp-spin"></div><div class="rp-boot-note">Loading RailwayPrep\u2026</div></div></div>';
    pageHtml = pageHtml.replace(
      /<!--RP_ROOT_START-->[\s\S]*?<!--RP_ROOT_END-->/i,
      `${bootShell}<div class="rp-seo-fallback">${bodyFallback}</div>`
    );

    const outPath =
      route.path === '/'
        ? indexHtmlPath
        : path.join(DIST_DIR, `${route.routeKey}.html`);

    fs.mkdirSync(path.dirname(outPath), { recursive: true });
    fs.writeFileSync(outPath, pageHtml, 'utf8');
    if (
      route.routeKey === 'guides' ||
      route.routeKey === 'tools' ||
      route.routeKey === 'notes' ||
      route.routeKey === 'rrb'
    ) {
      const subIdx = path.join(DIST_DIR, route.routeKey, 'index.html');
      fs.mkdirSync(path.dirname(subIdx), { recursive: true });
      fs.writeFileSync(subIdx, pageHtml, 'utf8');
    }
    generatedCount++;
  }

  // 404 handling: the static host serves dist/404.html for unknown URLs.
  // Vite copies public/404.html into dist; re-assert it here so the page
  // always exists, always carries noindex, and is never added to the
  // sitemap (see generateSitemapXml). Unknown URLs are handed to the SPA,
  // which renders the Option A NotFoundView instead of the home page.
  const notFoundPath = path.join(DIST_DIR, '404.html');
  const publicNotFoundPath = path.join(PUBLIC_DIR, '404.html');
  if (fs.existsSync(publicNotFoundPath)) {
    let notFoundHtml = fs.readFileSync(publicNotFoundPath, 'utf8');
    if (!/name="robots"[^>]*noindex/i.test(notFoundHtml)) {
      notFoundHtml = notFoundHtml.replace(
        /<\/head>/i,
        '    <meta name="robots" content="noindex, follow" />\n  </head>'
      );
    }
    fs.writeFileSync(notFoundPath, notFoundHtml, 'utf8');
  }

  const sitemapXml = generateSitemapXml();
  fs.writeFileSync(path.join(PUBLIC_DIR, 'sitemap.xml'), sitemapXml, 'utf8');
  fs.writeFileSync(path.join(DIST_DIR, 'sitemap.xml'), sitemapXml, 'utf8');

  console.log(`✅ SEO Generator: Wrote ${generatedCount} static crawlable route HTML files + sitemap.xml`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
