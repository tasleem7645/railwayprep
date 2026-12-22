import React, { useEffect } from 'react';
import { ArrowRight, BarChart3, BookOpen, ChevronRight, FileCheck2, Gauge, Play, Sparkles } from 'lucide-react';
import { RAILWAY_SYLLABUS } from '../data/railwaySyllabusData';
import {
  buildBreadcrumbListSchema,
  buildFaqPageSchema,
  injectPageJsonLd,
} from '../utils/seoConfig';
import { PYQ_TOPICS, PYQ_ANALYSED_SHIFTS, getPyqTopicBySlug } from '../data/pyqTopicsData';
import { PYQ_WEIGHTAGE_STATS } from '../data/pyqWeightageStatsData';
import TelegramCta from './TelegramCta';
import { NEW_RAILWAY_HUBS } from '../data/aeoAnswerData';
import InlineMiniPyqQuiz from './InlineMiniPyqQuiz';
import { NtpcQuickAnswerBox, NtpcFunnelTiles } from './NtpcExamWindow';
import SscGdLandingView from './SscGdLandingView';
import SscMtsLandingView from './SscMtsLandingView';
import SscCglLandingView from './SscCglLandingView';
import SscChslLandingView from './SscChslLandingView';
import SscCglTier1LandingView from './SscCglTier1LandingView';
import SscDpConstableLandingView from './SscDpConstableLandingView';
import SscSelectionPostLandingView from './SscSelectionPostLandingView';
import SscStenographerLandingView from './SscStenographerLandingView';
import SscSiLandingView from './SscSiLandingView';
import SscJhtLandingView from './SscJhtLandingView';
import SscDpHcLandingView from './SscDpHcLandingView';
import SscJeLandingView from './SscJeLandingView';
import { SEO_PAGE, SEO_CARD, SEO_MUTED, SEO_HERO } from './SeoTemplateShell';
import {
  KeyFactChips, QuickActionBar, StageCard, StageJourney, SyllabusSubjectCard,
  buildPreparationStrategy, stageKeyFacts,
} from './ExamVisuals';

// Canonical exam landing pages (/rrb-ntpc, /rrb-alp). All pattern / syllabus
// facts come from railwaySyllabusData.js — nothing is invented here.
const EXAM_PAGES = {
  'rrb-ntpc': {
    crumb: 'RRB NTPC',
    cutoff: { href: '/rrb-ntpc-cutoff', route: 'rrb-ntpc-cutoff', label: 'NTPC expected cutoff benchmarks' },
    heading: 'RRB NTPC — CBT-1 & CBT-2 Pattern, Syllabus and Mock Tests',
    intro:
      'Prepare for RRB NTPC Graduate level and NTPC Undergraduate (12th level) in one place: the CBT-1 and CBT-2 exam pattern, a subject-wise syllabus summary, bilingual (हिंदी + English) mock tests filtered to NTPC, and previous-year questions.',
    syllabusIds: ['rrb-ntpc-grad', 'rrb-ntpc-ug'],
    mockLinks: [
      { label: 'NTPC Graduate mock tests', href: '/mock-tests?exam=ntpc-grad', track: 'ntpc-grad' },
      { label: 'NTPC UG (12th) mock tests', href: '/mock-tests?exam=ntpc-ug', track: 'ntpc-ug' },
    ],
    guide: {
      href: '/guides/rrb-ntpc-ug-graduate-exam-guide',
      route: 'guides/rrb-ntpc-ug-graduate-exam-guide',
      label: 'Read the NTPC UG & Graduate exam guide',
    },
    answerKey: {
      href: '/tools/rrb-ntpc-answer-key-calculator',
      route: 'tools/rrb-ntpc-answer-key-calculator',
      label: 'NTPC answer key score checker',
    },
    otherExam: { href: '/rrb-alp', route: 'rrb-alp', label: 'RRB ALP (Assistant Loco Pilot)' },
    faqs: [
      {
        q: 'What is the RRB NTPC CBT-1 exam pattern?',
        a: 'CBT-1 has 100 questions in 90 minutes: General Awareness 40, Mathematics 30 and General Intelligence & Reasoning 30. Each correct answer carries +1 mark and each wrong answer deducts 0.33 marks.',
      },
      {
        q: 'How is NTPC CBT-2 different from CBT-1?',
        a: 'CBT-2 has 120 questions in 90 minutes: General Awareness 50, Mathematics 35 and General Intelligence & Reasoning 35. As per the syllabus data on this page, the 2nd Stage CBT score decides the final merit.',
      },
      {
        q: 'Are NTPC mock tests available in Hindi and English?',
        a: 'Yes. The NTPC mock tests and previous-year questions on RailwayPrep are bilingual, so you can practise in Hindi or English and switch language while solving.',
      },
      {
        q: 'When is the RRB NTPC Graduate CBT-1 exam and admit card (CEN 06/2026)?',
        a: 'Graduate CBT-1 is scheduled on 23, 24, 28, 29, 30 and 31 December 2026 (tentative). The city intimation slip is out for all six exam dates (31 December slip live 21 December). The e-call letter is out for the 23 December exam (reported 19 December) and 24 December exam (reported 20 December); for later dates it is issued about 4 days before your exam date. Carry your original Aadhaar for biometric verification; there is no sectional time limit in the actual CBT-1.',
      },
      {
        q: 'Where can I see the full NTPC syllabus and selection stages?',
        a: 'The subject-wise summary is on this page, and the complete syllabus page covers eligibility, medical standards and the full selection pipeline for NTPC Graduate and UG.',
      },
    ],
  },
  'rrb-alp': {
    crumb: 'RRB ALP',
    cutoff: { href: '/rrb-alp-cutoff', route: 'rrb-alp-cutoff', label: 'ALP expected cutoff benchmarks' },
    heading: 'RRB ALP — CBT-1 & CBT-2 Pattern, Syllabus and Mock Tests',
    intro:
      'Prepare for RRB ALP (Assistant Loco Pilot) in one place: the CBT-1 screening pattern, CBT-2 Part A and Part B trade pattern, a subject-wise syllabus summary, the CBAT stage overview, bilingual (हिंदी + English) mock tests filtered to ALP, and previous-year questions.',
    syllabusIds: ['rrb-alp'],
    mockLinks: [{ label: 'ALP mock tests', href: '/mock-tests?exam=alp', track: 'alp' }],
    guide: {
      href: '/guides/rrb-alp-syllabus-medical-cbat',
      route: 'guides/rrb-alp-syllabus-medical-cbat',
      label: 'Read the ALP syllabus, medical & CBAT guide',
    },
    answerKey: {
      href: '/tools/rrb-alp-answer-key-calculator',
      route: 'tools/rrb-alp-answer-key-calculator',
      label: 'ALP answer key score checker',
    },
    otherExam: { href: '/rrb-ntpc', route: 'rrb-ntpc', label: 'RRB NTPC (Graduate & UG)' },
    faqs: [
      {
        q: 'What is the RRB ALP CBT-1 exam pattern?',
        a: 'CBT-1 is a screening test of 75 questions in 60 minutes: Mental Ability (Reasoning) 25, Mathematics 20, General Science 20 and General Awareness 10. Each correct answer carries +1 mark and each wrong answer deducts 0.33 marks.',
      },
      {
        q: 'What are CBT-2 Part A and Part B in RRB ALP?',
        a: 'CBT-2 Part A has 100 questions in 90 minutes (Basic Science & Engineering, Mathematics, Reasoning and General Awareness). Part B is a 75-question trade test in 60 minutes with a mandatory 35% qualifying mark.',
      },
      {
        q: 'What happens after ALP CBT-2?',
        a: 'Shortlisted candidates appear for the CBAT (computer-based aptitude test) with five test batteries, followed by document verification and the A-1 medical examination, as summarised in the selection stages on this page.',
      },
      {
        q: 'Are ALP mock tests available in Hindi and English?',
        a: 'Yes. The ALP mock tests and previous-year questions on RailwayPrep are bilingual, so you can practise in Hindi or English and switch language while solving.',
      },
    ],
  },

  'rrb-group-d': {
    crumb: 'RRB Group D',
    cutoff: { href: '/rrb-group-d-cutoff', route: 'rrb-group-d-cutoff', label: 'Group D expected cutoff benchmarks' },
    heading: 'RRB Group D (Level-1) — CBT Pattern, Syllabus and Mock Tests',
    intro:
      'Prepare for RRB Group D Level-1 in one place: the single-stage CBT pattern, a subject-wise syllabus summary, the PET stage overview, bilingual (हिंदी + English) mock tests filtered to Group D, and previous-year questions.',
    syllabusIds: ['rrb-group-d'],
    mockLinks: [{ label: 'Group D mock tests', href: '/mock-tests?exam=groupd', track: 'groupd' }],
    guide: {
      href: '/guides/rrb-group-d-level1-rpf-guide',
      route: 'guides/rrb-group-d-level1-rpf-guide',
      label: 'Read the Group D Level-1 & RPF guide',
    },
    answerKey: {
      href: '/tools/rrb-group-d-answer-key-calculator',
      route: 'tools/rrb-group-d-answer-key-calculator',
      label: 'Group D answer key score checker',
    },
    otherExam: { href: '/rrb-alp', route: 'rrb-alp', label: 'RRB ALP (Assistant Loco Pilot)' },
    faqs: [
      {
        q: 'What is the RRB Group D CBT exam pattern?',
        a: 'The Group D CBT has 100 questions in 90 minutes: General Intelligence & Reasoning 30, Mathematics 25, General Science 25 and General Awareness 20. Each correct answer carries +1 mark and each wrong answer deducts 0.33 marks.',
      },
      {
        q: 'What happens after the Group D CBT?',
        a: 'Candidates shortlisted from the CBT appear for the Physical Efficiency Test (PET), followed by document verification and the medical examination, as summarised in the selection stages on this page.',
      },
      {
        q: 'Who can apply for RRB Group D Level-1?',
        a: 'As per the syllabus data on this page, the qualification is 10th pass, or ITI (NCVT/SCVT), or a National Apprenticeship Certificate (NAC) granted by NCVT. Always confirm post-wise eligibility in the latest official notification.',
      },
      {
        q: 'Are Group D mock tests available in Hindi and English?',
        a: 'Yes. The Group D mock tests and previous-year questions on RailwayPrep are bilingual, so you can practise in Hindi or English and switch language while solving.',
      },
    ],
  },
  'rrb-rpf': {
    crumb: 'RPF SI & Constable',
    heading: 'RPF SI & Constable — CBT Pattern, Syllabus and Practice',
    intro:
      'Prepare for RPF Sub-Inspector and Constable in one place: the single-stage CBT pattern, a subject-wise syllabus summary, the PMT and PET stage overview, and bilingual (हिंदी + English) previous-year questions and practice sets.',
    syllabusIds: ['rpf-si-constable'],
    mockLinks: [
      { label: 'NTPC practice sets (GA + Arithmetic + Reasoning)', href: '/mock-tests?exam=ntpc-grad', track: 'ntpc-grad' },
      { label: 'Group D practice sets', href: '/mock-tests?exam=groupd', track: 'groupd' },
    ],
    practiceNote:
      'RailwayPrep does not have a dedicated RPF mock-test track yet, so we will not label other exams\' papers as RPF tests. Instead, the practice sets below are built from previous-year questions in the three RPF CBT subjects — General Awareness (50 questions in the exam), Arithmetic (35) and General Intelligence & Reasoning (35). Each set opens the PYQ Explorer pre-filtered to that subject or topic, where you can start a timed 10/15/25/50-question CBT quiz from the filtered questions.',
    // Subject-grouped PYQ practice sets. Counts shown are real analysed
    // counts from PYQ_WEIGHTAGE_STATS / pyqTopicsData (220 official RRB
    // shift papers), not a claim of a dedicated RPF test.
    practiceSets: [
      { subject: 'General Awareness', examQuestions: 50, param: 'general-awareness', statsSubject: 'General Awareness & GK', topics: ['awards-sports-books', 'indian-polity', 'science-tech-computers', 'economy-banking-schemes'] },
      { subject: 'Arithmetic (Mathematics)', examQuestions: 35, param: 'mathematics', statsSubject: 'Mathematics', topics: ['number-system', 'ratio-proportion-mixture'] },
      { subject: 'General Intelligence & Reasoning', examQuestions: 35, param: 'reasoning', statsSubject: 'Reasoning & Intelligence', topics: ['analogy-classification', 'series-missing-numbers', 'coding-decoding', 'blood-relations-direction'] },
    ],
    practiceLinks: [
      { href: '/pyq/indian-polity', route: 'pyq/indian-polity', label: 'Indian Polity PYQs (General Awareness)' },
      { href: '/pyq/awards-sports-books', route: 'pyq/awards-sports-books', label: 'Awards, Sports & Books PYQs' },
      { href: '/pyq/analogy-classification', route: 'pyq/analogy-classification', label: 'Analogy & Classification PYQs (Reasoning)' },
      { href: '/pyq/series-missing-numbers', route: 'pyq/series-missing-numbers', label: 'Series & Missing Numbers PYQs (Reasoning)' },
      { href: '/pyq/ratio-proportion-mixture', route: 'pyq/ratio-proportion-mixture', label: 'Ratio & Mixture PYQs (Arithmetic)' },
      { href: '/current-affairs', route: 'current-affairs', label: 'Current affairs & GK capsules' },
      { href: '/notes/general-awareness', route: 'notes/general-awareness', label: 'General Awareness notes' },
    ],
    guide: {
      href: '/guides/rrb-group-d-level1-rpf-guide',
      route: 'guides/rrb-group-d-level1-rpf-guide',
      label: 'Read the Group D Level-1 & RPF guide',
    },
    answerKey: {
      href: '/tools/rrb-answer-key-calculator',
      route: 'tools/rrb-answer-key-calculator',
      label: 'Answer key score checker',
    },
    otherExam: { href: '/rrb-group-d', route: 'rrb-group-d', label: 'RRB Group D (Level-1)' },
    faqs: [
      {
        q: 'What is the RPF CBT exam pattern?',
        a: 'The RPF CBT has 120 questions in 90 minutes: General Awareness 50, Arithmetic 35 and General Intelligence & Reasoning 35. Each correct answer carries +1 mark and each wrong answer deducts 0.33 marks.',
      },
      {
        q: 'What happens after the RPF CBT?',
        a: 'Shortlisted candidates go through Physical Measurement (PMT) and the Physical Efficiency Test (PET), followed by document verification and the medical examination, as summarised in the selection stages on this page.',
      },
      {
        q: 'Where can I practise RPF questions in Hindi and English?',
        a: 'The previous-year question bank and practice sets on RailwayPrep are bilingual, so you can practise General Awareness, Arithmetic and Reasoning in Hindi or English.',
      },
    ],
  },
  'rrb-technician': {
    crumb: 'RRB Technician',
    cutoff: { href: '/rrb-technician-cutoff', route: 'rrb-technician-cutoff', label: 'Technician expected cutoff benchmarks' },
    heading: 'RRB Technician Grade I & III — CBT Pattern, Syllabus and Mock Tests',
    intro:
      'Prepare for RRB Technician Grade-III and Grade-I Signal in one place: the single-stage CBT pattern for both grades, a subject-wise syllabus summary, bilingual (हिंदी + English) mock tests filtered to Technician, and previous-year questions.',
    syllabusIds: ['rrb-technician'],
    mockLinks: [{ label: 'Technician mock tests', href: '/mock-tests?exam=tech3', track: 'tech3' }],
    guide: {
      href: '/guides/rrb-technician-je-exam-guide',
      route: 'guides/rrb-technician-je-exam-guide',
      label: 'Read the Technician & JE exam guide',
    },
    answerKey: {
      href: '/tools/rrb-technician-je-answer-key-calculator',
      route: 'tools/rrb-technician-je-answer-key-calculator',
      label: 'Technician & JE answer key score checker',
    },
    otherExam: { href: '/rrb-je', route: 'rrb-je', label: 'RRB JE (Junior Engineer)' },
    faqs: [
      {
        q: 'What is the RRB Technician Grade-III CBT pattern?',
        a: 'Grade-III has a single CBT of 100 questions in 90 minutes, with General Science carrying the highest weightage (40 questions) alongside Mathematics, Reasoning and General Awareness. Each correct answer carries +1 mark and each wrong answer deducts 0.33 marks.',
      },
      {
        q: 'How is Technician Grade-I Signal different?',
        a: 'Grade-I Signal also has a single CBT of 100 questions in 90 minutes, but the paper includes Basic Science & Engineering and Basics of Computers & Applications along with Mathematics, Reasoning and General Awareness, as shown in the pattern table on this page.',
      },
      {
        q: 'What happens after the Technician CBT?',
        a: 'The CBT score decides the merit; shortlisted candidates then complete document verification and the medical examination, as summarised in the selection stages on this page.',
      },
      {
        q: 'Are Technician mock tests available in Hindi and English?',
        a: 'Yes. The Technician mock tests and previous-year questions on RailwayPrep are bilingual, so you can practise in Hindi or English and switch language while solving.',
      },
    ],
  },
  'rrb-je': {
    crumb: 'RRB JE',
    heading: 'RRB JE (Junior Engineer) — CBT-1 & CBT-2 Pattern, Syllabus and Practice',
    intro:
      'Prepare for RRB JE (Junior Engineer) in one place: the CBT-1 screening pattern, the CBT-2 technical pattern, a subject-wise syllabus summary, and bilingual (हिंदी + English) previous-year questions and practice sets.',
    syllabusIds: ['rrb-je'],
    mockLinks: [
      { label: 'Technician practice sets (Science + Maths)', href: '/mock-tests?exam=tech3', track: 'tech3' },
      { label: 'ALP practice sets', href: '/mock-tests?exam=alp', track: 'alp' },
    ],
    practiceNote:
      'RailwayPrep does not have a dedicated JE mock-test track yet, so we will not label other exams\' papers as JE tests. Instead, the practice sets below are built from previous-year questions in the four JE CBT-1 subjects — Mathematics (30 questions in the exam), General Science (30), General Intelligence & Reasoning (25) and General Awareness (15). Each set opens the PYQ Explorer pre-filtered to that subject or topic, where you can start a timed 10/15/25/50-question CBT quiz from the filtered questions. For CBT-2 Technical Abilities there is no PYQ bank here yet, so revise your core engineering branch from the syllabus summary above.',
    practiceSets: [
      { subject: 'Mathematics', examQuestions: 30, param: 'mathematics', statsSubject: 'Mathematics', topics: ['number-system', 'trigonometry', 'ratio-proportion-mixture'] },
      { subject: 'General Science', examQuestions: 30, param: 'general-science', statsSubject: 'General Science', topics: [] },
      { subject: 'General Intelligence & Reasoning', examQuestions: 25, param: 'reasoning', statsSubject: 'Reasoning & Intelligence', topics: ['analogy-classification', 'series-missing-numbers', 'mathematical-operations'] },
      { subject: 'General Awareness', examQuestions: 15, param: 'general-awareness', statsSubject: 'General Awareness & GK', topics: ['science-tech-computers', 'indian-polity', 'awards-sports-books'] },
    ],
    practiceLinks: [
      { href: '/notes/maths', route: 'notes/maths', label: 'Maths notes & formula sheets' },
      { href: '/notes/science', route: 'notes/science', label: 'Science notes (Physics, Chemistry, Biology)' },
      { href: '/pyq/trigonometry', route: 'pyq/trigonometry', label: 'Trigonometry PYQs' },
      { href: '/pyq/number-system', route: 'pyq/number-system', label: 'Number System PYQs' },
      { href: '/pyq/science-tech-computers', route: 'pyq/science-tech-computers', label: 'Science, Tech & Computers PYQs' },
      { href: '/rrb-technician', route: 'rrb-technician', label: 'RRB Technician pattern & mocks' },
    ],
    guide: {
      href: '/guides/rrb-technician-je-exam-guide',
      route: 'guides/rrb-technician-je-exam-guide',
      label: 'Read the Technician & JE exam guide',
    },
    answerKey: {
      href: '/tools/rrb-technician-je-answer-key-calculator',
      route: 'tools/rrb-technician-je-answer-key-calculator',
      label: 'Technician & JE answer key score checker',
    },
    otherExam: { href: '/rrb-technician', route: 'rrb-technician', label: 'RRB Technician Grade I & III' },
    faqs: [
      {
        q: 'What is the RRB JE CBT-1 exam pattern?',
        a: 'CBT-1 is a screening test of 100 questions in 90 minutes: Mathematics 30, General Science 30, General Intelligence & Reasoning 25 and General Awareness 15. Each correct answer carries +1 mark and each wrong answer deducts 0.33 marks.',
      },
      {
        q: 'What is the RRB JE CBT-2 pattern?',
        a: 'CBT-2 has 150 questions in 120 minutes, dominated by Technical Abilities (100 questions) from your core engineering branch, plus General Awareness, Physics & Chemistry, Basics of Computers and Environment & Pollution Control. A virtual calculator is available, as noted in the pattern table on this page.',
      },
      {
        q: 'Who can apply for RRB JE?',
        a: 'As per the syllabus data on this page, the qualification is a three-year Diploma in Engineering or a Bachelor degree in the relevant engineering discipline. Always confirm post-wise eligibility in the latest official notification.',
      },
    ],
  },
};

// Batch 3: Paramedical / Station Master / Ministerial / Section Controller
// hubs share their content with the static generator via aeoAnswerData.
Object.assign(EXAM_PAGES, NEW_RAILWAY_HUBS);

const ALL_EXAM_LINKS = [
  { href: '/rrb-alp', route: 'rrb-alp', label: 'RRB ALP' },
  { href: '/rrb-ntpc', route: 'rrb-ntpc', label: 'RRB NTPC' },
  { href: '/rrb-group-d', route: 'rrb-group-d', label: 'RRB Group D' },
  { href: '/rrb-technician', route: 'rrb-technician', label: 'RRB Technician' },
  { href: '/rrb-je', route: 'rrb-je', label: 'RRB JE' },
  { href: '/rrb-rpf', route: 'rrb-rpf', label: 'RPF SI & Constable' },
  { href: '/rrb-paramedical', route: 'rrb-paramedical', label: 'RRB Paramedical' },
  { href: '/rrb-station-master', route: 'rrb-station-master', label: 'RRB Station Master' },
  { href: '/rrb-ministerial', route: 'rrb-ministerial', label: 'RRB Ministerial & Isolated' },
  { href: '/rrb-section-controller', route: 'rrb-section-controller', label: 'RRB Section Controller' },
];


// Hindi (Devanagari) overrides for /hi/* landing pages. Numbers/pattern facts
// mirror the English FAQs above, which come from railwaySyllabusData.js.
const HINDI_PAGES = {
  'rrb-ntpc': {
    heading: 'RRB NTPC — CBT-1 और CBT-2 पैटर्न, सिलेबस और मॉक टेस्ट',
    intro:
      'RRB NTPC Graduate स्तर और NTPC Undergraduate (12वीं स्तर) की तैयारी एक ही जगह करें: CBT-1 और CBT-2 का परीक्षा पैटर्न, विषयवार सिलेबस सारांश, NTPC के लिए चुने गए द्विभाषी (हिंदी + English) मॉक टेस्ट और पिछले वर्षों के प्रश्न।',
    mockLinks: [
      { label: 'NTPC Graduate मॉक टेस्ट', href: '/mock-tests?exam=ntpc-grad', track: 'ntpc-grad' },
      { label: 'NTPC UG (12वीं) मॉक टेस्ट', href: '/mock-tests?exam=ntpc-ug', track: 'ntpc-ug' },
    ],
    guide: { href: '/guides/rrb-ntpc-ug-graduate-exam-guide', route: 'guides/rrb-ntpc-ug-graduate-exam-guide', label: 'NTPC UG और Graduate परीक्षा गाइड पढ़ें' },
    answerKey: { href: '/tools/rrb-ntpc-answer-key-calculator', route: 'tools/rrb-ntpc-answer-key-calculator', label: 'NTPC आंसर की स्कोर चेकर' },
    cutoff: { href: '/rrb-ntpc-cutoff', route: 'rrb-ntpc-cutoff', label: 'NTPC अपेक्षित कटऑफ बेंचमार्क' },
    stagesHi: [
      ['1st Stage CBT (स्क्रीनिंग)', '100 प्रश्न / 90 मिनट। Graduate और UG दोनों के लिए पहला चरण; पद स्तर के अनुसार 15 गुना अभ्यर्थी चुने जाते हैं।'],
      ['2nd Stage CBT (मेरिट निर्णायक)', '120 प्रश्न / 90 मिनट। इसी चरण का स्कोर अंतिम मेरिट तय करता है।'],
      ['टाइपिंग टेस्ट समाप्त', 'CEN 06/2026 व 07/2026 में टाइपिंग स्किल टेस्ट पूरी तरह हटा दिया गया है।'],
      ['दस्तावेज़ सत्यापन (DV)', 'मेरिट के अनुसार बुलाए गए अभ्यर्थियों के दस्तावेज़ जाँचे जाते हैं।'],
      ['चिकित्सा परीक्षा (Medical)', 'पद के अनुसार निर्धारित मेडिकल मानक पर जाँच होती है।'],
      ['अंतिम पैनल व नियुक्ति', 'ज़ोन आवंटन के बाद संबंधित RRB नियुक्ति पत्र जारी करता है।'],
    ],
    faqs: [
      { q: 'RRB NTPC CBT-1 का परीक्षा पैटर्न क्या है?', a: 'CBT-1 में 90 मिनट में 100 प्रश्न होते हैं: सामान्य जागरूकता 40, गणित 30 और सामान्य बुद्धिमत्ता व रीज़निंग 30। हर सही उत्तर पर +1 अंक मिलता है और हर गलत उत्तर पर 0.33 अंक कटता है।' },
      { q: 'NTPC CBT-2, CBT-1 से कैसे अलग है?', a: 'CBT-2 में 90 मिनट में 120 प्रश्न होते हैं: सामान्य जागरूकता 50, गणित 35 और सामान्य बुद्धिमत्ता व रीज़निंग 35। इस पेज के सिलेबस डेटा के अनुसार 2nd Stage CBT का स्कोर ही अंतिम मेरिट तय करता है।' },
      { q: 'क्या NTPC मॉक टेस्ट हिंदी और English दोनों में हैं?', a: 'हाँ। RailwayPrep पर NTPC मॉक टेस्ट और पिछले वर्षों के प्रश्न द्विभाषी हैं, आप हिंदी या English में अभ्यास कर सकते हैं और हल करते समय भाषा बदल भी सकते हैं।' },
      { q: 'RRB NTPC Graduate CBT-1 परीक्षा और एडमिट कार्ड कब है (CEN 06/2026)?', a: 'Graduate CBT-1 परीक्षा 23, 24, 28, 29, 30, 31 दिसंबर 2026 को निर्धारित है (संभावित कार्यक्रम)। सिटी इंटिमेशन स्लिप 23–24 दिसंबर वालों के लिए लाइव है और बाकी तिथियों के लिए चरणवार खुलेगी। ई-कॉल लेटर आपकी परीक्षा तिथि से लगभग 4 दिन पहले आता है — 23 दिसंबर वालों के लिए लगभग 19 दिसंबर। बायोमेट्रिक सत्यापन के लिए मूल आधार साथ रखें; असली CBT-1 में कोई सेक्शनल टाइम लिमिट नहीं है।' },
      { q: 'पूरा NTPC सिलेबस और चयन चरण कहाँ देखें?', a: 'विषयवार सारांश इसी पेज पर है, और पूरा सिलेबस पेज NTPC Graduate व UG की योग्यता, मेडिकल मानक और पूरी चयन प्रक्रिया बताता है।' },
    ],
  },
  'rrb-alp': {
    heading: 'RRB ALP — CBT-1 और CBT-2 पैटर्न, सिलेबस और मॉक टेस्ट',
    intro:
      'RRB ALP (Assistant Loco Pilot) की तैयारी एक ही जगह करें: CBT-1 स्क्रीनिंग पैटर्न, CBT-2 Part A और Part B ट्रेड पैटर्न, विषयवार सिलेबस सारांश, CBAT चरण की जानकारी, ALP के लिए चुने गए द्विभाषी (हिंदी + English) मॉक टेस्ट और पिछले वर्षों के प्रश्न।',
    mockLinks: [{ label: 'ALP मॉक टेस्ट', href: '/mock-tests?exam=alp', track: 'alp' }],
    guide: { href: '/guides/rrb-alp-syllabus-medical-cbat', route: 'guides/rrb-alp-syllabus-medical-cbat', label: 'ALP सिलेबस, मेडिकल और CBAT गाइड पढ़ें' },
    answerKey: { href: '/tools/rrb-alp-answer-key-calculator', route: 'tools/rrb-alp-answer-key-calculator', label: 'ALP आंसर की स्कोर चेकर' },
    cutoff: { href: '/rrb-alp-cutoff', route: 'rrb-alp-cutoff', label: 'ALP अपेक्षित कटऑफ बेंचमार्क' },
    stagesHi: [
      ['1st Stage CBT (स्क्रीनिंग)', '75 प्रश्न / 60 मिनट का स्क्रीनिंग टेस्ट।'],
      ['2nd Stage CBT — Part A', '100 प्रश्न / 90 मिनट: बेसिक साइंस व इंजीनियरिंग, गणित, रीज़निंग और सामान्य जागरूकता।'],
      ['2nd Stage CBT — Part B (ट्रेड)', '75 प्रश्न / 60 मिनट का ट्रेड टेस्ट, जिसमें 35% अंक लाना अनिवार्य है।'],
      ['CBAT (योग्यता परीक्षण)', 'पाँच टेस्ट बैटरियों वाला कंप्यूटर आधारित योग्यता परीक्षण।'],
      ['दस्तावेज़ सत्यापन और मेडिकल', 'CBAT के बाद दस्तावेज़ सत्यापन और A-1 मेडिकल परीक्षा होती है।'],
    ],
    faqs: [
      { q: 'RRB ALP CBT-1 का परीक्षा पैटर्न क्या है?', a: 'CBT-1, 60 मिनट में 75 प्रश्नों का स्क्रीनिंग टेस्ट है: मानसिक योग्यता (रीज़निंग) 25, गणित 20, सामान्य विज्ञान 20 और सामान्य जागरूकता 10। हर सही उत्तर पर +1 अंक और हर गलत उत्तर पर 0.33 अंक कटता है।' },
      { q: 'RRB ALP में CBT-2 Part A और Part B क्या हैं?', a: 'CBT-2 Part A में 90 मिनट में 100 प्रश्न होते हैं (बेसिक साइंस व इंजीनियरिंग, गणित, रीज़निंग और सामान्य जागरूकता)। Part B, 60 मिनट में 75 प्रश्नों का ट्रेड टेस्ट है जिसमें 35% अंक लाना अनिवार्य है।' },
      { q: 'ALP CBT-2 के बाद क्या होता है?', a: 'चुने गए अभ्यर्थी CBAT (कंप्यूटर आधारित योग्यता परीक्षण) देते हैं, जिसमें पाँच टेस्ट बैटरियाँ होती हैं। इसके बाद दस्तावेज़ सत्यापन और A-1 मेडिकल परीक्षा होती है, जैसा इस पेज के चयन चरणों में बताया गया है।' },
      { q: 'क्या ALP मॉक टेस्ट हिंदी और English दोनों में हैं?', a: 'हाँ। RailwayPrep पर ALP मॉक टेस्ट और पिछले वर्षों के प्रश्न द्विभाषी हैं, आप हिंदी या English में अभ्यास कर सकते हैं और हल करते समय भाषा बदल भी सकते हैं।' },
    ],
  },
  'rrb-group-d': {
    heading: 'RRB Group D (Level-1) — CBT पैटर्न, सिलेबस और मॉक टेस्ट',
    intro:
      'RRB Group D Level-1 की तैयारी एक ही जगह करें: एकल चरण CBT का पैटर्न, विषयवार सिलेबस सारांश, PET चरण की जानकारी, Group D के लिए चुने गए द्विभाषी (हिंदी + English) मॉक टेस्ट और पिछले वर्षों के प्रश्न।',
    mockLinks: [{ label: 'Group D मॉक टेस्ट', href: '/mock-tests?exam=groupd', track: 'groupd' }],
    guide: { href: '/guides/rrb-group-d-level1-rpf-guide', route: 'guides/rrb-group-d-level1-rpf-guide', label: 'Group D Level-1 और RPF गाइड पढ़ें' },
    answerKey: { href: '/tools/rrb-group-d-answer-key-calculator', route: 'tools/rrb-group-d-answer-key-calculator', label: 'Group D आंसर की स्कोर चेकर' },
    cutoff: { href: '/rrb-group-d-cutoff', route: 'rrb-group-d-cutoff', label: 'Group D अपेक्षित कटऑफ बेंचमार्क' },
    stagesHi: [
      ['CBT (कंप्यूटर आधारित परीक्षा)', '100 प्रश्न / 90 मिनट का एकल चरण CBT।'],
      ['PET (शारीरिक दक्षता परीक्षण)', 'CBT से चुने गए अभ्यर्थी शारीरिक दक्षता परीक्षण देते हैं।'],
      ['दस्तावेज़ सत्यापन (DV)', 'मेरिट के अनुसार दस्तावेज़ों की जाँच होती है।'],
      ['चिकित्सा परीक्षा (Medical)', 'पद के अनुसार निर्धारित मेडिकल मानक पर जाँच होती है।'],
    ],
    faqs: [
      { q: 'RRB Group D CBT का परीक्षा पैटर्न क्या है?', a: 'Group D CBT में 90 मिनट में 100 प्रश्न होते हैं: सामान्य बुद्धिमत्ता व रीज़निंग 30, गणित 25, सामान्य विज्ञान 25 और सामान्य जागरूकता 20। हर सही उत्तर पर +1 अंक और हर गलत उत्तर पर 0.33 अंक कटता है।' },
      { q: 'Group D CBT के बाद क्या होता है?', a: 'CBT से चुने गए अभ्यर्थी शारीरिक दक्षता परीक्षण (PET) देते हैं, इसके बाद दस्तावेज़ सत्यापन और मेडिकल परीक्षा होती है, जैसा इस पेज के चयन चरणों में बताया गया है।' },
      { q: 'RRB Group D Level-1 के लिए कौन आवेदन कर सकता है?', a: 'इस पेज के सिलेबस डेटा के अनुसार योग्यता 10वीं पास, या ITI (NCVT/SCVT), या NCVT द्वारा दिया गया National Apprenticeship Certificate (NAC) है। पदवार योग्यता हमेशा नवीनतम आधिकारिक अधिसूचना में ज़रूर जाँचें।' },
      { q: 'क्या Group D मॉक टेस्ट हिंदी और English दोनों में हैं?', a: 'हाँ। RailwayPrep पर Group D मॉक टेस्ट और पिछले वर्षों के प्रश्न द्विभाषी हैं, आप हिंदी या English में अभ्यास कर सकते हैं और हल करते समय भाषा बदल भी सकते हैं।' },
    ],
  },
  'rrb-rpf': {
    heading: 'RPF SI और Constable — CBT पैटर्न, सिलेबस और अभ्यास',
    intro:
      'RPF Sub-Inspector और Constable की तैयारी एक ही जगह करें: एकल चरण CBT का पैटर्न, विषयवार सिलेबस सारांश, PMT और PET चरणों की जानकारी, और द्विभाषी (हिंदी + English) पिछले वर्षों के प्रश्न व प्रैक्टिस सेट।',
    mockLinks: [
      { label: 'NTPC प्रैक्टिस सेट (सामान्य जागरूकता + अंकगणित + रीज़निंग)', href: '/mock-tests?exam=ntpc-grad', track: 'ntpc-grad' },
      { label: 'Group D प्रैक्टिस सेट', href: '/mock-tests?exam=groupd', track: 'groupd' },
    ],
    practiceNote:
      'RailwayPrep पर अभी RPF का अलग मॉक-टेस्ट ट्रैक नहीं है, इसलिए हम अन्य परीक्षाओं के पेपर को RPF टेस्ट नहीं कहेंगे। नीचे के प्रैक्टिस सेट RPF CBT के तीनों विषयों — सामान्य जागरूकता (परीक्षा में 50 प्रश्न), अंकगणित (35) और सामान्य बुद्धिमत्ता व रीज़निंग (35) — के पिछले वर्षों के प्रश्नों से बने हैं। हर सेट PYQ Explorer को उसी विषय या टॉपिक पर पहले से फ़िल्टर करके खोलता है, जहाँ आप फ़िल्टर किए गए प्रश्नों से 10/15/25/50 प्रश्नों का समयबद्ध CBT क्विज़ शुरू कर सकते हैं।',
    practiceLinks: [
      { href: '/pyq/indian-polity', route: 'pyq/indian-polity', label: 'भारतीय राजव्यवस्था PYQ (सामान्य जागरूकता)' },
      { href: '/pyq/awards-sports-books', route: 'pyq/awards-sports-books', label: 'पुरस्कार, खेल व पुस्तकें PYQ' },
      { href: '/pyq/analogy-classification', route: 'pyq/analogy-classification', label: 'सादृश्यता व वर्गीकरण PYQ (रीज़निंग)' },
      { href: '/pyq/series-missing-numbers', route: 'pyq/series-missing-numbers', label: 'श्रृंखला व लुप्त संख्या PYQ (रीज़निंग)' },
      { href: '/pyq/ratio-proportion-mixture', route: 'pyq/ratio-proportion-mixture', label: 'अनुपात व मिश्रण PYQ (अंकगणित)' },
      { href: '/hi/current-affairs', route: 'hi/current-affairs', label: 'करंट अफेयर्स व GK कैप्सूल' },
      { href: '/notes/general-awareness', route: 'notes/general-awareness', label: 'सामान्य जागरूकता नोट्स' },
    ],
    guide: { href: '/guides/rrb-group-d-level1-rpf-guide', route: 'guides/rrb-group-d-level1-rpf-guide', label: 'Group D Level-1 और RPF गाइड पढ़ें' },
    answerKey: { href: '/tools/rrb-answer-key-calculator', route: 'tools/rrb-answer-key-calculator', label: 'आंसर की स्कोर चेकर' },
    otherExam: { href: '/hi/rrb-group-d', route: 'hi/rrb-group-d', label: 'RRB Group D (Level-1)' },
    stagesHi: [
      ['CBT (कंप्यूटर आधारित परीक्षा)', '120 प्रश्न / 90 मिनट। शारीरिक चरण (PET/PMT) के लिए अभ्यर्थी चुने जाते हैं।'],
      ['PMT (शारीरिक माप परीक्षण)', 'ऊँचाई और छाती का माप निर्धारित मानक के अनुसार जाँचा जाता है।'],
      ['PET (शारीरिक दक्षता परीक्षण)', 'दौड़, ऊँची कूद और लंबी कूद जैसे शारीरिक परीक्षण होते हैं।'],
      ['दस्तावेज़ सत्यापन (DV)', 'मेरिट के अनुसार दस्तावेज़ों की जाँच होती है।'],
      ['चिकित्सा परीक्षा (Medical)', 'B-1 मेडिकल मानक पर जाँच होती है।'],
    ],
    faqs: [
      { q: 'RPF CBT का परीक्षा पैटर्न क्या है?', a: 'RPF CBT में 90 मिनट में 120 प्रश्न होते हैं: सामान्य जागरूकता 50, अंकगणित 35 और सामान्य बुद्धिमत्ता व रीज़निंग 35। हर सही उत्तर पर +1 अंक और हर गलत उत्तर पर 0.33 अंक कटता है।' },
      { q: 'RPF CBT के बाद क्या होता है?', a: 'चुने गए अभ्यर्थी शारीरिक माप (PMT) और शारीरिक दक्षता परीक्षण (PET) से गुज़रते हैं, इसके बाद दस्तावेज़ सत्यापन और मेडिकल परीक्षा होती है, जैसा इस पेज के चयन चरणों में बताया गया है।' },
      { q: 'RPF के प्रश्न हिंदी और English में कहाँ अभ्यास करें?', a: 'RailwayPrep पर पिछले वर्षों का प्रश्न बैंक और प्रैक्टिस सेट द्विभाषी हैं, आप सामान्य जागरूकता, अंकगणित और रीज़निंग का अभ्यास हिंदी या English में कर सकते हैं।' },
    ],
  },
  'rrb-technician': {
    heading: 'RRB Technician Grade I और III — CBT पैटर्न, सिलेबस और मॉक टेस्ट',
    intro:
      'RRB Technician Grade-III और Grade-I Signal की तैयारी एक ही जगह करें: दोनों ग्रेड के एकल चरण CBT का पैटर्न, विषयवार सिलेबस सारांश, Technician के लिए चुने गए द्विभाषी (हिंदी + English) मॉक टेस्ट और पिछले वर्षों के प्रश्न।',
    mockLinks: [{ label: 'Technician मॉक टेस्ट', href: '/mock-tests?exam=tech3', track: 'tech3' }],
    guide: { href: '/guides/rrb-technician-je-exam-guide', route: 'guides/rrb-technician-je-exam-guide', label: 'Technician और JE परीक्षा गाइड पढ़ें' },
    answerKey: { href: '/tools/rrb-technician-je-answer-key-calculator', route: 'tools/rrb-technician-je-answer-key-calculator', label: 'Technician और JE आंसर की स्कोर चेकर' },
    cutoff: { href: '/rrb-technician-cutoff', route: 'rrb-technician-cutoff', label: 'Technician अपेक्षित कटऑफ बेंचमार्क' },
    otherExam: { href: '/hi/rrb-je', route: 'hi/rrb-je', label: 'RRB JE (Junior Engineer)' },
    stagesHi: [
      ['CBT (एकल चरण)', '100 प्रश्न / 90 मिनट का एकल CBT; यही स्कोर मेरिट तय करता है।'],
      ['दस्तावेज़ सत्यापन (DV)', 'मेरिट के अनुसार दस्तावेज़ों की जाँच होती है।'],
      ['चिकित्सा परीक्षा (Medical)', 'पद के अनुसार निर्धारित मेडिकल मानक पर जाँच होती है।'],
    ],
    faqs: [
      { q: 'RRB Technician Grade-III CBT का पैटर्न क्या है?', a: 'Grade-III में 90 मिनट में 100 प्रश्नों का एकल CBT होता है, जिसमें सामान्य विज्ञान का वेटेज सबसे ज़्यादा (40 प्रश्न) है, साथ में गणित, रीज़निंग और सामान्य जागरूकता भी होते हैं। हर सही उत्तर पर +1 अंक और हर गलत उत्तर पर 0.33 अंक कटता है।' },
      { q: 'Technician Grade-I Signal कैसे अलग है?', a: 'Grade-I Signal में भी 90 मिनट में 100 प्रश्नों का एकल CBT होता है, लेकिन पेपर में गणित, रीज़निंग और सामान्य जागरूकता के साथ बेसिक साइंस व इंजीनियरिंग और कंप्यूटर व एप्लिकेशन की मूल बातें भी शामिल हैं, जैसा इस पेज की पैटर्न तालिका में दिखाया गया है।' },
      { q: 'Technician CBT के बाद क्या होता है?', a: 'CBT का स्कोर ही मेरिट तय करता है; चुने गए अभ्यर्थी फिर दस्तावेज़ सत्यापन और मेडिकल परीक्षा पूरी करते हैं, जैसा इस पेज के चयन चरणों में बताया गया है।' },
      { q: 'क्या Technician मॉक टेस्ट हिंदी और English दोनों में हैं?', a: 'हाँ। RailwayPrep पर Technician मॉक टेस्ट और पिछले वर्षों के प्रश्न द्विभाषी हैं, आप हिंदी या English में अभ्यास कर सकते हैं और हल करते समय भाषा बदल भी सकते हैं।' },
    ],
  },
  'rrb-je': {
    heading: 'RRB JE (Junior Engineer) — CBT-1 और CBT-2 पैटर्न, सिलेबस और अभ्यास',
    intro:
      'RRB JE (Junior Engineer) की तैयारी एक ही जगह करें: CBT-1 स्क्रीनिंग पैटर्न, CBT-2 तकनीकी पैटर्न, विषयवार सिलेबस सारांश, और द्विभाषी (हिंदी + English) पिछले वर्षों के प्रश्न व प्रैक्टिस सेट।',
    mockLinks: [
      { label: 'Technician प्रैक्टिस सेट (विज्ञान + गणित)', href: '/mock-tests?exam=tech3', track: 'tech3' },
      { label: 'ALP प्रैक्टिस सेट', href: '/mock-tests?exam=alp', track: 'alp' },
    ],
    practiceNote:
      'RailwayPrep पर अभी JE का अलग मॉक-टेस्ट ट्रैक नहीं है, इसलिए हम अन्य परीक्षाओं के पेपर को JE टेस्ट नहीं कहेंगे। नीचे के प्रैक्टिस सेट JE CBT-1 के चारों विषयों — गणित (परीक्षा में 30 प्रश्न), सामान्य विज्ञान (30), सामान्य बुद्धिमत्ता व रीज़निंग (25) और सामान्य जागरूकता (15) — के पिछले वर्षों के प्रश्नों से बने हैं। हर सेट PYQ Explorer को उसी विषय या टॉपिक पर पहले से फ़िल्टर करके खोलता है, जहाँ आप फ़िल्टर किए गए प्रश्नों से 10/15/25/50 प्रश्नों का समयबद्ध CBT क्विज़ शुरू कर सकते हैं। CBT-2 की तकनीकी योग्यता के लिए यहाँ अभी PYQ बैंक नहीं है, इसलिए अपनी मुख्य इंजीनियरिंग शाखा का अभ्यास ऊपर दिए सिलेबस सारांश से करें।',
    practiceLinks: [
      { href: '/notes/maths', route: 'notes/maths', label: 'गणित नोट्स व फ़ॉर्मूला शीट' },
      { href: '/notes/science', route: 'notes/science', label: 'विज्ञान नोट्स (भौतिकी, रसायन, जीव विज्ञान)' },
      { href: '/pyq/trigonometry', route: 'pyq/trigonometry', label: 'त्रिकोणमिति PYQ' },
      { href: '/pyq/number-system', route: 'pyq/number-system', label: 'संख्या पद्धति PYQ' },
      { href: '/pyq/science-tech-computers', route: 'pyq/science-tech-computers', label: 'विज्ञान, तकनीक व कंप्यूटर PYQ' },
      { href: '/hi/rrb-technician', route: 'hi/rrb-technician', label: 'RRB Technician पैटर्न व मॉक टेस्ट' },
    ],
    guide: { href: '/guides/rrb-technician-je-exam-guide', route: 'guides/rrb-technician-je-exam-guide', label: 'Technician और JE परीक्षा गाइड पढ़ें' },
    answerKey: { href: '/tools/rrb-technician-je-answer-key-calculator', route: 'tools/rrb-technician-je-answer-key-calculator', label: 'Technician और JE आंसर की स्कोर चेकर' },
    otherExam: { href: '/hi/rrb-technician', route: 'hi/rrb-technician', label: 'RRB Technician Grade I और III' },
    stagesHi: [
      ['1st Stage CBT (स्क्रीनिंग)', '100 प्रश्न / 90 मिनट: गणित 30, सामान्य विज्ञान 30, रीज़निंग 25 और सामान्य जागरूकता 15।'],
      ['2nd Stage CBT (मेरिट निर्णायक)', '150 प्रश्न / 120 मिनट, जिसमें आपकी मुख्य इंजीनियरिंग शाखा से तकनीकी योग्यता के 100 प्रश्न होते हैं।'],
      ['दस्तावेज़ सत्यापन (DV)', 'मेरिट के अनुसार दस्तावेज़ों की जाँच होती है।'],
      ['चिकित्सा परीक्षा (Medical)', 'पद के अनुसार निर्धारित मेडिकल मानक पर जाँच होती है।'],
    ],
    faqs: [
      { q: 'RRB JE CBT-1 का परीक्षा पैटर्न क्या है?', a: 'CBT-1, 90 मिनट में 100 प्रश्नों का स्क्रीनिंग टेस्ट है: गणित 30, सामान्य विज्ञान 30, सामान्य बुद्धिमत्ता व रीज़निंग 25 और सामान्य जागरूकता 15। हर सही उत्तर पर +1 अंक और हर गलत उत्तर पर 0.33 अंक कटता है।' },
      { q: 'RRB JE CBT-2 का पैटर्न क्या है?', a: 'CBT-2 में 120 मिनट में 150 प्रश्न होते हैं, जिनमें आपकी मुख्य इंजीनियरिंग शाखा से तकनीकी योग्यता के 100 प्रश्न सबसे ज़्यादा होते हैं, साथ में सामान्य जागरूकता, भौतिकी व रसायन, कंप्यूटर की मूल बातें और पर्यावरण व प्रदूषण नियंत्रण भी होते हैं। इस पेज की पैटर्न तालिका के अनुसार वर्चुअल कैलकुलेटर उपलब्ध रहता है।' },
      { q: 'RRB JE के लिए कौन आवेदन कर सकता है?', a: 'इस पेज के सिलेबस डेटा के अनुसार योग्यता इंजीनियरिंग में तीन वर्षीय डिप्लोमा या संबंधित इंजीनियरिंग शाखा में स्नातक डिग्री है। पदवार योग्यता हमेशा नवीनतम आधिकारिक अधिसूचना में ज़रूर जाँचें।' },
    ],
  },
};

const LABELS = {
  en: {
    home: 'Home', exams: 'Railway Exams', qualification: 'Qualification: ', pattern: 'Exam pattern',
    subject: 'Subject', questions: 'Questions', marks: 'Marks', syllabus: 'Syllabus summary',
    stages: 'Selection stages', start: 'Start practising', pyq: 'Previous-year questions',
    pyqTopic: 'Topic-wise previous-year questions (PYQs)',
    fullSyllabus: 'Full syllabus, eligibility & medical standards',
    dailyQuiz: "Today's daily quiz (10 questions)", dailyQuizHref: '/daily-quiz', dailyQuizRoute: 'daily-quiz',
    tools: 'Free aspirant tools — score, cutoff & answer key checkers',
    other: 'Other railway exams', faq: 'Frequently asked questions',
    practiceTitle: 'Practice sets from previous-year questions',
    practiceInExam: (n) => `${n} questions in the exam`,
    practiceAnalysed: (count, shifts) => `${count} questions from this subject in ${shifts} analysed official RRB shift papers`,
    practiceTopicAnalysed: (count, avg) => `${count} PYQs analysed · ~${avg}/shift`,
    practiceStart: 'Open subject practice set',
    practiceMore: 'More practice resources',
    strategy: 'Preparation strategy', eligibility: 'Eligibility & key details',
    cutoffTitle: 'Cutoff & score checking',
    age: 'Age limit', pay: 'Pay scale', vacancies: 'Vacancies',
    medical: 'Medical standard', notification: 'Notification',
    selectionStagesCount: (n) => `${n} selection stages`,
    verifyEligibility: 'Eligibility, age relaxation and post-wise requirements can change with each notification — always confirm them in the latest official RRB notification for your zone before applying.',
    disclaimer: 'RailwayPrep is an independent practice portal and is not affiliated with Indian Railways or the Railway Recruitment Boards. Always verify the latest notification, dates and eligibility on the official RRB website for your zone.',
  },
  hi: {
    home: 'होम', exams: 'रेलवे परीक्षाएँ', qualification: 'योग्यता: ', pattern: 'परीक्षा पैटर्न',
    subject: 'विषय', questions: 'प्रश्न', marks: 'अंक', syllabus: 'सिलेबस सारांश',
    stages: 'चयन चरण', start: 'अभ्यास शुरू करें', pyq: 'पिछले वर्षों के प्रश्न',
    pyqTopic: 'विषयवार पिछले वर्षों के प्रश्न (PYQ)',
    fullSyllabus: 'पूरा सिलेबस, योग्यता और मेडिकल मानक',
    dailyQuiz: 'आज का डेली क्विज़ (10 प्रश्न)', dailyQuizHref: '/hi/daily-quiz', dailyQuizRoute: 'hi/daily-quiz',
    tools: 'मुफ़्त टूल — स्कोर, कटऑफ और आंसर की चेकर',
    other: 'अन्य रेलवे परीक्षाएँ', faq: 'अक्सर पूछे जाने वाले प्रश्न',
    practiceTitle: 'पिछले वर्षों के प्रश्नों से प्रैक्टिस सेट',
    practiceInExam: (n) => `परीक्षा में ${n} प्रश्न`,
    practiceAnalysed: (count, shifts) => `${shifts} विश्लेषित आधिकारिक RRB शिफ्ट पेपरों में इस विषय के ${count} प्रश्न`,
    practiceTopicAnalysed: (count, avg) => `${count} PYQ विश्लेषित · ~${avg}/शिफ्ट`,
    practiceStart: 'विषय प्रैक्टिस सेट खोलें',
    practiceMore: 'और अभ्यास संसाधन',
    strategy: 'तैयारी की रणनीति', eligibility: 'योग्यता और मुख्य जानकारी',
    cutoffTitle: 'कटऑफ और स्कोर जाँच',
    age: 'आयु सीमा', pay: 'वेतनमान', vacancies: 'रिक्तियाँ',
    medical: 'मेडिकल मानक', notification: 'अधिसूचना',
    selectionStagesCount: (n) => `${n} चयन चरण`,
    verifyEligibility: 'योग्यता, आयु छूट और पदवार आवश्यकताएँ हर अधिसूचना के साथ बदल सकती हैं — आवेदन से पहले अपने ज़ोन की नवीनतम आधिकारिक RRB अधिसूचना में इन्हें हमेशा ज़रूर जाँचें।',
    disclaimer: 'RailwayPrep एक स्वतंत्र अभ्यास पोर्टल है और भारतीय रेल या रेलवे भर्ती बोर्डों से संबद्ध नहीं है। नवीनतम अधिसूचना, तिथियाँ और योग्यता हमेशा अपने ज़ोन की आधिकारिक RRB वेबसाइट पर ज़रूर जाँचें।',
  },
};

const SUBJECT_HI = {
  'General Awareness': 'सामान्य जागरूकता',
  'General Intelligence & Reasoning': 'सामान्य बुद्धिमत्ता व रीज़निंग',
  'General Intelligence and Reasoning': 'सामान्य बुद्धिमत्ता व रीज़निंग',
  'Mathematics': 'गणित',
  'Arithmetic': 'अंकगणित',
  'General Science': 'सामान्य विज्ञान',
  'Mental Ability (Reasoning)': 'मानसिक योग्यता (रीज़निंग)',
  'Mental Ability': 'मानसिक योग्यता',
  'Basic Science & Engineering': 'बेसिक साइंस व इंजीनियरिंग',
  'Reasoning': 'रीज़निंग',
  'Trade (Relevant Trade)': 'ट्रेड (संबंधित ट्रेड)',
  'Relevant Trade': 'संबंधित ट्रेड',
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

const EXAM_NAME_HI = {
  'rrb-ntpc-grad': 'RRB NTPC Graduate स्तर',
  'rrb-ntpc-ug': 'RRB NTPC Undergraduate (12वीं स्तर)',
  'rrb-alp': 'RRB ALP (Assistant Loco Pilot)',
  'rrb-group-d': 'RRB Group D (Level-1)',
  'rpf-si-constable': 'RPF SI और Constable',
  'rrb-technician': 'RRB Technician Grade I और Grade III',
  'rrb-je': 'RRB JE (Junior Engineer)',
};

// Real analysed subject totals (all-exams profile) for practice-set counts.
const PYQ_SUBJECT_TOTALS = Object.fromEntries(
  ((PYQ_WEIGHTAGE_STATS.examProfiles.find((p) => p.key === 'all') || {}).subjects || []).map(
    (s) => [s.subject, s.totalCount]
  )
);

const EXAM_PROFILE_MAP = {
  'rrb-ntpc': 'ntpc-grad-2026',
  'rrb-alp': 'alp-2026',
  'rrb-group-d': 'groupd-2025',
  'rrb-technician': 'tech3-2024',
};

const MINI_QUIZ_TRACK_MAP = {
  'rrb-alp': 'alp',
  'rrb-group-d': 'groupd',
};

function trSubject(name, lang) {
  if (lang !== 'hi') return name;
  return SUBJECT_HI[name] || name;
}

export default function ExamLandingView({ routeKey = 'rrb-ntpc', onNavigateTab }) {
  // SSC GD has its own landing (different board/pattern); never fall through
  // to the Railway EXAM_PAGES default below.
  if (routeKey === 'ssc-gd' || routeKey === 'hi/ssc-gd') {
    return <SscGdLandingView routeKey={routeKey} onNavigateTab={onNavigateTab} />;
  }
  if (routeKey === 'ssc-mts' || routeKey === 'hi/ssc-mts') {
    return <SscMtsLandingView routeKey={routeKey} onNavigateTab={onNavigateTab} />;
  }
  if (routeKey === 'ssc-cgl-tier-1' || routeKey === 'hi/ssc-cgl-tier-1') {
    return <SscCglTier1LandingView routeKey={routeKey} onNavigateTab={onNavigateTab} />;
  }
  if (routeKey === 'ssc-cgl-tier-2' || routeKey === 'hi/ssc-cgl-tier-2') {
    return <SscCglLandingView routeKey={routeKey} onNavigateTab={onNavigateTab} />;
  }
  if (routeKey === 'ssc-chsl' || routeKey === 'hi/ssc-chsl') {
    return <SscChslLandingView routeKey={routeKey} onNavigateTab={onNavigateTab} />;
  }
  if (routeKey === 'ssc-delhi-police-constable' || routeKey === 'hi/ssc-delhi-police-constable') {
    return <SscDpConstableLandingView routeKey={routeKey} onNavigateTab={onNavigateTab} />;
  }
  if (routeKey === 'ssc-selection-post' || routeKey === 'hi/ssc-selection-post') {
    return <SscSelectionPostLandingView routeKey={routeKey} onNavigateTab={onNavigateTab} />;
  }
  if (routeKey === 'ssc-stenographer' || routeKey === 'hi/ssc-stenographer') {
    return <SscStenographerLandingView routeKey={routeKey} onNavigateTab={onNavigateTab} />;
  }
  if (routeKey === 'ssc-si-delhi-police-capf' || routeKey === 'hi/ssc-si-delhi-police-capf') {
    return <SscSiLandingView routeKey={routeKey} onNavigateTab={onNavigateTab} />;
  }
  if (routeKey === 'ssc-jht' || routeKey === 'hi/ssc-jht') {
    return <SscJhtLandingView routeKey={routeKey} onNavigateTab={onNavigateTab} />;
  }
  if (routeKey === 'ssc-delhi-police-head-constable' || routeKey === 'hi/ssc-delhi-police-head-constable' || routeKey === 'ssc-delhi-police-driver' || routeKey === 'hi/ssc-delhi-police-driver') {
    return <SscDpHcLandingView routeKey={routeKey} onNavigateTab={onNavigateTab} />;
  }
  if (routeKey === 'ssc-je' || routeKey === 'hi/ssc-je') {
    return <SscJeLandingView routeKey={routeKey} onNavigateTab={onNavigateTab} />;
  }
  const lang = String(routeKey).startsWith('hi/') ? 'hi' : 'en';
  const baseKey = lang === 'hi' ? String(routeKey).slice(3) : routeKey;
  const page = { ...(EXAM_PAGES[baseKey] || EXAM_PAGES['rrb-ntpc']), ...(lang === 'hi' ? HINDI_PAGES[baseKey] || {} : {}) };
  const L = LABELS[lang];
  const counterpart = lang === 'hi'
    ? { href: `/${baseKey}`, route: baseKey, label: 'English' }
    : (HINDI_PAGES[baseKey] ? { href: `/hi/${baseKey}`, route: `hi/${baseKey}`, label: 'हिंदी' } : null);
  const exams = page.syllabusIds
    .map((id) => RAILWAY_SYLLABUS.find((e) => e.id === id))
    .filter(Boolean);
  const heroExam = exams[0];
  const heroFacts = heroExam
    ? [
        ...stageKeyFacts((heroExam.stages || [])[0] || {}, lang),
        ...((heroExam.pipeline || []).length
          ? [{ label: L.selectionStagesCount(heroExam.pipeline.length) }]
          : []),
      ]
    : [];
  const heroJourney = lang === 'hi' && page.stagesHi
    ? page.stagesHi.map(([title, desc], i) => ({ step: i + 1, title, desc }))
    : (heroExam?.pipeline || []);
  const pyqProfileKey = EXAM_PROFILE_MAP[baseKey] || 'all';
  const pyqProfile = PYQ_WEIGHTAGE_STATS.examProfiles.find((p) => p.key === pyqProfileKey)
    || PYQ_WEIGHTAGE_STATS.examProfiles.find((p) => p.key === 'all');
  const miniQuizTrack = MINI_QUIZ_TRACK_MAP[baseKey] || 'ntpc';

  // FAQPage + BreadcrumbList JSON-LD matching the visible FAQ section and
  // breadcrumb below (the static generator emits the same schema).
  useEffect(
    () =>
      injectPageJsonLd([
        buildFaqPageSchema(page.faqs),
        buildBreadcrumbListSchema([
          { name: L.home, path: lang === 'hi' ? '/hi' : '/' },
          { name: L.exams, path: '/syllabus' },
          { name: page.crumb, path: `/${routeKey}` },
        ]),
      ]),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [routeKey]
  );

  // Real hrefs for crawlers / open-in-new-tab; SPA navigation on plain click.
  const nav = (tab, opts) => (e) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
    if (!onNavigateTab) return;
    e.preventDefault();
    onNavigateTab(tab, opts);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className={SEO_PAGE}>
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-7 sm:py-10">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
          <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-x-1 gap-y-1 text-[13px] text-[#64748B] dark:text-[#94A3B8]">
            <a href={lang === 'hi' ? '/hi' : '/'} onClick={nav(lang === 'hi' ? 'hi' : 'home')} className="hover:text-[#EA580C] hover:underline">{L.home}</a>
            <ChevronRight className="w-3.5 h-3.5" aria-hidden="true" />
            <a href="/syllabus" onClick={nav('syllabus')} className="hover:text-[#EA580C] hover:underline">{L.exams}</a>
            <ChevronRight className="w-3.5 h-3.5" aria-hidden="true" />
            <span className="text-[#111827] dark:text-[#F8FAFC] font-semibold">{page.crumb}</span>
          </nav>

          {counterpart && (
            <p className="text-[13.5px] text-[#64748B] dark:text-[#94A3B8]">
              <span className="font-semibold text-[#111827] dark:text-[#F8FAFC]">{lang === 'hi' ? 'हिंदी' : 'English'}</span>
              {' | '}
              <a href={counterpart.href} onClick={nav(counterpart.route)} className="font-bold text-[#C24E0A] dark:text-[#FB923C] hover:underline">{counterpart.label}</a>
            </p>
          )}
        </div>

        {/* Option 3 Charcoal Exam Masthead Hero */}
        <section className={SEO_HERO}>
          <div className="flex flex-wrap items-center gap-2 mb-3">
            {heroExam?.notificationNo && (
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#EA580C] text-white rp-keep-white text-[11px] font-black uppercase tracking-wider">
                <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
                {heroExam.notificationNo}
              </span>
            )}
            <span className="px-3 py-1 rounded-full bg-white/10 border border-white/15 text-slate-200 text-[11px] font-bold">
              {lang === 'hi' ? 'द्विभाषी (हिंदी + English) CBT पैटर्न' : 'Bilingual (Hindi + English) CBT Blueprint'}
            </span>
          </div>

          <h1 className="font-display text-[27px] sm:text-[36px] font-black tracking-tight text-white leading-tight">
            {page.heading}
          </h1>
          <p className="mt-3 text-[15px] sm:text-[16.5px] text-slate-300 leading-relaxed max-w-3xl">
            {page.intro}
          </p>
          <KeyFactChips facts={heroFacts} darkHero className="mt-5" />

          <div className="mt-6 flex flex-col sm:flex-row sm:flex-wrap sm:items-center gap-3">
            {page.mockLinks.map((link, i) => (
              <a
                key={link.track}
                href={link.href}
                onClick={nav('mock-tests', { year: link.track })}
                className={
                  i === 0
                    ? 'inline-flex items-center justify-center gap-2 min-h-[48px] px-6 rounded-xl bg-[#EA580C] hover:bg-[#C24E0A] text-white rp-keep-white text-[14.5px] font-extrabold transition-colors shadow-xs'
                    : 'inline-flex items-center justify-center gap-2 min-h-[48px] px-6 rounded-xl bg-white/10 border border-white/25 text-white rp-keep-white text-[14.5px] font-bold hover:bg-white/20 transition-colors'
                }
              >
                <Play className="w-4 h-4 fill-current" aria-hidden="true" />
                {link.label}
              </a>
            ))}
            <a
              href="/pyq-explorer"
              onClick={nav('pyq-explorer')}
              className="inline-flex items-center justify-center gap-2 min-h-[48px] px-5 rounded-xl bg-white/10 border border-white/25 text-white rp-keep-white text-[14.5px] font-semibold hover:bg-white/20 transition-colors"
            >
              <BookOpen className="w-4 h-4 text-[#FDBA74]" aria-hidden="true" />
              {L.pyq}
            </a>
            {page.cutoff && (
              <a
                href={page.cutoff.href}
                onClick={nav(page.cutoff.route)}
                className="inline-flex items-center justify-center gap-2 min-h-[48px] px-5 rounded-xl bg-white/10 border border-white/25 text-white rp-keep-white text-[14.5px] font-semibold hover:bg-white/20 transition-colors"
              >
                <Gauge className="w-4 h-4 text-[#4ADE80]" aria-hidden="true" />
                {lang === 'hi' ? 'अपेक्षित कटऑफ' : 'Expected Cutoff'}
              </a>
            )}
          </div>
        </section>

        {baseKey === 'rrb-ntpc' && (
          <>
            <NtpcQuickAnswerBox
              lang={lang}
              onNavigate={(route) => {
                const [tab] = String(route || '').split('?');
                if (onNavigateTab) onNavigateTab(tab, tab === 'mock-tests' ? { year: 'ntpc-grad' } : undefined);
              }}
            />
            <div className="mt-4">
              <NtpcFunnelTiles
                lang={lang}
                source="ntpc_landing"
                onNavigate={(route) => {
                  const [tab] = String(route || '').split('?');
                  if (onNavigateTab) onNavigateTab(tab, tab === 'mock-tests' ? { year: 'ntpc-grad' } : undefined);
                }}
              />
            </div>
          </>
        )}

        {baseKey === 'rrb-alp' && (
          <section className={`mt-6 ${SEO_CARD} border-l-4 border-l-[#EA580C] p-5 sm:p-6`} aria-label="ALP CBAT result update">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="min-w-0">
                <span className="inline-block px-2.5 py-1 rounded-full bg-orange-50 dark:bg-orange-950/50 text-[#C24E0A] dark:text-[#FB923C] border border-orange-200 dark:border-orange-800/60 text-[11px] font-bold uppercase tracking-wider">
                  {lang === 'hi' ? 'रिज़ल्ट अपडेट · CEN 01/2025' : 'Result update · CEN 01/2025'}
                </span>
                <h2 className="mt-2.5 text-[20px] sm:text-[22px] font-bold tracking-tight leading-snug text-[#111827] dark:text-[#F8FAFC] break-words">
                  {lang === 'hi'
                    ? 'ALP CBAT रिज़ल्ट आ गया — स्कोरकार्ड आज दोपहर 2 बजे से'
                    : 'ALP CBAT result out — scorecard live today at 2:00 PM'}
                </h2>
                <p className="mt-1.5 text-[15px] leading-relaxed text-[#475569] dark:text-[#94A3B8]">
                  {lang === 'hi'
                    ? 'DV शॉर्टलिस्ट ज़ोन-वार आ गई है। अपना रोल नंबर चेक करें, आधिकारिक स्कोरकार्ड लॉगिन लिंक और DV चेकलिस्ट देखें।'
                    : 'DV shortlist is out zone-wise. Check your roll number in the shortlisted list, plus the official scorecard login link and DV checklist.'}
                </p>
              </div>
              <a
                href="/rrb-alp-result"
                onClick={nav('rrb-alp-result')}
                className="shrink-0 inline-flex items-center justify-center gap-2 min-h-[48px] w-full sm:w-auto px-6 rounded-xl bg-[#EA580C] hover:bg-[#C24E0A] text-white rp-keep-white text-[14.5px] font-bold text-center transition-colors"
              >
                {lang === 'hi' ? 'रिज़ल्ट व स्कोरकार्ड देखें' : 'Check result & scorecard'}
              </a>
            </div>
          </section>
        )}

        {heroJourney.length > 0 && (
          <section className={`mt-6 ${SEO_CARD} px-4 sm:px-6 py-5`} aria-label={L.stages}>
            <StageJourney steps={heroJourney} showDetails={false} />
          </section>
        )}

        {/* Answer-key notice — highlighted so candidates spot it immediately */}
        <section className={`mt-6 ${SEO_CARD} border-l-4 border-l-[#EA580C] p-5 sm:p-6`} aria-label={page.answerKey.label}>
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="min-w-0">
              <span className="inline-block px-2.5 py-1 rounded-full bg-orange-50 dark:bg-orange-950/50 text-[#C24E0A] dark:text-[#FB923C] border border-orange-200 dark:border-orange-800/60 text-[11px] font-bold uppercase tracking-wider">
                {lang === 'hi' ? 'आंसर की' : 'Answer Key'}
              </span>
              <h2 className="mt-2.5 text-[20px] sm:text-[22px] font-bold tracking-tight leading-snug text-[#111827] dark:text-[#F8FAFC] break-words">
                {page.answerKey.label}
              </h2>
              <p className="mt-1.5 text-[15px] leading-relaxed text-[#475569] dark:text-[#94A3B8]">
                {lang === 'hi'
                  ? 'परीक्षा के बाद अपनी Digialm रिस्पॉन्स शीट से स्कोर, सामान्यीकृत अंक और ज़ोन रैंक मुफ़्त जाँचें।'
                  : 'After your exam, check your score, normalised marks and zone rank free from your Digialm response sheet.'}
              </p>
            </div>
            <a
              href={page.answerKey.href}
              onClick={nav(page.answerKey.route)}
              className="shrink-0 inline-flex items-center justify-center gap-2 min-h-[48px] w-full sm:w-auto px-6 rounded-xl bg-[#EA580C] hover:bg-[#C24E0A] text-white rp-keep-white text-[14.5px] font-bold text-center transition-colors"
            >
              <FileCheck2 className="w-4 h-4 shrink-0" aria-hidden="true" />
              {lang === 'hi' ? 'स्कोर जाँचें' : 'Check My Score'}
            </a>
          </div>
        </section>

        {/* Option 3 62/38 PYQ Subject Weightage Matrix + Inline Mini PYQ Widget */}
        <div className="mt-6 grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          {pyqProfile && (
            <section className={`lg:col-span-6 ${SEO_CARD} p-5 sm:p-6`} aria-label="Subject PYQ Weightage">
              <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[#E5E7EB] dark:border-[#252B3B]">
                <h2 className="text-[17px] sm:text-[18px] font-extrabold text-[#111827] dark:text-[#F8FAFC] flex items-center gap-2">
                  <BarChart3 className="w-5 h-5 text-[#EA580C]" aria-hidden="true" />
                  {lang === 'hi' ? 'विषय-वार वास्तविक PYQ वेटेज' : 'Real PYQ Subject Weightage Matrix'}
                </h2>
                <span className="text-[11.5px] font-bold text-[#64748B] dark:text-[#94A3B8]">
                  {pyqProfile.shiftsCount} shifts · {pyqProfile.totalQuestions?.toLocaleString('en-IN')} Qs
                </span>
              </div>
              <div className="mt-4 space-y-3.5">
                {(pyqProfile.subjects || []).slice(0, 5).map((sub) => (
                  <div key={sub.subject}>
                    <div className="flex items-baseline justify-between gap-2 text-[13.5px]">
                      <span className="font-bold text-[#111827] dark:text-[#F8FAFC]">{trSubject(sub.subject, lang)}</span>
                      <span className="font-bold text-[#C24E0A] dark:text-[#FB923C] tabular-nums">
                        {sub.pctOfExam}% · ~{sub.avgPerShift} Q/shift
                      </span>
                    </div>
                    <div className="mt-1.5 h-2 rounded-full bg-slate-200 dark:bg-[#252B3B] overflow-hidden">
                      <div className="h-full rounded-full bg-[#EA580C]" style={{ width: `${Math.min(100, sub.pctOfExam)}%` }} />
                    </div>
                  </div>
                ))}
              </div>
            </section>
          )}

          <div className={pyqProfile ? 'lg:col-span-6 [&>section]:mt-0' : 'lg:col-span-12 [&>section]:mt-0'}>
            <InlineMiniPyqQuiz
              examKey={miniQuizTrack}
              examLabel={page.crumb}
              contextTag={`exam_landing_${baseKey}`}
              onStartMock={() => {
                if (onNavigateTab) {
                  onNavigateTab('mock-tests', { year: page.mockLinks[0]?.track });
                } else {
                  window.location.href = page.mockLinks[0]?.href || '/mock-tests';
                }
              }}
            />
          </div>
        </div>

        {page.patternRows && (
          <section className={`mt-6 ${SEO_CARD} p-5 sm:p-7`} aria-label={page.patternTitle}>
            <h2 className="flex items-center gap-2.5 text-[20px] sm:text-[22px] font-bold tracking-tight text-[#111827] dark:text-[#F8FAFC]">
              <span aria-hidden="true" className="w-1 h-6 rounded-full bg-[#EA580C] shrink-0" />
              {page.patternTitle}
            </h2>
            <p className="mt-2 text-[15px] text-[#475569] dark:text-[#CBD5E1] leading-relaxed">{page.patternNote}</p>
            <div className="mt-4 overflow-x-auto">
              <table className="w-full min-w-[320px] text-[14px] border-collapse">
                <thead>
                  <tr className="text-left text-[#111827] dark:text-[#F8FAFC]">
                    <th className="py-2 pr-3">Part</th>
                    <th className="py-2 pr-3">Questions</th>
                    <th className="py-2">Marks</th>
                  </tr>
                </thead>
                <tbody>
                  {page.patternRows.map((row) => (
                    <tr key={row[0]} className="border-t border-[#E5E7EB] dark:border-[#252B3B] text-[#475569] dark:text-[#CBD5E1]">
                      <td className="py-2 pr-3 font-semibold text-[#111827] dark:text-[#F8FAFC]">{row[0]}</td>
                      <td className="py-2 pr-3">{row[1]}</td>
                      <td className="py-2">{row[2]}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        )}

        {page.practiceNote && (
          <section className={`mt-6 ${SEO_CARD} p-5 sm:p-7`} aria-label={L.practiceTitle}>
            <h2 className="flex items-center gap-2.5 text-[20px] sm:text-[22px] font-bold tracking-tight text-[#111827] dark:text-[#F8FAFC]">
              <span aria-hidden="true" className="w-1 h-6 rounded-full bg-[#EA580C] shrink-0" />
              {L.practiceTitle}
            </h2>
            <p className="mt-2 text-[15px] text-[#475569] dark:text-[#CBD5E1] leading-relaxed">{page.practiceNote}</p>
            {(page.practiceSets || []).length > 0 && (
              <div className="mt-5 grid grid-cols-1 md:grid-cols-2 gap-4">
                {page.practiceSets.map((set) => {
                  const subjectTotal = PYQ_SUBJECT_TOTALS[set.statsSubject];
                  const topics = (set.topics || []).map((slug) => getPyqTopicBySlug(slug)).filter(Boolean);
                  return (
                    <div key={set.param + set.subject} className={`${SEO_MUTED} p-5`}>
                      <h3 className="text-base font-bold text-[#111827] dark:text-[#F8FAFC]">
                        {trSubject(set.subject, lang)}
                        <span className="font-semibold text-[#64748B] dark:text-[#94A3B8]"> · {L.practiceInExam(set.examQuestions)}</span>
                      </h3>
                      {subjectTotal ? (
                        <p className="mt-1 text-[13px] text-[#64748B] dark:text-[#94A3B8]">
                          {L.practiceAnalysed(subjectTotal.toLocaleString('en-IN'), PYQ_ANALYSED_SHIFTS)}
                        </p>
                      ) : null}
                      <a
                        href={`/pyq-explorer?subject=${set.param}`}
                        onClick={nav('pyq-explorer', { search: `?subject=${set.param}` })}
                        className="mt-4 flex sm:inline-flex items-center justify-center gap-1.5 min-h-[46px] w-full sm:w-auto px-5 rounded-xl bg-[#EA580C] hover:bg-[#C24E0A] text-white rp-keep-white text-[14.5px] font-bold text-center transition-colors"
                      >
                        <Play className="w-4 h-4 fill-current" aria-hidden="true" />
                        {L.practiceStart}
                      </a>
                      {topics.length > 0 && (
                        <ul className="mt-3.5 space-y-2 text-[14.5px]">
                          {topics.map((t) => (
                            <li key={t.slug}>
                              <a
                                href={`/pyq-explorer?topic=${t.slug}`}
                                onClick={nav('pyq-explorer', { search: `?topic=${t.slug}` })}
                                className="font-semibold text-[#111827] dark:text-[#F8FAFC] hover:text-[#EA580C] hover:underline"
                              >
                                {lang === 'hi' ? t.nameHi : t.name}
                              </a>
                              <span className="text-[#64748B] dark:text-[#94A3B8]"> — {L.practiceTopicAnalysed(t.count.toLocaleString('en-IN'), t.avgPerShift)}</span>
                            </li>
                          ))}
                        </ul>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
            {(page.practiceLinks || []).length > 0 && (
              <>
                <h3 className="mt-5 text-[15px] font-bold text-[#111827] dark:text-[#F8FAFC]">{L.practiceMore}</h3>
                <ul className="mt-2 flex flex-wrap gap-x-5 gap-y-2 text-[15px]">
                  {page.practiceLinks.map((l) => (
                    <li key={l.href}>
                      <a href={l.href} onClick={nav(l.route)} className="font-semibold text-[#C24E0A] dark:text-[#FB923C] hover:underline">{l.label}</a>
                    </li>
                  ))}
                </ul>
              </>
            )}
          </section>
        )}

        {exams.map((exam) => (
          <section key={exam.id} className={`mt-6 ${SEO_CARD} p-5 sm:p-8`}>
            <h2 className="flex items-center gap-2.5 text-[22px] sm:text-[26px] font-bold tracking-tight text-[#111827] dark:text-[#F8FAFC]">
              <span aria-hidden="true" className="w-1 h-7 rounded-full bg-[#EA580C] shrink-0" />
              {lang === 'hi' ? (EXAM_NAME_HI[exam.id] || exam.name) : exam.name}
            </h2>
            {exam.qualification && (
              <p className="mt-2.5 text-[15px] text-[#475569] dark:text-[#CBD5E1] leading-relaxed">
                <span className="font-semibold text-[#111827] dark:text-[#F8FAFC]">{L.qualification}</span>
                {exam.qualification}
              </p>
            )}

            <h3 className="mt-7 text-lg font-bold text-[#111827] dark:text-[#F8FAFC]">{L.eligibility}</h3>
            <dl className="mt-3.5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {[
                [L.qualification.replace(/:\s*$/, ''), exam.qualification],
                [L.age, exam.ageLimit],
                [L.pay, exam.payScale],
                [L.vacancies, exam.totalVacancies],
                [L.medical, exam.medicalStandard],
                [L.notification, exam.notificationNo],
              ].filter(([, value]) => value).map(([label, value]) => (
                <div key={label} className={`${SEO_MUTED} px-4 py-3.5`}>
                  <dt className="text-[11.5px] font-bold uppercase tracking-wide text-[#64748B] dark:text-[#94A3B8]">{label}</dt>
                  <dd className="mt-1 text-[14.5px] font-semibold text-[#111827] dark:text-[#F8FAFC] leading-relaxed break-words">{value}</dd>
                </div>
              ))}
            </dl>
            <p className="mt-3 text-[13.5px] text-[#64748B] dark:text-[#94A3B8] leading-relaxed">{L.verifyEligibility}</p>

            <h3 className="mt-8 text-lg font-bold text-[#111827] dark:text-[#F8FAFC]">{L.pattern}</h3>
            <div className="mt-4 space-y-5">
              {(exam.stages || []).map((stage, stageIndex) => (
                <StageCard
                  key={stage.stageName}
                  stage={stage}
                  index={stageIndex}
                  lang={lang}
                  subjectLabel={(name) => trSubject(name, lang)}
                />
              ))}
            </div>

            <h3 className="mt-8 text-lg font-bold text-[#111827] dark:text-[#F8FAFC]">{L.syllabus}</h3>
            <div className="mt-4 grid grid-cols-1 md:grid-cols-2 gap-4 items-start">
              {(exam.subjectBreakdown || []).map((subject, subjectIndex) => (
                <SyllabusSubjectCard
                  key={subject.subject}
                  subject={subject}
                  index={subjectIndex}
                  lang={lang}
                  subjectLabel={(name) => trSubject(name, lang)}
                  defaultOpen={subjectIndex === 0}
                  practiceHref="/pyq-explorer"
                  onPracticeClick={nav('pyq-explorer')}
                />
              ))}
            </div>

            {((lang === 'hi' && page.stagesHi) || (exam.pipeline || []).length > 0) && (
              <>
                <h3 className="mt-8 text-lg font-bold text-[#111827] dark:text-[#F8FAFC]">{L.stages}</h3>
                <div className="mt-4">
                  <StageJourney
                    showStepper={false}
                    steps={lang === 'hi' && page.stagesHi
                      ? page.stagesHi.map(([title, desc], i) => ({ step: i + 1, title, desc }))
                      : exam.pipeline}
                  />
                </div>
              </>
            )}

            <h3 className="mt-8 text-lg font-bold text-[#111827] dark:text-[#F8FAFC]">{L.strategy}</h3>
            <div className="mt-4 grid grid-cols-1 md:grid-cols-2 gap-4">
              {buildPreparationStrategy(exam, lang, (name) => trSubject(name, lang)).map((point, i) => (
                <div key={point.title} className={`${SEO_MUTED} p-5`}>
                  <p className="flex items-start gap-2.5 text-[15px] font-bold text-[#111827] dark:text-[#F8FAFC] leading-snug">
                    <span className="shrink-0 w-6 h-6 rounded-full bg-[#EA580C] text-white rp-keep-white text-[12px] font-extrabold flex items-center justify-center">{i + 1}</span>
                    {point.title}
                  </p>
                  <p className="mt-2 text-[14.5px] text-[#475569] dark:text-[#CBD5E1] leading-relaxed">{point.body}</p>
                </div>
              ))}
            </div>
          </section>
        ))}

        <section className={`mt-6 ${SEO_CARD} p-5 sm:p-8`} aria-label={L.cutoffTitle}>
          <h2 className="flex items-center gap-2.5 text-[20px] sm:text-[22px] font-bold tracking-tight text-[#111827] dark:text-[#F8FAFC]">
            <span aria-hidden="true" className="w-1 h-6 rounded-full bg-[#EA580C] shrink-0" />
            {L.cutoffTitle}
          </h2>
          <p className="mt-3 text-[15px] text-[#475569] dark:text-[#CBD5E1] leading-relaxed max-w-3xl">
            {lang === 'hi'
              ? 'कटऑफ हर ज़ोन, श्रेणी और पद के अनुसार अलग होता है और प्रश्नपत्र की कठिनाई व रिक्तियों पर निर्भर करता है, इसलिए किसी एक संख्या को अंतिम कटऑफ न मानें। परीक्षा के बाद आंसर की से अपना स्कोर जाँचें और अपेक्षित कटऑफ बेंचमार्क से तुलना करके अपनी स्थिति समझें।'
              : 'Cutoffs differ by zone, category and post, and they depend on paper difficulty and the number of vacancies — so never treat any single number as the final cutoff. After your exam, check your score from the answer key and compare it with the expected cutoff benchmarks to understand where you stand.'}
          </p>
          <div className="mt-4 flex flex-col sm:flex-row sm:flex-wrap gap-3">
            {page.cutoff && (
              <a href={page.cutoff.href} onClick={nav(page.cutoff.route)} className="inline-flex items-center justify-center gap-2 min-h-[48px] px-6 rounded-xl bg-[#181B22] hover:bg-[#252936] text-white rp-keep-white text-[14.5px] font-bold transition-colors">
                {page.cutoff.label} <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </a>
            )}
            <a href={page.answerKey.href} onClick={nav(page.answerKey.route)} className="inline-flex items-center justify-center gap-2 min-h-[48px] px-6 rounded-xl bg-[#F8FAFC] dark:bg-[#1A202C] border border-[#DFE3E8] dark:border-[#2A3244] text-[#111827] dark:text-[#F8FAFC] text-[14.5px] font-semibold hover:border-[#EA580C] hover:text-[#C24E0A] dark:hover:text-[#FB923C] transition-colors">
              <FileCheck2 className="w-4 h-4" aria-hidden="true" /> {page.answerKey.label}
            </a>
            <a href="/tools" onClick={nav('tools')} className="inline-flex items-center justify-center gap-2 min-h-[48px] px-6 rounded-xl bg-[#F8FAFC] dark:bg-[#1A202C] border border-[#DFE3E8] dark:border-[#2A3244] text-[#111827] dark:text-[#F8FAFC] text-[14.5px] font-semibold hover:border-[#EA580C] hover:text-[#C24E0A] dark:hover:text-[#FB923C] transition-colors">
              {L.tools}
            </a>
          </div>
        </section>

        <section className={`mt-6 ${SEO_CARD} p-5 sm:p-8`}>
          <h2 className="flex items-center gap-2.5 text-[20px] sm:text-[22px] font-bold tracking-tight text-[#111827] dark:text-[#F8FAFC]">
            <span aria-hidden="true" className="w-1 h-6 rounded-full bg-[#EA580C] shrink-0" />
            {L.start}
          </h2>
          <ul className="mt-4 space-y-3 text-[15px]">
            {page.mockLinks.map((link) => (
              <li key={link.track}>
                <a href={link.href} onClick={nav('mock-tests', { year: link.track })} className="inline-flex flex-wrap items-center gap-1.5 font-semibold text-[#111827] dark:text-[#F8FAFC] hover:text-[#EA580C] hover:underline break-words">
                  {link.label} <ArrowRight className="w-4 h-4 text-[#EA580C]" aria-hidden="true" />
                </a>
              </li>
            ))}
            <li>
              <a href="/pyq-explorer" onClick={nav('pyq-explorer')} className="inline-flex flex-wrap items-center gap-1.5 font-semibold text-[#111827] dark:text-[#F8FAFC] hover:text-[#EA580C] hover:underline break-words">
                {L.pyqTopic} <ArrowRight className="w-4 h-4 text-[#EA580C]" aria-hidden="true" />
              </a>
            </li>
            <li>
              <a href="/syllabus" onClick={nav('syllabus', { examId: exams[0]?.id })} className="inline-flex flex-wrap items-center gap-1.5 font-semibold text-[#111827] dark:text-[#F8FAFC] hover:text-[#EA580C] hover:underline break-words">
                {L.fullSyllabus} <ArrowRight className="w-4 h-4 text-[#EA580C]" aria-hidden="true" />
              </a>
            </li>
            <li>
              <a href={page.guide.href} onClick={nav(page.guide.route)} className="inline-flex flex-wrap items-center gap-1.5 font-semibold text-[#111827] dark:text-[#F8FAFC] hover:text-[#EA580C] hover:underline break-words">
                {page.guide.label} <ArrowRight className="w-4 h-4 text-[#EA580C]" aria-hidden="true" />
              </a>
            </li>
            <li>
              <a href={page.answerKey.href} onClick={nav(page.answerKey.route)} className="inline-flex flex-wrap items-center gap-1.5 font-semibold text-[#111827] dark:text-[#F8FAFC] hover:text-[#EA580C] hover:underline break-words">
                <FileCheck2 className="w-4 h-4 text-[#EA580C]" aria-hidden="true" /> {page.answerKey.label}
              </a>
            </li>
            {page.cutoff && (
              <li>
                <a href={page.cutoff.href} onClick={nav(page.cutoff.route)} className="inline-flex flex-wrap items-center gap-1.5 font-semibold text-[#111827] dark:text-[#F8FAFC] hover:text-[#EA580C] hover:underline break-words">
                  {page.cutoff.label} <ArrowRight className="w-4 h-4 text-[#EA580C]" aria-hidden="true" />
                </a>
              </li>
            )}
            {(baseKey === 'rrb-ntpc' || baseKey === 'rrb-alp') && (
              <li>
                <a
                  href={lang === 'hi' ? `/hi/study-plan/${baseKey}` : `/study-plan/${baseKey}`}
                  onClick={nav(lang === 'hi' ? `hi/study-plan/${baseKey}` : `study-plan/${baseKey}`)}
                  className="inline-flex flex-wrap items-center gap-1.5 font-semibold text-[#111827] dark:text-[#F8FAFC] hover:text-[#EA580C] hover:underline break-words"
                >
                  {lang === 'hi' ? '30-दिन अध्ययन योजना (दिन-वार)' : '30-day study plan (day-by-day)'} <ArrowRight className="w-4 h-4 text-[#EA580C]" aria-hidden="true" />
                </a>
              </li>
            )}
            <li>
              <a href={L.dailyQuizHref} onClick={nav(L.dailyQuizRoute)} className="inline-flex flex-wrap items-center gap-1.5 font-semibold text-[#111827] dark:text-[#F8FAFC] hover:text-[#EA580C] hover:underline break-words">
                {L.dailyQuiz} <ArrowRight className="w-4 h-4 text-[#EA580C]" aria-hidden="true" />
              </a>
            </li>
            <li>
              <a href="/tools" onClick={nav('tools')} className="inline-flex flex-wrap items-center gap-1.5 font-semibold text-[#111827] dark:text-[#F8FAFC] hover:text-[#EA580C] hover:underline break-words">
                {L.tools} <ArrowRight className="w-4 h-4 text-[#EA580C]" aria-hidden="true" />
              </a>
            </li>
          </ul>

          <h3 className="mt-7 text-base font-bold text-[#111827] dark:text-[#F8FAFC]">{lang === 'hi' ? 'टॉपिक-वार PYQ पेज' : 'Topic-wise PYQ pages'}</h3>
          <ul className="mt-3 flex flex-wrap gap-2.5 text-[14px]">
            {PYQ_TOPICS.slice(0, 6).map((t) => (
              <li key={t.slug}>
                <a href={t.path} onClick={nav(t.routeKey)} className="inline-block px-3 py-1.5 rounded-full bg-[#F8FAFC] dark:bg-[#1A202C] border border-[#DFE3E8] dark:border-[#2A3244] font-semibold text-[#111827] dark:text-[#F8FAFC] hover:border-[#EA580C] hover:text-[#C24E0A] dark:hover:text-[#FB923C]">
                  {lang === 'hi' ? t.nameHi : t.name}
                </a>
              </li>
            ))}
            <li>
              <a href={lang === 'hi' ? '/hi/current-affairs' : '/current-affairs'} onClick={nav(lang === 'hi' ? 'hi/current-affairs' : 'current-affairs')} className="inline-block px-3 py-1.5 rounded-full bg-[#F8FAFC] dark:bg-[#1A202C] border border-[#DFE3E8] dark:border-[#2A3244] font-semibold text-[#111827] dark:text-[#F8FAFC] hover:border-[#EA580C] hover:text-[#C24E0A] dark:hover:text-[#FB923C]">
                {lang === 'hi' ? 'करंट अफेयर्स व GK' : 'Current affairs & GK'}
              </a>
            </li>
          </ul>

          <h3 className="mt-7 text-base font-bold text-[#111827] dark:text-[#F8FAFC]">{lang === 'hi' ? 'विषय नोट्स' : 'Subject notes'}</h3>
          <ul className="mt-3 flex flex-wrap gap-2.5 text-[14px]">
            {[['maths', lang === 'hi' ? 'गणित नोट्स' : 'Maths notes'], ['science', lang === 'hi' ? 'विज्ञान नोट्स' : 'Science notes'], ['reasoning', lang === 'hi' ? 'रीज़निंग नोट्स' : 'Reasoning notes'], ['general-awareness', lang === 'hi' ? 'सामान्य जागरूकता नोट्स' : 'General Awareness notes']].map(([slug, label]) => (
              <li key={slug}>
                <a href={`/notes/${slug}`} onClick={nav(`notes/${slug}`)} className="inline-block px-3 py-1.5 rounded-full bg-[#F8FAFC] dark:bg-[#1A202C] border border-[#DFE3E8] dark:border-[#2A3244] font-semibold text-[#111827] dark:text-[#F8FAFC] hover:border-[#EA580C] hover:text-[#C24E0A] dark:hover:text-[#FB923C]">{label}</a>
              </li>
            ))}
          </ul>

          <h3 className="mt-7 text-base font-bold text-[#111827] dark:text-[#F8FAFC]">{L.other}</h3>
          <ul className="mt-3 flex flex-wrap gap-2.5 text-[14px]">
            {ALL_EXAM_LINKS.filter((l) => l.route !== baseKey).map((l) => {
              const hiLink = lang === 'hi' && HINDI_PAGES[l.route]
                ? { href: `/hi/${l.route}`, route: `hi/${l.route}` }
                : l;
              return (
                <li key={l.route}>
                  <a href={hiLink.href} onClick={nav(hiLink.route)} className="inline-block px-3 py-1.5 rounded-full bg-[#F8FAFC] dark:bg-[#1A202C] border border-[#DFE3E8] dark:border-[#2A3244] font-semibold text-[#111827] dark:text-[#F8FAFC] hover:border-[#EA580C] hover:text-[#C24E0A] dark:hover:text-[#FB923C]">{l.label}</a>
                </li>
              );
            })}
          </ul>
        </section>

        <TelegramCta placement={`exam-landing-${baseKey}`} lang={lang} className="mt-6" />

        <section className="mt-9">
          <h2 className="flex items-center gap-2.5 text-[22px] sm:text-[26px] font-bold tracking-tight text-[#111827] dark:text-[#F8FAFC]">
            <span aria-hidden="true" className="w-1 h-7 rounded-full bg-[#EA580C] shrink-0" />
            {L.faq}
          </h2>
          <div className={`mt-4 ${SEO_CARD} divide-y divide-[#E5E7EB] dark:divide-[#252B3B] overflow-hidden`}>
            {page.faqs.map((faq) => (
              <details key={faq.q} className="px-5 sm:px-6 py-4">
                <summary className="text-[15px] sm:text-base font-bold text-[#111827] dark:text-[#F8FAFC] cursor-pointer marker:text-[#EA580C]">{faq.q}</summary>
                <p className="mt-2 text-[14.5px] sm:text-[15px] text-[#475569] dark:text-[#CBD5E1] leading-relaxed">{faq.a}</p>
              </details>
            ))}
          </div>
          <p className="mt-5 text-[13px] text-[#64748B] dark:text-[#94A3B8] leading-relaxed">
            {L.disclaimer}
          </p>
        </section>
      </div>
      <QuickActionBar
        lang={lang}
        actions={[
          { key: 'mock', href: page.mockLinks[0].href, onClick: nav('mock-tests', { year: page.mockLinks[0].track }) },
          { key: 'pyq', href: '/pyq-explorer', onClick: nav('pyq-explorer') },
          { key: 'notes', href: '/notes', onClick: nav('notes') },
          { key: 'checker', href: page.answerKey.href, onClick: nav(page.answerKey.route) },
        ]}
      />
    </div>
  );
}
