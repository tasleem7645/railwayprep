import React, { useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  ChevronRight,
  Cog,
  FileCheck2,
  Play,
  RotateCcw,
  Search,
  Shield,
  Target,
  Train,
  Wrench,
  Zap,
} from 'lucide-react';

// Each exam card is a real link: ALP/NTPC go to their landing pages, Group D
// and Technician open the mock catalogue pre-filtered to that exam, and JE/RPF
// (no dedicated test track yet) open the syllabus. onOpenExam performs the
// same navigation inside the SPA; the href keeps crawlers, middle-click and
// no-JS working.
const TARGET_EXAMS = [
  { id: 'alp', title: 'RRB ALP', sub: 'CBT 1 & 2 · Loco Pilot', icon: Train, href: '/rrb-alp', cta: 'Pattern, syllabus & tests' },
  { id: 'ntpc', title: 'RRB NTPC', sub: 'Graduate & 12th level', icon: Target, href: '/rrb-ntpc', cta: 'Pattern, syllabus & tests' },
  { id: 'groupd', title: 'Group D / Level-1', sub: 'CBT pattern & mocks', icon: Zap, href: '/rrb-group-d', cta: 'Pattern, syllabus & tests' },
  { id: 'tech', title: 'Technician I / III', sub: 'Grade I Signal & III', icon: Wrench, href: '/rrb-technician', cta: 'Pattern, syllabus & tests' },
  { id: 'je', title: 'RRB JE', sub: 'Engineering · CBT 1 & 2', icon: Cog, href: '/rrb-je', cta: 'Pattern, syllabus & tests' },
  { id: 'rpf', title: 'RPF SI & Constable', sub: 'CBT pattern & practice', icon: Shield, href: '/rrb-rpf', cta: 'Pattern, syllabus & tests' },
];

const SAMPLE_QS = [
  {
    tag: 'RRB ALP Science · Physics',
    correct: 2,
    en: { q: 'Resistance = 20 Ω and current = 2.5 A. Find potential difference (V)?', opts: ['8 V', '22.5 V', '50 V', '40 V'], trick: 'Ohm’s Law: V = I × R = 2.5 × 20 = 50 V.' },
    hi: { q: 'यदि किसी चालक का प्रतिरोध 20 Ω और धारा 2.5 A है, तो विभवांतर (V) क्या होगा?', opts: ['8 V', '22.5 V', '50 V', '40 V'], trick: 'ओम का नियम (V = I × R): 2.5 × 20 = 50 V।' },
  },
  {
    tag: 'RRB NTPC Maths · Train',
    correct: 1,
    en: { q: 'A 150 m long train passes a pole in 10 sec. Speed in km/h?', opts: ['45 km/h', '54 km/h', '60 km/h', '72 km/h'], trick: 'Speed = 150/10 = 15 m/s. Multiply by 18/5 → 54 km/h.' },
    hi: { q: '150 मीटर लंबी ट्रेन एक खंभे को 10 सेकंड में पार करती है। चाल km/h में क्या है?', opts: ['45 km/h', '54 km/h', '60 km/h', '72 km/h'], trick: 'चाल = 150/10 = 15 m/s। km/h के लिए 18/5 से गुणा करें = 54 km/h।' },
  },
];

export default function HeroSection({
  onStartMock,
  onExploreNotes,
  onOpenPassPro,
  onOpenAnswerKey,
  onOpenParamedicalKey,
  onOpenTab,
  onOpenExam,
  onOpenSearch,
  selectedLang = 'hi',
  publicStats = null,
}) {
  const [idx, setIdx] = useState(0);
  const [lang, setLang] = useState(selectedLang === 'en' ? 'en' : 'hi');
  const [picked, setPicked] = useState(null);

  const item = SAMPLE_QS[idx];
  const content = item[lang] || item.en;

  const openExam = (exam) => (e) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
    if (onOpenExam) {
      e.preventDefault();
      onOpenExam(exam.id);
    } else if (onOpenTab) {
      e.preventDefault();
      onOpenTab('mock-tests');
    }
    // No handler: let the href navigate normally.
  };

  return (
    <section className="bg-white border-b border-[#DFE3E8]">
      {/* Prominent answer-key announcement (no invented counts) */}
      {(onOpenParamedicalKey || onOpenAnswerKey) && (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-4 sm:pt-5">
          <div className="relative overflow-hidden rounded-xl bg-[#102A43] border-l-4 border-l-[#F06414] px-4 py-4 sm:px-6 sm:py-5 shadow-[0_2px_10px_rgba(16,42,67,0.18)]">
            <div className="flex flex-col sm:flex-row sm:items-center gap-3 sm:gap-5">
              <div className="flex-1 min-w-0">
                <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-sm bg-[#F06414] text-white text-[11px] font-bold uppercase tracking-wide">
                  <span className="relative flex h-2 w-2" aria-hidden="true">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-white opacity-75" />
                    <span className="relative inline-flex rounded-full h-2 w-2 bg-white" />
                  </span>
                  Answer key out
                </span>
                <p className="mt-2 text-[18px] sm:text-[20px] font-bold text-white leading-snug">
                  Paramedical 2026 answer key is out
                </p>
                <p className="mt-1 text-[14px] sm:text-[15px] text-white/85 leading-relaxed">
                  Check your score, expected rank and cutoff estimate in under a minute. Free, no login needed.
                </p>
              </div>
              <button
                type="button"
                onClick={() => (onOpenParamedicalKey || onOpenAnswerKey)()}
                className="shrink-0 inline-flex items-center justify-center gap-2 min-h-[48px] px-6 rounded-lg bg-[#F06414] hover:bg-[#D9570F] text-white text-[16px] font-bold cursor-pointer after:absolute after:inset-0 after:content-['']"
              >
                <FileCheck2 className="w-5 h-5" aria-hidden="true" />
                Check Answer Key
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>
      )}

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-5 sm:py-7">
        <nav aria-label="Breadcrumb" className="flex items-center gap-1 text-[12px] text-[#68707A] mb-3">
          <span>Home</span>
          <ChevronRight className="w-3 h-3" aria-hidden="true" />
          <span className="text-[#1C2733] font-medium">Railway Exams 2026</span>
        </nav>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 lg:gap-8 items-start">
          <div className="lg:col-span-7">
            <h1 className="text-[26px] sm:text-[32px] font-bold text-[#102A43] leading-tight">
              Crack Railway Exams 2026
            </h1>
            <p className="mt-2.5 text-[15px] sm:text-base text-[#3D4A57] leading-relaxed max-w-xl">
              Bilingual (हिंदी + English) CBT mock tests in the TCS iON pattern, previous-year
              questions with solutions, answer-key score checking, and NCERT-based revision notes
              for ALP, NTPC, Group D, Technician, JE and RPF.
            </p>

            {/* Stats: clean 2x2 grid on mobile, 4 columns on larger screens */}
            <div className="mt-4 grid grid-cols-2 sm:grid-cols-4 border border-[#DFE3E8] bg-white rounded-lg overflow-hidden">
              <button type="button" onClick={() => onOpenTab?.('mock-tests')} className="px-4 py-3 border-b border-r border-[#DFE3E8] sm:border-b-0 text-left cursor-pointer hover:bg-[#F7F8FA]">
                <span className="block text-[12.5px] text-[#68707A]">Mock tests</span>
                <span className="mt-0.5 block text-[17px] font-bold text-[#102A43] tabular-nums">1,075+</span>
              </button>
              <button type="button" onClick={() => onOpenTab?.('pyq-explorer')} className="px-4 py-3 border-b border-[#DFE3E8] sm:border-b-0 sm:border-r text-left cursor-pointer hover:bg-[#F7F8FA]">
                <span className="block text-[12.5px] text-[#68707A]">Solved PYQs</span>
                <span className="mt-0.5 block text-[17px] font-bold text-[#102A43] tabular-nums">21,483+</span>
              </button>
              <button type="button" onClick={() => (onOpenPassPro ? onOpenPassPro() : onOpenTab?.('pricing'))} className="px-4 py-3 border-r border-[#DFE3E8] text-left cursor-pointer hover:bg-[#F7F8FA]">
                <span className="block text-[12.5px] text-[#68707A]">Pass Pro</span>
                <span className="mt-0.5 block text-[17px] font-bold text-[#102A43] tabular-nums">
                  ₹49<span className="text-[12.5px] font-medium text-[#68707A]">/year</span>
                </span>
              </button>
              <div className="px-4 py-3">
                <span className="block text-[12.5px] text-[#68707A]">Negative marking</span>
                <span className="mt-0.5 block text-[17px] font-bold text-[#102A43] tabular-nums">−0.33</span>
              </div>
            </div>

            <div className="mt-4 flex flex-col sm:flex-row sm:items-center gap-2.5">
              <button
                type="button"
                onClick={onStartMock}
                className="rp-btn-primary min-h-[44px] px-5 cursor-pointer"
              >
                <Play className="w-4 h-4 fill-white" aria-hidden="true" />
                Start Free Mock
                <span className="text-[11px] font-medium text-white/85">No login needed</span>
              </button>
              <button
                type="button"
                onClick={onExploreNotes}
                className="rp-btn-secondary min-h-[44px] px-5 cursor-pointer"
              >
                <BookOpen className="w-4 h-4 text-[#102A43]" aria-hidden="true" />
                Notes &amp; NCERT Revision
              </button>
            </div>

            <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-[13px]">
              {onOpenAnswerKey && (
                <button
                  type="button"
                  onClick={onOpenAnswerKey}
                  className="inline-flex items-center gap-1.5 font-semibold text-[#1D6FB8] hover:underline cursor-pointer"
                >
                  <FileCheck2 className="w-4 h-4" aria-hidden="true" />
                  Answer Key Checker
                </button>
              )}
              {onOpenSearch && (
                <button
                  type="button"
                  onClick={onOpenSearch}
                  className="inline-flex items-center gap-1.5 font-semibold text-[#1D6FB8] hover:underline cursor-pointer"
                >
                  <Search className="w-4 h-4" aria-hidden="true" />
                  Search exams &amp; tests
                </button>
              )}
              {onOpenPassPro && (
                <button
                  type="button"
                  onClick={() => onOpenPassPro()}
                  className="inline-flex items-center gap-1 font-semibold text-[#1D6FB8] hover:underline cursor-pointer"
                >
                  Pass Pro @ ₹49/year <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                </button>
              )}
            </div>

            <ul className="mt-3.5 flex flex-wrap gap-x-4 gap-y-1 text-[12.5px] text-[#3D4A57]">
              <li className="flex items-center gap-1">
                <CheckCircle2 className="w-3.5 h-3.5 text-[#1E7A46]" aria-hidden="true" /> TCS iON exam pattern
              </li>
              <li className="flex items-center gap-1">
                <CheckCircle2 className="w-3.5 h-3.5 text-[#1E7A46]" aria-hidden="true" /> हिंदी + English
              </li>
              <li className="flex items-center gap-1">
                <CheckCircle2 className="w-3.5 h-3.5 text-[#1E7A46]" aria-hidden="true" /> Instant result &amp; solutions
              </li>
            </ul>
          </div>

          {/* Live sample question */}
          <div className="lg:col-span-5 rp-card p-4 sm:p-5">
            <div className="flex items-center justify-between gap-2 pb-2.5 mb-3 border-b border-[#DFE3E8]">
              <div>
                <h2 className="text-[16px] font-semibold text-[#1C2733]">Try a sample question</h2>
                <p className="text-[12px] text-[#68707A]">{item.tag}</p>
              </div>
              <div className="flex items-center gap-1.5 shrink-0">
                <button
                  type="button"
                  onClick={() => setLang((l) => (l === 'hi' ? 'en' : 'hi'))}
                  className="px-2 py-1 rounded-md bg-white border border-[#DFE3E8] text-[12px] font-semibold text-[#1C2733] hover:border-[#C3CCD4] cursor-pointer"
                >
                  {lang === 'hi' ? 'EN' : 'हिंदी'}
                </button>
                <button
                  type="button"
                  onClick={() => { setPicked(null); setIdx((i) => (i + 1) % SAMPLE_QS.length); }}
                  className="p-1.5 rounded-md bg-white border border-[#DFE3E8] text-[#3D4A57] hover:border-[#C3CCD4] cursor-pointer"
                  aria-label="Next question"
                >
                  <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                </button>
              </div>
            </div>

            <p className="text-[15px] font-medium text-[#1C2733] leading-relaxed mb-3">
              Q{idx + 1}. {content.q}
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {content.opts.map((opt, oIdx) => {
                const isCorrect = oIdx === item.correct;
                let cls = 'bg-white hover:bg-[#F7F8FA] border-[#DFE3E8] text-[#1C2733]';
                if (picked !== null) {
                  if (isCorrect) cls = 'bg-[#EEF6F1] border-[#1E7A46] text-[#14532D] font-semibold';
                  else if (picked === oIdx) cls = 'bg-[#FDF0EE] border-[#C0392B] text-[#7B241C]';
                  else cls = 'bg-white border-[#DFE3E8] text-[#68707A]';
                }
                return (
                  <button
                    key={opt}
                    type="button"
                    onClick={() => setPicked(oIdx)}
                    aria-pressed={picked === oIdx}
                    className={`flex items-center gap-2 px-3.5 py-2.5 min-h-[44px] rounded-md border text-[15px] text-left cursor-pointer ${cls}`}
                  >
                    <span className="text-[12px] font-semibold text-[#68707A]">{'ABCD'[oIdx]}.</span>
                    <span className="flex-1">{opt}</span>
                    {picked !== null && isCorrect && (
                      <CheckCircle2 className="w-4 h-4 text-[#1E7A46] shrink-0" aria-hidden="true" />
                    )}
                  </button>
                );
              })}
            </div>

            {picked !== null && (
              <p className="mt-3 px-3 py-2 rounded-md bg-[#F7F8FA] border border-[#DFE3E8] text-[12.5px] text-[#3D4A57] leading-relaxed">
                <span className="font-semibold text-[#1C2733]">
                  {picked === item.correct ? 'Correct. ' : 'Not quite. '}
                </span>
                {content.trick}
              </p>
            )}
          </div>
        </div>

        {/* Exam cards */}
        <h2 className="mt-7 mb-3 text-[20px] font-bold text-[#102A43]">Choose your exam</h2>
        <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-6 gap-2.5">
          {TARGET_EXAMS.map((exam) => {
            const Icon = exam.icon;
            return (
              <a
                key={exam.id}
                href={exam.href}
                onClick={openExam(exam)}
                className="rp-card block p-3.5 sm:p-4 text-left cursor-pointer hover:border-[#C3CCD4]"
              >
                <Icon className="w-5 h-5 text-[#102A43]" aria-hidden="true" />
                <span className="mt-2 block text-[15px] font-semibold text-[#1C2733] leading-snug">
                  {exam.title}
                </span>
                <span className="mt-0.5 block text-[12px] text-[#68707A] leading-snug">{exam.sub}</span>
                <span className="mt-2 inline-flex items-center gap-1 text-[12.5px] font-semibold text-[#1D6FB8]">
                  {exam.cta} <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                </span>
              </a>
            );
          })}
        </div>
      </div>
    </section>
  );
}
