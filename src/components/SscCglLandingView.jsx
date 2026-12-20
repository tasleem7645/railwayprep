import React, { useEffect } from 'react';
import { ArrowRight, BookOpen, ChevronRight, FileCheck2, Gauge, Keyboard, Layers, Play, Sparkles, UserPlus } from 'lucide-react';
import { buildBreadcrumbListSchema, buildFaqPageSchema, injectPageJsonLd } from '../utils/seoConfig';
import { SEO_PAGE, SEO_CARD, SEO_MUTED, SEO_HERO } from './SeoTemplateShell';

// SSC CGL Tier-II landing (/ssc-cgl-tier-2, /hi/ssc-cgl-tier-2). Paper-I:
// 150 Qs, merit 390 (Section-I 180 + Section-II 210), Computer qualifying,
// sectional timer 30/30/40/20/15, English section English only. JSO Paper-II
// and AAO Paper-III: 100 Qs, +2/-0.50, combined merit /590. DEST qualifying.
// Papers are previous-year questions (held-on dates shown) compiled for
// practice; not an official SSC publication. The 2025-cycle JSO Statistics
// paper is not available from any free source and is not claimed here.
const COPY = {
  en: {
    crumb: 'SSC CGL Tier-II',
    home: 'Home',
    badge: '13 Papers (2022–2025 Cycles) · 160 Tests · 86 Free',
    heading: 'SSC CGL Tier-II — Paper-I, JSO, AAO & DEST Mock Tests',
    intro:
      'Practise SSC CGL Tier-II previous-year papers exactly on the real pattern: 8 Paper-I papers (2025, 2024, 2023 and 2022 cycles, held-on dates shown), 3 JSO Statistics papers and 2 AAO Paper-III papers — 13 full papers, 44 sectional tests and 103 chapter-wise sets, 160 tests with solutions and leaderboard. Paper-I merit is 390 with the sectional timer 30/30/40/20/15 and Computer Knowledge qualifying; JSO and AAO combined merit is 590. Maths, Reasoning, General Awareness, Statistics, Finance and Economics are bilingual (Hindi + English); the English section stays in English only, exactly like the real exam.',
    chips: ['Paper-I: 150 Qs · Merit 390', 'Sectional Timer 30/30/40/20/15', 'Computer: Qualifying', 'JSO / AAO: Merit 590', '+3 / −1 · JSO-AAO +2 / −0.50', 'English Section: English Only'],
    tiles: [
      { icon: Play, title: 'Free Paper-I Full Mock (2025 Cycle)', desc: 'Paper-I held on 19 Jan 2026 — full 150 questions with the real sectional timer, merit /390 and Computer qualifying. Its 5 sectional tests are also free.', href: '/mock-tests?exam=ssc-cgl', tab: 'mock-tests', opts: { year: 'ssc-cgl' }, cta: 'Start Free Mock' },
      { icon: UserPlus, title: 'Create Free Account', desc: 'Sign up free to save your scores, leaderboard rank, streak and mistake notebook across Paper-I, JSO, AAO and chapter-wise tests.', href: '/signup', tab: 'signup', cta: 'Sign Up Free' },
      { icon: Layers, title: 'JSO Statistics + AAO Paper-III', desc: 'JSO 2024 full paper and AAO 2023 full paper are free. JSO 2023/2022, AAO 2022, AAO sectionals and every chapter Part 1 are included — 86 free tests in total.', href: '/mock-tests?exam=ssc-cgl', tab: 'mock-tests', opts: { year: 'ssc-cgl' }, cta: 'Browse 160 Tests' },
      { icon: Keyboard, title: 'DEST Typing Practice (Free)', desc: 'Section-IV Data Entry Speed Test: about 2,000 key depressions in 15 minutes, qualifying. Practise with timer, key-depression count and error percentage against your category cap.', href: '/tools/ssc-cgl-dest-typing-test', tab: 'tools/ssc-cgl-dest-typing-test', cta: 'Start DEST Practice' },
      { icon: FileCheck2, title: 'Answer Key Checker', desc: 'Check your Tier-II merit score — Paper-I /390, JSO /590 and AAO /590 — with sectional qualifying status and expected cutoff after the exam.', href: '/tools/ssc-cgl-answer-key-calculator', tab: 'tools/ssc-cgl-answer-key-calculator', cta: 'Open Checker' },
      { icon: Play, title: 'Tier-I — 53 Shifts (2026 Cycle)', desc: '53 shifts held 30 Sep–28 Oct 2026 as 498 tests, 77 free: 100 questions, 200 marks, 15+15+15+15 sectional timer, shortlisting only.', href: '/ssc-cgl-tier-1', tab: 'ssc-cgl-tier-1', cta: 'Open Tier-I' },
      { icon: Gauge, title: 'Other SSC Exams — GD, MTS, CHSL & Delhi Police', desc: 'SSC GD Constable (965 tests, 102 shifts), SSC MTS & Havaldar (409 tests, 36 shifts), SSC CHSL Tier-I + Tier-II (1,261 tests) and SSC Delhi Police Constable (383 tests, 39 shifts) are in the separate SSC section.', href: '/ssc-gd', tab: 'ssc-gd', cta: 'Open SSC GD' },
    ],
    patternTitle: 'SSC CGL Tier-II Paper-I Exam Pattern',
    patternNote: 'Paper-I has 150 questions in five sections, each with its own hard time limit — Maths 30, Reasoning 30, English 40, General Awareness 20 and Computer 15 minutes. A section locks when its time ends and unused time does not carry forward. Merit is Section-I (180) + Section-II (210) = 390. Computer Knowledge (Section-III) and DEST (Section-IV) are qualifying only, and every section must be qualified separately: UR 30%, OBC/EWS 25%, all other categories 20%. The English section is in English only.',
    tableHead: ['Section', 'Subject', 'Questions', 'Marks'],
    rows: [
      ['Section-I (30 + 30 min)', 'Mathematical Abilities + Reasoning & General Intelligence', '30 + 30', '180'],
      ['Section-II (40 + 20 min)', 'English Language & Comprehension (English only) + General Awareness', '45 + 25', '210'],
      ['Section-III (15 min, Qualifying)', 'Computer Knowledge', '20', '60 (qualifying)'],
      ['Section-IV (15 min, Qualifying)', 'DEST — about 2,000 key depressions typing task', '1 task', 'Qualifying'],
      ['Paper-II JSO (120 min)', 'Statistics — combined merit with Paper-I', '100', '200 (merit 590)'],
      ['Paper-III AAO (120 min)', 'Finance & Accounts 40 + Economics & Governance 60 — combined merit with Paper-I', '100', '200 (merit 590)'],
      ['Total (Paper-I)', '150 questions · 135 minutes sectional timer · +3 / −1 · Merit 390', '150', '390 merit'],
    ],
    syllabusTitle: 'What to Study, Paper by Paper',
    syllabus: [
      ['Paper-I · Maths + Reasoning', 'Algebra, geometry, trigonometry, mensuration, percentage, ratio, statistics and data interpretation; analogy, series, coding-decoding, seating, syllogism and figure reasoning.'],
      ['Paper-I · English (English only) + GA', 'Reading comprehension, vocabulary, grammar, voice, narration, para jumbles and cloze test — always in English; history, geography, polity, economy and general science for GA.'],
      ['Paper-I · Computer (Qualifying)', 'Computer fundamentals, MS Office, internet, operating systems, hardware, networks and cyber security — qualify it separately, its marks are not in merit.'],
      ['JSO Statistics · AAO Finance/Economics', 'Probability, distributions, correlation-regression, sampling, index numbers and time series for JSO; accounting principles, financial statements, Indian economy, demand-supply and public finance for AAO.'],
    ],
    honestyTitle: 'How These Papers Are Prepared',
    honesty:
      'These are previous-year questions (PYQs) compiled for practice from previous-year paper collections, with the held-on date shown on every paper; answers are verified question by question and solutions are written by RailwayPrep in Hindi and English. This is a practice compilation by RailwayPrep, not an official SSC publication, and no paper here is claimed as an official paper. Every paper is complete and scored — where a source figure was not available in text form, a labelled same-concept replacement figure or question is used so the paper stays fully attemptable. The 2025-cycle JSO Statistics paper is not available from any free source, so it is not included and not claimed; JSO papers here are 2024, 2023 and 2022 cycles. No firm date is announced for the next Tier-II exam on this page — check SSC notices for the official schedule.',
    faqs: [
      { q: 'What is the SSC CGL Tier-II Paper-I pattern?', a: '150 questions: Mathematical Abilities 30, Reasoning 30, English 45, General Awareness 25 and Computer Knowledge 20. Sectional time limits are 30, 30, 40, 20 and 15 minutes. Marking is +3 for correct and −1 for wrong. Merit is Section-I (180) + Section-II (210) = 390; Computer Knowledge is qualifying only.' },
      { q: 'How do JSO and AAO merit work?', a: 'JSO/Statistical Investigator candidates also take Paper-II Statistics (100 questions, +2/−0.50) and AAO candidates take Paper-III Finance & Economics (100 questions, +2/−0.50). Combined merit with Paper-I is out of 590. A standalone JSO or AAO paper here is scored out of 200.' },
      { q: 'What is DEST and what are the error limits?', a: 'DEST (Data Entry Speed Test, Section-IV) is a qualifying typing task of about 2,000 key depressions in 15 minutes, mandatory for all posts. Maximum errors allowed: UR 20%, OBC/EWS 25% and all other categories 30%. DEST-prescribed and computer-proficiency posts have a higher standard fixed separately by SSC. SSC does not state an official words-per-minute figure for DEST.' },
      { q: 'Is the English section in Hindi also?', a: 'No. The English Language & Comprehension section is in English only, exactly like the real exam — it stays locked in English even when you switch the test language to Hindi. All other sections can be switched between Hindi and English anytime.' },
      { q: 'Which papers and how many tests are available here?', a: '13 full papers: Paper-I 2025 cycle (held 19 Jan 2026), 2024 cycle (held 18 and 20 Jan 2025), 2023 cycle (held 26 Oct 2023) and 2022 cycle (held 2, 3, 6 and 7 Mar 2023); JSO 2024, 2023 and 2022; AAO 2023 and 2022. With 44 sectional tests and 103 chapter-wise sets, that is 160 tests. The 2025-cycle JSO Statistics paper is not available from any free source, so it is not included.' },
      { q: 'Which SSC CGL Tier-II tests are free?', a: '86 tests are free: the 2025-cycle Paper-I full paper and its 5 sectional tests, the JSO 2024 full paper, the AAO 2023 full paper, Part 1 of every chapter-wise set, and the DEST typing practice. The remaining papers, sectionals and parts unlock with Pass Pro.' },
      { q: 'What are the qualifying marks in Tier-II?', a: 'Every section must be qualified separately: 30% for UR, 25% for OBC/EWS and 20% for all other categories. This applies to Section-I, Section-II and the Computer Knowledge section; DEST has its own error-percentage caps.' },
    ],
    faqTitle: 'Frequently Asked Questions',
    counterpart: { href: '/hi/ssc-cgl-tier-2', route: 'hi/ssc-cgl-tier-2', label: 'हिंदी' },
    langLabel: 'English',
  },
  hi: {
    crumb: 'SSC CGL Tier-II',
    home: 'होम',
    badge: '13 पेपर (2022–2025 चक्र) · 160 टेस्ट · 86 मुफ़्त',
    heading: 'SSC CGL Tier-II — Paper-I, JSO, AAO और DEST मॉक टेस्ट',
    intro:
      'SSC CGL Tier-II के पिछले वर्ष के पेपर बिल्कुल असली पैटर्न पर हल करें: 8 Paper-I पेपर (2025, 2024, 2023 और 2022 चक्र, हर पेपर पर आयोजित तिथि दी गई है), 3 JSO Statistics पेपर और 2 AAO Paper-III पेपर — 13 फुल पेपर, 44 सेक्शनल टेस्ट और 103 अध्यायवार सेट, समाधान और लीडरबोर्ड के साथ कुल 160 टेस्ट। Paper-I मेरिट 390 है, सेक्शनल टाइमर 30/30/40/20/15 है और Computer Knowledge केवल अर्हक है; JSO और AAO की संयुक्त मेरिट 590 है। गणित, तर्कशक्ति, सामान्य जागरूकता, Statistics, Finance और Economics द्विभाषी (हिंदी + English) हैं; English अनुभाग केवल English में रहता है, बिल्कुल असली परीक्षा की तरह।',
    chips: ['Paper-I: 150 प्रश्न · मेरिट 390', 'सेक्शनल टाइमर 30/30/40/20/15', 'Computer: केवल अर्हक', 'JSO / AAO: मेरिट 590', '+3 / −1 · JSO-AAO +2 / −0.50', 'English अनुभाग: केवल English'],
    tiles: [
      { icon: Play, title: 'मुफ़्त Paper-I फुल मॉक (2025 चक्र)', desc: '19 जनवरी 2026 को आयोजित Paper-I — असली सेक्शनल टाइमर, मेरिट /390 और Computer अर्हक सहित पूरे 150 प्रश्न। इसके 5 सेक्शनल टेस्ट भी मुफ़्त हैं।', href: '/mock-tests?exam=ssc-cgl', tab: 'mock-tests', opts: { year: 'ssc-cgl' }, cta: 'मुफ़्त मॉक शुरू करें' },
      { icon: UserPlus, title: 'मुफ़्त खाता बनाएँ', desc: 'मुफ़्त साइन अप करें और Paper-I, JSO, AAO व अध्यायवार टेस्ट में अपने स्कोर, लीडरबोर्ड रैंक, स्ट्रीक और गलती नोटबुक सहेजें।', href: '/signup', tab: 'signup', cta: 'मुफ़्त साइन अप करें' },
      { icon: Layers, title: 'JSO Statistics + AAO Paper-III', desc: 'JSO 2024 फुल पेपर और AAO 2023 फुल पेपर मुफ़्त हैं। JSO 2023/2022, AAO 2022, AAO सेक्शनल और हर अध्याय का Part 1 शामिल है — कुल 86 मुफ़्त टेस्ट।', href: '/mock-tests?exam=ssc-cgl', tab: 'mock-tests', opts: { year: 'ssc-cgl' }, cta: '160 टेस्ट देखें' },
      { icon: Keyboard, title: 'DEST टाइपिंग अभ्यास (मुफ़्त)', desc: 'Section-IV Data Entry Speed Test: 15 मिनट में लगभग 2,000 की-डिप्रेशन, केवल अर्हक। टाइमर, की-डिप्रेशन गिनती और अपनी श्रेणी की सीमा के अनुसार त्रुटि प्रतिशत के साथ अभ्यास करें।', href: '/tools/ssc-cgl-dest-typing-test', tab: 'tools/ssc-cgl-dest-typing-test', cta: 'DEST अभ्यास शुरू करें' },
      { icon: FileCheck2, title: 'आंसर की चेकर', desc: 'परीक्षा के बाद अपना Tier-II मेरिट स्कोर देखें — Paper-I /390, JSO /590 और AAO /590 — अनुभागवार अर्हता स्थिति और संभावित कटऑफ सहित।', href: '/tools/ssc-cgl-answer-key-calculator', tab: 'tools/ssc-cgl-answer-key-calculator', cta: 'चेकर खोलें' },
      { icon: Play, title: 'Tier-I — 53 शिफ्ट (2026 चक्र)', desc: '30 सितंबर–28 अक्टूबर 2026 में आयोजित 53 शिफ्ट, 498 टेस्ट, 77 मुफ़्त: 100 प्रश्न, 200 अंक, 15+15+15+15 सेक्शनल टाइमर, केवल शॉर्टलिस्टिंग।', href: '/hi/ssc-cgl-tier-1', tab: 'hi/ssc-cgl-tier-1', cta: 'Tier-I खोलें' },
      { icon: Gauge, title: 'अन्य SSC परीक्षा — GD, MTS, CHSL और Delhi Police', desc: 'SSC GD कांस्टेबल (567 टेस्ट, 60 शिफ्ट), SSC MTS व हवलदार (409 टेस्ट, 36 शिफ्ट), SSC CHSL Tier-I + Tier-II (532 टेस्ट) और SSC Delhi Police Constable (383 टेस्ट, 39 शिफ्ट) अलग SSC अनुभाग में हैं।', href: '/hi/ssc-gd', tab: 'hi/ssc-gd', cta: 'SSC GD खोलें' },
    ],
    patternTitle: 'SSC CGL Tier-II Paper-I परीक्षा पैटर्न',
    patternNote: 'Paper-I में पाँच अनुभागों में 150 प्रश्न होते हैं, हर अनुभाग की अपनी निश्चित समय-सीमा है — गणित 30, तर्कशक्ति 30, English 40, सामान्य जागरूकता 20 और Computer 15 मिनट। समय समाप्त होते ही अनुभाग लॉक हो जाता है और बचा समय आगे नहीं जुड़ता। मेरिट Section-I (180) + Section-II (210) = 390 है। Computer Knowledge (Section-III) और DEST (Section-IV) केवल अर्हक हैं और हर अनुभाग में अलग-अलग अर्हता ज़रूरी है: UR 30%, OBC/EWS 25%, अन्य सभी श्रेणियाँ 20%। English अनुभाग केवल English में होता है।',
    tableHead: ['अनुभाग', 'विषय', 'प्रश्न', 'अंक'],
    rows: [
      ['Section-I (30 + 30 मिनट)', 'गणितीय योग्यता + तर्कशक्ति व सामान्य बुद्धिमत्ता', '30 + 30', '180'],
      ['Section-II (40 + 20 मिनट)', 'English Language & Comprehension (केवल English) + सामान्य जागरूकता', '45 + 25', '210'],
      ['Section-III (15 मिनट, अर्हक)', 'Computer Knowledge', '20', '60 (अर्हक)'],
      ['Section-IV (15 मिनट, अर्हक)', 'DEST — लगभग 2,000 की-डिप्रेशन टाइपिंग कार्य', '1 कार्य', 'अर्हक'],
      ['Paper-II JSO (120 मिनट)', 'Statistics — Paper-I के साथ संयुक्त मेरिट', '100', '200 (मेरिट 590)'],
      ['Paper-III AAO (120 मिनट)', 'Finance & Accounts 40 + Economics & Governance 60 — Paper-I के साथ संयुक्त मेरिट', '100', '200 (मेरिट 590)'],
      ['कुल (Paper-I)', '150 प्रश्न · 135 मिनट सेक्शनल टाइमर · +3 / −1 · मेरिट 390', '150', '390 मेरिट'],
    ],
    syllabusTitle: 'पेपर-दर-पेपर क्या पढ़ें',
    syllabus: [
      ['Paper-I · गणित + तर्कशक्ति', 'बीजगणित, ज्यामिति, त्रिकोणमिति, क्षेत्रमिति, प्रतिशत, अनुपात, सांख्यिकी और आंकड़ा विश्लेषण; सादृश्यता, श्रृंखला, कोडिंग-डिकोडिंग, बैठक व्यवस्था, न्यायवाक्य और आकृति तर्क।'],
      ['Paper-I · English (केवल English) + GA', 'Reading comprehension, vocabulary, grammar, voice, narration, para jumbles और cloze test — हमेशा English में; GA के लिए इतिहास, भूगोल, राजव्यवस्था, अर्थव्यवस्था और सामान्य विज्ञान।'],
      ['Paper-I · Computer (अर्हक)', 'कंप्यूटर मूल बातें, MS Office, इंटरनेट, ऑपरेटिंग सिस्टम, हार्डवेयर, नेटवर्क और साइबर सुरक्षा — इसमें अलग से अर्हता ज़रूरी है, इसके अंक मेरिट में नहीं जुड़ते।'],
      ['JSO Statistics · AAO Finance/Economics', 'JSO के लिए प्रायिकता, वितरण, सहसंबंध-समाश्रयण, प्रतिचयन, सूचकांक और काल श्रृंखला; AAO के लिए लेखांकन सिद्धांत, वित्तीय विवरण, भारतीय अर्थव्यवस्था, मांग-आपूर्ति और लोक वित्त।'],
    ],
    honestyTitle: 'ये पेपर कैसे तैयार किए गए हैं',
    honesty:
      'ये पिछले वर्ष के प्रश्न (PYQ) हैं, जो अभ्यास के लिए पिछले वर्ष के पेपर संग्रहों से संकलित हैं और हर पेपर पर आयोजित तिथि दी गई है; हर उत्तर प्रश्न-दर-प्रश्न सत्यापित है और समाधान RailwayPrep द्वारा हिंदी और English में लिखे गए हैं। यह RailwayPrep का अभ्यास संकलन है, SSC का आधिकारिक प्रकाशन नहीं, और यहाँ किसी पेपर को आधिकारिक पेपर नहीं बताया गया है। हर पेपर पूरा और स्कोर-योग्य है — जहाँ स्रोत आकृति पाठ रूप में उपलब्ध नहीं थी, वहाँ लेबल सहित समान-अवधारणा प्रतिस्थापन आकृति या प्रश्न दिया गया है ताकि पेपर पूरी तरह हल किया जा सके। 2025 चक्र का JSO Statistics पेपर किसी मुफ़्त स्रोत से उपलब्ध नहीं है, इसलिए वह शामिल नहीं है और उसका दावा भी नहीं किया गया है; यहाँ JSO पेपर 2024, 2023 और 2022 चक्र के हैं। इस पेज पर अगली Tier-II परीक्षा की कोई निश्चित तिथि नहीं दी गई है — आधिकारिक कार्यक्रम के लिए SSC नोटिस देखें।',
    faqs: [
      { q: 'SSC CGL Tier-II Paper-I का पैटर्न क्या है?', a: '150 प्रश्न: गणितीय योग्यता 30, तर्कशक्ति 30, English 45, सामान्य जागरूकता 25 और Computer Knowledge 20। अनुभागवार समय-सीमा 30, 30, 40, 20 और 15 मिनट है। सही उत्तर पर +3 और गलत पर −1 है। मेरिट Section-I (180) + Section-II (210) = 390 है; Computer Knowledge केवल अर्हक है।' },
      { q: 'JSO और AAO की मेरिट कैसे काम करती है?', a: 'JSO/Statistical Investigator अभ्यर्थी Paper-II Statistics (100 प्रश्न, +2/−0.50) भी देते हैं और AAO अभ्यर्थी Paper-III Finance व Economics (100 प्रश्न, +2/−0.50) देते हैं। Paper-I के साथ संयुक्त मेरिट 590 में से होती है। यहाँ अकेला JSO या AAO पेपर 200 में से स्कोर होता है।' },
      { q: 'DEST क्या है और त्रुटि सीमाएँ क्या हैं?', a: 'DEST (Data Entry Speed Test, Section-IV) 15 मिनट में लगभग 2,000 की-डिप्रेशन का अर्हक टाइपिंग कार्य है, सभी पदों के लिए अनिवार्य। अधिकतम त्रुटि: UR 20%, OBC/EWS 25% और अन्य सभी श्रेणियाँ 30%। DEST-निर्धारित और कंप्यूटर-दक्षता पदों के लिए SSC अलग से उच्च मानक तय करता है। SSC DEST के लिए कोई आधिकारिक शब्द-प्रति-मिनट आंकड़ा नहीं देता।' },
      { q: 'English अनुभाग हिंदी में भी होता है क्या?', a: 'नहीं। English Language & Comprehension अनुभाग केवल English में होता है, बिल्कुल असली परीक्षा की तरह — टेस्ट भाषा हिंदी करने पर भी यह English में लॉक रहता है। अन्य सभी अनुभाग कभी भी हिंदी और English के बीच बदले जा सकते हैं।' },
      { q: 'यहाँ कौन-से पेपर और कितने टेस्ट उपलब्ध हैं?', a: '13 फुल पेपर: Paper-I 2025 चक्र (19 जनवरी 2026 को आयोजित), 2024 चक्र (18 व 20 जनवरी 2025), 2023 चक्र (26 अक्टूबर 2023) और 2022 चक्र (2, 3, 6 व 7 मार्च 2023); JSO 2024, 2023 व 2022; AAO 2023 व 2022। 44 सेक्शनल टेस्ट और 103 अध्यायवार सेट सहित कुल 160 टेस्ट। 2025 चक्र का JSO Statistics पेपर किसी मुफ़्त स्रोत से उपलब्ध नहीं है, इसलिए शामिल नहीं है।' },
      { q: 'कौन-से SSC CGL Tier-II टेस्ट मुफ़्त हैं?', a: '86 टेस्ट मुफ़्त हैं: 2025 चक्र का Paper-I फुल पेपर और उसके 5 सेक्शनल टेस्ट, JSO 2024 फुल पेपर, AAO 2023 फुल पेपर, हर अध्यायवार सेट का Part 1 और DEST टाइपिंग अभ्यास। शेष पेपर, सेक्शनल और भाग Pass Pro से खुलते हैं।' },
      { q: 'Tier-II में न्यूनतम अर्हक अंक कितने हैं?', a: 'हर अनुभाग में अलग-अलग अर्हता ज़रूरी है: UR के लिए 30%, OBC/EWS के लिए 25% और अन्य सभी श्रेणियों के लिए 20%। यह Section-I, Section-II और Computer Knowledge अनुभाग पर लागू होता है; DEST की अपनी त्रुटि-प्रतिशत सीमाएँ हैं।' },
    ],
    faqTitle: 'अक्सर पूछे जाने वाले प्रश्न',
    counterpart: { href: '/ssc-cgl-tier-2', route: 'ssc-cgl-tier-2', label: 'English' },
    langLabel: 'हिंदी',
  },
};

export default function SscCglLandingView({ routeKey = 'ssc-cgl-tier-2', onNavigateTab }) {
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
              {lang === 'hi' ? 'द्विभाषी (हिंदी + English) CBT' : 'Bilingual (Hindi + English) CBT'}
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

        {/* Free-first action tiles, right below the hero */}
        <section className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4 mt-5" aria-label={lang === 'hi' ? 'SSC CGL Tier-II त्वरित लिंक' : 'SSC CGL Tier-II quick links'}>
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
