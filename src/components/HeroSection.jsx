import React, { useState } from 'react';
import {
  CheckCircle2,
  Sparkles,
  Play,
  ArrowRight,
  FileCheck2,
  Search,
  Trophy,
  BookOpen,
  MonitorPlay,
  Zap,
  RotateCcw,
} from 'lucide-react';
import ProCarouselSlider from './ProCarouselSlider';

const HERO_CAMPAIGN_SLIDES = [
  {
    id: 'cbt-engine',
    image: '/images/slide-cbt-simulator.webp',
    badge: 'TCS iON ENGINE v2.0',
    title: '1,075+ Official Shift Mocks & Trades',
    subtitle: 'Exact bilingual interface, -0.33 marking, and per-question speed radar.',
    ctaLabel: 'Launch Shift-1 Free',
    actionKey: 'start_mock',
    statPill: 'NO LOGIN NEEDED',
  },
  {
    id: 'answer-key',
    image: '/images/slide-answer-key.webp',
    badge: 'PARAMEDICAL 2026 OUT',
    title: 'Paramedical & Digialm Answer Key Rank',
    subtitle: 'Check CEN 05/2026 Marks, 8-Dim Shift Rank, 21-RRB Cutoffs & Claim ₹10 Wallet Gift.',
    ctaLabel: 'Check Paramedical Key',
    actionKey: 'paramedical_key',
    statPill: '₹10 GIFT + RANK',
  },
  {
    id: 'mega-mock',
    image: '/images/slide-mega-mock.webp',
    badge: 'SAT–SUN LIVE EVENT',
    title: 'All-India Weekend Live Mega Mock',
    subtitle: 'Compete nationwide with live percentile, AIR leaderboard & 1v1 friend duels.',
    ctaLabel: 'View Mega Mock',
    actionKey: 'mega_mock',
    statPill: '100% FREE AIR',
  },
  {
    id: 'ncert-labs',
    image: '/images/slide-ncert-labs.webp',
    badge: '26 NCERT + 4 MATHS LABS',
    title: 'Visual Science & 2-Sec Maths Studio',
    subtitle: 'Interactive SVG physics/chemistry diagrams, bilingual notes & solved PYQ drills.',
    ctaLabel: 'Explore Studio',
    actionKey: 'explore_notes',
    statPill: 'CLASS 9 & 10',
  },
];

const HERO_SAMPLE_QUESTIONS = [
  {
    id: 'q-sci',
    tag: 'RRB ALP Science • Physics',
    en: {
      q: 'If the resistance of a conductor is 20 Ω and current flowing is 2.5 A, what is the potential difference across its ends?',
      options: ['8 V', '22.5 V', '50 V', '40 V'],
      trick: 'Ohm’s Law shortcut: V = I × R = 2.5 × 20 = 50 V (2-second mental math).',
    },
    hi: {
      q: 'यदि किसी चालक का प्रतिरोध 20 Ω है और उसमें 2.5 A की धारा प्रवाहित होती है, तो उसके सिरों पर विभवांतर क्या होगा?',
      options: ['8 V', '22.5 V', '50 V', '40 V'],
      trick: 'ओम का नियम (V = I × R): 2.5 × 20 = 50 V — सीधे दशमलव हटाकर 25 × 2 करें!',
    },
    correctIndex: 2,
  },
  {
    id: 'q-math',
    tag: 'RRB NTPC Maths • Train Speed',
    en: {
      q: 'A 150 m long train passes a pole in 10 seconds. What is its speed in km/h?',
      options: ['45 km/h', '54 km/h', '60 km/h', '72 km/h'],
      trick: 'Speed = 150/10 = 15 m/s. Convert m/s → km/h by × 18/5: 15 × (18/5) = 54 km/h.',
    },
    hi: {
      q: '150 मीटर लंबी एक ट्रेन एक खंभे को 10 सेकंड में पार करती है। ट्रेन की चाल km/h में क्या है?',
      options: ['45 km/h', '54 km/h', '60 km/h', '72 km/h'],
      trick: 'चाल = 150/10 = 15 m/s। km/h के लिए 18/5 से गुणा करें: 15 × (18/5) = 54 km/h।',
    },
    correctIndex: 1,
  },
  {
    id: 'q-gk',
    tag: 'RRB Group D • Railway GK',
    en: {
      q: 'Where is the headquarters of South Central Railway (SCR) zone located?',
      options: ['Chennai', 'Secunderabad', 'Bilaspur', 'Hubballi'],
      trick: 'SCR HQ = Secunderabad | SR = Chennai | SECR = Bilaspur | SWR = Hubballi.',
    },
    hi: {
      q: 'दक्षिण मध्य रेलवे (SCR) ज़ोन का मुख्यालय कहाँ स्थित है?',
      options: ['चेन्नई', 'सिकंदराबाद', 'बिलासपुर', 'हुबली'],
      trick: 'SCR = सिकंदराबाद | SR = चेन्नई | SECR = बिलासपुर | SWR = हुबली।',
    },
    correctIndex: 1,
  },
];

export default function HeroSection({
  onStartMock,
  onExploreNotes,
  onOpenPassPro,
  onOpenAnswerKey,
  onOpenParamedicalKey,
  onOpenTab,
  onOpenSearch,
  selectedLang = 'hi',
  publicStats = null,
}) {
  const [showcaseMode, setShowcaseMode] = useState('slides'); // 'slides' | 'live_q'
  const [sampleIdx, setSampleIdx] = useState(0);
  const [sampleLang, setSampleLang] = useState(selectedLang === 'en' ? 'en' : 'hi');
  const [pickedOption, setPickedOption] = useState(null);

  const activeSample = HERO_SAMPLE_QUESTIONS[sampleIdx];
  const sampleText = activeSample[sampleLang] || activeSample.en;

  const handleSlideAction = (actionKey) => {
    if (actionKey === 'start_mock') onStartMock?.();
    else if (actionKey === 'paramedical_key') (onOpenParamedicalKey || onOpenAnswerKey)?.();
    else if (actionKey === 'answer_key') onOpenAnswerKey?.();
    else if (actionKey === 'explore_notes') onExploreNotes?.();
    else if (actionKey === 'mega_mock') onOpenTab?.('mock-tests');
  };

  return (
    <section
      aria-label="RailwayPrep PRO Hero Overview"
      className="relative overflow-hidden pt-6 pb-10 sm:pt-9 sm:pb-12 border-b border-slate-800/70"
    >
      {/* Subtle architectural ambient glow (restrained, high-craft SaaS depth) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 left-1/2 -translate-x-1/2 w-[900px] h-[360px] rounded-full bg-gradient-to-r from-teal-500/12 via-sky-500/8 to-amber-500/8 blur-3xl -z-10"
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Live Breaking Answer Key Promo Strip (Mobile-First Above-the-Fold PR) */}
        <a
          href="/tools/rrb-paramedical-answer-key-calculator"
          onClick={(e) => {
            if (!e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey && (onOpenParamedicalKey || onOpenAnswerKey)) {
              e.preventDefault();
              (onOpenParamedicalKey || onOpenAnswerKey)();
            }
          }}
          className="mb-5 sm:mb-6 rounded-2xl bg-gradient-to-r from-rose-950/60 via-slate-900 to-teal-950/55 border border-rose-500/40 hover:border-teal-400/60 px-3.5 py-2.5 sm:px-4 sm:py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 shadow-lg transition-all group"
        >
          <div className="flex items-center gap-2.5 min-w-0">
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-rose-600 text-white rp-keep-white text-[10px] font-black uppercase tracking-wider shrink-0">
              <span className="w-1.5 h-1.5 rounded-full bg-white animate-pulse" />
              <span>KEY OUT</span>
            </span>
            <div className="min-w-0">
              <div className="text-xs sm:text-sm font-extrabold text-white group-hover:text-teal-300 transition-colors truncate">
                RRB Paramedical Categories 2026 Answer Key Out (CEN 05/2026)
              </div>
              <div className="text-[11px] text-slate-300 truncate">
                Official Login Link + Instant Marks, Shift Rank, 21-RRB Cutoff &amp; ₹10 Welcome Wallet Gift
              </div>
            </div>
          </div>
          <span className="min-h-[40px] px-3.5 py-2 rounded-xl bg-teal-500 group-hover:bg-teal-400 text-slate-950 font-black text-xs inline-flex items-center justify-center gap-1.5 shrink-0 transition-colors">
            <span>Check Marks &amp; Rank</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </span>
        </a>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 lg:gap-10 items-center">
          {/* Left Editorial Copy & Action Stack */}
          <div className="lg:col-span-6 text-center lg:text-left">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-slate-900/90 border border-slate-700/80 text-slate-200 text-[11px] sm:text-xs font-semibold mb-4 shadow-sm">
              <span className="w-2 h-2 rounded-full bg-teal-400 shrink-0" />
              <span>RRB ALP 2026 • NTPC • Group D • Technician</span>
              <span className="px-1.5 py-0.5 rounded bg-teal-500/15 text-teal-300 text-[10px] font-bold hidden sm:inline">
                CEN 2026 Ready
              </span>
            </div>

            <h1 className="font-display text-3xl sm:text-4xl lg:text-[3.1rem] font-extrabold text-white tracking-tight leading-[1.12]">
              Train on India&apos;s Sharpest{' '}
              <span className="text-teal-400">Railway CBT Simulator</span>
            </h1>

            <p className="mt-3.5 text-sm sm:text-base text-slate-300 leading-relaxed max-w-xl mx-auto lg:mx-0">
              Attempt 1,075+ bilingual exam-pattern mock tests, analyze official Digialm answer keys, and master NCERT science &amp; 2-second maths — all in one zero-lag workspace.
            </p>

            {/* Primary & Secondary CTAs */}
            <div className="mt-6 flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-3">
              <button
                type="button"
                onClick={onStartMock}
                className="w-full sm:w-auto px-6 py-3.5 rounded-xl bg-teal-500 hover:bg-teal-400 text-slate-950 font-extrabold text-sm sm:text-base shadow-lg glow-teal active:scale-[0.98] transition-all flex items-center justify-center gap-2 cursor-pointer"
              >
                <Play className="w-4 h-4 fill-slate-950 text-slate-950" />
                <span>Start Shift-1 Free Mock</span>
                <span className="text-[10px] bg-slate-950/15 text-slate-950 font-bold px-2 py-0.5 rounded-full">
                  FREE
                </span>
              </button>

              <button
                type="button"
                onClick={onExploreNotes}
                className="w-full sm:w-auto px-5 py-3.5 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-700 hover:border-teal-500/60 text-slate-100 font-bold text-sm sm:text-base transition-all flex items-center justify-center gap-2 cursor-pointer"
              >
                <BookOpen className="w-4 h-4 text-teal-400" />
                <span>Maths &amp; NCERT Labs</span>
                <ArrowRight className="w-4 h-4 text-slate-400" />
              </button>
            </div>

            {/* Quick Action Strip: Paramedical + Digialm Answer Key + Instant Search */}
            <div className="mt-3.5 flex flex-wrap items-center justify-center lg:justify-start gap-2.5">
              {(onOpenParamedicalKey || onOpenAnswerKey) && (
                <a
                  href="/tools/rrb-paramedical-answer-key-calculator"
                  onClick={(e) => {
                    if (!e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey) {
                      e.preventDefault();
                      (onOpenParamedicalKey || onOpenAnswerKey)();
                    }
                  }}
                  className="inline-flex items-center gap-2 min-h-[40px] px-3.5 py-2 rounded-xl bg-slate-900/90 hover:bg-slate-800 border border-rose-500/45 hover:border-teal-500/60 text-slate-200 text-xs font-semibold transition-all cursor-pointer"
                >
                  <FileCheck2 className="w-3.5 h-3.5 text-rose-400 shrink-0" />
                  <span>Paramedical 2026 Answer Key</span>
                  <span className="px-1.5 py-0.5 rounded bg-rose-500/20 text-rose-300 text-[10px] font-mono font-bold">
                    OUT
                  </span>
                </a>
              )}
              {onOpenAnswerKey && (
                <a
                  href="/tools/rrb-answer-key-calculator"
                  onClick={(e) => {
                    if (!e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey) {
                      e.preventDefault();
                      onOpenAnswerKey();
                    }
                  }}
                  className="inline-flex items-center gap-2 min-h-[40px] px-3.5 py-2 rounded-xl bg-slate-900/90 hover:bg-slate-800 border border-slate-700/90 hover:border-teal-500/50 text-slate-200 text-xs font-semibold transition-all cursor-pointer"
                >
                  <FileCheck2 className="w-3.5 h-3.5 text-teal-400 shrink-0" />
                  <span>All RRB Answer Keys</span>
                  <span className="px-1.5 py-0.5 rounded bg-teal-500/15 text-teal-300 text-[10px] font-mono font-bold">
                    URL/HTML
                  </span>
                </a>
              )}

              {onOpenSearch && (
                <button
                  type="button"
                  onClick={onOpenSearch}
                  className="inline-flex items-center gap-2 min-h-[40px] px-3.5 py-2 rounded-xl bg-slate-900/60 hover:bg-slate-800 border border-slate-800 text-slate-300 text-xs font-semibold transition-all cursor-pointer"
                >
                  <Search className="w-3.5 h-3.5 text-slate-400" />
                  <span>Search Exams &amp; Zones</span>
                  <kbd className="hidden sm:inline px-1.5 py-0.5 rounded bg-slate-800 text-[10px] font-mono text-slate-400">
                    ⌘K
                  </kbd>
                </button>
              )}
            </div>

            {/* Micro Trust Signals */}
            <div className="mt-6 flex flex-wrap items-center justify-center lg:justify-start gap-x-5 gap-y-2 text-xs text-slate-400">
              <span className="flex items-center gap-1.5 font-medium text-slate-300">
                <CheckCircle2 className="w-3.5 h-3.5 text-teal-400 shrink-0" /> No Login for Shift-1
              </span>
              <span className="flex items-center gap-1.5 font-medium text-slate-300">
                <CheckCircle2 className="w-3.5 h-3.5 text-teal-400 shrink-0" /> हिंदी + English Switch
              </span>
              <span className="flex items-center gap-1.5 font-medium text-slate-300">
                <CheckCircle2 className="w-3.5 h-3.5 text-teal-400 shrink-0" /> TCS Pattern (-0.33)
              </span>
            </div>
          </div>

          {/* Right Interactive Showcase: 4-Slide Visual Carousel OR Live 1-Click CBT Challenge */}
          <div className="lg:col-span-6">
            <div className="rounded-3xl border border-slate-800 bg-slate-900/75 p-3 sm:p-3.5 shadow-2xl">
              {/* Interactive Mode Tabs */}
              <div className="flex items-center justify-between gap-2 mb-3 px-1">
                <div className="inline-flex p-1 rounded-xl bg-slate-950/90 border border-slate-800">
                  <button
                    type="button"
                    onClick={() => setShowcaseMode('slides')}
                    className={`min-h-[38px] px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer ${
                      showcaseMode === 'slides'
                        ? 'bg-teal-500 text-slate-950 shadow-sm'
                        : 'text-slate-300 hover:text-white'
                    }`}
                  >
                    <MonitorPlay className="w-3.5 h-3.5" />
                    <span>Platform Highlights</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowcaseMode('live_q')}
                    className={`min-h-[38px] px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer ${
                      showcaseMode === 'live_q'
                        ? 'bg-teal-500 text-slate-950 shadow-sm'
                        : 'text-slate-300 hover:text-white'
                    }`}
                  >
                    <Zap className="w-3.5 h-3.5" />
                    <span>Try 1 Live CBT Q</span>
                  </button>
                </div>

                <span className="hidden sm:inline-flex items-center gap-1.5 text-[11px] font-semibold text-slate-400">
                  <Trophy className="w-3.5 h-3.5 text-amber-400" />
                  <span>{showcaseMode === 'slides' ? '4 Key Modules' : 'Instant Trick Demo'}</span>
                </span>
              </div>

              {showcaseMode === 'slides' ? (
                <ProCarouselSlider
                  variant="hero"
                  items={HERO_CAMPAIGN_SLIDES}
                  autoPlayMs={5500}
                  ariaLabel="RailwayPrep PRO Key Features Slideshow"
                  renderItem={(slide, idx) => (
                    <div className="rp-keep-dark relative rounded-2xl overflow-hidden border border-slate-800 bg-[#0B1120] aspect-[16/10] sm:aspect-video">
                      <img
                        src={slide.image}
                        alt={slide.title}
                        width="1200"
                        height="670"
                        loading={idx === 0 ? 'eager' : 'lazy'}
                        fetchPriority={idx === 0 ? 'high' : 'low'}
                        decoding={idx === 0 ? 'sync' : 'async'}
                        className="w-full h-full object-cover"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-[#070B18] via-[#070B18]/45 to-transparent pointer-events-none" />

                      {/* Top Pill */}
                      <div className="absolute top-3 left-3 right-3 flex items-center justify-between gap-2">
                        <span className="px-2.5 py-1 rounded-full bg-slate-950/85 backdrop-blur-md border border-white/15 text-teal-300 text-[10px] font-bold tracking-wider uppercase">
                          {slide.badge}
                        </span>
                        <span className="px-2.5 py-1 rounded-full bg-amber-500/20 backdrop-blur-md border border-amber-400/35 text-amber-300 text-[10px] font-bold">
                          {slide.statPill}
                        </span>
                      </div>

                      {/* Bottom Caption & CTA */}
                      <div className="absolute bottom-3 left-3 right-3 rounded-xl bg-slate-950/85 backdrop-blur-md border border-white/10 p-3 sm:p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
                        <div className="min-w-0">
                          <h2 className="font-display text-sm sm:text-base font-bold text-white truncate">
                            {slide.title}
                          </h2>
                          <p className="text-[11px] text-slate-300 line-clamp-1 mt-0.5">
                            {slide.subtitle}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => handleSlideAction(slide.actionKey)}
                          className="min-h-[40px] px-3.5 py-2 rounded-lg bg-teal-500 hover:bg-teal-400 text-slate-950 font-bold text-xs flex items-center justify-center gap-1.5 shrink-0 cursor-pointer transition-colors"
                        >
                          <span>{slide.ctaLabel}</span>
                          <ArrowRight className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  )}
                />
              ) : (
                /* Interactive Bilingual Micro-CBT Simulator */
                <div className="rounded-2xl border border-slate-800 bg-slate-950/80 p-4 sm:p-5 flex flex-col justify-between min-h-[275px] sm:min-h-[310px]">
                  <div>
                    <div className="flex items-center justify-between gap-2 mb-3">
                      <span className="text-[11px] font-bold text-teal-300 bg-teal-500/10 border border-teal-500/25 px-2.5 py-0.5 rounded-full">
                        {activeSample.tag}
                      </span>
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => setSampleLang((l) => (l === 'hi' ? 'en' : 'hi'))}
                          className="min-h-[38px] px-2.5 py-1.5 rounded-lg bg-slate-900 border border-slate-700 text-[11px] font-bold text-slate-200 hover:border-teal-500/50 cursor-pointer"
                        >
                          {sampleLang === 'hi' ? 'EN में देखें' : 'हिं में देखें'}
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setPickedOption(null);
                            setSampleIdx((i) => (i + 1) % HERO_SAMPLE_QUESTIONS.length);
                          }}
                          className="min-w-[38px] min-h-[38px] p-1.5 rounded-lg bg-slate-900 border border-slate-700 text-slate-300 hover:text-teal-300 flex items-center justify-center cursor-pointer"
                          title="Next sample question"
                          aria-label="Next sample question"
                        >
                          <RotateCcw className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>

                    <p className="text-xs sm:text-sm font-semibold text-white leading-relaxed mb-3.5">
                      Q{sampleIdx + 1}. {sampleText.q}
                    </p>

                    <div className="grid grid-cols-2 gap-2">
                      {sampleText.options.map((opt, oIdx) => {
                        const isPicked = pickedOption === oIdx;
                        const isCorrect = oIdx === activeSample.correctIndex;
                        const revealed = pickedOption !== null;
                        let cls = 'bg-slate-900 border-slate-800 text-slate-200 hover:border-teal-500/50';
                        if (revealed) {
                          if (isCorrect) cls = 'bg-emerald-500/15 border-emerald-500/60 text-emerald-300 font-bold';
                          else if (isPicked) cls = 'bg-rose-500/15 border-rose-500/60 text-rose-300';
                          else cls = 'bg-slate-900/50 border-slate-800/70 text-slate-400';
                        }
                        return (
                          <button
                            key={opt}
                            type="button"
                            onClick={() => setPickedOption(oIdx)}
                            className={`px-3 py-2 rounded-xl border text-left text-xs transition-all cursor-pointer flex items-center gap-2 ${cls}`}
                          >
                            <span className="w-5 h-5 rounded-md bg-slate-800/90 text-[10px] font-mono font-bold flex items-center justify-center shrink-0">
                              {String.fromCharCode(65 + oIdx)}
                            </span>
                            <span className="truncate">{opt}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div className="mt-4 pt-3 border-t border-slate-800/80 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
                    {pickedOption === null ? (
                      <span className="text-[11px] text-slate-400">
                        Tap an option to test instant +1 / -0.33 grading &amp; 2-sec trick.
                      </span>
                    ) : (
                      <div className="text-[11px] leading-snug">
                        <span
                          className={`font-bold mr-1.5 ${
                            pickedOption === activeSample.correctIndex ? 'text-emerald-400' : 'text-rose-400'
                          }`}
                        >
                          {pickedOption === activeSample.correctIndex ? '+1.00 Correct!' : '-0.33 Wrong.'}
                        </span>
                        <span className="text-slate-300">{sampleText.trick}</span>
                      </div>
                    )}
                    <button
                      type="button"
                      onClick={onStartMock}
                      className="min-h-[40px] px-3.5 py-2 rounded-lg bg-teal-500 hover:bg-teal-400 text-slate-950 font-bold text-xs shrink-0 cursor-pointer flex items-center justify-center gap-1"
                    >
                      <span>Full 75-Q CBT</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Clean Metrics Strip (Tabular Numbers) */}
        <div className="mt-8 sm:mt-10 grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
          <div className="p-4 rounded-2xl bg-slate-900/65 border border-slate-800/90 flex items-center justify-between gap-3">
            <div>
              <div className="font-display text-xl sm:text-2xl font-extrabold text-white tabular-nums">1,075+</div>
              <div className="text-xs text-slate-400 font-medium mt-0.5">Official CBT Mocks &amp; Trades</div>
            </div>
            <span className="w-9 h-9 rounded-xl bg-teal-500/12 border border-teal-500/25 text-teal-400 flex items-center justify-center shrink-0">
              <Play className="w-4 h-4" />
            </span>
          </div>

          <div className="p-4 rounded-2xl bg-slate-900/65 border border-slate-800/90 flex items-center justify-between gap-3">
            <div>
              <div className="font-display text-xl sm:text-2xl font-extrabold text-teal-400 tabular-nums">21,483+</div>
              <div className="text-xs text-slate-400 font-medium mt-0.5">Solved Bilingual PYQs</div>
            </div>
            <span className="w-9 h-9 rounded-xl bg-sky-500/12 border border-sky-500/25 text-sky-400 flex items-center justify-center shrink-0">
              <Search className="w-4 h-4" />
            </span>
          </div>

          <div className="p-4 rounded-2xl bg-slate-900/65 border border-slate-800/90 flex items-center justify-between gap-3">
            <div>
              <div className="font-display text-xl sm:text-2xl font-extrabold text-amber-400 tabular-nums">26 + 4</div>
              <div className="text-xs text-slate-400 font-medium mt-0.5">NCERT &amp; Maths Visual Labs</div>
            </div>
            <span className="w-9 h-9 rounded-xl bg-amber-500/12 border border-amber-500/25 text-amber-400 flex items-center justify-center shrink-0">
              <Sparkles className="w-4 h-4" />
            </span>
          </div>

          <div className="p-4 rounded-2xl bg-slate-900/65 border border-slate-800/90 flex items-center justify-between gap-3">
            <div>
              <div className="font-display text-xl sm:text-2xl font-extrabold text-emerald-400 tabular-nums">
                {publicStats && (publicStats.test_attempts + publicStats.parsed_scorecards) > 0
                  ? `${publicStats.test_attempts + publicStats.parsed_scorecards}+`
                  : '₹0 Free'}
              </div>
              <div className="text-xs text-slate-400 font-medium mt-0.5">
                {publicStats && (publicStats.test_attempts + publicStats.parsed_scorecards) > 0
                  ? 'Mocks & Scorecards Analyzed'
                  : 'Shift-1 Papers & Daily Quiz'}
              </div>
            </div>
            <span className="w-9 h-9 rounded-xl bg-emerald-500/12 border border-emerald-500/25 text-emerald-400 flex items-center justify-center shrink-0">
              <Trophy className="w-4 h-4" />
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}
