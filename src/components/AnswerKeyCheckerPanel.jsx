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
} from 'lucide-react';
import AiInlineActionCard from './AiInlineActionCard';
import AnswerKeyFunnel, { AnswerKeyHowItWorks } from './AnswerKeyFunnel';
import AnswerKeyDistribution from './AnswerKeyDistribution';
import PreviousChecks from './PreviousChecks';
import MeritChanceMeter from './answerKey/MeritChanceMeter';
import WhereMarksWent from './answerKey/WhereMarksWent';
import WhatIfSimulator from './answerKey/WhatIfSimulator';
import ObjectionHelper from './answerKey/ObjectionHelper';
import NextStepPlan from './answerKey/NextStepPlan';
import ShareResultCard from './answerKey/ShareResultCard';
import CompareChecks from './answerKey/CompareChecks';
import RankHistoryGraph, { appendRankSnapshot } from './answerKey/RankHistoryGraph';
import CategoryCutoffTable from './answerKey/CategoryCutoffTable';
import ChallengeFriendCard from './answerKey/ChallengeFriendCard';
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

const ZONES_LIST = RRB_ZONES.filter((z) => z.code !== 'ALL');
const isValidZone = (code) => ZONES_LIST.some((z) => z.code === code);

const OPTION_LABELS = { 1: 'A / 1', 2: 'B / 2', 3: 'C / 3', 4: 'D / 4' };

const MARKING_PRESETS = {
  rrb_standard: { id: 'rrb_standard', label: '+1 / -0.33', pos: 1, neg: 1 / 3, ruleText: 'Official RRB +1 / -0.33 Rule' },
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
  // Page starts at All Services; each tile opens exactly that service.
  // Embedded (Cutoff Predictor) keeps the checker open directly.
  const [activeService, setActiveService] = useState(() => (embeddedInPredictor ? 'check' : null));
  const [pendingScroll, setPendingScroll] = useState(null);
  const [savedHistory, setSavedHistory] = useState(() => loadAnswerKeyHistory());
  const [previousChecks, setPreviousChecks] = useState(() => loadPreviousChecks());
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
      });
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
          setPreviousChecks(savePreviousCheck({ ...check, checkedAt: Date.now() }));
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
    basePrice: 49,
    walletBalance: user ? walletBalanceInr : 10,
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
    // Friend/objection live inside the result: with a result, open the
    // check view and scroll to that section; without one, their own
    // check-first view explains the one step needed.
    if ((service === 'friend' || service === 'objection') && result) {
      setActiveService('check');
      setPendingScroll(service === 'friend' ? 'friend-challenge' : 'objection-helper');
    } else {
      setActiveService(service);
      setPendingScroll(target);
    }
    try { window.history.replaceState(null, '', `#${service}`); } catch { /* ignore */ }
    if (!target) { try { window.scrollTo({ top: 0, behavior: 'smooth' }); } catch { /* ignore */ } }
  };
  const backToServices = () => {
    setActiveService(null);
    setPendingScroll(null);
    try { window.history.replaceState(null, '', window.location.pathname + window.location.search); } catch { /* ignore */ }
    try { window.scrollTo({ top: 0, behavior: 'smooth' }); } catch { /* ignore */ }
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
      {/* HERO — Flagship Slate-Charcoal + Saffron header + exam switcher */}
      <div className="rounded-2xl bg-white dark:bg-[#141822] border border-[#DFE3E8] dark:border-[#252B3B] p-4 sm:p-6 shadow-xs space-y-3 sm:space-y-4">
        <div>
          <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-200 dark:border-emerald-800/60 text-[#16A34A] dark:text-emerald-300 text-[10px] sm:text-[11px] font-bold uppercase tracking-wide mb-2">
            <Sparkles className="w-3.5 h-3.5" />
            <span>FREE · Instant Score, Shift Rank &amp; Cutoff</span>
          </div>
          <h2 className="font-display text-[24px] leading-tight sm:text-3xl font-extrabold text-[#102A43] dark:text-[#F8FAFC]">
            {isParamedicalView
              ? 'RRB Paramedical 2026 Answer Key Checker'
              : 'Answer Key Checker'}
          </h2>
          <p className="text-sm sm:text-base text-[#5B6570] mt-1.5 leading-relaxed max-w-2xl">
            Paste your answer key link — score, shift rank and your zone cutoff estimate in seconds.
            Cutoff is decided zone-wise; All India rank is for comparison only.
          </p>
          <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs font-bold">
            <button type="button" onClick={() => { setActiveService('check'); handleLoadSample(); }} className="text-[#C24E0A] hover:underline cursor-pointer inline-flex items-center gap-1 py-1">
              <Sparkles className="w-3.5 h-3.5" /> Try a sample shift demo
            </button>
            <button type="button" onClick={handleCopyCheckerUrl} className="text-[#1D6FB8] hover:underline cursor-pointer inline-flex items-center gap-1 py-1">
              {copiedCheckerUrl ? <Check className="w-3.5 h-3.5 text-[#1E7A46]" /> : <Copy className="w-3.5 h-3.5" />}
              {copiedCheckerUrl ? 'Checker link copied' : 'Copy checker link'}
            </button>
          </div>
        </div>

        <BoardExamStageSelector
          board={selBoard} examId={selExam} stageId={selStage}
          onBoard={handleBoardChange}
          onExam={(examId) => applySelection(selBoard, examId, '')}
          onStage={(stageId) => applySelection(selBoard, selExam, stageId)}
        />

        {/* Dedicated Exam Calculator Quick Links */}
        <div className="flex flex-nowrap sm:flex-wrap items-center gap-2 pt-3 border-t border-[#DFE3E8] overflow-x-auto no-scrollbar -mx-1 px-1">
          <span className="text-[10px] font-black uppercase text-[#5B6570] mr-1 shrink-0">Exam Shortcuts:</span>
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
                  onNavigateRoute?.(item.route);
                }}
                className={`min-h-[40px] px-3 py-1.5 rounded-xl text-xs font-extrabold border transition-all cursor-pointer inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 ${
                  isCurr
                    ? 'bg-[#EA580C] text-white border-[#EA580C]'
                    : 'bg-white dark:bg-[#0B0E14] text-[#475569] dark:text-slate-300 border-[#DFE3E8] dark:border-[#252B3B] hover:border-[#EA580C]/60'
                }`}
              >
                <span>{item.label}</span>
                {item.badge && (
                  <span className="px-1.5 py-0.5 rounded bg-rose-500 text-white rp-keep-white text-[9px] font-black leading-none">
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {/* RRB Paramedical Categories Exam 2026 (CEN 05/2026) Official Login + 3-Step Guide */}
        {isParamedicalView && (
          <div className="rounded-2xl bg-white border border-[#F5B8C4] p-4 space-y-3">
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
              <div className="space-y-1">
                <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-[#FFF1F2] border border-[#F5B8C4] text-[#BE123C] text-[10px] font-black uppercase tracking-wider">
                  <Stethoscope className="w-3 h-3" />
                  <span>CEN 05/2026 • RRB Paramedical Answer Key Out (590 Posts)</span>
                </div>
                <h3 className="text-sm sm:text-base font-black text-[#102A43]">
                  Official Digialm login, then check marks and shift rank
                </h3>
                <p className="text-[11px] text-[#3D4A57] leading-relaxed">
                  <strong>Step 1:</strong> Log in on the official portal with your registration number and date of birth. <strong>Step 2:</strong> Open Candidate Response and copy the new URL, or save the page as .HTML. <strong>Step 3:</strong> Paste it below to see your marks and rank. No login is needed on RailwayPrep to check.
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2 shrink-0">
                <a
                  href={RRB_PARAMEDICAL_LOGIN_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => trackEvent('paramedical_official_login_click', { portal: '33244_103377' })}
                  className="min-h-[40px] px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-500 text-white rp-keep-white font-black text-xs inline-flex items-center gap-1.5 shadow-md transition-colors"
                >
                  <span>Step 1: Official Digialm Login</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
                <button
                  type="button"
                  onClick={handleShareTelegramGroup}
                  className="min-h-[40px] px-3.5 py-2 rounded-xl bg-[#1D6FB8] hover:bg-[#1D6FB8] text-white rp-keep-white font-black text-xs inline-flex items-center gap-1.5 cursor-pointer transition-colors"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>Share Telegram {profile?.referral_code ? '(+₹5)' : ''}</span>
                </button>
              </div>
            </div>
          </div>
        )}

      </div>

      {/* SERVICES HUB — every checker service in one organised place.
          Students check their own result; public data is open to everyone
          (YouTubers, bloggers, teachers) with no paste and no login. */}
      {!embeddedInPredictor && activeService === null && (() => {
        const examQ = `?exam=${activeExamPreset}`;
        const studentTiles = [
          { icon: FileCheck2, tint: 'bg-[#FFF3EA] text-[#C24E0A]', title: 'Check Score & Rank', desc: 'Paste link — instant marks & shift rank', href: '#check', service: 'check' },
          { icon: History, tint: 'bg-[#EEF5FC] text-[#1D6FB8]', title: 'Previous Checks', desc: previousChecks.length ? `${previousChecks.length} saved on this device — recheck in 1 tap` : 'Your checks save here automatically', href: '#previous', service: 'previous' },
          { icon: Swords, tint: 'bg-[#FFF3EA] text-[#C24E0A]', title: 'Friend Challenge', desc: result ? 'Share score & compare rank head-to-head' : 'Check first, then challenge a friend', href: '#friend', service: 'friend' },
          { icon: Flag, tint: 'bg-[#FFF1F2] text-[#BE123C]', title: 'Objection Helper', desc: result ? 'Flag wrong official answers with proof' : 'Available after you check your key', href: '#objection', service: 'objection' },
        ];
        const publicTiles = [
          { icon: TrendingUp, tint: 'bg-[#ECFDF5] text-[#1E7A46]', title: 'Cutoff Predictor', desc: 'Zone & category merit chance', href: `/cutoff-predictor${examQ}`, route: `cutoff-predictor${examQ}` },
          { icon: BarChart3, tint: 'bg-[#EEF5FC] text-[#1D6FB8]', title: 'Toppers & Distribution', desc: 'Top 10, percentiles & marks spread', href: '#toppers', service: 'toppers' },
          { icon: SlidersHorizontal, tint: 'bg-[#EEF5FC] text-[#1D6FB8]', title: 'Shift-wise Analysis', desc: 'Easy vs tough shift normalisation', href: `/shift-wise-marks-analysis${examQ}`, route: `shift-wise-marks-analysis${examQ}` },
          { icon: Flame, tint: 'bg-[#FFF1F2] text-[#BE123C]', title: 'Toughest Questions', desc: 'Most missed questions — PDF download', href: `/toughest-questions${examQ}`, route: `toughest-questions${examQ}` },
          { icon: Table2, tint: 'bg-[#EEF5FC] text-[#1D6FB8]', title: 'Category Cutoff Table', desc: 'UR, OBC, EWS, SC, ST ranges', href: '#category', service: 'category' },
          { icon: Download, tint: 'bg-[#ECFDF5] text-[#1E7A46]', title: 'Download Reports', desc: 'Free PDF & CSV for creators', href: '#reports', service: 'reports' },
        ];
        const tile = (t) => (
          <a
            key={t.title}
            href={t.href}
            onClick={(e) => { e.preventDefault(); if (t.route) goRoute(t.route); else openService(t.service); }}
            className="rounded-2xl bg-white border border-[#DFE3E8] p-3.5 sm:p-4 shadow-sm hover:border-[#BFD9F2] active:bg-[#F7F9FB] transition-colors block min-w-0"
          >
            <span className="flex items-start justify-between gap-2">
              <span className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full ${t.tint}`}>
                <t.icon className="w-5 h-5" aria-hidden="true" />
              </span>
              <ChevronRight className="w-4 h-4 text-[#7A8794] shrink-0 mt-1" aria-hidden="true" />
            </span>
            <span className="block mt-2.5 text-[14px] sm:text-[15px] font-extrabold leading-snug text-[#102A43]">{t.title}</span>
            <span className="block mt-0.5 text-[12px] leading-snug text-[#5B6570]">{t.desc}</span>
          </a>
        );
        return (
          <section aria-label="All answer key services" className="space-y-4">
            <div>
              <h3 className="font-display text-lg sm:text-xl font-extrabold text-[#102A43]">All Services</h3>
              <p className="text-[13px] text-[#5B6570] mt-0.5">Everything in one place — check your result, or open public data directly.</p>
            </div>
            <div className="space-y-2.5">
              <h4 className="text-[11px] font-black uppercase tracking-wider text-[#C24E0A]">For Students — Check Your Result</h4>
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5 sm:gap-3">{studentTiles.map(tile)}</div>
            </div>
            <div className="space-y-2.5">
              <h4 className="text-[11px] font-black uppercase tracking-wider text-[#1E7A46]">Public Data — No Check Needed</h4>
              <p className="text-[12px] text-[#5B6570] -mt-1">Open for everyone — students, YouTubers, bloggers and teachers. No answer key paste, no login.</p>
              <div className="grid grid-cols-2 lg:grid-cols-3 gap-2.5 sm:gap-3">{publicTiles.map(tile)}</div>
            </div>
          </section>
        );
      })()}

      {/* Back to All Services — clear from every opened service */}
      {!embeddedInPredictor && activeService && (
        <div className="flex items-center gap-3">
          <button type="button" onClick={backToServices} className="min-h-[44px] inline-flex items-center gap-1.5 rounded-full bg-white border border-[#DFE3E8] px-4 py-2 text-sm font-extrabold text-[#102A43] shadow-sm cursor-pointer active:bg-[#F7F9FB]">
            <ArrowLeft className="w-4 h-4" aria-hidden="true" /> All Services
          </button>
          <h3 className="font-display text-lg sm:text-xl font-extrabold text-[#102A43] truncate">{SERVICE_TITLES[activeService]}</h3>
        </div>
      )}

      {/* Friend / Objection before any check: one clear step */}
      {!embeddedInPredictor && (activeService === 'friend' || activeService === 'objection') && !result && (
        <div className="bg-white border border-[#DFE3E8] rounded-2xl p-6 sm:p-8 text-center space-y-4 shadow-sm">
          {activeService === 'friend'
            ? <Swords className="w-12 h-12 text-[#C24E0A] mx-auto" aria-hidden="true" />
            : <Flag className="w-12 h-12 text-[#BE123C] mx-auto" aria-hidden="true" />}
          <div className="text-base sm:text-lg font-black text-[#102A43]">
            {activeService === 'friend' ? 'Check your score first, then challenge a friend' : 'Check your answer key first'}
          </div>
          <p className="text-xs sm:text-sm text-[#5B6570] max-w-md mx-auto leading-relaxed">
            {activeService === 'friend'
              ? 'Paste your answer key link to get your score and rank, then share it and compare head-to-head with your friend.'
              : 'The Objection Helper lists questionable and dropped questions from your own paper, with copy-ready objection text.'}
          </p>
          <button type="button" onClick={() => openService('check')} className="min-h-[52px] px-6 py-3.5 rounded-xl bg-[#C24E0A] hover:bg-[#A84308] text-white rp-keep-white font-bold text-base cursor-pointer shadow-sm">
            Check My Score &amp; Rank
          </button>
        </div>
      )}

      {/* FRIEND VS-BATTLE CHALLENGE BANNER (When opened via ?fs= friend rank share URL) */}
      {showCheck && friendBenchmark && (
        <div className="rounded-2xl bg-white border border-[#F0C9A8] px-4 py-3 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <Swords className="w-5 h-5 text-[#C24E0A] shrink-0" />
            <div className="text-xs">
              <div className="font-black text-[#C24E0A]">
                Your friend scored {friendBenchmark.score}
                {friendBenchmark.maxMarks ? `/${friendBenchmark.maxMarks}` : ''}
                {friendBenchmark.rank ? ` · Live Rank #${friendBenchmark.rank}` : ''}
                {friendBenchmark.acc ? ` · ${friendBenchmark.acc}% accuracy` : ''}
              </div>
              <div className="text-[11px] text-[#3D4A57]">
                Paste your answer key link below to compare — see who scored more, head-to-head.
              </div>
            </div>
          </div>
          {result && (
            <span
              className={`px-3 py-1 rounded-xl text-xs font-black ${
                activeMeritScore >= friendBenchmark.score
                  ? 'bg-[#ECFDF5] text-[#1E7A46] border border-[#A7E8C5]'
                  : 'bg-[#FFF1F2] text-[#BE123C] border border-[#F5B8C4]'
              }`}
            >
              {activeMeritScore >= friendBenchmark.score
                ? `🏆 You Lead (+${(activeMeritScore - friendBenchmark.score).toFixed(2)})`
                : `⚡ Behind (${(activeMeritScore - friendBenchmark.score).toFixed(2)})`}
            </span>
          )}
        </div>
      )}

      {/* PASTE CARD — 1-action check (paste auto-checks) */}
      {showCheck && (
      <div id="check-score" className="scroll-mt-20 bg-white dark:bg-[#141822] border border-[#DFE3E8] dark:border-[#252B3B] rounded-2xl p-4 sm:p-6 shadow-xs space-y-4">
        {/* 3 Input Modes */}
        <div className="grid grid-cols-3 gap-1.5 p-1 rounded-xl bg-[#EEF2F6] dark:bg-[#0B0E14] border border-[#DFE3E8] dark:border-[#252B3B] text-[11px] font-black">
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
          <div className="space-y-3">
            <label className="text-sm font-bold text-[#102A43] block">
              Official Digialm / TCS iON answer key link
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
                      setParseError('Link received. Please select Board, Exam and CBT Stage first, then tap Check. Your score will be calculated using the rules for that exam and stage.');
                      return;
                    }
                    setUrlStatusMsg('Link pasted. Checking your score and rank...');
                    handleFetchAndCalculateUrl(rewritten);
                  }
                }}
                placeholder="Paste your answer key link here"
                className="w-full rounded-xl bg-white border border-[#E8C9B0] focus:border-[#C24E0A] focus:ring-2 focus:ring-[#C24E0A]/20 focus:outline-none pl-3.5 pr-24 py-3.5 text-sm text-[#102A43] placeholder-[#7A8794]"
              />
              <button
                type="button"
                onClick={handlePasteUrlFromClipboard}
                className="absolute right-1.5 top-1/2 -translate-y-1/2 px-3.5 py-2 rounded-lg bg-[#EEF5FC] hover:bg-[#DCECF9] text-[#C24E0A] text-sm font-bold inline-flex items-center gap-1 cursor-pointer"
              >
                <ClipboardPaste className="w-4 h-4" />
                <span>Paste</span>
              </button>
            </div>
            {answerKeyUrl.includes('cdn.digialm.com') && (
              <div className="text-[11px] text-[#1D6FB8] font-bold flex items-center gap-1.5">
                <CheckCircle2 className="w-3.5 h-3.5 text-[#1E7A46] shrink-0" />
                <span>Link accepted. You can calculate your score now.</span>
              </div>
            )}
            {urlStatusMsg && (
              <div className="text-[11px] text-[#1D6FB8] font-bold bg-[#EEF5FC] border border-[#BFD9F2] rounded-xl px-3 py-2">
                {urlStatusMsg}
              </div>
            )}

            {/* Chrome Mobile / Locked Portal 1-Tap Bookmarklet Helper */}
            <div className="rounded-xl bg-white border border-[#DFE3E8] px-3 py-2 text-[11px]">
              <button
                type="button"
                onClick={() => setShowBookmarklet((v) => !v)}
                className="w-full flex items-center justify-between text-[#3D4A57] font-bold cursor-pointer"
              >
                <span>Cannot copy the link from the official portal? Tap for help</span>
                {showBookmarklet ? <ChevronUp className="w-3.5 h-3.5 text-[#1D6FB8]" /> : <ChevronDown className="w-3.5 h-3.5 text-[#5B6570]" />}
              </button>
              {showBookmarklet && (
                <div className="mt-2 pt-2 border-t border-[#DFE3E8] space-y-2 text-[#5B6570] leading-relaxed">
                  <p>
                    On the official answer key page, use Chrome Share / Download Page to save the file, then choose Upload .HTML above. Advanced users can save this helper as a bookmark:
                  </p>
                  <div className="flex items-center gap-2">
                    <code className="flex-1 truncate px-2 py-1 rounded bg-white border border-[#DFE3E8] font-mono text-[10px] text-[#1D6FB8]">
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
                      className="px-2.5 py-1 rounded-lg bg-[#EEF5FC] border border-[#BFD9F2] text-[#1D6FB8] text-[10px] font-black cursor-pointer shrink-0"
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
              className="w-full py-3 rounded-2xl bg-[#C24E0A] hover:brightness-105 text-white rp-keep-white font-black text-xs flex items-center justify-center gap-2 cursor-pointer shadow-md shadow-[#C24E0A]/20"
            >
              <Upload className="w-4 h-4" />
              <span>{fileName ? `Loaded: ${fileName.slice(0, 28)} (Change)` : 'Upload Saved Digialm .HTML File'}</span>
            </button>
            <textarea
              rows={4}
              value={rawInput}
              onChange={(e) => setRawInput(e.target.value)}
              placeholder="Or paste the response sheet HTML / text copied from Chrome here..."
              className="w-full rounded-2xl bg-white border border-[#DFE3E8] focus:border-[#BFD9F2] focus:outline-none p-3 text-xs font-mono text-[#243444]"
            />
          </div>
        )}

        {/* MODE 3: QUICK MANUAL SCORE RANK CHECK */}
        {inputTab === 'manual' && (
          <div className="space-y-3 p-3.5 rounded-2xl bg-white border border-[#DFE3E8]">
            <div className="rounded-xl bg-[#EEF5FC] border border-[#BFD9F2] px-3 py-2 text-xs font-bold text-[#102A43]">
              {selectionComplete
                ? `${activePresetObj.label} · Max ${selectedStage.maxMarks} marks`
                : 'Select Board, Exam and CBT Stage above. Your rank will be calculated within that pool.'}
            </div>
            <div className="grid grid-cols-2 gap-2.5">
              <div>
                <label className="text-[11px] font-bold text-[#5B6570] block mb-1">Shift Date / Label</label>
                <input
                  type="text"
                  value={manualShiftLabel}
                  onChange={(e) => setManualShiftLabel(e.target.value)}
                  placeholder="16 Mar 2026 Shift 1"
                  className="w-full rounded-xl bg-white border border-[#DFE3E8] px-3 py-2 text-xs font-bold text-[#102A43]"
                />
              </div>
              <div>
                <label className="text-[11px] font-bold text-[#5B6570] block mb-1">
                  Raw Score (0–{selectedStage?.maxMarks || activePresetObj.maxMarks})
                </label>
                <input
                  type="number"
                  step="0.33"
                  min="0"
                  max={selectedStage?.maxMarks || activePresetObj.maxMarks}
                  value={manualScoreInput}
                  onChange={(e) => setManualScoreInput(e.target.value)}
                  className="w-full rounded-xl bg-white border border-[#DFE3E8] px-3 py-2 text-xs font-black text-[#1D6FB8]"
                />
              </div>
            </div>
          </div>
        )}

        {pendingMismatch && (
          <div className="rounded-2xl border border-[#F0C9A8] bg-[#FEF6E7] p-4 space-y-3" role="alert">
            <p className="text-sm font-extrabold text-[#92400E]">Your sheet and selection do not match</p>
            <p className="text-xs leading-relaxed text-[#78350F]">
              Aapne chuna: <b>{activePresetObj.label}</b> ({selectedStage?.totalQuestions} questions).
              The sheet is titled: <b>{pendingMismatch.sheetTitle || 'exam name not found'}</b> ({pendingMismatch.sheetQuestions} questions).
              {pendingMismatch.detected ? ` This appears to be ${pendingMismatch.detected.exam.label} · ${pendingMismatch.detected.stage.label}.` : ''}
              {' '}An incorrect selection will produce an incorrect score and rank pool.
            </p>
            <div className="flex flex-wrap gap-2">
              {pendingMismatch.detected && pendingMismatch.detected.board === 'rrb' && (
                <button type="button" className="min-h-[44px] px-4 py-2.5 rounded-xl bg-[#102A43] text-white rp-keep-white text-sm font-bold cursor-pointer"
                  onClick={() => {
                    const d = pendingMismatch.detected;
                    applySelection(d.board, d.examId, d.stageId);
                    const pm = pendingMismatch;
                    setTimeout(() => evaluateHtmlInput(pm.text, pm.mode, pm.sourceKind, pm.mr, pm.bonus, pm.link, { confirmMismatch: true, presetOverride: d.stage.preset }), 0);
                  }}>
                  Use the exam on the sheet — {pendingMismatch.detected.exam.label} {pendingMismatch.detected.stage.label}
                </button>
              )}
              <button type="button" className="min-h-[44px] px-4 py-2.5 rounded-xl bg-white border border-[#E8C9B0] text-[#102A43] text-sm font-bold cursor-pointer"
                onClick={() => {
                  const pm = pendingMismatch;
                  evaluateHtmlInput(pm.text, pm.mode, pm.sourceKind, pm.mr, pm.bonus, pm.link, { confirmMismatch: true });
                }}>
                My selection is correct — check with this selection
              </button>
            </div>
          </div>
        )}

        {/* SUBMIT & RESET */}
        <div className="flex gap-2.5">
          <button
            type="button"
            disabled={fetchingUrl || !selectionComplete}
            onClick={() => {
              if (inputTab === 'url') handleFetchAndCalculateUrl();
              else if (inputTab === 'html') evaluateHtmlInput(rawInput, markingMode, 'manual_calculate');
              else computeManualResult();
            }}
            className="flex-1 min-h-[50px] py-3.5 px-4 rounded-xl bg-[#EA580C] hover:bg-[#C24E0A] disabled:opacity-60 text-white rp-keep-white font-bold text-base cursor-pointer shadow-xs transition-colors"
          >
            {fetchingUrl
              ? 'Checking your answer key…'
              : !selectionComplete
              ? 'Select Exam and CBT Stage First'
              : inputTab === 'manual'
              ? 'Check My Rank & Cutoff'
              : 'Check My Score & Rank'}
          </button>
          {result && (
            <button
              type="button"
              onClick={handleReset}
              className="px-3.5 py-3 rounded-xl bg-white hover:bg-[#EEF2F6] border border-[#DFE3E8] text-[#3D4A57] font-bold text-xs cursor-pointer"
              title="Reset"
            >
              <RotateCcw className="w-4 h-4" />
            </button>
          )}
        </div>

        <details className="group rounded-xl border border-[#DFE3E8] bg-white">
          <summary className="flex min-h-[48px] cursor-pointer list-none items-center justify-between gap-2 px-4 py-3 text-sm font-bold text-[#102A43] [&::-webkit-details-marker]:hidden">
            <span>Category &amp; zone</span>
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#5B6570] whitespace-nowrap shrink-0">
              {category} · {zoneCode || 'Select zone'}
              <ChevronDown className="w-4 h-4 transition-transform group-open:rotate-180" />
            </span>
          </summary>
          <div className="space-y-3 border-t border-[#DFE3E8] p-3">
            {detectedFromSheet ? (
              <p className="text-xs font-semibold text-[#1E7A46]">Detected from your answer key: {detectedFromSheet}. Tap to correct if needed.</p>
            ) : (
              <p className="text-xs text-[#5B6570]">Your answer key sheet does not contain category or applied zone, so select them once — we will remember them on this device.</p>
            )}
        {/* MARKING RULES (Only for URL/HTML modes) */}
        {inputTab !== 'manual' && (
          <details className="rounded-2xl border border-[#DFE3E8] bg-white">
            <summary className="cursor-pointer list-none px-3.5 py-2.5 text-xs font-bold text-[#5B6570] [&::-webkit-details-marker]:hidden">Advanced marking options</summary>
          <div className="p-3.5 pt-1 space-y-2.5">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
              <span className="font-bold text-[#3D4A57]">Marking rule (official rule is selected):</span>
              <div className="flex flex-wrap items-center gap-1 bg-white p-1 rounded-xl border border-[#DFE3E8]">
                {Object.values(MARKING_PRESETS).map((mp) => (
                  <button
                    key={mp.id}
                    type="button"
                    onClick={() => handleRuleChange(mp.id, countMarkedReview, countBonus)}
                    className={`px-2 py-1 rounded-lg text-[10px] font-black cursor-pointer ${
                      markingMode === mp.id ? 'bg-[#C24E0A] text-white rp-keep-white' : 'text-[#5B6570] hover:text-[#102A43]'
                    }`}
                  >
                    {mp.label}
                  </button>
                ))}
              </div>
            </div>
            <div className="flex flex-wrap gap-3 text-[11px] text-[#3D4A57]">
              <label className="inline-flex items-center gap-1.5 cursor-pointer">
                <input
                  type="checkbox"
                  checked={countMarkedReview}
                  onChange={(e) => handleRuleChange(markingMode, e.target.checked, countBonus)}
                  className="accent-[#C24E0A] rounded"
                />
                <span>Count Marked-for-Review</span>
              </label>
              <label className="inline-flex items-center gap-1.5 cursor-pointer">
                <input
                  type="checkbox"
                  checked={countBonus}
                  onChange={(e) => handleRuleChange(markingMode, countMarkedReview, e.target.checked)}
                  className="accent-[#C24E0A] rounded"
                />
                <span>Award Dropped Bonus</span>
              </label>
            </div>
          </div>
          </details>
        )}

        {/* RANK & RESERVATION CONTROLS */}
        <div className="p-4 rounded-2xl bg-white border border-[#DFE3E8] space-y-3">
          <div className="text-[11px] font-black uppercase text-[#1D6FB8] tracking-wider flex items-center gap-1.5">
            <Trophy className="w-3.5 h-3.5" />
            <span>Your category and zone (for rank and cutoff)</span>
          </div>

          <div>
            <label className="text-[10px] font-bold text-[#5B6570] block mb-1">Your category</label>
            <div className="grid grid-cols-5 gap-1">
              {CUTOFF_CATEGORIES.map((c) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => setCategory(c)}
                  className={`py-1.5 rounded-lg text-[11px] font-black border cursor-pointer ${
                    category === c
                      ? 'bg-[#C24E0A] text-white rp-keep-white border-[#1D6FB8]'
                      : 'bg-white text-[#3D4A57] border-[#DFE3E8] hover:border-[#DFE3E8]'
                  }`}
                >
                  {c}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            <div>
              <label className="text-[10px] font-bold text-[#5B6570] block mb-1">Reservation (PwBD / Ex-Servicemen)</label>
              <select
                value={reservation}
                onChange={(e) => setReservation(e.target.value)}
                className="w-full rounded-xl bg-white border border-[#DFE3E8] px-2.5 py-2 text-xs font-bold text-[#102A43]"
              >
                {HORIZONTAL_RESERVATIONS.map((r) => (
                  <option key={r.id} value={r.id}>
                    {r.label}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="text-[10px] font-bold text-[#5B6570] block mb-1">Your RRB zone</label>
              <select
                value={zoneCode}
                onChange={(e) => setZoneCode(e.target.value)}
                className="w-full rounded-xl bg-white border border-[#DFE3E8] px-2.5 py-2 text-xs font-bold text-[#102A43]"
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
          </div>


          {activeExamPreset === 'paramedical-2026' && (
            <div>
              <label className="text-[10px] font-bold text-[#1D6FB8] block mb-1">
                Paramedical post
              </label>
              <select
                value={paramedicalPostId}
                onChange={(e) => setParamedicalPostId(e.target.value)}
                className="w-full rounded-xl bg-white border border-[#BFD9F2] px-2.5 py-2 text-xs font-bold text-[#102A43]"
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

          </div>
        </details>

        {parseError && (
          <div className="p-3 rounded-xl bg-[#FFF1F2] border border-[#F5B8C4] text-xs text-[#BE123C] flex items-start gap-2">
            <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
            <span>{parseError}</span>
          </div>
        )}


        <div className="text-[13px] leading-relaxed text-[#5B6570] flex items-start gap-2">
          <Lock className="w-4 h-4 text-[#1E7A46] shrink-0 mt-0.5" />
          <span>Your data stays private. We never share your response sheet, and your roll number and name stay in your browser only.</span>
        </div>
      </div>

      )}

      {/* Rank-change khabar: in-app only, probed quietly on revisit */}
      {showPrevious && (
      <>
      <RankChangeBanner onRecheck={handleRecheckPrevious} onMoved={() => setPreviousChecks(loadPreviousChecks())} />

      {/* Previous checks: multiple students, remembered on this device */}
      {!previousChecks.length && !embeddedInPredictor && (
        <div className="bg-white border border-[#DFE3E8] rounded-2xl p-6 sm:p-8 text-center space-y-4 shadow-sm">
          <History className="w-12 h-12 text-[#1D6FB8] mx-auto" aria-hidden="true" />
          <div className="text-base sm:text-lg font-black text-[#102A43]">No previous checks yet</div>
          <p className="text-xs sm:text-sm text-[#5B6570] max-w-md mx-auto leading-relaxed">
            Every check saves here automatically with the student name and exam — yours, a friend&apos;s or a family member&apos;s. Recheck the latest rank in 1 tap, nothing to fill again.
          </p>
          <button type="button" onClick={() => openService('check')} className="min-h-[52px] px-6 py-3.5 rounded-xl bg-[#C24E0A] hover:bg-[#A84308] text-white rp-keep-white font-bold text-base cursor-pointer shadow-sm">
            Check My Score &amp; Rank
          </button>
        </div>
      )}
      <div id="previous-checks" className="scroll-mt-20">
      <PreviousChecks
        checks={previousChecks}
        busyId={busyRecheckId}
        onRecheck={handleRecheckPrevious}
        onDelete={(id) => setPreviousChecks(deletePreviousCheck(id))}
        onClearAll={() => setPreviousChecks(clearPreviousChecks())}
        onRename={(id, nickname) => setPreviousChecks(updatePreviousCheck(id, { nickname }))}
      />
      </div>
      </>
      )}

      {/* RESULT — glance card, tab bar, grouped sections */}

        {showCheck && (
        <div className="space-y-5">
          {result ? (
            <>
              {/* RESULT TAB BAR — sticky pill tabs jump to grouped sections */}
              <div className="sticky top-14 sm:top-16 z-20 -mx-1 px-1 py-2 bg-[#F5F8FC]/95 backdrop-blur-md">
                <div className="flex gap-1.5 overflow-x-auto no-scrollbar" role="tablist" aria-label="Result sections">
                  {[
                    { id: 'overview', label: 'Overview', target: 'result-overview' },
                    { id: 'rank-cutoff', label: 'Rank & Cutoff', target: 'category-cutoff' },
                    { id: 'analysis', label: 'Analysis', target: 'result-analysis' },
                    { id: 'share', label: 'Share', target: 'result-share' },
                  ].map((t) => (
                    <button
                      key={t.id}
                      type="button"
                      role="tab"
                      aria-selected={resultTab === t.id}
                      onClick={() => { setResultTab(t.id); scrollToSection(t.target); }}
                      className={`min-h-[40px] px-4 py-2 rounded-full text-[13px] font-extrabold whitespace-nowrap cursor-pointer transition-colors ${
                        resultTab === t.id
                          ? 'bg-[#102A43] text-white rp-keep-white'
                          : 'bg-white text-[#3D4A57] border border-[#DFE3E8] hover:text-[#102A43]'
                      }`}
                    >
                      {t.label}
                    </button>
                  ))}
                </div>
              </div>
              {/* TOP SCORECARD CARD */}
              <div id="result-overview" className="scroll-mt-32 bg-white border border-[#DFE3E8] rounded-2xl p-4 sm:p-6 shadow-sm space-y-5">
                {/* Result glance: score, rank and cutoff verdict */}
                <div className="grid grid-cols-3 gap-2 text-center" aria-label="Result summary">
                  <div className="rounded-xl bg-[#FFF3EA] border border-[#F0C9A8] px-2 py-3 min-w-0">
                    <div className="text-[10px] font-bold uppercase tracking-wide text-[#5B6570]">{result.meritSummary ? 'Part A Score (Merit)' : 'Your Score'}</div>
                    <div className="text-xl sm:text-2xl font-extrabold text-[#102A43] tabular-nums truncate">{activeMeritScore}<span className="text-xs font-semibold text-[#5B6570]"> / {activeMeritMax}</span></div>
                  </div>
                  <div className="rounded-xl bg-[#EEF5FC] border border-[#BFD9F2] px-2 py-3 min-w-0">
                    <div className="text-[10px] font-bold uppercase tracking-wide text-[#5B6570]">Shift Rank</div>
                    <div className="text-xl sm:text-2xl font-extrabold text-[#102A43] tabular-nums truncate">
                      {rankReport?.shiftStats?.overall_rank ? `#${Number(rankReport.shiftStats.overall_rank).toLocaleString('en-IN')}` : rankLoading ? '...' : '—'}
                    </div>
                  </div>
                  <div className="rounded-xl bg-[#F7F9FB] border border-[#DFE3E8] px-2 py-3 min-w-0">
                    <div className="text-[10px] font-bold uppercase tracking-wide text-[#5B6570]">Zone Cutoff Estimate</div>
                    <div className={`text-[13px] sm:text-base font-extrabold leading-tight pt-1 ${zoneCode && rankReport?.threshold != null ? (activeMeritScore >= rankReport.threshold ? 'text-[#1E7A46]' : 'text-[#BE123C]') : 'text-[#5B6570]'}`}>
                      {!zoneCode ? 'Select zone' : rankReport?.threshold != null ? (activeMeritScore >= rankReport.threshold ? 'Above estimate' : 'Below estimate') : rankLoading ? 'Checking...' : '—'}
                    </div>
                  </div>
                </div>

                <MeritChanceMeter
                  result={result}
                  rankReport={zoneCode ? rankReport : null}
                  category={category}
                  zoneCode={zoneCode}
                  normalisedScore={liveNormEst?.normalizedScore ?? null}
                  rankLoading={rankLoading}
                />

                {!zoneCode && (
                  <div className="rounded-xl bg-[#FFF3EA] border border-[#F0C9A8] p-3.5 space-y-2.5">
                    <div className="text-sm font-bold text-[#102A43]">Select your RRB zone to see zone rank &amp; cutoff</div>
                    <p className="text-xs text-[#5B6570]">Cutoff is decided zone-wise in RRB recruitment, so choose the one zone you applied from. All India rank is for comparison only and does not decide selection.</p>
                    <div className="flex flex-wrap gap-1.5">
                      {ZONES_LIST.map((z) => (
                        <button key={z.code} type="button" onClick={() => setZoneCode(z.code)} className="min-h-[36px] px-2.5 py-1.5 rounded-full bg-white border border-[#E8C9B0] text-xs font-bold text-[#102A43] cursor-pointer">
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
                  className="w-full flex items-center justify-between gap-3 rounded-xl bg-[#102A43] px-4 py-3 text-left text-white cursor-pointer"
                >
                  <span>
                    <span className="block text-[14px] font-extrabold">Cutoff Predictor — will {activeMeritScore} marks clear your zone cutoff?</span>
                    <span className="block text-[12px] text-[#C9DCEC]">Estimated range from real student scores, distribution and marks analysis PDF.</span>
                  </span>
                  <ArrowUpRight className="w-5 h-5 shrink-0" aria-hidden="true" />
                </button>
                )}

                <button
                  type="button"
                  onClick={() => {
                    const sp = new URLSearchParams({ exam: activePresetObj.id, ...(result.shiftKey ? { shift: result.shiftKey } : {}) });
                    if (onNavigateRoute) onNavigateRoute(`shift-wise-marks-analysis?${sp.toString()}`);
                    else window.location.href = `/shift-wise-marks-analysis?${sp.toString()}`;
                  }}
                  className="w-full flex items-center justify-between gap-3 rounded-xl border border-[#C3CCD4] bg-white px-4 py-3 text-left cursor-pointer"
                >
                  <span>
                    <span className="block text-[14px] font-extrabold text-[#102A43]">See shift-wise analysis — was your shift easy or tough?</span>
                    <span className="block text-[12px] text-[#5B6570]">Shift average marks and estimated normalisation change from real student scores. Your shift is highlighted.</span>
                  </span>
                  <ArrowUpRight className="w-5 h-5 shrink-0 text-[#C24E0A]" aria-hidden="true" />
                </button>

                <button
                  type="button"
                  onClick={() => {
                    const sp = new URLSearchParams({ exam: activePresetObj.id });
                    if (onNavigateRoute) onNavigateRoute(`toughest-questions?${sp.toString()}`);
                    else window.location.href = `/toughest-questions?${sp.toString()}`;
                  }}
                  className="w-full flex items-center justify-between gap-3 rounded-xl border border-[#F3C6C6] bg-[#FDF2F2] px-4 py-3 text-left cursor-pointer"
                >
                  <span>
                    <span className="block text-[14px] font-extrabold text-[#102A43]">Toughest questions from every shift — download or attempt as mock</span>
                    <span className="block text-[12px] text-[#5B6570]">Chapter-wise and topic-wise, with the % of students who got each question correct. PDF with answers, free.</span>
                  </span>
                  <ArrowUpRight className="w-5 h-5 shrink-0 text-[#B42318]" aria-hidden="true" />
                </button>

                {/* Official RRB / Digialm Board Header Banner (extracted directly from sheet) */}
                {result.examBannerUrl && (
                  <div className="p-2.5 rounded-2xl bg-white border border-[#DFE3E8] shadow-inner flex items-center justify-center overflow-hidden">
                    <img
                      src={result.examBannerUrl}
                      alt={result.examOrgTitle || result.examTitle || 'Official RRB Header'}
                      className="max-h-16 sm:max-h-20 w-auto max-w-full object-contain"
                    />
                  </div>
                )}

                {/* Private Candidate Metadata Banner */}
                {(result.rollNumber || result.shiftDate || result.shiftTime || result.venue) && (
                  <div className="p-3 rounded-2xl bg-white border border-[#DFE3E8] grid grid-cols-2 sm:grid-cols-4 gap-2 text-[11px]">
                    {result.rollNumber && (
                      <div>
                        <span className="text-[#5B6570] block text-[10px]">Roll No (Private)</span>
                        <strong className="text-[#102A43] font-mono">{result.rollNumber}</strong>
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
                    <div className="text-[11px] font-black uppercase text-[#1D6FB8] tracking-wider">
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
                    <div className="p-4 rounded-2xl bg-[#F7F9FB] border border-[#A7E8C5] shadow-lg">
                      <div className="text-[10px] font-black uppercase tracking-wider text-[#1E7A46]">
                        Raw Marks
                      </div>
                      <div className="text-3xl sm:text-4xl font-black text-[#102A43] mt-1 tabular-nums">
                        {activeMeritScore}{' '}
                        <span className="text-base text-[#5B6570] font-semibold">/ {activeMeritMax}</span>
                      </div>
                      <div className="text-[10px] text-[#5B6570] mt-1">
                        Official Response Score
                      </div>
                    </div>

                    {(liveNormEst || rankReport?.normEst) && (() => {
                      const normObj = liveNormEst || rankReport.normEst;
                      return (
                        <div className="p-4 rounded-2xl bg-[#F7F9FB] border border-[#BFD9F2] shadow-lg">
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-[10px] font-black uppercase tracking-wider text-[#1D6FB8]">
                              Normalization Mark
                            </span>
                            <span className="px-2 py-0.5 rounded-full bg-[#EEF5FC] border border-[#BFD9F2] text-[9px] font-black text-[#1D6FB8]">
                              {normObj.boost >= 0 ? `+${normObj.boost}` : normObj.boost} Shift Diff
                            </span>
                          </div>
                          <div className="text-3xl sm:text-4xl font-black text-[#1D6FB8] mt-1 tabular-nums">
                            {normObj.normalizedScore}{' '}
                            <span className="text-base text-[#5B6570] font-semibold">/ {activeMeritMax}</span>
                          </div>
                          <div className="text-[10px] text-[#5B6570] mt-1">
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
                      <div className={`rounded-2xl border p-4 space-y-3 ${passed ? 'bg-[#F0FAF4] border-[#A7E8C5]' : 'bg-[#FDF2F2] border-[#F3C6C6]'}`}>
                        <div className="grid grid-cols-2 gap-2 text-center">
                          <div className="rounded-xl bg-white border border-[#DFE3E8] px-2 py-3">
                            <div className="text-[10px] font-bold uppercase tracking-wide text-[#5B6570]">Part A — Merit</div>
                            <div className="text-xl font-extrabold text-[#102A43] tabular-nums">{ms.rawScore}<span className="text-xs font-semibold text-[#5B6570]"> / {ms.maxMarks}</span></div>
                            <div className="text-[11px] text-[#5B6570]">Rank and zone cutoff are based on this score</div>
                          </div>
                          <div className="rounded-xl bg-white border border-[#DFE3E8] px-2 py-3">
                            <div className="text-[10px] font-bold uppercase tracking-wide text-[#5B6570]">Part B — Qualifying (Trade)</div>
                            <div className={`text-xl font-extrabold tabular-nums ${passed ? 'text-[#1E7A46]' : 'text-[#BE123C]'}`}>{ms.qualifyingScore}<span className="text-xs font-semibold text-[#5B6570]"> / {ms.qualifyingMaxMarks}</span></div>
                            <div className="text-[11px] text-[#5B6570]">{ms.qualifyingPct}% · Qualifying: 35% ({ms.qualifyingThresholdMarks ?? 26.25} marks, sab categories)</div>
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
                      <div className="flex flex-wrap items-center justify-between gap-2 px-3 py-2 rounded-xl bg-white border border-[#DFE3E8] text-[11px]">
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
                    <div className="p-2.5 sm:p-3 rounded-2xl bg-white border border-[#A7E8C5] min-w-0">
                      <div className="text-[10px] text-[#5B6570]">Right</div>
                      <div className="text-lg font-black text-[#1E7A46]">
                        {result.correct}
                        {result.bonus > 0 && (
                          <span className="text-xs text-[#C24E0A] ml-1">+{result.bonus}</span>
                        )}
                      </div>
                    </div>
                    <div className="p-3 rounded-2xl bg-white border border-[#F5B8C4]">
                      <div className="text-[10px] text-[#5B6570]">Wrong</div>
                      <div className="text-lg font-black text-[#BE123C]">{result.wrong}</div>
                    </div>
                    <div className="p-3 rounded-2xl bg-white border border-[#F0C9A8]">
                      <div className="text-[10px] text-[#5B6570]">Bonus</div>
                      <div className="text-lg font-black text-[#C24E0A]">{result.bonus}</div>
                    </div>
                    <div className="p-3 rounded-2xl bg-white border border-[#DFE3E8]">
                      <div className="text-[10px] text-[#5B6570]">Skipped</div>
                      <div className="text-lg font-black text-[#243444]">{result.unattempted}</div>
                    </div>
                  </div>
                )}

                {/* LIVE CROWDSOURCED SHIFT RANK + ZONE CUTOFF VERDICT */}
                {rankReport && (
                  <div className="p-4 rounded-2xl bg-white border border-[#BFD9F2] space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="text-[11px] font-black uppercase text-[#1D6FB8] flex items-center gap-1.5">
                        <Users className="w-3.5 h-3.5" />
                        <span>Your rank — zone rank is selection-relevant, All India is comparison only</span>
                      </span>
                      <div className="flex flex-wrap items-center gap-1.5">
                        <div className="inline-flex rounded-lg bg-white border border-[#DFE3E8] p-0.5 text-[10px] font-bold">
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
                                  : 'text-[#5B6570] hover:text-[#243444]'
                              }`}
                            >
                              {m.label}
                            </button>
                          ))}
                        </div>
                        <span className="px-2 py-0.5 rounded-md bg-white border border-[#DFE3E8] text-[10px] font-bold text-[#3D4A57]">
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
                                <span className="text-xs font-black text-[#102A43] flex items-center gap-1.5">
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
                                      className={`px-3 py-2.5 rounded-xl bg-white border ${st.row} flex items-center justify-between gap-2.5`}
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
                                            <span className="px-1.5 py-0.5 rounded bg-[#ECFDF5] text-[#1E7A46] text-[9px] font-black">
                                              ↑ +{card.rankJump.toLocaleString('en-IN')}
                                            </span>
                                          )}
                                        </div>
                                        <div className="flex flex-wrap items-center gap-1.5 text-[10px] text-[#5B6570]">
                                          <span>
                                            Out of <strong className="text-[#243444]">{Number(card.outOf || 0).toLocaleString('en-IN')}</strong>
                                          </span>
                                          {card.topPctLabel && (
                                            <span className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded bg-[#ECFDF5] border border-[#A7E8C5] text-[9px] font-black text-[#1E7A46]">
                                              <ArrowUpRight className="w-2.5 h-2.5" />
                                              {card.topPctLabel}
                                            </span>
                                          )}
                                          <span className="text-[9px] uppercase tracking-wider text-[#5B6570] font-bold">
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
                        <div className="text-xs font-black mt-0.5 flex items-center gap-1">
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
                        className="px-3 py-1.5 rounded-xl bg-white hover:bg-[#EEF2F6] border border-[#DFE3E8] text-[11px] font-black text-[#1D6FB8] inline-flex items-center gap-1 cursor-pointer"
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
                            className="px-2.5 py-1.5 rounded-lg bg-white border border-[#DFE3E8] flex items-center justify-between gap-2"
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
                          <div className="text-[11px] font-black text-[#102A43]">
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
                      <thead className="bg-white text-[#1D6FB8] font-black uppercase text-[10px]">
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
                      <tbody className="divide-y divide-slate-800/80 bg-white">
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
                                    className={`ml-1.5 inline-block px-1.5 py-0.5 rounded text-[9px] font-black ${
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
                        <tr className="bg-[#FFF3EA] text-[#102A43] font-black">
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
                    <div className="px-3.5 py-2.5 border-b border-[#BFD9F2] flex flex-wrap items-center justify-between gap-2 bg-white">
                      <span className="text-xs font-black text-[#1D6FB8] flex items-center gap-1.5">
                        <Sparkles className="w-3.5 h-3.5" />
                        <span>Subject-wise score</span>
                      </span>
                      <span className="text-[10px] text-[#5B6570]">
                        Digialm lumped {result.totalQuestions} Qs under 1 section — classified across Maths, Reasoning, Science &amp; GA
                      </span>
                    </div>
                    <table className="w-full min-w-[580px] text-left text-xs">
                      <thead>
                        <tr className="text-[10px] uppercase tracking-wider text-[#5B6570] bg-white border-b border-[#DFE3E8]">
                          <th className="px-3 py-2">Subject</th>
                          <th className="px-2 py-2 text-center">Qs</th>
                          <th className="px-2 py-2 text-center text-[#1E7A46]">Right</th>
                          <th className="px-2 py-2 text-center text-[#BE123C]">Wrong</th>
                          <th className="px-2 py-2 text-center">Skip</th>
                          <th className="px-2 py-2 text-center">Acc %</th>
                          <th className="px-3 py-2 text-right">Net Score</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-800/70">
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

                {/* ACTION & VIRAL SHARE BUTTONS */}
                <div className="space-y-3">
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                    <div className="flex gap-1.5">
                      <button
                        type="button"
                        disabled={downloadingPng}
                        onClick={() => handleDownloadScorecardPng(false)}
                        className="flex-1 py-3 px-3 rounded-xl bg-gradient-to-r from-[#C24E0A] to-orange-500 hover:brightness-105 disabled:opacity-60 text-[#102A43] font-black text-xs flex items-center justify-center gap-1.5 cursor-pointer shadow-lg shadow-amber-950/40"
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
                        className="px-3 py-3 rounded-xl bg-white hover:bg-[#EEF2F6] border border-[#F0C9A8] text-[#C24E0A] font-bold text-xs inline-flex items-center justify-center cursor-pointer shrink-0"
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
                      className="py-3 px-3 rounded-xl bg-white hover:bg-[#EEF2F6] border border-[#BFD9F2] text-[#1D6FB8] font-black text-xs flex items-center justify-center gap-1.5 cursor-pointer"
                    >
                      <FileText className="w-4 h-4 shrink-0" />
                      <span>Save Clean A4 PDF</span>
                    </button>

                    <div className="flex gap-1.5">
                      <button
                        type="button"
                        onClick={handleShareWhatsApp}
                        className="flex-1 py-3 px-3 rounded-xl bg-emerald-600 hover:bg-[#1E7A46] text-white rp-keep-white font-black text-xs flex items-center justify-center gap-1.5 cursor-pointer"
                      >
                        <Share2 className="w-4 h-4 shrink-0" />
                        <span>Share Rank</span>
                      </button>
                      <button
                        type="button"
                        onClick={handleCopyShareLink}
                        className="px-3 py-3 rounded-xl bg-white hover:bg-[#EEF2F6] border border-[#DFE3E8] text-[#243444] font-bold text-xs inline-flex items-center gap-1 cursor-pointer shrink-0"
                        title="Copy Share Link"
                      >
                        {copiedLink ? <Check className="w-4 h-4 text-[#1E7A46]" /> : <Copy className="w-4 h-4" />}
                      </button>
                    </div>
                  </div>

                  {/* Privacy, QR Code & Theme Controls for PNG Scorecard */}
                  <div className="flex flex-wrap items-center justify-between gap-2 px-3 py-2.5 rounded-xl bg-white border border-[#DFE3E8] text-[11px] text-[#3D4A57]">
                    <div className="flex flex-wrap items-center gap-3">
                      <label className="inline-flex items-center gap-1.5 cursor-pointer font-semibold">
                        <input
                          type="checkbox"
                          checked={includeNameOnPng}
                          onChange={(e) => setIncludeNameOnPng(e.target.checked)}
                          className="accent-amber-400 rounded"
                        />
                        <span>Name &amp; Masked Roll ({result.candidateName || 'Aspirant'})</span>
                      </label>
                      <label className="inline-flex items-center gap-1.5 cursor-pointer font-semibold">
                        <input
                          type="checkbox"
                          checked={includeQrOnPng}
                          onChange={(e) => setIncludeQrOnPng(e.target.checked)}
                          className="accent-[#C24E0A] rounded"
                        />
                        <QrCode className="w-3.5 h-3.5 text-[#1D6FB8]" />
                        <span>Scan QR</span>
                      </label>
                      <button
                        type="button"
                        onClick={() => setPngTheme((t) => (t === 'dark' ? 'light' : 'dark'))}
                        className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg bg-white border border-[#DFE3E8] text-[10px] font-black text-[#243444] cursor-pointer"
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
                      className="text-[11px] font-black text-[#C24E0A] hover:text-[#C24E0A] underline underline-offset-2 cursor-pointer"
                    >
                      {pngPreviewAsset ? 'Refresh PNG Preview' : 'Preview PNG Card →'}
                    </button>
                  </div>

                  {/* Live Inline HD Scorecard PNG Preview */}
                  {pngPreviewAsset?.dataUrl && (
                    <div className="rounded-2xl bg-white border border-[#F0C9A8] p-3 sm:p-4 space-y-3">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-black text-[#C24E0A]">
                          HD Scorecard Preview (4:5 Status &amp; Telegram Ready)
                        </span>
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={handleNativeSharePng}
                            className="px-2.5 py-1.5 rounded-lg bg-emerald-600 hover:bg-[#1E7A46] text-white rp-keep-white text-[11px] font-black inline-flex items-center gap-1 cursor-pointer"
                          >
                            <Share2 className="w-3.5 h-3.5" />
                            <span>Share PNG</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDownloadScorecardPng(false)}
                            className="px-2.5 py-1.5 rounded-lg bg-[#C24E0A] hover:bg-[#A84308] text-white rp-keep-white text-[11px] font-black inline-flex items-center gap-1 cursor-pointer"
                          >
                            <Download className="w-3.5 h-3.5" />
                            <span>Download</span>
                          </button>
                        </div>
                      </div>
                      <img
                        src={pngPreviewAsset.dataUrl}
                        alt="Generated RailwayPrep Answer Key HD Scorecard"
                        className="w-full max-w-sm mx-auto rounded-2xl border border-[#DFE3E8] shadow-2xl"
                      />
                    </div>
                  )}

                  {/* Re-Attempt Own Wrong Shift Questions + Weak-Section PYQ Drill */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {result.format !== 'manual_score' && (result.wrong > 0 || result.unattempted > 0) && onStartCustomQuiz && (
                      <button
                        type="button"
                        onClick={handleLaunchOwnWrongCbt}
                        className="py-3 px-4 rounded-xl bg-gradient-to-r from-[#FFF3EA] to-rose-500/15 hover:brightness-110 border border-[#F0C9A8] text-[#C24E0A] font-black text-xs flex items-center justify-center gap-2 cursor-pointer"
                      >
                        <Play className="w-4 h-4 text-[#C24E0A] fill-[#C24E0A] shrink-0" />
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
                      className={`py-3 px-4 rounded-xl bg-[#EEF5FC] hover:bg-[#EEF5FC] border border-[#BFD9F2] text-[#1D6FB8] font-black text-xs flex items-center justify-center gap-2 cursor-pointer ${
                        result.format === 'manual_score' || (!result.wrong && !result.unattempted) || !onStartCustomQuiz
                          ? 'sm:col-span-2'
                          : ''
                      }`}
                    >
                      <Target className="w-4 h-4 text-[#1D6FB8] shrink-0" />
                      <span>
                        {launchingDrill
                          ? 'Preparing Live 15-Q Recovery CBT...'
                          : result.weakestSection
                          ? `Boost Weakest (${result.weakestSection}): 15-Q Official PYQ CBT →`
                          : 'Practice Top Repeated PYQs in Live TCS CBT →'}
                      </span>
                    </button>
                  </div>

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
                </div>
              </div>

              {/* UNIQUE RESULT INSIGHTS (Stitch order): where marks went,
                  what-if, objection helper, next-step plan, share card,
                  compare students, rank history. Merit chance sits with
                  the score/rank glance at the top of the scorecard. */}
              {(() => {
                const change = currentCheck ? rankChangeFromSnapshots(currentCheck.history) : null;
                const fresh = change?.at && Date.now() - change.at < 15 * 60 * 1000;
                if (!change || !fresh) return null;
                return (
                  <div role="status" className="rounded-2xl bg-[#EEF5FC] border border-[#BFD9F2] px-4 py-3 text-sm font-extrabold text-[#102A43]">
                    {describeRankChange(change)}
                    <span className="block text-[11.5px] font-semibold text-[#5B6570] mt-0.5">
                      Rank updates show here when you open RailwayPrep — no notification is sent.
                    </span>
                  </div>
                );
              })()}

              <div className="pt-1">
                <h3 className="font-display text-base sm:text-lg font-extrabold text-[#102A43]">Rank &amp; Cutoff</h3>
                <p className="text-[12px] text-[#5B6570]">Category-wise expected cutoff for your zone. All India figures are a reference distribution only.</p>
              </div>

              <div id="category-cutoff" className="scroll-mt-32">
              {/* Category-wise expected cutoff for own zone; All India reference only,
                  sample size per row, PDF + CSV for creators. */}
              <CategoryCutoffTable
                examPreset={result.examPreset || examPreset}
                examTitle={result.examTitle}
                zoneCode={zoneCode}
                category={category}
                score={activeMeritScore}
                maxMarks={activeMeritMax || null}
              />
              </div>

              <div id="result-analysis" className="scroll-mt-32 space-y-5">
              <div className="pt-1">
                <h3 className="font-display text-base sm:text-lg font-extrabold text-[#102A43]">Analysis</h3>
                <p className="text-[12px] text-[#5B6570]">Where your marks went, what-if scenarios, objection help and your next step.</p>
              </div>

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
              </div>

              <div id="result-share" className="scroll-mt-32 space-y-5">
              <div className="pt-1">
                <h3 className="font-display text-base sm:text-lg font-extrabold text-[#102A43]">Share</h3>
                <p className="text-[12px] text-[#5B6570]">Share your result card or challenge a friend — name and roll number are never shared.</p>
              </div>

              {/* Privacy-safe mapping: only shareable fields are passed —
                  candidate name and roll number never reach the card. */}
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
              {/* Dost ko challenge: score + rank deep link, no name/roll. */}
              <ChallengeFriendCard
                score={activeMeritScore}
                maxMarks={activeMeritMax || null}
                rank={rankReport?.shiftStats?.overall_rank ?? null}
                rankTotal={rankReport?.shiftStats?.total_in_shift ?? null}
                examTitle={result.examTitle}
                challengeUrl={shareUrl}
              />
              </div>
              </div>

              <div className="pt-1">
                <h3 className="font-display text-base sm:text-lg font-extrabold text-[#102A43]">More Analysis</h3>
                <p className="text-[12px] text-[#5B6570]">Compare checks, rank history, shift analytics and question-wise review.</p>
              </div>

              <CompareChecks
                key={currentCheckId || 'compare-checks'}
                checks={previousChecks}
                defaultSelectedIds={currentCheck
                  ? [currentCheck.id, ...previousChecks.filter((c) => c.id !== currentCheck.id).slice(0, 1).map((c) => c.id)]
                  : undefined}
              />

              {currentCheck && <RankHistoryGraph check={currentCheck} />}

              {/* VISUAL ANALYTICS, HISTOGRAM, SHIFT COMPARISON & M_ij NORMALIZATION */}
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

              {/* QUESTION AUDIT, OPTIONS VIEWER, OBJECTION DRAFTER & Galti Diary IMPORT */}
              {result.questions?.length > 0 && (
                <div className="bg-white border border-[#DFE3E8] rounded-3xl p-5 sm:p-6 space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <h3 className="text-sm sm:text-base font-black text-[#102A43] flex items-center gap-2">
                        <TrendingUp className="w-4 h-4 text-[#C24E0A]" />
                        <span>Review your questions</span>
                      </h3>
                      <p className="text-[11px] text-[#5B6570]">
                        See every question with the correct answer, save wrong questions to your Mistake Diary, or copy an objection draft if an official answer looks wrong.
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
                        className="px-3.5 py-2 rounded-xl bg-[#FFF1F2] hover:bg-rose-500/25 border border-[#F5B8C4] text-[#BE123C] text-[11px] font-black inline-flex items-center gap-1.5 cursor-pointer shrink-0"
                      >
                        <Bookmark className="w-3.5 h-3.5 text-[#BE123C]" />
                        <span>Save {result.wrong} wrong questions to Mistake Diary</span>
                      </button>
                    )}
                  </div>

                  {mistakeSaveFeedback && (
                    <div className="p-3 rounded-xl bg-[#ECFDF5] border border-[#A7E8C5] text-xs text-[#1E7A46] flex flex-wrap items-center justify-between gap-2">
                      <span>
                        ✓ {mistakeSaveFeedback.added > 0
                          ? `Added ${mistakeSaveFeedback.added} new wrong questions to your Mistake Diary (total: ${mistakeSaveFeedback.total}).`
                          : `All wrong questions are already in your Mistake Diary (total: ${mistakeSaveFeedback.total}).`}
                      </span>
                      <span className="text-[11px] font-bold text-[#1E7A46]">Open your Mistake Diary anytime for spaced revision practice.</span>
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
                          className={`px-2.5 py-1 rounded-lg border cursor-pointer ${
                            qFilter === tab.id
                              ? 'bg-[#C24E0A] text-white rp-keep-white border-[#1D6FB8] font-black'
                              : 'bg-white text-[#3D4A57] border-[#DFE3E8]'
                          }`}
                        >
                          {tab.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="relative">
                    <Search className="w-3.5 h-3.5 text-[#5B6570] absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      value={qSearch}
                      onChange={(e) => setQSearch(e.target.value)}
                      placeholder="Filter by Question ID, Section or keyword..."
                      className="w-full pl-9 pr-3 py-2 rounded-xl bg-white border border-[#DFE3E8] text-xs text-[#102A43] placeholder-[#7A8794]"
                    />
                  </div>

                  {/* Crowd-Flagged Wrong Official Answer Consensus Strip */}
                  {Object.keys(objectionData.counts || {}).length > 0 && (
                    <div className="p-3 rounded-xl bg-[#FFF1F2] border border-[#F5B8C4] flex flex-wrap items-center gap-2 text-[11px]">
                      <span className="font-black text-[#BE123C] inline-flex items-center gap-1">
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
                            className="px-2 py-0.5 rounded-lg bg-white border border-[#F5B8C4] text-[#C24E0A] font-mono font-bold hover:border-[#F0C9A8] cursor-pointer"
                          >
                            {qid} ({cnt})
                          </button>
                        ))}
                    </div>
                  )}

                  <div className="space-y-2.5 max-h-96 overflow-y-auto pr-1">
                    {filteredQuestionsAudit.length === 0 ? (
                      <div className="py-6 text-center text-xs text-[#5B6570]">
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
                            key={rowKey}
                            className="p-3.5 rounded-2xl bg-white border border-[#DFE3E8] space-y-2.5 text-xs"
                          >
                            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                              <div className="min-w-0 space-y-1">
                                <div className="flex flex-wrap items-center gap-1.5">
                                  <span className="px-1.5 py-0.5 rounded bg-white border border-[#DFE3E8] text-[10px] font-black text-[#3D4A57]">
                                    Q.{q.qNo}
                                  </span>
                                  <span className="text-[10px] font-bold text-[#1D6FB8]">{q.section}</span>
                                  {q.status === 'wrong' && (
                                    <span className="px-1.5 py-0.5 rounded bg-[#FFF1F2] text-[#BE123C] text-[10px] font-black">
                                      Chosen {OPTION_LABELS[q.chosenOption] || q.chosenOption} → Right {OPTION_LABELS[q.correctOption] || q.correctOption}
                                    </span>
                                  )}
                                  {q.status === 'correct' && (
                                    <span className="px-1.5 py-0.5 rounded bg-[#ECFDF5] text-[#1E7A46] text-[10px] font-black">
                                      ✓ Correct ({OPTION_LABELS[q.chosenOption] || q.chosenOption})
                                    </span>
                                  )}
                                  {q.status === 'bonus' && (
                                    <span className="px-1.5 py-0.5 rounded bg-[#FFF3EA] text-[#C24E0A] text-[10px] font-black">
                                      ★ Bonus / Dropped (+1)
                                    </span>
                                  )}
                                </div>
                                {q.snippet ? (
                                  <div className="text-[11px] text-[#243444] leading-relaxed">
                                    {isExpanded ? q.fullQuestion || q.snippet : q.snippet}
                                    {!isExpanded && q.questionImages?.length > 0 && (
                                      <span className="ml-1.5 inline-block px-1.5 py-0.5 rounded bg-[#EEF5FC] border border-[#BFD9F2] text-[9px] font-bold text-[#1D6FB8]">
                                        {q.questionImages.length} img
                                      </span>
                                    )}
                                  </div>
                                ) : q.questionImages?.length > 0 ? (
                                  <div className="text-[11px] text-[#1D6FB8] font-semibold">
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
                                    className="px-2.5 py-1.5 rounded-xl bg-white hover:bg-[#EEF2F6] border border-[#DFE3E8] text-[10px] font-extrabold text-[#243444] inline-flex items-center gap-1 cursor-pointer"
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
                                      ? 'bg-[#FFF1F2] border-[#F5B8C4] text-[#BE123C]'
                                      : 'bg-white hover:bg-[#EEF2F6] border-[#DFE3E8] text-[#3D4A57]'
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
                                  className="px-2.5 py-1.5 rounded-xl bg-[#FFF3EA] hover:bg-[#FFF3EA] border border-[#F0C9A8] text-[10px] font-extrabold text-[#C24E0A] inline-flex items-center gap-1 cursor-pointer"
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
                                  className="px-2.5 py-1.5 rounded-xl bg-white hover:bg-[#EEF2F6] border border-[#DFE3E8] text-[10px] font-mono font-bold text-[#1D6FB8] inline-flex items-center gap-1 cursor-pointer"
                                >
                                  {copiedQid === q.id ? <Check className="w-3 h-3 text-[#1E7A46]" /> : <Copy className="w-3 h-3" />}
                                  <span>ID: {q.id}</span>
                                </button>
                              </div>
                            </div>

                            {/* Expanded 4-Option Breakdown + Embedded Digialm Images & Option IDs */}
                            {isExpanded && (
                              <div className="pt-2 border-t border-[#DFE3E8] space-y-2">
                                {(q.questionImages?.length > 0 || q.imageUrl) && (
                                  <div className="flex flex-wrap gap-2">
                                    {(q.questionImages?.length > 0 ? q.questionImages : [q.imageUrl]).map((imgSrc, imgIdx) => (
                                      <img
                                        key={imgIdx}
                                        src={imgSrc}
                                        alt={`Question ${q.qNo} diagram ${imgIdx + 1}`}
                                        className="max-h-48 rounded-xl bg-white p-1.5 border border-[#DFE3E8]"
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
                                    let cls = 'bg-white border-[#DFE3E8] text-[#3D4A57]';
                                    if (isR) cls = 'bg-[#ECFDF5] border-[#A7E8C5] text-[#1E7A46] font-bold';
                                    else if (isC) cls = 'bg-[#FFF1F2] border-[#F5B8C4] text-[#BE123C]';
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
                                            <span className="shrink-0 font-mono text-[9px] text-[#5B6570]">
                                              #{opId}
                                            </span>
                                          )}
                                        </div>
                                        {opImg && (
                                          <img
                                            src={opImg}
                                            alt={`Question ${q.qNo} option ${num}`}
                                            className="max-h-24 rounded-lg bg-white p-1 border border-slate-300"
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
                              <div className="p-3 rounded-xl bg-[#FFF3EA] border border-[#F0C9A8] space-y-2">
                                <div className="flex flex-wrap items-center justify-between gap-2">
                                  <span className="text-[11px] font-black text-[#C24E0A]">
                                    Official RRB Objection Representation Draft (QID {q.id})
                                  </span>
                                  <div className="flex items-center gap-2">
                                    <a
                                      href={`https://www.google.com/search?q=${encodeURIComponent(
                                        String(q.fullQuestion || q.snippet || '').replace(/^Q\.\s*\d+\s*/, '').slice(0, 120)
                                      )}`}
                                      target="_blank"
                                      rel="noopener noreferrer"
                                      className="px-2.5 py-1 rounded-lg bg-white border border-[#DFE3E8] text-[10px] font-bold text-[#1D6FB8] inline-flex items-center gap-1"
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
                                      className="px-2.5 py-1 rounded-lg bg-[#C24E0A] text-white rp-keep-white text-[10px] font-black inline-flex items-center gap-1 cursor-pointer"
                                    >
                                      {copiedObjDraft === rowKey ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
                                      <span>{copiedObjDraft === rowKey ? 'Copied Draft!' : 'Copy Draft'}</span>
                                    </button>
                                  </div>
                                </div>
                                <pre className="text-[10px] font-mono text-[#3D4A57] whitespace-pre-wrap leading-relaxed bg-white p-2.5 rounded-lg border border-[#DFE3E8]">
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
              )}
            </>
          ) : (
            <div className="bg-white border border-[#DFE3E8] rounded-2xl p-6 sm:p-8 text-center space-y-4 shadow-sm">
              <FileCheck2 className="w-12 h-12 text-[#C24E0A] mx-auto" />
              <div className="text-base sm:text-lg font-black text-[#102A43]">
                Your score, rank and cutoff will appear here
              </div>
              <p className="text-xs sm:text-sm text-[#5B6570] max-w-md mx-auto leading-relaxed">
                Paste your official answer key link, upload the saved file, or try the sample to see how it works.
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2 text-left text-xs">
                <div className="p-3 rounded-2xl bg-white border border-[#DFE3E8]">
                  <div className="flex items-center gap-2 font-bold text-[#102A43]"><span className="flex h-6 w-6 items-center justify-center rounded-full bg-[#EEF5FC] text-xs font-extrabold text-[#102A43]">1</span>Paste link</div>
                  <div className="text-[11px] text-[#5B6570] mt-0.5">We read your official response sheet for you.</div>
                </div>
                <div className="p-3 rounded-2xl bg-white border border-[#DFE3E8]">
                  <div className="flex items-center gap-2 font-bold text-[#102A43]"><span className="flex h-6 w-6 items-center justify-center rounded-full bg-[#EEF5FC] text-xs font-extrabold text-[#102A43]">2</span>We fetch your paper</div>
                  <div className="text-[11px] text-[#5B6570] mt-0.5">We read your official response sheet and apply the marking rule.</div>
                </div>
                <div className="p-3 rounded-2xl bg-white border border-[#DFE3E8]">
                  <div className="flex items-center gap-2 font-bold text-[#102A43]"><span className="flex h-6 w-6 items-center justify-center rounded-full bg-[#EEF5FC] text-xs font-extrabold text-[#102A43]">3</span>See score &amp; rank</div>
                  <div className="text-[11px] text-[#5B6570] mt-0.5">Compare with the expected zone cutoff and review wrong questions.</div>
                </div>
              </div>
            </div>
          )}
        </div>

        )}

      {!embeddedInPredictor && activeService === null && <AnswerKeyHowItWorks />}

      {/* PUBLIC DATA — open to everyone, no answer-key check or login needed.
          YouTubers, bloggers and teachers can use and download this directly. */}
      {showPublic && (
      <section id="public-data" aria-label="Public marks data" className="scroll-mt-20 space-y-5">
        <div>
          <h3 className="font-display text-lg sm:text-xl font-extrabold text-[#102A43]">Public Data — No Check Needed</h3>
          <p className="text-[13px] text-[#5B6570] mt-0.5 max-w-2xl">
            Toppers, marks distribution and category-wise ranges from students who checked here.
            Free for everyone to view and download — no answer key paste, no login.
            Cutoff is decided zone-wise; All India figures are a reference distribution only.
          </p>
        </div>

        {/* Marks distribution + top 10 (All India / zone-wise) with free PDF report */}
        {(embeddedInPredictor || activeService === 'toppers') && (
        <div id="toppers-distribution" className="scroll-mt-20">
          <AnswerKeyDistribution
            examPreset={activeExamPreset}
            examLabel={activePresetObj.label}
            shiftKey={result?.shiftKey || null}
            cutoffEstimate={zoneCode ? (rankReport?.threshold ?? null) : null}
            cutoffZoneCode={zoneCode || null}
            category={category}
          />
        </div>
        )}

        {/* Public category table (before any check). After a check, the same
            table with your score highlighted sits in Rank & Cutoff above. */}
        {(embeddedInPredictor ? !result : activeService === 'category') && (
          <div id="category-cutoff" className="scroll-mt-20">
            <CategoryCutoffTable
              examPreset={activeExamPreset}
              examTitle={activePresetObj.label}
              zoneCode={zoneCode}
              category={category}
              score={result ? activeMeritScore : null}
              maxMarks={activePresetObj.maxMarks || null}
            />
          </div>
        )}

        {/* Download reports hub for creators */}
        {(embeddedInPredictor || activeService === 'reports') && (
        <div id="download-reports" className="scroll-mt-20 rounded-2xl bg-white border border-[#DFE3E8] p-4 sm:p-6 shadow-sm space-y-3">
          <h4 className="text-sm sm:text-base font-extrabold text-[#102A43] flex items-center gap-2">
            <Download className="w-4 h-4 text-[#1E7A46]" /> Download Reports — Free PDF &amp; CSV
          </h4>
          <p className="text-[12px] text-[#5B6570]">For videos, blogs and classes. Every report shows its sample size, so your audience can judge the data.</p>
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
                className="flex items-center justify-between gap-3 rounded-xl border border-[#DFE3E8] px-3.5 py-3 hover:border-[#BFD9F2] active:bg-[#F7F9FB] transition-colors min-w-0"
              >
                <span className="min-w-0">
                  <span className="block text-[13px] font-extrabold text-[#102A43]">{d.title}</span>
                  <span className="block text-[12px] text-[#5B6570]">{d.desc}</span>
                </span>
                <ChevronRight className="w-4 h-4 text-[#7A8794] shrink-0" aria-hidden="true" />
              </a>
            ))}
          </div>
        </div>
        )}
      </section>
      )}

      {/* Marking rule and normalisation, in student language */}

      {(embeddedInPredictor || activeService === null) && (
      <>
      <section className="rounded-2xl bg-white border border-[#DFE3E8] p-4 sm:p-6 shadow-sm space-y-5">
        <div className="space-y-1.5">
          <h3 className="text-base sm:text-lg font-black text-[#102A43]">
            How marking and normalisation affect your result
          </h3>
          <p className="text-xs sm:text-sm text-[#3D4A57] leading-relaxed">
            When an exam is held in many shifts, RRB adjusts marks so that a tough shift and an easy shift are compared fairly. This adjustment is called normalisation. Your final merit is based on normalised marks, so a good score in a tough shift can move up.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
          <div className="p-4 rounded-2xl bg-white border border-[#DFE3E8] space-y-1.5">
            <div className="font-black text-[#1E7A46]">+1 / -0.333 Marking Rule</div>
            <p className="text-[11px] text-[#3D4A57] leading-relaxed">
              Each correct answer gives <strong>+1 mark</strong> and each wrong answer deducts <strong>1/3 mark</strong>. Dropped questions give full bonus marks, and skipped questions deduct nothing.
            </p>
          </div>
          <div className="p-4 rounded-2xl bg-white border border-[#DFE3E8] space-y-1.5">
            <div className="font-black text-[#1D6FB8]">Raw marks vs normalised marks</div>
            <p className="text-[11px] text-[#3D4A57] leading-relaxed">
              Within your own shift, rank is based on raw marks. Across all shifts, normalised marks decide the final position, so students from a tougher shift are not at a disadvantage.
            </p>
          </div>
          <div className="p-4 rounded-2xl bg-white border border-[#DFE3E8] space-y-1.5">
            <div className="font-black text-[#C24E0A]">Subject-wise score</div>
            <p className="text-[11px] text-[#3D4A57] leading-relaxed">
              Even when the official sheet shows all questions in one section, we split your score subject-wise so you can see where you lost marks.
            </p>
          </div>
        </div>

        <div className="pt-2 border-t border-[#DFE3E8] space-y-2.5">
          <div className="text-[11px] font-black uppercase tracking-wider text-[#5B6570]">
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
                className="px-3 py-1.5 rounded-xl bg-white hover:bg-[#EEF2F6] border border-[#DFE3E8] hover:border-[#BFD9F2] text-[11px] font-bold text-[#1D6FB8] transition-colors"
              >
                {lnk.label} →
              </a>
            ))}
          </div>
        </div>
      </section>

      {/* INTERACTIVE FAQ ACCORDION FOR HIGH USER DWELL TIME */}
      <div className="rounded-2xl bg-white border border-[#DFE3E8] p-4 sm:p-6 shadow-sm space-y-4">
        <h3 className="text-base sm:text-lg font-black text-[#102A43]">
          Frequently asked questions
        </h3>
        <div className="space-y-2">
          {CHECKER_FAQS.map((item, idx) => {
            const isOpen = openFaqIdx === idx;
            return (
              <div key={item.q} className="rounded-2xl bg-white border border-[#DFE3E8] overflow-hidden">
                <button
                  type="button"
                  onClick={() => setOpenFaqIdx(isOpen ? -1 : idx)}
                  className="w-full px-4 py-3.5 text-left flex items-center justify-between gap-3 text-xs sm:text-sm font-extrabold text-[#102A43] cursor-pointer"
                >
                  <span>{item.q}</span>
                  {isOpen ? (
                    <ChevronUp className="w-4 h-4 text-[#1D6FB8] shrink-0" />
                  ) : (
                    <ChevronDown className="w-4 h-4 text-[#5B6570] shrink-0" />
                  )}
                </button>
                {isOpen && (
                  <div className="px-4 pb-4 text-xs text-[#3D4A57] leading-relaxed border-t border-[#DFE3E8] pt-3">
                    {item.a}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
      </>
      )}
    </div>
  );
}
