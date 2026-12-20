import React, { useEffect } from 'react';
import { ArrowRight, BookOpen, ChevronRight, FileCheck2, Gauge, Layers, Play, Sparkles } from 'lucide-react';
import { buildBreadcrumbListSchema, buildFaqPageSchema, injectPageJsonLd } from '../utils/seoConfig';
import { SEO_PAGE, SEO_CARD, SEO_MUTED, SEO_HERO } from './SeoTemplateShell';

// SSC GD Constable landing (/ssc-gd, /hi/ssc-gd). Pattern facts verified from
// the official SSC Constable (GD) 2026 notice (ssc.gov.in, 01.12.2025).
// Test counts are real: 60 shifts of the 2026 cycle are available here
// (11 shifts are not publicly available, so this page never says "all shifts").
const COPY = {
  en: {
    crumb: 'SSC GD Constable',
    home: 'Home',
    badge: '102 Shifts · 965 Tests · 121 Free',
    heading: 'SSC GD Constable — Exam Pattern, Syllabus & Previous-Year Mock Tests',
    intro:
      'Practise SSC GD Constable previous-year papers shift by shift: 102 shifts (2026 cycle 60 + 2025 cycle 42) as full mocks, sectional tests and chapter-wise sets — 965 bilingual (Hindi + English) tests with solutions, leaderboard and the real CBT pattern.',
    chips: ['80 Questions', '160 Marks', '60 Minutes', '+2 / −0.25', 'Part-D: English or Hindi'],
    tiles: [
      { icon: Play, title: 'Free Full Mocks', desc: '28 Apr Shift 1 & 3 and 29 Apr Shift 3 — full 80-question papers, free for everyone.', href: '/mock-tests?exam=ssc-gd', tab: 'mock-tests', opts: { year: 'ssc-gd' }, cta: 'Start Free Mock' },
      { icon: Layers, title: 'Sectional + Chapter-wise', desc: '408 sectional tests and 455 chapter-wise sets. Every chapter Part 1 is free.', href: '/mock-tests?exam=ssc-gd', tab: 'mock-tests', opts: { year: 'ssc-gd' }, cta: 'Browse 965 Tests' },
      { icon: FileCheck2, title: 'Answer Key Checker', desc: 'Check your SSC GD score, shift rank and expected cutoff after the exam.', href: '/tools/ssc-gd-answer-key-calculator', tab: 'tools/ssc-gd-answer-key-calculator', cta: 'Open Checker' },
      { icon: Gauge, title: 'Railway Daily Quiz', desc: 'Railway-focused daily quiz: 10 bilingual questions every day to keep Reasoning, Maths and GK sharp.', href: '/daily-quiz', tab: 'daily-quiz', cta: 'Play Today’s Quiz' },
      { icon: Layers, title: 'Other SSC Exams — SSC MTS', desc: 'Preparing for SSC MTS as well? 409 tests from all 36 shifts of the 2025 cycle — full mocks, session, sectional and chapter-wise sets.', href: '/ssc-mts', tab: 'ssc-mts', cta: 'Open SSC MTS', wide: true },
    ],
    patternTitle: 'SSC GD CBT Exam Pattern',
    patternNote: 'One computer-based test, Matriculation (10th) level. Part-D is your choice of English or Hindi — the two are different question sets, and the choice stays locked for the paper, exactly like the real exam.',
    tableHead: ['Part', 'Subject', 'Questions', 'Marks'],
    rows: [
      ['A', 'General Intelligence & Reasoning', '20', '40'],
      ['B', 'General Knowledge & General Awareness', '20', '40'],
      ['C', 'Elementary Mathematics', '20', '40'],
      ['D', 'English OR Hindi (your choice)', '20', '40'],
      ['Total', '80 questions · 60 minutes · +2 for correct, −0.25 for wrong', '80', '160'],
    ],
    syllabusTitle: 'What to Study, Part by Part',
    syllabus: [
      ['Part A · Reasoning', 'Analogy, series, coding-decoding, blood relations, directions, seating, syllogism, figure series and paper cutting.'],
      ['Part B · GK & Awareness', 'Indian polity, history, geography, general science, current affairs, awards, sports and static GK.'],
      ['Part C · Elementary Maths', 'Percentage, ratio, average, time & work, speed-distance, SI/CI, profit-loss, geometry, mensuration and data interpretation.'],
      ['Part D · English / Hindi', 'English: grammar, vocabulary, comprehension. Hindi: व्याकरण, शब्दावली, गद्यांश. Choose the language you score higher in.'],
    ],
    honestyTitle: 'How These Papers Are Prepared',
    honesty:
      'SSC does not publish a public archive of GD question papers. These 102 shifts are compiled from publicly available previous-year paper collections and every answer is verified question by question; solutions are written by RailwayPrep in Hindi and English. 11 shifts of the 2026 cycle are not publicly available, so the 2026 part covers 60 shifts — not every shift; the 2025 cycle adds all 42 shifts. Every shift has the full 80 questions of the exam pattern.',
    faqs: [
      { q: 'What is the SSC GD Constable exam pattern?', a: 'The CBT has 80 questions for 160 marks in 60 minutes: Reasoning, GK & Awareness, Elementary Maths and English/Hindi — 20 questions (40 marks) each. Every correct answer gives +2 marks and every wrong answer deducts 0.25 marks.' },
      { q: 'Is Part-D English or Hindi in SSC GD?', a: 'You choose one. Part-D English and Part-D Hindi are different question sets, not translations of each other. On RailwayPrep you pick your Part-D language on the test start screen and it stays locked for that attempt, like the real exam; Parts A–C can still be switched between Hindi and English.' },
      { q: 'How many SSC GD shifts are available here?', a: '102 shifts — 2026 cycle 60 + 2025 cycle 42 — as 102 full mocks, 408 sectional tests and 455 chapter-wise sets, 965 tests in total, 121 free. 11 shifts of the 2026 cycle are not publicly available.' },
      { q: 'Which SSC GD tests are free?', a: '121 tests are free: the free full papers and their sectional tests from the 2026 and 2025 cycles (including 28 April Shift 1, 28 April Shift 3 and 29 April Shift 3), plus Part 1 of every chapter-wise set. The remaining shifts and parts unlock with Pass Pro.' },
      { q: 'What are the SSC GD qualifying marks?', a: 'As per the official notice, the minimum qualifying percentage in the CBT is 30% for UR, 25% for OBC/EWS and 20% for all other categories. Final selection also includes PET/PST, medical examination and document verification.' },
    ],
    faqTitle: 'Frequently Asked Questions',
    counterpart: { href: '/hi/ssc-gd', route: 'hi/ssc-gd', label: 'हिंदी' },
    langLabel: 'English',
  },
  hi: {
    crumb: 'SSC GD कांस्टेबल',
    home: 'होम',
    badge: '102 शिफ्ट · 965 टेस्ट · 121 मुफ़्त',
    heading: 'SSC GD कांस्टेबल — परीक्षा पैटर्न, सिलेबस और पिछले वर्ष के मॉक टेस्ट',
    intro:
      'SSC GD कांस्टेबल के पिछले वर्ष के पेपर शिफ्ट-दर-शिफ्ट हल करें: 102 शिफ्ट (2026 चक्र 60 + 2025 चक्र 42) फुल मॉक, सेक्शनल टेस्ट और अध्यायवार सेट के रूप में — समाधान और लीडरबोर्ड के साथ 965 द्विभाषी (हिंदी + English) टेस्ट, असली CBT पैटर्न पर।',
    chips: ['80 प्रश्न', '160 अंक', '60 मिनट', '+2 / −0.25', 'Part-D: English या हिंदी'],
    tiles: [
      { icon: Play, title: 'मुफ़्त फुल मॉक', desc: '28 अप्रैल शिफ्ट 1 व 3 और 29 अप्रैल शिफ्ट 3 — पूरे 80 प्रश्नों के पेपर, सबके लिए मुफ़्त।', href: '/mock-tests?exam=ssc-gd', tab: 'mock-tests', opts: { year: 'ssc-gd' }, cta: 'मुफ़्त मॉक शुरू करें' },
      { icon: Layers, title: 'सेक्शनल + अध्यायवार', desc: '408 सेक्शनल टेस्ट और 455 अध्यायवार सेट। हर अध्याय का Part 1 मुफ़्त है।', href: '/mock-tests?exam=ssc-gd', tab: 'mock-tests', opts: { year: 'ssc-gd' }, cta: '965 टेस्ट देखें' },
      { icon: FileCheck2, title: 'आंसर की चेकर', desc: 'परीक्षा के बाद अपना SSC GD स्कोर, शिफ्ट रैंक और संभावित कटऑफ देखें।', href: '/tools/ssc-gd-answer-key-calculator', tab: 'tools/ssc-gd-answer-key-calculator', cta: 'चेकर खोलें' },
      { icon: Gauge, title: 'Railway डेली क्विज़', desc: 'Railway-केंद्रित डेली क्विज़: रोज़ 10 द्विभाषी प्रश्न — Reasoning, Maths और GK तेज़ रखें।', href: '/hi/daily-quiz', tab: 'hi/daily-quiz', cta: 'आज का क्विज़ खेलें' },
      { icon: Layers, title: 'अन्य SSC परीक्षा — SSC MTS', desc: 'SSC MTS की भी तैयारी कर रहे हैं? 2025 चक्र की सभी 36 शिफ्ट से 409 टेस्ट — फुल मॉक, सत्र, सेक्शनल और अध्यायवार सेट।', href: '/hi/ssc-mts', tab: 'hi/ssc-mts', cta: 'SSC MTS खोलें', wide: true },
    ],
    patternTitle: 'SSC GD CBT परीक्षा पैटर्न',
    patternNote: 'एक कंप्यूटर आधारित परीक्षा, मैट्रिक (10वीं) स्तर। Part-D में English या हिंदी आपकी पसंद है — दोनों अलग-अलग प्रश्न सेट हैं और चुनाव पूरे पेपर के लिए लॉक रहता है, बिल्कुल असली परीक्षा की तरह।',
    tableHead: ['भाग', 'विषय', 'प्रश्न', 'अंक'],
    rows: [
      ['A', 'सामान्य बुद्धिमत्ता व तर्कशक्ति (Reasoning)', '20', '40'],
      ['B', 'सामान्य ज्ञान व सामान्य जागरूकता (GK)', '20', '40'],
      ['C', 'प्रारंभिक गणित (Maths)', '20', '40'],
      ['D', 'English या हिंदी (आपकी पसंद)', '20', '40'],
      ['कुल', '80 प्रश्न · 60 मिनट · सही पर +2, गलत पर −0.25', '80', '160'],
    ],
    syllabusTitle: 'भाग-दर-भाग क्या पढ़ें',
    syllabus: [
      ['Part A · Reasoning', 'सादृश्यता, श्रृंखला, कोडिंग-डिकोडिंग, रक्त संबंध, दिशा, बैठक व्यवस्था, न्यायवाक्य, आकृति श्रृंखला और पेपर कटिंग।'],
      ['Part B · GK व जागरूकता', 'भारतीय राजव्यवस्था, इतिहास, भूगोल, सामान्य विज्ञान, करंट अफेयर्स, पुरस्कार, खेल और स्टैटिक GK।'],
      ['Part C · प्रारंभिक गणित', 'प्रतिशत, अनुपात, औसत, समय व कार्य, चाल-दूरी, साधारण/चक्रवृद्धि ब्याज, लाभ-हानि, ज्यामिति, क्षेत्रमिति और आंकड़ा विश्लेषण।'],
      ['Part D · English / हिंदी', 'English: grammar, vocabulary, comprehension. हिंदी: व्याकरण, शब्दावली, गद्यांश। जिस भाषा में अधिक अंक आएँ, वही चुनें।'],
    ],
    honestyTitle: 'ये पेपर कैसे तैयार किए गए हैं',
    honesty:
      'SSC GD के प्रश्न पत्रों का कोई सार्वजनिक संग्रह जारी नहीं करता। ये 60 शिफ्ट सार्वजनिक रूप से उपलब्ध पिछले वर्ष के पेपर संग्रहों से संकलित हैं और हर उत्तर प्रश्न-दर-प्रश्न सत्यापित है; समाधान RailwayPrep द्वारा हिंदी और English में लिखे गए हैं। 2026 चक्र की 11 शिफ्ट सार्वजनिक रूप से उपलब्ध नहीं हैं, इसलिए इस श्रृंखला में 60 शिफ्ट हैं — हर शिफ्ट नहीं। हर शिफ्ट में परीक्षा पैटर्न के पूरे 80 प्रश्न हैं।',
    faqs: [
      { q: 'SSC GD कांस्टेबल का परीक्षा पैटर्न क्या है?', a: 'CBT में 60 मिनट में 160 अंकों के 80 प्रश्न होते हैं: Reasoning, GK व जागरूकता, प्रारंभिक गणित और English/हिंदी — प्रत्येक 20 प्रश्न (40 अंक)। हर सही उत्तर पर +2 अंक और हर गलत उत्तर पर 0.25 अंक कटते हैं।' },
      { q: 'SSC GD में Part-D English होता है या हिंदी?', a: 'आप एक चुनते हैं। Part-D English और Part-D हिंदी अलग-अलग प्रश्न सेट हैं, एक-दूसरे का अनुवाद नहीं। RailwayPrep पर आप टेस्ट शुरू करने वाली स्क्रीन पर Part-D भाषा चुनते हैं और वह उस प्रयास के लिए लॉक रहती है, असली परीक्षा की तरह; Part A–C हिंदी और English के बीच बदले जा सकते हैं।' },
      { q: 'यहाँ SSC GD की कितनी शिफ्ट उपलब्ध हैं?', a: '2026 चक्र (अप्रैल–मई 2026 में आयोजित) की 60 शिफ्ट — 60 फुल मॉक, 408 सेक्शनल टेस्ट और 455 अध्यायवार सेट के रूप में, कुल 567 टेस्ट। 11 शिफ्ट सार्वजनिक रूप से उपलब्ध नहीं हैं, इसलिए यह चक्र की हर शिफ्ट नहीं है।' },
      { q: 'कौन-से SSC GD टेस्ट मुफ़्त हैं?', a: '121 टेस्ट मुफ़्त हैं: 28 अप्रैल शिफ्ट 1, 28 अप्रैल शिफ्ट 3 और 29 अप्रैल शिफ्ट 3 के फुल पेपर व सेक्शनल टेस्ट, साथ ही हर अध्यायवार सेट का Part 1। शेष शिफ्ट और भाग Pass Pro से खुलते हैं।' },
      { q: 'SSC GD में न्यूनतम अर्हक अंक कितने हैं?', a: 'आधिकारिक नोटिस के अनुसार CBT में न्यूनतम अर्हक प्रतिशत UR के लिए 30%, OBC/EWS के लिए 25% और अन्य सभी श्रेणियों के लिए 20% है। अंतिम चयन में PET/PST, चिकित्सा परीक्षा और दस्तावेज़ सत्यापन भी शामिल हैं।' },
    ],
    faqTitle: 'अक्सर पूछे जाने वाले प्रश्न',
    counterpart: { href: '/ssc-gd', route: 'ssc-gd', label: 'English' },
    langLabel: 'हिंदी',
  },
};

export default function SscGdLandingView({ routeKey = 'ssc-gd', onNavigateTab }) {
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
        <section className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4 mt-5" aria-label={lang === 'hi' ? 'SSC GD त्वरित लिंक' : 'SSC GD quick links'}>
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
