// 30-day suggested study plans (/study-plan/rrb-ntpc, /study-plan/rrb-alp,
// Hindi: /hi/study-plan/rrb-ntpc, /hi/study-plan/rrb-alp).
//
// Day topics follow the subject breakdown in railwaySyllabusData.js and are
// ordered by the chapter weightage analysed in pyqTopicsData.js (220 official
// RRB shift papers). This is a suggested revision plan, not an official
// schedule — no exam dates are promised anywhere.

import { PYQ_TOPICS, PYQ_ANALYSED_SHIFTS } from './pyqTopicsData.js';

const L = {
  mathsNotes: { href: '/notes/maths', route: 'notes/maths', label: 'Maths notes', labelHi: 'गणित नोट्स' },
  scienceNotes: { href: '/notes/science', route: 'notes/science', label: 'Science notes', labelHi: 'विज्ञान नोट्स' },
  reasoningNotes: { href: '/notes/reasoning', route: 'notes/reasoning', label: 'Reasoning notes', labelHi: 'रीज़निंग नोट्स' },
  gaNotes: { href: '/notes/general-awareness', route: 'notes/general-awareness', label: 'General Awareness notes', labelHi: 'सामान्य जागरूकता नोट्स' },
  dailyQuiz: { href: '/daily-quiz', route: 'daily-quiz', label: 'Daily quiz', labelHi: 'डेली क्विज़' },
  currentAffairs: { href: '/current-affairs', route: 'current-affairs', label: 'Current affairs', labelHi: 'करंट अफेयर्स' },
  pyqExplorer: { href: '/pyq-explorer', route: 'pyq-explorer', label: 'PYQ Explorer', labelHi: 'PYQ Explorer' },
};

const topicLink = (slug) => {
  const t = PYQ_TOPICS.find((x) => x.slug === slug);
  return t
    ? { href: t.path, route: t.routeKey, label: `${t.name} PYQs`, labelHi: `${t.nameHi} PYQ` }
    : L.pyqExplorer;
};

const mockLink = (exam, label, labelHi) => ({
  href: `/mock-tests?exam=${exam}`,
  route: 'mock-tests',
  label,
  labelHi,
});

// [focusEn, focusHi, links[]] — tasks are generated per day type below.
const NTPC_DAYS = [
  ['Number System, HCF/LCM & Simplification', 'संख्या पद्धति, HCF/LCM और सरलीकरण', ['mathsNotes', 'number-system']],
  ['Indian Polity & Constitution — articles and schedules', 'भारतीय राजव्यवस्था — अनुच्छेद और अनुसूचियाँ', ['gaNotes', 'indian-polity']],
  ['Analogy & Classification (Odd One Out)', 'सादृश्यता और वर्गीकरण (विषम चुनें)', ['reasoningNotes', 'analogy-classification']],
  ['Percentage, Profit & Loss basics', 'प्रतिशत, लाभ-हानि की मूल बातें', ['mathsNotes']],
  ['Awards, Sports, Books & Summits (current affairs)', 'पुरस्कार, खेल, पुस्तकें और सम्मेलन (करंट अफेयर्स)', ['currentAffairs', 'awards-sports-books']],
  ['Series & Missing Numbers', 'श्रृंखला और लुप्त संख्या', ['reasoningNotes', 'series-missing-numbers']],
  ['Week 1 revision + sectional mock', 'पहले सप्ताह का दोहराव + सेक्शनल मॉक', ['mockNtpc', 'dailyQuiz']],
  ['Ratio, Proportion & Mixture', 'अनुपात, समानुपात और मिश्रण', ['mathsNotes', 'ratio-proportion-mixture']],
  ['Economy, Banking & Government Schemes', 'अर्थव्यवस्था, बैंकिंग और सरकारी योजनाएँ', ['gaNotes', 'economy-banking-schemes']],
  ['Coding-Decoding & Letter Patterns', 'कूटलेखन और अक्षर पैटर्न', ['reasoningNotes', 'coding-decoding']],
  ['Simple & Compound Interest', 'साधारण और चक्रवृद्धि ब्याज', ['mathsNotes']],
  ['History & Geography static GK', 'इतिहास और भूगोल — स्टैटिक GK', ['gaNotes']],
  ['Blood Relations & Direction Sense', 'रक्त संबंध और दिशा ज्ञान', ['reasoningNotes', 'blood-relations-direction']],
  ['Week 2 revision + full CBT-1 mock', 'दूसरे सप्ताह का दोहराव + पूरा CBT-1 मॉक', ['mockNtpc', 'dailyQuiz']],
  ['Time & Work, Pipes & Cistern', 'समय-कार्य, पाइप और टंकी', ['mathsNotes']],
  ['Science, Tech & Computers (ISRO, defence, IT)', 'विज्ञान, तकनीक और कंप्यूटर (ISRO, रक्षा, IT)', ['gaNotes', 'science-tech-computers']],
  ['Mathematical Operations & Sets', 'गणितीय संक्रियाएँ और समुच्चय', ['reasoningNotes', 'mathematical-operations']],
  ['Time, Speed & Distance, Trains', 'समय, चाल और दूरी, ट्रेन', ['mathsNotes']],
  ['Indian Polity — amendments & constitutional bodies', 'भारतीय राजव्यवस्था — संशोधन और संवैधानिक निकाय', ['gaNotes', 'indian-polity']],
  ['Syllogism, Venn Diagram & Statement-Conclusion', 'न्याय-वाक्य, वेन आरेख और कथन-निष्कर्ष', ['reasoningNotes']],
  ['Week 3 revision + CBT-2 pattern mock', 'तीसरे सप्ताह का दोहराव + CBT-2 पैटर्न मॉक', ['mockNtpc', 'dailyQuiz']],
  ['Trigonometry & Heights and Distances', 'त्रिकोणमिति और ऊँचाई-दूरी', ['mathsNotes', 'trigonometry']],
  ['Awards & sports — last 6 months revision', 'पुरस्कार व खेल — पिछले 6 महीने का दोहराव', ['currentAffairs', 'awards-sports-books']],
  ['Data Interpretation & Statistics basics', 'डेटा व्याख्या और सांख्यिकी की मूल बातें', ['mathsNotes']],
  ['Algebra & Geometry essentials', 'बीजगणित और ज्यामिति के मुख्य सूत्र', ['mathsNotes']],
  ['Mixed Reasoning speed drill (all chapters)', 'मिश्रित रीज़निंग स्पीड ड्रिल (सभी अध्याय)', ['pyqExplorer', 'dailyQuiz']],
  ['Mixed General Awareness revision', 'मिश्रित सामान्य जागरूकता दोहराव', ['gaNotes', 'currentAffairs']],
  ['Full mock + mistake-diary revision', 'पूरा मॉक + गलती डायरी दोहराव', ['mockNtpc']],
  ['Weak-topic repair day (your lowest accuracy chapters)', 'कमज़ोर विषय सुधार दिवस (सबसे कम सटीकता वाले अध्याय)', ['pyqExplorer', 'dailyQuiz']],
  ['Final full mock + formula & fact revision', 'अंतिम पूरा मॉक + सूत्र व तथ्य दोहराव', ['mockNtpc', 'currentAffairs']],
];

const ALP_DAYS = [
  ['Number System, BODMAS & Simplification', 'संख्या पद्धति, BODMAS और सरलीकरण', ['mathsNotes', 'number-system']],
  ['Physics: Motion, Work-Energy & Sound (NCERT)', 'भौतिकी: गति, कार्य-ऊर्जा और ध्वनि (NCERT)', ['scienceNotes']],
  ['Analogy & Classification (Odd One Out)', 'सादृश्यता और वर्गीकरण (विषम चुनें)', ['reasoningNotes', 'analogy-classification']],
  ['Percentage, Ratio & Proportion', 'प्रतिशत, अनुपात और समानुपात', ['mathsNotes', 'ratio-proportion-mixture']],
  ['Chemistry: Reactions, Acids-Bases & Periodic Table', 'रसायन: अभिक्रियाएँ, अम्ल-क्षार और आवर्त सारणी', ['scienceNotes']],
  ['Series & Missing Numbers', 'श्रृंखला और लुप्त संख्या', ['reasoningNotes', 'series-missing-numbers']],
  ['Week 1 revision + CBT-1 sectional mock', 'पहले सप्ताह का दोहराव + CBT-1 सेक्शनल मॉक', ['mockAlp', 'dailyQuiz']],
  ['Biology: Cell, Nutrition & Human Body systems', 'जीव विज्ञान: कोशिका, पोषण और मानव शरीर तंत्र', ['scienceNotes']],
  ['Coding-Decoding & Letter Patterns', 'कूटलेखन और अक्षर पैटर्न', ['reasoningNotes', 'coding-decoding']],
  ['Simple & Compound Interest, Profit & Loss', 'साधारण-चक्रवृद्धि ब्याज, लाभ-हानि', ['mathsNotes']],
  ['Physics: Light, Electricity & Magnetism', 'भौतिकी: प्रकाश, विद्युत और चुंबकत्व', ['scienceNotes']],
  ['Blood Relations & Direction Sense', 'रक्त संबंध और दिशा ज्ञान', ['reasoningNotes', 'blood-relations-direction']],
  ['General Awareness: Polity & static GK', 'सामान्य जागरूकता: राजव्यवस्था और स्टैटिक GK', ['gaNotes', 'indian-polity']],
  ['Week 2 revision + full CBT-1 mock (75 questions)', 'दूसरे सप्ताह का दोहराव + पूरा CBT-1 मॉक (75 प्रश्न)', ['mockAlp', 'dailyQuiz']],
  ['Basic Science & Engineering: Units, Levers & Simple Machines', 'मूल विज्ञान व इंजीनियरिंग: मात्रक, उत्तोलक और सरल मशीनें', ['scienceNotes']],
  ['Time & Work, Time-Speed-Distance', 'समय-कार्य, समय-चाल-दूरी', ['mathsNotes']],
  ['Mathematical Operations, Syllogism & Venn Diagram', 'गणितीय संक्रियाएँ, न्याय-वाक्य और वेन आरेख', ['reasoningNotes', 'mathematical-operations']],
  ['Chemistry: Metals, Carbon Compounds & Everyday Chemistry', 'रसायन: धातुएँ, कार्बन यौगिक और दैनिक रसायन', ['scienceNotes']],
  ['Trigonometry & Heights and Distances', 'त्रिकोणमिति और ऊँचाई-दूरी', ['mathsNotes', 'trigonometry']],
  ['Awards, Sports & Current Affairs', 'पुरस्कार, खेल और करंट अफेयर्स', ['currentAffairs', 'awards-sports-books']],
  ['Week 3 revision + CBT-2 Part A pattern mock', 'तीसरे सप्ताह का दोहराव + CBT-2 Part A पैटर्न मॉक', ['mockAlp', 'dailyQuiz']],
  ['Engineering Drawing basics & IT Literacy (BSED)', 'इंजीनियरिंग ड्रॉइंग की मूल बातें व IT साक्षरता (BSED)', ['scienceNotes']],
  ['Algebra, Geometry & Mensuration essentials', 'बीजगणित, ज्यामिति और क्षेत्रमिति के मुख्य सूत्र', ['mathsNotes']],
  ['Science, Tech & Computers GK', 'विज्ञान, तकनीक और कंप्यूटर GK', ['gaNotes', 'science-tech-computers']],
  ['Mixed Reasoning speed drill (all chapters)', 'मिश्रित रीज़निंग स्पीड ड्रिल (सभी अध्याय)', ['pyqExplorer', 'dailyQuiz']],
  ['Mixed General Science revision (Physics/Chemistry/Biology)', 'मिश्रित सामान्य विज्ञान दोहराव (भौतिकी/रसायन/जीव)', ['scienceNotes']],
  ['Trade (Part B) revision — your ITI trade syllabus', 'ट्रेड (Part B) दोहराव — आपके ITI ट्रेड का सिलेबस', ['mockAlp']],
  ['Full CBT-1 mock + mistake-diary revision', 'पूरा CBT-1 मॉक + गलती डायरी दोहराव', ['mockAlp']],
  ['Weak-topic repair day (your lowest accuracy chapters)', 'कमज़ोर विषय सुधार दिवस (सबसे कम सटीकता वाले अध्याय)', ['pyqExplorer', 'dailyQuiz']],
  ['Final full mock + formula & fact revision', 'अंतिम पूरा मॉक + सूत्र व तथ्य दोहराव', ['mockAlp', 'currentAffairs']],
];

function resolveLink(key, examKey) {
  if (key === 'mockNtpc') return mockLink('ntpc-grad', 'NTPC mock tests', 'NTPC मॉक टेस्ट');
  if (key === 'mockAlp') return mockLink('alp', 'ALP mock tests', 'ALP मॉक टेस्ट');
  if (L[key]) return L[key];
  return topicLink(key);
}

function buildDays(defs, examKey) {
  return defs.map(([focusEn, focusHi, linkKeys], i) => {
    const day = i + 1;
    const isMockDay = /mock/i.test(focusEn);
    return {
      day,
      week: Math.floor(i / 7) + 1,
      focusEn,
      focusHi,
      tasksEn: isMockDay
        ? [
            'Attempt the mock in one sitting with the exam timer',
            'Review every wrong and unattempted question',
            'Revise the mistake diary entries from this week',
          ]
        : [
            `Study the notes for: ${focusEn}`,
            'Solve 25 previous-year questions from this topic',
            'Revise formulas/facts and note mistakes in the diary',
          ],
      tasksHi: isMockDay
        ? [
            'परीक्षा टाइमर के साथ एक बैठक में मॉक दें',
            'हर गलत और छूटे प्रश्न का हल देखें',
            'इस सप्ताह की गलती डायरी दोहराएँ',
          ]
        : [
            `नोट्स पढ़ें: ${focusHi}`,
            'इस विषय के 25 पिछले वर्षों के प्रश्न हल करें',
            'सूत्र/तथ्य दोहराएँ और गलतियाँ डायरी में नोट करें',
          ],
      links: [...linkKeys.map((k) => resolveLink(k, examKey)), L.dailyQuiz].filter(
        (l, idx, arr) => arr.findIndex((x) => x.href === l.href) === idx
      ),
    };
  });
}

export const STUDY_PLANS = [
  {
    slug: 'rrb-ntpc',
    examKey: 'ntpc',
    nameEn: 'RRB NTPC',
    nameHi: 'RRB NTPC',
    examHref: '/rrb-ntpc',
    examRoute: 'rrb-ntpc',
    patternEn: 'CBT-1: General Awareness 40, Mathematics 30, Reasoning 30 (100 questions, 90 minutes). CBT-2: GA 50, Maths 35, Reasoning 35.',
    patternHi: 'CBT-1: सामान्य जागरूकता 40, गणित 30, रीज़निंग 30 (100 प्रश्न, 90 मिनट)। CBT-2: GA 50, गणित 35, रीज़निंग 35।',
    days: buildDays(NTPC_DAYS, 'ntpc'),
  },
  {
    slug: 'rrb-alp',
    examKey: 'alp',
    nameEn: 'RRB ALP',
    nameHi: 'RRB ALP',
    examHref: '/rrb-alp',
    examRoute: 'rrb-alp',
    patternEn: 'CBT-1: Reasoning 25, Mathematics 20, General Science 20, General Awareness 10 (75 questions, 60 minutes). CBT-2 Part A adds Basic Science & Engineering.',
    patternHi: 'CBT-1: रीज़निंग 25, गणित 20, सामान्य विज्ञान 20, सामान्य जागरूकता 10 (75 प्रश्न, 60 मिनट)। CBT-2 Part A में मूल विज्ञान व इंजीनियरिंग भी है।',
    days: buildDays(ALP_DAYS, 'alp'),
  },
].map((plan) => ({
  ...plan,
  path: `/study-plan/${plan.slug}`,
  routeKey: `study-plan/${plan.slug}`,
  hiPath: `/hi/study-plan/${plan.slug}`,
  hiRouteKey: `hi/study-plan/${plan.slug}`,
}));

export function getStudyPlanBySlug(slug = '') {
  return STUDY_PLANS.find((p) => p.slug === String(slug || '').toLowerCase()) || null;
}

export function studyPlanFaqs(plan, lang = 'en') {
  if (lang === 'hi') {
    return [
      {
        q: `क्या यह ${plan.nameHi} 30-दिन योजना आधिकारिक है?`,
        a: 'नहीं। यह RailwayPrep की सुझाई गई दोहराव योजना है, जो सिलेबस और पिछले वर्षों के प्रश्नों के अध्याय-भार पर आधारित है। परीक्षा की तारीख़ या सिलेबस के लिए हमेशा आधिकारिक RRB नोटिफिकेशन देखें।',
      },
      {
        q: 'रोज़ कितना समय देना चाहिए?',
        a: 'हर दिन के तीन काम सामान्य गति से लगभग 2–3 घंटे में पूरे होते हैं। मॉक वाले दिन पूरा पेपर और उसका विश्लेषण ही मुख्य काम है।',
      },
      {
        q: 'क्या योजना की प्रगति सेव होती है?',
        a: 'हाँ। हर दिन के सामने टिक लगाने पर प्रगति आपके ब्राउज़र में सेव हो जाती है, ताकि आप वहीं से आगे बढ़ सकें जहाँ छोड़ा था।',
      },
      {
        q: 'क्या नोट्स और प्रश्न हिंदी में हैं?',
        a: 'हाँ। जुड़े हुए नोट्स, PYQ और मॉक टेस्ट हिंदी और अंग्रेज़ी दोनों में उपलब्ध हैं।',
      },
    ];
  }
  return [
    {
      q: `Is this ${plan.nameEn} 30-day plan official?`,
      a: `No. It is a suggested RailwayPrep revision plan built from the exam syllabus and chapter weightage across ${PYQ_ANALYSED_SHIFTS} analysed official RRB shift papers. Always check the official RRB notification for exam dates and syllabus.`,
    },
    {
      q: 'How much time should I study each day?',
      a: 'The three tasks for each day take roughly 2–3 hours at a normal pace. On mock days, the full paper plus its review is the main task.',
    },
    {
      q: 'Is my progress saved?',
      a: 'Yes. Ticking a day saves your progress in your browser, so you can continue from where you stopped. You can also print the checklist.',
    },
    {
      q: 'Are the notes and questions available in Hindi?',
      a: 'Yes. The linked notes, previous-year questions and mock tests support Hindi and English.',
    },
  ];
}
