// Single source of truth for site navigation (desktop mega-menus, mobile
// Explore sheet, homepage quick selector). Every item points at a real
// route/view in App.jsx — no dead links.
//
// Action shape: { tab, search?, hubMode?, examId? }
// - tab: App activeTab route key (path is `/${tab}`, home is `/`)
// - search: query string for filtered views (mock-tests / pyq-explorer)
// - hubMode: notes hub mode for SuperCoachingView (maths/ncert/important/...)
// - examId: also persist this exam as the student's chosen exam

export const NAV_EXAMS = [
  {
    id: 'ntpc',
    label: 'RRB NTPC',
    labelHi: 'RRB NTPC',
    sub: 'Graduate & 12th level',
    subHi: 'स्नातक व 12वीं स्तर',
    goal: 'RRB NTPC Graduate & UG (CEN 06/2024)',
    landing: 'rrb-ntpc',
    testSearch: '?exam=ntpc-grad',
    answerKey: 'tools/rrb-ntpc-answer-key-calculator',
    cutoff: 'rrb-ntpc-cutoff',
    studyPlan: 'study-plan/rrb-ntpc',
  },
  {
    id: 'alp',
    label: 'RRB ALP',
    labelHi: 'RRB ALP',
    sub: 'Assistant Loco Pilot · CBT 1 & 2',
    subHi: 'सहायक लोको पायलट · CBT 1 व 2',
    goal: 'RRB ALP (Loco Pilot 2025–26)',
    landing: 'rrb-alp',
    testSearch: '?exam=alp',
    answerKey: 'tools/rrb-alp-answer-key-calculator',
    cutoff: 'rrb-alp-cutoff',
    studyPlan: 'study-plan/rrb-alp',
  },
  {
    id: 'groupd',
    label: 'Group D / Level-1',
    labelHi: 'ग्रुप D / लेवल-1',
    sub: 'CBT pattern & mocks',
    subHi: 'CBT पैटर्न व मॉक टेस्ट',
    goal: 'RRB Group D (Level-1)',
    landing: 'rrb-group-d',
    testSearch: '?exam=groupd',
    answerKey: 'tools/rrb-group-d-answer-key-calculator',
    cutoff: 'rrb-group-d-cutoff',
  },
  {
    id: 'rpf',
    label: 'RPF SI & Constable',
    labelHi: 'RPF SI व कॉन्स्टेबल',
    sub: 'CBT pattern & practice',
    subHi: 'CBT पैटर्न व अभ्यास',
    goal: 'RPF SI & Constable',
    landing: 'rrb-rpf',
    // JE/RPF have no dedicated test track yet — landing page links the
    // relevant-subject practice sets honestly.
    testSearch: null,
    answerKey: 'tools/rrb-answer-key-calculator',
    cutoff: null,
  },
  {
    id: 'technician',
    label: 'Technician I / III',
    labelHi: 'टेक्नीशियन I / III',
    sub: 'Grade I Signal & Grade III',
    subHi: 'ग्रेड I सिग्नल व ग्रेड III',
    goal: 'RRB Technician Grade III (CEN 02/2024)',
    landing: 'rrb-technician',
    testSearch: '?exam=tech3',
    answerKey: 'tools/rrb-technician-je-answer-key-calculator',
    cutoff: 'rrb-technician-cutoff',
  },
  {
    id: 'je',
    label: 'RRB JE',
    labelHi: 'RRB JE',
    sub: 'Junior Engineer · CBT 1 & 2',
    subHi: 'जूनियर इंजीनियर · CBT 1 व 2',
    goal: 'RRB JE & DMS (CEN 04/2026)',
    landing: 'rrb-je',
    testSearch: null,
    answerKey: 'tools/rrb-technician-je-answer-key-calculator',
    cutoff: null,
  },
];

export function examFromGoal(goal = '') {
  const g = String(goal);
  if (g.includes('NTPC')) return NAV_EXAMS[0];
  if (g.includes('ALP')) return NAV_EXAMS[1];
  if (g.includes('Group D')) return NAV_EXAMS[2];
  if (g.includes('RPF')) return NAV_EXAMS[3];
  if (g.includes('Technician')) return NAV_EXAMS[4];
  if (g.includes('JE')) return NAV_EXAMS[5];
  return NAV_EXAMS[1];
}

const item = (label, labelHi, sub, subHi, action, badge) => ({
  label, labelHi, sub, subHi, action, badge,
});

// Desktop mega-menus + mobile accordion sections share this structure.
export function buildNavMenus({ testCountLabel, pyqCountLabel } = {}) {
  return [
    {
      id: 'exams',
      label: 'Exams',
      labelHi: 'परीक्षाएँ',
      columns: [
        {
          heading: 'Choose Your Exam',
          headingHi: 'अपनी परीक्षा चुनें',
          items: NAV_EXAMS.map((e) =>
            item(e.label, e.labelHi, e.sub, e.subHi, { tab: e.landing, examId: e.id })
          ),
        },
        {
          heading: 'Exam Information',
          headingHi: 'परीक्षा जानकारी',
          items: [
            item('Syllabus & Vacancies', 'सिलेबस व रिक्तियाँ', 'Pattern, stages & CEN notices', 'पैटर्न, चरण व CEN सूचना', { tab: 'syllabus' }),
            item('Admit Card & Result Links', 'एडमिट कार्ड व रिज़ल्ट लिंक', 'All 21 RRB official portals', 'सभी 21 RRB आधिकारिक पोर्टल', { tab: 'tools/rrb-admit-card-links' }),
            item('Cutoff Estimates', 'कटऑफ़ अनुमान', 'NTPC, ALP, Group D, Technician', 'NTPC, ALP, ग्रुप D, टेक्नीशियन', { tab: 'rrb-ntpc-cutoff' }),
            item('All 21 RRB Zones', 'सभी 21 RRB ज़ोन', 'Zone portals, mocks & cutoffs', 'ज़ोन पोर्टल, मॉक व कटऑफ़', { tab: 'rrb' }),
            item('30-Day Study Plans', '30-दिन अध्ययन योजना', 'NTPC & ALP day-by-day plan', 'NTPC व ALP दिन-वार योजना', { tab: 'study-plan/rrb-ntpc' }),
          ],
        },
      ],
    },
    {
      id: 'tests',
      label: 'Test Series',
      labelHi: 'मॉक टेस्ट श्रृंखला',
      columns: [
        {
          heading: 'Mock Tests by Exam',
          headingHi: 'परीक्षा अनुसार मॉक टेस्ट',
          items: [
            item('All Mock Tests', 'सभी मॉक टेस्ट', `${testCountLabel || ''} tests — free to start`, `${testCountLabel || ''} मॉक टेस्ट, निःशुल्क प्रारंभ करें`, { tab: 'mock-tests', search: '' }),
            item('NTPC Tests', 'NTPC टेस्ट', 'Graduate & UG CBT-1', 'स्नातक व UG CBT-1', { tab: 'mock-tests', search: '?exam=ntpc-grad', examId: 'ntpc' }),
            item('ALP Tests', 'ALP टेस्ट', 'CBT-1, CBT-2 & trades', 'CBT-1, CBT-2 व ट्रेड', { tab: 'mock-tests', search: '?exam=alp', examId: 'alp' }),
            item('Group D Tests', 'ग्रुप D टेस्ट', 'Level-1 CBT mocks', 'लेवल-1 CBT मॉक', { tab: 'mock-tests', search: '?exam=groupd', examId: 'groupd' }),
            item('Technician Tests', 'टेक्नीशियन टेस्ट', 'Grade III CBT mocks', 'ग्रेड III CBT मॉक', { tab: 'mock-tests', search: '?exam=tech3', examId: 'technician' }),
          ],
        },
        {
          heading: 'Daily Practice',
          headingHi: 'दैनिक अभ्यास',
          items: [
            item('Daily Rapid Quiz', 'दैनिक रैपिड क्विज़', '10 questions to maintain your streak', '10 प्रश्न, निरंतरता बनाए रखें', { tab: 'daily-quiz' }),
            item('PYQ Bank', 'PYQ बैंक', `${pyqCountLabel || ''} previous-year questions`, `${pyqCountLabel || ''} पिछले वर्षों के प्रश्न`, { tab: 'pyq-explorer', search: '' }),
            item('NCERT Chapter Quiz', 'NCERT अध्याय क्विज़', 'Chapter-wise PYQ practice', 'अध्याय-वार PYQ अभ्यास', { tab: 'tools/ncert-chapter-quiz' }),
            item('Answer Key Checker', 'उत्तर कुंजी जाँच', 'Score, rank & cutoff estimate', 'अंक, रैंक व कटऑफ़ अनुमान', { tab: 'tools/rrb-answer-key-calculator' }, 'FREE'),
          ],
        },
      ],
    },
    {
      id: 'notes',
      label: 'Notes',
      labelHi: 'नोट्स',
      columns: [
        {
          heading: 'Chapter Notes',
          headingHi: 'अध्याय नोट्स',
          items: [
            item('NCERT Science Chapters', 'NCERT विज्ञान अध्याय', 'Class 9–10, Hindi + English', 'कक्षा 9–10, हिंदी + अंग्रेज़ी', { tab: 'super-coaching', hubMode: 'ncert' }),
            item('Maths Chapters', 'गणित अध्याय', 'Short methods with PYQ practice', 'संक्षिप्त विधियाँ व PYQ अभ्यास', { tab: 'super-coaching', hubMode: 'maths' }),
            item('My Important Points', 'मेरे महत्वपूर्ण बिंदु', 'Your saved points in one place', 'आपके सहेजे गए महत्वपूर्ण बिंदु', { tab: 'super-coaching', hubMode: 'important' }),
          ],
        },
        {
          heading: 'Subject Notes',
          headingHi: 'विषय नोट्स',
          items: [
            item('Mathematics Notes', 'गणित नोट्स', 'Formulas & chapter notes', 'सूत्र व अध्याय नोट्स', { tab: 'notes/maths' }),
            item('General Science Notes', 'सामान्य विज्ञान नोट्स', 'Physics, Chemistry, Biology', 'भौतिकी, रसायन, जीव विज्ञान', { tab: 'notes/science' }),
            item('Reasoning Notes', 'रीज़निंग नोट्स', 'Simple methods and practice sets', 'सरल युक्तियाँ व अभ्यास सेट', { tab: 'notes/reasoning' }),
            item('General Awareness Notes', 'सामान्य जागरूकता नोट्स', 'GK & current affairs', 'GK व समसामयिक घटनाएँ', { tab: 'notes/general-awareness' }),
            item('Free Notes PDFs', 'निःशुल्क नोट्स PDF', 'Printable A4 packs', 'मुद्रण योग्य A4 पैक', { tab: 'free-pdfs' }),
          ],
        },
      ],
    },
    {
      id: 'pyq',
      label: 'PYQ',
      labelHi: 'PYQ',
      columns: [
        {
          heading: 'Previous-Year Questions',
          headingHi: 'पिछले वर्षों के प्रश्न',
          items: [
            item('Topic-Wise PYQ Bank', 'टॉपिक-वार PYQ बैंक', `${pyqCountLabel || ''} questions with solutions`, `${pyqCountLabel || ''} प्रश्न हल सहित`, { tab: 'pyq-explorer', search: '' }),
            item('Maths PYQs', 'गणित PYQ', 'Chapter-wise practice', 'अध्याय-वार अभ्यास', { tab: 'pyq-explorer', search: '?subject=mathematics' }),
            item('Reasoning PYQs', 'रीज़निंग PYQ', 'Chapter-wise practice', 'अध्याय-वार अभ्यास', { tab: 'pyq-explorer', search: '?subject=reasoning' }),
            item('Science PYQs', 'विज्ञान PYQ', 'Chapter-wise practice', 'अध्याय-वार अभ्यास', { tab: 'pyq-explorer', search: '?subject=general-science' }),
            item('GK PYQs', 'GK PYQ', 'General awareness practice', 'सामान्य जागरूकता अभ्यास', { tab: 'pyq-explorer', search: '?subject=general-awareness' }),
            item('PYQ Weightage', 'PYQ वेटेज', 'Most frequently repeated topics', 'सर्वाधिक दोहराए जाने वाले विषय', { tab: 'tools/railway-pyq-weightage-repeated' }),
          ],
        },
      ],
    },
    {
      id: 'tools',
      label: 'Tools',
      labelHi: 'उपकरण',
      columns: [
        {
          heading: 'Score and Selection Tools',
          headingHi: 'अंक व चयन उपकरण',
          items: [
            item('Answer Key Checker', 'उत्तर कुंजी जाँच', 'Free — no login required', 'निःशुल्क, लॉगिन आवश्यक नहीं', { tab: 'tools/rrb-answer-key-calculator' }, 'FREE'),
            item('Paramedical Answer Key', 'पैरामेडिकल उत्तर कुंजी', 'Score & rank estimate', 'अंक व रैंक अनुमान', { tab: 'tools/rrb-paramedical-answer-key-calculator' }, 'OUT'),
            item('Marks Calculator', 'अंक कैलकुलेटर', 'Raw score with negative marking', 'नेगेटिव मार्किंग सहित स्कोर', { tab: 'tools/rrb-score-calculator' }),
            item('Normalisation Calculator', 'नॉर्मलाइज़ेशन कैलकुलेटर', 'Shift-wise score estimate', 'शिफ्ट-वार स्कोर अनुमान', { tab: 'tools/rrb-normalization-calculator' }),
            item('Age & Eligibility Checker', 'आयु व पात्रता चेकर', 'Check if you can apply', 'जाँचें कि आप आवेदन कर सकते हैं या नहीं', { tab: 'tools/rrb-eligibility-age-checker' }),
            item('Salary Calculator', 'वेतन कैलकुलेटर', '7th CPC in-hand estimate', '7वें CPC अनुसार अनुमान', { tab: 'tools/rrb-age-salary-calculator' }),
          ],
        },
        {
          heading: 'Application and Exam-Day Tools',
          headingHi: 'आवेदन व परीक्षा-दिवस उपकरण',
          items: [
            item('All Free Tools', 'सभी निःशुल्क उपकरण', 'Complete tools hub', 'संपूर्ण उपकरण केंद्र', { tab: 'tools' }),
            item('Photo & Signature Resizer', 'फ़ोटो व हस्ताक्षर रिसाइज़र', 'Correct KB size for forms', 'फ़ॉर्म के लिए सही KB आकार', { tab: 'tools/rrb-photo-signature-resizer' }),
            item('Form Rejection Pre-Check', 'फ़ॉर्म अस्वीकृति जाँच', 'Avoid common application errors', 'आवेदन की सामान्य त्रुटियों से बचें', { tab: 'tools/rrb-form-rejection-checker' }),
            item('Admit Card Links', 'एडमिट कार्ड लिंक', 'All 21 RRB portals', 'सभी 21 RRB पोर्टल', { tab: 'tools/rrb-admit-card-links' }),
            item('AI Photo Doubt Solver', 'AI फ़ोटो डाउट सॉल्वर', 'Photograph a question to get its solution', 'प्रश्न की फ़ोटो से हल प्राप्त करें', { tab: 'tools/ai-photo-doubt-solver' }),
            item('Flashcards', 'फ़्लैशकार्ड', 'Quick GK and science revision', 'GK व विज्ञान का त्वरित पुनरावर्तन', { tab: 'tools/railway-flashcards' }),
          ],
        },
      ],
    },
    {
      id: 'more',
      label: 'More',
      labelHi: 'अन्य',
      columns: [
        {
          heading: 'Information and Plans',
          headingHi: 'जानकारी व योजनाएँ',
          items: [
            item('Daily Current Affairs', 'दैनिक समसामयिक घटनाएँ', 'Railway GK capsule in Hindi and English', 'हिंदी व अंग्रेज़ी में रेलवे GK सार', { tab: 'current-affairs' }),
            item('Exam Guides', 'परीक्षा गाइड', 'Pattern & formula handbooks', 'पैटर्न व सूत्र हैंडबुक', { tab: 'guides' }),
            item('Syllabus Tracker', 'सिलेबस ट्रैकर', 'Track chapter completion', 'अध्याय की प्रगति देखें', { tab: 'tools/syllabus-tracker' }),
            item('Recommended Books', 'अनुशंसित पुस्तकें', 'Books for railway exams', 'रेलवे परीक्षाओं हेतु पुस्तकें', { tab: 'books' }),
            item('Plans & Pricing', 'योजनाएँ व शुल्क', 'Pass Pro ₹49/year', 'Pass Pro ₹49/वर्ष', { tab: 'pricing' }),
          ],
        },
      ],
    },
  ];
}

// "Everything for my exam" links shown after choosing an exam in Explore.
export function examQuickLinks(exam) {
  const links = [
    item(`${exam.label} — Pattern & Syllabus`, `${exam.labelHi} — पैटर्न व सिलेबस`, exam.sub, exam.subHi, { tab: exam.landing, examId: exam.id }),
  ];
  if (exam.testSearch) {
    links.push(item(`${exam.label} Mock Tests`, `${exam.labelHi} मॉक टेस्ट`, 'Free to start — no card required', 'निःशुल्क प्रारंभ करें', { tab: 'mock-tests', search: exam.testSearch, examId: exam.id }));
  }
  links.push(
    item('Read Notes', 'नोट्स पढ़ें', 'NCERT & maths chapters', 'NCERT व गणित अध्याय', { tab: 'super-coaching', hubMode: 'ncert', examId: exam.id }),
    item('PYQ Practice', 'PYQ अभ्यास', 'Topic-wise previous-year questions', 'टॉपिक-वार पिछले प्रश्न', { tab: 'pyq-explorer', search: '', examId: exam.id }),
    item('Check Answer Key', 'उत्तर कुंजी जाँचें', 'Score, rank and cutoff estimate', 'अंक, रैंक व कटऑफ़ अनुमान', { tab: exam.answerKey, examId: exam.id })
  );
  if (exam.cutoff) {
    links.push(item('Cutoff Estimate', 'कटऑफ़ अनुमान', 'Expected cutoff range', 'अपेक्षित कटऑफ़ सीमा', { tab: exam.cutoff, examId: exam.id }));
  }
  if (exam.studyPlan) {
    links.push(item('30-Day Study Plan', '30-दिन अध्ययन योजना', 'Day-by-day checklist', 'दिन-वार चेकलिस्ट', { tab: exam.studyPlan, examId: exam.id }));
  }
  links.push(item('Daily Quiz', 'दैनिक क्विज़', '10 questions today', 'आज के 10 प्रश्न', { tab: 'daily-quiz', examId: exam.id }));
  return links;
}
