import React, { useState, useRef, useEffect, useMemo, lazy, Suspense } from 'react';
import {
  FileCheck2,
  Upload,
  Sparkles,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  Share2,
  Play,
  RotateCcw,
  Trophy,
  TrendingUp,
  Users,
  Copy,
  Check,
  Zap,
  ShieldCheck,
  Link2,
  ClipboardPaste,
  Download,
  ChevronDown,
  ChevronUp,
  History,
  MapPin,
  Search,
  Lock,
  Target,
  Bookmark,
  FileText,
  Scale,
  ExternalLink,
  Eye,
  X,
  Flame,
  QrCode,
  Sun,
  Moon,
  Swords,
  Clock,
  Tag,
  LayoutGrid,
  ArrowUpRight,
  Send,
  Stethoscope,
  ChevronRight,
  ArrowLeft,
  BarChart3,
  Table2,
  Flag,
  SlidersHorizontal,
  ChevronLeft,
} from 'lucide-react';
import AiInlineActionCard from './AiInlineActionCard';
import { AnswerKeyHowItWorks } from './AnswerKeyFunnel';
import PreviousChecks from './PreviousChecks';
import RankChangeBanner from './answerKey/RankChangeBanner';
import BoardExamStageSelector from './BoardExamStageSelector';
import { getStage, selectionFromPreset, detectSelectionFromTitle } from '../utils/checkerBoards';
import { rankChangeFromSnapshots, describeRankChange } from '../utils/rankChange';
import {
  loadPreviousChecks, savePreviousCheck, updatePreviousCheck,
  deletePreviousCheck, clearPreviousChecks, previousCheckId,
} from '../utils/previousChecks';
import {
  parseRrbAnswerKey,
  buildShiftKey,
} from '../utils/answerKeyParser';
import {
  CUTOFF_CATEGORIES,
  RRB_ZONES,
  PARAMEDICAL_POSTS,
  getParamedicalMinimumQualifying,
  evaluateCutoffStatus,
} from '../utils/cutoffCalculator';
import {
  RANK_EXAM_PRESETS,
  HORIZONTAL_RESERVATIONS,
  fetchShiftRankAndPrediction,
  fetchExamShiftsComparison,
  fetchShiftObjectionCounts,
  toggleQuestionObjectionFlag,
  buildRankCompareUrl,
  parseRankShareParams,
  computeCrowdTcsNormalization,
  computeMultiDimRankMatrix,
} from '../utils/shiftRankService';
import {
  RRB_PARAMEDICAL_LOGIN_URL,
  isDigialmLoginPortalUrl,
  isLikelyAnswerKeyUrl,
  normalizeAnswerKeyUrl,
  fetchAnswerKeyHtmlFromUrl,
  prefetchAnswerKeyHtml,
  loadAnswerKeyHistory,
  saveAnswerKeyHistoryEntry,
  loadFullHistorySheet,
  DIGIALM_BOOKMARKLET_CODE,
} from '../utils/answerKeyUrlFetcher';
import {
  computeWalletCheckoutQuote,
  getEffectiveWalletBalance,
} from '../utils/studyWallet';
import { trackEvent } from '../utils/googleServices';
import { lazyWithRetry } from '../utils/chunkRecovery';

const AnswerKeyVisualAnalytics = lazyWithRetry(() => import('./AnswerKeyVisualAnalytics'), lazy);
const AnswerKeyFunnel = lazyWithRetry(() => import('./AnswerKeyFunnel'), lazy);
const AnswerKeyDistribution = lazyWithRetry(() => import('./AnswerKeyDistribution'), lazy);
const MeritChanceMeter = lazyWithRetry(() => import('./answerKey/MeritChanceMeter'), lazy);
const WhereMarksWent = lazyWithRetry(() => import('./answerKey/WhereMarksWent'), lazy);
const WhatIfSimulator = lazyWithRetry(() => import('./answerKey/WhatIfSimulator'), lazy);
const ObjectionHelper = lazyWithRetry(() => import('./answerKey/ObjectionHelper'), lazy);
const NextStepPlan = lazyWithRetry(() => import('./answerKey/NextStepPlan'), lazy);
const ShareResultCard = lazyWithRetry(() => import('./answerKey/ShareResultCard'), lazy);
const CompareChecks = lazyWithRetry(() => import('./answerKey/CompareChecks'), lazy);
const RankHistoryGraph = lazyWithRetry(() => import('./answerKey/RankHistoryGraph'), lazy);
const CategoryCutoffTable = lazyWithRetry(() => import('./answerKey/CategoryCutoffTable'), lazy);
const ChallengeFriendCard = lazyWithRetry(() => import('./answerKey/ChallengeFriendCard'), lazy);

function appendRankSnapshot(check, { rank, rankTotal, normalised } = {}, now = Date.now()) {
  const history = Array.isArray(check?.history) ? check.history : [];
  if (!rank) return history;
  const last = history[history.length - 1];
  if (last && last.rank === rank && last.rankTotal === rankTotal) return history;
  return [...history, { ts: now, rank, rankTotal: rankTotal ?? null, normalised: normalised ?? null }].slice(-30);
}

const ZONES_LIST = RRB_ZONES.filter((z) => z.code !== 'ALL');
const isValidZone = (code) => ZONES_LIST.some((z) => z.code === code);

const OPTION_LABELS = { 1: 'A / 1', 2: 'B / 2', 3: 'C / 3', 4: 'D / 4' };

const MARKING_PRESETS = {
  rrb_standard: { id: 'rrb_standard', label: '+1 / -1/3', pos: 1, neg: 1 / 3, ruleText: 'Official RRB +1 / -1/3 Rule' },
  quarter_neg: { id: 'quarter_neg', label: '+1 / -0.25', pos: 1, neg: 0.25, ruleText: 'Marking Rule: +1 / -0.25 Negative' },
  double_marks: { id: 'double_marks', label: '+2 / -0.50', pos: 2, neg: 0.5, ruleText: 'Marking Rule: +2 / -0.50 Negative' },
  no_negative: { id: 'no_negative', label: '+1 / 0', pos: 1, neg: 0, ruleText: 'Marking Rule: +1 / 0 (No Negative)' },
};

const ROUTE_TO_PRESET = {
  'tools/rrb-paramedical-answer-key-calculator': 'paramedical-2026',
  'tools/rrb-ntpc-answer-key-calculator': 'ntpc-grad-2025',
  'tools/rrb-alp-answer-key-calculator': 'alp-cbt1',
  'tools/rrb-group-d-answer-key-calculator': 'groupd-2025',
  'tools/rrb-technician-je-answer-key-calculator': 'tech3-2024',
};

// Route prefills the exam only; CBT stage is always chosen by the student.
const ROUTE_TO_EXAM = {
  'tools/rrb-paramedical-answer-key-calculator': 'paramedical',
  'tools/rrb-alp-answer-key-calculator': 'alp',
  'tools/rrb-group-d-answer-key-calculator': 'group-d',
};

const QUICK_EXAM_SWITCHER = [
  { route: 'tools/rrb-paramedical-answer-key-calculator', label: 'Paramedical 2026', preset: 'paramedical-2026', badge: 'OUT' },
  { route: 'tools/rrb-ntpc-answer-key-calculator', label: 'NTPC Grad / UG', preset: 'ntpc-grad-2025' },
  { route: 'tools/rrb-alp-answer-key-calculator', label: 'ALP CBT-1 / 2', preset: 'alp-cbt1' },
  { route: 'tools/rrb-group-d-answer-key-calculator', label: 'Group D L-1', preset: 'groupd-2025' },
  { route: 'tools/rrb-technician-je-answer-key-calculator', label: 'Tech Gr-III / JE', preset: 'tech3-2024' },
];

const CHECKER_FAQS = [
  {
    q: 'How do I check my answer key with the official link?',
    a: 'Open your official response sheet, copy the full link from the address bar, paste it above, select your category and zone, and tap Check. Your marks and rank appear in seconds.',
  },
  {
    q: 'What is the official Railway negative marking & bonus question formula?',
    a: 'All major RRB CBT stages (ALP CBT-1, ALP CBT-2 Part A + Part B, NTPC CBT-1/CBT-2, Technician Gr-I/III, Group D) award +1.00 mark per right answer and deduct -1/3 (-0.333) mark per incorrect answer. In ALP CBT-2, Part A (100 questions) makes the merit and Part B (75 trade questions) is qualifying only — 35% (26.25/75) for all categories; below that you are disqualified for the next stage despite your Part A score. Official dropped/bonus questions automatically credit full marks (+1).',
  },
  {
    q: 'How are my rank and normalised marks estimated?',
    a: 'Your marks are compared anonymously with other students from the same shift who checked here, and normalisation is estimated from shift difficulty. Rank and cutoff are estimates, not official RRB figures.',
  },
  {
    q: 'Is my Roll Number or personal details stored or leaked anywhere?',
    a: 'No! Candidate Name, Roll Number, and Exam Centre stay 100% private inside your own browser memory/localStorage and are NEVER uploaded to our servers. Only your anonymous shift score statistics are used for Live Shift Rank.',
  },
  {
    q: 'What if official RRB Digialm link already expired after 7 days?',
    a: 'If you saved your response sheet page (.html) before the window closed, switch to "Upload .HTML / Paste" above or restore from your "Recent Saved Checks" history, or use "Manual Score Rank Check" anytime.',
  },
  {
    q: 'How do I challenge a wrong official answer?',
    a: 'Open Review your questions in your result, filter by Wrong, copy the question ID, and use it with your proof on the official RRB objection portal.',
  },
];

export default function AnswerKeyCheckerPanel({
  onStartMock,
  onStartCustomQuiz = null,
  onNavigateRoute = null,
  user = null,
  profile = null,
  hasPassPro = false,
  onOpenAuth = null,
  onOpenPassPro = null,
  initialRouteKey = 'tools/rrb-answer-key-calculator',
  onResultChange = null,
  embeddedInPredictor = false,
}) {
  const [inputTab, setInputTab] = useState('url'); // 'url' | 'html' | 'manual'
  const [answerKeyUrl, setAnswerKeyUrl] = useState('');
  const [urlStatusMsg, setUrlStatusMsg] = useState('');
  const [fetchingUrl, setFetchingUrl] = useState(false);

  const [rawInput, setRawInput] = useState('');
  const [fileName, setFileName] = useState('');
  const [markingMode, setMarkingMode] = useState('rrb_standard'); // 'rrb_standard' | 'no_negative'
  const [countMarkedReview, setCountMarkedReview] = useState(true);
  const [countBonus, setCountBonus] = useState(true);

  const [result, setResult] = useState(null);
  const [parseError, setParseError] = useState('');
  const [isSampleDemo, setIsSampleDemo] = useState(false);

  // Rank & Normalization Profile Controls
  const [examPreset, setExamPreset] = useState(
    () => ROUTE_TO_PRESET[initialRouteKey] || 'ntpc-grad-2025'
  );
  // Board → Exam → CBT Stage: compulsory before any check.
  const [selBoard, setSelBoard] = useState('rrb');
  const [selExam, setSelExam] = useState(() => ROUTE_TO_EXAM[initialRouteKey] || '');
  const [selStage, setSelStage] = useState('');
  const [pendingMismatch, setPendingMismatch] = useState(null);
  const selectedStage = getStage(selBoard, selExam, selStage);
  const selectionComplete = Boolean(selBoard && selExam && selStage && selectedStage);
  const applySelection = (board, examId, stageId) => {
    setSelBoard(board); setSelExam(examId); setSelStage(stageId);
    const st = getStage(board, examId, stageId);
    if (st) { setExamPreset(st.preset); setMarkingMode('rrb_standard'); }
    setPendingMismatch(null);
  };
  const applyPresetSelection = (preset) => {
    const sel = selectionFromPreset(preset);
    if (sel && sel.board === 'rrb') applySelection(sel.board, sel.examId, sel.stageId);
    else if (preset) setExamPreset(preset);
  };
  const handleBoardChange = (board) => {
    const routes = {
      ssc: 'tools/ssc-gd-answer-key-calculator',
      'up-police': 'tools/up-police-constable-answer-key-checker',
      ctet: 'tools/ctet-answer-key-checker',
      banking: 'tools/ibps-po-score-estimator',
      upsc: 'tools/upsc-prelims-answer-key-checker',
      state: 'tools/bihar-police-constable-answer-key-checker',
    };
    if (routes[board]) {
      try { sessionStorage.setItem('railwayprep_checker_open', 'check'); } catch { /* ignore */ }
      if (onNavigateRoute) onNavigateRoute(routes[board]);
      else window.location.href = `/${routes[board]}`;
      return;
    }
    applySelection(board, '', '');
  };
  const [manualShiftLabel, setManualShiftLabel] = useState('16 Mar 2026 Shift 1');
  const [manualScoreInput, setManualScoreInput] = useState('68.67');
  const [category, setCategory] = useState(() => { try { return localStorage.getItem('railwayprep_ak_category') || 'UR'; } catch { return 'UR'; } });
  const [reservation, setReservation] = useState('none');
  const [zoneCode, setZoneCode] = useState(() => { try { const z = localStorage.getItem('railwayprep_ak_zone'); return isValidZone(z) ? z : ''; } catch { return ''; } });
  const [paramedicalPostId, setParamedicalPostId] = useState('all');
  const difficultyId = 'auto'; // shift difficulty is estimated from student data, never asked
  const [copiedTelegramInvite, setCopiedTelegramInvite] = useState(false);

  // Telemetry + Addon Panels
  const [rankReport, setRankReport] = useState(null);
  const [rankLoading, setRankLoading] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);
  const [copiedCheckerUrl, setCopiedCheckerUrl] = useState(false);
  const [copiedQid, setCopiedQid] = useState(null);
  const [downloadingPng, setDownloadingPng] = useState(false);
  const [includeNameOnPng, setIncludeNameOnPng] = useState(true);
  const [pngTheme, setPngTheme] = useState('dark'); // 'dark' | 'light'
  const [includeQrOnPng, setIncludeQrOnPng] = useState(true);
  const [pngPreviewAsset, setPngPreviewAsset] = useState(null);
  const [launchingDrill, setLaunchingDrill] = useState(false);
  const [showAllZones, setShowAllZones] = useState(false);
  const [qFilter, setQFilter] = useState('wrong'); // 'wrong' | 'bonus' | 'unattempted' | 'all'
  const [rankTabMode, setRankTabMode] = useState('both'); // 'both' | 'raw' | 'normalized'
  const [qSearch, setQSearch] = useState('');
  const [openFaqIdx, setOpenFaqIdx] = useState(0);
  const [resultTab, setResultTab] = useState('overview');
  const [qGridSliderOpen, setQGridSliderOpen] = useState(false);
  // Start directly on the interactive Option 1 Check Cockpit so users can
  // paste Digialm URLs / upload HTML immediately without extra tile clicks.
  const [activeService, setActiveService] = useState('check');
  const [pendingScroll, setPendingScroll] = useState(null);
  const [savedHistory, setSavedHistory] = useState(() => loadAnswerKeyHistory());
  const [previousChecks, setPreviousChecks] = useState(() => loadPreviousChecks('rrb'));
  const [busyRecheckId, setBusyRecheckId] = useState(null);
  const currentCheckRef = useRef(null); // { id, link } of the check on screen
  const [currentCheckId, setCurrentCheckId] = useState(null); // state mirror of currentCheckRef.id for rendering
  const [mistakeSaveFeedback, setMistakeSaveFeedback] = useState(null);
  const [expandedQKey, setExpandedQKey] = useState(null);
  const [objectionDraftKey, setObjectionDraftKey] = useState(null);
  const [copiedObjDraft, setCopiedObjDraft] = useState(null);
  const [friendBenchmark, setFriendBenchmark] = useState(null);

  // One-time migration: older saved checks become previous-check cards.
  useEffect(() => {
    if (previousChecks.length > 0) return;
    const legacy = loadAnswerKeyHistory();
    if (!legacy.length) return;
    let list = [];
    legacy.slice().reverse().forEach((h) => {
      list = savePreviousCheck({
        board: 'rrb',
        id: previousCheckId({ candidateName: h.candidateName || '', shiftKey: h.shiftKey || '', examPreset: h.examPreset || '' }),
        candidateName: h.candidateName || '',
        examTitle: h.examTitle || '',
        examPreset: h.examPreset || '',
        shiftKey: h.shiftKey || '',
        shiftLabel: [h.shiftDate, h.shiftTime].filter(Boolean).join(' · '),
        category: h.category || category,
        zoneCode: isValidZone(h.zoneCode) ? h.zoneCode : zoneCode,
        score: h.meritSummary?.rawScore ?? h.rawScore ?? null,
        maxMarks: h.meritSummary?.maxMarks ?? h.maxMarks ?? h.totalQuestions ?? null,
        normalised: null, rank: null, rankTotal: null, link: '',
        checkedAt: h.savedAt || Date.now(),
      });
    });
    if (list.length) setPreviousChecks(list);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem('railwayprep_ak_category', category);
      if (isValidZone(zoneCode)) localStorage.setItem('railwayprep_ak_zone', zoneCode);
      else localStorage.removeItem('railwayprep_ak_zone');
    } catch { /* private mode */ }
  }, [category, zoneCode]);

  useEffect(() => {
    if (!result || typeof onResultChange !== 'function') return;
    onResultChange({
      examPreset: result.examPreset || examPreset,
      marks: result.meritSummary?.rawScore ?? result.rawScore ?? null,
      zoneCode,
      category,
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [result, zoneCode, category]);
  const [shiftComparison, setShiftComparison] = useState(null);
  const [objectionData, setObjectionData] = useState({ counts: {}, userFlagged: [], isLive: false });
  const [showBookmarklet, setShowBookmarklet] = useState(false);
  const [copiedBookmarklet, setCopiedBookmarklet] = useState(false);

  const fileRef = useRef(null);

  useEffect(() => {
    if (ROUTE_TO_PRESET[initialRouteKey]) {
      setExamPreset(ROUTE_TO_PRESET[initialRouteKey]);
      setSelBoard('rrb');
      setSelExam(ROUTE_TO_EXAM[initialRouteKey] || '');
      setSelStage('');
    }
  }, [initialRouteKey]);

  // Hydrate shared friend rank URLs, ?url= Digialm links, OR homepage quick-check URL
  useEffect(() => {
    if (typeof window === 'undefined') return;
    let prefillUrl = '';
    try {
      prefillUrl = sessionStorage.getItem('rp_prefill_answer_key_url') || '';
      if (prefillUrl) sessionStorage.removeItem('rp_prefill_answer_key_url');
    } catch { /* ignore */ }
    const sp = new URLSearchParams(window.location.search || '');
    const directKeyUrl = sp.get('url') || prefillUrl;
    if (directKeyUrl && isLikelyAnswerKeyUrl(directKeyUrl)) {
      const cdn = normalizeAnswerKeyUrl(directKeyUrl);
      setAnswerKeyUrl(cdn);
      setInputTab('url');
      setActiveService('check');
      prefetchAnswerKeyHtml(cdn);
      return;
    }
    if (prefillUrl) {
      setAnswerKeyUrl(prefillUrl);
      setInputTab('url');
      setActiveService('check');
      return;
    }
    const shared = parseRankShareParams(window.location.search);
    if (!shared) return;
    if (shared.exam) applyPresetSelection(shared.exam);
    if (shared.label) setManualShiftLabel(shared.label);
    if (shared.friendScore !== null) {
      setFriendBenchmark({
        score: shared.friendScore,
        acc: shared.friendAcc,
        rank: shared.friendRank ?? null,
        maxMarks: shared.friendMax ?? null,
        label: shared.label || 'Friend Shift Score',
      });
    }
    setInputTab('url');
    setActiveService('check');
  }, []);

  const getParserOptions = (
    mode = markingMode,
    mr = countMarkedReview,
    bonus = countBonus
  ) => {
    const preset = MARKING_PRESETS[mode] || MARKING_PRESETS.rrb_standard;
    let sourceOrigin = 'https://cdn.digialm.com';
    try {
      if (answerKeyUrl) {
        sourceOrigin = new URL(normalizeAnswerKeyUrl(answerKeyUrl)).origin;
      }
    } catch {
      // Fallback to official Digialm CDN origin
    }
    return {
      positivePerCorrect: preset.pos,
      negativePerWrong: preset.neg,
      countMarkedReviewAsAttempted: mr,
      countBonus: bonus,
      sourceOrigin,
    };
  };

  const activePresetObj =
    RANK_EXAM_PRESETS.find((p) => p.id === examPreset) || RANK_EXAM_PRESETS[0];

  const [detectedFromSheet, setDetectedFromSheet] = useState('');
  const applyParsedResult = (parsedIn, sampleFlag = false, sourceKind = 'html', link = '', presetOverride = '') => {
    // Data is always tagged with the student-selected exam+stage preset,
    // never the sheet-inferred one, so rank pools never mix.
    const parsed = { ...parsedIn, examPreset: presetOverride || selectedStage?.preset || parsedIn.examPreset || examPreset };
    setIsSampleDemo(sampleFlag);
    setExamPreset(parsed.examPreset);
    // Official sheets normally have no category/zone rows; when a variant
    // does, prefill (student can correct with one tap). Otherwise the
    // remembered one-time selection stands.
    const detected = [];
    if (parsed.detectedCategory) { setCategory(parsed.detectedCategory); detected.push(`Category ${parsed.detectedCategory}`); }
    if (parsed.detectedZoneCode && isValidZone(parsed.detectedZoneCode)) {
      setZoneCode(parsed.detectedZoneCode);
      detected.push(`Zone ${RRB_ZONES.find((z) => z.code === parsed.detectedZoneCode)?.name || parsed.detectedZoneCode}`);
    }
    setDetectedFromSheet(detected.join(' · '));
    setResult(parsed);
    if (!sampleFlag && parsed.format === 'digialm_html') {
      const effCategory = parsed.detectedCategory || category;
      const effZone = (parsed.detectedZoneCode && isValidZone(parsed.detectedZoneCode)) ? parsed.detectedZoneCode : zoneCode;
      const checkId = previousCheckId({
        link, candidateName: parsed.candidateName || '', shiftKey: parsed.shiftKey || '',
        examPreset: parsed.examPreset || examPreset,
      });
      currentCheckRef.current = { id: checkId, link };
      setCurrentCheckId(checkId);
      const updatedHist = saveAnswerKeyHistoryEntry(parsed, checkId);
      setSavedHistory(updatedHist);
      setPreviousChecks(savePreviousCheck({
        board: 'rrb',
        id: checkId,
        candidateName: parsed.candidateName || '',
        examTitle: parsed.examTitle || '',
        examPreset: parsed.examPreset || examPreset,
        shiftKey: parsed.shiftKey || '',
        shiftLabel: [parsed.shiftDate, parsed.shiftTime].filter(Boolean).join(' · '),
        category: effCategory,
        zoneCode: effZone || '',
        score: parsed.meritSummary?.rawScore ?? parsed.rawScore ?? null,
        maxMarks: parsed.meritSummary?.maxMarks ?? parsed.maxMarks ?? parsed.totalQuestions ?? null,
        normalised: null,
        rank: null,
        rankTotal: null,
        link,
        checkedAt: Date.now(),
      }));
    } else {
      currentCheckRef.current = null;
      setCurrentCheckId(null);
    }
    trackEvent('answer_key_check', { exam_preset: parsed.examPreset || examPreset, source_kind: sourceKind });
    trackEvent('answer_key_parsed', {
      source_kind: sourceKind,
      format: parsed.format,
      total_questions: parsed.totalQuestions,
      raw_score: parsed.rawScore,
      accuracy: parsed.accuracy,
    });
  };

  const evaluateHtmlInput = (
    text,
    mode = markingMode,
    sourceKind = 'manual',
    mr = countMarkedReview,
    bonus = countBonus,
    link = '',
    opts = {}
  ) => {
    setParseError('');
    if (!selectionComplete && !opts.presetOverride && sourceKind !== 'sample_demo' && sourceKind !== 'rule_toggle') {
      setParseError('Please select Board, Exam and CBT Stage first. Your score, rank and cutoff will be calculated using the rules for that exam and stage.');
      setActiveService('check');
      return;
    }
    const trimmed = String(text || '').trim();
    if (!trimmed) {
      setResult(null);
      setParseError('Please upload the saved answer key .html file or paste the response sheet text first.');
      return;
    }
    const parsed = parseRrbAnswerKey(trimmed, getParserOptions(mode, mr, bonus));
    if (!parsed || parsed.totalQuestions === 0) {
      setResult(null);
      setParseError(
        'No Digialm answer key pattern (Question ID / Chosen Option / rightAns) was found in this input. Paste the direct URL, choose the .html file saved from Chrome, or try the sample shift.'
      );
      return;
    }
    // Sheet exam/stage vs student selection: warn and confirm on mismatch.
    if (!opts.confirmMismatch && sourceKind !== 'sample_demo' && sourceKind !== 'rule_toggle') {
      const detected = detectSelectionFromTitle(parsed.examTitle);
      const countMismatch = selectedStage && parsed.totalQuestions !== selectedStage.totalQuestions;
      if ((detected && detected.stage.preset !== selectedStage?.preset) || countMismatch) {
        setPendingMismatch({
          text: trimmed, mode, sourceKind, mr, bonus, link,
          sheetTitle: parsed.examTitle || '',
          sheetQuestions: parsed.totalQuestions,
          detected,
        });
        setActiveService('check');
        return;
      }
    }
    setPendingMismatch(null);
    applyParsedResult(parsed, sourceKind === 'sample_demo', sourceKind, link, opts.presetOverride || '');
  };

  const handleUrlChange = (val) => {
    const rewritten = normalizeAnswerKeyUrl(val);
    setAnswerKeyUrl(rewritten);
    setParseError('');
    if (isDigialmLoginPortalUrl(rewritten)) {
      setUrlStatusMsg(
        'This is the official login URL. Log in on Digialm, open Candidate Response, then paste the response sheet page URL here.'
      );
      return;
    }
    setUrlStatusMsg('');
    if (isLikelyAnswerKeyUrl(rewritten)) {
      prefetchAnswerKeyHtml(rewritten);
    }
  };

  const handlePasteUrlFromClipboard = async () => {
    setParseError('');
    try {
      const clip = (await navigator.clipboard.readText()).trim();
      if (!clip) {
        setParseError('Your clipboard is empty. Copy the Digialm answer key URL from your browser first.');
        return;
      }
      const rewritten = normalizeAnswerKeyUrl(clip);
      setAnswerKeyUrl(rewritten);
      if (isDigialmLoginPortalUrl(rewritten)) {
        setParseError(
          'You pasted the Digialm login portal link. Log in using Step 1 above, open Candidate Response, then copy that page URL and paste it here (or save the page as .HTML and upload it).'
        );
        return;
      }
      if (isLikelyAnswerKeyUrl(rewritten)) {
        if (!selectionComplete) {
          setParseError('Link received. Please select Board, Exam and CBT Stage first, then tap Check.');
          return;
        }
        setUrlStatusMsg('Link pasted. Checking your score and rank...');
        handleFetchAndCalculateUrl(rewritten);
      }
    } catch {
      setParseError('Clipboard permission was not granted. Please paste directly in the link box (Ctrl+V or long-press Paste).');
    }
  };

  const handleFetchAndCalculateUrl = async (urlOverride, fetchOpts = {}) => {
    setParseError('');
    if (!selectionComplete && !fetchOpts.presetOverride) {
      setParseError('Please select Board, Exam and CBT Stage first. Your score, rank and cutoff will be calculated using the rules for that exam and stage.');
      setActiveService('check');
      return;
    }
    const norm = normalizeAnswerKeyUrl(urlOverride || answerKeyUrl);
    setAnswerKeyUrl(norm);
    if (isDigialmLoginPortalUrl(norm)) {
      setParseError(
        'This is the login portal URL (login.html), not your personal response sheet. Log in on Digialm, open the Candidate Response tab, then copy that page URL and paste it here (or save it as .HTML and upload).'
      );
      return;
    }
    if (!isLikelyAnswerKeyUrl(norm)) {
      setParseError(
        'Please paste the official https://cdn.digialm.com/... or https://rrb.digialm.com/... answer key URL, or upload the .HTML file.'
      );
      return;
    }
    setFetchingUrl(true);
    setUrlStatusMsg('Connecting to cdn.digialm.com via Mumbai Proxy...');
    try {
      const { html } = await fetchAnswerKeyHtmlFromUrl(norm, (msg) => setUrlStatusMsg(msg));
      setRawInput(html);
      setFileName('Fetched via Official URL');
      setUrlStatusMsg('Fetched & parsed successfully!');
      evaluateHtmlInput(html, markingMode, 'url_proxy_fetch', countMarkedReview, countBonus, norm, fetchOpts.presetOverride ? { confirmMismatch: true, presetOverride: fetchOpts.presetOverride } : {});
    } catch (err) {
      setUrlStatusMsg('');
      const msg =
        err?.kind === 'login_portal'
          ? 'This link opens the login page. Log in in your browser, open the Candidate Response sheet, then paste that sheet URL or upload the .HTML file.'
          : err?.kind === 'broken'
          ? 'This answer key link is invalid or the official window has closed. If you saved the page, use Upload .HTML; otherwise check your rank with Manual Score Rank.'
          : 'The official answer key server is busy right now. Please retry after 10 seconds or check with Upload .HTML.';
      setParseError(msg);
    } finally {
      setFetchingUrl(false);
    }
  };

  const computeManualResult = () => {
    if (!selectionComplete) {
      setParseError('Please select Board, Exam and CBT Stage first. Your rank will be calculated within that exam and stage pool.');
      return;
    }
    const maxMarks = selectedStage.maxMarks || activePresetObj.maxMarks || 100;
    const parsedNum = Number.parseFloat(manualScoreInput);
    if (!Number.isFinite(parsedNum) || parsedNum < 0 || parsedNum > maxMarks) {
      setParseError(`Please enter a valid score between 0 and ${maxMarks}.`);
      return;
    }
    setParseError('');
    setIsSampleDemo(false);
    currentCheckRef.current = null;
    setCurrentCheckId(null);
    const label = String(manualShiftLabel || '').trim() || 'Official Shift 1';
    const shiftKey = buildShiftKey(`${activePresetObj.exam} ${label}`);
    setResult({
      format: 'manual_score',
      rollNumber: '',
      candidateName: '',
      venue: '',
      examTitle: `${activePresetObj.exam} • ${label}`,
      shiftDate: '',
      shiftTime: label,
      shiftKey,
      examPreset: activePresetObj.id,
      totalQuestions: maxMarks,
      attempted: null,
      unattempted: null,
      correct: null,
      wrong: null,
      bonus: 0,
      positiveMarks: Number(parsedNum.toFixed(2)),
      negativePenalty: 0,
      rawScore: Number(parsedNum.toFixed(2)),
      accuracy: Number(((parsedNum / maxMarks) * 100).toFixed(1)),
      weakestSection: 'General Awareness',
      sections: [],
      questions: [],
      warnings: [],
    });
    trackEvent('answer_key_check', { exam_preset: activePresetObj.id, source_kind: 'manual' });
    trackEvent('answer_key_manual_rank', {
      exam_preset: activePresetObj.id,
      raw_score: Number(parsedNum.toFixed(2)),
    });
  };

  const activeMeritScore = result?.meritSummary?.rawScore ?? result?.rawScore ?? 0;
  const activeMeritMax = result?.meritSummary?.maxMarks ?? result?.maxMarks ?? result?.totalQuestions ?? activePresetObj.maxMarks;

  const activeExamPreset = result?.examPreset || examPreset;
  const isParamedicalView =
    initialRouteKey === 'tools/rrb-paramedical-answer-key-calculator' || activeExamPreset === 'paramedical-2026';

  // Refresh Rank, Horizontal Cutoff & 21 RRB Benchmarks cleanly on parameter change
  useEffect(() => {
    if (!result) {
      setRankReport(null);
      return undefined;
    }
    let alive = true;
    setRankLoading(true);
    fetchShiftRankAndPrediction({
      shiftKey: result.shiftKey || buildShiftKey(result.examTitle),
      examTitle: result.examTitle,
      examPreset: result.examPreset || examPreset,
      category,
      reservation,
      zoneCode: zoneCode || 'ALL',
      postId: (result.examPreset || examPreset) === 'paramedical-2026' ? paramedicalPostId : 'all',
      rawScore: activeMeritScore,
      maxMarks: activeMeritMax || activePresetObj.maxMarks,
      accuracy: result.meritSummary?.accuracy ?? result.accuracy,
      isSampleDemo,
      difficultyId,
      questionStatsResult: result,
      shiftLabel: [result.examTitle, result.shiftLabel].filter(Boolean).join(' · '),
      poolEligible: !result.meritSummary || result.meritSummary.qualifyingPassed !== false,
      qualifyingSummary: result.meritSummary || null,
    })
      .then((rep) => {
        if (alive) setRankReport(rep);
      })
      .finally(() => {
        if (alive) setRankLoading(false);
      });
    return () => {
      alive = false;
    };
  }, [result, examPreset, category, reservation, zoneCode, paramedicalPostId, difficultyId, isSampleDemo, activePresetObj.maxMarks, activeMeritScore, activeMeritMax]);

  // Load Exam Multi-Shift Difficulty Leaderboard + Crowd Objection Consensus Counts
  useEffect(() => {
    let alive = true;
    const presetKey = result?.examPreset || examPreset;
    fetchExamShiftsComparison(presetKey).then((cmp) => {
      if (alive) setShiftComparison(cmp);
    });
    return () => {
      alive = false;
    };
  }, [result?.examPreset, examPreset]);

  useEffect(() => {
    if (!result?.shiftKey) {
      setObjectionData({ counts: {}, userFlagged: [], isLive: false });
      return undefined;
    }
    let alive = true;
    fetchShiftObjectionCounts(result.shiftKey).then((objRes) => {
      if (alive && objRes) setObjectionData(objRes);
    });
    return () => {
      alive = false;
    };
  }, [result?.shiftKey]);

  const liveNormEst = useMemo(() => {
    if (!result) return null;
    return computeCrowdTcsNormalization({
      rawScore: activeMeritScore,
      maxMarks: activeMeritMax || activePresetObj.maxMarks,
      difficultyId,
      shiftStats: rankReport?.shiftStats || null,
      examShifts: shiftComparison,
    });
  }, [result, activeMeritScore, activeMeritMax, activePresetObj.maxMarks, difficultyId, rankReport?.shiftStats, shiftComparison]);

  // Keep the saved previous-check snapshot fresh (normalised + rank) so the
  // card always shows the last known figures without refilling anything.
  useEffect(() => {
    const cur = currentCheckRef.current;
    if (!cur?.id || !result || isSampleDemo) return;
    const normalised = liveNormEst?.normalizedScore ?? rankReport?.normEst?.normalizedScore ?? null;
    const rank = rankReport?.shiftStats?.overall_rank ?? null;
    if (normalised == null && rank == null) return;
    setPreviousChecks((prev) => {
      const existing = prev.find((x) => x.id === cur.id);
      if (!existing) return prev;
      const rankTotal = rankReport?.shiftStats?.total_in_shift ?? existing.rankTotal ?? null;
      if (existing.normalised === normalised && existing.rank === rank && existing.rankTotal === rankTotal && existing.category === category && existing.zoneCode === zoneCode) return prev;
      return updatePreviousCheck(cur.id, {
        normalised, rank, rankTotal, category, zoneCode,
        // Accumulate rank history (deduped + capped in appendRankSnapshot)
        // so RankHistoryGraph can show how the live rank moves over time.
        history: appendRankSnapshot(existing, { rank, rankTotal, normalised }),
      }, 'rrb');
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [liveNormEst?.normalizedScore, rankReport, category, zoneCode, result, isSampleDemo]);

  const liveNormCutoffEval = useMemo(() => {
    if (!rankReport?.hasZoneCutoff || rankReport.threshold == null) return null;
    if (!liveNormEst) return rankReport?.normCutoffEval || null;
    return evaluateCutoffStatus(
      liveNormEst.normalizedScore,
      rankReport.threshold,
      activeMeritMax || activePresetObj.maxMarks
    );
  }, [rankReport, liveNormEst, activeMeritMax, activePresetObj.maxMarks]);

  const rankMatrix = useMemo(() => {
    if (!result || (!rankReport?.shiftStats?.total_in_shift && !rankReport?.multidimStats?.exam_total)) return null;
    const normScore = liveNormEst?.normalizedScore ?? rankReport?.normEst?.normalizedScore ?? activeMeritScore;
    const zoneObj = RRB_ZONES.find((z) => z.code === zoneCode);
    return computeMultiDimRankMatrix({
      rawScore: activeMeritScore,
      normScore,
      maxMarks: activeMeritMax || activePresetObj.maxMarks,
      category,
      zoneCode,
      zoneName: zoneObj?.name || zoneCode,
      shiftStats: rankReport.shiftStats,
      examShifts: shiftComparison,
      multidimStats: rankReport.multidimStats || null,
    });
  }, [result, rankReport, liveNormEst, activeMeritScore, activeMeritMax, activePresetObj.maxMarks, category, zoneCode, shiftComparison]);

  useEffect(() => {
    setPngPreviewAsset(null);
  }, [result]);

  useEffect(() => {
    if (!pngPreviewAsset || !result) return undefined;
    let alive = true;
    buildScorecardAsset()
      .then((asset) => {
        if (alive) setPngPreviewAsset(asset);
      })
      .catch(() => {});
    return () => {
      alive = false;
    };
  }, [includeNameOnPng, pngTheme, includeQrOnPng, category, zoneCode, reservation, difficultyId, liveNormEst?.normalizedScore, rankReport?.normEst?.normalizedScore, rankReport?.shiftStats?.overall_rank]);

  const handleFileUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 15 * 1024 * 1024) {
      setParseError('The file must be smaller than 15 MB.');
      return;
    }
    setFileName(file.name);
    const reader = new FileReader();
    reader.onload = () => {
      const content = String(reader.result || '');
      setRawInput(content);
      evaluateHtmlInput(content, markingMode, 'file_upload');
    };
    reader.readAsText(file);
  };

  const handleRuleChange = (nextMode, nextMr, nextBonus) => {
    setMarkingMode(nextMode);
    setCountMarkedReview(nextMr);
    setCountBonus(nextBonus);
    if (rawInput.trim() && result?.format !== 'manual_score') {
      evaluateHtmlInput(rawInput, nextMode, isSampleDemo ? 'sample_demo' : 'rule_toggle', nextMr, nextBonus);
    }
  };

  const handleLoadSample = async () => {
    setInputTab('html');
    const { SAMPLE_PARAMEDICAL_RESPONSE_HTML, SAMPLE_RRB_RESPONSE_HTML } = await import(
      '../utils/answerKeySamples'
    );
    if (isParamedicalView) {
      applySelection('rrb', 'paramedical', 'cbt');
      setFileName('RRB_Paramedical_2026_Sample_Sheet.html');
      setRawInput(SAMPLE_PARAMEDICAL_RESPONSE_HTML);
      evaluateHtmlInput(SAMPLE_PARAMEDICAL_RESPONSE_HTML, markingMode, 'sample_demo', countMarkedReview, countBonus, '', { presetOverride: 'paramedical-2026' });
      return;
    }
    applySelection('rrb', 'alp', 'cbt1');
    setFileName('RRB_ALP_Sample_Response_Sheet.html');
    setRawInput(SAMPLE_RRB_RESPONSE_HTML);
    evaluateHtmlInput(SAMPLE_RRB_RESPONSE_HTML, markingMode, 'sample_demo', countMarkedReview, countBonus, '', { presetOverride: 'alp-cbt1' });
  };

  const handleRestoreHistory = async (histItem) => {
    setParseError('');
    setIsSampleDemo(false);
    currentCheckRef.current = null;
    setCurrentCheckId(null);
    if (histItem.examPreset) applyPresetSelection(histItem.examPreset);
    setResult(histItem);
    if ((!histItem.questions || !histItem.questions.length) && histItem.hasIndexedQuestions) {
      const fullSheet = await loadFullHistorySheet(histItem.shiftKey);
      if (fullSheet?.questions?.length) {
        setResult(fullSheet);
      }
    }
  };

  // One-tap recheck of a saved student: saved link + category/zone prefilled,
  // fresh rank/normalised against the latest student data. Nothing to refill.
  const handleRecheckPrevious = async (check) => {
    setActiveService('check');
    setParseError('');
    setIsSampleDemo(false);
    if (check.examPreset) applyPresetSelection(check.examPreset);
    if (check.category) setCategory(check.category);
    if (check.zoneCode && isValidZone(check.zoneCode)) setZoneCode(check.zoneCode);
    setBusyRecheckId(check.id);
    try {
      if (check.link) {
        setInputTab('url');
        setAnswerKeyUrl(check.link);
        await handleFetchAndCalculateUrl(check.link, check.examPreset ? { presetOverride: check.examPreset } : {});
      } else {
        // Uploaded-sheet check: restore the saved sheet from this device.
        const fullSheet = await loadFullHistorySheet(check.id)
          || await loadFullHistorySheet(check.shiftKey);
        if (fullSheet?.questions?.length || fullSheet?.rawScore != null) {
          currentCheckRef.current = { id: check.id, link: '' };
          setCurrentCheckId(check.id);
          setResult(fullSheet);
          setPreviousChecks(savePreviousCheck({ ...check, board: 'rrb', checkedAt: Date.now() }));
        } else {
          setParseError('Saved sheet for this check is no longer on this device. Paste the answer key link once to check again.');
        }
      }
    } finally {
      setBusyRecheckId(null);
    }
    try { window.scrollTo({ top: 0, behavior: 'smooth' }); } catch { /* ignore */ }
  };

  const handleReset = () => {
    setRawInput('');
    setAnswerKeyUrl('');
    setUrlStatusMsg('');
    setFileName('');
    setResult(null);
    setRankReport(null);
    setIsSampleDemo(false);
    currentCheckRef.current = null;
    setCurrentCheckId(null);
    setParseError('');
    setResultTab('overview');
    setQGridSliderOpen(false);
    if (fileRef.current) fileRef.current.value = '';
  };

  const activeRouteSlug =
    initialRouteKey?.startsWith('tools/rrb-') && initialRouteKey.includes('answer-key')
      ? initialRouteKey
      : examPreset === 'paramedical-2026'
      ? 'tools/rrb-paramedical-answer-key-calculator'
      : 'tools/rrb-answer-key-calculator';
  const baseCheckerUrl = `https://railwayprep.com/${activeRouteSlug}`;
  const refSuffix = profile?.referral_code ? `?ref=${profile.referral_code}` : '';
  const directCheckerUrl = `${baseCheckerUrl}${refSuffix}`;

  const walletBalanceInr = getEffectiveWalletBalance(profile, user);
  const passProQuote = computeWalletCheckoutQuote({
    planKey: 'pass_pro_annual',
    basePrice: 99,
    walletBalance: user ? walletBalanceInr : 40,
    useWallet: true,
  });

  const shareUrl = result
    ? buildRankCompareUrl({
        examPreset: result.examPreset || examPreset,
        shiftKey: result.shiftKey,
        examTitle: result.shiftTime || result.examTitle,
        friendScore: activeMeritScore,
        friendAcc: result.meritSummary?.accuracy ?? result.accuracy,
        friendRank: rankReport?.shiftStats?.overall_rank ?? null,
        friendMax: activeMeritMax || null,
        routePath: `/${activeRouteSlug}`,
        refCode: profile?.referral_code || '',
      })
    : directCheckerUrl;

  const handleShareTelegramGroup = () => {
    const shareTarget = result ? shareUrl : directCheckerUrl;
    const scoreLine = result
      ? `Exam: ${result.examTitle}\nRaw Score: ${result.rawScore}/${result.totalQuestions} (${result.accuracy}% Acc)\n`
      : 'RRB Paramedical Categories Exam 2026 (CEN 05/2026) Answer Key Out!\n';
    const text = `${scoreLine}Check your marks, rank and expected cutoff free:`;
    trackEvent('tool_telegram_share', {
      tool_name: activeRouteSlug,
      has_result: Boolean(result),
    });
    window.open(
      `https://t.me/share/url?url=${encodeURIComponent(shareTarget)}&text=${encodeURIComponent(text)}`,
      '_blank',
      'noopener,noreferrer'
    );
  };

  const handleCopyCheckerUrl = async () => {
    try {
      await navigator.clipboard.writeText(directCheckerUrl);
      setCopiedCheckerUrl(true);
      setTimeout(() => setCopiedCheckerUrl(false), 2200);
    } catch {
      // Ignore clipboard failures
    }
  };

  const handleShareWhatsApp = () => {
    if (!result) return;
    trackEvent('tool_whatsapp_share', {
      tool_name: 'answer-key-rank-pro',
      raw_score: result.rawScore,
    });
    const normScore = rankReport?.normEst?.normalizedScore ?? result.rawScore;
    const rankStr =
      rankReport?.shiftStats?.overall_rank && rankReport?.shiftStats?.total_in_shift > 0
        ? `🏆 Shift Rank: *#${rankReport.shiftStats.overall_rank} / ${rankReport.shiftStats.total_in_shift}* (${rankReport.shiftStats.percentile}%ile)\n`
        : '';
    const verdictStr = !zoneCode
      ? `📍 Select your RRB zone for the zone cutoff estimate (cutoff is zone-wise)`
      : rankReport?.normCutoffEval?.status === 'safe'
        ? `✅ Above expected ${category} zone cutoff estimate`
        : rankReport?.normCutoffEval?.status === 'borderline'
        ? `⚡ Borderline vs expected ${category} zone cutoff estimate`
        : `📊 Below expected ${category} zone cutoff estimate`;

    const text = `🎯 *RRB Shift Rank & Normalized Score (RailwayPrep PRO)*\nExam: ${result.examTitle}\nRaw Score: *${result.rawScore}* / ${result.totalQuestions} (Norm Est: *${normScore}*)\n${rankStr}${verdictStr}\n\nCheck your rank and percentile for this shift with your answer key link or score:\n${shareUrl}`;
    window.open(`https://api.whatsapp.com/send?text=${encodeURIComponent(text)}`, '_blank', 'noopener,noreferrer');
  };

  const handleCopyShareLink = async () => {
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 2200);
    } catch {
      // Ignore clipboard failures
    }
  };

  const buildScorecardAsset = async () => {
    const normScore = liveNormEst?.normalizedScore ?? rankReport?.normEst?.normalizedScore ?? result.rawScore;
    const normBoost = liveNormEst?.boost ?? rankReport?.normEst?.boost ?? null;
    const pct = rankReport?.shiftStats?.percentile;
    const rankLbl =
      rankReport?.shiftStats?.overall_rank && rankReport?.shiftStats?.total_in_shift > 0
        ? `#${rankReport.shiftStats.overall_rank} / ${rankReport.shiftStats.total_in_shift}`
        : 'Fresh Shift';
    const cutoffEvalObj = zoneCode ? (liveNormCutoffEval || rankReport?.normCutoffEval) : null;
    const cStatus = cutoffEvalObj?.status || 'borderline';
    const deltaVal = cutoffEvalObj?.delta;
    const deltaStr = Number.isFinite(Number(deltaVal))
      ? Number(deltaVal) >= 0
        ? `+${deltaVal}`
        : `${deltaVal}`
      : '';
    const cText = !zoneCode
      ? `Norm ${normScore} (select zone for cutoff)`
      : cStatus === 'safe'
        ? `Norm ${normScore} (Safe ${deltaStr})`
        : cStatus === 'borderline'
        ? `Norm ${normScore} (Borderline ${deltaStr})`
        : `Norm ${normScore} (Target ${rankReport?.threshold ?? '-'})`;

    const rawRoll = String(result.rollNumber || '').trim();
    const maskedRoll =
      includeNameOnPng && rawRoll.length >= 4
        ? `${'•'.repeat(Math.max(4, rawRoll.length - 4))}${rawRoll.slice(-4)}`
        : '';
    const shiftMetaLine = [
      result.shiftDate,
      includeNameOnPng ? result.venue : '',
    ]
      .filter(Boolean)
      .join(' • ');
    const markingLabel = (MARKING_PRESETS[markingMode] || MARKING_PRESETS.rrb_standard).ruleText;
    const qualifyingNote = result.meritSummary
      ? `Part B Qualifying: ${result.meritSummary.qualifyingScore}/${result.meritSummary.qualifyingMaxMarks} (${result.meritSummary.qualifyingPct}% • ${result.meritSummary.qualifyingPassed ? 'PASS' : 'FAIL'})`
      : '';

    const { generateScoreCardImage } = await import('../utils/scoreCardGenerator');
    const asset = await generateScoreCardImage({
      testTitle: result.examTitle,
      score: activeMeritScore,
      maxMarks: activeMeritMax,
      accuracy: result.meritSummary?.accuracy ?? result.accuracy,
      correctCount: result.meritSummary?.correct ?? result.correct ?? '—',
      wrongCount: result.meritSummary?.wrong ?? result.wrong ?? '—',
      skippedCount: result.meritSummary?.unattempted ?? result.unattempted ?? null,
      timeTakenText: result.shiftTime || result.shiftDate || 'Official Shift',
      percentile: pct,
      rankLabel: rankLbl,
      cutoffBadge: zoneCode ? `${category} • RRB ${zoneCode} zone cutoff (est.)` : `${category} • Zone not selected`,
      cutoffText: cText,
      cutoffStatus: cStatus,
      studentName: includeNameOnPng
        ? result.candidateName || 'Railway Aspirant'
        : 'RRB Aspirant',
      maskedRoll,
      inviteUrl: directCheckerUrl,
      isAnswerKey: true,
      shiftMetaLine,
      normalizedScore: normScore,
      normBoost,
      sections: result.sections || [],
      markingLabel,
      cardTheme: pngTheme,
      includeQr: includeQrOnPng,
      qualifyingNote,
    });
    return {
      ...asset,
      downloadName: `RailwayPrep_${(result.shiftKey || 'ScoreCard').slice(0, 32)}_${asset.fileName}`,
    };
  };

  const handleDownloadScorecardPng = async (previewOnly = false) => {
    if (!result || downloadingPng) return;
    setDownloadingPng(true);
    try {
      const asset = await buildScorecardAsset();
      setPngPreviewAsset(asset);
      if (!previewOnly) {
        const a = document.createElement('a');
        a.href = asset.dataUrl;
        a.download = asset.downloadName;
        document.body.appendChild(a);
        a.click();
        a.remove();
        trackEvent('answer_key_scorecard_png', { exam_preset: result.examPreset || examPreset });
      }
    } catch {
      // Ignore canvas blob failure silently
    } finally {
      setDownloadingPng(false);
    }
  };

  const handleNativeSharePng = async () => {
    if (!pngPreviewAsset?.blob || !result) return;
    const shareText = `🎯 My ${result.examTitle} Score: ${result.rawScore}/${result.totalQuestions} (${result.accuracy}% Accuracy)\n\nCheck your own RRB Answer Key & Shift Rank free:\n${directCheckerUrl}`;
    try {
      const file = new File([pngPreviewAsset.blob], pngPreviewAsset.downloadName || 'RailwayPrep_ScoreCard.png', {
        type: 'image/png',
      });
      if (navigator.canShare && navigator.canShare({ files: [file] })) {
        await navigator.share({
          title: `RailwayPrep Scorecard: ${result.rawScore}/${result.totalQuestions}`,
          text: shareText,
          files: [file],
        });
        return;
      }
    } catch {
      // Fallback to WhatsApp URL share below
    }
    handleShareWhatsApp();
  };

  const handleLaunchOwnWrongCbt = async () => {
    if (!result || !onStartCustomQuiz) return;
    const { buildAnswerKeyPracticeQuiz } = await import('../utils/answerKeyMistakeBridge');
    const quiz = buildAnswerKeyPracticeQuiz({
      result,
      mode: result.wrong > 0 ? 'wrong' : 'unattempted',
      maxQuestions: 30,
    });
    if (quiz) {
      trackEvent('answer_key_reattempt_wrong_cbt', { q_count: quiz.totalQuestions });
      onStartCustomQuiz(quiz);
    } else {
      handleLaunchWeakDrill();
    }
  };

  const handleToggleQuestionFlag = async (qid) => {
    if (!result?.shiftKey || !qid) return;
    const res = await toggleQuestionObjectionFlag({
      shiftKey: result.shiftKey,
      questionId: qid,
      examPreset: result.examPreset || examPreset,
    });
    if (res) {
      setObjectionData(res);
      trackEvent('answer_key_flag_objection', { qid, active: res.active });
    }
  };

  const handleLaunchWeakDrill = async () => {
    if (!result || launchingDrill) return;
    setLaunchingDrill(true);
    try {
      const mod = await import('../data/repeatedPyqsBankData.js');
      const bank = mod.REPEATED_PYQS_BANK || [];
      const weakName = String(result.weakestSection || '').toLowerCase();
      let matched = bank.filter((q) => {
        const hay = `${q.subject || ''} ${q.chapter || ''}`.toLowerCase();
        if (weakName.includes('math') || weakName.includes('quant')) return hay.includes('math');
        if (weakName.includes('reason') || weakName.includes('intell')) return hay.includes('reason');
        if (weakName.includes('scien')) return hay.includes('scien');
        if (weakName.includes('aware') || weakName.includes('gk')) return hay.includes('aware');
        return true;
      });
      if (matched.length < 10) matched = bank;
      const { buildCustomTopicQuiz } = await import('../utils/pyqHelper');
      const customQuiz = buildCustomTopicQuiz({
        examLabel: 'Weak Section Booster Drill',
        subjectLabel: result.weakestSection || 'Mixed High-Yield',
        chapterLabel: 'Verified Top Repeated PYQs',
        topicLabel: '15-Q Recovery CBT',
        questions: matched,
        maxQuestions: 15,
      });
      if (customQuiz && onStartCustomQuiz) {
        trackEvent('answer_key_weak_drill_launch', { weak_section: result.weakestSection });
        onStartCustomQuiz(customQuiz);
      } else {
        onStartMock?.();
      }
    } finally {
      setLaunchingDrill(false);
    }
  };

  const filteredQuestionsAudit = useMemo(() => {
    const qs = result?.questions || [];
    if (!qs.length) return [];
    const searchLow = qSearch.trim().toLowerCase();
    return qs.filter((q) => {
      if (qFilter === 'wrong' && q.status !== 'wrong') return false;
      if (qFilter === 'correct' && q.status !== 'correct') return false;
      if (qFilter === 'bonus' && q.status !== 'bonus') return false;
      if (qFilter === 'unattempted' && q.status !== 'unattempted') return false;
      if (searchLow) {
        const hay = `${q.id} ${q.section} ${q.snippet} ${q.fullQuestion || ''}`.toLowerCase();
        if (!hay.includes(searchLow)) return false;
      }
      return true;
    });
  }, [result, qFilter, qSearch]);

  const currentCheck = currentCheckId
    ? previousChecks.find((c) => c.id === currentCheckId) || null
    : null;

  // Services hub / result tabs: smooth-scroll to a section and keep the
  // hash shareable (replaceState, so the router is not disturbed).
  const scrollToSection = (id) => {
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    try { window.history.replaceState(null, '', `#${id}`); } catch { /* ignore */ }
  };
  const goRoute = (route) => {
    if (onNavigateRoute) onNavigateRoute(route);
    else window.location.href = `/${route}`;
  };
  const openService = (service, target = null) => {
    // Route directly into matching Result tabs when a sheet is loaded,
    // or switch to that dedicated workspace view cleanly.
    if (service === 'friend' && result) {
      setActiveService('check');
      setResultTab('share');
      setPendingScroll('friend-challenge');
    } else if (service === 'objection' && result) {
      setActiveService('check');
      setResultTab('analysis');
      setPendingScroll('objection-helper');
    } else if ((service === 'toppers' || service === 'category') && result) {
      setActiveService('check');
      setResultTab('rank-cutoff');
      setPendingScroll(service === 'toppers' ? 'toppers-distribution' : 'category-cutoff');
    } else {
      setActiveService(service);
      setPendingScroll(target);
    }
    try { if (window.location.hash !== `#${service}`) window.history.pushState(window.history.state, '', `#${service}`); } catch { /* ignore */ }
    if (!target) { try { window.scrollTo({ top: 0, behavior: 'smooth' }); } catch { /* ignore */ } }
  };
  const backToServices = () => {
    setPendingScroll(null);
    setQGridSliderOpen(false);
    if (window.location.hash) { window.history.back(); return; }
    setActiveService('check');
    try { window.scrollTo({ top: 0, behavior: 'smooth' }); } catch { /* ignore */ }
  };
  useEffect(() => {
    const onPop = () => {
      const svc = window.location.hash.replace('#', '');
      setActiveService(['check','toppers','category','objection','friend'].includes(svc) ? svc : 'check');
    };
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
  }, []);
  const jumpToAuditQuestion = (q) => {
    const rowKey = `${q.qNo}-${q.id}`;
    setResultTab('questions');
    setQFilter('all');
    setQSearch('');
    setExpandedQKey(rowKey);
    setQGridSliderOpen(false);
    setTimeout(() => {
      document.getElementById(`ak-q-${rowKey}`)?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }, 90);
  };
  useEffect(() => {
    if (!pendingScroll) return undefined;
    const t = setTimeout(() => {
      document.getElementById(pendingScroll)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      setPendingScroll(null);
    }, 120);
    return () => clearTimeout(t);
  }, [pendingScroll, activeService, result]);
  // Deep links like /tools/rrb-answer-key-calculator#toppers-distribution
  // open that service directly; ?url= / friend links open check (above).
  useEffect(() => {
    if (embeddedInPredictor) return;
    const id = window.location.hash.replace('#', '');
    const map = {
      'check-score': 'check', check: 'check',
      'previous-checks': 'previous', previous: 'previous',
      'friend-challenge': 'friend', friend: 'friend',
      'objection-helper': 'objection', objection: 'objection',
      'toppers-distribution': 'toppers', toppers: 'toppers',
      'category-cutoff': 'category', category: 'category',
      'download-reports': 'reports', reports: 'reports',
    };
    if (map[id]) setActiveService(map[id]);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  const SERVICE_TITLES = {
    check: 'Check Score & Rank', previous: 'Previous Checks',
    friend: 'Friend Challenge', objection: 'Objection Helper',
    toppers: 'Toppers & Distribution', category: 'Category Cutoff Table',
    reports: 'Download Reports',
  };
  const showCheck = embeddedInPredictor || activeService === 'check';
  const showPrevious = embeddedInPredictor || activeService === 'previous';
  const showPublic = embeddedInPredictor || ['toppers', 'category', 'reports'].includes(activeService);


  return (
    <div className="space-y-5">
      {/* HERO — Flagship Option 1 + Option 5 Header + Exam Switcher */}
      <div className="rounded-2xl bg-white dark:bg-[#141822] border border-[#DFE3E8] dark:border-[#252B3B] p-4 sm:p-6 shadow-xs space-y-3 sm:space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-3">
          <div>
            <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-200 dark:border-emerald-800/60 text-[#16A34A] dark:text-emerald-300 text-[10px] sm:text-[11px] font-bold uppercase tracking-wide mb-2">
              <Sparkles className="w-3.5 h-3.5" />
              <span>FREE · Instant Score, Shift Normalization &amp; Cutoff</span>
            </div>
            <h2 className="font-display text-[24px] leading-tight sm:text-3xl font-extrabold text-[#102A43] dark:text-[#F8FAFC]">
              {isParamedicalView
                ? 'RRB Paramedical 2026 Answer Key Checker'
                : 'Digialm Answer Key Checker & Rank Predictor'}
            </h2>
            <p className="text-sm sm:text-base text-[#5B6570] dark:text-slate-400 mt-1.5 leading-relaxed max-w-2xl">
              Paste your official Digialm / TCS iON response link or upload .HTML — calculate raw score, shift-wise score adjustment &amp; zone cutoff in seconds.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => { setActiveService('check'); handleLoadSample(); }}
              className="min-h-[38px] px-3 py-1.5 rounded-xl bg-[#EEF5FC] dark:bg-[#1B2230] border border-[#BFD9F2] dark:border-[#252B3B] text-[#1D6FB8] dark:text-[#38BDF8] text-xs font-extrabold cursor-pointer inline-flex items-center gap-1.5 hover:brightness-95 transition-all"
            >
              <Sparkles className="w-3.5 h-3.5 text-[#C24E0A]" /> Try Sample Shift Demo
            </button>
            <button
              type="button"
              onClick={handleCopyCheckerUrl}
              className="min-h-[38px] px-3 py-1.5 rounded-xl bg-[#F8FAFC] dark:bg-[#0B0E14] border border-[#DFE3E8] dark:border-[#252B3B] text-[#3D4A57] dark:text-slate-300 text-xs font-bold cursor-pointer inline-flex items-center gap-1.5 hover:border-[#EA580C]/50 transition-all"
            >
              {copiedCheckerUrl ? <Check className="w-3.5 h-3.5 text-[#16A34A]" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{copiedCheckerUrl ? 'Link Copied' : 'Copy Link'}</span>
            </button>
          </div>
        </div>

        {/* Dedicated Exam Calculator Quick Links */}
        <div className="flex flex-nowrap sm:flex-wrap items-center gap-2 pt-3 border-t border-[#DFE3E8] dark:border-[#252B3B] overflow-x-auto no-scrollbar -mx-1 px-1">
          <span className="text-[10px] font-bold uppercase text-[#5B6570] dark:text-slate-400 mr-1 shrink-0">Exam Shortcuts:</span>
          {QUICK_EXAM_SWITCHER.map((item) => {
            const isCurr = initialRouteKey === item.route || examPreset === item.preset;
            return (
              <button
                key={item.route}
                type="button"
                onClick={() => {
                  const sel = selectionFromPreset(item.preset);
                  if (sel) applySelection(sel.board, sel.examId, '');
                  setExamPreset(item.preset);
                  setActiveService('check');
                  onNavigateRoute?.(item.route);
                }}
                className={`min-h-[38px] px-3 py-1.5 rounded-xl text-xs font-extrabold border transition-all cursor-pointer inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 ${
                  isCurr
                    ? 'bg-[#EA580C] text-white rp-keep-white border-[#EA580C] shadow-xs'
                    : 'bg-white dark:bg-[#0B0E14] text-[#475569] dark:text-slate-300 border-[#DFE3E8] dark:border-[#252B3B] hover:border-[#EA580C]/60'
                }`}
              >
                <span>{item.label}</span>
                {item.badge && (
                  <span className="px-1.5 py-0.5 rounded bg-rose-500 text-white rp-keep-white text-[10px] font-bold leading-none">
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {/* RRB Paramedical Categories Exam 2026 (CEN 05/2026) Official Login + 3-Step Guide */}
        {isParamedicalView && (
          <div className="rounded-2xl bg-[#FFF1F2]/60 dark:bg-rose-950/30 border border-[#F5B8C4] dark:border-rose-800/50 p-4 space-y-3">
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
              <div className="space-y-1">
                <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-[#FFF1F2] dark:bg-rose-950/60 border border-[#F5B8C4] dark:border-rose-800/60 text-[#BE123C] dark:text-rose-300 text-[10px] font-bold uppercase tracking-wider">
                  <Stethoscope className="w-3 h-3" />
                  <span>CEN 05/2026 • RRB Paramedical Answer Key Out (590 Posts)</span>
                </div>
                <h3 className="text-sm sm:text-base font-black text-[#102A43] dark:text-[#F8FAFC]">
                  Official Digialm login, then check marks and shift rank
                </h3>
                <p className="text-[11px] text-[#3D4A57] dark:text-slate-300 leading-relaxed">
                  <strong>Step 1:</strong> Log in on the official portal with your registration number and date of birth. <strong>Step 2:</strong> Open Candidate Response and copy the new URL, or save the page as .HTML. <strong>Step 3:</strong> Paste it below to see your marks and rank. No login is needed on RailwayPrep.
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2 shrink-0">
                <a
                  href={RRB_PARAMEDICAL_LOGIN_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => trackEvent('paramedical_official_login_click', { portal: '33244_103377' })}
                  className="min-h-[40px] px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-500 text-white rp-keep-white font-bold text-xs inline-flex items-center gap-1.5 shadow-md transition-colors"
                >
                  <span>Step 1: Official Digialm Login</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
                <button
                  type="button"
                  onClick={handleShareTelegramGroup}
                  className="min-h-[40px] px-3.5 py-2 rounded-xl bg-[#1D6FB8] hover:brightness-110 text-white rp-keep-white font-bold text-xs inline-flex items-center gap-1.5 cursor-pointer transition-colors"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>Share Telegram {profile?.referral_code ? '(+₹5)' : ''}</span>
                </button>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Back to Input Cockpit — clean bar whenever user opens a sub-service */}
      {!embeddedInPredictor && activeService && activeService !== 'check' && (
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <button type="button" onClick={backToServices} className="min-h-[40px] inline-flex items-center gap-1.5 rounded-xl bg-white dark:bg-[#141822] border border-[#DFE3E8] dark:border-[#252B3B] px-3.5 py-2 text-xs sm:text-sm font-extrabold text-[#102A43] dark:text-[#F8FAFC] shadow-xs cursor-pointer hover:border-[#EA580C]/60">
              <ArrowLeft className="w-4 h-4" aria-hidden="true" /> Back to Checker
            </button>
            <h3 className="font-display text-base sm:text-xl font-extrabold text-[#102A43] dark:text-[#F8FAFC] truncate">{SERVICE_TITLES[activeService] || 'All Services'}</h3>
          </div>
        </div>
      )}

      {/* Friend / Objection before any check: one clear step */}
      {!embeddedInPredictor && (activeService === 'friend' || activeService === 'objection') && !result && (
        <div className="bg-white dark:bg-[#141822] border border-[#DFE3E8] dark:border-[#252B3B] rounded-2xl p-6 sm:p-8 text-center space-y-4 shadow-xs">
          {activeService === 'friend'
            ? <Swords className="w-12 h-12 text-[#C24E0A] mx-auto" aria-hidden="true" />
            : <Flag className="w-12 h-12 text-[#BE123C] dark:text-rose-400 mx-auto" aria-hidden="true" />}
          <div className="text-base sm:text-lg font-black text-[#102A43] dark:text-[#F8FAFC]">
            {activeService === 'friend' ? 'Check your score first, then challenge a friend' : 'Check your answer key first'}
          </div>
          <p className="text-xs sm:text-sm text-[#5B6570] dark:text-slate-400 max-w-md mx-auto leading-relaxed">
            {activeService === 'friend'
              ? 'Paste your answer key link to get your score and rank, then share it and compare head-to-head with your friend.'
              : 'The Objection Helper lists questionable and dropped questions from your own paper, with copy-ready objection text.'}
          </p>
          <button type="button" onClick={() => openService('check')} className="min-h-[48px] px-6 py-3 rounded-xl bg-[#EA580C] hover:bg-[#C24E0A] text-white rp-keep-white font-bold text-sm sm:text-base cursor-pointer shadow-xs transition-colors">
            Check My Score &amp; Rank
          </button>
        </div>
      )}

      {/* FRIEND VS-BATTLE CHALLENGE BANNER (When opened via ?fs= friend rank share URL) */}
      {showCheck && friendBenchmark && (
        <div className="rounded-2xl bg-white dark:bg-[#141822] border border-[#F0C9A8] dark:border-[#EA580C]/40 px-4 py-3 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <Swords className="w-5 h-5 text-[#C24E0A] shrink-0" />
            <div className="text-xs">
              <div className="font-black text-[#C24E0A]">
                Your friend scored {friendBenchmark.score}
                {friendBenchmark.maxMarks ? `/${friendBenchmark.maxMarks}` : ''}
                {friendBenchmark.rank ? ` · Live Rank #${friendBenchmark.rank}` : ''}
                {friendBenchmark.acc ? ` · ${friendBenchmark.acc}% accuracy` : ''}
              </div>
              <div className="text-[11px] text-[#3D4A57] dark:text-slate-300">
                Paste your answer key link below to compare — see who scored more, head-to-head.
              </div>
            </div>
          </div>
          {result && (
            <span
              className={`px-3 py-1 rounded-xl text-xs font-bold ${
                activeMeritScore >= friendBenchmark.score
                  ? 'bg-[#ECFDF5] dark:bg-emerald-950/60 text-[#16A34A] dark:text-emerald-300 border border-[#A7E8C5] dark:border-emerald-800/60'
                  : 'bg-[#FFF1F2] dark:bg-rose-950/60 text-[#BE123C] dark:text-rose-300 border border-[#F5B8C4] dark:border-rose-800/60'
              }`}
            >
              {activeMeritScore >= friendBenchmark.score
                ? `🏆 You Lead (+${(activeMeritScore - friendBenchmark.score).toFixed(2)})`
                : `⚡ Behind (${(activeMeritScore - friendBenchmark.score).toFixed(2)})`}
            </span>
          )}
        </div>
      )}

      {/* OPTION 1 + OPTION 5 BENTO INPUT COCKPIT (Shown immediately when !result) */}
      {showCheck && !result && (
      <div className={`grid grid-cols-1 ${embeddedInPredictor ? '' : 'lg:grid-cols-12'} gap-4 items-start`}>
        {/* Left 60% Primary Input Cockpit */}
        <div id="check-score" className={`${embeddedInPredictor ? '' : 'lg:col-span-7'} scroll-mt-20 bg-white dark:bg-[#141822] border border-[#DFE3E8] dark:border-[#252B3B] rounded-2xl p-4 sm:p-5 shadow-xs space-y-4`}>
          <BoardExamStageSelector
            board={selBoard} examId={selExam} stageId={selStage}
            onBoard={handleBoardChange}
            onExam={(examId) => applySelection(selBoard, examId, '')}
            onStage={(stageId) => applySelection(selBoard, selExam, stageId)}
          />

          {/* 3 Input Modes */}
          <div className="grid grid-cols-3 gap-1.5 p-1 rounded-xl bg-[#EEF2F6] dark:bg-[#0B0E14] border border-[#DFE3E8] dark:border-[#252B3B] text-[11px] font-bold">
            <button
              type="button"
              onClick={() => {
                setInputTab('url');
                setParseError('');
              }}
              className={`py-2.5 px-1 rounded-xl flex items-center justify-center gap-1 cursor-pointer transition-all whitespace-nowrap ${
                inputTab === 'url' ? 'bg-[#181B22] text-white rp-keep-white' : 'text-[#475569] dark:text-slate-300 hover:text-[#102A43] dark:hover:text-white'
              }`}
            >
              <Link2 className="w-3.5 h-3.5 shrink-0" />
              <span>Paste URL</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setInputTab('html');
                setParseError('');
              }}
              className={`py-2.5 px-1 rounded-xl flex items-center justify-center gap-1 cursor-pointer transition-all whitespace-nowrap ${
                inputTab === 'html' ? 'bg-[#181B22] text-white rp-keep-white' : 'text-[#475569] dark:text-slate-300 hover:text-[#102A43] dark:hover:text-white'
              }`}
            >
              <Upload className="w-3.5 h-3.5 shrink-0" />
              <span>Upload .HTML</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setInputTab('manual');
                setParseError('');
              }}
              className={`py-2.5 px-1 rounded-xl flex items-center justify-center gap-1 cursor-pointer transition-all whitespace-nowrap ${
                inputTab === 'manual' ? 'bg-[#181B22] text-white rp-keep-white' : 'text-[#475569] dark:text-slate-300 hover:text-[#102A43] dark:hover:text-white'
              }`}
            >
              <Zap className="w-3.5 h-3.5 shrink-0" />
              <span>Manual Rank</span>
            </button>
          </div>

          {/* MODE 1: DIRECT ANSWER KEY URL */}
          {inputTab === 'url' && (
            <div className="space-y-2.5">
              <label className="text-xs sm:text-sm font-bold text-[#102A43] dark:text-[#F8FAFC] block">
                Official Digialm / TCS iON response sheet URL
              </label>
              <div className="relative">
                <input
                  type="url"
                  value={answerKeyUrl}
                  onChange={(e) => handleUrlChange(e.target.value)}
                  onPaste={(e) => {
                    const text = (e.clipboardData?.getData('text') || '').trim();
                    const rewritten = normalizeAnswerKeyUrl(text);
                    if (text && isLikelyAnswerKeyUrl(rewritten) && !isDigialmLoginPortalUrl(rewritten)) {
                      e.preventDefault();
                      setAnswerKeyUrl(rewritten);
                      if (!selectionComplete) {
                        setParseError('Link received. Please select Board, Exam and CBT Stage first, then tap Check.');
                        return;
                      }
                      setUrlStatusMsg('Link pasted. Checking your score and rank...');
                      handleFetchAndCalculateUrl(rewritten);
                    }
                  }}
                  placeholder="https://rrb.digialm.com/.../response.html"
                  className="w-full rounded-xl bg-white dark:bg-[#0B0E14] border border-[#DFE3E8] dark:border-[#252B3B] focus:border-[#EA580C] focus:ring-2 focus:ring-[#EA580C]/20 focus:outline-none pl-3.5 pr-24 py-3 text-sm text-[#102A43] dark:text-[#F8FAFC] placeholder-[#7A8794]"
                />
                <button
                  type="button"
                  onClick={handlePasteUrlFromClipboard}
                  className="absolute right-1.5 top-1/2 -translate-y-1/2 px-3 py-1.5 rounded-lg bg-[#EEF5FC] dark:bg-[#1B2230] hover:brightness-95 text-[#C24E0A] dark:text-[#FB923C] text-xs font-extrabold inline-flex items-center gap-1 cursor-pointer"
                >
                  <ClipboardPaste className="w-3.5 h-3.5" />
                  <span>Paste</span>
                </button>
              </div>
              {answerKeyUrl.includes('cdn.digialm.com') && (
                <div className="text-[11px] text-[#16A34A] dark:text-emerald-400 font-bold flex items-center gap-1.5">
                  <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                  <span>Link accepted. Tap Check My Score &amp; Rank below.</span>
                </div>
              )}
              {urlStatusMsg && (
                <div className="text-[11px] text-[#1D6FB8] dark:text-[#38BDF8] font-bold bg-[#EEF5FC] dark:bg-[#1B2230] border border-[#BFD9F2] dark:border-[#252B3B] rounded-xl px-3 py-2">
                  {urlStatusMsg}
                </div>
              )}

              {/* Chrome Mobile / Locked Portal 1-Tap Bookmarklet Helper */}
              <div className="rounded-xl bg-[#F8FAFC] dark:bg-[#0B0E14] border border-[#DFE3E8] dark:border-[#252B3B] px-3 py-2 text-[11px]">
                <button
                  type="button"
                  onClick={() => setShowBookmarklet((v) => !v)}
                  className="w-full flex items-center justify-between text-[#3D4A57] dark:text-slate-300 font-bold cursor-pointer"
                >
                  <span>Cannot copy URL on mobile Digialm portal? Tap for helper</span>
                  {showBookmarklet ? <ChevronUp className="w-3.5 h-3.5 text-[#1D6FB8] dark:text-[#38BDF8]" /> : <ChevronDown className="w-3.5 h-3.5 text-[#5B6570] dark:text-slate-400" />}
                </button>
                {showBookmarklet && (
                  <div className="mt-2 pt-2 border-t border-[#DFE3E8] dark:border-[#252B3B] space-y-2 text-[#5B6570] dark:text-slate-400 leading-relaxed">
                    <p>
                      Save the official answer key page using Chrome Download / Share → select &quot;Upload .HTML&quot; above, or save this helper as a bookmark:
                    </p>
                    <div className="flex items-center gap-2">
                      <code className="flex-1 truncate px-2 py-1 rounded bg-white dark:bg-[#141822] border border-[#DFE3E8] dark:border-[#252B3B] font-mono text-[10px] text-[#1D6FB8] dark:text-[#38BDF8]">
                        {DIGIALM_BOOKMARKLET_CODE}
                      </code>
                      <button
                        type="button"
                        onClick={async () => {
                          try {
                            await navigator.clipboard.writeText(DIGIALM_BOOKMARKLET_CODE);
                            setCopiedBookmarklet(true);
                            setTimeout(() => setCopiedBookmarklet(false), 2000);
                          } catch {
                            // Ignore
                          }
                        }}
                        className="px-2.5 py-1 rounded-lg bg-[#EEF5FC] dark:bg-[#1B2230] border border-[#BFD9F2] dark:border-[#252B3B] text-[#1D6FB8] dark:text-[#38BDF8] text-[10px] font-bold cursor-pointer shrink-0"
                      >
                        {copiedBookmarklet ? 'Copied ✓' : 'Copy Code'}
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* MODE 2: OFFLINE HTML UPLOAD OR TEXT PASTE */}
          {inputTab === 'html' && (
            <div className="space-y-3">
              <input
                ref={fileRef}
                type="file"
                accept=".html,.htm,.txt"
                onChange={handleFileUpload}
                className="hidden"
              />
              <button
                type="button"
                onClick={() => fileRef.current?.click()}
                className="w-full py-3 rounded-xl bg-[#181B22] hover:bg-[#252936] text-white rp-keep-white font-bold text-xs flex items-center justify-center gap-2 cursor-pointer transition-colors"
              >
                <Upload className="w-4 h-4 text-[#C24E0A]" />
                <span>{fileName ? `Loaded: ${fileName.slice(0, 28)} (Change)` : 'Choose Saved Digialm .HTML File'}</span>
              </button>
              <textarea
                rows={4}
                value={rawInput}
                onChange={(e) => setRawInput(e.target.value)}
                placeholder="Or paste response sheet HTML / text copied from Chrome here..."
                className="w-full rounded-xl bg-white dark:bg-[#0B0E14] border border-[#DFE3E8] dark:border-[#252B3B] focus:border-[#EA580C] focus:outline-none p-3 text-xs font-mono text-[#243444] dark:text-slate-200"
              />
            </div>
          )}

          {/* MODE 3: QUICK MANUAL SCORE RANK CHECK */}
          {inputTab === 'manual' && (
            <div className="space-y-3 p-3.5 rounded-xl bg-[#F8FAFC] dark:bg-[#0B0E14] border border-[#DFE3E8] dark:border-[#252B3B]">
              <div className="rounded-xl bg-[#EEF5FC] dark:bg-[#1B2230] border border-[#BFD9F2] dark:border-[#252B3B] px-3 py-2 text-xs font-bold text-[#102A43] dark:text-[#F8FAFC]">
                {selectionComplete
                  ? `${activePresetObj.label} · Max ${selectedStage.maxMarks} marks`
                  : 'Select Board, Exam and CBT Stage above. Your rank will be calculated within that pool.'}
              </div>
              <div className="grid grid-cols-2 gap-2.5">
                <div>
                  <label className="text-[11px] font-bold text-[#5B6570] dark:text-slate-400 block mb-1">Shift Date / Label</label>
                  <input
                    type="text"
                    value={manualShiftLabel}
                    onChange={(e) => setManualShiftLabel(e.target.value)}
                    placeholder="16 Mar 2026 Shift 1"
                    className="w-full rounded-xl bg-white dark:bg-[#141822] border border-[#DFE3E8] dark:border-[#252B3B] px-3 py-2 text-xs font-bold text-[#102A43] dark:text-[#F8FAFC]"
                  />
                </div>
                <div>
                  <label className="text-[11px] font-bold text-[#5B6570] dark:text-slate-400 block mb-1">
                    Raw Score (0–{selectedStage?.maxMarks || activePresetObj.maxMarks})
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    min="0"
                    max={selectedStage?.maxMarks || activePresetObj.maxMarks}
                    value={manualScoreInput}
                    onChange={(e) => setManualScoreInput(e.target.value)}
                    className="w-full rounded-xl bg-white dark:bg-[#141822] border border-[#DFE3E8] dark:border-[#252B3B] px-3 py-2 text-xs font-bold text-[#1D6FB8] dark:text-[#38BDF8]"
                  />
                </div>
              </div>
            </div>
          )}

          {/* CATEGORY & RRB ZONE SELECTOR (Always neatly accessible) */}
          <div className="p-3.5 rounded-xl bg-[#F8FAFC] dark:bg-[#0B0E14] border border-[#DFE3E8] dark:border-[#252B3B] space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="text-[11px] font-bold uppercase text-[#1D6FB8] dark:text-[#38BDF8] tracking-wider flex items-center gap-1.5">
                <Trophy className="w-3.5 h-3.5 text-[#C24E0A]" />
                <span>Category &amp; RRB Zone</span>
              </div>
              <span className="text-[10px] font-bold text-[#5B6570] dark:text-slate-400">
                {detectedFromSheet ? `Detected: ${detectedFromSheet}` : 'Required for accurate zone cutoff'}
              </span>
            </div>

            <div className="grid grid-cols-5 gap-1.5">
              {CUTOFF_CATEGORIES.map((c) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => setCategory(c)}
                  className={`py-1.5 rounded-lg text-[11px] font-bold border cursor-pointer transition-colors ${
                    category === c
                      ? 'bg-[#181B22] dark:bg-[#EA580C] text-white rp-keep-white border-[#181B22] dark:border-[#EA580C]'
                      : 'bg-white dark:bg-[#141822] text-[#3D4A57] dark:text-slate-300 border-[#DFE3E8] dark:border-[#252B3B] hover:border-[#EA580C]/50'
                  }`}
                >
                  {c}
                </button>
              ))}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <div>
                <label className="text-[10px] font-bold text-[#5B6570] dark:text-slate-400 block mb-1">Your RRB zone</label>
                <select
                  value={zoneCode}
                  onChange={(e) => setZoneCode(e.target.value)}
                  className="w-full rounded-xl bg-white dark:bg-[#141822] border border-[#DFE3E8] dark:border-[#252B3B] px-2.5 py-2 text-xs font-bold text-[#102A43] dark:text-[#F8FAFC]"
                  aria-label="Select your RRB zone"
                >
                  <option value="" disabled>Select your RRB zone</option>
                  {ZONES_LIST.map((z) => (
                    <option key={z.code} value={z.code}>
                      {z.name} ({z.competition})
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="text-[10px] font-bold text-[#5B6570] dark:text-slate-400 block mb-1">Reservation (PwBD / Ex-SM)</label>
                <select
                  value={reservation}
                  onChange={(e) => setReservation(e.target.value)}
                  className="w-full rounded-xl bg-white dark:bg-[#141822] border border-[#DFE3E8] dark:border-[#252B3B] px-2.5 py-2 text-xs font-bold text-[#102A43] dark:text-[#F8FAFC]"
                >
                  {HORIZONTAL_RESERVATIONS.map((r) => (
                    <option key={r.id} value={r.id}>
                      {r.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {activeExamPreset === 'paramedical-2026' && (
              <div>
                <label className="text-[10px] font-bold text-[#1D6FB8] dark:text-[#38BDF8] block mb-1">
                  Paramedical post
                </label>
                <select
                  value={paramedicalPostId}
                  onChange={(e) => setParamedicalPostId(e.target.value)}
                  className="w-full rounded-xl bg-white dark:bg-[#141822] border border-[#BFD9F2] dark:border-[#252B3B] px-2.5 py-2 text-xs font-bold text-[#102A43] dark:text-[#F8FAFC]"
                >
                  {PARAMEDICAL_POSTS.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.label}
                    </option>
                  ))}
                </select>
              </div>
            )}
          </div>

          {/* MARKING RULES (Collapsible for clean uncluttered UX) */}
          {inputTab !== 'manual' && (
            <details className="rounded-xl border border-[#DFE3E8] dark:border-[#252B3B] bg-white dark:bg-[#141822]">
              <summary className="cursor-pointer list-none px-3.5 py-2.5 text-xs font-bold text-[#5B6570] dark:text-slate-400 flex items-center justify-between [&::-webkit-details-marker]:hidden">
                <span>Marking rule: <strong className="text-[#102A43] dark:text-[#F8FAFC]">{(MARKING_PRESETS[markingMode] || MARKING_PRESETS.rrb_standard).label}</strong></span>
                <span className="text-[10px] text-[#1D6FB8] dark:text-[#38BDF8] font-extrabold">Customize ▾</span>
              </summary>
              <div className="p-3.5 pt-2 border-t border-[#DFE3E8] dark:border-[#252B3B] space-y-2.5">
                <div className="flex flex-wrap items-center gap-1 bg-[#F8FAFC] dark:bg-[#0B0E14] p-1 rounded-xl border border-[#DFE3E8] dark:border-[#252B3B]">
                  {Object.values(MARKING_PRESETS).map((mp) => (
                    <button
                      key={mp.id}
                      type="button"
                      onClick={() => handleRuleChange(mp.id, countMarkedReview, countBonus)}
                      className={`px-2.5 py-1 rounded-lg text-[10px] font-bold cursor-pointer ${
                        markingMode === mp.id ? 'bg-[#EA580C] text-white rp-keep-white' : 'text-[#5B6570] dark:text-slate-400 hover:text-[#102A43] dark:hover:text-white'
                      }`}
                    >
                      {mp.label}
                    </button>
                  ))}
                </div>
                <div className="flex flex-wrap gap-3 text-[11px] text-[#3D4A57] dark:text-slate-300">
                  <label className="inline-flex items-center gap-1.5 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={countMarkedReview}
                      onChange={(e) => handleRuleChange(markingMode, e.target.checked, countBonus)}
                      className="accent-[#EA580C] rounded"
                    />
                    <span>Count Marked-for-Review</span>
                  </label>
                  <label className="inline-flex items-center gap-1.5 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={countBonus}
                      onChange={(e) => handleRuleChange(markingMode, countMarkedReview, e.target.checked)}
                      className="accent-[#EA580C] rounded"
                    />
                    <span>Award Dropped Bonus</span>
                  </label>
                </div>
              </div>
            </details>
          )}

          {pendingMismatch && (
            <div className="rounded-xl border border-[#F0C9A8] dark:border-amber-700/50 bg-[#FEF6E7] dark:bg-amber-950/30 p-4 space-y-3" role="alert">
              <p className="text-sm font-extrabold text-[#92400E] dark:text-amber-300">Your sheet and selection do not match</p>
              <p className="text-xs leading-relaxed text-[#78350F] dark:text-amber-200/90">
                You selected: <b>{activePresetObj.label}</b> ({selectedStage?.totalQuestions} questions).
                The sheet is titled: <b>{pendingMismatch.sheetTitle || 'exam name not found'}</b> ({pendingMismatch.sheetQuestions} questions).
                {pendingMismatch.detected ? ` This appears to be ${pendingMismatch.detected.exam.label} · ${pendingMismatch.detected.stage.label}.` : ''}
                {' '}An incorrect selection will produce an incorrect score and rank pool.
              </p>
              <div className="flex flex-wrap gap-2">
                {pendingMismatch.detected && pendingMismatch.detected.board === 'rrb' && (
                  <button type="button" className="min-h-[40px] px-3.5 py-2 rounded-xl bg-[#181B22] text-white rp-keep-white text-xs sm:text-sm font-bold cursor-pointer"
                    onClick={() => {
                      const d = pendingMismatch.detected;
                      applySelection(d.board, d.examId, d.stageId);
                      const pm = pendingMismatch;
                      setTimeout(() => evaluateHtmlInput(pm.text, pm.mode, pm.sourceKind, pm.mr, pm.bonus, pm.link, { confirmMismatch: true, presetOverride: d.stage.preset }), 0);
                    }}>
                    Switch to {pendingMismatch.detected.exam.label} {pendingMismatch.detected.stage.label}
                  </button>
                )}
                <button type="button" className="min-h-[40px] px-3.5 py-2 rounded-xl bg-white dark:bg-[#141822] border border-[#DFE3E8] dark:border-[#252B3B] text-[#102A43] dark:text-[#F8FAFC] text-xs sm:text-sm font-bold cursor-pointer"
                  onClick={() => {
                    const pm = pendingMismatch;
                    evaluateHtmlInput(pm.text, pm.mode, pm.sourceKind, pm.mr, pm.bonus, pm.link, { confirmMismatch: true });
                  }}>
                  Keep my selection &amp; calculate
                </button>
              </div>
            </div>
          )}

          {/* SUBMIT & RESET */}
          <button
            type="button"
            disabled={fetchingUrl || !selectionComplete}
            onClick={() => {
              if (inputTab === 'url') handleFetchAndCalculateUrl();
              else if (inputTab === 'html') evaluateHtmlInput(rawInput, markingMode, 'manual_calculate');
              else computeManualResult();
            }}
            className="w-full min-h-[50px] py-3.5 px-4 rounded-xl bg-[#EA580C] hover:bg-[#C24E0A] disabled:opacity-60 text-white rp-keep-white font-extrabold text-sm sm:text-base cursor-pointer shadow-xs transition-colors flex items-center justify-center gap-2"
          >
            <span>
              {fetchingUrl
                ? 'Checking your answer key…'
                : !selectionComplete
                ? 'Select Board, Exam & CBT Stage First'
                : inputTab === 'manual'
                ? 'Check My Rank & Cutoff →'
                : 'Check My Score & Shift Rank →'}
            </span>
          </button>

          {parseError && (
            <div className="p-3 rounded-xl bg-[#FFF1F2] dark:bg-rose-950/40 border border-[#F5B8C4] dark:border-rose-800/60 text-xs text-[#BE123C] dark:text-rose-300 flex items-start gap-2">
              <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{parseError}</span>
            </div>
          )}

          <div className="text-[12px] leading-relaxed text-[#5B6570] dark:text-slate-400 flex items-start gap-2">
            <Lock className="w-4 h-4 text-[#16A34A] dark:text-emerald-400 shrink-0 mt-0.5" />
            <span>100% client-side privacy. Your roll number, DOB &amp; name stay strictly in your browser.</span>
          </div>
        </div>

        {/* Right 40% Cockpit Rail: Saved Checks / 3-Step Guide + Live Rank & PYQ Charcoal Card */}
        {!embeddedInPredictor && (
          <div className="lg:col-span-5 space-y-4">
            {/* Card A: Recent Device Checks OR 3-Step Official Guide */}
            <div className="bg-white dark:bg-[#141822] border border-[#DFE3E8] dark:border-[#252B3B] rounded-2xl p-4 sm:p-5 shadow-xs space-y-3">
              {previousChecks.length > 0 ? (
                <>
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="text-sm font-black text-[#102A43] dark:text-[#F8FAFC] flex items-center gap-1.5">
                      <History className="w-4 h-4 text-[#1D6FB8] dark:text-[#38BDF8]" />
                      <span>Saved Checks on This Device</span>
                    </h3>
                    <button
                      type="button"
                      onClick={() => openService('previous')}
                      className="text-[11px] font-extrabold text-[#C24E0A] dark:text-[#FB923C] hover:underline cursor-pointer"
                    >
                      Manage all ({previousChecks.length}) →
                    </button>
                  </div>
                  <div className="space-y-2">
                    {previousChecks.slice(0, 3).map((chk) => (
                      <div
                        key={chk.id}
                        className="rounded-xl border border-[#DFE3E8] dark:border-[#252B3B] bg-[#F8FAFC] dark:bg-[#0B0E14] px-3 py-2.5 flex items-center justify-between gap-2.5"
                      >
                        <div className="min-w-0">
                          <div className="text-xs font-extrabold text-[#102A43] dark:text-[#F8FAFC] truncate">
                            {chk.nickname || chk.candidateName || 'Student'} · {chk.examTitle}
                          </div>
                          <div className="text-[11px] text-[#5B6570] dark:text-slate-400 truncate mt-0.5">
                            Raw: <strong className="text-[#102A43] dark:text-slate-200">{chk.score ?? '—'}{chk.maxMarks ? `/${chk.maxMarks}` : ''}</strong>
                            {chk.rank ? ` · Rank #${chk.rank}` : ''}
                            {chk.zoneCode ? ` · ${chk.zoneCode}` : ''}
                          </div>
                        </div>
                        <button
                          type="button"
                          disabled={busyRecheckId === chk.id}
                          onClick={() => handleRecheckPrevious(chk)}
                          className="px-3 py-1.5 rounded-lg bg-white dark:bg-[#141822] border border-[#DFE3E8] dark:border-[#252B3B] hover:border-[#EA580C]/60 text-[11px] font-bold text-[#1D6FB8] dark:text-[#38BDF8] shrink-0 cursor-pointer"
                        >
                          {busyRecheckId === chk.id ? '...' : 'Reopen'}
                        </button>
                      </div>
                    ))}
                  </div>
                </>
              ) : (
                <>
                  <h3 className="text-sm font-black text-[#102A43] dark:text-[#F8FAFC] flex items-center gap-1.5">
                    <ShieldCheck className="w-4 h-4 text-[#16A34A]" />
                    <span>3-Step Digialm Check Guide</span>
                  </h3>
                  <div className="space-y-2.5">
                    {[
                      ['1', 'Open RRB Digialm Sheet', 'Log in with your Registration No. & DOB on the official RRB portal and open Candidate Response.'],
                      ['2', 'Copy Link or Save .HTML', 'Copy the full address bar URL (or Ctrl+S / Chrome Download page as HTML).'],
                      ['3', 'Paste Left for Instant Rank', 'Get raw marks, shift-wise score adjustment, zone cutoff safety & live AIR.'],
                    ].map(([stepNo, title, desc]) => (
                      <div key={stepNo} className="flex items-start gap-2.5 rounded-xl border border-[#DFE3E8] dark:border-[#252B3B] bg-[#F8FAFC] dark:bg-[#0B0E14] p-2.5">
                        <span className="h-6 w-6 rounded-full bg-[#181B22] text-white rp-keep-white text-[11px] font-bold flex items-center justify-center shrink-0">
                          {stepNo}
                        </span>
                        <div className="min-w-0">
                          <div className="text-xs font-extrabold text-[#102A43] dark:text-[#F8FAFC]">{title}</div>
                          <div className="text-[11px] text-[#5B6570] dark:text-slate-400 leading-snug mt-0.5">{desc}</div>
                        </div>
                      </div>
                    ))}
                  </div>
                </>
              )}
            </div>

            {/* Card B: Flagship Charcoal Live Rank & Core Strengths CTA Card */}
            <div className="rounded-2xl bg-[#181B22] border border-[#252B3B] rp-keep-dark p-4 sm:p-5 space-y-3.5 text-white shadow-sm">
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-emerald-400">
                  <span className="h-2 w-2 rounded-full bg-emerald-400 animate-pulse" />
                  <span>Live Rank &amp; TCS Prep Engine</span>
                </span>
                <span className="px-2 py-0.5 rounded bg-[#252936] text-[10px] font-bold text-slate-300">21 RRB Zones</span>
              </div>
              <div>
                <h4 className="text-sm sm:text-base font-black text-white">
                  Preview Instant Output or Practice Official PYQs
                </h4>
                <p className="text-xs text-slate-300 mt-1 leading-relaxed">
                  Want to see how the Scorecard, Shift Normalization curve &amp; Question Studio look before pasting your link?
                </p>
              </div>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => { setActiveService('check'); handleLoadSample(); }}
                  className="flex-1 min-h-[40px] px-3.5 py-2 rounded-xl bg-[#EA580C] hover:bg-[#C24E0A] text-white font-bold text-xs inline-flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>Try Live Shift Demo</span>
                </button>
                <button
                  type="button"
                  onClick={() => goRoute('mock-tests')}
                  className="min-h-[40px] px-3.5 py-2 rounded-xl bg-[#252936] hover:bg-[#313748] border border-white/10 text-slate-100 font-bold text-xs inline-flex items-center justify-center gap-1 cursor-pointer"
                >
                  <span>8,300+ CBT Mocks →</span>
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
      )}

      {/* ORGANIZED SERVICES & PUBLIC DATA GRID (Always discoverable when !result & !embeddedInPredictor) */}
      {!embeddedInPredictor && !result && activeService === 'check' && (() => {
        const examQ = `?exam=${activeExamPreset}`;
        const serviceCards = [
          { icon: TrendingUp, badge: 'PUBLIC', tint: 'bg-[#ECFDF5] dark:bg-emerald-950/60 text-[#16A34A] dark:text-emerald-400', title: 'Cutoff Predictor', desc: 'Zone & category expected cutoff probability', href: `/cutoff-predictor${examQ}`, route: `cutoff-predictor${examQ}` },
          { icon: BarChart3, badge: 'PUBLIC', tint: 'bg-[#EEF5FC] dark:bg-[#1B2230] text-[#1D6FB8] dark:text-[#38BDF8]', title: 'Toppers & Distribution', desc: 'Top 10, score percentiles & spread', href: '#toppers', service: 'toppers' },
          { icon: SlidersHorizontal, badge: 'PUBLIC', tint: 'bg-[#EEF5FC] dark:bg-[#1B2230] text-[#1D6FB8] dark:text-[#38BDF8]', title: 'Shift-wise Analysis', desc: 'Hard vs easy shift score adjustment', href: `/shift-wise-marks-analysis${examQ}`, route: `shift-wise-marks-analysis${examQ}` },
          { icon: Flame, badge: 'PDF', tint: 'bg-[#FFF1F2] dark:bg-rose-950/60 text-[#BE123C] dark:text-rose-400', title: 'Toughest Questions', desc: 'Most missed questions PDF & mock', href: `/toughest-questions${examQ}`, route: `toughest-questions${examQ}` },
          { icon: Table2, badge: 'PUBLIC', tint: 'bg-[#EEF5FC] dark:bg-[#1B2230] text-[#1D6FB8] dark:text-[#38BDF8]', title: 'Category Cutoff Table', desc: 'UR, OBC, EWS, SC, ST zone ranges', href: '#category', service: 'category' },
          { icon: Download, badge: 'CSV / PDF', tint: 'bg-[#ECFDF5] dark:bg-emerald-950/60 text-[#16A34A] dark:text-emerald-400', title: 'Download Reports', desc: 'Free creator exports — no login', href: '#reports', service: 'reports' },
          { icon: History, badge: `${previousChecks.length}`, tint: 'bg-[#EEF5FC] dark:bg-[#1B2230] text-[#1D6FB8] dark:text-[#38BDF8]', title: 'Previous Device Checks', desc: 'Reopen saved sheets in 1 tap', href: '#previous', service: 'previous' },
          { icon: Swords, badge: '1v1', tint: 'bg-[#FFF3EA] dark:bg-orange-950/60 text-[#C24E0A]', title: 'Friend 1v1 Challenge', desc: 'Compare shift score head-to-head', href: '#friend', service: 'friend' },
          { icon: Flag, badge: 'PROOF', tint: 'bg-[#FFF1F2] dark:bg-rose-950/60 text-[#BE123C] dark:text-rose-400', title: 'Objection Helper', desc: 'Draft official RRB key proof & flags', href: '#objection', service: 'objection' },
        ];
        return (
          <section aria-label="All answer key services and public analytics" className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h3 className="font-display text-base sm:text-lg font-extrabold text-[#102A43] dark:text-[#F8FAFC]">
                  All Public Data &amp; Answer Key Tools
                </h3>
                <p className="text-xs text-[#5B6570] dark:text-slate-400">
                  Open for students, teachers &amp; creators — zero login required.
                </p>
              </div>
            </div>
            <div className="grid grid-cols-2 lg:grid-cols-3 gap-2.5 sm:gap-3">
              {serviceCards.map((t) => (
                <a
                  key={t.title}
                  href={t.href}
                  onClick={(e) => { e.preventDefault(); if (t.route) goRoute(t.route); else openService(t.service); }}
                  className="rounded-2xl bg-white dark:bg-[#141822] border border-[#DFE3E8] dark:border-[#252B3B] p-3.5 sm:p-4 shadow-xs hover:border-[#EA580C]/50 transition-all block min-w-0 group"
                >
                  <span className="flex items-start justify-between gap-2">
                    <span className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${t.tint}`}>
                      <t.icon className="w-4.5 h-4.5" aria-hidden="true" />
                    </span>
                    <span className="px-2 py-0.5 rounded-md bg-[#F8FAFC] dark:bg-[#0B0E14] border border-[#DFE3E8] dark:border-[#252B3B] text-[10px] font-bold text-[#5B6570] dark:text-slate-400">
                      {t.badge}
                    </span>
                  </span>
                  <span className="block mt-2.5 text-[13px] sm:text-sm font-extrabold leading-snug text-[#102A43] dark:text-[#F8FAFC] group-hover:text-[#C24E0A] transition-colors">{t.title}</span>
                  <span className="block mt-0.5 text-[11px] sm:text-xs leading-snug text-[#5B6570] dark:text-slate-400">{t.desc}</span>
                </a>
              ))}
            </div>
          </section>
        );
      })()}

      {/* Rank-change khabar: in-app only, probed quietly on revisit */}
      {showPrevious && (
      <>
      <RankChangeBanner onRecheck={handleRecheckPrevious} onMoved={() => setPreviousChecks(loadPreviousChecks('rrb'))} />

      {/* Previous checks: multiple students, remembered on this device */}
      {!previousChecks.length && !embeddedInPredictor && (
        <div className="bg-white dark:bg-[#141822] border border-[#DFE3E8] dark:border-[#252B3B] rounded-2xl p-6 sm:p-8 text-center space-y-4 shadow-xs">
          <History className="w-12 h-12 text-[#1D6FB8] dark:text-[#38BDF8] mx-auto" aria-hidden="true" />
          <div className="text-base sm:text-lg font-black text-[#102A43] dark:text-[#F8FAFC]">No previous checks yet</div>
          <p className="text-xs sm:text-sm text-[#5B6570] dark:text-slate-400 max-w-md mx-auto leading-relaxed">
            Every check saves here automatically with the student name and exam — yours, a friend&apos;s or a family member&apos;s. Recheck the latest rank in 1 tap, nothing to fill again.
          </p>
          <button type="button" onClick={() => openService('check')} className="min-h-[48px] px-6 py-3 rounded-xl bg-[#EA580C] hover:bg-[#C24E0A] text-white rp-keep-white font-bold text-sm sm:text-base cursor-pointer shadow-xs transition-colors">
            Check My Score &amp; Rank
          </button>
        </div>
      )}
      <div id="previous-checks" className="scroll-mt-20">
      <PreviousChecks
        boardLabel="RRB"
        checks={previousChecks}
        busyId={busyRecheckId}
        onRecheck={handleRecheckPrevious}
        onDelete={(id) => setPreviousChecks(deletePreviousCheck(id, 'rrb'))}
        onClearAll={() => setPreviousChecks(clearPreviousChecks('rrb'))}
        onRename={(id, nickname) => setPreviousChecks(updatePreviousCheck(id, { nickname }, 'rrb'))}
      />
      </div>
      </>
      )}

      {/* POST-CHECK FLAGSHIP OPTION 2 + OPTION 4 RESULT WORKSPACE */}
      {showCheck && result && (
        <div className="space-y-5">
          {/* Flagship Charcoal Result Command Strip (Option 4) */}
          <div className="rounded-2xl bg-[#181B22] border border-[#252B3B] rp-keep-dark p-4 sm:p-5 text-white shadow-sm space-y-3">
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
              <div className="min-w-0 space-y-1">
                <div className="flex flex-wrap items-center gap-2 text-[10px] font-bold uppercase tracking-wider">
                  <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded border ${isSampleDemo ? 'bg-amber-500/20 text-amber-300 border-amber-500/30' : 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30'}`}>
                    <span className={`h-1.5 w-1.5 rounded-full ${isSampleDemo ? 'bg-amber-400' : 'bg-emerald-400'}`} /> {isSampleDemo ? 'Sample Result — Demo Only' : 'Verified Result'}
                  </span>
                  {result.shiftDate && <span className="text-slate-300">{result.shiftDate}</span>}
                  {result.shiftTime && <span className="text-slate-400">• {result.shiftTime}</span>}
                </div>
                <h3 className="text-base sm:text-xl font-extrabold text-white truncate">{result.examTitle}</h3>
              </div>
              <div className="flex flex-wrap items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={async () => {
                    trackEvent('answer_key_export_a4_pdf', { exam_preset: result.examPreset || examPreset });
                    const { exportAnswerKeyCleanPdf } = await import('../utils/answerKeyPdfExport');
                    exportAnswerKeyCleanPdf({ result, rankReport, category });
                  }}
                  className="min-h-[38px] px-3 py-1.5 rounded-xl bg-[#252936] hover:bg-[#313748] border border-white/10 text-slate-100 text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <FileText className="w-3.5 h-3.5 text-[#38BDF8]" />
                  <span>Response PDF</span>
                </button>
                <button
                  type="button"
                  onClick={() => setResultTab('share')}
                  className="min-h-[38px] px-3 py-1.5 rounded-xl bg-[#252936] hover:bg-[#313748] border border-white/10 text-slate-100 text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <Share2 className="w-3.5 h-3.5 text-emerald-400" />
                  <span>Share Card</span>
                </button>
                <button
                  type="button"
                  onClick={handleReset}
                  className="min-h-[38px] px-3.5 py-1.5 rounded-xl bg-[#EA580C] hover:bg-[#C24E0A] text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer shadow-xs"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Recheck Another Key</span>
                </button>
              </div>
            </div>
          </div>

          {/* RESULT TAB BAR — Interactive Workspace Switcher (Option 2 + Option 4) */}
          <div className="sticky top-14 sm:top-16 z-20 -mx-1 px-1 py-2 bg-[#F5F8FC]/95 dark:bg-[#0B0E14]/95 backdrop-blur-md">
            <div className="flex gap-1.5 overflow-x-auto no-scrollbar" role="tablist" aria-label="Result sections">
              {[
                { id: 'overview', label: 'Overview & Rank' },
                { id: 'rank-cutoff', label: 'Cutoffs & Normalization' },
                { id: 'analysis', label: 'Analysis & Objections' },
                ...(result.questions?.length > 0 ? [{ id: 'questions', label: `Question Sheet (${result.questions.length})` }] : []),
                { id: 'share', label: 'Share & 1v1 Battle' },
              ].map((t) => (
                <button
                  key={t.id}
                  type="button"
                  role="tab"
                  aria-selected={resultTab === t.id}
                  onClick={() => { setResultTab(t.id); setQGridSliderOpen(false); }}
                  className={`min-h-[40px] px-4 py-2 rounded-xl text-xs sm:text-[13px] font-extrabold whitespace-nowrap cursor-pointer transition-all ${
                    resultTab === t.id
                      ? 'bg-[#EA580C] text-white rp-keep-white shadow-xs'
                      : 'bg-white dark:bg-[#141822] text-[#3D4A57] dark:text-slate-300 border border-[#DFE3E8] dark:border-[#252B3B] hover:border-[#EA580C]/50'
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>
          </div>

          {/* TAB 1: OVERVIEW & RANK */}
          {resultTab === 'overview' && (
            <>
              {/* Option 2 4-KPI Bento Row */}
              <div id="result-overview" className="scroll-mt-32 bg-white dark:bg-[#141822] border border-[#DFE3E8] dark:border-[#252B3B] rounded-2xl p-4 sm:p-6 shadow-xs space-y-5">
                {(() => {
                  const normScore = liveNormEst?.normalizedScore ?? rankReport?.normEst?.normalizedScore ?? activeMeritScore;
                  const normBoost = liveNormEst?.boost ?? rankReport?.normEst?.boost ?? 0;
                  const effEval = liveNormCutoffEval || rankReport?.normCutoffEval;
                  return (
                    <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5 sm:gap-3" aria-label="Result summary KPIs">
                      <div className="rounded-xl bg-[#F8FAFC] dark:bg-[#0B0E14] border border-[#DFE3E8] dark:border-[#252B3B] p-3.5 min-w-0">
                        <div className="text-[10px] font-bold uppercase tracking-wider text-[#5B6570] dark:text-slate-400">
                          {result.meritSummary ? 'Part A Raw Marks' : 'Raw Marks'}
                        </div>
                        <div className="text-2xl sm:text-3xl font-black text-[#102A43] dark:text-[#F8FAFC] tabular-nums mt-1 truncate">
                          {activeMeritScore}
                          <span className="text-xs font-semibold text-[#5B6570] dark:text-slate-400"> / {activeMeritMax}</span>
                        </div>
                        <div className="text-[11px] font-semibold text-[#5B6570] dark:text-slate-400 mt-1">
                          Acc: <strong className="text-[#C24E0A]">{result.meritSummary?.accuracy ?? result.accuracy}%</strong>
                        </div>
                      </div>

                      <div className="rounded-xl bg-[#EEF5FC] dark:bg-[#1B2230] border border-[#BFD9F2] dark:border-[#252B3B] p-3.5 min-w-0">
                        <div className="flex items-center justify-between gap-1">
                          <span className="text-[10px] font-bold uppercase tracking-wider text-[#1D6FB8] dark:text-[#38BDF8]">Normalized</span>
                          {Number.isFinite(Number(normBoost)) && (
                            <span className="px-1.5 py-0.5 rounded bg-white/80 dark:bg-[#0B0E14] text-[10px] font-bold text-[#1D6FB8] dark:text-[#38BDF8]">
                              {Number(normBoost) >= 0 ? `+${normBoost}` : normBoost}
                            </span>
                          )}
                        </div>
                        <div className="text-2xl sm:text-3xl font-black text-[#1D6FB8] dark:text-[#38BDF8] tabular-nums mt-1 truncate">
                          {normScore}
                          <span className="text-xs font-semibold text-[#5B6570] dark:text-slate-400"> Est.</span>
                        </div>
                        <div className="text-[11px] text-[#5B6570] dark:text-slate-400 mt-1 truncate">
                          {(liveNormEst?.methodLabel || rankReport?.normEst?.methodLabel || 'Shift-adjusted estimate')}
                        </div>
                      </div>

                      <div className="rounded-xl bg-[#F8FAFC] dark:bg-[#0B0E14] border border-[#DFE3E8] dark:border-[#252B3B] p-3.5 min-w-0">
                        <div className="text-[10px] font-bold uppercase tracking-wider text-[#5B6570] dark:text-slate-400">Shift Rank</div>
                        <div className="text-2xl sm:text-3xl font-black text-[#102A43] dark:text-[#F8FAFC] tabular-nums mt-1 truncate">
                          {rankReport?.shiftStats?.overall_rank ? `#${Number(rankReport.shiftStats.overall_rank).toLocaleString('en-IN')}` : rankLoading ? '...' : 'Fresh'}
                        </div>
                        <div className="text-[11px] font-bold text-[#C24E0A] dark:text-[#FB923C] mt-1 truncate">
                          {rankReport?.shiftStats?.percentile != null
                            ? `${rankReport.shiftStats.percentile}%ile (${rankReport.shiftStats.total_in_shift?.toLocaleString('en-IN') || ''} shift)`
                            : 'Live shift ranking'}
                        </div>
                      </div>

                      <div className={`rounded-xl p-3.5 min-w-0 border ${
                        !zoneCode
                          ? 'bg-[#F8FAFC] dark:bg-[#0B0E14] border-[#DFE3E8] dark:border-[#252B3B]'
                          : effEval?.status === 'safe'
                          ? 'bg-[#ECFDF5] dark:bg-emerald-950/35 border-[#A7E8C5] dark:border-emerald-800/60'
                          : effEval?.status === 'borderline'
                          ? 'bg-[#FFF3EA] dark:bg-amber-950/35 border-[#F0C9A8] dark:border-amber-800/50'
                          : 'bg-[#FFF1F2] dark:bg-rose-950/35 border-[#F5B8C4] dark:border-rose-800/50'
                      }`}>
                        <div className="text-[10px] font-bold uppercase tracking-wider text-[#5B6570] dark:text-slate-400">Zone Cutoff</div>
                        <div className={`text-lg sm:text-xl font-black leading-tight mt-1.5 ${
                          !zoneCode
                            ? 'text-[#5B6570] dark:text-slate-300'
                            : effEval?.status === 'safe'
                            ? 'text-[#16A34A] dark:text-emerald-400'
                            : effEval?.status === 'borderline'
                            ? 'text-[#C24E0A]'
                            : 'text-[#BE123C] dark:text-rose-400'
                        }`}>
                          {!zoneCode
                            ? 'Select zone'
                            : effEval
                            ? (effEval.delta >= 0 ? `+${effEval.delta} Above` : `${effEval.delta} Short`)
                            : rankLoading ? 'Checking...' : '—'}
                        </div>
                        <div className="text-[11px] text-[#5B6570] dark:text-slate-400 mt-1 truncate">
                          {zoneCode && rankReport?.threshold != null ? `RRB ${zoneCode} (${category}): ${rankReport.threshold}` : 'Pick RRB zone below'}
                        </div>
                      </div>
                    </div>
                  );
                })()}

                <Suspense fallback={<div className="h-24 rounded-xl rp-shimmer" aria-busy="true" />}>
                  <MeritChanceMeter
                    result={result}
                    rankReport={zoneCode ? rankReport : null}
                    category={category}
                    zoneCode={zoneCode}
                    normalisedScore={liveNormEst?.normalizedScore ?? null}
                    rankLoading={rankLoading}
                  />
                </Suspense>

                {!zoneCode && (
                  <div className="rounded-xl bg-[#F8FAFC] dark:bg-[#0B0E14] border border-[#DFE3E8] dark:border-[#252B3B] p-3.5 space-y-2.5">
                    <div className="text-sm font-bold text-[#102A43] dark:text-[#F8FAFC]">Select your RRB zone to see zone rank &amp; cutoff</div>
                    <p className="text-xs text-[#5B6570] dark:text-slate-400">Cutoff is decided zone-wise in RRB recruitment, so choose the one zone you applied from. All India rank is for comparison only and does not decide selection.</p>
                    <div className="flex flex-wrap gap-1.5">
                      {ZONES_LIST.map((z) => (
                        <button key={z.code} type="button" onClick={() => setZoneCode(z.code)} className="min-h-[36px] px-2.5 py-1.5 rounded-full bg-white dark:bg-[#141822] border border-[#DFE3E8] dark:border-[#252B3B] hover:border-[#EA580C]/60 text-xs font-bold text-[#102A43] dark:text-[#F8FAFC] cursor-pointer">
                          {z.name}
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {!embeddedInPredictor && (
                <button
                  type="button"
                  onClick={() => {
                    const sp = new URLSearchParams({ exam: activePresetObj.id, ...(zoneCode ? { zone: zoneCode } : {}), category, marks: String(activeMeritScore) });
                    if (onNavigateRoute) onNavigateRoute(`cutoff-predictor?${sp.toString()}`);
                    else window.location.href = `/cutoff-predictor?${sp.toString()}`;
                  }}
                  className="w-full flex items-center justify-between gap-3 rounded-xl bg-[#181B22] hover:bg-[#252936] border border-[#252B3B] rp-keep-dark px-4 py-3 text-left text-white cursor-pointer transition-colors"
                >
                  <span>
                    <span className="block text-[14px] font-extrabold text-white">Cutoff Predictor — will {activeMeritScore} marks clear your zone cutoff?</span>
                    <span className="block text-[12px] text-slate-300">Estimated range from real student scores, distribution and marks analysis PDF.</span>
                  </span>
                  <ArrowUpRight className="w-5 h-5 shrink-0 text-[#C24E0A]" aria-hidden="true" />
                </button>
                )}

                <button
                  type="button"
                  onClick={() => {
                    const sp = new URLSearchParams({ exam: activePresetObj.id, ...(result.shiftKey ? { shift: result.shiftKey } : {}) });
                    if (onNavigateRoute) onNavigateRoute(`shift-wise-marks-analysis?${sp.toString()}`);
                    else window.location.href = `/shift-wise-marks-analysis?${sp.toString()}`;
                  }}
                  className="w-full flex items-center justify-between gap-3 rounded-xl border border-[#C3CCD4] dark:border-[#252B3B] bg-white dark:bg-[#141822] px-4 py-3 text-left cursor-pointer"
                >
                  <span>
                    <span className="block text-[14px] font-extrabold text-[#102A43] dark:text-[#F8FAFC]">See shift-wise analysis — was your shift easy or tough?</span>
                    <span className="block text-[12px] text-[#5B6570] dark:text-[#94A3B8]">Shift average marks and estimated normalisation change from real student scores. Your shift is highlighted.</span>
                  </span>
                  <ArrowUpRight className="w-5 h-5 shrink-0 text-[#C24E0A] dark:text-[#FB923C]" aria-hidden="true" />
                </button>

                <button
                  type="button"
                  onClick={() => {
                    const sp = new URLSearchParams({ exam: activePresetObj.id });
                    if (onNavigateRoute) onNavigateRoute(`toughest-questions?${sp.toString()}`);
                    else window.location.href = `/toughest-questions?${sp.toString()}`;
                  }}
                  className="w-full flex items-center justify-between gap-3 rounded-xl border border-[#F3C6C6] dark:border-rose-500/35 bg-[#FDF2F2] dark:bg-rose-500/12 px-4 py-3 text-left cursor-pointer"
                >
                  <span>
                    <span className="block text-[14px] font-extrabold text-[#102A43] dark:text-[#F8FAFC]">Toughest questions from every shift — download or attempt as mock</span>
                    <span className="block text-[12px] text-[#5B6570] dark:text-[#94A3B8]">Chapter-wise and topic-wise, with the % of students who got each question correct. PDF with answers, free.</span>
                  </span>
                  <ArrowUpRight className="w-5 h-5 shrink-0 text-[#B42318] dark:text-[#FB7185]" aria-hidden="true" />
                </button>

                {/* Official RRB / Digialm Board Header Banner (extracted directly from sheet) */}
                {result.examBannerUrl && (
                  <div className="p-2.5 rounded-2xl bg-white dark:bg-[#F8FAFC] border border-[#DFE3E8] dark:border-[#252B3B] shadow-inner flex items-center justify-center overflow-hidden">
                    <img
                      src={result.examBannerUrl}
                      alt={result.examOrgTitle || result.examTitle || 'Official RRB Header'}
                      className="max-h-16 sm:max-h-20 w-auto max-w-full object-contain"
                    />
                  </div>
                )}

                {/* Private Candidate Metadata Banner */}
                {(result.rollNumber || result.shiftDate || result.shiftTime || result.venue) && (
                  <div className="p-3 rounded-2xl bg-white dark:bg-[#141822] border border-[#DFE3E8] dark:border-[#252B3B] grid grid-cols-2 sm:grid-cols-4 gap-2 text-[11px]">
                    {result.rollNumber && (
                      <div>
                        <span className="text-[#5B6570] dark:text-[#94A3B8] block text-[10px]">Roll No (Private)</span>
                        <strong className="text-[#102A43] dark:text-[#F8FAFC] font-mono">{result.rollNumber}</strong>
                      </div>
                    )}
                    {result.shiftDate && (
                      <div>
                        <span className="text-[#5B6570] block text-[10px]">Exam Date</span>
                        <strong className="text-[#1D6FB8]">{result.shiftDate}</strong>
                      </div>
                    )}
                    {result.shiftTime && (
                      <div>
                        <span className="text-[#5B6570] block text-[10px]">Shift Time</span>
                        <strong className="text-[#1D6FB8]">{result.shiftTime}</strong>
                      </div>
                    )}
                    {result.venue && (
                      <div className="truncate">
                        <span className="text-[#5B6570] block text-[10px]">Test Centre</span>
                        <strong className="text-[#3D4A57] truncate block">{result.venue}</strong>
                      </div>
                    )}
                  </div>
                )}

                {/* Score & Normalized Dual Hero */}
                <div className="space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="text-[11px] font-bold uppercase text-[#1D6FB8] tracking-wider">
                      {result.examTitle}
                      {result.meritSummary && (
                        <span className="ml-2 px-2 py-0.5 rounded bg-[#FFF3EA] text-[#C24E0A] text-[10px]">
                          Part-A Merit Isolated
                        </span>
                      )}
                    </div>
                    <div className="text-[11px] text-[#5B6570]">
                      Accuracy: <strong className="text-[#C24E0A]">{result.meritSummary?.accuracy ?? result.accuracy}%</strong>
                      {result.format !== 'manual_score' && (
                        <>
                          {' '}• Positive: <strong className="text-[#1E7A46]">+{result.positiveMarks}</strong> • Negative:{' '}
                          <strong className="text-[#BE123C]">-{result.negativePenalty}</strong>
                        </>
                      )}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div className="p-4 rounded-2xl bg-[#F7F9FB] dark:bg-[#141822] border border-[#A7E8C5] dark:border-[#22C55E]/40 shadow-lg">
                      <div className="text-[10px] font-bold uppercase tracking-wider text-[#1E7A46] dark:text-[#4ADE80]">
                        Raw Marks
                      </div>
                      <div className="text-3xl sm:text-4xl font-black text-[#102A43] dark:text-[#F8FAFC] mt-1 tabular-nums">
                        {activeMeritScore}{' '}
                        <span className="text-base text-[#5B6570] dark:text-[#94A3B8] font-semibold">/ {activeMeritMax}</span>
                      </div>
                      <div className="text-[10px] text-[#5B6570] dark:text-[#94A3B8] mt-1">
                        Official Response Score
                      </div>
                    </div>

                    {(liveNormEst || rankReport?.normEst) && (() => {
                      const normObj = liveNormEst || rankReport.normEst;
                      return (
                        <div className="p-4 rounded-2xl bg-[#F7F9FB] dark:bg-[#141822] border border-[#BFD9F2] dark:border-[#38BDF8]/40 shadow-lg">
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-[10px] font-bold uppercase tracking-wider text-[#1D6FB8] dark:text-[#38BDF8]">
                              Normalization Mark
                            </span>
                            <span className="px-2 py-0.5 rounded-full bg-[#EEF5FC] dark:bg-[#38BDF8]/15 border border-[#BFD9F2] dark:border-[#38BDF8]/35 text-[10px] font-bold text-[#1D6FB8] dark:text-[#7DD3FC]">
                              {normObj.boost >= 0 ? `+${normObj.boost}` : normObj.boost} Shift Diff
                            </span>
                          </div>
                          <div className="text-3xl sm:text-4xl font-black text-[#1D6FB8] dark:text-[#38BDF8] mt-1 tabular-nums">
                            {normObj.normalizedScore}{' '}
                            <span className="text-base text-[#5B6570] dark:text-[#94A3B8] font-semibold">/ {activeMeritMax}</span>
                          </div>
                          <div className="text-[10px] text-[#5B6570] dark:text-[#94A3B8] mt-1">
                            {normObj.methodLabel || normObj.difficulty?.label}
                          </div>
                        </div>
                      );
                    })()}
                  </div>

                  {result.meritSummary && (() => {
                    const ms = result.meritSummary;
                    const passed = ms.qualifyingPassed;
                    return (
                      <div className={`rounded-2xl border p-4 space-y-3 ${passed ? 'bg-[#F0FAF4] dark:bg-[#16A34A]/12 border-[#A7E8C5] dark:border-[#22C55E]/35' : 'bg-[#FDF2F2] dark:bg-rose-500/12 border-[#F3C6C6] dark:border-rose-500/35'}`}>
                        <div className="grid grid-cols-2 gap-2 text-center">
                          <div className="rounded-xl bg-white dark:bg-[#141822] border border-[#DFE3E8] dark:border-[#252B3B] px-2 py-3">
                            <div className="text-[10px] font-bold uppercase tracking-wide text-[#5B6570] dark:text-[#94A3B8]">Part A — Merit</div>
                            <div className="text-xl font-extrabold text-[#102A43] dark:text-[#F8FAFC] tabular-nums">{ms.rawScore}<span className="text-xs font-semibold text-[#5B6570] dark:text-[#94A3B8]"> / {ms.maxMarks}</span></div>
                            <div className="text-[11px] text-[#5B6570] dark:text-[#94A3B8]">Rank and zone cutoff are based on this score</div>
                          </div>
                          <div className="rounded-xl bg-white dark:bg-[#141822] border border-[#DFE3E8] dark:border-[#252B3B] px-2 py-3">
                            <div className="text-[10px] font-bold uppercase tracking-wide text-[#5B6570] dark:text-[#94A3B8]">Part B — Qualifying (Trade)</div>
                            <div className={`text-xl font-extrabold tabular-nums ${passed ? 'text-[#1E7A46] dark:text-[#4ADE80]' : 'text-[#BE123C] dark:text-[#FB7185]'}`}>{ms.qualifyingScore}<span className="text-xs font-semibold text-[#5B6570] dark:text-[#94A3B8]"> / {ms.qualifyingMaxMarks}</span></div>
                            <div className="text-[11px] text-[#5B6570] dark:text-[#94A3B8]">{ms.qualifyingPct}% · Qualifying: 35% ({ms.qualifyingThresholdMarks ?? 26.25} marks, sab categories)</div>
                          </div>
                        </div>
                        {passed ? (
                          <p className="text-sm font-extrabold text-[#1E7A46]">Part B QUALIFIED ✓ — Your Part A merit will be considered, and you are eligible for the next stage.</p>
                        ) : (
                          <>
                            <p className="text-sm font-extrabold text-[#BE123C]">Part B NOT QUALIFIED — Regardless of your Part A merit score, you will be treated as disqualified for the next stage. The rank and cutoff above are shown for reference only.</p>
                            <p className="text-xs text-[#5B6570]">
                              You are only <strong className="text-[#BE123C]">{ms.qualifyingShortfall} marks</strong> below the qualifying mark.
                              {ms.qualifyingNearMiss
                                ? <> If some questions are dropped or ignored when the result is declared, you may still qualify: approximately <strong>{ms.droppedBonusNeeded} dropped question(s)</strong> with bonus marks for all candidates, or approximately <strong>{ms.droppedIgnoredNeeded} question(s)</strong> removed from the total, could take you past the threshold. This is an estimate only. The final decision will rest on the official RRB result and normalisation, and no outcome is guaranteed.</>
                                : <> Dropped or ignored questions are unlikely to close a gap of this size (approximately {ms.droppedBonusNeeded} questions would be needed with bonus marks for all candidates). The final decision will rest on the official RRB result.</>}
                            </p>
                          </>
                        )}
                      </div>
                    );
                  })()}

                  {activeExamPreset === 'paramedical-2026' && (() => {
                    const minQ = getParamedicalMinimumQualifying(category, activeMeritMax || 100);
                    const qualified = activeMeritScore >= minQ.minMarks;
                    return (
                      <div className="flex flex-wrap items-center justify-between gap-2 px-3 py-2 rounded-xl bg-white dark:bg-[#141822] border border-[#DFE3E8] dark:border-[#252B3B] text-[11px]">
                        <div>
                          <span className="text-[#5B6570]">CEN 05/2026 Minimum Qualifying ({minQ.category} {minQ.minPct}%): </span>
                          <strong className={qualified ? 'text-[#1E7A46]' : 'text-[#BE123C]'}>
                            {qualified ? `QUALIFIED ✓ (${activeMeritScore} ≥ ${minQ.minMarks})` : `Needs ${minQ.minMarks} marks`}
                          </strong>
                        </div>
                        {onNavigateRoute && (
                          <button
                            type="button"
                            onClick={() => onNavigateRoute('tools/rrb-document-verification-checker')}
                            className="text-[#1D6FB8] hover:text-[#1D6FB8] font-black underline underline-offset-2 cursor-pointer"
                          >
                            Check DV &amp; OBC/EWS Dates →
                          </button>
                        )}
                      </div>
                    );
                  })()}
                </div>

                {/* Right / Wrong / Bonus / Skipped Grid */}
                {result.format !== 'manual_score' && (
                  <div className="grid grid-cols-2 min-[420px]:grid-cols-4 gap-2 text-center">
                    <div className="p-2.5 sm:p-3 rounded-2xl bg-white dark:bg-[#141822] border border-[#A7E8C5] dark:border-[#22C55E]/40 min-w-0">
                      <div className="text-[10px] text-[#5B6570] dark:text-[#94A3B8]">Right</div>
                      <div className="text-lg font-black text-[#1E7A46] dark:text-[#4ADE80]">
                        {result.correct}
                        {result.bonus > 0 && (
                          <span className="text-xs text-[#C24E0A] dark:text-[#FB923C] ml-1">+{result.bonus}</span>
                        )}
                      </div>
                    </div>
                    <div className="p-3 rounded-2xl bg-white dark:bg-[#141822] border border-[#F5B8C4] dark:border-rose-500/40">
                      <div className="text-[10px] text-[#5B6570] dark:text-[#94A3B8]">Wrong</div>
                      <div className="text-lg font-black text-[#BE123C] dark:text-[#FB7185]">{result.wrong}</div>
                    </div>
                    <div className="p-3 rounded-2xl bg-white dark:bg-[#141822] border border-[#F0C9A8] dark:border-[#EA580C]/40">
                      <div className="text-[10px] text-[#5B6570] dark:text-[#94A3B8]">Bonus</div>
                      <div className="text-lg font-black text-[#C24E0A] dark:text-[#FB923C]">{result.bonus}</div>
                    </div>
                    <div className="p-3 rounded-2xl bg-white dark:bg-[#141822] border border-[#DFE3E8] dark:border-[#252B3B]">
                      <div className="text-[10px] text-[#5B6570] dark:text-[#94A3B8]">Skipped</div>
                      <div className="text-lg font-black text-[#243444] dark:text-[#CBD5E1]">{result.unattempted}</div>
                    </div>
                  </div>
                )}

                {/* LIVE CROWDSOURCED SHIFT RANK + ZONE CUTOFF VERDICT */}
                {rankReport && (
                  <div className="p-4 rounded-2xl bg-white dark:bg-[#141822] border border-[#BFD9F2] dark:border-[#38BDF8]/35 space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="text-[11px] font-bold uppercase text-[#1D6FB8] dark:text-[#38BDF8] flex items-center gap-1.5">
                        <Users className="w-3.5 h-3.5" />
                        <span>Your rank — zone rank is selection-relevant, All India is comparison only</span>
                      </span>
                      <div className="flex flex-wrap items-center gap-1.5">
                        <div className="inline-flex rounded-lg bg-white dark:bg-[#0B0E14] border border-[#DFE3E8] dark:border-[#252B3B] p-0.5 text-[10px] font-bold">
                          {[
                            { id: 'both', label: 'Both' },
                            { id: 'raw', label: 'Raw' },
                            { id: 'normalized', label: 'Norm' },
                          ].map((m) => (
                            <button
                              key={m.id}
                              type="button"
                              onClick={() => setRankTabMode(m.id)}
                              className={`px-2 py-0.5 rounded-md cursor-pointer transition ${
                                rankTabMode === m.id
                                  ? 'bg-[#C24E0A] text-white rp-keep-white font-black'
                                  : 'text-[#5B6570] dark:text-[#94A3B8] hover:text-[#243444] dark:hover:text-[#F8FAFC]'
                              }`}
                            >
                              {m.label}
                            </button>
                          ))}
                        </div>
                        <span className="px-2 py-0.5 rounded-md bg-white dark:bg-[#1B2230] border border-[#DFE3E8] dark:border-[#252B3B] text-[10px] font-bold text-[#3D4A57] dark:text-[#CBD5E1]">
                          {rankLoading
                            ? 'Loading…'
                            : rankMatrix?.isSqlV4
                            ? `${rankMatrix.examTotal.toLocaleString('en-IN')} students checked`
                            : rankReport.shiftStats?.total_in_shift > 0
                            ? `${rankReport.shiftStats.total_in_shift.toLocaleString('en-IN')} in your shift`
                            : 'New shift'}
                        </span>
                      </div>
                    </div>

                    {(rankReport.shiftStats?.total_in_shift > 0 || rankReport.multidimStats?.exam_total > 0) && rankMatrix ? (
                      <div className="space-y-4">
                        {[
                          {
                            visible: rankTabMode !== 'normalized',
                            title: 'Rank on raw marks',
                            subtitle: rankMatrix.isSqlV4
                              ? 'Compared with students who checked here'
                              : 'Before normalisation',
                            cards: rankMatrix.rawCards,
                            isNormSection: false,
                          },
                          {
                            visible: rankTabMode !== 'raw',
                            title: 'Rank after normalisation (estimate)',
                            subtitle: rankMatrix.isSqlV4
                              ? `Estimated from ${rankMatrix.examTotal.toLocaleString('en-IN')} students who checked here`
                              : rankMatrix.hasMultiShift
                              ? `Ranked on ${liveNormEst?.methodLabel || 'Normalized Score'} across ${rankMatrix.shiftCount} shifts`
                              : 'Estimated position after normalisation',
                            cards: rankMatrix.normCards,
                            isNormSection: true,
                          },
                        ]
                          .filter((sec) => sec.visible && sec.cards.length > 0)
                          .map((sec) => (
                            <div key={sec.title} className="space-y-2">
                              <div className="flex flex-wrap items-center justify-between gap-2 pb-1 border-b border-[#DFE3E8]">
                                <span className="text-xs font-bold text-[#102A43] flex items-center gap-1.5">
                                  {sec.isNormSection ? (
                                    <TrendingUp className="w-3.5 h-3.5 text-[#1D6FB8]" />
                                  ) : (
                                    <Trophy className="w-3.5 h-3.5 text-[#C24E0A]" />
                                  )}
                                  <span>{sec.title}</span>
                                </span>
                                <span className="text-[10px] text-[#5B6570]">{sec.subtitle}</span>
                              </div>

                              <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                                {sec.cards.map((card) => {
                                  const accentMap = {
                                    rose: { icon: 'text-[#BE123C]', box: 'border-[#F5B8C4] bg-[#FFF1F2] text-[#BE123C]', row: 'border-[#F5B8C4]' },
                                    sky: { icon: 'text-[#1D6FB8]', box: 'border-[#BFD9F2] bg-[#EEF5FC] text-[#1D6FB8]', row: 'border-[#BFD9F2]' },
                                    amber: { icon: 'text-[#C24E0A]', box: 'border-[#F0C9A8] bg-[#FFF3EA] text-[#C24E0A]', row: 'border-[#F0C9A8]' },
                                    emerald: { icon: 'text-[#1E7A46]', box: 'border-[#A7E8C5] bg-[#ECFDF5] text-[#1E7A46]', row: 'border-[#A7E8C5]' },
                                    indigo: { icon: 'text-[#1D6FB8]', box: 'border-[#BFD9F2] bg-[#EEF5FC] text-[#1D6FB8]', row: 'border-[#BFD9F2]' },
                                    teal: { icon: 'text-[#1D6FB8]', box: 'border-[#BFD9F2] bg-[#EEF5FC] text-[#1D6FB8]', row: 'border-[#BFD9F2]' },
                                    violet: { icon: 'text-[#1D6FB8]', box: 'border-[#BFD9F2] bg-[#EEF5FC] text-[#1D6FB8]', row: 'border-[#BFD9F2]' },
                                    cyan: { icon: 'text-[#1D6FB8]', box: 'border-[#BFD9F2] bg-[#EEF5FC] text-[#1D6FB8]', row: 'border-[#BFD9F2]' },
                                  };
                                  const st = accentMap[card.accent] || accentMap.indigo;
                                  return (
                                    <div
                                      key={`${sec.title}-${card.key}`}
                                      className={`px-3 py-2.5 rounded-xl bg-white dark:bg-[#141822] border ${st.row} flex items-center justify-between gap-2.5`}
                                    >
                                      <div className="min-w-0 space-y-0.5">
                                        <div className="flex flex-wrap items-center gap-1.5">
                                          {card.iconType === 'trophy' && <Trophy className={`w-3.5 h-3.5 shrink-0 ${st.icon}`} />}
                                          {card.iconType === 'clock' && <Clock className={`w-3.5 h-3.5 shrink-0 ${st.icon}`} />}
                                          {card.iconType === 'tag' && <Tag className={`w-3.5 h-3.5 shrink-0 ${st.icon}`} />}
                                          {card.iconType === 'pin' && <MapPin className={`w-3.5 h-3.5 shrink-0 ${st.icon}`} />}
                                          {card.iconType === 'grid' && <LayoutGrid className={`w-3.5 h-3.5 shrink-0 ${st.icon}`} />}
                                          <span className="text-[11px] sm:text-xs font-extrabold text-[#102A43] truncate">
                                            {card.label}
                                          </span>
                                          {card.rankJump > 0 && (
                                            <span className="px-1.5 py-0.5 rounded bg-[#ECFDF5] text-[#1E7A46] text-[10px] font-bold">
                                              ↑ +{card.rankJump.toLocaleString('en-IN')}
                                            </span>
                                          )}
                                        </div>
                                        <div className="flex flex-wrap items-center gap-1.5 text-[10px] text-[#5B6570]">
                                          <span>
                                            Out of <strong className="text-[#243444]">{Number(card.outOf || 0).toLocaleString('en-IN')}</strong>
                                          </span>
                                          {card.topPctLabel && (
                                            <span className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded bg-[#ECFDF5] border border-[#A7E8C5] text-[10px] font-bold text-[#1E7A46]">
                                              <ArrowUpRight className="w-2.5 h-2.5" />
                                              {card.topPctLabel}
                                            </span>
                                          )}
                                          <span className="text-[10px] uppercase tracking-wider text-[#5B6570] font-bold">
                                            {card.isExactLive ? '• Live DB' : '• Cross-Shift'}
                                          </span>
                                        </div>
                                      </div>

                                      <div className={`shrink-0 min-w-[54px] px-2.5 py-1.5 rounded-lg border text-center font-black text-sm tabular-nums ${st.box}`}>
                                        {card.rank ? Number(card.rank).toLocaleString('en-IN') : '—'}
                                      </div>
                                    </div>
                                  );
                                })}
                              </div>
                            </div>
                          ))}

                        <div className="flex flex-wrap items-center justify-between gap-2 pt-1 text-[11px] text-[#5B6570]">
                          <span>Shift Avg: <strong className="text-[#243444]">{rankReport.shiftStats.shift_avg}</strong></span>
                          <span>Shift Percentile: <strong className="text-[#1E7A46]">{rankReport.shiftStats.percentile}%</strong></span>
                          {Number.isFinite(Number(rankReport.shiftStats.shift_avg)) && (
                            <span>
                              vs Avg:{' '}
                              <strong className={activeMeritScore >= rankReport.shiftStats.shift_avg ? 'text-[#1E7A46]' : 'text-[#BE123C]'}>
                                {activeMeritScore >= rankReport.shiftStats.shift_avg ? '+' : ''}
                                {(activeMeritScore - rankReport.shiftStats.shift_avg).toFixed(2)}
                              </strong>
                            </span>
                          )}
                          <span>Topper Score: <strong className="text-[#C24E0A]">{rankReport.shiftStats.shift_topper}</strong></span>
                        </div>
                      </div>
                    ) : (
                      <p className="text-[11px] text-[#5B6570] leading-relaxed">
                        You are among the first students from this shift to check here. Share this page with your shift group so the rank and average become more accurate.
                      </p>
                    )}

                    {/* Target Zone Cutoff Verdict + Expand 21 Zones Toggle */}
                    {!zoneCode || !rankReport.hasZoneCutoff ? (
                      <p className="pt-2.5 border-t border-[#DFE3E8] text-[12px] font-semibold text-[#7A3E0A]">
                        Select your RRB zone above to see your zone cutoff verdict. Cutoff is decided zone-wise in RRB recruitment; All India rank is for comparison only.
                      </p>
                    ) : (
                    <div className="pt-2.5 border-t border-[#DFE3E8] flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <div className="text-[10px] text-[#5B6570]">
                          RRB {rankReport.cutoffBenchmark.zone.name} — your zone ({category}{reservation !== 'none' ? ` + ${reservation.toUpperCase()}` : ''}) expected cutoff estimate: <strong className="text-[#102A43]">{rankReport.threshold}</strong>
                        </div>
                        <div className="text-xs font-bold mt-0.5 flex items-center gap-1">
                          <ShieldCheck className="w-3.5 h-3.5 text-[#1D6FB8] shrink-0" />
                          {(() => {
                            const effEval = liveNormCutoffEval || rankReport.normCutoffEval;
                            const effScore = liveNormEst?.normalizedScore ?? rankReport.normEst.normalizedScore;
                            if (effEval.status === 'safe') {
                              return (
                                <span className="text-[#1E7A46]">
                                  Above your zone cutoff estimate (+{effEval.delta} after normalisation)
                                </span>
                              );
                            }
                            if (effEval.status === 'borderline') {
                              return (
                                <span className="text-[#C24E0A]">
                                  Borderline vs your zone cutoff estimate ({effEval.delta} marks)
                                </span>
                              );
                            }
                            return (
                              <span className="text-[#BE123C]">
                                {Math.abs(effEval.delta)} marks below your zone cutoff estimate ({effScore} normalised est.)
                              </span>
                            );
                          })()}
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={() => setShowAllZones((v) => !v)}
                        className="px-3 py-1.5 rounded-xl bg-white dark:bg-[#141822] hover:bg-[#EEF2F6] dark:hover:bg-[#1B2230] border border-[#DFE3E8] dark:border-[#252B3B] text-[11px] font-bold text-[#1D6FB8] inline-flex items-center gap-1 cursor-pointer"
                      >
                        <MapPin className="w-3.5 h-3.5" />
                        <span>Other zones (reference only)</span>
                        {showAllZones ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
                      </button>
                    </div>
                    )}

                    <AiInlineActionCard
                      title="What your score means"
                      subtitle={zoneCode ? "Based on your score and the expected cutoff for your zone" : "Select your RRB zone for a zone cutoff verdict — cutoff is decided zone-wise"}
                      buttonLabel="Get AI Verdict & Strategy"
                      payloadBuilder={() => ({
                        mode: 'answer_key_advisor',
                        rankSummary: {
                          exam: result.examTitle,
                          category,
                          reservation,
                          zone: zoneCode ? rankReport?.cutoffBenchmark?.zone?.name : null,
                          rawMarks: result.rawScore,
                          normalizedEst: liveNormEst?.normalizedScore ?? rankReport?.normEst?.normalizedScore,
                          threshold: zoneCode ? rankReport?.threshold : null,
                          accuracy: result.accuracy,
                          wrongCount: result.wrongCount,
                        },
                      })}
                      user={user}
                      onOpenAuth={onOpenAuth}
                      onOpenPassPro={onOpenPassPro}
                      compact
                    />

                    {/* All 21 RRB Zones Matrix */}
                    {showAllZones && zoneCode && (
                      <div className="pt-2 space-y-1.5">
                        <p className="text-[10.5px] text-[#5B6570]">Reference only — selection uses your own zone ({zoneCode}), not these figures.</p>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 max-h-60 overflow-y-auto pr-1 text-[11px]">
                        {(rankReport.allZoneBenchmarks || []).map((z) => (
                          <div
                            key={z.code}
                            className="px-2.5 py-1.5 rounded-lg bg-white dark:bg-[#141822] border border-[#DFE3E8] dark:border-[#252B3B] flex items-center justify-between gap-2"
                          >
                            <span className="font-bold text-[#243444] truncate">{z.name}</span>
                            <span
                              className={`font-black shrink-0 ${
                                z.status === 'safe'
                                  ? 'text-[#1E7A46]'
                                  : z.status === 'borderline'
                                  ? 'text-[#C24E0A]'
                                  : 'text-[#BE123C]'
                              }`}
                            >
                              {z.cutoff} ({z.delta >= 0 ? `+${z.delta}` : z.delta})
                            </span>
                          </div>
                        ))}
                      </div>
                      </div>
                    )}

                    {/* Guest Effort Capture: Save Score Sheet & Live Rank Updates */}
                    {!user && onOpenAuth && (
                      <div className="mt-2 p-3.5 rounded-xl bg-[#FFF3EA] border border-[#F0C9A8] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                        <div className="space-y-0.5">
                          <div className="text-[11px] font-bold text-[#102A43]">
                            Track Live Rank Updates &amp; Save {result.examTitle} Report FREE
                          </div>
                          <div className="text-[10.5px] text-[#3D4A57] leading-relaxed">
                            Naye candidates ke response sheet submit hone par aapki {rankReport?.cutoffBenchmark?.zone?.name || zoneCode || 'Zone'} Rank &amp; Normalization live badlegi — account me save rakhein.
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() =>
                            onOpenAuth(
                              `Save your ${result.examTitle} Answer Key scorecard & unlock Weak-Topic CBT Drills FREE!`
                            )
                          }
                          className="min-h-[40px] px-3.5 py-2 rounded-[10px] bg-[#C24E0A] hover:bg-[#B34A08] text-white rp-keep-white text-[11px] font-bold inline-flex items-center gap-1.5 cursor-pointer shrink-0 shadow-xs"
                        >
                          <ShieldCheck className="w-3.5 h-3.5" />
                          <span>Save Score &amp; Alerts Free</span>
                        </button>
                      </div>
                    )}
                  </div>
                )}

                {result.warnings?.length > 0 && (
                  <div className="p-3 rounded-xl bg-[#FFF3EA] border border-[#F0C9A8] text-[11px] text-[#C24E0A] leading-relaxed">
                    {result.warnings[0]}
                  </div>
                )}

                {/* SECTION-WISE TABLE (RankGuruJi Clean Tabular Summary + Bonus) */}
                {result.sections?.length > 0 && (
                  <div className="overflow-x-auto max-w-full rounded-2xl border border-[#DFE3E8]">
                    <table className="w-full min-w-[580px] text-left text-xs">
                      <thead className="bg-white dark:bg-[#141822] text-[#1D6FB8] font-black uppercase text-[10px]">
                        <tr>
                          <th className="px-3 py-2.5">Section</th>
                          <th className="px-2 py-2.5 text-center">Total</th>
                          <th className="px-2 py-2.5 text-center">Right</th>
                          <th className="px-2 py-2.5 text-center">Wrong</th>
                          <th className="px-2 py-2.5 text-center">NA</th>
                          <th className="px-2 py-2.5 text-center">Acc%</th>
                          <th className="px-3 py-2.5 text-right">Marks</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#DFE3E8] dark:divide-[#252B3B] bg-white dark:bg-[#141822]">
                        {result.sections.map((sec) => {
                          const isQualifyingTrade =
                            result.totalQuestions >= 140 && /part\s*b|trade|qualif/i.test(sec.name);
                          const secPct =
                            sec.total > 0 ? Math.round((sec.rawScore / sec.total) * 100) : 0;
                          return (
                            <tr key={sec.name} className="hover:bg-[#EEF2F6]">
                              <td className="px-3 py-2.5 font-bold text-[#102A43]">
                                <span>{sec.name}</span>
                                {isQualifyingTrade && (
                                  <span
                                    className={`ml-1.5 inline-block px-1.5 py-0.5 rounded text-[10px] font-bold ${
                                      secPct >= 35
                                        ? 'bg-[#ECFDF5] text-[#1E7A46] border border-[#A7E8C5]'
                                        : 'bg-[#FFF1F2] text-[#BE123C] border border-[#F5B8C4]'
                                    }`}
                                  >
                                    Qualifying {secPct}% ({secPct >= 35 ? 'Pass ≥35%' : 'Need 35%'})
                                  </span>
                                )}
                              </td>
                              <td className="px-2 py-2.5 text-center text-[#5B6570]">{sec.total}</td>
                              <td className="px-2 py-2.5 text-center font-bold text-[#1E7A46]">
                                {sec.correct}
                                {sec.bonus > 0 && <span className="text-[#C24E0A]">+{sec.bonus}</span>}
                              </td>
                              <td className="px-2 py-2.5 text-center font-bold text-[#BE123C]">{sec.wrong}</td>
                              <td className="px-2 py-2.5 text-center text-[#5B6570]">{sec.unattempted}</td>
                              <td className="px-2 py-2.5 text-center text-[#C24E0A] font-bold">{sec.accuracy}%</td>
                              <td className="px-3 py-2.5 text-right font-black text-[#1D6FB8]">{sec.rawScore}</td>
                            </tr>
                          );
                        })}
                        <tr className="bg-[#F8FAFC] dark:bg-[#0B0E14] text-[#102A43] dark:text-[#F8FAFC] font-black">
                          <td className="px-3 py-2.5 text-[#C24E0A]">Total Overall</td>
                          <td className="px-2 py-2.5 text-center">{result.totalQuestions}</td>
                          <td className="px-2 py-2.5 text-center text-[#1E7A46]">
                            {result.correct}
                            {result.bonus > 0 && <span className="text-[#C24E0A]">+{result.bonus}</span>}
                          </td>
                          <td className="px-2 py-2.5 text-center text-[#BE123C]">{result.wrong}</td>
                          <td className="px-2 py-2.5 text-center">{result.unattempted}</td>
                          <td className="px-2 py-2.5 text-center text-[#C24E0A]">{result.accuracy}%</td>
                          <td className="px-3 py-2.5 text-right text-[#C24E0A]">{result.rawScore}</td>
                        </tr>
                      </tbody>
                    </table>
                  </div>
                )}

                {/* BILINGUAL AUTO SUBJECT BREAKDOWN (When Digialm Groups Entire Paper Into 1 Label e.g. RRB ALP) */}
                {Array.isArray(result.subjectBreakdown) && result.subjectBreakdown.length > 1 && (
                  <div className="rounded-2xl border border-[#BFD9F2] bg-[#EEF5FC] overflow-x-auto max-w-full">
                    <div className="px-3.5 py-2.5 border-b border-[#BFD9F2] dark:border-[#252B3B] flex flex-wrap items-center justify-between gap-2 bg-white dark:bg-[#141822]">
                      <span className="text-xs font-bold text-[#1D6FB8] flex items-center gap-1.5">
                        <Sparkles className="w-3.5 h-3.5" />
                        <span>Subject-wise score</span>
                      </span>
                      <span className="text-[10px] text-[#5B6570]">
                        Digialm lumped {result.totalQuestions} Qs under 1 section — classified across Maths, Reasoning, Science &amp; GA
                      </span>
                    </div>
                    <table className="w-full min-w-[580px] text-left text-xs">
                      <thead>
                        <tr className="text-[10px] uppercase tracking-wider text-[#5B6570] dark:text-[#94A3B8] bg-white dark:bg-[#141822] border-b border-[#DFE3E8] dark:border-[#252B3B]">
                          <th className="px-3 py-2">Subject</th>
                          <th className="px-2 py-2 text-center">Qs</th>
                          <th className="px-2 py-2 text-center text-[#1E7A46]">Right</th>
                          <th className="px-2 py-2 text-center text-[#BE123C]">Wrong</th>
                          <th className="px-2 py-2 text-center">Skip</th>
                          <th className="px-2 py-2 text-center">Acc %</th>
                          <th className="px-3 py-2 text-right">Net Score</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#DFE3E8] dark:divide-[#252B3B]">
                        {result.subjectBreakdown.map((sub) => (
                          <tr key={sub.name} className="hover:bg-white">
                            <td className="px-3 py-2 font-bold text-[#243444]">{sub.name}</td>
                            <td className="px-2 py-2 text-center text-[#5B6570]">{sub.total}</td>
                            <td className="px-2 py-2 text-center font-bold text-[#1E7A46]">
                              {sub.correct}
                              {sub.bonus > 0 && <span className="text-[#C24E0A]">+{sub.bonus}</span>}
                            </td>
                            <td className="px-2 py-2 text-center font-bold text-[#BE123C]">{sub.wrong}</td>
                            <td className="px-2 py-2 text-center text-[#5B6570]">{sub.unattempted}</td>
                            <td className="px-2 py-2 text-center text-[#C24E0A] font-bold">{sub.accuracy}%</td>
                            <td className="px-3 py-2 text-right font-black text-[#1D6FB8]">{sub.rawScore}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}

                {/* QUICK SHARE + SCORE BOOSTER IN OVERVIEW (Full Studio in Share Tab) */}
                <div className="space-y-3 pt-1">
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                    <button
                      type="button"
                      disabled={downloadingPng}
                      onClick={() => handleDownloadScorecardPng(false)}
                      className="py-3 px-3.5 rounded-xl bg-[#EA580C] hover:bg-[#C24E0A] disabled:opacity-60 text-white rp-keep-white font-bold text-xs flex items-center justify-center gap-1.5 cursor-pointer shadow-xs transition-colors"
                    >
                      <Download className="w-4 h-4 shrink-0" />
                      <span>{downloadingPng ? 'Rendering...' : 'Download HD Scorecard PNG'}</span>
                    </button>
                    <button
                      type="button"
                      onClick={async () => {
                        trackEvent('answer_key_export_a4_pdf', { exam_preset: result.examPreset || examPreset });
                        const { exportAnswerKeyCleanPdf } = await import('../utils/answerKeyPdfExport');
                        exportAnswerKeyCleanPdf({ result, rankReport, category });
                      }}
                      className="py-3 px-3.5 rounded-xl bg-white dark:bg-[#0B0E14] hover:bg-[#EEF2F6] dark:hover:bg-[#1B2230] border border-[#BFD9F2] dark:border-[#252B3B] text-[#1D6FB8] dark:text-[#38BDF8] font-bold text-xs flex items-center justify-center gap-1.5 cursor-pointer transition-colors"
                    >
                      <FileText className="w-4 h-4 shrink-0" />
                      <span>Save Clean A4 PDF</span>
                    </button>
                    <button
                      type="button"
                      onClick={handleShareWhatsApp}
                      className="py-3 px-3.5 rounded-xl bg-[#16A34A] hover:bg-[#15803D] text-white rp-keep-white font-bold text-xs flex items-center justify-center gap-1.5 cursor-pointer transition-colors"
                    >
                      <Share2 className="w-4 h-4 shrink-0" />
                      <span>Share Rank on WhatsApp</span>
                    </button>
                  </div>

                  {/* Option 2/4 Charcoal Score Booster Card (.rp-keep-dark) */}
                  <div className="rounded-2xl bg-[#181B22] border border-[#252B3B] rp-keep-dark p-4 sm:p-5 text-white space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-[#FB923C]">
                        <Zap className="w-3.5 h-3.5" />
                        <span>Instant Score Recovery Plan</span>
                      </span>
                      {result.questions?.length > 0 && (
                        <button
                          type="button"
                          onClick={() => setResultTab('questions')}
                          className="text-xs font-extrabold text-[#38BDF8] hover:underline cursor-pointer"
                        >
                          Inspect All {result.questions.length} Shift Questions →
                        </button>
                      )}
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      {result.format !== 'manual_score' && (result.wrong > 0 || result.unattempted > 0) && onStartCustomQuiz && (
                        <button
                          type="button"
                          onClick={handleLaunchOwnWrongCbt}
                          className="min-h-[44px] py-2.5 px-4 rounded-xl bg-[#EA580C] hover:bg-[#C24E0A] text-white font-bold text-xs flex items-center justify-center gap-2 cursor-pointer transition-colors"
                        >
                          <Play className="w-4 h-4 fill-white shrink-0" />
                          <span>
                            {result.wrong > 0
                              ? `Re-Attempt My ${Math.min(30, result.wrong)} Wrong Shift Qs in Live CBT →`
                              : `Practice My ${Math.min(30, result.unattempted)} Skipped Shift Qs Live →`}
                          </span>
                        </button>
                      )}
                      <button
                        type="button"
                        disabled={launchingDrill}
                        onClick={handleLaunchWeakDrill}
                        className={`min-h-[44px] py-2.5 px-4 rounded-xl bg-[#252936] hover:bg-[#313748] border border-white/10 text-slate-100 font-bold text-xs flex items-center justify-center gap-2 cursor-pointer transition-colors ${
                          result.format === 'manual_score' || (!result.wrong && !result.unattempted) || !onStartCustomQuiz
                            ? 'sm:col-span-2'
                            : ''
                        }`}
                      >
                        <Target className="w-4 h-4 text-[#38BDF8] shrink-0" />
                        <span>
                          {launchingDrill
                            ? 'Preparing Live 15-Q Recovery CBT...'
                            : result.weakestSection
                            ? `Boost Weakest (${result.weakestSection}): 15-Q Official PYQ CBT →`
                            : 'Practice Top Repeated PYQs in Live TCS CBT →'}
                        </span>
                      </button>
                    </div>
                  </div>
                </div>
              </div>

              <Suspense fallback={<div className="h-28 rounded-2xl rp-shimmer" aria-busy="true" />}>
                <AnswerKeyFunnel
                  result={result}
                  rankReport={rankReport}
                  category={category}
                  user={user}
                  hasPassPro={hasPassPro}
                  passProQuote={passProQuote}
                  examPreset={activeExamPreset}
                  onOpenAuth={onOpenAuth}
                  onOpenPassPro={onOpenPassPro}
                  onNavigateRoute={onNavigateRoute}
                  onShareWhatsApp={handleShareWhatsApp}
                  onShareTelegram={handleShareTelegramGroup}
                />
              </Suspense>
            </>
          )}

          {/* TAB 2: CUTOFFS & NORMALIZATION */}
          {resultTab === 'rank-cutoff' && (
            <div id="category-cutoff" className="scroll-mt-32 space-y-5">
              {(() => {
                const change = currentCheck ? rankChangeFromSnapshots(currentCheck.history) : null;
                const fresh = change?.at && Date.now() - change.at < 15 * 60 * 1000;
                if (!change || !fresh) return null;
                return (
                  <div role="status" className="rounded-2xl bg-[#EEF5FC] dark:bg-[#1B2230] border border-[#BFD9F2] dark:border-[#252B3B] px-4 py-3 text-sm font-extrabold text-[#102A43] dark:text-[#F8FAFC]">
                    {describeRankChange(change)}
                    <span className="block text-[11.5px] font-semibold text-[#5B6570] dark:text-slate-400 mt-0.5">
                      Rank updates show here when you open RailwayPrep — no notification is sent.
                    </span>
                  </div>
                );
              })()}

              <Suspense fallback={<div className="h-48 rounded-2xl rp-shimmer" aria-busy="true" />}>
                <CategoryCutoffTable
                  examPreset={result.examPreset || examPreset}
                  examTitle={result.examTitle}
                  zoneCode={zoneCode}
                  category={category}
                  score={activeMeritScore}
                  maxMarks={activeMeritMax || null}
                />

                <div id="toppers-distribution" className="scroll-mt-32">
                  <AnswerKeyDistribution
                    examPreset={activeExamPreset}
                    examLabel={activePresetObj.label}
                    shiftKey={result?.shiftKey || null}
                    cutoffEstimate={zoneCode ? (rankReport?.threshold ?? null) : null}
                    cutoffZoneCode={zoneCode || null}
                    category={category}
                  />
                </div>
              </Suspense>

              <Suspense fallback={<div className="h-64 rounded-3xl rp-shimmer" aria-busy="true" />}>
                <AnswerKeyVisualAnalytics
                  result={result}
                  rankReport={rankReport}
                  examPreset={result.examPreset || examPreset}
                  difficultyId={difficultyId}
                  shiftComparison={shiftComparison}
                  onNavigateRoute={onNavigateRoute}
                />
              </Suspense>
            </div>
          )}

          {/* TAB 3: ANALYSIS, WHAT-IF & OBJECTIONS */}
          {resultTab === 'analysis' && (
            <div id="result-analysis" className="scroll-mt-32 space-y-5">
              <Suspense fallback={<div className="h-64 rounded-2xl rp-shimmer" aria-busy="true" />}>
                <WhereMarksWent result={result} />

                <WhatIfSimulator
                  result={result}
                  rankReport={rankReport}
                  normalisedScore={liveNormEst?.normalizedScore ?? null}
                />

                <div id="objection-helper" className="scroll-mt-32">
                  <ObjectionHelper
                    result={result}
                    objectionData={objectionData}
                    onToggleFlag={handleToggleQuestionFlag}
                  />
                </div>

                <NextStepPlan
                  result={result}
                  onNavigateRoute={onNavigateRoute}
                  onStartWeakDrill={handleLaunchWeakDrill}
                />

                <CompareChecks
                  key={currentCheckId || 'compare-checks'}
                  checks={previousChecks}
                  defaultSelectedIds={currentCheck
                    ? [currentCheck.id, ...previousChecks.filter((c) => c.id !== currentCheck.id).slice(0, 1).map((c) => c.id)]
                    : undefined}
                />

                {currentCheck && <RankHistoryGraph check={currentCheck} />}
              </Suspense>
            </div>
          )}

          {/* TAB 5: SHARE & 1v1 CHALLENGE */}
          {resultTab === 'share' && (
            <div id="result-share" className="scroll-mt-32 space-y-5">
              <div className="bg-white dark:bg-[#141822] border border-[#DFE3E8] dark:border-[#252B3B] rounded-2xl p-4 sm:p-6 shadow-xs space-y-4">
                <div>
                  <h3 className="font-display text-base sm:text-lg font-extrabold text-[#102A43] dark:text-[#F8FAFC]">
                    Download &amp; Share Verified Scorecard
                  </h3>
                  <p className="text-xs text-[#5B6570] dark:text-slate-400 mt-0.5">
                    Generate a crisp 4:5 HD PNG or clean A4 PDF — toggle Name/Roll masking anytime.
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                  <div className="flex gap-1.5">
                    <button
                      type="button"
                      disabled={downloadingPng}
                      onClick={() => handleDownloadScorecardPng(false)}
                      className="flex-1 py-3 px-3 rounded-xl bg-[#EA580C] hover:bg-[#C24E0A] disabled:opacity-60 text-white rp-keep-white font-bold text-xs flex items-center justify-center gap-1.5 cursor-pointer shadow-xs"
                    >
                      <Download className="w-4 h-4 shrink-0" />
                      <span>{downloadingPng ? 'Rendering...' : 'HD Scorecard PNG'}</span>
                    </button>
                    <button
                      type="button"
                      disabled={downloadingPng}
                      onClick={() =>
                        pngPreviewAsset ? setPngPreviewAsset(null) : handleDownloadScorecardPng(true)
                      }
                      title="Preview HD Scorecard PNG"
                      className="px-3 py-3 rounded-xl bg-[#F8FAFC] dark:bg-[#0B0E14] hover:bg-[#EEF2F6] dark:hover:bg-[#1B2230] border border-[#DFE3E8] dark:border-[#252B3B] text-[#C24E0A] dark:text-[#FB923C] font-bold text-xs inline-flex items-center justify-center cursor-pointer shrink-0"
                    >
                      {pngPreviewAsset ? <X className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={async () => {
                      trackEvent('answer_key_export_a4_pdf', { exam_preset: result.examPreset || examPreset });
                      const { exportAnswerKeyCleanPdf } = await import('../utils/answerKeyPdfExport');
                      exportAnswerKeyCleanPdf({ result, rankReport, category });
                    }}
                    className="py-3 px-3 rounded-xl bg-white dark:bg-[#0B0E14] hover:bg-[#EEF2F6] dark:hover:bg-[#1B2230] border border-[#BFD9F2] dark:border-[#252B3B] text-[#1D6FB8] dark:text-[#38BDF8] font-bold text-xs flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <FileText className="w-4 h-4 shrink-0" />
                    <span>Save Clean A4 PDF</span>
                  </button>

                  <div className="flex gap-1.5">
                    <button
                      type="button"
                      onClick={handleShareWhatsApp}
                      className="flex-1 py-3 px-3 rounded-xl bg-[#16A34A] hover:bg-[#15803D] text-white rp-keep-white font-bold text-xs flex items-center justify-center gap-1.5 cursor-pointer"
                    >
                      <Share2 className="w-4 h-4 shrink-0" />
                      <span>Share Rank</span>
                    </button>
                    <button
                      type="button"
                      onClick={handleCopyShareLink}
                      className="px-3 py-3 rounded-xl bg-white dark:bg-[#0B0E14] hover:bg-[#EEF2F6] dark:hover:bg-[#1B2230] border border-[#DFE3E8] dark:border-[#252B3B] text-[#243444] dark:text-slate-200 font-bold text-xs inline-flex items-center gap-1 cursor-pointer shrink-0"
                      title="Copy Share Link"
                    >
                      {copiedLink ? <Check className="w-4 h-4 text-[#16A34A]" /> : <Copy className="w-4 h-4" />}
                    </button>
                  </div>
                </div>

                {/* Privacy, QR Code & Theme Controls for PNG Scorecard */}
                <div className="flex flex-wrap items-center justify-between gap-2 px-3 py-2.5 rounded-xl bg-[#F8FAFC] dark:bg-[#0B0E14] border border-[#DFE3E8] dark:border-[#252B3B] text-[11px] text-[#3D4A57] dark:text-slate-300">
                  <div className="flex flex-wrap items-center gap-3">
                    <label className="inline-flex items-center gap-1.5 cursor-pointer font-semibold">
                      <input
                        type="checkbox"
                        checked={includeNameOnPng}
                        onChange={(e) => setIncludeNameOnPng(e.target.checked)}
                        className="accent-[#EA580C] rounded"
                      />
                      <span>Name &amp; Masked Roll ({result.candidateName || 'Aspirant'})</span>
                    </label>
                    <label className="inline-flex items-center gap-1.5 cursor-pointer font-semibold">
                      <input
                        type="checkbox"
                        checked={includeQrOnPng}
                        onChange={(e) => setIncludeQrOnPng(e.target.checked)}
                        className="accent-[#EA580C] rounded"
                      />
                      <QrCode className="w-3.5 h-3.5 text-[#1D6FB8] dark:text-[#38BDF8]" />
                      <span>Scan QR</span>
                    </label>
                    <button
                      type="button"
                      onClick={() => setPngTheme((t) => (t === 'dark' ? 'light' : 'dark'))}
                      className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg bg-white dark:bg-[#141822] border border-[#DFE3E8] dark:border-[#252B3B] text-[10px] font-bold text-[#243444] dark:text-slate-200 cursor-pointer"
                    >
                      {pngTheme === 'dark' ? (
                        <>
                          <Moon className="w-3 h-3 text-[#C24E0A]" />
                          <span>Dark Card</span>
                        </>
                      ) : (
                        <>
                          <Sun className="w-3 h-3 text-[#C24E0A]" />
                          <span>Light Print</span>
                        </>
                      )}
                    </button>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleDownloadScorecardPng(true)}
                    className="text-[11px] font-bold text-[#C24E0A] dark:text-[#FB923C] underline underline-offset-2 cursor-pointer"
                  >
                    {pngPreviewAsset ? 'Refresh PNG Preview' : 'Preview PNG Card →'}
                  </button>
                </div>

                {pngPreviewAsset?.dataUrl && (
                  <div className="rounded-2xl bg-[#F8FAFC] dark:bg-[#0B0E14] border border-[#DFE3E8] dark:border-[#252B3B] p-3 sm:p-4 space-y-3">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-bold text-[#C24E0A] dark:text-[#FB923C]">
                        HD Scorecard Preview (4:5 Status &amp; Telegram Ready)
                      </span>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={handleNativeSharePng}
                          className="px-2.5 py-1.5 rounded-lg bg-[#16A34A] hover:bg-[#15803D] text-white rp-keep-white text-[11px] font-bold inline-flex items-center gap-1 cursor-pointer"
                        >
                          <Share2 className="w-3.5 h-3.5" />
                          <span>Share PNG</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDownloadScorecardPng(false)}
                          className="px-2.5 py-1.5 rounded-lg bg-[#EA580C] hover:bg-[#C24E0A] text-white rp-keep-white text-[11px] font-bold inline-flex items-center gap-1 cursor-pointer"
                        >
                          <Download className="w-3.5 h-3.5" />
                          <span>Download</span>
                        </button>
                      </div>
                    </div>
                    <img
                      src={pngPreviewAsset.dataUrl}
                      alt="Generated RailwayPrep Answer Key HD Scorecard"
                      className="w-full max-w-sm mx-auto rounded-2xl border border-[#DFE3E8] dark:border-[#252B3B] shadow-2xl"
                    />
                  </div>
                )}
              </div>

              {/* Privacy-safe mapping: only shareable fields are passed —
                  candidate name and roll number never reach the card. */}
              <Suspense fallback={<div className="h-48 rounded-2xl rp-shimmer" aria-busy="true" />}>
                <ShareResultCard
                  result={{
                    examTitle: result.examTitle,
                    score: activeMeritScore,
                    maxMarks: activeMeritMax,
                    normalised: liveNormEst?.normalizedScore ?? rankReport?.normEst?.normalizedScore ?? null,
                    rank: rankReport?.shiftStats?.overall_rank ?? null,
                    rankTotal: rankReport?.shiftStats?.total_in_shift ?? null,
                    category,
                    zoneCode,
                    percentile: rankReport?.shiftStats?.percentile ?? null,
                  }}
                  shareUrl={directCheckerUrl}
                />

                <div id="friend-challenge" className="scroll-mt-32">
                  <ChallengeFriendCard
                    score={activeMeritScore}
                    maxMarks={activeMeritMax || null}
                    rank={rankReport?.shiftStats?.overall_rank ?? null}
                    rankTotal={rankReport?.shiftStats?.total_in_shift ?? null}
                    examTitle={result.examTitle}
                    challengeUrl={shareUrl}
                  />
                </div>
              </Suspense>
            </div>
          )}

          {/* TAB 4: OPTION 4 DIGIALM RESPONSE SHEET STUDIO + MOBILE RIGHT QUESTION GRID SLIDER */}
          {resultTab === 'questions' && result.questions?.length > 0 && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
              {/* Left 65% Question Audit Studio */}
              <div className="lg:col-span-8 bg-white dark:bg-[#141822] border border-[#DFE3E8] dark:border-[#252B3B] rounded-2xl p-4 sm:p-6 shadow-xs space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h3 className="text-sm sm:text-base font-black text-[#102A43] dark:text-[#F8FAFC] flex items-center gap-2">
                      <TrendingUp className="w-4 h-4 text-[#C24E0A]" />
                      <span>Digialm Response Sheet Question Inspector</span>
                    </h3>
                    <p className="text-[11px] text-[#5B6570] dark:text-slate-400">
                      Compare chosen vs official options, save mistakes to your diary, or draft an RRB objection.
                    </p>
                  </div>

                  {result.wrong > 0 && (
                    <button
                      type="button"
                      onClick={async () => {
                        const { saveWrongAnswerKeyQuestionsToMistakes } = await import('../utils/answerKeyMistakeBridge');
                        const res = saveWrongAnswerKeyQuestionsToMistakes({
                          questions: result.questions,
                          examTitle: result.examTitle,
                        });
                        setMistakeSaveFeedback(res);
                        trackEvent('answer_key_import_mistakes', { added: res.added });
                      }}
                      className="px-3.5 py-2 rounded-xl bg-[#FFF1F2] dark:bg-rose-950/50 hover:brightness-95 border border-[#F5B8C4] dark:border-rose-800/60 text-[#BE123C] dark:text-rose-300 text-[11px] font-bold inline-flex items-center gap-1.5 cursor-pointer shrink-0"
                    >
                      <Bookmark className="w-3.5 h-3.5" />
                      <span>Save {result.wrong} wrong questions to Mistake Diary</span>
                    </button>
                  )}
                </div>

                {mistakeSaveFeedback && (
                  <div className="p-3 rounded-xl bg-[#ECFDF5] dark:bg-emerald-950/50 border border-[#A7E8C5] dark:border-emerald-800/60 text-xs text-[#16A34A] dark:text-emerald-300 flex flex-wrap items-center justify-between gap-2">
                    <span>
                      ✓ {mistakeSaveFeedback.added > 0
                        ? `Added ${mistakeSaveFeedback.added} new wrong questions to your Mistake Diary (total: ${mistakeSaveFeedback.total}).`
                        : `All wrong questions are already in your Mistake Diary (total: ${mistakeSaveFeedback.total}).`}
                    </span>
                    <span className="text-[11px] font-bold">Open Mistake Diary anytime for revision.</span>
                  </div>
                )}

                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap gap-1.5 text-[11px] font-bold">
                    {[
                      { id: 'wrong', label: `Wrong (${result.wrong})` },
                      { id: 'correct', label: `Correct (${result.correct})` },
                      { id: 'bonus', label: `Bonus (${result.bonus})` },
                      { id: 'unattempted', label: `Skipped (${result.unattempted})` },
                      { id: 'all', label: `All (${result.totalQuestions})` },
                    ].map((tab) => (
                      <button
                        key={tab.id}
                        type="button"
                        onClick={() => setQFilter(tab.id)}
                        className={`px-3 py-1.5 rounded-xl border cursor-pointer transition-colors ${
                          qFilter === tab.id
                            ? 'bg-[#EA580C] text-white rp-keep-white border-[#EA580C] font-black'
                            : 'bg-[#F8FAFC] dark:bg-[#0B0E14] text-[#3D4A57] dark:text-slate-300 border-[#DFE3E8] dark:border-[#252B3B] hover:border-[#EA580C]/50'
                        }`}
                      >
                        {tab.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="relative">
                  <Search className="w-3.5 h-3.5 text-[#5B6570] dark:text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={qSearch}
                    onChange={(e) => setQSearch(e.target.value)}
                    placeholder="Filter by Question ID, Section or keyword..."
                    className="w-full pl-9 pr-3 py-2.5 rounded-xl bg-white dark:bg-[#0B0E14] border border-[#DFE3E8] dark:border-[#252B3B] text-xs text-[#102A43] dark:text-[#F8FAFC] placeholder-[#7A8794]"
                  />
                </div>

                {/* Crowd-Flagged Wrong Official Answer Consensus Strip */}
                {Object.keys(objectionData.counts || {}).length > 0 && (
                  <div className="p-3 rounded-xl bg-[#FFF1F2] dark:bg-rose-950/40 border border-[#F5B8C4] dark:border-rose-800/50 flex flex-wrap items-center gap-2 text-[11px]">
                    <span className="font-black text-[#BE123C] dark:text-rose-300 inline-flex items-center gap-1">
                      <Flame className="w-3.5 h-3.5 text-[#C24E0A]" />
                      Crowd Flagged Wrong Key QIDs:
                    </span>
                    {Object.entries(objectionData.counts)
                      .sort((a, b) => Number(b[1]) - Number(a[1]))
                      .slice(0, 5)
                      .map(([qid, cnt]) => (
                        <button
                          key={qid}
                          type="button"
                          onClick={() => {
                            setQFilter('all');
                            setQSearch(qid);
                          }}
                          className="px-2 py-0.5 rounded-lg bg-white dark:bg-[#141822] border border-[#F5B8C4] dark:border-rose-800/60 text-[#C24E0A] font-mono font-bold cursor-pointer"
                        >
                          {qid} ({cnt})
                        </button>
                      ))}
                  </div>
                )}

                <div className="space-y-2.5">
                  {filteredQuestionsAudit.length === 0 ? (
                    <div className="py-6 text-center text-xs text-[#5B6570] dark:text-slate-400">
                      No questions match this filter.
                    </div>
                  ) : (
                    filteredQuestionsAudit.slice(0, 120).map((q) => {
                      const rowKey = `${q.qNo}-${q.id}`;
                      const isExpanded = expandedQKey === rowKey;
                      const showObjDraft = objectionDraftKey === rowKey;
                      const objDraftText = `Official RRB Answer Key Objection Representation\nExam: ${result.examTitle}\nShift Date/Time: ${result.shiftDate || 'N/A'} (${result.shiftTime || 'N/A'})\nSection: ${q.section}\nQuestion ID: ${q.id}\nOfficial Answer Key Shown: Option ${q.correctOption || 'N/A'}\nCandidate Response: Option ${q.chosenOption || 'N/A'}\nQuestion Text: ${q.fullQuestion || q.snippet}\n\nJustification: As per NCERT / standard Railway reference text, the official answer marked for Question ID ${q.id} requires expert re-verification / full bonus credit due to discrepancy in question options.`;

                      return (
                        <div
                          id={`ak-q-${rowKey}`}
                          key={rowKey}
                          className="p-3.5 rounded-2xl bg-[#F8FAFC] dark:bg-[#0B0E14] border border-[#DFE3E8] dark:border-[#252B3B] space-y-2.5 text-xs scroll-mt-32"
                        >
                          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                            <div className="min-w-0 space-y-1">
                              <div className="flex flex-wrap items-center gap-1.5">
                                <span className="px-2 py-0.5 rounded bg-white dark:bg-[#141822] border border-[#DFE3E8] dark:border-[#252B3B] text-[10px] font-bold text-[#102A43] dark:text-[#F8FAFC]">
                                  Q.{q.qNo}
                                </span>
                                <span className="text-[10px] font-bold text-[#1D6FB8] dark:text-[#38BDF8]">{q.section}</span>
                                {q.status === 'wrong' && (
                                  <span className="px-1.5 py-0.5 rounded bg-[#FFF1F2] dark:bg-rose-950/60 text-[#BE123C] dark:text-rose-300 text-[10px] font-bold">
                                    Chosen {OPTION_LABELS[q.chosenOption] || q.chosenOption} → Right {OPTION_LABELS[q.correctOption] || q.correctOption}
                                  </span>
                                )}
                                {q.status === 'correct' && (
                                  <span className="px-1.5 py-0.5 rounded bg-[#ECFDF5] dark:bg-emerald-950/60 text-[#16A34A] dark:text-emerald-300 text-[10px] font-bold">
                                    ✓ Correct ({OPTION_LABELS[q.chosenOption] || q.chosenOption})
                                  </span>
                                )}
                                {q.status === 'bonus' && (
                                  <span className="px-1.5 py-0.5 rounded bg-[#FFF3EA] dark:bg-amber-950/60 text-[#C24E0A] dark:text-[#FB923C] text-[10px] font-bold">
                                    ★ Bonus / Dropped (+1)
                                  </span>
                                )}
                              </div>
                              {q.snippet ? (
                                <div className="text-[11px] sm:text-xs text-[#243444] dark:text-slate-200 leading-relaxed">
                                  {isExpanded ? q.fullQuestion || q.snippet : q.snippet}
                                  {!isExpanded && q.questionImages?.length > 0 && (
                                    <span className="ml-1.5 inline-block px-1.5 py-0.5 rounded bg-[#EEF5FC] dark:bg-[#1B2230] border border-[#BFD9F2] dark:border-[#252B3B] text-[10px] font-bold text-[#1D6FB8] dark:text-[#38BDF8]">
                                      {q.questionImages.length} img
                                    </span>
                                  )}
                                </div>
                              ) : q.questionImages?.length > 0 ? (
                                <div className="text-[11px] text-[#1D6FB8] dark:text-[#38BDF8] font-semibold">
                                  [Formula / Figure Question ({q.questionImages.length} image) — click View Opts]
                                </div>
                              ) : null}
                            </div>

                            <div className="flex flex-wrap items-center gap-1.5 shrink-0">
                              {((Array.isArray(q.options) && q.options.some(Boolean)) ||
                                (Array.isArray(q.optionImages) && q.optionImages.some(Boolean)) ||
                                (Array.isArray(q.questionImages) && q.questionImages.length > 0)) && (
                                <button
                                  type="button"
                                  onClick={() => setExpandedQKey(isExpanded ? null : rowKey)}
                                  className="px-2.5 py-1.5 rounded-xl bg-white dark:bg-[#141822] hover:bg-[#EEF2F6] dark:hover:bg-[#1B2230] border border-[#DFE3E8] dark:border-[#252B3B] text-[10px] font-extrabold text-[#243444] dark:text-slate-200 inline-flex items-center gap-1 cursor-pointer"
                                >
                                  <span>{isExpanded ? 'Hide Opts' : 'View Opts'}</span>
                                  {isExpanded ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />}
                                </button>
                              )}
                              <button
                                type="button"
                                onClick={() => handleToggleQuestionFlag(q.id)}
                                className={`px-2.5 py-1.5 rounded-xl border text-[10px] font-extrabold inline-flex items-center gap-1 cursor-pointer ${
                                  objectionData.userFlagged?.includes(String(q.id))
                                    ? 'bg-[#FFF1F2] dark:bg-rose-950/60 border-[#F5B8C4] dark:border-rose-800/60 text-[#BE123C] dark:text-rose-300'
                                    : 'bg-white dark:bg-[#141822] hover:bg-[#EEF2F6] dark:hover:bg-[#1B2230] border-[#DFE3E8] dark:border-[#252B3B] text-[#3D4A57] dark:text-slate-300'
                                }`}
                                title="Report/Flag Official Key Error in Crowd Consensus"
                              >
                                <Flame className="w-3 h-3 text-[#C24E0A]" />
                                <span>
                                  Flag ({objectionData.counts?.[String(q.id)] || 0})
                                </span>
                              </button>
                              <button
                                type="button"
                                onClick={() => setObjectionDraftKey(showObjDraft ? null : rowKey)}
                                className="px-2.5 py-1.5 rounded-xl bg-[#FFF3EA] dark:bg-[#1B2230] border border-[#F0C9A8] dark:border-[#EA580C]/40 text-[10px] font-extrabold text-[#C24E0A] dark:text-[#EA580C] inline-flex items-center gap-1 cursor-pointer"
                              >
                                <Scale className="w-3 h-3" />
                                <span>Objection</span>
                              </button>
                              <button
                                type="button"
                                onClick={async () => {
                                  try {
                                    await navigator.clipboard.writeText(q.id);
                                    setCopiedQid(q.id);
                                    setTimeout(() => setCopiedQid(null), 1600);
                                  } catch {
                                    // Ignore
                                  }
                                }}
                                className="px-2.5 py-1.5 rounded-xl bg-white dark:bg-[#141822] hover:bg-[#EEF2F6] dark:hover:bg-[#1B2230] border border-[#DFE3E8] dark:border-[#252B3B] text-[10px] font-mono font-bold text-[#1D6FB8] dark:text-[#38BDF8] inline-flex items-center gap-1 cursor-pointer"
                              >
                                {copiedQid === q.id ? <Check className="w-3 h-3 text-[#16A34A]" /> : <Copy className="w-3 h-3" />}
                                <span>ID: {q.id}</span>
                              </button>
                            </div>
                          </div>

                          {/* Expanded 4-Option Breakdown + Embedded Digialm Images & Option IDs */}
                          {isExpanded && (
                            <div className="pt-2 border-t border-[#DFE3E8] dark:border-[#252B3B] space-y-2">
                              {(q.questionImages?.length > 0 || q.imageUrl) && (
                                <div className="flex flex-wrap gap-2">
                                  {(q.questionImages?.length > 0 ? q.questionImages : [q.imageUrl]).map((imgSrc, imgIdx) => (
                                    <img
                                      key={imgIdx}
                                      src={imgSrc}
                                      alt={`Question ${q.qNo} diagram ${imgIdx + 1}`}
                                      className="max-h-48 rounded-xl bg-white dark:bg-white p-1.5 border border-[#DFE3E8]"
                                    />
                                  ))}
                                </div>
                              )}
                              <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 text-[11px]">
                                {q.options.map((opTxt, oIdx) => {
                                  const num = oIdx + 1;
                                  const opImg = q.optionImages?.[oIdx];
                                  const opId = q.optionIds?.[oIdx];
                                  const isR = q.correctOption === num;
                                  const isC = q.chosenOption === num;
                                  let cls = 'bg-white dark:bg-[#141822] border-[#DFE3E8] dark:border-[#252B3B] text-[#3D4A57] dark:text-slate-300';
                                  if (isR) cls = 'bg-[#ECFDF5] dark:bg-emerald-950/50 border-[#A7E8C5] dark:border-emerald-700 text-[#16A34A] dark:text-emerald-300 font-bold';
                                  else if (isC) cls = 'bg-[#FFF1F2] dark:bg-rose-950/50 border-[#F5B8C4] dark:border-rose-700 text-[#BE123C] dark:text-rose-300';
                                  return (
                                    <div key={num} className={`px-2.5 py-2 rounded-xl border space-y-1 ${cls}`}>
                                      <div className="flex items-start justify-between gap-2">
                                        <div className="min-w-0">
                                          <strong>{num}.</strong>{' '}
                                          {opTxt || (opImg ? 'Figure / Formula Option' : `Option ${num}`)}
                                          {isR && <span className="ml-1.5 text-[10px]">✓ Official</span>}
                                          {isC && !isR && <span className="ml-1.5 text-[10px]">✗ Yours</span>}
                                        </div>
                                        {opId && (
                                          <span className="shrink-0 font-mono text-[10px] text-[#5B6570] dark:text-slate-400">
                                            #{opId}
                                          </span>
                                        )}
                                      </div>
                                      {opImg && (
                                        <img
                                          src={opImg}
                                          alt={`Question ${q.qNo} option ${num}`}
                                          className="max-h-24 rounded-lg bg-white dark:bg-white p-1 border border-slate-300"
                                        />
                                      )}
                                    </div>
                                  );
                                })}
                              </div>
                            </div>
                          )}

                          {/* Official RRB Objection Proof Draft & Google Verify */}
                          {showObjDraft && (
                            <div className="p-3 rounded-xl bg-[#FFF3EA] dark:bg-[#1B2230] border border-[#F0C9A8] dark:border-[#EA580C]/40 space-y-2">
                              <div className="flex flex-wrap items-center justify-between gap-2">
                                <span className="text-[11px] font-bold text-[#C24E0A] dark:text-[#FB923C]">
                                  Official RRB Objection Representation Draft (QID {q.id})
                                </span>
                                <div className="flex items-center gap-2">
                                  <a
                                    href={`https://www.google.com/search?q=${encodeURIComponent(
                                      String(q.fullQuestion || q.snippet || '').replace(/^Q\.\s*\d+\s*/, '').slice(0, 120)
                                    )}`}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="px-2.5 py-1 rounded-lg bg-white dark:bg-[#141822] border border-[#DFE3E8] dark:border-[#252B3B] text-[10px] font-bold text-[#1D6FB8] dark:text-[#38BDF8] inline-flex items-center gap-1"
                                  >
                                    <span>Google Verify</span>
                                    <ExternalLink className="w-3 h-3" />
                                  </a>
                                  <button
                                    type="button"
                                    onClick={async () => {
                                      try {
                                        await navigator.clipboard.writeText(objDraftText);
                                        setCopiedObjDraft(rowKey);
                                        setTimeout(() => setCopiedObjDraft(null), 1800);
                                      } catch {
                                        // Ignore
                                      }
                                    }}
                                    className="px-2.5 py-1 rounded-lg bg-[#EA580C] text-white rp-keep-white text-[10px] font-bold inline-flex items-center gap-1 cursor-pointer"
                                  >
                                    {copiedObjDraft === rowKey ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
                                    <span>{copiedObjDraft === rowKey ? 'Copied Draft!' : 'Copy Draft'}</span>
                                  </button>
                                </div>
                              </div>
                              <pre className="text-[10px] font-mono text-[#3D4A57] dark:text-slate-300 whitespace-pre-wrap leading-relaxed bg-white dark:bg-[#141822] p-2.5 rounded-lg border border-[#DFE3E8] dark:border-[#252B3B]">
                                {objDraftText}
                              </pre>
                              <AiInlineActionCard
                                title="Check this objection"
                                subtitle="We will help you check whether challenging this answer is worthwhile and draft the objection."
                                buttonLabel="Verify with AI"
                                payloadBuilder={() => ({
                                  mode: 'answer_key_advisor',
                                  questionImage:
                                    q.imageUrl || (Array.isArray(q.questionImages) && q.questionImages[0]) || undefined,
                                  rankSummary: {
                                    exam: result.examTitle,
                                    questionId: q.id,
                                    section: q.section,
                                    disputedQuestion: q.fullQuestion || q.snippet,
                                    chosenOption: q.chosenOption,
                                    officialOption: q.correctOption,
                                  },
                                })}
                                user={user}
                                onOpenAuth={onOpenAuth}
                                onOpenPassPro={onOpenPassPro}
                                compact
                              />
                            </div>
                          )}
                        </div>
                      );
                    })
                  )}
                </div>
              </div>

              {/* Right 35% Desktop Sticky Question Jump Grid */}
              <div className="hidden lg:block lg:col-span-4 lg:sticky lg:top-28">
                <div className="bg-white dark:bg-[#141822] border border-[#DFE3E8] dark:border-[#252B3B] rounded-2xl p-4 shadow-xs space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <h4 className="text-xs font-bold uppercase tracking-wider text-[#102A43] dark:text-[#F8FAFC]">
                      Question Jump Grid ({result.questions.length})
                    </h4>
                    <span className="text-[10px] font-bold text-[#5B6570] dark:text-slate-400">Tap to jump</span>
                  </div>
                  <div className="flex flex-wrap gap-2 text-[10px] font-bold text-[#5B6570] dark:text-slate-400 pb-2 border-b border-[#DFE3E8] dark:border-[#252B3B]">
                    <span className="inline-flex items-center gap-1"><span className="h-2.5 w-2.5 rounded bg-[#16A34A]" /> Right</span>
                    <span className="inline-flex items-center gap-1"><span className="h-2.5 w-2.5 rounded bg-[#DC2626]" /> Wrong</span>
                    <span className="inline-flex items-center gap-1"><span className="h-2.5 w-2.5 rounded bg-[#EA580C]" /> Bonus/Flag</span>
                    <span className="inline-flex items-center gap-1"><span className="h-2.5 w-2.5 rounded bg-slate-300 dark:bg-slate-600" /> Skip</span>
                  </div>
                  <div className="grid grid-cols-6 gap-1.5 max-h-[58vh] overflow-y-auto pr-1">
                    {result.questions.slice(0, 150).map((q) => {
                      const isFlagged = objectionData.userFlagged?.includes(String(q.id));
                      const badgeCls = isFlagged || q.status === 'bonus'
                        ? 'bg-[#EA580C] text-white border-[#EA580C]'
                        : q.status === 'correct'
                        ? 'bg-[#16A34A] text-white border-[#16A34A]'
                        : q.status === 'wrong'
                        ? 'bg-[#DC2626] text-white border-[#DC2626]'
                        : 'bg-[#F8FAFC] dark:bg-[#0B0E14] text-[#475569] dark:text-slate-300 border-[#DFE3E8] dark:border-[#252B3B]';
                      return (
                        <button
                          key={`grid-${q.qNo}-${q.id}`}
                          type="button"
                          onClick={() => jumpToAuditQuestion(q)}
                          className={`h-8 rounded-lg border text-[11px] font-extrabold cursor-pointer transition-transform hover:scale-105 ${badgeCls}`}
                        >
                          {q.qNo}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* Mobile Right-Edge Vertical Pull Tab + Slide-Over Question Grid Drawer (< 1024px) */}
              {!qGridSliderOpen && (
                <button
                  type="button"
                  aria-label="Slide open Digialm question grid"
                  onClick={() => setQGridSliderOpen(true)}
                  className="lg:hidden fixed right-0 top-1/2 -translate-y-1/2 z-30 flex flex-col items-center justify-center gap-1.5 w-11 sm:w-12 min-h-[120px] py-3.5 px-1.5 bg-[#0F172A] hover:bg-[#1E293B] border-2 border-r-0 border-[#EA580C]/85 rp-keep-dark text-white rp-keep-white rounded-l-2xl shadow-[-6px_6px_22px_rgba(15,23,42,0.38)] cursor-pointer transition-all"
                >
                  <ChevronLeft className="w-5 h-5 text-[#FB923C] shrink-0" />
                  <span className="text-[11px] font-bold tracking-[0.16em] uppercase [writing-mode:vertical-rl] rotate-180 text-white rp-keep-white leading-none">
                    GRID
                  </span>
                  <span className="px-1.5 py-0.5 rounded-md bg-[#EA580C] text-white rp-keep-white text-[10px] font-bold tabular-nums leading-none">
                    {result.questions.length}
                  </span>
                </button>
              )}

              {qGridSliderOpen && (
                <div className="lg:hidden fixed inset-0 z-50 flex justify-end bg-black/50 backdrop-blur-[1px]">
                  <button
                    type="button"
                    aria-label="Close question grid overlay"
                    onClick={() => setQGridSliderOpen(false)}
                    className="flex-1 h-full cursor-default"
                  />
                  <div className="relative w-[82vw] max-w-[320px] h-full bg-white dark:bg-[#141822] border-l border-[#DFE3E8] dark:border-[#252B3B] p-4 flex flex-col gap-3 shadow-2xl">
                    <button
                      type="button"
                      aria-label="Collapse question grid slider"
                      onClick={() => setQGridSliderOpen(false)}
                      className="absolute -left-11 top-1/2 -translate-y-1/2 w-11 h-24 bg-[#0F172A] hover:bg-[#1E293B] border-2 border-r-0 border-[#EA580C]/85 rp-keep-dark text-white rp-keep-white rounded-l-2xl flex flex-col items-center justify-center gap-1 shadow-[-6px_6px_20px_rgba(15,23,42,0.32)] cursor-pointer transition-all"
                    >
                      <ChevronRight className="w-5 h-5 text-[#FB923C] shrink-0" />
                      <span className="text-[10px] font-bold tracking-[0.15em] uppercase [writing-mode:vertical-rl] rotate-180 text-slate-200 rp-keep-white leading-none">
                        HIDE
                      </span>
                    </button>
                    <div className="flex items-center justify-between gap-2 pb-2 border-b border-[#DFE3E8] dark:border-[#252B3B]">
                      <span className="text-xs font-bold uppercase text-[#102A43] dark:text-[#F8FAFC]">
                        Jump to Question ({result.questions.length})
                      </span>
                      <button
                        type="button"
                        onClick={() => setQGridSliderOpen(false)}
                        className="p-1.5 rounded-lg bg-[#F8FAFC] dark:bg-[#0B0E14] text-[#5B6570] dark:text-slate-300 cursor-pointer"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                    <div className="grid grid-cols-5 gap-1.5 overflow-y-auto pr-1 flex-1 content-start">
                      {result.questions.slice(0, 150).map((q) => {
                        const isFlagged = objectionData.userFlagged?.includes(String(q.id));
                        const badgeCls = isFlagged || q.status === 'bonus'
                          ? 'bg-[#EA580C] text-white border-[#EA580C]'
                          : q.status === 'correct'
                          ? 'bg-[#16A34A] text-white border-[#16A34A]'
                          : q.status === 'wrong'
                          ? 'bg-[#DC2626] text-white border-[#DC2626]'
                          : 'bg-[#F8FAFC] dark:bg-[#0B0E14] text-[#475569] dark:text-slate-300 border-[#DFE3E8] dark:border-[#252B3B]';
                        return (
                          <button
                            key={`mob-grid-${q.qNo}-${q.id}`}
                            type="button"
                            onClick={() => jumpToAuditQuestion(q)}
                            className={`h-9 rounded-lg border text-xs font-extrabold cursor-pointer ${badgeCls}`}
                          >
                            {q.qNo}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {!embeddedInPredictor && activeService === 'check' && !result && <AnswerKeyHowItWorks />}

      {/* PUBLIC DATA — open to everyone, no answer-key check or login needed. */}
      {showPublic && (
      <section id="public-data" aria-label="Public marks data" className="scroll-mt-20 space-y-5">
        <div>
          <h3 className="font-display text-lg sm:text-xl font-extrabold text-[#102A43] dark:text-[#F8FAFC]">Public Data — No Check Needed</h3>
          <p className="text-[13px] text-[#5B6570] dark:text-slate-400 mt-0.5 max-w-2xl">
            Toppers, marks distribution and category-wise ranges from students who checked here.
            Free for everyone to view and download — no answer key paste, no login.
          </p>
        </div>

        {(embeddedInPredictor || activeService === 'toppers') && (
        <div id="toppers-distribution" className="scroll-mt-20">
          <Suspense fallback={<div className="h-44 rounded-2xl rp-shimmer" aria-busy="true" />}>
            <AnswerKeyDistribution
              examPreset={activeExamPreset}
              examLabel={activePresetObj.label}
              shiftKey={result?.shiftKey || null}
              cutoffEstimate={zoneCode ? (rankReport?.threshold ?? null) : null}
              cutoffZoneCode={zoneCode || null}
              category={category}
            />
          </Suspense>
        </div>
        )}

        {(embeddedInPredictor ? !result : activeService === 'category') && (
          <div id="category-cutoff" className="scroll-mt-20">
            <Suspense fallback={<div className="h-44 rounded-2xl rp-shimmer" aria-busy="true" />}>
              <CategoryCutoffTable
                examPreset={activeExamPreset}
                examTitle={activePresetObj.label}
                zoneCode={zoneCode}
                category={category}
                score={result ? activeMeritScore : null}
                maxMarks={activePresetObj.maxMarks || null}
              />
            </Suspense>
          </div>
        )}

        {(embeddedInPredictor || activeService === 'reports') && (
        <div id="download-reports" className="scroll-mt-20 rounded-2xl bg-white dark:bg-[#141822] border border-[#DFE3E8] dark:border-[#252B3B] p-4 sm:p-6 shadow-xs space-y-3">
          <h4 className="text-sm sm:text-base font-extrabold text-[#102A43] dark:text-[#F8FAFC] flex items-center gap-2">
            <Download className="w-4 h-4 text-[#16A34A]" /> Download Reports — Free PDF &amp; CSV
          </h4>
          <p className="text-[12px] text-[#5B6570] dark:text-slate-400">For videos, blogs and classes. Every report shows its sample size, so your audience can judge the data.</p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {[
              { title: 'Toppers & distribution PDF', desc: 'Top 10, distribution and category breakdown', href: '#toppers-distribution', target: 'toppers-distribution' },
              { title: 'Category cutoff PDF & CSV', desc: 'UR, OBC, EWS, SC, ST ranges with sample size', href: '#category-cutoff', target: 'category-cutoff' },
              { title: 'Shift-wise marks report', desc: 'Shift averages and normalisation estimates', href: `/shift-wise-marks-analysis?exam=${activeExamPreset}`, route: `shift-wise-marks-analysis?exam=${activeExamPreset}` },
              { title: 'Toughest questions PDF', desc: 'Most missed questions from every shift', href: `/toughest-questions?exam=${activeExamPreset}`, route: `toughest-questions?exam=${activeExamPreset}` },
            ].map((d) => (
              <a
                key={d.title}
                href={d.href}
                onClick={(e) => { e.preventDefault(); if (d.route) goRoute(d.route); else if (embeddedInPredictor) scrollToSection(d.target); else openService(d.target === 'toppers-distribution' ? 'toppers' : 'category'); }}
                className="flex items-center justify-between gap-3 rounded-xl bg-[#F8FAFC] dark:bg-[#0B0E14] border border-[#DFE3E8] dark:border-[#252B3B] px-3.5 py-3 hover:border-[#EA580C]/60 transition-colors min-w-0"
              >
                <span className="min-w-0">
                  <span className="block text-[13px] font-extrabold text-[#102A43] dark:text-[#F8FAFC]">{d.title}</span>
                  <span className="block text-[12px] text-[#5B6570] dark:text-slate-400">{d.desc}</span>
                </span>
                <ChevronRight className="w-4 h-4 text-[#7A8794] shrink-0" aria-hidden="true" />
              </a>
            ))}
          </div>
        </div>
        )}
      </section>
      )}

      {/* Marking rule and normalisation + FAQ + Flagship Charcoal Pass Pro Strip */}
      {(embeddedInPredictor || (activeService === 'check' && !result)) && (
      <>
      <section className="rounded-2xl bg-white dark:bg-[#141822] border border-[#DFE3E8] dark:border-[#252B3B] p-4 sm:p-6 shadow-xs space-y-5">
        <div className="space-y-1.5">
          <h3 className="text-base sm:text-lg font-black text-[#102A43] dark:text-[#F8FAFC]">
            How marking and normalisation affect your result
          </h3>
          <p className="text-xs sm:text-sm text-[#3D4A57] dark:text-slate-300 leading-relaxed">
            When an exam is held in many shifts, RRB adjusts marks so that a tough shift and an easy shift are compared fairly. This adjustment is called normalisation. Your final merit is based on normalised marks, so a good score in a tough shift can move up.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
          <div className="p-4 rounded-2xl bg-[#F8FAFC] dark:bg-[#0B0E14] border border-[#DFE3E8] dark:border-[#252B3B] space-y-1.5">
            <div className="font-black text-[#16A34A] dark:text-emerald-400">+1 / -1/3 Marking Rule</div>
            <p className="text-[11px] text-[#3D4A57] dark:text-slate-300 leading-relaxed">
              Each correct answer gives <strong>+1 mark</strong> and each wrong answer deducts <strong>1/3 mark</strong>. Dropped questions give full bonus marks, and skipped questions deduct nothing.
            </p>
          </div>
          <div className="p-4 rounded-2xl bg-[#F8FAFC] dark:bg-[#0B0E14] border border-[#DFE3E8] dark:border-[#252B3B] space-y-1.5">
            <div className="font-black text-[#1D6FB8] dark:text-[#38BDF8]">Raw marks vs normalised marks</div>
            <p className="text-[11px] text-[#3D4A57] dark:text-slate-300 leading-relaxed">
              Within your own shift, rank is based on raw marks. Across all shifts, normalised marks decide the final position, so students from a tougher shift are not at a disadvantage.
            </p>
          </div>
          <div className="p-4 rounded-2xl bg-[#F8FAFC] dark:bg-[#0B0E14] border border-[#DFE3E8] dark:border-[#252B3B] space-y-1.5">
            <div className="font-black text-[#C24E0A]">Subject-wise score</div>
            <p className="text-[11px] text-[#3D4A57] dark:text-slate-300 leading-relaxed">
              Even when the official sheet shows all questions in one section, we split your score subject-wise so you can see where you lost marks.
            </p>
          </div>
        </div>

        <div className="pt-2 border-t border-[#DFE3E8] dark:border-[#252B3B] space-y-2.5">
          <div className="text-[11px] font-bold uppercase tracking-wider text-[#5B6570] dark:text-slate-400">
            Answer key checkers for each exam
          </div>
          <div className="flex flex-wrap gap-2 text-xs">
            {[
              { href: '/tools/rrb-paramedical-answer-key-calculator', route: 'tools/rrb-paramedical-answer-key-calculator', label: 'Paramedical 2026 Key Checker' },
              { href: '/tools/rrb-alp-answer-key-calculator', route: 'tools/rrb-alp-answer-key-calculator', label: 'ALP CBT-1 & 2 Checker' },
              { href: '/tools/rrb-ntpc-answer-key-calculator', route: 'tools/rrb-ntpc-answer-key-calculator', label: 'NTPC Grad & UG Checker' },
              { href: '/tools/rrb-group-d-answer-key-calculator', route: 'tools/rrb-group-d-answer-key-calculator', label: 'Group D Level-1 Checker' },
              { href: '/tools/rrb-technician-je-answer-key-calculator', route: 'tools/rrb-technician-je-answer-key-calculator', label: 'Technician & JE Checker' },
              { href: '/tools/rrb-document-verification-checker', route: 'tools/rrb-document-verification-checker', label: 'OBC/EWS DV Crucial Date Check' },
              { href: '/rrb', route: 'rrb', label: 'All 21 RRB Zones & Cutoffs' },
              { href: '/guides/21-rrb-zones-expected-cutoff-guide', route: 'guides/21-rrb-zones-expected-cutoff-guide', label: 'Expected Cutoff Guide 2026' },
            ].map((lnk) => (
              <a
                key={lnk.route}
                href={lnk.href}
                onClick={(e) => {
                  if (onNavigateRoute) {
                    e.preventDefault();
                    onNavigateRoute(lnk.route);
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }
                }}
                className="px-3 py-1.5 rounded-xl bg-[#F8FAFC] dark:bg-[#0B0E14] hover:border-[#EA580C]/60 border border-[#DFE3E8] dark:border-[#252B3B] text-[11px] font-bold text-[#1D6FB8] dark:text-[#38BDF8] transition-colors"
              >
                {lnk.label} →
              </a>
            ))}
          </div>
        </div>
      </section>

      {/* INTERACTIVE FAQ ACCORDION */}
      <div className="rounded-2xl bg-white dark:bg-[#141822] border border-[#DFE3E8] dark:border-[#252B3B] p-4 sm:p-6 shadow-xs space-y-4">
        <h3 className="text-base sm:text-lg font-black text-[#102A43] dark:text-[#F8FAFC]">
          Frequently asked questions
        </h3>
        <div className="space-y-2">
          {CHECKER_FAQS.map((item, idx) => {
            const isOpen = openFaqIdx === idx;
            return (
              <div key={item.q} className="rounded-2xl bg-[#F8FAFC] dark:bg-[#0B0E14] border border-[#DFE3E8] dark:border-[#252B3B] overflow-hidden">
                <button
                  type="button"
                  onClick={() => setOpenFaqIdx(isOpen ? -1 : idx)}
                  className="w-full px-4 py-3.5 text-left flex items-center justify-between gap-3 text-xs sm:text-sm font-extrabold text-[#102A43] dark:text-[#F8FAFC] cursor-pointer"
                >
                  <span>{item.q}</span>
                  {isOpen ? (
                    <ChevronUp className="w-4 h-4 text-[#1D6FB8] dark:text-[#38BDF8] shrink-0" />
                  ) : (
                    <ChevronDown className="w-4 h-4 text-[#5B6570] dark:text-slate-400 shrink-0" />
                  )}
                </button>
                {isOpen && (
                  <div className="px-4 pb-4 text-xs text-[#3D4A57] dark:text-slate-300 leading-relaxed border-t border-[#DFE3E8] dark:border-[#252B3B] pt-3">
                    {item.a}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Flagship Charcoal Offer Strip matching Homepage & Stitch Options 1/3/5 */}
      {!embeddedInPredictor && (
        <div className="rounded-2xl bg-gradient-to-r from-[#181B22] to-[#252936] border border-[#252B3B] rp-keep-dark p-5 sm:p-6 text-white flex flex-col lg:flex-row lg:items-center justify-between gap-4 shadow-sm">
          <div className="space-y-1">
            <span className="inline-block px-2.5 py-0.5 rounded-full bg-[#EA580C]/20 border border-[#EA580C]/40 text-[#FDBA74] text-[10px] font-bold uppercase tracking-wider">
              1 Yr + 6M Free · ₹350 → Pay ₹49 Only
            </span>
            <h3 className="text-base sm:text-xl font-extrabold text-white">
              Boost Your CBT-2 Rank with 8,300+ Mock Tests &amp; 21,483+ Solved PYQs
            </h3>
            <p className="text-xs sm:text-sm text-slate-300">
              Full-length TCS iON / Digialm interface mocks, shift-wise PYQ practice, and ₹40 Signup Bonus + free 3-month Pass when a friend buys Pass Pro.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => goRoute('mock-tests')}
              className="min-h-[42px] px-4 py-2 rounded-xl bg-[#252936] hover:bg-[#313748] border border-white/15 text-slate-100 text-xs font-extrabold cursor-pointer"
            >
              Explore Mock Tests
            </button>
            <button
              type="button"
              onClick={() => onOpenPassPro?.('answer_key_strip')}
              className="min-h-[42px] px-4 py-2 rounded-xl bg-[#EA580C] hover:bg-[#C24E0A] text-white text-xs font-bold cursor-pointer shadow-xs"
            >
              Unlock 18M Pass Pro (Pay ₹49) →
            </button>
          </div>
        </div>
      )}
      </>
      )}
    </div>
  );
}
