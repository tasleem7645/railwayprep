import React, { useState, useEffect, Suspense, lazy } from 'react';
import { 
  Calculator, Scale, GraduationCap, BookOpen, Brain, 
  Calendar, CheckCircle2, AlertCircle, ArrowRight, Share2, 
  RefreshCw, Trophy, Zap, Download, Copy, Check, Clock, Eye, FileCheck2, Wrench as WrenchIcon
} from 'lucide-react';
import { RRB_ZONES } from '../utils/cutoffCalculator';
import { trackEvent } from '../utils/googleServices';
import { lazyWithRetry } from '../utils/chunkRecovery';
import { PYQ_COUNT_LABEL } from '../constants';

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
  <div className="bg-white border border-[#DFE3E8] rounded-lg shadow-[0_1px_2px_rgba(16,42,67,0.06)] p-4 sm:p-5 space-y-4 min-h-[620px]">
    <div className="h-6 w-56 rounded-lg rp-shimmer" />
    <div className="h-4 w-72 rounded-lg rp-shimmer" />
    <div className="h-52 rounded-md rp-shimmer" />
    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
      <div className="h-24 rounded-md rp-shimmer" />
      <div className="h-24 rounded-md rp-shimmer" />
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

const FEATURED_TOOL_ICONS = { 'answer-key': FileCheck2, 'pyq-weightage': BookOpen, psycho: Brain, 'photo-doubt': Eye };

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
    badge: `${PYQ_COUNT_LABEL} PYQs`,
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
    if (numScore >= benchmark) return { label: 'Safe Zone (CBT-2 की तैयारी शुरू करें)', color: 'text-[#1E7A46] bg-[#E7F3EC] border-[#BFDCCB]' };
    if (numScore >= benchmark - 8) return { label: 'Borderline Zone (नॉर्मलाइजेशन पर निर्भर)', color: 'text-[#B34A08] bg-[#FFF3E8] border-[#F3C9A8]' };
    return { label: 'Need Improvement (मॉक टेस्ट प्रैक्टिस बढ़ाएं)', color: 'text-[#B42318] bg-[#FBEDEB] border-[#EFC4C0]' };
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
        <div className="pt-2 border-t border-[#DFE3E8]">
          <h2 className="text-[17px] font-bold text-[#102A43] mb-3">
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
              className={`text-left bg-white border rounded-lg shadow-[0_1px_2px_rgba(16,42,67,0.06)] p-4 transition-colors cursor-pointer flex flex-col justify-between group ${
                isSelected
                  ? 'border-[#102A43] ring-1 ring-[#102A43]'
                  : 'border-[#DFE3E8] hover:border-[#C9D1D9]'
              }`}
            >
              <div>
                <div className="flex items-start justify-between gap-2">
                  <span className="w-9 h-9 rounded-md bg-[#EAF2F8] text-[#102A43] flex items-center justify-center shrink-0">
                    {React.createElement(FEATURED_TOOL_ICONS[card.key] || WrenchIcon, { className: 'w-4.5 h-4.5' })}
                  </span>
                  <span className="px-1.5 py-0.5 rounded-[4px] bg-[#EEF2F6] border border-[#DFE3E8] text-[10px] font-semibold text-[#102A43]">
                    {card.badge}
                  </span>
                </div>
                <div className="text-sm font-semibold text-[#1C2733] mt-3 line-clamp-2">
                  {card.title}
                </div>
                <p className="text-xs text-[#68707A] mt-1 line-clamp-2 leading-relaxed">{card.desc}</p>
              </div>
              <div className="flex items-center justify-between mt-3 pt-3 border-t border-[#EEF2F6]">
                <span className="px-1.5 py-0.5 rounded-[4px] bg-[#E7F3EC] text-[10px] font-semibold text-[#1E7A46]">FREE</span>
                <span className="text-xs font-semibold text-[#F06414] inline-flex items-center gap-1">
                  Open Tool <ArrowRight className="w-3.5 h-3.5" />
                </span>
              </div>
            </button>
          );
        })}
      </div>

      {/* Categorized Tool Directory Picker */}
      <div className="bg-white border border-[#DFE3E8] rounded-lg shadow-[0_1px_2px_rgba(16,42,67,0.06)] p-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#DFE3E8]">
          <div className="flex flex-wrap items-center gap-1.5">
            {TOOL_CATEGORIES.map((c) => (
              <button
                key={c.id}
                type="button"
                onClick={() => setToolCat(c.id)}
                className={`px-3 py-2 -mb-px border-b-2 text-[13px] transition-colors cursor-pointer ${
                  toolCat === c.id
                    ? 'border-[#F06414] text-[#102A43] font-semibold'
                    : 'border-transparent text-[#68707A] hover:text-[#102A43]'
                }`}
              >
                {c.label}
              </button>
            ))}
          </div>
          <span className="text-[11px] text-[#68707A] hidden sm:inline">
            Active: <b className="text-[#1D6FB8]">{TOOL_TABS.find((t) => t.key === activeTool)?.label}</b>
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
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
                className={`px-3 py-2.5 rounded-md text-[13px] text-left transition-colors flex items-center justify-between gap-2 cursor-pointer border ${
                  isActive
                    ? 'bg-[#102A43] text-white border-[#102A43] font-semibold'
                    : 'bg-white border-[#DFE3E8] text-[#1C2733] hover:border-[#C9D1D9] hover:bg-[#F7F9FB]'
                }`}
              >
                <span>{t.label}</span>
                {t.badge && (
                  <span
                    className={`text-[10px] font-semibold px-1.5 py-0.5 rounded-[4px] shrink-0 ${
                      isActive ? 'bg-white/15 text-white' : 'bg-[#EAF2F8] text-[#1D6FB8]'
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
    <div className="bg-white text-[#1C2733]">
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-5 sm:py-7 space-y-5">
      {!isDirectToolRoute ? (
        <>
          {/* Breadcrumb-style header */}
          <div>
            <nav aria-label="Breadcrumb" className="text-xs text-[#68707A] flex items-center gap-1.5">
              <span>RailwayPrep</span>
              <span aria-hidden="true">/</span>
              <span className="text-[#102A43] font-semibold">Aspirant Tools</span>
              <span className="ml-2 px-1.5 py-0.5 rounded-[4px] bg-[#E7F3EC] text-[10px] font-semibold text-[#1E7A46]">FREE</span>
            </nav>
            <h1 className="text-xl font-bold text-[#102A43] mt-2">
              रेलवे अभ्यर्थी स्मार्ट टूल्स एवं सुविधाएं
            </h1>
            <p className="text-[13px] text-[#68707A] mt-1">
              Answer Key चेकर, Photo/Sign रिसाइज़र, सटीक उम्र व 7th CPC सैलरी कैलकुलेटर, Flashcards और ALP साइको सिम्युलेटर।
            </p>
          </div>
          {toolDiscoveryDirectory}
        </>
      ) : (
        <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-[#DFE3E8] text-xs">
          <div className="inline-flex items-center gap-2 text-[#1C2733] font-semibold">
            <span className="px-2.5 py-0.5 rounded-[4px] bg-[#EAF2F8] border border-[#C9DCEC] text-[#1D6FB8] font-bold text-[11px]">
              Free RRB Utility
            </span>
            <span className="text-[#1C2733] font-bold">
              {TOOL_TABS.find((t) => t.key === activeTool)?.label || 'RailwayPrep Tool'}
            </span>
          </div>
          <button
            type="button"
            onClick={() => onNavigateRoute?.('tools')}
            className="text-xs font-bold text-[#1D6FB8] hover:underline cursor-pointer inline-flex items-center gap-1"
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
            <div className="rounded-lg bg-white border border-[#DFE3E8] p-8 space-y-4">
              <div className="h-6 w-56 rounded-lg rp-shimmer" />
              <div className="h-36 rounded-md rp-shimmer" />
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
            <div className="rounded-lg bg-white border border-[#DFE3E8] p-8 space-y-4">
              <div className="h-6 w-48 rounded-lg rp-shimmer" />
              <div className="h-36 rounded-md rp-shimmer" />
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
            <div className="rounded-lg bg-white border border-[#DFE3E8] p-8 space-y-4">
              <div className="h-6 w-48 rounded-lg rp-shimmer" />
              <div className="h-36 rounded-md rp-shimmer" />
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
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
          {/* Controls */}
          <div className="lg:col-span-7 bg-white border border-[#DFE3E8] rounded-lg p-4 sm:p-5 shadow-[0_1px_2px_rgba(16,42,67,0.06)]">
            <div className="flex items-center justify-between mb-6">
              <div>
                <h3 className="text-lg font-bold text-[#1C2733] flex items-center gap-2">
                  <Calculator className="w-5 h-5 text-[#1D6FB8]" />
                  <span>Railway Raw Score Calculator</span>
                </h3>
                <p className="text-xs text-[#68707A] mt-0.5">रेलवे भर्ती बोर्ड (-0.33) निगेटिव मार्किंग के साथ शुद्ध अंक निकालें</p>
              </div>
              <div className="flex gap-1.5 bg-white p-1 rounded-md border border-[#DFE3E8] text-xs">
                {['alp', 'tech', 'ntpc'].map((p) => (
                  <button
                    key={p}
                    onClick={() => handlePresetChange(p)}
                    className={`px-2.5 py-1 rounded-lg font-bold uppercase transition-all ${
                      examPreset === p ? 'bg-[#102A43] text-white font-bold' : 'text-[#68707A] hover:text-[#102A43]'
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
                  <span className="text-[#1C2733]">कुल प्रश्न (Total Questions)</span>
                  <span className="text-[#1D6FB8]">{totalQuestions} Qs</span>
                </div>
                <input
                  type="range"
                  min="30"
                  max="120"
                  value={totalQuestions}
                  onChange={(e) => setTotalQuestions(Number(e.target.value))}
                  className="w-full accent-[#102A43] cursor-pointer"
                />
              </div>

              <div>
                <div className="flex justify-between text-xs font-bold mb-1.5">
                  <span className="text-[#1C2733]">हल किए गए सवाल (Attempted)</span>
                  <span className="text-[#1D6FB8]">{attempted} / {totalQuestions}</span>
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
                  className="w-full accent-[#102A43] cursor-pointer"
                />
              </div>

              <div>
                <div className="flex justify-between text-xs font-bold mb-1.5">
                  <span className="text-[#1C2733]">सही उत्तर (Correct Answers - +1.00 Marks)</span>
                  <span className="text-[#1E7A46] font-semibold">{correct}</span>
                </div>
                <input
                  type="range"
                  min="0"
                  max={attempted}
                  value={correct}
                  onChange={(e) => setCorrect(Number(e.target.value))}
                  className="w-full accent-[#102A43] cursor-pointer"
                />
              </div>

              {/* Number Inputs for Quick Type */}
              <div className="grid grid-cols-3 gap-2 sm:gap-3 pt-2">
                <div className="bg-white p-2 sm:p-3 rounded-lg border border-[#DFE3E8] text-center min-w-0">
                  <span className="text-[11px] text-[#68707A] block mb-1">Attempted</span>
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
                    className="w-full h-[38px] bg-white border border-[#C9D1D9] rounded-md text-center font-semibold text-[#1C2733] text-sm focus:border-[#1D6FB8] focus:outline-none"
                  />
                </div>
                <div className="bg-white p-2 sm:p-3 rounded-lg border border-[#DFE3E8] text-center min-w-0">
                  <span className="text-[11px] text-[#1E7A46] block mb-1">Correct</span>
                  <input
                    type="number"
                    min="0"
                    max={attempted}
                    value={correct}
                    onChange={(e) => {
                      const v = Math.min(attempted, Math.max(0, Number(e.target.value) || 0));
                      setCorrect(v);
                    }}
                    className="w-full h-[38px] bg-white border border-[#C9D1D9] rounded-md text-center font-semibold text-[#1E7A46] text-sm focus:border-[#1D6FB8] focus:outline-none"
                  />
                </div>
                <div className="bg-white p-2 sm:p-3 rounded-lg border border-[#DFE3E8] text-center min-w-0">
                  <span className="text-[11px] text-[#B42318] block mb-1">Wrong (-0.33)</span>
                  <div className="py-1 font-bold text-[#B42318] text-sm">{incorrect}</div>
                </div>
              </div>

              {/* Category Selection */}
              <div>
                <span className="text-xs text-[#68707A] block mb-2 font-medium">आपकी श्रेणी (Category):</span>
                <div className="grid grid-cols-5 gap-1.5 sm:gap-2">
                  {['UR', 'OBC', 'EWS', 'SC', 'ST'].map(cat => (
                    <button
                      key={cat}
                      onClick={() => setCategory(cat)}
                      className={`py-2 rounded-md text-xs font-bold cursor-pointer transition-all ${
                        category === cat ? 'bg-[#102A43] text-white font-bold shadow-[0_1px_2px_rgba(16,42,67,0.06)] ' : 'bg-white border border-[#DFE3E8] text-[#68707A] hover:text-[#102A43]'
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
          <div className="lg:col-span-5 border border-[#C9DCEC] rounded-lg p-4 sm:p-5 shadow-[0_1px_2px_rgba(16,42,67,0.06)] flex flex-col justify-between">
            <div>
              <div className="text-center pb-6 border-b border-[#DFE3E8]">
                <span className="text-xs text-[#68707A] uppercase tracking-widest font-semibold">Final Calculated Raw Score</span>
                <div className="text-[32px] leading-tight font-bold text-[#102A43] mt-2 tabular-nums">
                  {rawScore}
                </div>
                <span className="text-xs text-[#68707A] mt-1 block">out of {totalQuestions} Marks ({percentage}%)</span>
                
                {/* Safe Status Badge */}
                <div className={`mt-4 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[4px] text-xs font-bold border ${getSafeScoreStatus().color}`}>
                  <CheckCircle2 className="w-4 h-4" />
                  <span>{getSafeScoreStatus().label}</span>
                </div>
              </div>

              {/* Breakdown Grid */}
              <div className="grid grid-cols-2 gap-3 my-6">
                <div className="bg-white p-3.5 rounded-lg border border-[#DFE3E8]">
                  <span className="text-[11px] text-[#68707A] block">Accuracy %</span>
                  <div className="text-xl font-bold text-[#1D6FB8] mt-1">{accuracy}%</div>
                </div>
                <div className="bg-white p-3.5 rounded-lg border border-[#DFE3E8]">
                  <span className="text-[11px] text-[#68707A] block">Negative Penalty</span>
                  <div className="text-xl font-bold text-[#B42318] mt-1">-{negativePenalty.toFixed(2)}</div>
                </div>
                <div className="bg-white p-3.5 rounded-lg border border-[#DFE3E8]">
                  <span className="text-[11px] text-[#68707A] block">Correct Marks</span>
                  <div className="text-xl font-bold text-[#1E7A46] mt-1">+{positiveMarks}</div>
                </div>
                <div className="bg-white p-3.5 rounded-lg border border-[#DFE3E8]">
                  <span className="text-[11px] text-[#68707A] block">Unattempted</span>
                  <div className="text-xl font-bold text-[#68707A] mt-1">{unattempted} Qs</div>
                </div>
              </div>
            </div>

            <div className="space-y-3 pt-4 border-t border-[#DFE3E8]">
              <button
                onClick={handleShareOnWhatsApp}
                className="w-full h-[38px] rounded-md bg-white border border-[#C9D1D9] hover:bg-[#F7F9FB] text-[#1C2733] font-semibold text-[13px] flex items-center justify-center gap-2 cursor-pointer transition-colors"
              >
                <Share2 className="w-4 h-4" />
                <span>Share Score Card on WhatsApp</span>
              </button>
              <button
                onClick={() => onStartMock()}
                className="w-full h-[38px] rounded-md bg-[#F06414] hover:bg-[#D9570F] text-white font-semibold text-[13px] flex items-center justify-center gap-2 cursor-pointer transition-colors"
              >
                <span>Take a CBT Mock Test</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* TOOL 2: NORMALIZATION PREDICTOR */}
      {activeTool === 'normalization' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
          <div className="lg:col-span-7 bg-white border border-[#DFE3E8] rounded-lg p-4 sm:p-5 shadow-[0_1px_2px_rgba(16,42,67,0.06)]">
            <h3 className="text-lg font-bold text-[#1C2733] flex items-center gap-2 mb-2">
              <Scale className="w-5 h-5 text-[#1D6FB8]" />
              <span>RRB Percentile Normalization Predictor</span>
            </h3>
            <p className="text-xs text-[#68707A] mb-6">
              रेलवे के आधिकारिक पर्सेंटाइल फॉर्मूले के आधार पर अपनी शिफ्ट की डिफ़िकल्टी के अनुसार अनुमानित नॉर्मलाइज्ड स्कोर जानें।
            </p>

            <div className="space-y-4">
              <div>
                <label className="text-xs font-bold text-[#1C2733] block mb-2">आपका रॉ स्कोर (Raw Marks):</label>
                <input
                  type="number"
                  step="0.1"
                  value={normRaw}
                  onChange={(e) => setNormRaw(e.target.value)}
                  className="w-full h-[38px] bg-white border border-[#C9D1D9] rounded-md px-3 font-semibold text-[#102A43] text-sm focus:border-[#1D6FB8] focus:outline-none"
                />
              </div>

              <div>
                <label className="text-xs font-bold text-[#1C2733] block mb-2">आपकी शिफ्ट का स्तर (Shift Difficulty):</label>
                <div className="grid grid-cols-1 min-[420px]:grid-cols-3 gap-2 sm:gap-3">
                  {[
                    { id: 'tough', label: 'कठिन (Tough)', boost: '+5 से +8 अंक' },
                    { id: 'moderate', label: 'मध्यम (Moderate)', boost: '+2 से +4 अंक' },
                    { id: 'easy', label: 'आसान (Easy)', boost: '+0 से +1 अंक' }
                  ].map(lvl => (
                    <button
                      key={lvl.id}
                      onClick={() => setShiftDiff(lvl.id)}
                      className={`p-2.5 sm:p-3 rounded-lg border text-center cursor-pointer transition-all min-w-0 break-words ${
                        shiftDiff === lvl.id
                          ? 'bg-[#EAF2F8] border-[#102A43] text-[#1C2733] font-bold'
                          : 'bg-white border-[#DFE3E8] text-[#68707A] hover:text-[#102A43]'
                      }`}
                    >
                      <div className="text-xs font-bold">{lvl.label}</div>
                      <div className="text-[10px] text-[#1D6FB8] mt-1">{lvl.boost}</div>
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="text-xs font-bold text-[#1C2733] block mb-2">चयनित रेलवे ज़ोन (Selected RRB Zone):</label>
                <select
                  value={selectedZone}
                  onChange={(e) => setSelectedZone(e.target.value)}
                  className="w-full h-[38px] bg-white border border-[#C9D1D9] rounded-md px-3 text-sm text-[#1C2733] focus:border-[#1D6FB8] focus:outline-none cursor-pointer"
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

          <div className="lg:col-span-5 border border-[#DFE3E8] rounded-lg p-4 sm:p-5 shadow-[0_1px_2px_rgba(16,42,67,0.06)] text-center">
            <span className="text-xs text-[#68707A] uppercase tracking-widest font-semibold">Estimated Normalized Score</span>
            <div className="text-[32px] leading-tight font-bold text-[#102A43] my-3 tabular-nums">
              {calculateNormalizedScore()}
            </div>
            <p className="text-xs text-[#68707A] mb-6">
              आपके रॉ स्कोर ({normRaw}) में शिफ्ट डिफ़िकल्टी के अनुसार ~{(calculateNormalizedScore() - normRaw).toFixed(1)} अंक की सामान्य वृद्धि अनुमानित है।
            </p>

            <div className="p-4 rounded-lg bg-white border border-[#DFE3E8] text-left space-y-2.5 text-xs">
              <div className="flex justify-between">
                <span className="text-[#68707A]">Target Zone:</span>
                <span className="font-bold text-[#1C2733]">RRB {selectedZone}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#68707A]">Zone Safe Cutoff:</span>
                <span className="font-bold text-[#1D6FB8]">~{ZONES.find(z => z.name === selectedZone)?.expectedCutoff} Marks</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#68707A]">CBT-2 Selection Probability:</span>
                <span className={`font-bold ${calculateNormalizedScore() >= (ZONES.find(z => z.name === selectedZone)?.expectedCutoff || 50) ? 'text-[#1E7A46]' : 'text-[#B34A08]'}`}>
                  {calculateNormalizedScore() >= (ZONES.find(z => z.name === selectedZone)?.expectedCutoff || 50) ? 'High Chance (सुरक्षित)' : 'Borderline (मेहनत जारी रखें)'}
                </span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TOOL 3: ELIGIBILITY & TRADE CHECKER */}
      {activeTool === 'eligibility' && (
        <div className="bg-white border border-[#DFE3E8] rounded-lg p-4 sm:p-5 shadow-[0_1px_2px_rgba(16,42,67,0.06)] max-w-4xl mx-auto">
          <h3 className="text-lg font-bold text-[#1C2733] flex items-center gap-2 mb-2">
            <GraduationCap className="w-5 h-5 text-[#1D6FB8]" />
            <span>ALP एवं Technician पोस्ट व ट्रेड एलिजिबिलिटी विज़ार्ड</span>
          </h3>
          <p className="text-xs text-[#68707A] mb-6">
            अपनी शैक्षणिक योग्यता और ट्रेड का चयन करें — जानें आप किन-किन रेलवे पदों और मेडिकल स्टैंडर्ड के लिए पात्र हैं।
          </p>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
            <div>
              <label className="text-xs font-bold text-[#1C2733] block mb-2">आपकी उच्चतम योग्यता (Highest Qualification):</label>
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
                    className={`w-full text-left px-4 py-3 rounded-md border text-xs font-semibold cursor-pointer transition-all ${
                      userEdu === edu.id
                        ? 'bg-[#EAF2F8] border-[#102A43] text-[#1D6FB8] font-bold'
                        : 'bg-white border-[#DFE3E8] text-[#1C2733] hover:bg-[#F7F9FB]'
                    }`}
                  >
                    {edu.label}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="text-xs font-bold text-[#1C2733] block mb-2">ट्रेड / इंजीनियरिंग शाखा (Trade / Branch):</label>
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
                    className={`w-full text-left px-4 py-3 rounded-md border text-xs font-semibold cursor-pointer transition-all ${
                      userTrade === tr.id
                        ? 'bg-[#FFF3E8] border-[#102A43] text-[#B34A08] font-bold'
                        : 'bg-white border-[#DFE3E8] text-[#1C2733] hover:bg-[#F7F9FB]'
                    }`}
                  >
                    {tr.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Results Output */}
          <div className="p-6 rounded-lg border border-[#C9DCEC]">
            <h4 className="text-sm font-bold text-[#1C2733] mb-3 flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-[#1E7A46]" />
              <span>आपके लिए पात्र रेलवे पद (Eligible Railway Positions):</span>
            </h4>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <div className="p-3 rounded-md bg-white border border-[#DFE3E8]">
                <span className="font-semibold text-[#102A43] block">Assistant Loco Pilot (RRB ALP)</span>
                <span className="text-[#68707A] text-[11px] mt-1 block">
                  पात्रता: {userEdu !== '12pcm' && userEdu !== 'graduate' ? '✓ 100% Eligible' : '✕ Not Eligible (ITI/Diploma/B.Tech required)'}
                </span>
                <span className="text-[10px] text-[#B34A08] block mt-1">Medical Standard: A-1 (6/6 Distance Vision without glasses)</span>
              </div>

              <div className="p-3 rounded-md bg-white border border-[#DFE3E8]">
                <span className="font-semibold text-[#102A43] block">Technician Grade-III (CEN 02/2026)</span>
                <span className="text-[#68707A] text-[11px] mt-1 block">
                  {userEdu === '12pcm' ? '✓ Eligible for Signal & Telecom (S&T)' : '✓ Eligible for Trade-Specific Workshop/Diesel/Electrical Posts'}
                </span>
                <span className="text-[10px] text-[#B34A08] block mt-1">Medical Standard: B-1 / B-2</span>
              </div>
            </div>

            <div className="mt-4 pt-4 border-t border-[#DFE3E8] flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
              <div className="text-[#1C2733]">
                <span className="font-bold text-[#B34A08]">CBT-2 Part-B Qualifying Trade: </span>
                {userTrade === 'electrician' ? 'Electrician (75 Qs, 35% Qualifying)' : 'Fitter / Relevant Trade'}
              </div>
              <button
                onClick={() => onStartMock()}
                className="px-4 py-2 rounded-md bg-[#102A43] text-white font-bold text-xs cursor-pointer"
              >
                Start ALP Mock Test →
              </button>
            </div>
          </div>
        </div>
      )}

      {/* TOOL 4: CHEATSHEETS & FORMULAS */}
      {activeTool === 'cheatsheets' && (
        <div className="space-y-4">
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
                  className={`px-4 py-2 rounded-md text-xs font-bold transition-all cursor-pointer ${
                    cheatSubject === sub.id
                      ? 'bg-[#102A43] text-white font-bold shadow-[0_1px_2px_rgba(16,42,67,0.06)] '
                      : 'bg-white border border-[#DFE3E8] text-[#1C2733] hover:text-[#102A43]'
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
              className="h-[38px] bg-white border border-[#C9D1D9] rounded-md px-3 text-sm text-[#1C2733] placeholder-[#68707A] focus:border-[#1D6FB8] focus:outline-none w-full sm:w-64"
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
                <div key={item.id} className="p-6 rounded-lg bg-white border border-[#DFE3E8] shadow-[0_1px_2px_rgba(16,42,67,0.06)] flex flex-col justify-between">
                  <div>
                    <div className="flex items-center justify-between mb-3">
                      <span className="text-[10px] font-semibold uppercase px-2.5 py-1 rounded-[4px] bg-[#EAF2F8] text-[#1D6FB8] border border-[#C9DCEC]">
                        {item.category}
                      </span>
                    </div>
                    <h4 className="text-base font-bold text-[#1C2733] mb-4">{item.topic}</h4>

                    <div className="space-y-3">
                      {item.formulas.map((f, i) => (
                        <div key={i} className="p-3 rounded-lg bg-white border border-[#DFE3E8]">
                          <div className="flex items-center justify-between">
                            <span className="text-xs font-bold text-[#1C2733]">{f.name}</span>
                            <button
                              onClick={() => handleCopyFormula(f.formula, `${item.id}-${i}`)}
                              className="text-[11px] text-[#68707A] hover:text-[#1D6FB8] flex items-center gap-1 cursor-pointer"
                            >
                              {copiedId === `${item.id}-${i}` ? (
                                <>
                                  <Check className="w-3.5 h-3.5 text-[#1E7A46]" />
                                  <span className="text-[#1E7A46]">Copied</span>
                                </>
                              ) : (
                                <>
                                  <Copy className="w-3.5 h-3.5" />
                                  <span>Copy</span>
                                </>
                              )}
                            </button>
                          </div>
                          <div className="font-mono text-sm font-bold text-[#1D6FB8] mt-1.5">{f.formula}</div>
                          <div className="text-[11px] text-[#68707A] mt-1">{f.desc}</div>
                        </div>
                      ))}
                    </div>
                  </div>

                  {item.examTip && (
                    <div className="mt-4 p-3 rounded-md bg-[#FFF3E8] border border-[#F3C9A8] text-[11px] text-[#B34A08] flex items-start gap-2">
                      <Zap className="w-4 h-4 text-[#B34A08] shrink-0 mt-0.5" />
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
        <div className="bg-white border border-[#DFE3E8] rounded-lg p-4 sm:p-5 shadow-[0_1px_2px_rgba(16,42,67,0.06)] max-w-4xl mx-auto">
          <h3 className="text-lg font-bold text-[#1C2733] flex items-center gap-2 mb-2">
            <Calendar className="w-5 h-5 text-[#1D6FB8]" />
            <span>Railway Recruitment Board (RRB) 2025–2026 Exam Calendar</span>
          </h3>
          <p className="text-xs text-[#68707A] mb-6">
            रेलवे भर्ती बोर्ड द्वारा जारी नवीनतम परीक्षा समय-सारणी, आवेदन तिथियां एवं आगामी शिफ्ट्स।
          </p>

          <div className="space-y-4">
            {[
              {
                exam: 'RRB ALP (Assistant Loco Pilot - CEN 01/2026)',
                stages: 'CBT-1 (Active Now) → CBT-2 → CBAT (Psycho) → DV',
                dates: 'CBT-1: Nov-Feb Live | CBT-2: June 2026',
                status: 'LIVE ALL-INDIA MOCK TESTS',
                statusColor: 'text-[#1E7A46] bg-[#E7F3EC] border-[#BFDCCB]'
              },
              {
                exam: 'RRB Technician Grade-I & III (CEN 02/2026)',
                stages: 'Single Stage CBT → Document Verification & Medical',
                dates: 'Exam Date: Nov/Dec 2026 | Posts: 9,144',
                status: 'PREPARATION STAGE',
                statusColor: 'text-[#B34A08] bg-[#FFF3E8] border-[#F3C9A8]'
              },
              {
                exam: 'RRB Non-Technical Popular Categories (NTPC Graduate & UG)',
                stages: 'CBT-1 (100 Qs) → CBT-2 (120 Qs) → Typing/CBAT',
                dates: 'Notification Active | CBT-1: Late 2026',
                status: 'NOTIFICATION OUT',
                statusColor: 'text-[#1D6FB8] bg-[#EAF2F8] border-[#C9DCEC]'
              },
              {
                exam: 'RRB Level-1 (Group D Trackman / Pointsman)',
                stages: 'Computer Based Test (100 Qs) → PET (Physical Test)',
                dates: 'Upcoming CEN 08/2026 | Expected Posts: 30,000+',
                status: 'UPCOMING EXAM',
                statusColor: 'text-[#1D6FB8] bg-[#EAF2F8] border-[#C9DCEC]'
              }
            ].map((ev, i) => (
              <div key={i} className="p-4 rounded-lg bg-white border border-[#DFE3E8] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-sm text-[#1C2733]">{ev.exam}</span>
                  </div>
                  <div className="text-xs text-[#68707A] mt-1">चयन प्रक्रिया: {ev.stages}</div>
                  <div className="text-xs text-[#1D6FB8] font-mono mt-0.5">{ev.dates}</div>
                </div>

                <div className="flex items-center gap-3 shrink-0">
                  <span className={`px-2.5 py-1 rounded-[4px] text-[10px] font-semibold uppercase border ${ev.statusColor}`}>
                    {ev.status}
                  </span>
                  <button
                    onClick={() => onStartMock()}
                    className="text-[13px] font-semibold text-[#1D6FB8] hover:underline cursor-pointer shrink-0"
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
    </div>
  );
}
