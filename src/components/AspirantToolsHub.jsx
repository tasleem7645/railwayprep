import React, { useState, useEffect, Suspense, lazy } from 'react';
import {
  Calculator, Scale, GraduationCap,
  Calendar, CheckCircle2, ArrowRight, Share2,
  Zap, Copy, Check, ClipboardCheck, TrendingUp, BarChart3, Flame,
  MapPinned, Camera, ChartColumn, BookOpen, Layers, BookMarked,
  ListChecks, Eye, FileCheck2, Brain, IdCard, ImagePlus, FileWarning,
  Wallet, CalendarDays, ListOrdered
} from 'lucide-react';
import { ServiceHub, ServiceBackBar } from './ServiceHub';
import { RRB_ZONES } from '../utils/cutoffCalculator';
import { trackEvent } from '../utils/googleServices';
import { lazyWithRetry } from '../utils/chunkRecovery';
import { PYQ_COUNT_LABEL } from '../constants';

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

const ToolPanelSkeleton = (
  <div className="bg-white border border-[#E3EAF2] rounded-2xl shadow-[0_4px_18px_rgba(16,42,67,0.06)] p-5 sm:p-7 space-y-4 min-h-[620px]">
    <div className="h-6 w-56 rounded-2xl rp-shimmer" />
    <div className="h-4 w-72 rounded-2xl rp-shimmer" />
    <div className="h-52 rounded-[10px] rp-shimmer" />
    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
      <div className="h-24 rounded-[10px] rp-shimmer" />
      <div className="h-24 rounded-[10px] rp-shimmer" />
    </div>
  </div>
);

const ZONES = RRB_ZONES.filter((z) => z.code !== 'ALL');

const TOOL_ICONS = {
  'answer-key': { icon: ClipboardCheck, tint: 'bg-[#EEF5FC] text-[#1D6FB8]' },
  'cutoff-predictor': { icon: TrendingUp, tint: 'bg-[#FFF3EA] text-[#C24E0A]' },
  'shift-wise-analysis': { icon: BarChart3, tint: 'bg-[#EEF5FC] text-[#1D6FB8]' },
  'toughest-questions': { icon: Flame, tint: 'bg-[#FFF3EA] text-[#C24E0A]' },
  'cutoff-explorer': { icon: MapPinned, tint: 'bg-[#ECFDF5] text-[#1E7A46]' },
  calculator: { icon: Calculator, tint: 'bg-[#EEF5FC] text-[#1D6FB8]' },
  normalization: { icon: Scale, tint: 'bg-[#F3EEFC] text-[#5B3FA8]' },
  'age-salary': { icon: Wallet, tint: 'bg-[#ECFDF5] text-[#1E7A46]' },
  eligibility: { icon: GraduationCap, tint: 'bg-[#FFF3EA] text-[#C24E0A]' },
  'photo-doubt': { icon: Camera, tint: 'bg-[#F3EEFC] text-[#5B3FA8]' },
  'pyq-weightage': { icon: ChartColumn, tint: 'bg-[#EEF5FC] text-[#1D6FB8]' },
  'ncert-quiz': { icon: BookOpen, tint: 'bg-[#ECFDF5] text-[#1E7A46]' },
  flashcards: { icon: Layers, tint: 'bg-[#FFF3EA] text-[#C24E0A]' },
  cheatsheets: { icon: BookMarked, tint: 'bg-[#EEF5FC] text-[#1D6FB8]' },
  'syllabus-tracker': { icon: ListChecks, tint: 'bg-[#ECFDF5] text-[#1E7A46]' },
  psycho: { icon: Brain, tint: 'bg-[#F3EEFC] text-[#5B3FA8]' },
  'medical-eye': { icon: Eye, tint: 'bg-[#EEF5FC] text-[#1D6FB8]' },
  'dv-checker': { icon: FileCheck2, tint: 'bg-[#ECFDF5] text-[#1E7A46]' },
  'admit-links': { icon: IdCard, tint: 'bg-[#FFF3EA] text-[#C24E0A]' },
  'photo-resizer': { icon: ImagePlus, tint: 'bg-[#EEF5FC] text-[#1D6FB8]' },
  'rejection-checker': { icon: FileWarning, tint: 'bg-[#FFF3EA] text-[#C24E0A]' },
  calendar: { icon: CalendarDays, tint: 'bg-[#F3EEFC] text-[#5B3FA8]' },
  'ntpc-preference': { icon: ListOrdered, tint: 'bg-[#FFF3EA] text-[#C24E0A]' },
};

// Hub groups shown on the tools landing. Every tool appears exactly once;
// clicking a tile opens exactly that tool (its own route, as before).
const TOOL_HUB_GROUPS = [
  { label: 'Answer Key & Cutoff', keys: ['answer-key', 'cutoff-predictor', 'shift-wise-analysis', 'toughest-questions', 'cutoff-explorer'] },
  { label: 'Calculators', keys: ['calculator', 'normalization', 'age-salary', 'eligibility'] },
  { label: 'Practice & Study Tools', keys: ['photo-doubt', 'pyq-weightage', 'ncert-quiz', 'flashcards', 'cheatsheets', 'syllabus-tracker', 'psycho'] },
  { label: 'Medical, Forms & Utilities', keys: ['medical-eye', 'dv-checker', 'admit-links', 'photo-resizer', 'rejection-checker', 'calendar', 'ntpc-preference'] },
];

const TOOL_TABS = [
  { key: 'answer-key', cat: 'rank', label: 'Answer Key Checker', desc: 'Response sheet score, shift rank and cutoff estimate' },
  { key: 'cutoff-predictor', cat: 'rank', label: 'Cutoff Predictor', desc: 'Estimated cutoff from real student scores, zone & category wise' },
  { key: 'shift-wise-analysis', cat: 'rank', label: 'Shift-wise Marks Analysis', desc: 'Shift average marks, easy/tough shift and normalisation estimate' },
  { key: 'toughest-questions', cat: 'rank', label: 'Toughest Questions', desc: 'Toughest 100/150/200 questions from every shift, chapter-wise PDF and mock' },
  { key: 'cutoff-explorer', cat: 'rank', label: 'Zone Cutoff Explorer', desc: 'Zone-wise cutoff and competition explorer' },
  { key: 'calculator', cat: 'rank', label: 'Score & Negative Marking Calculator', desc: 'Raw score with negative marking and accuracy' },
  { key: 'normalization', cat: 'rank', label: 'Normalization Predictor', desc: 'Estimated normalized score by shift difficulty' },
  { key: 'photo-doubt', cat: 'study', label: 'AI Photo Doubt Solver', desc: 'Upload a question photo for a step-by-step AI solution' },
  { key: 'pyq-weightage', cat: 'study', label: 'PYQ Weightage & Repeats', desc: `Chapter weightage and repeated questions from ${PYQ_COUNT_LABEL} PYQs` },
  { key: 'ncert-quiz', cat: 'study', label: 'NCERT Chapter PYQ Quiz', desc: 'Previous-year questions across 26 NCERT chapters' },
  { key: 'flashcards', cat: 'study', label: 'Rapid Flashcards', desc: 'Rapid revision flashcards for key facts and formulas' },
  { key: 'cheatsheets', cat: 'study', label: 'Formula Sheets & Shortcuts', desc: 'Physics, Chemistry, Maths and Reasoning formulas' },
  { key: 'syllabus-tracker', cat: 'study', label: 'Syllabus Tracker', desc: 'Track syllabus coverage and chapter weightage' },
  { key: 'medical-eye', cat: 'medical', label: 'A-1 / A-2 Medical Eye Test', desc: 'A-1 and A-2 vision standards self-check' },
  { key: 'dv-checker', cat: 'medical', label: 'DV & Caste Certificate Date Checker', desc: 'Document verification and crucial-date checker' },
  { key: 'psycho', cat: 'medical', label: 'ALP CBAT Psycho Simulator', desc: 'Timed CBAT aptitude practice batteries for ALP' },
  { key: 'admit-links', cat: 'forms', label: 'Admit Card & Official RRB Links', desc: 'Admit card links and official websites for all 21 RRBs' },
  { key: 'photo-resizer', cat: 'forms', label: 'Photo & Signature Resizer', desc: 'Resize photo and signature to RRB application specifications' },
  { key: 'rejection-checker', cat: 'forms', label: 'Form Rejection Checker', desc: 'Check common application-form mistakes before submission' },
  { key: 'age-salary', cat: 'forms', label: 'Age & 7th CPC Salary Calculator', desc: 'Exact age eligibility and 7th CPC salary calculator' },
  { key: 'eligibility', cat: 'forms', label: 'ALP / Technician Eligibility Checker', desc: 'Eligible posts by qualification and trade' },
  { key: 'calendar', cat: 'forms', label: 'Railway Exam Calendar', desc: 'Railway exam stages, dates and recruitment schedule' },
  { key: 'ntpc-preference', cat: 'forms', label: 'NTPC Post Preference Generator', desc: 'Recommended NTPC post preference order by your priorities' },
];

const toolByKey = (key) => TOOL_TABS.find((t) => t.key === key) || null;
const toolsInCategory = (catId) => TOOL_TABS.filter((t) => t.cat === catId);
// How-it-works steps and the honesty note shown under every tool panel
// (Answer Key Checker carries its own guide, so it is excluded below).
const TOOL_GUIDE = {
  'cutoff-predictor': { steps: ['Select your exam, RRB zone and category.', 'Enter your answer-key marks to see the estimated cutoff range and your position.', 'Download the marks analysis PDF with distribution and top 10.'], note: 'Estimate based on RailwayPrep student-submitted scores, not the official RRB cutoff. Sample size is always shown.' },
  'shift-wise-analysis': { steps: ['Select your exam.', 'Compare average marks across shifts to see which shift was easy, moderate or tough.', 'Download the shift table PDF/CSV with the estimated normalisation change.'], note: 'Estimate based on RailwayPrep student-submitted scores, not official RRB normalisation. Sample size is always shown; small samples are marked Early data.' },
  'cutoff-explorer': { steps: ['Select your exam and category.', 'Compare safe-target benchmarks across all 21 RRB zones.', 'Use the zone figures to set your target score.'], note: 'Benchmarks are based on historical normalised cutoffs and are guidance only. Always confirm the final cutoff from the official RRB notification.' },
  calculator: { steps: ['Choose your exam preset.', 'Enter total, attempted and correct answers.', 'Your raw score is calculated with -0.33 negative marking.'], note: 'Sample values are shown. Enter your own numbers. The final score depends on the official answer key and normalisation.' },
  normalization: { steps: ['Enter your raw score.', 'Select how difficult your shift was.', 'See the estimated normalised score for your zone.'], note: 'This is an estimate only. RRB normalisation uses the official percentile formula across all shifts, so the final normalised score can differ.' },
  'photo-doubt': { steps: ['Upload or capture a clear photo of the question.', 'Rotate or crop it if needed, then solve.', 'Review the step-by-step solution and playable MCQ.'], note: 'AI-generated solutions can contain errors. Always verify the final answer against your book or the official answer key.' },
  'pyq-weightage': { steps: ['Select your exam.', 'See chapter-wise weightage from previous-year questions.', 'Practise the most repeated questions first.'], note: 'Weightage is calculated from previous-year papers and indicates trends only; the upcoming paper can differ.' },
  'ncert-quiz': { steps: ['Choose an NCERT chapter.', 'Attempt the linked railway PYQs.', 'Review explanations for every question.'], note: 'Questions are previous-year railway questions linked to NCERT chapters for revision.' },
  flashcards: { steps: ['Open a flashcard deck.', 'Recall the answer before flipping the card.', 'Mark cards you know and revise the rest again.'], note: 'Flashcards cover frequently asked facts and formulas for rapid revision.' },
  cheatsheets: { steps: ['Choose a subject.', 'Search for a formula or topic.', 'Copy the formula for your revision notes.'], note: 'Formula sheets are a revision aid. Confirm units and conditions from your textbook before the exam.' },
  'syllabus-tracker': { steps: ['Select your exam.', 'Tick off chapters as you complete them.', 'Track coverage against subject weightage.'], note: 'Progress is saved on this device only. Always match the syllabus with the official CEN notification.' },
  'medical-eye': { steps: ['Complete the colour-vision plates.', 'Complete the Landolt-C direction check at arm\'s length.', 'Compare your result with the A-1 and A-2 standards.'], note: 'This is a practice screening only, not a medical verdict. The official RRB medical examination decides fitness.' },
  'dv-checker': { steps: ['Select your category.', 'Enter the form closing date and certificate issue date.', 'Check validity and prepare the DV folder checklist.'], note: 'Certificate rules follow the CEN notification. Always confirm crucial dates and annexure formats from the official notification.' },
  psycho: { steps: ['Choose a single battery or the full 5-battery test.', 'Attempt each timed battery without pausing.', 'Review your T-scores and drill tips.'], note: 'Practice scores are indicative only. A minimum T-Score of 42 in every battery is required in the official CBAT.' },
  'admit-links': { steps: ['Find your RRB zone in the directory.', 'Open the official RRB website for your zone.', 'Download your e-call letter from the official portal only.'], note: 'Use only official .gov.in or .nic.in RRB websites. Never pay any website for an admit card.' },
  'photo-resizer': { steps: ['Choose a photo or signature preset.', 'Upload your image; it is processed on your device.', 'Download the resized JPG in the required KB size.'], note: 'Your image is never uploaded. Confirm the exact photo and signature specifications from the official CEN notification.' },
  'rejection-checker': { steps: ['Answer the 8 form-rule questions honestly.', 'Fix every point highlighted in red.', 'Review the preview PDF before final submission.'], note: 'This checklist covers common rejection reasons only. The official CEN instructions remain final.' },
  'age-salary': { steps: ['Enter your date of birth and choose your category.', 'Check age eligibility for each recruitment.', 'Switch to Salary to estimate in-hand pay by post and city class.'], note: 'Salary figures are estimates based on 7th CPC pay; actual pay depends on posting city and allowances. Always confirm eligibility and pay details from the official RRB notification.' },
  eligibility: { steps: ['Select your highest qualification.', 'Select your trade or engineering branch.', 'See the posts and medical standards you are eligible for.'], note: 'Eligibility follows the CEN notification for each recruitment. Confirm qualification and trade requirements from the official notification before applying.' },
  'ntpc-preference': { steps: ['Choose Graduate or Undergraduate level.', 'Pick up to two priorities, your work style and vision/medical option.', 'Copy or share your recommended preference order with reasons for every post.'], note: 'Guidance based on your priorities, pay level, vacancies and job profile — not an official RRB recommendation. Confirm medical and typing eligibility in the official CEN notification before locking preferences.' },
  calendar: { steps: ['Find your exam in the calendar.', 'Note the selection stages and expected dates.', 'Start mock tests for the upcoming stage.'], note: 'Dates are indicative and can change. Always confirm the schedule from the official RRB notification.' },
};


/**
 * Nested checker-style selectable tiles for a tool's inner selectors:
 * grouped tiles (icon, title, one line, badge); the selected tile
 * carries a check badge. Selection stays one tap, as before.
 */
function OptionTiles({ label, options, value, onChange, ariaLabel }) {
  return (
    <div className="space-y-2.5">
      <h4 className="text-[11px] font-black uppercase tracking-wider text-[#C24E0A]">{label}</h4>
      <div className="grid grid-cols-2 lg:grid-cols-3 gap-2.5 sm:gap-3" role="group" aria-label={ariaLabel || label}>
        {options.map((o) => {
          const Icon = o.icon;
          const selected = value === o.value;
          return (
            <button
              key={o.value}
              type="button"
              aria-pressed={selected}
              onClick={() => onChange(o.value)}
              className={`rounded-2xl border p-3.5 sm:p-4 shadow-sm text-left w-full min-w-0 cursor-pointer transition-colors ${selected ? 'bg-[#FFF7F0] border-[#C24E0A]' : 'bg-white border-[#DFE3E8] hover:border-[#BFD9F2] active:bg-[#F7F9FB]'}`}
            >
              <span className="flex items-start justify-between gap-2">
                <span className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full ${o.tint || 'bg-[#EEF5FC] text-[#1D6FB8]'}`}>
                  {Icon ? <Icon className="w-5 h-5" aria-hidden="true" /> : null}
                </span>
                {selected ? <span className="shrink-0 rounded-full bg-[#ECFDF5] text-[#1E7A46] text-[9px] font-black uppercase tracking-wide px-1.5 py-0.5">Selected</span> : o.badge ? <span className="shrink-0 rounded-full bg-[#ECFDF5] text-[#1E7A46] text-[9px] font-black uppercase tracking-wide px-1.5 py-0.5">{o.badge}</span> : null}
              </span>
              <span className="block mt-2.5 text-[14px] sm:text-[15px] font-extrabold leading-snug text-[#102A43]">{o.title}</span>
              <span className="block mt-0.5 text-[12px] leading-snug text-[#5B6570]">{o.desc}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}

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
  // Hub flow: the tools landing shows grouped tiles; clicking a tile opens
  // exactly that tool, and the back bar returns to the hub. A direct tool
  // route (?/tools/...) opens that tool directly, never the hub.
  const [hubOpen, setHubOpen] = useState(() => !isDirectToolRoute);

  // Keep the view in sync with the route: a direct tool route opens its
  // tool, while the tools route shows the hub.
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
    if (numScore >= benchmark) return { label: 'Above the general preparation benchmark — check your zone cutoff in the Cutoff Predictor', color: 'text-[#1E7A46] bg-[#E7F3EC] border-[#BFDCCB]' };
    if (numScore >= benchmark - 8) return { label: 'Near the general preparation benchmark — your zone cutoff may differ', color: 'text-[#B34A08] bg-[#FFF3E8] border-[#F3C9A8]' };
    return { label: 'Need Improvement — practise more mock tests', color: 'text-[#B42318] bg-[#FBEDEB] border-[#EFC4C0]' };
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
  // Nested depth: a formula-topic / calendar tile opens exactly that item.
  const [nestedCheat, setNestedCheat] = useState(null);
  const [nestedEvent, setNestedEvent] = useState(null);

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
    const text = `*RailwayPrep Score Report*\nExam: ${examPreset.toUpperCase()}\nRaw Score: *${rawScore}* / ${totalQuestions}\nAccuracy: *${accuracy}%* (${correct} correct, ${incorrect} wrong)\nCheck your score here: https://railwayprep.com`;
    window.open(`https://api.whatsapp.com/send?text=${encodeURIComponent(text)}`, '_blank');
  };

  const cheatItems = ((cheatsheetsData?.[cheatSubject]) || []).filter((item) =>
    item.topic.toLowerCase().includes(cheatSearch.toLowerCase()) ||
    item.formulas.some((f) => f.name.toLowerCase().includes(cheatSearch.toLowerCase()) || f.formula.toLowerCase().includes(cheatSearch.toLowerCase()))
  );
  const calendarEvents = [
    { exam: 'RRB ALP (Assistant Loco Pilot - CEN 01/2026)', stages: 'CBT-1 (Active Now) → CBT-2 → CBAT (Psycho) → DV', dates: 'CBT-1: Nov-Feb Live | CBT-2: June 2026', status: 'LIVE ALL-INDIA MOCK TESTS', statusColor: 'text-[#1E7A46] bg-[#E7F3EC] border-[#BFDCCB]' },
    { exam: 'RRB Technician Grade-I & III (CEN 02/2026)', stages: 'Single Stage CBT → Document Verification & Medical', dates: 'Exam Date: Nov/Dec 2026 | Posts: 9,144', status: 'PREPARATION STAGE', statusColor: 'text-[#B34A08] bg-[#FFF3E8] border-[#F3C9A8]' },
    { exam: 'RRB Non-Technical Popular Categories (NTPC Graduate & UG)', stages: 'CBT-1 (100 Qs) → CBT-2 (120 Qs) → Typing/CBAT', dates: 'Notification Active | CBT-1: Late 2026', status: 'NOTIFICATION OUT', statusColor: 'text-[#102A43] bg-[#EFF5FB] border-[#D7E2EE]' },
    { exam: 'RRB Level-1 (Group D Trackman / Pointsman)', stages: 'Computer Based Test (100 Qs) → PET (Physical Test)', dates: 'Upcoming CEN 08/2026 | Expected Posts: 30,000+', status: 'UPCOMING EXAM', statusColor: 'text-[#102A43] bg-[#EFF5FB] border-[#D7E2EE]' },
  ];

  const selectedTool = toolByKey(activeTool);

  // Choosing a tile opens exactly that tool and moves to its route.
  const selectTool = (toolKey) => {
    const tool = toolByKey(toolKey);
    if (!tool) return;
    // Shift-wise Analysis and Toughest Questions are their own indexable
    // pages, not hub panels.
    if (toolKey === 'shift-wise-analysis' && onNavigateRoute) {
      onNavigateRoute('shift-wise-marks-analysis');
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
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Back bar: return to the tools hub and its route.
  const backToHub = () => {
    setActiveTool(null);
    setHubOpen(true);
    if (isDirectToolRoute) onNavigateRoute?.('tools');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const showToolPanel = !hubOpen && Boolean(activeTool);

  return (
    <div className="bg-[#F5F8FC] text-[#1C2733]">
    <div className={`max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6 ${showToolPanel && activeTool === 'answer-key' ? 'py-4 sm:py-8' : 'py-8 sm:py-12'}`}>
      <div>
        <nav aria-label="Breadcrumb" className="text-xs text-[#68707A] flex items-center gap-1.5 flex-wrap">
          <span>RailwayPrep</span>
          <span aria-hidden="true">/</span>
          <span className={showToolPanel ? '' : 'text-[#102A43] font-semibold'}>Aspirant Tools</span>
          {showToolPanel && selectedTool && (
            <>
              <span aria-hidden="true">/</span>
              <span className="text-[#102A43] font-semibold">{selectedTool.label}</span>
            </>
          )}
          <span className="ml-2 px-2.5 py-0.5 rounded-full bg-[#E7F3EC] text-[10.5px] font-extrabold tracking-wide text-[#1E7A46]">FREE</span>
        </nav>
        <h1 className="text-[28px] sm:text-[36px] font-extrabold tracking-tight leading-[1.15] text-[#102A43] mt-3">
          {showToolPanel && selectedTool ? selectedTool.label : 'Railway Aspirant Tools'}
        </h1>
        {!(showToolPanel && activeTool === 'answer-key') && (
          <p className="text-[15px] leading-relaxed text-[#3D4A57] mt-2 max-w-3xl">
            {showToolPanel && selectedTool
              ? selectedTool.desc
              : `Choose a tool below. All ${TOOL_TABS.length} tools are free to use.`}
          </p>
        )}
      </div>

      {/* Tools hub: grouped tiles. Clicking a tile opens exactly that
          tool; the back bar returns here. Direct tool routes skip the hub. */}
      {hubOpen ? (
        <ServiceHub
          title="All Tools"
          subtitle="Answer key, cutoff, calculators and practice tools — all free."
          ariaLabel="All aspirant tools"
          groups={TOOL_HUB_GROUPS.map((g) => ({
            label: g.label,
            tiles: g.keys.map((key) => {
              const t = toolByKey(key);
              return {
                icon: TOOL_ICONS[key]?.icon,
                tint: TOOL_ICONS[key]?.tint,
                title: t.label,
                desc: t.desc,
                badge: 'Free',
                onClick: () => selectTool(key),
              };
            }),
          }))}
        />
      ) : showToolPanel && selectedTool ? (
        <ServiceBackBar backLabel="All Tools" onBack={backToHub} />
      ) : null}

      {/* TOOL 0: RRB DIGIALM ANSWER KEY SCORE CHECKER */}
      {showToolPanel && activeTool === 'answer-key' && /up-police|ctet|ibps-|sbi-|rbi-assistant|upsc-|bihar-police|mp-police|rajasthan-police|upsssc-|bssc-|dsssb-/.test(String(initialRouteKey || '')) && (
        <Suspense fallback={ToolPanelSkeleton}>
          <MoreExamsChecker
            initialBoard={String(initialRouteKey).includes('up-police') ? 'up-police' : String(initialRouteKey).includes('ctet') ? 'ctet' : /ibps-|sbi-|rbi-assistant/.test(String(initialRouteKey)) ? 'banking' : String(initialRouteKey).includes('upsc-') ? 'upsc' : 'state'}
            initialExam={({'up-police-constable':'up-police-constable','up-police-si':'up-police-si','ctet':'ctet','ibps-po':'ibps-po','ibps-clerk':'ibps-clerk','sbi-po':'sbi-po','sbi-clerk':'sbi-clerk','rbi-assistant':'rbi-assistant','upsc-prelims':'upsc-cse-prelims','bihar-police-constable':'bihar-police-constable','mp-police-constable':'mp-police-constable','rajasthan-police-constable':'rajasthan-police-constable','upsssc-pet':'upsssc-pet','upsssc-lekhpal':'upsssc-lekhpal','bssc':'bssc-inter-cgl','dsssb':'dsssb-teacher'})[Object.keys({'up-police-constable':1,'up-police-si':1,'ctet':1,'ibps-po':1,'ibps-clerk':1,'sbi-po':1,'sbi-clerk':1,'rbi-assistant':1,'upsc-prelims':1,'bihar-police-constable':1,'mp-police-constable':1,'rajasthan-police-constable':1,'upsssc-pet':1,'upsssc-lekhpal':1,'bssc':1,'dsssb':1}).find((k) => String(initialRouteKey).includes(k))] || ''}
            onNavigateRoute={onNavigateRoute}
          />
        </Suspense>
      )}
      {showToolPanel && activeTool === 'answer-key' && String(initialRouteKey || '').includes('ssc-') && (
        <Suspense fallback={ToolPanelSkeleton}>
          <SscAnswerKeyChecker
            initialExam={({'ssc-stenographer':'ssc-steno','ssc-delhi-police-constable':'ssc-dp-constable','ssc-delhi-police-head-constable':'ssc-dp-head-constable','ssc-delhi-police-driver':'ssc-dp-driver','ssc-scientific-assistant-imd':'ssc-imd','ssc-mts':'ssc-mts','ssc-cgl':'ssc-cgl','ssc-chsl':'ssc-chsl','ssc-je':'ssc-je','ssc-selection-post':'ssc-selection-post','ssc-cpo-si':'ssc-cpo-si','ssc-jht':'ssc-jht'})[Object.keys({'ssc-stenographer':1,'ssc-delhi-police-constable':1,'ssc-delhi-police-head-constable':1,'ssc-delhi-police-driver':1,'ssc-scientific-assistant-imd':1,'ssc-mts':1,'ssc-cgl':1,'ssc-chsl':1,'ssc-je':1,'ssc-selection-post':1,'ssc-cpo-si':1,'ssc-jht':1}).find((k) => String(initialRouteKey).includes(k))] || 'ssc-gd'}
            onNavigateRoute={onNavigateRoute}
          />
        </Suspense>
      )}
      {showToolPanel && activeTool === 'answer-key' && !String(initialRouteKey || '').includes('ssc-') && !/up-police|ctet|ibps-|sbi-|rbi-assistant|upsc-|bihar-police|mp-police|rajasthan-police|upsssc-|bssc-|dsssb-/.test(String(initialRouteKey || '')) && (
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
      {showToolPanel && activeTool === 'photo-resizer' && (
        <Suspense fallback={ToolPanelSkeleton}>
          <PhotoSignatureResizerPanel />
        </Suspense>
      )}

      {/* TOOL 0C: EXACT AGE ELIGIBILITY & 7TH CPC SALARY */}
      {showToolPanel && activeTool === 'age-salary' && (
        <Suspense fallback={ToolPanelSkeleton}>
          <AgeSalaryCalculatorPanel />
        </Suspense>
      )}

      {/* TOOL 0D: RAILWAY RAPID MEMORY FLASHCARDS */}
      {showToolPanel && activeTool === 'flashcards' && (
        <Suspense fallback={ToolPanelSkeleton}>
          <RapidFlashcardsPanel
            user={user}
            onOpenAuth={onOpenAuth}
            onOpenPassPro={onOpenPassPro}
          />
        </Suspense>
      )}

      {/* TOOL 0E: ZONE-WISE CUTOFF & COMPETITION EXPLORER */}
      {showToolPanel && activeTool === 'cutoff-predictor' && (
        <Suspense fallback={ToolPanelSkeleton}>
          <CutoffPredictorView onNavigateTab={(tab) => onNavigateRoute?.(tab)} user={user} profile={profile} hasPassPro={hasPassPro} onOpenAuth={onOpenAuth} onOpenPassPro={onOpenPassPro} />
        </Suspense>
      )}

      {showToolPanel && activeTool === 'cutoff-explorer' && (
        <Suspense fallback={ToolPanelSkeleton}>
          <ZoneCutoffExplorerPanel onStartMock={onStartMock} onNavigateRoute={onNavigateRoute} />
        </Suspense>
      )}

      {/* TOOL 0F: INTERACTIVE SYLLABUS WEIGHTAGE & PROGRESS TRACKER */}
      {showToolPanel && activeTool === 'syllabus-tracker' && (
        <Suspense fallback={ToolPanelSkeleton}>
          <SyllabusTrackerPanel onStartMock={onStartMock} />
        </Suspense>
      )}

      {/* TOOL 0G: RRB FORM REJECTION PRE-CHECK */}
      {showToolPanel && activeTool === 'rejection-checker' && (
        <Suspense fallback={ToolPanelSkeleton}>
          <FormRejectionCheckerPanel
            onSwitchTool={selectTool}
          />
        </Suspense>
      )}

      {/* TOOL 0H: LIVE ADMIT CARD, E-CALL & 21 OFFICIAL RRBS */}
      {showToolPanel && activeTool === 'admit-links' && (
        <Suspense fallback={ToolPanelSkeleton}>
          <LiveAdmitCardHubPanel
            onSwitchTool={selectTool}
            onNavigateRoute={onNavigateRoute}
          />
        </Suspense>
      )}

      {/* TOOL 0I: 26 NCERT CHAPTER PYQ QUIZZER */}
      {showToolPanel && activeTool === 'ncert-quiz' && (
        <Suspense fallback={ToolPanelSkeleton}>
          <NcertChapterQuizPanel onStartMock={onStartMock} />
        </Suspense>
      )}

      {/* TOOL 0J: EXAM WEIGHTAGE MATRIX, TREND RADAR & TOP REPEATED PYQS ANALYZER */}
      {showToolPanel && activeTool === 'pyq-weightage' && (
        <Suspense
          fallback={
            <div className="rounded-2xl bg-white border border-[#E3EAF2] shadow-[0_4px_18px_rgba(16,42,67,0.06)] p-6 sm:p-8 space-y-4">
              <div className="h-6 w-56 rounded-2xl rp-shimmer" />
              <div className="h-36 rounded-[10px] rp-shimmer" />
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
      {showToolPanel && (activeTool === 'medical-eye' || activeTool === 'dv-checker') && (
        <Suspense
          fallback={
            <div className="rounded-2xl bg-white border border-[#E3EAF2] shadow-[0_4px_18px_rgba(16,42,67,0.06)] p-6 sm:p-8 space-y-4">
              <div className="h-6 w-48 rounded-2xl rp-shimmer" />
              <div className="h-36 rounded-[10px] rp-shimmer" />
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
      {showToolPanel && activeTool === 'photo-doubt' && (
        <Suspense
          fallback={
            <div className="rounded-2xl bg-white border border-[#E3EAF2] shadow-[0_4px_18px_rgba(16,42,67,0.06)] p-6 sm:p-8 space-y-4">
              <div className="h-6 w-48 rounded-2xl rp-shimmer" />
              <div className="h-36 rounded-[10px] rp-shimmer" />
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

      {showToolPanel && activeTool === 'ntpc-preference' && (
        <Suspense fallback={ToolPanelSkeleton}>
          <NtpcPostPreferencePanel onNavigateRoute={onNavigateRoute} />
        </Suspense>
      )}

      {/* TOOL 1: SCORE & NEGATIVE MARKING CALCULATOR */}
      {showToolPanel && activeTool === 'calculator' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
          {/* Controls */}
          <div className="lg:col-span-7 bg-white border border-[#E3EAF2] rounded-2xl p-5 sm:p-7 shadow-[0_4px_18px_rgba(16,42,67,0.06)]">
            <div className="flex items-center justify-between mb-6">
              <div>
                <h3 className="text-xl font-extrabold tracking-tight text-[#102A43] flex items-center gap-2.5">
                  <span className="w-9 h-9 rounded-[10px] bg-[#EFF5FB] flex items-center justify-center shrink-0"><Calculator className="w-5 h-5 text-[#102A43]" /></span>
                  <span>Railway Raw Score Calculator</span>
                </h3>
                <p className="text-xs text-[#68707A] mt-0.5">Calculate your net score with RRB negative marking of -0.33 per wrong answer.</p>
              </div>
            </div>
            <div className="mb-6">
              <OptionTiles
                label="Exam Preset"
                ariaLabel="Exam preset"
                value={examPreset}
                onChange={handlePresetChange}
                options={[
                  { value: 'alp', icon: Zap, tint: 'bg-[#FFF3EA] text-[#C24E0A]', title: 'RRB ALP', desc: '75 questions preset' },
                  { value: 'tech', icon: ClipboardCheck, tint: 'bg-[#EEF5FC] text-[#1D6FB8]', title: 'Technician', desc: '100 questions preset' },
                  { value: 'ntpc', icon: BookOpen, tint: 'bg-[#ECFDF5] text-[#1E7A46]', title: 'RRB NTPC', desc: '100 questions preset' },
                ]}
              />
            </div>

            <div className="space-y-5">
              <div>
                <div className="flex justify-between text-xs font-bold mb-1.5">
                  <span className="text-[#1C2733]">Total Questions</span>
                  <span className="text-[#102A43]">{totalQuestions} Qs</span>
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
                  <span className="text-[#1C2733]">Attempted</span>
                  <span className="text-[#102A43]">{attempted} / {totalQuestions}</span>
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
                  <span className="text-[#1C2733]">Correct Answers (+1.00 mark each)</span>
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
                <div className="bg-[#F5F8FC] p-3 rounded-2xl text-center min-w-0">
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
                    className="w-full h-11 bg-white border border-[#D7E2EE] rounded-[10px] text-center font-semibold text-[#1C2733] text-sm focus:border-[#C24E0A] focus:outline-none"
                  />
                </div>
                <div className="bg-[#F5F8FC] p-3 rounded-2xl text-center min-w-0">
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
                    className="w-full h-11 bg-white border border-[#D7E2EE] rounded-[10px] text-center font-semibold text-[#1E7A46] text-sm focus:border-[#C24E0A] focus:outline-none"
                  />
                </div>
                <div className="bg-[#F5F8FC] p-3 rounded-2xl text-center min-w-0">
                  <span className="text-[11px] text-[#B42318] block mb-1">Wrong (-0.33)</span>
                  <div className="py-1 font-bold text-[#B42318] text-sm">{incorrect}</div>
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
                  tint: 'bg-[#EEF5FC] text-[#1D6FB8]',
                  title: cat,
                  desc: `${cat} category`,
                }))}
              />
            </div>
          </div>

          {/* Results Card */}
          <div className="lg:col-span-5 bg-white border border-[#E3EAF2] rounded-2xl p-5 sm:p-7 shadow-[0_4px_18px_rgba(16,42,67,0.06)] flex flex-col justify-between">
            <div>
              <div className="text-center pb-6 border-b border-[#E3EAF2]">
                <span className="text-xs text-[#68707A] uppercase tracking-widest font-semibold">Final Calculated Raw Score</span>
                <span className="rp-sample-tag ml-2 align-middle">Sample values</span>
                <div className="text-[40px] leading-tight font-extrabold tracking-tight text-[#102A43] mt-2 tabular-nums">
                  {rawScore}
                </div>
                <span className="text-xs text-[#68707A] mt-1 block">out of {totalQuestions} Marks ({percentage}%)</span>
                
                {/* Safe Status Badge */}
                <div className={`mt-4 inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-bold border ${getSafeScoreStatus().color}`}>
                  <CheckCircle2 className="w-4 h-4" />
                  <span>{getSafeScoreStatus().label}</span>
                </div>
                <p className="mt-2 text-[11px] text-[#68707A]">General preparation benchmark only. Cutoff is decided zone-wise in RRB recruitment.</p>
              </div>

              {/* Breakdown Grid */}
              <div className="grid grid-cols-2 gap-3 my-6">
                <div className="bg-[#F5F8FC] p-4 rounded-2xl">
                  <span className="text-[11px] text-[#68707A] block">Accuracy %</span>
                  <div className="text-xl font-bold text-[#102A43] mt-1">{accuracy}%</div>
                </div>
                <div className="bg-[#F5F8FC] p-4 rounded-2xl">
                  <span className="text-[11px] text-[#68707A] block">Negative Penalty</span>
                  <div className="text-xl font-bold text-[#B42318] mt-1">-{negativePenalty.toFixed(2)}</div>
                </div>
                <div className="bg-[#F5F8FC] p-4 rounded-2xl">
                  <span className="text-[11px] text-[#68707A] block">Correct Marks</span>
                  <div className="text-xl font-bold text-[#1E7A46] mt-1">+{positiveMarks}</div>
                </div>
                <div className="bg-[#F5F8FC] p-4 rounded-2xl">
                  <span className="text-[11px] text-[#68707A] block">Unattempted</span>
                  <div className="text-xl font-bold text-[#68707A] mt-1">{unattempted} Qs</div>
                </div>
              </div>
            </div>

            <div className="space-y-3 pt-4 border-t border-[#E3EAF2]">
              <button
                onClick={handleShareOnWhatsApp}
                className="w-full min-h-[48px] rounded-[10px] bg-white border border-[#D7E2EE] hover:bg-[#EFF5FB] text-[#1C2733] font-semibold text-[13px] flex items-center justify-center gap-2 cursor-pointer transition-colors"
              >
                <Share2 className="w-4 h-4" />
                <span>Share Score Card on WhatsApp</span>
              </button>
              <button
                onClick={() => onStartMock()}
                className="w-full min-h-[52px] rounded-[10px] bg-[#C24E0A] hover:bg-[#A84308] text-white font-semibold text-[13px] flex items-center justify-center gap-2 cursor-pointer transition-colors"
              >
                <span>Take a CBT Mock Test</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* TOOL 2: NORMALIZATION PREDICTOR */}
      {showToolPanel && activeTool === 'normalization' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
          <div className="lg:col-span-7 bg-white border border-[#E3EAF2] rounded-2xl p-5 sm:p-7 shadow-[0_4px_18px_rgba(16,42,67,0.06)]">
            <h3 className="text-xl font-extrabold tracking-tight text-[#102A43] flex items-center gap-2.5 mb-2">
              <span className="w-9 h-9 rounded-[10px] bg-[#EFF5FB] flex items-center justify-center shrink-0"><Scale className="w-5 h-5 text-[#102A43]" /></span>
              <span>RRB Percentile Normalization Predictor</span>
            </h3>
            <p className="text-xs text-[#68707A] mb-6">
              Estimate your normalised score from your shift difficulty, based on the RRB percentile approach.
            </p>

            <div className="space-y-4">
              <div>
                <label className="text-xs font-bold text-[#1C2733] block mb-2">Your Raw Score (marks):</label>
                <input
                  type="number"
                  step="0.1"
                  value={normRaw}
                  onChange={(e) => setNormRaw(e.target.value)}
                  className="w-full h-11 bg-white border border-[#D7E2EE] rounded-[10px] px-3 font-semibold text-[#102A43] text-sm focus:border-[#C24E0A] focus:outline-none"
                />
              </div>

              <OptionTiles
                label="Your Shift Difficulty"
                ariaLabel="Shift difficulty"
                value={shiftDiff}
                onChange={setShiftDiff}
                options={[
                  { value: 'tough', icon: Flame, tint: 'bg-[#FFF3EA] text-[#C24E0A]', title: 'Tough', desc: 'About +5 to +8 marks' },
                  { value: 'moderate', icon: Scale, tint: 'bg-[#EEF5FC] text-[#1D6FB8]', title: 'Moderate', desc: 'About +2 to +4 marks' },
                  { value: 'easy', icon: CheckCircle2, tint: 'bg-[#ECFDF5] text-[#1E7A46]', title: 'Easy', desc: 'About +0 to +1 mark' },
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
                  tint: 'bg-[#ECFDF5] text-[#1E7A46]',
                  title: `RRB ${z.name}`,
                  desc: `Competition: ${z.competition}`,
                  badge: `~${z.expectedCutoff}`,
                }))}
              />
            </div>
          </div>

          <div className="lg:col-span-5 bg-white border border-[#E3EAF2] rounded-2xl p-5 sm:p-7 shadow-[0_4px_18px_rgba(16,42,67,0.06)] text-center">
            <span className="text-xs text-[#68707A] uppercase tracking-widest font-semibold">Estimated Normalised Score</span>
            <span className="rp-sample-tag ml-2 align-middle">Sample values</span>
            <div className="text-[40px] leading-tight font-extrabold tracking-tight text-[#102A43] my-3 tabular-nums">
              {calculateNormalizedScore()}
            </div>
            <p className="text-xs text-[#68707A] mb-6">
              An increase of about {(calculateNormalizedScore() - normRaw).toFixed(1)} marks over your raw score ({normRaw}) is estimated for this shift difficulty.
            </p>

            <div className="p-4 rounded-2xl bg-[#F5F8FC] text-left space-y-2.5 text-xs">
              <div className="flex justify-between">
                <span className="text-[#68707A]">Target Zone:</span>
                <span className="font-bold text-[#1C2733]">RRB {selectedZone}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#68707A]">Zone Safe Cutoff:</span>
                <span className="font-bold text-[#102A43]">~{ZONES.find(z => z.name === selectedZone)?.expectedCutoff} Marks</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#68707A]">CBT-2 Selection Probability:</span>
                <span className={`font-bold ${calculateNormalizedScore() >= (ZONES.find(z => z.name === selectedZone)?.expectedCutoff || 50) ? 'text-[#1E7A46]' : 'text-[#B34A08]'}`}>
                  {calculateNormalizedScore() >= (ZONES.find(z => z.name === selectedZone)?.expectedCutoff || 50) ? 'High Chance' : 'Borderline'}
                </span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TOOL 3: ELIGIBILITY & TRADE CHECKER */}
      {showToolPanel && activeTool === 'eligibility' && (
        <div className="bg-white border border-[#E3EAF2] rounded-2xl p-5 sm:p-7 shadow-[0_4px_18px_rgba(16,42,67,0.06)] max-w-4xl mx-auto">
          <h3 className="text-xl font-extrabold tracking-tight text-[#102A43] flex items-center gap-2.5 mb-2">
            <span className="w-9 h-9 rounded-[10px] bg-[#EFF5FB] flex items-center justify-center shrink-0"><GraduationCap className="w-5 h-5 text-[#102A43]" /></span>
            <span>ALP and Technician Post and Trade Eligibility</span>
          </h3>
          <p className="text-xs text-[#68707A] mb-6">
            Select your qualification and trade to see which railway posts and medical standards you are eligible for.
          </p>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
            <OptionTiles
              label="Your Highest Qualification"
              ariaLabel="Highest qualification"
              value={userEdu}
              onChange={setUserEdu}
              options={[
                { value: 'iti', icon: GraduationCap, tint: 'bg-[#FFF3EA] text-[#C24E0A]', title: '10th + ITI', desc: 'NCVT / SCVT recognised' },
                { value: 'diploma', icon: BookOpen, tint: 'bg-[#EEF5FC] text-[#1D6FB8]', title: 'Engineering Diploma', desc: '3-year polytechnic diploma' },
                { value: 'btech', icon: GraduationCap, tint: 'bg-[#ECFDF5] text-[#1E7A46]', title: 'B.E. / B.Tech', desc: 'Engineering degree' },
                { value: '12pcm', icon: BookMarked, tint: 'bg-[#EEF5FC] text-[#1D6FB8]', title: '12th (PCM)', desc: 'Physics and Mathematics' },
                { value: 'graduate', icon: BookOpen, tint: 'bg-[#F3EEFC] text-[#5B3FA8]', title: 'General Graduate', desc: 'B.A / B.Sc / B.Com' },
              ]}
            />

            <OptionTiles
              label="Trade / Engineering Branch"
              ariaLabel="Trade or engineering branch"
              value={userTrade}
              onChange={setUserTrade}
              options={[
                { value: 'electrician', icon: Zap, tint: 'bg-[#FFF3EA] text-[#C24E0A]', title: 'Electrician', desc: 'Wireman / Electronics' },
                { value: 'fitter', icon: ClipboardCheck, tint: 'bg-[#EEF5FC] text-[#1D6FB8]', title: 'Fitter', desc: 'Turner / Machinist' },
                { value: 'diesel', icon: Flame, tint: 'bg-[#EEF5FC] text-[#1D6FB8]', title: 'Diesel Mechanic', desc: 'Motor Vehicle' },
                { value: 'mech', icon: Layers, tint: 'bg-[#ECFDF5] text-[#1E7A46]', title: 'Mechanical', desc: 'Automobile Engineering' },
                { value: 'elec_engg', icon: Zap, tint: 'bg-[#F3EEFC] text-[#5B3FA8]', title: 'Electrical', desc: 'Electronics Engineering' },
                { value: 'pcm', icon: BookMarked, tint: 'bg-[#EEF5FC] text-[#1D6FB8]', title: 'Class 12 PCM', desc: 'Physics and Maths stream' },
              ]}
            />
          </div>

          {/* Results Output */}
          <div className="p-5 sm:p-6 rounded-2xl bg-[#F5F8FC] border border-[#E3EAF2]">
            <h4 className="text-sm font-bold text-[#1C2733] mb-3 flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-[#C24E0A]" />
              <span>Railway Posts You Are Eligible For:</span>
            </h4>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <div className="p-4 rounded-2xl bg-white border border-[#E3EAF2]">
                <span className="font-semibold text-[#102A43] block">Assistant Loco Pilot (RRB ALP)</span>
                <span className="text-[#68707A] text-[11px] mt-1 block">
                  Eligibility: {userEdu !== '12pcm' && userEdu !== 'graduate' ? '✓ Eligible' : '✕ Not eligible (ITI, Diploma or B.Tech required)'}
                </span>
                <span className="text-[10px] text-[#B34A08] block mt-1">Medical Standard: A-1 (6/6 Distance Vision without glasses)</span>
              </div>

              <div className="p-4 rounded-2xl bg-white border border-[#E3EAF2]">
                <span className="font-semibold text-[#102A43] block">Technician Grade-III (CEN 02/2026)</span>
                <span className="text-[#68707A] text-[11px] mt-1 block">
                  {userEdu === '12pcm' ? '✓ Eligible for Signal & Telecom (S&T)' : '✓ Eligible for Trade-Specific Workshop/Diesel/Electrical Posts'}
                </span>
                <span className="text-[10px] text-[#B34A08] block mt-1">Medical Standard: B-1 / B-2</span>
              </div>
            </div>

            <div className="mt-4 pt-4 border-t border-[#E3EAF2] flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
              <div className="text-[#1C2733]">
                <span className="font-bold text-[#B34A08]">CBT-2 Part-B Qualifying Trade: </span>
                {userTrade === 'electrician' ? 'Electrician (75 Qs, 35% Qualifying)' : 'Fitter / Relevant Trade'}
              </div>
              <button
                onClick={() => onStartMock()}
                className="min-h-[48px] px-5 py-2.5 rounded-[10px] bg-[#C24E0A] hover:bg-[#A84308] text-white font-bold text-[13px] cursor-pointer touch-manipulation transition-colors"
              >
                Start ALP Mock Test →
              </button>
            </div>
          </div>
        </div>
      )}

      {/* TOOL 4: CHEATSHEETS & FORMULAS */}
      {showToolPanel && activeTool === 'cheatsheets' && (
        <div className="space-y-4">
          <OptionTiles
            label="Subject"
            ariaLabel="Formula subject"
            value={cheatSubject}
            onChange={(id) => { setCheatSubject(id); setNestedCheat(null); }}
            options={[
              { value: 'physics', icon: Zap, tint: 'bg-[#FFF3EA] text-[#C24E0A]', title: 'Physics', desc: 'Formulas and units', badge: cheatsheetsData?.physics ? String(cheatsheetsData.physics.length) : undefined },
              { value: 'chemistry', icon: Layers, tint: 'bg-[#EEF5FC] text-[#1D6FB8]', title: 'Chemistry', desc: 'Formulas and reactions', badge: cheatsheetsData?.chemistry ? String(cheatsheetsData.chemistry.length) : undefined },
              { value: 'maths', icon: Calculator, tint: 'bg-[#ECFDF5] text-[#1E7A46]', title: 'Maths Shortcuts', desc: 'Speed shortcuts and tricks', badge: cheatsheetsData?.maths ? String(cheatsheetsData.maths.length) : undefined },
              { value: 'reasoning', icon: Brain, tint: 'bg-[#F3EEFC] text-[#5B3FA8]', title: 'Reasoning Rules', desc: 'Rules and patterns', badge: cheatsheetsData?.reasoning ? String(cheatsheetsData.reasoning.length) : undefined },
            ]}
          />
          <input
            type="text"
            placeholder="Search formula, e.g. 'Ohm', 'Speed', 'Soda'..."
            value={cheatSearch}
            onChange={(e) => { setCheatSearch(e.target.value); setNestedCheat(null); }}
            className="h-11 bg-white border border-[#D7E2EE] rounded-[10px] px-3 text-sm text-[#1C2733] placeholder-[#68707A] focus:border-[#C24E0A] focus:outline-none w-full sm:w-64"
          />

          {nestedCheat ? (
            <div className="space-y-4">
              <ServiceBackBar backLabel="All Topics" title={nestedCheat.topic} onBack={() => setNestedCheat(null)} />
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {[nestedCheat].map((item) => (
                <div key={item.id} className="p-5 sm:p-6 rounded-2xl bg-white border border-[#E3EAF2] shadow-[0_4px_18px_rgba(16,42,67,0.06)] flex flex-col justify-between">
                  <div>
                    <div className="flex items-center justify-between mb-3">
                      <span className="text-[10px] font-extrabold uppercase tracking-wide px-2.5 py-1 rounded-full bg-[#EFF5FB] text-[#102A43]">
                        {item.category}
                      </span>
                    </div>
                    <h4 className="text-base font-bold text-[#1C2733] mb-4">{item.topic}</h4>

                    <div className="space-y-3">
                      {item.formulas.map((f, i) => (
                        <div key={i} className="p-4 rounded-2xl bg-[#F5F8FC]">
                          <div className="flex items-center justify-between">
                            <span className="text-xs font-bold text-[#1C2733]">{f.name}</span>
                            <button
                              onClick={() => handleCopyFormula(f.formula, `${item.id}-${i}`)}
                              className="text-[11px] text-[#68707A] hover:text-[#C24E0A] flex items-center gap-1 cursor-pointer"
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
                          <div className="font-mono text-sm font-bold text-[#102A43] mt-1.5">{f.formula}</div>
                          <div className="text-[11px] text-[#68707A] mt-1">{f.desc}</div>
                        </div>
                      ))}
                    </div>
                  </div>

                  {item.examTip && (
                    <div className="mt-4 p-3 rounded-[10px] bg-[#FFF3E8] border border-[#F3C9A8] text-[11px] text-[#B34A08] flex items-start gap-2">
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
          ) : (
            <ServiceHub
              title="Choose a Topic"
              subtitle={`${cheatItems.length} formula ${cheatItems.length === 1 ? 'topic' : 'topics'} in this subject.`}
              ariaLabel="Formula topics"
              groups={[{ label: 'Topics', tiles: cheatItems.map((item) => ({
                icon: BookMarked,
                tint: 'bg-[#EEF5FC] text-[#1D6FB8]',
                title: item.topic,
                desc: `${item.category} · ${item.formulas.length} formulas`,
                badge: String(item.formulas.length),
                onClick: () => setNestedCheat(item),
              })) }]}
            />
          )}
        </div>
      )}

      {/* TOOL 5: FULL 5-BATTERY ALP CBAT PSYCHO SIMULATOR */}
      {showToolPanel && activeTool === 'psycho' && (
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
      {showToolPanel && activeTool === 'calendar' && (
        <div className="bg-white border border-[#E3EAF2] rounded-2xl p-5 sm:p-7 shadow-[0_4px_18px_rgba(16,42,67,0.06)] max-w-4xl mx-auto">
          <h3 className="text-xl font-extrabold tracking-tight text-[#102A43] flex items-center gap-2.5 mb-2">
            <span className="w-9 h-9 rounded-[10px] bg-[#EFF5FB] flex items-center justify-center shrink-0"><Calendar className="w-5 h-5 text-[#102A43]" /></span>
            <span>Railway Recruitment Board (RRB) 2025–2026 Exam Calendar</span>
          </h3>
          <p className="text-xs text-[#68707A] mb-6">
            Latest Railway Recruitment Board exam schedule, application dates and upcoming stages.
          </p>

          {nestedEvent ? (
            <div className="space-y-4">
              <ServiceBackBar backLabel="All Exams" onBack={() => setNestedEvent(null)} />
              <div className="p-5 rounded-2xl bg-[#F5F8FC] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <span className="font-bold text-sm text-[#1C2733]">{nestedEvent.exam}</span>
                  <div className="text-xs text-[#68707A] mt-1">Selection process: {nestedEvent.stages}</div>
                  <div className="text-xs text-[#102A43] font-mono mt-0.5">{nestedEvent.dates}</div>
                </div>
                <div className="flex items-center gap-3 shrink-0">
                  <span className={`px-2.5 py-1 rounded-full text-[10px] font-semibold uppercase border ${nestedEvent.statusColor}`}>{nestedEvent.status}</span>
                  <button type="button" onClick={() => onStartMock()} className="min-h-[44px] inline-flex items-center text-[13px] font-bold text-[#C24E0A] hover:underline cursor-pointer shrink-0">Mocks →</button>
                </div>
              </div>
            </div>
          ) : (
            <ServiceHub
              title="Choose an Exam"
              subtitle={`${calendarEvents.length} railway recruitments in the calendar.`}
              ariaLabel="Exam calendar"
              groups={[{ label: 'Exams', tiles: calendarEvents.map((ev) => ({
                icon: CalendarDays,
                tint: 'bg-[#F3EEFC] text-[#5B3FA8]',
                title: ev.exam,
                desc: ev.dates,
                badge: ev.status,
                onClick: () => setNestedEvent(ev),
              })) }]}
            />
          )}
        </div>
      )}


      {/* How it works + related tools (Stitch tools-inner template).
          Answer Key Checker carries its own guide, so it is excluded. */}
      {showToolPanel && selectedTool && activeTool !== 'answer-key' && TOOL_GUIDE[activeTool] && (
        <>
          <section aria-label="How it works" className="bg-white border border-[#E3EAF2] rounded-2xl p-5 sm:p-7 shadow-[0_4px_18px_rgba(16,42,67,0.06)]">
            <h2 className="text-lg sm:text-xl font-extrabold tracking-tight text-[#102A43]">How it works</h2>
            <ol className="mt-4 space-y-3.5">
              {TOOL_GUIDE[activeTool].steps.map((stepText, i) => (
                <li key={i} className="flex items-start gap-3 text-[14px] leading-relaxed text-[#1C2733]">
                  <span className="rp-howto-step-num">{i + 1}</span>
                  <span className="pt-0.5">{stepText}</span>
                </li>
              ))}
            </ol>
            <p className="rp-tool-note mt-4 pt-4 border-t border-[#E3EAF2]">{TOOL_GUIDE[activeTool].note}</p>
          </section>

          <ServiceHub
            title="Related Tools"
            subtitle="More free tools for your preparation."
            ariaLabel="Related tools"
            groups={[
              { label: 'Same Category', tiles: toolsInCategory(selectedTool.cat).filter((t) => t.key !== activeTool).slice(0, 4).map((t) => ({
                icon: TOOL_ICONS[t.key]?.icon, tint: TOOL_ICONS[t.key]?.tint, title: t.label, desc: t.desc, badge: 'Free', onClick: () => selectTool(t.key),
              })) },
              { label: 'More Tools', tiles: TOOL_TABS.filter((t) => t.cat !== selectedTool.cat && t.key !== activeTool).slice(0, 4).map((t) => ({
                icon: TOOL_ICONS[t.key]?.icon, tint: TOOL_ICONS[t.key]?.tint, title: t.label, desc: t.desc, badge: 'Free', onClick: () => selectTool(t.key),
              })) },
            ].filter((g) => g.tiles.length > 0)}
          />
        </>
      )}

    </div>
    </div>
  );
}
