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
} from 'lucide-react';
import AiInlineActionCard from './AiInlineActionCard';
import AnswerKeyFunnel, { AnswerKeyHowItWorks } from './AnswerKeyFunnel';
import AnswerKeyDistribution from './AnswerKeyDistribution';
import {
  GuidedSteps, CascadingExamSelector, ExtraProfileFields,
  PrivacyConsent, InsightsCard, ObjectionGuide,
} from './AnswerKeyProGuide';
import { computeAnswerKeyInsights } from '../utils/answerKeyInsights';
import {
  parseRrbAnswerKey,
  buildShiftKey,
} from '../utils/answerKeyParser';
import {
  CUTOFF_CATEGORIES,
  RRB_ZONES,
  SHIFT_DIFFICULTY_LEVELS,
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
  extractAnswerKeyUrl,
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

const ZONES_LIST = RRB_ZONES;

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
    a: 'All major RRB CBT stages (ALP CBT-1/CBT-2 Part A, NTPC CBT-1/CBT-2, Technician Gr-I/III, Group D) award +1.00 mark per right answer and deduct -1/3 (-0.333) mark per incorrect answer. Official dropped/bonus questions automatically credit full marks (+1).',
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
    q: 'Do I have to share my gender, state or branch?',
    a: 'No. Category and zone are enough for marks, rank and cutoff. Gender, state and branch are optional and appear only on your own result summary and PDF report.',
  },
  {
    q: 'Can I check my score without joining the shift rank?',
    a: 'Yes. Untick "Include my score anonymously in shift rank" before checking. Your marks are still calculated, and rank is estimated from existing student data only.',
  },
  {
    q: 'What does the "Where your marks went" analysis show?',
    a: 'It breaks down accuracy, marks lost to negative marking, the value of skipped questions at your own accuracy, and your weakest section — all calculated only from your own response sheet.',
  },
  {
    q: 'How do I challenge a wrong official answer?',
    a: 'Open Review your questions in your result, filter by Wrong, copy the question ID, and use it with your proof on the official RRB objection portal.',
  },
];

// Remember the student's category/zone/details on this device so repeat
// checks need zero re-selection. Local only, never uploaded.
const AK_PREFS_KEY = 'railwayprep_ak_prefs_v1';
function loadAkPrefs() {
  if (typeof window === 'undefined') return {};
  try {
    const raw = window.localStorage.getItem(AK_PREFS_KEY);
    const obj = raw ? JSON.parse(raw) : {};
    return obj && typeof obj === 'object' ? obj : {};
  } catch {
    return {};
  }
}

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
  const [manualShiftLabel, setManualShiftLabel] = useState('16 Mar 2026 Shift 1');
  const [manualScoreInput, setManualScoreInput] = useState('68.67');
  const [category, setCategory] = useState(() => loadAkPrefs().category || 'UR');
  const [reservation, setReservation] = useState(() => loadAkPrefs().reservation || 'none');
  const [zoneCode, setZoneCode] = useState(() => loadAkPrefs().zoneCode || 'ALL');
  const [paramedicalPostId, setParamedicalPostId] = useState('all');
  const [difficultyId, setDifficultyId] = useState(() => loadAkPrefs().difficultyId || 'moderate');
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
  const [savedHistory, setSavedHistory] = useState(() => loadAnswerKeyHistory());
  const [mistakeSaveFeedback, setMistakeSaveFeedback] = useState(null);
  const [expandedQKey, setExpandedQKey] = useState(null);
  const [objectionDraftKey, setObjectionDraftKey] = useState(null);
  const [copiedObjDraft, setCopiedObjDraft] = useState(null);
  const [friendBenchmark, setFriendBenchmark] = useState(null);
  const [shiftComparison, setShiftComparison] = useState(null);
  const [objectionData, setObjectionData] = useState({ counts: {}, userFlagged: [], isLive: false });
  const [showBookmarklet, setShowBookmarklet] = useState(false);
  const [gender, setGender] = useState(() => loadAkPrefs().gender || '');
  const [stateName, setStateName] = useState(() => loadAkPrefs().stateName || 'All States');
  const [branch, setBranch] = useState(() => loadAkPrefs().branch || 'All Branches / Trades');
  const [ccaaPct, setCcaaPct] = useState('');
  const [shareAnon, setShareAnon] = useState(() => loadAkPrefs().shareAnon !== false);
  const [copiedBookmarklet, setCopiedBookmarklet] = useState(false);
  const [showOptional, setShowOptional] = useState(false);
  const resultRef = useRef(null);
  const lastScrolledShiftRef = useRef('');

  const fileRef = useRef(null);

  useEffect(() => {
    if (ROUTE_TO_PRESET[initialRouteKey]) {
      setExamPreset(ROUTE_TO_PRESET[initialRouteKey]);
    }
  }, [initialRouteKey]);

  // Persist details silently for the next visit.
  useEffect(() => {
    try {
      window.localStorage.setItem(
        AK_PREFS_KEY,
        JSON.stringify({ category, zoneCode, reservation, difficultyId, gender, stateName, branch, shareAnon })
      );
    } catch {
      // Storage unavailable — checker still works.
    }
  }, [category, zoneCode, reservation, difficultyId, gender, stateName, branch, shareAnon]);

  // Hydrate shared friend rank URLs OR ?url= Digialm links
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const sp = new URLSearchParams(window.location.search || '');
    const directKeyUrl = sp.get('url');
    if (directKeyUrl && isLikelyAnswerKeyUrl(directKeyUrl)) {
      const cdn = normalizeAnswerKeyUrl(directKeyUrl);
      setAnswerKeyUrl(cdn);
      setInputTab('url');
      prefetchAnswerKeyHtml(cdn);
      return;
    }
    const shared = parseRankShareParams(window.location.search);
    if (!shared) return;
    if (shared.exam) setExamPreset(shared.exam);
    if (shared.label) setManualShiftLabel(shared.label);
    if (shared.friendScore !== null) {
      setFriendBenchmark({
        score: shared.friendScore,
        acc: shared.friendAcc,
        label: shared.label || 'Friend Shift Score',
      });
    }
    setInputTab('url');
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

  const applyParsedResult = (parsed, sampleFlag = false, sourceKind = 'html') => {
    setIsSampleDemo(sampleFlag);
    if (parsed.examPreset) setExamPreset(parsed.examPreset);
    setResult(parsed);
    if (!sampleFlag && parsed.format === 'digialm_html') {
      const updatedHist = saveAnswerKeyHistoryEntry(parsed);
      setSavedHistory(updatedHist);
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
    bonus = countBonus
  ) => {
    setParseError('');
    const trimmed = String(text || '').trim();
    if (!trimmed) {
      setResult(null);
      setParseError('Please upload your RRB answer key .html file or paste the text first.');
      return;
    }
    const parsed = parseRrbAnswerKey(trimmed, getParserOptions(mode, mr, bonus));
    if (!parsed || parsed.totalQuestions === 0) {
      setResult(null);
      setParseError(
        'No Digialm answer key pattern (Question ID / Chosen Option / rightAns) was found in this input. Paste the direct URL, choose the .html file saved from Chrome, or try "Try Sample Shift".'
      );
      return;
    }
    applyParsedResult(parsed, sourceKind === 'sample_demo', sourceKind);
  };

  const handleUrlChange = (val) => {
    // While typing, keep the text as-is; only clean up messy pasted text
    // (extra words around the link) or a complete official link.
    const rewritten = /\s/.test(val.trim())
      ? extractAnswerKeyUrl(val) || val
      : /^https?:\/\//i.test(val.trim())
        ? normalizeAnswerKeyUrl(val)
        : val;
    setAnswerKeyUrl(rewritten);
    setParseError('');
    if (isDigialmLoginPortalUrl(rewritten)) {
      setUrlStatusMsg(
        'This is the official login link. Log in on Digialm, open Candidate Response, then paste that response-sheet link here.'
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
      if (/Question ID|Chosen Option|rightAns/i.test(clip)) {
        setInputTab('html');
        setRawInput(clip);
        evaluateHtmlInput(clip, markingMode, 'clipboard_html');
        return;
      }
      const rewritten = extractAnswerKeyUrl(clip) || normalizeAnswerKeyUrl(clip);
      setAnswerKeyUrl(rewritten);
      if (isDigialmLoginPortalUrl(rewritten)) {
        setParseError(
          'You pasted the Digialm login portal link. Log in using "Step 1: Official Digialm Login" above, open "Candidate Response", then copy the new page URL and paste it here (or upload the saved .HTML page).'
        );
        return;
      }
      if (isLikelyAnswerKeyUrl(rewritten)) {
        setUrlStatusMsg('Link pasted — checking your score…');
        handleFetchAndCalculateUrl(rewritten);
      } else {
        setParseError('No official answer key link was found in your clipboard. Copy the full response-sheet link from your browser address bar (it looks like https://cdn.digialm.com/…), then tap Paste again — or use Upload .HTML.');
      }
    } catch {
      setParseError('The browser did not allow clipboard access. Paste directly into the URL box (Ctrl+V, or long-press and tap Paste).');
    }
  };

  // Instant check: pasting a valid link (or sheet HTML) starts checking immediately.
  const handleHeroPaste = (e) => {
    const text = (e.clipboardData?.getData('text') || '').trim();
    if (!text) return;
    if (/Question ID|Chosen Option|rightAns/i.test(text)) {
      e.preventDefault();
      setInputTab('html');
      setRawInput(text);
      evaluateHtmlInput(text, markingMode, 'clipboard_html');
      return;
    }
    const rewritten = extractAnswerKeyUrl(text) || normalizeAnswerKeyUrl(text);
    if (isLikelyAnswerKeyUrl(rewritten) && !isDigialmLoginPortalUrl(rewritten)) {
      e.preventDefault();
      setAnswerKeyUrl(rewritten);
      setUrlStatusMsg('Link pasted — checking your score…');
      handleFetchAndCalculateUrl(rewritten);
    } else if (text.length > 12 && !/^https?:\/\//i.test(text)) {
      setParseError('That paste did not contain an answer key link. Paste the full response-sheet link (it looks like https://cdn.digialm.com/…), or use Upload .HTML.');
    }
  };

  const handleFetchAndCalculateUrl = async (urlOverride) => {
    setParseError('');
    const norm = normalizeAnswerKeyUrl(typeof urlOverride === 'string' ? urlOverride : answerKeyUrl);
    setAnswerKeyUrl(norm);
    if (isDigialmLoginPortalUrl(norm)) {
      setParseError(
        'This is the login portal URL (login.html), not your personal response sheet. Log in on Digialm, open the "Candidate Response" tab, then copy that page URL and paste it here (or save and upload the .HTML file).'
      );
      return;
    }
    if (!isLikelyAnswerKeyUrl(norm)) {
      setParseError(
        'Paste your official response-sheet link first — it looks like https://cdn.digialm.com/… (copy it from the browser address bar on your Candidate Response page), or tap Upload .HTML.'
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
      evaluateHtmlInput(html, markingMode, 'url_proxy_fetch');
    } catch (err) {
      setUrlStatusMsg('');
      const msg =
        err?.kind === 'login_portal'
          ? 'This link leads to the login page. Log in in your browser, open your Candidate Response sheet, then paste that sheet URL or upload the .HTML file.'
          : err?.kind === 'broken'
          ? 'This answer key link is invalid or the official window has closed. If you saved the page, use "Upload .HTML"; otherwise check your rank instantly with "Manual Score Rank".'
          : 'The official answer key server is busy right now. Try again in 10 seconds, or check with "Upload .HTML".';
      setParseError(msg);
    } finally {
      setFetchingUrl(false);
    }
  };

  // Zero-tap check: once a complete official link sits in the box (typed,
  // autofilled or restored), start checking automatically after a short pause.
  const lastAutoCheckedRef = useRef('');
  useEffect(() => {
    const url = normalizeAnswerKeyUrl(answerKeyUrl);
    if (!url || fetchingUrl || lastAutoCheckedRef.current === url) return undefined;
    if (!isLikelyAnswerKeyUrl(url) || isDigialmLoginPortalUrl(url)) return undefined;
    let pathLen = 0;
    try { pathLen = new URL(url).pathname.length; } catch { pathLen = 0; }
    if (url.length < 50 || pathLen < 12) return undefined;
    const t = setTimeout(() => {
      lastAutoCheckedRef.current = url;
      handleFetchAndCalculateUrl(url);
    }, 900);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [answerKeyUrl, fetchingUrl]);

  const computeManualResult = () => {
    const maxMarks = activePresetObj.maxMarks || 100;
    const parsedNum = Number.parseFloat(manualScoreInput);
    if (!Number.isFinite(parsedNum) || parsedNum < 0 || parsedNum > maxMarks) {
      setParseError(`Enter a valid score between 0 and ${maxMarks}.`);
      return;
    }
    setParseError('');
    setIsSampleDemo(false);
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
      zoneCode,
      postId: (result.examPreset || examPreset) === 'paramedical-2026' ? paramedicalPostId : 'all',
      rawScore: activeMeritScore,
      maxMarks: activeMeritMax || activePresetObj.maxMarks,
      accuracy: result.meritSummary?.accuracy ?? result.accuracy,
      isSampleDemo,
      difficultyId,
      submitScore: shareAnon,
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
  }, [result, examPreset, category, reservation, zoneCode, paramedicalPostId, difficultyId, isSampleDemo, shareAnon, activePresetObj.maxMarks, activeMeritScore, activeMeritMax]);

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

  const liveNormCutoffEval = useMemo(() => {
    if (!rankReport || !liveNormEst) return rankReport?.normCutoffEval || null;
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

  // Smooth-scroll to the score summary as soon as a new result is ready.
  useEffect(() => {
    if (!result?.shiftKey || lastScrolledShiftRef.current === result.shiftKey) return;
    lastScrolledShiftRef.current = result.shiftKey;
    const t = setTimeout(() => {
      resultRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 80);
    return () => clearTimeout(t);
  }, [result?.shiftKey]);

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
      setFileName('RRB_Paramedical_2026_Sample_Sheet.html');
      setRawInput(SAMPLE_PARAMEDICAL_RESPONSE_HTML);
      evaluateHtmlInput(SAMPLE_PARAMEDICAL_RESPONSE_HTML, markingMode, 'sample_demo');
      return;
    }
    setFileName('RRB_ALP_Sample_Response_Sheet.html');
    setRawInput(SAMPLE_RRB_RESPONSE_HTML);
    evaluateHtmlInput(SAMPLE_RRB_RESPONSE_HTML, markingMode, 'sample_demo');
  };

  const handleRestoreHistory = async (histItem) => {
    setParseError('');
    setIsSampleDemo(false);
    if (histItem.examPreset) setExamPreset(histItem.examPreset);
    setResult(histItem);
    if ((!histItem.questions || !histItem.questions.length) && histItem.hasIndexedQuestions) {
      const fullSheet = await loadFullHistorySheet(histItem.shiftKey);
      if (fullSheet?.questions?.length) {
        setResult(fullSheet);
      }
    }
  };

  const handleReset = () => {
    setRawInput('');
    setAnswerKeyUrl('');
    setUrlStatusMsg('');
    setFileName('');
    setResult(null);
    setRankReport(null);
    setIsSampleDemo(false);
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
    const verdictStr =
      rankReport?.normCutoffEval?.status === 'safe'
        ? `✅ Safe Zone (${category} Cutoff Exceeded!)`
        : rankReport?.normCutoffEval?.status === 'borderline'
        ? `⚡ Borderline (${category} Target Zone)`
        : `📊 Target Benchmark Check`;

    const text = `🎯 *RRB Shift Rank & Normalized Score (RailwayPrep PRO)*\nExam: ${result.examTitle}\nRaw Score: *${result.rawScore}* / ${result.totalQuestions} (Norm Est: *${normScore}*)\n${rankStr}${verdictStr}\n\n👇 Check your rank and percentile for this shift (paste your answer key URL or enter your score):\n${shareUrl}`;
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
    const cutoffEvalObj = liveNormCutoffEval || rankReport?.normCutoffEval;
    const cStatus = cutoffEvalObj?.status || 'borderline';
    const deltaVal = cutoffEvalObj?.delta;
    const deltaStr = Number.isFinite(Number(deltaVal))
      ? Number(deltaVal) >= 0
        ? `+${deltaVal}`
        : `${deltaVal}`
      : '';
    const cText =
      cStatus === 'safe'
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
      cutoffBadge: `${category} • ${rankReport?.cutoffBenchmark?.zone?.code || 'ALL'}`,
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

  const safeZonesCount = useMemo(() => {
    return (rankReport?.allZoneBenchmarks || []).filter((z) => z.status === 'safe').length;
  }, [rankReport]);

  const proInsights = useMemo(
    () => computeAnswerKeyInsights(result, MARKING_PRESETS[markingMode] || MARKING_PRESETS.rrb_standard),
    [result, markingMode]
  );
  const showBranchField = ['tech3-2024', 'alp-cbt1', 'cbt2'].includes(activeExamPreset);

  return (
    <div className="space-y-5 pb-28 lg:pb-10">
      {/* TOP EXAM TRACK SWITCHER + VISUAL STEP WORKFLOW */}
      <div className="rounded-2xl bg-slate-900/80 border border-slate-800 p-4 sm:p-6 shadow-lg space-y-3">
        <div className="space-y-3">
          <div>
            <h2 className="font-display text-lg sm:text-2xl font-extrabold text-white flex items-center gap-2">
              <FileCheck2 className="w-6 h-6 text-teal-400 shrink-0" />
              <span>
                {isParamedicalView
                  ? 'RRB Paramedical 2026 Answer Key Checker'
                  : 'RRB Answer Key Checker — Score, Rank and Cutoff'}
              </span>
            </h2>
            <p className="text-xs sm:text-sm text-slate-300 mt-1">
              Paste your official answer key link — your score, rank and zone cutoff appear instantly. Free, no login needed.
            </p>
          </div>

          {/* INSTANT ACTION ZONE: paste link -> auto check */}
          <div
            className="space-y-2.5"
            onDragOver={(e) => e.preventDefault()}
            onDrop={(e) => {
              e.preventDefault();
              const file = e.dataTransfer?.files?.[0];
              if (file) {
                handleFileUpload({ target: { files: [file] } });
                return;
              }
              const text = (e.dataTransfer?.getData('text') || '').trim();
              const link = extractAnswerKeyUrl(text);
              if (link && !isDigialmLoginPortalUrl(link)) {
                setAnswerKeyUrl(link);
                handleFetchAndCalculateUrl(link);
              }
            }}
          >
            <div className="flex gap-2">
              <input
                type="url"
                inputMode="url"
                autoComplete="off"
                aria-label="Official answer key link"
                value={answerKeyUrl}
                onChange={(e) => handleUrlChange(e.target.value)}
                onPaste={handleHeroPaste}
                onKeyDown={(e) => { if (e.key === 'Enter') handleFetchAndCalculateUrl(); }}
                placeholder="Paste your answer key link here…"
                className="flex-1 min-w-0 min-h-[52px] rounded-2xl bg-slate-950 border-2 border-teal-500/50 focus:border-teal-400 focus:outline-none px-3.5 text-sm font-mono text-white placeholder-slate-500 placeholder:font-sans"
              />
              <button
                type="button"
                onClick={handlePasteUrlFromClipboard}
                className="min-h-[52px] px-3.5 sm:px-4 rounded-2xl bg-teal-500/15 hover:bg-teal-500/25 border border-teal-500/40 text-teal-200 text-xs sm:text-sm font-black inline-flex items-center gap-1.5 cursor-pointer shrink-0"
              >
                <ClipboardPaste className="w-4 h-4" />
                <span>Paste</span>
              </button>
            </div>
            <div className="flex gap-2">
              <button
                type="button"
                disabled={fetchingUrl}
                onClick={() => handleFetchAndCalculateUrl()}
                className="flex-1 min-h-[52px] px-4 rounded-2xl bg-gradient-to-r from-orange-500 to-amber-500 hover:brightness-105 disabled:opacity-60 text-white rp-keep-white font-black text-sm sm:text-base cursor-pointer shadow-lg shadow-orange-950/40"
              >
                {fetchingUrl ? 'Checking your answer key…' : 'Check My Score & Rank →'}
              </button>
              <button
                type="button"
                onClick={() => fileRef.current?.click()}
                className="min-h-[52px] px-3.5 sm:px-4 rounded-2xl bg-slate-950 hover:bg-slate-800 border border-slate-700 text-slate-200 text-xs sm:text-sm font-black inline-flex items-center gap-1.5 cursor-pointer shrink-0"
              >
                <Upload className="w-4 h-4 text-teal-400" />
                <span className="hidden min-[420px]:inline">Upload .HTML</span>
                <span className="min-[420px]:hidden">Upload</span>
              </button>
            </div>
            {fetchingUrl && (
              <div className="space-y-1.5">
                <div className="h-1.5 rounded-full bg-slate-800 overflow-hidden" role="progressbar" aria-label="Checking answer key">
                  <div className="h-full w-1/2 rounded-full bg-teal-400 animate-pulse" />
                </div>
                <p className="text-[11px] font-bold text-teal-300" aria-live="polite">
                  {urlStatusMsg && !/success/i.test(urlStatusMsg) ? urlStatusMsg : 'Reading your response sheet… calculating marks… checking rank…'}
                </p>
              </div>
            )}
            {!fetchingUrl && answerKeyUrl && isLikelyAnswerKeyUrl(normalizeAnswerKeyUrl(answerKeyUrl)) && !isDigialmLoginPortalUrl(answerKeyUrl) && !result && (
              <p className="text-[11px] font-bold text-emerald-300 flex items-center gap-1.5" aria-live="polite">
                <CheckCircle2 className="w-3.5 h-3.5 shrink-0" /> Link looks correct — checking starts automatically.
              </p>
            )}
            {!fetchingUrl && answerKeyUrl.trim().length > 8 && !isLikelyAnswerKeyUrl(normalizeAnswerKeyUrl(answerKeyUrl)) && (
              <p className="text-[11px] font-bold text-amber-300 flex items-start gap-1.5">
                <AlertTriangle className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                <span>This does not look like an official response-sheet link yet. It should look like https://cdn.digialm.com/… — or tap Upload .HTML if you saved the page.</span>
              </p>
            )}
            {urlStatusMsg && !fetchingUrl && (
              <div className="text-[11px] text-cyan-300 font-bold bg-cyan-500/10 border border-cyan-500/30 rounded-xl px-3 py-2">
                {urlStatusMsg}
              </div>
            )}
            {parseError && inputTab === 'url' && (
              <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 text-xs text-rose-300 flex items-start gap-2" role="alert">
                <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{parseError}</span>
              </div>
            )}
            <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-[11px] font-bold">
              <button type="button" onClick={handleLoadSample} className="text-amber-300 hover:text-amber-200 underline underline-offset-2 cursor-pointer py-1">
                Try a sample shift
              </button>
              <button
                type="button"
                onClick={() => { setInputTab('manual'); setParseError(''); }}
                className="text-cyan-300 hover:text-cyan-200 underline underline-offset-2 cursor-pointer py-1"
              >
                No link? Check rank by marks
              </button>
              <button
                type="button"
                onClick={handleCopyCheckerUrl}
                className="text-slate-400 hover:text-slate-200 inline-flex items-center gap-1 cursor-pointer py-1"
              >
                {copiedCheckerUrl ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                <span>{copiedCheckerUrl ? 'Checker link copied' : 'Copy checker link to share'}</span>
              </button>
              <span className="text-slate-500 inline-flex items-center gap-1">
                <Lock className="w-3 h-3 text-emerald-400" /> Name &amp; roll number stay private
              </span>
            </div>
          </div>
        </div>

        {/* Dedicated Exam Calculator Quick Links */}
        <div className="flex flex-nowrap items-center gap-2 pt-2 border-t border-slate-800/80 overflow-x-auto pb-1 pr-2 [-webkit-overflow-scrolling:touch]">
          <span className="text-[10px] font-black uppercase text-slate-400 mr-1 shrink-0">Exams:</span>
          {QUICK_EXAM_SWITCHER.map((item) => {
            const isCurr = initialRouteKey === item.route || examPreset === item.preset;
            return (
              <button
                key={item.route}
                type="button"
                onClick={() => {
                  setExamPreset(item.preset);
                  onNavigateRoute?.(item.route);
                }}
                className={`min-h-[40px] px-3 py-1.5 rounded-xl text-xs font-extrabold border transition-all cursor-pointer inline-flex items-center gap-1.5 shrink-0 whitespace-nowrap ${
                  isCurr
                    ? 'bg-cyan-500/20 text-cyan-200 border-cyan-400/60'
                    : 'bg-slate-950 text-slate-400 border-slate-800 hover:text-white'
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
          <div className="rounded-2xl bg-gradient-to-r from-rose-950/55 via-slate-950 to-teal-950/55 border border-rose-500/40 p-4 space-y-3">
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
              <div className="space-y-1">
                <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-rose-500/20 border border-rose-500/40 text-rose-300 text-[10px] font-black uppercase tracking-wider">
                  <Stethoscope className="w-3 h-3" />
                  <span>CEN 05/2026 • RRB Paramedical Answer Key Out (590 Posts)</span>
                </div>
                <h3 className="text-sm sm:text-base font-black text-white">
                  Official Digialm login, then check marks and shift rank
                </h3>
                <p className="text-[11px] text-slate-300 leading-relaxed">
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
                  className="min-h-[40px] px-3.5 py-2 rounded-xl bg-sky-600 hover:bg-sky-500 text-white rp-keep-white font-black text-xs inline-flex items-center gap-1.5 cursor-pointer transition-colors"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>Share Telegram {profile?.referral_code ? '(+₹5)' : ''}</span>
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Recent Saved Scorecards Strip */}
        {savedHistory.length > 0 && !result && (
          <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-slate-800/70">
            <button
              type="button"
              onClick={() => handleRestoreHistory(savedHistory[0])}
              className="min-h-[44px] px-3.5 rounded-xl bg-teal-500/15 hover:bg-teal-500/25 border border-teal-500/50 text-teal-100 text-xs font-black inline-flex items-center gap-1.5 cursor-pointer"
            >
              <History className="w-4 h-4 shrink-0" />
              <span>Open my last result — {savedHistory[0].rawScore}/{savedHistory[0].totalQuestions} ({String(savedHistory[0].examTitle).slice(0, 26)})</span>
            </button>
            {savedHistory.slice(1).map((h) => (
              <button
                key={h.shiftKey}
                type="button"
                onClick={() => handleRestoreHistory(h)}
                className="px-2.5 py-1 rounded-lg bg-slate-950 hover:bg-slate-800 border border-slate-700 text-[11px] font-bold text-teal-300 cursor-pointer truncate max-w-[230px]"
              >
                {h.examTitle.slice(0, 28)} ({h.rawScore}/{h.totalQuestions})
              </button>
            ))}
          </div>
        )}
      </div>


      {/* FRIEND VS-BATTLE CHALLENGE BANNER (When opened via ?fs= friend rank share URL) */}
      {friendBenchmark && (
        <div className="rounded-2xl bg-gradient-to-r from-amber-500/15 via-slate-900 to-teal-500/15 border border-amber-400/40 px-4 py-3 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <Swords className="w-5 h-5 text-amber-300 shrink-0" />
            <div className="text-xs">
              <div className="font-black text-amber-200">
                Shiftmate Head-to-Head Challenge: Target {friendBenchmark.score}{' '}
                {friendBenchmark.acc ? `(${friendBenchmark.acc}% Accuracy)` : ''}
              </div>
              <div className="text-[11px] text-slate-300">
                Enter your Digialm URL or score below and see how many marks ahead or behind your shiftmate you are.
              </div>
            </div>
          </div>
          {result && (
            <span
              className={`px-3 py-1 rounded-xl text-xs font-black ${
                activeMeritScore >= friendBenchmark.score
                  ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
                  : 'bg-rose-500/20 text-rose-300 border border-rose-500/40'
              }`}
            >
              {activeMeritScore >= friendBenchmark.score
                ? `🏆 You Lead (+${(activeMeritScore - friendBenchmark.score).toFixed(2)})`
                : `⚡ Behind (${(activeMeritScore - friendBenchmark.score).toFixed(2)})`}
            </span>
          )}
        </div>
      )}

      {/* MAIN TWO-COLUMN CHECKER + REPORT GRID */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 items-start">
        {/* LEFT COLUMN: INPUTS, MARKING RULES & PROFILE */}
        <div className="lg:col-span-5 bg-slate-900/75 border border-slate-800 rounded-3xl p-4 sm:p-6 shadow-xl space-y-4">
          <GuidedSteps hasSheet={Boolean(answerKeyUrl || rawInput || fileName)} hasResult={Boolean(result)} />
          <CascadingExamSelector presets={RANK_EXAM_PRESETS} examPreset={examPreset} onSelectPreset={setExamPreset} />
          <div className="text-[11px] font-black uppercase tracking-wider text-slate-400">Other ways to check</div>
          {/* 3 Input Modes */}
          <div className="grid grid-cols-3 gap-1.5 p-1 rounded-2xl bg-slate-950 border border-slate-800 text-[11px] font-black">
            <button
              type="button"
              onClick={() => {
                setInputTab('url');
                setParseError('');
              }}
              className={`py-2 px-2 rounded-xl flex items-center justify-center gap-1 cursor-pointer transition-all ${
                inputTab === 'url' ? 'bg-teal-500 text-slate-950' : 'text-slate-400 hover:text-white'
              }`}
            >
              <Link2 className="w-3.5 h-3.5 shrink-0" />
              <span>Link Help</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setInputTab('html');
                setParseError('');
              }}
              className={`py-2 px-2 rounded-xl flex items-center justify-center gap-1 cursor-pointer transition-all ${
                inputTab === 'html' ? 'bg-emerald-500 text-slate-950' : 'text-slate-400 hover:text-white'
              }`}
            >
              <Upload className="w-3.5 h-3.5 shrink-0" />
              <span>Upload / Paste</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setInputTab('manual');
                setParseError('');
              }}
              className={`py-2 px-2 rounded-xl flex items-center justify-center gap-1 cursor-pointer transition-all ${
                inputTab === 'manual' ? 'bg-cyan-500 text-slate-950' : 'text-slate-400 hover:text-white'
              }`}
            >
              <Zap className="w-3.5 h-3.5 shrink-0" />
              <span>Manual Rank</span>
            </button>
          </div>

          {/* MODE 1: LINK HELP (paste field is in the hero above) */}
          {inputTab === 'url' && (
            <div className="space-y-3">
              <p className="text-[11px] text-slate-400 leading-relaxed">
                Paste the link in the box at the top — checking starts automatically. Your exam and shift are detected from the response sheet itself.
              </p>
              {/* Chrome Mobile / Locked Portal 1-Tap Bookmarklet Helper */}
              <div className="rounded-xl bg-slate-950/70 border border-slate-800/90 px-3 py-2 text-[11px]">
                <button
                  type="button"
                  onClick={() => setShowBookmarklet((v) => !v)}
                  className="w-full flex items-center justify-between text-slate-300 font-bold cursor-pointer"
                >
                  <span>Cannot copy the link from the official portal? Tap for help</span>
                  {showBookmarklet ? <ChevronUp className="w-3.5 h-3.5 text-teal-400" /> : <ChevronDown className="w-3.5 h-3.5 text-slate-400" />}
                </button>
                {showBookmarklet && (
                  <div className="mt-2 pt-2 border-t border-slate-800 space-y-2 text-slate-400 leading-relaxed">
                    <p>
                      On the official answer key page, use Chrome Share / Download Page to save the file, then choose Upload .HTML above. Advanced users can save this helper as a bookmark:
                    </p>
                    <div className="flex items-center gap-2">
                      <code className="flex-1 truncate px-2 py-1 rounded bg-slate-900 border border-slate-800 font-mono text-[10px] text-cyan-300">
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
                        className="px-2.5 py-1 rounded-lg bg-teal-500/20 border border-teal-500/40 text-teal-200 text-[10px] font-black cursor-pointer shrink-0"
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
                className="w-full py-3 rounded-2xl bg-gradient-to-r from-teal-500 to-emerald-500 hover:brightness-105 text-slate-950 font-black text-xs flex items-center justify-center gap-2 cursor-pointer shadow-md shadow-teal-950/40"
              >
                <Upload className="w-4 h-4" />
                <span>{fileName ? `Loaded: ${fileName.slice(0, 28)} (Change)` : 'Upload Saved Digialm .HTML File'}</span>
              </button>
              <textarea
                rows={4}
                value={rawInput}
                onChange={(e) => setRawInput(e.target.value)}
                onPaste={(e) => {
                  const text = (e.clipboardData?.getData('text') || '').trim();
                  if (/Question ID|Chosen Option|rightAns/i.test(text)) {
                    e.preventDefault();
                    setRawInput(text);
                    evaluateHtmlInput(text, markingMode, 'clipboard_html');
                  }
                }}
                placeholder="Or paste the response sheet HTML / text copied from Chrome here..."
                className="w-full rounded-2xl bg-slate-950 border border-slate-800 focus:border-teal-500 focus:outline-none p-3 text-xs font-mono text-slate-200"
              />
            </div>
          )}

          {/* MODE 3: QUICK MANUAL SCORE RANK CHECK */}
          {inputTab === 'manual' && (
            <div className="space-y-3 p-3.5 rounded-2xl bg-slate-950/80 border border-slate-800">
              <div>
                <label className="text-[11px] font-bold text-slate-400 block mb-1">Exam Track</label>
                <select
                  value={examPreset}
                  onChange={(e) => setExamPreset(e.target.value)}
                  className="w-full rounded-xl bg-slate-900 border border-slate-700 px-3 py-2 text-xs font-bold text-white focus:outline-none focus:border-teal-400"
                >
                  {RANK_EXAM_PRESETS.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.label} (Max {p.maxMarks})
                    </option>
                  ))}
                </select>
              </div>
              <div className="grid grid-cols-2 gap-2.5">
                <div>
                  <label className="text-[11px] font-bold text-slate-400 block mb-1">Shift Date / Label</label>
                  <input
                    type="text"
                    value={manualShiftLabel}
                    onChange={(e) => setManualShiftLabel(e.target.value)}
                    placeholder="16 Mar 2026 Shift 1"
                    className="w-full rounded-xl bg-slate-900 border border-slate-700 px-3 py-2 text-xs font-bold text-white"
                  />
                </div>
                <div>
                  <label className="text-[11px] font-bold text-slate-400 block mb-1">
                    Raw Score (0–{activePresetObj.maxMarks})
                  </label>
                  <input
                    type="number"
                    step="0.33"
                    min="0"
                    max={activePresetObj.maxMarks}
                    value={manualScoreInput}
                    onChange={(e) => setManualScoreInput(e.target.value)}
                    className="w-full rounded-xl bg-slate-900 border border-slate-700 px-3 py-2 text-xs font-black text-teal-300"
                  />
                </div>
              </div>
            </div>
          )}

          {/* MARKING RULES (Only for URL/HTML modes) */}
          {inputTab !== 'manual' && (
            <div className="p-3.5 rounded-2xl bg-slate-950/75 border border-slate-800/90 space-y-2.5">
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                <span className="font-bold text-slate-300">Marking rule (official rule is selected):</span>
                <div className="flex flex-wrap items-center gap-1 bg-slate-900 p-1 rounded-xl border border-slate-800">
                  {Object.values(MARKING_PRESETS).map((mp) => (
                    <button
                      key={mp.id}
                      type="button"
                      onClick={() => handleRuleChange(mp.id, countMarkedReview, countBonus)}
                      className={`px-2 py-1 rounded-lg text-[10px] font-black cursor-pointer ${
                        markingMode === mp.id ? 'bg-teal-500 text-slate-950' : 'text-slate-400 hover:text-white'
                      }`}
                    >
                      {mp.label}
                    </button>
                  ))}
                </div>
              </div>
              <div className="flex flex-wrap gap-3 text-[11px] text-slate-300">
                <label className="inline-flex items-center gap-1.5 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={countMarkedReview}
                    onChange={(e) => handleRuleChange(markingMode, e.target.checked, countBonus)}
                    className="accent-teal-400 rounded"
                  />
                  <span>Count Marked-for-Review</span>
                </label>
                <label className="inline-flex items-center gap-1.5 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={countBonus}
                    onChange={(e) => handleRuleChange(markingMode, countMarkedReview, e.target.checked)}
                    className="accent-teal-400 rounded"
                  />
                  <span>Award Dropped Bonus</span>
                </label>
              </div>
            </div>
          )}

          {/* RANK & RESERVATION CONTROLS */}
          <div className="p-4 rounded-2xl bg-slate-950/90 border border-slate-800 space-y-3">
            <div className="text-[11px] font-black uppercase text-cyan-300 tracking-wider flex items-center gap-1.5">
              <Trophy className="w-3.5 h-3.5" />
              <span>Your category and zone — saved for next time, result updates instantly</span>
            </div>

            <div>
              <label className="text-[10px] font-bold text-slate-400 block mb-1">Your category</label>
              <div className="grid grid-cols-5 gap-1">
                {CUTOFF_CATEGORIES.map((c) => (
                  <button
                    key={c}
                    type="button"
                    onClick={() => setCategory(c)}
                    className={`min-h-[40px] py-1.5 rounded-lg text-[11px] font-black border cursor-pointer ${
                      category === c
                        ? 'bg-teal-500 text-slate-950 border-teal-400'
                        : 'bg-slate-900 text-slate-300 border-slate-800 hover:border-slate-700'
                    }`}
                  >
                    {c}
                  </button>
                ))}
              </div>
            </div>

              <div>
                <label className="text-[10px] font-bold text-slate-400 block mb-1">Your RRB zone</label>
                <select
                  value={zoneCode}
                  onChange={(e) => setZoneCode(e.target.value)}
                  className="w-full rounded-xl bg-slate-900 border border-slate-800 px-2.5 min-h-[44px] py-2 text-xs font-bold text-white"
                >
                  {ZONES_LIST.map((z) => (
                    <option key={z.code} value={z.code}>
                      {z.code === 'ALL' ? 'All-India Average' : `${z.name} (${z.competition})`}
                    </option>
                  ))}
                </select>
              </div>

            <button
              type="button"
              onClick={() => setShowOptional((v) => !v)}
              aria-expanded={showOptional}
              className="w-full min-h-[44px] px-3 rounded-xl bg-slate-900 border border-slate-800 text-left text-xs font-black text-slate-200 flex items-center justify-between cursor-pointer"
            >
              <span>Your details (optional) — reservation, gender, state, branch</span>
              {showOptional ? <ChevronUp className="w-4 h-4 text-teal-400 shrink-0" /> : <ChevronDown className="w-4 h-4 text-slate-400 shrink-0" />}
            </button>
            {showOptional && (
            <>
            <div>
              <div>
                <label className="text-[10px] font-bold text-slate-400 block mb-1">Reservation (PwBD / Ex-Servicemen)</label>
                <select
                  value={reservation}
                  onChange={(e) => setReservation(e.target.value)}
                  className="w-full rounded-xl bg-slate-900 border border-slate-800 px-2.5 py-2 text-xs font-bold text-white"
                >
                  {HORIZONTAL_RESERVATIONS.map((r) => (
                    <option key={r.id} value={r.id}>
                      {r.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label className="text-[10px] font-bold text-slate-400 block mb-1">How tough was your shift? (optional)</label>
              <select
                value={difficultyId}
                onChange={(e) => setDifficultyId(e.target.value)}
                className="w-full rounded-xl bg-slate-900 border border-slate-800 px-2.5 py-2 text-xs font-bold text-white"
              >
                {SHIFT_DIFFICULTY_LEVELS.map((lvl) => (
                  <option key={lvl.id} value={lvl.id}>
                    {lvl.label} ({lvl.badge})
                  </option>
                ))}
              </select>
            </div>

            <ExtraProfileFields
              gender={gender} setGender={setGender}
              stateName={stateName} setStateName={setStateName}
              branch={branch} setBranch={setBranch}
              reservation={reservation} ccaaPct={ccaaPct} setCcaaPct={setCcaaPct}
              showBranch={showBranchField}
            />
            {activeExamPreset === 'paramedical-2026' && (
              <div>
                <label className="text-[10px] font-bold text-teal-300 block mb-1">
                  Paramedical post
                </label>
                <select
                  value={paramedicalPostId}
                  onChange={(e) => setParamedicalPostId(e.target.value)}
                  className="w-full rounded-xl bg-slate-900 border border-teal-500/40 px-2.5 py-2 text-xs font-bold text-white"
                >
                  {PARAMEDICAL_POSTS.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.label}
                    </option>
                  ))}
                </select>
              </div>
            )}
            </>
            )}
          </div>

          {parseError && inputTab !== 'url' && (
            <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 text-xs text-rose-300 flex items-start gap-2">
              <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{parseError}</span>
            </div>
          )}

          <PrivacyConsent shareAnon={shareAnon} setShareAnon={setShareAnon} />

          {/* SUBMIT & RESET */}
          <div className="flex gap-2.5">
            <button
              type="button"
              disabled={fetchingUrl}
              onClick={() => {
                if (inputTab === 'url') handleFetchAndCalculateUrl();
                else if (inputTab === 'html') evaluateHtmlInput(rawInput, markingMode, 'manual_calculate');
                else computeManualResult();
              }}
              className="flex-1 min-h-[48px] py-3 px-4 rounded-xl bg-gradient-to-r from-teal-500 to-emerald-500 hover:brightness-105 disabled:opacity-60 text-slate-950 font-black text-xs sm:text-sm cursor-pointer shadow-lg shadow-teal-950/40"
            >
              {fetchingUrl
                ? 'Checking your answer key…'
                : inputTab === 'url'
                ? 'Check my score and rank →'
                : inputTab === 'html'
                ? 'Check my score and rank →'
                : 'Check my rank and cutoff →'}
            </button>
            {result && (
              <button
                type="button"
                onClick={handleReset}
                className="px-3.5 py-3 rounded-xl bg-slate-950 hover:bg-slate-800 border border-slate-800 text-slate-300 font-bold text-xs cursor-pointer"
                title="Reset"
              >
                <RotateCcw className="w-4 h-4" />
              </button>
            )}
          </div>

          <div className="text-[11px] text-slate-400 flex items-center gap-1.5">
            <Lock className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
            <span>Roll Number &amp; Candidate Name remain 100% private in your browser only.</span>
          </div>
        </div>

        {/* RIGHT COLUMN: COMPREHENSIVE SCORE, RANK, 21 RRB ZONES & QUESTION AUDIT */}
        <div ref={resultRef} className="lg:col-span-7 space-y-5 scroll-mt-36">
          {fetchingUrl && !result && (
            <div className="rounded-3xl border border-teal-500/30 bg-slate-900/75 p-5 space-y-3 animate-pulse" aria-label="Loading your result">
              <div className="h-4 w-2/3 rounded bg-slate-800" />
              <div className="grid grid-cols-2 gap-3">
                <div className="h-20 rounded-2xl bg-slate-800/80" />
                <div className="h-20 rounded-2xl bg-slate-800/80" />
              </div>
              <div className="h-4 w-1/2 rounded bg-slate-800" />
              <p className="text-xs font-bold text-teal-300">Reading your response sheet… calculating marks… checking rank…</p>
            </div>
          )}
          {result ? (
            <>
              {/* RESULT AT A GLANCE: score, rank, cutoff verdict, share — one screen */}
              <div className="rounded-3xl border border-orange-500/40 bg-gradient-to-br from-slate-900 via-[#141021] to-slate-900 p-4 sm:p-5 shadow-2xl space-y-3">
                <div className="grid grid-cols-3 gap-2 text-center">
                  <div className="min-w-0">
                    <div className="text-[10px] font-black uppercase tracking-wider text-emerald-300">Your score</div>
                    <div className="text-2xl sm:text-3xl font-black text-white tabular-nums truncate">
                      {activeMeritScore}<span className="text-sm text-slate-400 font-semibold">/{activeMeritMax}</span>
                    </div>
                  </div>
                  <div className="min-w-0">
                    <div className="text-[10px] font-black uppercase tracking-wider text-teal-300">Shift rank</div>
                    <div className="text-2xl sm:text-3xl font-black text-white tabular-nums truncate">
                      {rankReport?.shiftStats?.overall_rank ? `#${rankReport.shiftStats.overall_rank}` : rankLoading ? '…' : '—'}
                    </div>
                    <div className="text-[10px] leading-tight text-slate-400">
                      {rankReport?.shiftStats?.total_in_shift > 0
                        ? `of ${rankReport.shiftStats.total_in_shift.toLocaleString('en-IN')} checked here`
                        : rankLoading ? 'checking rank…' : 'students checked here'}
                    </div>
                  </div>
                  <div className="min-w-0">
                    <div className="text-[10px] font-black uppercase tracking-wider text-amber-300">Cutoff</div>
                    {(() => {
                      const ev = liveNormCutoffEval || rankReport?.normCutoffEval;
                      if (!rankReport?.threshold || !ev) {
                        return <div className="text-2xl sm:text-3xl font-black text-slate-400">{rankLoading ? '…' : '—'}</div>;
                      }
                      return (
                        <>
                          <div className={`text-lg sm:text-2xl font-black leading-tight ${ev.status === 'safe' ? 'text-emerald-300' : ev.status === 'borderline' ? 'text-amber-300' : 'text-rose-300'}`}>
                            {ev.status === 'safe' ? 'Above ✓' : ev.status === 'borderline' ? 'Borderline' : 'Below'}
                          </div>
                          <div className="text-[10px] leading-tight text-slate-400">
                            {category} target {rankReport.threshold} ({ev.delta >= 0 ? '+' : ''}{ev.delta})
                          </div>
                        </>
                      );
                    })()}
                  </div>
                </div>
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="text-[10px] font-black uppercase text-slate-400 mr-0.5">Cutoff for:</span>
                  {CUTOFF_CATEGORIES.map((c) => (
                    <button
                      key={c}
                      type="button"
                      onClick={() => setCategory(c)}
                      className={`min-h-[36px] px-2.5 rounded-lg text-[11px] font-black border cursor-pointer ${category === c ? 'bg-teal-500 text-slate-950 border-teal-400' : 'bg-slate-950 text-slate-300 border-slate-800'}`}
                    >
                      {c}
                    </button>
                  ))}
                  <select
                    aria-label="Your RRB zone"
                    value={zoneCode}
                    onChange={(e) => setZoneCode(e.target.value)}
                    className="flex-1 min-w-[130px] min-h-[36px] rounded-lg bg-slate-950 border border-slate-800 px-2 text-[11px] font-bold text-white"
                  >
                    {ZONES_LIST.map((z) => (
                      <option key={z.code} value={z.code}>
                        {z.code === 'ALL' ? 'All-India Average' : z.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={handleShareWhatsApp}
                    className="flex-1 min-h-[48px] rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white rp-keep-white font-black text-xs sm:text-sm flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <Share2 className="w-4 h-4 shrink-0" /> Share on WhatsApp
                  </button>
                  <button
                    type="button"
                    disabled={downloadingPng}
                    onClick={() => handleDownloadScorecardPng(false)}
                    className="flex-1 min-h-[48px] rounded-xl bg-gradient-to-r from-amber-500 to-orange-500 hover:brightness-105 disabled:opacity-60 text-slate-950 font-black text-xs sm:text-sm flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <Download className="w-4 h-4 shrink-0" /> {downloadingPng ? 'Preparing…' : 'Download scorecard'}
                  </button>
                </div>
                <p className="text-[10px] text-slate-500 text-center">Rank and cutoff are estimates from students who checked here, not official RRB figures. Full analysis below.</p>
              </div>

              {/* TOP SCORECARD CARD */}
              <div className="bg-gradient-to-br from-slate-900 via-[#0C1322] to-slate-900 border border-teal-500/35 rounded-3xl p-5 sm:p-7 shadow-2xl space-y-5">
                {/* Official RRB / Digialm Board Header Banner (extracted directly from sheet) */}
                {result.examBannerUrl && (
                  <div className="p-2.5 rounded-2xl bg-white border border-slate-700/60 shadow-inner flex items-center justify-center overflow-hidden">
                    <img
                      src={result.examBannerUrl}
                      alt={result.examOrgTitle || result.examTitle || 'Official RRB Header'}
                      className="max-h-16 sm:max-h-20 w-auto max-w-full object-contain"
                    />
                  </div>
                )}

                {/* Private Candidate Metadata Banner */}
                {(result.rollNumber || result.shiftDate || result.shiftTime || result.venue) && (
                  <div className="p-3 rounded-2xl bg-slate-950/90 border border-slate-800 grid grid-cols-2 sm:grid-cols-4 gap-2 text-[11px]">
                    {result.rollNumber && (
                      <div>
                        <span className="text-slate-400 block text-[10px]">Roll No (Private)</span>
                        <strong className="text-white font-mono">{result.rollNumber}</strong>
                      </div>
                    )}
                    {result.shiftDate && (
                      <div>
                        <span className="text-slate-400 block text-[10px]">Exam Date</span>
                        <strong className="text-teal-300">{result.shiftDate}</strong>
                      </div>
                    )}
                    {result.shiftTime && (
                      <div>
                        <span className="text-slate-400 block text-[10px]">Shift Time</span>
                        <strong className="text-cyan-300">{result.shiftTime}</strong>
                      </div>
                    )}
                    {result.venue && (
                      <div className="truncate">
                        <span className="text-slate-400 block text-[10px]">Test Centre</span>
                        <strong className="text-slate-300 truncate block">{result.venue}</strong>
                      </div>
                    )}
                  </div>
                )}

                {/* Score & Normalized Dual Hero */}
                <div className="space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="text-[11px] font-black uppercase text-teal-300 tracking-wider">
                      {result.examTitle}
                      {result.meritSummary && (
                        <span className="ml-2 px-2 py-0.5 rounded bg-amber-500/20 text-amber-300 text-[10px]">
                          Part-A Merit Isolated
                        </span>
                      )}
                    </div>
                    <div className="text-[11px] text-slate-400">
                      Accuracy: <strong className="text-amber-300">{result.meritSummary?.accuracy ?? result.accuracy}%</strong>
                      {result.format !== 'manual_score' && (
                        <>
                          {' '}• Positive: <strong className="text-emerald-400">+{result.positiveMarks}</strong> • Negative:{' '}
                          <strong className="text-rose-400">-{result.negativePenalty}</strong>
                        </>
                      )}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div className="p-4 rounded-2xl bg-gradient-to-br from-emerald-950/75 via-slate-950 to-slate-950 border border-emerald-500/45 shadow-lg">
                      <div className="text-[10px] font-black uppercase tracking-wider text-emerald-300">
                        Raw Marks
                      </div>
                      <div className="text-3xl sm:text-4xl font-black text-white mt-1 tabular-nums">
                        {activeMeritScore}{' '}
                        <span className="text-base text-slate-400 font-semibold">/ {activeMeritMax}</span>
                      </div>
                      <div className="text-[10px] text-slate-400 mt-1">
                        Official Response Score
                      </div>
                    </div>

                    {(liveNormEst || rankReport?.normEst) && (() => {
                      const normObj = liveNormEst || rankReport.normEst;
                      return (
                        <div className="p-4 rounded-2xl bg-gradient-to-br from-indigo-950/75 via-slate-950 to-slate-950 border border-cyan-400/45 shadow-lg">
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-[10px] font-black uppercase tracking-wider text-cyan-300">
                              Normalization Mark
                            </span>
                            <span className="px-2 py-0.5 rounded-full bg-cyan-500/15 border border-cyan-500/30 text-[9px] font-black text-cyan-200">
                              {normObj.boost >= 0 ? `+${normObj.boost}` : normObj.boost} Shift Diff
                            </span>
                          </div>
                          <div className="text-3xl sm:text-4xl font-black text-cyan-200 mt-1 tabular-nums">
                            {normObj.normalizedScore}{' '}
                            <span className="text-base text-slate-400 font-semibold">/ {activeMeritMax}</span>
                          </div>
                          <div className="text-[10px] text-slate-400 mt-1">
                            {normObj.methodLabel || normObj.difficulty?.label}
                          </div>
                        </div>
                      );
                    })()}
                  </div>

                  {result.meritSummary && (
                    <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded-xl bg-slate-950 border border-slate-800 text-[11px]">
                      <span className="text-slate-400">{result.meritSummary.qualifyingName}:</span>
                      <strong className={result.meritSummary.qualifyingPassed ? 'text-emerald-300' : 'text-rose-300'}>
                        {result.meritSummary.qualifyingScore}/{result.meritSummary.qualifyingMaxMarks} ({result.meritSummary.qualifyingPct}% •{' '}
                        {result.meritSummary.qualifyingPassed ? 'QUALIFIED ≥35%' : 'BELOW 35%'})
                      </strong>
                    </div>
                  )}

                  {activeExamPreset === 'paramedical-2026' && (() => {
                    const minQ = getParamedicalMinimumQualifying(category, activeMeritMax || 100);
                    const qualified = activeMeritScore >= minQ.minMarks;
                    return (
                      <div className="flex flex-wrap items-center justify-between gap-2 px-3 py-2 rounded-xl bg-slate-950/90 border border-slate-800 text-[11px]">
                        <div>
                          <span className="text-slate-400">CEN 05/2026 Minimum Qualifying ({minQ.category} {minQ.minPct}%): </span>
                          <strong className={qualified ? 'text-emerald-300' : 'text-rose-300'}>
                            {qualified ? `QUALIFIED ✓ (${activeMeritScore} ≥ ${minQ.minMarks})` : `Needs ${minQ.minMarks} marks`}
                          </strong>
                        </div>
                        {onNavigateRoute && (
                          <button
                            type="button"
                            onClick={() => onNavigateRoute('tools/rrb-document-verification-checker')}
                            className="text-teal-300 hover:text-teal-200 font-black underline underline-offset-2 cursor-pointer"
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
                    <div className="p-2.5 sm:p-3 rounded-2xl bg-slate-950/90 border border-emerald-500/25 min-w-0">
                      <div className="text-[10px] text-slate-400">Right</div>
                      <div className="text-lg font-black text-emerald-300">
                        {result.correct}
                        {result.bonus > 0 && (
                          <span className="text-xs text-amber-300 ml-1">+{result.bonus}</span>
                        )}
                      </div>
                    </div>
                    <div className="p-3 rounded-2xl bg-slate-950/90 border border-rose-500/25">
                      <div className="text-[10px] text-slate-400">Wrong</div>
                      <div className="text-lg font-black text-rose-300">{result.wrong}</div>
                    </div>
                    <div className="p-3 rounded-2xl bg-slate-950/90 border border-amber-500/25">
                      <div className="text-[10px] text-slate-400">Bonus</div>
                      <div className="text-lg font-black text-amber-300">{result.bonus}</div>
                    </div>
                    <div className="p-3 rounded-2xl bg-slate-950/90 border border-slate-800">
                      <div className="text-[10px] text-slate-400">Skipped</div>
                      <div className="text-lg font-black text-slate-200">{result.unattempted}</div>
                    </div>
                  </div>
                )}

                {/* LIVE CROWDSOURCED SHIFT RANK + ZONE CUTOFF VERDICT */}
                {rankReport && (
                  <div className="p-4 rounded-2xl bg-slate-950/90 border border-teal-500/35 space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="text-[11px] font-black uppercase text-teal-300 flex items-center gap-1.5">
                        <Users className="w-3.5 h-3.5" />
                        <span>Your rank</span>
                      </span>
                      <div className="flex flex-wrap items-center gap-1.5">
                        <div className="inline-flex rounded-lg bg-slate-900 border border-slate-800 p-0.5 text-[10px] font-bold">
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
                                  ? 'bg-teal-500 text-slate-950 font-black'
                                  : 'text-slate-400 hover:text-slate-200'
                              }`}
                            >
                              {m.label}
                            </button>
                          ))}
                        </div>
                        <span className="px-2 py-0.5 rounded-md bg-slate-900 border border-slate-700 text-[10px] font-bold text-slate-300">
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
                              <div className="flex flex-wrap items-center justify-between gap-2 pb-1 border-b border-slate-800/80">
                                <span className="text-xs font-black text-white flex items-center gap-1.5">
                                  {sec.isNormSection ? (
                                    <TrendingUp className="w-3.5 h-3.5 text-cyan-400" />
                                  ) : (
                                    <Trophy className="w-3.5 h-3.5 text-amber-400" />
                                  )}
                                  <span>{sec.title}</span>
                                </span>
                                <span className="text-[10px] text-slate-400">{sec.subtitle}</span>
                              </div>

                              <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                                {sec.cards.map((card) => {
                                  const accentMap = {
                                    rose: { icon: 'text-rose-400', box: 'border-rose-500/40 bg-rose-500/10 text-rose-300', row: 'border-rose-500/20' },
                                    sky: { icon: 'text-sky-400', box: 'border-sky-500/40 bg-sky-500/10 text-sky-300', row: 'border-sky-500/20' },
                                    amber: { icon: 'text-amber-400', box: 'border-amber-500/40 bg-amber-500/10 text-amber-300', row: 'border-amber-500/20' },
                                    emerald: { icon: 'text-emerald-400', box: 'border-emerald-500/40 bg-emerald-500/10 text-emerald-300', row: 'border-emerald-500/20' },
                                    indigo: { icon: 'text-indigo-400', box: 'border-indigo-500/40 bg-indigo-500/10 text-indigo-300', row: 'border-indigo-500/20' },
                                    teal: { icon: 'text-teal-400', box: 'border-teal-500/40 bg-teal-500/10 text-teal-300', row: 'border-teal-500/20' },
                                    violet: { icon: 'text-violet-400', box: 'border-violet-500/40 bg-violet-500/10 text-violet-300', row: 'border-violet-500/20' },
                                    cyan: { icon: 'text-cyan-400', box: 'border-cyan-500/40 bg-cyan-500/10 text-cyan-300', row: 'border-cyan-500/20' },
                                  };
                                  const st = accentMap[card.accent] || accentMap.indigo;
                                  return (
                                    <div
                                      key={`${sec.title}-${card.key}`}
                                      className={`px-3 py-2.5 rounded-xl bg-slate-900/95 border ${st.row} flex items-center justify-between gap-2.5`}
                                    >
                                      <div className="min-w-0 space-y-0.5">
                                        <div className="flex flex-wrap items-center gap-1.5">
                                          {card.iconType === 'trophy' && <Trophy className={`w-3.5 h-3.5 shrink-0 ${st.icon}`} />}
                                          {card.iconType === 'clock' && <Clock className={`w-3.5 h-3.5 shrink-0 ${st.icon}`} />}
                                          {card.iconType === 'tag' && <Tag className={`w-3.5 h-3.5 shrink-0 ${st.icon}`} />}
                                          {card.iconType === 'pin' && <MapPin className={`w-3.5 h-3.5 shrink-0 ${st.icon}`} />}
                                          {card.iconType === 'grid' && <LayoutGrid className={`w-3.5 h-3.5 shrink-0 ${st.icon}`} />}
                                          <span className="text-[11px] sm:text-xs font-extrabold text-slate-100 truncate">
                                            {card.label}
                                          </span>
                                          {card.rankJump > 0 && (
                                            <span className="px-1.5 py-0.5 rounded bg-emerald-500/20 text-emerald-300 text-[9px] font-black">
                                              ↑ +{card.rankJump.toLocaleString('en-IN')}
                                            </span>
                                          )}
                                        </div>
                                        <div className="flex flex-wrap items-center gap-1.5 text-[10px] text-slate-400">
                                          <span>
                                            Out of <strong className="text-slate-200">{Number(card.outOf || 0).toLocaleString('en-IN')}</strong>
                                          </span>
                                          {card.topPctLabel && (
                                            <span className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded bg-emerald-500/15 border border-emerald-500/30 text-[9px] font-black text-emerald-300">
                                              <ArrowUpRight className="w-2.5 h-2.5" />
                                              {card.topPctLabel}
                                            </span>
                                          )}
                                          <span className="text-[9px] uppercase tracking-wider text-slate-400 font-bold">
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

                        <div className="flex flex-wrap items-center justify-between gap-2 pt-1 text-[11px] text-slate-400">
                          <span>Shift Avg: <strong className="text-slate-200">{rankReport.shiftStats.shift_avg}</strong></span>
                          <span>Shift Percentile: <strong className="text-emerald-300">{rankReport.shiftStats.percentile}%</strong></span>
                          {Number.isFinite(Number(rankReport.shiftStats.shift_avg)) && (
                            <span>
                              vs Avg:{' '}
                              <strong className={activeMeritScore >= rankReport.shiftStats.shift_avg ? 'text-emerald-300' : 'text-rose-300'}>
                                {activeMeritScore >= rankReport.shiftStats.shift_avg ? '+' : ''}
                                {(activeMeritScore - rankReport.shiftStats.shift_avg).toFixed(2)}
                              </strong>
                            </span>
                          )}
                          <span>Topper Score: <strong className="text-amber-300">{rankReport.shiftStats.shift_topper}</strong></span>
                        </div>
                      </div>
                    ) : (
                      <p className="text-[11px] text-slate-400 leading-relaxed">
                        You are among the first students from this shift to check here. Share this page with your shift group so the rank and average become more accurate.
                      </p>
                    )}

                    {/* Target Zone Cutoff Verdict + Expand 21 Zones Toggle */}
                    <div className="pt-2.5 border-t border-slate-800 flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <div className="text-[10px] text-slate-400">
                          {rankReport.cutoffBenchmark.zone.name} ({category}{reservation !== 'none' ? ` + ${reservation.toUpperCase()}` : ''}) Safe Benchmark: <strong className="text-white">{rankReport.threshold}</strong>
                        </div>
                        <div className="text-xs font-black mt-0.5 flex items-center gap-1">
                          <ShieldCheck className="w-3.5 h-3.5 text-teal-400 shrink-0" />
                          {(() => {
                            const effEval = liveNormCutoffEval || rankReport.normCutoffEval;
                            const effScore = liveNormEst?.normalizedScore ?? rankReport.normEst.normalizedScore;
                            if (effEval.status === 'safe') {
                              return (
                                <span className="text-emerald-300">
                                  Safe Zone (+{effEval.delta} Above Cutoff After Norm.)
                                </span>
                              );
                            }
                            if (effEval.status === 'borderline') {
                              return (
                                <span className="text-amber-300">
                                  Borderline ({effEval.delta} vs Cutoff — Target CBT-2 Boost)
                                </span>
                              );
                            }
                            return (
                              <span className="text-rose-300">
                                {Math.abs(effEval.delta)} Marks Short ({effScore} Norm Est)
                              </span>
                            );
                          })()}
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={() => setShowAllZones((v) => !v)}
                        className="px-3 py-1.5 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-700 text-[11px] font-black text-cyan-300 inline-flex items-center gap-1 cursor-pointer"
                      >
                        <MapPin className="w-3.5 h-3.5" />
                        <span>Safe in {safeZonesCount}/21 RRBs</span>
                        {showAllZones ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
                      </button>
                    </div>

                    <AiInlineActionCard
                      title="What your score means"
                      subtitle="Based on your score and the expected cutoff for your zone"
                      buttonLabel="Get AI Verdict & Strategy"
                      payloadBuilder={() => ({
                        mode: 'answer_key_advisor',
                        rankSummary: {
                          exam: result.examTitle,
                          category,
                          reservation,
                          zone: rankReport?.cutoffBenchmark?.zone?.name,
                          rawMarks: result.rawScore,
                          normalizedEst: liveNormEst?.normalizedScore ?? rankReport?.normEst?.normalizedScore,
                          threshold: rankReport?.threshold,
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
                    {showAllZones && (
                      <div className="pt-2 grid grid-cols-1 sm:grid-cols-2 gap-1.5 max-h-60 overflow-y-auto pr-1 text-[11px]">
                        {(rankReport.allZoneBenchmarks || []).map((z) => (
                          <div
                            key={z.code}
                            className="px-2.5 py-1.5 rounded-lg bg-slate-900 border border-slate-800 flex items-center justify-between gap-2"
                          >
                            <span className="font-bold text-slate-200 truncate">{z.name}</span>
                            <span
                              className={`font-black shrink-0 ${
                                z.status === 'safe'
                                  ? 'text-emerald-300'
                                  : z.status === 'borderline'
                                  ? 'text-amber-300'
                                  : 'text-rose-400'
                              }`}
                            >
                              {z.cutoff} ({z.delta >= 0 ? `+${z.delta}` : z.delta})
                            </span>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}

                {result.warnings?.length > 0 && (
                  <div className="p-3 rounded-xl bg-amber-500/10 border border-amber-500/30 text-[11px] text-amber-200 leading-relaxed">
                    {result.warnings[0]}
                  </div>
                )}

                {/* SECTION-WISE TABLE */}
                {result.sections?.length > 0 && (
                  <div className="overflow-x-auto max-w-full rounded-2xl border border-slate-800">
                    <table className="w-full min-w-[580px] text-left text-xs">
                      <thead className="bg-slate-950 text-teal-300 font-black uppercase text-[10px]">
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
                      <tbody className="divide-y divide-slate-800/80 bg-slate-950/60">
                        {result.sections.map((sec) => {
                          const isQualifyingTrade =
                            result.totalQuestions >= 140 && /part\s*b|trade|qualif/i.test(sec.name);
                          const secPct =
                            sec.total > 0 ? Math.round((sec.rawScore / sec.total) * 100) : 0;
                          return (
                            <tr key={sec.name} className="hover:bg-slate-800/30">
                              <td className="px-3 py-2.5 font-bold text-white">
                                <span>{sec.name}</span>
                                {isQualifyingTrade && (
                                  <span
                                    className={`ml-1.5 inline-block px-1.5 py-0.5 rounded text-[9px] font-black ${
                                      secPct >= 35
                                        ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                                        : 'bg-rose-500/20 text-rose-300 border border-rose-500/30'
                                    }`}
                                  >
                                    Qualifying {secPct}% ({secPct >= 35 ? 'Pass ≥35%' : 'Need 35%'})
                                  </span>
                                )}
                              </td>
                              <td className="px-2 py-2.5 text-center text-slate-400">{sec.total}</td>
                              <td className="px-2 py-2.5 text-center font-bold text-emerald-300">
                                {sec.correct}
                                {sec.bonus > 0 && <span className="text-amber-300">+{sec.bonus}</span>}
                              </td>
                              <td className="px-2 py-2.5 text-center font-bold text-rose-300">{sec.wrong}</td>
                              <td className="px-2 py-2.5 text-center text-slate-400">{sec.unattempted}</td>
                              <td className="px-2 py-2.5 text-center text-amber-300 font-bold">{sec.accuracy}%</td>
                              <td className="px-3 py-2.5 text-right font-black text-teal-300">{sec.rawScore}</td>
                            </tr>
                          );
                        })}
                        <tr className="bg-amber-400/15 text-white font-black">
                          <td className="px-3 py-2.5 text-amber-300">Total Overall</td>
                          <td className="px-2 py-2.5 text-center">{result.totalQuestions}</td>
                          <td className="px-2 py-2.5 text-center text-emerald-300">
                            {result.correct}
                            {result.bonus > 0 && <span className="text-amber-300">+{result.bonus}</span>}
                          </td>
                          <td className="px-2 py-2.5 text-center text-rose-300">{result.wrong}</td>
                          <td className="px-2 py-2.5 text-center">{result.unattempted}</td>
                          <td className="px-2 py-2.5 text-center text-amber-300">{result.accuracy}%</td>
                          <td className="px-3 py-2.5 text-right text-amber-300">{result.rawScore}</td>
                        </tr>
                      </tbody>
                    </table>
                  </div>
                )}

                {/* BILINGUAL AUTO SUBJECT BREAKDOWN (When Digialm Groups Entire Paper Into 1 Label e.g. RRB ALP) */}
                {Array.isArray(result.subjectBreakdown) && result.subjectBreakdown.length > 1 && (
                  <div className="rounded-2xl border border-teal-500/25 bg-teal-950/15 overflow-x-auto max-w-full">
                    <div className="px-3.5 py-2.5 border-b border-teal-500/20 flex flex-wrap items-center justify-between gap-2 bg-slate-900/85">
                      <span className="text-xs font-black text-teal-300 flex items-center gap-1.5">
                        <Sparkles className="w-3.5 h-3.5" />
                        <span>Subject-wise score</span>
                      </span>
                      <span className="text-[10px] text-slate-400">
                        Digialm lumped {result.totalQuestions} Qs under 1 section — classified across Maths, Reasoning, Science &amp; GA
                      </span>
                    </div>
                    <table className="w-full min-w-[580px] text-left text-xs">
                      <thead>
                        <tr className="text-[10px] uppercase tracking-wider text-slate-400 bg-slate-950/70 border-b border-slate-800">
                          <th className="px-3 py-2">Subject</th>
                          <th className="px-2 py-2 text-center">Qs</th>
                          <th className="px-2 py-2 text-center text-emerald-300">Right</th>
                          <th className="px-2 py-2 text-center text-rose-300">Wrong</th>
                          <th className="px-2 py-2 text-center">Skip</th>
                          <th className="px-2 py-2 text-center">Acc %</th>
                          <th className="px-3 py-2 text-right">Net Score</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-800/70">
                        {result.subjectBreakdown.map((sub) => (
                          <tr key={sub.name} className="hover:bg-slate-900/50">
                            <td className="px-3 py-2 font-bold text-slate-200">{sub.name}</td>
                            <td className="px-2 py-2 text-center text-slate-400">{sub.total}</td>
                            <td className="px-2 py-2 text-center font-bold text-emerald-300">
                              {sub.correct}
                              {sub.bonus > 0 && <span className="text-amber-300">+{sub.bonus}</span>}
                            </td>
                            <td className="px-2 py-2 text-center font-bold text-rose-300">{sub.wrong}</td>
                            <td className="px-2 py-2 text-center text-slate-400">{sub.unattempted}</td>
                            <td className="px-2 py-2 text-center text-amber-300 font-bold">{sub.accuracy}%</td>
                            <td className="px-3 py-2 text-right font-black text-cyan-300">{sub.rawScore}</td>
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
                        className="flex-1 py-3 px-3 rounded-xl bg-gradient-to-r from-amber-500 to-orange-500 hover:brightness-105 disabled:opacity-60 text-slate-950 font-black text-xs flex items-center justify-center gap-1.5 cursor-pointer shadow-lg shadow-amber-950/40"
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
                        className="px-3 py-3 rounded-xl bg-slate-950 hover:bg-slate-800 border border-amber-500/40 text-amber-300 font-bold text-xs inline-flex items-center justify-center cursor-pointer shrink-0"
                      >
                        {pngPreviewAsset ? <X className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                      </button>
                    </div>

                    <button
                      type="button"
                      onClick={async () => {
                        trackEvent('answer_key_export_a4_pdf', { exam_preset: result.examPreset || examPreset });
                        const { exportAnswerKeyCleanPdf } = await import('../utils/answerKeyPdfExport');
                        exportAnswerKeyCleanPdf({ result, rankReport, category, profile: { gender, stateName, branch: showBranchField ? branch : '', ccaaPct: reservation === 'ccaa' ? ccaaPct : '' } });
                      }}
                      className="py-3 px-3 rounded-xl bg-slate-950 hover:bg-slate-800 border border-cyan-500/45 text-cyan-300 font-black text-xs flex items-center justify-center gap-1.5 cursor-pointer"
                    >
                      <FileText className="w-4 h-4 shrink-0" />
                      <span>Save Clean A4 PDF</span>
                    </button>

                    <div className="flex gap-1.5">
                      <button
                        type="button"
                        onClick={handleShareWhatsApp}
                        className="flex-1 py-3 px-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white rp-keep-white font-black text-xs flex items-center justify-center gap-1.5 cursor-pointer"
                      >
                        <Share2 className="w-4 h-4 shrink-0" />
                        <span>Share Rank</span>
                      </button>
                      <button
                        type="button"
                        onClick={handleCopyShareLink}
                        className="px-3 py-3 rounded-xl bg-slate-950 hover:bg-slate-800 border border-slate-700 text-slate-200 font-bold text-xs inline-flex items-center gap-1 cursor-pointer shrink-0"
                        title="Copy Share Link"
                      >
                        {copiedLink ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
                      </button>
                    </div>
                  </div>

                  {/* Privacy, QR Code & Theme Controls for PNG Scorecard */}
                  <div className="flex flex-wrap items-center justify-between gap-2 px-3 py-2.5 rounded-xl bg-slate-950/75 border border-slate-800/80 text-[11px] text-slate-300">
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
                          className="accent-teal-400 rounded"
                        />
                        <QrCode className="w-3.5 h-3.5 text-teal-400" />
                        <span>Scan QR</span>
                      </label>
                      <button
                        type="button"
                        onClick={() => setPngTheme((t) => (t === 'dark' ? 'light' : 'dark'))}
                        className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg bg-slate-900 border border-slate-700 text-[10px] font-black text-slate-200 cursor-pointer"
                      >
                        {pngTheme === 'dark' ? (
                          <>
                            <Moon className="w-3 h-3 text-amber-300" />
                            <span>Dark Card</span>
                          </>
                        ) : (
                          <>
                            <Sun className="w-3 h-3 text-amber-300" />
                            <span>Light Print</span>
                          </>
                        )}
                      </button>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleDownloadScorecardPng(true)}
                      className="text-[11px] font-black text-amber-300 hover:text-amber-200 underline underline-offset-2 cursor-pointer"
                    >
                      {pngPreviewAsset ? 'Refresh PNG Preview' : 'Preview PNG Card →'}
                    </button>
                  </div>

                  {/* Live Inline HD Scorecard PNG Preview */}
                  {pngPreviewAsset?.dataUrl && (
                    <div className="rounded-2xl bg-slate-950 border border-amber-500/35 p-3 sm:p-4 space-y-3">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-black text-amber-300">
                          HD Scorecard Preview (4:5 Status &amp; Telegram Ready)
                        </span>
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={handleNativeSharePng}
                            className="px-2.5 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white rp-keep-white text-[11px] font-black inline-flex items-center gap-1 cursor-pointer"
                          >
                            <Share2 className="w-3.5 h-3.5" />
                            <span>Share PNG</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDownloadScorecardPng(false)}
                            className="px-2.5 py-1.5 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 text-[11px] font-black inline-flex items-center gap-1 cursor-pointer"
                          >
                            <Download className="w-3.5 h-3.5" />
                            <span>Download</span>
                          </button>
                        </div>
                      </div>
                      <img
                        src={pngPreviewAsset.dataUrl}
                        alt="Generated RailwayPrep Answer Key HD Scorecard"
                        className="w-full max-w-sm mx-auto rounded-2xl border border-slate-800 shadow-2xl"
                      />
                    </div>
                  )}

                  {/* Re-Attempt Own Wrong Shift Questions + Weak-Section PYQ Drill */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {result.format !== 'manual_score' && (result.wrong > 0 || result.unattempted > 0) && onStartCustomQuiz && (
                      <button
                        type="button"
                        onClick={handleLaunchOwnWrongCbt}
                        className="py-3 px-4 rounded-xl bg-gradient-to-r from-amber-500/20 to-rose-500/15 hover:brightness-110 border border-amber-400/45 text-amber-200 font-black text-xs flex items-center justify-center gap-2 cursor-pointer"
                      >
                        <Play className="w-4 h-4 text-amber-300 fill-amber-300 shrink-0" />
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
                      className={`py-3 px-4 rounded-xl bg-indigo-500/15 hover:bg-indigo-500/25 border border-indigo-400/40 text-indigo-200 font-black text-xs flex items-center justify-center gap-2 cursor-pointer ${
                        result.format === 'manual_score' || (!result.wrong && !result.unattempted) || !onStartCustomQuiz
                          ? 'sm:col-span-2'
                          : ''
                      }`}
                    >
                      <Target className="w-4 h-4 text-cyan-400 shrink-0" />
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

              {/* VISUAL ANALYTICS, HISTOGRAM, SHIFT COMPARISON, WHAT-IF & M_ij NORMALIZATION */}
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
                <div className="bg-slate-900/80 border border-slate-800 rounded-3xl p-5 sm:p-6 space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <h3 className="text-sm sm:text-base font-black text-white flex items-center gap-2">
                        <TrendingUp className="w-4 h-4 text-amber-400" />
                        <span>Review your questions</span>
                      </h3>
                      <p className="text-[11px] text-slate-400">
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
                        className="px-3.5 py-2 rounded-xl bg-rose-500/15 hover:bg-rose-500/25 border border-rose-500/40 text-rose-200 text-[11px] font-black inline-flex items-center gap-1.5 cursor-pointer shrink-0"
                      >
                        <Bookmark className="w-3.5 h-3.5 text-rose-400" />
                        <span>Save {result.wrong} wrong questions to Mistake Diary</span>
                      </button>
                    )}
                  </div>

                  {mistakeSaveFeedback && (
                    <div className="p-3 rounded-xl bg-emerald-500/15 border border-emerald-500/35 text-xs text-emerald-200 flex flex-wrap items-center justify-between gap-2">
                      <span>
                        ✓ {mistakeSaveFeedback.added > 0
                          ? `Added ${mistakeSaveFeedback.added} new wrong questions to your Mistake Diary (Total: ${mistakeSaveFeedback.total})!`
                          : `All wrong questions are already synced in your Mistake Diary (Total: ${mistakeSaveFeedback.total}).`}
                      </span>
                      <span className="text-[11px] font-bold text-emerald-300">Open your Mistake Diary anytime to practise SRS revision.</span>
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
                              ? 'bg-teal-500 text-slate-950 border-teal-400 font-black'
                              : 'bg-slate-950 text-slate-300 border-slate-800'
                          }`}
                        >
                          {tab.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="relative">
                    <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      value={qSearch}
                      onChange={(e) => setQSearch(e.target.value)}
                      placeholder="Filter by Question ID, Section or keyword..."
                      className="w-full pl-9 pr-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-xs text-white placeholder-slate-500"
                    />
                  </div>

                  {/* Crowd-Flagged Wrong Official Answer Consensus Strip */}
                  {Object.keys(objectionData.counts || {}).length > 0 && (
                    <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 flex flex-wrap items-center gap-2 text-[11px]">
                      <span className="font-black text-rose-300 inline-flex items-center gap-1">
                        <Flame className="w-3.5 h-3.5 text-amber-400" />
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
                            className="px-2 py-0.5 rounded-lg bg-slate-950 border border-rose-500/35 text-amber-200 font-mono font-bold hover:border-amber-400 cursor-pointer"
                          >
                            {qid} ({cnt})
                          </button>
                        ))}
                    </div>
                  )}

                  <div className="space-y-2.5 max-h-96 overflow-y-auto pr-1">
                    {filteredQuestionsAudit.length === 0 ? (
                      <div className="py-6 text-center text-xs text-slate-400">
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
                            className="p-3.5 rounded-2xl bg-slate-950/90 border border-slate-800 space-y-2.5 text-xs"
                          >
                            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                              <div className="min-w-0 space-y-1">
                                <div className="flex flex-wrap items-center gap-1.5">
                                  <span className="px-1.5 py-0.5 rounded bg-slate-900 border border-slate-700 text-[10px] font-black text-slate-300">
                                    Q.{q.qNo}
                                  </span>
                                  <span className="text-[10px] font-bold text-teal-300">{q.section}</span>
                                  {q.status === 'wrong' && (
                                    <span className="px-1.5 py-0.5 rounded bg-rose-500/15 text-rose-300 text-[10px] font-black">
                                      Chosen {OPTION_LABELS[q.chosenOption] || q.chosenOption} → Right {OPTION_LABELS[q.correctOption] || q.correctOption}
                                    </span>
                                  )}
                                  {q.status === 'correct' && (
                                    <span className="px-1.5 py-0.5 rounded bg-emerald-500/15 text-emerald-300 text-[10px] font-black">
                                      ✓ Correct ({OPTION_LABELS[q.chosenOption] || q.chosenOption})
                                    </span>
                                  )}
                                  {q.status === 'bonus' && (
                                    <span className="px-1.5 py-0.5 rounded bg-amber-500/15 text-amber-300 text-[10px] font-black">
                                      ★ Bonus / Dropped (+1)
                                    </span>
                                  )}
                                </div>
                                {q.snippet ? (
                                  <div className="text-[11px] text-slate-200 leading-relaxed">
                                    {isExpanded ? q.fullQuestion || q.snippet : q.snippet}
                                    {!isExpanded && q.questionImages?.length > 0 && (
                                      <span className="ml-1.5 inline-block px-1.5 py-0.5 rounded bg-cyan-500/15 border border-cyan-500/30 text-[9px] font-bold text-cyan-300">
                                        {q.questionImages.length} img
                                      </span>
                                    )}
                                  </div>
                                ) : q.questionImages?.length > 0 ? (
                                  <div className="text-[11px] text-cyan-300 font-semibold">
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
                                    className="px-2.5 py-1.5 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-700 text-[10px] font-extrabold text-slate-200 inline-flex items-center gap-1 cursor-pointer"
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
                                      ? 'bg-rose-500/20 border-rose-500/50 text-rose-200'
                                      : 'bg-slate-900 hover:bg-slate-800 border-slate-700 text-slate-300'
                                  }`}
                                  title="Report/Flag Official Key Error in Crowd Consensus"
                                >
                                  <Flame className="w-3 h-3 text-amber-400" />
                                  <span>
                                    Flag ({objectionData.counts?.[String(q.id)] || 0})
                                  </span>
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setObjectionDraftKey(showObjDraft ? null : rowKey)}
                                  className="px-2.5 py-1.5 rounded-xl bg-amber-500/15 hover:bg-amber-500/25 border border-amber-500/35 text-[10px] font-extrabold text-amber-300 inline-flex items-center gap-1 cursor-pointer"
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
                                  className="px-2.5 py-1.5 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-700 text-[10px] font-mono font-bold text-cyan-300 inline-flex items-center gap-1 cursor-pointer"
                                >
                                  {copiedQid === q.id ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                                  <span>ID: {q.id}</span>
                                </button>
                              </div>
                            </div>

                            {/* Expanded 4-Option Breakdown + Embedded Digialm Images & Option IDs */}
                            {isExpanded && (
                              <div className="pt-2 border-t border-slate-800/80 space-y-2">
                                {(q.questionImages?.length > 0 || q.imageUrl) && (
                                  <div className="flex flex-wrap gap-2">
                                    {(q.questionImages?.length > 0 ? q.questionImages : [q.imageUrl]).map((imgSrc, imgIdx) => (
                                      <img
                                        key={imgIdx}
                                        src={imgSrc}
                                        alt={`Question ${q.qNo} diagram ${imgIdx + 1}`}
                                        className="max-h-48 rounded-xl bg-white p-1.5 border border-slate-700"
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
                                    let cls = 'bg-slate-900 border-slate-800 text-slate-300';
                                    if (isR) cls = 'bg-emerald-500/15 border-emerald-500/60 text-emerald-300 font-bold';
                                    else if (isC) cls = 'bg-rose-500/15 border-rose-500/60 text-rose-300';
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
                                            <span className="shrink-0 font-mono text-[9px] text-slate-400">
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
                              <div className="p-3 rounded-xl bg-amber-950/25 border border-amber-500/35 space-y-2">
                                <div className="flex flex-wrap items-center justify-between gap-2">
                                  <span className="text-[11px] font-black text-amber-300">
                                    Official RRB Objection Representation Draft (QID {q.id})
                                  </span>
                                  <div className="flex items-center gap-2">
                                    <a
                                      href={`https://www.google.com/search?q=${encodeURIComponent(
                                        String(q.fullQuestion || q.snippet || '').replace(/^Q\.\s*\d+\s*/, '').slice(0, 120)
                                      )}`}
                                      target="_blank"
                                      rel="noopener noreferrer"
                                      className="px-2.5 py-1 rounded-lg bg-slate-900 border border-slate-700 text-[10px] font-bold text-cyan-300 inline-flex items-center gap-1"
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
                                      className="px-2.5 py-1 rounded-lg bg-amber-500 text-slate-950 text-[10px] font-black inline-flex items-center gap-1 cursor-pointer"
                                    >
                                      {copiedObjDraft === rowKey ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
                                      <span>{copiedObjDraft === rowKey ? 'Copied Draft!' : 'Copy Draft'}</span>
                                    </button>
                                  </div>
                                </div>
                                <pre className="text-[10px] font-mono text-slate-300 whitespace-pre-wrap leading-relaxed bg-slate-950 p-2.5 rounded-lg border border-slate-800">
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
            <div className="bg-gradient-to-br from-slate-900 via-[#0C1322] to-slate-900 border border-teal-500/30 rounded-3xl p-5 sm:p-8 text-center space-y-3">
              <FileCheck2 className="w-12 h-12 text-teal-400 mx-auto" />
              <div className="text-base sm:text-lg font-black text-white">
                Your score, rank and cutoff will appear here
              </div>
              <p className="text-xs sm:text-sm text-slate-400 max-w-md mx-auto leading-relaxed">
                Paste your official answer key link, upload the saved file, or try the sample to see how it works.
              </p>
              <div className="hidden sm:grid grid-cols-3 gap-3 pt-2 text-left text-xs">
                <div className="p-3 rounded-2xl bg-slate-950 border border-slate-800">
                  <div className="font-black text-teal-300">1. Paste your link</div>
                  <div className="text-[11px] text-slate-400 mt-0.5">We read your official response sheet for you.</div>
                </div>
                <div className="p-3 rounded-2xl bg-slate-950 border border-slate-800">
                  <div className="font-black text-amber-300">2. See zone-wise cutoff</div>
                  <div className="text-[11px] text-slate-400 mt-0.5">Compare your score with the expected cutoff in every RRB zone.</div>
                </div>
                <div className="p-3 rounded-2xl bg-slate-950 border border-slate-800">
                  <div className="font-black text-cyan-300">3. Review wrong questions</div>
                  <div className="text-[11px] text-slate-400 mt-0.5">Save wrong questions to your Mistake Diary and download your scorecard.</div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      <AnswerKeyHowItWorks />

      {/* Marks distribution + top 10 (All India / zone-wise) with free PDF report */}
      <AnswerKeyDistribution
        examPreset={activeExamPreset}
        examLabel={activePresetObj.label}
        shiftKey={result?.shiftKey || null}
        cutoffEstimate={rankReport?.threshold ?? null}
        category={category}
      />

      {result && <InsightsCard insights={proInsights} onNavigateRoute={onNavigateRoute} />}

      <ObjectionGuide result={result} flaggedIds={objectionData.userFlagged || []} />

      {/* Marking rule and normalisation, in student language */}

      <section className="rounded-3xl bg-slate-900/75 border border-slate-800 p-5 sm:p-7 space-y-5">
        <div className="space-y-1.5">
          <h3 className="text-base sm:text-lg font-black text-white">
            How marking and normalisation affect your result
          </h3>
          <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
            When an exam is held in many shifts, RRB adjusts marks so that a tough shift and an easy shift are compared fairly. This adjustment is called normalisation. Your final merit is based on normalised marks, so a good score in a tough shift can move up.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
          <div className="p-4 rounded-2xl bg-slate-950/90 border border-slate-800 space-y-1.5">
            <div className="font-black text-emerald-300">+1 / -0.333 Marking Rule</div>
            <p className="text-[11px] text-slate-300 leading-relaxed">
              Each correct answer gives <strong>+1 mark</strong> and each wrong answer deducts <strong>1/3 mark</strong>. Dropped questions give full bonus marks, and skipped questions deduct nothing.
            </p>
          </div>
          <div className="p-4 rounded-2xl bg-slate-950/90 border border-slate-800 space-y-1.5">
            <div className="font-black text-cyan-300">Raw marks vs normalised marks</div>
            <p className="text-[11px] text-slate-300 leading-relaxed">
              Within your own shift, rank is based on raw marks. Across all shifts, normalised marks decide the final position, so students from a tougher shift are not at a disadvantage.
            </p>
          </div>
          <div className="p-4 rounded-2xl bg-slate-950/90 border border-slate-800 space-y-1.5">
            <div className="font-black text-amber-300">Subject-wise score</div>
            <p className="text-[11px] text-slate-300 leading-relaxed">
              Even when the official sheet shows all questions in one section, we split your score subject-wise so you can see where you lost marks.
            </p>
          </div>
        </div>

        <div className="pt-2 border-t border-slate-800/80 space-y-2.5">
          <div className="text-[11px] font-black uppercase tracking-wider text-slate-400">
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
                className="px-3 py-1.5 rounded-xl bg-slate-950 hover:bg-slate-800 border border-slate-800 hover:border-teal-500/40 text-[11px] font-bold text-teal-300 transition-colors"
              >
                {lnk.label} →
              </a>
            ))}
          </div>
        </div>
      </section>

      {/* INTERACTIVE FAQ ACCORDION FOR HIGH USER DWELL TIME */}
      <div className="rounded-3xl bg-slate-900/75 border border-slate-800 p-5 sm:p-7 space-y-4">
        <h3 className="text-base sm:text-lg font-black text-white">
          Frequently asked questions
        </h3>
        <div className="space-y-2">
          {CHECKER_FAQS.map((item, idx) => {
            const isOpen = openFaqIdx === idx;
            return (
              <div key={item.q} className="rounded-2xl bg-slate-950/90 border border-slate-800 overflow-hidden">
                <button
                  type="button"
                  onClick={() => setOpenFaqIdx(isOpen ? -1 : idx)}
                  className="w-full px-4 py-3.5 text-left flex items-center justify-between gap-3 text-xs sm:text-sm font-extrabold text-white cursor-pointer"
                >
                  <span>{item.q}</span>
                  {isOpen ? (
                    <ChevronUp className="w-4 h-4 text-teal-400 shrink-0" />
                  ) : (
                    <ChevronDown className="w-4 h-4 text-slate-400 shrink-0" />
                  )}
                </button>
                {isOpen && (
                  <div className="px-4 pb-4 text-xs text-slate-300 leading-relaxed border-t border-slate-800/70 pt-3">
                    {item.a}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
