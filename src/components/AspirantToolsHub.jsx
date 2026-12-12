import React, { useState, useEffect, Suspense, lazy } from 'react';
import {
  Calculator, Scale, GraduationCap,
  Calendar, CheckCircle2, ArrowRight, Share2,
  Zap, Copy, Check
} from 'lucide-react';
import { StepPathBar, StepOptions } from './navigation/CascadeSelector';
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

const TOOL_CATEGORIES = [
  { id: 'rank', label: 'Score & Rank', sub: 'Answer key, cutoff and score tools' },
  { id: 'study', label: 'AI & Study Tools', sub: 'Doubt solving, PYQ analysis and revision' },
  { id: 'medical', label: 'Medical & Document Verification', sub: 'Vision, DV dates and CBAT practice' },
  { id: 'forms', label: 'Forms & Utilities', sub: 'Application, eligibility and salary tools' },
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
];

const toolByKey = (key) => TOOL_TABS.find((t) => t.key === key) || null;
const toolsInCategory = (catId) => TOOL_TABS.filter((t) => t.cat === catId);
const categoryLabel = (catId) => TOOL_CATEGORIES.find((c) => c.id === catId)?.label || '';
// All tools grouped by category (category order, then tool order within it),
// used when 'All Categories' is selected.
const ALL_TOOLS_GROUPED = TOOL_CATEGORIES.flatMap((c) => toolsInCategory(c.id));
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
  calendar: { steps: ['Find your exam in the calendar.', 'Note the selection stages and expected dates.', 'Start mock tests for the upcoming stage.'], note: 'Dates are indicative and can change. Always confirm the schedule from the official RRB notification.' },
};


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
  const [toolCat, setToolCat] = useState(() =>
    isDirectToolRoute ? toolByKey(initialTool)?.cat || null : null
  );
  // Step-by-step selector flow: 'category' -> 'tool' -> 'content' (tool
  // panel). Only the current step's options are visible; earlier choices
  // collapse into the path bar. A direct tool route lands on 'content'.
  const [toolStep, setToolStep] = useState(() =>
    isDirectToolRoute ? 'content' : 'category'
  );

  // Keep the cascade in sync with the route: a direct tool route preselects
  // its category and tool, while the tools hub starts the cascade fresh.
  useEffect(() => {
    if (isDirectToolRoute) {
      setActiveTool(initialTool || 'calculator');
      // Preserve an explicit 'All Categories' choice across the route change
      // that selecting a tool triggers, so the full tool list stays available.
      setToolCat((prev) => (prev === 'all' ? 'all' : toolByKey(initialTool)?.cat || null));
      setToolStep('content');
    } else {
      setActiveTool(null);
      setToolCat(null);
      setToolStep('category');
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

  const isAllCategories = toolCat === 'all';
  const selectedCategory = isAllCategories
    ? { id: 'all', label: 'All Categories' }
    : TOOL_CATEGORIES.find((c) => c.id === toolCat) || null;
  const selectedTool = toolByKey(activeTool);
  const categoryTools = isAllCategories
    ? ALL_TOOLS_GROUPED
    : toolCat
      ? toolsInCategory(toolCat)
      : [];

  // Step 1: choosing a category hides the category list and shows only
  // that category's tools in step 2; 'All Categories' shows every tool,
  // grouped and labelled by category. Re-choosing the same category (via
  // Back / Change) keeps the current tool ticked in step 2.
  const selectCategory = (catId) => {
    if (catId !== toolCat) {
      setToolCat(catId);
      setActiveTool(null);
    }
    setToolStep('tool');
  };

  // Step 2: choosing a tool hides the tool list, opens its panel as the
  // content step and moves to its route.
  const selectTool = (toolKey) => {
    const tool = toolByKey(toolKey);
    if (!tool) return;
    // Shift-wise Analysis is its own indexable page, not a hub panel.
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
    // Keep 'All Categories' if that is how the tool was found.
    setToolCat((prev) => (prev === 'all' ? 'all' : tool.cat));
    setActiveTool(toolKey);
    setToolStep('content');
    onSelectTool?.(toolKey);
    trackEvent('tool_use', { tool_name: toolKey });
  };

  // Effective step, guarded so a later step never shows without its parent
  // choice (e.g. no category yet, or content with no tool selected).
  const step = !toolCat ? 'category'
    : toolStep === 'content' && !activeTool ? 'tool'
    : toolStep;
  const showToolPanel = step === 'content' && Boolean(activeTool);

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
              : `Select a category — or All Categories — then choose a tool. All ${TOOL_TABS.length} tools are free to use.`}
          </p>
        )}
      </div>

      {/* Step-by-step selector: Category -> Tool -> tool panel. Choosing
          an option hides that step's list and shows only the next step;
          chosen steps stay in the path bar with Back / Change. */}
      {!(showToolPanel && activeTool === 'answer-key') && (
      <section aria-label="Select a tool" className="space-y-3 [&>div]:rounded-2xl [&>div]:border-[#E3EAF2] [&>div]:shadow-[0_4px_18px_rgba(16,42,67,0.06)] [&_button]:rounded-[10px]">
        {step !== 'category' && (
          <StepPathBar
            steps={[
              selectedCategory
                ? { label: 'Category', value: selectedCategory.label, onClick: () => setToolStep('category') }
                : null,
              step === 'content' && selectedTool
                ? { label: 'Tool', value: selectedTool.label, onClick: () => setToolStep('tool') }
                : null,
            ].filter(Boolean)}
            onBack={() => setToolStep(step === 'content' ? 'tool' : 'category')}
            onChange={() => setToolStep('category')}
          />
        )}

        {step === 'category' && (
          <StepOptions
            label="Select Category"
            stepNumber={1}
            totalSteps={2}
            options={[
              {
                key: 'all',
                label: 'All Categories',
                sub: 'Every tool, grouped by category',
                count: TOOL_TABS.length,
                selected: isAllCategories,
                onSelect: () => selectCategory('all'),
              },
              ...TOOL_CATEGORIES.map((c) => ({
                key: c.id,
                label: c.label,
                sub: c.sub,
                count: toolsInCategory(c.id).length,
                selected: c.id === toolCat,
                onSelect: () => selectCategory(c.id),
              })),
            ]}
          />
        )}

        {step === 'tool' && (
          <StepOptions
            label="Select Tool"
            stepNumber={2}
            totalSteps={2}
            options={categoryTools.map((t) => ({
              key: t.key,
              label: t.label,
              // Under All Categories each tool is labelled with its category.
              sub: isAllCategories ? `${categoryLabel(t.cat)} · ${t.desc}` : t.desc,
              selected: t.key === activeTool,
              onSelect: () => selectTool(t.key),
            }))}
          />
        )}
      </section>
      )}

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
              <div className="flex gap-1.5 bg-white p-1 rounded-[10px] border border-[#E3EAF2] text-xs">
                {['alp', 'tech', 'ntpc'].map((p) => (
                  <button
                    key={p}
                    onClick={() => handlePresetChange(p)}
                    className={`px-2.5 py-1 rounded-2xl font-bold uppercase transition-all ${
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

              {/* Category Selection */}
              <div>
                <span className="text-xs text-[#68707A] block mb-2 font-medium">Your Category:</span>
                <div className="grid grid-cols-5 gap-1.5 sm:gap-2">
                  {['UR', 'OBC', 'EWS', 'SC', 'ST'].map(cat => (
                    <button
                      key={cat}
                      onClick={() => setCategory(cat)}
                      className={`py-2 rounded-[10px] text-xs font-bold cursor-pointer transition-all ${
                        category === cat ? 'bg-[#102A43] text-white font-bold shadow-[0_4px_18px_rgba(16,42,67,0.06)] ' : 'bg-white border border-[#E3EAF2] text-[#68707A] hover:text-[#102A43]'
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

              <div>
                <label className="text-xs font-bold text-[#1C2733] block mb-2">Your Shift Difficulty:</label>
                <div className="grid grid-cols-1 min-[420px]:grid-cols-3 gap-2 sm:gap-3">
                  {[
                    { id: 'tough', label: 'Tough', boost: 'About +5 to +8 marks' },
                    { id: 'moderate', label: 'Moderate', boost: 'About +2 to +4 marks' },
                    { id: 'easy', label: 'Easy', boost: 'About +0 to +1 mark' }
                  ].map(lvl => (
                    <button
                      key={lvl.id}
                      onClick={() => setShiftDiff(lvl.id)}
                      className={`p-2.5 sm:p-3 rounded-2xl border text-center cursor-pointer transition-all min-w-0 break-words ${
                        shiftDiff === lvl.id
                          ? 'bg-[#EFF5FB] border-[#102A43] text-[#1C2733] font-bold'
                          : 'bg-white border-[#E3EAF2] text-[#68707A] hover:text-[#102A43]'
                      }`}
                    >
                      <div className="text-xs font-bold">{lvl.label}</div>
                      <div className="text-[10px] text-[#102A43] mt-1">{lvl.boost}</div>
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="text-xs font-bold text-[#1C2733] block mb-2">Selected RRB Zone:</label>
                <select
                  value={selectedZone}
                  onChange={(e) => setSelectedZone(e.target.value)}
                  className="w-full h-11 bg-white border border-[#D7E2EE] rounded-[10px] px-3 text-sm text-[#1C2733] focus:border-[#C24E0A] focus:outline-none cursor-pointer"
                >
                  {ZONES.map(z => (
                    <option key={z.name} value={z.name}>
                      RRB {z.name} (estimated cutoff: ~{z.expectedCutoff} | competition: {z.competition})
                    </option>
                  ))}
                </select>
              </div>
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
            <div>
              <label className="text-xs font-bold text-[#1C2733] block mb-2">Your Highest Qualification:</label>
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
                    className={`w-full text-left px-4 py-3 rounded-[10px] border text-xs font-semibold cursor-pointer transition-all ${
                      userEdu === edu.id
                        ? 'bg-[#EFF5FB] border-[#102A43] text-[#102A43] font-bold'
                        : 'bg-white border-[#E3EAF2] text-[#1C2733] hover:bg-[#EFF5FB]'
                    }`}
                  >
                    {edu.label}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="text-xs font-bold text-[#1C2733] block mb-2">Trade / Engineering Branch:</label>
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
                    className={`w-full text-left px-4 py-3 rounded-[10px] border text-xs font-semibold cursor-pointer transition-all ${
                      userTrade === tr.id
                        ? 'bg-[#FFF3E8] border-[#102A43] text-[#B34A08] font-bold'
                        : 'bg-white border-[#E3EAF2] text-[#1C2733] hover:bg-[#EFF5FB]'
                    }`}
                  >
                    {tr.label}
                  </button>
                ))}
              </div>
            </div>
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
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex gap-2 overflow-x-auto pb-1">
              {[
                { id: 'physics', label: 'Physics' },
                { id: 'chemistry', label: 'Chemistry' },
                { id: 'maths', label: 'Maths Shortcuts' },
                { id: 'reasoning', label: 'Reasoning Rules' }
              ].map(sub => (
                <button
                  key={sub.id}
                  onClick={() => setCheatSubject(sub.id)}
                  className={`px-4 py-2 rounded-[10px] text-xs font-bold transition-all cursor-pointer ${
                    cheatSubject === sub.id
                      ? 'bg-[#102A43] text-white font-bold shadow-[0_4px_18px_rgba(16,42,67,0.06)] '
                      : 'bg-white border border-[#E3EAF2] text-[#1C2733] hover:text-[#102A43]'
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
              className="h-11 bg-white border border-[#D7E2EE] rounded-[10px] px-3 text-sm text-[#1C2733] placeholder-[#68707A] focus:border-[#C24E0A] focus:outline-none w-full sm:w-64"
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
                statusColor: 'text-[#102A43] bg-[#EFF5FB] border-[#D7E2EE]'
              },
              {
                exam: 'RRB Level-1 (Group D Trackman / Pointsman)',
                stages: 'Computer Based Test (100 Qs) → PET (Physical Test)',
                dates: 'Upcoming CEN 08/2026 | Expected Posts: 30,000+',
                status: 'UPCOMING EXAM',
                statusColor: 'text-[#102A43] bg-[#EFF5FB] border-[#D7E2EE]'
              }
            ].map((ev, i) => (
              <div key={i} className="p-5 rounded-2xl bg-[#F5F8FC] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-sm text-[#1C2733]">{ev.exam}</span>
                  </div>
                  <div className="text-xs text-[#68707A] mt-1">Selection process: {ev.stages}</div>
                  <div className="text-xs text-[#102A43] font-mono mt-0.5">{ev.dates}</div>
                </div>

                <div className="flex items-center gap-3 shrink-0">
                  <span className={`px-2.5 py-1 rounded-full text-[10px] font-semibold uppercase border ${ev.statusColor}`}>
                    {ev.status}
                  </span>
                  <button
                    onClick={() => onStartMock()}
                    className="min-h-[44px] inline-flex items-center text-[13px] font-bold text-[#C24E0A] hover:underline cursor-pointer shrink-0"
                  >
                    Mocks →
                  </button>
                </div>
              </div>
            ))}
          </div>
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

          <section aria-label="Related tools">
            <h2 className="text-lg sm:text-xl font-extrabold tracking-tight text-[#102A43]">Related tools</h2>
            <div className="mt-3 grid grid-cols-1 sm:grid-cols-2 gap-3">
              {[...toolsInCategory(selectedTool.cat).filter((t) => t.key !== activeTool),
                ...TOOL_TABS.filter((t) => t.cat !== selectedTool.cat && t.key !== activeTool)]
                .slice(0, 4)
                .map((t) => (
                  <button
                    key={t.key}
                    type="button"
                    onClick={() => selectTool(t.key)}
                    className="bg-white border border-[#E3EAF2] rounded-2xl p-4 text-left shadow-[0_4px_18px_rgba(16,42,67,0.06)] hover:border-[#C9D8E8] cursor-pointer flex items-center gap-3 min-w-0"
                  >
                    <span className="min-w-0 flex-1">
                      <span className="block text-[14px] font-bold text-[#102A43]">{t.label}</span>
                      <span className="block text-xs text-[#68707A] mt-0.5">{t.desc}</span>
                    </span>
                    <span className="rp-free-badge shrink-0">FREE</span>
                    <ArrowRight className="w-4 h-4 text-[#68707A] shrink-0" />
                  </button>
                ))}
            </div>
          </section>
        </>
      )}

    </div>
    </div>
  );
}
