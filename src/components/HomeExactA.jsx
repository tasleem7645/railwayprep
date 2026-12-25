import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowRight,
  Award,
  BookOpen,
  Calculator,
  CheckCircle2,
  ChevronRight,
  FileCheck2,
  FileText,
  Flame,
  Layers,
  Lock,
  MapPin,
  Play,
  Sparkles,
  Target,
  TrendingUp,
  Trophy,
  Wallet,
  Zap,
} from 'lucide-react';
import { TEST_COUNT_LABEL, PYQ_COUNT_LABEL } from '../constants';
import { FEATURED_HOME_TESTS, HOME_EXAM_TEST_COUNTS } from '../data/featuredHomeTests';
import { loadPyqProgress } from '../utils/pyqProgress';
import {
  createLiveTestPayload,
  formatCountdown,
  getLiveAttemptLocal,
  getLiveTestSchedule,
} from '../utils/liveTestSchedule';
import { useLiveCatalog } from './useLiveCatalog';
import { useLiveRegistration } from './useLiveRegistration';
import { examFromGoal } from './navigation/navData';
import { fetchActiveHomepageCms } from '../utils/cmsBridge';
import LeaderboardCard from './LeaderboardCard';
import TelegramCta from './TelegramCta';
import {
  DEFAULT_LEADERBOARD_REWARDS_CONFIG,
  formatLeaderboardCycleTag,
} from '../utils/leaderboardRewardsConfig';
import {
  EXAM_BOARDS,
  EXAM_CATALOG,
  examById,
  prefIdToHomeCardId,
  saveExamPreferences,
} from '../utils/examPreferences';
import {
  filterUpdatesForCardIds,
  getExamProgressStats,
  getExamQuickLinks,
  getExamTotalTests,
  getUpdateStatusTone,
} from '../utils/examCockpit';
import { getLightCardBadgeClass } from '../utils/promoBadges';
import { NtpcHomeStrip } from './NtpcExamWindow';

function getProgressBarTone(pct) {
  if (pct >= 75) {
    return {
      text: 'text-[#16A34A] dark:text-[#22C55E]',
      fill: 'bg-[#16A34A] dark:bg-[#22C55E]',
    };
  }
  if (pct >= 66) {
    return {
      text: 'text-[#2563EB] dark:text-[#38BDF8]',
      fill: 'bg-[#2563EB] dark:bg-[#38BDF8]',
    };
  }
  if (pct >= 60) {
    return {
      text: 'text-[#D97706] dark:text-[#F59E0B]',
      fill: 'bg-[#D97706] dark:bg-[#F59E0B]',
    };
  }
  return {
    text: 'text-[#DC2626] dark:text-[#EF4444]',
    fill: 'bg-[#DC2626] dark:bg-[#EF4444]',
  };
}

function classifySubjectBucket(rawName = '') {
  const s = String(rawName).toLowerCase();
  if (/math|quant|arith|algebra|trig|geom/.test(s)) return 'math';
  if (/reason|intellig|puzzle|syllog|coding/.test(s)) return 'reas';
  if (/science|physics|chem|bio|ncert/.test(s)) return 'sci';
  if (/awareness|gk|current|static|polity|history|geog|econ/.test(s)) return 'ga';
  return null;
}

export default function HomeExactA({
  selectedGoal,
  onSelectGoal,
  examPreferences = [],
  attemptSummaries = {},
  railwayTests = [],
  savedSession = null,
  savedSessions = [],
  loadingTestId = null,
  isPaidPro = false,
  onStartMock,
  onNavigateTab,
  onResumeTest,
  onOpenPassPro,
  onOpenMistakes,
  user = null,
  onOpenAuth,
  onOpenDashboard,
  onNavigate,
  onOpenSearch = null,
}) {
  const [quickAnswerUrl, setQuickAnswerUrl] = useState('');
  const [showAllExams, setShowAllExams] = useState(false);
  const [showPrefEditor, setShowPrefEditor] = useState(false);
  const [prefBoardTab, setPrefBoardTab] = useState('Railway (RRB)');
  const [guestBoardTab, setGuestBoardTab] = useState('railway');
  const [focusedExamId, setFocusedExamId] = useState('all');
  const [examUpdatesData, setExamUpdatesData] = useState({ rrb: [], ssc: [] });
  const [nowMs, setNowMs] = useState(() => Date.now());
  const [cmsHome, setCmsHome] = useState({
    announcement: '',
    customSlides: [],
    leaderboardRewards: DEFAULT_LEADERBOARD_REWARDS_CONFIG,
  });

  useEffect(() => {
    let alive = true;
    const t = setTimeout(() => {
      import('../lib/supabaseClient')
        .then(({ supabase }) => fetchActiveHomepageCms(supabase))
        .then((res) => { if (alive && res) setCmsHome(res); })
        .catch(() => {});
    }, 300);
    return () => { alive = false; clearTimeout(t); };
  }, []);

  const { tests: catalog, catalogReady, ref: liveCatalogRef } = useLiveCatalog(railwayTests);

  useEffect(() => {
    const id = window.setInterval(() => setNowMs(Date.now()), 1000);
    return () => window.clearInterval(id);
  }, []);

  const schedule = useMemo(
    () => (catalogReady ? getLiveTestSchedule(catalog, nowMs, 1) : null),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [catalogReady, catalog, Math.floor(nowMs / 60000)]
  );
  const todaySlot = schedule?.today?.full
    ? schedule.today.state === 'closed' && schedule.upcoming?.[0]?.full
      ? schedule.upcoming[0].full
      : schedule.today.full
    : null;
  const liveReg = useLiveRegistration(todaySlot?.liveTestId, {
    label: todaySlot?.label,
    dateKey: todaySlot?.dateKey,
  });

  const activeExam = useMemo(() => examFromGoal(selectedGoal), [selectedGoal]);
  const activeSavedSession = savedSessions?.[0] || savedSession || null;

  const openAction = (tab, { search, hubMode, examId, fallbackSearch } = {}) => {
    if (onNavigate) {
      onNavigate({ tab, search, hubMode, examId });
      return;
    }
    if (onNavigateTab) {
      onNavigateTab(tab, fallbackSearch || {});
    }
  };

  const handleQuickAnswerKeySubmit = (e) => {
    e.preventDefault();
    const trimmed = quickAnswerUrl.trim();
    if (trimmed) {
      try {
        sessionStorage.setItem('rp_prefill_answer_key_url', trimmed);
      } catch { /* ignore */ }
    }
    openAction(activeExam?.answerKey || 'tools/rrb-answer-key-calculator');
  };

  // Compute honest Preparation Progress from mock attempts & PYQ practice
  const progressData = useMemo(() => {
    const pyqState = loadPyqProgress();
    const pyqList = Object.values(pyqState?.attempts || {});
    const attempts = Array.isArray(attemptSummaries)
      ? attemptSummaries
      : Object.values(attemptSummaries || {}).filter(Boolean);

    const buckets = {
      math: { correct: 0, total: 0 },
      reas: { correct: 0, total: 0 },
      sci: { correct: 0, total: 0 },
      ga: { correct: 0, total: 0 },
    };

    attempts.forEach((a) => {
      const secStats = a?.sectionStats || a?.subjectStats || a?.sections || null;
      if (secStats && typeof secStats === 'object') {
        Object.entries(secStats).forEach(([name, st]) => {
          const key = classifySubjectBucket(name);
          if (!key || !st) return;
          const total = Number(st.total || st.questions || 0);
          const correct = Number(st.correct || 0);
          if (total > 0) {
            buckets[key].total += total;
            buckets[key].correct += Math.min(correct, total);
          }
        });
      }
    });

    pyqList.forEach((entry) => {
      const key = classifySubjectBucket(entry?.subject || '');
      if (!key) return;
      buckets[key].total += 1;
      if (entry?.isCorrect) buckets[key].correct += 1;
    });

    const hasSubjectData = Object.values(buckets).some((b) => b.total > 0);
    const hasRealActivity = attempts.length > 0 || pyqList.length > 0;

    const avgMockAcc = attempts.length
      ? Math.round(
          attempts.reduce((sum, a) => sum + Number(a?.accuracy ?? 0), 0) / attempts.length
        )
      : 0;
    const pyqAcc = pyqList.length
      ? Math.round((pyqList.filter((p) => p?.isCorrect).length / pyqList.length) * 100)
      : 0;

    const overallCompletionPct = hasRealActivity
      ? Math.min(100, Math.max(8, Math.round((attempts.length * 100) / 76) || avgMockAcc || pyqAcc))
      : 18;

    const subjectPct = (key, fallbackPct) => {
      const b = buckets[key];
      if (b.total > 0) return Math.round((b.correct / b.total) * 100);
      if (hasRealActivity && !hasSubjectData) {
        return avgMockAcc || pyqAcc || fallbackPct;
      }
      return fallbackPct;
    };

    const subjects = [
      { key: 'math', label: 'Mathematics', pct: subjectPct('math', 72) },
      { key: 'reas', label: 'Reasoning', pct: subjectPct('reas', 84) },
      { key: 'sci', label: 'Gen. Science', pct: subjectPct('sci', 65) },
      { key: 'ga', label: 'General Awareness', pct: subjectPct('ga', 58) },
    ];

    return {
      hasRealActivity,
      completedCount: attempts.length,
      pyqCount: pyqList.length,
      avgMockAcc,
      overallCompletionPct,
      overallDisplayPct: hasRealActivity
        ? Math.min(100, Math.round(((attempts.length || 1) / 76) * 100))
        : 18,
      subjects,
    };
  }, [attemptSummaries]);

  const liveCountdownText = useMemo(() => {
    if (!todaySlot) return '09:00 AM';
    if (todaySlot.state === 'live') return formatCountdown(Math.max(0, todaySlot.endsAtMs - nowMs));
    if (todaySlot.state === 'upcoming') return formatCountdown(Math.max(0, todaySlot.startsAtMs - nowMs));
    return 'Practice Ready';
  }, [todaySlot, nowMs]);

  const liveCountdownCaption = useMemo(() => {
    if (!todaySlot) return 'DAILY IST';
    if (todaySlot.state === 'live') return 'ENDS IN';
    if (todaySlot.state === 'upcoming') return 'STARTS IN';
    return 'WINDOW OVER';
  }, [todaySlot]);

  const todayLiveAttempt =
    todaySlot?.state === 'live' && todaySlot?.liveTestId
      ? getLiveAttemptLocal(todaySlot.liveTestId)
      : null;

  const handleLivePrimaryAction = () => {
    if (!todaySlot?.baseTest) {
      openAction('live-tests');
      return;
    }
    if (todaySlot.state === 'live') {
      if (todayLiveAttempt) {
        openAction('live-tests');
        return;
      }
      const payload = createLiveTestPayload(todaySlot);
      if (payload && onStartMock) onStartMock(payload);
      return;
    }
    if (todaySlot.state === 'upcoming') {
      liveReg.toggle();
      return;
    }
    const practicePayload = createLiveTestPayload(todaySlot, { practice: true });
    if (practicePayload && onStartMock) onStartMock(practicePayload);
  };

  const examCards = [
    {
      id: 'alp',
      prefId: 'rrb-alp',
      title: 'RRB ALP',
      sub: 'Assistant Loco Pilot',
      pill: 'CBT-1 & 2',
      pillClass: 'bg-sky-50 text-sky-700 border-sky-200 dark:bg-sky-950/50 dark:text-sky-300 dark:border-sky-800/50',
      meta: `${HOME_EXAM_TEST_COUNTS.alp || 582} Mocks  •  15 Trades  •  CBAT`,
      goal: 'RRB ALP (Loco Pilot 2025–26)',
      action: () => openAction('mock-tests', { search: '?exam=alp', examId: 'alp' }),
    },
    {
      id: 'ntpc-grad',
      prefId: 'rrb-ntpc-grad',
      title: 'NTPC Grad',
      sub: 'Graduate Level Posts',
      pill: 'CBT-1 & 2',
      pillClass: 'bg-sky-50 text-sky-700 border-sky-200 dark:bg-sky-950/50 dark:text-sky-300 dark:border-sky-800/50',
      meta: `${HOME_EXAM_TEST_COUNTS['ntpc-grad'] || 459} Mocks  •  CEN 06/2025 & 05/2024`,
      goal: 'RRB NTPC Graduate & UG (CEN 06/2024)',
      action: () => openAction('mock-tests', { search: '?exam=ntpc-grad', examId: 'ntpc' }),
    },
    {
      id: 'ntpc-ug',
      prefId: 'rrb-ntpc-ug',
      title: 'NTPC UG',
      sub: '12th Level Posts',
      pill: 'CBT-1 & 2',
      pillClass: 'bg-sky-50 text-sky-700 border-sky-200 dark:bg-sky-950/50 dark:text-sky-300 dark:border-sky-800/50',
      meta: `${HOME_EXAM_TEST_COUNTS['ntpc-ug'] || 620} Mocks  •  Official CBT Shifts`,
      goal: 'RRB NTPC Graduate & UG (CEN 06/2024)',
      action: () => openAction('mock-tests', { search: '?exam=ntpc-ug', examId: 'ntpc' }),
    },
    {
      id: 'groupd',
      prefId: 'rrb-group-d',
      title: 'Group D',
      sub: 'Level 1 Track Maintainer & Helper',
      pill: 'CBT + PET',
      pillClass: 'bg-orange-50 text-orange-700 border-orange-200 dark:bg-orange-950/50 dark:text-orange-300 dark:border-orange-800/50',
      meta: `${HOME_EXAM_TEST_COUNTS.groupd || 850} Mocks  •  Full & Sectional`,
      goal: 'RRB Group D (Level-1)',
      action: () => openAction('mock-tests', { search: '?exam=groupd', examId: 'groupd' }),
    },
    {
      id: 'technician',
      prefId: 'rrb-technician',
      title: 'Technician',
      sub: 'Grade I Signal & Grade III Trades',
      pill: 'Single CBT',
      pillClass: 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/50 dark:text-emerald-300 dark:border-emerald-800/50',
      meta: `${HOME_EXAM_TEST_COUNTS.technician || 164} Mocks  •  Official Shifts`,
      goal: 'RRB Technician Grade III (CEN 02/2024)',
      action: () => openAction('mock-tests', { search: '?exam=tech3', examId: 'technician' }),
    },
    {
      id: 'je',
      prefId: 'rrb-je',
      title: 'RRB JE',
      sub: 'Junior Engineer & DMS',
      pill: 'CBT Mocks',
      pillClass: 'bg-slate-100 text-slate-700 border-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:border-slate-700',
      meta: `${HOME_EXAM_TEST_COUNTS.je || 274} JE Mocks  •  Official Shifts`,
      goal: 'RRB JE & DMS (CEN 04/2026)',
      action: () => openAction('mock-tests', { search: '?exam=je', examId: 'je' }),
    },
    {
      id: 'rpf',
      prefId: 'rrb-rpf',
      title: 'RPF Constable & SI',
      sub: 'Railway Protection Force',
      pill: 'CBT Mocks',
      pillClass: 'bg-slate-100 text-slate-700 border-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:border-slate-700',
      meta: `${HOME_EXAM_TEST_COUNTS.rpf || 366} RPF Mocks  •  Official Shifts`,
      goal: 'RPF Constable & SI',
      action: () => openAction('mock-tests', { search: '?exam=rpf', examId: 'rpf' }),
    },
  ];

  // SSC stays a separate labeled section below the Railway exams; these
  // cards open the SSC landing pages and never change the saved Railway goal.
  const sscExamCards = [
    {
      id: 'ssc-gd',
      title: 'SSC GD Constable',
      sub: 'GD Constable · 2026 + 2025 Shifts',
      pill: 'SSC CBT',
      pillClass: 'bg-[#F1F5F9] text-[#334155] border-[#DFE3E8] dark:bg-[#1C2230] dark:text-[#CBD5E1] dark:border-[#252B3B]',
      meta: '965 Tests  •  2026 + 2025  •  121 Free',
      action: () => openAction('ssc-gd'),
    },
    {
      id: 'ssc-mts',
      title: 'SSC MTS & Havaldar',
      sub: 'MTS & Havaldar · 2025 Shifts',
      pill: 'Session I & II',
      pillClass: 'bg-[#F1F5F9] text-[#334155] border-[#DFE3E8] dark:bg-[#1C2230] dark:text-[#CBD5E1] dark:border-[#252B3B]',
      meta: '409 Tests  •  36 Shifts  •  72 Free',
      action: () => openAction('ssc-mts'),
    },
    {
      id: 'ssc-cgl',
      title: 'SSC CGL (Tier-I + Tier-II)',
      sub: 'Tier-I 53 Shifts + Tier-II Paper-I/JSO/AAO/DEST',
      pill: 'Tier-I 200 · Merit 390 / 590',
      pillClass: 'bg-[#F1F5F9] text-[#334155] border-[#DFE3E8] dark:bg-[#1C2230] dark:text-[#CBD5E1] dark:border-[#252B3B]',
      meta: '658 Tests  •  Tier-I 498 + Tier-II 160  •  163 Free',
      action: () => openAction('ssc-cgl-tier-1'),
    },
    {
      id: 'ssc-chsl',
      title: 'SSC CHSL (Tier-I + Tier-II)',
      sub: 'CHSL (10+2) · Tier-I Shifts + Tier-II PYQ + Typing',
      pill: 'Merit 360',
      pillClass: 'bg-[#F1F5F9] text-[#334155] border-[#DFE3E8] dark:bg-[#1C2230] dark:text-[#CBD5E1] dark:border-[#252B3B]',
      meta: '1,261 Tests  •  Tier-I 1,183 + Tier-II 78  •  205 Free',
      action: () => openAction('ssc-chsl'),
    },
    {
      id: 'ssc-dp-constable',
      title: 'SSC Delhi Police Constable',
      sub: 'Constable (Executive) · 2025 Shifts',
      pill: 'GK 50 · No Sectional Timer',
      pillClass: 'bg-[#F1F5F9] text-[#334155] border-[#DFE3E8] dark:bg-[#1C2230] dark:text-[#CBD5E1] dark:border-[#252B3B]',
      meta: '383 Tests  •  39 Shifts  •  60 Free',
      action: () => openAction('ssc-delhi-police-constable'),
    },
    {
      id: 'ssc-selection-post',
      title: 'SSC Selection Post',
      sub: 'Phase-13 · Matriculation / Higher Secondary / Graduation',
      pill: '200 Marks · Part-D English Only',
      pillClass: 'bg-[#F1F5F9] text-[#334155] border-[#DFE3E8] dark:bg-[#1C2230] dark:text-[#CBD5E1] dark:border-[#252B3B]',
      meta: '201 Tests  •  20 Papers  •  61 Free',
      action: () => openAction('ssc-selection-post'),
    },
    {
      id: 'ssc-stenographer',
      title: 'SSC Stenographer Grade C & D',
      sub: '2025 + 2024 Papers · Free Dictation Skill Tool',
      pill: 'English 100 · Part-C English Only',
      pillClass: 'bg-[#F1F5F9] text-[#334155] border-[#DFE3E8] dark:bg-[#1C2230] dark:text-[#CBD5E1] dark:border-[#252B3B]',
      meta: '187 Tests  •  15 Papers  •  37 Free',
      action: () => openAction('ssc-stenographer'),
    },
    {
      id: 'ssc-je',
      title: 'SSC JE (Junior Engineer) — Civil, Electrical & Mechanical',
      sub: 'Paper-I Qualifying + Paper-II Merit · All 3 Branches',
      pill: 'Paper-II /300 Decides Merit',
      pillClass: 'bg-[#F1F5F9] text-[#334155] border-[#DFE3E8] dark:bg-[#1C2230] dark:text-[#CBD5E1] dark:border-[#252B3B]',
      meta: '411 Tests  •  31 Papers  •  83 Free',
      action: () => openAction('ssc-je'),
    },
    {
      id: 'ssc-si-dp-capf',
      title: 'SSC SI Delhi Police & CAPF',
      sub: 'Paper-I 20 Shifts + Paper-II English · 2026 New Pattern',
      pill: 'Paper-II /320 Decides Merit (2026)',
      pillClass: 'bg-[#F1F5F9] text-[#334155] border-[#DFE3E8] dark:bg-[#1C2230] dark:text-[#CBD5E1] dark:border-[#252B3B]',
      meta: '294 Tests  •  22 Papers  •  38 Free',
      action: () => openAction('ssc-si-delhi-police-capf'),
    },
    {
      id: 'ssc-jht',
      title: 'SSC JHT (Combined Hindi Translators)',
      sub: 'Paper-I 8 Papers · Free Descriptive Practice Tool',
      pill: 'Hindi 100 + English 100 · 60+60 Timer',
      pillClass: 'bg-[#F1F5F9] text-[#334155] border-[#DFE3E8] dark:bg-[#1C2230] dark:text-[#CBD5E1] dark:border-[#252B3B]',
      meta: '106 Tests  •  8 Papers  •  44 Free',
      action: () => openAction('ssc-jht'),
    },
    {
      id: 'ssc-dp-head-constable',
      title: 'SSC Delhi Police Head Constable — Ministerial + AWO/TPO',
      sub: '23 + 6 Shifts · Free Typing & Dictation Tool',
      pill: '100 Qs · 90 Mins · +1 / −0.25',
      pillClass: 'bg-[#F1F5F9] text-[#334155] border-[#DFE3E8] dark:bg-[#1C2230] dark:text-[#CBD5E1] dark:border-[#252B3B]',
      meta: '303 Tests  •  29 Papers  •  70 Free',
      action: () => openAction('ssc-delhi-police-head-constable'),
    },
    {
      id: 'ssc-dp-driver',
      title: 'SSC Delhi Police Constable (Driver)',
      sub: 'Road Sense & Traffic 50 Marks · 3 Shifts',
      pill: 'Traffic Signs Decide Rank',
      pillClass: 'bg-[#F1F5F9] text-[#334155] border-[#DFE3E8] dark:bg-[#1C2230] dark:text-[#CBD5E1] dark:border-[#252B3B]',
      meta: '29 Tests  •  3 Papers  •  9 Free',
      action: () => openAction('ssc-delhi-police-driver'),
    },
  ];

  const trendingItems = [
    {
      tag: '🔥 HOT',
      tagClass: 'bg-red-50 text-red-700 border-red-200 dark:bg-red-950/50 dark:text-red-300 dark:border-red-800/50',
      iconBoxClass: 'bg-orange-50 text-[#C24E0A] border-orange-200/80 dark:bg-orange-950/40 dark:text-[#FB923C] dark:border-orange-800/40',
      title: 'Today’s Mixed Live Contest (Win Prizes & Certificate)',
      icon: Flame,
      onClick: () => openAction('live-tests'),
    },
    {
      tag: cmsHome.leaderboardRewards?.active && cmsHome.leaderboardRewards?.highlightOnHome ? '🎁 PRIZES LIVE' : '⚡ TRENDING',
      tagClass: 'bg-sky-50 text-sky-700 border-sky-200 dark:bg-sky-950/50 dark:text-sky-300 dark:border-sky-800/50',
      iconBoxClass: 'bg-sky-50 text-[#2563EB] border-sky-200/80 dark:bg-sky-950/40 dark:text-[#38BDF8] dark:border-sky-800/40',
      title:
        cmsHome.leaderboardRewards?.active && cmsHome.leaderboardRewards?.highlightOnHome
          ? `All-India Live & 1-Yr Leaderboard (${cmsHome.leaderboardRewards.homeBadgeText})`
          : 'All-India Daily Live Mock + AIR',
      icon: Award,
      onClick: () => openAction('leaderboard'),
    },
    {
      tag: '✨ NEW',
      tagClass: 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/50 dark:text-emerald-300 dark:border-emerald-800/50',
      iconBoxClass: 'bg-emerald-50 text-[#16A34A] border-emerald-200/80 dark:bg-emerald-950/40 dark:text-[#4ADE80] dark:border-emerald-800/40',
      title: 'Free Class 9–10 NCERT & Formula PDFs',
      icon: FileText,
      onClick: () => openAction('free-pdfs'),
    },
  ];

  const serviceColumns = [
    {
      title: 'Practice Modules',
      icon: Layers,
      iconClass: 'text-[#C24E0A] bg-orange-50 dark:bg-orange-950/40 dark:text-[#FB923C]',
      items: [
        {
          label: 'Subject-wise Sectional Tests',
          onClick: () => openAction('mock-tests', { search: '?exam=alp&mode=sectional' }),
        },
        {
          label: 'Daily Quiz — 10 Questions, 10 Minutes',
          badge: '✨ NEW',
          onClick: () => openAction('daily-quiz'),
        },
        {
          label: 'Bilingual PYQ Shift Explorer',
          badge: '⚡ TRENDING',
          onClick: () => openAction('pyq-explorer'),
        },
      ],
    },
    {
      title: 'Score & Cutoff Calculators',
      icon: Calculator,
      iconClass: 'text-[#2563EB] bg-sky-50 dark:bg-sky-950/40 dark:text-[#38BDF8]',
      items: [
        {
          label: 'Normalized Score Predictor',
          badge: '⚡ TRENDING',
          onClick: () => openAction('tools/rrb-normalization-calculator'),
        },
        {
          label: 'RRB Zone-wise Cutoff Archive',
          onClick: () => openAction('tools/rrb-cutoff-competition-archive'),
        },
        {
          label: 'CBAT Psycho Test Simulator',
          onClick: () => openAction('mock-tests', { search: '?exam=alp&cbt=cbat' }),
        },
      ],
    },
    {
      title: 'Revision Notes & Zones',
      icon: BookOpen,
      iconClass: 'text-[#16A34A] bg-emerald-50 dark:bg-emerald-950/40 dark:text-[#4ADE80]',
      items: [
        {
          label: 'NCERT Class 9–10 Science Notes',
          badge: '✨ NEW',
          onClick: () => openAction('super-coaching', { hubMode: 'ncert' }),
        },
        {
          label: 'Free Formula & GK PDFs',
          badge: 'FREE',
          onClick: () => openAction('free-pdfs'),
        },
        {
          label: user ? 'Saved Questions & Error Log' : 'PYQ Shift Explorer (Saved Questions after login)',
          onClick: () => (onOpenMistakes && user ? onOpenMistakes() : openAction('pyq-explorer')),
        },
      ],
    },
  ];

  const activePrefIds = Array.isArray(examPreferences) ? examPreferences : [];
  const allExamCardsById = {};
  for (const c of examCards) allExamCardsById[c.id] = { ...c, boardType: 'railway' };
  for (const c of sscExamCards) allExamCardsById[c.id] = { ...c, boardType: 'ssc' };

  const personalizedExamCards = (() => {
    if (!activePrefIds.length) return [];
    const seen = new Set();
    const out = [];
    for (const prefId of activePrefIds) {
      const cardId = prefIdToHomeCardId(prefId);
      if (cardId && allExamCardsById[cardId] && !seen.has(cardId)) {
        seen.add(cardId);
        out.push(allExamCardsById[cardId]);
        continue;
      }
      const meta = examById(prefId);
      if (meta && !seen.has(prefId)) {
        seen.add(prefId);
        out.push({
          id: meta.id,
          title: meta.label,
          sub: meta.sub,
          pill: meta.board === 'SSC' ? 'SSC Tool' : 'Answer Key',
          pillClass: 'bg-slate-100 text-slate-700 border-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:border-slate-700',
          meta: meta.mockSearch ? 'Mock Series & PYQs' : 'Free Answer Key Checker & Guide',
          boardType: meta.board === 'SSC' ? 'ssc' : 'other',
          action: () => openAction(meta.landing || meta.checker),
        });
      }
    }
    return out;
  })();

  const toggleHomeExamPref = (prefId) => {
    const next = activePrefIds.includes(prefId)
      ? activePrefIds.filter((id) => id !== prefId)
      : [...activePrefIds, prefId];
    saveExamPreferences(next);
  };

  // Keep focus switcher valid when user removes their previously focused exam.
  const activeFocusedId =
    focusedExamId !== 'all' && personalizedExamCards.some((c) => c.id === focusedExamId)
      ? focusedExamId
      : 'all';

  const displayedPersonalizedCards =
    activeFocusedId === 'all'
      ? personalizedExamCards
      : personalizedExamCards.filter((c) => c.id === activeFocusedId);

  // Lazy-load official updates only for the boards present in the user's exams.
  const needsRrbUpdates = personalizedExamCards.some((c) => c.boardType === 'railway');
  const needsSscUpdates = personalizedExamCards.some((c) => c.boardType === 'ssc');
  useEffect(() => {
    let alive = true;
    if (needsRrbUpdates && !examUpdatesData.rrb.length) {
      import('../data/officialUpdates')
        .then((m) => {
          if (alive) setExamUpdatesData((prev) => ({ ...prev, rrb: m.OFFICIAL_UPDATES || [] }));
        })
        .catch(() => {});
    }
    if (needsSscUpdates && !examUpdatesData.ssc.length) {
      import('../data/sscUpdates')
        .then((m) => {
          if (alive) setExamUpdatesData((prev) => ({ ...prev, ssc: m.SSC_UPDATES || [] }));
        })
        .catch(() => {});
    }
    return () => { alive = false; };
  }, [needsRrbUpdates, needsSscUpdates, examUpdatesData.rrb.length, examUpdatesData.ssc.length]);

  const filteredExamUpdates = useMemo(() => {
    const targetIds = displayedPersonalizedCards.map((c) => c.id);
    return filterUpdatesForCardIds(targetIds, examUpdatesData.rrb, examUpdatesData.ssc, 4);
  }, [displayedPersonalizedCards, examUpdatesData.rrb, examUpdatesData.ssc]);

  const popularTests = useMemo(() => {
    if (!activePrefIds.length) return FEATURED_HOME_TESTS.slice(0, 4);
    const wanted =
      activeFocusedId !== 'all'
        ? [activeFocusedId]
        : activePrefIds.map((p) => prefIdToHomeCardId(p) || p);
    const score = (t) => {
      const hay = `${t.id || ''} ${t.exam || ''} ${t.title || ''}`.toLowerCase();
      for (const w of wanted) {
        const token = w.replace(/-/g, ' ');
        if (hay.includes(w) || hay.includes(token)) return 0;
        if (w.startsWith('ntpc') && hay.includes('ntpc')) return 0;
        if (w === 'groupd' && hay.includes('group d')) return 0;
      }
      return 1;
    };
    return [...FEATURED_HOME_TESTS].sort((a, b) => score(a) - score(b)).slice(0, 4);
  }, [activePrefIds, activeFocusedId]);

  return (
    <div className="max-w-7xl mx-auto px-3 sm:px-5 lg:px-7 py-5 sm:py-7 space-y-7 sm:space-y-8">
      {cmsHome.announcement ? (
        <div
          role="status"
          className="rounded-xl bg-[#FFF7EF] dark:bg-[#1B2230] border border-[#F0C9A8] dark:border-[#EA580C]/45 px-4 py-2.5 flex items-center gap-2.5 text-xs sm:text-[13px] font-bold text-[#102A43] dark:text-[#F8FAFC]"
        >
          <span className="px-2 py-0.5 rounded-full bg-[#C24E0A] text-white text-[10px] font-bold uppercase tracking-wider shrink-0">
            Notice
          </span>
          <span className="flex-1 min-w-0">{cmsHome.announcement}</span>
        </div>
      ) : null}

      {/* 1. First Fold: Left Platform Hero + Search + Quick Actions | Right Live Test & Answer Key */}
      <section aria-label="RailwayPrep Hero and Quick Tools" className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch">
        {/* Left Hero Card */}
        <div className="lg:col-span-7 rp-hero-stage border border-[#DFE3E8] dark:border-[#252B3B] rounded-2xl p-4 sm:p-6 lg:p-7 flex flex-col justify-between gap-4 overflow-hidden">
          <div className="flex flex-col sm:flex-row sm:items-center gap-5 sm:gap-6">
            <div className="flex-1 min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-bold tracking-wide bg-emerald-50/95 dark:bg-emerald-950/60 text-[#15803D] dark:text-[#4ADE80] border border-emerald-200/90 dark:border-emerald-800/60 shadow-2xs">
                  <CheckCircle2 className="w-3 h-3 shrink-0" aria-hidden="true" />
                  2025–26 RRB &amp; SSC CBT READY
                </span>
                {personalizedExamCards.length > 0 && (
                  <span className="inline-flex items-center gap-1 px-2 py-1 rounded-full text-[10px] font-bold bg-[#FFF7EF] dark:bg-[#EA580C]/15 text-[#C24E0A] dark:text-[#FB923C] border border-[#F0C9A8] dark:border-[#EA580C]/40">
                    <Target className="w-3 h-3 shrink-0" aria-hidden="true" />
                    {personalizedExamCards.length} Exam{personalizedExamCards.length > 1 ? 's' : ''} Active
                  </span>
                )}
              </div>

              <h1 className="mt-3 text-[24px] sm:text-[30px] font-extrabold leading-[1.14] tracking-[-0.02em] text-[#102A43] dark:text-[#F8FAFC]">
                Complete Railway Exam &amp; Answer Key Platform
              </h1>

              <p className="mt-2.5 text-[13px] sm:text-[14px] leading-relaxed text-[#475569] dark:text-[#94A3B8]">
                {TEST_COUNT_LABEL} bilingual CBT mocks · {PYQ_COUNT_LABEL} solved PYQs · Free A4 PDFs &amp; Digialm rank checker.
              </p>

              {/* Oliveboard-inspired Instant Search Bar right inside Hero */}
              {onOpenSearch && (
                <button
                  type="button"
                  onClick={onOpenSearch}
                  aria-label="Search exams, mock tests, PYQs and tools"
                  className="mt-3.5 w-full h-11 px-3.5 rounded-xl bg-white/90 dark:bg-[#0B0E14]/90 backdrop-blur-sm border border-[#CBD5E1] dark:border-[#2E3648] hover:border-[#C24E0A] flex items-center gap-2.5 text-left text-[13px] text-[#5B6570] dark:text-[#94A3B8] shadow-xs cursor-pointer transition-colors"
                >
                  <svg className="w-4 h-4 text-[#C24E0A] dark:text-[#FB923C] shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/></svg>
                  <span className="truncate sm:hidden">Search exams, mocks, PYQs…</span>
                  <span className="hidden sm:inline truncate">Search NTPC, ALP, Group D, SSC CGL, PYQs, tools…</span>
                </button>
              )}

              <div className="mt-3.5 grid grid-cols-2 sm:flex sm:flex-wrap items-center gap-2.5">
                <button
                  type="button"
                  onClick={() => openAction('mock-tests')}
                  className="rp-press col-span-2 sm:col-span-1 h-10.5 px-4.5 rounded-xl bg-[#C24E0A] hover:bg-[#9A3412] text-white rp-keep-white text-[13px] font-bold inline-flex items-center justify-center gap-1.5 transition cursor-pointer shadow-[0_6px_18px_-6px_rgba(194,78,10,0.55)]"
                >
                  <Play className="w-3.5 h-3.5 fill-current" aria-hidden="true" />
                  Start Mock Tests
                </button>
                <button
                  type="button"
                  onClick={() => openAction('pyq-explorer')}
                  className="rp-press h-10.5 px-3.5 rounded-xl bg-white dark:bg-[#1C2230] border border-[#CBD5E1] dark:border-[#2E3648] hover:border-[#C24E0A]/70 text-[#102A43] dark:text-[#F8FAFC] text-[13px] font-bold inline-flex items-center justify-center gap-1.5 transition cursor-pointer whitespace-nowrap shadow-xs"
                >
                  Browse PYQs
                </button>
                <button
                  type="button"
                  onClick={() => openAction('free-pdfs')}
                  className="rp-press h-10.5 px-3 rounded-xl bg-white/80 dark:bg-[#0B0E14]/80 border border-[#DFE3E8] dark:border-[#2E3648] hover:border-[#C24E0A]/60 text-[#334155] dark:text-[#E2E8F0] text-[12.5px] font-bold inline-flex items-center justify-center gap-1 transition cursor-pointer whitespace-nowrap"
                >
                  Free PDFs
                </button>
              </div>
            </div>

            {/* Product Showcase Frame (Stripe/Linear-style chrome + floating telemetry pills, zero extra image download) */}
            <div className="hidden sm:block relative w-[208px] xl:w-[244px] shrink-0 self-center py-2">
              <div className="rounded-xl overflow-hidden border border-[#CBD5E1]/90 dark:border-[#2E3648] bg-[#0B0F19] shadow-[0_18px_40px_-14px_rgba(16,42,67,0.38)] ring-1 ring-white/60 dark:ring-white/10">
                <div className="flex items-center justify-between px-2.5 py-1.5 bg-[#121826] border-b border-white/10">
                  <div className="flex items-center gap-1" aria-hidden="true">
                    <span className="w-1.5 h-1.5 rounded-full bg-rose-400/90" />
                    <span className="w-1.5 h-1.5 rounded-full bg-amber-300/90" />
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-400/90" />
                  </div>
                  <span className="text-[10px] font-bold tracking-wider text-slate-300 uppercase">TCS CBT UI</span>
                </div>
                <div className="aspect-[4/3] bg-[#0B0F19]">
                  <img
                    src="/images/slide-cbt-simulator.webp"
                    width="244"
                    height="183"
                    fetchPriority="high"
                    decoding="async"
                    alt="RailwayPrep bilingual CBT exam simulator"
                    className="w-full h-full object-cover"
                  />
                </div>
              </div>

              <div className="rp-hero-float hidden xl:inline-flex items-center gap-1.5 absolute -top-2.5 -left-5 px-2.5 py-1 rounded-full bg-white/95 dark:bg-[#1B2230]/95 backdrop-blur-sm border border-[#DFE3E8] dark:border-[#334155] shadow-md text-[10px] font-bold text-[#102A43] dark:text-[#F8FAFC] whitespace-nowrap">
                <span className="w-1.5 h-1.5 rounded-full bg-[#16A34A]" aria-hidden="true" />
                EN / हिंदी Toggle
              </div>
              <div className="rp-hero-float-delay hidden xl:inline-flex items-center gap-1.5 absolute -bottom-2.5 -right-2 px-2.5 py-1 rounded-full bg-white/95 dark:bg-[#1B2230]/95 backdrop-blur-sm border border-[#F0C9A8] dark:border-[#FB923C]/45 shadow-md text-[10px] font-bold text-[#C24E0A] dark:text-[#FB923C] whitespace-nowrap tabular-nums">
                <Trophy className="w-3 h-3 shrink-0" aria-hidden="true" />
                {TEST_COUNT_LABEL} Mocks
              </div>
            </div>
          </div>

          {/* Crisp Trust Strip inside Hero */}
          <div className="pt-3 border-t border-[#E2E8F0]/85 dark:border-[#232938] flex flex-wrap items-center gap-x-4 gap-y-1.5 text-[11.5px] font-semibold text-[#475569] dark:text-[#94A3B8]">
            <span className="inline-flex items-center gap-1.5">
              <CheckCircle2 className="w-3.5 h-3.5 text-[#15803D] dark:text-[#4ADE80] shrink-0" aria-hidden="true" />
              Bilingual EN / हिंदी
            </span>
            <span className="inline-flex items-center gap-1.5">
              <CheckCircle2 className="w-3.5 h-3.5 text-[#15803D] dark:text-[#4ADE80] shrink-0" aria-hidden="true" />
              Real -1/3 Negative Marking
            </span>
            <span className="inline-flex items-center gap-1.5">
              <CheckCircle2 className="w-3.5 h-3.5 text-[#15803D] dark:text-[#4ADE80] shrink-0" aria-hidden="true" />
              Instant Shift Rank
            </span>
          </div>
        </div>

        {/* Right Stack: Today's Live Test + Quick Answer Key Checker */}
        <div className="lg:col-span-5 flex flex-col gap-4">
          {/* Card 1: Today's Live Test */}
          <div className="rp-live-stage rp-card-lift bg-white dark:bg-[#141822] border border-[#F0C9A8]/80 dark:border-[#EA580C]/35 rounded-2xl p-4 sm:p-5 flex-1 flex flex-col justify-between">
            <div>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-[#DC2626] text-white rp-keep-white whitespace-nowrap">
                    <span aria-hidden="true">🔥</span> HOT
                  </span>
                  {todaySlot?.state === 'live' ? (
                    <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-red-50 text-red-700 border border-red-200 dark:bg-red-950/50 dark:text-red-300 dark:border-red-800/60 whitespace-nowrap">
                      <span className="w-1.5 h-1.5 rounded-full bg-red-600 animate-pulse" aria-hidden="true" />
                      LIVE NOW
                    </span>
                  ) : todaySlot?.state === 'upcoming' ? (
                    <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-sky-50 text-[#0369A1] border border-sky-200 dark:bg-sky-950/50 dark:text-sky-300 dark:border-sky-800/60 whitespace-nowrap">
                      UPCOMING LIVE
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-amber-50 text-amber-800 border border-amber-200 dark:bg-amber-950/50 dark:text-amber-300 dark:border-amber-800/60 whitespace-nowrap">
                      DAILY LIVE CBT
                    </span>
                  )}
                  {cmsHome.leaderboardRewards?.active && cmsHome.leaderboardRewards?.highlightOnHome && (
                    <button
                      type="button"
                      onClick={() => openAction('leaderboard')}
                      className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold tracking-wide bg-emerald-50 text-[#15803D] border border-emerald-200 dark:bg-emerald-950/50 dark:text-[#4ADE80] dark:border-emerald-800/60 hover:border-emerald-400 cursor-pointer whitespace-nowrap"
                    >
                      <Wallet className="w-3 h-3 shrink-0" aria-hidden="true" />
                      {cmsHome.leaderboardRewards.homeBadgeText}
                    </button>
                  )}
                </div>

                <span className="text-[11.5px] font-semibold text-[#475569] dark:text-[#94A3B8]">
                  {liveReg.counts?.participants > 0
                    ? `${liveReg.counts.participants.toLocaleString('en-IN')} Aspirants`
                    : todaySlot?.baseTest
                      ? `${todaySlot.baseTest.totalQuestions} Qs · ${todaySlot.baseTest.durationMinutes}m`
                      : '09:00 – 21:00 IST'}
                </span>
              </div>

              <div className="mt-2.5 flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <h2 className="text-[16px] font-extrabold text-[#102A43] dark:text-[#F8FAFC] leading-snug">
                    Today's All-India Live Test
                  </h2>
                  <p className="text-[12px] text-[#475569] dark:text-[#94A3B8] line-clamp-3 sm:line-clamp-2 leading-relaxed mt-0.5">
                    {todaySlot?.baseTest
                      ? `${todaySlot.label} · ${todaySlot.baseTest.totalQuestions} Qs · Mixed Multi-Shift · 9 PM Unlock`
                      : 'RRB NTPC, ALP & Group D Daily CBT · 9 PM Result & Gifts'}
                  </p>
                </div>

                <div className="text-right shrink-0">
                  <div className="text-[20px] sm:text-[22px] font-extrabold tabular-nums text-[#C24E0A] dark:text-[#FB923C] leading-none">
                    {liveCountdownText}
                  </div>
                  <div className="text-[10px] font-bold tracking-wider text-[#475569] dark:text-[#94A3B8] mt-1 whitespace-nowrap">
                    {liveCountdownCaption}
                  </div>
                </div>
              </div>
            </div>

            <div className="mt-3 pt-2.5 border-t border-[#ECEFF4] dark:border-[#232938] flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={() => openAction('live-tests')}
                  className="text-[12px] font-bold text-[#1D6FB8] dark:text-[#38BDF8] hover:underline cursor-pointer"
                >
                  All Live Schedule →
                </button>
                <button
                  type="button"
                  onClick={() => openAction('leaderboard')}
                  className="text-[12px] font-bold text-[#15803D] dark:text-[#4ADE80] hover:underline cursor-pointer"
                >
                  Prizes &amp; Ranks →
                </button>
              </div>
              <button
                type="button"
                onClick={handleLivePrimaryAction}
                disabled={Boolean(todaySlot?.baseTest && loadingTestId === todaySlot.baseTest.id) || liveReg.busy}
                className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-[12px] font-bold transition cursor-pointer whitespace-nowrap ${
                  todaySlot?.state === 'upcoming' && liveReg.registered
                    ? 'bg-[#15803D] text-white hover:bg-[#166534] rp-keep-white'
                    : 'bg-[#C24E0A] hover:bg-[#9A3412] text-white rp-keep-white'
                }`}
              >
                {todaySlot?.state === 'live' ? (
                  todayLiveAttempt ? (
                    'Sealed · Unlocks 9 PM'
                  ) : user ? (
                    'Start Live Now →'
                  ) : (
                    <>
                      <Lock className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                      <span>Login &amp; Join Live →</span>
                    </>
                  )
                ) : todaySlot?.state === 'upcoming' ? (
                  liveReg.registered ? 'Registered ✓' : 'Register Free'
                ) : (
                  'Open Live Hub →'
                )}
              </button>
            </div>
          </div>

          {/* Card 2: Digialm Answer Key Checker */}
          <div className="rp-card-lift bg-white dark:bg-[#141822] border border-[#DFE3E8] dark:border-[#252B3B] rounded-2xl p-4 sm:p-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="inline-flex items-center gap-2 text-[14.5px] font-extrabold text-[#102A43] dark:text-[#F8FAFC]">
                <FileCheck2 className="w-4 h-4 text-[#1D6FB8] dark:text-[#38BDF8] shrink-0" aria-hidden="true" />
                <span>Digialm Answer Key Checker</span>
              </div>
              <span className="px-2 py-0.5 rounded-full text-[10px] font-bold tracking-wider bg-sky-50 text-[#0369A1] border border-sky-200 dark:bg-sky-950/50 dark:text-[#38BDF8] dark:border-sky-800/60 whitespace-nowrap shrink-0">
                ⚡ TRENDING · INSTANT
              </span>
            </div>

            <form onSubmit={handleQuickAnswerKeySubmit} className="mt-3 flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
              <input
                type="url"
                value={quickAnswerUrl}
                onChange={(e) => setQuickAnswerUrl(e.target.value)}
                placeholder="Paste RRB Digialm response sheet URL..."
                aria-label="Paste RRB Digialm response sheet URL"
                className="w-full sm:w-auto sm:flex-1 min-w-0 h-10 min-h-[40px] px-3 rounded-xl border border-[#DFE3E8] dark:border-[#2E3648] bg-[#F5F8FC] dark:bg-[#0B0E14] text-[12.5px] text-[#102A43] dark:text-[#F8FAFC] placeholder:text-[#64748B] dark:placeholder:text-[#94A3B8] focus:outline-none focus:ring-2 focus:ring-[#C24E0A]/40"
              />
              <button
                type="submit"
                className="h-10 px-3.5 rounded-xl bg-[#C24E0A] hover:bg-[#9A3412] text-white rp-keep-white text-[12px] font-bold whitespace-nowrap transition cursor-pointer shrink-0"
              >
                Check Instant Rank Free
              </button>
            </form>
            <p className="mt-2 text-[11.5px] font-semibold text-[#5B6570] dark:text-[#94A3B8]">
              NTPC, ALP, Group D, Technician/JE — paste the link, then choose your exam and CBT stage on the checker page. No exam is preselected.
            </p>
          </div>
        </div>
      </section>

      {/* 1b. Platform Proof Bento Strip (Elementor/Stripe-grade credibility & visual rhythm) */}
      <section aria-label="Platform highlights" className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        {[
          {
            icon: Layers,
            value: TEST_COUNT_LABEL,
            label: 'CBT Mock Tests',
            sub: 'RRB + SSC official pattern',
            well: 'bg-orange-50 text-[#C24E0A] border-orange-200/80 dark:bg-orange-950/45 dark:text-[#FB923C] dark:border-orange-800/50',
          },
          {
            icon: BookOpen,
            value: PYQ_COUNT_LABEL,
            label: 'Solved PYQ Papers',
            sub: 'Step-by-step explanations',
            well: 'bg-sky-50 text-[#0369A1] border-sky-200/80 dark:bg-sky-950/45 dark:text-[#38BDF8] dark:border-sky-800/50',
          },
          {
            icon: MapPin,
            value: '21 Zones',
            label: 'Official RRB Portals',
            sub: 'Cutoffs, notices & links',
            well: 'bg-emerald-50 text-[#15803D] border-emerald-200/80 dark:bg-emerald-950/45 dark:text-[#4ADE80] dark:border-emerald-800/50',
          },
          {
            icon: FileCheck2,
            value: 'Instant',
            label: 'Digialm Rank Check',
            sub: 'Raw + normalized marks',
            well: 'bg-slate-100 text-[#102A43] border-slate-200 dark:bg-[#1C2230] dark:text-[#F8FAFC] dark:border-[#2E3648]',
          },
        ].map((stat) => {
          const StatIcon = stat.icon;
          return (
            <div
              key={stat.label}
              className="rp-card-lift bg-white dark:bg-[#141822] border border-[#DFE3E8] dark:border-[#252B3B] rounded-2xl p-3.5 sm:p-4 flex flex-col items-start sm:flex-row sm:items-center gap-2 sm:gap-3"
            >
              <span className={`w-9 h-9 sm:w-11 sm:h-11 rounded-xl border flex items-center justify-center shrink-0 ${stat.well}`}>
                <StatIcon className="w-4 h-4 sm:w-5 sm:h-5" aria-hidden="true" />
              </span>
              <div className="min-w-0 w-full">
                <div className="text-[17px] sm:text-[19px] font-extrabold text-[#102A43] dark:text-[#F8FAFC] leading-tight tabular-nums tracking-tight">
                  {stat.value}
                </div>
                <div className="text-[11.5px] sm:text-[12px] font-bold text-[#334155] dark:text-[#CBD5E1] leading-snug">
                  {stat.label}
                </div>
                <div className="text-[10.5px] sm:text-[11px] text-[#5B6570] dark:text-[#94A3B8] leading-snug mt-0.5 sm:truncate">
                  {stat.sub}
                </div>
              </div>
            </div>
          );
        })}
      </section>

      {/* 2. Target Exams & Quick Action Cockpit — MOVED IMMEDIATELY BELOW HERO
          so students reach their chosen exam's Mocks, PYQs & Tools in 1 tap */}
      <section ref={liveCatalogRef} aria-label="Target Railway Exams and Popular Free Mocks" className="rp-section-reveal space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0">
            <Target className="w-4 h-4 text-[#C24E0A] shrink-0" aria-hidden="true" />
            <h2 className="text-[16px] font-extrabold text-[#102A43] dark:text-[#F8FAFC]">
              {personalizedExamCards.length > 0
                ? `My Target Exams (${personalizedExamCards.length})`
                : 'Choose Your Target Exams'}
            </h2>
            {personalizedExamCards.length > 0 && (
              <span className="px-2 py-0.5 rounded-full text-[10px] font-extrabold bg-[#FFF7EF] dark:bg-[#EA580C]/15 text-[#C24E0A] dark:text-[#FB923C] border border-[#F0C9A8] dark:border-[#EA580C]/40">
                Custom
              </span>
            )}
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setShowPrefEditor((v) => !v)}
              className="min-h-[34px] px-3 rounded-lg text-[12px] font-bold border border-[#DFE3E8] dark:border-[#252B3B] bg-white dark:bg-[#141822] text-[#102A43] dark:text-[#E2E8F0] hover:border-[#EA580C] hover:text-[#C24E0A] dark:hover:text-[#FB923C] cursor-pointer transition"
            >
              {showPrefEditor ? 'Done' : personalizedExamCards.length > 0 ? 'Edit My Exams' : 'Customize Exams'}
            </button>
            <button
              type="button"
              onClick={() => openAction('mock-tests')}
              className="text-[12.5px] font-bold text-[#1D6FB8] dark:text-[#38BDF8] hover:underline cursor-pointer"
            >
              All Mocks →
            </button>
          </div>
        </div>

        {/* Inline 1-Tap Exam Preference Picker (always shown for new guests when toggled or compact strip below) */}
        {(showPrefEditor || personalizedExamCards.length === 0) && (
          <div className="bg-white dark:bg-[#141822] border border-[#F0C9A8] dark:border-[#EA580C]/40 rounded-2xl p-3.5 sm:p-4 shadow-xs space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="text-[12.5px] font-semibold text-[#334155] dark:text-[#CBD5E1]">
                {personalizedExamCards.length === 0
                  ? 'Select only the exams you prepare for — your homepage will stay clean & custom (no login needed).'
                  : 'Add or remove exams from your personalized dashboard:'}
              </p>
              <div className="flex items-center gap-1.5">
                {EXAM_BOARDS.map((board) => (
                  <button
                    key={board}
                    type="button"
                    onClick={() => setPrefBoardTab(board)}
                    className={`min-h-[30px] px-2.5 rounded-lg text-[11px] font-bold cursor-pointer transition ${
                      prefBoardTab === board
                        ? 'bg-[#181B22] text-white dark:bg-[#C24E0A]'
                        : 'bg-[#F8FAFC] dark:bg-[#0B0E14] text-[#475569] dark:text-[#94A3B8] border border-[#DFE3E8] dark:border-[#252B3B]'
                    }`}
                  >
                    {board === 'Railway (RRB)' ? 'Railway' : board === 'Other Exams' ? 'Other' : board}
                  </button>
                ))}
              </div>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {EXAM_CATALOG.filter((item) => item.board === prefBoardTab).map((item) => {
                const picked = activePrefIds.includes(item.id);
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => toggleHomeExamPref(item.id)}
                    className={`min-h-[34px] px-3 py-1 rounded-lg text-[12px] font-bold border cursor-pointer transition ${
                      picked
                        ? 'bg-[#C24E0A] text-white border-[#C24E0A] rp-keep-white shadow-xs'
                        : 'bg-[#F8FAFC] dark:bg-[#0B0E14] text-[#102A43] dark:text-[#E2E8F0] border-[#DFE3E8] dark:border-[#252B3B] hover:border-[#EA580C]/60'
                    }`}
                  >
                    {picked ? '✓ ' : '+ '}{item.label}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* Personalized Selected Exams Cockpit */}
        {personalizedExamCards.length > 0 ? (
          <div className="space-y-3.5">
            {/* Top Focus Switcher (when user follows 2+ exams) */}
            {personalizedExamCards.length > 1 && (
              <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
                <button
                  type="button"
                  onClick={() => setFocusedExamId('all')}
                  className={`min-h-[32px] px-3 rounded-lg text-[11.5px] font-extrabold border whitespace-nowrap cursor-pointer transition shrink-0 ${
                    activeFocusedId === 'all'
                      ? 'bg-[#181B22] text-white border-[#181B22] dark:bg-[#C24E0A] dark:border-[#C24E0A]'
                      : 'bg-white dark:bg-[#141822] text-[#475569] dark:text-[#CBD5E1] border-[#DFE3E8] dark:border-[#252B3B] hover:border-[#EA580C]/60'
                  }`}
                >
                  All My Exams ({personalizedExamCards.length})
                </button>
                {personalizedExamCards.map((c) => {
                  const active = activeFocusedId === c.id;
                  return (
                    <button
                      key={c.id}
                      type="button"
                      onClick={() => setFocusedExamId(c.id)}
                      className={`min-h-[32px] px-3 rounded-lg text-[11.5px] font-extrabold border whitespace-nowrap cursor-pointer transition shrink-0 ${
                        active
                          ? 'bg-[#C24E0A] text-white border-[#C24E0A] rp-keep-white'
                          : 'bg-white dark:bg-[#141822] text-[#475569] dark:text-[#CBD5E1] border-[#DFE3E8] dark:border-[#252B3B] hover:border-[#EA580C]/60'
                      }`}
                    >
                      {c.title.replace(' (Tier-I + Tier-II)', '').replace(' (Junior Engineer) — Civil, Electrical & Mechanical', ' JE')}
                    </button>
                  );
                })}
              </div>
            )}

            {/* Quick Live Contest / All-India Prize Test Strip (matches Flagship Charcoal #181B22) */}
            <div className="rp-keep-dark rounded-2xl bg-gradient-to-r from-[#181B22] to-[#252936] border border-[#2A303E] px-4 py-3.5 sm:px-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-white shadow-xs">
              <div className="min-w-0 space-y-1">
                <div className="flex items-center gap-1.5 flex-wrap">
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#DC2626] text-white rp-keep-white text-[10px] font-bold uppercase tracking-wider">
                    <Flame className="w-3 h-3" aria-hidden="true" />
                    {todaySlot?.state === 'live' ? 'LIVE NOW' : 'ALL-INDIA LIVE'}
                  </span>
                  <span className="px-2 py-0.5 rounded-full bg-white/10 text-slate-100 border border-white/15 text-[10px] font-bold">
                    {cmsHome.leaderboardRewards?.homeBadgeText || 'Wallet Prizes + Winner Certificate'}
                  </span>
                  <span className="text-[11px] font-bold text-slate-300 tabular-nums">
                    {liveCountdownCaption}: {liveCountdownText}
                  </span>
                </div>
                <p className="text-[13px] sm:text-[13.5px] font-extrabold text-white rp-keep-white truncate">
                  {activeFocusedId !== 'all'
                    ? `${displayedPersonalizedCards[0]?.title} — Mixed All-India Live Contest, Rank & Prizes`
                    : 'Today’s Mixed Live Contest (RRB + SSC Common Syllabus) · Win Prizes & Certificate'}
                </p>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => openAction('live-tests')}
                  className="min-h-[38px] px-4 rounded-xl bg-[#C24E0A] hover:bg-[#9A3412] text-white rp-keep-white text-[12px] font-bold whitespace-nowrap cursor-pointer transition"
                >
                  {todaySlot?.state === 'live' ? 'Join Live Test →' : 'Open Live Tests →'}
                </button>
                <button
                  type="button"
                  onClick={() => openAction('leaderboard')}
                  className="min-h-[38px] px-3.5 rounded-xl bg-white/10 hover:bg-white/15 border border-white/20 text-white rp-keep-white text-[12px] font-bold whitespace-nowrap cursor-pointer transition"
                >
                  Prizes & Rank
                </button>
              </div>
            </div>

            {/* All-in-One Exam Cockpit Cards (uniform Flagship Light + Cool Midnight Dark DNA) */}
            <div className={`grid grid-cols-1 gap-3.5 ${displayedPersonalizedCards.length === 1 ? 'md:grid-cols-1' : 'sm:grid-cols-2 lg:grid-cols-2'}`}>
              {displayedPersonalizedCards.map((card) => {
                const links = getExamQuickLinks(card.id, examById(card.prefId || card.id));
                const totalTests = getExamTotalTests(card.id, HOME_EXAM_TEST_COUNTS);
                const stats = getExamProgressStats(card.id, attemptSummaries, savedSessions, totalTests);
                const boardTag = card.boardType === 'ssc' ? 'SSC' : card.boardType === 'railway' ? 'RRB' : 'EXAM';

                return (
                  <div
                    key={card.id}
                    className="bg-white dark:bg-[#141822] rounded-2xl p-4 sm:p-5 border border-[#DFE3E8] dark:border-[#252B3B] hover:border-[#EA580C]/50 shadow-xs flex flex-col justify-between gap-3.5 transition-colors"
                  >
                    {/* Header Row */}
                    <div className="flex items-start justify-between gap-2.5">
                      <div className="flex items-start gap-2.5 min-w-0">
                        <span className="w-9 h-9 rounded-xl bg-[#F5F8FC] dark:bg-[#1C2230] border border-[#DFE3E8] dark:border-[#252B3B] flex items-center justify-center shrink-0 text-[#C24E0A]">
                          <Target className="w-4 h-4" aria-hidden="true" />
                        </span>
                        <div className="min-w-0">
                          <div className="flex items-center gap-1.5 flex-wrap">
                            <span className="text-[15.5px] font-extrabold text-[#102A43] dark:text-[#F8FAFC] leading-snug">
                              {card.title}
                            </span>
                            <span className="px-1.5 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider bg-[#F1F5F9] text-[#475569] border border-[#DFE3E8] dark:bg-[#1C2230] dark:text-[#CBD5E1] dark:border-[#252B3B]">
                              {boardTag}
                            </span>
                          </div>
                          <div className="text-[12px] text-[#5B6570] dark:text-[#94A3B8] mt-0.5">
                            {card.sub}
                          </div>
                        </div>
                      </div>
                      <span className="px-2 py-0.5 rounded-md text-[10.5px] font-bold border shrink-0 bg-[#F1F5F9] text-[#334155] border-[#DFE3E8] dark:bg-[#1C2230] dark:text-[#CBD5E1] dark:border-[#252B3B]">
                        {card.pill}
                      </span>
                    </div>

                    {/* Honest Live Progress Bar */}
                    <div className="space-y-1.5">
                      <div className="flex items-center justify-between gap-2 text-[11.5px] font-semibold">
                        <span className="text-[#4E5A68] dark:text-slate-300 tabular-nums">
                          {stats.attemptedCount > 0
                            ? `${stats.attemptedCount}${totalTests > 0 ? ` / ${totalTests}` : ''} Tests · Avg ${stats.avgAccuracy}%`
                            : card.meta}
                        </span>
                        <span className={`font-extrabold tabular-nums ${
                          stats.attemptedCount > 0
                            ? 'text-[#16A34A] dark:text-[#22C55E]'
                            : 'text-[#16A34A] dark:text-[#4ADE80]'
                        }`}>
                          {stats.attemptedCount > 0 ? `${stats.progressPct}%` : 'Shift 1 Free'}
                        </span>
                      </div>
                      <div className="h-1.5 rounded-full bg-[#ECEFF4] dark:bg-[#232938] overflow-hidden">
                        <div
                          className={`h-full rounded-full transition-all ${
                            stats.attemptedCount > 0
                              ? 'bg-[#16A34A] dark:bg-[#22C55E]'
                              : 'bg-[#EA580C]/30 w-[8%]'
                          }`}
                          style={stats.attemptedCount > 0 ? { width: `${stats.progressPct}%` } : undefined}
                        />
                      </div>
                    </div>

                    {/* Resume Paused Session Row (only if user paused a test for this exam) */}
                    {stats.pausedSession && (
                      <button
                        type="button"
                        onClick={() => onResumeTest?.(stats.pausedSession)}
                        className="w-full min-h-[38px] px-3 py-1.5 rounded-xl bg-[#F8FAFC] dark:bg-[#0B0E14] border border-[#DFE3E8] dark:border-[#252B3B] hover:border-[#EA580C] flex items-center justify-between gap-2 text-[12px] font-bold text-[#102A43] dark:text-[#F8FAFC] cursor-pointer transition"
                      >
                        <span className="truncate flex items-center gap-1.5">
                          <Play className="w-3.5 h-3.5 text-[#C24E0A] shrink-0" aria-hidden="true" />
                          <span>Resume: {stats.pausedSession.title || card.title}</span>
                        </span>
                        <span className="shrink-0 font-extrabold text-[#C24E0A] dark:text-[#FB923C]">
                          Q#{(Number(stats.pausedSession.currentIndex || 0) + 1)} →
                        </span>
                      </button>
                    )}

                    {/* All-in-One Quick Access Action Strip (clean 3-col grid on mobile, uniform neutral pills) */}
                    <div className="grid grid-cols-3 sm:flex sm:flex-wrap items-center gap-1.5 pt-2.5 border-t border-[#F1F5F9] dark:border-[#232938]">
                      <button
                        type="button"
                        onClick={() => {
                          if (card.goal) onSelectGoal?.(card.goal);
                          if (links.mocks) openAction(links.mocks.tab, { search: links.mocks.search });
                          else card.action();
                        }}
                        className="rp-press min-h-[38px] sm:min-h-[34px] px-2.5 sm:px-3 rounded-lg text-[11.5px] font-bold bg-[#C24E0A] hover:bg-[#9A3412] text-white rp-keep-white cursor-pointer transition inline-flex items-center justify-center gap-1"
                      >
                        <span>{links.mocks?.label || 'Open'}</span>
                        <ArrowRight className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                      </button>

                      {links.pyqs && (
                        <button
                          type="button"
                          onClick={() => openAction(links.pyqs.tab)}
                          className="min-h-[38px] sm:min-h-[34px] px-2 sm:px-2.5 rounded-lg text-[11.5px] font-bold border border-[#DFE3E8] dark:border-[#252B3B] bg-[#F8FAFC] dark:bg-[#0B0E14] text-[#102A43] dark:text-[#E2E8F0] hover:border-[#EA580C]/60 cursor-pointer transition truncate"
                        >
                          {links.pyqs.label}
                        </button>
                      )}

                      {links.answerKey && (
                        <button
                          type="button"
                          onClick={() => openAction(links.answerKey.tab)}
                          className="min-h-[38px] sm:min-h-[34px] px-2 sm:px-2.5 rounded-lg text-[11.5px] font-bold border border-[#DFE3E8] dark:border-[#252B3B] bg-[#F8FAFC] dark:bg-[#0B0E14] text-[#102A43] dark:text-[#E2E8F0] hover:border-[#EA580C]/60 cursor-pointer transition truncate"
                        >
                          {links.answerKey.label}
                        </button>
                      )}

                      {links.cutoff && (
                        <button
                          type="button"
                          onClick={() => openAction(links.cutoff.tab)}
                          className="min-h-[38px] sm:min-h-[34px] px-2 sm:px-2.5 rounded-lg text-[11.5px] font-bold border border-[#DFE3E8] dark:border-[#252B3B] bg-[#F8FAFC] dark:bg-[#0B0E14] text-[#102A43] dark:text-[#E2E8F0] hover:border-[#EA580C]/60 cursor-pointer transition truncate"
                        >
                          {links.cutoff.label}
                        </button>
                      )}

                      {links.special.map((sp) => (
                        <button
                          key={sp.label}
                          type="button"
                          onClick={() => openAction(sp.tab, { search: sp.search })}
                          className="min-h-[38px] sm:min-h-[34px] px-2 sm:px-2.5 rounded-lg text-[11.5px] font-bold border border-[#DFE3E8] dark:border-[#252B3B] bg-[#F8FAFC] dark:bg-[#0B0E14] text-[#102A43] dark:text-[#E2E8F0] hover:border-[#EA580C]/60 cursor-pointer transition truncate"
                        >
                          {sp.label}
                        </button>
                      ))}

                      <button
                        type="button"
                        onClick={() => openAction('live-tests')}
                        className="min-h-[38px] sm:min-h-[34px] px-2 sm:px-2.5 rounded-lg text-[11.5px] font-bold border border-[#DFE3E8] dark:border-[#252B3B] bg-[#F8FAFC] dark:bg-[#0B0E14] text-[#102A43] dark:text-[#E2E8F0] hover:border-[#EA580C]/60 cursor-pointer transition inline-flex items-center justify-center gap-1 truncate"
                      >
                        <Trophy className="w-3 h-3 text-[#C24E0A] shrink-0" aria-hidden="true" />
                        <span>Live & Prizes</span>
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Cross-Exam Common Topics Strip (only when user prepares for BOTH RRB & SSC) */}
            {needsRrbUpdates && needsSscUpdates && activeFocusedId === 'all' && (
              <div className="bg-white dark:bg-[#141822] border border-[#DFE3E8] dark:border-[#252B3B] rounded-2xl p-4 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="min-w-0 space-y-0.5">
                  <div className="text-[13px] font-extrabold text-[#102A43] dark:text-[#F8FAFC] flex items-center gap-1.5">
                    <Layers className="w-4 h-4 text-[#2563EB] dark:text-[#38BDF8] shrink-0" aria-hidden="true" />
                    <span>Common High-Weightage Topics (RRB + SSC)</span>
                  </div>
                  <p className="text-[12px] text-[#5B6570] dark:text-[#94A3B8]">
                    Quant, Reasoning, Static GK &amp; General Science — study once and score across both boards.
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-1.5 shrink-0">
                  <button
                    type="button"
                    onClick={() => openAction('pyq-explorer')}
                    className="min-h-[34px] px-3 rounded-lg text-[11.5px] font-bold bg-[#181B22] hover:bg-[#0F172A] text-white dark:bg-[#C24E0A] dark:hover:bg-[#9A3412] cursor-pointer transition"
                  >
                    Topic PYQs →
                  </button>
                  <button
                    type="button"
                    onClick={() => openAction('daily-quiz')}
                    className="min-h-[34px] px-2.5 rounded-lg text-[11.5px] font-bold border border-[#DFE3E8] dark:border-[#252B3B] bg-[#F8FAFC] dark:bg-[#0B0E14] text-[#102A43] dark:text-[#E2E8F0] hover:border-[#EA580C] cursor-pointer transition"
                  >
                    Daily Quiz
                  </button>
                  <button
                    type="button"
                    onClick={() => openAction('free-pdfs')}
                    className="min-h-[34px] px-2.5 rounded-lg text-[11.5px] font-bold border border-[#DFE3E8] dark:border-[#252B3B] bg-[#F8FAFC] dark:bg-[#0B0E14] text-[#102A43] dark:text-[#E2E8F0] hover:border-[#EA580C] cursor-pointer transition"
                  >
                    Formula PDFs
                  </button>
                </div>
              </div>
            )}

            {/* Filtered Official Updates Strip (STRICTLY for user's chosen/focused exams) */}
            {filteredExamUpdates.length > 0 && (
              <div className="bg-white dark:bg-[#141822] border border-[#DFE3E8] dark:border-[#252B3B] rounded-2xl p-4 shadow-xs space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <div className="text-[13.5px] font-extrabold text-[#102A43] dark:text-[#F8FAFC] flex items-center gap-1.5">
                    <Sparkles className="w-4 h-4 text-[#C24E0A]" aria-hidden="true" />
                    <span>
                      Latest Updates for {activeFocusedId !== 'all' ? displayedPersonalizedCards[0]?.title : 'Your Exams'}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => openAction(needsSscUpdates && !needsRrbUpdates ? 'ssc-updates' : 'railway-updates')}
                    className="text-[11.5px] font-bold text-[#1D6FB8] dark:text-[#38BDF8] hover:underline cursor-pointer"
                  >
                    View All →
                  </button>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                  {filteredExamUpdates.map((u) => (
                    <button
                      key={u.id}
                      type="button"
                      onClick={() => openAction(u.route)}
                      className="text-left p-2.5 rounded-xl border border-[#ECEFF4] dark:border-[#232938] bg-[#F8FAFC] dark:bg-[#0B0E14]/60 hover:border-[#EA580C]/60 flex items-start justify-between gap-2 cursor-pointer transition"
                    >
                      <div className="min-w-0 space-y-1">
                        <div className="flex items-center gap-1.5 flex-wrap">
                          <span className={`px-1.5 py-0.5 rounded text-[10px] font-extrabold border ${getUpdateStatusTone(u.status)}`}>
                            {u.statusLabel}
                          </span>
                          <span className="text-[10px] font-bold text-[#64748B] dark:text-[#94A3B8]">
                            {u.board}
                          </span>
                        </div>
                        <div className="text-[12px] font-bold text-[#102A43] dark:text-[#F8FAFC] line-clamp-2">
                          {u.headline}
                        </div>
                      </div>
                      <ArrowRight className="w-3.5 h-3.5 text-[#5B6570] dark:text-slate-400 shrink-0 mt-1" aria-hidden="true" />
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        ) : (
          /* First-time Guest: Clean Tabbed View (Railway OR SSC — never dump 18 cards at once) */
          <div className="space-y-3">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setGuestBoardTab('railway')}
                className={`min-h-[36px] px-4 rounded-xl text-[12.5px] font-extrabold border cursor-pointer transition ${
                  guestBoardTab === 'railway'
                    ? 'bg-[#C24E0A] text-white border-[#C24E0A] rp-keep-white shadow-xs'
                    : 'bg-white dark:bg-[#141822] text-[#102A43] dark:text-[#E2E8F0] border-[#DFE3E8] dark:border-[#252B3B]'
                }`}
              >
                Railway (RRB) ({examCards.length})
              </button>
              <button
                type="button"
                onClick={() => setGuestBoardTab('ssc')}
                className={`min-h-[36px] px-4 rounded-xl text-[12.5px] font-extrabold border cursor-pointer transition ${
                  guestBoardTab === 'ssc'
                    ? 'bg-[#C24E0A] text-white border-[#C24E0A] rp-keep-white shadow-xs'
                    : 'bg-white dark:bg-[#141822] text-[#102A43] dark:text-[#E2E8F0] border-[#DFE3E8] dark:border-[#252B3B] hover:border-[#C24E0A]/60'
                }`}
              >
                SSC Exams ({sscExamCards.length})
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              {(guestBoardTab === 'railway' ? examCards : sscExamCards).map((card) => {
                const isSelected =
                  guestBoardTab === 'railway' &&
                  activePrefIds.length > 0 &&
                  activePrefIds.some((pid) => prefIdToHomeCardId(pid) === card.id);

                return (
                  <button
                    key={card.id}
                    type="button"
                    onClick={() => {
                      if (card.goal) onSelectGoal?.(card.goal);
                      card.action();
                    }}
                    className={`rp-card-lift group text-left bg-white dark:bg-[#141822] rounded-xl p-4 border cursor-pointer flex flex-col justify-between gap-3 ${
                      isSelected
                        ? 'border-[#C24E0A] ring-1 ring-[#C24E0A]/20'
                        : 'border-[#DFE3E8] dark:border-[#252B3B] hover:border-[#C24E0A]/60'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <div className="text-[15px] font-extrabold text-[#102A43] dark:text-[#F8FAFC]">
                          {card.title}
                        </div>
                        <div className="text-[12px] text-[#5B6570] dark:text-[#94A3B8] mt-0.5">
                          {card.sub}
                        </div>
                      </div>
                      <span className={`px-2 py-0.5 rounded-md text-[10.5px] font-bold border shrink-0 ${card.pillClass}`}>
                        {card.pill}
                      </span>
                    </div>

                    <div className="flex items-center justify-between gap-2 pt-2 border-t border-[#F1F5F9] dark:border-[#232938]">
                      <span className="text-[11.5px] font-semibold text-[#4E5A68] dark:text-slate-300">
                        {card.meta}
                      </span>
                      <ArrowRight className="w-3.5 h-3.5 text-[#5B6570] dark:text-slate-400 shrink-0 transition-transform group-hover:translate-x-0.5 group-hover:text-[#C24E0A]" aria-hidden="true" />
                    </div>
                  </button>
                );
              })}
              {guestBoardTab === 'railway' && (
                <button
                  type="button"
                  onClick={() => openAction('rrb')}
                  className="text-left bg-[#F8FAFC] dark:bg-[#141822] rounded-xl p-4 border border-dashed border-[#CBD5E1] dark:border-[#334155] hover:border-[#EA580C] transition cursor-pointer flex flex-col justify-between gap-3"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <div className="text-[15px] font-extrabold text-[#102A43] dark:text-[#F8FAFC]">
                        All 21 RRB Zones
                      </div>
                      <div className="text-[12px] text-[#5B6570] dark:text-[#94A3B8] mt-0.5">
                        Zone Portals, Cutoffs &amp; Notices
                      </div>
                    </div>
                    <span className="px-2 py-0.5 rounded-md text-[10.5px] font-bold border bg-white text-[#334155] border-[#DFE3E8] dark:bg-[#1C2230] dark:text-[#CBD5E1] dark:border-[#252B3B] shrink-0">
                      Hub
                    </span>
                  </div>
                  <div className="flex items-center justify-between gap-2 pt-2 border-t border-[#E2E8F0] dark:border-[#232938]">
                    <span className="text-[11.5px] font-semibold text-[#1D6FB8] dark:text-[#38BDF8]">
                      Explore Zones &amp; Syllabus
                    </span>
                    <ArrowRight className="w-3.5 h-3.5 text-[#1D6FB8] dark:text-[#38BDF8] shrink-0" aria-hidden="true" />
                  </div>
                </button>
              )}
            </div>
            {guestBoardTab === 'railway' && (
              <div className="mt-3 pt-3 border-t border-[#ECEFF4] dark:border-[#232938] flex flex-wrap items-center gap-1.5">
                <span className="inline-flex items-center gap-1 text-[11px] font-bold text-[#475569] dark:text-[#94A3B8] mr-1 shrink-0">
                  <MapPin className="w-3.5 h-3.5 text-[#C24E0A] dark:text-[#FB923C]" aria-hidden="true" />
                  Quick-Jump Zones:
                </span>
                {[
                  ['prayagraj', 'Prayagraj'],
                  ['patna', 'Patna'],
                  ['ranchi', 'Ranchi'],
                  ['kolkata', 'Kolkata'],
                  ['mumbai', 'Mumbai'],
                  ['chennai', 'Chennai'],
                  ['bilaspur', 'Bilaspur'],
                  ['secunderabad', 'Secunderabad'],
                  ['bengaluru', 'Bengaluru'],
                  ['gorakhpur', 'Gorakhpur'],
                ].map(([slug, label]) => (
                  <a
                    key={slug}
                    href={`/rrb/${slug}`}
                    onClick={(e) => {
                      e.preventDefault();
                      openAction(`rrb/${slug}`);
                    }}
                    className="px-2.5 py-1 rounded-full text-[11px] font-semibold bg-[#F8FAFC] dark:bg-[#1C2230] border border-[#DFE3E8] dark:border-[#252B3B] text-[#102A43] dark:text-[#CBD5E1] hover:border-[#1D6FB8] hover:text-[#1D6FB8] dark:hover:text-[#38BDF8] transition whitespace-nowrap"
                  >
                    {label}
                  </a>
                ))}
                <a
                  href="/rrb"
                  onClick={(e) => {
                    e.preventDefault();
                    openAction('rrb');
                  }}
                  className="px-2.5 py-1 rounded-full text-[11px] font-bold text-[#C24E0A] dark:text-[#FB923C] hover:underline whitespace-nowrap"
                >
                  All 21 Zones →
                </a>
              </div>
            )}
          </div>
        )}

        {/* Popular Free Demo Mock Tests (1-click instant start, prioritized by user exams) */}
        <div className="bg-white dark:bg-[#141822] border border-[#DFE3E8] dark:border-[#252B3B] rounded-2xl p-4 sm:p-5 shadow-xs">
          <div className="flex items-center justify-between gap-2 mb-3">
            <div className="flex items-center gap-2">
              <Zap className="w-4 h-4 text-[#C24E0A]" aria-hidden="true" />
              <h3 className="text-[14.5px] font-extrabold text-[#102A43] dark:text-[#F8FAFC]">
                Popular Free Mock Tests (Free with Signup)
              </h3>
            </div>
            <button
              type="button"
              onClick={() => openAction('mock-tests')}
              className="text-[12px] font-bold text-[#1D6FB8] dark:text-[#38BDF8] hover:underline cursor-pointer"
            >
              Browse All {TEST_COUNT_LABEL} →
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {popularTests.map((t) => {
              const isLoading = loadingTestId === t.id;
              return (
                <div
                  key={t.id}
                  className="p-3.5 rounded-xl border border-[#ECEFF4] dark:border-[#232938] bg-[#F8FAFC] dark:bg-[#0B0E14]/60 flex items-center justify-between gap-3"
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5 flex-wrap">
                      <span className="px-1.5 py-0.5 rounded text-[10px] font-extrabold bg-emerald-50 text-emerald-700 border border-emerald-200 dark:bg-emerald-950/50 dark:text-emerald-300 dark:border-emerald-800/60">
                        🎯 FREE SHIFT-1
                      </span>
                      <span className="text-[11px] font-semibold text-[#5B6570] dark:text-[#94A3B8]">
                        {t.exam} · {t.totalQuestions} Qs · {t.durationMinutes}m
                      </span>
                    </div>
                    <div className="mt-1 text-[13px] font-bold text-[#102A43] dark:text-[#F8FAFC] truncate">
                      {t.title}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => onStartMock?.(t)}
                    disabled={isLoading}
                    className="rp-press h-9 px-3 rounded-lg bg-[#C24E0A] hover:bg-[#9A3412] text-white rp-keep-white text-[11.5px] font-bold whitespace-nowrap cursor-pointer shrink-0 transition"
                  >
                    {isLoading ? 'Loading...' : 'Start Free →'}
                  </button>
                </div>
              );
            })}
          </div>
        </div>

        {/* Collapsible Full Directory Toggle (for personalized users who want to explore other exams) */}
        {personalizedExamCards.length > 0 && (
          <div className="space-y-4">
            <button
              type="button"
              onClick={() => setShowAllExams((v) => !v)}
              className="w-full min-h-[42px] px-4 py-2.5 rounded-xl border border-dashed border-[#CBD5E1] dark:border-[#334155] bg-white/70 dark:bg-[#141822]/70 hover:border-[#EA580C] text-[12.5px] font-bold text-[#334155] dark:text-[#CBD5E1] flex items-center justify-between cursor-pointer transition"
            >
              <span>
                {showAllExams
                  ? 'Hide Other Railway & SSC Exams'
                  : `Browse All Railway (${examCards.length}) & SSC (${sscExamCards.length}) Exams`}
              </span>
              <span className="text-[#C24E0A]">{showAllExams ? '▲' : '▼'}</span>
            </button>

            {showAllExams && (
              <div className="space-y-5 pt-1">
                <div className="space-y-3">
                  <div className="flex items-center gap-2">
                    <h3 className="text-[14px] font-extrabold text-[#102A43] dark:text-[#F8FAFC]">
                      Railway (RRB) Exams
                    </h3>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
                    {examCards.map((card) => (
                      <button
                        key={card.id}
                        type="button"
                        onClick={() => {
                          onSelectGoal?.(card.goal);
                          card.action();
                        }}
                        className="text-left bg-white dark:bg-[#141822] rounded-xl p-4 border transition cursor-pointer shadow-xs flex flex-col justify-between gap-3 border-[#DFE3E8] dark:border-[#252B3B] hover:border-[#EA580C]/60"
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <div className="text-[15px] font-extrabold text-[#102A43] dark:text-[#F8FAFC]">
                              {card.title}
                            </div>
                            <div className="text-[12px] text-[#5B6570] dark:text-[#94A3B8] mt-0.5">
                              {card.sub}
                            </div>
                          </div>
                          <span className={`px-2 py-0.5 rounded-md text-[10.5px] font-bold border shrink-0 ${card.pillClass}`}>
                            {card.pill}
                          </span>
                        </div>
                        <div className="flex items-center justify-between gap-2 pt-2 border-t border-[#F1F5F9] dark:border-[#232938]">
                          <span className="text-[11.5px] font-semibold text-[#4E5A68] dark:text-slate-300">
                            {card.meta}
                          </span>
                          <ArrowRight className="w-3.5 h-3.5 text-[#5B6570] dark:text-slate-400 shrink-0 transition-transform group-hover:translate-x-0.5 group-hover:text-[#C24E0A]" aria-hidden="true" />
                        </div>
                      </button>
                    ))}
                  </div>
                </div>

                <div className="space-y-3">
                  <div className="flex items-center gap-2">
                    <h3 className="text-[14px] font-extrabold text-[#102A43] dark:text-[#F8FAFC]">
                      SSC Exams
                    </h3>
                    <span className="px-2 py-0.5 rounded-md text-[10.5px] font-bold border bg-[#F1F5F9] text-[#334155] border-[#DFE3E8] dark:bg-[#1C2230] dark:text-[#CBD5E1] dark:border-[#252B3B]">
                      Separate Section
                    </span>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
                    {sscExamCards.map((card) => (
                      <button
                        key={card.id}
                        type="button"
                        onClick={card.action}
                        className="text-left bg-white dark:bg-[#141822] rounded-xl p-4 border transition cursor-pointer shadow-xs flex flex-col justify-between gap-3 border-[#DFE3E8] dark:border-[#252B3B] hover:border-[#EA580C]/60"
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <div className="text-[15px] font-extrabold text-[#102A43] dark:text-[#F8FAFC]">
                              {card.title}
                            </div>
                            <div className="text-[12px] text-[#5B6570] dark:text-[#94A3B8] mt-0.5">
                              {card.sub}
                            </div>
                          </div>
                          <span className={`px-2 py-0.5 rounded-md text-[10.5px] font-bold border shrink-0 ${card.pillClass}`}>
                            {card.pill}
                          </span>
                        </div>
                        <div className="flex items-center justify-between gap-2 pt-2 border-t border-[#F1F5F9] dark:border-[#232938]">
                          <span className="text-[11.5px] font-semibold text-[#4E5A68] dark:text-slate-300">
                            {card.meta}
                          </span>
                          <ArrowRight className="w-3.5 h-3.5 text-[#5B6570] dark:text-slate-400 shrink-0 transition-transform group-hover:translate-x-0.5 group-hover:text-[#C24E0A]" aria-hidden="true" />
                        </div>
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </div>
        )}
      </section>

      {/* 5b. Real Preparation Progress (ONLY shown when user has actual activity — zero fake bars) */}
      {progressData.hasRealActivity && (
        <section
          aria-label="Your Preparation Progress"
          className="bg-white dark:bg-[#141822] border border-[#DFE3E8] dark:border-[#252B3B] rounded-2xl p-5 shadow-xs"
        >
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-[16px] font-extrabold text-[#102A43] dark:text-[#F8FAFC]">
                Your Preparation Progress
              </h2>
              <p className="text-[12.5px] text-[#5B6570] dark:text-[#94A3B8] mt-0.5">
                {`Overall CBT Completion (${progressData.completedCount} Mocks · ${progressData.pyqCount} PYQs Solved · ${progressData.overallDisplayPct}%)`}
              </p>
            </div>

            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => onOpenDashboard?.()}
                className="text-[12.5px] font-bold text-[#1D6FB8] dark:text-[#38BDF8] hover:underline cursor-pointer"
              >
                View Detailed Progress →
              </button>

              {activeSavedSession && onResumeTest && (
                <button
                  type="button"
                  onClick={() => onResumeTest(activeSavedSession)}
                  className="rp-press h-9 px-3.5 rounded-lg bg-[#C24E0A] hover:bg-[#9A3412] text-white rp-keep-white text-[12px] font-bold inline-flex items-center gap-1.5 transition cursor-pointer"
                >
                  <Play className="w-3.5 h-3.5 fill-current" aria-hidden="true" />
                  Resume Last Shift
                </button>
              )}
            </div>
          </div>

          <div className="mt-3.5 h-2.5 w-full rounded-full bg-slate-100 dark:bg-[#1E2433] overflow-hidden">
            <div
              className="h-full rounded-full bg-[#16A34A] dark:bg-[#22C55E] transition-all duration-500"
              style={{ width: `${progressData.overallDisplayPct}%` }}
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mt-4">
            {progressData.subjects.map((sub) => {
              const tone = getProgressBarTone(sub.pct);
              return (
                <div key={sub.key}>
                  <div className="flex items-center justify-between text-[12px] font-bold mb-1.5">
                    <span className="text-[#102A43] dark:text-slate-200">{sub.label}</span>
                    <span className={`tabular-nums ${tone.text}`}>{sub.pct}%</span>
                  </div>
                  <div className="h-1.5 w-full rounded-full bg-slate-100 dark:bg-[#1E2433] overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all duration-500 ${tone.fill}`}
                      style={{ width: `${Math.max(4, Math.min(100, sub.pct))}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* 5c. Hot & Trending Now */}
      <section aria-label="Hot and Trending Updates" className="rp-section-reveal">
        <div className="flex items-center gap-2 mb-3">
          <span className="w-7 h-7 rounded-lg bg-orange-50 dark:bg-orange-950/50 border border-orange-200/80 dark:border-orange-800/50 flex items-center justify-center">
            <Flame className="w-4 h-4 text-[#C24E0A] dark:text-[#FB923C]" aria-hidden="true" />
          </span>
          <h2 className="text-[16px] sm:text-[17px] font-extrabold text-[#102A43] dark:text-[#F8FAFC]">
            Hot &amp; Trending Now
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5 sm:gap-4">
          {trendingItems.map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.title}
                type="button"
                onClick={item.onClick}
                className="rp-card-lift group text-left bg-white dark:bg-[#141822] border border-[#DFE3E8] dark:border-[#252B3B] hover:border-[#C24E0A]/60 rounded-2xl p-4 sm:p-5 flex items-center justify-between gap-3 cursor-pointer"
              >
                <div className="min-w-0">
                  <span className={`inline-block px-2 py-0.5 rounded text-[10px] font-extrabold tracking-wider border ${item.tagClass}`}>
                    {item.tag}
                  </span>
                  <div className="mt-2 text-[14px] font-bold text-[#102A43] dark:text-[#F8FAFC] leading-snug">
                    {item.title}
                  </div>
                </div>
                <div className={`w-10 h-10 rounded-xl border flex items-center justify-center shrink-0 ${item.iconBoxClass}`}>
                  <Icon className="w-4 h-4" aria-hidden="true" />
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* 5d. Live Topper Leaderboard & Wallet Cash Spotlight */}
      {cmsHome.leaderboardRewards?.highlightOnHome !== false && (
        <section aria-label="All-India Leaderboard and Wallet Rewards" className="rp-section-reveal">
          <LeaderboardCard
            limit={5}
            onOpenLeaderboard={(tab) => openAction(tab)}
            initialPeriod={cmsHome.leaderboardRewards?.activePeriod || 'daily'}
          />
        </section>
      )}

      {/* 6. Explore All Services */}
      <section aria-label="Explore All Services" className="rp-section-reveal">
        <div className="flex items-center gap-2 mb-3">
          <span className="w-7 h-7 rounded-lg bg-sky-50 dark:bg-sky-950/50 border border-sky-200/80 dark:border-sky-800/50 flex items-center justify-center">
            <TrendingUp className="w-4 h-4 text-[#1D6FB8] dark:text-[#38BDF8]" aria-hidden="true" />
          </span>
          <h2 className="text-[16px] sm:text-[17px] font-extrabold text-[#102A43] dark:text-[#F8FAFC]">
            Explore All Services
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {serviceColumns.map((col) => {
            const Icon = col.icon;
            return (
              <div
                key={col.title}
                className="rp-card-lift bg-white dark:bg-[#141822] border border-[#DFE3E8] dark:border-[#252B3B] rounded-2xl p-4 sm:p-5"
              >
                <div className="flex items-center gap-2.5 pb-3 border-b border-[#ECEFF4] dark:border-[#232938]">
                  <span className={`w-7 h-7 rounded-lg flex items-center justify-center ${col.iconClass}`}>
                    <Icon className="w-4 h-4" aria-hidden="true" />
                  </span>
                  <h3 className="text-[14px] font-extrabold text-[#102A43] dark:text-[#F8FAFC]">
                    {col.title}
                  </h3>
                </div>

                <div className="mt-2 divide-y divide-[#F1F5F9] dark:divide-[#1E2433]">
                  {col.items.map((item) => (
                    <button
                      key={item.label}
                      type="button"
                      onClick={item.onClick}
                      className="w-full py-2.5 flex items-center justify-between gap-2 text-[13px] font-medium text-[#334155] dark:text-slate-300 hover:text-[#C24E0A] dark:hover:text-[#FB923C] transition cursor-pointer text-left"
                    >
                      <span className="flex items-center gap-2 min-w-0">
                        <span className="truncate">{item.label}</span>
                        {item.badge && (
                          <span className={`shrink-0 px-1.5 py-0.5 rounded text-[10px] font-bold tracking-wide ${getLightCardBadgeClass(item.badge)}`}>
                            {item.badge}
                          </span>
                        )}
                      </span>
                      <ChevronRight className="w-4 h-4 text-slate-400 shrink-0" aria-hidden="true" />
                    </button>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      </section>
      {/* 7. Compact NTPC Exam-Window Strip & Telegram Community Card below services */}
      <NtpcHomeStrip
        onNavigate={(route) => {
          const [tab, search] = String(route || '').split('?');
          openAction(tab, { search: search ? `?${search}` : undefined, examId: tab === 'mock-tests' ? 'ntpc' : undefined });
        }}
      />

      <TelegramCta
        placement="home-hero"
        title="Daily quiz, GK capsule & exam alerts on Telegram"
        subtitle="Join @RailwayPrep_Official free — a daily practice reminder, no spam."
      />
    </div>
  );
}
