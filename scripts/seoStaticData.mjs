// Static SEO data extracted from generate-seo-pages.mjs (push size limit).
import { NEW_RAILWAY_HUBS } from '../src/data/aeoAnswerData.js';
export const ZONE_SEO_CUTOFF_TRACKS = [
  { id: 'alp_cbt1', label: 'RRB ALP CBT-1', test: { title: 'RRB ALP CBT-1', maxMarks: 75 } },
  { id: 'alp_cbt2_a', label: 'RRB ALP CBT-2 Part A', test: { title: 'RRB ALP CBT-2 Part A', maxMarks: 100 } },
  { id: 'ntpc_ug', label: 'RRB NTPC UG CBT-1', test: { title: 'RRB NTPC UG', exam: 'RRB NTPC', maxMarks: 100 } },
  { id: 'ntpc_grad', label: 'RRB NTPC Graduate CBT-1', test: { title: 'RRB NTPC Graduate', exam: 'RRB NTPC Graduate', maxMarks: 100 } },
  { id: 'tech3', label: 'RRB Technician Gr-III', test: { title: 'RRB Technician Grade III', exam: 'Technician', maxMarks: 100 } },
  { id: 'groupd', label: 'RRB Group D Level-1', test: { title: 'RRB Group D Level-1', exam: 'Group D', maxMarks: 100 } },
];

export const EXAM_LANDING_STATIC = {
  'rrb-ntpc': {
    board: 'rrb',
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
      ['When is the RRB NTPC Graduate CBT-1 exam and admit card (CEN 06/2026)?', 'Graduate CBT-1 is scheduled on 23, 24, 28, 29, 30 and 31 December 2026 (tentative). The city intimation slip is out for all six exam dates (31 December slip live 21 December). The e-call letter is out for the 23 December exam (reported 19 December) and 24 December exam (reported 20 December); for later dates it is issued about 4 days before your exam date. Carry your original Aadhaar for biometric verification; there is no sectional time limit in the actual CBT-1.'],
      ['Where can I see the full NTPC syllabus and selection stages?', 'The subject-wise summary is on this page, and the complete syllabus page covers eligibility, medical standards and the full selection pipeline for NTPC Graduate and UG.'],
    ],
  },
  'rrb-alp': {
    board: 'rrb',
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
    board: 'rrb',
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
    board: 'rrb',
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
    board: 'rrb',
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
    board: 'rrb',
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
export const HI_LABELS = {
  home: 'होम', exams: 'रेलवे परीक्षाएँ', sscExams: 'SSC परीक्षाएँ', qualification: 'योग्यता', pattern: 'परीक्षा पैटर्न',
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
  sscDisclaimer: 'RailwayPrep एक स्वतंत्र अभ्यास पोर्टल है और कर्मचारी चयन आयोग (SSC) से संबद्ध नहीं है। नवीनतम अधिसूचना, तिथियाँ और योग्यता हमेशा आधिकारिक SSC वेबसाइट (ssc.gov.in) पर ज़रूर जाँचें।',
  railwayPyq: 'रेलवे पिछले वर्षों के प्रश्न (PYQ)',
  railwayPyqTopic: 'रेलवे विषयवार पिछले वर्षों के प्रश्न (PYQ)',
  railwayFullSyllabus: 'रेलवे पूरा सिलेबस, योग्यता और मेडिकल मानक',
  otherBoardResources: 'रेलवे (RRB) संसाधन — अलग बोर्ड',
};
export const EN_LABELS = {
  home: 'Home', exams: 'Railway Exams', sscExams: 'SSC Exams', qualification: 'Qualification', pattern: 'Exam pattern',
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
  sscDisclaimer: 'RailwayPrep is an independent practice portal and is not affiliated with the Staff Selection Commission (SSC). Always verify the latest notification, dates and eligibility on the official SSC website (ssc.gov.in).',
  railwayPyq: 'Railway previous-year questions (PYQs)',
  railwayPyqTopic: 'Railway topic-wise previous-year questions (PYQs)',
  railwayFullSyllabus: 'Railway full syllabus, eligibility & medical standards',
  otherBoardResources: 'Railway (RRB) resources — a separate board',
};
export const SUBJECT_HI_STATIC = {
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
    ['1st Stage CBT (स्क्रीनिंग)', '100 प्रश्न / 90 मिनट। Graduate और UG दोनों के लिए पहला चरण; पद स्तर के अनुसार 15 गुना अभ्यर्थी चुने जाते हैं।'],
    ['2nd Stage CBT (मेरिट निर्णायक)', '120 प्रश्न / 90 मिनट। इसी चरण का स्कोर अंतिम मेरिट तय करता है।'],
    ['टाइपिंग टेस्ट समाप्त', 'CEN 06/2026 व 07/2026 में टाइपिंग स्किल टेस्ट पूरी तरह हटा दिया गया है।'],
    ['दस्तावेज़ सत्यापन (DV)', 'मेरिट के अनुसार बुलाए गए अभ्यर्थियों के दस्तावेज़ जाँचे जाते हैं।'],
    ['चिकित्सा परीक्षा (Medical)', 'पद के अनुसार निर्धारित मेडिकल मानक पर जाँच होती है।'],
    ['अंतिम पैनल व नियुक्ति', 'ज़ोन आवंटन के बाद संबंधित RRB नियुक्ति पत्र जारी करता है।'],
  ],
  faqs: [
    ['RRB NTPC CBT-1 का परीक्षा पैटर्न क्या है?', 'CBT-1 में 90 मिनट में 100 प्रश्न होते हैं: सामान्य जागरूकता 40, गणित 30 और सामान्य बुद्धिमत्ता व रीज़निंग 30। हर सही उत्तर पर +1 अंक मिलता है और हर गलत उत्तर पर 0.33 अंक कटता है।'],
    ['NTPC CBT-2, CBT-1 से कैसे अलग है?', 'CBT-2 में 90 मिनट में 120 प्रश्न होते हैं: सामान्य जागरूकता 50, गणित 35 और सामान्य बुद्धिमत्ता व रीज़निंग 35। इस पेज के सिलेबस डेटा के अनुसार 2nd Stage CBT का स्कोर ही अंतिम मेरिट तय करता है।'],
    ['क्या NTPC मॉक टेस्ट हिंदी और English दोनों में हैं?', 'हाँ। RailwayPrep पर NTPC मॉक टेस्ट और पिछले वर्षों के प्रश्न द्विभाषी हैं, आप हिंदी या English में अभ्यास कर सकते हैं और हल करते समय भाषा बदल भी सकते हैं।'],
    ['RRB NTPC Graduate CBT-1 परीक्षा और एडमिट कार्ड कब है (CEN 06/2026)?', 'Graduate CBT-1 परीक्षा 23, 24, 28, 29, 30, 31 दिसंबर 2026 को निर्धारित है (संभावित कार्यक्रम)। सिटी इंटिमेशन स्लिप 23–24 दिसंबर वालों के लिए लाइव है और बाकी तिथियों के लिए चरणवार खुलेगी। ई-कॉल लेटर आपकी परीक्षा तिथि से लगभग 4 दिन पहले आता है — 23 दिसंबर वालों के लिए लगभग 19 दिसंबर। बायोमेट्रिक सत्यापन के लिए मूल आधार साथ रखें; असली CBT-1 में कोई सेक्शनल टाइम लिमिट नहीं है।'],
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

// SSC GD landing static mirror (pattern verified from the official SSC
// Constable (GD) 2026 notice, ssc.gov.in 01.12.2025). syllabusIds is empty:
// SSC is not part of railwaySyllabusData, patternRows renders instead.
EXAM_LANDING_STATIC['ssc-gd'] = {
  board: 'ssc',
  crumb: 'SSC GD Constable',
  heading: 'SSC GD Constable — Exam Pattern, Syllabus & Previous-Year Mock Tests',
  syllabusIds: [],
  mockLinks: [
    { href: '/mock-tests?exam=ssc-gd', label: 'SSC GD free full mocks (102 shifts)' },
    { href: '/mock-tests?exam=ssc-gd', label: 'SSC GD sectional & chapter-wise tests' },
  ],
  guide: { href: '/ssc-gd', label: 'SSC GD pattern & syllabus' },
  answerKey: { href: '/tools/ssc-gd-answer-key-calculator', label: 'SSC GD answer key score checker' },
  otherExam: { href: '/ssc-mts', label: 'SSC MTS & Havaldar' },
  patternTitle: 'SSC GD CBT Exam Pattern',
  patternNote: 'One computer-based test, Matriculation (10th) level: 80 questions, 160 marks, 60 minutes, +2 for correct and −0.25 for wrong. Part-D is your choice of English or Hindi — different question sets, locked for the paper. 102 shifts (2026 cycle 60 + 2025 cycle 42) are available here as 965 bilingual tests (121 free); 11 shifts of the 2026 cycle are not publicly available.',
  patternRows: [
    ['A', 'General Intelligence & Reasoning', '20', '40'],
    ['B', 'General Knowledge & General Awareness', '20', '40'],
    ['C', 'Elementary Mathematics', '20', '40'],
    ['D', 'English OR Hindi (your choice)', '20', '40'],
  ],
  faqs: [
    ['What is the SSC GD Constable exam pattern?', 'The CBT has 80 questions for 160 marks in 60 minutes: Reasoning, GK & Awareness, Elementary Maths and English/Hindi — 20 questions (40 marks) each. Every correct answer gives +2 marks and every wrong answer deducts 0.25 marks.'],
    ['Is Part-D English or Hindi in SSC GD?', 'You choose one. Part-D English and Part-D Hindi are different question sets, not translations of each other. On RailwayPrep you pick your Part-D language on the test start screen and it stays locked for that attempt, like the real exam; Parts A–C can still be switched between Hindi and English.'],
    ['How many SSC GD shifts are available here?', '102 shifts (2026 cycle 60 + 2025 cycle 42) — 965 tests in total. 11 shifts are not publicly available, so this is not every shift of the cycle.'],
    ['Which SSC GD tests are free?', '121 tests are free: the free full papers and their sectional tests from the 2026 and 2025 cycles (including 28 April Shift 1, 28 April Shift 3 and 29 April Shift 3), plus Part 1 of every chapter-wise set. The remaining shifts and parts unlock with Pass Pro.'],
    ['What are the SSC GD qualifying marks?', 'As per the official notice, the minimum qualifying percentage in the CBT is 30% for UR, 25% for OBC/EWS and 20% for all other categories. Final selection also includes PET/PST, medical examination and document verification.'],
  ],
};
EXAM_LANDING_STATIC['hi/ssc-gd'] = {
  ...EXAM_LANDING_STATIC['ssc-gd'], lang: 'hi',
  crumb: 'SSC GD कांस्टेबल',
  heading: 'SSC GD कांस्टेबल — परीक्षा पैटर्न, सिलेबस और पिछले वर्ष के मॉक टेस्ट',
  mockLinks: [
    { href: '/mock-tests?exam=ssc-gd', label: 'SSC GD मुफ़्त फुल मॉक (60 शिफ्ट)' },
    { href: '/mock-tests?exam=ssc-gd', label: 'SSC GD सेक्शनल व अध्यायवार टेस्ट' },
  ],
  guide: { href: '/hi/ssc-gd', label: 'SSC GD पैटर्न व सिलेबस' },
  answerKey: { href: '/tools/ssc-gd-answer-key-calculator', label: 'SSC GD आंसर की स्कोर चेकर' },
  otherExam: { href: '/hi/ssc-mts', label: 'SSC MTS व हवलदार' },
  patternTitle: 'SSC GD CBT परीक्षा पैटर्न',
  patternNote: 'एक कंप्यूटर आधारित परीक्षा, मैट्रिक (10वीं) स्तर: 80 प्रश्न, 160 अंक, 60 मिनट, सही पर +2 और गलत पर −0.25। Part-D में English या हिंदी आपकी पसंद है — अलग-अलग प्रश्न सेट, पूरे पेपर के लिए लॉक। यहाँ 102 शिफ्ट (2026 चक्र 60 + 2025 चक्र 42) 965 द्विभाषी टेस्ट के रूप में उपलब्ध हैं (121 मुफ़्त); 2026 चक्र की 11 शिफ्ट सार्वजनिक रूप से उपलब्ध नहीं हैं।',
  patternRows: [
    ['A', 'सामान्य बुद्धिमत्ता व तर्कशक्ति (Reasoning)', '20', '40'],
    ['B', 'सामान्य ज्ञान व सामान्य जागरूकता (GK)', '20', '40'],
    ['C', 'प्रारंभिक गणित (Maths)', '20', '40'],
    ['D', 'English या हिंदी (आपकी पसंद)', '20', '40'],
  ],
  faqs: [
    ['SSC GD कांस्टेबल का परीक्षा पैटर्न क्या है?', 'CBT में 60 मिनट में 160 अंकों के 80 प्रश्न होते हैं: Reasoning, GK व जागरूकता, प्रारंभिक गणित और English/हिंदी — प्रत्येक 20 प्रश्न (40 अंक)। हर सही उत्तर पर +2 अंक और हर गलत उत्तर पर 0.25 अंक कटते हैं।'],
    ['SSC GD में Part-D English होता है या हिंदी?', 'आप एक चुनते हैं। Part-D English और Part-D हिंदी अलग-अलग प्रश्न सेट हैं, एक-दूसरे का अनुवाद नहीं। RailwayPrep पर आप टेस्ट शुरू करने वाली स्क्रीन पर Part-D भाषा चुनते हैं और वह उस प्रयास के लिए लॉक रहती है, असली परीक्षा की तरह; Part A–C हिंदी और English के बीच बदले जा सकते हैं।'],
    ['यहाँ SSC GD की कितनी शिफ्ट उपलब्ध हैं?', '2026 चक्र (अप्रैल–मई 2026 में आयोजित) की 60 शिफ्ट — 60 फुल मॉक, 408 सेक्शनल टेस्ट और 455 अध्यायवार सेट के रूप में, कुल 567 टेस्ट। 11 शिफ्ट सार्वजनिक रूप से उपलब्ध नहीं हैं, इसलिए यह चक्र की हर शिफ्ट नहीं है।'],
    ['कौन-से SSC GD टेस्ट मुफ़्त हैं?', '121 टेस्ट मुफ़्त हैं: 28 अप्रैल शिफ्ट 1, 28 अप्रैल शिफ्ट 3 और 29 अप्रैल शिफ्ट 3 के फुल पेपर व सेक्शनल टेस्ट, साथ ही हर अध्यायवार सेट का Part 1। शेष शिफ्ट और भाग Pass Pro से खुलते हैं।'],
    ['SSC GD में न्यूनतम अर्हक अंक कितने हैं?', 'आधिकारिक नोटिस के अनुसार CBT में न्यूनतम अर्हक प्रतिशत UR के लिए 30%, OBC/EWS के लिए 25% और अन्य सभी श्रेणियों के लिए 20% है। अंतिम चयन में PET/PST, चिकित्सा परीक्षा और दस्तावेज़ सत्यापन भी शामिल हैं।'],
  ],
};


// SSC MTS landing static mirror (official MTS Examination 2025 pattern, held
// Feb 2026). All 36 shifts available; previous-year questions compiled
// for practice, not an official SSC publication.
EXAM_LANDING_STATIC['ssc-mts'] = {
  board: 'ssc',
  crumb: 'SSC MTS',
  heading: 'SSC MTS — Exam Pattern, Syllabus & Previous-Year Mock Tests',
  syllabusIds: [],
  mockLinks: [
    { href: '/mock-tests?exam=ssc-mts', label: 'SSC MTS free full mocks (36 shifts)' },
    { href: '/mock-tests?exam=ssc-mts', label: 'SSC MTS session, sectional & chapter-wise tests' },
  ],
  guide: { href: '/ssc-mts', label: 'SSC MTS pattern & syllabus' },
  answerKey: { href: '/tools/ssc-mts-answer-key-calculator', label: 'SSC MTS answer key score checker' },
  otherExam: { href: '/ssc-gd', label: 'SSC GD Constable' },
  patternTitle: 'SSC MTS CBT Exam Pattern (Two Sessions)',
  patternNote: 'Two sessions on the same day: 90 questions, 270 marks, 90 minutes (45+45). Session-I (Maths + Reasoning) is qualifying only with no negative marking. Session-II (General Awareness + English) decides merit with +3 / −1. The English section is in English only. All 36 shifts of the 2025 cycle (held Feb 2026) are available here as 409 tests (72 free). Previous-year questions compiled for practice, not an official SSC publication.',
  patternRows: [
    ['Session-I (Qualifying)', 'Numerical & Mathematical Ability', '20', '60'],
    ['Session-I (Qualifying)', 'Reasoning Ability & Problem Solving', '20', '60'],
    ['Session-II (Merit)', 'General Awareness', '25', '75'],
    ['Session-II (Merit)', 'English Language & Comprehension (English only)', '25', '75'],
  ],
  faqs: [
    ['What is the SSC MTS exam pattern?', 'The CBT has 90 questions for 270 marks in two 45-minute sessions. Session-I: Numerical & Mathematical Ability 20 and Reasoning Ability & Problem Solving 20. Session-II: General Awareness 25 and English Language & Comprehension 25. Every question carries 3 marks.'],
    ['How is merit decided in SSC MTS?', 'Session-I is qualifying only — you must clear the minimum qualifying percentage in it, but its marks do not count for merit. Merit is decided on Session-II marks (out of 150) only, and the final cutoff is state-wise.'],
    ['Is there negative marking in SSC MTS?', 'Session-I has no negative marking. In Session-II, every wrong answer deducts 1 mark (+3 for correct, −1 for wrong). Unattempted questions carry no penalty in either session.'],
    ['Is the English section in Hindi also?', 'No. The English Language & Comprehension section is in English only, exactly like the real exam — it stays locked in English even when you switch the test language to Hindi. Maths, Reasoning and General Awareness can be switched between Hindi and English anytime.'],
    ['How many SSC MTS shifts are available here?', 'All 36 shifts of the 2025 cycle (held February 2026) — as 36 full mocks, 72 session tests, 144 sectional tests and 157 chapter-wise sets, 409 tests in total.'],
    ['Which SSC MTS tests are free?', '72 tests are free: the full papers, session tests and sectional tests of 4 February Shift 3, 5 February Shift 1 and 5 February Shift 2, plus Part 1 of every chapter-wise set. The remaining shifts and parts unlock with Pass Pro.'],
    ['What are the SSC MTS qualifying marks?', 'The minimum qualifying percentage in both sessions is 30% for UR, 25% for OBC/EWS and 20% for all other categories. You must qualify in Session-I and Session-II separately; merit is then decided on Session-II marks.'],
  ],
};
EXAM_LANDING_STATIC['hi/ssc-mts'] = {
  ...EXAM_LANDING_STATIC['ssc-mts'], lang: 'hi',
  crumb: 'SSC MTS',
  heading: 'SSC MTS — परीक्षा पैटर्न, सिलेबस और पिछले वर्ष के मॉक टेस्ट',
  mockLinks: [
    { href: '/mock-tests?exam=ssc-mts', label: 'SSC MTS मुफ़्त फुल मॉक (36 शिफ्ट)' },
    { href: '/mock-tests?exam=ssc-mts', label: 'SSC MTS सत्र, सेक्शनल व अध्यायवार टेस्ट' },
  ],
  guide: { href: '/hi/ssc-mts', label: 'SSC MTS पैटर्न व सिलेबस' },
  answerKey: { href: '/tools/ssc-mts-answer-key-calculator', label: 'SSC MTS आंसर की स्कोर चेकर' },
  otherExam: { href: '/hi/ssc-gd', label: 'SSC GD कांस्टेबल' },
  patternTitle: 'SSC MTS CBT परीक्षा पैटर्न (दो सत्र)',
  patternNote: 'एक ही दिन दो सत्र: 90 प्रश्न, 270 अंक, 90 मिनट (45+45)। Session-I (गणित + तर्कशक्ति) केवल अर्हक है, कोई नेगेटिव मार्किंग नहीं। Session-II (सामान्य जागरूकता + English) +3 / −1 के साथ मेरिट तय करता है। English अनुभाग केवल English में होता है। यहाँ 2025 चक्र (फरवरी 2026 में आयोजित) की सभी 36 शिफ्ट 409 टेस्ट के रूप में उपलब्ध हैं (72 मुफ़्त)। अभ्यास के लिए संकलित पिछले वर्ष के प्रश्न, SSC का आधिकारिक प्रकाशन नहीं।',
  patternRows: [
    ['Session-I (अर्हक)', 'संख्यात्मक व गणितीय योग्यता (Maths)', '20', '60'],
    ['Session-I (अर्हक)', 'तर्कशक्ति व समस्या समाधान (Reasoning)', '20', '60'],
    ['Session-II (मेरिट)', 'सामान्य जागरूकता (General Awareness)', '25', '75'],
    ['Session-II (मेरिट)', 'English Language & Comprehension (केवल English)', '25', '75'],
  ],
  faqs: [
    ['SSC MTS का परीक्षा पैटर्न क्या है?', 'CBT में दो 45-मिनट सत्रों में 270 अंकों के 90 प्रश्न होते हैं। Session-I: संख्यात्मक व गणितीय योग्यता 20 और तर्कशक्ति व समस्या समाधान 20। Session-II: सामान्य जागरूकता 25 और English Language & Comprehension 25। हर प्रश्न 3 अंकों का है।'],
    ['SSC MTS में मेरिट कैसे तय होती है?', 'Session-I केवल अर्हक है — इसमें न्यूनतम अर्हक प्रतिशत पार करना ज़रूरी है, लेकिन इसके अंक मेरिट में नहीं जुड़ते। मेरिट केवल Session-II के अंकों (150 में से) पर तय होती है और अंतिम कटऑफ राज्यवार होती है।'],
    ['SSC MTS में नेगेटिव मार्किंग है क्या?', 'Session-I में कोई नेगेटिव मार्किंग नहीं है। Session-II में हर गलत उत्तर पर 1 अंक कटता है (सही पर +3, गलत पर −1)। छोड़े गए प्रश्नों पर किसी भी सत्र में कोई दंड नहीं है।'],
    ['English अनुभाग हिंदी में भी होता है क्या?', 'नहीं। English Language & Comprehension अनुभाग केवल English में होता है, बिल्कुल असली परीक्षा की तरह — टेस्ट भाषा हिंदी करने पर भी यह English में लॉक रहता है। गणित, तर्कशक्ति और सामान्य जागरूकता कभी भी हिंदी और English के बीच बदले जा सकते हैं।'],
    ['यहाँ SSC MTS की कितनी शिफ्ट उपलब्ध हैं?', '2025 चक्र (फरवरी 2026 में आयोजित) की सभी 36 शिफ्ट — 36 फुल मॉक, 72 सत्र टेस्ट, 144 सेक्शनल टेस्ट और 157 अध्यायवार सेट के रूप में, कुल 409 टेस्ट।'],
    ['कौन-से SSC MTS टेस्ट मुफ़्त हैं?', '72 टेस्ट मुफ़्त हैं: 4 फरवरी शिफ्ट 3, 5 फरवरी शिफ्ट 1 और 5 फरवरी शिफ्ट 2 के फुल पेपर, सत्र टेस्ट व सेक्शनल टेस्ट, साथ ही हर अध्यायवार सेट का Part 1। शेष शिफ्ट और भाग Pass Pro से खुलते हैं।'],
    ['SSC MTS में न्यूनतम अर्हक अंक कितने हैं?', 'दोनों सत्रों में न्यूनतम अर्हक प्रतिशत UR के लिए 30%, OBC/EWS के लिए 25% और अन्य सभी श्रेणियों के लिए 20% है। Session-I और Session-II में अलग-अलग अर्हता ज़रूरी है; फिर मेरिट Session-II के अंकों पर तय होती है।'],
  ],
};


// SSC CGL Tier-II landing static mirror. Paper-I merit 390, Computer + DEST
// qualifying, JSO/AAO combined merit 590. Previous-year questions compiled
// for practice with held-on dates; not an official SSC publication. The
// 2025-cycle JSO Statistics paper is not available from any free source.
EXAM_LANDING_STATIC['ssc-cgl-tier-2'] = {
  board: 'ssc',
  crumb: 'SSC CGL Tier-II',
  heading: 'SSC CGL Tier-II — Paper-I, JSO, AAO & DEST Mock Tests',
  syllabusIds: [],
  mockLinks: [
    { href: '/mock-tests?exam=ssc-cgl', label: 'SSC CGL Tier-II free Paper-I mock (2025 cycle, held 19 Jan 2026)' },
    { href: '/mock-tests?exam=ssc-cgl', label: 'SSC CGL Tier-II sectional & chapter-wise tests' },
    { href: '/tools/ssc-cgl-dest-typing-test', label: 'SSC CGL DEST typing practice (free)' },
  ],
  guide: { href: '/ssc-cgl-tier-2', label: 'SSC CGL Tier-II pattern & syllabus' },
  answerKey: { href: '/tools/ssc-cgl-answer-key-calculator', label: 'SSC CGL answer key score checker' },
  otherExam: { href: '/ssc-gd', label: 'SSC GD Constable' },
  patternTitle: 'SSC CGL Tier-II Paper-I Exam Pattern',
  patternNote: 'Paper-I: 150 questions, sectional timer Maths 30, Reasoning 30, English 40, General Awareness 20, Computer 15 minutes; +3 / −1. Merit is Section-I (180) + Section-II (210) = 390. Computer Knowledge (Section-III) and DEST (Section-IV, about 2,000 key depressions in 15 minutes) are qualifying only; every section must be qualified separately (UR 30%, OBC/EWS 25%, others 20%). English section is English only. JSO Paper-II Statistics and AAO Paper-III (100 questions, +2 / −0.50) take combined merit to 590. 13 previous-year papers (Paper-I 8, JSO 3, AAO 2; 2022–2025 cycles, held-on dates shown) are available here as 160 tests (86 free). Previous-year questions compiled for practice, not an official SSC publication; the 2025-cycle JSO Statistics paper is not available from any free source and is not included.',
  patternRows: [
    ['Section-I (30 + 30 min)', 'Mathematical Abilities + Reasoning & General Intelligence', '30 + 30', '180'],
    ['Section-II (40 + 20 min)', 'English Language & Comprehension (English only) + General Awareness', '45 + 25', '210'],
    ['Section-III (15 min, Qualifying)', 'Computer Knowledge', '20', '60 (qualifying)'],
    ['Section-IV (15 min, Qualifying)', 'DEST — about 2,000 key depressions typing task', '1 task', 'Qualifying'],
    ['Paper-II JSO / Paper-III AAO (120 min)', 'Statistics / Finance & Economics — combined merit with Paper-I', '100', '200 (merit 590)'],
  ],
  faqs: [
    ['What is the SSC CGL Tier-II Paper-I pattern?', '150 questions: Mathematical Abilities 30, Reasoning 30, English 45, General Awareness 25 and Computer Knowledge 20, with sectional time limits of 30, 30, 40, 20 and 15 minutes. Marking is +3 for correct and −1 for wrong. Merit is Section-I (180) + Section-II (210) = 390; Computer Knowledge is qualifying only.'],
    ['How do JSO and AAO merit work?', 'JSO candidates also take Paper-II Statistics and AAO candidates take Paper-III Finance & Economics — 100 questions each, +2 / −0.50. Combined merit with Paper-I is out of 590; a standalone JSO or AAO paper is scored out of 200.'],
    ['What is DEST and what are the error limits?', 'DEST is a qualifying typing task of about 2,000 key depressions in 15 minutes, mandatory for all posts. Maximum errors: UR 20%, OBC/EWS 25%, all other categories 30%. DEST-prescribed and computer-proficiency posts have a higher standard fixed separately by SSC.'],
    ['Which papers and how many tests are available here?', '13 full papers: Paper-I 2025 cycle (held 19 Jan 2026), 2024 cycle (held 18 and 20 Jan 2025), 2023 cycle (held 26 Oct 2023), 2022 cycle (held 2, 3, 6 and 7 Mar 2023); JSO 2024, 2023 and 2022; AAO 2023 and 2022 — 160 tests with sectionals and chapter-wise sets. The 2025-cycle JSO Statistics paper is not available from any free source, so it is not included.'],
    ['Which SSC CGL Tier-II tests are free?', '86 tests are free: the 2025-cycle Paper-I full paper and its 5 sectional tests, the JSO 2024 full paper, the AAO 2023 full paper, Part 1 of every chapter-wise set, and DEST typing practice.'],
  ],
};
EXAM_LANDING_STATIC['hi/ssc-cgl-tier-2'] = {
  ...EXAM_LANDING_STATIC['ssc-cgl-tier-2'], lang: 'hi',
  crumb: 'SSC CGL Tier-II',
  heading: 'SSC CGL Tier-II — Paper-I, JSO, AAO और DEST मॉक टेस्ट',
  mockLinks: [
    { href: '/mock-tests?exam=ssc-cgl', label: 'SSC CGL Tier-II मुफ़्त Paper-I मॉक (2025 चक्र, 19 जनवरी 2026 को आयोजित)' },
    { href: '/mock-tests?exam=ssc-cgl', label: 'SSC CGL Tier-II सेक्शनल व अध्यायवार टेस्ट' },
    { href: '/tools/ssc-cgl-dest-typing-test', label: 'SSC CGL DEST टाइपिंग अभ्यास (मुफ़्त)' },
  ],
  guide: { href: '/hi/ssc-cgl-tier-2', label: 'SSC CGL Tier-II पैटर्न व सिलेबस' },
  answerKey: { href: '/tools/ssc-cgl-answer-key-calculator', label: 'SSC CGL आंसर की स्कोर चेकर' },
  otherExam: { href: '/hi/ssc-gd', label: 'SSC GD कांस्टेबल' },
  patternTitle: 'SSC CGL Tier-II Paper-I परीक्षा पैटर्न',
  patternNote: 'Paper-I: 150 प्रश्न, सेक्शनल टाइमर गणित 30, तर्कशक्ति 30, English 40, सामान्य जागरूकता 20, Computer 15 मिनट; +3 / −1। मेरिट Section-I (180) + Section-II (210) = 390 है। Computer Knowledge (Section-III) और DEST (Section-IV, 15 मिनट में लगभग 2,000 की-डिप्रेशन) केवल अर्हक हैं; हर अनुभाग में अलग-अलग अर्हता ज़रूरी है (UR 30%, OBC/EWS 25%, अन्य 20%)। English अनुभाग केवल English में होता है। JSO Paper-II Statistics और AAO Paper-III (100 प्रश्न, +2 / −0.50) से संयुक्त मेरिट 590 होती है। यहाँ 13 पिछले वर्ष के पेपर (Paper-I 8, JSO 3, AAO 2; 2022–2025 चक्र, आयोजित तिथि सहित) 160 टेस्ट के रूप में उपलब्ध हैं (86 मुफ़्त)। अभ्यास के लिए संकलित पिछले वर्ष के प्रश्न, SSC का आधिकारिक प्रकाशन नहीं; 2025 चक्र का JSO Statistics पेपर किसी मुफ़्त स्रोत से उपलब्ध नहीं है और शामिल नहीं है।',
  patternRows: [
    ['Section-I (30 + 30 मिनट)', 'गणितीय योग्यता + तर्कशक्ति व सामान्य बुद्धिमत्ता', '30 + 30', '180'],
    ['Section-II (40 + 20 मिनट)', 'English Language & Comprehension (केवल English) + सामान्य जागरूकता', '45 + 25', '210'],
    ['Section-III (15 मिनट, अर्हक)', 'Computer Knowledge', '20', '60 (अर्हक)'],
    ['Section-IV (15 मिनट, अर्हक)', 'DEST — लगभग 2,000 की-डिप्रेशन टाइपिंग कार्य', '1 कार्य', 'अर्हक'],
    ['Paper-II JSO / Paper-III AAO (120 मिनट)', 'Statistics / Finance व Economics — Paper-I के साथ संयुक्त मेरिट', '100', '200 (मेरिट 590)'],
  ],
  faqs: [
    ['SSC CGL Tier-II Paper-I का पैटर्न क्या है?', '150 प्रश्न: गणितीय योग्यता 30, तर्कशक्ति 30, English 45, सामान्य जागरूकता 25 और Computer Knowledge 20, अनुभागवार समय-सीमा 30, 30, 40, 20 और 15 मिनट। सही पर +3 और गलत पर −1 है। मेरिट Section-I (180) + Section-II (210) = 390 है; Computer Knowledge केवल अर्हक है।'],
    ['JSO और AAO की मेरिट कैसे काम करती है?', 'JSO अभ्यर्थी Paper-II Statistics और AAO अभ्यर्थी Paper-III Finance व Economics भी देते हैं — प्रत्येक 100 प्रश्न, +2 / −0.50। Paper-I के साथ संयुक्त मेरिट 590 में से होती है; अकेला JSO या AAO पेपर 200 में से स्कोर होता है।'],
    ['DEST क्या है और त्रुटि सीमाएँ क्या हैं?', 'DEST 15 मिनट में लगभग 2,000 की-डिप्रेशन का अर्हक टाइपिंग कार्य है, सभी पदों के लिए अनिवार्य। अधिकतम त्रुटि: UR 20%, OBC/EWS 25%, अन्य सभी श्रेणियाँ 30%। DEST-निर्धारित और कंप्यूटर-दक्षता पदों के लिए SSC अलग से उच्च मानक तय करता है।'],
    ['यहाँ कौन-से पेपर और कितने टेस्ट उपलब्ध हैं?', '13 फुल पेपर: Paper-I 2025 चक्र (19 जनवरी 2026 को आयोजित), 2024 चक्र (18 व 20 जनवरी 2025), 2023 चक्र (26 अक्टूबर 2023), 2022 चक्र (2, 3, 6 व 7 मार्च 2023); JSO 2024, 2023 व 2022; AAO 2023 व 2022 — सेक्शनल और अध्यायवार सेट सहित 160 टेस्ट। 2025 चक्र का JSO Statistics पेपर किसी मुफ़्त स्रोत से उपलब्ध नहीं है, इसलिए शामिल नहीं है।'],
    ['कौन-से SSC CGL Tier-II टेस्ट मुफ़्त हैं?', '86 टेस्ट मुफ़्त हैं: 2025 चक्र का Paper-I फुल पेपर और उसके 5 सेक्शनल टेस्ट, JSO 2024 फुल पेपर, AAO 2023 फुल पेपर, हर अध्यायवार सेट का Part 1 और DEST टाइपिंग अभ्यास।'],
  ],
};


// SSC CGL Tier-I landing static mirror. 53 shifts of the 2026 cycle
// (30 Sep Shift 1 not included, never claimed as all shifts), 100 Qs /
// 200 marks, +2/-0.50, 15+15+15+15 sectional timer. Tier-I shortlisting
// only; Tier-II merit 390 / 590 with Computer + DEST qualifying.
// Previous-year questions compiled for practice with held-on dates;
// not an official SSC publication.
EXAM_LANDING_STATIC['ssc-cgl-tier-1'] = {
  board: 'ssc',
  crumb: 'SSC CGL Tier-I',
  heading: 'SSC CGL Tier-I Mock Tests — 53 Shifts of the 2026 Cycle',
  syllabusIds: [],
  mockLinks: [
    { href: '/mock-tests?exam=ssc-cgl-tier1', label: 'SSC CGL Tier-I free full mocks (latest 2026 shifts)' },
    { href: '/mock-tests?exam=ssc-cgl-tier1', label: 'SSC CGL Tier-I sectional & chapter-wise tests' },
    { href: '/ssc-cgl-tier-2', label: 'SSC CGL Tier-II Paper-I, JSO, AAO & DEST mock tests' },
    { href: '/tools/ssc-cgl-dest-typing-test', label: 'SSC CGL DEST typing practice (free)' },
  ],
  guide: { href: '/ssc-cgl-tier-1', label: 'SSC CGL Tier-I pattern & syllabus' },
  answerKey: { href: '/tools/ssc-cgl-answer-key-calculator', label: 'SSC CGL answer key score checker' },
  otherExam: { href: '/ssc-gd', label: 'SSC GD Constable' },
  patternTitle: 'SSC CGL Tier-I + Tier-II Exam Pattern',
  patternNote: 'Tier-I: 100 questions in four sections of 25 — General Intelligence and Reasoning, General Awareness, Quantitative Aptitude and English Comprehension — each with a 15-minute hard sectional timer (15+15+15+15 = 60 minutes) under the current pattern; +2 / −0.50, total 200 marks. Tier-I is shortlisting only; final merit is Tier-II — Paper-I out of 390, JSO/AAO combined merit out of 590 — with Computer Knowledge and DEST qualifying separately and every section qualified separately (UR 30%, OBC/EWS 25%, others 20%). English section is English only. 53 shifts of the 2026 cycle (held 30 Sep–28 Oct 2026) are available here as 498 Tier-I tests (77 free), and Tier-II adds 160 tests (86 free) — 658 SSC CGL tests in total, 163 free, plus free DEST typing practice. The 30 Sep 2026 Shift 1 paper is not included because a free source could not be verified. Previous-year questions compiled for practice, not an official SSC publication.',
  patternRows: [
    ['Section 1 (15 min)', 'General Intelligence and Reasoning', '25', '50'],
    ['Section 2 (15 min)', 'General Awareness', '25', '50'],
    ['Section 3 (15 min)', 'Quantitative Aptitude (Maths)', '25', '50'],
    ['Section 4 (15 min)', 'English Comprehension (English only)', '25', '50'],
    ['Total (Tier-I)', '100 questions · 60 minutes sectional timer · +2 / −0.50 · Shortlisting only', '100', '200'],
    ['Tier-II Paper-I', 'Maths 30 + Reasoning 30 + English 45 + GA 25 · Computer 20 qualifying', '150', '390 merit'],
    ['Tier-II JSO / AAO', 'Paper-II Statistics / Paper-III Finance & Economics — combined merit', '100', '590 combined'],
    ['Tier-II DEST', 'About 2,000 key depressions in 15 minutes — qualifying only', '1 task', 'Qualifying'],
  ],
  faqs: [
    ['What is the SSC CGL Tier-I pattern?', '100 questions in four sections of 25: General Intelligence and Reasoning, General Awareness, Quantitative Aptitude and English Comprehension, each with a 15-minute hard sectional timer (60 minutes total). Marking is +2 for correct and −0.50 for wrong, total 200 marks.'],
    ['Do Tier-I marks count in final merit?', 'No. Tier-I is shortlisting only. Final merit is Tier-II: Paper-I out of 390, JSO/AAO combined merit out of 590, with Computer Knowledge and DEST qualifying separately.'],
    ['Which shifts and how many tests are available here?', '53 shifts of the 2026 cycle held 30 Sep–28 Oct 2026 as 498 tests (30 Sep Shift 1 not included — 53 shifts, not all shifts). Tier-II adds 160 tests, taking SSC CGL to 658 tests in total.'],
    ['Which SSC CGL Tier-I tests are free?', '77 Tier-I tests are free: the 8 latest full papers, their 32 sectional tests and chapter Part 1 sets. Tier-II has 86 more free tests including DEST practice.'],
  ],
};
EXAM_LANDING_STATIC['hi/ssc-cgl-tier-1'] = {
  ...EXAM_LANDING_STATIC['ssc-cgl-tier-1'], lang: 'hi',
  crumb: 'SSC CGL Tier-I',
  heading: 'SSC CGL Tier-I मॉक टेस्ट — 2026 चक्र की 53 शिफ्ट',
  mockLinks: [
    { href: '/mock-tests?exam=ssc-cgl-tier1', label: 'SSC CGL Tier-I मुफ़्त फुल मॉक (नवीनतम 2026 शिफ्ट)' },
    { href: '/mock-tests?exam=ssc-cgl-tier1', label: 'SSC CGL Tier-I सेक्शनल व अध्यायवार टेस्ट' },
    { href: '/hi/ssc-cgl-tier-2', label: 'SSC CGL Tier-II Paper-I, JSO, AAO व DEST मॉक टेस्ट' },
    { href: '/tools/ssc-cgl-dest-typing-test', label: 'SSC CGL DEST टाइपिंग अभ्यास (मुफ़्त)' },
  ],
  guide: { href: '/hi/ssc-cgl-tier-1', label: 'SSC CGL Tier-I पैटर्न व सिलेबस' },
  answerKey: { href: '/tools/ssc-cgl-answer-key-calculator', label: 'SSC CGL आंसर की स्कोर चेकर' },
  otherExam: { href: '/hi/ssc-gd', label: 'SSC GD कांस्टेबल' },
  patternTitle: 'SSC CGL Tier-I + Tier-II परीक्षा पैटर्न',
  patternNote: 'Tier-I: 25-25 प्रश्नों के चार अनुभागों में 100 प्रश्न — सामान्य बुद्धिमत्ता व तर्कशक्ति, सामान्य जागरूकता, मात्रात्मक योग्यता और English Comprehension — वर्तमान पैटर्न में हर अनुभाग का 15 मिनट का निश्चित सेक्शनल टाइमर (15+15+15+15 = 60 मिनट); +2 / −0.50, कुल 200 अंक। Tier-I केवल शॉर्टलिस्टिंग है; अंतिम मेरिट Tier-II में तय होती है — Paper-I 390 में से, JSO/AAO संयुक्त मेरिट 590 में से — Computer Knowledge और DEST अलग से अर्हक और हर अनुभाग में अलग-अलग अर्हता ज़रूरी (UR 30%, OBC/EWS 25%, अन्य 20%)। English अनुभाग केवल English में होता है। यहाँ 2026 चक्र (30 सितंबर–28 अक्टूबर 2026 में आयोजित) की 53 शिफ्ट 498 Tier-I टेस्ट (77 मुफ़्त) के रूप में उपलब्ध हैं, और Tier-II के 160 टेस्ट (86 मुफ़्त) मिलाकर कुल 658 SSC CGL टेस्ट हैं, 163 मुफ़्त, मुफ़्त DEST टाइपिंग अभ्यास सहित। 30 सितंबर 2026 Shift 1 का पेपर शामिल नहीं है क्योंकि मुफ़्त स्रोत सत्यापित नहीं हो सका। अभ्यास के लिए संकलित पिछले वर्ष के प्रश्न, SSC का आधिकारिक प्रकाशन नहीं।',
  patternRows: [
    ['अनुभाग 1 (15 मिनट)', 'सामान्य बुद्धिमत्ता व तर्कशक्ति', '25', '50'],
    ['अनुभाग 2 (15 मिनट)', 'सामान्य जागरूकता', '25', '50'],
    ['अनुभाग 3 (15 मिनट)', 'मात्रात्मक योग्यता (गणित)', '25', '50'],
    ['अनुभाग 4 (15 मिनट)', 'English Comprehension (केवल English)', '25', '50'],
    ['कुल (Tier-I)', '100 प्रश्न · 60 मिनट सेक्शनल टाइमर · +2 / −0.50 · केवल शॉर्टलिस्टिंग', '100', '200'],
    ['Tier-II Paper-I', 'गणित 30 + तर्कशक्ति 30 + English 45 + GA 25 · Computer 20 अर्हक', '150', '390 मेरिट'],
    ['Tier-II JSO / AAO', 'Paper-II Statistics / Paper-III Finance व Economics — संयुक्त मेरिट', '100', '590 संयुक्त'],
    ['Tier-II DEST', '15 मिनट में लगभग 2,000 की-डिप्रेशन — केवल अर्हक', '1 कार्य', 'अर्हक'],
  ],
  faqs: [
    ['SSC CGL Tier-I का पैटर्न क्या है?', '25-25 प्रश्नों के चार अनुभागों में 100 प्रश्न: सामान्य बुद्धिमत्ता व तर्कशक्ति, सामान्य जागरूकता, मात्रात्मक योग्यता और English Comprehension, हर अनुभाग का 15 मिनट का निश्चित सेक्शनल टाइमर (कुल 60 मिनट)। सही पर +2 और गलत पर −0.50 है, कुल 200 अंक।'],
    ['क्या Tier-I के अंक अंतिम मेरिट में जुड़ते हैं?', 'नहीं। Tier-I केवल शॉर्टलिस्टिंग है। अंतिम मेरिट Tier-II में तय होती है: Paper-I 390 में से, JSO/AAO संयुक्त मेरिट 590 में से, Computer Knowledge और DEST अलग से अर्हक हैं।'],
    ['यहाँ कौन-सी शिफ्ट और कितने टेस्ट उपलब्ध हैं?', '30 सितंबर–28 अक्टूबर 2026 के बीच आयोजित 2026 चक्र की 53 शिफ्ट, 498 टेस्ट (30 सितंबर Shift 1 शामिल नहीं — 53 शिफ्ट, सभी शिफ्ट नहीं)। Tier-II के 160 टेस्ट मिलाकर SSC CGL में कुल 658 टेस्ट हैं।'],
    ['कौन-से SSC CGL Tier-I टेस्ट मुफ़्त हैं?', '77 Tier-I टेस्ट मुफ़्त हैं: 8 नवीनतम फुल पेपर, उनके 32 सेक्शनल टेस्ट व अध्याय Part 1 सेट। Tier-II में DEST अभ्यास सहित 86 और मुफ़्त टेस्ट हैं।'],
  ],
};

// SSC CHSL Tier-I landing static mirror. 50 shifts of the 2025 cycle
// (12 Nov Shift 1 not included, never claimed as all shifts), 100 Qs /
// 200 marks, +2/-0.50, 15+15+15+15 sectional timer. Tier-I shortlisting
// only; Tier-II merit 360 with Computer + Typing/Skill qualifying
// (Phase-2). Previous-year questions compiled for practice with held-on
// dates; not an official SSC publication.
EXAM_LANDING_STATIC['ssc-chsl'] = {
  board: 'ssc',
  crumb: 'SSC CHSL Tier-I + Tier-II',
  heading: 'SSC CHSL Mock Tests — Tier-I 126 Shifts + Tier-II PYQ Papers & Typing',
  syllabusIds: [],
  mockLinks: [
    { href: '/mock-tests?exam=ssc-chsl', label: 'SSC CHSL Tier-I free full mocks (29 & 30 Nov 2025 shifts)' },
    { href: '/mock-tests?exam=ssc-chsl', label: 'SSC CHSL Tier-I sectional & chapter-wise tests' },
    { href: '/mock-tests?exam=ssc-chsl-tier2', label: 'SSC CHSL Tier-II PYQ papers (2024, 2023, 2022) — full, sectional & chapter-wise tests' },
    { href: '/tools/ssc-chsl-typing-test', label: 'SSC CHSL Tier-II typing / skill practice (free)' },
  ],
  guide: { href: '/ssc-chsl', label: 'SSC CHSL Tier-I + Tier-II pattern & syllabus' },
  answerKey: { href: '/tools/ssc-chsl-answer-key-calculator', label: 'SSC CHSL answer key score checker' },
  otherExam: { href: '/ssc-gd', label: 'SSC GD Constable' },
  patternTitle: 'SSC CHSL Tier-I + Tier-II Exam Pattern',
  patternNote: 'Tier-I: 100 questions in four sections of 25 — English Language, General Intelligence, Quantitative Aptitude and General Awareness — each with a 15-minute hard sectional timer (15+15+15+15 = 60 minutes) under the current pattern; +2 / −0.50, total 200 marks. Tier-I is shortlisting only; final merit is Tier-II out of 360 (Maths 30 + Reasoning 30 + English 40 + GA 20), with Computer Knowledge (15 questions) and Typing/Skill qualifying separately. Minimum qualifying marks: UR 30%, OBC/EWS 25%, others 20%. English section is English only. 126 Tier-I shifts (2025 cycle 50 + 2024 cycle 36 + 2023 cycle 40) are available here as 1,183 Tier-I tests, and 5 Tier-II previous-year papers (2025 cycle held 10 Apr 2026, 2024, 2023 and 2022) as 78 full, sectional and chapter-wise tests — 1,261 tests in total, 205 free, plus free typing practice. Tier-II pattern: 135 questions, Maths 30 + Reasoning 30 + English 40 + GA 20 for merit 360 at +3/−1, Computer 15 qualifying, sectional timer 30/30/40/20/15, English section English only. The 12 Nov 2025 Shift 1 Tier-I paper is not included because a complete free source could not be verified. Previous-year questions compiled for practice, not an official SSC publication.',
  patternRows: [
    ['Section 1 (15 min)', 'English Language (English only)', '25', '50'],
    ['Section 2 (15 min)', 'General Intelligence (Reasoning)', '25', '50'],
    ['Section 3 (15 min)', 'Quantitative Aptitude (Maths)', '25', '50'],
    ['Section 4 (15 min)', 'General Awareness', '25', '50'],
    ['Total (Tier-I)', '100 questions · 60 minutes sectional timer · +2 / −0.50 · Shortlisting only', '100', '200'],
    ['Tier-II Section-I', 'Mathematical Abilities 30 + Reasoning 30 (30+30 min)', '60', '180'],
    ['Tier-II Section-II', 'English Language 40 (English only) + General Awareness 20 (40+20 min)', '60', '180'],
    ['Tier-II Computer', 'Computer Knowledge (15 min) — qualifying only', '15', '45'],
    ['Tier-II Typing/Skill', 'LDC/JSA 35/30 wpm · DEO 8,000/15,000 key depressions/hour — qualifying only', '—', '—'],
  ],
  faqs: [
    ['What is the SSC CHSL Tier-I pattern?', '100 questions in four sections of 25: English Language, General Intelligence, Quantitative Aptitude and General Awareness, each with a 15-minute hard sectional timer (60 minutes total). Marking is +2 for correct and −0.50 for wrong, total 200 marks.'],
    ['Do Tier-I marks count in final merit?', 'No. Tier-I is shortlisting only. Final merit is Tier-II out of 360, with Computer Knowledge and Typing/Skill qualifying separately.'],
    ['Which shifts, papers and how many tests are available here?', 'Tier-I: 126 shifts (2025 cycle 50 + 2024 cycle 36 + 2023 cycle 40) as 1,183 tests (12 Nov 2025 Shift 1 not included). Tier-II: 5 previous-year papers including the 2025 cycle — as 78 tests, plus free typing practice. Total 1,261 tests, 205 free.'],
    ['Which SSC CHSL tests are free?', '205 tests are free: Tier-I latest and last-date full papers of the 2025, 2024 and 2023 cycles, their sectional tests and chapter Part 1 sets, the Tier-II 2024 full paper with its 5 sectional tests, 8 popular Tier-II chapter Part 1 sets, and the typing practice tool.'],
    ['What is the SSC CHSL Tier-II pattern?', '135 questions: Maths 30 + Reasoning 30 + English 40 + General Awareness 20 for merit 360 at +3/−1, plus Computer Knowledge 15 qualifying. Sectional timer 30/30/40/20/15. Every section must be qualified separately (UR 30%, OBC/EWS 25%, others 20%) and Typing/Skill is qualifying.'],
  ],
};
EXAM_LANDING_STATIC['hi/ssc-chsl'] = {
  ...EXAM_LANDING_STATIC['ssc-chsl'], lang: 'hi',
  crumb: 'SSC CHSL Tier-I + Tier-II',
  heading: 'SSC CHSL मॉक टेस्ट — Tier-I 126 शिफ्ट + Tier-II PYQ पेपर व टाइपिंग',
  mockLinks: [
    { href: '/mock-tests?exam=ssc-chsl', label: 'SSC CHSL Tier-I मुफ़्त फुल मॉक (29 व 30 नवंबर 2025 शिफ्ट)' },
    { href: '/mock-tests?exam=ssc-chsl', label: 'SSC CHSL Tier-I सेक्शनल व अध्यायवार टेस्ट' },
    { href: '/mock-tests?exam=ssc-chsl-tier2', label: 'SSC CHSL Tier-II PYQ पेपर (2024, 2023, 2022) — फुल, सेक्शनल व अध्यायवार टेस्ट' },
    { href: '/tools/ssc-chsl-typing-test', label: 'SSC CHSL Tier-II टाइपिंग / स्किल अभ्यास (मुफ़्त)' },
  ],
  guide: { href: '/hi/ssc-chsl', label: 'SSC CHSL Tier-I + Tier-II पैटर्न व सिलेबस' },
  answerKey: { href: '/tools/ssc-chsl-answer-key-calculator', label: 'SSC CHSL आंसर की स्कोर चेकर' },
  otherExam: { href: '/hi/ssc-gd', label: 'SSC GD कांस्टेबल' },
  patternTitle: 'SSC CHSL Tier-I + Tier-II परीक्षा पैटर्न',
  patternNote: 'Tier-I: 25-25 प्रश्नों के चार अनुभागों में 100 प्रश्न — English Language, सामान्य बुद्धिमत्ता, मात्रात्मक योग्यता और सामान्य जागरूकता — वर्तमान पैटर्न में हर अनुभाग का 15 मिनट का निश्चित सेक्शनल टाइमर (15+15+15+15 = 60 मिनट); +2 / −0.50, कुल 200 अंक। Tier-I केवल शॉर्टलिस्टिंग है; अंतिम मेरिट Tier-II में 360 में से तय होती है (गणित 30 + तर्कशक्ति 30 + English 40 + GA 20), Computer Knowledge (15 प्रश्न) और Typing/Skill अलग से अर्हक हैं। न्यूनतम अर्हक अंक: UR 30%, OBC/EWS 25%, अन्य 20%। English अनुभाग केवल English में होता है। यहाँ Tier-I की 86 शिफ्ट 808 टेस्ट के रूप में और Tier-II के 5 पिछले वर्ष के पेपर 78 टेस्ट के रूप में उपलब्ध हैं — कुल 1,261 टेस्ट, 205 मुफ़्त, मुफ़्त टाइपिंग अभ्यास सहित। Tier-II पैटर्न: 135 प्रश्न, गणित 30 + तर्कशक्ति 30 + English 40 + GA 20 से मेरिट 360 (+3/−1), Computer 15 अर्हक, सेक्शनल टाइमर 30/30/40/20/15, English अनुभाग केवल English। 12 नवंबर 2025 Shift 1 का Tier-I पेपर शामिल नहीं है। अभ्यास के लिए संकलित पिछले वर्ष के प्रश्न, SSC का आधिकारिक प्रकाशन नहीं।',
  patternRows: [
    ['अनुभाग 1 (15 मिनट)', 'English Language (केवल English)', '25', '50'],
    ['अनुभाग 2 (15 मिनट)', 'सामान्य बुद्धिमत्ता (तर्कशक्ति)', '25', '50'],
    ['अनुभाग 3 (15 मिनट)', 'मात्रात्मक योग्यता (गणित)', '25', '50'],
    ['अनुभाग 4 (15 मिनट)', 'सामान्य जागरूकता', '25', '50'],
    ['कुल (Tier-I)', '100 प्रश्न · 60 मिनट सेक्शनल टाइमर · +2 / −0.50 · केवल शॉर्टलिस्टिंग', '100', '200'],
    ['Tier-II Section-I', 'गणित 30 + तर्कशक्ति 30 (30+30 मिनट)', '60', '180'],
    ['Tier-II Section-II', 'English Language 40 (केवल English) + सामान्य जागरूकता 20 (40+20 मिनट)', '60', '180'],
    ['Tier-II Computer', 'Computer Knowledge (15 मिनट) — केवल अर्हक', '15', '45'],
    ['Tier-II टाइपिंग/स्किल', 'LDC/JSA 35/30 wpm · DEO 8,000/15,000 की-डिप्रेशन/घंटा — केवल अर्हक', '—', '—'],
  ],
  faqs: [
    ['SSC CHSL Tier-I का पैटर्न क्या है?', '25-25 प्रश्नों के चार अनुभागों में 100 प्रश्न: English Language, सामान्य बुद्धिमत्ता, मात्रात्मक योग्यता और सामान्य जागरूकता, हर अनुभाग का 15 मिनट का निश्चित सेक्शनल टाइमर (कुल 60 मिनट)। सही पर +2 और गलत पर −0.50 है, कुल 200 अंक।'],
    ['क्या Tier-I के अंक अंतिम मेरिट में जुड़ते हैं?', 'नहीं। Tier-I केवल शॉर्टलिस्टिंग है। अंतिम मेरिट Tier-II में 360 में से तय होती है, Computer Knowledge और Typing/Skill अलग से अर्हक हैं।'],
    ['यहाँ कौन-सी शिफ्ट और कितने टेस्ट उपलब्ध हैं?', 'Tier-I: 126 शिफ्ट (2025 चक्र 50 + 2024 चक्र 36 + 2023 चक्र 40), 1,183 टेस्ट। Tier-II: 5 पेपर, 78 टेस्ट, मुफ़्त टाइपिंग अभ्यास सहित। कुल 1,261 टेस्ट, 205 मुफ़्त।'],
    ['कौन-से SSC CHSL टेस्ट मुफ़्त हैं?', '205 टेस्ट मुफ़्त हैं: Tier-I के 2025, 2024 व 2023 चक्रों के नवीनतम/अंतिम तिथि फुल पेपर, उनके सेक्शनल टेस्ट व अध्याय Part 1 सेट, Tier-II 2024 फुल पेपर व उसके सेक्शनल टेस्ट, और मुफ़्त टाइपिंग अभ्यास।'],
  ],
};


// SSC Delhi Police Constable landing static mirror. 39 shifts of the
// 2025 cycle (some shifts not available, never claimed as all shifts),
// 100 Qs / 100 marks / 90 mins, +1/-0.25, GK & Current Affairs 50,
// Reasoning 25, Numerical Ability 15, Computer Fundamentals 10, no
// sectional timer, no language lock. 7,201 vacancies in 2025; next
// notice not announced. Previous-year questions compiled for
// practice; not an official SSC publication.
EXAM_LANDING_STATIC['ssc-delhi-police-constable'] = {
  board: 'ssc',
  crumb: 'SSC Delhi Police Constable',
  heading: 'SSC Delhi Police Constable Mock Tests — 39 Shifts of the 2025 Cycle',
  syllabusIds: [],
  mockLinks: [
    { href: '/mock-tests?exam=ssc-dp-constable', label: 'SSC Delhi Police Constable free tests (60 free)' },
    { href: '/mock-tests?exam=ssc-dp-constable', label: 'SSC Delhi Police Constable sectional & chapter-wise tests' },
    { href: '/tools/ssc-delhi-police-constable-answer-key-calculator', label: 'SSC Delhi Police Constable answer key checker' },
  ],
  guide: { href: '/ssc-delhi-police-constable', label: 'SSC Delhi Police Constable pattern & syllabus' },
  answerKey: { href: '/tools/ssc-delhi-police-constable-answer-key-calculator', label: 'SSC Delhi Police Constable answer key score checker' },
  otherExam: { href: '/ssc-gd', label: 'SSC GD Constable' },
  patternTitle: 'SSC Delhi Police Constable CBE Exam Pattern',
  patternNote: 'One computer-based exam: 100 questions for 100 marks in 90 minutes — Part-A General Knowledge & Current Affairs 50, Part-B Reasoning 25, Part-C Numerical Ability 15, Part-D Computer Fundamentals 10; +1 / −0.25. No sectional timer and no language lock: move between parts freely and switch Hindi/English anytime. Merit is the normalised CBE score out of 100 (category-wise and gender-wise); PE&MT and medical are qualifying. 39 shifts of the 2025 cycle (held 18 Dec 2025–6 Jan 2026) are available here as 383 tests (39 full + 165 sectional incl. 9 partial-shift + 179 chapter-wise across 30 chapters; 60 free). Some shifts are not available, so this is 39 shifts, not all shifts. The 2025 cycle had 7,201 vacancies; the next notice has not been announced. Previous-year questions compiled for practice, not an official SSC publication.',
  patternRows: [
    ['Part-A', 'General Knowledge & Current Affairs', '50', '50'],
    ['Part-B', 'Reasoning', '25', '25'],
    ['Part-C', 'Numerical Ability', '15', '15'],
    ['Part-D', 'Computer Fundamentals', '10', '10'],
    ['Total', '100 questions · 90 minutes · +1 / −0.25 · No sectional timer', '100', '100'],
  ],
  faqs: [
    ['What is the SSC Delhi Police Constable exam pattern?', '100 questions for 100 marks in 90 minutes: Part-A General Knowledge and Current Affairs 50, Part-B Reasoning 25, Part-C Numerical Ability 15 and Part-D Computer Fundamentals 10. Marking is +1 for correct and −0.25 for wrong. There is no sectional timer.'],
    ['Is there a sectional timer or a language lock?', 'Neither. You can move between the four parts freely within the 90 minutes and switch the paper between Hindi and English anytime.'],
    ['How many shifts and tests are available here?', '39 shifts of the 2025 cycle — 39 full papers, 165 sectional tests (including 9 partial-shift sectional tests) and 179 chapter-wise sets across 30 chapters: 383 tests in total. Some shifts are not available, so this is 39 shifts, not all shifts.'],
    ['Which Delhi Police Constable tests are free?', '60 tests are free: the 6 latest full papers (5–6 Jan 2026 shifts), their 24 sectional tests and chapter Part 1 sets. The remaining 323 tests unlock with Pass Pro.'],
    ['How many vacancies were there, and when is the next notice?', 'The 2025 cycle carried 7,201 vacancies. The next notice has not been announced, so no firm date is claimed here — check ssc.gov.in.'],
  ],
};
EXAM_LANDING_STATIC['hi/ssc-delhi-police-constable'] = {
  ...EXAM_LANDING_STATIC['ssc-delhi-police-constable'], lang: 'hi',
  crumb: 'SSC Delhi Police Constable',
  heading: 'SSC Delhi Police Constable मॉक टेस्ट — 2025 चक्र की 39 शिफ्ट',
  mockLinks: [
    { href: '/mock-tests?exam=ssc-dp-constable', label: 'SSC Delhi Police Constable मुफ़्त टेस्ट (60 मुफ़्त)' },
    { href: '/mock-tests?exam=ssc-dp-constable', label: 'SSC Delhi Police Constable सेक्शनल व अध्यायवार टेस्ट' },
    { href: '/tools/ssc-delhi-police-constable-answer-key-calculator', label: 'SSC Delhi Police Constable आंसर की चेकर' },
  ],
  guide: { href: '/hi/ssc-delhi-police-constable', label: 'SSC Delhi Police Constable पैटर्न व सिलेबस' },
  answerKey: { href: '/tools/ssc-delhi-police-constable-answer-key-calculator', label: 'SSC Delhi Police Constable आंसर की स्कोर चेकर' },
  otherExam: { href: '/hi/ssc-gd', label: 'SSC GD कांस्टेबल' },
  patternTitle: 'SSC Delhi Police Constable CBE परीक्षा पैटर्न',
  patternNote: 'एक कंप्यूटर आधारित परीक्षा: 90 मिनट में 100 अंकों के 100 प्रश्न — Part-A सामान्य ज्ञान व समसामयिक घटनाएँ 50, Part-B तर्कशक्ति 25, Part-C संख्यात्मक योग्यता 15, Part-D कंप्यूटर मूलभूत 10; +1 / −0.25। कोई सेक्शनल टाइमर नहीं और कोई भाषा लॉक नहीं: भागों के बीच स्वतंत्र रूप से जाएँ और हिंदी/English कभी भी बदलें। मेरिट 100 में से सामान्यीकृत CBE स्कोर से (श्रेणी-वार व लिंग-वार) तय होती है; PE&MT और चिकित्सा परीक्षा केवल अर्हक हैं। यहाँ 2025 चक्र (18 दिसंबर 2025–6 जनवरी 2026 में आयोजित) की 39 शिफ्ट 383 टेस्ट के रूप में उपलब्ध हैं (39 फुल + 165 सेक्शनल, 9 आंशिक-शिफ्ट सहित + 30 अध्यायों के 179 अध्यायवार; 60 मुफ़्त)। कुछ शिफ्ट उपलब्ध नहीं हैं, इसलिए यह 39 शिफ्ट हैं, सभी शिफ्ट नहीं। 2025 चक्र में 7,201 रिक्तियाँ थीं; अगला नोटिस घोषित नहीं हुआ है। अभ्यास के लिए संकलित पिछले वर्ष के प्रश्न, SSC का आधिकारिक प्रकाशन नहीं।',
  patternRows: [
    ['Part-A', 'सामान्य ज्ञान व समसामयिक घटनाएँ', '50', '50'],
    ['Part-B', 'तर्कशक्ति', '25', '25'],
    ['Part-C', 'संख्यात्मक योग्यता', '15', '15'],
    ['Part-D', 'कंप्यूटर मूलभूत', '10', '10'],
    ['कुल', '100 प्रश्न · 90 मिनट · +1 / −0.25 · कोई सेक्शनल टाइमर नहीं', '100', '100'],
  ],
  faqs: [
    ['SSC Delhi Police Constable का परीक्षा पैटर्न क्या है?', '90 मिनट में 100 अंकों के 100 प्रश्न: Part-A सामान्य ज्ञान व समसामयिक घटनाएँ 50, Part-B तर्कशक्ति 25, Part-C संख्यात्मक योग्यता 15 और Part-D कंप्यूटर मूलभूत 10। सही उत्तर पर +1 और गलत पर −0.25 है। कोई सेक्शनल टाइमर नहीं है।'],
    ['क्या सेक्शनल टाइमर या भाषा लॉक है?', 'दोनों नहीं। आप 90 मिनट के भीतर चारों भागों के बीच स्वतंत्र रूप से जा सकते हैं और पेपर कभी भी हिंदी व English के बीच बदल सकते हैं।'],
    ['यहाँ कितनी शिफ्ट और कितने टेस्ट उपलब्ध हैं?', '2025 चक्र की 39 शिफ्ट — 39 फुल पेपर, 165 सेक्शनल टेस्ट (9 आंशिक-शिफ्ट सेक्शनल टेस्ट सहित) और 30 अध्यायों के 179 अध्यायवार सेट: कुल 383 टेस्ट। कुछ शिफ्ट उपलब्ध नहीं हैं, इसलिए यह 39 शिफ्ट हैं, सभी शिफ्ट नहीं।'],
    ['कौन-से Delhi Police Constable टेस्ट मुफ़्त हैं?', '60 टेस्ट मुफ़्त हैं: 6 नवीनतम फुल पेपर (5–6 जनवरी 2026 की शिफ्ट), उनके 24 सेक्शनल टेस्ट व अध्याय Part 1 सेट। शेष 323 टेस्ट Pass Pro से खुलते हैं।'],
    ['कितनी रिक्तियाँ थीं और अगला नोटिस कब आएगा?', '2025 चक्र में 7,201 रिक्तियाँ थीं। अगला नोटिस अभी घोषित नहीं हुआ है, इसलिए यहाँ कोई निश्चित तिथि नहीं बताई गई है — ssc.gov.in देखें।'],
  ],
};

// SSC Selection Post landing static mirror. Phase-13 (2025): 20 papers
// (Matriculation 7, Higher Secondary 7, Graduation 6; 30 Jul Graduation
// paper not available, never claimed as all shifts), 100 Qs / 200 marks /
// 60 mins, +2/-0.50, General Intelligence 25, General Awareness 25,
// Quantitative Aptitude 25, English Language 25 with Part-D English-only
// lock. Phase-13 had a single timer; the 15+15+15+15 sectional timer is
// the current pattern from Phase-14, applied to these papers and stated
// plainly. 2,423 tentative vacancies in Phase-13; Phase-15 not
// announced. Previous-year questions compiled for practice; not an
// official SSC publication.
EXAM_LANDING_STATIC['ssc-selection-post'] = {
  board: 'ssc',
  crumb: 'SSC Selection Post',
  heading: 'SSC Selection Post Mock Tests — 20 Phase-13 Papers, Matriculation, Higher Secondary & Graduation',
  syllabusIds: [],
  mockLinks: [
    { href: '/mock-tests?exam=ssc-selection-post-matric', label: 'SSC Selection Post Matriculation tests (70 tests)' },
    { href: '/mock-tests?exam=ssc-selection-post-hs', label: 'SSC Selection Post Higher Secondary tests (70 tests)' },
    { href: '/mock-tests?exam=ssc-selection-post-grad', label: 'SSC Selection Post Graduation tests (61 tests)' },
    { href: '/tools/ssc-selection-post-answer-key-calculator', label: 'SSC Selection Post answer key checker' },
  ],
  guide: { href: '/ssc-selection-post', label: 'SSC Selection Post pattern & syllabus' },
  answerKey: { href: '/tools/ssc-selection-post-answer-key-calculator', label: 'SSC Selection Post answer key score checker' },
  otherExam: { href: '/ssc-gd', label: 'SSC GD Constable' },
  patternTitle: 'SSC Selection Post CBE Exam Pattern',
  patternNote: 'One computer-based exam: 100 questions for 200 marks in 60 minutes — Part-A General Intelligence 25, Part-B General Awareness 25, Part-C Quantitative Aptitude 25, Part-D English Language 25 (English only); +2 / −0.50. The level depends on the post: Matriculation (10th), Higher Secondary (10+2) or Graduation & above, each with its own paper, kept separate here. Phase-13 (2025) had a single 60-minute timer; from Phase-14 the exam uses a 15+15+15+15 sectional timer, so these Phase-13 papers are practised here with the current sectional timer and Submit Section. Merit is the normalised CBE score, post-wise. 20 Phase-13 papers held 24–31 July 2025 (Matriculation 7, Higher Secondary 7, Graduation 6) are available here as 201 tests (20 full + 80 sectional + 101 chapter-wise across 46 level-wise chapters; 61 free). The 30 July 2025 Graduation paper is not available, so this is 20 papers, not all shifts. Phase-13 had 2,423 tentative vacancies; Phase-15 has not been announced. Previous-year questions compiled for practice, not an official SSC publication.',
  patternRows: [
    ['Part-A', 'General Intelligence', '25', '50'],
    ['Part-B', 'General Awareness', '25', '50'],
    ['Part-C', 'Quantitative Aptitude (Basic Arithmetic Skill)', '25', '50'],
    ['Part-D', 'English Language (Basic Knowledge) — English only', '25', '50'],
    ['Total', '100 questions · 60 minutes · +2 / −0.50 · 15+15+15+15 sectional timer (current pattern)', '100', '200'],
  ],
  faqs: [
    ['What is the SSC Selection Post exam pattern?', '100 questions for 200 marks in 60 minutes: Part-A General Intelligence 25, Part-B General Awareness 25, Part-C Quantitative Aptitude 25 and Part-D English Language 25. Marking is +2 for correct and −0.50 for wrong. The level — Matriculation, Higher Secondary or Graduation — depends on the post.'],
    ['Is there a sectional timer? Phase-13 had a single timer, right?', 'Phase-13 (2025) had a single 60-minute timer. From Phase-14 the exam uses a 15+15+15+15 sectional timer. These Phase-13 papers are practised here with the current sectional timer and Submit Section so preparation matches the present pattern.'],
    ['Is Part-D English only?', 'Yes. Part-D English Language stays in English only, like the real exam. Parts A–C can be switched between Hindi and English anytime.'],
    ['How many papers and tests are available here?', '20 Phase-13 papers — Matriculation 7, Higher Secondary 7 and Graduation 6 — as 20 full papers, 80 sectional tests and 101 chapter-wise sets across 46 level-wise chapters: 201 tests in total. The 30 July 2025 Graduation paper is not available, so this is 20 papers, not all shifts.'],
    ['Which Selection Post tests are free?', '61 tests are free: the latest (31 July 2025) full paper at each level, their 12 sectional tests and chapter Part 1 sets. The remaining 140 tests unlock with Pass Pro.'],
    ['How many vacancies were there, and when is Phase-15?', 'Phase-13 carried 2,423 tentative vacancies. Phase-15 has not been announced, so no firm date is claimed here — check ssc.gov.in.'],
  ],
};
EXAM_LANDING_STATIC['hi/ssc-selection-post'] = {
  ...EXAM_LANDING_STATIC['ssc-selection-post'], lang: 'hi',
  crumb: 'SSC Selection Post',
  heading: 'SSC Selection Post मॉक टेस्ट — Phase-13 के 20 पेपर, मैट्रिकुलेशन, हायर सेकेंडरी व ग्रेजुएशन',
  mockLinks: [
    { href: '/mock-tests?exam=ssc-selection-post-matric', label: 'SSC Selection Post मैट्रिकुलेशन टेस्ट (70 टेस्ट)' },
    { href: '/mock-tests?exam=ssc-selection-post-hs', label: 'SSC Selection Post हायर सेकेंडरी टेस्ट (70 टेस्ट)' },
    { href: '/mock-tests?exam=ssc-selection-post-grad', label: 'SSC Selection Post ग्रेजुएशन टेस्ट (61 टेस्ट)' },
    { href: '/tools/ssc-selection-post-answer-key-calculator', label: 'SSC Selection Post आंसर की चेकर' },
  ],
  guide: { href: '/hi/ssc-selection-post', label: 'SSC Selection Post पैटर्न व सिलेबस' },
  answerKey: { href: '/tools/ssc-selection-post-answer-key-calculator', label: 'SSC Selection Post आंसर की स्कोर चेकर' },
  otherExam: { href: '/hi/ssc-gd', label: 'SSC GD कांस्टेबल' },
  patternTitle: 'SSC Selection Post CBE परीक्षा पैटर्न',
  patternNote: 'एक कंप्यूटर आधारित परीक्षा: 60 मिनट में 200 अंकों के 100 प्रश्न — Part-A सामान्य बुद्धिमत्ता 25, Part-B सामान्य जागरूकता 25, Part-C मात्रात्मक योग्यता 25, Part-D English Language 25 (केवल English); +2 / −0.50। स्तर पद पर निर्भर करता है: मैट्रिकुलेशन (10वीं), हायर सेकेंडरी (10+2) या ग्रेजुएशन व उससे ऊपर, हर स्तर का अपना पेपर, यहाँ अलग-अलग रखा गया है। Phase-13 (2025) में एक ही 60 मिनट का टाइमर था; Phase-14 से परीक्षा में 15+15+15+15 सेक्शनल टाइमर चलता है, इसलिए ये Phase-13 पेपर यहाँ वर्तमान सेक्शनल टाइमर और Submit Section के साथ हल होते हैं। मेरिट सामान्यीकृत CBE स्कोर से, पद-वार तय होती है। यहाँ 24–31 जुलाई 2025 में आयोजित Phase-13 के 20 पेपर (मैट्रिकुलेशन 7, हायर सेकेंडरी 7, ग्रेजुएशन 6) 201 टेस्ट के रूप में उपलब्ध हैं (20 फुल + 80 सेक्शनल + 46 स्तर-वार अध्यायों के 101 अध्यायवार; 61 मुफ़्त)। 30 जुलाई 2025 का ग्रेजुएशन पेपर उपलब्ध नहीं है, इसलिए यह 20 पेपर हैं, सभी शिफ्ट नहीं। Phase-13 में 2,423 संभावित रिक्तियाँ थीं; Phase-15 घोषित नहीं हुआ है। अभ्यास के लिए संकलित पिछले वर्ष के प्रश्न, SSC का आधिकारिक प्रकाशन नहीं।',
  patternRows: [
    ['Part-A', 'सामान्य बुद्धिमत्ता', '25', '50'],
    ['Part-B', 'सामान्य जागरूकता', '25', '50'],
    ['Part-C', 'मात्रात्मक योग्यता (मूल अंकगणित कौशल)', '25', '50'],
    ['Part-D', 'English Language (मूल ज्ञान) — केवल English', '25', '50'],
    ['कुल', '100 प्रश्न · 60 मिनट · +2 / −0.50 · 15+15+15+15 सेक्शनल टाइमर (वर्तमान पैटर्न)', '100', '200'],
  ],
  faqs: [
    ['SSC Selection Post का परीक्षा पैटर्न क्या है?', '60 मिनट में 200 अंकों के 100 प्रश्न: Part-A सामान्य बुद्धिमत्ता 25, Part-B सामान्य जागरूकता 25, Part-C मात्रात्मक योग्यता 25 और Part-D English Language 25। सही उत्तर पर +2 और गलत पर −0.50 है। स्तर — मैट्रिकुलेशन, हायर सेकेंडरी या ग्रेजुएशन — पद पर निर्भर करता है।'],
    ['क्या सेक्शनल टाइमर है? Phase-13 में तो एक ही टाइमर था?', 'Phase-13 (2025) में एक ही 60 मिनट का टाइमर था। Phase-14 से परीक्षा में 15+15+15+15 सेक्शनल टाइमर चलता है। ये Phase-13 पेपर यहाँ वर्तमान सेक्शनल टाइमर और Submit Section के साथ हल होते हैं ताकि तैयारी वर्तमान पैटर्न जैसी हो।'],
    ['क्या Part-D केवल English में होता है?', 'हाँ। Part-D English Language असली परीक्षा की तरह केवल English में रहता है। Part A–C कभी भी हिंदी व English के बीच बदले जा सकते हैं।'],
    ['यहाँ कितने पेपर और कितने टेस्ट उपलब्ध हैं?', 'Phase-13 के 20 पेपर — मैट्रिकुलेशन 7, हायर सेकेंडरी 7 और ग्रेजुएशन 6 — 20 फुल पेपर, 80 सेक्शनल टेस्ट और 46 स्तर-वार अध्यायों के 101 अध्यायवार सेट के रूप में: कुल 201 टेस्ट। 30 जुलाई 2025 का ग्रेजुएशन पेपर उपलब्ध नहीं है, इसलिए यह 20 पेपर हैं, सभी शिफ्ट नहीं।'],
    ['कौन-से Selection Post टेस्ट मुफ़्त हैं?', '61 टेस्ट मुफ़्त हैं: हर स्तर पर नवीनतम (31 जुलाई 2025) फुल पेपर, उनके 12 सेक्शनल टेस्ट व अध्याय Part 1 सेट। शेष 140 टेस्ट Pass Pro से खुलते हैं।'],
    ['कितनी रिक्तियाँ थीं और Phase-15 कब आएगा?', 'Phase-13 में 2,423 संभावित रिक्तियाँ थीं। Phase-15 अभी घोषित नहीं हुआ है, इसलिए यहाँ कोई निश्चित तिथि नहीं बताई गई है — ssc.gov.in देखें।'],
  ],
};

// SSC Stenographer Grade C & D landing static mirror. 2025: 9 shifts
// (6, 7, 8 Aug 2025 x 3; 11 Aug 2025 shifts not available, never claimed
// as all shifts) + 2024: 6 shifts (10, 11 Dec 2024 x 3) = 15 papers,
// 200 Qs / 200 marks / 120 mins, +1/-0.25, Reasoning 50, General
// Awareness 50, English 100 with Part-C English-only lock, 30+30+60
// sectional timer. Merit is the CBE score grade-wise; dictation skill
// test qualifying only (Grade C 100 wpm, Grade D 80 wpm). 2026 cycle:
// CBE held Sep 2026, result and skill-test schedule awaited, next cycle
// not announced. Previous-year questions compiled for practice; not an
// official SSC publication.
EXAM_LANDING_STATIC['ssc-stenographer'] = {
  board: 'ssc',
  crumb: 'SSC Stenographer Grade C & D',
  heading: 'SSC Stenographer Grade C & D Mock Tests — 15 Papers (2025 + 2024), 187 Tests + Free Dictation Skill Tool',
  syllabusIds: [],
  mockLinks: [
    { href: '/mock-tests?exam=ssc-stenographer', label: 'SSC Stenographer tests (187 tests)' },
    { href: '/tools/ssc-stenographer-skill-test', label: 'SSC Stenographer dictation skill tool (free)' },
    { href: '/tools/ssc-stenographer-answer-key-calculator', label: 'SSC Stenographer answer key checker' },
  ],
  guide: { href: '/ssc-stenographer', label: 'SSC Stenographer pattern & syllabus' },
  answerKey: { href: '/tools/ssc-stenographer-answer-key-calculator', label: 'SSC Stenographer answer key score checker' },
  otherExam: { href: '/ssc-selection-post', label: 'SSC Selection Post' },
  patternTitle: 'SSC Stenographer Grade C & D CBE Exam Pattern',
  patternNote: 'One computer-based exam: 200 questions for 200 marks in 120 minutes — Part-A General Intelligence & Reasoning 50, Part-B General Awareness 50, Part-C English Language & Comprehension 100 (English only, half the paper); +1 / -0.25 with a 30+30+60 sectional timer and Submit Section. Merit is the CBE score, grade-wise. The dictation skill test is qualifying only but failing it ends candidature: 10-minute dictation at Grade C 100 wpm or Grade D 80 wpm in English or Hindi, then transcription (Grade C English 40 mins / Hindi 55 mins; Grade D English 50 mins / Hindi 65 mins; Hindi transcription in Mangal font). 15 papers held 6, 7, 8 August 2025 (9 shifts) and 10, 11 December 2024 (6 shifts) are available here as 187 tests (15 full + 45 sectional + 127 chapter-wise; 37 free) plus a free dictation + transcription skill tool. The 11 August 2025 shifts are not available, so this is 15 papers, not all shifts. In the 2026 cycle the CBE was held in September 2026 and the result and skill-test schedule are awaited; the next cycle has not been announced. Previous-year questions compiled for practice, not an official SSC publication.',
  patternRows: [
    ['Part-A', 'General Intelligence & Reasoning', '50', '50'],
    ['Part-B', 'General Awareness', '50', '50'],
    ['Part-C', 'English Language & Comprehension — English only', '100', '100'],
    ['Total', '200 questions · 120 minutes · +1 / -0.25 · 30+30+60 sectional timer · Skill test qualifying (Grade C 100 wpm / Grade D 80 wpm)', '200', '200'],
  ],
  faqs: [
    ['What is the SSC Stenographer exam pattern?', '200 questions for 200 marks in 120 minutes: Part-A General Intelligence & Reasoning 50, Part-B General Awareness 50 and Part-C English Language & Comprehension 100. Marking is +1 for correct and -0.25 for wrong, with a 30+30+60 sectional timer.'],
    ['Is Part-C English only?', 'Yes. Part-C English Language & Comprehension stays in English only, like the real exam, and it alone is half the paper (100 of 200 marks). Parts A-B can be switched between Hindi and English anytime.'],
    ['Is the skill test part of merit?', 'No. Merit is the CBE score, grade-wise. The dictation skill test is qualifying only — Grade C 100 wpm, Grade D 80 wpm, in English or Hindi — but failing it ends candidature, so practise it with the free dictation skill tool here.'],
    ['How many papers and tests are available here?', '15 papers — 2025: 9 shifts (6, 7, 8 August) and 2024: 6 shifts (10, 11 December) — as 15 full papers, 45 sectional tests and 127 chapter-wise sets: 187 tests in total, plus the free dictation skill tool. The 11 August 2025 shifts are not available, so this is 15 papers, not all shifts.'],
    ['Which Stenographer tests are free?', '37 tests are free: the 6 latest 2025 full papers, their 18 sectional tests and chapter Part 1 sets. The dictation skill tool is fully free. The remaining 150 tests unlock with Pass Pro.'],
    ['What is the 2026 cycle status?', 'The 2026 CBE was held in September 2026; the result and skill-test schedule are awaited and the next cycle has not been announced, so no firm date is claimed here — check ssc.gov.in.'],
  ],
};
EXAM_LANDING_STATIC['hi/ssc-stenographer'] = {
  ...EXAM_LANDING_STATIC['ssc-stenographer'], lang: 'hi',
  crumb: 'SSC Stenographer Grade C व D',
  heading: 'SSC Stenographer Grade C व D मॉक टेस्ट — 15 पेपर (2025 + 2024), 187 टेस्ट + मुफ़्त डिक्टेशन स्किल टूल',
  mockLinks: [
    { href: '/mock-tests?exam=ssc-stenographer', label: 'SSC Stenographer टेस्ट (187 टेस्ट)' },
    { href: '/tools/ssc-stenographer-skill-test', label: 'SSC Stenographer डिक्टेशन स्किल टूल (मुफ़्त)' },
    { href: '/tools/ssc-stenographer-answer-key-calculator', label: 'SSC Stenographer आंसर की चेकर' },
  ],
  guide: { href: '/hi/ssc-stenographer', label: 'SSC Stenographer पैटर्न व सिलेबस' },
  answerKey: { href: '/tools/ssc-stenographer-answer-key-calculator', label: 'SSC Stenographer आंसर की स्कोर चेकर' },
  otherExam: { href: '/hi/ssc-selection-post', label: 'SSC Selection Post' },
  patternTitle: 'SSC Stenographer Grade C व D CBE परीक्षा पैटर्न',
  patternNote: 'एक कंप्यूटर आधारित परीक्षा: 120 मिनट में 200 अंकों के 200 प्रश्न — Part-A सामान्य बुद्धिमत्ता व तर्कशक्ति 50, Part-B सामान्य जागरूकता 50, Part-C English Language & Comprehension 100 (केवल English, आधा पेपर); +1 / -0.25, 30+30+60 सेक्शनल टाइमर और Submit Section के साथ। मेरिट CBE स्कोर से, ग्रेड-वार तय होती है। डिक्टेशन स्किल टेस्ट केवल क्वालिफाइंग है लेकिन उसमें असफल होने पर उम्मीदवारी समाप्त हो जाती है: English या हिंदी में 10 मिनट का डिक्टेशन Grade C 100 wpm या Grade D 80 wpm पर, फिर ट्रांसक्रिप्शन (Grade C English 40 मिनट / हिंदी 55 मिनट; Grade D English 50 मिनट / हिंदी 65 मिनट; हिंदी ट्रांसक्रिप्शन Mangal फ़ॉन्ट में)। यहाँ 6, 7, 8 अगस्त 2025 (9 शिफ्ट) और 10, 11 दिसंबर 2024 (6 शिफ्ट) के 15 पेपर 187 टेस्ट के रूप में उपलब्ध हैं (15 फुल + 45 सेक्शनल + 127 अध्यायवार; 37 मुफ़्त) और मुफ़्त डिक्टेशन + ट्रांसक्रिप्शन स्किल टूल भी है। 11 अगस्त 2025 की शिफ्ट उपलब्ध नहीं हैं, इसलिए यह 15 पेपर हैं, सभी शिफ्ट नहीं। 2026 चक्र में CBE सितंबर 2026 में हुआ और परिणाम व स्किल टेस्ट कार्यक्रम की प्रतीक्षा है; अगला चक्र घोषित नहीं हुआ है। अभ्यास के लिए संकलित पिछले वर्ष के प्रश्न, SSC का आधिकारिक प्रकाशन नहीं।',
  patternRows: [
    ['Part-A', 'सामान्य बुद्धिमत्ता व तर्कशक्ति', '50', '50'],
    ['Part-B', 'सामान्य जागरूकता', '50', '50'],
    ['Part-C', 'English Language & Comprehension — केवल English', '100', '100'],
    ['कुल', '200 प्रश्न · 120 मिनट · +1 / -0.25 · 30+30+60 सेक्शनल टाइमर · स्किल टेस्ट क्वालिफाइंग (Grade C 100 wpm / Grade D 80 wpm)', '200', '200'],
  ],
  faqs: [
    ['SSC Stenographer का परीक्षा पैटर्न क्या है?', '120 मिनट में 200 अंकों के 200 प्रश्न: Part-A सामान्य बुद्धिमत्ता व तर्कशक्ति 50, Part-B सामान्य जागरूकता 50 और Part-C English Language & Comprehension 100। सही उत्तर पर +1 और गलत पर -0.25 है, 30+30+60 सेक्शनल टाइमर के साथ।'],
    ['क्या Part-C केवल English में होता है?', 'हाँ। Part-C English Language & Comprehension असली परीक्षा की तरह केवल English में रहता है और यही आधा पेपर है (200 में से 100 अंक)। Part A-B कभी भी हिंदी व English के बीच बदले जा सकते हैं।'],
    ['क्या स्किल टेस्ट मेरिट में जुड़ता है?', 'नहीं। मेरिट CBE स्कोर से, ग्रेड-वार तय होती है। डिक्टेशन स्किल टेस्ट केवल क्वालिफाइंग है — Grade C 100 wpm, Grade D 80 wpm, English या हिंदी में — लेकिन उसमें असफल होने पर उम्मीदवारी समाप्त हो जाती है, इसलिए यहाँ मुफ़्त डिक्टेशन स्किल टूल से अभ्यास करें।'],
    ['यहाँ कितने पेपर और कितने टेस्ट उपलब्ध हैं?', '15 पेपर — 2025: 9 शिफ्ट (6, 7, 8 अगस्त) और 2024: 6 शिफ्ट (10, 11 दिसंबर) — 15 फुल पेपर, 45 सेक्शनल टेस्ट और 127 अध्यायवार सेट के रूप में: कुल 187 टेस्ट, मुफ़्त डिक्टेशन स्किल टूल के साथ। 11 अगस्त 2025 की शिफ्ट उपलब्ध नहीं हैं, इसलिए यह 15 पेपर हैं, सभी शिफ्ट नहीं।'],
    ['कौन-से Stenographer टेस्ट मुफ़्त हैं?', '37 टेस्ट मुफ़्त हैं: 2025 के 6 नवीनतम फुल पेपर, उनके 18 सेक्शनल टेस्ट व अध्याय Part 1 सेट। डिक्टेशन स्किल टूल पूरी तरह मुफ़्त है। शेष 150 टेस्ट Pass Pro से खुलते हैं।'],
    ['2026 चक्र की स्थिति क्या है?', '2026 का CBE सितंबर 2026 में हुआ; परिणाम व स्किल टेस्ट कार्यक्रम की प्रतीक्षा है और अगला चक्र घोषित नहीं हुआ है, इसलिए यहाँ कोई निश्चित तिथि नहीं बताई गई है — ssc.gov.in देखें।'],
  ],
};

EXAM_LANDING_STATIC['ssc-je'] = {
  board: 'ssc',
  crumb: 'SSC JE (Civil, Electrical & Mechanical)',
  heading: 'SSC JE Civil, Electrical & Mechanical Mock Tests — Paper-I 25 Shifts + Paper-II 2024 & 2023, 411 Tests',
  syllabusIds: [],
  mockLinks: [
    { href: '/mock-tests?exam=ssc-je', label: 'SSC JE Civil, Electrical & Mechanical tests (411 tests)' },
    { href: '/tools/ssc-je-answer-key-calculator', label: 'SSC JE answer key checker' },
  ],
  guide: { href: '/ssc-je', label: 'SSC JE pattern & syllabus' },
  answerKey: { href: '/tools/ssc-je-answer-key-calculator', label: 'SSC JE answer key score checker' },
  otherExam: { href: '/ssc-stenographer', label: 'SSC Stenographer' },
  patternTitle: 'SSC JE Exam Pattern — Paper-I Qualifying, Paper-II Merit',
  patternNote: 'Paper-I: 200 questions for 200 marks in 120 minutes — Reasoning 50, General Awareness 50, Branch Technical 100; +1 / -0.25, single timer, qualifying only. Paper-II: 100 branch technical questions for 300 marks in 120 minutes; +3 / -1, alone decides final merit. All three branches live here: Civil Paper-I 12 shifts + Electrical Paper-I 7 shifts + Mechanical Paper-I 6 shifts (2024, 2023, 2022) + Paper-II 2024 and 2023 all branches = 31 papers as 411 tests (31 full + 75 sectional + 305 chapter-wise; 83 free). Paper-II 2025 is not included (no free PDF found). SSC JE is separate from RRB JE. Previous-year questions compiled for practice, not an official SSC publication.',
  patternRows: [
    ['Paper-I', 'General Intelligence & Reasoning', '50', '50'],
    ['Paper-I', 'General Awareness', '50', '50'],
    ['Paper-I', 'Civil / Electrical Engineering (Technical) — qualifying', '100', '100'],
    ['Paper-II', 'Civil / Electrical Engineering (Technical) only — merit', '100', '300'],
    ['Total', 'Paper-I qualifying + Paper-II merit (/300)', '300', '200 + 300'],
  ],
  faqs: [
    ['What is the SSC JE exam pattern?', 'Paper-I: 200 questions, 200 marks, 120 minutes, +1 / -0.25, qualifying only. Paper-II: 100 technical questions, 300 marks, +3 / -1, alone decides merit.'],
    ['How many Civil, Electrical and Mechanical papers and tests are available here?', '31 papers — Civil Paper-I 12 shifts, Electrical Paper-I 7 shifts, Mechanical Paper-I 6 shifts (2024, 2023, 2022) and Paper-II 2024 + 2023 for all three branches — as 411 tests. Paper-II 2025 is not included yet.'],
    ['Which SSC JE tests are free?', '83 tests are free: 2024 Paper-I full and sectional tests and 2024 Paper-II full papers for all three branches, plus Civil, Electrical and Mechanical Technical chapter Part 1 sets.'],
    ['Is the Mechanical branch available?', 'Yes — Mechanical Paper-I 6 shifts plus Paper-II 2024 and 2023 are live.'],
  ],
};
EXAM_LANDING_STATIC['hi/ssc-je'] = {
  ...EXAM_LANDING_STATIC['ssc-je'], lang: 'hi',
  crumb: 'SSC JE (Civil, Electrical & Mechanical)',
  heading: 'SSC JE Civil, Electrical व Mechanical मॉक टेस्ट — Paper-I 25 शिफ्ट + Paper-II 2024 व 2023, 411 टेस्ट',
  mockLinks: [
    { href: '/mock-tests?exam=ssc-je', label: 'SSC JE Civil, Electrical व Mechanical टेस्ट (411 टेस्ट)' },
    { href: '/tools/ssc-je-answer-key-calculator', label: 'SSC JE आंसर की चेकर' },
  ],
  guide: { href: '/hi/ssc-je', label: 'SSC JE पैटर्न व सिलेबस' },
  answerKey: { href: '/tools/ssc-je-answer-key-calculator', label: 'SSC JE आंसर की स्कोर चेकर' },
  otherExam: { href: '/hi/ssc-stenographer', label: 'SSC Stenographer' },
  patternTitle: 'SSC JE परीक्षा पैटर्न — Paper-I अर्हक, Paper-II मेरिट',
  patternNote: 'Paper-I: 120 मिनट में 200 अंकों के 200 प्रश्न — तर्कशक्ति 50, सामान्य जागरूकता 50, शाखा Technical 100; +1 / -0.25, एक टाइमर, केवल अर्हक। Paper-II: 120 मिनट में 300 अंकों के 100 शाखा तकनीकी प्रश्न; +3 / -1, यही अंतिम मेरिट तय करता है। यहाँ तीनों शाखाएँ लाइव हैं: Civil Paper-I 12 शिफ्ट + Electrical Paper-I 7 शिफ्ट + Mechanical Paper-I 6 शिफ्ट (2024, 2023, 2022) + तीनों शाखाओं के Paper-II 2024 व 2023 = 31 पेपर, 411 टेस्ट (31 फुल + 75 सेक्शनल + 305 अध्यायवार; 83 मुफ़्त)। Paper-II 2025 शामिल नहीं है (मुफ़्त PDF नहीं मिला)। SSC JE, RRB JE से अलग है। अभ्यास के लिए संकलित पिछले वर्ष के प्रश्न, SSC का आधिकारिक प्रकाशन नहीं।',
  patternRows: [
    ['Paper-I', 'सामान्य बुद्धिमत्ता व तर्कशक्ति', '50', '50'],
    ['Paper-I', 'सामान्य जागरूकता', '50', '50'],
    ['Paper-I', 'Civil / Electrical / Mechanical Engineering (Technical) — अर्हक', '100', '100'],
    ['Paper-II', 'केवल Civil / Electrical / Mechanical Engineering (Technical) — मेरिट', '100', '300'],
    ['कुल', 'Paper-I अर्हक + Paper-II मेरिट (/300)', '300', '200 + 300'],
  ],
  faqs: [
    ['SSC JE का परीक्षा पैटर्न क्या है?', 'Paper-I: 200 प्रश्न, 200 अंक, 120 मिनट, +1 / -0.25, केवल अर्हक। Paper-II: 100 तकनीकी प्रश्न, 300 अंक, +3 / -1, यही मेरिट तय करता है।'],
    ['यहाँ कितने Civil, Electrical व Mechanical पेपर और टेस्ट उपलब्ध हैं?', '31 पेपर — Civil Paper-I 12 शिफ्ट, Electrical Paper-I 7 शिफ्ट, Mechanical Paper-I 6 शिफ्ट (2024, 2023, 2022) और तीनों शाखाओं के Paper-II 2024 + 2023 — कुल 411 टेस्ट। Paper-II 2025 अभी शामिल नहीं है।'],
    ['कौन-से SSC JE टेस्ट मुफ़्त हैं?', '83 टेस्ट मुफ़्त हैं: तीनों शाखाओं के 2024 Paper-I फुल व सेक्शनल टेस्ट, 2024 Paper-II फुल पेपर और Civil, Electrical व Mechanical Technical अध्याय Part 1 सेट।'],
    ['क्या Mechanical शाखा उपलब्ध है?', 'हाँ — Mechanical Paper-I 6 शिफ्ट तथा Paper-II 2024 व 2023 लाइव हैं।'],
  ],
};

EXAM_LANDING_STATIC['ssc-si-delhi-police-capf'] = {
  board: 'ssc',
  crumb: 'SSC SI Delhi Police & CAPF',
  heading: 'SSC SI Delhi Police & CAPF Mock Tests — Paper-I 20 Shifts + Paper-II, 294 Tests',
  syllabusIds: [],
  mockLinks: [
    { href: '/mock-tests?exam=ssc-si-dp-capf', label: 'SSC SI Delhi Police & CAPF tests (294 tests)' },
    { href: '/tools/ssc-cpo-si-answer-key-calculator', label: 'SSC SI answer key checker (2026 pattern)' },
  ],
  guide: { href: '/ssc-si-delhi-police-capf', label: 'SSC SI pattern & syllabus' },
  answerKey: { href: '/tools/ssc-cpo-si-answer-key-calculator', label: 'SSC SI answer key score checker' },
  otherExam: { href: '/ssc-delhi-police-constable', label: 'SSC Delhi Police Constable' },
  patternTitle: 'SSC SI Exam Pattern — Papers Here vs 2026 New Pattern',
  patternNote: 'Papers here were held on the earlier pattern: Paper-I 200 questions for 200 marks in 120 minutes — Reasoning 50, General Awareness 50, Quantitative Aptitude 50, English 50 (English only); +1 / -0.25, single timer. Paper-II English 200 questions / 200 marks. Coverage: Paper-I 20 shifts (2025: 2 genuine 9 Dec shifts, 2024: 9, 2023: 9; 2025 Similar Papers rejected) + Paper-II 2023 and 2024 cycle papers = 22 papers as 294 tests (22 full + 88 sectional + 184 chapter-wise; 38 free). 2026 pattern changed: Paper-I 100 questions with 15+15+15+15 sectional timer (shortlisting only), Paper-II 160 questions / 320 marks alone decides merit. 1,871 vacancies in 2026; Paper-I held 23-28 Nov 2026, result awaited. Previous-year questions compiled for practice, not an official SSC publication.',
  patternRows: [
    ['Paper-I Part-A', 'General Intelligence & Reasoning', '50', '50'],
    ['Paper-I Part-B', 'General Knowledge & General Awareness', '50', '50'],
    ['Paper-I Part-C', 'Quantitative Aptitude', '50', '50'],
    ['Paper-I Part-D', 'English Comprehension (English only)', '50', '50'],
    ['Paper-II', 'English Language & Comprehension (English only)', '200', '200'],
    ['2026 New', 'Paper-I 100 Qs sectional (shortlisting) + Paper-II 160 Qs / 320 (merit)', '100 + 160', '100 + 320'],
  ],
  faqs: [
    ['What is the SSC SI Delhi Police & CAPF pattern now?', 'From 2026: Paper-I 100 questions with 15+15+15+15 sectional timer, +1 / -0.25, shortlisting only. Paper-II 160 questions / 320 marks, +2 / -0.50, alone decides merit. Papers here were held on the earlier 200-question pattern.'],
    ['How many shifts and tests are available here?', 'Paper-I 20 shifts (2025: 2, 2024: 9, 2023: 9) + Paper-II English 2 papers = 294 tests. 2025 Similar Paper files were rejected, so this is 20 shifts, not all shifts.'],
    ['Which SSC SI tests are free?', '38 tests are free: both 2025 Paper-I papers, the latest 2024 Paper-I paper, Paper-II 2024-cycle paper, their sectional tests and chapter Part 1 sets.'],
    ['Is English locked in Hindi mode?', 'Yes — Paper-I Part-D and the whole Paper-II stay in English, like the real exam.'],
  ],
};

EXAM_LANDING_STATIC['hi/ssc-si-delhi-police-capf'] = {
  ...EXAM_LANDING_STATIC['ssc-si-delhi-police-capf'], lang: 'hi',
  crumb: 'SSC SI Delhi Police & CAPF',
  heading: 'SSC SI Delhi Police व CAPF मॉक टेस्ट — Paper-I 20 शिफ्ट + Paper-II, 294 टेस्ट',
  mockLinks: [
    { href: '/mock-tests?exam=ssc-si-dp-capf', label: 'SSC SI Delhi Police व CAPF टेस्ट (294 टेस्ट)' },
    { href: '/tools/ssc-cpo-si-answer-key-calculator', label: 'SSC SI आंसर की चेकर (2026 पैटर्न)' },
  ],
  guide: { href: '/hi/ssc-si-delhi-police-capf', label: 'SSC SI पैटर्न व सिलेबस' },
  answerKey: { href: '/tools/ssc-cpo-si-answer-key-calculator', label: 'SSC SI आंसर की स्कोर चेकर' },
  patternTitle: 'SSC SI परीक्षा पैटर्न — यहाँ के पेपर बनाम 2026 नया पैटर्न',
  patternNote: 'यहाँ के पेपर पहले वाले पैटर्न पर आयोजित हुए थे: Paper-I 120 मिनट में 200 अंकों के 200 प्रश्न — तर्कशक्ति 50, सामान्य जागरूकता 50, मात्रात्मक योग्यता 50, English 50 (केवल English); +1 / -0.25, एकल टाइमर। Paper-II English 200 प्रश्न / 200 अंक। कवरेज: Paper-I 20 शिफ्ट (2025: 9 दिसंबर की 2 असली शिफ्ट, 2024: 9, 2023: 9; 2025 Similar Paper अस्वीकार) + Paper-II 2023 व 2024 चक्र पेपर = 22 पेपर, 294 टेस्ट (22 फुल + 88 सेक्शनल + 184 अध्यायवार; 38 मुफ़्त)। 2026 पैटर्न बदला: Paper-I 100 प्रश्न 15+15+15+15 सेक्शनल टाइमर (केवल शॉर्टलिस्टिंग), Paper-II 160 प्रश्न / 320 अंक अकेला मेरिट तय करता है। 2026 में 1,871 रिक्तियाँ; Paper-I 23-28 नवंबर 2026 को हुआ, परिणाम प्रतीक्षित। पिछले वर्ष के प्रश्न अभ्यास के लिए संकलित हैं, SSC का आधिकारिक प्रकाशन नहीं।',
};


EXAM_LANDING_STATIC['ssc-jht'] = {
  board: 'ssc',
  crumb: 'SSC JHT (Hindi Translators)',
  heading: 'SSC JHT Mock Tests — Paper-I 8 Papers + Descriptive Tool, 106 Tests',
  syllabusIds: [],
  mockLinks: [
    { href: '/mock-tests?exam=ssc-jht', label: 'SSC JHT tests (106 tests)' },
    { href: '/tools/ssc-jht-descriptive-practice', label: 'SSC JHT Paper-II descriptive practice tool (free)' },
    { href: '/tools/ssc-jht-answer-key-calculator', label: 'SSC JHT answer key checker' },
  ],
  guide: { href: '/ssc-jht', label: 'SSC JHT pattern & syllabus' },
  answerKey: { href: '/tools/ssc-jht-answer-key-calculator', label: 'SSC JHT answer key score checker' },
  otherExam: { href: '/ssc-stenographer', label: 'SSC Stenographer Grade C & D' },
  patternTitle: 'SSC JHT Exam Pattern — Paper-I CBT + Paper-II Descriptive',
  patternNote: 'Paper-I 200 questions for 200 marks with a hard 60+60 sectional timer: Part-I General Hindi 100 (Hindi only), Part-II General English 100 (English only); +1 / -0.25, Submit Section. Coverage: 8 papers (2025, 2024, 2023, 2022, 2020, 2019, 2018 cycle held 13 Jan 2019, 2017) as 106 tests (8 full + 16 sectional + 82 chapter-wise; 44 free). Paper-II descriptive 200 marks in 2 hours: translation both ways + Hindi and English essays; final merit 50% Paper-I + 100% Paper-II. 2026: 303 vacancies, Paper-I result 17 Dec 2026, 2,488 shortlisted for Paper-II, date not announced. Previous-year questions compiled for practice, not an official SSC publication; descriptive sets are original practice, not PYQs.',
  patternRows: [
    ['Paper-I Part-I', 'General Hindi (Hindi only) — 60 mins', '100', '100'],
    ['Paper-I Part-II', 'General English (English only) — 60 mins', '100', '100'],
    ['Paper-II', 'Translation both ways + Hindi & English essays — 2 hours', 'Descriptive', '200'],
    ['Merit', '50% of Paper-I + 100% of Paper-II', '—', '300 scale'],
  ],
  faqs: [
    ['What is the SSC JHT Paper-I pattern?', '200 questions, 200 marks, 60+60 sectional timer: General Hindi 100 (Hindi only) + General English 100 (English only), +1 / -0.25.'],
    ['How many papers and tests are available here?', '8 papers (2025-2017) as 106 tests: 8 full + 16 sectional + 82 chapter-wise, plus the free descriptive practice tool with 10 sets.'],
    ['Which SSC JHT tests are free?', '44 tests are free: 2025 and 2024 full papers, their sectional tests and chapter Part 1 sets. The descriptive tool is free too.'],
    ['How is merit decided?', 'Final merit is 50% of Paper-I plus 100% of Paper-II descriptive (200 marks).'],
  ],
};

EXAM_LANDING_STATIC['hi/ssc-jht'] = {
  ...EXAM_LANDING_STATIC['ssc-jht'], lang: 'hi',
  crumb: 'SSC JHT (Hindi Translators)',
  heading: 'SSC JHT मॉक टेस्ट — Paper-I 8 पेपर + Descriptive Tool, 106 टेस्ट',
  mockLinks: [
    { href: '/mock-tests?exam=ssc-jht', label: 'SSC JHT टेस्ट (106 टेस्ट)' },
    { href: '/tools/ssc-jht-descriptive-practice', label: 'SSC JHT Paper-II descriptive अभ्यास टूल (मुफ़्त)' },
    { href: '/tools/ssc-jht-answer-key-calculator', label: 'SSC JHT आंसर की चेकर' },
  ],
  guide: { href: '/hi/ssc-jht', label: 'SSC JHT पैटर्न व सिलेबस' },
  answerKey: { href: '/tools/ssc-jht-answer-key-calculator', label: 'SSC JHT आंसर की स्कोर चेकर' },
  patternTitle: 'SSC JHT परीक्षा पैटर्न — Paper-I CBT + Paper-II वर्णनात्मक',
  patternNote: 'Paper-I 200 अंकों के 200 प्रश्न, कठोर 60+60 सेक्शनल टाइमर: Part-I General Hindi 100 (केवल हिंदी), Part-II General English 100 (केवल English); +1 / -0.25, Submit Section। कवरेज: 8 पेपर (2025, 2024, 2023, 2022, 2020, 2019, 13 जनवरी 2019 को आयोजित 2018 चक्र, 2017), 106 टेस्ट (8 फुल + 16 सेक्शनल + 82 अध्यायवार; 44 मुफ़्त)। Paper-II वर्णनात्मक 2 घंटे में 200 अंक: दोनों ओर अनुवाद + हिंदी व English निबंध; अंतिम मेरिट Paper-I का 50% + Paper-II का 100%। 2026: 303 रिक्तियाँ, Paper-I परिणाम 17 दिसंबर 2026, 2,488 शॉर्टलिस्ट, तिथि घोषित नहीं। पिछले वर्ष के प्रश्न अभ्यास के लिए संकलित हैं, SSC का आधिकारिक प्रकाशन नहीं; descriptive सेट मौलिक अभ्यास हैं, PYQ नहीं।',
};


EXAM_LANDING_STATIC['ssc-delhi-police-head-constable'] = {
  board: 'ssc', crumb: 'SSC Delhi Police Head Constable',
  heading: 'SSC Delhi Police Head Constable Mock Tests — Ministerial + AWO/TPO, 303 Tests',
  syllabusIds: [],
  mockLinks: [
    { href: '/mock-tests?exam=ssc-dp-head-constable', label: 'SSC DP Head Constable tests (303 tests)' },
    { href: '/tools/ssc-dp-head-constable-skill-test', label: 'Typing + dictation practice tool (free)' },
    { href: '/tools/ssc-delhi-police-head-constable-answer-key-calculator', label: 'SSC DP Head Constable answer key checker' },
  ],
  guide: { href: '/ssc-delhi-police-head-constable', label: 'SSC DP Head Constable pattern & syllabus' },
  answerKey: { href: '/tools/ssc-delhi-police-head-constable-answer-key-calculator', label: 'SSC DP Head Constable answer key score checker' },
  otherExam: { href: '/ssc-delhi-police-driver', label: 'SSC Delhi Police Driver' },
  patternTitle: 'SSC Delhi Police Head Constable Exam Pattern — Ministerial & AWO/TPO CBT',
  patternNote: 'Both CBTs: 100 questions, 100 marks, 90 minutes, +1 / -0.25, bilingual except Ministerial English (English only). Ministerial: GA 20 + Quant 20 + GI 25 + English 25 + Computer 10, typing follows. AWO/TPO: GA 20 + Science 25 + Maths 25 + Reasoning 20 + Computer 10, dictation/trade follows. Coverage: Ministerial 23 shifts + AWO/TPO 6 shifts (2022) as 303 tests (29 full + 145 sectional + 129 chapter-wise; 70 free). Previous-year questions compiled for practice, not an official SSC publication.',
  patternRows: [['Ministerial','GA 20 + Quant 20 + GI 25 + English 25 + Computer 10','100','100'],['AWO/TPO','GA 20 + Science 25 + Maths 25 + Reasoning 20 + Computer 10','100','100']],
  faqs: [['How many shifts and tests?','Ministerial 23 + AWO/TPO 6 shifts (2022): 303 tests, 70 free, plus free typing/dictation tool.'],['Marking scheme?','+1 correct, -0.25 wrong, 100 questions, 100 marks, 90 minutes.']],
};
EXAM_LANDING_STATIC['hi/ssc-delhi-police-head-constable'] = {
  ...EXAM_LANDING_STATIC['ssc-delhi-police-head-constable'], lang: 'hi',
  heading: 'SSC Delhi Police Head Constable मॉक टेस्ट — Ministerial + AWO/TPO, 303 टेस्ट',
  mockLinks: [
    { href: '/mock-tests?exam=ssc-dp-head-constable', label: 'SSC DP Head Constable टेस्ट (303 टेस्ट)' },
    { href: '/tools/ssc-dp-head-constable-skill-test', label: 'टाइपिंग + डिक्टेशन अभ्यास टूल (मुफ़्त)' },
    { href: '/tools/ssc-delhi-police-head-constable-answer-key-calculator', label: 'SSC DP Head Constable आंसर की चेकर' },
  ],
  guide: { href: '/hi/ssc-delhi-police-head-constable', label: 'SSC DP Head Constable पैटर्न व सिलेबस' },
  patternTitle: 'SSC Delhi Police Head Constable परीक्षा पैटर्न — Ministerial व AWO/TPO CBT',
  patternNote: 'दोनों CBT: 100 प्रश्न, 100 अंक, 90 मिनट, +1 / -0.25, Ministerial English (केवल English) को छोड़कर द्विभाषी। Ministerial: GA 20 + Quant 20 + GI 25 + English 25 + Computer 10, फिर टाइपिंग। AWO/TPO: GA 20 + Science 25 + Maths 25 + Reasoning 20 + Computer 10, फिर डिक्टेशन/ट्रेड। कवरेज: Ministerial 23 + AWO/TPO 6 शिफ्ट (2022), 303 टेस्ट (29 फुल + 145 सेक्शनल + 129 अध्यायवार; 70 मुफ़्त)। पिछले वर्ष के प्रश्न अभ्यास के लिए संकलित हैं, SSC का आधिकारिक प्रकाशन नहीं।',
};
EXAM_LANDING_STATIC['ssc-delhi-police-driver'] = {
  board: 'ssc', crumb: 'SSC Delhi Police Constable (Driver)',
  heading: 'SSC Delhi Police Driver Mock Tests — 3 Shifts, 29 Tests',
  syllabusIds: [],
  mockLinks: [
    { href: '/mock-tests?exam=ssc-dp-driver', label: 'SSC DP Driver tests (29 tests)' },
    { href: '/tools/ssc-delhi-police-driver-answer-key-calculator', label: 'SSC DP Driver answer key checker' },
  ],
  guide: { href: '/ssc-delhi-police-driver', label: 'SSC DP Driver pattern & syllabus' },
  answerKey: { href: '/tools/ssc-delhi-police-driver-answer-key-calculator', label: 'SSC DP Driver answer key score checker' },
  otherExam: { href: '/ssc-delhi-police-head-constable', label: 'SSC Delhi Police Head Constable' },
  patternTitle: 'SSC Delhi Police Driver Exam Pattern — CBE',
  patternNote: '100 questions, 100 marks, 90 minutes, +1 / -0.25, bilingual: GA 20 + GI 20 + Numerical 10 + Road Sense, Vehicle Maintenance, Traffic Rules/Signals and Pollution 50. Coverage: 3 shifts (21 Oct 2022) as 29 tests (3 full + 12 sectional + 14 chapter-wise; 9 free). Previous-year questions compiled for practice, not an official SSC publication.',
  patternRows: [['Part-A','General Awareness','20','20'],['Part-B','General Intelligence','20','20'],['Part-C','Numerical Ability','10','10'],['Part-D','Road Sense, Vehicle, Traffic Rules/Signals, Pollution','50','50']],
  faqs: [['How many shifts and tests?','3 shifts (21 Oct 2022): 29 tests, 9 free.'],['Biggest part?','Road Sense & Traffic: 50 of 100 marks.']],
};
EXAM_LANDING_STATIC['hi/ssc-delhi-police-driver'] = {
  ...EXAM_LANDING_STATIC['ssc-delhi-police-driver'], lang: 'hi',
  heading: 'SSC Delhi Police Driver मॉक टेस्ट — 3 शिफ्ट, 29 टेस्ट',
  mockLinks: [
    { href: '/mock-tests?exam=ssc-dp-driver', label: 'SSC DP Driver टेस्ट (29 टेस्ट)' },
    { href: '/tools/ssc-delhi-police-driver-answer-key-calculator', label: 'SSC DP Driver आंसर की चेकर' },
  ],
  guide: { href: '/hi/ssc-delhi-police-driver', label: 'SSC DP Driver पैटर्न व सिलेबस' },
  patternTitle: 'SSC Delhi Police Driver परीक्षा पैटर्न — CBE',
  patternNote: '100 प्रश्न, 100 अंक, 90 मिनट, +1 / -0.25, द्विभाषी: GA 20 + GI 20 + Numerical 10 + Road Sense, Vehicle Maintenance, Traffic Rules/Signals व Pollution 50। कवरेज: 3 शिफ्ट (21 अक्टूबर 2022), 29 टेस्ट (3 फुल + 12 सेक्शनल + 14 अध्यायवार; 9 मुफ़्त)। पिछले वर्ष के प्रश्न अभ्यास के लिए संकलित हैं, SSC का आधिकारिक प्रकाशन नहीं।',
};


// Cutoff benchmark pages: tracks + FAQs mirror CutoffPageView.jsx verbatim so
// the static body, FAQPage JSON-LD and SPA all show identical content.
export const CUTOFF_STATIC_PAGES = {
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
  'rrb-je-cutoff': {
    crumb: 'RRB JE', examHref: '/rrb-je',
    tracks: [],
    note: 'Quick answer: the RRB JE CEN 04/2026 (4,487 posts) CBT-1 result is out RRB-wise — 13 RRBs, 42,211 shortlisted for CBT-2 (verified 22 December 2026); each zone publishes its official category-wise cutoff with its result. CBT-1 was held on 27–28 October and 2 November 2026 and answer key objections closed on 20 November 2026. Scorecard login is live till 5 January 2027; CBT-2 is tentatively scheduled on 19 January 2027. Cutoff is decided zone-wise and category-wise by each Railway Recruitment Board — there is no single All-India JE cutoff.',
    faqs: [
      ['Is the RRB JE cutoff 2026 out?', 'Zone-wise, yes. 13 RRBs declared the CEN 04/2026 CBT-1 result on 21 December 2026 (42,211 shortlisted for CBT-2) and each publishes its official category-wise cutoff with its result; remaining zones are awaited.'],
      ['Is RRB JE cutoff zone-wise or All India?', 'Zone-wise and category-wise. Each Railway Recruitment Board shortlists candidates for CBT-2 against its own vacancies, so the cutoff differs by RRB zone and category.'],
    ],
  },
  'rrb-rpf-cutoff': {
    crumb: 'RPF', examHref: '/rrb-rpf',
    tracks: [],
    note: 'Quick answer: there is no RPF cutoff for 2026 because no new RPF notification, exam or result exists yet (verified 18 December 2026). The last cycle was CEN 01/2024 (SI) and CEN 02/2024 (Constable) with 4,660 posts; cutoff was category-wise and published with the result.',
    faqs: [
      ['What is the RPF cutoff for 2026?', 'There is none yet. No new RPF notification has been published for 2026. The last cycle was CEN 01/2024 (SI) and CEN 02/2024 (Constable) with 4,660 posts.'],
      ['How is RPF cutoff decided?', 'Category-wise for Sub-Inspector and Constable separately, based on CBT performance and vacancies, and published with the result. Physical tests are qualifying stages.'],
    ],
  },
};

// Zone FAQs mirror buildZoneFaqs in RrbZonePageView.jsx verbatim.

// Batch 3: the 4 Railway exam hubs that had no landing page before
// (Paramedical / Station Master / Ministerial / Section Controller).
// Content is shared with the React view via src/data/aeoAnswerData.js.
for (const [routeKey, hub] of Object.entries(NEW_RAILWAY_HUBS)) {
  EXAM_LANDING_STATIC[routeKey] = {
    board: 'rrb',
    crumb: hub.crumb,
    heading: hub.heading,
    syllabusIds: hub.syllabusIds,
    mockLinks: hub.mockLinks,
    guide: hub.guide,
    answerKey: hub.answerKey,
    otherExam: hub.otherExam,
    patternTitle: hub.patternTitle,
    patternNote: hub.patternNote,
    patternRows: hub.patternRows,
    faqs: hub.faqs,
  };
}
