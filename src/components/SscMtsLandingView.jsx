import React, { useEffect } from 'react';
import { ArrowRight, BookOpen, ChevronRight, FileCheck2, Gauge, Layers, Play, Sparkles } from 'lucide-react';
import { buildBreadcrumbListSchema, buildFaqPageSchema, injectPageJsonLd } from '../utils/seoConfig';
import { SEO_PAGE, SEO_CARD, SEO_MUTED, SEO_HERO } from './SeoTemplateShell';

// SSC MTS landing (/ssc-mts, /hi/ssc-mts). Official pattern: MTS Examination
// 2025 (held Feb 2026) — Session-I qualifying no negative, Session-II merit
// +3/-1, English section English only. All 36 shifts of the cycle are
// available here (36 papers, Feb 2026). Papers are previous-year questions
// compiled for practice; not an official SSC publication.
const COPY = {
  en: {
    crumb: 'SSC MTS',
    home: 'Home',
    badge: '36 Shifts (2025, Held Feb 2026) · 409 Tests',
    heading: 'SSC MTS — Exam Pattern, Syllabus & Previous-Year Mock Tests',
    intro:
      'Practise SSC MTS previous-year papers shift by shift: all 36 shifts of the 2025 cycle (held February 2026) as full mocks, Session-I and Session-II tests, sectional tests and chapter-wise sets — 409 tests with solutions and leaderboard, on the real two-session CBT pattern. Maths, Reasoning and General Awareness are bilingual (Hindi + English); the English section stays in English only, exactly like the real exam.',
    chips: ['90 Questions', '270 Marks', '90 Minutes (45+45)', 'Session-I: No Negative', 'Session-II: +3 / −1', 'English Section: English Only'],
    tiles: [
      { icon: Play, title: 'Free Full Mocks', desc: '4 Feb Shift 3, 5 Feb Shift 1 and 5 Feb Shift 2 — full 90-question papers with both sessions, free for everyone.', href: '/mock-tests?exam=ssc-mts', tab: 'mock-tests', opts: { year: 'ssc-mts' }, cta: 'Start Free Mock' },
      { icon: Layers, title: 'Session + Sectional + Chapter-wise', desc: '72 session tests, 144 sectional tests and 157 chapter-wise sets. Every chapter Part 1 is free.', href: '/mock-tests?exam=ssc-mts', tab: 'mock-tests', opts: { year: 'ssc-mts' }, cta: 'Browse 409 Tests' },
      { icon: FileCheck2, title: 'Answer Key Checker', desc: 'Check your SSC MTS Session-I qualifying status, Session-II merit score and expected cutoff after the exam.', href: '/tools/ssc-mts-answer-key-calculator', tab: 'tools/ssc-mts-answer-key-calculator', cta: 'Open Checker' },
      { icon: Gauge, title: 'Railway Daily Quiz', desc: 'Railway-focused daily quiz: 10 bilingual questions every day to keep Maths, Reasoning and GK sharp.', href: '/daily-quiz', tab: 'daily-quiz', cta: 'Play Today’s Quiz' },
      { icon: Layers, title: 'Other SSC Exams — SSC GD Constable', desc: 'Preparing for SSC GD as well? 965 tests from 102 shifts (2026 + 2025 cycles) — full mocks, sectional and chapter-wise sets.', href: '/ssc-gd', tab: 'ssc-gd', cta: 'Open SSC GD', wide: true },
    ],
    patternTitle: 'SSC MTS CBT Exam Pattern (Two Sessions)',
    patternNote: 'One computer-based test in two sessions on the same day. Session-I (Maths + Reasoning) is qualifying only with no negative marking. Session-II (General Awareness + English) decides merit with +3 / −1. The English section is in English only; the other sections can be switched between Hindi and English.',
    tableHead: ['Session', 'Subject', 'Questions', 'Marks'],
    rows: [
      ['Session-I (Qualifying)', 'Numerical & Mathematical Ability', '20', '60'],
      ['Session-I (Qualifying)', 'Reasoning Ability & Problem Solving', '20', '60'],
      ['Session-II (Merit)', 'General Awareness', '25', '75'],
      ['Session-II (Merit)', 'English Language & Comprehension (English only)', '25', '75'],
      ['Total', '90 questions · 90 minutes (45+45) · Session-I no negative · Session-II +3 / −1', '90', '270'],
    ],
    syllabusTitle: 'What to Study, Section by Section',
    syllabus: [
      ['Session-I · Maths', 'Simplification, number system, percentage, ratio-average, time & work, speed-distance, algebra, geometry, mensuration and data interpretation (charts & tables).'],
      ['Session-I · Reasoning', 'Analogy, series, coding-decoding, seating arrangement, clock & calendar, dictionary order and figure analogy/series.'],
      ['Session-II · General Awareness', 'History, geography, polity, economy, physics, chemistry, biology, art & culture, books & authors, sports and current affairs.'],
      ['Session-II · English (English only)', 'Reading comprehension, vocabulary, idioms, one-word substitution, spelling, voice, prepositions, error spotting and para jumbles — always in English, like the real exam.'],
    ],
    honestyTitle: 'How These Papers Are Prepared',
    honesty:
      'SSC does not publish a public archive of MTS question papers. These 36 shifts are previous-year questions compiled for practice from previous-year paper collections, and every answer is verified question by question; solutions are written by RailwayPrep in Hindi and English. This is a practice compilation by RailwayPrep, not an official SSC publication. Every shift has the full 90 questions of the exam pattern.',
    faqs: [
      { q: 'What is the SSC MTS exam pattern?', a: 'The CBT has 90 questions for 270 marks in two 45-minute sessions. Session-I: Numerical & Mathematical Ability 20 and Reasoning Ability & Problem Solving 20. Session-II: General Awareness 25 and English Language & Comprehension 25. Every question carries 3 marks.' },
      { q: 'How is merit decided in SSC MTS?', a: 'Session-I is qualifying only — you must clear the minimum qualifying percentage in it, but its marks do not count for merit. Merit is decided on Session-II marks (out of 150) only, and the final cutoff is state-wise.' },
      { q: 'Is there negative marking in SSC MTS?', a: 'Session-I has no negative marking. In Session-II, every wrong answer deducts 1 mark (+3 for correct, −1 for wrong). Unattempted questions carry no penalty in either session.' },
      { q: 'Is the English section in Hindi also?', a: 'No. The English Language & Comprehension section is in English only, exactly like the real exam — it stays locked in English even when you switch the test language to Hindi. Maths, Reasoning and General Awareness can be switched between Hindi and English anytime.' },
      { q: 'How many SSC MTS shifts are available here?', a: 'All 36 shifts of the 2025 cycle (held February 2026) — as 36 full mocks, 72 session tests, 144 sectional tests and 157 chapter-wise sets, 409 tests in total.' },
      { q: 'Which SSC MTS tests are free?', a: '72 tests are free: the full papers, session tests and sectional tests of 4 February Shift 3, 5 February Shift 1 and 5 February Shift 2, plus Part 1 of every chapter-wise set. The remaining shifts and parts unlock with Pass Pro.' },
      { q: 'What are the SSC MTS qualifying marks?', a: 'The minimum qualifying percentage in both sessions is 30% for UR, 25% for OBC/EWS and 20% for all other categories. You must qualify in Session-I and Session-II separately; merit is then decided on Session-II marks.' },
    ],
    faqTitle: 'Frequently Asked Questions',
    counterpart: { href: '/hi/ssc-mts', route: 'hi/ssc-mts', label: 'हिंदी' },
    langLabel: 'English',
  },
  hi: {
    crumb: 'SSC MTS',
    home: 'होम',
    badge: '36 शिफ्ट (2025, फरवरी 2026 में आयोजित) · 409 टेस्ट',
    heading: 'SSC MTS — परीक्षा पैटर्न, सिलेबस और पिछले वर्ष के मॉक टेस्ट',
    intro:
      'SSC MTS के पिछले वर्ष के पेपर शिफ्ट-दर-शिफ्ट हल करें: 2025 चक्र (फरवरी 2026 में आयोजित) की सभी 36 शिफ्ट फुल मॉक, Session-I व Session-II टेस्ट, सेक्शनल टेस्ट और अध्यायवार सेट के रूप में — समाधान और लीडरबोर्ड के साथ 409 टेस्ट, असली दो-सत्र CBT पैटर्न पर। गणित, तर्कशक्ति और सामान्य जागरूकता द्विभाषी (हिंदी + English) हैं; English अनुभाग केवल English में रहता है, बिल्कुल असली परीक्षा की तरह।',
    chips: ['90 प्रश्न', '270 अंक', '90 मिनट (45+45)', 'Session-I: कोई नेगेटिव नहीं', 'Session-II: +3 / −1', 'English अनुभाग: केवल English'],
    tiles: [
      { icon: Play, title: 'मुफ़्त फुल मॉक', desc: '4 फरवरी शिफ्ट 3, 5 फरवरी शिफ्ट 1 और 5 फरवरी शिफ्ट 2 — दोनों सत्रों सहित पूरे 90 प्रश्नों के पेपर, सबके लिए मुफ़्त।', href: '/mock-tests?exam=ssc-mts', tab: 'mock-tests', opts: { year: 'ssc-mts' }, cta: 'मुफ़्त मॉक शुरू करें' },
      { icon: Layers, title: 'सत्र + सेक्शनल + अध्यायवार', desc: '72 सत्र टेस्ट, 144 सेक्शनल टेस्ट और 157 अध्यायवार सेट। हर अध्याय का Part 1 मुफ़्त है।', href: '/mock-tests?exam=ssc-mts', tab: 'mock-tests', opts: { year: 'ssc-mts' }, cta: '409 टेस्ट देखें' },
      { icon: FileCheck2, title: 'आंसर की चेकर', desc: 'परीक्षा के बाद अपना SSC MTS Session-I अर्हता स्थिति, Session-II मेरिट स्कोर और संभावित कटऑफ देखें।', href: '/tools/ssc-mts-answer-key-calculator', tab: 'tools/ssc-mts-answer-key-calculator', cta: 'चेकर खोलें' },
      { icon: Gauge, title: 'Railway डेली क्विज़', desc: 'Railway-केंद्रित डेली क्विज़: रोज़ 10 द्विभाषी प्रश्न — गणित, तर्कशक्ति और GK तेज़ रखें।', href: '/hi/daily-quiz', tab: 'hi/daily-quiz', cta: 'आज का क्विज़ खेलें' },
      { icon: Layers, title: 'अन्य SSC परीक्षा — SSC GD कांस्टेबल', desc: 'SSC GD की भी तैयारी कर रहे हैं? 2026 चक्र की 60 शिफ्ट से 567 टेस्ट — फुल मॉक, सेक्शनल और अध्यायवार सेट।', href: '/hi/ssc-gd', tab: 'hi/ssc-gd', cta: 'SSC GD खोलें', wide: true },
    ],
    patternTitle: 'SSC MTS CBT परीक्षा पैटर्न (दो सत्र)',
    patternNote: 'एक कंप्यूटर आधारित परीक्षा, एक ही दिन दो सत्रों में। Session-I (गणित + तर्कशक्ति) केवल अर्हक है, इसमें कोई नेगेटिव मार्किंग नहीं है। Session-II (सामान्य जागरूकता + English) +3 / −1 के साथ मेरिट तय करता है। English अनुभाग केवल English में होता है; अन्य अनुभाग हिंदी और English के बीच बदले जा सकते हैं।',
    tableHead: ['सत्र', 'विषय', 'प्रश्न', 'अंक'],
    rows: [
      ['Session-I (अर्हक)', 'संख्यात्मक व गणितीय योग्यता (Maths)', '20', '60'],
      ['Session-I (अर्हक)', 'तर्कशक्ति व समस्या समाधान (Reasoning)', '20', '60'],
      ['Session-II (मेरिट)', 'सामान्य जागरूकता (General Awareness)', '25', '75'],
      ['Session-II (मेरिट)', 'English Language & Comprehension (केवल English)', '25', '75'],
      ['कुल', '90 प्रश्न · 90 मिनट (45+45) · Session-I कोई नेगेटिव नहीं · Session-II +3 / −1', '90', '270'],
    ],
    syllabusTitle: 'अनुभाग-दर-अनुभाग क्या पढ़ें',
    syllabus: [
      ['Session-I · गणित', 'सरलीकरण, संख्या पद्धति, प्रतिशत, अनुपात-औसत, समय व कार्य, चाल-दूरी, बीजगणित, ज्यामिति, क्षेत्रमिति और आंकड़ा विश्लेषण (चार्ट व तालिका)।'],
      ['Session-I · तर्कशक्ति', 'सादृश्यता, श्रृंखला, कोडिंग-डिकोडिंग, बैठक व्यवस्था, घड़ी व कैलेंडर, शब्दकोश क्रम और आकृति सादृश्यता/श्रृंखला।'],
      ['Session-II · सामान्य जागरूकता', 'इतिहास, भूगोल, राजव्यवस्था, अर्थव्यवस्था, भौतिकी, रसायन, जीवविज्ञान, कला व संस्कृति, पुस्तकें व लेखक, खेल और करंट अफेयर्स।'],
      ['Session-II · English (केवल English)', 'Reading comprehension, vocabulary, idioms, one-word substitution, spelling, voice, prepositions, error spotting और para jumbles — हमेशा English में, असली परीक्षा की तरह।'],
    ],
    honestyTitle: 'ये पेपर कैसे तैयार किए गए हैं',
    honesty:
      'SSC MTS के प्रश्न पत्रों का कोई सार्वजनिक संग्रह जारी नहीं करता। ये 36 शिफ्ट अभ्यास के लिए पिछले वर्ष के प्रश्नों के संग्रहों से संकलित हैं और हर उत्तर प्रश्न-दर-प्रश्न सत्यापित है; समाधान RailwayPrep द्वारा हिंदी और English में लिखे गए हैं। यह RailwayPrep का अभ्यास संकलन है, SSC का आधिकारिक प्रकाशन नहीं। हर शिफ्ट में परीक्षा पैटर्न के पूरे 90 प्रश्न हैं।',
    faqs: [
      { q: 'SSC MTS का परीक्षा पैटर्न क्या है?', a: 'CBT में दो 45-मिनट सत्रों में 270 अंकों के 90 प्रश्न होते हैं। Session-I: संख्यात्मक व गणितीय योग्यता 20 और तर्कशक्ति व समस्या समाधान 20। Session-II: सामान्य जागरूकता 25 और English Language & Comprehension 25। हर प्रश्न 3 अंकों का है।' },
      { q: 'SSC MTS में मेरिट कैसे तय होती है?', a: 'Session-I केवल अर्हक है — इसमें न्यूनतम अर्हक प्रतिशत पार करना ज़रूरी है, लेकिन इसके अंक मेरिट में नहीं जुड़ते। मेरिट केवल Session-II के अंकों (150 में से) पर तय होती है और अंतिम कटऑफ राज्यवार होती है।' },
      { q: 'SSC MTS में नेगेटिव मार्किंग है क्या?', a: 'Session-I में कोई नेगेटिव मार्किंग नहीं है। Session-II में हर गलत उत्तर पर 1 अंक कटता है (सही पर +3, गलत पर −1)। छोड़े गए प्रश्नों पर किसी भी सत्र में कोई दंड नहीं है।' },
      { q: 'English अनुभाग हिंदी में भी होता है क्या?', a: 'नहीं। English Language & Comprehension अनुभाग केवल English में होता है, बिल्कुल असली परीक्षा की तरह — टेस्ट भाषा हिंदी करने पर भी यह English में लॉक रहता है। गणित, तर्कशक्ति और सामान्य जागरूकता कभी भी हिंदी और English के बीच बदले जा सकते हैं।' },
      { q: 'यहाँ SSC MTS की कितनी शिफ्ट उपलब्ध हैं?', a: '2025 चक्र (फरवरी 2026 में आयोजित) की सभी 36 शिफ्ट — 36 फुल मॉक, 72 सत्र टेस्ट, 144 सेक्शनल टेस्ट और 157 अध्यायवार सेट के रूप में, कुल 409 टेस्ट।' },
      { q: 'कौन-से SSC MTS टेस्ट मुफ़्त हैं?', a: '72 टेस्ट मुफ़्त हैं: 4 फरवरी शिफ्ट 3, 5 फरवरी शिफ्ट 1 और 5 फरवरी शिफ्ट 2 के फुल पेपर, सत्र टेस्ट व सेक्शनल टेस्ट, साथ ही हर अध्यायवार सेट का Part 1। शेष शिफ्ट और भाग Pass Pro से खुलते हैं।' },
      { q: 'SSC MTS में न्यूनतम अर्हक अंक कितने हैं?', a: 'दोनों सत्रों में न्यूनतम अर्हक प्रतिशत UR के लिए 30%, OBC/EWS के लिए 25% और अन्य सभी श्रेणियों के लिए 20% है। Session-I और Session-II में अलग-अलग अर्हता ज़रूरी है; फिर मेरिट Session-II के अंकों पर तय होती है।' },
    ],
    faqTitle: 'अक्सर पूछे जाने वाले प्रश्न',
    counterpart: { href: '/ssc-mts', route: 'ssc-mts', label: 'English' },
    langLabel: 'हिंदी',
  },
};

export default function SscMtsLandingView({ routeKey = 'ssc-mts', onNavigateTab }) {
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
        <section className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4 mt-5" aria-label={lang === 'hi' ? 'SSC MTS त्वरित लिंक' : 'SSC MTS quick links'}>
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
