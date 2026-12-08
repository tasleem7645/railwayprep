import React, { useState, useEffect, Suspense, lazy } from 'react';
import { 
  Calculator, Scale, GraduationCap, BookOpen, Brain, 
  Calendar, CheckCircle2, AlertCircle, ArrowRight, Share2, 
  Sparkles, RefreshCw, Trophy, Zap, Download, Copy, Check, Clock, Eye, FileCheck2
} from 'lucide-react';
import { RRB_ZONES } from '../utils/cutoffCalculator';
import { trackEvent } from '../utils/googleServices';
import { lazyWithRetry } from '../utils/chunkRecovery';

const CbatPsychoSimulator = lazyWithRetry(() => import('./CbatPsychoSimulator'), lazy);
const AnswerKeyCheckerPanel = lazyWithRetry(() => import('./AnswerKeyCheckerPanel'), lazy);
const PhotoSignatureResizerPanel = lazyWithRetry(() => import('./PhotoSignatureResizerPanel'), lazy);
const AgeSalaryCalculatorPanel = lazyWithRetry(() => import('./AgeSalaryCalculatorPanel'), lazy);
const RapidFlashcardsPanel = lazyWithRetry(() => import('./RapidFlashcardsPanel'), lazy);
const ZoneCutoffExplorerPanel = lazyWithRetry(() => import('./ZoneCutoffExplorerPanel'), lazy);
const SyllabusTrackerPanel = lazyWithRetry(() => import('./SyllabusTrackerPanel'), lazy);
const FormRejectionCheckerPanel = lazyWithRetry(() => import('./FormRejectionCheckerPanel'), lazy);
const LiveAdmitCardHubPanel = lazyWithRetry(() => import('./LiveAdmitCardHubPanel'), lazy);
const NcertChapterQuizPanel = lazyWithRetry(() => import('./NcertChapterQuizPanel'), lazy);
const PyqWeightageAnalyzerPanel = lazyWithRetry(() => import('./PyqWeightageAnalyzerPanel'), lazy);
const MedicalAndDvToolsPanel = lazyWithRetry(() => import('./MedicalAndDvToolsPanel'), lazy);
const PhotoDoubtSolverPanel = lazyWithRetry(() => import('./PhotoDoubtSolverPanel'), lazy);

const ToolPanelSkeleton = (
  <div className="rounded-2xl bg-slate-900/80 border border-slate-800 p-6 sm:p-8 space-y-4 min-h-[620px]">
    <div className="h-6 w-56 rounded-lg rp-shimmer" />
    <div className="h-4 w-72 rounded-lg rp-shimmer" />
    <div className="h-52 rounded-xl rp-shimmer" />
    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
      <div className="h-24 rounded-xl rp-shimmer" />
      <div className="h-24 rounded-xl rp-shimmer" />
    </div>
  </div>
);

const ZONES = RRB_ZONES.filter((z) => z.code !== 'ALL');

const TOOL_CATEGORIES = [
  { id: 'all', label: 'All Tools (19)' },
  { id: 'rank', label: 'Score & Rank' },
  { id: 'study', label: 'AI & Study' },
  { id: 'medical', label: 'Medical & DV' },
  { id: 'forms', label: 'Form Utilities' },
];

const TOOL_TABS = [
  { key: 'answer-key', cat: 'rank', label: 'Answer Key Checker', badge: 'HOT' },
  { key: 'photo-doubt', cat: 'study', label: 'AI Photo Doubt Solver', badge: 'AI' },
  { key: 'pyq-weightage', cat: 'study', label: 'PYQ Weightage & Repeats', badge: '21K+' },
  { key: 'admit-links', cat: 'forms', label: 'Admit Card & 21 RRBs', badge: 'LIVE' },
  { key: 'medical-eye', cat: 'medical', label: 'A-1 / A-2 Medical Eye Test', badge: 'EYE' },
  { key: 'dv-checker', cat: 'medical', label: 'DV & Caste Date Checker', badge: 'DV' },
  { key: 'psycho', cat: 'medical', label: 'ALP CBAT Psycho Simulator', badge: 'T-42' },
  { key: 'cutoff-explorer', cat: 'rank', label: 'Zone Cutoff Explorer' },
  { key: 'calculator', cat: 'rank', label: 'स्कोर व निगेटिव मार्किंग' },
  { key: 'normalization', cat: 'rank', label: 'नॉर्मलाइजेशन प्रिडिक्टर' },
  { key: 'ncert-quiz', cat: 'study', label: '26 NCERT PYQ Quiz' },
  { key: 'flashcards', cat: 'study', label: 'Rapid Flashcards' },
  { key: 'cheatsheets', cat: 'study', label: 'फॉर्मूला व शॉर्टकट्स' },
  { key: 'syllabus-tracker', cat: 'study', label: 'Syllabus Tracker' },
  { key: 'photo-resizer', cat: 'forms', label: 'Photo & Sign Resizer' },
  { key: 'rejection-checker', cat: 'forms', label: 'Form Rejection Check' },
  { key: 'age-salary', cat: 'forms', label: 'Age & 7th CPC Salary' },
  { key: 'eligibility', cat: 'forms', label: 'ALP / टेक एलिजिबिलिटी' },
  { key: 'calendar', cat: 'forms', label: 'रेलवे परीक्षा कैलेंडर' },
];

const FEATURED_TOOL_CARDS = [
  {
    key: 'answer-key',
    badge: 'MOST USED',
    title: 'Digialm Answer Key & Shift Rank',
    desc: 'Paste response sheet URL for raw score, TCS normalization & 8-dim rank.',
    image: '/images/slide-answer-key.webp',
  },
  {
    key: 'pyq-weightage',
    badge: '21,525+ PYQs',
    title: 'PYQ Weightage & Trend Radar',
    desc: 'Spot highest-weightage Physics, Chemistry, Maths & GK chapters across shifts.',
    image: '/images/tool-pyq-radar.webp',
  },
  {
    key: 'psycho',
    badge: 'STAGE 3 + A1',
    title: 'ALP CBAT Psycho & Medical Lab',
    desc: '5 timed T-42 batteries + Snellen 6/6 & Ishihara color vision self-check.',
    image: '/images/tool-cbat-medical.webp',
  },
  {
    key: 'photo-doubt',
    badge: 'AI VISION',
    title: 'AI Photo Doubt Solver',
    desc: 'Snap any printed or handwritten Railway question for instant bilingual solution.',
    image: '/images/notes-maths.webp',
  },
];

export default function AspirantToolsHub({
  onStartMock,
  onStartCustomQuiz = null,
  onOpenPassPro,
  onOpenAuth = null,
  user = null,
  profile = null,
  hasPassPro = false,
  initialTool = 'calculator',
  initialRouteKey = 'tools',
  onSelectTool = null,
  onNavigateRoute = null,
}) {
  const [activeTool, setActiveTool] = useState(initialTool || 'calculator');
  const [toolCat, setToolCat] = useState('all');

  useEffect(() => {
    if (initialTool) setActiveTool(initialTool);
  }, [initialTool]);

  // Tool 1: Score Calculator State
  const [examPreset, setExamPreset] = useState('alp'); // 'alp' | 'tech' | 'ntpc' | 'groupd'
  const [totalQuestions, setTotalQuestions] = useState(75);
  const [attempted, setAttempted] = useState(62);
  const [correct, setCorrect] = useState(52);
  const [category, setCategory] = useState('OBC'); // 'UR' | 'OBC' | 'EWS' | 'SC' | 'ST'

  // Handle Preset Changes
  const handlePresetChange = (preset) => {
    setExamPreset(preset);
    if (preset === 'alp') {
      setTotalQuestions(75);
      setAttempted(60);
      setCorrect(50);
    } else {
      setTotalQuestions(100);
      setAttempted(82);
      setCorrect(70);
    }
  };

  const incorrect = Math.max(0, attempted - correct);
  const unattempted = Math.max(0, totalQuestions - attempted);
  const positiveMarks = correct * 1.0;
  const negativePenalty = incorrect * 0.3333;
  const rawScore = Math.max(0, positiveMarks - negativePenalty).toFixed(2);
  const accuracy = attempted > 0 ? ((correct / attempted) * 100).toFixed(1) : 0;
  const percentage = totalQuestions > 0 ? ((rawScore / totalQuestions) * 100).toFixed(1) : 0;

  // Safe Score Status
  const getSafeScoreStatus = () => {
    const numScore = parseFloat(rawScore);
    const benchmark = examPreset === 'alp' ? 48 : 68;
    if (numScore >= benchmark) return { label: 'Safe Zone (CBT-2 की तैयारी शुरू करें)', color: 'text-emerald-400 bg-emerald-500/10 border-emerald-500/30' };
    if (numScore >= benchmark - 8) return { label: 'Borderline Zone (नॉर्मलाइजेशन पर निर्भर)', color: 'text-amber-400 bg-amber-500/10 border-amber-500/30' };
    return { label: 'Need Improvement (मॉक टेस्ट प्रैक्टिस बढ़ाएं)', color: 'text-rose-400 bg-rose-500/10 border-rose-500/30' };
  };

  // Tool 2: Normalization State
  const [normRaw, setNormRaw] = useState(48.5);
  const [shiftDiff, setShiftDiff] = useState('tough'); // 'tough' | 'moderate' | 'easy'
  const [selectedZone, setSelectedZone] = useState('Patna');

  const calculateNormalizedScore = () => {
    let boost = 0;
    if (shiftDiff === 'tough') boost = 6.8;
    else if (shiftDiff === 'moderate') boost = 3.2;
    else boost = 0.5;
    return (parseFloat(normRaw || 0) + boost).toFixed(2);
  };

  // Tool 3: Eligibility State
  const [userEdu, setUserEdu] = useState('iti'); // 'iti' | 'diploma' | 'btech' | '12pcm' | 'graduate'
  const [userTrade, setUserTrade] = useState('electrician'); // 'electrician' | 'fitter' | 'mech' | 'elec_engg' | 'pcm' | 'other'

  // Tool 4: Cheatsheets State (lazy-loaded on demand to keep tools hub chunk compact)
  const [cheatSubject, setCheatSubject] = useState('physics');
  const [cheatSearch, setCheatSearch] = useState('');
  const [copiedId, setCopiedId] = useState(null);
  const [cheatsheetsData, setCheatsheetsData] = useState(null);

  useEffect(() => {
    if (activeTool !== 'cheatsheets' || cheatsheetsData) return undefined;
    let cancelled = false;
    import('../data/cheatsheetsData')
      .then((mod) => {
        if (!cancelled && mod?.CHEATSHEETS_DATA) setCheatsheetsData(mod.CHEATSHEETS_DATA);
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [activeTool, cheatsheetsData]);

  const handleCopyFormula = (text, id) => {
    navigator.clipboard?.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  // WhatsApp Share Result
  const handleShareOnWhatsApp = () => {
    trackEvent('tool_whatsapp_share', {
      tool_name: 'calculator',
      exam: examPreset,
      raw_score: Number(rawScore) || 0,
    });
    const text = `🎯 *RailwayPrep Score Report*\nExam: ${examPreset.toUpperCase()}\nRaw Score: *${rawScore}* / ${totalQuestions}\nAccuracy: *${accuracy}%* (${correct} Correct, ${incorrect} Wrong)\nCheck your score here: https://railwayprep.com`;
    window.open(`https://api.whatsapp.com/send?text=${encodeURIComponent(text)}`, '_blank');
  };

  const visibleToolTabs =
    toolCat === 'all'
      ? TOOL_TABS
      : TOOL_TABS.filter((t) => t.cat === toolCat || t.key === activeTool);

  const isDirectToolRoute = Boolean(initialRouteKey && initialRouteKey !== 'tools');

  const toolDiscoveryDirectory = (
    <>
      {isDirectToolRoute && (
        <div className="pt-2 border-t border-slate-800/70">
          <h2 className="text-sm sm:text-base font-extrabold text-white mb-3">
            Explore More Free Railway Aspirant Tools
          </h2>
        </div>
      )}

      {/* Featured Visual Flagship Tools Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
        {FEATURED_TOOL_CARDS.map((card) => {
          const isSelected = activeTool === card.key;
          return (
            <button
              key={card.key}
              type="button"
              onClick={() => {
                setActiveTool(card.key);
                onSelectTool?.(card.key);
                trackEvent('tool_use', { tool_name: card.key });
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className={`text-left rounded-2xl border overflow-hidden transition-all cursor-pointer flex flex-col justify-between group ${
                isSelected
                  ? 'bg-slate-900 border-teal-400 ring-1 ring-teal-400/50 shadow-lg'
                  : 'bg-slate-900/75 border-slate-800 hover:border-teal-500/50 hover:-translate-y-0.5'
              }`}
            >
              <div>
                <div className="rp-keep-dark relative aspect-[16/8] overflow-hidden bg-[#0B1120] border-b border-slate-800/80">
                  <img
                    src={card.image}
                    alt={card.title}
                    width="768"
                    height="432"
                    loading={isDirectToolRoute ? 'lazy' : 'eager'}
                    decoding="async"
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#0B1120] via-transparent to-transparent pointer-events-none" />
                  <span className="absolute top-2 right-2 px-2 py-0.5 rounded-full bg-slate-950/85 border border-white/15 text-[9.5px] font-extrabold text-teal-300">
                    {card.badge}
                  </span>
                </div>
                <div className="p-3.5">
                  <div className="text-xs sm:text-sm font-extrabold text-white group-hover:text-teal-300 transition-colors line-clamp-1">
                    {card.title}
                  </div>
                  <p className="text-[11px] text-slate-400 mt-1 line-clamp-2 leading-relaxed">{card.desc}</p>
                </div>
              </div>
            </button>
          );
        })}
      </div>

      {/* Categorized Tool Directory Picker */}
      <div className="rounded-2xl bg-slate-900/75 border border-slate-800 p-3.5 sm:p-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2 pb-2.5 border-b border-slate-800/80">
          <div className="flex flex-wrap items-center gap-1.5">
            {TOOL_CATEGORIES.map((c) => (
              <button
                key={c.id}
                type="button"
                onClick={() => setToolCat(c.id)}
                className={`px-3 py-1 rounded-lg text-[11px] font-bold transition-colors cursor-pointer ${
                  toolCat === c.id
                    ? 'bg-amber-400 text-slate-950'
                    : 'bg-slate-950/70 text-slate-400 hover:text-white border border-slate-800'
                }`}
              >
                {c.label}
              </button>
            ))}
          </div>
          <span className="text-[11px] text-slate-400 hidden sm:inline">
            Active: <b className="text-teal-300">{TOOL_TABS.find((t) => t.key === activeTool)?.label}</b>
          </span>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {visibleToolTabs.map((t) => {
            const isActive = activeTool === t.key;
            return (
              <button
                key={t.key}
                type="button"
                onClick={() => {
                  setActiveTool(t.key);
                  onSelectTool?.(t.key);
                  trackEvent('tool_use', { tool_name: t.key });
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                className={`px-3 py-2 rounded-xl text-xs font-semibold transition-all flex items-center gap-1.5 cursor-pointer border ${
                  isActive
                    ? 'bg-teal-500 text-slate-950 border-teal-400 font-bold shadow-sm'
                    : 'bg-slate-950/75 border-slate-800 text-slate-300 hover:text-white hover:border-slate-700'
                }`}
              >
                <span>{t.label}</span>
                {t.badge && (
                  <span
                    className={`text-[9px] font-bold px-1.5 py-0.2 rounded ${
                      isActive ? 'bg-slate-950/15 text-slate-950' : 'bg-teal-500/15 text-teal-300'
                    }`}
                  >
                    {t.badge}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>
    </>
  );

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-9 space-y-6">
      {!isDirectToolRoute ? (
        <>
          {/* Header Banner */}
          <div className="text-center max-w-3xl mx-auto">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-teal-500/12 border border-teal-500/30 text-teal-300 font-bold text-xs mb-3">
              <Sparkles className="w-3.5 h-3.5 text-teal-400" />
              <span>RRB Aspirant Smart Utilities Hub • 100% Free Tools</span>
            </div>
            <h1 className="font-display text-3xl sm:text-4xl font-extrabold text-white tracking-tight">
              रेलवे अभ्यर्थी <span className="text-teal-400">स्मार्ट टूल्स एवं सुविधाएं</span>
            </h1>
            <p className="text-xs sm:text-sm text-slate-400 mt-2">
              Answer Key चेकर, Photo/Sign रिसाइज़र, सटीक उम्र व 7th CPC सैलरी कैलकुलेटर, Flashcards और ALP साइको सिम्युलेटर।
            </p>
          </div>
          {toolDiscoveryDirectory}
        </>
      ) : (
        <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-slate-800/80 text-xs">
          <div className="inline-flex items-center gap-2 text-slate-300 font-semibold">
            <span className="px-2.5 py-0.5 rounded-full bg-teal-500/12 border border-teal-500/30 text-teal-300 font-bold text-[11px]">
              Free RRB Utility
            </span>
            <span className="text-white font-bold">
              {TOOL_TABS.find((t) => t.key === activeTool)?.label || 'RailwayPrep Tool'}
            </span>
          </div>
          <button
            type="button"
            onClick={() => onNavigateRoute?.('tools')}
            className="text-xs font-bold text-teal-300 hover:underline cursor-pointer inline-flex items-center gap-1"
          >
            <span>All 19 Free RRB Tools</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* TOOL 0: RRB DIGIALM ANSWER KEY SCORE CHECKER */}
      {activeTool === 'answer-key' && (
        <Suspense fallback={ToolPanelSkeleton}>
          <AnswerKeyCheckerPanel
            onStartMock={onStartMock}
            onStartCustomQuiz={onStartCustomQuiz}
            onNavigateRoute={onNavigateRoute}
            user={user}
            profile={profile}
            hasPassPro={hasPassPro}
            onOpenAuth={onOpenAuth}
            onOpenPassPro={onOpenPassPro}
            initialRouteKey={initialRouteKey}
          />
        </Suspense>
      )}

      {/* TOOL 0B: RRB PHOTO & SIGNATURE KB RESIZER */}
      {activeTool === 'photo-resizer' && (
        <Suspense fallback={ToolPanelSkeleton}>
          <PhotoSignatureResizerPanel />
        </Suspense>
      )}

      {/* TOOL 0C: EXACT AGE ELIGIBILITY & 7TH CPC SALARY */}
      {activeTool === 'age-salary' && (
        <Suspense fallback={ToolPanelSkeleton}>
          <AgeSalaryCalculatorPanel />
        </Suspense>
      )}

      {/* TOOL 0D: RAILWAY RAPID MEMORY FLASHCARDS */}
      {activeTool === 'flashcards' && (
        <Suspense fallback={ToolPanelSkeleton}>
          <RapidFlashcardsPanel
            user={user}
            onOpenAuth={onOpenAuth}
            onOpenPassPro={onOpenPassPro}
          />
        </Suspense>
      )}

      {/* TOOL 0E: ZONE-WISE CUTOFF & COMPETITION EXPLORER */}
      {activeTool === 'cutoff-explorer' && (
        <Suspense fallback={ToolPanelSkeleton}>
          <ZoneCutoffExplorerPanel onStartMock={onStartMock} onNavigateRoute={onNavigateRoute} />
        </Suspense>
      )}

      {/* TOOL 0F: INTERACTIVE SYLLABUS WEIGHTAGE & PROGRESS TRACKER */}
      {activeTool === 'syllabus-tracker' && (
        <Suspense fallback={ToolPanelSkeleton}>
          <SyllabusTrackerPanel onStartMock={onStartMock} />
        </Suspense>
      )}

      {/* TOOL 0G: RRB FORM REJECTION PRE-CHECK */}
      {activeTool === 'rejection-checker' && (
        <Suspense fallback={ToolPanelSkeleton}>
          <FormRejectionCheckerPanel
            onSwitchTool={(nextKey) => {
              setActiveTool(nextKey);
              onSelectTool?.(nextKey);
            }}
          />
        </Suspense>
      )}

      {/* TOOL 0H: LIVE ADMIT CARD, E-CALL & 21 OFFICIAL RRBS */}
      {activeTool === 'admit-links' && (
        <Suspense fallback={ToolPanelSkeleton}>
          <LiveAdmitCardHubPanel
            onSwitchTool={(nextKey) => {
              setActiveTool(nextKey);
              onSelectTool?.(nextKey);
            }}
            onNavigateRoute={onNavigateRoute}
          />
        </Suspense>
      )}

      {/* TOOL 0I: 26 NCERT CHAPTER PYQ QUIZZER */}
      {activeTool === 'ncert-quiz' && (
        <Suspense fallback={ToolPanelSkeleton}>
          <NcertChapterQuizPanel onStartMock={onStartMock} />
        </Suspense>
      )}

      {/* TOOL 0J: EXAM WEIGHTAGE MATRIX, TREND RADAR & TOP REPEATED PYQS ANALYZER */}
      {activeTool === 'pyq-weightage' && (
        <Suspense
          fallback={
            <div className="rounded-2xl bg-slate-900/80 border border-slate-800 p-8 space-y-4">
              <div className="h-6 w-56 rounded-lg rp-shimmer" />
              <div className="h-36 rounded-xl rp-shimmer" />
            </div>
          }
        >
          <PyqWeightageAnalyzerPanel
            onStartCustomQuiz={onStartCustomQuiz}
            onStartMock={onStartMock}
            onNavigateRoute={onNavigateRoute}
          />
        </Suspense>
      )}

      {/* TOOL 0K: A-1/A-2 MEDICAL VISION SIMULATOR & DV CRUCIAL DATE CHECKER */}
      {(activeTool === 'medical-eye' || activeTool === 'dv-checker') && (
        <Suspense
          fallback={
            <div className="rounded-2xl bg-slate-900/80 border border-slate-800 p-8 space-y-4">
              <div className="h-6 w-48 rounded-lg rp-shimmer" />
              <div className="h-36 rounded-xl rp-shimmer" />
            </div>
          }
        >
          <MedicalAndDvToolsPanel
            key={activeTool}
            initialMode={activeTool === 'dv-checker' ? 'dv' : 'medical'}
          />
        </Suspense>
      )}

      {/* TOOL 0L: MULTIMODAL AI PHOTO DOUBT SOLVER */}
      {activeTool === 'photo-doubt' && (
        <Suspense
          fallback={
            <div className="rounded-2xl bg-slate-900/80 border border-slate-800 p-8 space-y-4">
              <div className="h-6 w-48 rounded-lg rp-shimmer" />
              <div className="h-36 rounded-xl rp-shimmer" />
            </div>
          }
        >
          <PhotoDoubtSolverPanel
            user={user}
            hasPassPro={hasPassPro}
            onOpenAuth={onOpenAuth}
            onOpenPassPro={onOpenPassPro}
          />
        </Suspense>
      )}

      {/* TOOL 1: SCORE & NEGATIVE MARKING CALCULATOR */}
      {activeTool === 'calculator' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Controls */}
          <div className="lg:col-span-7 bg-slate-900/70 border border-slate-800 rounded-3xl p-6 sm:p-8 shadow-xl">
            <div className="flex items-center justify-between mb-6">
              <div>
                <h3 className="text-lg font-black text-white flex items-center gap-2">
                  <Calculator className="w-5 h-5 text-teal-400" />
                  <span>Railway Raw Score Calculator</span>
                </h3>
                <p className="text-xs text-slate-400 mt-0.5">रेलवे भर्ती बोर्ड (-0.33) निगेटिव मार्किंग के साथ शुद्ध अंक निकालें</p>
              </div>
              <div className="flex gap-1.5 bg-slate-950 p-1 rounded-xl border border-slate-800 text-xs">
                {['alp', 'tech', 'ntpc'].map((p) => (
                  <button
                    key={p}
                    onClick={() => handlePresetChange(p)}
                    className={`px-2.5 py-1 rounded-lg font-bold uppercase transition-all ${
                      examPreset === p ? 'bg-teal-500 text-slate-950 font-black' : 'text-slate-400 hover:text-white'
                    }`}
                  >
                    {p}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-5">
              <div>
                <div className="flex justify-between text-xs font-bold mb-1.5">
                  <span className="text-slate-300">कुल प्रश्न (Total Questions)</span>
                  <span className="text-teal-400">{totalQuestions} Qs</span>
                </div>
                <input
                  type="range"
                  min="30"
                  max="120"
                  value={totalQuestions}
                  onChange={(e) => setTotalQuestions(Number(e.target.value))}
                  className="w-full accent-teal-500 cursor-pointer"
                />
              </div>

              <div>
                <div className="flex justify-between text-xs font-bold mb-1.5">
                  <span className="text-slate-300">हल किए गए सवाल (Attempted)</span>
                  <span className="text-sky-400">{attempted} / {totalQuestions}</span>
                </div>
                <input
                  type="range"
                  min="0"
                  max={totalQuestions}
                  value={attempted}
                  onChange={(e) => {
                    const val = Number(e.target.value);
                    setAttempted(val);
                    if (correct > val) setCorrect(val);
                  }}
                  className="w-full accent-sky-500 cursor-pointer"
                />
              </div>

              <div>
                <div className="flex justify-between text-xs font-bold mb-1.5">
                  <span className="text-slate-300">सही उत्तर (Correct Answers - +1.00 Marks)</span>
                  <span className="text-emerald-400 font-extrabold">{correct}</span>
                </div>
                <input
                  type="range"
                  min="0"
                  max={attempted}
                  value={correct}
                  onChange={(e) => setCorrect(Number(e.target.value))}
                  className="w-full accent-emerald-500 cursor-pointer"
                />
              </div>

              {/* Number Inputs for Quick Type */}
              <div className="grid grid-cols-3 gap-3 pt-2">
                <div className="bg-slate-950/80 p-3 rounded-2xl border border-slate-800 text-center">
                  <span className="text-[11px] text-slate-400 block mb-1">Attempted</span>
                  <input
                    type="number"
                    min="0"
                    max={totalQuestions}
                    value={attempted}
                    onChange={(e) => {
                      const v = Math.min(totalQuestions, Math.max(0, Number(e.target.value) || 0));
                      setAttempted(v);
                      if (correct > v) setCorrect(v);
                    }}
                    className="w-full bg-slate-900 border border-slate-700 rounded-lg py-1 text-center font-bold text-white text-sm focus:border-teal-400 focus:outline-none"
                  />
                </div>
                <div className="bg-slate-950/80 p-3 rounded-2xl border border-slate-800 text-center">
                  <span className="text-[11px] text-emerald-400 block mb-1">Correct</span>
                  <input
                    type="number"
                    min="0"
                    max={attempted}
                    value={correct}
                    onChange={(e) => {
                      const v = Math.min(attempted, Math.max(0, Number(e.target.value) || 0));
                      setCorrect(v);
                    }}
                    className="w-full bg-slate-900 border border-emerald-500/40 rounded-lg py-1 text-center font-bold text-emerald-300 text-sm focus:border-emerald-400 focus:outline-none"
                  />
                </div>
                <div className="bg-slate-950/80 p-3 rounded-2xl border border-slate-800 text-center">
                  <span className="text-[11px] text-rose-400 block mb-1">Wrong (-0.33)</span>
                  <div className="py-1 font-bold text-rose-400 text-sm">{incorrect}</div>
                </div>
              </div>

              {/* Category Selection */}
              <div>
                <span className="text-xs text-slate-400 block mb-2 font-medium">आपकी श्रेणी (Category):</span>
                <div className="grid grid-cols-5 gap-2">
                  {['UR', 'OBC', 'EWS', 'SC', 'ST'].map(cat => (
                    <button
                      key={cat}
                      onClick={() => setCategory(cat)}
                      className={`py-2 rounded-xl text-xs font-bold cursor-pointer transition-all ${
                        category === cat ? 'bg-amber-400 text-slate-950 font-black shadow-md shadow-amber-400/20' : 'bg-slate-950 border border-slate-800 text-slate-400 hover:text-white'
                      }`}
                    >
                      {cat}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Results Card */}
          <div className="lg:col-span-5 bg-gradient-to-b from-slate-900 to-slate-950 border border-teal-500/30 rounded-3xl p-6 sm:p-8 shadow-2xl flex flex-col justify-between">
            <div>
              <div className="text-center pb-6 border-b border-slate-800">
                <span className="text-xs text-slate-400 uppercase tracking-widest font-extrabold">Final Calculated Raw Score</span>
                <div className="text-5xl font-black text-transparent bg-clip-text bg-gradient-to-r from-teal-300 via-emerald-400 to-teal-200 mt-2">
                  {rawScore}
                </div>
                <span className="text-xs text-slate-400 mt-1 block">out of {totalQuestions} Marks ({percentage}%)</span>
                
                {/* Safe Status Badge */}
                <div className={`mt-4 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold border ${getSafeScoreStatus().color}`}>
                  <CheckCircle2 className="w-4 h-4" />
                  <span>{getSafeScoreStatus().label}</span>
                </div>
              </div>

              {/* Breakdown Grid */}
              <div className="grid grid-cols-2 gap-3 my-6">
                <div className="bg-slate-950/80 p-3.5 rounded-2xl border border-slate-800">
                  <span className="text-[11px] text-slate-400 block">Accuracy %</span>
                  <div className="text-xl font-bold text-teal-400 mt-1">{accuracy}%</div>
                </div>
                <div className="bg-slate-950/80 p-3.5 rounded-2xl border border-slate-800">
                  <span className="text-[11px] text-slate-400 block">Negative Penalty</span>
                  <div className="text-xl font-bold text-rose-400 mt-1">-{negativePenalty.toFixed(2)}</div>
                </div>
                <div className="bg-slate-950/80 p-3.5 rounded-2xl border border-slate-800">
                  <span className="text-[11px] text-slate-400 block">Correct Marks</span>
                  <div className="text-xl font-bold text-emerald-400 mt-1">+{positiveMarks}</div>
                </div>
                <div className="bg-slate-950/80 p-3.5 rounded-2xl border border-slate-800">
                  <span className="text-[11px] text-slate-400 block">Unattempted</span>
                  <div className="text-xl font-bold text-slate-400 mt-1">{unattempted} Qs</div>
                </div>
              </div>
            </div>

            <div className="space-y-3 pt-4 border-t border-slate-800/80">
              <button
                onClick={handleShareOnWhatsApp}
                className="w-full min-h-[42px] py-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white rp-keep-white font-bold text-xs flex items-center justify-center gap-2 shadow-lg shadow-emerald-950 cursor-pointer transition-all"
              >
                <Share2 className="w-4 h-4" />
                <span>Share Score Card on WhatsApp</span>
              </button>
              <button
                onClick={() => onStartMock()}
                className="w-full py-3 rounded-xl bg-teal-500 hover:bg-teal-400 text-slate-950 font-black text-xs flex items-center justify-center gap-2 cursor-pointer transition-all"
              >
                <span>Take Live Official CBT Mock Test Now</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* TOOL 2: NORMALIZATION PREDICTOR */}
      {activeTool === 'normalization' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-7 bg-slate-900/70 border border-slate-800 rounded-3xl p-6 sm:p-8 shadow-xl">
            <h3 className="text-lg font-black text-white flex items-center gap-2 mb-2">
              <Scale className="w-5 h-5 text-teal-400" />
              <span>RRB Percentile Normalization Predictor</span>
            </h3>
            <p className="text-xs text-slate-400 mb-6">
              रेलवे के आधिकारिक पर्सेंटाइल फॉर्मूले के आधार पर अपनी शिफ्ट की डिफ़िकल्टी के अनुसार अनुमानित नॉर्मलाइज्ड स्कोर जानें।
            </p>

            <div className="space-y-6">
              <div>
                <label className="text-xs font-bold text-slate-300 block mb-2">आपका रॉ स्कोर (Raw Marks):</label>
                <input
                  type="number"
                  step="0.1"
                  value={normRaw}
                  onChange={(e) => setNormRaw(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-700 rounded-xl px-4 py-3 font-bold text-teal-400 text-lg focus:border-teal-400 focus:outline-none"
                />
              </div>

              <div>
                <label className="text-xs font-bold text-slate-300 block mb-2">आपकी शिफ्ट का स्तर (Shift Difficulty):</label>
                <div className="grid grid-cols-3 gap-3">
                  {[
                    { id: 'tough', label: 'कठिन (Tough)', boost: '+5 से +8 अंक' },
                    { id: 'moderate', label: 'मध्यम (Moderate)', boost: '+2 से +4 अंक' },
                    { id: 'easy', label: 'आसान (Easy)', boost: '+0 से +1 अंक' }
                  ].map(lvl => (
                    <button
                      key={lvl.id}
                      onClick={() => setShiftDiff(lvl.id)}
                      className={`p-3 rounded-2xl border text-center cursor-pointer transition-all ${
                        shiftDiff === lvl.id
                          ? 'bg-teal-500/10 border-teal-500 text-white font-bold'
                          : 'bg-slate-950 border-slate-800 text-slate-400 hover:text-white'
                      }`}
                    >
                      <div className="text-xs font-bold">{lvl.label}</div>
                      <div className="text-[10px] text-teal-400/80 mt-1">{lvl.boost}</div>
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="text-xs font-bold text-slate-300 block mb-2">चयनित रेलवे ज़ोन (Selected RRB Zone):</label>
                <select
                  value={selectedZone}
                  onChange={(e) => setSelectedZone(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-700 rounded-xl px-4 py-3 text-sm text-slate-200 focus:border-teal-400 focus:outline-none cursor-pointer"
                >
                  {ZONES.map(z => (
                    <option key={z.name} value={z.name}>
                      RRB {z.name} (अनुमानित कट-ऑफ: ~{z.expectedCutoff} | प्रतिस्पर्धा: {z.competition})
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          <div className="lg:col-span-5 bg-gradient-to-b from-slate-900 to-slate-950 border border-slate-800 rounded-3xl p-6 sm:p-8 shadow-xl text-center">
            <span className="text-xs text-slate-400 uppercase tracking-widest font-extrabold">Estimated Normalized Score</span>
            <div className="text-5xl font-black text-amber-400 my-4">
              {calculateNormalizedScore()}
            </div>
            <p className="text-xs text-slate-400 mb-6">
              आपके रॉ स्कोर ({normRaw}) में शिफ्ट डिफ़िकल्टी के अनुसार ~{(calculateNormalizedScore() - normRaw).toFixed(1)} अंक की सामान्य वृद्धि अनुमानित है।
            </p>

            <div className="p-4 rounded-2xl bg-slate-950 border border-slate-800 text-left space-y-2.5 text-xs">
              <div className="flex justify-between">
                <span className="text-slate-400">Target Zone:</span>
                <span className="font-bold text-white">RRB {selectedZone}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Zone Safe Cutoff:</span>
                <span className="font-bold text-teal-400">~{ZONES.find(z => z.name === selectedZone)?.expectedCutoff} Marks</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">CBT-2 Selection Probability:</span>
                <span className={`font-bold ${calculateNormalizedScore() >= (ZONES.find(z => z.name === selectedZone)?.expectedCutoff || 50) ? 'text-emerald-400' : 'text-amber-400'}`}>
                  {calculateNormalizedScore() >= (ZONES.find(z => z.name === selectedZone)?.expectedCutoff || 50) ? '🟢 High Chance (सुरक्षित)' : '🟡 Borderline (मेहनत जारी रखें)'}
                </span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TOOL 3: ELIGIBILITY & TRADE CHECKER */}
      {activeTool === 'eligibility' && (
        <div className="bg-slate-900/70 border border-slate-800 rounded-3xl p-6 sm:p-8 shadow-xl max-w-4xl mx-auto">
          <h3 className="text-lg font-black text-white flex items-center gap-2 mb-2">
            <GraduationCap className="w-5 h-5 text-teal-400" />
            <span>ALP एवं Technician पोस्ट व ट्रेड एलिजिबिलिटी विज़ार्ड</span>
          </h3>
          <p className="text-xs text-slate-400 mb-6">
            अपनी शैक्षणिक योग्यता और ट्रेड का चयन करें — जानें आप किन-किन रेलवे पदों और मेडिकल स्टैंडर्ड के लिए पात्र हैं।
          </p>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
            <div>
              <label className="text-xs font-bold text-slate-300 block mb-2">आपकी उच्चतम योग्यता (Highest Qualification):</label>
              <div className="space-y-2">
                {[
                  { id: 'iti', label: '10th + ITI (NCVT / SCVT Recognized)' },
                  { id: 'diploma', label: '3-Year Polytechnic Engineering Diploma' },
                  { id: 'btech', label: 'B.E. / B.Tech in Engineering' },
                  { id: '12pcm', label: '12th (Physics & Mathematics)' },
                  { id: 'graduate', label: 'General Graduate (B.A / B.Sc / B.Com)' }
                ].map(edu => (
                  <button
                    key={edu.id}
                    onClick={() => setUserEdu(edu.id)}
                    className={`w-full text-left px-4 py-3 rounded-xl border text-xs font-semibold cursor-pointer transition-all ${
                      userEdu === edu.id
                        ? 'bg-teal-500/15 border-teal-500 text-teal-300 font-bold'
                        : 'bg-slate-950 border-slate-800 text-slate-300 hover:bg-slate-800'
                    }`}
                  >
                    {edu.label}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="text-xs font-bold text-slate-300 block mb-2">ट्रेड / इंजीनियरिंग शाखा (Trade / Branch):</label>
              <div className="space-y-2">
                {[
                  { id: 'electrician', label: 'Electrician / Wireman / Electronics' },
                  { id: 'fitter', label: 'Fitter / Turner / Machinist' },
                  { id: 'diesel', label: 'Diesel Mechanic / Motor Vehicle' },
                  { id: 'mech', label: 'Mechanical / Automobile Engineering' },
                  { id: 'elec_engg', label: 'Electrical / Electronics Engineering' },
                  { id: 'pcm', label: 'Class 12 Physics & Maths Stream' }
                ].map(tr => (
                  <button
                    key={tr.id}
                    onClick={() => setUserTrade(tr.id)}
                    className={`w-full text-left px-4 py-3 rounded-xl border text-xs font-semibold cursor-pointer transition-all ${
                      userTrade === tr.id
                        ? 'bg-amber-500/15 border-amber-500 text-amber-300 font-bold'
                        : 'bg-slate-950 border-slate-800 text-slate-300 hover:bg-slate-800'
                    }`}
                  >
                    {tr.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Results Output */}
          <div className="p-6 rounded-2xl bg-gradient-to-r from-teal-950/40 via-slate-950 to-slate-900 border border-teal-500/30">
            <h4 className="text-sm font-black text-white mb-3 flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-400" />
              <span>आपके लिए पात्र रेलवे पद (Eligible Railway Positions):</span>
            </h4>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <div className="p-3 rounded-xl bg-slate-900/80 border border-slate-800">
                <span className="font-bold text-teal-300 block">🎯 Assistant Loco Pilot (RRB ALP)</span>
                <span className="text-slate-400 text-[11px] mt-1 block">
                  पात्रता: {userEdu !== '12pcm' && userEdu !== 'graduate' ? '✅ 100% Eligible' : '❌ Not Eligible (ITI/Diploma/B.Tech required)'}
                </span>
                <span className="text-[10px] text-amber-400 block mt-1">Medical Standard: A-1 (6/6 Distance Vision without glasses)</span>
              </div>

              <div className="p-3 rounded-xl bg-slate-900/80 border border-slate-800">
                <span className="font-bold text-teal-300 block">⚡ Technician Grade-III (CEN 02/2026)</span>
                <span className="text-slate-400 text-[11px] mt-1 block">
                  {userEdu === '12pcm' ? '✅ Eligible for Signal & Telecom (S&T)' : '✅ Eligible for Trade-Specific Workshop/Diesel/Electrical Posts'}
                </span>
                <span className="text-[10px] text-amber-400 block mt-1">Medical Standard: B-1 / B-2</span>
              </div>
            </div>

            <div className="mt-4 pt-4 border-t border-slate-800/80 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
              <div className="text-slate-300">
                <span className="font-bold text-amber-300">CBT-2 Part-B Qualifying Trade: </span>
                {userTrade === 'electrician' ? 'Electrician (75 Qs, 35% Qualifying)' : 'Fitter / Relevant Trade'}
              </div>
              <button
                onClick={() => onStartMock()}
                className="px-4 py-2 rounded-xl bg-teal-500 text-slate-950 font-bold text-xs cursor-pointer"
              >
                Start ALP Mock Test →
              </button>
            </div>
          </div>
        </div>
      )}

      {/* TOOL 4: CHEATSHEETS & FORMULAS */}
      {activeTool === 'cheatsheets' && (
        <div className="space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex gap-2 overflow-x-auto pb-1">
              {[
                { id: 'physics', label: 'भौतिक विज्ञान (Physics)' },
                { id: 'chemistry', label: 'रसायन विज्ञान (Chemistry)' },
                { id: 'maths', label: 'गणित शॉर्टकट (Maths)' },
                { id: 'reasoning', label: 'तर्कशक्ति नियम (Reasoning)' }
              ].map(sub => (
                <button
                  key={sub.id}
                  onClick={() => setCheatSubject(sub.id)}
                  className={`px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                    cheatSubject === sub.id
                      ? 'bg-amber-400 text-slate-950 font-black shadow-md shadow-amber-400/20'
                      : 'bg-slate-900 border border-slate-800 text-slate-300 hover:text-white'
                  }`}
                >
                  {sub.label}
                </button>
              ))}
            </div>

            <input
              type="text"
              placeholder="Search formula, e.g. 'Ohm', 'Speed', 'Soda'..."
              value={cheatSearch}
              onChange={(e) => setCheatSearch(e.target.value)}
              className="bg-slate-900 border border-slate-800 rounded-xl px-4 py-2 text-xs text-slate-200 placeholder-slate-500 focus:border-teal-400 focus:outline-none w-full sm:w-64"
            />
          </div>

          {/* Cards Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {((cheatsheetsData?.[cheatSubject]) || [])
              .filter(item => 
                item.topic.toLowerCase().includes(cheatSearch.toLowerCase()) ||
                item.formulas.some(f => f.name.toLowerCase().includes(cheatSearch.toLowerCase()) || f.formula.toLowerCase().includes(cheatSearch.toLowerCase()))
              )
              .map(item => (
                <div key={item.id} className="p-6 rounded-3xl bg-slate-900/70 border border-slate-800 shadow-xl flex flex-col justify-between">
                  <div>
                    <div className="flex items-center justify-between mb-3">
                      <span className="text-[10px] font-extrabold uppercase px-2.5 py-1 rounded-full bg-teal-500/10 text-teal-300 border border-teal-500/30">
                        {item.category}
                      </span>
                    </div>
                    <h4 className="text-base font-black text-white mb-4">{item.topic}</h4>

                    <div className="space-y-3">
                      {item.formulas.map((f, i) => (
                        <div key={i} className="p-3 rounded-2xl bg-slate-950/80 border border-slate-800/80">
                          <div className="flex items-center justify-between">
                            <span className="text-xs font-bold text-slate-200">{f.name}</span>
                            <button
                              onClick={() => handleCopyFormula(f.formula, `${item.id}-${i}`)}
                              className="text-[11px] text-slate-400 hover:text-teal-300 flex items-center gap-1 cursor-pointer"
                            >
                              {copiedId === `${item.id}-${i}` ? (
                                <>
                                  <Check className="w-3.5 h-3.5 text-emerald-400" />
                                  <span className="text-emerald-400">Copied</span>
                                </>
                              ) : (
                                <>
                                  <Copy className="w-3.5 h-3.5" />
                                  <span>Copy</span>
                                </>
                              )}
                            </button>
                          </div>
                          <div className="font-mono text-sm font-bold text-teal-300 mt-1.5">{f.formula}</div>
                          <div className="text-[11px] text-slate-400 mt-1">{f.desc}</div>
                        </div>
                      ))}
                    </div>
                  </div>

                  {item.examTip && (
                    <div className="mt-4 p-3 rounded-xl bg-amber-500/10 border border-amber-500/30 text-[11px] text-amber-300 flex items-start gap-2">
                      <Zap className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                      <div>
                        <span className="font-bold">Exam Pro-Tip: </span>
                        <span>{item.examTip}</span>
                      </div>
                    </div>
                  )}
                </div>
              ))}
          </div>
        </div>
      )}

      {/* TOOL 5: FULL 5-BATTERY ALP CBAT PSYCHO SIMULATOR */}
      {activeTool === 'psycho' && (
        <Suspense fallback={ToolPanelSkeleton}>
          <CbatPsychoSimulator
            onStartMock={onStartMock}
            user={user}
            onOpenAuth={onOpenAuth}
            onOpenPassPro={onOpenPassPro}
          />
        </Suspense>
      )}

      {/* TOOL 6: EXAM CALENDAR */}
      {activeTool === 'calendar' && (
        <div className="bg-slate-900/70 border border-slate-800 rounded-3xl p-6 sm:p-8 shadow-xl max-w-4xl mx-auto">
          <h3 className="text-lg font-black text-white flex items-center gap-2 mb-2">
            <Calendar className="w-5 h-5 text-teal-400" />
            <span>Railway Recruitment Board (RRB) 2025–2026 Exam Calendar</span>
          </h3>
          <p className="text-xs text-slate-400 mb-6">
            रेलवे भर्ती बोर्ड द्वारा जारी नवीनतम परीक्षा समय-सारणी, आवेदन तिथियां एवं आगामी शिफ्ट्स।
          </p>

          <div className="space-y-4">
            {[
              {
                exam: 'RRB ALP (Assistant Loco Pilot - CEN 01/2026)',
                stages: 'CBT-1 (Active Now) → CBT-2 → CBAT (Psycho) → DV',
                dates: 'CBT-1: Nov-Feb Live | CBT-2: June 2026',
                status: 'LIVE ALL-INDIA MOCK TESTS',
                statusColor: 'text-emerald-400 bg-emerald-500/10 border-emerald-500/30'
              },
              {
                exam: 'RRB Technician Grade-I & III (CEN 02/2026)',
                stages: 'Single Stage CBT → Document Verification & Medical',
                dates: 'Exam Date: Nov/Dec 2026 | Posts: 9,144',
                status: 'PREPARATION STAGE',
                statusColor: 'text-amber-400 bg-amber-500/10 border-amber-500/30'
              },
              {
                exam: 'RRB Non-Technical Popular Categories (NTPC Graduate & UG)',
                stages: 'CBT-1 (100 Qs) → CBT-2 (120 Qs) → Typing/CBAT',
                dates: 'Notification Active | CBT-1: Late 2026',
                status: 'NOTIFICATION OUT',
                statusColor: 'text-sky-400 bg-sky-500/10 border-sky-500/30'
              },
              {
                exam: 'RRB Level-1 (Group D Trackman / Pointsman)',
                stages: 'Computer Based Test (100 Qs) → PET (Physical Test)',
                dates: 'Upcoming CEN 08/2026 | Expected Posts: 30,000+',
                status: 'UPCOMING EXAM',
                statusColor: 'text-purple-400 bg-purple-500/10 border-purple-500/30'
              }
            ].map((ev, i) => (
              <div key={i} className="p-4 rounded-2xl bg-slate-950 border border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-sm text-white">{ev.exam}</span>
                  </div>
                  <div className="text-xs text-slate-400 mt-1">चयन प्रक्रिया: {ev.stages}</div>
                  <div className="text-xs text-teal-300 font-mono mt-0.5">{ev.dates}</div>
                </div>

                <div className="flex items-center gap-3 shrink-0">
                  <span className={`px-2.5 py-1 rounded-full text-[10px] font-extrabold uppercase border ${ev.statusColor}`}>
                    {ev.status}
                  </span>
                  <button
                    onClick={() => onStartMock()}
                    className="px-3 py-1.5 rounded-xl bg-teal-500 hover:bg-teal-400 text-slate-950 font-bold text-xs cursor-pointer"
                  >
                    Mocks →
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {isDirectToolRoute && toolDiscoveryDirectory}

    </div>
  );
}
