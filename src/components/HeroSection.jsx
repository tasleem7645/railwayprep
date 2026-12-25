import React, { useState } from 'react';
import { examFromGoal, NAV_EXAMS } from './navigation/navData';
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
  { id: 'alp', title: 'RRB ALP', sub: 'CBT 1 & 2 · Loco Pilot', icon: Train, href: '/rrb-alp', cta: 'Pattern, syllabus & mock tests' },
  { id: 'ntpc', title: 'RRB NTPC', sub: 'Graduate & 12th level', icon: Target, href: '/rrb-ntpc', cta: 'Pattern, syllabus & mock tests' },
  { id: 'groupd', title: 'Group D / Level-1', sub: 'CBT pattern & mocks', icon: Zap, href: '/rrb-group-d', cta: 'Pattern, syllabus & mock tests' },
  { id: 'tech', title: 'Technician I / III', sub: 'Grade I Signal & III', icon: Wrench, href: '/rrb-technician', cta: 'Pattern, syllabus & mock tests' },
  { id: 'je', title: 'RRB JE', sub: 'Engineering · CBT 1 & 2', icon: Cog, href: '/rrb-je', cta: 'Pattern, syllabus & practice sets' },
  { id: 'rpf', title: 'RPF SI & Constable', sub: 'CBT pattern & practice sets', icon: Shield, href: '/rrb-rpf', cta: 'Pattern, syllabus & practice sets' },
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
  selectedGoal = '',
  onSelectGoal = null,
  onNavigate = null,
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
    <section className="bg-[#F5F8FC]">
      {/* Prominent answer-key announcement (no invented counts) */}
      {(onOpenParamedicalKey || onOpenAnswerKey) && (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-4 sm:pt-5">
          <div className="relative overflow-hidden rounded-xl bg-[#102A43] border-l-4 border-l-[#C24E0A] px-4 py-4 sm:px-6 sm:py-5 shadow-[0_2px_10px_rgba(16,42,67,0.18)]">
            <div className="flex flex-col sm:flex-row sm:items-center gap-3 sm:gap-5">
              <div className="flex-1 min-w-0">
                <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-sm bg-[#C24E0A] text-white text-[11px] font-bold uppercase tracking-wide">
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
                className="shrink-0 inline-flex items-center justify-center gap-2 min-h-[48px] px-6 rounded-lg bg-[#C24E0A] hover:bg-[#B34A08] text-white text-[16px] font-bold cursor-pointer after:absolute after:inset-0 after:content-['']"
              >
                <FileCheck2 className="w-5 h-5" aria-hidden="true" />
                Check Answer Key
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>
      )}

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-9">
        <nav aria-label="Breadcrumb" className="flex items-center gap-1 text-[12px] text-[#68707A] mb-3">
          <span>Home</span>
          <ChevronRight className="w-3 h-3" aria-hidden="true" />
          <span className="text-[#1C2733] font-medium">Railway Exams 2026</span>
        </nav>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 lg:gap-8 items-start">
          <div className="lg:col-span-7">
            <span className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-[#EAF1F8] text-[#33506E] text-[12.5px] font-semibold">
              <span className="w-2 h-2 rounded-full bg-[#C24E0A]" aria-hidden="true" />
              Our Goal: Your RRB Selection
            </span>
            <h1 className="mt-4 text-[32px] sm:text-[42px] lg:text-[48px] font-extrabold text-[#102A43] leading-[1.12] tracking-tight">
              Crack Your Railway Exam with Smart Practice
            </h1>
            <p className="mt-3 text-[15.5px] sm:text-[17px] text-[#4A5A6A] leading-relaxed max-w-xl">
              Attempt full-length, exam-accurate mock tests in Hindi and English with instant
              solutions and All-India rank analysis.
            </p>

            {(() => {
              const exam = examFromGoal(selectedGoal);
              return (
                <>
                  <button
                    type="button"
                    onClick={() => {
                      if (onNavigate) {
                        onNavigate(exam.testSearch
                          ? { tab: 'mock-tests', search: exam.testSearch, examId: exam.id }
                          : { tab: exam.landing, examId: exam.id });
                      } else {
                        onStartMock?.();
                      }
                    }}
                    className="mt-5 w-full sm:w-auto min-h-[54px] px-8 rounded-2xl bg-[#C24E0A] hover:bg-[#B34A08] shadow-[0_6px_18px_rgba(194,78,10,0.28)] text-white text-[16.5px] font-bold inline-flex items-center justify-center gap-2 cursor-pointer transition-colors touch-manipulation"
                  >
                    Start Practising Free
                    <ArrowRight className="w-5 h-5" aria-hidden="true" />
                  </button>
                  <p className="mt-3.5 text-[13.5px] sm:text-[14px] text-[#5B6570] tabular-nums">
                    8,300+ Mock Tests · 21,483+ PYQs · Free tests with signup
                  </p>
                  <div
                    className="mt-5 flex gap-2 overflow-x-auto pb-1 -mx-4 px-4 sm:mx-0 sm:px-0 sm:flex-wrap [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
                    role="group"
                    aria-label="Choose your exam"
                  >
                    {NAV_EXAMS.map((e) => {
                      const active = e.id === exam.id;
                      const short = { ntpc: 'NTPC', alp: 'ALP', groupd: 'Group D', rpf: 'RPF', technician: 'Technician', je: 'JE' }[e.id] || e.label;
                      return (
                        <button
                          key={e.id}
                          type="button"
                          aria-pressed={active}
                          onClick={() => onSelectGoal?.(e.goal)}
                          className={`shrink-0 min-h-[44px] px-5 rounded-full text-[14.5px] font-semibold cursor-pointer transition-colors touch-manipulation ${
                            active
                              ? 'bg-[#102A43] text-white shadow-[0_4px_12px_rgba(16,42,67,0.25)]'
                              : 'bg-white dark:bg-[#141822] text-[#33506E] dark:text-[#CBD5E1] border border-[#D7E3EF] dark:border-[#252B3B] hover:border-[#102A43]'
                          }`}
                        >
                          {short}
                        </button>
                      );
                    })}
                  </div>
                </>
              );
            })()}

            {onOpenSearch && (
              <button
                type="button"
                onClick={onOpenSearch}
                className="mt-1 inline-flex min-h-[44px] items-center gap-1.5 text-[13px] font-semibold text-[#1D6FB8] hover:underline cursor-pointer"
              >
                <Search className="w-4 h-4" aria-hidden="true" />
                Search exams &amp; tests
              </button>
            )}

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
          <div className="lg:col-span-5 bg-white dark:bg-[#141822] rounded-3xl border border-[#E3EAF2] dark:border-[#252B3B] shadow-[0_8px_28px_rgba(16,42,67,0.08)] p-5 sm:p-6">
            <div className="flex items-center justify-between gap-2 pb-2.5 mb-3 border-b border-[#DFE3E8]">
              <div>
                <h2 className="text-[16px] font-semibold text-[#1C2733]">Try a sample question</h2>
                <p className="text-[12px] text-[#68707A]">{item.tag}</p>
              </div>
              <div className="flex items-center gap-1.5 shrink-0">
                <button
                  type="button"
                  onClick={() => setLang((l) => (l === 'hi' ? 'en' : 'hi'))}
                  className="min-h-[44px] min-w-[44px] px-2 py-1 rounded-md bg-white dark:bg-[#141822] border border-[#DFE3E8] dark:border-[#252B3B] text-[12px] font-semibold text-[#1C2733] dark:text-[#F8FAFC] hover:border-[#C3CCD4] cursor-pointer"
                >
                  {lang === 'hi' ? 'EN' : 'हिंदी'}
                </button>
                <button
                  type="button"
                  onClick={() => { setPicked(null); setIdx((i) => (i + 1) % SAMPLE_QS.length); }}
                  className="min-h-[44px] min-w-[44px] flex items-center justify-center p-1.5 rounded-md bg-white dark:bg-[#141822] border border-[#DFE3E8] dark:border-[#252B3B] text-[#3D4A57] dark:text-[#CBD5E1] hover:border-[#C3CCD4] cursor-pointer"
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
                let cls = 'bg-white dark:bg-[#141822] hover:bg-[#F7F8FA] dark:hover:bg-[#1B2230] border-[#DFE3E8] dark:border-[#252B3B] text-[#1C2733] dark:text-[#F8FAFC]';
                if (picked !== null) {
                  if (isCorrect) cls = 'bg-[#EEF6F1] border-[#1E7A46] text-[#14532D] font-semibold';
                  else if (picked === oIdx) cls = 'bg-[#FDF0EE] border-[#C0392B] text-[#7B241C]';
                  else cls = 'bg-white dark:bg-[#141822] border-[#DFE3E8] dark:border-[#252B3B] text-[#68707A] dark:text-[#94A3B8]';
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
        <h2 className="mt-8 mb-3 text-[20px] sm:text-[22px] font-bold text-[#102A43]">Choose your exam</h2>
        <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-6 gap-2.5">
          {TARGET_EXAMS.map((exam) => {
            const Icon = exam.icon;
            return (
              <a
                key={exam.id}
                href={exam.href}
                onClick={openExam(exam)}
                className="block bg-white dark:bg-[#141822] rounded-2xl border border-[#E3EAF2] dark:border-[#252B3B] shadow-[0_2px_10px_rgba(16,42,67,0.05)] p-4 text-left cursor-pointer hover:shadow-[0_6px_20px_rgba(16,42,67,0.09)] transition-shadow"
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
