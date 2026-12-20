import React, { useEffect } from 'react';
import { ArrowRight, BookOpen, ChevronRight, FileCheck2, Gauge, Keyboard, Layers, Play, Sparkles, UserPlus } from 'lucide-react';
import { buildBreadcrumbListSchema, buildFaqPageSchema, injectPageJsonLd } from '../utils/seoConfig';
import { SEO_PAGE, SEO_CARD, SEO_MUTED, SEO_HERO } from './SeoTemplateShell';

// SSC CGL Tier-I landing (/ssc-cgl-tier-1, /hi/ssc-cgl-tier-1). 2026 cycle:
// 53 shifts held 30 Sep-28 Oct 2026 (30 Sep Shift 1 not included, never
// claimed as all shifts), 100 Qs / 200 marks, +2/-0.50, 15+15+15+15
// sectional timer, English section English only, shortlisting only —
// final merit is Tier-II. Papers are previous-year questions (held-on
// dates shown) compiled for practice; not an official SSC publication.
// No firm next-cycle date is announced anywhere.
const COPY = {
  en: {
    crumb: 'SSC CGL Tier-I',
    home: 'Home',
    badge: '53 Shifts (2026) · 498 Tests · 77 Free',
    heading: 'SSC CGL Tier-I Mock Tests — 53 Shifts of the 2026 Cycle',
    intro:
      'Practise SSC CGL Tier-I previous-year papers exactly on the real pattern: 53 shifts of the 2026 cycle held from 30 September to 28 October 2026 — 53 full papers, 212 sectional tests and 233 chapter-wise sets, 498 tests with solutions and leaderboard. Every paper is 100 questions for 200 marks: General Intelligence and Reasoning 25, General Awareness 25, Quantitative Aptitude 25 and English Comprehension 25, with +2 for correct and −0.50 for wrong, and the 15+15+15+15 sectional timer of the current pattern — each section locks when its 15 minutes end, and you can submit a section early to move to the next. Reasoning, General Awareness and Quantitative Aptitude are bilingual (Hindi + English); the English section stays in English only, exactly like the real exam. Tier-I is shortlisting only — final merit is decided in Tier-II, and Tier-II is here too: Paper-I, JSO, AAO and DEST with 160 tests, 86 free. In total, SSC CGL has 658 tests, 163 free.',
    chips: ['100 Qs · 200 Marks', 'Sectional Timer 15+15+15+15', '+2 / −0.50', 'English Section: English Only', 'Tier-I: Shortlisting Only', 'Tier-II Merit: 390 / 590'],
    tiles: [
      { icon: Play, title: 'Free Tier-I Full Mocks (Latest Shifts)', desc: 'The 8 latest shifts (24 Oct Shifts 2–3 and 27–28 Oct all shifts) — 8 full papers with the real 15+15+15+15 sectional timer — are free, and their 32 sectional tests are free too.', href: '/mock-tests?exam=ssc-cgl-tier1', tab: 'mock-tests', opts: { year: 'ssc-cgl-tier1' }, cta: 'Start Free Mock' },
      { icon: UserPlus, title: 'Create Free Account', desc: 'Sign up free to save your scores, leaderboard rank, streak and mistake notebook across full, sectional and chapter-wise CGL tests.', href: '/signup', tab: 'signup', cta: 'Sign Up Free' },
      { icon: Layers, title: 'Sectional + Chapter-wise Sets', desc: '212 sectional tests (4 per shift) and 233 chapter-wise sets pooled from all 53 shifts, Part 1 of every chapter free.', href: '/mock-tests?exam=ssc-cgl-tier1', tab: 'mock-tests', opts: { year: 'ssc-cgl-tier1' }, cta: 'Browse 498 Tests' },
      { icon: Play, title: 'Tier-II — Paper-I, JSO, AAO & DEST', desc: '13 previous-year papers as 160 tests, 86 free: Paper-I merit /390 with Computer qualifying, JSO and AAO combined merit /590, plus free DEST typing practice.', href: '/ssc-cgl-tier-2', tab: 'ssc-cgl-tier-2', cta: 'Open Tier-II' },
      { icon: Keyboard, title: 'DEST Typing Practice (Free)', desc: 'Section-IV Data Entry Speed Test: about 2,000 key depressions in 15 minutes, qualifying in Tier-II. Practise with timer, key-depression count and error percentage.', href: '/tools/ssc-cgl-dest-typing-test', tab: 'tools/ssc-cgl-dest-typing-test', cta: 'Start DEST Practice' },
      { icon: FileCheck2, title: 'Answer Key Checker', desc: 'Check your Tier-I score and qualifying status after the exam, and see how Tier-II merit /390 and /590 work.', href: '/tools/ssc-cgl-answer-key-calculator', tab: 'tools/ssc-cgl-answer-key-calculator', cta: 'Open Checker' },
      { icon: Gauge, title: 'Other SSC Exams — GD, MTS, CHSL & Delhi Police', desc: 'SSC GD Constable (965 tests, 102 shifts), SSC MTS & Havaldar (409 tests, 36 shifts), SSC CHSL Tier-I + Tier-II (1,261 tests) and SSC Delhi Police Constable (383 tests, 39 shifts) are in the separate SSC section.', href: '/ssc-gd', tab: 'ssc-gd', cta: 'Open SSC GD' },
    ],
    patternTitle: 'SSC CGL Exam Pattern — Tier-I + Tier-II',
    patternNote: 'Tier-I has 100 questions in four sections of 25, each with its own 15-minute hard time limit under the current pattern — General Intelligence and Reasoning, General Awareness, Quantitative Aptitude and English Comprehension. A section locks when its time ends and unused time does not carry forward; you may submit a section early, but you cannot return to it. Marking is +2 for correct and −0.50 for wrong. Tier-I is shortlisting only: its marks do not count in final merit, which is decided in Tier-II — Paper-I merit 390, JSO and AAO combined merit 590, with Computer Knowledge and DEST qualifying separately and every section qualified separately (UR 30%, OBC/EWS 25%, others 20%). The English section is in English only.',
    tableHead: ['Section', 'Subject', 'Questions', 'Marks'],
    rows: [
      ['Section 1 (15 min)', 'General Intelligence and Reasoning', '25', '50'],
      ['Section 2 (15 min)', 'General Awareness', '25', '50'],
      ['Section 3 (15 min)', 'Quantitative Aptitude (Maths)', '25', '50'],
      ['Section 4 (15 min)', 'English Comprehension (English only)', '25', '50'],
      ['Total (Tier-I)', '100 questions · 60 minutes sectional timer · +2 / −0.50 · Shortlisting only', '100', '200'],
      ['Tier-II Paper-I', 'Maths 30 + Reasoning 30 + English 45 + GA 25 · +3/−1 · Computer 20 qualifying · Timer 30/30/40/20/15', '150', '390 merit'],
      ['Tier-II JSO / AAO', 'Paper-II Statistics / Paper-III Finance & Economics · +2/−0.50 · Combined merit with Paper-I', '100', '590 combined'],
      ['Tier-II DEST', 'Data Entry Speed Test · about 2,000 key depressions in 15 minutes · Qualifying', '1 task', 'Qualifying'],
    ],
    syllabusTitle: 'What to Study, Section by Section',
    syllabus: [
      ['General Intelligence and Reasoning', 'Series, analogy, coding-decoding, direction sense, blood relations, syllogism, seating and ranking, odd one out, mathematical operations, Venn diagrams and figure reasoning — mirror image, paper folding, embedded figures and figure series.'],
      ['General Awareness', 'History, geography, Indian polity, economics, general science and technology, static GK, art and culture, current affairs and government schemes.'],
      ['Quantitative Aptitude', 'Percentage, profit and loss, simple and compound interest, ratio and partnership, average and mixture, time and work, speed-time-distance, algebra, geometry, mensuration, trigonometry and data interpretation.'],
      ['English Comprehension (English only)', 'Reading comprehension, cloze test, vocabulary, synonyms-antonyms, one-word substitution, idioms and phrases, spelling, grammar, error spotting, sentence improvement, voice and narration — always in English.'],
    ],
    honestyTitle: 'How These Papers Are Prepared',
    honesty:
      'These are previous-year questions (PYQs) compiled for practice from previous-year paper collections, with the held-on date and shift shown on every paper; answers are verified question by question and solutions are written by RailwayPrep in Hindi and English. This is a practice compilation by RailwayPrep, not an official SSC publication, and no paper here is claimed as an official paper. 53 shifts of the 2026 cycle are included; the 30 September 2026 Shift 1 paper is not available from free sources, so it is not included and this series is never claimed as all shifts. Every paper is complete and scored out of 100 questions — where a source figure was not available in text form, a labelled same-concept replacement figure is used so the paper stays fully attemptable. No firm date for the next CGL cycle is announced on this page — SSC has not published one, so check SSC notices for the official schedule.',
    faqs: [
      { q: 'What is the SSC CGL Tier-I pattern?', a: '100 questions in four sections of 25: General Intelligence and Reasoning, General Awareness, Quantitative Aptitude and English Comprehension. Each section has a 15-minute hard time limit (15+15+15+15 = 60 minutes) under the current pattern. Marking is +2 for correct and −0.50 for wrong, total 200 marks.' },
      { q: 'Do Tier-I marks count in final merit?', a: 'No. Tier-I is shortlisting only. Final merit is decided in Tier-II: Paper-I out of 390, and JSO/AAO combined merit out of 590, with Computer Knowledge and DEST qualifying separately and every section qualified separately.' },
      { q: 'Is the English section in Hindi also?', a: 'No. The English Comprehension section is in English only, exactly like the real exam — it stays locked in English even when you switch the test language to Hindi. Reasoning, General Awareness and Quantitative Aptitude can be switched between Hindi and English anytime.' },
      { q: 'Which shifts and how many tests are available here?', a: '53 shifts of the 2026 cycle held 30 September to 28 October 2026 — 53 full papers, 212 sectional tests and 233 chapter-wise sets (498 tests; 30 September Shift 1 is not included, so this is 53 shifts, not all shifts). Tier-II adds 160 more tests, taking SSC CGL to 658 tests in total.' },
      { q: 'Which SSC CGL Tier-I tests are free?', a: '77 Tier-I tests are free: the 8 latest full papers (24 Oct Shifts 2–3 and 27–28 Oct shifts), their 32 sectional tests, and Part 1 of every chapter-wise set. Tier-II has 86 more free tests including DEST practice. The remaining tests unlock with Pass Pro.' },
      { q: 'Can I submit a section early and move to the next?', a: 'Yes. In sectional-timer tests you can submit the current section and start the next with its full time. The submitted section locks permanently — you cannot return to it, and unused time does not carry forward. A warning shows your answered count before you confirm.' },
    ],
    faqTitle: 'Frequently Asked Questions',
    counterpart: { href: '/hi/ssc-cgl-tier-1', route: 'hi/ssc-cgl-tier-1', label: 'हिंदी' },
    langLabel: 'English',
  },
  hi: {
    crumb: 'SSC CGL Tier-I',
    home: 'होम',
    badge: '53 शिफ्ट (2026) · 498 टेस्ट · 77 मुफ़्त',
    heading: 'SSC CGL Tier-I मॉक टेस्ट — 2026 चक्र की 53 शिफ्ट',
    intro:
      'SSC CGL Tier-I के पिछले वर्ष के पेपर बिल्कुल असली पैटर्न पर हल करें: 30 सितंबर से 28 अक्टूबर 2026 के बीच आयोजित 2026 चक्र की 53 शिफ्ट — 53 फुल पेपर, 212 सेक्शनल टेस्ट और 233 अध्यायवार सेट, समाधान और लीडरबोर्ड के साथ कुल 498 टेस्ट। हर पेपर 200 अंकों के 100 प्रश्न का है: सामान्य बुद्धिमत्ता व तर्कशक्ति 25, सामान्य जागरूकता 25, मात्रात्मक योग्यता 25 और English Comprehension 25, सही पर +2 और गलत पर −0.50, वर्तमान पैटर्न के 15+15+15+15 सेक्शनल टाइमर के साथ — 15 मिनट समाप्त होते ही अनुभाग लॉक हो जाता है, और आप अनुभाग जल्दी सबमिट करके अगले अनुभाग में जा सकते हैं। तर्कशक्ति, सामान्य जागरूकता और मात्रात्मक योग्यता द्विभाषी (हिंदी + English) हैं; English अनुभाग केवल English में रहता है, बिल्कुल असली परीक्षा की तरह। Tier-I केवल शॉर्टलिस्टिंग है — अंतिम मेरिट Tier-II में तय होती है, और Tier-II भी यहाँ है: Paper-I, JSO, AAO और DEST के 160 टेस्ट, 86 मुफ़्त। कुल मिलाकर SSC CGL में 658 टेस्ट हैं, 163 मुफ़्त।',
    chips: ['100 प्रश्न · 200 अंक', 'सेक्शनल टाइमर 15+15+15+15', '+2 / −0.50', 'English अनुभाग: केवल English', 'Tier-I: केवल शॉर्टलिस्टिंग', 'Tier-II मेरिट: 390 / 590'],
    tiles: [
      { icon: Play, title: 'मुफ़्त Tier-I फुल मॉक (नवीनतम शिफ्ट)', desc: '8 नवीनतम शिफ्ट (24 अक्टूबर Shift 2–3 और 27–28 अक्टूबर की सभी शिफ्ट) — असली 15+15+15+15 सेक्शनल टाइमर सहित 8 फुल पेपर — मुफ़्त हैं, और उनके 32 सेक्शनल टेस्ट भी मुफ़्त हैं।', href: '/mock-tests?exam=ssc-cgl-tier1', tab: 'mock-tests', opts: { year: 'ssc-cgl-tier1' }, cta: 'मुफ़्त मॉक शुरू करें' },
      { icon: UserPlus, title: 'मुफ़्त खाता बनाएँ', desc: 'मुफ़्त साइन अप करें और फुल, सेक्शनल व अध्यायवार CGL टेस्ट में अपने स्कोर, लीडरबोर्ड रैंक, स्ट्रीक और गलती नोटबुक सहेजें।', href: '/signup', tab: 'signup', cta: 'मुफ़्त साइन अप करें' },
      { icon: Layers, title: 'सेक्शनल + अध्यायवार सेट', desc: '212 सेक्शनल टेस्ट (हर शिफ्ट के 4) और सभी 53 शिफ्ट से बने 233 अध्यायवार सेट, हर अध्याय का Part 1 मुफ़्त।', href: '/mock-tests?exam=ssc-cgl-tier1', tab: 'mock-tests', opts: { year: 'ssc-cgl-tier1' }, cta: '498 टेस्ट देखें' },
      { icon: Play, title: 'Tier-II — Paper-I, JSO, AAO व DEST', desc: '13 पिछले वर्ष के पेपर, 160 टेस्ट, 86 मुफ़्त: Paper-I मेरिट /390 व Computer अर्हक, JSO व AAO संयुक्त मेरिट /590, साथ में मुफ़्त DEST टाइपिंग अभ्यास।', href: '/hi/ssc-cgl-tier-2', tab: 'hi/ssc-cgl-tier-2', cta: 'Tier-II खोलें' },
      { icon: Keyboard, title: 'DEST टाइपिंग अभ्यास (मुफ़्त)', desc: 'Section-IV Data Entry Speed Test: 15 मिनट में लगभग 2,000 की-डिप्रेशन, Tier-II में केवल अर्हक। टाइमर, की-डिप्रेशन गिनती और त्रुटि प्रतिशत के साथ अभ्यास करें।', href: '/tools/ssc-cgl-dest-typing-test', tab: 'tools/ssc-cgl-dest-typing-test', cta: 'DEST अभ्यास शुरू करें' },
      { icon: FileCheck2, title: 'आंसर की चेकर', desc: 'परीक्षा के बाद अपना Tier-I स्कोर और अर्हता स्थिति देखें, और जानें कि Tier-II मेरिट /390 व /590 कैसे काम करती है।', href: '/tools/ssc-cgl-answer-key-calculator', tab: 'tools/ssc-cgl-answer-key-calculator', cta: 'चेकर खोलें' },
      { icon: Gauge, title: 'अन्य SSC परीक्षा — GD, MTS, CHSL और Delhi Police', desc: 'SSC GD कांस्टेबल (567 टेस्ट, 60 शिफ्ट), SSC MTS व हवलदार (409 टेस्ट, 36 शिफ्ट), SSC CHSL Tier-I + Tier-II (532 टेस्ट) और SSC Delhi Police Constable (383 टेस्ट, 39 शिफ्ट) अलग SSC अनुभाग में हैं।', href: '/hi/ssc-gd', tab: 'hi/ssc-gd', cta: 'SSC GD खोलें' },
    ],
    patternTitle: 'SSC CGL परीक्षा पैटर्न — Tier-I + Tier-II',
    patternNote: 'Tier-I में 25-25 प्रश्नों के चार अनुभाग होते हैं, वर्तमान पैटर्न में हर अनुभाग की अपनी 15 मिनट की निश्चित समय-सीमा है — सामान्य बुद्धिमत्ता व तर्कशक्ति, सामान्य जागरूकता, मात्रात्मक योग्यता और English Comprehension। समय समाप्त होते ही अनुभाग लॉक हो जाता है और बचा समय आगे नहीं जुड़ता; आप अनुभाग जल्दी सबमिट कर सकते हैं, लेकिन उसमें वापस नहीं जा सकते। सही उत्तर पर +2 और गलत पर −0.50 है। Tier-I केवल शॉर्टलिस्टिंग है: इसके अंक अंतिम मेरिट में नहीं जुड़ते, मेरिट Tier-II में तय होती है — Paper-I मेरिट 390, JSO व AAO संयुक्त मेरिट 590, Computer Knowledge और DEST अलग से अर्हक और हर अनुभाग में अलग-अलग अर्हता ज़रूरी (UR 30%, OBC/EWS 25%, अन्य 20%)। English अनुभाग केवल English में होता है।',
    tableHead: ['अनुभाग', 'विषय', 'प्रश्न', 'अंक'],
    rows: [
      ['अनुभाग 1 (15 मिनट)', 'सामान्य बुद्धिमत्ता व तर्कशक्ति', '25', '50'],
      ['अनुभाग 2 (15 मिनट)', 'सामान्य जागरूकता', '25', '50'],
      ['अनुभाग 3 (15 मिनट)', 'मात्रात्मक योग्यता (गणित)', '25', '50'],
      ['अनुभाग 4 (15 मिनट)', 'English Comprehension (केवल English)', '25', '50'],
      ['कुल (Tier-I)', '100 प्रश्न · 60 मिनट सेक्शनल टाइमर · +2 / −0.50 · केवल शॉर्टलिस्टिंग', '100', '200'],
      ['Tier-II Paper-I', 'गणित 30 + तर्कशक्ति 30 + English 45 + GA 25 · +3/−1 · Computer 20 अर्हक · टाइमर 30/30/40/20/15', '150', '390 मेरिट'],
      ['Tier-II JSO / AAO', 'Paper-II Statistics / Paper-III Finance व Economics · +2/−0.50 · Paper-I के साथ संयुक्त मेरिट', '100', '590 संयुक्त'],
      ['Tier-II DEST', 'Data Entry Speed Test · 15 मिनट में लगभग 2,000 की-डिप्रेशन · अर्हक', '1 कार्य', 'अर्हक'],
    ],
    syllabusTitle: 'अनुभाग-दर-अनुभाग क्या पढ़ें',
    syllabus: [
      ['सामान्य बुद्धिमत्ता व तर्कशक्ति', 'श्रृंखला, सादृश्यता, कोडिंग-डिकोडिंग, दिशा ज्ञान, रक्त संबंध, न्यायवाक्य, बैठक व क्रम व्यवस्था, विषम चुनना, गणितीय संक्रियाएँ, Venn आरेख और आकृति तर्क — दर्पण प्रतिबिंब, कागज़ मोड़ना, अंतर्निहित आकृति और आकृति श्रृंखला।'],
      ['सामान्य जागरूकता', 'इतिहास, भूगोल, भारतीय राजव्यवस्था, अर्थव्यवस्था, सामान्य विज्ञान व प्रौद्योगिकी, स्थैतिक GK, कला व संस्कृति, समसामयिक घटनाएँ और सरकारी योजनाएँ।'],
      ['मात्रात्मक योग्यता', 'प्रतिशत, लाभ-हानि, साधारण व चक्रवृद्धि ब्याज, अनुपात व साझेदारी, औसत व मिश्रण, समय और कार्य, चाल-समय-दूरी, बीजगणित, ज्यामिति, क्षेत्रमिति, त्रिकोणमिति और आंकड़ा विश्लेषण।'],
      ['English Comprehension (केवल English)', 'Reading comprehension, cloze test, vocabulary, synonyms-antonyms, one-word substitution, idioms and phrases, spelling, grammar, error spotting, sentence improvement, voice और narration — हमेशा English में।'],
    ],
    honestyTitle: 'ये पेपर कैसे तैयार किए गए हैं',
    honesty:
      'ये पिछले वर्ष के प्रश्न (PYQ) हैं, जो अभ्यास के लिए पिछले वर्ष के पेपर संग्रहों से संकलित हैं और हर पेपर पर आयोजित तिथि व शिफ्ट दी गई है; हर उत्तर प्रश्न-दर-प्रश्न सत्यापित है और समाधान RailwayPrep द्वारा हिंदी और English में लिखे गए हैं। यह RailwayPrep का अभ्यास संकलन है, SSC का आधिकारिक प्रकाशन नहीं, और यहाँ किसी पेपर को आधिकारिक पेपर नहीं बताया गया है। 2026 चक्र की 53 शिफ्ट शामिल हैं; 30 सितंबर 2026 Shift 1 का पेपर मुफ़्त स्रोतों से उपलब्ध नहीं है, इसलिए वह शामिल नहीं है और इस श्रृंखला को कभी सभी शिफ्ट नहीं बताया गया है। हर पेपर पूरा है और 100 प्रश्नों में स्कोर होता है — जहाँ स्रोत आकृति पाठ रूप में उपलब्ध नहीं थी, वहाँ लेबल सहित समान-अवधारणा प्रतिस्थापन आकृति दी गई है ताकि पेपर पूरी तरह हल किया जा सके। इस पेज पर अगले CGL चक्र की कोई निश्चित तिथि नहीं दी गई है — SSC ने कोई तिथि प्रकाशित नहीं की है, इसलिए आधिकारिक कार्यक्रम के लिए SSC नोटिस देखें।',
    faqs: [
      { q: 'SSC CGL Tier-I का पैटर्न क्या है?', a: '25-25 प्रश्नों के चार अनुभागों में 100 प्रश्न: सामान्य बुद्धिमत्ता व तर्कशक्ति, सामान्य जागरूकता, मात्रात्मक योग्यता और English Comprehension। वर्तमान पैटर्न में हर अनुभाग की 15 मिनट की निश्चित समय-सीमा है (15+15+15+15 = 60 मिनट)। सही उत्तर पर +2 और गलत पर −0.50 है, कुल 200 अंक।' },
      { q: 'क्या Tier-I के अंक अंतिम मेरिट में जुड़ते हैं?', a: 'नहीं। Tier-I केवल शॉर्टलिस्टिंग है। अंतिम मेरिट Tier-II में तय होती है: Paper-I 390 में से, और JSO/AAO संयुक्त मेरिट 590 में से, Computer Knowledge और DEST अलग से अर्हक और हर अनुभाग में अलग-अलग अर्हता ज़रूरी है।' },
      { q: 'English अनुभाग हिंदी में भी होता है क्या?', a: 'नहीं। English Comprehension अनुभाग केवल English में होता है, बिल्कुल असली परीक्षा की तरह — टेस्ट भाषा हिंदी करने पर भी यह English में लॉक रहता है। तर्कशक्ति, सामान्य जागरूकता और मात्रात्मक योग्यता कभी भी हिंदी और English के बीच बदले जा सकते हैं।' },
      { q: 'यहाँ कौन-सी शिफ्ट और कितने टेस्ट उपलब्ध हैं?', a: '30 सितंबर से 28 अक्टूबर 2026 के बीच आयोजित 2026 चक्र की 53 शिफ्ट — 53 फुल पेपर, 212 सेक्शनल टेस्ट और 233 अध्यायवार सेट (498 टेस्ट; 30 सितंबर Shift 1 शामिल नहीं है, इसलिए यह 53 शिफ्ट हैं, सभी शिफ्ट नहीं)। Tier-II के 160 टेस्ट मिलाकर SSC CGL में कुल 658 टेस्ट हैं।' },
      { q: 'कौन-से SSC CGL Tier-I टेस्ट मुफ़्त हैं?', a: '77 Tier-I टेस्ट मुफ़्त हैं: 8 नवीनतम फुल पेपर (24 अक्टूबर Shift 2–3 और 27–28 अक्टूबर की शिफ्ट), उनके 32 सेक्शनल टेस्ट और हर अध्यायवार सेट का Part 1। Tier-II में DEST अभ्यास सहित 86 और मुफ़्त टेस्ट हैं। शेष टेस्ट Pass Pro से खुलते हैं।' },
      { q: 'क्या मैं अनुभाग जल्दी सबमिट करके अगले में जा सकता हूँ?', a: 'हाँ। सेक्शनल-टाइमर टेस्ट में आप वर्तमान अनुभाग सबमिट करके अगले अनुभाग को उसके पूरे समय के साथ शुरू कर सकते हैं। सबमिट किया अनुभाग स्थायी रूप से लॉक हो जाता है — उसमें वापस नहीं जा सकते, और बचा समय आगे नहीं जुड़ता। पुष्टि से पहले चेतावनी में आपके हल किए प्रश्नों की संख्या दिखती है।' },
    ],
    faqTitle: 'अक्सर पूछे जाने वाले प्रश्न',
    counterpart: { href: '/ssc-cgl-tier-1', route: 'ssc-cgl-tier-1', label: 'English' },
    langLabel: 'हिंदी',
  },
};

export default function SscCglTier1LandingView({ routeKey = 'ssc-cgl-tier-1', onNavigateTab }) {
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
        <section className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4 mt-5" aria-label={lang === 'hi' ? 'SSC CGL Tier-I त्वरित लिंक' : 'SSC CGL Tier-I quick links'}>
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
