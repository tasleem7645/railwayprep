import React, { useState, useEffect, useMemo, Suspense, lazy } from 'react';
import { RRB_CHECKER_FAQS } from '../data/aeoAnswerData';
import {
  Calculator, Scale, GraduationCap,
  Calendar, CheckCircle2, ArrowRight, Share2,
  Zap, Copy, Check, ClipboardCheck, TrendingUp, BarChart3, Flame,
  MapPinned, Camera, ChartColumn, BookOpen, Layers, BookMarked,
  ListChecks, Eye, FileCheck2, Brain, IdCard, ImagePlus, FileWarning,
  Wallet, CalendarDays, ListOrdered, Search, Sparkles, ChevronLeft,
} from 'lucide-react';
import { RRB_ZONES } from '../utils/cutoffCalculator';
import { trackEvent } from '../utils/googleServices';
import { lazyWithRetry } from '../utils/chunkRecovery';
import { parseRouteTarget } from '../utils/routeNavigation';
import { PYQ_COUNT_LABEL } from '../constants';
import DailyCrossPromoStrip from './DailyCrossPromoStrip';
import ToolSeoSection from './ToolSeoSection';
import { getLightCardBadgeClass } from '../utils/promoBadges';

const CbatPsychoSimulator = lazyWithRetry(() => import('./CbatPsychoSimulator'), lazy);
const AnswerKeyCheckerPanel = lazyWithRetry(() => import('./AnswerKeyCheckerPanel'), lazy);
const SscAnswerKeyChecker = lazyWithRetry(() => import('./SscAnswerKeyChecker'), lazy);
const MoreExamsChecker = lazyWithRetry(() => import('./MoreExamsChecker'), lazy);
const PhotoSignatureResizerPanel = lazyWithRetry(() => import('./PhotoSignatureResizerPanel'), lazy);
const AgeSalaryCalculatorPanel = lazyWithRetry(() => import('./AgeSalaryCalculatorPanel'), lazy);
const RapidFlashcardsPanel = lazyWithRetry(() => import('./RapidFlashcardsPanel'), lazy);
const ZoneCutoffExplorerPanel = lazyWithRetry(() => import('./ZoneCutoffExplorerPanel'), lazy);
const CutoffPredictorView = lazyWithRetry(() => import('./CutoffPredictorView'), lazy);
const SyllabusTrackerPanel = lazyWithRetry(() => import('./SyllabusTrackerPanel'), lazy);
const FormRejectionCheckerPanel = lazyWithRetry(() => import('./FormRejectionCheckerPanel'), lazy);
const LiveAdmitCardHubPanel = lazyWithRetry(() => import('./LiveAdmitCardHubPanel'), lazy);
const NcertChapterQuizPanel = lazyWithRetry(() => import('./NcertChapterQuizPanel'), lazy);
const PyqWeightageAnalyzerPanel = lazyWithRetry(() => import('./PyqWeightageAnalyzerPanel'), lazy);
const MedicalAndDvToolsPanel = lazyWithRetry(() => import('./MedicalAndDvToolsPanel'), lazy);
const PhotoDoubtSolverPanel = lazyWithRetry(() => import('./PhotoDoubtSolverPanel'), lazy);
const NtpcPostPreferencePanel = lazyWithRetry(() => import('./NtpcPostPreferencePanel'), lazy);

const CARD = 'rounded-2xl border border-[#DFE3E8] dark:border-[#252B3B] bg-white dark:bg-[#141822] shadow-xs';

const ToolPanelSkeleton = (
  <div className={`${CARD} p-5 sm:p-7 space-y-4 min-h-[560px]`}>
    <div className="h-6 w-56 rounded-2xl rp-shimmer" />
    <div className="h-4 w-72 rounded-2xl rp-shimmer" />
    <div className="h-52 rounded-xl rp-shimmer" />
    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
      <div className="h-24 rounded-xl rp-shimmer" />
      <div className="h-24 rounded-xl rp-shimmer" />
    </div>
  </div>
);

const ZONES = RRB_ZONES.filter((z) => z.code !== 'ALL');

const TOOL_ICONS = {
  'answer-key': ClipboardCheck,
  'ssc-gd-checker': ClipboardCheck,
  'ssc-mts-checker': ClipboardCheck,
  'ssc-cgl-checker': ClipboardCheck,
  'ssc-cgl-dest': ClipboardCheck,
  'ssc-chsl-checker': ClipboardCheck,
  'ssc-chsl-typing': ClipboardCheck,
  'ssc-dp-constable-checker': ClipboardCheck,
  'ssc-selection-post-checker': ClipboardCheck,
  'cutoff-predictor': TrendingUp,
  'shift-wise-analysis': BarChart3,
  'toughest-questions': Flame,
  'cutoff-explorer': MapPinned,
  calculator: Calculator,
  normalization: Scale,
  'age-salary': Wallet,
  eligibility: GraduationCap,
  'photo-doubt': Camera,
  'pyq-weightage': ChartColumn,
  'ncert-quiz': BookOpen,
  flashcards: Layers,
  cheatsheets: BookMarked,
  'syllabus-tracker': ListChecks,
  psycho: Brain,
  'medical-eye': Eye,
  'dv-checker': FileCheck2,
  'admit-links': IdCard,
  'photo-resizer': ImagePlus,
  'rejection-checker': FileWarning,
  calendar: CalendarDays,
  'ntpc-preference': ListOrdered,
};

const TOOL_HUB_GROUPS = [
  { id: 'rank', label: 'Railway Answer Key & Cutoff', keys: ['answer-key', 'cutoff-predictor', 'shift-wise-analysis', 'toughest-questions', 'cutoff-explorer'] },
  { id: 'ssc', label: 'SSC Tools', keys: ['ssc-gd-checker', 'ssc-mts-checker', 'ssc-cgl-checker', 'ssc-cgl-dest', 'ssc-chsl-checker', 'ssc-chsl-typing', 'ssc-dp-constable-checker', 'ssc-selection-post-checker'] },
  { id: 'calc', label: 'Calculators & Eligibility', keys: ['calculator', 'normalization', 'age-salary', 'eligibility'] },
  { id: 'study', label: 'Practice & Study Tools', keys: ['photo-doubt', 'pyq-weightage', 'ncert-quiz', 'flashcards', 'cheatsheets', 'syllabus-tracker', 'psycho'] },
  { id: 'forms', label: 'Medical, Forms & Utilities', keys: ['medical-eye', 'dv-checker', 'admit-links', 'photo-resizer', 'rejection-checker', 'calendar', 'ntpc-preference'] },
];

const TOOL_TABS = [
  { key: 'answer-key', cat: 'rank', label: 'RRB Answer Key Checker', badge: '⚡ TRENDING', desc: 'RRB response sheet score, shift rank and cutoff estimate' },
  { key: 'ssc-gd-checker', cat: 'ssc', label: 'SSC GD Answer Key Checker', badge: 'FREE', desc: 'SSC GD score, shift rank and expected cutoff estimate', route: 'tools/ssc-gd-answer-key-calculator' },
  { key: 'ssc-mts-checker', cat: 'ssc', label: 'SSC MTS Answer Key Checker', badge: 'FREE', desc: 'SSC MTS Session-I status, Session-II merit score and cutoff estimate', route: 'tools/ssc-mts-answer-key-calculator' },
  { key: 'ssc-cgl-checker', cat: 'ssc', label: 'SSC CGL Answer Key Checker', badge: 'FREE', desc: 'SSC CGL Tier-II merit /390, JSO/AAO /590, sectional qualifying and cutoff estimate', route: 'tools/ssc-cgl-answer-key-calculator' },
  { key: 'ssc-cgl-dest', cat: 'ssc', label: 'SSC CGL DEST Typing Practice', badge: 'FREE', desc: 'DEST practice: 2,000 key depressions in 15 minutes with error-percentage caps', route: 'tools/ssc-cgl-dest-typing-test' },
  { key: 'ssc-chsl-checker', cat: 'ssc', label: 'SSC CHSL Answer Key Checker', badge: 'FREE', desc: 'SSC CHSL Tier-I qualifying status, Tier-II merit /360 and cutoff estimate', route: 'tools/ssc-chsl-answer-key-calculator' },
  { key: 'ssc-chsl-typing', cat: 'ssc', label: 'SSC CHSL Typing / Skill Practice', badge: 'FREE', desc: 'LDC/JSA 35/30 wpm and DEO 8,000/15,000 key depressions practice', route: 'tools/ssc-chsl-typing-test' },
  { key: 'ssc-dp-constable-checker', cat: 'ssc', label: 'SSC Delhi Police Constable Answer Key Checker', badge: 'FREE', desc: 'CBE score (+1 / -0.25), category and gender-wise cutoff estimate', route: 'tools/ssc-delhi-police-constable-answer-key-calculator' },
  { key: 'ssc-selection-post-checker', cat: 'ssc', label: 'SSC Selection Post Answer Key Checker', badge: 'FREE', desc: 'CBE score (+2 / -0.50), level and post-wise cutoff estimate', route: 'tools/ssc-selection-post-answer-key-calculator' },
  { key: 'ssc-stenographer-checker', cat: 'ssc', label: 'SSC Stenographer Answer Key Checker', badge: 'FREE', desc: 'CBE score (+1 / -0.25), grade and category-wise cutoff estimate', route: 'tools/ssc-stenographer-answer-key-calculator' },
  { key: 'ssc-stenographer-skill', cat: 'ssc', label: 'SSC Stenographer Dictation Skill Tool', badge: 'FREE', desc: 'Dictation 80/100 wpm + transcription practice (Grade D/C)', route: 'tools/ssc-stenographer-skill-test' },
  { key: 'cutoff-predictor', cat: 'rank', label: 'Cutoff Predictor', badge: '⚡ TRENDING', desc: 'Estimated cutoff from real student scores, zone & category wise' },
  { key: 'shift-wise-analysis', cat: 'rank', label: 'Shift-wise Marks Analysis', badge: '⚡ TRENDING', desc: 'Shift average marks, easy/tough shift and normalisation estimate' },
  { key: 'toughest-questions', cat: 'rank', label: 'Toughest Questions', badge: '🔥 HOT', desc: 'Toughest 100/150/200 questions from every shift, PDF and mock' },
  { key: 'cutoff-explorer', cat: 'rank', label: 'Zone Cutoff Explorer', desc: 'Compare safe-target benchmarks across all 21 RRB zones' },
  { key: 'calculator', cat: 'calc', label: 'Score & Negative Marking Calculator', desc: 'Raw score with -0.33 negative marking and accuracy' },
  { key: 'normalization', cat: 'calc', label: 'Normalization Predictor', badge: '⚡ TRENDING', desc: 'Estimated normalized score by shift difficulty' },
  { key: 'age-salary', cat: 'calc', label: 'Age & 7th CPC Salary Calculator', desc: 'Exact age eligibility and 7th CPC in-hand salary calculator' },
  { key: 'eligibility', cat: 'calc', label: 'ALP / Technician Eligibility Checker', desc: 'Eligible posts and medical standards by trade & education' },
  { key: 'photo-doubt', cat: 'study', label: 'AI Photo Doubt Solver', badge: '✨ NEW', desc: 'Upload a question photo for step-by-step AI solution' },
  { key: 'pyq-weightage', cat: 'study', label: 'PYQ Weightage & Repeats', badge: '⚡ TRENDING', desc: `Chapter weightage and repeated questions from ${PYQ_COUNT_LABEL} PYQs` },
  { key: 'ncert-quiz', cat: 'study', label: 'NCERT Chapter PYQ Quiz', badge: '✨ NEW', desc: 'Previous-year questions across 26 NCERT chapters' },
  { key: 'flashcards', cat: 'study', label: 'Rapid Flashcards', desc: 'Rapid revision flashcards for key facts and formulas' },
  { key: 'cheatsheets', cat: 'study', label: 'Formula Sheets & Shortcuts', desc: 'Physics, Chemistry, Maths and Reasoning formulas' },
  { key: 'syllabus-tracker', cat: 'study', label: 'Syllabus Tracker', desc: 'Track syllabus coverage and chapter weightage' },
  { key: 'psycho', cat: 'study', label: 'ALP CBAT Psycho Simulator', desc: 'Timed CBAT aptitude practice batteries for ALP' },
  { key: 'medical-eye', cat: 'forms', label: 'A-1 / A-2 Medical Eye Test', desc: 'A-1 and A-2 vision standards self-check' },
  { key: 'dv-checker', cat: 'forms', label: 'DV & Caste Certificate Date Checker', desc: 'Document verification and crucial-date checker' },
  { key: 'admit-links', cat: 'forms', label: 'Admit Card & Official RRB Links', desc: 'Admit card links and official websites for all 21 RRBs' },
  { key: 'photo-resizer', cat: 'forms', label: 'Photo & Signature Resizer', desc: 'Resize photo and signature to RRB application specifications' },
  { key: 'rejection-checker', cat: 'forms', label: 'Form Rejection Checker', desc: 'Check common application-form mistakes before submission' },
  { key: 'calendar', cat: 'forms', label: 'Railway Exam Calendar', desc: 'Railway exam stages, dates and recruitment schedule' },
  { key: 'ntpc-preference', cat: 'forms', label: 'NTPC Post Preference Generator', badge: '✨ NEW', desc: 'Recommended NTPC post preference order by your priorities' },
];

const toolByKey = (key) => TOOL_TABS.find((t) => t.key === key) || null;

const TOOL_GUIDE = {
  'cutoff-predictor': { steps: ['Select your exam, RRB zone and category.', 'Enter your answer-key marks to see the estimated cutoff range and your position.', 'Download the marks analysis PDF with distribution and top 10.'], note: 'Estimate based on RailwayPrep student-submitted scores, not the official RRB cutoff. Sample size is always shown.' },
  'shift-wise-analysis': { steps: ['Select your exam.', 'Compare average marks across shifts to see which shift was easy, moderate or tough.', 'Download the shift table PDF/CSV with the estimated normalisation change.'], note: 'Estimate based on RailwayPrep student-submitted scores, not official RRB normalisation. Sample size is always shown.' },
  'cutoff-explorer': { steps: ['Select your exam and category.', 'Compare safe-target benchmarks across all 21 RRB zones.', 'Use the zone figures to set your target score.'], note: 'Benchmarks are based on historical normalised cutoffs and are guidance only.' },
  calculator: { steps: ['Choose your exam preset.', 'Enter total, attempted and correct answers.', 'Your raw score is calculated with -0.33 negative marking.'], note: 'Sample values are shown. Enter your own numbers. Final score depends on official answer key & normalisation.' },
  normalization: { steps: ['Enter your raw score.', 'Select how difficult your shift was.', 'See the estimated normalised score for your zone.'], note: 'This is an estimate only. Official RRB normalisation uses the percentile formula across all shifts.' },
  'photo-doubt': { steps: ['Upload or capture a clear photo of the question.', 'Rotate or crop it if needed, then solve.', 'Review the step-by-step solution and playable MCQ.'], note: 'AI-generated solutions can contain errors. Always verify the final answer against your textbook.' },
  'pyq-weightage': { steps: ['Select your exam.', 'See chapter-wise weightage from previous-year questions.', 'Practise the most repeated questions first.'], note: 'Weightage reflects historical trends from previous-year papers.' },
  'ncert-quiz': { steps: ['Choose an NCERT chapter.', 'Attempt the linked railway PYQs.', 'Review explanations for every question.'], note: 'Questions are previous-year railway questions linked to NCERT chapters for revision.' },
  flashcards: { steps: ['Open a flashcard deck.', 'Recall the answer before flipping the card.', 'Mark cards you know and revise the rest again.'], note: 'Flashcards cover frequently asked facts and formulas for rapid revision.' },
  cheatsheets: { steps: ['Choose a subject.', 'Search for a formula or topic.', 'Copy the formula for your revision notes.'], note: 'Formula sheets are a revision aid. Confirm units and conditions before the exam.' },
  'syllabus-tracker': { steps: ['Select your exam.', 'Tick off chapters as you complete them.', 'Track coverage against subject weightage.'], note: 'Progress is saved on this device. Always match syllabus with the official CEN notification.' },
  'medical-eye': { steps: ['Complete the colour-vision plates.', 'Complete the Landolt-C direction check at arm\'s length.', 'Compare your result with the A-1 and A-2 standards.'], note: 'Practice screening only, not a medical verdict. Official RRB medical decides fitness.' },
  'dv-checker': { steps: ['Select your category.', 'Enter the form closing date and certificate issue date.', 'Check validity and prepare the DV folder checklist.'], note: 'Certificate rules follow the CEN notification. Confirm crucial dates & formats officially.' },
  psycho: { steps: ['Choose a single battery or the full 5-battery test.', 'Attempt each timed battery without pausing.', 'Review your T-scores and drill tips.'], note: 'Practice scores are indicative only. Minimum T-Score of 42 per battery is required in CBAT.' },
  'admit-links': { steps: ['Find your RRB zone in the directory.', 'Open the official RRB website for your zone.', 'Download your e-call letter from the official portal only.'], note: 'Use only official .gov.in or .nic.in RRB websites.' },
  'photo-resizer': { steps: ['Choose a photo or signature preset.', 'Upload your image; it is processed locally on your device.', 'Download the resized JPG in the required KB size.'], note: 'Your image is never uploaded to any external server.' },
  'rejection-checker': { steps: ['Answer the 8 form-rule questions honestly.', 'Fix every point highlighted in red.', 'Review the preview checklist before submission.'], note: 'Covers common rejection reasons only. Official CEN instructions remain final.' },
  'age-salary': { steps: ['Enter your date of birth and choose your category.', 'Check age eligibility for each recruitment.', 'Switch to Salary to estimate in-hand pay by post and city class.'], note: 'Salary estimates follow 7th CPC pay matrices; actual allowances depend on posting.' },
  eligibility: { steps: ['Select your highest qualification.', 'Select your trade or engineering branch.', 'See eligible railway posts and medical standards.'], note: 'Eligibility follows the official CEN notification for each recruitment.' },
  'ntpc-preference': { steps: ['Choose Graduate or Undergraduate level.', 'Pick up to two priorities, work style and vision option.', 'Copy or share your recommended preference order.'], note: 'Guidance only based on priorities, pay level and job profile — confirm CEN rules officially.' },
  calendar: { steps: ['Find your exam in the calendar.', 'Review stages and expected recruitment timeline.', 'Start mock tests for the upcoming stage.'], note: 'Dates are indicative. Always confirm from official RRB notifications.' },
};

function OptionTiles({ label, options, value, onChange, ariaLabel }) {
  return (
    <div className="space-y-2">
      <h4 className="text-[11px] font-black uppercase tracking-wider text-[#C24E0A] dark:text-[#FB923C]">{label}</h4>
      <div className="grid grid-cols-2 lg:grid-cols-3 gap-2.5" role="group" aria-label={ariaLabel || label}>
        {options.map((o) => {
          const Icon = o.icon;
          const selected = value === o.value;
          return (
            <button
              key={o.value}
              type="button"
              aria-pressed={selected}
              onClick={() => onChange(o.value)}
              className={`rounded-2xl border p-3.5 shadow-xs text-left w-full min-w-0 cursor-pointer transition-colors ${
                selected
                  ? 'bg-orange-50/70 dark:bg-orange-950/25 border-2 border-[#EA580C]'
                  : 'bg-[#FAF9F6] dark:bg-[#0B0E14] border-[#DFE3E8] dark:border-[#252B3B] hover:border-[#EA580C]/60'
              }`}
            >
              <span className="flex items-start justify-between gap-2">
                <span className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${selected ? 'bg-[#EA580C] text-white' : 'bg-white dark:bg-[#141822] border border-[#DFE3E8] dark:border-[#252B3B] text-[#EA580C]'}`}>
                  {Icon ? <Icon className="w-4 h-4" aria-hidden="true" /> : null}
                </span>
                {selected ? (
                  <span className="shrink-0 rounded-full bg-[#DCFCE7] dark:bg-emerald-950/60 border border-[#86EFAC] dark:border-emerald-700/60 text-[#15803D] dark:text-[#4ADE80] text-[10px] font-black uppercase px-1.5 py-0.5">
                    Selected
                  </span>
                ) : o.badge ? (
                  <span className="shrink-0 rounded-full bg-white dark:bg-[#141822] border border-[#DFE3E8] dark:border-[#252B3B] text-[#475569] dark:text-[#CBD5E1] text-[10px] font-black px-1.5 py-0.5">
                    {o.badge}
                  </span>
                ) : null}
              </span>
              <span className="block mt-2 text-[13.5px] font-extrabold leading-snug text-[#111827] dark:text-[#F8FAFC]">{o.title}</span>
              <span className="block mt-0.5 text-[11.5px] leading-snug text-[#64748B] dark:text-[#94A3B8]">{o.desc}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}

/**
 * Flagship Paper Light + Cool Midnight Dark Mode Tool Hub & Workstation (/tools).
 * Replaces nested hub/back-bar click-walls with Option 1+5 Unified Directory
 * landing and Option 4 Left-Rail Workstation for seamless 1-click tool switching.
 */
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
  const isDirectToolRoute = Boolean(initialRouteKey && initialRouteKey !== 'tools');
  const [activeTool, setActiveTool] = useState(() =>
    isDirectToolRoute ? initialTool || 'calculator' : null
  );
  const [hubOpen, setHubOpen] = useState(() => !isDirectToolRoute);
  const [toolSearch, setToolSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');

  useEffect(() => {
    if (isDirectToolRoute) {
      setActiveTool(initialTool || 'calculator');
      setHubOpen(false);
    } else {
      setActiveTool(null);
      setHubOpen(true);
    }
  }, [initialTool, initialRouteKey, isDirectToolRoute]);

  // Tool 1: Score Calculator State
  const [examPreset, setExamPreset] = useState('alp');
  const [totalQuestions, setTotalQuestions] = useState(75);
  const [attempted, setAttempted] = useState(62);
  const [correct, setCorrect] = useState(52);
  const [category, setCategory] = useState('OBC');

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
  const negativePenalty = incorrect / 3;
  const rawScore = Math.max(0, positiveMarks - negativePenalty).toFixed(2);
  const accuracy = attempted > 0 ? ((correct / attempted) * 100).toFixed(1) : 0;
  const percentage = totalQuestions > 0 ? ((rawScore / totalQuestions) * 100).toFixed(1) : 0;

  const getSafeScoreStatus = () => {
    const numScore = parseFloat(rawScore);
    const benchmark = examPreset === 'alp' ? 48 : 68;
    if (numScore >= benchmark) return { label: 'Above general benchmark — verify in Cutoff Predictor', color: 'text-[#15803D] dark:text-[#4ADE80] bg-[#ECFDF5] dark:bg-[#0F2419] border-[#86EFAC] dark:border-[#1E4631]' };
    if (numScore >= benchmark - 8) return { label: 'Near general benchmark — zone cutoff may vary', color: 'text-[#B45309] dark:text-[#FBBF24] bg-amber-50 dark:bg-amber-950/40 border-amber-200 dark:border-amber-800/60' };
    return { label: 'Need Improvement — practise more mocks', color: 'text-[#B91C1C] dark:text-[#FCA5A5] bg-red-50 dark:bg-red-950/40 border-red-200 dark:border-red-800/60' };
  };

  // Tool 2: Normalization State
  const [normRaw, setNormRaw] = useState(48.5);
  const [shiftDiff, setShiftDiff] = useState('tough');
  const [selectedZone, setSelectedZone] = useState('Patna');

  const calculateNormalizedScore = () => {
    let boost = 0.5;
    if (shiftDiff === 'tough') boost = 6.8;
    else if (shiftDiff === 'moderate') boost = 3.2;
    return (parseFloat(normRaw || 0) + boost).toFixed(2);
  };

  // Tool 3: Eligibility State
  const [userEdu, setUserEdu] = useState('iti');
  const [userTrade, setUserTrade] = useState('electrician');

  // Tool 4: Cheatsheets State (direct visible cards, zero nested hub maze)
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

  const handleShareOnWhatsApp = () => {
    trackEvent('tool_whatsapp_share', {
      tool_name: 'calculator',
      exam: examPreset,
      raw_score: Number(rawScore) || 0,
    });
    const text = `*RailwayPrep Score Report*\nExam: ${examPreset.toUpperCase()}\nRaw Score: *${rawScore}* / ${totalQuestions}\nAccuracy: *${accuracy}%* (${correct} correct, ${incorrect} wrong)\nCheck your score here: https://railwayprep.com`;
    window.open(`https://api.whatsapp.com/send?text=${encodeURIComponent(text)}`, '_blank');
  };

  const cheatItems = ((cheatsheetsData?.[cheatSubject]) || []).filter((item) =>
    item.topic.toLowerCase().includes(cheatSearch.toLowerCase()) ||
    item.formulas.some((f) => f.name.toLowerCase().includes(cheatSearch.toLowerCase()) || f.formula.toLowerCase().includes(cheatSearch.toLowerCase()))
  );

  const calendarEvents = [
    { exam: 'RRB ALP (Assistant Loco Pilot - CEN 01/2026)', stages: 'CBT-1 → CBT-2 → CBAT (Psycho) → DV', dates: 'CBT-1: Nov–Feb Live · CBT-2: June 2026', status: 'LIVE MOCKS', statusColor: 'text-[#15803D] dark:text-[#4ADE80] bg-[#ECFDF5] dark:bg-[#0F2419] border-[#86EFAC] dark:border-[#1E4631]' },
    { exam: 'RRB Technician Grade-I & III (CEN 02/2026)', stages: 'Single Stage CBT → Document Verification & Medical', dates: 'Exam Window: Nov/Dec 2026 · 9,144 Posts', status: 'ACTIVE PREP', statusColor: 'text-[#B45309] dark:text-[#FBBF24] bg-amber-50 dark:bg-amber-950/40 border-amber-200 dark:border-amber-800/60' },
    { exam: 'RRB NTPC Graduate & UG (CEN 06–07/2026)', stages: 'CBT-1 (100 Qs) → CBT-2 (120 Qs) → Typing / CBAT', dates: 'Notification Active · CBT-1 Late 2026', status: 'NOTIFICATION OUT', statusColor: 'text-[#0369A1] dark:text-[#38BDF8] bg-sky-50 dark:bg-sky-950/40 border-sky-200 dark:border-sky-800/60' },
    { exam: 'RRB Level-1 (Group D Trackman / Pointsman)', stages: 'CBT (100 Qs) → PET (Physical Efficiency Test)', dates: 'Upcoming CEN 08/2026 · 30,000+ Expected Posts', status: 'UPCOMING', statusColor: 'text-[#475569] dark:text-[#CBD5E1] bg-[#FAF9F6] dark:bg-[#0B0E14] border-[#DFE3E8] dark:border-[#252B3B]' },
  ];

  const selectedTool = toolByKey(activeTool);
  const isSscCheckerRoute = String(initialRouteKey || '').startsWith('tools/ssc-');
  const displayToolLabel = isSscCheckerRoute && activeTool === 'answer-key'
    ? 'SSC Answer Key Checker'
    : selectedTool?.label;
  const displayToolDesc = isSscCheckerRoute && activeTool === 'answer-key'
    ? 'SSC score, shift rank and expected cutoff estimate'
    : selectedTool?.desc;

  const selectTool = (toolKey) => {
    const tool = toolByKey(toolKey);
    if (!tool) return;
    if (toolKey === 'shift-wise-analysis' && onNavigateRoute) {
      onNavigateRoute('shift-wise-marks-analysis');
      trackEvent('tool_use', { tool_name: toolKey });
      return;
    }
    if (tool.route && onNavigateRoute) {
      onNavigateRoute(tool.route);
      trackEvent('tool_use', { tool_name: toolKey });
      return;
    }
    if (toolKey === 'toughest-questions' && onNavigateRoute) {
      onNavigateRoute('toughest-questions');
      trackEvent('tool_use', { tool_name: toolKey });
      return;
    }
    setActiveTool(toolKey);
    setHubOpen(false);
    onSelectTool?.(toolKey);
    trackEvent('tool_use', { tool_name: toolKey });
    if (typeof window !== 'undefined') window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const backToHub = () => {
    setActiveTool(null);
    setHubOpen(true);
    if (isDirectToolRoute) onNavigateRoute?.('tools');
    if (typeof window !== 'undefined') window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const showToolPanel = !hubOpen && Boolean(activeTool);

  const filteredDirectoryGroups = useMemo(() => {
    const q = toolSearch.trim().toLowerCase();
    return TOOL_HUB_GROUPS.filter((g) => categoryFilter === 'all' || g.id === categoryFilter)
      .map((g) => ({
        ...g,
        tools: g.keys
          .map(toolByKey)
          .filter((t) => t && (!q || `${t.label} ${t.desc} ${g.label}`.toLowerCase().includes(q))),
      }))
      .filter((g) => g.tools.length > 0);
  }, [toolSearch, categoryFilter]);

  const filteredRailGroups = useMemo(() => {
    const q = toolSearch.trim().toLowerCase();
    return TOOL_HUB_GROUPS.map((g) => ({
      ...g,
      tools: g.keys
        .map(toolByKey)
        .filter((t) => t && (!q || `${t.label} ${g.label}`.toLowerCase().includes(q))),
    })).filter((g) => g.tools.length > 0);
  }, [toolSearch]);

  const renderActiveToolBody = () => (
    <>
      {activeTool === 'answer-key' && /up-police|ctet|ibps-|sbi-|rbi-assistant|upsc-|bihar-police|mp-police|rajasthan-police|upsssc-|bssc-|dsssb-/.test(String(initialRouteKey || '')) && (
        <Suspense fallback={ToolPanelSkeleton}>
          <MoreExamsChecker
            initialBoard={String(initialRouteKey).includes('up-police') ? 'up-police' : String(initialRouteKey).includes('ctet') ? 'ctet' : /ibps-|sbi-|rbi-assistant/.test(String(initialRouteKey)) ? 'banking' : String(initialRouteKey).includes('upsc-') ? 'upsc' : 'state'}
            initialExam={({'up-police-constable':'up-police-constable','up-police-si':'up-police-si','ctet':'ctet','ibps-po':'ibps-po','ibps-clerk':'ibps-clerk','sbi-po':'sbi-po','sbi-clerk':'sbi-clerk','rbi-assistant':'rbi-assistant','upsc-prelims':'upsc-cse-prelims','bihar-police-constable':'bihar-police-constable','mp-police-constable':'mp-police-constable','rajasthan-police-constable':'rajasthan-police-constable','upsssc-pet':'upsssc-pet','upsssc-lekhpal':'upsssc-lekhpal','bssc':'bssc-inter-cgl','dsssb':'dsssb-teacher'})[Object.keys({'up-police-constable':1,'up-police-si':1,'ctet':1,'ibps-po':1,'ibps-clerk':1,'sbi-po':1,'sbi-clerk':1,'rbi-assistant':1,'upsc-prelims':1,'bihar-police-constable':1,'mp-police-constable':1,'rajasthan-police-constable':1,'upsssc-pet':1,'upsssc-lekhpal':1,'bssc':1,'dsssb':1}).find((k) => String(initialRouteKey).includes(k))] || ''}
            onNavigateRoute={onNavigateRoute}
          />
        </Suspense>
      )}
      {activeTool === 'answer-key' && String(initialRouteKey || '').startsWith('tools/ssc-') && (
        <Suspense fallback={ToolPanelSkeleton}>
          <SscAnswerKeyChecker
            initialExam={({'ssc-stenographer':'ssc-steno','ssc-delhi-police-constable':'ssc-dp-constable','ssc-delhi-police-head-constable':'ssc-dp-head-constable','ssc-delhi-police-driver':'ssc-dp-driver','ssc-scientific-assistant-imd':'ssc-imd','ssc-mts':'ssc-mts','ssc-cgl':'ssc-cgl','ssc-chsl':'ssc-chsl','ssc-je':'ssc-je','ssc-selection-post':'ssc-selection-post','ssc-cpo-si':'ssc-cpo-si','ssc-jht':'ssc-jht'})[Object.keys({'ssc-stenographer':1,'ssc-delhi-police-constable':1,'ssc-delhi-police-head-constable':1,'ssc-delhi-police-driver':1,'ssc-scientific-assistant-imd':1,'ssc-mts':1,'ssc-cgl':1,'ssc-chsl':1,'ssc-je':1,'ssc-selection-post':1,'ssc-cpo-si':1,'ssc-jht':1}).find((k) => String(initialRouteKey).includes(k))] || 'ssc-gd'}
            onNavigateRoute={onNavigateRoute}
          />
        </Suspense>
      )}
      {activeTool === 'answer-key' && !String(initialRouteKey || '').startsWith('tools/ssc-') && !/up-police|ctet|ibps-|sbi-|rbi-assistant|upsc-|bihar-police|mp-police|rajasthan-police|upsssc-|bssc-|dsssb-/.test(String(initialRouteKey || '')) && (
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
      {activeTool === 'answer-key' && !String(initialRouteKey || '').startsWith('tools/ssc-') && !/up-police|ctet|ibps-|sbi-|rbi-assistant|upsc-|bihar-police|mp-police|rajasthan-police|upsssc-|bssc-|dsssb-/.test(String(initialRouteKey || '')) && (
        <section className="mt-6" aria-label="Answer key checker FAQs">
          <h2 className="text-[18px] font-bold text-[#111827] dark:text-[#F8FAFC]">Answer key checker — common questions</h2>
          <div className="mt-3 rounded-2xl border border-[#E5E7EB] dark:border-[#252B3B] bg-white dark:bg-[#12161F] divide-y divide-[#E5E7EB] dark:divide-[#252B3B] overflow-hidden">
            {RRB_CHECKER_FAQS.map((faq) => (
              <details key={faq.q} className="px-4 sm:px-5 py-3.5">
                <summary className="text-[15px] font-semibold text-[#111827] dark:text-[#F8FAFC] cursor-pointer marker:text-[#EA580C]">{faq.q}</summary>
                <p className="mt-2 text-[14.5px] text-[#475569] dark:text-[#CBD5E1] leading-relaxed">{faq.a}</p>
              </details>
            ))}
          </div>
        </section>
      )}

      {activeTool === 'photo-resizer' && (
        <Suspense fallback={ToolPanelSkeleton}>
          <PhotoSignatureResizerPanel />
        </Suspense>
      )}

      {activeTool === 'age-salary' && (
        <Suspense fallback={ToolPanelSkeleton}>
          <AgeSalaryCalculatorPanel />
        </Suspense>
      )}

      {activeTool === 'flashcards' && (
        <Suspense fallback={ToolPanelSkeleton}>
          <RapidFlashcardsPanel user={user} onOpenAuth={onOpenAuth} onOpenPassPro={onOpenPassPro} />
        </Suspense>
      )}

      {activeTool === 'cutoff-predictor' && (
        <Suspense fallback={ToolPanelSkeleton}>
          <CutoffPredictorView
            onNavigateTab={(tab, opts) => {
              const { tab: cleanTab, search } = parseRouteTarget(tab, opts);
              onNavigateRoute?.(search ? `${cleanTab}${search}` : cleanTab);
            }}
            user={user}
            profile={profile}
            hasPassPro={hasPassPro}
            onOpenAuth={onOpenAuth}
            onOpenPassPro={onOpenPassPro}
          />
        </Suspense>
      )}

      {activeTool === 'cutoff-explorer' && (
        <Suspense fallback={ToolPanelSkeleton}>
          <ZoneCutoffExplorerPanel onStartMock={onStartMock} onNavigateRoute={onNavigateRoute} />
        </Suspense>
      )}

      {activeTool === 'syllabus-tracker' && (
        <Suspense fallback={ToolPanelSkeleton}>
          <SyllabusTrackerPanel onStartMock={onStartMock} />
        </Suspense>
      )}

      {activeTool === 'rejection-checker' && (
        <Suspense fallback={ToolPanelSkeleton}>
          <FormRejectionCheckerPanel onSwitchTool={selectTool} />
        </Suspense>
      )}

      {activeTool === 'admit-links' && (
        <Suspense fallback={ToolPanelSkeleton}>
          <LiveAdmitCardHubPanel onSwitchTool={selectTool} onNavigateRoute={onNavigateRoute} onOpenAuth={onOpenAuth} onOpenPassPro={onOpenPassPro} user={user} hasPassPro={hasPassPro} />
        </Suspense>
      )}

      {activeTool === 'ncert-quiz' && (
        <Suspense fallback={ToolPanelSkeleton}>
          <NcertChapterQuizPanel onStartMock={onStartMock} />
        </Suspense>
      )}

      {activeTool === 'pyq-weightage' && (
        <Suspense fallback={ToolPanelSkeleton}>
          <PyqWeightageAnalyzerPanel onStartCustomQuiz={onStartCustomQuiz} onStartMock={onStartMock} onNavigateRoute={onNavigateRoute} />
        </Suspense>
      )}

      {(activeTool === 'medical-eye' || activeTool === 'dv-checker') && (
        <Suspense fallback={ToolPanelSkeleton}>
          <MedicalAndDvToolsPanel key={activeTool} initialMode={activeTool === 'dv-checker' ? 'dv' : 'medical'} />
        </Suspense>
      )}

      {activeTool === 'photo-doubt' && (
        <Suspense fallback={ToolPanelSkeleton}>
          <PhotoDoubtSolverPanel user={user} hasPassPro={hasPassPro} onOpenAuth={onOpenAuth} onOpenPassPro={onOpenPassPro} />
        </Suspense>
      )}

      {activeTool === 'ntpc-preference' && (
        <Suspense fallback={ToolPanelSkeleton}>
          <NtpcPostPreferencePanel onNavigateRoute={onNavigateRoute} />
        </Suspense>
      )}

      {/* TOOL 1: SCORE & NEGATIVE MARKING CALCULATOR */}
      {activeTool === 'calculator' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
          <div className={`lg:col-span-7 ${CARD} p-5 sm:p-6`}>
            <div className="mb-5">
              <h3 className="font-display text-lg sm:text-xl font-black text-[#111827] dark:text-[#F8FAFC] flex items-center gap-2">
                <Calculator className="w-5 h-5 text-[#EA580C]" />
                <span>Railway Raw Score Calculator</span>
              </h3>
              <p className="text-xs text-[#64748B] dark:text-[#94A3B8] mt-0.5">
                Calculate your net score with RRB official +1 / -0.33 marking rules.
              </p>
            </div>

            <div className="mb-5">
              <OptionTiles
                label="Exam Preset"
                ariaLabel="Exam preset"
                value={examPreset}
                onChange={handlePresetChange}
                options={[
                  { value: 'alp', icon: Zap, title: 'RRB ALP', desc: '75 questions preset' },
                  { value: 'tech', icon: ClipboardCheck, title: 'Technician', desc: '100 questions preset' },
                  { value: 'ntpc', icon: BookOpen, title: 'RRB NTPC', desc: '100 questions preset' },
                ]}
              />
            </div>

            <div className="space-y-4">
              <div>
                <div className="flex justify-between text-xs font-bold mb-1.5">
                  <span className="text-[#475569] dark:text-[#94A3B8]">Total Questions</span>
                  <span className="text-[#111827] dark:text-[#F8FAFC] tabular-nums">{totalQuestions} Qs</span>
                </div>
                <input type="range" min="30" max="120" value={totalQuestions}
                  onChange={(e) => setTotalQuestions(Number(e.target.value))}
                  className="w-full accent-[#EA580C] cursor-pointer" />
              </div>

              <div>
                <div className="flex justify-between text-xs font-bold mb-1.5">
                  <span className="text-[#475569] dark:text-[#94A3B8]">Attempted</span>
                  <span className="text-[#111827] dark:text-[#F8FAFC] tabular-nums">{attempted} / {totalQuestions}</span>
                </div>
                <input type="range" min="0" max={totalQuestions} value={attempted}
                  onChange={(e) => {
                    const val = Number(e.target.value);
                    setAttempted(val);
                    if (correct > val) setCorrect(val);
                  }}
                  className="w-full accent-[#EA580C] cursor-pointer" />
              </div>

              <div>
                <div className="flex justify-between text-xs font-bold mb-1.5">
                  <span className="text-[#475569] dark:text-[#94A3B8]">Correct Answers (+1.00 each)</span>
                  <span className="text-[#16A34A] dark:text-[#4ADE80] font-black tabular-nums">{correct}</span>
                </div>
                <input type="range" min="0" max={attempted} value={correct}
                  onChange={(e) => setCorrect(Number(e.target.value))}
                  className="w-full accent-[#16A34A] cursor-pointer" />
              </div>

              <div className="grid grid-cols-3 gap-2.5 pt-2">
                <div className="bg-[#FAF9F6] dark:bg-[#0B0E14] border border-[#DFE3E8] dark:border-[#252B3B] p-3 rounded-xl text-center">
                  <span className="text-[11px] font-bold text-[#64748B] dark:text-[#94A3B8] block mb-1">Attempted</span>
                  <input type="number" min="0" max={totalQuestions} value={attempted}
                    onChange={(e) => {
                      const v = Math.min(totalQuestions, Math.max(0, Number(e.target.value) || 0));
                      setAttempted(v);
                      if (correct > v) setCorrect(v);
                    }}
                    className="w-full h-10 bg-white dark:bg-[#141822] border border-[#DFE3E8] dark:border-[#2A3347] rounded-lg text-center font-bold text-[#111827] dark:text-[#F8FAFC] text-sm focus:border-[#EA580C] focus:outline-none" />
                </div>
                <div className="bg-[#FAF9F6] dark:bg-[#0B0E14] border border-[#DFE3E8] dark:border-[#252B3B] p-3 rounded-xl text-center">
                  <span className="text-[11px] font-bold text-[#16A34A] dark:text-[#4ADE80] block mb-1">Correct</span>
                  <input type="number" min="0" max={attempted} value={correct}
                    onChange={(e) => setCorrect(Math.min(attempted, Math.max(0, Number(e.target.value) || 0)))}
                    className="w-full h-10 bg-white dark:bg-[#141822] border border-[#DFE3E8] dark:border-[#2A3347] rounded-lg text-center font-bold text-[#16A34A] dark:text-[#4ADE80] text-sm focus:border-[#EA580C] focus:outline-none" />
                </div>
                <div className="bg-[#FAF9F6] dark:bg-[#0B0E14] border border-[#DFE3E8] dark:border-[#252B3B] p-3 rounded-xl text-center flex flex-col justify-center">
                  <span className="text-[11px] font-bold text-[#B91C1C] dark:text-[#FCA5A5] block mb-1">Wrong (-0.33)</span>
                  <div className="font-black text-[#B91C1C] dark:text-[#FCA5A5] text-lg tabular-nums">{incorrect}</div>
                </div>
              </div>

              <OptionTiles
                label="Your Category"
                ariaLabel="Your category"
                value={category}
                onChange={setCategory}
                options={['UR', 'OBC', 'EWS', 'SC', 'ST'].map((cat) => ({
                  value: cat,
                  icon: GraduationCap,
                  title: cat,
                  desc: `${cat} benchmark`,
                }))}
              />
            </div>
          </div>

          <div className={`lg:col-span-5 ${CARD} p-5 sm:p-6 flex flex-col justify-between`}>
            <div>
              <div className="text-center pb-5 border-b border-[#DFE3E8] dark:border-[#252B3B]">
                <span className="text-[11px] text-[#64748B] dark:text-[#94A3B8] uppercase tracking-wider font-black">
                  Final Net Score · Sample Preview
                </span>
                <div className="text-[42px] leading-tight font-black tracking-tight text-[#111827] dark:text-[#F8FAFC] mt-2 tabular-nums">
                  {rawScore}
                </div>
                <span className="text-xs font-semibold text-[#64748B] dark:text-[#94A3B8] block">
                  out of {totalQuestions} Marks ({percentage}%)
                </span>

                <div className={`mt-4 inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-extrabold border ${getSafeScoreStatus().color}`}>
                  <CheckCircle2 className="w-4 h-4 shrink-0" />
                  <span>{getSafeScoreStatus().label}</span>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2.5 my-5 tabular-nums">
                <div className="bg-[#FAF9F6] dark:bg-[#0B0E14] border border-[#DFE3E8] dark:border-[#252B3B] p-3.5 rounded-xl">
                  <span className="text-[11px] font-bold text-[#64748B] dark:text-[#94A3B8] block">Accuracy %</span>
                  <div className="text-lg font-black text-[#111827] dark:text-[#F8FAFC] mt-0.5">{accuracy}%</div>
                </div>
                <div className="bg-[#FAF9F6] dark:bg-[#0B0E14] border border-[#DFE3E8] dark:border-[#252B3B] p-3.5 rounded-xl">
                  <span className="text-[11px] font-bold text-[#64748B] dark:text-[#94A3B8] block">Penalty</span>
                  <div className="text-lg font-black text-[#B91C1C] dark:text-[#FCA5A5] mt-0.5">-{negativePenalty.toFixed(2)}</div>
                </div>
                <div className="bg-[#FAF9F6] dark:bg-[#0B0E14] border border-[#DFE3E8] dark:border-[#252B3B] p-3.5 rounded-xl">
                  <span className="text-[11px] font-bold text-[#64748B] dark:text-[#94A3B8] block">Positive Marks</span>
                  <div className="text-lg font-black text-[#16A34A] dark:text-[#4ADE80] mt-0.5">+{positiveMarks}</div>
                </div>
                <div className="bg-[#FAF9F6] dark:bg-[#0B0E14] border border-[#DFE3E8] dark:border-[#252B3B] p-3.5 rounded-xl">
                  <span className="text-[11px] font-bold text-[#64748B] dark:text-[#94A3B8] block">Unattempted</span>
                  <div className="text-lg font-black text-[#475569] dark:text-[#CBD5E1] mt-0.5">{unattempted} Qs</div>
                </div>
              </div>
            </div>

            <div className="space-y-2.5 pt-4 border-t border-[#DFE3E8] dark:border-[#252B3B]">
              <button
                type="button"
                onClick={handleShareOnWhatsApp}
                className="w-full min-h-[44px] rounded-xl bg-[#FAF9F6] dark:bg-[#0B0E14] border border-[#DFE3E8] dark:border-[#252B3B] hover:border-[#16A34A] text-[#111827] dark:text-[#F8FAFC] font-extrabold text-[13px] flex items-center justify-center gap-2 cursor-pointer transition-colors"
              >
                <Share2 className="w-4 h-4 text-[#16A34A]" />
                <span>Share Score Card on WhatsApp</span>
              </button>
              <button
                type="button"
                onClick={() => onStartMock()}
                className="w-full min-h-[48px] rounded-xl bg-[#C24E0A] hover:bg-[#A84308] text-white font-extrabold text-[13.5px] flex items-center justify-center gap-2 cursor-pointer transition-colors"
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
          <div className={`lg:col-span-7 ${CARD} p-5 sm:p-6`}>
            <h3 className="font-display text-lg sm:text-xl font-black text-[#111827] dark:text-[#F8FAFC] flex items-center gap-2 mb-1">
              <Scale className="w-5 h-5 text-[#EA580C]" />
              <span>RRB Percentile Normalization Predictor</span>
            </h3>
            <p className="text-xs text-[#64748B] dark:text-[#94A3B8] mb-5">
              Estimate normalised score from shift difficulty based on RRB percentile adjustment patterns.
            </p>

            <div className="space-y-4">
              <div>
                <label className="text-xs font-extrabold text-[#111827] dark:text-[#F8FAFC] block mb-1.5">Your Raw Score (marks):</label>
                <input
                  type="number"
                  step="0.1"
                  value={normRaw}
                  onChange={(e) => setNormRaw(e.target.value)}
                  className="w-full h-11 bg-[#FAF9F6] dark:bg-[#0B0E14] border border-[#DFE3E8] dark:border-[#2A3347] rounded-xl px-3.5 font-bold text-[#111827] dark:text-[#F8FAFC] text-sm focus:border-[#EA580C] focus:outline-none"
                />
              </div>

              <OptionTiles
                label="Your Shift Difficulty"
                ariaLabel="Shift difficulty"
                value={shiftDiff}
                onChange={setShiftDiff}
                options={[
                  { value: 'tough', icon: Flame, title: 'Tough', desc: 'About +5 to +8 marks' },
                  { value: 'moderate', icon: Scale, title: 'Moderate', desc: 'About +2 to +4 marks' },
                  { value: 'easy', icon: CheckCircle2, title: 'Easy', desc: 'About +0 to +1 mark' },
                ]}
              />

              <OptionTiles
                label="Selected RRB Zone"
                ariaLabel="RRB zone"
                value={selectedZone}
                onChange={setSelectedZone}
                options={ZONES.map((z) => ({
                  value: z.name,
                  icon: MapPinned,
                  title: `RRB ${z.name}`,
                  desc: `Competition: ${z.competition}`,
                  badge: `~${z.expectedCutoff}`,
                }))}
              />
            </div>
          </div>

          <div className={`lg:col-span-5 ${CARD} p-5 sm:p-6 text-center space-y-4`}>
            <div>
              <span className="text-[11px] text-[#64748B] dark:text-[#94A3B8] uppercase tracking-wider font-black">Estimated Normalised Score</span>
              <div className="text-[42px] leading-tight font-black tracking-tight text-[#111827] dark:text-[#F8FAFC] my-2 tabular-nums">
                {calculateNormalizedScore()}
              </div>
              <p className="text-xs text-[#64748B] dark:text-[#94A3B8]">
                Estimated +{(calculateNormalizedScore() - normRaw).toFixed(1)} marks over raw score ({normRaw}).
              </p>
            </div>

            <div className="p-4 rounded-xl bg-[#FAF9F6] dark:bg-[#0B0E14] border border-[#DFE3E8] dark:border-[#252B3B] text-left space-y-2.5 text-xs">
              <div className="flex justify-between">
                <span className="text-[#64748B] dark:text-[#94A3B8]">Target Zone:</span>
                <span className="font-extrabold text-[#111827] dark:text-[#F8FAFC]">RRB {selectedZone}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#64748B] dark:text-[#94A3B8]">Zone Benchmark:</span>
                <span className="font-extrabold text-[#111827] dark:text-[#F8FAFC]">~{ZONES.find(z => z.name === selectedZone)?.expectedCutoff} Marks</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#64748B] dark:text-[#94A3B8]">Selection Chance:</span>
                <span className={`font-black ${calculateNormalizedScore() >= (ZONES.find(z => z.name === selectedZone)?.expectedCutoff || 50) ? 'text-[#16A34A] dark:text-[#4ADE80]' : 'text-[#EA580C]'}`}>
                  {calculateNormalizedScore() >= (ZONES.find(z => z.name === selectedZone)?.expectedCutoff || 50) ? 'High Chance' : 'Borderline'}
                </span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TOOL 3: ELIGIBILITY & TRADE CHECKER */}
      {activeTool === 'eligibility' && (
        <div className={`${CARD} p-5 sm:p-7 space-y-6`}>
          <div>
            <h3 className="font-display text-xl font-black text-[#111827] dark:text-[#F8FAFC] flex items-center gap-2">
              <GraduationCap className="w-5 h-5 text-[#EA580C]" />
              <span>ALP and Technician Post &amp; Trade Eligibility</span>
            </h3>
            <p className="text-xs text-[#64748B] dark:text-[#94A3B8] mt-1">
              Select your qualification and trade to see eligible railway posts and medical standards.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <OptionTiles
              label="Your Highest Qualification"
              ariaLabel="Highest qualification"
              value={userEdu}
              onChange={setUserEdu}
              options={[
                { value: 'iti', icon: GraduationCap, title: '10th + ITI', desc: 'NCVT / SCVT recognised' },
                { value: 'diploma', icon: BookOpen, title: 'Engineering Diploma', desc: '3-year polytechnic diploma' },
                { value: 'btech', icon: GraduationCap, title: 'B.E. / B.Tech', desc: 'Engineering degree' },
                { value: '12pcm', icon: BookMarked, title: '12th (PCM)', desc: 'Physics and Mathematics' },
                { value: 'graduate', icon: BookOpen, title: 'General Graduate', desc: 'B.A / B.Sc / B.Com' },
              ]}
            />

            <OptionTiles
              label="Trade / Engineering Branch"
              ariaLabel="Trade or engineering branch"
              value={userTrade}
              onChange={setUserTrade}
              options={[
                { value: 'electrician', icon: Zap, title: 'Electrician', desc: 'Wireman / Electronics' },
                { value: 'fitter', icon: ClipboardCheck, title: 'Fitter', desc: 'Turner / Machinist' },
                { value: 'diesel', icon: Flame, title: 'Diesel Mechanic', desc: 'Motor Vehicle' },
                { value: 'mech', icon: Layers, title: 'Mechanical', desc: 'Automobile Engineering' },
                { value: 'elec_engg', icon: Zap, title: 'Electrical', desc: 'Electronics Engineering' },
                { value: 'pcm', icon: BookMarked, title: 'Class 12 PCM', desc: 'Physics & Maths stream' },
              ]}
            />
          </div>

          <div className="p-5 rounded-2xl bg-[#FAF9F6] dark:bg-[#0B0E14] border border-[#DFE3E8] dark:border-[#252B3B]">
            <h4 className="text-sm font-black text-[#111827] dark:text-[#F8FAFC] mb-3 flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-[#16A34A]" />
              <span>Railway Posts You Are Eligible For:</span>
            </h4>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <div className="p-4 rounded-xl bg-white dark:bg-[#141822] border border-[#DFE3E8] dark:border-[#252B3B]">
                <span className="font-extrabold text-[#111827] dark:text-[#F8FAFC] block">Assistant Loco Pilot (RRB ALP)</span>
                <span className="text-[#475569] dark:text-[#94A3B8] text-[11.5px] mt-1 block">
                  Eligibility: {userEdu !== '12pcm' && userEdu !== 'graduate' ? '✓ Eligible' : '✕ Not eligible (ITI, Diploma or B.Tech required)'}
                </span>
                <span className="text-[11px] font-bold text-[#C24E0A] dark:text-[#FB923C] block mt-1">Medical Standard: A-1 (6/6 Distance Vision without glasses)</span>
              </div>

              <div className="p-4 rounded-xl bg-white dark:bg-[#141822] border border-[#DFE3E8] dark:border-[#252B3B]">
                <span className="font-extrabold text-[#111827] dark:text-[#F8FAFC] block">Technician Grade-III (CEN 02/2026)</span>
                <span className="text-[#475569] dark:text-[#94A3B8] text-[11.5px] mt-1 block">
                  {userEdu === '12pcm' ? '✓ Eligible for Signal & Telecom (S&T)' : '✓ Eligible for Trade-Specific Workshop/Diesel/Electrical Posts'}
                </span>
                <span className="text-[11px] font-bold text-[#C24E0A] dark:text-[#FB923C] block mt-1">Medical Standard: B-1 / B-2</span>
              </div>
            </div>

            <div className="mt-4 pt-4 border-t border-[#DFE3E8] dark:border-[#252B3B] flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
              <div className="text-[#111827] dark:text-[#E2E8F0]">
                <span className="font-black text-[#EA580C]">CBT-2 Part-B Qualifying Trade: </span>
                {userTrade === 'electrician' ? 'Electrician (75 Qs, 35% Qualifying)' : 'Fitter / Relevant Trade'}
              </div>
              <button
                type="button"
                onClick={() => onStartMock()}
                className="min-h-[44px] px-5 py-2.5 rounded-xl bg-[#EA580C] hover:bg-[#C24E0A] text-white font-extrabold text-[13px] cursor-pointer transition-colors"
              >
                Start ALP Mock Test →
              </button>
            </div>
          </div>
        </div>
      )}

      {/* TOOL 4: CHEATSHEETS & FORMULAS (Direct Grid, zero nested click-walls) */}
      {activeTool === 'cheatsheets' && (
        <div className="space-y-4">
          <div className={`${CARD} p-5 space-y-4`}>
            <OptionTiles
              label="Subject"
              ariaLabel="Formula subject"
              value={cheatSubject}
              onChange={setCheatSubject}
              options={[
                { value: 'physics', icon: Zap, title: 'Physics', desc: 'Formulas and units', badge: cheatsheetsData?.physics ? String(cheatsheetsData.physics.length) : undefined },
                { value: 'chemistry', icon: Layers, title: 'Chemistry', desc: 'Formulas and reactions', badge: cheatsheetsData?.chemistry ? String(cheatsheetsData.chemistry.length) : undefined },
                { value: 'maths', icon: Calculator, title: 'Maths Shortcuts', desc: 'Speed shortcuts and tricks', badge: cheatsheetsData?.maths ? String(cheatsheetsData.maths.length) : undefined },
                { value: 'reasoning', icon: Brain, title: 'Reasoning Rules', desc: 'Rules and patterns', badge: cheatsheetsData?.reasoning ? String(cheatsheetsData.reasoning.length) : undefined },
              ]}
            />
            <input
              type="text"
              placeholder="Search formula, e.g. 'Ohm', 'Speed', 'Soda'..."
              value={cheatSearch}
              onChange={(e) => setCheatSearch(e.target.value)}
              className="h-11 bg-[#FAF9F6] dark:bg-[#0B0E14] border border-[#DFE3E8] dark:border-[#2A3347] rounded-xl px-3.5 text-sm text-[#111827] dark:text-[#F8FAFC] placeholder-[#64748B] focus:border-[#EA580C] focus:outline-none w-full sm:w-80"
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {cheatItems.map((item) => (
              <div key={item.id} className={`${CARD} p-5 flex flex-col justify-between`}>
                <div>
                  <span className="text-[10px] font-black uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-orange-50 dark:bg-orange-950/50 text-[#C24E0A] dark:text-[#FB923C] border border-orange-200 dark:border-orange-800/60">
                    {item.category}
                  </span>
                  <h4 className="text-base font-black text-[#111827] dark:text-[#F8FAFC] mt-2 mb-3">{item.topic}</h4>

                  <div className="space-y-2.5">
                    {item.formulas.map((f, i) => (
                      <div key={i} className="p-3.5 rounded-xl bg-[#FAF9F6] dark:bg-[#0B0E14] border border-[#DFE3E8] dark:border-[#252B3B]">
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-xs font-extrabold text-[#111827] dark:text-[#F8FAFC]">{f.name}</span>
                          <button
                            type="button"
                            onClick={() => handleCopyFormula(f.formula, `${item.id}-${i}`)}
                            className="text-[11px] text-[#64748B] dark:text-[#94A3B8] hover:text-[#EA580C] flex items-center gap-1 cursor-pointer"
                          >
                            {copiedId === `${item.id}-${i}` ? (
                              <>
                                <Check className="w-3.5 h-3.5 text-[#16A34A]" />
                                <span className="text-[#16A34A] font-bold">Copied</span>
                              </>
                            ) : (
                              <>
                                <Copy className="w-3.5 h-3.5" />
                                <span>Copy</span>
                              </>
                            )}
                          </button>
                        </div>
                        <div className="font-mono text-sm font-black text-[#C24E0A] dark:text-[#FB923C] mt-1">{f.formula}</div>
                        <div className="text-[11.5px] text-[#64748B] dark:text-[#94A3B8] mt-1">{f.desc}</div>
                      </div>
                    ))}
                  </div>
                </div>

                {item.examTip && (
                  <div className="mt-4 p-3 rounded-xl bg-orange-50/70 dark:bg-orange-950/30 border border-orange-200 dark:border-orange-800/60 text-[11.5px] text-[#9A3412] dark:text-[#FDBA74] flex items-start gap-2">
                    <Zap className="w-4 h-4 text-[#EA580C] shrink-0 mt-0.5" />
                    <div>
                      <span className="font-extrabold">Exam Pro-Tip: </span>
                      <span>{item.examTip}</span>
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TOOL 5: CBAT PSYCHO SIMULATOR */}
      {activeTool === 'psycho' && (
        <Suspense fallback={ToolPanelSkeleton}>
          <CbatPsychoSimulator onStartMock={onStartMock} user={user} onOpenAuth={onOpenAuth} onOpenPassPro={onOpenPassPro} />
        </Suspense>
      )}

      {/* TOOL 6: EXAM CALENDAR (Direct Schedule Cards, zero nested hub maze) */}
      {activeTool === 'calendar' && (
        <div className={`${CARD} p-5 sm:p-6 space-y-5`}>
          <div>
            <h3 className="font-display text-xl font-black text-[#111827] dark:text-[#F8FAFC] flex items-center gap-2">
              <Calendar className="w-5 h-5 text-[#EA580C]" />
              <span>Railway Recruitment Board (RRB) Exam Calendar</span>
            </h3>
            <p className="text-xs text-[#64748B] dark:text-[#94A3B8] mt-1">
              Selection stages, expected timelines, and direct practice links across active CEN notifications.
            </p>
          </div>
          <div className="space-y-3">
            {calendarEvents.map((ev) => (
              <div key={ev.exam} className="p-4 rounded-xl bg-[#FAF9F6] dark:bg-[#0B0E14] border border-[#DFE3E8] dark:border-[#252B3B] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-extrabold text-sm text-[#111827] dark:text-[#F8FAFC]">{ev.exam}</span>
                    <span className={`px-2 py-0.5 rounded-full text-[10px] font-black uppercase border ${ev.statusColor}`}>{ev.status}</span>
                  </div>
                  <div className="text-xs text-[#475569] dark:text-[#94A3B8] mt-1">{ev.stages}</div>
                  <div className="text-xs font-mono font-bold text-[#C24E0A] dark:text-[#FB923C] mt-0.5">{ev.dates}</div>
                </div>
                <button
                  type="button"
                  onClick={() => onStartMock()}
                  className="shrink-0 min-h-[40px] rounded-xl bg-[#EA580C] hover:bg-[#C24E0A] text-white px-4 py-2 text-xs font-extrabold cursor-pointer transition-colors"
                >
                  Practise Mocks →
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* How It Works + Quick Related Tools Strip */}
      {selectedTool && activeTool !== 'answer-key' && TOOL_GUIDE[activeTool] && (
        <section aria-label="How it works" className={`${CARD} p-5 sm:p-6 space-y-4`}>
          <h2 className="font-display text-base sm:text-lg font-black text-[#111827] dark:text-[#F8FAFC]">How it works</h2>
          <ol className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {TOOL_GUIDE[activeTool].steps.map((stepText, i) => (
              <li key={i} className="rounded-xl bg-[#FAF9F6] dark:bg-[#0B0E14] border border-[#DFE3E8] dark:border-[#252B3B] p-3.5 text-[13px] leading-relaxed text-[#334155] dark:text-[#CBD5E1]">
                <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-[#EA580C] text-white text-[11px] font-black mr-2">
                  {i + 1}
                </span>
                {stepText}
              </li>
            ))}
          </ol>
          <p className="text-xs text-[#64748B] dark:text-[#94A3B8] border-t border-[#DFE3E8] dark:border-[#252B3B] pt-3">
            {TOOL_GUIDE[activeTool].note}
          </p>
        </section>
      )}
    </>
  );

  return (
    <div className="min-h-screen bg-[#FAF9F6] dark:bg-[#0B0E14] text-[#111827] dark:text-[#F8FAFC] transition-colors">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-9 space-y-6">
        {/* Charcoal Masthead */}
        <header className="rp-keep-dark rounded-3xl border border-[#2A303E] bg-gradient-to-br from-[#181B22] via-[#1E232F] to-[#252936] p-5 sm:p-7 text-white shadow-sm">
          <div className="grid grid-cols-1 lg:grid-cols-[1.25fr_0.95fr] gap-5 items-center">
            <div>
              <div className="flex flex-wrap items-center gap-2 text-xs">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-[#16A34A] px-2.5 py-0.5 text-[10.5px] font-black uppercase text-white">
                  100% Free
                </span>
                <span className="text-slate-300 font-bold">
                  {showToolPanel && selectedTool ? `Tools / ${displayToolLabel}` : 'Railway Exam Calculators, Analyzers & Study Utilities — plus a separate SSC Tools section'}
                </span>
              </div>
              <h1 className="mt-3 font-display text-[24px] sm:text-[34px] font-black tracking-tight text-white leading-[1.15]">
                {showToolPanel && selectedTool ? displayToolLabel : 'Free Railway & SSC Aspirant Tools & Analytics'}
              </h1>
              <p className="mt-2 text-[14px] leading-relaxed text-slate-300 max-w-2xl">
                {showToolPanel && selectedTool
                  ? displayToolDesc
                  : 'Digialm answer key rank, cutoff predictor, negative marking calculator, CBAT psycho simulator, NCERT quizzes & RRB form tools — zero login required.'}
              </p>
            </div>

            <div className="space-y-3">
              <div className="relative">
                <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" aria-hidden="true" />
                <input
                  type="search"
                  value={toolSearch}
                  onChange={(e) => setToolSearch(e.target.value)}
                  placeholder={`Search ${TOOL_TABS.length} tools: cutoff, salary, photo resizer, CBAT, SSC checker...`}
                  className="w-full rounded-xl bg-white/10 border border-white/15 pl-10 pr-4 py-2.5 text-sm text-white placeholder:text-slate-400 focus:outline-none focus:border-[#EA580C]"
                />
              </div>
              <div className="grid grid-cols-3 gap-2 text-center tabular-nums">
                {[
                  { v: `${TOOL_TABS.length} Tools`, l: 'Always Free' },
                  { v: '21 Zones', l: 'RRB Coverage' },
                  { v: '+1 / −1/3', l: 'Official Rules' },
                ].map((kpi) => (
                  <div key={kpi.l} className="rounded-xl bg-white/5 border border-white/10 py-2 px-2">
                    <div className="text-sm font-black text-white">{kpi.v}</div>
                    <div className="text-[10.5px] text-slate-400 font-semibold">{kpi.l}</div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </header>

        {/* DIRECTORY VIEW (Option 1 + Option 5) */}
        {hubOpen && (
          <>
            {/* Category Pills */}
            <div className="flex flex-wrap gap-2" role="tablist" aria-label="Tool categories">
              {[
                { id: 'all', label: `All ${TOOL_TABS.length} Tools` },
                ...TOOL_HUB_GROUPS.map((g) => ({ id: g.id, label: g.label })),
              ].map((cat) => {
                const active = categoryFilter === cat.id;
                return (
                  <button
                    key={cat.id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => setCategoryFilter(cat.id)}
                    className={`min-h-[38px] rounded-full px-4 py-1.5 text-[12.5px] font-extrabold cursor-pointer transition-colors ${
                      active
                        ? 'bg-[#181B22] dark:bg-[#EA580C] text-white'
                        : 'bg-white dark:bg-[#141822] border border-[#DFE3E8] dark:border-[#252B3B] text-[#475569] dark:text-[#CBD5E1] hover:border-[#EA580C]'
                    }`}
                  >
                    {cat.label}
                  </button>
                );
              })}
            </div>

            {/* 4-Card Flagship Spotlight */}
            {categoryFilter === 'all' && !toolSearch.trim() && (
              <section aria-label="Flagship Spotlight" className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
                {[
                  { key: 'answer-key', icon: ClipboardCheck, badge: '⚡ TRENDING', title: 'RRB Answer Key Checker', desc: 'Instant Digialm URL parser for raw score & shift rank.' },
                  { key: 'cutoff-predictor', icon: TrendingUp, badge: '⚡ TRENDING', title: 'Cutoff Predictor', desc: 'Zone & category-wise CBT-1/CBT-2 qualifying probability.' },
                  { key: 'shift-wise-analysis', icon: BarChart3, badge: '🔥 HOT', title: 'Shift Marks Analysis', desc: 'Compare shift difficulty, average marks & normalisation.' },
                  { key: 'ai-mock-link', icon: Sparkles, badge: '✨ NEW', title: 'AI Personal Mock', desc: 'Generate custom adaptive practice sets from weak topics.' },
                ].map((spot) => (
                  <button
                    key={spot.key}
                    type="button"
                    onClick={() => {
                      if (spot.key === 'ai-mock-link') onNavigateRoute?.('ai-personal-mock');
                      else selectTool(spot.key);
                    }}
                    className="rounded-2xl bg-white dark:bg-[#141822] border-2 border-[#EA580C]/40 hover:border-[#EA580C] p-4 text-left flex flex-col justify-between gap-3 cursor-pointer transition-all shadow-xs"
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <span className="h-9 w-9 rounded-xl bg-orange-50 dark:bg-orange-950/50 text-[#EA580C] flex items-center justify-center">
                          <spot.icon className="w-4 h-4" />
                        </span>
                        <span className={`rounded-full px-2 py-0.5 text-[10px] font-black ${getLightCardBadgeClass(spot.badge || 'FREE')}`}>
                          {spot.badge || 'FREE'}
                        </span>
                      </div>
                      <h3 className="mt-2.5 text-[15px] font-black text-[#111827] dark:text-[#F8FAFC]">{spot.title}</h3>
                      <p className="mt-1 text-[12px] text-[#64748B] dark:text-[#94A3B8] leading-snug">{spot.desc}</p>
                    </div>
                    <span className="text-xs font-extrabold text-[#C24E0A] dark:text-[#FB923C] inline-flex items-center gap-1">
                      Launch Tool <ArrowRight className="w-3.5 h-3.5" />
                    </span>
                  </button>
                ))}
              </section>
            )}

            {/* Categorized Tool Grid */}
            <div className="space-y-6">
              {filteredDirectoryGroups.map((group) => (
                <section key={group.id} className="space-y-3">
                  <div className="flex items-center justify-between">
                    <h2 className="font-display text-base sm:text-lg font-black text-[#111827] dark:text-[#F8FAFC]">
                      {group.label} <span className="text-xs font-bold text-[#64748B] dark:text-[#94A3B8]">({group.tools.length})</span>
                    </h2>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
                    {group.tools.map((t) => {
                      const Icon = TOOL_ICONS[t.key] || Calculator;
                      return (
                        <button
                          key={t.key}
                          type="button"
                          onClick={() => selectTool(t.key)}
                          className="rounded-2xl bg-white dark:bg-[#141822] border border-[#DFE3E8] dark:border-[#252B3B] hover:border-[#EA580C] p-4 text-left flex flex-col justify-between gap-2.5 cursor-pointer transition-all shadow-xs"
                        >
                          <div>
                            <div className="flex items-center justify-between gap-2">
                              <span className="h-9 w-9 rounded-xl bg-[#FAF9F6] dark:bg-[#0B0E14] border border-[#DFE3E8] dark:border-[#252B3B] text-[#EA580C] flex items-center justify-center">
                                <Icon className="w-4 h-4" />
                              </span>
                              <span className={`rounded-full px-2 py-0.5 text-[10px] font-black ${getLightCardBadgeClass(t.badge || 'FREE')}`}>
                                {t.badge || 'FREE'}
                              </span>
                            </div>
                            <h3 className="mt-2.5 text-[14.5px] font-extrabold text-[#111827] dark:text-[#F8FAFC]">{t.label}</h3>
                            <p className="mt-1 text-[12px] text-[#64748B] dark:text-[#94A3B8] leading-snug">{t.desc}</p>
                          </div>
                          <span className="text-xs font-extrabold text-[#C24E0A] dark:text-[#FB923C] inline-flex items-center gap-1">
                            Open <ArrowRight className="w-3.5 h-3.5" />
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </section>
              ))}
            </div>
            <ToolSeoSection routeKey={initialRouteKey} />
          </>
        )}

        {/* WORKSTATION VIEW (Option 4 Left-Rail + Active Canvas) */}
        {showToolPanel && (
          <div className="space-y-4">
            {/* Mobile / Tablet Quick Bar (< lg) */}
            <div className="lg:hidden flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={backToHub}
                className="inline-flex items-center gap-1.5 rounded-xl bg-white dark:bg-[#141822] border border-[#DFE3E8] dark:border-[#252B3B] px-3.5 py-2 text-xs font-extrabold text-[#111827] dark:text-[#F8FAFC] cursor-pointer"
              >
                <ChevronLeft className="w-4 h-4 text-[#EA580C]" /> All {TOOL_TABS.length} Tools
              </button>
              <select
                aria-label="Switch tool"
                value={activeTool}
                onChange={(e) => selectTool(e.target.value)}
                className="flex-1 min-w-[190px] rounded-xl bg-white dark:bg-[#141822] border border-[#DFE3E8] dark:border-[#252B3B] px-3 py-2 text-xs font-extrabold text-[#111827] dark:text-[#F8FAFC] outline-none focus:border-[#EA580C]"
              >
                {TOOL_TABS.map((t) => (
                  <option key={t.key} value={t.key}>{t.label}</option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-[270px_1fr] gap-5 items-start">
              {/* Desktop Left-Rail Tool Navigator */}
              <aside className={`hidden lg:block sticky top-20 ${CARD} p-3.5 space-y-4 max-h-[calc(100vh-6rem)] overflow-y-auto custom-scrollbar`}>
                <button
                  type="button"
                  onClick={backToHub}
                  className="w-full rounded-xl bg-[#FAF9F6] dark:bg-[#0B0E14] border border-[#DFE3E8] dark:border-[#252B3B] hover:border-[#EA580C] px-3 py-2 text-xs font-extrabold text-[#111827] dark:text-[#F8FAFC] flex items-center justify-between cursor-pointer transition-colors"
                >
                  <span className="inline-flex items-center gap-1.5">
                    <ChevronLeft className="w-4 h-4 text-[#EA580C]" /> All {TOOL_TABS.length} Tools
                  </span>
                  <span className="text-[10px] text-[#64748B] dark:text-[#94A3B8]">Directory</span>
                </button>

                <div className="space-y-3">
                  {filteredRailGroups.map((g) => (
                    <div key={g.id} className="space-y-1">
                      <p className="px-2 text-[10px] font-black uppercase tracking-wider text-[#64748B] dark:text-[#94A3B8]">
                        {g.label}
                      </p>
                      {g.tools.map((t) => {
                        const Icon = TOOL_ICONS[t.key] || Calculator;
                        const active = activeTool === t.key;
                        return (
                          <button
                            key={t.key}
                            type="button"
                            onClick={() => selectTool(t.key)}
                            className={`w-full rounded-xl px-2.5 py-2 text-left text-[12px] font-bold flex items-center gap-2 cursor-pointer transition-colors ${
                              active
                                ? 'bg-[#EA580C] text-white shadow-xs'
                                : 'text-[#334155] dark:text-[#CBD5E1] hover:bg-[#FAF9F6] dark:hover:bg-[#0B0E14]'
                            }`}
                          >
                            <Icon className="w-3.5 h-3.5 shrink-0" />
                            <span className="truncate">{t.label}</span>
                          </button>
                        );
                      })}
                    </div>
                  ))}
                </div>
              </aside>

              {/* Right Active Tool Canvas */}
              <div className="space-y-5 min-w-0">
                {renderActiveToolBody()}
                <ToolSeoSection routeKey={initialRouteKey} />
              </div>
            </div>
          </div>
        )}

        <DailyCrossPromoStrip onNavigateTab={onNavigateRoute} onStartMock={onStartMock} />
      </div>
    </div>
  );
}
