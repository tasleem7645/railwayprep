import React, { useEffect } from 'react';
import { ArrowRight, BookOpen, ChevronRight, FileCheck2, Gauge, Keyboard, Layers, Play, Sparkles, Trophy, UserPlus } from 'lucide-react';
import { buildBreadcrumbListSchema, buildFaqPageSchema, injectPageJsonLd } from '../utils/seoConfig';
import { SEO_PAGE, SEO_CARD, SEO_MUTED, SEO_HERO } from './SeoTemplateShell';

// SSC Stenographer Grade C & D landing (/ssc-stenographer, /hi/ssc-stenographer).
// 15 papers: 2025 cycle 9 shifts (6-8 Aug 2025; 11 Aug shifts not available)
// + 2024 cycle 6 shifts (10-11 Dec 2024) — honestly "15 papers", never
// "all shifts". 187 tests = 15 full + 45 sectional + 127 chapter-wise parts
// across 13 chapters; 37 free / 150 PRO. Pattern: 200 Qs / 200 marks /
// 120 minutes, +1 / -0.25, Part-A Reasoning 50 (30 min), Part-B General
// Awareness 50 (30 min), Part-C English 100 (60 min, English-only lock),
// 30+30+60 sectional timer with Submit Section. Merit is the CBE score;
// dictation skill test (Grade C 100 wpm / Grade D 80 wpm, transcription
// C 40/55 min, D 50/65 min EN/HI, Hindi Mangal mandatory) is qualifying.
// 2026 cycle: 1,275 vacancies, CBE held Sep 2026, result + skill-test
// schedule awaited; next cycle not announced — no firm date claimed.
// Papers are previous-year questions compiled for practice; not official.
const COPY = {
  en: {
    crumb: 'SSC Stenographer',
    home: 'Home',
    badge: '2025 + 2024 · 15 Papers · 187 Tests · 37 Free + Skill Tool',
    heading: 'SSC Stenographer Grade C & D Mock Tests — 15 Previous-Year Papers with Free Dictation Skill Tool',
    intro:
      'Practise SSC Stenographer Grade C & D previous-year papers shift by shift: 9 shifts of the 2025 cycle held from 6 to 8 August 2025 and 6 shifts of the 2024 cycle held on 10–11 December 2024 — 15 papers as 15 full papers, 45 sectional tests and 127 chapter-wise sets across 13 chapters, 187 tests with solutions and leaderboard, 37 of them free. Every paper is 200 questions for 200 marks in 120 minutes: Part-A General Intelligence & Reasoning 50, Part-B General Awareness 50 and Part-C English Language & Comprehension 100, with +1 for correct and −0.25 for wrong, a 30+30+60 sectional timer with Submit Section, and Part-C stays in English only, like the real exam — it carries half the marks. Merit is decided by the CBE score; the dictation skill test (Grade C 100 wpm, Grade D 80 wpm) is qualifying only, and our free dictation + transcription tool below lets you practise it at exam speed. The 2026 cycle carried 1,275 vacancies and its CBE was held in September 2026; the result and skill-test schedule are awaited, so no firm date is claimed here.',
    chips: ['200 Qs · 200 Marks · 120 Mins', 'Reasoning 50 + GA 50 + English 100', '+1 / −0.25', '30+30+60 Sectional Timer', 'Part-C English Only', 'Free Dictation Skill Tool'],
    tiles: [
      { icon: Play, title: '2025 Papers — 9 Shifts', desc: '6, 7 and 8 August 2025, Shifts 1–3 — full papers with 30+30+60 sectional timer. The latest 6 papers, their 18 sectional tests and every chapter Part 1 are free.', href: '/mock-tests?exam=ssc-stenographer', tab: 'mock-tests', opts: { year: 'ssc-stenographer' }, cta: 'Open Stenographer Tests' },
      { icon: Layers, title: '2024 Papers — 6 Shifts', desc: '10–11 December 2024, Shifts 1–3 — the same 200-question pattern, paired Hindi–English question by question. Full, sectional and chapter-wise sets included.', href: '/mock-tests?exam=ssc-stenographer', tab: 'mock-tests', opts: { year: 'ssc-stenographer' }, cta: 'Open 2024 Papers' },
      { icon: Keyboard, title: 'Free Dictation Skill Tool', desc: 'Practise the qualifying skill test free: dictation at Grade D 80 wpm and Grade C 100 wpm in English and Hindi, then transcription typing with the official time presets (C 40/55 min, D 50/65 min).', href: '/tools/ssc-stenographer-skill-test', tab: 'tools/ssc-stenographer-skill-test', cta: 'Open Skill Tool' },
      { icon: UserPlus, title: 'Create Free Account', desc: 'Sign up free to save your scores, leaderboard rank, streak and mistake notebook across full, sectional and chapter-wise Stenographer tests.', href: '/signup', tab: 'signup', cta: 'Sign Up Free' },
      { icon: FileCheck2, title: 'Answer Key Checker', desc: 'Check your Stenographer CBE score (+1 / −0.25) with grade-wise and category-wise cutoff guidance and skill-test qualifying information.', href: '/tools/ssc-stenographer-answer-key-calculator', tab: 'tools/ssc-stenographer-answer-key-calculator', cta: 'Open Checker' },
      { icon: Trophy, title: 'SSC Leaderboard — Stenographer Board', desc: 'Every test you submit joins the leaderboard automatically. See your All-India rank on the separate SSC Stenographer board.', href: '/leaderboard', tab: 'leaderboard', cta: 'See Leaderboard' },
      { icon: Gauge, title: 'Other SSC Exams — GD, MTS, CGL, CHSL, Delhi Police & Selection Post', desc: 'SSC GD Constable (965 tests), SSC MTS & Havaldar (409 tests), SSC CGL (658 tests), SSC CHSL (1,261 tests), SSC Delhi Police Constable (383 tests) and SSC Selection Post (201 tests) are in the separate SSC section.', href: '/ssc-gd', tab: 'ssc-gd', cta: 'Open SSC GD', wide: true },
    ],
    patternTitle: 'SSC Stenographer Grade C & D Exam Pattern',
    patternNote: 'One computer-based exam (CBE) of 200 questions for 200 marks in 2 hours: Part-A General Intelligence & Reasoning 50 questions in 30 minutes, Part-B General Awareness 50 questions in 30 minutes and Part-C English Language & Comprehension 100 questions in 60 minutes — English alone carries half the marks. Marking is +1 for correct and −0.25 for wrong, with a hard 30+30+60 sectional timer: each part locks when its time ends. Part-C is in English only — it does not switch to Hindi — while Parts A–B can be switched between Hindi and English. Minimum qualifying CBE marks are UR 30%, OBC/EWS 25% and 20% for other categories. Final merit is the CBE score, grade-wise; the skill test is qualifying only but failing it ends the candidature: a 10-minute dictation in English or Hindi at 100 wpm for Grade C and 80 wpm for Grade D, transcribed on computer in 40 minutes (English) / 55 minutes (Hindi) for Grade C and 50 / 65 minutes for Grade D. Hindi transcription must be in Mangal font. The 2026 cycle had 1,275 vacancies (Grade D 1,129 + Grade C 146), CBE held 9–12 and 15 September 2026; result and skill-test schedule are awaited — check ssc.gov.in for the official update.',
    tableHead: ['Part', 'Subject', 'Questions', 'Marks'],
    rows: [
      ['Part-A', 'General Intelligence & Reasoning — 30 minutes', '50', '50'],
      ['Part-B', 'General Awareness — 30 minutes', '50', '50'],
      ['Part-C', 'English Language & Comprehension — 60 minutes, English only', '100', '100'],
      ['Skill Test', 'Dictation 10 min (Grade C 100 wpm / Grade D 80 wpm) + transcription — qualifying only', '—', 'Qualifying'],
      ['Total', '200 questions · 120 minutes · +1 / −0.25 · 30+30+60 sectional timer', '200', '200'],
    ],
    syllabusTitle: 'What to Study, Part by Part',
    syllabus: [
      ['Part-A · Reasoning (50)', 'Analogy, classification and relations, coding-decoding and series, syllogism and logic, non-verbal figures and mathematical operations — chapter sets pool all 15 papers.'],
      ['Part-B · General Awareness (50)', 'Current affairs and static GK, Indian polity and history, geography, Indian economy and general science.'],
      ['Part-C · English (100, English only)', 'Half the paper: vocabulary (synonyms, antonyms, idioms), grammar (error spotting, voice and speech) and reading comprehension with para jumbles. This part never switches to Hindi, in the exam or here.'],
      ['Skill Test · Dictation & Transcription', 'Shorthand speed decides qualification: practise dictation at 80 wpm (Grade D) and 100 wpm (Grade C) with our free tool, then transcription typing in the official time — Hindi in Mangal font.'],
    ],
    honestyTitle: 'How These Papers Are Prepared',
    honesty:
      'These are previous-year questions (PYQs) compiled for practice from previous-year paper collections, with the date and shift shown on every paper; answers are verified question by question and solutions are written by RailwayPrep in Hindi and English. This is a practice compilation by RailwayPrep, not an official SSC publication, and no paper here is claimed as an official paper. 15 papers are included — 9 shifts of 2025 (6–8 August) and 6 shifts of 2024 (10–11 December); the 11 August 2025 shifts are not available from free sources, so they are not included and this series is honestly 15 papers — never claimed as all shifts. Every full paper is complete and scored out of 200 questions; defective questions are replaced with labelled same-concept questions so the pattern stays intact. The dictation passages in the skill tool are written by RailwayPrep for practice. No firm date for the 2026 result, skill test or next cycle is announced on this page — check ssc.gov.in for the official schedule.',
    faqs: [
      { q: 'What is the SSC Stenographer Grade C & D exam pattern?', a: '200 questions for 200 marks in 2 hours: Part-A Reasoning 50 (30 minutes), Part-B General Awareness 50 (30 minutes) and Part-C English Language & Comprehension 100 (60 minutes). Marking is +1 for correct and −0.25 for wrong, with a 30+30+60 sectional timer.' },
      { q: 'Is Part-C English only?', a: 'Yes. Part-C English Language & Comprehension — half the paper — stays in English only, like the real exam. Parts A–B can be switched between Hindi and English anytime.' },
      { q: 'What is the skill test speed for Grade C and Grade D?', a: 'A 10-minute dictation at 100 words per minute for Grade C and 80 wpm for Grade D, in English or Hindi as chosen in the form. Transcription on computer: Grade C 40 minutes (English) / 55 minutes (Hindi); Grade D 50 / 65 minutes. Hindi transcription must be in Mangal font. The skill test is qualifying only; merit is the CBE score.' },
      { q: 'How many papers and tests are available here?', a: '15 papers — 9 shifts of 2025 (6–8 August) and 6 shifts of 2024 (10–11 December) — as 15 full papers, 45 sectional tests and 127 chapter-wise sets across 13 chapters: 187 tests in total. The 11 August 2025 shifts are not available, so this is 15 papers, not all shifts.' },
      { q: 'Which Stenographer tests are free?', a: '37 tests are free: the latest 6 full papers of 2025, their 18 sectional tests, Part 1 of every chapter-wise set, and the complete dictation skill tool. The remaining 150 tests unlock with Pass Pro.' },
      { q: 'How many vacancies were there in 2026, and when is the result?', a: 'The 2026 cycle had 1,275 vacancies (Grade D 1,129 + Grade C 146) and the CBE was held on 9–12 and 15 September 2026. The result and skill-test schedule are awaited, so no firm date is claimed here — check ssc.gov.in for the official update.' },
    ],
    faqTitle: 'Frequently Asked Questions',
    counterpart: { href: '/hi/ssc-stenographer', route: 'hi/ssc-stenographer', label: 'हिंदी' },
    langLabel: 'English',
  },
  hi: {
    crumb: 'SSC Stenographer',
    home: 'होम',
    badge: '2025 + 2024 · 15 पेपर · 187 टेस्ट · 37 मुफ़्त + स्किल टूल',
    heading: 'SSC Stenographer Grade C व D मॉक टेस्ट — पिछले वर्ष के 15 पेपर, मुफ़्त डिक्टेशन स्किल टूल के साथ',
    intro:
      'SSC Stenographer Grade C व D के पिछले वर्ष के पेपर शिफ्ट-दर-शिफ्ट हल करें: 6 से 8 अगस्त 2025 के बीच आयोजित 2025 चक्र की 9 शिफ्ट और 10–11 दिसंबर 2024 को आयोजित 2024 चक्र की 6 शिफ्ट — 15 पेपर, 15 फुल पेपर, 45 सेक्शनल टेस्ट और 13 अध्यायों के 127 अध्यायवार सेट के रूप में, समाधान और लीडरबोर्ड के साथ कुल 187 टेस्ट, जिनमें 37 मुफ़्त हैं। हर पेपर 120 मिनट में 200 अंकों के 200 प्रश्न का है: Part-A सामान्य बुद्धिमत्ता व तर्कशक्ति 50, Part-B सामान्य जागरूकता 50 और Part-C English Language & Comprehension 100, सही पर +1 और गलत पर −0.25, 30+30+60 सेक्शनल टाइमर व Submit Section के साथ, और Part-C असली परीक्षा की तरह केवल English में रहता है — यही आधे अंक है। मेरिट CBE स्कोर से तय होती है; डिक्टेशन स्किल टेस्ट (Grade C 100 wpm, Grade D 80 wpm) केवल अर्हक है, और नीचे हमारा मुफ़्त डिक्टेशन + ट्रांसक्रिप्शन टूल परीक्षा गति पर अभ्यास कराता है। 2026 चक्र में 1,275 रिक्तियाँ थीं और CBE सितंबर 2026 में हुआ; परिणाम व स्किल टेस्ट कार्यक्रम प्रतीक्षित है, इसलिए यहाँ कोई निश्चित तिथि नहीं बताई गई है।',
    chips: ['200 प्रश्न · 200 अंक · 120 मिनट', 'Reasoning 50 + GA 50 + English 100', '+1 / −0.25', '30+30+60 सेक्शनल टाइमर', 'Part-C केवल English', 'मुफ़्त डिक्टेशन स्किल टूल'],
    tiles: [
      { icon: Play, title: '2025 पेपर — 9 शिफ्ट', desc: '6, 7 और 8 अगस्त 2025, Shift 1–3 — 30+30+60 सेक्शनल टाइमर के साथ फुल पेपर। नवीनतम 6 पेपर, उनके 18 सेक्शनल टेस्ट और हर अध्याय का Part 1 मुफ़्त है।', href: '/mock-tests?exam=ssc-stenographer', tab: 'mock-tests', opts: { year: 'ssc-stenographer' }, cta: 'Stenographer टेस्ट खोलें' },
      { icon: Layers, title: '2024 पेपर — 6 शिफ्ट', desc: '10–11 दिसंबर 2024, Shift 1–3 — वही 200 प्रश्नों का पैटर्न, हिंदी–English प्रश्न-दर-प्रश्न जोड़े गए। फुल, सेक्शनल और अध्यायवार सेट शामिल हैं।', href: '/mock-tests?exam=ssc-stenographer', tab: 'mock-tests', opts: { year: 'ssc-stenographer' }, cta: '2024 पेपर खोलें' },
      { icon: Keyboard, title: 'मुफ़्त डिक्टेशन स्किल टूल', desc: 'अर्हक स्किल टेस्ट का मुफ़्त अभ्यास: English व हिंदी में Grade D 80 wpm और Grade C 100 wpm डिक्टेशन, फिर आधिकारिक समय (C 40/55 मिनट, D 50/65 मिनट) में ट्रांसक्रिप्शन टाइपिंग।', href: '/tools/ssc-stenographer-skill-test', tab: 'tools/ssc-stenographer-skill-test', cta: 'स्किल टूल खोलें' },
      { icon: UserPlus, title: 'मुफ़्त खाता बनाएँ', desc: 'मुफ़्त साइन अप करें और फुल, सेक्शनल व अध्यायवार Stenographer टेस्ट में अपने स्कोर, लीडरबोर्ड रैंक, स्ट्रीक और गलती नोटबुक सहेजें।', href: '/signup', tab: 'signup', cta: 'मुफ़्त साइन अप करें' },
      { icon: FileCheck2, title: 'आंसर की चेकर', desc: 'अपना Stenographer CBE स्कोर (+1 / −0.25) देखें, ग्रेड-वार व श्रेणी-वार कटऑफ मार्गदर्शन और स्किल टेस्ट अर्हता जानकारी के साथ।', href: '/tools/ssc-stenographer-answer-key-calculator', tab: 'tools/ssc-stenographer-answer-key-calculator', cta: 'चेकर खोलें' },
      { icon: Trophy, title: 'SSC लीडरबोर्ड — Stenographer बोर्ड', desc: 'आपका हर सबमिट किया टेस्ट अपने आप लीडरबोर्ड में जुड़ता है। अलग SSC Stenographer बोर्ड पर अपनी अखिल भारतीय रैंक देखें।', href: '/leaderboard', tab: 'leaderboard', cta: 'लीडरबोर्ड देखें' },
      { icon: Gauge, title: 'अन्य SSC परीक्षा — GD, MTS, CGL, CHSL, Delhi Police व Selection Post', desc: 'SSC GD कांस्टेबल (567 टेस्ट), SSC MTS व हवलदार (409 टेस्ट), SSC CGL (658 टेस्ट), SSC CHSL (532 टेस्ट), SSC Delhi Police Constable (383 टेस्ट) और SSC Selection Post (201 टेस्ट) अलग SSC अनुभाग में हैं।', href: '/hi/ssc-gd', tab: 'hi/ssc-gd', cta: 'SSC GD खोलें', wide: true },
    ],
    patternTitle: 'SSC Stenographer Grade C व D परीक्षा पैटर्न',
    patternNote: 'एक कंप्यूटर आधारित परीक्षा (CBE): 2 घंटे में 200 अंकों के 200 प्रश्न — Part-A सामान्य बुद्धिमत्ता व तर्कशक्ति 50 प्रश्न 30 मिनट में, Part-B सामान्य जागरूकता 50 प्रश्न 30 मिनट में और Part-C English Language & Comprehension 100 प्रश्न 60 मिनट में; अकेली English ही आधे अंक है। सही उत्तर पर +1 और गलत पर −0.25 है, कठोर 30+30+60 सेक्शनल टाइमर के साथ: समय खत्म होते ही वह भाग लॉक हो जाता है। Part-C केवल English में होता है — वह हिंदी में नहीं बदलता — जबकि Part A–B हिंदी और English के बीच बदले जा सकते हैं। न्यूनतम अर्हक CBE अंक UR 30%, OBC/EWS 25% और अन्य श्रेणियों के लिए 20% हैं। अंतिम मेरिट ग्रेड-वार CBE स्कोर से तय होती है; स्किल टेस्ट केवल अर्हक है परंतु उसमें असफल होना उम्मीदवारी समाप्त कर देता है: English या हिंदी में 10 मिनट का डिक्टेशन, Grade C के लिए 100 wpm और Grade D के लिए 80 wpm, कंप्यूटर पर ट्रांसक्रिप्शन Grade C 40 मिनट (English) / 55 मिनट (हिंदी) और Grade D 50 / 65 मिनट में। हिंदी ट्रांसक्रिप्शन Mangal फ़ॉन्ट में अनिवार्य है। 2026 चक्र में 1,275 रिक्तियाँ थीं (Grade D 1,129 + Grade C 146), CBE 9–12 व 15 सितंबर 2026 को हुआ; परिणाम व स्किल टेस्ट कार्यक्रम प्रतीक्षित है — आधिकारिक जानकारी के लिए ssc.gov.in देखें।',
    tableHead: ['भाग', 'विषय', 'प्रश्न', 'अंक'],
    rows: [
      ['Part-A', 'सामान्य बुद्धिमत्ता व तर्कशक्ति — 30 मिनट', '50', '50'],
      ['Part-B', 'सामान्य जागरूकता — 30 मिनट', '50', '50'],
      ['Part-C', 'English Language & Comprehension — 60 मिनट, केवल English', '100', '100'],
      ['स्किल टेस्ट', 'डिक्टेशन 10 मिनट (Grade C 100 wpm / Grade D 80 wpm) + ट्रांसक्रिप्शन — केवल अर्हक', '—', 'अर्हक'],
      ['कुल', '200 प्रश्न · 120 मिनट · +1 / −0.25 · 30+30+60 सेक्शनल टाइमर', '200', '200'],
    ],
    syllabusTitle: 'भाग-दर-भाग क्या पढ़ें',
    syllabus: [
      ['Part-A · तर्कशक्ति (50)', 'सादृश्यता, वर्गीकरण व संबंध, कोडिंग-डिकोडिंग व श्रृंखला, न्यायवाक्य व तर्क, गैर-मौखिक आकृतियाँ व गणितीय संक्रियाएँ — अध्याय सेट सभी 15 पेपरों को जोड़ते हैं।'],
      ['Part-B · सामान्य जागरूकता (50)', 'समसामयिक घटनाएँ व स्थैतिक GK, भारतीय राजव्यवस्था व इतिहास, भूगोल, भारतीय अर्थव्यवस्था और सामान्य विज्ञान।'],
      ['Part-C · English (100, केवल English)', 'आधा पेपर: शब्दावली (synonyms, antonyms, idioms), grammar (त्रुटि पहचान, voice व speech) और reading comprehension व para jumbles। यह भाग परीक्षा में भी हिंदी में नहीं बदलता और यहाँ भी नहीं।'],
      ['स्किल टेस्ट · डिक्टेशन व ट्रांसक्रिप्शन', 'शॉर्टहैंड गति ही अर्हता तय करती है: हमारे मुफ़्त टूल से 80 wpm (Grade D) व 100 wpm (Grade C) डिक्टेशन का अभ्यास करें, फिर आधिकारिक समय में ट्रांसक्रिप्शन टाइपिंग — हिंदी Mangal फ़ॉन्ट में।'],
    ],
    honestyTitle: 'ये पेपर कैसे तैयार किए गए हैं',
    honesty:
      'ये पिछले वर्ष के प्रश्न (PYQ) हैं, जो अभ्यास के लिए पिछले वर्ष के पेपर संग्रहों से संकलित हैं और हर पेपर पर तिथि व शिफ्ट दी गई है; हर उत्तर प्रश्न-दर-प्रश्न सत्यापित है और समाधान RailwayPrep द्वारा हिंदी और English में लिखे गए हैं। यह RailwayPrep का अभ्यास संकलन है, SSC का आधिकारिक प्रकाशन नहीं, और यहाँ किसी पेपर को आधिकारिक पेपर नहीं बताया गया है। 15 पेपर शामिल हैं — 2025 की 9 शिफ्ट (6–8 अगस्त) और 2024 की 6 शिफ्ट (10–11 दिसंबर); 11 अगस्त 2025 की शिफ्ट मुफ़्त स्रोतों से उपलब्ध नहीं हैं, इसलिए वे शामिल नहीं हैं और यह श्रृंखला ईमानदारी से 15 पेपर है — कभी सभी शिफ्ट नहीं बताई गई है। हर फुल पेपर पूरा है और 200 प्रश्नों में स्कोर होता है; त्रुटिपूर्ण प्रश्नों को चिह्नित समान-अवधारणा प्रश्नों से बदला गया है ताकि पैटर्न बना रहे। स्किल टूल के डिक्टेशन गद्यांश अभ्यास के लिए RailwayPrep द्वारा लिखे गए हैं। इस पेज पर 2026 परिणाम, स्किल टेस्ट या अगले चक्र की कोई निश्चित तिथि नहीं दी गई है — आधिकारिक कार्यक्रम के लिए ssc.gov.in देखें।',
    faqs: [
      { q: 'SSC Stenographer Grade C व D का परीक्षा पैटर्न क्या है?', a: '2 घंटे में 200 अंकों के 200 प्रश्न: Part-A तर्कशक्ति 50 (30 मिनट), Part-B सामान्य जागरूकता 50 (30 मिनट) और Part-C English Language & Comprehension 100 (60 मिनट)। सही उत्तर पर +1 और गलत पर −0.25 है, 30+30+60 सेक्शनल टाइमर के साथ।' },
      { q: 'क्या Part-C केवल English में होता है?', a: 'हाँ। Part-C English Language & Comprehension — आधा पेपर — असली परीक्षा की तरह केवल English में रहता है। Part A–B कभी भी हिंदी व English के बीच बदले जा सकते हैं।' },
      { q: 'Grade C और Grade D के लिए स्किल टेस्ट गति क्या है?', a: 'फॉर्म में चुनी भाषा (English या हिंदी) में 10 मिनट का डिक्टेशन: Grade C के लिए 100 शब्द प्रति मिनट और Grade D के लिए 80 wpm। कंप्यूटर पर ट्रांसक्रिप्शन: Grade C 40 मिनट (English) / 55 मिनट (हिंदी); Grade D 50 / 65 मिनट। हिंदी ट्रांसक्रिप्शन Mangal फ़ॉन्ट में अनिवार्य है। स्किल टेस्ट केवल अर्हक है; मेरिट CBE स्कोर से तय होती है।' },
      { q: 'यहाँ कितने पेपर और कितने टेस्ट उपलब्ध हैं?', a: '15 पेपर — 2025 की 9 शिफ्ट (6–8 अगस्त) और 2024 की 6 शिफ्ट (10–11 दिसंबर) — 15 फुल पेपर, 45 सेक्शनल टेस्ट और 13 अध्यायों के 127 अध्यायवार सेट के रूप में: कुल 187 टेस्ट। 11 अगस्त 2025 की शिफ्ट उपलब्ध नहीं हैं, इसलिए यह 15 पेपर हैं, सभी शिफ्ट नहीं।' },
      { q: 'कौन-से Stenographer टेस्ट मुफ़्त हैं?', a: '37 टेस्ट मुफ़्त हैं: 2025 के नवीनतम 6 फुल पेपर, उनके 18 सेक्शनल टेस्ट, हर अध्यायवार सेट का Part 1 और पूरा डिक्टेशन स्किल टूल। शेष 150 टेस्ट Pass Pro से खुलते हैं।' },
      { q: '2026 में कितनी रिक्तियाँ थीं और परिणाम कब आएगा?', a: '2026 चक्र में 1,275 रिक्तियाँ थीं (Grade D 1,129 + Grade C 146) और CBE 9–12 व 15 सितंबर 2026 को हुआ। परिणाम व स्किल टेस्ट कार्यक्रम प्रतीक्षित है, इसलिए यहाँ कोई निश्चित तिथि नहीं बताई गई है — आधिकारिक जानकारी के लिए ssc.gov.in देखें।' },
    ],
    faqTitle: 'अक्सर पूछे जाने वाले प्रश्न',
    counterpart: { href: '/ssc-stenographer', route: 'ssc-stenographer', label: 'English' },
    langLabel: 'हिंदी',
  },
};

export default function SscStenographerLandingView({ routeKey = 'ssc-stenographer', onNavigateTab }) {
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
              {lang === 'hi' ? 'द्विभाषी (हिंदी + English) CBT · Part-C केवल English' : 'Bilingual (Hindi + English) CBT · Part-C English Only'}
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
        <section className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4 mt-5" aria-label={lang === 'hi' ? 'SSC Stenographer त्वरित लिंक' : 'SSC Stenographer quick links'}>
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
