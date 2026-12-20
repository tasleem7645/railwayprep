import React, { useEffect } from 'react';
import { ArrowRight, BookOpen, ChevronRight, FileCheck2, Gauge, GraduationCap, Layers, Play, Sparkles, Trophy, UserPlus } from 'lucide-react';
import { buildBreadcrumbListSchema, buildFaqPageSchema, injectPageJsonLd } from '../utils/seoConfig';
import { SEO_PAGE, SEO_CARD, SEO_MUTED, SEO_HERO } from './SeoTemplateShell';

// SSC Selection Post landing (/ssc-selection-post, /hi/ssc-selection-post).
// Phase-13 (2025) papers: 20 papers are included here — Matriculation 7,
// Higher Secondary 7, Graduation 6 (the 30 July 2025 Graduation paper is
// not available) — so this is honestly "20 papers", never "all shifts".
// 201 tests = 20 full + 80 sectional + 101 chapter-wise parts across 46
// level-wise chapters; 61 free / 140 PRO. Levels stay separate everywhere.
// Pattern: 100 Qs / 200 marks / 60 minutes, +2 / -0.50, Part-A General
// Intelligence 25, Part-B General Awareness 25, Part-C Quantitative
// Aptitude 25, Part-D English Language 25 with an English-only lock on
// Part-D. Phase-13 itself had a single 60-minute timer; the 15+15+15+15
// sectional timer with Submit Section is the current pattern (Phase-14
// onwards), so these Phase-13 papers are practised here with the current
// sectional timer — stated plainly on the page. Phase-13 carried 2,423
// tentative vacancies; Phase-15 has not been announced, so no firm date
// is claimed anywhere. Papers are previous-year questions compiled for
// practice; not an official SSC publication.
const COPY = {
  en: {
    crumb: 'SSC Selection Post',
    home: 'Home',
    badge: 'Phase-13 · 20 Papers (2025) · 201 Tests · 61 Free',
    heading: 'SSC Selection Post Mock Tests — 20 Phase-13 Papers, Matriculation, Higher Secondary & Graduation',
    intro:
      'Practise SSC Selection Post previous-year papers level by level: 20 papers of Phase-13 held from 24 to 31 July 2025 — Matriculation 7 papers, Higher Secondary 7 papers and Graduation 6 papers — as 20 full papers, 80 sectional tests and 101 chapter-wise sets across 46 level-wise chapters, 201 tests with solutions and leaderboard, 61 of them free. Every paper is 100 questions for 200 marks in 60 minutes: Part-A General Intelligence 25, Part-B General Awareness 25, Part-C Quantitative Aptitude 25 and Part-D English Language 25, with +2 for correct and −0.50 for wrong, and Part-D stays in English only, like the real exam. Phase-13 itself had a single 60-minute timer; from Phase-14 the exam uses a 15+15+15+15 sectional timer, so these Phase-13 papers are practised here with the current sectional timer and Submit Section, exactly as you will face it next. The three levels are kept fully separate — pick your level below. Phase-13 carried 2,423 tentative vacancies; Phase-15 has not been announced, so no firm date is claimed here.',
    chips: ['100 Qs · 200 Marks · 60 Mins', 'GI 25 + GA 25 + Quant 25 + English 25', '+2 / −0.50', '15+15+15+15 Sectional Timer (Current Pattern)', 'Part-D English Only', '2,423 Vacancies (Phase-13)'],
    tiles: [
      { icon: Play, title: 'Matriculation Level — 70 Tests', desc: '7 Phase-13 papers (24–31 July 2025, Shift 1) — 7 full papers, 28 sectional tests and 35 chapter-wise sets. The 31 July paper, its 4 sectional tests and every chapter Part 1 are free.', href: '/mock-tests?exam=ssc-selection-post-matric', tab: 'mock-tests', opts: { year: 'ssc-selection-post-matric' }, cta: 'Open Matriculation Tests' },
      { icon: Play, title: 'Higher Secondary Level — 70 Tests', desc: '7 Phase-13 papers (24–31 July 2025, Shift 2) — 7 full papers, 28 sectional tests and 35 chapter-wise sets. The 31 July paper, its 4 sectional tests and every chapter Part 1 are free.', href: '/mock-tests?exam=ssc-selection-post-hs', tab: 'mock-tests', opts: { year: 'ssc-selection-post-hs' }, cta: 'Open Higher Secondary Tests' },
      { icon: GraduationCap, title: 'Graduation Level — 61 Tests', desc: '6 Phase-13 papers (24–31 July 2025, Shift 3; the 30 July Graduation paper is not available) — 6 full papers, 24 sectional tests and 31 chapter-wise sets. The 31 July paper, its 4 sectional tests and every chapter Part 1 are free.', href: '/mock-tests?exam=ssc-selection-post-grad', tab: 'mock-tests', opts: { year: 'ssc-selection-post-grad' }, cta: 'Open Graduation Tests' },
      { icon: UserPlus, title: 'Create Free Account', desc: 'Sign up free to save your scores, leaderboard rank, streak and mistake notebook across full, sectional and chapter-wise Selection Post tests.', href: '/signup', tab: 'signup', cta: 'Sign Up Free' },
      { icon: FileCheck2, title: 'Answer Key Checker', desc: 'Check your Selection Post CBE score (+2 / −0.50) level-wise — Matriculation, Higher Secondary or Graduation — with post-wise cutoff guidance after the exam.', href: '/tools/ssc-selection-post-answer-key-calculator', tab: 'tools/ssc-selection-post-answer-key-calculator', cta: 'Open Checker' },
      { icon: Trophy, title: 'SSC Leaderboard — Selection Post Board', desc: 'Every test you submit joins the leaderboard automatically. See your All-India rank on the separate SSC Selection Post board.', href: '/leaderboard', tab: 'leaderboard', cta: 'See Leaderboard' },
      { icon: Gauge, title: 'Other SSC Exams — GD, MTS, CGL, CHSL & Delhi Police', desc: 'SSC GD Constable (965 tests, 102 shifts), SSC MTS & Havaldar (409 tests), SSC CGL Tier-I + Tier-II (658 tests), SSC CHSL (1,261 tests) and SSC Delhi Police Constable (383 tests) are in the separate SSC section.', href: '/ssc-gd', tab: 'ssc-gd', cta: 'Open SSC GD', wide: true },
    ],
    patternTitle: 'SSC Selection Post Exam Pattern',
    patternNote: 'One computer-based exam (CBE) of 100 questions for 200 marks in 60 minutes, in four parts of 25 questions each: Part-A General Intelligence, Part-B General Awareness, Part-C Quantitative Aptitude (Basic Arithmetic Skill) and Part-D English Language (Basic Knowledge). Marking is +2 for correct and −0.50 for wrong. Part-D is in English only — it does not switch to Hindi — while Parts A–C can be switched between Hindi and English. The level depends on the post: Matriculation (10th), Higher Secondary (10+2) or Graduation & above, each with its own paper. Phase-13 (2025) had a single 60-minute timer; from Phase-14 the same 60 minutes run as a 15+15+15+15 sectional timer, one part at a time, so the Phase-13 papers on this page are practised with the current sectional timer and Submit Section. Merit is the normalised CBE score, post-wise; minimum qualifying marks are UR 30%, OBC/EWS 25% and 20% for other categories, and a skill test applies only to posts that require it (qualifying). Phase-13 had 2,423 tentative vacancies. Phase-15 has not been announced — check ssc.gov.in for the official schedule.',
    tableHead: ['Part', 'Subject', 'Questions', 'Marks'],
    rows: [
      ['Part-A', 'General Intelligence', '25', '50'],
      ['Part-B', 'General Awareness', '25', '50'],
      ['Part-C', 'Quantitative Aptitude (Basic Arithmetic Skill)', '25', '50'],
      ['Part-D', 'English Language (Basic Knowledge) — English only', '25', '50'],
      ['Total', '100 questions · 60 minutes · +2 / −0.50 · 15+15+15+15 sectional timer (current pattern)', '100', '200'],
    ],
    syllabusTitle: 'What to Study, Part by Part',
    syllabus: [
      ['Part-A · General Intelligence (25)', 'Analogy, classification and relations, coding-decoding, series, mathematical operations, syllogism and logic — level-wise chapter sets keep Matriculation, Higher Secondary and Graduation difficulty separate.'],
      ['Part-B · General Awareness (25)', 'Current affairs and static GK, Indian polity and history, geography, Indian economy and general science.'],
      ['Part-C · Quantitative Aptitude (25)', 'Arithmetic — percentage, ratio, time and interest — algebra and number system, geometry and mensuration, trigonometry and data interpretation at Higher Secondary and Graduation level.'],
      ['Part-D · English Language (25, English only)', 'Grammar — error spotting, voice and speech — vocabulary (synonyms, antonyms, idioms), reading comprehension and para jumbles. This part never switches to Hindi, in the exam or here.'],
    ],
    honestyTitle: 'How These Papers Are Prepared',
    honesty:
      'These are previous-year questions (PYQs) compiled for practice from previous-year paper collections, with the level, date and shift shown on every paper; answers are verified question by question and solutions are written by RailwayPrep in Hindi and English. This is a practice compilation by RailwayPrep, not an official SSC publication, and no paper here is claimed as an official paper. 20 Phase-13 papers are included — Matriculation 7, Higher Secondary 7 and Graduation 6; the 30 July 2025 Graduation paper and the later re-exam shifts are not available from free sources, so they are not included and this series is honestly 20 papers — never claimed as all shifts. Every full paper is complete and scored out of 100 questions. The Phase-13 exam itself ran on a single 60-minute timer; the 15+15+15+15 sectional timer used here is the current pattern from Phase-14 onwards, applied so your practice matches the exam you will actually face. No firm date for Phase-15 is announced on this page — SSC has not published the Phase-15 notice, so check ssc.gov.in for the official schedule.',
    faqs: [
      { q: 'What is the SSC Selection Post exam pattern?', a: '100 questions for 200 marks in 60 minutes: Part-A General Intelligence 25, Part-B General Awareness 25, Part-C Quantitative Aptitude 25 and Part-D English Language 25. Marking is +2 for correct and −0.50 for wrong. The level — Matriculation, Higher Secondary or Graduation — depends on the post.' },
      { q: 'Is there a sectional timer? Phase-13 had a single timer, right?', a: 'Phase-13 (2025) had a single 60-minute timer. From Phase-14 the exam uses a 15+15+15+15 sectional timer — 15 minutes per part, each part locks when its time ends. These Phase-13 papers are practised here with the current sectional timer and Submit Section so your preparation matches the present pattern.' },
      { q: 'Is Part-D English only?', a: 'Yes. Part-D English Language stays in English only, like the real exam — it does not switch to Hindi. Parts A–C can be switched between Hindi and English anytime.' },
      { q: 'How many papers and tests are available here?', a: '20 Phase-13 papers — Matriculation 7, Higher Secondary 7 and Graduation 6 — as 20 full papers, 80 sectional tests and 101 chapter-wise sets across 46 level-wise chapters: 201 tests in total. The 30 July 2025 Graduation paper is not available, so this is 20 papers, not all shifts.' },
      { q: 'Which Selection Post tests are free?', a: '61 tests are free: the latest (31 July 2025) full paper at each of the three levels, their 12 sectional tests, and Part 1 of every chapter-wise set. The remaining 140 tests unlock with Pass Pro.' },
      { q: 'How many vacancies were there, and when is Phase-15?', a: 'Phase-13 carried 2,423 tentative vacancies across Matriculation, Higher Secondary and Graduation posts. Phase-15 has not been announced, so no firm date is claimed here — check ssc.gov.in for the official notification.' },
    ],
    faqTitle: 'Frequently Asked Questions',
    counterpart: { href: '/hi/ssc-selection-post', route: 'hi/ssc-selection-post', label: 'हिंदी' },
    langLabel: 'English',
  },
  hi: {
    crumb: 'SSC Selection Post',
    home: 'होम',
    badge: 'Phase-13 · 20 पेपर (2025) · 201 टेस्ट · 61 मुफ़्त',
    heading: 'SSC Selection Post मॉक टेस्ट — Phase-13 के 20 पेपर, मैट्रिकुलेशन, हायर सेकेंडरी व ग्रेजुएशन',
    intro:
      'SSC Selection Post के पिछले वर्ष के पेपर स्तर-दर-स्तर हल करें: 24 से 31 जुलाई 2025 के बीच आयोजित Phase-13 के 20 पेपर — मैट्रिकुलेशन 7 पेपर, हायर सेकेंडरी 7 पेपर और ग्रेजुएशन 6 पेपर — 20 फुल पेपर, 80 सेक्शनल टेस्ट और 46 स्तर-वार अध्यायों के 101 अध्यायवार सेट के रूप में, समाधान और लीडरबोर्ड के साथ कुल 201 टेस्ट, जिनमें 61 मुफ़्त हैं। हर पेपर 60 मिनट में 200 अंकों के 100 प्रश्न का है: Part-A सामान्य बुद्धिमत्ता 25, Part-B सामान्य जागरूकता 25, Part-C मात्रात्मक योग्यता 25 और Part-D English Language 25, सही पर +2 और गलत पर −0.50, और Part-D असली परीक्षा की तरह केवल English में रहता है। Phase-13 में स्वयं एक ही 60 मिनट का टाइमर था; Phase-14 से परीक्षा में 15+15+15+15 सेक्शनल टाइमर चलता है, इसलिए ये Phase-13 पेपर यहाँ वर्तमान सेक्शनल टाइमर और Submit Section के साथ हल होते हैं, बिल्कुल वैसे ही जैसे आगे आपको मिलेगा। तीनों स्तर पूरी तरह अलग रखे गए हैं — नीचे अपना स्तर चुनें। Phase-13 में 2,423 संभावित रिक्तियाँ थीं; Phase-15 अभी घोषित नहीं हुआ है, इसलिए यहाँ कोई निश्चित तिथि नहीं बताई गई है।',
    chips: ['100 प्रश्न · 200 अंक · 60 मिनट', 'GI 25 + GA 25 + Quant 25 + English 25', '+2 / −0.50', '15+15+15+15 सेक्शनल टाइमर (वर्तमान पैटर्न)', 'Part-D केवल English', '2,423 रिक्तियाँ (Phase-13)'],
    tiles: [
      { icon: Play, title: 'मैट्रिकुलेशन स्तर — 70 टेस्ट', desc: 'Phase-13 के 7 पेपर (24–31 जुलाई 2025, Shift 1) — 7 फुल पेपर, 28 सेक्शनल टेस्ट और 35 अध्यायवार सेट। 31 जुलाई का पेपर, उसके 4 सेक्शनल टेस्ट और हर अध्याय का Part 1 मुफ़्त है।', href: '/mock-tests?exam=ssc-selection-post-matric', tab: 'mock-tests', opts: { year: 'ssc-selection-post-matric' }, cta: 'मैट्रिकुलेशन टेस्ट खोलें' },
      { icon: Play, title: 'हायर सेकेंडरी स्तर — 70 टेस्ट', desc: 'Phase-13 के 7 पेपर (24–31 जुलाई 2025, Shift 2) — 7 फुल पेपर, 28 सेक्शनल टेस्ट और 35 अध्यायवार सेट। 31 जुलाई का पेपर, उसके 4 सेक्शनल टेस्ट और हर अध्याय का Part 1 मुफ़्त है।', href: '/mock-tests?exam=ssc-selection-post-hs', tab: 'mock-tests', opts: { year: 'ssc-selection-post-hs' }, cta: 'हायर सेकेंडरी टेस्ट खोलें' },
      { icon: GraduationCap, title: 'ग्रेजुएशन स्तर — 61 टेस्ट', desc: 'Phase-13 के 6 पेपर (24–31 जुलाई 2025, Shift 3; 30 जुलाई का ग्रेजुएशन पेपर उपलब्ध नहीं है) — 6 फुल पेपर, 24 सेक्शनल टेस्ट और 31 अध्यायवार सेट। 31 जुलाई का पेपर, उसके 4 सेक्शनल टेस्ट और हर अध्याय का Part 1 मुफ़्त है।', href: '/mock-tests?exam=ssc-selection-post-grad', tab: 'mock-tests', opts: { year: 'ssc-selection-post-grad' }, cta: 'ग्रेजुएशन टेस्ट खोलें' },
      { icon: UserPlus, title: 'मुफ़्त खाता बनाएँ', desc: 'मुफ़्त साइन अप करें और फुल, सेक्शनल व अध्यायवार Selection Post टेस्ट में अपने स्कोर, लीडरबोर्ड रैंक, स्ट्रीक और गलती नोटबुक सहेजें।', href: '/signup', tab: 'signup', cta: 'मुफ़्त साइन अप करें' },
      { icon: FileCheck2, title: 'आंसर की चेकर', desc: 'परीक्षा के बाद अपना Selection Post CBE स्कोर (+2 / −0.50) स्तर-वार — मैट्रिकुलेशन, हायर सेकेंडरी या ग्रेजुएशन — देखें, पद-वार कटऑफ मार्गदर्शन के साथ।', href: '/tools/ssc-selection-post-answer-key-calculator', tab: 'tools/ssc-selection-post-answer-key-calculator', cta: 'चेकर खोलें' },
      { icon: Trophy, title: 'SSC लीडरबोर्ड — Selection Post बोर्ड', desc: 'आपका हर सबमिट किया टेस्ट अपने आप लीडरबोर्ड में जुड़ता है। अलग SSC Selection Post बोर्ड पर अपनी अखिल भारतीय रैंक देखें।', href: '/leaderboard', tab: 'leaderboard', cta: 'लीडरबोर्ड देखें' },
      { icon: Gauge, title: 'अन्य SSC परीक्षा — GD, MTS, CGL, CHSL व Delhi Police', desc: 'SSC GD कांस्टेबल (567 टेस्ट, 60 शिफ्ट), SSC MTS व हवलदार (409 टेस्ट), SSC CGL Tier-I + Tier-II (658 टेस्ट), SSC CHSL (532 टेस्ट) और SSC Delhi Police Constable (383 टेस्ट) अलग SSC अनुभाग में हैं।', href: '/hi/ssc-gd', tab: 'hi/ssc-gd', cta: 'SSC GD खोलें', wide: true },
    ],
    patternTitle: 'SSC Selection Post परीक्षा पैटर्न',
    patternNote: 'एक कंप्यूटर आधारित परीक्षा (CBE): 60 मिनट में 200 अंकों के 100 प्रश्न, 25-25 प्रश्नों के चार भागों में — Part-A सामान्य बुद्धिमत्ता, Part-B सामान्य जागरूकता, Part-C मात्रात्मक योग्यता (मूल अंकगणित कौशल) और Part-D English Language (मूल ज्ञान)। सही उत्तर पर +2 और गलत पर −0.50 है। Part-D केवल English में होता है — वह हिंदी में नहीं बदलता — जबकि Part A–C हिंदी और English के बीच बदले जा सकते हैं। स्तर पद पर निर्भर करता है: मैट्रिकुलेशन (10वीं), हायर सेकेंडरी (10+2) या ग्रेजुएशन व उससे ऊपर, हर स्तर का अपना पेपर। Phase-13 (2025) में एक ही 60 मिनट का टाइमर था; Phase-14 से वही 60 मिनट 15+15+15+15 सेक्शनल टाइमर के रूप में चलते हैं, एक बार में एक भाग, इसलिए इस पेज के Phase-13 पेपर वर्तमान सेक्शनल टाइमर और Submit Section के साथ हल होते हैं। मेरिट सामान्यीकृत CBE स्कोर से, पद-वार तय होती है; न्यूनतम अर्हक अंक UR 30%, OBC/EWS 25% और अन्य श्रेणियों के लिए 20% हैं, और कौशल परीक्षा केवल उन्हीं पदों के लिए है जिनमें वह आवश्यक है (अर्हक)। Phase-13 में 2,423 संभावित रिक्तियाँ थीं। Phase-15 अभी घोषित नहीं हुआ है — आधिकारिक कार्यक्रम के लिए ssc.gov.in देखें।',
    tableHead: ['भाग', 'विषय', 'प्रश्न', 'अंक'],
    rows: [
      ['Part-A', 'सामान्य बुद्धिमत्ता', '25', '50'],
      ['Part-B', 'सामान्य जागरूकता', '25', '50'],
      ['Part-C', 'मात्रात्मक योग्यता (मूल अंकगणित कौशल)', '25', '50'],
      ['Part-D', 'English Language (मूल ज्ञान) — केवल English', '25', '50'],
      ['कुल', '100 प्रश्न · 60 मिनट · +2 / −0.50 · 15+15+15+15 सेक्शनल टाइमर (वर्तमान पैटर्न)', '100', '200'],
    ],
    syllabusTitle: 'भाग-दर-भाग क्या पढ़ें',
    syllabus: [
      ['Part-A · सामान्य बुद्धिमत्ता (25)', 'सादृश्यता, वर्गीकरण व संबंध, कोडिंग-डिकोडिंग, श्रृंखला, गणितीय संक्रियाएँ, न्यायवाक्य व तर्क — स्तर-वार अध्याय सेट मैट्रिकुलेशन, हायर सेकेंडरी और ग्रेजुएशन की कठिनाई अलग रखते हैं।'],
      ['Part-B · सामान्य जागरूकता (25)', 'समसामयिक घटनाएँ व स्थैतिक GK, भारतीय राजव्यवस्था व इतिहास, भूगोल, भारतीय अर्थव्यवस्था और सामान्य विज्ञान।'],
      ['Part-C · मात्रात्मक योग्यता (25)', 'अंकगणित — प्रतिशत, अनुपात, समय व ब्याज — बीजगणित व संख्या पद्धति, ज्यामिति व क्षेत्रमिति, हायर सेकेंडरी व ग्रेजुएशन स्तर पर त्रिकोणमिति व आंकड़ा विश्लेषण।'],
      ['Part-D · English Language (25, केवल English)', 'Grammar — त्रुटि पहचान, voice व speech — शब्दावली (synonyms, antonyms, idioms), reading comprehension व para jumbles। यह भाग परीक्षा में भी हिंदी में नहीं बदलता और यहाँ भी नहीं।'],
    ],
    honestyTitle: 'ये पेपर कैसे तैयार किए गए हैं',
    honesty:
      'ये पिछले वर्ष के प्रश्न (PYQ) हैं, जो अभ्यास के लिए पिछले वर्ष के पेपर संग्रहों से संकलित हैं और हर पेपर पर स्तर, तिथि व शिफ्ट दी गई है; हर उत्तर प्रश्न-दर-प्रश्न सत्यापित है और समाधान RailwayPrep द्वारा हिंदी और English में लिखे गए हैं। यह RailwayPrep का अभ्यास संकलन है, SSC का आधिकारिक प्रकाशन नहीं, और यहाँ किसी पेपर को आधिकारिक पेपर नहीं बताया गया है। Phase-13 के 20 पेपर शामिल हैं — मैट्रिकुलेशन 7, हायर सेकेंडरी 7 और ग्रेजुएशन 6; 30 जुलाई 2025 का ग्रेजुएशन पेपर और बाद की पुनः परीक्षा शिफ्ट मुफ़्त स्रोतों से उपलब्ध नहीं हैं, इसलिए वे शामिल नहीं हैं और यह श्रृंखला ईमानदारी से 20 पेपर है — कभी सभी शिफ्ट नहीं बताई गई है। हर फुल पेपर पूरा है और 100 प्रश्नों में स्कोर होता है। Phase-13 परीक्षा स्वयं एक ही 60 मिनट के टाइमर पर हुई थी; यहाँ उपयोग किया गया 15+15+15+15 सेक्शनल टाइमर Phase-14 से लागू वर्तमान पैटर्न है, ताकि आपका अभ्यास उसी परीक्षा जैसा हो जिसका आप वास्तव में सामना करेंगे। इस पेज पर Phase-15 की कोई निश्चित तिथि नहीं दी गई है — SSC ने Phase-15 नोटिस प्रकाशित नहीं किया है, इसलिए आधिकारिक कार्यक्रम के लिए ssc.gov.in देखें।',
    faqs: [
      { q: 'SSC Selection Post का परीक्षा पैटर्न क्या है?', a: '60 मिनट में 200 अंकों के 100 प्रश्न: Part-A सामान्य बुद्धिमत्ता 25, Part-B सामान्य जागरूकता 25, Part-C मात्रात्मक योग्यता 25 और Part-D English Language 25। सही उत्तर पर +2 और गलत पर −0.50 है। स्तर — मैट्रिकुलेशन, हायर सेकेंडरी या ग्रेजुएशन — पद पर निर्भर करता है।' },
      { q: 'क्या सेक्शनल टाइमर है? Phase-13 में तो एक ही टाइमर था?', a: 'Phase-13 (2025) में एक ही 60 मिनट का टाइमर था। Phase-14 से परीक्षा में 15+15+15+15 सेक्शनल टाइमर चलता है — हर भाग के लिए 15 मिनट, समय खत्म होते ही वह भाग लॉक हो जाता है। ये Phase-13 पेपर यहाँ वर्तमान सेक्शनल टाइमर और Submit Section के साथ हल होते हैं ताकि आपकी तैयारी वर्तमान पैटर्न जैसी हो।' },
      { q: 'क्या Part-D केवल English में होता है?', a: 'हाँ। Part-D English Language असली परीक्षा की तरह केवल English में रहता है — वह हिंदी में नहीं बदलता। Part A–C कभी भी हिंदी व English के बीच बदले जा सकते हैं।' },
      { q: 'यहाँ कितने पेपर और कितने टेस्ट उपलब्ध हैं?', a: 'Phase-13 के 20 पेपर — मैट्रिकुलेशन 7, हायर सेकेंडरी 7 और ग्रेजुएशन 6 — 20 फुल पेपर, 80 सेक्शनल टेस्ट और 46 स्तर-वार अध्यायों के 101 अध्यायवार सेट के रूप में: कुल 201 टेस्ट। 30 जुलाई 2025 का ग्रेजुएशन पेपर उपलब्ध नहीं है, इसलिए यह 20 पेपर हैं, सभी शिफ्ट नहीं।' },
      { q: 'कौन-से Selection Post टेस्ट मुफ़्त हैं?', a: '61 टेस्ट मुफ़्त हैं: तीनों स्तरों पर नवीनतम (31 जुलाई 2025) फुल पेपर, उनके 12 सेक्शनल टेस्ट और हर अध्यायवार सेट का Part 1। शेष 140 टेस्ट Pass Pro से खुलते हैं।' },
      { q: 'कितनी रिक्तियाँ थीं और Phase-15 कब आएगा?', a: 'Phase-13 में मैट्रिकुलेशन, हायर सेकेंडरी व ग्रेजुएशन पदों पर कुल 2,423 संभावित रिक्तियाँ थीं। Phase-15 अभी घोषित नहीं हुआ है, इसलिए यहाँ कोई निश्चित तिथि नहीं बताई गई है — आधिकारिक अधिसूचना के लिए ssc.gov.in देखें।' },
    ],
    faqTitle: 'अक्सर पूछे जाने वाले प्रश्न',
    counterpart: { href: '/ssc-selection-post', route: 'ssc-selection-post', label: 'English' },
    langLabel: 'हिंदी',
  },
};

export default function SscSelectionPostLandingView({ routeKey = 'ssc-selection-post', onNavigateTab }) {
  const lang = String(routeKey).startsWith('hi/') ? 'hi' : 'en';
  const L = COPY[lang];

  useEffect(
    () =>
      injectPageJsonLd([
        buildFaqPageSchema(L.faqs),
        buildBreadcrumbListSchema([
          { name: L.home, path: lang === 'hi' ? '/hi' : '/' },
          { name: L.crumb, path: `/${routeKey}` },
        ]),
      ]),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [routeKey]
  );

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
            <span className="text-[#111827] dark:text-[#F8FAFC] font-semibold">{L.crumb}</span>
          </nav>
          <p className="text-[13.5px] text-[#64748B] dark:text-[#94A3B8]">
            <span className="font-semibold text-[#111827] dark:text-[#F8FAFC]">{L.langLabel}</span>
            {' | '}
            <a href={L.counterpart.href} onClick={nav(L.counterpart.route)} className="font-bold text-[#C24E0A] dark:text-[#FB923C] hover:underline">{L.counterpart.label}</a>
          </p>
        </div>

        <section className={SEO_HERO}>
          <div className="flex flex-wrap items-center gap-2 mb-3">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#EA580C] text-white rp-keep-white text-[11px] font-black uppercase tracking-wider">
              <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
              {L.badge}
            </span>
            <span className="px-3 py-1 rounded-full bg-white/10 border border-white/15 text-slate-200 text-[11px] font-bold">
              {lang === 'hi' ? 'द्विभाषी (हिंदी + English) CBT · Part-D केवल English' : 'Bilingual (Hindi + English) CBT · Part-D English Only'}
            </span>
          </div>
          <h1 className="font-display text-[27px] sm:text-[36px] font-black tracking-tight text-white leading-tight">{L.heading}</h1>
          <p className="mt-3 text-[15px] sm:text-[16.5px] text-slate-300 leading-relaxed max-w-3xl">{L.intro}</p>
          <div className="mt-5 flex flex-wrap gap-2">
            {L.chips.map((chip) => (
              <span key={chip} className="px-3 py-1.5 rounded-full bg-white/10 border border-white/15 text-slate-100 text-[12.5px] font-bold">{chip}</span>
            ))}
          </div>
        </section>

        {/* Level tiles first, then free-first action tiles, right below the hero */}
        <section className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4 mt-5" aria-label={lang === 'hi' ? 'SSC Selection Post त्वरित लिंक' : 'SSC Selection Post quick links'}>
          {L.tiles.map((tile) => (
            <a
              key={tile.title}
              href={tile.href}
              onClick={nav(tile.tab, tile.opts)}
              className={`${SEO_CARD} block p-4 sm:p-5 hover:border-[#EA580C] transition-colors group ${tile.wide ? 'sm:col-span-2' : ''}`}
            >
              <span className="inline-flex items-center justify-center w-10 h-10 rounded-xl bg-[#FFF3EC] dark:bg-[#EA580C]/15 text-[#C24E0A] dark:text-[#FB923C] mb-2.5">
                <tile.icon className="w-5 h-5" aria-hidden="true" />
              </span>
              <span className="block text-[16px] font-extrabold text-[#111827] dark:text-[#F8FAFC]">{tile.title}</span>
              <span className={`block mt-1 text-[13.5px] leading-relaxed ${SEO_MUTED}`}>{tile.desc}</span>
              <span className="mt-3 inline-flex items-center gap-1.5 text-[13.5px] font-extrabold text-[#C24E0A] dark:text-[#FB923C] group-hover:underline">
                {tile.cta} <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </span>
            </a>
          ))}
        </section>

        <section className={`${SEO_CARD} mt-5 p-4 sm:p-6`}>
          <h2 className="text-[20px] sm:text-[24px] font-extrabold tracking-tight">{L.patternTitle}</h2>
          <p className={`mt-2 text-[14.5px] leading-relaxed ${SEO_MUTED}`}>{L.patternNote}</p>
          <div className="mt-4 overflow-x-auto">
            <table className="w-full text-left text-[14px] min-w-[520px]">
              <thead>
                <tr className="border-b border-[#DFE3E8] dark:border-[#252B3B] text-[#64748B] dark:text-[#94A3B8]">
                  {L.tableHead.map((h) => (
                    <th key={h} className="py-2.5 pr-4 font-bold">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {L.rows.map((row, i) => (
                  <tr key={row[0]} className={i === L.rows.length - 1 ? 'font-extrabold text-[#C24E0A] dark:text-[#FB923C]' : 'border-b border-[#EEF2F6] dark:border-[#1B2230]'}>
                    <td className="py-2.5 pr-4">{row[0]}</td>
                    <td className="py-2.5 pr-4">{row[1]}</td>
                    <td className="py-2.5 pr-4 tabular-nums">{row[2]}</td>
                    <td className="py-2.5 tabular-nums">{row[3]}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <section className="mt-5">
          <h2 className="text-[20px] sm:text-[24px] font-extrabold tracking-tight flex items-center gap-2">
            <BookOpen className="w-5 h-5 text-[#EA580C]" aria-hidden="true" /> {L.syllabusTitle}
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4 mt-3">
            {L.syllabus.map(([title, desc]) => (
              <div key={title} className={`${SEO_CARD} p-4 sm:p-5`}>
                <h3 className="text-[15.5px] font-extrabold">{title}</h3>
                <p className={`mt-1.5 text-[13.5px] leading-relaxed ${SEO_MUTED}`}>{desc}</p>
              </div>
            ))}
          </div>
        </section>

        <section className={`${SEO_CARD} mt-5 p-4 sm:p-6`}>
          <h2 className="text-[18px] sm:text-[20px] font-extrabold tracking-tight">{L.honestyTitle}</h2>
          <p className={`mt-2 text-[14.5px] leading-relaxed ${SEO_MUTED}`}>{L.honesty}</p>
        </section>

        <section className="mt-6">
          <h2 className="text-[20px] sm:text-[24px] font-extrabold tracking-tight">{L.faqTitle}</h2>
          <div className="mt-3 space-y-3">
            {L.faqs.map((faq) => (
              <details key={faq.q} className={`${SEO_CARD} p-4 sm:p-5 group`}>
                <summary className="cursor-pointer text-[15px] font-extrabold list-none flex items-center justify-between gap-3">
                  {faq.q}
                  <ChevronRight className="w-4 h-4 shrink-0 text-[#EA580C] transition-transform group-open:rotate-90" aria-hidden="true" />
                </summary>
                <p className={`mt-2.5 text-[14px] leading-relaxed ${SEO_MUTED}`}>{faq.a}</p>
              </details>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
