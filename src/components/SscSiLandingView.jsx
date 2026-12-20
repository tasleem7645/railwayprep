import React, { useEffect } from 'react';
import { ArrowRight, BookOpen, ChevronRight, FileCheck2, Gauge, Layers, Play, Sparkles, Trophy, UserPlus } from 'lucide-react';
import { buildBreadcrumbListSchema, buildFaqPageSchema, injectPageJsonLd } from '../utils/seoConfig';
import { SEO_PAGE, SEO_CARD, SEO_MUTED, SEO_HERO } from './SeoTemplateShell';

// SSC SI Delhi Police & CAPF (CPO) landing
// (/ssc-si-delhi-police-capf, /hi/ssc-si-delhi-police-capf).
// Paper-I 20 shifts (2025: 2 genuine 9 Dec shifts; 2024: 9; 2023: 9) +
// Paper-II English 2 papers (2023 + 2024 cycles). 2025 Dec 10-12
// "Similar Paper" files were rejected - honestly "20 shifts", never
// "all shifts". 294 tests = 22 full + 88 sectional + 184 chapter-wise
// (18 chapters); 38 free / 256 PRO.
// Papers follow the pattern they were held on (Paper-I 200Q/200/120min
// 4x50 +1/-0.25, Part-D English only; Paper-II English 200Q). The 2026
// pattern changed: Paper-I 100Q with 15+15+15+15 sectional timer
// (shortlisting), Paper-II 160Q/320 merit. 1,871 vacancies in 2026;
// Paper-I held 23-28 Nov 2026, result awaited; next cycle not announced.

const COPY = {
  en: {
    crumb: 'SSC SI Delhi Police & CAPF',
    home: 'Home',
    badge: 'Paper-I 20 Shifts + Paper-II · 294 Tests · 38 Free',
    heading: 'SSC SI Delhi Police & CAPF Mock Tests — Paper-I 20 Shifts + Paper-II',
    intro:
      'Practise SSC Sub-Inspector (Delhi Police & CAPF) previous-year papers: Paper-I 20 shifts (2025: 2 shifts of 9 December, 2024: 9 shifts, 2023: 9 shifts) plus Paper-II English papers of the 2023 and 2024 cycles — 22 full papers, 88 sectional tests and 184 chapter-wise sets across 18 chapters, 294 tests with solutions and leaderboard, 38 of them free. These papers follow the pattern they were held on: Paper-I is 200 questions for 200 marks in 120 minutes (Part-A Reasoning 50, Part-B General Awareness 50, Part-C Quantitative Aptitude 50, Part-D English 50) with +1 for correct and −0.25 for wrong, and Part-D stays English even in Hindi mode. Important: the 2026 pattern has changed — Paper-I is now 100 questions with a 15+15+15+15 sectional timer and only shortlists for PET/PST, while Paper-II (160 questions, 320 marks) alone decides merit. The 2026 cycle carried 1,871 vacancies (Delhi Police 317, CAPF 1,320, CISF Fire SI 234); Paper-I was held 23–28 November 2026 and the result is awaited. The next cycle has not been announced, so no firm date is claimed here.',
    chips: ['Paper-I: 200 Qs · 200 Marks · 120 Mins', 'Paper-II: English 200 Qs', '+1 / −0.25', 'Part-D English Only', '2026 New Pattern Inside', '1,871 Vacancies (2026)'],
    tiles: [
      { icon: Play, title: 'Free SI Delhi Police & CAPF Tests', desc: 'Both 2025 Paper-I shifts (9 December 2025), the latest 2024 shift and the Paper-II 2024-cycle paper — 4 full papers, their 16 sectional tests and every chapter Part 1 are free: 38 free tests.', href: '/mock-tests?exam=ssc-si-dp-capf', tab: 'mock-tests', opts: { year: 'ssc-si-dp-capf' }, cta: 'Start Free Test' },
      { icon: UserPlus, title: 'Create Free Account', desc: 'Sign up free to save your scores, leaderboard rank, streak and mistake notebook across Paper-I, Paper-II, sectional and chapter-wise tests.', href: '/signup', tab: 'signup', cta: 'Sign Up Free' },
      { icon: Layers, title: 'Sectional + Chapter-wise Sets', desc: '88 sectional tests (Paper-I Part-A/B/C/D 50 each, Paper-II English in 4 parts) and 184 chapter-wise sets across 18 chapters, pooled from all 22 papers.', href: '/mock-tests?exam=ssc-si-dp-capf', tab: 'mock-tests', opts: { year: 'ssc-si-dp-capf' }, cta: 'Browse 294 Tests' },
      { icon: FileCheck2, title: 'Answer Key Checker (2026 Pattern)', desc: 'Check your 2026-pattern score: Paper-I 100 questions (+1 / −0.25, shortlisting) and Paper-II 160 questions / 320 marks (+2 / −0.50, merit), force and category-wise cutoff estimate.', href: '/tools/ssc-cpo-si-answer-key-calculator', tab: 'tools/ssc-cpo-si-answer-key-calculator', cta: 'Open Checker' },
      { icon: Trophy, title: 'SSC Leaderboard — SI Board', desc: 'Every test you submit joins the leaderboard automatically. See your All-India rank on the separate SSC SI Delhi Police & CAPF board.', href: '/leaderboard', tab: 'leaderboard', cta: 'See Leaderboard' },
      { icon: Gauge, title: 'Delhi Police Constable + Other SSC Exams', desc: 'SSC Delhi Police Constable (383 tests, 39 shifts), SSC GD (965 tests), SSC CGL (658 tests) and SSC CHSL (1,261 tests) are in the separate SSC section.', href: '/ssc-delhi-police-constable', tab: 'ssc-delhi-police-constable', cta: 'Open Delhi Police Constable' },
    ],
    patternTitle: 'Exam Pattern — Papers Here vs 2026 New Pattern',
    patternNote: 'The papers in this series were held on the earlier pattern: Paper-I 200 questions / 200 marks / 120 minutes in four parts of 50 (Reasoning, General Awareness, Quantitative Aptitude, English), +1 / −0.25, single timer, Part-D English only; Paper-II English Language and Comprehension 200 questions / 200 marks. From the 2026 cycle SSC changed the pattern: Paper-I is 100 questions (25 each) in 60 minutes with a hard 15+15+15+15 sectional timer and only shortlists candidates for PET/PST, and Paper-II is 160 questions for 320 marks (Reasoning, General Awareness and Quantitative Aptitude 20 each + English 100, +2 / −0.50) and alone decides final merit. PET/PST and medical remain qualifying. Practise these papers for question level and speed, and use the Answer Key Checker above for the 2026 scoring pattern. Check ssc.gov.in for the official notice.',
    tableHead: ['Paper', 'Subject', 'Questions', 'Marks'],
    rows: [
      ['Paper-I Part-A', 'General Intelligence & Reasoning', '50', '50'],
      ['Paper-I Part-B', 'General Knowledge & General Awareness', '50', '50'],
      ['Paper-I Part-C', 'Quantitative Aptitude', '50', '50'],
      ['Paper-I Part-D', 'English Comprehension (English only)', '50', '50'],
      ['Paper-II', 'English Language & Comprehension (English only)', '200', '200'],
      ['2026 New', 'Paper-I 100 Qs sectional 15+15+15+15 (shortlisting) · Paper-II 160 Qs / 320 (merit)', '100 + 160', '100 + 320'],
    ],
    syllabusTitle: 'What to Study, Part by Part',
    syllabus: [
      ['Part-A · Reasoning (50)', 'Analogy, classification, series, coding-decoding, blood relations, direction sense, syllogism, seating and puzzle, mathematical operations, Venn diagrams, embedded figures, paper folding, mirror images and dice.'],
      ['Part-B · General Awareness (50)', 'History, polity and Constitution, geography, economics, physics, chemistry, biology, art and culture, awards, books, sports, static GK and current affairs.'],
      ['Part-C · Quantitative Aptitude (50)', 'Number system, simplification, percentage, profit and loss, interest, ratio, average, time-speed-distance, time and work, algebra, geometry, mensuration, trigonometry and data interpretation.'],
      ['Part-D + Paper-II · English (50 + 200)', 'Reading comprehension, cloze test, para jumbles, error spotting, sentence improvement, fill in the blanks, synonyms, antonyms, one-word substitution, idioms, spelling, voice and narration. English stays English in Hindi mode.'],
    ],
    honestyTitle: 'How These Papers Are Prepared',
    honesty:
      'These are previous-year questions (PYQs) compiled for practice from previous-year paper collections, with the shift shown on every paper; answers are verified question by question and solutions are written by RailwayPrep in Hindi and English. This is a practice compilation by RailwayPrep, not an official SSC publication, and no paper here is claimed as an official paper. Paper-I covers 20 shifts: only 2 genuine shifts of 2025 (9 December) are included — the 10–12 December 2025 files circulating as "Similar Papers" are not genuine previous-year papers, so they were rejected and are not included. This series is honestly 20 shifts, never claimed as all shifts. Every full paper is complete and scored out of 200 questions — where a source figure was not available in text form, a labelled same-concept replacement figure is used so the paper stays fully attemptable. The next cycle has not been announced — check ssc.gov.in for the official schedule.',
    faqs: [
      { q: 'What is the SSC SI Delhi Police & CAPF pattern now?', a: 'From 2026: Paper-I is 100 questions (Reasoning, General Awareness, Quantitative Aptitude, English — 25 each) in 60 minutes with a 15+15+15+15 sectional timer, +1 / −0.25, and only shortlists for PET/PST. Paper-II is 160 questions for 320 marks (+2 / −0.50) and alone decides merit. The papers in this series were held on the earlier 200-question pattern.' },
      { q: 'How many shifts and tests are available here?', a: 'Paper-I 20 shifts (2025: 2, 2024: 9, 2023: 9) plus Paper-II English 2 papers — 22 full papers, 88 sectional tests and 184 chapter-wise sets across 18 chapters: 294 tests. The 2025 "Similar Paper" files were rejected, so this is 20 shifts, not all shifts.' },
      { q: 'Which SI tests are free?', a: '38 tests are free: both 2025 Paper-I full papers, the latest 2024 Paper-I paper, the Paper-II 2024-cycle paper, their 16 sectional tests, and Part 1 of every chapter-wise set. The remaining 256 tests unlock with Pass Pro.' },
      { q: 'Is English locked in Hindi mode?', a: 'Yes. Paper-I Part-D and the whole Paper-II are English only, so they stay in English even when the rest of the paper is in Hindi — exactly like the real exam.' },
      { q: 'How many vacancies were there in 2026?', a: '1,871 vacancies: Delhi Police SI 317, CAPF SI 1,320 and the new CISF Sub-Inspector (Fire) 234. Paper-I was held 23–28 November 2026 and the result is awaited; the next cycle has not been announced.' },
      { q: 'How is merit decided?', a: 'In the 2026 pattern, final merit is the normalised Paper-II score out of 320, force-wise, category-wise and gender-wise. Paper-I shortlists for PET/PST; PET/PST and medical are qualifying.' },
    ],
    faqTitle: 'Frequently Asked Questions',
    counterpart: { href: '/hi/ssc-si-delhi-police-capf', route: 'hi/ssc-si-delhi-police-capf', label: 'हिंदी' },
    langLabel: 'English',
  },
  hi: {
    crumb: 'SSC SI Delhi Police & CAPF',
    home: 'होम',
    badge: 'Paper-I 20 शिफ्ट + Paper-II · 294 टेस्ट · 38 मुफ़्त',
    heading: 'SSC SI Delhi Police & CAPF मॉक टेस्ट — Paper-I 20 शिफ्ट + Paper-II',
    intro:
      'SSC Sub-Inspector (Delhi Police व CAPF) के पिछले वर्ष के पेपर हल करें: Paper-I की 20 शिफ्ट (2025: 9 दिसंबर की 2 शिफ्ट, 2024: 9 शिफ्ट, 2023: 9 शिफ्ट) और 2023 व 2024 चक्र के Paper-II English पेपर — 22 फुल पेपर, 88 सेक्शनल टेस्ट और 18 अध्यायों के 184 अध्यायवार सेट, समाधान और लीडरबोर्ड के साथ कुल 294 टेस्ट, जिनमें 38 मुफ़्त हैं। ये पेपर उसी पैटर्न पर हैं जिस पर आयोजित हुए थे: Paper-I 120 मिनट में 200 अंकों के 200 प्रश्न (Part-A तर्कशक्ति 50, Part-B सामान्य जागरूकता 50, Part-C मात्रात्मक योग्यता 50, Part-D English 50), सही पर +1 और गलत पर −0.25, और Part-D हिंदी मोड में भी English ही रहता है। महत्वपूर्ण: 2026 का पैटर्न बदल गया है — Paper-I अब 15+15+15+15 सेक्शनल टाइमर के साथ 100 प्रश्न का है और केवल PET/PST के लिए शॉर्टलिस्ट करता है, जबकि Paper-II (160 प्रश्न, 320 अंक) अकेला मेरिट तय करता है। 2026 चक्र में 1,871 रिक्तियाँ थीं (Delhi Police 317, CAPF 1,320, CISF Fire SI 234); Paper-I 23–28 नवंबर 2026 को हुआ और परिणाम प्रतीक्षित है। अगला चक्र अभी घोषित नहीं हुआ है, इसलिए यहाँ कोई निश्चित तिथि नहीं बताई गई है।',
    chips: ['Paper-I: 200 प्रश्न · 200 अंक · 120 मिनट', 'Paper-II: English 200 प्रश्न', '+1 / −0.25', 'Part-D केवल English', '2026 नया पैटर्न अंदर', '1,871 रिक्तियाँ (2026)'],
    tiles: [
      { icon: Play, title: 'मुफ़्त SI Delhi Police & CAPF टेस्ट', desc: '2025 Paper-I की दोनों शिफ्ट (9 दिसंबर 2025), नवीनतम 2024 शिफ्ट और Paper-II 2024-चक्र पेपर — 4 फुल पेपर, उनके 16 सेक्शनल टेस्ट और हर अध्याय का Part 1 मुफ़्त है: कुल 38 मुफ़्त टेस्ट।', href: '/mock-tests?exam=ssc-si-dp-capf', tab: 'mock-tests', opts: { year: 'ssc-si-dp-capf' }, cta: 'मुफ़्त टेस्ट शुरू करें' },
      { icon: UserPlus, title: 'मुफ़्त खाता बनाएँ', desc: 'मुफ़्त साइन अप करें और Paper-I, Paper-II, सेक्शनल व अध्यायवार टेस्ट में अपने स्कोर, लीडरबोर्ड रैंक, स्ट्रीक और गलती नोटबुक सहेजें।', href: '/signup', tab: 'signup', cta: 'मुफ़्त साइन अप करें' },
      { icon: Layers, title: 'सेक्शनल + अध्यायवार सेट', desc: '88 सेक्शनल टेस्ट (Paper-I Part-A/B/C/D 50-50, Paper-II English 4 भागों में) और सभी 22 पेपरों से बने 18 अध्यायों के 184 अध्यायवार सेट।', href: '/mock-tests?exam=ssc-si-dp-capf', tab: 'mock-tests', opts: { year: 'ssc-si-dp-capf' }, cta: '294 टेस्ट देखें' },
      { icon: FileCheck2, title: 'आंसर की चेकर (2026 पैटर्न)', desc: 'अपना 2026-पैटर्न स्कोर देखें: Paper-I 100 प्रश्न (+1 / −0.25, शॉर्टलिस्टिंग) और Paper-II 160 प्रश्न / 320 अंक (+2 / −0.50, मेरिट), बल व श्रेणी-वार संभावित कटऑफ सहित।', href: '/tools/ssc-cpo-si-answer-key-calculator', tab: 'tools/ssc-cpo-si-answer-key-calculator', cta: 'चेकर खोलें' },
      { icon: Trophy, title: 'SSC लीडरबोर्ड — SI बोर्ड', desc: 'आपका हर सबमिट किया टेस्ट अपने आप लीडरबोर्ड में जुड़ता है। अलग SSC SI Delhi Police & CAPF बोर्ड पर अपनी अखिल भारतीय रैंक देखें।', href: '/leaderboard', tab: 'leaderboard', cta: 'लीडरबोर्ड देखें' },
      { icon: Gauge, title: 'Delhi Police Constable + अन्य SSC परीक्षा', desc: 'SSC Delhi Police Constable (383 टेस्ट, 39 शिफ्ट), SSC GD (567 टेस्ट), SSC CGL (658 टेस्ट) और SSC CHSL (532 टेस्ट) अलग SSC अनुभाग में हैं।', href: '/hi/ssc-delhi-police-constable', tab: 'hi/ssc-delhi-police-constable', cta: 'Delhi Police Constable खोलें' },
    ],
    patternTitle: 'परीक्षा पैटर्न — यहाँ के पेपर बनाम 2026 नया पैटर्न',
    patternNote: 'इस श्रृंखला के पेपर पहले वाले पैटर्न पर आयोजित हुए थे: Paper-I 200 प्रश्न / 200 अंक / 120 मिनट, 50-50 के चार भाग (तर्कशक्ति, सामान्य जागरूकता, मात्रात्मक योग्यता, English), +1 / −0.25, एकल टाइमर, Part-D केवल English; Paper-II English Language and Comprehension 200 प्रश्न / 200 अंक। 2026 चक्र से SSC ने पैटर्न बदल दिया है: Paper-I 60 मिनट में 100 प्रश्न (25-25) है, कठोर 15+15+15+15 सेक्शनल टाइमर के साथ, और केवल PET/PST के लिए शॉर्टलिस्ट करता है; Paper-II 320 अंकों के 160 प्रश्न (तर्कशक्ति, सामान्य जागरूकता व मात्रात्मक योग्यता 20-20 + English 100, +2 / −0.50) है और अकेला अंतिम मेरिट तय करता है। PET/PST और चिकित्सा परीक्षा अर्हक ही रहते हैं। प्रश्न स्तर और गति के लिए ये पेपर हल करें, और 2026 स्कोरिंग पैटर्न के लिए ऊपर दिया आंसर की चेकर उपयोग करें। आधिकारिक नोटिस के लिए ssc.gov.in देखें।',
    tableHead: ['पेपर', 'विषय', 'प्रश्न', 'अंक'],
    rows: [
      ['Paper-I Part-A', 'सामान्य बुद्धिमत्ता व तर्कशक्ति', '50', '50'],
      ['Paper-I Part-B', 'सामान्य ज्ञान व सामान्य जागरूकता', '50', '50'],
      ['Paper-I Part-C', 'मात्रात्मक योग्यता', '50', '50'],
      ['Paper-I Part-D', 'English Comprehension (केवल English)', '50', '50'],
      ['Paper-II', 'English Language & Comprehension (केवल English)', '200', '200'],
      ['2026 नया', 'Paper-I 100 प्रश्न सेक्शनल 15+15+15+15 (शॉर्टलिस्टिंग) · Paper-II 160 प्रश्न / 320 (मेरिट)', '100 + 160', '100 + 320'],
    ],
    syllabusTitle: 'भाग-दर-भाग क्या पढ़ें',
    syllabus: [
      ['Part-A · तर्कशक्ति (50)', 'सादृश्यता, वर्गीकरण, श्रृंखला, कोडिंग-डिकोडिंग, रक्त संबंध, दिशा ज्ञान, न्यायवाक्य, बैठक व पहेली, गणितीय संक्रियाएँ, Venn आरेख, अंतर्निहित आकृतियाँ, कागज़ मोड़ना, दर्पण प्रतिबिंब और पासा।'],
      ['Part-B · सामान्य जागरूकता (50)', 'इतिहास, राजव्यवस्था व संविधान, भूगोल, अर्थव्यवस्था, भौतिकी, रसायन विज्ञान, जीव विज्ञान, कला व संस्कृति, पुरस्कार, पुस्तकें, खेल, स्थैतिक GK और समसामयिक घटनाएँ।'],
      ['Part-C · मात्रात्मक योग्यता (50)', 'संख्या पद्धति, सरलीकरण, प्रतिशत, लाभ-हानि, ब्याज, अनुपात, औसत, चाल-समय-दूरी, समय और कार्य, बीजगणित, ज्यामिति, क्षेत्रमिति, त्रिकोणमिति और आंकड़ा विश्लेषण।'],
      ['Part-D + Paper-II · English (50 + 200)', 'Reading comprehension, cloze test, para jumbles, error spotting, sentence improvement, fill in the blanks, synonyms, antonyms, one-word substitution, idioms, spelling, voice और narration। English हिंदी मोड में भी English ही रहता है।'],
    ],
    honestyTitle: 'ये पेपर कैसे तैयार किए गए हैं',
    honesty:
      'ये पिछले वर्ष के प्रश्न (PYQ) हैं, जो अभ्यास के लिए पिछले वर्ष के पेपर संग्रहों से संकलित हैं और हर पेपर पर शिफ्ट दी गई है; हर उत्तर प्रश्न-दर-प्रश्न सत्यापित है और समाधान RailwayPrep द्वारा हिंदी और English में लिखे गए हैं। यह RailwayPrep का अभ्यास संकलन है, SSC का आधिकारिक प्रकाशन नहीं, और यहाँ किसी पेपर को आधिकारिक पेपर नहीं बताया गया है। Paper-I में 20 शिफ्ट हैं: 2025 की केवल 2 असली शिफ्ट (9 दिसंबर) शामिल हैं — 10–12 दिसंबर 2025 की "Similar Paper" फाइलें असली पिछले वर्ष के पेपर नहीं हैं, इसलिए उन्हें अस्वीकार किया गया और शामिल नहीं किया गया। यह श्रृंखला ईमानदारी से 20 शिफ्ट है, कभी सभी शिफ्ट नहीं बताई गई है। हर फुल पेपर पूरा है और 200 प्रश्नों में स्कोर होता है — जहाँ स्रोत आकृति पाठ रूप में उपलब्ध नहीं थी, वहाँ लेबल सहित समान-अवधारणा प्रतिस्थापन आकृति दी गई है ताकि पेपर पूरी तरह हल किया जा सके। अगला चक्र अभी घोषित नहीं हुआ है — आधिकारिक कार्यक्रम के लिए ssc.gov.in देखें।',
    faqs: [
      { q: 'SSC SI Delhi Police & CAPF का पैटर्न अब क्या है?', a: '2026 से: Paper-I 60 मिनट में 100 प्रश्न (तर्कशक्ति, सामान्य जागरूकता, मात्रात्मक योग्यता, English — 25-25) है, 15+15+15+15 सेक्शनल टाइमर के साथ, +1 / −0.25, और केवल PET/PST के लिए शॉर्टलिस्ट करता है। Paper-II 320 अंकों के 160 प्रश्न (+2 / −0.50) है और अकेला मेरिट तय करता है। इस श्रृंखला के पेपर पहले वाले 200 प्रश्नों के पैटर्न पर आयोजित हुए थे।' },
      { q: 'यहाँ कितनी शिफ्ट और कितने टेस्ट उपलब्ध हैं?', a: 'Paper-I 20 शिफ्ट (2025: 2, 2024: 9, 2023: 9) और Paper-II English 2 पेपर — 22 फुल पेपर, 88 सेक्शनल टेस्ट और 18 अध्यायों के 184 अध्यायवार सेट: कुल 294 टेस्ट। 2025 की "Similar Paper" फाइलें अस्वीकार की गईं, इसलिए यह 20 शिफ्ट हैं, सभी शिफ्ट नहीं।' },
      { q: 'कौन-से SI टेस्ट मुफ़्त हैं?', a: '38 टेस्ट मुफ़्त हैं: 2025 Paper-I के दोनों फुल पेपर, नवीनतम 2024 Paper-I पेपर, Paper-II 2024-चक्र पेपर, उनके 16 सेक्शनल टेस्ट और हर अध्यायवार सेट का Part 1। शेष 256 टेस्ट Pass Pro से खुलते हैं।' },
      { q: 'क्या हिंदी मोड में English लॉक रहता है?', a: 'हाँ। Paper-I Part-D और पूरा Paper-II केवल English है, इसलिए बाकी पेपर हिंदी में होने पर भी ये English ही रहते हैं — बिल्कुल असली परीक्षा की तरह।' },
      { q: '2026 में कितनी रिक्तियाँ थीं?', a: '1,871 रिक्तियाँ: Delhi Police SI 317, CAPF SI 1,320 और नया CISF Sub-Inspector (Fire) 234। Paper-I 23–28 नवंबर 2026 को हुआ और परिणाम प्रतीक्षित है; अगला चक्र अभी घोषित नहीं हुआ है।' },
      { q: 'मेरिट कैसे तय होती है?', a: '2026 पैटर्न में अंतिम मेरिट 320 में से सामान्यीकृत Paper-II स्कोर से, बल-वार, श्रेणी-वार व लिंग-वार तय होती है। Paper-I PET/PST के लिए शॉर्टलिस्ट करता है; PET/PST और चिकित्सा परीक्षा अर्हक हैं।' },
    ],
    faqTitle: 'अक्सर पूछे जाने वाले प्रश्न',
    counterpart: { href: '/ssc-si-delhi-police-capf', route: 'ssc-si-delhi-police-capf', label: 'English' },
    langLabel: 'हिंदी',
  },
};

export default function SscSiLandingView({ routeKey = 'ssc-si-delhi-police-capf', onNavigateTab }) {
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
        <section className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4 mt-5" aria-label={lang === 'hi' ? 'SSC SI Delhi Police व CAPF त्वरित लिंक' : 'SSC SI Delhi Police and CAPF quick links'}>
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
