import React, { useEffect } from 'react';
import { ArrowRight, BookOpen, ChevronRight, FileCheck2, Gauge, Layers, Play, Sparkles, Trophy, UserPlus } from 'lucide-react';
import { buildBreadcrumbListSchema, buildFaqPageSchema, injectPageJsonLd } from '../utils/seoConfig';
import { SEO_PAGE, SEO_CARD, SEO_MUTED, SEO_HERO } from './SeoTemplateShell';

// SSC Delhi Police Constable (Executive) landing
// (/ssc-delhi-police-constable, /hi/ssc-delhi-police-constable).
// 2025 cycle: 39 shifts are included here — some shifts are not
// available, so this is honestly "39 shifts", never "all shifts".
// 383 tests = 39 full + 165 sectional (incl. 9 partial-shift sectional)
// + 179 chapter-wise (30 chapters); 60 free / 323 PRO.
// Pattern: 100 Qs / 100 marks / 90 minutes, +1 / -0.25, Part-A General
// Knowledge & Current Affairs 50, Part-B Reasoning 25, Part-C Numerical
// Ability 15, Part-D Computer Fundamentals 10. NO sectional timer and
// no language lock — switch Hindi/English anytime. 7,201 vacancies in
// the 2025 cycle; the next notice is not announced, so no firm date is
// claimed anywhere. Papers are previous-year questions compiled for
// practice; not an official SSC publication.
const COPY = {
  en: {
    crumb: 'SSC Delhi Police Constable',
    home: 'Home',
    badge: '39 Shifts (2025) · 383 Tests · 60 Free',
    heading: 'SSC Delhi Police Constable Mock Tests — 39 Shifts of the 2025 Cycle',
    intro:
      'Practise SSC Delhi Police Constable (Executive) previous-year papers exactly on the real pattern: 39 shifts of the 2025 cycle held from 18 December 2025 to 6 January 2026 — 39 full papers, 165 sectional tests and 179 chapter-wise sets across 30 chapters, 383 tests with solutions and leaderboard, 60 of them free. Every paper is 100 questions for 100 marks in 90 minutes: Part-A General Knowledge and Current Affairs 50, Part-B Reasoning 25, Part-C Numerical Ability 15 and Part-D Computer Fundamentals 10, with +1 for correct and −0.25 for wrong. There is no sectional timer — you can move between parts freely and spend your 90 minutes where you score best — and no language lock: switch between Hindi and English anytime. The 2025 cycle carried 7,201 vacancies; the next notice has not been announced, so no firm date is claimed here. Merit is the CBE score out of 100 (normalised); PE&MT and medical are qualifying.',
    chips: ['100 Qs · 100 Marks · 90 Mins', 'GK & Current Affairs: 50 Qs', '+1 / −0.25', 'No Sectional Timer', 'Hindi + English, No Language Lock', '7,201 Vacancies (2025)'],
    tiles: [
      { icon: Play, title: 'Free Delhi Police Constable Tests', desc: 'The 6 latest shifts (5–6 January 2026 shifts) — 6 full papers on the real 100-question pattern with no sectional timer — are free, and their 24 sectional tests and every chapter Part 1 are free too: 60 free tests.', href: '/mock-tests?exam=ssc-dp-constable', tab: 'mock-tests', opts: { year: 'ssc-dp-constable' }, cta: 'Start Free Test' },
      { icon: UserPlus, title: 'Create Free Account', desc: 'Sign up free to save your scores, leaderboard rank, streak and mistake notebook across full, sectional and chapter-wise Delhi Police Constable tests.', href: '/signup', tab: 'signup', cta: 'Sign Up Free' },
      { icon: Layers, title: 'Sectional + Chapter-wise Sets', desc: '165 sectional tests (Part-A GK 50, Reasoning 25, Numerical 15, Computer 10) and 179 chapter-wise sets across 30 chapters, pooled from the 39 shifts.', href: '/mock-tests?exam=ssc-dp-constable', tab: 'mock-tests', opts: { year: 'ssc-dp-constable' }, cta: 'Browse 383 Tests' },
      { icon: FileCheck2, title: 'Answer Key Checker', desc: 'Check your Delhi Police Constable CBE score (+1 / −0.25), category and gender-wise expected cutoff and rank after the exam.', href: '/tools/ssc-delhi-police-constable-answer-key-calculator', tab: 'tools/ssc-delhi-police-constable-answer-key-calculator', cta: 'Open Checker' },
      { icon: Trophy, title: 'SSC Leaderboard — Delhi Police Board', desc: 'Every test you submit joins the leaderboard automatically. See your All-India rank on the separate SSC Delhi Police Constable board.', href: '/leaderboard', tab: 'leaderboard', cta: 'See Leaderboard' },
      { icon: Gauge, title: 'Other SSC Exams — GD, MTS, CGL, CHSL & Delhi Police', desc: 'SSC GD Constable (965 tests, 102 shifts), SSC MTS & Havaldar (409 tests), SSC CGL Tier-I + Tier-II (658 tests) and SSC CHSL (1,261 tests) are in the separate SSC section.', href: '/ssc-gd', tab: 'ssc-gd', cta: 'Open SSC GD' },
    ],
    patternTitle: 'SSC Delhi Police Constable Exam Pattern',
    patternNote: 'One computer-based exam (CBE) of 100 questions for 100 marks in 90 minutes, in four parts: Part-A General Knowledge and Current Affairs carries half the paper (50 questions), Part-B Reasoning 25, Part-C Numerical Ability 15 and Part-D Computer Fundamentals 10. Marking is +1 for correct and −0.25 for wrong. There is no sectional timer, so you can attempt the parts in any order and give more time to Part-A; there is also no language lock — the paper can be switched between Hindi and English anytime. Merit is the normalised CBE score out of 100, category-wise and gender-wise; PE&MT and the medical examination are qualifying. The 2025 cycle had 7,201 vacancies. The next notice has not been announced — check ssc.gov.in for the official schedule.',
    tableHead: ['Part', 'Subject', 'Questions', 'Marks'],
    rows: [
      ['Part-A', 'General Knowledge & Current Affairs', '50', '50'],
      ['Part-B', 'Reasoning', '25', '25'],
      ['Part-C', 'Numerical Ability', '15', '15'],
      ['Part-D', 'Computer Fundamentals', '10', '10'],
      ['Total', '100 questions · 90 minutes · +1 / −0.25 · No sectional timer', '100', '100'],
    ],
    syllabusTitle: 'What to Study, Part by Part',
    syllabus: [
      ['Part-A · General Knowledge & Current Affairs (50)', 'History, geography, Indian polity and Constitution, economics, general science, art and culture, awards and sports, static GK and current affairs — half the paper, so this part decides most ranks.'],
      ['Part-B · Reasoning (25)', 'Analogy, series, coding-decoding, direction sense, blood relations, syllogism, seating and ranking, odd one out, mathematical operations, Venn diagrams and figure reasoning.'],
      ['Part-C · Numerical Ability (15)', 'Percentage, profit and loss, simple and compound interest, ratio and proportion, average, time and work, speed-time-distance, number system, algebra, geometry, mensuration and data interpretation.'],
      ['Part-D · Computer Fundamentals (10)', 'Computer basics and terminology, hardware and software, MS Word, Excel and PowerPoint, internet and email, keyboard shortcuts, abbreviations and basic computer security.'],
    ],
    honestyTitle: 'How These Papers Are Prepared',
    honesty:
      'These are previous-year questions (PYQs) compiled for practice from previous-year paper collections, with the shift shown on every paper; answers are verified question by question and solutions are written by RailwayPrep in Hindi and English. This is a practice compilation by RailwayPrep, not an official SSC publication, and no paper here is claimed as an official paper. 39 shifts of the 2025 cycle are included; some shifts of the cycle are not available from free sources, so they are not included and this series is honestly 39 shifts — never claimed as all shifts. Every full paper is complete and scored out of 100 questions — where a source figure was not available in text form, a labelled same-concept replacement figure is used so the paper stays fully attemptable. No firm date for the next cycle is announced on this page — SSC has not published the next notice, so check ssc.gov.in for the official schedule.',
    faqs: [
      { q: 'What is the SSC Delhi Police Constable exam pattern?', a: '100 questions for 100 marks in 90 minutes: Part-A General Knowledge and Current Affairs 50, Part-B Reasoning 25, Part-C Numerical Ability 15 and Part-D Computer Fundamentals 10. Marking is +1 for correct and −0.25 for wrong. There is no sectional timer.' },
      { q: 'Is there a sectional timer or a language lock?', a: 'Neither. You can move between the four parts freely within the 90 minutes and switch the paper between Hindi and English anytime — unlike SSC GD Part-D or the CGL/CHSL sectional timer, nothing locks here.' },
      { q: 'How many shifts and tests are available here?', a: '39 shifts of the 2025 cycle — 39 full papers, 165 sectional tests (including 9 partial-shift sectional tests) and 179 chapter-wise sets across 30 chapters: 383 tests in total. Some shifts of the cycle are not available, so this is 39 shifts, not all shifts.' },
      { q: 'Which Delhi Police Constable tests are free?', a: '60 tests are free: the 6 latest full papers (5–6 January 2026 shifts), their 24 sectional tests, and Part 1 of every chapter-wise set. The remaining 323 tests unlock with Pass Pro.' },
      { q: 'How many vacancies were there, and when is the next notice?', a: 'The 2025 cycle carried 7,201 vacancies for Constable (Executive). The next notice has not been announced, so no firm date is claimed here — check ssc.gov.in for the official notification.' },
      { q: 'How is merit decided?', a: 'Merit is the normalised CBE score out of 100, category-wise and gender-wise. PE&MT and the medical examination are qualifying only.' },
    ],
    faqTitle: 'Frequently Asked Questions',
    counterpart: { href: '/hi/ssc-delhi-police-constable', route: 'hi/ssc-delhi-police-constable', label: 'हिंदी' },
    langLabel: 'English',
  },
  hi: {
    crumb: 'SSC Delhi Police Constable',
    home: 'होम',
    badge: '39 शिफ्ट (2025) · 383 टेस्ट · 60 मुफ़्त',
    heading: 'SSC Delhi Police Constable मॉक टेस्ट — 2025 चक्र की 39 शिफ्ट',
    intro:
      'SSC Delhi Police Constable (Executive) के पिछले वर्ष के पेपर बिल्कुल असली पैटर्न पर हल करें: 18 दिसंबर 2025 से 6 जनवरी 2026 के बीच आयोजित 2025 चक्र की 39 शिफ्ट — 39 फुल पेपर, 165 सेक्शनल टेस्ट और 30 अध्यायों के 179 अध्यायवार सेट, समाधान और लीडरबोर्ड के साथ कुल 383 टेस्ट, जिनमें 60 मुफ़्त हैं। हर पेपर 90 मिनट में 100 अंकों के 100 प्रश्न का है: Part-A सामान्य ज्ञान व समसामयिक घटनाएँ 50, Part-B तर्कशक्ति 25, Part-C संख्यात्मक योग्यता 15 और Part-D कंप्यूटर मूलभूत 10, सही पर +1 और गलत पर −0.25। कोई सेक्शनल टाइमर नहीं है — आप भागों के बीच स्वतंत्र रूप से जा सकते हैं और अपने 90 मिनट वहाँ लगा सकते हैं जहाँ अधिक अंक आएँ — और कोई भाषा लॉक भी नहीं है: हिंदी और English कभी भी बदल सकते हैं। 2025 चक्र में 7,201 रिक्तियाँ थीं; अगला नोटिस अभी घोषित नहीं हुआ है, इसलिए यहाँ कोई निश्चित तिथि नहीं बताई गई है। मेरिट 100 में से CBE स्कोर (सामान्यीकृत) से तय होती है; PE&MT और चिकित्सा परीक्षा केवल अर्हक हैं।',
    chips: ['100 प्रश्न · 100 अंक · 90 मिनट', 'GK व समसामयिक: 50 प्रश्न', '+1 / −0.25', 'कोई सेक्शनल टाइमर नहीं', 'हिंदी + English, कोई भाषा लॉक नहीं', '7,201 रिक्तियाँ (2025)'],
    tiles: [
      { icon: Play, title: 'मुफ़्त Delhi Police Constable टेस्ट', desc: '6 नवीनतम शिफ्ट (5–6 जनवरी 2026 की शिफ्ट) — असली 100 प्रश्नों के पैटर्न पर, बिना सेक्शनल टाइमर के 6 फुल पेपर — मुफ़्त हैं, और उनके 24 सेक्शनल टेस्ट व हर अध्याय का Part 1 भी मुफ़्त है: कुल 60 मुफ़्त टेस्ट।', href: '/mock-tests?exam=ssc-dp-constable', tab: 'mock-tests', opts: { year: 'ssc-dp-constable' }, cta: 'मुफ़्त टेस्ट शुरू करें' },
      { icon: UserPlus, title: 'मुफ़्त खाता बनाएँ', desc: 'मुफ़्त साइन अप करें और फुल, सेक्शनल व अध्यायवार Delhi Police Constable टेस्ट में अपने स्कोर, लीडरबोर्ड रैंक, स्ट्रीक और गलती नोटबुक सहेजें।', href: '/signup', tab: 'signup', cta: 'मुफ़्त साइन अप करें' },
      { icon: Layers, title: 'सेक्शनल + अध्यायवार सेट', desc: '165 सेक्शनल टेस्ट (Part-A GK 50, तर्कशक्ति 25, संख्यात्मक 15, कंप्यूटर 10) और 39 शिफ्ट से बने 30 अध्यायों के 179 अध्यायवार सेट।', href: '/mock-tests?exam=ssc-dp-constable', tab: 'mock-tests', opts: { year: 'ssc-dp-constable' }, cta: '383 टेस्ट देखें' },
      { icon: FileCheck2, title: 'आंसर की चेकर', desc: 'परीक्षा के बाद अपना Delhi Police Constable CBE स्कोर (+1 / −0.25), श्रेणी व लिंग-वार संभावित कटऑफ और रैंक देखें।', href: '/tools/ssc-delhi-police-constable-answer-key-calculator', tab: 'tools/ssc-delhi-police-constable-answer-key-calculator', cta: 'चेकर खोलें' },
      { icon: Trophy, title: 'SSC लीडरबोर्ड — Delhi Police बोर्ड', desc: 'आपका हर सबमिट किया टेस्ट अपने आप लीडरबोर्ड में जुड़ता है। अलग SSC Delhi Police Constable बोर्ड पर अपनी अखिल भारतीय रैंक देखें।', href: '/leaderboard', tab: 'leaderboard', cta: 'लीडरबोर्ड देखें' },
      { icon: Gauge, title: 'अन्य SSC परीक्षा — GD, MTS, CGL और CHSL', desc: 'SSC GD कांस्टेबल (567 टेस्ट, 60 शिफ्ट), SSC MTS व हवलदार (409 टेस्ट), SSC CGL Tier-I + Tier-II (658 टेस्ट) और SSC CHSL (532 टेस्ट) अलग SSC अनुभाग में हैं।', href: '/hi/ssc-gd', tab: 'hi/ssc-gd', cta: 'SSC GD खोलें' },
    ],
    patternTitle: 'SSC Delhi Police Constable परीक्षा पैटर्न',
    patternNote: 'एक कंप्यूटर आधारित परीक्षा (CBE): 90 मिनट में 100 अंकों के 100 प्रश्न, चार भागों में — Part-A सामान्य ज्ञान व समसामयिक घटनाएँ आधा पेपर है (50 प्रश्न), Part-B तर्कशक्ति 25, Part-C संख्यात्मक योग्यता 15 और Part-D कंप्यूटर मूलभूत 10। सही उत्तर पर +1 और गलत पर −0.25 है। कोई सेक्शनल टाइमर नहीं है, इसलिए आप भाग किसी भी क्रम में हल कर सकते हैं और Part-A को अधिक समय दे सकते हैं; कोई भाषा लॉक भी नहीं है — पेपर कभी भी हिंदी और English के बीच बदला जा सकता है। मेरिट 100 में से सामान्यीकृत CBE स्कोर से, श्रेणी-वार व लिंग-वार तय होती है; PE&MT और चिकित्सा परीक्षा केवल अर्हक हैं। 2025 चक्र में 7,201 रिक्तियाँ थीं। अगला नोटिस अभी घोषित नहीं हुआ है — आधिकारिक कार्यक्रम के लिए ssc.gov.in देखें।',
    tableHead: ['भाग', 'विषय', 'प्रश्न', 'अंक'],
    rows: [
      ['Part-A', 'सामान्य ज्ञान व समसामयिक घटनाएँ', '50', '50'],
      ['Part-B', 'तर्कशक्ति', '25', '25'],
      ['Part-C', 'संख्यात्मक योग्यता', '15', '15'],
      ['Part-D', 'कंप्यूटर मूलभूत', '10', '10'],
      ['कुल', '100 प्रश्न · 90 मिनट · +1 / −0.25 · कोई सेक्शनल टाइमर नहीं', '100', '100'],
    ],
    syllabusTitle: 'भाग-दर-भाग क्या पढ़ें',
    syllabus: [
      ['Part-A · सामान्य ज्ञान व समसामयिक घटनाएँ (50)', 'इतिहास, भूगोल, भारतीय राजव्यवस्था व संविधान, अर्थव्यवस्था, सामान्य विज्ञान, कला व संस्कृति, पुरस्कार व खेल, स्थैतिक GK और समसामयिक घटनाएँ — आधा पेपर, इसलिए अधिकांश रैंक इसी भाग से तय होती है।'],
      ['Part-B · तर्कशक्ति (25)', 'सादृश्यता, श्रृंखला, कोडिंग-डिकोडिंग, दिशा ज्ञान, रक्त संबंध, न्यायवाक्य, बैठक व क्रम व्यवस्था, विषम चुनना, गणितीय संक्रियाएँ, Venn आरेख और आकृति तर्क।'],
      ['Part-C · संख्यात्मक योग्यता (15)', 'प्रतिशत, लाभ-हानि, साधारण व चक्रवृद्धि ब्याज, अनुपात व समानुपात, औसत, समय और कार्य, चाल-समय-दूरी, संख्या पद्धति, बीजगणित, ज्यामिति, क्षेत्रमिति और आंकड़ा विश्लेषण।'],
      ['Part-D · कंप्यूटर मूलभूत (10)', 'कंप्यूटर की मूल बातें व शब्दावली, हार्डवेयर व सॉफ़्टवेयर, MS Word, Excel व PowerPoint, इंटरनेट व ईमेल, कीबोर्ड शॉर्टकट, संक्षिप्त रूप और मूल कंप्यूटर सुरक्षा।'],
    ],
    honestyTitle: 'ये पेपर कैसे तैयार किए गए हैं',
    honesty:
      'ये पिछले वर्ष के प्रश्न (PYQ) हैं, जो अभ्यास के लिए पिछले वर्ष के पेपर संग्रहों से संकलित हैं और हर पेपर पर शिफ्ट दी गई है; हर उत्तर प्रश्न-दर-प्रश्न सत्यापित है और समाधान RailwayPrep द्वारा हिंदी और English में लिखे गए हैं। यह RailwayPrep का अभ्यास संकलन है, SSC का आधिकारिक प्रकाशन नहीं, और यहाँ किसी पेपर को आधिकारिक पेपर नहीं बताया गया है। 2025 चक्र की 39 शिफ्ट शामिल हैं; चक्र की कुछ शिफ्ट मुफ़्त स्रोतों से उपलब्ध नहीं हैं, इसलिए वे शामिल नहीं हैं और यह श्रृंखला ईमानदारी से 39 शिफ्ट है — कभी सभी शिफ्ट नहीं बताई गई है। हर फुल पेपर पूरा है और 100 प्रश्नों में स्कोर होता है — जहाँ स्रोत आकृति पाठ रूप में उपलब्ध नहीं थी, वहाँ लेबल सहित समान-अवधारणा प्रतिस्थापन आकृति दी गई है ताकि पेपर पूरी तरह हल किया जा सके। इस पेज पर अगले चक्र की कोई निश्चित तिथि नहीं दी गई है — SSC ने अगला नोटिस प्रकाशित नहीं किया है, इसलिए आधिकारिक कार्यक्रम के लिए ssc.gov.in देखें।',
    faqs: [
      { q: 'SSC Delhi Police Constable का परीक्षा पैटर्न क्या है?', a: '90 मिनट में 100 अंकों के 100 प्रश्न: Part-A सामान्य ज्ञान व समसामयिक घटनाएँ 50, Part-B तर्कशक्ति 25, Part-C संख्यात्मक योग्यता 15 और Part-D कंप्यूटर मूलभूत 10। सही उत्तर पर +1 और गलत पर −0.25 है। कोई सेक्शनल टाइमर नहीं है।' },
      { q: 'क्या सेक्शनल टाइमर या भाषा लॉक है?', a: 'दोनों नहीं। आप 90 मिनट के भीतर चारों भागों के बीच स्वतंत्र रूप से जा सकते हैं और पेपर कभी भी हिंदी व English के बीच बदल सकते हैं — SSC GD Part-D या CGL/CHSL सेक्शनल टाइमर की तरह यहाँ कुछ लॉक नहीं होता।' },
      { q: 'यहाँ कितनी शिफ्ट और कितने टेस्ट उपलब्ध हैं?', a: '2025 चक्र की 39 शिफ्ट — 39 फुल पेपर, 165 सेक्शनल टेस्ट (9 आंशिक-शिफ्ट सेक्शनल टेस्ट सहित) और 30 अध्यायों के 179 अध्यायवार सेट: कुल 383 टेस्ट। चक्र की कुछ शिफ्ट उपलब्ध नहीं हैं, इसलिए यह 39 शिफ्ट हैं, सभी शिफ्ट नहीं।' },
      { q: 'कौन-से Delhi Police Constable टेस्ट मुफ़्त हैं?', a: '60 टेस्ट मुफ़्त हैं: 6 नवीनतम फुल पेपर (5–6 जनवरी 2026 की शिफ्ट), उनके 24 सेक्शनल टेस्ट और हर अध्यायवार सेट का Part 1। शेष 323 टेस्ट Pass Pro से खुलते हैं।' },
      { q: 'कितनी रिक्तियाँ थीं और अगला नोटिस कब आएगा?', a: '2025 चक्र में Constable (Executive) की 7,201 रिक्तियाँ थीं। अगला नोटिस अभी घोषित नहीं हुआ है, इसलिए यहाँ कोई निश्चित तिथि नहीं बताई गई है — आधिकारिक अधिसूचना के लिए ssc.gov.in देखें।' },
      { q: 'मेरिट कैसे तय होती है?', a: 'मेरिट 100 में से सामान्यीकृत CBE स्कोर से, श्रेणी-वार व लिंग-वार तय होती है। PE&MT और चिकित्सा परीक्षा केवल अर्हक हैं।' },
    ],
    faqTitle: 'अक्सर पूछे जाने वाले प्रश्न',
    counterpart: { href: '/ssc-delhi-police-constable', route: 'ssc-delhi-police-constable', label: 'English' },
    langLabel: 'हिंदी',
  },
};

export default function SscDpConstableLandingView({ routeKey = 'ssc-delhi-police-constable', onNavigateTab }) {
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
        <section className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4 mt-5" aria-label={lang === 'hi' ? 'SSC Delhi Police Constable त्वरित लिंक' : 'SSC Delhi Police Constable quick links'}>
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
