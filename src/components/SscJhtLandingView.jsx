import React, { useEffect } from 'react';
import { ArrowRight, BookOpen, ChevronRight, FileCheck2, Gauge, Layers, PenLine, Play, Sparkles, Trophy, UserPlus } from 'lucide-react';
import { buildBreadcrumbListSchema, buildFaqPageSchema, injectPageJsonLd } from '../utils/seoConfig';
import { SEO_PAGE, SEO_CARD, SEO_MUTED, SEO_HERO } from './SeoTemplateShell';

// SSC JHT (Combined Hindi Translators) landing (/ssc-jht, /hi/ssc-jht).
// Paper-I 8 papers: 2025, 2024, 2023, 2022, 2020, 2019 (26 Nov),
// 2018 cycle (held 13 Jan 2019), 2017. 106 tests = 8 full + 16
// sectional + 82 chapter-wise (38 chapters); 44 free / 62 PRO.
// Paper-I 200Q/200, 60+60 sectional timer, Part-I General Hindi 100
// (Hindi only), Part-II General English 100 (English only), +1/-0.25.
// Paper-II descriptive 200 marks/2h: translation both ways + Hindi and
// English essays; final merit = 50% Paper-I + 100% Paper-II.
// 2026 cycle: 303 vacancies, Paper-I result 17 Dec 2026, 2,488
// shortlisted for Paper-II, Paper-II date not announced yet.

const COPY = {
  en: {
    crumb: 'SSC JHT (Hindi Translators)',
    home: 'Home',
    badge: 'Paper-I 8 Papers · 106 Tests · 44 Free + Descriptive Tool',
    heading: 'SSC JHT Mock Tests — Paper-I 8 Papers + Descriptive Practice',
    intro:
      'Practise SSC Combined Hindi Translators (JHT) Paper-I previous-year papers — 2025, 2024, 2023, 2022, 2020, 2019, the 2018 cycle (held 13 January 2019) and 2017: 8 full papers, 16 sectional tests and 82 chapter-wise sets across 38 chapters, 106 tests with solutions and leaderboard, 44 of them free. Paper-I is 200 questions for 200 marks with a hard 60+60 sectional timer: Part-I General Hindi 100 questions stays in Hindi, Part-II General English 100 questions stays in English, +1 for correct and −0.25 for wrong, with Submit Section exactly like the real CBT. Paper-II is descriptive — Hindi to English translation, English to Hindi translation, one Hindi essay and one English essay, 200 marks in 2 hours — and final merit is 50% of Paper-I plus 100% of Paper-II, so use the free descriptive practice tool with 10 original sets and model answers. In the 2026 cycle (303 vacancies) the Paper-I result came on 17 December 2026 with 2,488 candidates shortlisted for Paper-II; the Paper-II date has not been announced yet.',
    chips: ['Paper-I: 200 Qs · 200 Marks', '60+60 Sectional Timer', 'Hindi 100 (Hindi Only)', 'English 100 (English Only)', '+1 / −0.25', 'Paper-II Descriptive Tool Free'],
    tiles: [
      { icon: Play, title: 'Free SSC JHT Tests', desc: 'The 2025 and 2024 full papers, their 4 sectional tests and Part 1 of every chapter-wise set are free: 44 free tests.', href: '/mock-tests?exam=ssc-jht', tab: 'mock-tests', opts: { year: 'ssc-jht' }, cta: 'Start Free Test' },
      { icon: PenLine, title: 'Paper-II Descriptive Practice Tool', desc: '10 original practice sets in the Paper-II pattern: translation both ways plus Hindi and English essays, 120-minute timer, model answers and rubric. Free, no login.', href: '/tools/ssc-jht-descriptive-practice', tab: 'tools/ssc-jht-descriptive-practice', cta: 'Open Descriptive Tool' },
      { icon: UserPlus, title: 'Create Free Account', desc: 'Sign up free to save your scores, leaderboard rank, streak and mistake notebook across full, sectional and chapter-wise tests.', href: '/signup', tab: 'signup', cta: 'Sign Up Free' },
      { icon: Layers, title: 'Sectional + Chapter-wise Sets', desc: '16 sectional tests (General Hindi 100 and General English 100 per paper) and 82 chapter-wise sets across 21 Hindi and 17 English chapters.', href: '/mock-tests?exam=ssc-jht', tab: 'mock-tests', opts: { year: 'ssc-jht' }, cta: 'Browse 106 Tests' },
      { icon: FileCheck2, title: 'Answer Key Checker', desc: 'Check your Paper-I score with +1 / −0.25 marking and see the category-wise cutoff estimate for Junior and Senior Translator posts.', href: '/tools/ssc-jht-answer-key-calculator', tab: 'tools/ssc-jht-answer-key-calculator', cta: 'Open Checker' },
      { icon: Trophy, title: 'SSC Leaderboard — JHT Board', desc: 'Every test you submit joins the leaderboard automatically. See your All-India rank on the separate SSC JHT board.', href: '/leaderboard', tab: 'leaderboard', cta: 'See Leaderboard' },
    ],
    patternTitle: 'Exam Pattern — Paper-I CBT + Paper-II Descriptive',
    patternNote: 'Paper-I is a computer-based test of 200 questions for 200 marks in 2 hours with a hard sectional timer: Part-I General Hindi (100 questions, 60 minutes, Hindi only) and Part-II General English (100 questions, 60 minutes, English only). You must submit Part-I before Part-II opens and cannot return; leftover time does not carry forward. Marking is +1 for a correct answer and −0.25 for a wrong answer. Paper-II is descriptive, 200 marks in 2 hours: translation from Hindi to English, translation from English to Hindi, an essay in Hindi and an essay in English. Final merit is calculated as 50% of the Paper-I score plus 100% of the Paper-II score, so Paper-II decides selection. Posts are Junior Translator / JHT / Junior Translation Officer (Level 6) and Senior Translator (Level 7). Check ssc.gov.in for the official notice.',
    tableHead: ['Paper', 'Subject', 'Questions', 'Marks'],
    rows: [
      ['Paper-I Part-I', 'General Hindi (Hindi only) — 60 mins', '100', '100'],
      ['Paper-I Part-II', 'General English (English only) — 60 mins', '100', '100'],
      ['Paper-II', 'Translation Hindi→English + English→Hindi', 'Descriptive', 'Part of 200'],
      ['Paper-II', 'Essay in Hindi + Essay in English — 2 hours total', 'Descriptive', '200 total'],
      ['Merit', '50% of Paper-I + 100% of Paper-II', '—', '300 scale'],
    ],
    syllabusTitle: 'What to Study, Part by Part',
    syllabus: [
      ['Part-I · General Hindi (100)', 'Sandhi, samas, upsarg-pratyay, sangya-sarvnam, visheshan, kriya, kaal, vachya, karak, ling-vachan, vakya shuddhi, vartani shuddhi, paryayvachi, vilom, anekarthi, tatsam-tadbhav, muhavare-lokokti, ras, chhand, alankar, apathit gadyansh and rikta sthan. Questions stay in Hindi.'],
      ['Part-II · General English (100)', 'Synonyms, antonyms, one-word substitution, idioms and phrases, spelling, error spotting, sentence improvement, fill in the blanks, cloze test, reading comprehension, para jumbles, active-passive voice and direct-indirect speech. Questions stay in English.'],
      ['Paper-II · Translation', 'Translate passages both ways with correct terminology, sentence structure and tone. Practise with the 10 descriptive sets: model translations and 10 key terms per passage show the expected standard.'],
      ['Paper-II · Essays', 'One essay in Hindi and one in English, about 250–300 words each. The descriptive tool gives topics with outlines and a self-check rubric for structure, language and examples.'],
    ],
    honestyTitle: 'How These Papers Are Prepared',
    honesty:
      'These are previous-year questions (PYQs) compiled for practice from previous-year paper collections, with the held date shown on every paper; answers are verified question by question and solutions are written by RailwayPrep. This is a practice compilation by RailwayPrep, not an official SSC publication, and no paper here is claimed as an official paper. The series honestly covers 8 papers (2025–2017); the 2026 Paper-I shifts are not compiled yet and are not claimed. Hindi questions stay in Hindi and English questions stay in English, exactly like the real paper. Paper-II descriptive sets are original RailwayPrep practice sets with model answers, clearly labelled — SSC does not release Paper-II papers, so they are never claimed as previous-year papers. The 2026 Paper-II date has not been announced — check ssc.gov.in for the official schedule.',
    faqs: [
      { q: 'What is the SSC JHT Paper-I pattern?', a: '200 questions for 200 marks: Part-I General Hindi 100 questions in 60 minutes (Hindi only) and Part-II General English 100 questions in 60 minutes (English only), with a hard sectional timer and Submit Section. Marking is +1 for correct and −0.25 for wrong.' },
      { q: 'How many papers and tests are available here?', a: '8 Paper-I papers (2025, 2024, 2023, 2022, 2020, 2019, 2018 cycle held 13 January 2019, and 2017) — 8 full papers, 16 sectional tests and 82 chapter-wise sets across 38 chapters: 106 tests, plus the free Paper-II descriptive practice tool with 10 sets.' },
      { q: 'Which JHT tests are free?', a: '44 tests are free: the 2025 and 2024 full papers, their 4 sectional tests, and Part 1 of every chapter-wise set. The descriptive practice tool is also free. The remaining 62 tests unlock with Pass Pro.' },
      { q: 'What is Paper-II and how is merit decided?', a: 'Paper-II is descriptive, 200 marks in 2 hours: Hindi to English translation, English to Hindi translation, a Hindi essay and an English essay. Final merit is 50% of Paper-I plus 100% of Paper-II.' },
      { q: 'What is the 2026 cycle status?', a: '303 vacancies were notified. The Paper-I result was declared on 17 December 2026 and 2,488 candidates were shortlisted for Paper-II. The Paper-II date has not been announced yet.' },
      { q: 'Are the descriptive sets previous-year papers?', a: 'No. SSC does not release Paper-II papers, so the 10 descriptive sets are original RailwayPrep practice sets with model translations, key terms, essay outlines and a rubric — clearly labelled as practice, never as PYQs.' },
    ],
    faqTitle: 'Frequently Asked Questions',
    counterpart: { href: '/hi/ssc-jht', route: 'hi/ssc-jht', label: 'हिंदी' },
    langLabel: 'English',
  },
  hi: {
    crumb: 'SSC JHT (Hindi Translators)',
    home: 'होम',
    badge: 'Paper-I 8 पेपर · 106 टेस्ट · 44 मुफ़्त + Descriptive Tool',
    heading: 'SSC JHT मॉक टेस्ट — Paper-I 8 पेपर + Descriptive अभ्यास',
    intro:
      'SSC Combined Hindi Translators (JHT) Paper-I के पिछले वर्ष के पेपर हल करें — 2025, 2024, 2023, 2022, 2020, 2019, 2018 चक्र (13 जनवरी 2019 को आयोजित) और 2017: 8 फुल पेपर, 16 सेक्शनल टेस्ट और 38 अध्यायों के 82 अध्यायवार सेट, समाधान और लीडरबोर्ड के साथ कुल 106 टेस्ट, जिनमें 44 मुफ़्त हैं। Paper-I 200 अंकों के 200 प्रश्न का है, कठोर 60+60 सेक्शनल टाइमर के साथ: Part-I General Hindi 100 प्रश्न हिंदी में ही रहते हैं, Part-II General English 100 प्रश्न English में ही रहते हैं, सही पर +1 और गलत पर −0.25, असली CBT जैसा Submit Section सहित। Paper-II वर्णनात्मक है — हिंदी से English अनुवाद, English से हिंदी अनुवाद, एक हिंदी निबंध और एक English निबंध, 2 घंटे में 200 अंक — और अंतिम मेरिट Paper-I का 50% + Paper-II का 100% है, इसलिए 10 मौलिक सेट और मॉडल उत्तरों वाला मुफ़्त descriptive practice tool उपयोग करें। 2026 चक्र (303 रिक्तियाँ) में Paper-I परिणाम 17 दिसंबर 2026 को आया, 2,488 अभ्यर्थी Paper-II के लिए शॉर्टलिस्ट हुए; Paper-II तिथि अभी घोषित नहीं हुई है।',
    chips: ['Paper-I: 200 प्रश्न · 200 अंक', '60+60 सेक्शनल टाइमर', 'Hindi 100 (केवल हिंदी)', 'English 100 (केवल English)', '+1 / −0.25', 'Paper-II Descriptive Tool मुफ़्त'],
    tiles: [
      { icon: Play, title: 'मुफ़्त SSC JHT टेस्ट', desc: '2025 और 2024 फुल पेपर, उनके 4 सेक्शनल टेस्ट और हर अध्यायवार सेट का Part 1 मुफ़्त है: कुल 44 मुफ़्त टेस्ट।', href: '/mock-tests?exam=ssc-jht', tab: 'mock-tests', opts: { year: 'ssc-jht' }, cta: 'मुफ़्त टेस्ट शुरू करें' },
      { icon: PenLine, title: 'Paper-II Descriptive Practice Tool', desc: 'Paper-II पैटर्न के 10 मौलिक अभ्यास सेट: दोनों ओर अनुवाद, हिंदी व English निबंध, 120 मिनट टाइमर, मॉडल उत्तर और rubric। मुफ़्त, लॉगिन नहीं चाहिए।', href: '/tools/ssc-jht-descriptive-practice', tab: 'tools/ssc-jht-descriptive-practice', cta: 'Descriptive Tool खोलें' },
      { icon: UserPlus, title: 'मुफ़्त खाता बनाएँ', desc: 'मुफ़्त साइन अप करें और फुल, सेक्शनल व अध्यायवार टेस्ट में अपने स्कोर, लीडरबोर्ड रैंक, स्ट्रीक और गलती नोटबुक सहेजें।', href: '/signup', tab: 'signup', cta: 'मुफ़्त साइन अप करें' },
      { icon: Layers, title: 'सेक्शनल + अध्यायवार सेट', desc: '16 सेक्शनल टेस्ट (हर पेपर के General Hindi 100 और General English 100) और 21 हिंदी व 17 English अध्यायों के 82 अध्यायवार सेट।', href: '/mock-tests?exam=ssc-jht', tab: 'mock-tests', opts: { year: 'ssc-jht' }, cta: '106 टेस्ट देखें' },
      { icon: FileCheck2, title: 'आंसर की चेकर', desc: '+1 / −0.25 अंकन के साथ अपना Paper-I स्कोर देखें और Junior व Senior Translator पदों के लिए श्रेणी-वार संभावित कटऑफ जानें।', href: '/tools/ssc-jht-answer-key-calculator', tab: 'tools/ssc-jht-answer-key-calculator', cta: 'चेकर खोलें' },
      { icon: Trophy, title: 'SSC लीडरबोर्ड — JHT बोर्ड', desc: 'आपका हर सबमिट किया टेस्ट अपने आप लीडरबोर्ड में जुड़ता है। अलग SSC JHT बोर्ड पर अपनी अखिल भारतीय रैंक देखें।', href: '/leaderboard', tab: 'leaderboard', cta: 'लीडरबोर्ड देखें' },
    ],
    patternTitle: 'परीक्षा पैटर्न — Paper-I CBT + Paper-II वर्णनात्मक',
    patternNote: 'Paper-I 2 घंटे में 200 अंकों के 200 प्रश्नों की कंप्यूटर आधारित परीक्षा है, कठोर सेक्शनल टाइमर के साथ: Part-I General Hindi (100 प्रश्न, 60 मिनट, केवल हिंदी) और Part-II General English (100 प्रश्न, 60 मिनट, केवल English)। Part-II खुलने से पहले Part-I सबमिट करना होगा और वापस नहीं जा सकते; बचा समय आगे नहीं जुड़ता। सही उत्तर पर +1 और गलत पर −0.25 अंक है। Paper-II वर्णनात्मक है, 2 घंटे में 200 अंक: हिंदी से English अनुवाद, English से हिंदी अनुवाद, हिंदी में निबंध और English में निबंध। अंतिम मेरिट Paper-I स्कोर का 50% + Paper-II स्कोर का 100% है, इसलिए Paper-II ही चयन तय करता है। पद Junior Translator / JHT / Junior Translation Officer (Level 6) और Senior Translator (Level 7) हैं। आधिकारिक नोटिस के लिए ssc.gov.in देखें।',
    tableHead: ['पेपर', 'विषय', 'प्रश्न', 'अंक'],
    rows: [
      ['Paper-I Part-I', 'General Hindi (केवल हिंदी) — 60 मिनट', '100', '100'],
      ['Paper-I Part-II', 'General English (केवल English) — 60 मिनट', '100', '100'],
      ['Paper-II', 'अनुवाद हिंदी→English + English→हिंदी', 'वर्णनात्मक', '200 का भाग'],
      ['Paper-II', 'हिंदी निबंध + English निबंध — कुल 2 घंटे', 'वर्णनात्मक', 'कुल 200'],
      ['मेरिट', 'Paper-I का 50% + Paper-II का 100%', '—', '300 पैमाना'],
    ],
    syllabusTitle: 'भाग-दर-भाग क्या पढ़ें',
    syllabus: [
      ['Part-I · General Hindi (100)', 'संधि, समास, उपसर्ग-प्रत्यय, संज्ञा-सर्वनाम, विशेषण, क्रिया, काल, वाच्य, कारक, लिंग-वचन, वाक्य शुद्धि, वर्तनी शुद्धि, पर्यायवाची, विलोम, अनेकार्थी, तत्सम-तद्भव, मुहावरे-लोकोक्ति, रस, छंद, अलंकार, अपठित गद्यांश और रिक्त स्थान। प्रश्न हिंदी में ही रहते हैं।'],
      ['Part-II · General English (100)', 'Synonyms, antonyms, one-word substitution, idioms and phrases, spelling, error spotting, sentence improvement, fill in the blanks, cloze test, reading comprehension, para jumbles, active-passive voice और direct-indirect speech। प्रश्न English में ही रहते हैं।'],
      ['Paper-II · अनुवाद', 'सही शब्दावली, वाक्य संरचना और भाव के साथ दोनों ओर अनुवाद करें। 10 descriptive सेटों से अभ्यास करें: मॉडल अनुवाद और हर गद्यांश के 10 मुख्य शब्द अपेक्षित स्तर दिखाते हैं।'],
      ['Paper-II · निबंध', 'एक निबंध हिंदी में और एक English में, प्रत्येक लगभग 250–300 शब्द। Descriptive tool में रूपरेखा सहित विषय और संरचना, भाषा व उदाहरणों के लिए self-check rubric दिया है।'],
    ],
    honestyTitle: 'ये पेपर कैसे तैयार किए गए हैं',
    honesty:
      'ये पिछले वर्ष के प्रश्न (PYQ) हैं, जो अभ्यास के लिए पिछले वर्ष के पेपर संग्रहों से संकलित हैं और हर पेपर पर आयोजित तिथि दी गई है; हर उत्तर प्रश्न-दर-प्रश्न सत्यापित है और समाधान RailwayPrep द्वारा लिखे गए हैं। यह RailwayPrep का अभ्यास संकलन है, SSC का आधिकारिक प्रकाशन नहीं, और यहाँ किसी पेपर को आधिकारिक पेपर नहीं बताया गया है। यह श्रृंखला ईमानदारी से 8 पेपर (2025–2017) कवर करती है; 2026 Paper-I शिफ्ट अभी संकलित नहीं हैं और उनका दावा नहीं किया गया है। हिंदी प्रश्न हिंदी में और English प्रश्न English में रहते हैं, बिल्कुल असली पेपर की तरह। Paper-II descriptive सेट मॉडल उत्तरों सहित मौलिक RailwayPrep अभ्यास सेट हैं, स्पष्ट लेबल सहित — SSC Paper-II पेपर जारी नहीं करता, इसलिए इन्हें कभी पिछले वर्ष के पेपर नहीं बताया गया है। 2026 Paper-II तिथि अभी घोषित नहीं हुई है — आधिकारिक कार्यक्रम के लिए ssc.gov.in देखें।',
    faqs: [
      { q: 'SSC JHT Paper-I पैटर्न क्या है?', a: '200 अंकों के 200 प्रश्न: Part-I General Hindi 60 मिनट में 100 प्रश्न (केवल हिंदी) और Part-II General English 60 मिनट में 100 प्रश्न (केवल English), कठोर सेक्शनल टाइमर और Submit Section के साथ। सही पर +1 और गलत पर −0.25 अंक है।' },
      { q: 'यहाँ कितने पेपर और कितने टेस्ट उपलब्ध हैं?', a: '8 Paper-I पेपर (2025, 2024, 2023, 2022, 2020, 2019, 13 जनवरी 2019 को आयोजित 2018 चक्र, और 2017) — 8 फुल पेपर, 16 सेक्शनल टेस्ट और 38 अध्यायों के 82 अध्यायवार सेट: कुल 106 टेस्ट, साथ में 10 सेटों वाला मुफ़्त Paper-II descriptive practice tool।' },
      { q: 'कौन-से JHT टेस्ट मुफ़्त हैं?', a: '44 टेस्ट मुफ़्त हैं: 2025 और 2024 फुल पेपर, उनके 4 सेक्शनल टेस्ट और हर अध्यायवार सेट का Part 1। Descriptive practice tool भी मुफ़्त है। शेष 62 टेस्ट Pass Pro से खुलते हैं।' },
      { q: 'Paper-II क्या है और मेरिट कैसे तय होती है?', a: 'Paper-II वर्णनात्मक है, 2 घंटे में 200 अंक: हिंदी से English अनुवाद, English से हिंदी अनुवाद, हिंदी निबंध और English निबंध। अंतिम मेरिट Paper-I का 50% + Paper-II का 100% है।' },
      { q: '2026 चक्र की स्थिति क्या है?', a: '303 रिक्तियाँ अधिसूचित थीं। Paper-I परिणाम 17 दिसंबर 2026 को घोषित हुआ और 2,488 अभ्यर्थी Paper-II के लिए शॉर्टलिस्ट हुए। Paper-II तिथि अभी घोषित नहीं हुई है।' },
      { q: 'क्या descriptive सेट पिछले वर्ष के पेपर हैं?', a: 'नहीं। SSC Paper-II पेपर जारी नहीं करता, इसलिए 10 descriptive सेट मॉडल अनुवाद, मुख्य शब्द, निबंध रूपरेखा और rubric सहित मौलिक RailwayPrep अभ्यास सेट हैं — स्पष्ट रूप से अभ्यास लेबल सहित, कभी PYQ नहीं।' },
    ],
    faqTitle: 'अक्सर पूछे जाने वाले प्रश्न',
    counterpart: { href: '/ssc-jht', route: 'ssc-jht', label: 'English' },
    langLabel: 'हिंदी',
  },
};

export default function SscJhtLandingView({ routeKey = 'ssc-jht', onNavigateTab }) {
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
        <section className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4 mt-5" aria-label={lang === 'hi' ? 'SSC JHT त्वरित लिंक' : 'SSC JHT quick links'}>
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
