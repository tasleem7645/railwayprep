import React, { useEffect } from 'react';
import { ArrowRight, BookOpen, ChevronRight, FileCheck2, Gauge, Keyboard, Layers, Play, Sparkles, UserPlus } from 'lucide-react';
import { buildBreadcrumbListSchema, buildFaqPageSchema, injectPageJsonLd } from '../utils/seoConfig';
import { SEO_PAGE, SEO_CARD, SEO_MUTED, SEO_HERO } from './SeoTemplateShell';

// SSC CHSL landing (/ssc-chsl, /hi/ssc-chsl). Tier-I 2025 cycle: 50 shifts
// held 12-30 Nov 2025 (12 Nov Shift 1 not included, never claimed), 100 Qs /
// 200 marks, +2/-0.50, 15+15+15+15 sectional timer. Tier-II (Phase-2):
// 4 PYQ papers — 2024 (18 Nov 2024), 2023 (2 Nov 2023, 10 Jan 2024),
// 2022 (26 Jun 2023) — 135 Qs, +3/-1, merit 360, Computer 15 + Typing/Skill
// qualifying, 63 tests + free typing tool. The 2025-cycle Tier-II paper
// (held 10 Apr 2026) is NOT included: no complete EN+HI free source could
// be verified, and it is never claimed here. Papers are previous-year
// questions (held-on dates shown) compiled for practice; not an official
// SSC publication. No firm Tier-II date is announced anywhere.
const COPY = {
  en: {
    crumb: 'SSC CHSL Tier-I + Tier-II',
    home: 'Home',
    badge: 'Tier-I 469 + Tier-II 63 Tests · 81 Free · Typing Practice',
    heading: 'SSC CHSL Mock Tests — Tier-I 50 Shifts + Tier-II PYQ Papers & Typing',
    intro:
      'Practise SSC CHSL (10+2) Tier-I previous-year papers exactly on the real pattern: 50 shifts of the 2025 cycle held from 12 to 30 November 2025 — 50 full papers, 200 sectional tests and 219 chapter-wise sets, 469 tests with solutions and leaderboard. Every paper is 100 questions for 200 marks: English Language 25, General Intelligence 25, Quantitative Aptitude 25 and General Awareness 25, with +2 for correct and −0.50 for wrong, and the 15+15+15+15 sectional timer of the current pattern — each section locks when its 15 minutes end. Reasoning, Maths and General Awareness are bilingual (Hindi + English); the English section stays in English only, exactly like the real exam. Tier-I is shortlisting only — final merit is decided in Tier-II, and Tier-II is here too: 4 previous-year papers (2024 held 18 Nov 2024, 2023 held 2 Nov 2023 and 10 Jan 2024, 2022 held 26 Jun 2023) as 4 full papers, 20 sectional tests and 39 chapter-wise sets — 63 tests on the real Tier-II pattern of 135 questions, Maths 30 + Reasoning 30 + English 40 + General Awareness 20 for merit 360 at +3/−1, Computer Knowledge 15 qualifying, sectional timer 30/30/40/20/15, plus a free Typing/Skill practice tool for LDC/JSA and DEO. In total: 532 tests, 81 free.',
    chips: ['100 Qs · 200 Marks', 'Sectional Timer 15+15+15+15', '+2 / −0.50', 'English Section: English Only', 'Tier-I: Shortlisting Only', 'Tier-II Merit: 360 · Computer + Typing Qualifying'],
    tiles: [
      { icon: Play, title: 'Free Tier-I Full Mocks (Latest Shifts)', desc: 'The 29 and 30 November 2025 shifts — 6 full papers with the real 15+15+15+15 sectional timer — are free, and their 24 sectional tests are free too.', href: '/mock-tests?exam=ssc-chsl', tab: 'mock-tests', opts: { year: 'ssc-chsl' }, cta: 'Start Free Mock' },
      { icon: UserPlus, title: 'Create Free Account', desc: 'Sign up free to save your scores, leaderboard rank, streak and mistake notebook across full, sectional and chapter-wise CHSL tests.', href: '/signup', tab: 'signup', cta: 'Sign Up Free' },
      { icon: Layers, title: 'Sectional + Chapter-wise Sets', desc: 'Tier-I: 200 sectional tests and 219 chapter-wise sets from all 50 shifts, Part 1 of every chapter free. Tier-II: 20 sectional tests and 39 chapter-wise sets pooled across the 2022–2024 cycles.', href: '/mock-tests?exam=ssc-chsl', tab: 'mock-tests', opts: { year: 'ssc-chsl' }, cta: 'Browse 532 Tests' },
      { icon: Play, title: 'Free Tier-II Full Paper (2024 Cycle)', desc: 'PYQ (Held on 18 Nov 2024) — full 135 questions with the real 30/30/40/20/15 sectional timer, merit /360 and Computer qualifying card. Its 5 sectional tests and 8 popular chapter Part-1 sets are also free — 14 free Tier-II tests.', href: '/mock-tests?exam=ssc-chsl-tier2', tab: 'mock-tests', opts: { year: 'ssc-chsl-tier2' }, cta: 'Start Free Tier-II Mock' },
      { icon: Keyboard, title: 'Free Typing / Skill Practice', desc: 'LDC/JSA English 35 wpm and Hindi 30 wpm (10 minutes, Mangal layout guidance) plus DEO skill at 8,000 and 15,000 key depressions per hour (15 minutes) — passage, timer, speed and error percentage, free for everyone.', href: '/tools/ssc-chsl-typing-test', tab: 'tools/ssc-chsl-typing-test', cta: 'Start Typing Practice' },
      { icon: FileCheck2, title: 'Answer Key Checker', desc: 'Check your Tier-I score and qualifying status after the exam, and see how Tier-II merit /360 with Computer and Typing qualifying works.', href: '/tools/ssc-chsl-answer-key-calculator', tab: 'tools/ssc-chsl-answer-key-calculator', cta: 'Open Checker' },
      { icon: Gauge, title: 'Other SSC Exams — GD, MTS, CGL & Delhi Police', desc: 'SSC GD Constable (567 tests, 60 shifts), SSC MTS & Havaldar (409 tests, 36 shifts), SSC CGL Tier-I + Tier-II (658 tests) and SSC Delhi Police Constable (383 tests, 39 shifts) are in the separate SSC section.', href: '/ssc-gd', tab: 'ssc-gd', cta: 'Open SSC GD' },
    ],
    patternTitle: 'SSC CHSL Exam Pattern — Tier-I + Tier-II',
    patternNote: 'Tier-I has 100 questions in four sections of 25, each with its own 15-minute hard time limit under the current pattern — English, General Intelligence, Quantitative Aptitude and General Awareness. A section locks when its time ends and unused time does not carry forward. Marking is +2 for correct and −0.50 for wrong. Tier-I is shortlisting only: its marks do not count in final merit, which is decided in Tier-II out of 360, with Computer Knowledge and Typing/Skill qualifying separately. Minimum qualifying marks are UR 30%, OBC/EWS 25% and 20% for all other categories. The English section is in English only. Tier-II has 135 questions: Section-I Maths 30 + Reasoning 30 (180 marks) and Section-II English 40 + General Awareness 20 (180 marks) decide merit out of 360 at +3/−1, with sectional timers of 30/30/40/20 minutes; Computer Knowledge 15 questions (45 marks, 15 minutes) and Typing/Skill are qualifying only and never add to merit. Every Tier-II section must be qualified separately (UR 30%, OBC/EWS 25%, others 20%).',
    tableHead: ['Section', 'Subject', 'Questions', 'Marks'],
    rows: [
      ['Section 1 (15 min)', 'English Language (English only)', '25', '50'],
      ['Section 2 (15 min)', 'General Intelligence (Reasoning)', '25', '50'],
      ['Section 3 (15 min)', 'Quantitative Aptitude (Maths)', '25', '50'],
      ['Section 4 (15 min)', 'General Awareness', '25', '50'],
      ['Total (Tier-I)', '100 questions · 60 minutes sectional timer · +2 / −0.50 · Shortlisting only', '100', '200'],
      ['Tier-II Section-I (30+30 min)', 'Mathematical Abilities 30 + Reasoning & General Intelligence 30 · +3/−1', '60', '180 merit'],
      ['Tier-II Section-II (40+20 min)', 'English Language & Comprehension 40 (English only) + General Awareness 20 · +3/−1', '60', '180 merit'],
      ['Tier-II Computer (15 min)', 'Computer Knowledge · Qualifying only, not in merit · +3/−1', '15', '45 qualifying'],
      ['Tier-II Typing/Skill', 'LDC/JSA typing 35 wpm English / 30 wpm Hindi (10 min) · DEO skill 8,000 / 15,000 key depressions per hour (15 min) · Qualifying', '—', 'Qualifying'],
    ],
    syllabusTitle: 'What to Study, Section by Section',
    syllabus: [
      ['English Language (English only)', 'Reading comprehension, cloze test, vocabulary, synonyms-antonyms, one-word substitution, idioms and phrases, spelling, grammar, error spotting, sentence improvement, voice and narration — always in English.'],
      ['General Intelligence', 'Series, analogy, coding-decoding, direction sense, blood relations, syllogism, seating and ranking, odd one out, mathematical operations, Venn diagrams and figure reasoning — mirror image, paper folding, embedded figures and figure series.'],
      ['Quantitative Aptitude', 'Percentage, profit and loss, simple and compound interest, ratio and partnership, average and mixture, time and work, speed-time-distance, algebra, geometry, mensuration and trigonometry.'],
      ['General Awareness', 'History, geography, Indian polity, economics, general science and technology, static GK, art and culture, current affairs and government schemes.'],
      ['Computer Knowledge (Tier-II qualifying)', 'Computer fundamentals and terminology, hardware, memory and storage, operating system and Windows, MS Office tools, internet, e-mail and security.'],
      ['Typing / Skill (Tier-II qualifying)', 'LDC/JSA: English typing 35 wpm or Hindi typing 30 wpm in Mangal font, 10 minutes. DEO: 8,000 key depressions per hour, and 15,000 per hour for the specified departments, 15 minutes. Practise free with the typing tool above.'],
    ],
    honestyTitle: 'How These Papers Are Prepared',
    honesty:
      'These are previous-year questions (PYQs) compiled for practice from previous-year paper collections, with the held-on date and shift shown on every paper; answers are verified question by question and solutions are written by RailwayPrep in Hindi and English. This is a practice compilation by RailwayPrep, not an official SSC publication, and no paper here is claimed as an official paper. 50 shifts of the 2025 cycle are included; the 12 November 2025 Shift 1 paper is not available from free sources, so it is not included and this series is never claimed as all shifts. Every paper is complete and scored out of 100 questions — where a source figure was not available in text form, a labelled same-concept replacement figure is used so the paper stays fully attemptable. Tier-II includes 4 papers — 2024 (held 18 Nov 2024), 2023 (held 2 Nov 2023 and 10 Jan 2024) and 2022 (held 26 Jun 2023) — every paper complete at 135 scored questions. The 2025-cycle Tier-II paper (held 10 Apr 2026) is not included because a complete English + Hindi free source could not be verified; it will be added only when a verified source is available, and it is never claimed here until then. No firm Tier-II date is announced on this page — SSC has not published one, so check SSC notices for the official schedule.',
    faqs: [
      { q: 'What is the SSC CHSL Tier-I pattern?', a: '100 questions in four sections of 25: English Language, General Intelligence, Quantitative Aptitude and General Awareness. Each section has a 15-minute hard time limit (15+15+15+15 = 60 minutes) under the current pattern. Marking is +2 for correct and −0.50 for wrong, total 200 marks.' },
      { q: 'Do Tier-I marks count in final merit?', a: 'No. Tier-I is shortlisting only. Final merit is decided in Tier-II out of 360 (Maths 30, Reasoning 30, English 40, General Awareness 20 at +3/−1), with Computer Knowledge (15 questions) and Typing/Skill qualifying separately. Every Tier-II section must also be qualified separately.' },
      { q: 'Is the English section in Hindi also?', a: 'No. The English Language section is in English only, exactly like the real exam — it stays locked in English even when you switch the test language to Hindi. General Intelligence, Quantitative Aptitude and General Awareness can be switched between Hindi and English anytime.' },
      { q: 'Which shifts, papers and how many tests are available here?', a: 'Tier-I: 50 shifts of the 2025 cycle held 12–30 November 2025 — 50 full papers, 200 sectional tests and 219 chapter-wise sets (469 tests; 12 November Shift 1 is not included, so this is 50 shifts, not all shifts). Tier-II: 4 previous-year papers — 2024 (held 18 Nov 2024), 2023 (held 2 Nov 2023 and 10 Jan 2024) and 2022 (held 26 Jun 2023) — as 4 full papers, 20 sectional tests and 39 chapter-wise sets (63 tests), plus the free typing tool. Total 532 tests. The 2025-cycle Tier-II paper is not included yet because a complete English + Hindi free source could not be verified.' },
      { q: 'Which SSC CHSL tests are free?', a: '81 tests are free. Tier-I (67): the 6 latest full papers (29 and 30 November 2025 shifts), their 24 sectional tests, and Part 1 of every chapter-wise set. Tier-II (14): the 2024 full paper (held 18 Nov 2024), its 5 sectional tests, and Part 1 of 8 popular chapters. The typing tool is free for everyone. The remaining tests unlock with Pass Pro.' },
      { q: 'What are the qualifying marks in CHSL?', a: 'Minimum qualifying marks are 30% for UR, 25% for OBC/EWS and 20% for all other categories. In Tier-II every section must be qualified separately, and Computer Knowledge and Typing/Skill are qualifying tests of their own.' },
      { q: 'What is the Tier-II pattern and typing standard?', a: 'Tier-II: Maths 30 + Reasoning 30 (Section-I, 180) and English 40 + General Awareness 20 (Section-II, 180) decide merit /360 at +3/−1, sectional timer 30/30/40/20; Computer Knowledge 15 questions /45 in 15 minutes is qualifying only. Every section must be qualified separately (UR 30%, OBC/EWS 25%, others 20%). Typing/Skill is qualifying: LDC/JSA English 35 wpm or Hindi 30 wpm (Mangal font) in 10 minutes; DEO 8,000 key depressions per hour, and 15,000 per hour for the specified departments, in 15 minutes. SSC fixes the final qualifying standard; no firm Tier-II exam date is announced here.' },
    ],
    faqTitle: 'Frequently Asked Questions',
    counterpart: { href: '/hi/ssc-chsl', route: 'hi/ssc-chsl', label: 'हिंदी' },
    langLabel: 'English',
  },
  hi: {
    crumb: 'SSC CHSL Tier-I + Tier-II',
    home: 'होम',
    badge: 'Tier-I 469 + Tier-II 63 टेस्ट · 81 मुफ़्त · टाइपिंग अभ्यास',
    heading: 'SSC CHSL मॉक टेस्ट — Tier-I 50 शिफ्ट + Tier-II PYQ पेपर व टाइपिंग',
    intro:
      'SSC CHSL (10+2) Tier-I के पिछले वर्ष के पेपर बिल्कुल असली पैटर्न पर हल करें: 12 से 30 नवंबर 2025 के बीच आयोजित 2025 चक्र की 50 शिफ्ट — 50 फुल पेपर, 200 सेक्शनल टेस्ट और 219 अध्यायवार सेट, समाधान और लीडरबोर्ड के साथ कुल 469 टेस्ट। हर पेपर 200 अंकों के 100 प्रश्न का है: English Language 25, सामान्य बुद्धिमत्ता 25, मात्रात्मक योग्यता 25 और सामान्य जागरूकता 25, सही पर +2 और गलत पर −0.50, वर्तमान पैटर्न के 15+15+15+15 सेक्शनल टाइमर के साथ — 15 मिनट समाप्त होते ही अनुभाग लॉक हो जाता है। तर्कशक्ति, गणित और सामान्य जागरूकता द्विभाषी (हिंदी + English) हैं; English अनुभाग केवल English में रहता है, बिल्कुल असली परीक्षा की तरह। Tier-I केवल शॉर्टलिस्टिंग है — अंतिम मेरिट Tier-II में तय होती है, और Tier-II भी यहाँ है: 4 पिछले वर्ष के पेपर (2024 आयोजित 18 नवंबर 2024, 2023 आयोजित 2 नवंबर 2023 व 10 जनवरी 2024, 2022 आयोजित 26 जून 2023) — 4 फुल पेपर, 20 सेक्शनल टेस्ट और 39 अध्यायवार सेट, कुल 63 टेस्ट, असली Tier-II पैटर्न पर: 135 प्रश्न, गणित 30 + तर्कशक्ति 30 + English 40 + सामान्य जागरूकता 20 से मेरिट 360 (+3/−1), Computer Knowledge 15 अर्हक, सेक्शनल टाइमर 30/30/40/20/15, साथ में LDC/JSA व DEO के लिए मुफ़्त टाइपिंग/स्किल अभ्यास टूल। कुल: 532 टेस्ट, 81 मुफ़्त।',
    chips: ['100 प्रश्न · 200 अंक', 'सेक्शनल टाइमर 15+15+15+15', '+2 / −0.50', 'English अनुभाग: केवल English', 'Tier-I: केवल शॉर्टलिस्टिंग', 'Tier-II मेरिट: 360 · Computer + टाइपिंग अर्हक'],
    tiles: [
      { icon: Play, title: 'मुफ़्त Tier-I फुल मॉक (नवीनतम शिफ्ट)', desc: '29 और 30 नवंबर 2025 की शिफ्ट — असली 15+15+15+15 सेक्शनल टाइमर सहित 6 फुल पेपर — मुफ़्त हैं, और उनके 24 सेक्शनल टेस्ट भी मुफ़्त हैं।', href: '/mock-tests?exam=ssc-chsl', tab: 'mock-tests', opts: { year: 'ssc-chsl' }, cta: 'मुफ़्त मॉक शुरू करें' },
      { icon: UserPlus, title: 'मुफ़्त खाता बनाएँ', desc: 'मुफ़्त साइन अप करें और फुल, सेक्शनल व अध्यायवार CHSL टेस्ट में अपने स्कोर, लीडरबोर्ड रैंक, स्ट्रीक और गलती नोटबुक सहेजें।', href: '/signup', tab: 'signup', cta: 'मुफ़्त साइन अप करें' },
      { icon: Layers, title: 'सेक्शनल + अध्यायवार सेट', desc: 'Tier-I: 200 सेक्शनल टेस्ट और सभी 50 शिफ्ट से बने 219 अध्यायवार सेट, हर अध्याय का Part 1 मुफ़्त। Tier-II: 20 सेक्शनल टेस्ट और 2022–2024 चक्रों से बने 39 अध्यायवार सेट।', href: '/mock-tests?exam=ssc-chsl', tab: 'mock-tests', opts: { year: 'ssc-chsl' }, cta: '532 टेस्ट देखें' },
      { icon: Play, title: 'मुफ़्त Tier-II फुल पेपर (2024 चक्र)', desc: 'PYQ (आयोजित 18 नवंबर 2024) — असली 30/30/40/20/15 सेक्शनल टाइमर, मेरिट /360 और Computer अर्हक कार्ड सहित पूरे 135 प्रश्न। इसके 5 सेक्शनल टेस्ट और 8 लोकप्रिय अध्यायों के Part-1 सेट भी मुफ़्त हैं — 14 मुफ़्त Tier-II टेस्ट।', href: '/mock-tests?exam=ssc-chsl-tier2', tab: 'mock-tests', opts: { year: 'ssc-chsl-tier2' }, cta: 'मुफ़्त Tier-II मॉक शुरू करें' },
      { icon: Keyboard, title: 'मुफ़्त टाइपिंग / स्किल अभ्यास', desc: 'LDC/JSA English 35 wpm और हिंदी 30 wpm (10 मिनट, Mangal लेआउट मार्गदर्शन) तथा DEO स्किल 8,000 और 15,000 की-डिप्रेशन प्रति घंटा (15 मिनट) — पैसेज, टाइमर, गति और त्रुटि प्रतिशत, सबके लिए मुफ़्त।', href: '/tools/ssc-chsl-typing-test', tab: 'tools/ssc-chsl-typing-test', cta: 'टाइपिंग अभ्यास शुरू करें' },
      { icon: FileCheck2, title: 'आंसर की चेकर', desc: 'परीक्षा के बाद अपना Tier-I स्कोर और अर्हता स्थिति देखें, और जानें कि Computer व Typing अर्हक सहित Tier-II मेरिट /360 कैसे काम करती है।', href: '/tools/ssc-chsl-answer-key-calculator', tab: 'tools/ssc-chsl-answer-key-calculator', cta: 'चेकर खोलें' },
      { icon: Gauge, title: 'अन्य SSC परीक्षा — GD, MTS, CGL और Delhi Police', desc: 'SSC GD कांस्टेबल (567 टेस्ट, 60 शिफ्ट), SSC MTS व हवलदार (409 टेस्ट, 36 शिफ्ट), SSC CGL Tier-I + Tier-II (658 टेस्ट) और SSC Delhi Police Constable (383 टेस्ट, 39 शिफ्ट) अलग SSC अनुभाग में हैं।', href: '/hi/ssc-gd', tab: 'hi/ssc-gd', cta: 'SSC GD खोलें' },
    ],
    patternTitle: 'SSC CHSL परीक्षा पैटर्न — Tier-I + Tier-II',
    patternNote: 'Tier-I में 25-25 प्रश्नों के चार अनुभाग होते हैं, वर्तमान पैटर्न में हर अनुभाग की अपनी 15 मिनट की निश्चित समय-सीमा है — English, सामान्य बुद्धिमत्ता, मात्रात्मक योग्यता और सामान्य जागरूकता। समय समाप्त होते ही अनुभाग लॉक हो जाता है और बचा समय आगे नहीं जुड़ता। सही उत्तर पर +2 और गलत पर −0.50 है। Tier-I केवल शॉर्टलिस्टिंग है: इसके अंक अंतिम मेरिट में नहीं जुड़ते, मेरिट Tier-II में 360 में से तय होती है, Computer Knowledge और Typing/Skill अलग से अर्हक हैं। न्यूनतम अर्हक अंक UR 30%, OBC/EWS 25% और अन्य सभी श्रेणियों के लिए 20% हैं। English अनुभाग केवल English में होता है। Tier-II में 135 प्रश्न होते हैं: Section-I गणित 30 + तर्कशक्ति 30 (180 अंक) और Section-II English 40 + सामान्य जागरूकता 20 (180 अंक) से +3/−1 पर मेरिट 360 तय होती है, सेक्शनल टाइमर 30/30/40/20 मिनट; Computer Knowledge 15 प्रश्न (45 अंक, 15 मिनट) और Typing/Skill केवल अर्हक हैं, मेरिट में कभी नहीं जुड़ते। Tier-II के हर अनुभाग में अलग-अलग अर्हता ज़रूरी है (UR 30%, OBC/EWS 25%, अन्य 20%)।',
    tableHead: ['अनुभाग', 'विषय', 'प्रश्न', 'अंक'],
    rows: [
      ['अनुभाग 1 (15 मिनट)', 'English Language (केवल English)', '25', '50'],
      ['अनुभाग 2 (15 मिनट)', 'सामान्य बुद्धिमत्ता (तर्कशक्ति)', '25', '50'],
      ['अनुभाग 3 (15 मिनट)', 'मात्रात्मक योग्यता (गणित)', '25', '50'],
      ['अनुभाग 4 (15 मिनट)', 'सामान्य जागरूकता', '25', '50'],
      ['कुल (Tier-I)', '100 प्रश्न · 60 मिनट सेक्शनल टाइमर · +2 / −0.50 · केवल शॉर्टलिस्टिंग', '100', '200'],
      ['Tier-II Section-I (30+30 मिनट)', 'गणितीय योग्यता 30 + तर्कशक्ति व सामान्य बुद्धिमत्ता 30 · +3/−1', '60', '180 मेरिट'],
      ['Tier-II Section-II (40+20 मिनट)', 'English Language व Comprehension 40 (केवल English) + सामान्य जागरूकता 20 · +3/−1', '60', '180 मेरिट'],
      ['Tier-II Computer (15 मिनट)', 'Computer Knowledge · केवल अर्हक, मेरिट में नहीं · +3/−1', '15', '45 अर्हक'],
      ['Tier-II Typing/Skill', 'LDC/JSA टाइपिंग 35 wpm English / 30 wpm हिंदी (10 मिनट) · DEO स्किल 8,000 / 15,000 की-डिप्रेशन प्रति घंटा (15 मिनट) · अर्हक', '—', 'अर्हक'],
    ],
    syllabusTitle: 'अनुभाग-दर-अनुभाग क्या पढ़ें',
    syllabus: [
      ['English Language (केवल English)', 'Reading comprehension, cloze test, vocabulary, synonyms-antonyms, one-word substitution, idioms and phrases, spelling, grammar, error spotting, sentence improvement, voice और narration — हमेशा English में।'],
      ['सामान्य बुद्धिमत्ता', 'श्रृंखला, सादृश्यता, कोडिंग-डिकोडिंग, दिशा ज्ञान, रक्त संबंध, न्यायवाक्य, बैठक व क्रम व्यवस्था, विषम चुनना, गणितीय संक्रियाएँ, Venn आरेख और आकृति तर्क — दर्पण प्रतिबिंब, कागज़ मोड़ना, अंतर्निहित आकृति और आकृति श्रृंखला।'],
      ['मात्रात्मक योग्यता', 'प्रतिशत, लाभ-हानि, साधारण व चक्रवृद्धि ब्याज, अनुपात व साझेदारी, औसत व मिश्रण, समय और कार्य, चाल-समय-दूरी, बीजगणित, ज्यामिति, क्षेत्रमिति और त्रिकोणमिति।'],
      ['सामान्य जागरूकता', 'इतिहास, भूगोल, भारतीय राजव्यवस्था, अर्थव्यवस्था, सामान्य विज्ञान व प्रौद्योगिकी, स्थैतिक GK, कला व संस्कृति, समसामयिक घटनाएँ और सरकारी योजनाएँ।'],
      ['Computer Knowledge (Tier-II अर्हक)', 'कंप्यूटर मूलभूत व शब्दावली, हार्डवेयर, मेमोरी व स्टोरेज, ऑपरेटिंग सिस्टम व Windows, MS Office टूल, इंटरनेट, ई-मेल व सुरक्षा।'],
      ['Typing / Skill (Tier-II अर्हक)', 'LDC/JSA: English टाइपिंग 35 wpm या हिंदी टाइपिंग 30 wpm Mangal फ़ॉन्ट में, 10 मिनट। DEO: 8,000 की-डिप्रेशन प्रति घंटा, और निर्दिष्ट विभागों हेतु 15,000 प्रति घंटा, 15 मिनट। ऊपर दिए टाइपिंग टूल से मुफ़्त अभ्यास करें।'],
    ],
    honestyTitle: 'ये पेपर कैसे तैयार किए गए हैं',
    honesty:
      'ये पिछले वर्ष के प्रश्न (PYQ) हैं, जो अभ्यास के लिए पिछले वर्ष के पेपर संग्रहों से संकलित हैं और हर पेपर पर आयोजित तिथि व शिफ्ट दी गई है; हर उत्तर प्रश्न-दर-प्रश्न सत्यापित है और समाधान RailwayPrep द्वारा हिंदी और English में लिखे गए हैं। यह RailwayPrep का अभ्यास संकलन है, SSC का आधिकारिक प्रकाशन नहीं, और यहाँ किसी पेपर को आधिकारिक पेपर नहीं बताया गया है। 2025 चक्र की 50 शिफ्ट शामिल हैं; 12 नवंबर 2025 Shift 1 का पेपर मुफ़्त स्रोतों से उपलब्ध नहीं है, इसलिए वह शामिल नहीं है और इस श्रृंखला को कभी सभी शिफ्ट नहीं बताया गया है। हर पेपर पूरा है और 100 प्रश्नों में स्कोर होता है — जहाँ स्रोत आकृति पाठ रूप में उपलब्ध नहीं थी, वहाँ लेबल सहित समान-अवधारणा प्रतिस्थापन आकृति दी गई है ताकि पेपर पूरी तरह हल किया जा सके। Tier-II में 4 पेपर शामिल हैं — 2024 (आयोजित 18 नवंबर 2024), 2023 (आयोजित 2 नवंबर 2023 व 10 जनवरी 2024) और 2022 (आयोजित 26 जून 2023) — हर पेपर पूरे 135 स्कोर प्रश्नों का है। 2025 चक्र का Tier-II पेपर (आयोजित 10 अप्रैल 2026) शामिल नहीं है क्योंकि पूरा English + हिंदी मुफ़्त स्रोत सत्यापित नहीं हो सका; सत्यापित स्रोत मिलने पर ही जोड़ा जाएगा और तब तक यहाँ कभी दावा नहीं किया जाएगा। इस पेज पर Tier-II की कोई निश्चित तिथि नहीं दी गई है — SSC ने कोई तिथि प्रकाशित नहीं की है, इसलिए आधिकारिक कार्यक्रम के लिए SSC नोटिस देखें।',
    faqs: [
      { q: 'SSC CHSL Tier-I का पैटर्न क्या है?', a: '25-25 प्रश्नों के चार अनुभागों में 100 प्रश्न: English Language, सामान्य बुद्धिमत्ता, मात्रात्मक योग्यता और सामान्य जागरूकता। वर्तमान पैटर्न में हर अनुभाग की 15 मिनट की निश्चित समय-सीमा है (15+15+15+15 = 60 मिनट)। सही उत्तर पर +2 और गलत पर −0.50 है, कुल 200 अंक।' },
      { q: 'क्या Tier-I के अंक अंतिम मेरिट में जुड़ते हैं?', a: 'नहीं। Tier-I केवल शॉर्टलिस्टिंग है। अंतिम मेरिट Tier-II में 360 में से तय होती है (गणित 30, तर्कशक्ति 30, English 40, सामान्य जागरूकता 20, +3/−1 पर), Computer Knowledge (15 प्रश्न) और Typing/Skill अलग से अर्हक हैं। Tier-II के हर अनुभाग में अलग-अलग अर्हता भी ज़रूरी है।' },
      { q: 'English अनुभाग हिंदी में भी होता है क्या?', a: 'नहीं। English Language अनुभाग केवल English में होता है, बिल्कुल असली परीक्षा की तरह — टेस्ट भाषा हिंदी करने पर भी यह English में लॉक रहता है। सामान्य बुद्धिमत्ता, मात्रात्मक योग्यता और सामान्य जागरूकता कभी भी हिंदी और English के बीच बदले जा सकते हैं।' },
      { q: 'यहाँ कौन-सी शिफ्ट, पेपर और कितने टेस्ट उपलब्ध हैं?', a: 'Tier-I: 12–30 नवंबर 2025 के बीच आयोजित 2025 चक्र की 50 शिफ्ट — 50 फुल पेपर, 200 सेक्शनल टेस्ट और 219 अध्यायवार सेट (469 टेस्ट; 12 नवंबर Shift 1 शामिल नहीं है, इसलिए यह 50 शिफ्ट हैं, सभी शिफ्ट नहीं)। Tier-II: 4 पिछले वर्ष के पेपर — 2024 (आयोजित 18 नवंबर 2024), 2023 (आयोजित 2 नवंबर 2023 व 10 जनवरी 2024) और 2022 (आयोजित 26 जून 2023) — 4 फुल पेपर, 20 सेक्शनल टेस्ट और 39 अध्यायवार सेट (63 टेस्ट), साथ में मुफ़्त टाइपिंग टूल। कुल 532 टेस्ट। 2025 चक्र का Tier-II पेपर अभी शामिल नहीं है क्योंकि पूरा English + हिंदी मुफ़्त स्रोत सत्यापित नहीं हो सका।' },
      { q: 'कौन-से SSC CHSL टेस्ट मुफ़्त हैं?', a: '81 टेस्ट मुफ़्त हैं। Tier-I (67): 6 नवीनतम फुल पेपर (29 और 30 नवंबर 2025 की शिफ्ट), उनके 24 सेक्शनल टेस्ट और हर अध्यायवार सेट का Part 1। Tier-II (14): 2024 फुल पेपर (आयोजित 18 नवंबर 2024), उसके 5 सेक्शनल टेस्ट और 8 लोकप्रिय अध्यायों का Part 1। टाइपिंग टूल सबके लिए मुफ़्त है। शेष टेस्ट Pass Pro से खुलते हैं।' },
      { q: 'CHSL में न्यूनतम अर्हक अंक कितने हैं?', a: 'न्यूनतम अर्हक अंक UR के लिए 30%, OBC/EWS के लिए 25% और अन्य सभी श्रेणियों के लिए 20% हैं। Tier-II में हर अनुभाग में अलग-अलग अर्हता ज़रूरी है, और Computer Knowledge व Typing/Skill अपने-अपने अर्हक टेस्ट हैं।' },
      { q: 'Tier-II पैटर्न और टाइपिंग मानक क्या है?', a: 'Tier-II: गणित 30 + तर्कशक्ति 30 (Section-I, 180) और English 40 + सामान्य जागरूकता 20 (Section-II, 180) से +3/−1 पर मेरिट /360 तय होती है, सेक्शनल टाइमर 30/30/40/20; Computer Knowledge 15 प्रश्न /45, 15 मिनट में, केवल अर्हक है। हर अनुभाग में अलग-अलग अर्हता ज़रूरी है (UR 30%, OBC/EWS 25%, अन्य 20%)। Typing/Skill अर्हक है: LDC/JSA English 35 wpm या हिंदी 30 wpm (Mangal फ़ॉन्ट) 10 मिनट में; DEO 8,000 की-डिप्रेशन प्रति घंटा, और निर्दिष्ट विभागों हेतु 15,000 प्रति घंटा, 15 मिनट में। अंतिम अर्हक मानक SSC तय करता है; यहाँ Tier-II परीक्षा की कोई निश्चित तिथि नहीं दी गई है।' },
    ],
    faqTitle: 'अक्सर पूछे जाने वाले प्रश्न',
    counterpart: { href: '/ssc-chsl', route: 'ssc-chsl', label: 'English' },
    langLabel: 'हिंदी',
  },
};

export default function SscChslLandingView({ routeKey = 'ssc-chsl', onNavigateTab }) {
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
        <section className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4 mt-5" aria-label={lang === 'hi' ? 'SSC CHSL Tier-I त्वरित लिंक' : 'SSC CHSL Tier-I quick links'}>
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
