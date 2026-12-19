import React, { useEffect } from 'react';
import { ArrowRight, BookOpen, ChevronRight, FileCheck2, Gauge, Layers, Play, Sparkles, Trophy, UserPlus } from 'lucide-react';
import { buildBreadcrumbListSchema, buildFaqPageSchema, injectPageJsonLd } from '../utils/seoConfig';
import { SEO_PAGE, SEO_CARD, SEO_MUTED, SEO_HERO } from './SeoTemplateShell';

// SSC JE landing (/ssc-je, /hi/ssc-je). Civil branch live: Paper-I 12 shifts
// (2024x4, 2023x4, 2022x4) + Paper-II 2024+2023 = 14 papers, 174 tests
// (14 full + 36 sectional + 124 chapter parts, 41 chapters), 32 free.
// Paper-I qualifying 200Q/200/120min +1/-0.25 single timer; Paper-II merit
// 100Q/300/120min +3/-1. Paper-II 2025 (held 7 Apr 2026) free PDF not
// available — honestly excluded. Electrical/Mechanical coming next.
// SSC JE is separate from RRB JE everywhere. PYQ compilation, not official.
const COPY = {
  en: {
    crumb: 'SSC JE (Civil)',
    home: 'Home',
    badge: 'Civil Live · 14 Papers · 174 Tests · 32 Free',
    heading: 'SSC JE Civil Mock Tests — Paper-I + Paper-II Previous-Year Papers',
    intro:
      'Practise SSC JE (Junior Engineer) Civil previous-year papers shift by shift: Paper-I 12 shifts (2024: 4 shifts held 5–7 June 2024, 2023: 4 shifts held 9–11 October 2023, 2022: 4 shifts held 14–16 November 2022) plus Paper-II 2024 (6 November 2024) and 2023 (4 December 2023) — 14 papers as 14 full papers, 36 sectional tests and 124 chapter-wise sets across 41 chapters, 174 tests with bilingual solutions and leaderboard, 32 of them free. Paper-I is 200 questions for 200 marks in 120 minutes — Reasoning 50, General Awareness 50 and Civil Technical 100, +1 / −0.25, one single timer with no sectional split — and it is qualifying only. Paper-II is 100 Civil technical questions for 300 marks, +3 / −1, and it alone decides your final merit, so give it the most practice time. Electrical and Mechanical branches are coming next; SSC JE here is completely separate from RRB JE.',
    chips: ['Paper-I 200 Qs · 200 Marks · Qualifying', 'Paper-II 100 Qs · 300 Marks · Merit', '+1/−0.25 Paper-I · +3/−1 Paper-II', '120 + 120 Minutes', 'Hindi + English', 'Electrical & Mechanical Coming'],
    tiles: [
      { icon: Play, title: 'Civil Paper-I — 12 Shifts', desc: '2024, 2023 and 2022 cycles, 4 shifts each — full papers and Reasoning / GA / Civil Technical sectional tests. All 2024 Paper-I tests are free.', href: '/mock-tests?exam=ssc-je', tab: 'mock-tests', opts: { year: 'ssc-je' }, cta: 'Open SSC JE Tests' },
      { icon: Layers, title: 'Civil Paper-II — Merit Paper', desc: '2024 and 2023 Paper-II full papers: 100 Civil technical questions, 300 marks, +3 / −1. This paper alone decides merit — the 2024 paper is free.', href: '/mock-tests?exam=ssc-je', tab: 'mock-tests', opts: { year: 'ssc-je' }, cta: 'Open Paper-II' },
      { icon: BookOpen, title: 'Chapter-wise Civil Practice', desc: '124 chapter sets across 41 chapters — Surveying, Building Materials, RCC, Soil, Hydraulics, Transportation and more, pooled from all 14 papers. Civil chapter Part 1s are free.', href: '/mock-tests?exam=ssc-je', tab: 'mock-tests', opts: { year: 'ssc-je' }, cta: 'Open Chapter Tests' },
      { icon: UserPlus, title: 'Create Free Account', desc: 'Sign up free to save your scores, leaderboard rank, streak and mistake notebook across full, sectional and chapter-wise SSC JE tests.', href: '/signup', tab: 'signup', cta: 'Sign Up Free' },
      { icon: FileCheck2, title: 'Answer Key Checker', desc: 'Check your SSC JE Paper-I qualifying score and Paper-II merit marks out of 300 with branch and category-wise cutoff guidance.', href: '/tools/ssc-je-answer-key-calculator', tab: 'tools/ssc-je-answer-key-calculator', cta: 'Open Checker' },
      { icon: Trophy, title: 'SSC Leaderboard — JE Board', desc: 'Every test you submit joins the leaderboard automatically. See your All-India rank on the separate SSC JE board.', href: '/leaderboard', tab: 'leaderboard', cta: 'See Leaderboard' },
      { icon: Gauge, title: 'Electrical & Mechanical — Coming Next', desc: 'Electrical branch Paper-I + Paper-II is being prepared next, then Mechanical. Civil is live now; no Electrical or Mechanical tests are claimed yet. Other SSC exams — GD, MTS, CGL, CHSL, Delhi Police, Selection Post and Stenographer — are in the separate SSC section.', href: '/ssc-gd', tab: 'ssc-gd', cta: 'Open SSC GD', wide: true },
    ],
    patternTitle: 'SSC JE Exam Pattern — Paper-I Qualifying, Paper-II Merit',
    patternNote: 'From the 2026 cycle, SSC JE Paper-I is qualifying/shortlisting only and Paper-II alone decides final merit. Paper-I: 200 questions for 200 marks in 2 hours — General Intelligence & Reasoning 50, General Awareness 50 and branch Technical 100 — +1 for correct and −0.25 for wrong, one single timer with no sectional split. Paper-II: 100 branch technical questions for 300 marks in 2 hours, +3 for correct and −1 for wrong; the normalised Paper-II score out of 300 is the merit. Both papers are bilingual (Hindi + English). The 2026 cycle also carries JE (Telecom) and Scientific Assistant (IMD) posts through the same JE examination, with a separate IMD merit list. Check ssc.gov.in for the official notice and dates — no firm next-cycle date is claimed here.',
    tableHead: ['Paper', 'Subject', 'Questions', 'Marks'],
    rows: [
      ['Paper-I', 'General Intelligence & Reasoning', '50', '50'],
      ['Paper-I', 'General Awareness', '50', '50'],
      ['Paper-I', 'Civil Engineering (Technical) — qualifying paper total 200 Qs / 120 mins / +1, −0.25', '100', '100'],
      ['Paper-II', 'Civil Engineering (Technical) only — merit paper, 120 mins, +3 / −1', '100', '300'],
      ['Total', 'Paper-I qualifying + Paper-II merit (/300)', '300', '200 + 300'],
    ],
    syllabusTitle: 'What to Study, Paper by Paper',
    syllabus: [
      ['Paper-I · Reasoning (50)', 'Analogy, series, coding-decoding, syllogism, seating, mirror/water images and figure questions — chapter sets pool all 12 Paper-I shifts.'],
      ['Paper-I · General Awareness (50)', 'General science, geography, Indian polity and history, economy, current affairs and static GK.'],
      ['Paper-I + II · Civil Technical (100 + 100)', 'Surveying, building materials, RCC and steel design, soil and geotechnical, hydraulics, irrigation, transportation, environmental, estimating and costing — the merit subject, so practise it chapter-wise.'],
      ['Strategy · Qualifying vs Merit', 'Clear Paper-I safely, then put maximum time into Paper-II technical accuracy: every Paper-II question carries 3 marks with −1 negative, so guessing is costly.'],
    ],
    honestyTitle: 'How These Papers Are Prepared',
    honesty:
      'These are previous-year questions (PYQs) compiled for practice from previous-year paper collections, with the date and shift shown on every paper; answers are verified question by question and solutions are written by RailwayPrep in Hindi and English. This is a practice compilation by RailwayPrep, not an official SSC publication, and no paper here is claimed as an official paper. 14 Civil papers are included — Paper-I 12 shifts (2024, 2023, 2022) and Paper-II 2024 + 2023. The Paper-II 2025 paper (held 7 April 2026) is not available as a free PDF from checked sources, so it is not included yet. Every full paper is complete and fully scored; defective questions are replaced with labelled same-concept questions and figures are recreated so the pattern stays intact. Electrical and Mechanical branches are coming next and are not claimed as live. SSC JE is separate from RRB JE — Railway JE tests are in the Railway section.',
    faqs: [
      { q: 'What is the SSC JE exam pattern?', a: 'Paper-I: 200 questions, 200 marks, 120 minutes — Reasoning 50, General Awareness 50, Technical 100, +1 / −0.25, single timer, qualifying only. Paper-II: 100 technical questions, 300 marks, 120 minutes, +3 / −1 — Paper-II alone decides final merit.' },
      { q: 'Is SSC JE Paper-I qualifying only?', a: 'Yes, from the 2026 cycle Paper-I is qualifying/shortlisting only. Final merit is the normalised Paper-II score out of 300.' },
      { q: 'How many Civil papers and tests are available here?', a: '14 papers — Paper-I 12 shifts (2024, 2023 and 2022, 4 shifts each) and Paper-II 2024 + 2023 — as 14 full papers, 36 sectional tests and 124 chapter-wise sets across 41 chapters: 174 tests in total. Paper-II 2025 is not included yet because no free PDF was found.' },
      { q: 'Which SSC JE tests are free?', a: '32 tests are free: all 2024 Paper-I full and sectional tests (16), the 2024 Paper-II full paper, and Part 1 of every Civil Technical chapter set (15). The remaining 142 tests unlock with Pass Pro.' },
      { q: 'Are Electrical and Mechanical branches available?', a: 'Not yet — Civil is live now, Electrical is being prepared next and Mechanical after that. No Electrical or Mechanical tests are claimed until they are ready.' },
      { q: 'Is SSC JE the same as RRB JE?', a: 'No. SSC JE is conducted by the Staff Selection Commission for central government departments; RRB JE is a Railway examination. Both are kept completely separate on RailwayPrep.' },
    ],
    faqTitle: 'Frequently Asked Questions',
    counterpart: { href: '/hi/ssc-je', route: 'hi/ssc-je', label: 'हिंदी' },
    langLabel: 'English',
  },
  hi: {
    crumb: 'SSC JE (Civil)',
    home: 'होम',
    badge: 'Civil लाइव · 14 पेपर · 174 टेस्ट · 32 मुफ़्त',
    heading: 'SSC JE Civil मॉक टेस्ट — Paper-I + Paper-II पिछले वर्ष के पेपर',
    intro:
      'SSC JE (Junior Engineer) Civil के पिछले वर्ष के पेपर शिफ्ट-दर-शिफ्ट हल करें: Paper-I 12 शिफ्ट (2024: 5–7 जून 2024 की 4 शिफ्ट, 2023: 9–11 अक्टूबर 2023 की 4 शिफ्ट, 2022: 14–16 नवंबर 2022 की 4 शिफ्ट) और Paper-II 2024 (6 नवंबर 2024) व 2023 (4 दिसंबर 2023) — 14 पेपर, 14 फुल पेपर, 36 सेक्शनल टेस्ट और 41 अध्यायों के 124 अध्यायवार सेट के रूप में, द्विभाषी समाधान और लीडरबोर्ड के साथ कुल 174 टेस्ट, जिनमें 32 मुफ़्त हैं। Paper-I 120 मिनट में 200 अंकों के 200 प्रश्न का है — तर्कशक्ति 50, सामान्य जागरूकता 50 और Civil Technical 100, +1 / −0.25, एक ही टाइमर, कोई सेक्शनल विभाजन नहीं — और यह केवल अर्हक है। Paper-II 300 अंकों के 100 Civil तकनीकी प्रश्न का है, +3 / −1, और यही आपकी अंतिम मेरिट तय करता है, इसलिए सबसे अधिक अभ्यास समय इसी को दें। Electrical व Mechanical शाखाएँ आगे आ रही हैं; यहाँ SSC JE, RRB JE से पूरी तरह अलग है।',
    chips: ['Paper-I 200 प्रश्न · 200 अंक · अर्हक', 'Paper-II 100 प्रश्न · 300 अंक · मेरिट', '+1/−0.25 Paper-I · +3/−1 Paper-II', '120 + 120 मिनट', 'हिंदी + English', 'Electrical व Mechanical आगे'],
    tiles: [
      { icon: Play, title: 'Civil Paper-I — 12 शिफ्ट', desc: '2024, 2023 और 2022 चक्र, हर एक की 4 शिफ्ट — फुल पेपर और Reasoning / GA / Civil Technical सेक्शनल टेस्ट। 2024 Paper-I के सभी टेस्ट मुफ़्त हैं।', href: '/mock-tests?exam=ssc-je', tab: 'mock-tests', opts: { year: 'ssc-je' }, cta: 'SSC JE टेस्ट खोलें' },
      { icon: Layers, title: 'Civil Paper-II — मेरिट पेपर', desc: '2024 और 2023 Paper-II फुल पेपर: 100 Civil तकनीकी प्रश्न, 300 अंक, +3 / −1। यही पेपर मेरिट तय करता है — 2024 पेपर मुफ़्त है।', href: '/mock-tests?exam=ssc-je', tab: 'mock-tests', opts: { year: 'ssc-je' }, cta: 'Paper-II खोलें' },
      { icon: BookOpen, title: 'अध्यायवार Civil अभ्यास', desc: '41 अध्यायों के 124 अध्याय सेट — Surveying, Building Materials, RCC, Soil, Hydraulics, Transportation आदि, सभी 14 पेपरों से जुड़े। Civil अध्याय Part 1 मुफ़्त हैं।', href: '/mock-tests?exam=ssc-je', tab: 'mock-tests', opts: { year: 'ssc-je' }, cta: 'अध्याय टेस्ट खोलें' },
      { icon: UserPlus, title: 'मुफ़्त खाता बनाएँ', desc: 'मुफ़्त साइन अप करें और फुल, सेक्शनल व अध्यायवार SSC JE टेस्ट में अपने स्कोर, लीडरबोर्ड रैंक, स्ट्रीक और गलती नोटबुक सहेजें।', href: '/signup', tab: 'signup', cta: 'मुफ़्त साइन अप करें' },
      { icon: FileCheck2, title: 'आंसर की चेकर', desc: 'अपना SSC JE Paper-I अर्हक स्कोर और 300 में से Paper-II मेरिट अंक देखें, शाखा व श्रेणी-वार कटऑफ मार्गदर्शन के साथ।', href: '/tools/ssc-je-answer-key-calculator', tab: 'tools/ssc-je-answer-key-calculator', cta: 'चेकर खोलें' },
      { icon: Trophy, title: 'SSC लीडरबोर्ड — JE बोर्ड', desc: 'आपका हर सबमिट किया टेस्ट अपने आप लीडरबोर्ड में जुड़ता है। अलग SSC JE बोर्ड पर अपनी अखिल भारतीय रैंक देखें।', href: '/leaderboard', tab: 'leaderboard', cta: 'लीडरबोर्ड देखें' },
      { icon: Gauge, title: 'Electrical व Mechanical — आगे आ रहे हैं', desc: 'Electrical शाखा Paper-I + Paper-II आगे तैयार हो रही है, फिर Mechanical। Civil अभी लाइव है; Electrical या Mechanical टेस्ट का कोई दावा अभी नहीं है। अन्य SSC परीक्षा — GD, MTS, CGL, CHSL, Delhi Police, Selection Post, Stenographer व JE Civil — अलग SSC अनुभाग में हैं।', href: '/hi/ssc-gd', tab: 'hi/ssc-gd', cta: 'SSC GD खोलें', wide: true },
    ],
    patternTitle: 'SSC JE परीक्षा पैटर्न — Paper-I अर्हक, Paper-II मेरिट',
    patternNote: '2026 चक्र से SSC JE Paper-I केवल अर्हक/शॉर्टलिस्टिंग है और Paper-II अकेला अंतिम मेरिट तय करता है। Paper-I: 2 घंटे में 200 अंकों के 200 प्रश्न — सामान्य बुद्धिमत्ता व तर्कशक्ति 50, सामान्य जागरूकता 50 और शाखा Technical 100 — सही पर +1, गलत पर −0.25, एक ही टाइमर, कोई सेक्शनल विभाजन नहीं। Paper-II: 2 घंटे में 300 अंकों के 100 शाखा तकनीकी प्रश्न, सही पर +3, गलत पर −1; 300 में से सामान्यीकृत Paper-II स्कोर ही मेरिट है। दोनों पेपर द्विभाषी (हिंदी + English) होते हैं। 2026 चक्र में JE (Telecom) और Scientific Assistant (IMD) पद भी इसी JE परीक्षा से हैं, IMD की अलग मेरिट सूची के साथ। आधिकारिक नोटिस व तिथियों के लिए ssc.gov.in देखें — यहाँ अगले चक्र की कोई निश्चित तिथि नहीं बताई गई है।',
    tableHead: ['पेपर', 'विषय', 'प्रश्न', 'अंक'],
    rows: [
      ['Paper-I', 'सामान्य बुद्धिमत्ता व तर्कशक्ति', '50', '50'],
      ['Paper-I', 'सामान्य जागरूकता', '50', '50'],
      ['Paper-I', 'Civil Engineering (Technical) — अर्हक पेपर कुल 200 प्रश्न / 120 मिनट / +1, −0.25', '100', '100'],
      ['Paper-II', 'केवल Civil Engineering (Technical) — मेरिट पेपर, 120 मिनट, +3 / −1', '100', '300'],
      ['कुल', 'Paper-I अर्हक + Paper-II मेरिट (/300)', '300', '200 + 300'],
    ],
    syllabusTitle: 'पेपर-दर-पेपर क्या पढ़ें',
    syllabus: [
      ['Paper-I · तर्कशक्ति (50)', 'सादृश्यता, श्रृंखला, कोडिंग-डिकोडिंग, न्यायवाक्य, बैठक व्यवस्था, दर्पण/जल प्रतिबिंब और आकृति प्रश्न — अध्याय सेट सभी 12 Paper-I शिफ्ट जोड़ते हैं।'],
      ['Paper-I · सामान्य जागरूकता (50)', 'सामान्य विज्ञान, भूगोल, भारतीय राजव्यवस्था व इतिहास, अर्थव्यवस्था, समसामयिक घटनाएँ व स्थैतिक GK।'],
      ['Paper-I + II · Civil Technical (100 + 100)', 'Surveying, building materials, RCC व steel design, soil व geotechnical, hydraulics, irrigation, transportation, environmental, estimating व costing — मेरिट विषय, इसलिए अध्यायवार अभ्यास करें।'],
      ['रणनीति · अर्हक बनाम मेरिट', 'Paper-I सुरक्षित रूप से पार करें, फिर अधिकतम समय Paper-II तकनीकी सटीकता पर लगाएँ: Paper-II का हर प्रश्न 3 अंक का है और −1 ऋणात्मक है, इसलिए अनुमान महँगा पड़ता है।'],
    ],
    honestyTitle: 'ये पेपर कैसे तैयार किए गए हैं',
    honesty:
      'ये पिछले वर्ष के प्रश्न (PYQ) हैं, जो अभ्यास के लिए पिछले वर्ष के पेपर संग्रहों से संकलित हैं और हर पेपर पर तिथि व शिफ्ट दी गई है; हर उत्तर प्रश्न-दर-प्रश्न सत्यापित है और समाधान RailwayPrep द्वारा हिंदी और English में लिखे गए हैं। यह RailwayPrep का अभ्यास संकलन है, SSC का आधिकारिक प्रकाशन नहीं, और यहाँ किसी पेपर को आधिकारिक पेपर नहीं बताया गया है। 14 Civil पेपर शामिल हैं — Paper-I 12 शिफ्ट (2024, 2023, 2022) और Paper-II 2024 + 2023। Paper-II 2025 पेपर (7 अप्रैल 2026 को आयोजित) जाँचे गए स्रोतों से मुफ़्त PDF के रूप में उपलब्ध नहीं है, इसलिए अभी शामिल नहीं है। हर फुल पेपर पूरा है और पूरी तरह स्कोर होता है; त्रुटिपूर्ण प्रश्नों को चिह्नित समान-अवधारणा प्रश्नों से बदला गया है और आकृतियाँ फिर से बनाई गई हैं ताकि पैटर्न बना रहे। Electrical व Mechanical शाखाएँ आगे आ रही हैं और लाइव नहीं बताई गई हैं। SSC JE, RRB JE से अलग है — Railway JE टेस्ट Railway अनुभाग में हैं।',
    faqs: [
      { q: 'SSC JE का परीक्षा पैटर्न क्या है?', a: 'Paper-I: 200 प्रश्न, 200 अंक, 120 मिनट — तर्कशक्ति 50, सामान्य जागरूकता 50, Technical 100, +1 / −0.25, एक टाइमर, केवल अर्हक। Paper-II: 100 तकनीकी प्रश्न, 300 अंक, 120 मिनट, +3 / −1 — Paper-II अकेला अंतिम मेरिट तय करता है।' },
      { q: 'क्या SSC JE Paper-I केवल अर्हक है?', a: 'हाँ, 2026 चक्र से Paper-I केवल अर्हक/शॉर्टलिस्टिंग है। अंतिम मेरिट 300 में से सामान्यीकृत Paper-II स्कोर है।' },
      { q: 'यहाँ कितने Civil पेपर और टेस्ट उपलब्ध हैं?', a: '14 पेपर — Paper-I 12 शिफ्ट (2024, 2023 व 2022, हर एक की 4 शिफ्ट) और Paper-II 2024 + 2023 — 14 फुल पेपर, 36 सेक्शनल टेस्ट और 41 अध्यायों के 124 अध्यायवार सेट के रूप में: कुल 174 टेस्ट। Paper-II 2025 अभी शामिल नहीं है क्योंकि कोई मुफ़्त PDF नहीं मिला।' },
      { q: 'कौन-से SSC JE टेस्ट मुफ़्त हैं?', a: '32 टेस्ट मुफ़्त हैं: 2024 Paper-I के सभी फुल व सेक्शनल टेस्ट (16), 2024 Paper-II फुल पेपर और हर Civil Technical अध्याय सेट का Part 1 (15)। शेष 142 टेस्ट Pass Pro से खुलते हैं।' },
      { q: 'क्या Electrical और Mechanical शाखाएँ उपलब्ध हैं?', a: 'अभी नहीं — Civil अभी लाइव है, Electrical आगे तैयार हो रही है और उसके बाद Mechanical। तैयार होने तक Electrical या Mechanical टेस्ट का कोई दावा नहीं है।' },
      { q: 'क्या SSC JE और RRB JE एक ही हैं?', a: 'नहीं। SSC JE कर्मचारी चयन आयोग द्वारा केंद्र सरकार विभागों के लिए है; RRB JE Railway परीक्षा है। RailwayPrep पर दोनों पूरी तरह अलग रखे गए हैं।' },
    ],
    faqTitle: 'अक्सर पूछे जाने वाले प्रश्न',
    counterpart: { href: '/ssc-je', route: 'ssc-je', label: 'English' },
    langLabel: 'हिंदी',
  },
};

export default function SscJeLandingView({ routeKey = 'ssc-je', onNavigateTab }) {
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
              {lang === 'hi' ? 'द्विभाषी (हिंदी + English) CBT · Civil लाइव' : 'Bilingual (Hindi + English) CBT · Civil Live'}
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
        <section className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4 mt-5" aria-label={lang === 'hi' ? 'SSC JE त्वरित लिंक' : 'SSC JE quick links'}>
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
