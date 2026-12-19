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
 hc: {
  en: {
    crumb: 'SSC Delhi Police Head Constable', home: 'Home',
    badge: 'Ministerial 23 Shifts + AWO/TPO 6 Shifts · 303 Tests · 70 Free',
    heading: 'SSC Delhi Police Head Constable Mock Tests — Ministerial + AWO/TPO',
    intro: 'Practise SSC Delhi Police Head Constable previous-year papers: Ministerial 23 shifts (10–20 Oct 2022) and AWO/TPO 6 shifts (27–28 Oct 2022) — 29 full papers, 145 sectional tests and 129 chapter-wise sets, 303 tests with bilingual solutions and leaderboard, 70 free. Both posts have a 100-question, 100-mark, 90-minute CBT with +1 for correct and −0.25 for wrong. Ministerial: General Awareness 20, Quantitative Aptitude 20, General Intelligence 25, English 25 (English only) and Computer 10, followed by typing. AWO/TPO: General Awareness 20, General Science 25, Mathematics 25, Reasoning 20 and Computer 10, followed by a dictation/trade test. Use the free typing and dictation practice tool as well. The next cycle date has not been announced — check ssc.gov.in.',
    chips: ['100 Qs · 100 Marks · 90 Mins','+1 / −0.25','Ministerial 23 Shifts','AWO/TPO 6 Shifts','Typing + Dictation Tool Free'],
    tiles: [
      { icon: Play, title: 'Free Head Constable Tests', desc: 'Latest Ministerial and AWO/TPO full papers, their sectional tests and selected chapter sets are free: 70 free tests.', href: '/mock-tests?exam=ssc-dp-head-constable', tab: 'mock-tests', opts: { year: 'ssc-dp-head-constable' }, cta: 'Start Free Test' },
      { icon: PenLine, title: 'Typing + Dictation Practice Tool', desc: 'Ministerial English/Hindi typing passages and AWO/TPO dictation practice with timer and speed check. Free, no login.', href: '/tools/ssc-dp-head-constable-skill-test', tab: 'tools/ssc-dp-head-constable-skill-test', cta: 'Open Skill Tool' },
      { icon: UserPlus, title: 'Create Free Account', desc: 'Sign up free to save scores, leaderboard rank, streak and mistake notebook.', href: '/signup', tab: 'signup', cta: 'Sign Up Free' },
      { icon: Layers, title: 'Sectional + Chapter-wise Sets', desc: '145 sectional tests and 129 chapter-wise sets across both posts.', href: '/mock-tests?exam=ssc-dp-head-constable', tab: 'mock-tests', opts: { year: 'ssc-dp-head-constable' }, cta: 'Browse 303 Tests' },
      { icon: FileCheck2, title: 'Answer Key Checker', desc: 'Check your CBE score with +1 / −0.25 marking for Ministerial and AWO/TPO.', href: '/tools/ssc-delhi-police-head-constable-answer-key-calculator', tab: 'tools/ssc-delhi-police-head-constable-answer-key-calculator', cta: 'Open Checker' },
      { icon: Trophy, title: 'SSC Leaderboard — Head Constable Board', desc: 'Every submitted test joins the leaderboard automatically on the separate SSC board.', href: '/leaderboard', tab: 'leaderboard', cta: 'See Leaderboard' },
    ],
    patternTitle: 'Exam Pattern — Ministerial and AWO/TPO CBT',
    patternNote: 'Both CBTs are 100 questions for 100 marks in 90 minutes, +1 / −0.25, bilingual Hindi + English except the Ministerial English part which stays in English. Ministerial merit includes the typing stage; AWO/TPO has a qualifying dictation/trade stage. Confirm the current official notice on ssc.gov.in.',
    tableHead: ['Post','Subject','Questions','Marks'],
    rows: [['Ministerial','GA 20 + Quant 20 + GI 25 + English 25 + Computer 10','100','100'],['AWO/TPO','GA 20 + Science 25 + Maths 25 + Reasoning 20 + Computer 10','100','100'],['Skill','Typing (Ministerial) / Dictation (AWO/TPO)','Qualifying/merit stage','—']],
    syllabusTitle: 'What to Study, Part by Part',
    syllabus: [['Ministerial','General Awareness, Quantitative Aptitude, General Intelligence, English Language and Computer Fundamentals, plus English/Hindi typing practice.'],['AWO/TPO','General Awareness, General Science (Physics/Chemistry), Mathematics, Reasoning and Computer Fundamentals, plus dictation practice.']],
    honestyTitle: 'How These Papers Are Prepared',
    honesty: 'Previous-year questions compiled for practice from previous-year paper collections, held date and shift on every paper, answers verified question by question, solutions written by RailwayPrep. This is a practice compilation, not an official SSC publication. The series honestly covers Ministerial 23 shifts and AWO/TPO 6 shifts of the 2022 cycle; newer-cycle compiled papers are not claimed. Typing/dictation passages are original RailwayPrep practice content, clearly labelled.',
    faqs: [{q:'How many shifts and tests are available?',a:'Ministerial 23 shifts and AWO/TPO 6 shifts (2022 cycle): 29 full, 145 sectional and 129 chapter-wise tests — 303 tests, 70 free.'},{q:'What is the marking scheme?',a:'+1 for correct, −0.25 for wrong, 100 questions, 100 marks, 90 minutes for both posts.'},{q:'Is the skill tool free?',a:'Yes. Ministerial typing and AWO/TPO dictation practice passages are free with timer and speed check.'}],
    faqTitle: 'Frequently Asked Questions', counterpart: { href: '/hi/ssc-delhi-police-head-constable', route: 'hi/ssc-delhi-police-head-constable', label: 'हिंदी' }, langLabel: 'English',
  },
  hi: {
    crumb: 'SSC Delhi Police Head Constable', home: 'होम',
    badge: 'Ministerial 23 शिफ्ट + AWO/TPO 6 शिफ्ट · 303 टेस्ट · 70 मुफ़्त',
    heading: 'SSC Delhi Police Head Constable मॉक टेस्ट — Ministerial + AWO/TPO',
    intro: 'SSC Delhi Police Head Constable के पिछले वर्ष के पेपर हल करें: Ministerial 23 शिफ्ट (10–20 अक्टूबर 2022) और AWO/TPO 6 शिफ्ट (27–28 अक्टूबर 2022) — 29 फुल पेपर, 145 सेक्शनल और 129 अध्यायवार सेट, द्विभाषी समाधान व लीडरबोर्ड सहित 303 टेस्ट, 70 मुफ़्त। दोनों पदों की CBT 100 प्रश्न, 100 अंक, 90 मिनट की है, सही पर +1 और गलत पर −0.25। Ministerial: General Awareness 20, Quantitative Aptitude 20, General Intelligence 25, English 25 (केवल English), Computer 10, फिर टाइपिंग। AWO/TPO: General Awareness 20, General Science 25, Mathematics 25, Reasoning 20, Computer 10, फिर डिक्टेशन/ट्रेड टेस्ट। मुफ़्त टाइपिंग व डिक्टेशन अभ्यास टूल भी उपयोग करें। अगले चक्र की तिथि घोषित नहीं है — ssc.gov.in देखें।',
    chips: ['100 प्रश्न · 100 अंक · 90 मिनट','+1 / −0.25','Ministerial 23 शिफ्ट','AWO/TPO 6 शिफ्ट','टाइपिंग + डिक्टेशन टूल मुफ़्त'],
    tiles: [
      { icon: Play, title: 'मुफ़्त Head Constable टेस्ट', desc: 'नवीनतम Ministerial व AWO/TPO फुल पेपर, सेक्शनल और चयनित अध्याय सेट मुफ़्त: 70 मुफ़्त टेस्ट।', href: '/mock-tests?exam=ssc-dp-head-constable', tab: 'mock-tests', opts: { year: 'ssc-dp-head-constable' }, cta: 'मुफ़्त टेस्ट शुरू करें' },
      { icon: PenLine, title: 'टाइपिंग + डिक्टेशन अभ्यास टूल', desc: 'Ministerial English/हिंदी टाइपिंग गद्यांश और AWO/TPO डिक्टेशन अभ्यास, टाइमर व गति जाँच सहित। मुफ़्त।', href: '/tools/ssc-dp-head-constable-skill-test', tab: 'tools/ssc-dp-head-constable-skill-test', cta: 'स्किल टूल खोलें' },
      { icon: UserPlus, title: 'मुफ़्त खाता बनाएँ', desc: 'स्कोर, लीडरबोर्ड रैंक, स्ट्रीक और गलती नोटबुक सहेजने के लिए मुफ़्त साइन अप करें।', href: '/signup', tab: 'signup', cta: 'मुफ़्त साइन अप करें' },
      { icon: Layers, title: 'सेक्शनल + अध्यायवार सेट', desc: 'दोनों पदों के 145 सेक्शनल और 129 अध्यायवार सेट।', href: '/mock-tests?exam=ssc-dp-head-constable', tab: 'mock-tests', opts: { year: 'ssc-dp-head-constable' }, cta: '303 टेस्ट देखें' },
      { icon: FileCheck2, title: 'आंसर की चेकर', desc: '+1 / −0.25 अंकन से Ministerial व AWO/TPO CBE स्कोर देखें।', href: '/tools/ssc-delhi-police-head-constable-answer-key-calculator', tab: 'tools/ssc-delhi-police-head-constable-answer-key-calculator', cta: 'चेकर खोलें' },
      { icon: Trophy, title: 'SSC लीडरबोर्ड — Head Constable बोर्ड', desc: 'हर सबमिट टेस्ट अपने आप अलग SSC बोर्ड लीडरबोर्ड में जुड़ता है।', href: '/leaderboard', tab: 'leaderboard', cta: 'लीडरबोर्ड देखें' },
    ],
    patternTitle: 'परीक्षा पैटर्न — Ministerial व AWO/TPO CBT',
    patternNote: 'दोनों CBT 90 मिनट में 100 अंकों के 100 प्रश्न हैं, +1 / −0.25, Ministerial English भाग को छोड़कर द्विभाषी हिंदी + English। Ministerial मेरिट में टाइपिंग चरण शामिल है; AWO/TPO में अर्हक डिक्टेशन/ट्रेड चरण है। वर्तमान आधिकारिक नोटिस ssc.gov.in पर देखें।',
    tableHead: ['पद','विषय','प्रश्न','अंक'],
    rows: [['Ministerial','GA 20 + Quant 20 + GI 25 + English 25 + Computer 10','100','100'],['AWO/TPO','GA 20 + Science 25 + Maths 25 + Reasoning 20 + Computer 10','100','100'],['स्किल','टाइपिंग (Ministerial) / डिक्टेशन (AWO/TPO)','अर्हक/मेरिट चरण','—']],
    syllabusTitle: 'भाग-दर-भाग क्या पढ़ें',
    syllabus: [['Ministerial','General Awareness, Quantitative Aptitude, General Intelligence, English Language, Computer Fundamentals और English/हिंदी टाइपिंग अभ्यास।'],['AWO/TPO','General Awareness, General Science (Physics/Chemistry), Mathematics, Reasoning, Computer Fundamentals और डिक्टेशन अभ्यास।']],
    honestyTitle: 'ये पेपर कैसे तैयार किए गए हैं',
    honesty: 'अभ्यास के लिए पिछले वर्ष के पेपर संग्रहों से संकलित PYQ, हर पेपर पर तिथि व शिफ्ट, हर उत्तर सत्यापित, समाधान RailwayPrep द्वारा लिखे। यह अभ्यास संकलन है, SSC का आधिकारिक प्रकाशन नहीं। श्रृंखला ईमानदारी से 2022 चक्र की Ministerial 23 व AWO/TPO 6 शिफ्ट कवर करती है; नए चक्र के संकलित पेपर का दावा नहीं है। टाइपिंग/डिक्टेशन गद्यांश मौलिक RailwayPrep अभ्यास सामग्री हैं, स्पष्ट लेबल सहित।',
    faqs: [{q:'कितनी शिफ्ट और कितने टेस्ट हैं?',a:'Ministerial 23 व AWO/TPO 6 शिफ्ट (2022 चक्र): 29 फुल, 145 सेक्शनल, 129 अध्यायवार — 303 टेस्ट, 70 मुफ़्त।'},{q:'अंकन योजना क्या है?',a:'सही पर +1, गलत पर −0.25, दोनों पदों के लिए 100 प्रश्न, 100 अंक, 90 मिनट।'},{q:'क्या स्किल टूल मुफ़्त है?',a:'हाँ। Ministerial टाइपिंग व AWO/TPO डिक्टेशन अभ्यास गद्यांश टाइमर व गति जाँच सहित मुफ़्त हैं।'}],
    faqTitle: 'अक्सर पूछे जाने वाले प्रश्न', counterpart: { href: '/ssc-delhi-police-head-constable', route: 'ssc-delhi-police-head-constable', label: 'English' }, langLabel: 'हिंदी',
  },
 },
 driver: {
  en: {
    crumb: 'SSC Delhi Police Constable (Driver)', home: 'Home',
    badge: '3 Shifts · 29 Tests · 9 Free',
    heading: 'SSC Delhi Police Driver Mock Tests — 3 Shifts',
    intro: 'Practise SSC Delhi Police Constable (Driver) previous-year papers: 3 shifts held 21 Oct 2022 — 3 full papers, 12 sectional tests and 14 chapter-wise sets, 29 tests with bilingual solutions and leaderboard, 9 free. The CBT is 100 questions for 100 marks in 90 minutes, +1 / −0.25: General Awareness 20, General Intelligence 20, Numerical Ability 10 and Road Sense, Vehicle Maintenance, Traffic Rules/Signals and Pollution 50 — half the paper is driving knowledge, so traffic signs and road rules decide rank. A driving/trade test follows. The next cycle date has not been announced — check ssc.gov.in.',
    chips: ['100 Qs · 100 Marks · 90 Mins','+1 / −0.25','Road Sense & Traffic 50','3 Shifts'],
    tiles: [
      { icon: Play, title: 'Free Driver Tests', desc: 'Shift 1 full paper, its sectional tests and selected chapter sets are free: 9 free tests.', href: '/mock-tests?exam=ssc-dp-driver', tab: 'mock-tests', opts: { year: 'ssc-dp-driver' }, cta: 'Start Free Test' },
      { icon: Layers, title: 'Sectional + Chapter-wise Sets', desc: '12 sectional tests and 14 chapter-wise sets, with Road Sense & Traffic chapter pools.', href: '/mock-tests?exam=ssc-dp-driver', tab: 'mock-tests', opts: { year: 'ssc-dp-driver' }, cta: 'Browse 29 Tests' },
      { icon: UserPlus, title: 'Create Free Account', desc: 'Sign up free to save scores, leaderboard rank and streak.', href: '/signup', tab: 'signup', cta: 'Sign Up Free' },
      { icon: FileCheck2, title: 'Answer Key Checker', desc: 'Check your CBE score with +1 / −0.25 marking.', href: '/tools/ssc-delhi-police-driver-answer-key-calculator', tab: 'tools/ssc-delhi-police-driver-answer-key-calculator', cta: 'Open Checker' },
      { icon: Trophy, title: 'SSC Leaderboard — Driver Board', desc: 'Every submitted test joins the leaderboard automatically.', href: '/leaderboard', tab: 'leaderboard', cta: 'See Leaderboard' },
    ],
    patternTitle: 'Exam Pattern — Driver CBT',
    patternNote: '100 questions, 100 marks, 90 minutes, +1 / −0.25, bilingual Hindi + English. Road Sense, Vehicle Maintenance, Traffic Rules/Signals, Vehicle and Environmental Pollution carry 50 of 100 marks. A driving/trade test follows the CBT. Confirm the current official notice on ssc.gov.in.',
    tableHead: ['Part','Subject','Questions','Marks'],
    rows: [['Part-A','General Awareness','20','20'],['Part-B','General Intelligence','20','20'],['Part-C','Numerical Ability','10','10'],['Part-D','Road Sense, Vehicle, Traffic Rules/Signals, Pollution','50','50']],
    syllabusTitle: 'What to Study, Part by Part',
    syllabus: [['Road Sense & Traffic (50)','Traffic signs, signals, road markings, vehicle maintenance, driving rules, pollution norms and safety. Half the paper — master this first.'],['GA + GI + Numerical (50)','General Awareness, General Intelligence reasoning and basic Numerical Ability.']],
    honestyTitle: 'How These Papers Are Prepared',
    honesty: 'Previous-year questions compiled for practice, held date and shift on every paper, answers verified, solutions by RailwayPrep. Practice compilation, not an official SSC publication. Honestly covers 3 shifts of the 2022 cycle; newer-cycle compiled papers are not claimed.',
    faqs: [{q:'How many shifts and tests?',a:'3 shifts (21 Oct 2022): 3 full, 12 sectional, 14 chapter-wise — 29 tests, 9 free.'},{q:'Which part carries most marks?',a:'Road Sense, Vehicle Maintenance, Traffic Rules/Signals and Pollution: 50 of 100 marks.'}],
    faqTitle: 'Frequently Asked Questions', counterpart: { href: '/hi/ssc-delhi-police-driver', route: 'hi/ssc-delhi-police-driver', label: 'हिंदी' }, langLabel: 'English',
  },
  hi: {
    crumb: 'SSC Delhi Police Constable (Driver)', home: 'होम',
    badge: '3 शिफ्ट · 29 टेस्ट · 9 मुफ़्त',
    heading: 'SSC Delhi Police Driver मॉक टेस्ट — 3 शिफ्ट',
    intro: 'SSC Delhi Police Constable (Driver) के पिछले वर्ष के पेपर हल करें: 21 अक्टूबर 2022 की 3 शिफ्ट — 3 फुल पेपर, 12 सेक्शनल और 14 अध्यायवार सेट, द्विभाषी समाधान व लीडरबोर्ड सहित 29 टेस्ट, 9 मुफ़्त। CBT 90 मिनट में 100 अंकों के 100 प्रश्न है, +1 / −0.25: General Awareness 20, General Intelligence 20, Numerical Ability 10 और Road Sense, Vehicle Maintenance, Traffic Rules/Signals व Pollution 50 — आधा पेपर ड्राइविंग ज्ञान है, इसलिए ट्रैफिक साइन व सड़क नियम ही रैंक तय करते हैं। इसके बाद ड्राइविंग/ट्रेड टेस्ट होता है। अगले चक्र की तिथि घोषित नहीं है — ssc.gov.in देखें।',
    chips: ['100 प्रश्न · 100 अंक · 90 मिनट','+1 / −0.25','Road Sense व Traffic 50','3 शिफ्ट'],
    tiles: [
      { icon: Play, title: 'मुफ़्त Driver टेस्ट', desc: 'Shift 1 फुल पेपर, सेक्शनल और चयनित अध्याय सेट मुफ़्त: 9 मुफ़्त टेस्ट।', href: '/mock-tests?exam=ssc-dp-driver', tab: 'mock-tests', opts: { year: 'ssc-dp-driver' }, cta: 'मुफ़्त टेस्ट शुरू करें' },
      { icon: Layers, title: 'सेक्शनल + अध्यायवार सेट', desc: '12 सेक्शनल और 14 अध्यायवार सेट, Road Sense व Traffic अध्याय पूल सहित।', href: '/mock-tests?exam=ssc-dp-driver', tab: 'mock-tests', opts: { year: 'ssc-dp-driver' }, cta: '29 टेस्ट देखें' },
      { icon: UserPlus, title: 'मुफ़्त खाता बनाएँ', desc: 'स्कोर, लीडरबोर्ड रैंक और स्ट्रीक सहेजने के लिए मुफ़्त साइन अप करें।', href: '/signup', tab: 'signup', cta: 'मुफ़्त साइन अप करें' },
      { icon: FileCheck2, title: 'आंसर की चेकर', desc: '+1 / −0.25 अंकन से CBE स्कोर देखें।', href: '/tools/ssc-delhi-police-driver-answer-key-calculator', tab: 'tools/ssc-delhi-police-driver-answer-key-calculator', cta: 'चेकर खोलें' },
      { icon: Trophy, title: 'SSC लीडरबोर्ड — Driver बोर्ड', desc: 'हर सबमिट टेस्ट अपने आप लीडरबोर्ड में जुड़ता है।', href: '/leaderboard', tab: 'leaderboard', cta: 'लीडरबोर्ड देखें' },
    ],
    patternTitle: 'परीक्षा पैटर्न — Driver CBT',
    patternNote: '100 प्रश्न, 100 अंक, 90 मिनट, +1 / −0.25, द्विभाषी हिंदी + English। Road Sense, Vehicle Maintenance, Traffic Rules/Signals, Vehicle व Environmental Pollution के 100 में से 50 अंक हैं। CBT के बाद ड्राइविंग/ट्रेड टेस्ट होता है। वर्तमान आधिकारिक नोटिस ssc.gov.in पर देखें।',
    tableHead: ['भाग','विषय','प्रश्न','अंक'],
    rows: [['Part-A','General Awareness','20','20'],['Part-B','General Intelligence','20','20'],['Part-C','Numerical Ability','10','10'],['Part-D','Road Sense, Vehicle, Traffic Rules/Signals, Pollution','50','50']],
    syllabusTitle: 'भाग-दर-भाग क्या पढ़ें',
    syllabus: [['Road Sense व Traffic (50)','ट्रैफिक साइन, सिग्नल, सड़क चिह्न, वाहन रखरखाव, ड्राइविंग नियम, प्रदूषण मानक व सुरक्षा। आधा पेपर — पहले यही पक्का करें।'],['GA + GI + Numerical (50)','General Awareness, General Intelligence तर्कशक्ति और बुनियादी Numerical Ability।']],
    honestyTitle: 'ये पेपर कैसे तैयार किए गए हैं',
    honesty: 'अभ्यास के लिए संकलित PYQ, हर पेपर पर तिथि व शिफ्ट, उत्तर सत्यापित, समाधान RailwayPrep द्वारा। अभ्यास संकलन है, SSC का आधिकारिक प्रकाशन नहीं। ईमानदारी से 2022 चक्र की 3 शिफ्ट कवर हैं; नए चक्र के संकलित पेपर का दावा नहीं है।',
    faqs: [{q:'कितनी शिफ्ट और कितने टेस्ट?',a:'3 शिफ्ट (21 अक्टूबर 2022): 3 फुल, 12 सेक्शनल, 14 अध्यायवार — 29 टेस्ट, 9 मुफ़्त।'},{q:'सबसे अधिक अंक किस भाग के हैं?',a:'Road Sense, Vehicle Maintenance, Traffic Rules/Signals व Pollution: 100 में से 50 अंक।'}],
    faqTitle: 'अक्सर पूछे जाने वाले प्रश्न', counterpart: { href: '/ssc-delhi-police-driver', route: 'ssc-delhi-police-driver', label: 'English' }, langLabel: 'हिंदी',
  },
 },
};

export default function SscDpHcLandingView({ routeKey = 'ssc-delhi-police-head-constable', onNavigateTab }) {
  const lang = String(routeKey).startsWith('hi/') ? 'hi' : 'en';
  const variant = String(routeKey).includes('driver') ? 'driver' : 'hc';
  const L = COPY[variant][lang];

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
        <section className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4 mt-5" aria-label={lang === 'hi' ? 'Delhi Police त्वरित लिंक' : 'Delhi Police quick links'}>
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
