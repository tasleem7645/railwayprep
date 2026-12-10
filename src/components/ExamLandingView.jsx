import React, { useEffect } from 'react';
import { ArrowRight, BookOpen, ChevronRight, FileCheck2, Play } from 'lucide-react';
import { RAILWAY_SYLLABUS } from '../data/railwaySyllabusData';
import {
  buildBreadcrumbListSchema,
  buildFaqPageSchema,
  injectPageJsonLd,
} from '../utils/seoConfig';
import { PYQ_TOPICS } from '../data/pyqTopicsData';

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
      'RailwayPrep does not have a dedicated RPF mock-test track yet, so we will not label other exams\' papers as RPF tests. The RPF CBT covers General Awareness (50), Arithmetic (35) and General Intelligence & Reasoning (35) — the NTPC and Group D practice sets below cover the same three subjects, and the topic PYQs match the RPF syllabus areas.',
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
      'RailwayPrep does not have a dedicated JE mock-test track yet, so we will not label other exams\' papers as JE tests. JE CBT-1 covers Mathematics, General Science, Reasoning and General Awareness — the Technician and ALP practice sets below cover the same CBT-1 subjects. For CBT-2 Technical Abilities, revise your core engineering branch from the syllabus summary above.',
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

const ALL_EXAM_LINKS = [
  { href: '/rrb-alp', route: 'rrb-alp', label: 'RRB ALP' },
  { href: '/rrb-ntpc', route: 'rrb-ntpc', label: 'RRB NTPC' },
  { href: '/rrb-group-d', route: 'rrb-group-d', label: 'RRB Group D' },
  { href: '/rrb-technician', route: 'rrb-technician', label: 'RRB Technician' },
  { href: '/rrb-je', route: 'rrb-je', label: 'RRB JE' },
  { href: '/rrb-rpf', route: 'rrb-rpf', label: 'RPF SI & Constable' },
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
      ['1st Stage CBT (स्क्रीनिंग)', '100 प्रश्न / 90 मिनट। Graduate और UG दोनों के लिए पहला चरण।'],
      ['2nd Stage CBT (मेरिट निर्णायक)', '120 प्रश्न / 90 मिनट। इसी चरण का स्कोर अंतिम मेरिट तय करता है।'],
      ['दस्तावेज़ सत्यापन (DV)', 'मेरिट के अनुसार बुलाए गए अभ्यर्थियों के दस्तावेज़ जाँचे जाते हैं।'],
      ['चिकित्सा परीक्षा (Medical)', 'पद के अनुसार निर्धारित मेडिकल मानक पर जाँच होती है।'],
    ],
    faqs: [
      { q: 'RRB NTPC CBT-1 का परीक्षा पैटर्न क्या है?', a: 'CBT-1 में 90 मिनट में 100 प्रश्न होते हैं: सामान्य जागरूकता 40, गणित 30 और सामान्य बुद्धिमत्ता व रीज़निंग 30। हर सही उत्तर पर +1 अंक मिलता है और हर गलत उत्तर पर 0.33 अंक कटता है।' },
      { q: 'NTPC CBT-2, CBT-1 से कैसे अलग है?', a: 'CBT-2 में 90 मिनट में 120 प्रश्न होते हैं: सामान्य जागरूकता 50, गणित 35 और सामान्य बुद्धिमत्ता व रीज़निंग 35। इस पेज के सिलेबस डेटा के अनुसार 2nd Stage CBT का स्कोर ही अंतिम मेरिट तय करता है।' },
      { q: 'क्या NTPC मॉक टेस्ट हिंदी और English दोनों में हैं?', a: 'हाँ। RailwayPrep पर NTPC मॉक टेस्ट और पिछले वर्षों के प्रश्न द्विभाषी हैं, आप हिंदी या English में अभ्यास कर सकते हैं और हल करते समय भाषा बदल भी सकते हैं।' },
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
};

const EXAM_NAME_HI = {
  'rrb-ntpc-grad': 'RRB NTPC Graduate स्तर',
  'rrb-ntpc-ug': 'RRB NTPC Undergraduate (12वीं स्तर)',
  'rrb-alp': 'RRB ALP (Assistant Loco Pilot)',
  'rrb-group-d': 'RRB Group D (Level-1)',
};

function trSubject(name, lang) {
  if (lang !== 'hi') return name;
  return SUBJECT_HI[name] || name;
}

export default function ExamLandingView({ routeKey = 'rrb-ntpc', onNavigateTab }) {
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
    // page/L are derived from routeKey alone.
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
    <div className="bg-white text-[#1C2733]">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-9">
        <nav aria-label="Breadcrumb" className="flex items-center gap-1 text-[13px] text-[#68707A] mb-3">
          <a href={lang === 'hi' ? '/hi' : '/'} onClick={nav(lang === 'hi' ? 'hi' : 'home')} className="hover:underline">{L.home}</a>
          <ChevronRight className="w-3.5 h-3.5" aria-hidden="true" />
          <a href="/syllabus" onClick={nav('syllabus')} className="hover:underline">{L.exams}</a>
          <ChevronRight className="w-3.5 h-3.5" aria-hidden="true" />
          <span className="text-[#1C2733] font-medium">{page.crumb}</span>
        </nav>

        {counterpart && (
          <p className="mb-2 text-[14px] text-[#68707A]">
            <span className="font-semibold text-[#102A43]">{lang === 'hi' ? 'हिंदी' : 'English'}</span>
            {' | '}
            <a href={counterpart.href} onClick={nav(counterpart.route)} className="font-semibold text-[#1D6FB8] hover:underline">{counterpart.label}</a>
          </p>
        )}
        <h1 className="text-[26px] sm:text-[32px] font-bold text-[#102A43] leading-tight">{page.heading}</h1>
        <p className="mt-3 text-[15px] sm:text-base text-[#3D4A57] leading-relaxed max-w-3xl">{page.intro}</p>

        <div className="mt-5 flex flex-col sm:flex-row sm:flex-wrap sm:items-center gap-2.5">
          {page.mockLinks.map((link, i) => (
            <a
              key={link.track}
              href={link.href}
              onClick={nav('mock-tests', { year: link.track })}
              className={
                i === 0
                  ? 'inline-flex items-center justify-center gap-2 min-h-[44px] px-5 rounded-lg bg-[#F06414] text-white text-[15px] font-semibold hover:bg-[#D9550D]'
                  : 'inline-flex items-center justify-center gap-2 min-h-[44px] px-5 rounded-lg bg-white border border-[#C3CCD4] text-[#102A43] text-[15px] font-semibold hover:border-[#102A43]'
              }
            >
              <Play className="w-4 h-4" aria-hidden="true" />
              {link.label}
            </a>
          ))}
          <a
            href="/pyq-explorer"
            onClick={nav('pyq-explorer')}
            className="inline-flex items-center justify-center gap-2 min-h-[44px] px-5 rounded-lg bg-white border border-[#C3CCD4] text-[#102A43] text-[15px] font-semibold hover:border-[#102A43]"
          >
            <BookOpen className="w-4 h-4" aria-hidden="true" />
            {L.pyq}
          </a>
        </div>

        {page.practiceNote && (
          <section className="mt-7 border border-[#F0C9A8] bg-[#FFF7EF] rounded-lg p-4 sm:p-5" aria-label="Practice sets from relevant subjects">
            <h2 className="text-[18px] font-bold text-[#102A43]">Practice sets from relevant subjects</h2>
            <p className="mt-2 text-[15px] text-[#3D4A57] leading-relaxed">{page.practiceNote}</p>
            <ul className="mt-3 flex flex-wrap gap-x-5 gap-y-2 text-[15px]">
              {(page.practiceLinks || []).map((l) => (
                <li key={l.href}>
                  <a href={l.href} onClick={nav(l.route)} className="font-semibold text-[#1D6FB8] hover:underline">{l.label}</a>
                </li>
              ))}
            </ul>
          </section>
        )}

        {exams.map((exam) => (
          <section key={exam.id} className="mt-9">
            <h2 className="text-[20px] sm:text-[22px] font-bold text-[#102A43]">{lang === 'hi' ? (EXAM_NAME_HI[exam.id] || exam.name) : exam.name}</h2>
            {exam.qualification && (
              <p className="mt-2 text-[15px] text-[#3D4A57] leading-relaxed">
                <span className="font-semibold text-[#1C2733]">{L.qualification}</span>
                {exam.qualification}
              </p>
            )}

            <h3 className="mt-6 text-[17px] font-bold text-[#102A43]">{L.pattern}</h3>
            <div className="mt-3 space-y-4">
              {(exam.stages || []).map((stage) => (
                <div key={stage.stageName} className="border border-[#DFE3E8] rounded-lg overflow-hidden">
                  <div className="px-4 py-3 bg-[#F7F8FA] border-b border-[#DFE3E8]">
                    <p className="text-[15px] font-semibold text-[#102A43]">{stage.stageName}</p>
                    <p className="text-[13px] text-[#68707A] mt-0.5">
                      {stage.duration} · {stage.totalQuestions} questions · {stage.marking}
                    </p>
                  </div>
                  <div className="overflow-x-auto">
                    <table className="w-full text-[15px]">
                      <thead>
                        <tr className="border-b border-[#DFE3E8] text-left">
                          <th scope="col" className="px-4 py-2.5 font-semibold text-[#102A43]">{L.subject}</th>
                          <th scope="col" className="px-4 py-2.5 font-semibold text-[#102A43] text-right">{L.questions}</th>
                          <th scope="col" className="px-4 py-2.5 font-semibold text-[#102A43] text-right">{L.marks}</th>
                        </tr>
                      </thead>
                      <tbody>
                        {(stage.table || []).map((row) => (
                          <tr key={row.subject} className="border-b border-[#EEF1F4] last:border-0">
                            <td className="px-4 py-2.5">{trSubject(row.subject, lang)}</td>
                            <td className="px-4 py-2.5 text-right tabular-nums">{row.questions}</td>
                            <td className="px-4 py-2.5 text-right tabular-nums">{row.marks}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              ))}
            </div>

            <h3 className="mt-7 text-[17px] font-bold text-[#102A43]">{L.syllabus}</h3>
            <div className="mt-3 grid grid-cols-1 md:grid-cols-2 gap-3">
              {(exam.subjectBreakdown || []).map((subject) => (
                <div key={subject.subject} className="border border-[#DFE3E8] rounded-lg p-4">
                  <h4 className="text-[15px] font-semibold text-[#102A43]">{trSubject(subject.subject, lang)}</h4>
                  <ul className="mt-2 space-y-1.5 text-[15px] text-[#3D4A57] leading-relaxed list-disc pl-5">
                    {(subject.topics || []).map((topic) => (
                      <li key={topic}>{topic}</li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>

            {((lang === 'hi' && page.stagesHi) || (exam.pipeline || []).length > 0) && (
              <>
                <h3 className="mt-7 text-[17px] font-bold text-[#102A43]">{L.stages}</h3>
                <ol className="mt-3 border border-[#DFE3E8] rounded-lg divide-y divide-[#EEF1F4]">
                  {lang === 'hi' && page.stagesHi
                    ? page.stagesHi.map(([title, desc], i) => (
                        <li key={title} className="px-4 py-3 text-[15px] leading-relaxed">
                          <span className="font-semibold text-[#102A43]">{i + 1}. {title}</span>
                          <span className="text-[#3D4A57]"> — {desc}</span>
                        </li>
                      ))
                    : exam.pipeline.map((step) => (
                        <li key={step.step} className="px-4 py-3 text-[15px] leading-relaxed">
                          <span className="font-semibold text-[#102A43]">{step.step}. {step.title}</span>
                          <span className="text-[#3D4A57]"> — {step.desc}</span>
                        </li>
                      ))}
                </ol>
              </>
            )}
          </section>
        ))}

        <section className="mt-9 border border-[#DFE3E8] rounded-lg p-4 sm:p-5">
          <h2 className="text-[18px] font-bold text-[#102A43]">{L.start}</h2>
          <ul className="mt-3 space-y-2.5 text-[15px]">
            {page.mockLinks.map((link) => (
              <li key={link.track}>
                <a href={link.href} onClick={nav('mock-tests', { year: link.track })} className="inline-flex items-center gap-1.5 font-semibold text-[#1D6FB8] hover:underline">
                  {link.label} <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </a>
              </li>
            ))}
            <li>
              <a href="/pyq-explorer" onClick={nav('pyq-explorer')} className="inline-flex items-center gap-1.5 font-semibold text-[#1D6FB8] hover:underline">
                {L.pyqTopic} <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </a>
            </li>
            <li>
              <a href="/syllabus" onClick={nav('syllabus', { examId: exams[0]?.id })} className="inline-flex items-center gap-1.5 font-semibold text-[#1D6FB8] hover:underline">
                {L.fullSyllabus} <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </a>
            </li>
            <li>
              <a href={page.guide.href} onClick={nav(page.guide.route)} className="inline-flex items-center gap-1.5 font-semibold text-[#1D6FB8] hover:underline">
                {page.guide.label} <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </a>
            </li>
            <li>
              <a href={page.answerKey.href} onClick={nav(page.answerKey.route)} className="inline-flex items-center gap-1.5 font-semibold text-[#1D6FB8] hover:underline">
                <FileCheck2 className="w-4 h-4" aria-hidden="true" /> {page.answerKey.label}
              </a>
            </li>
            {page.cutoff && (
              <li>
                <a href={page.cutoff.href} onClick={nav(page.cutoff.route)} className="inline-flex items-center gap-1.5 font-semibold text-[#1D6FB8] hover:underline">
                  {page.cutoff.label} <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </a>
              </li>
            )}
            {['vacancy', 'notification', 'admit-card', 'result'].map((kind) => (
              <li key={kind}>
                <a href={`/${baseKey}-${kind}`} onClick={nav(`${baseKey}-${kind}`)} className="inline-flex items-center gap-1.5 font-semibold text-[#1D6FB8] hover:underline">
                  {page.crumb} {kind.replace('-', ' ')} <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </a>
              </li>
            ))}
            <li>
              <a href={L.dailyQuizHref} onClick={nav(L.dailyQuizRoute)} className="inline-flex items-center gap-1.5 font-semibold text-[#1D6FB8] hover:underline">
                {L.dailyQuiz} <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </a>
            </li>
            <li>
              <a href="/tools" onClick={nav('tools')} className="inline-flex items-center gap-1.5 font-semibold text-[#1D6FB8] hover:underline">
                {L.tools} <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </a>
            </li>
          </ul>
          <h3 className="mt-5 text-[15px] font-bold text-[#102A43]">{lang === 'hi' ? 'टॉपिक-वार PYQ पेज' : 'Topic-wise PYQ pages'}</h3>
          <ul className="mt-2 flex flex-wrap gap-x-4 gap-y-2 text-[15px]">
            {PYQ_TOPICS.slice(0, 6).map((t) => (
              <li key={t.slug}>
                <a href={t.path} onClick={nav(t.routeKey)} className="font-semibold text-[#1D6FB8] hover:underline">
                  {lang === 'hi' ? t.nameHi : t.name}
                </a>
              </li>
            ))}
            <li>
              <a href={lang === 'hi' ? '/hi/current-affairs' : '/current-affairs'} onClick={nav(lang === 'hi' ? 'hi/current-affairs' : 'current-affairs')} className="font-semibold text-[#1D6FB8] hover:underline">
                {lang === 'hi' ? 'करंट अफेयर्स व GK' : 'Current affairs & GK'}
              </a>
            </li>
          </ul>
          <h3 className="mt-5 text-[15px] font-bold text-[#102A43]">{lang === 'hi' ? 'विषय नोट्स' : 'Subject notes'}</h3>
          <ul className="mt-2 flex flex-wrap gap-x-4 gap-y-2 text-[15px]">
            {[['maths', lang === 'hi' ? 'गणित नोट्स' : 'Maths notes'], ['science', lang === 'hi' ? 'विज्ञान नोट्स' : 'Science notes'], ['reasoning', lang === 'hi' ? 'रीज़निंग नोट्स' : 'Reasoning notes'], ['general-awareness', lang === 'hi' ? 'सामान्य जागरूकता नोट्स' : 'General Awareness notes']].map(([slug, label]) => (
              <li key={slug}>
                <a href={`/notes/${slug}`} onClick={nav(`notes/${slug}`)} className="font-semibold text-[#1D6FB8] hover:underline">{label}</a>
              </li>
            ))}
          </ul>
          <h3 className="mt-5 text-[15px] font-bold text-[#102A43]">{L.other}</h3>
          <ul className="mt-2 flex flex-wrap gap-x-4 gap-y-2 text-[15px]">
            {ALL_EXAM_LINKS.filter((l) => l.route !== baseKey).map((l) => {
              const hiLink = lang === 'hi' && HINDI_PAGES[l.route]
                ? { href: `/hi/${l.route}`, route: `hi/${l.route}` }
                : l;
              return (
                <li key={l.route}>
                  <a href={hiLink.href} onClick={nav(hiLink.route)} className="font-semibold text-[#1D6FB8] hover:underline">{l.label}</a>
                </li>
              );
            })}
          </ul>
        </section>

        <section className="mt-9">
          <h2 className="text-[20px] font-bold text-[#102A43]">{L.faq}</h2>
          <div className="mt-3 border border-[#DFE3E8] rounded-lg divide-y divide-[#EEF1F4]">
            {page.faqs.map((faq) => (
              <details key={faq.q} className="px-4 py-3">
                <summary className="text-[15px] font-semibold text-[#1C2733] cursor-pointer">{faq.q}</summary>
                <p className="mt-2 text-[15px] text-[#3D4A57] leading-relaxed">{faq.a}</p>
              </details>
            ))}
          </div>
          <p className="mt-4 text-[13px] text-[#68707A] leading-relaxed">
{L.disclaimer}
          </p>
        </section>
      </div>
    </div>
  );
}
