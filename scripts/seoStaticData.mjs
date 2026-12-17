// Static SEO data extracted from generate-seo-pages.mjs (push size limit).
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
      ['When is the RRB NTPC Graduate CBT-1 exam and admit card (CEN 06/2026)?', 'Graduate CBT-1 is scheduled on 23, 24, 28, 29, 30 and 31 December 2026 (tentative). The city intimation slip is live for 23–24 December candidates and opens phase-wise for later dates. The e-call letter is issued about 4 days before your exam date — around 19 December for the 23 December exam. Carry your original Aadhaar for biometric verification; there is no sectional time limit in the actual CBT-1.'],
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
export const HI_LABELS = {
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
export const EN_LABELS = {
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
};

// Zone FAQs mirror buildZoneFaqs in RrbZonePageView.jsx verbatim.

// ---------------------------------------------------------------------------
// Scope B (static SEO mirror P0): canonical price, funnel copy, mock-test
// mirror, NTPC admit-card status, PYQ sample sourcing, zone CTR titles.
// Price rule (canonical, do not drift): Pass Pro base ₹99 / 18 months,
// payable ₹49 after ₹40 Study Wallet + ₹10 auto gift. No auto-debit.
// ---------------------------------------------------------------------------
export const PASS_PRO_STATIC = {
  basePrice: 99,
  payablePrice: 49,
  walletAmount: 40,
  autoGift: 10,
  months: 18,
  lineEn: 'Pass Pro: ₹99 for 18 months — pay ₹49 after your ₹40 Study Wallet + ₹10 auto gift are applied. One-time payment, no auto-debit.',
  lineHi: 'Pass Pro: 18 महीने के लिए ₹99 — आपके ₹40 Study Wallet + ₹10 auto gift लगने के बाद सिर्फ़ ₹49 देने हैं। एक बार का भुगतान, कोई auto-debit नहीं।',
  shortEn: 'Pass ₹99/18 months, pay ₹49 with wallet',
  shortHi: 'Pass ₹99/18 महीने, wallet से ₹49',
};

export const FUNNEL_COPY = {
  en: {
    heading: 'Start free — no login needed for Shift 1',
    freeMock: 'Start a free mock test',
    signup: 'Create free account (Shifts 2–3 free)',
    pass: 'Get Pass Pro — ₹99/18 months, pay ₹49 with wallet',
    note: PASS_PRO_STATIC.lineEn,
  },
  hi: {
    heading: 'मुफ़्त शुरू करें — Shift 1 के लिए लॉगिन ज़रूरी नहीं',
    freeMock: 'मुफ़्त मॉक टेस्ट शुरू करें',
    signup: 'मुफ़्त अकाउंट बनाएँ (Shift 2–3 मुफ़्त)',
    pass: 'Pass Pro लें — ₹99/18 महीने, wallet से ₹49',
    note: PASS_PRO_STATIC.lineHi,
  },
};

// Exam-wise mock links for the /mock-tests static mirror. Only exams with a
// real dedicated track get an ?exam= link; RPF/JE link to their honest
// practice-set landing pages (no dedicated mock track yet).
export const MOCK_EXAM_STATIC_LINKS = [
  { href: '/mock-tests?exam=ntpc-grad', label: 'RRB NTPC Graduate mock tests', detail: 'CBT-1 & CBT-2 shift papers, GA 40 + Maths 30 + Reasoning 30' },
  { href: '/mock-tests?exam=ntpc-ug', label: 'RRB NTPC UG (12th) mock tests', detail: 'Undergraduate CBT-1 shift papers in Hindi & English' },
  { href: '/mock-tests?exam=alp', label: 'RRB ALP mock tests', detail: 'CBT-1, CBT-2 Part A and 15 ITI trade tests (CBAT practice in Pass Pro)' },
  { href: '/mock-tests?exam=groupd', label: 'RRB Group D (Level-1) mock tests', detail: '100-question CBT shift papers with sectionals' },
  { href: '/mock-tests?exam=tech3', label: 'RRB Technician Grade I & III mock tests', detail: 'Grade-III and Grade-I Signal CBT shift papers' },
  { href: '/rrb-rpf', label: 'RPF SI & Constable practice sets', detail: 'PYQ-based GA, Arithmetic & Reasoning sets (no dedicated RPF track yet)' },
  { href: '/rrb-je', label: 'RRB JE practice sets', detail: 'PYQ-based CBT-1 subject sets (no dedicated JE track yet)' },
];

export const MOCK_STATIC_FAQS = [
  ['Are RailwayPrep mock tests free?', 'Yes. Shift 1 of every exam series is free without login, and Shifts 2–3 are free after creating a free account. Pass Pro (₹99 for 18 months, payable ₹49 after your ₹40 Study Wallet + ₹10 auto gift) unlocks the full test series ad-free.'],
  ['Are the mock tests in Hindi and English?', 'Yes. Mock tests and previous-year questions are bilingual — you can attempt in Hindi or English and switch language during the test, with options in the same A–D order in both languages.'],
  ['What marking scheme do the mock tests follow?', 'The official RRB pattern: +1 mark for each correct answer and −0.33 (one-third) for each wrong answer, with the same question count and duration as the real CBT stage.'],
  ['Which railway exams have mock tests here?', 'RRB NTPC Graduate, NTPC UG (12th), ALP (CBT-1, CBT-2 Part A and ITI trades), Group D Level-1 and Technician Grade I & III have dedicated mock-test tracks. RPF and JE aspirants get PYQ-based subject practice sets until dedicated tracks are added.'],
  ['Do I get solutions and rank after a mock test?', 'Yes. After submitting you get your score with negative-marking analysis, per-question solutions in Hindi and English, a Mistake Notebook for revision, and a per-test leaderboard rank among students who attempted the same paper.'],
];

// NTPC admit-card static status (audit-accurate, 17 Dec 2026): city slip out
// for 23–24 Dec, e-call letter EXPECTED from ~19 Dec phase-wise. Never phrase
// the e-call letter as live until it actually is.
export const NTPC_ADMIT_STATIC = {
  updatedLabel: 'Updated on 17 December 2026',
  h1: 'RRB NTPC Admit Card 2026 — City Slip Live for 23–24 Dec, E-Call Letter Expected Around 19 Dec',
  statusEn: [
    ['Graduate CBT-1 exam (CEN 06/2026)', '23, 24, 28, 29, 30 and 31 December 2026 (tentative schedule)'],
    ['City intimation slip', 'Live for 23–24 December candidates; opens phase-wise for later exam dates (about 10 days before your exam date)'],
    ['Admit card (e-call letter)', 'Not live yet — expected about 4 days before your exam date, around 19 December for the 23 December exam, then phase-wise'],
    ['UG CBT-1 (CEN 07/2026)', '2, 4, 5, 6, 7, 8, 9 and 11 January 2027 (tentative); city slip and e-call letter follow the same phase-wise pattern'],
    ['At the exam centre', 'Carry your original Aadhaar (keep it unlocked) — Aadhaar-linked biometric verification is done before entry'],
    ['Sectional time limit', 'There is no sectional time limit in the actual CBT-1'],
  ],
  stepsEn: [
    'Open your zone RRB official website from the 21-zone list below (use only the official .gov.in / .nic.in portal).',
    'Open the CEN 06/2026 (Graduate) or CEN 07/2026 (UG) city intimation / e-call letter link.',
    'Log in with your registration number and date of birth / password, as asked on the official portal.',
    'Download and print the city intimation slip first; the exact exam centre address comes with the e-call letter about 4 days before your exam date.',
    'SC/ST candidates can download the travel authority from the same official link.',
  ],
  faqs: [
    ['Is the RRB NTPC admit card 2026 out?', 'Not yet as of 17 December 2026. The city intimation slip is live for 23–24 December candidates, and the e-call letter (admit card) is expected about 4 days before each exam date — around 19 December for the 23 December exam, then phase-wise for 28–31 December.'],
    ['What is the difference between the city intimation slip and the e-call letter?', 'The city intimation slip (about 10 days before your exam) tells you the exam city and date so you can plan travel. The e-call letter is the actual admit card with the exact exam centre address, issued about 4 days before your exam date. You must carry the e-call letter printout to the centre.'],
    ['Where do I download the NTPC city slip and admit card?', 'Only from your zone RRB official website — all 21 official zone links are listed on this page. Log in with your registration number and date of birth / password on the official portal. RailwayPrep does not host admit cards.'],
    ['What should I carry to the NTPC exam centre?', 'Your printed e-call letter, original Aadhaar (kept unlocked for biometric verification) and a valid photo ID as mentioned on the e-call letter. Reach the centre at the reporting time printed on it.'],
  ],
};

// PYQ topic sample questions: sourced at build time from the real bilingual
// shift-paper JSON bank already in this repo (same files the PYQ Explorer /
// mock tests load). A question is used only if (a) the site taxonomy
// classifier puts it in the topic chapter+subject AND (b) it matches the
// topic keyword gate below. No invented questions.
export const PYQ_SAMPLE_SOURCES = [
  { dir: 'src/data/ntpcgrad', pattern: '\\.json$', cap: 40, label: 'RRB NTPC Graduate' },
  { dir: 'src/data/ntpcug', pattern: '\\.json$', cap: 40, label: 'RRB NTPC UG' },
  { dir: 'src/data', pattern: '^alp(2025|2026)Shift\\d+Bilingual\\.json$', cap: 30, label: 'RRB ALP' },
  { dir: 'src/data/groupd', pattern: '^rrbGroupD2024_shift\\d+\\.json$', cap: 30, label: 'RRB Group D' },
  { dir: 'src/data/tech3', pattern: '\\.json$', cap: 15, label: 'RRB Technician Grade III' },
];
export const PYQ_SAMPLE_PER_TOPIC = 8;
export const PYQ_SAMPLE_KEYWORDS = {
  'awards-sports-books': 'award|prize|sport|olymp|medal|champion|trophy|tournament|summit|written by|author of|book titled|novel',
  'number-system': 'divisib|hcf|lcm|remainder|unit digit|prime number|composite number|smallest.*number|largest.*number|simplif|fraction|decimal|square root|cube root',
  'science-tech-computers': 'isro|satellite|space mission|missile|defence|computer|internet|software|hardware|technology|vande bharat|artificial intelligence',
  'analogy-classification': 'analogy|odd one|similar|related to|same (way|pattern)|select the pair|pair which follows',
  'series-missing-numbers': 'series|missing number|next term|question mark',
  'indian-polity': 'constitution|article \\d|amendment|parliament|president of india|fundamental|directive principles|lok sabha|rajya sabha|supreme court|governor|panchayat|election commission|schedule of the',
  'mathematical-operations': 'signs? (are )?(interchanged|changed)|mathematical operation|bodmas|arranged in ascending|digits.*arrang|venn diagram',
  'trigonometry': '\\bsin\\b|\\bcos\\b|\\btan\\b|\\bsec\\b|cosec|\\bcot\\b|angle of elevation|trigonometr|height of (the )?(pole|tower|building|house)',
  'blood-relations-direction': 'blood relation|mother|father|sister|brother|daughter|son of|direction sense|\\bnorth\\b|\\bsouth\\b|\\beast\\b|\\bwest\\b|facing (north|south|east|west)|turns? (left|right)|how is .* related',
  'ratio-proportion-mixture': 'ratio|proportion|mixture|alligation',
  'economy-banking-schemes': 'bank|\\brbi\\b|budget|scheme|yojana|\\bgdp\\b|economy|inflation|income tax|finance commission|monetary',
  'coding-decoding': 'code language|coding|decoded|letter-cluster|alphabetical order|written as|code for',
};

// Zone page CTR title/description pattern (intent-match, only promises what
// the static zone page actually contains: official link, NTPC admit/city-slip
// status block, expected cutoff table, result/answer-key links, free mock).
// Chennai keeps its NTPC-window intent title.
export function zoneSeoTitle(zone) {
  if (zone.code === 'MAS') {
    return 'RRB Chennai NTPC Admit Card & City Slip 2026 — Exam Dates, Result, Cutoff, Free Mock';
  }
  const full = `${zone.name} (${zone.code}) 2026: Official Website, Admit Card, Result, Cutoff & Free Mock`;
  if (full.length <= 72) return full;
  return `${zone.name} 2026: Official Website, Admit Card, Result, Cutoff & Free Mock`;
}
export function zoneSeoDescription(zone) {
  if (zone.code === 'MAS') {
    return 'RRB Chennai NTPC CBT-1 23–31 Dec 2026: city slip live for 23–24 Dec, e-call letter expected around 19 Dec, official link, cutoff, result + free mocks.';
  }
  const host = String(zone.officialUrl || '').replace(/^https?:\/\/(www\.)?/i, '').replace(/\/+$/, '');
  const full = `${zone.name} official website (${host}), NTPC city slip & admit card status, result & answer-key checker, expected zone cutoff + free bilingual mock tests in Hindi & English.`;
  if (full.length <= 168) return full;
  return `${zone.name} official website (${host}), admit card status, result, expected cutoff & free bilingual mock tests.`;
}
export function zoneSeoH1(zone) {
  if (zone.code === 'MAS') {
    return 'RRB Chennai NTPC Admit Card & City Slip 2026 — Exam Dates, Result, Cutoff, Free Mock';
  }
  return `${zone.name} (${zone.code}) — Official Website, Admit Card, Result, Cutoff & Free Mock Test`;
}
