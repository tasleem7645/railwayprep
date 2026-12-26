import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Clock,
  Crown,
  FileCheck2,
  FileText,
  FlaskConical,
  Keyboard,
  Layers,
  Lock,
  MapPin,
  Play,
  RotateCcw,
  SlidersHorizontal,
  Target,
  Wallet,
  XCircle,
  Zap,
} from 'lucide-react';
import { TEST_COUNT_LABEL, PYQ_COUNT_LABEL } from '../constants';
import { FEATURED_HOME_TESTS } from '../data/featuredHomeTests';
import {
  EXAM_BOARDS,
  EXAM_CATALOG,
  loadExamPreferences,
  prefIdToHomeCardId,
  saveExamPreferences,
} from '../utils/examPreferences';
import {
  createLiveTestPayload,
  formatCountdown,
  getLiveAttemptLocal,
  getLiveTestSchedule,
} from '../utils/liveTestSchedule';
import { useLiveCatalog } from './useLiveCatalog';
import { useLiveRegistration } from './useLiveRegistration';
import { fetchActiveHomepageCms } from '../utils/cmsBridge';
import LeaderboardCard from './LeaderboardCard';
import { DEFAULT_LEADERBOARD_REWARDS_CONFIG } from '../utils/leaderboardRewardsConfig';
import { NtpcHomeStrip } from './NtpcExamWindow';
import ExamEmblem from './ExamEmblem';

// Interactive Mini Live CBT Preview (works 100% client-side, zero login needed)
// Paired with our bullet-train CBT visual header (slide-cbt-simulator.webp, 31KB preloaded)
const MINI_CBT_QUESTION = {
  exam: 'RRB ALP CBT-1 · Sample',
  marks: '+1 / -0.33',
  en: {
    q: 'A train 180 m long crosses a signal pole in 12 seconds. Find its speed in km/h?',
    options: ['48 km/h', '54 km/h', '60 km/h', '64 km/h'],
    explanation: 'Speed = 180 ÷ 12 = 15 m/s. Convert to km/h: 15 × (18/5) = 54 km/h.',
  },
  hi: {
    q: '180 मीटर लंबी एक ट्रेन एक सिग्नल खंभे को 12 सेकंड में पार करती है। इसकी गति km/h में क्या है?',
    options: ['48 km/h', '54 km/h', '60 km/h', '64 km/h'],
    explanation: 'गति = 180 ÷ 12 = 15 m/s। km/h में बदलें: 15 × (18/5) = 54 km/h।',
  },
  answerIndex: 1,
};

const EXAM_FILTER_TABS = [
  { id: 'all', label: 'All Exams' },
  { id: 'alp-tech', label: 'ALP & Tech' },
  { id: 'ntpc-sm', label: 'NTPC & SM' },
  { id: 'groupd-rpf', label: 'Group D & RPF' },
  { id: 'ssc', label: 'SSC Corner' },
];

// Verified exam tracks & vacancies (source: src/data/officialUpdates.js & aeoAnswerData.js)
const EXAM_VACANCY_CARDS = [
  {
    id: 'alp',
    group: 'alp-tech',
    cen: 'CEN 01/2026',
    title: 'RRB ALP (Loco Pilot)',
    vacancy: '14,627 Posts',
    meritPill: '70% CBT-2 Part A + 30% CBAT',
    meta: '582 Mocks · 15 Trades · CBAT',
    goal: 'RRB ALP (Loco Pilot 2025–26)',
    mockTab: 'mock-tests',
    mockSearch: '?exam=alp',
    syllabusTab: 'guides/rrb-alp-syllabus-medical-cbat',
  },
  {
    id: 'technician',
    group: 'alp-tech',
    cen: 'CEN 02/2024',
    title: 'RRB Technician I / III',
    vacancy: 'Grade I & III',
    meritPill: 'Single CBT · No Typing',
    meta: '164 Mocks · Official Shifts',
    goal: 'RRB Technician Grade III (CEN 02/2024)',
    mockTab: 'mock-tests',
    mockSearch: '?exam=tech3',
    syllabusTab: 'guides/rrb-technician-je-exam-guide',
  },
  {
    id: 'ntpc-grad',
    group: 'ntpc-sm',
    cen: 'CEN 06/2025',
    title: 'NTPC Graduate & SM',
    vacancy: 'Graduate Posts',
    meritPill: 'CBT-1 + CBT-2 (+ CBAT for SM)',
    meta: '459 Mocks · Official Shifts',
    goal: 'RRB NTPC Graduate & UG (CEN 06/2024)',
    mockTab: 'mock-tests',
    mockSearch: '?exam=ntpc-grad',
    syllabusTab: 'guides/rrb-ntpc-ug-graduate-exam-guide',
  },
  {
    id: 'ntpc-ug',
    group: 'ntpc-sm',
    cen: 'CEN 06/2024',
    title: 'NTPC UG (12th Level)',
    vacancy: '12th Pass Posts',
    meritPill: 'CBT-1 + CBT-2 · Typing / Non-Typing',
    meta: '620 Mocks · Official Shifts',
    goal: 'RRB NTPC Graduate & UG (CEN 06/2024)',
    mockTab: 'mock-tests',
    mockSearch: '?exam=ntpc-ug',
    syllabusTab: 'guides/rrb-ntpc-ug-graduate-exam-guide',
  },
  {
    id: 'je',
    group: 'alp-tech',
    cen: 'CEN 04/2026',
    title: 'RRB JE & DMS',
    vacancy: 'Junior Engineer',
    meritPill: 'CBT-1 + CBT-2 Technical',
    meta: '274 Mocks · Civil/EE/ME',
    goal: 'RRB JE & DMS (CEN 04/2026)',
    mockTab: 'mock-tests',
    mockSearch: '?exam=je',
    syllabusTab: 'guides/rrb-technician-je-exam-guide',
  },
  {
    id: 'groupd',
    group: 'groupd-rpf',
    cen: 'CEN 09/2025',
    title: 'RRB Group D (Level-1)',
    vacancy: '22,195 Posts',
    meritPill: 'Single CBT + PET · No Typing',
    meta: '830 Mocks · Full & Sectional',
    goal: 'RRB Group D (Level-1)',
    mockTab: 'mock-tests',
    mockSearch: '?exam=groupd',
    syllabusTab: 'guides/rrb-group-d-level1-rpf-guide',
  },
  {
    id: 'rpf',
    group: 'groupd-rpf',
    cen: 'RPF Cycle',
    title: 'RPF SI & Constable',
    vacancy: 'SI & Constable',
    meritPill: 'CBT + PET / PMT',
    meta: '366 Mocks · Official Shifts',
    goal: 'RPF SI & Constable',
    mockTab: 'mock-tests',
    mockSearch: '?exam=rpf',
    syllabusTab: 'guides/rrb-group-d-level1-rpf-guide',
  },
  {
    id: 'ssc-gd',
    group: 'ssc',
    cen: 'SSC Corner',
    title: 'SSC GD Constable',
    vacancy: '102 Shifts',
    meritPill: 'CBT + PET/PST · Bilingual',
    meta: '965 Mocks · Official PYQs',
    mockTab: 'ssc-gd',
    syllabusTab: 'tools/ssc-gd-answer-key-calculator',
    syllabusLabel: 'Answer Key',
  },
  {
    id: 'ssc-cgl',
    group: 'ssc',
    cen: 'SSC Corner',
    title: 'SSC CGL Tier-I & II',
    vacancy: 'Tier-I & II',
    meritPill: 'CBT + DEST Typing',
    meta: '658 Mocks · Official Shifts',
    mockTab: 'ssc-cgl-tier-1',
    syllabusTab: 'tools/ssc-cgl-dest-typing-test',
    syllabusLabel: 'DEST Tool',
  },
  {
    id: 'ssc-chsl',
    group: 'ssc',
    cen: 'SSC Corner',
    title: 'SSC CHSL (12th)',
    vacancy: 'Tier-I & II',
    meritPill: 'CBT + Typing / Skill Test',
    meta: '1,261 Mocks · Official Shifts',
    mockTab: 'ssc-chsl',
    syllabusTab: 'tools/ssc-chsl-typing-test',
    syllabusLabel: 'Typing Tool',
  },
  {
    id: 'ssc-mts',
    group: 'ssc',
    cen: 'SSC Corner',
    title: 'SSC MTS & Havaldar',
    vacancy: '36 Shifts',
    meritPill: 'Session-1 Qualifying + S-2 Merit',
    meta: '409 Mocks · Official PYQs',
    mockTab: 'ssc-mts',
    syllabusTab: 'tools/ssc-mts-answer-key-calculator',
    syllabusLabel: 'Answer Key',
  },
];

// All 12 real Study Guide routes from src/utils/seoConfig.js
const GUIDE_CATEGORIES = [
  { id: 'all', label: 'All Guides' },
  { id: 'syllabus', label: 'Exam Syllabus' },
  { id: 'science', label: 'NCERT Science' },
  { id: 'tricks', label: 'Maths & Reasoning Tricks' },
  { id: 'cutoffs', label: 'Cutoffs & Static GK' },
];

const STUDY_GUIDES = [
  { cat: 'syllabus', route: 'guides/rrb-alp-syllabus-medical-cbat', tag: 'ALP', title: 'RRB ALP 2026 Syllabus, A-1 Medical & CBAT Guide' },
  { cat: 'syllabus', route: 'guides/rrb-ntpc-ug-graduate-exam-guide', tag: 'NTPC', title: 'RRB NTPC UG & Graduate Exam Pattern Guide' },
  { cat: 'syllabus', route: 'guides/rrb-group-d-level1-rpf-guide', tag: 'Group D', title: 'RRB Group D Level-1 & RPF Complete Guide' },
  { cat: 'syllabus', route: 'guides/rrb-technician-je-exam-guide', tag: 'Tech/JE', title: 'RRB Technician Grade I/III & JE Exam Guide' },
  { cat: 'science', route: 'guides/physics-chemistry-railway-formulas', tag: 'Physics/Chem', title: 'Physics & Chemistry Bilingual Formula Handbook' },
  { cat: 'science', route: 'guides/ncert-class-9-10-science-blueprint', tag: 'NCERT', title: 'NCERT Class 9 & 10 Complete 26-Chapter Blueprint' },
  { cat: 'science', route: 'guides/biology-human-body-vitamins-railway-guide', tag: 'Biology', title: 'Biology, Human Body & Vitamins Revision Guide' },
  { cat: 'tricks', route: 'guides/maths-reasoning-railway-formulas', tag: 'Formulas', title: 'Maths & Reasoning High-Yield Formula Sheet' },
  { cat: 'tricks', route: 'guides/maths-mastery-ch1-ch4-shortcuts', tag: 'Shortcuts', title: 'Maths Mastery (Ch 1–4): Divisibility, % & SI-CI Tricks' },
  { cat: 'tricks', route: 'guides/reasoning-tricks-syllogism-coding-series-guide', tag: 'Reasoning', title: 'Reasoning Tricks: Syllogism, Coding & Series' },
  { cat: 'cutoffs', route: 'guides/21-rrb-zones-expected-cutoff-guide', tag: '21 Zones', title: 'All 21 RRB Zones Expected Cutoff Benchmark Guide' },
  { cat: 'cutoffs', route: 'guides/static-gk-railway-100-facts', tag: 'Static GK', title: 'Static GK & Indian Railways 100 High-Yield Facts' },
];

const QUICK_ZONES = [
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
];

export default function HomeExactA({
  onSelectGoal,
  examPreferences = [],
  railwayTests = [],
  savedSession = null,
  savedSessions = [],
  loadingTestId = null,
  isPaidPro = false,
  onStartMock,
  onNavigateTab,
  onResumeTest,
  onOpenPassPro,
  user = null,
  onOpenAuth,
  onNavigate,
  onOpenSearch = null,
}) {
  const [quickAnswerUrl, setQuickAnswerUrl] = useState('');
  const [examFilter, setExamFilter] = useState('all');
  const [guideFilter, setGuideFilter] = useState('all');
  const [showPrefEditor, setShowPrefEditor] = useState(false);
  const [prefBoardTab, setPrefBoardTab] = useState('Railway (RRB)');
  const [localPrefs, setLocalPrefs] = useState(() =>
    examPreferences?.length ? examPreferences : loadExamPreferences()
  );
  const [miniLang, setMiniLang] = useState('en');
  const [miniChoice, setMiniChoice] = useState(null);
  const [miniSec, setMiniSec] = useState(4462); // 01:14:22
  const [nowMs, setNowMs] = useState(() => Date.now());
  const [cmsHome, setCmsHome] = useState({
    announcement: '',
    leaderboardRewards: DEFAULT_LEADERBOARD_REWARDS_CONFIG,
  });

  useEffect(() => {
    if (Array.isArray(examPreferences) && examPreferences.length) {
      setLocalPrefs(examPreferences);
    }
  }, [examPreferences]);

  useEffect(() => {
    const id = window.setInterval(() => setMiniSec((s) => (s > 0 ? s - 1 : 4462)), 1000);
    return () => window.clearInterval(id);
  }, []);

  useEffect(() => {
    const id = window.setInterval(() => setNowMs(Date.now()), 1000);
    return () => window.clearInterval(id);
  }, []);

  useEffect(() => {
    let alive = true;
    const load = () => {
      import('../lib/supabaseClient')
        .then(({ supabase }) => fetchActiveHomepageCms(supabase))
        .then((res) => {
          if (!alive || !res) return;
          setCmsHome((prev) => ({
            announcement: res.announcement || '',
            leaderboardRewards: res.leaderboardRewards || prev.leaderboardRewards,
          }));
        })
        .catch(() => {});
    };
    const t = window.setTimeout(load, 1800);
    return () => {
      alive = false;
      window.clearTimeout(t);
    };
  }, []);

  const toggleExamPref = (id) => {
    setLocalPrefs((prev) => {
      const next = prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id];
      saveExamPreferences(next);
      return next;
    });
  };

  const pinnedCardIds = useMemo(
    () => new Set(localPrefs.map((p) => prefIdToHomeCardId(p) || p)),
    [localPrefs]
  );

  const liveCatalog = useLiveCatalog(railwayTests);
  const schedule = useMemo(
    () => getLiveTestSchedule(nowMs, liveCatalog.tests),
    [nowMs, liveCatalog.tests]
  );
  const todaySlot = schedule?.today || null;
  const liveReg = useLiveRegistration({
    user,
    slotKey: todaySlot?.slotKey || null,
  });

  const openAction = (tab, { search, hubMode, examId } = {}) => {
    if (onNavigate) {
      onNavigate({ tab, search, hubMode, examId });
    } else if (onNavigateTab) {
      onNavigateTab(tab, search || '');
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleQuickAnswerKeySubmit = (e) => {
    e.preventDefault();
    const trimmed = quickAnswerUrl.trim();
    if (trimmed) {
      try { sessionStorage.setItem('rp_prefill_answer_key_url', trimmed); } catch {}
    }
    openAction('tools/rrb-answer-key-calculator');
  };

  const todayLiveAttempt = todaySlot?.slotKey ? getLiveAttemptLocal(todaySlot.slotKey) : null;
  const liveCountdownText =
    todaySlot?.state === 'live'
      ? formatCountdown(todaySlot.msRemaining || 0)
      : todaySlot?.state === 'upcoming'
        ? formatCountdown(todaySlot.msUntilStart || 0)
        : '09:00 AM';
  const liveCountdownCaption =
    todaySlot?.state === 'live'
      ? 'ENDS IN'
      : todaySlot?.state === 'upcoming'
        ? 'STARTS IN'
        : 'DAILY IST';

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
      if (!user && onOpenAuth) {
        onOpenAuth('Sign in free to join today’s All-India Live Contest and claim your AIR rank.');
        return;
      }
      onStartMock?.(createLiveTestPayload(todaySlot, todaySlot.baseTest));
      return;
    }
    if (todaySlot.state === 'upcoming') {
      if (!user && onOpenAuth) {
        onOpenAuth('Sign in free to reserve your seat for today’s All-India Live Test.');
        return;
      }
      liveReg.toggleRegistration();
      return;
    }
    openAction('live-tests');
  };

  const formatMiniTimer = (sec) => {
    const h = String(Math.floor(sec / 3600)).padStart(2, '0');
    const m = String(Math.floor((sec % 3600) / 60)).padStart(2, '0');
    const s = String(sec % 60).padStart(2, '0');
    return `${h}:${m}:${s}`;
  };

  const filteredExams = useMemo(() => {
    const base =
      examFilter === 'all'
        ? EXAM_VACANCY_CARDS.slice(0, 7) // Railway-first (7 RRB cards) on All Exams
        : EXAM_VACANCY_CARDS.filter((e) => e.group === examFilter);
    // Float student's pinned target exams first cleanly
    return [...base].sort((a, b) => (pinnedCardIds.has(b.id) ? 1 : 0) - (pinnedCardIds.has(a.id) ? 1 : 0));
  }, [examFilter, pinnedCardIds]);

  const popularTests = useMemo(() => {
    const wanted = localPrefs.map((p) => (prefIdToHomeCardId(p) || p).toLowerCase());
    const score = (t) => {
      const hay = `${t.id || ''} ${t.exam || ''} ${t.title || ''}`.toLowerCase();
      for (const w of wanted) {
        const tok = w.replace(/-/g, ' ');
        if (hay.includes(w) || hay.includes(tok)) return 0;
        if (w.startsWith('ntpc') && hay.includes('ntpc')) return 0;
        if (w === 'groupd' && hay.includes('group d')) return 0;
      }
      return 1;
    };
    return [...FEATURED_HOME_TESTS].sort((a, b) => score(a) - score(b)).slice(0, 4);
  }, [localPrefs]);

  const filteredGuides = useMemo(() => {
    if (guideFilter === 'all') return STUDY_GUIDES;
    return STUDY_GUIDES.filter((g) => g.cat === guideFilter);
  }, [guideFilter]);

  const activeSaved = savedSessions?.[0] || savedSession || null;
  const activeMini = MINI_CBT_QUESTION[miniLang];
  const isMiniCorrect = miniChoice === MINI_CBT_QUESTION.answerIndex;

  return (
    <div className="max-w-7xl mx-auto px-3 sm:px-5 lg:px-8 py-5 sm:py-7 space-y-7 sm:space-y-9">
      {cmsHome.announcement ? (
        <div
          role="status"
          className="rounded-xl bg-[#EFF6FF] dark:bg-[#172554]/50 border border-[#BFDBFE] dark:border-[#2563EB]/40 px-4 py-2.5 flex items-center gap-2.5 text-xs sm:text-[13px] font-semibold text-[#0F172A] dark:text-[#FAFAFA]"
        >
          <span className="px-2 py-0.5 rounded-full bg-[#2563EB] text-white text-[10px] font-bold uppercase tracking-wider shrink-0">
            Notice
          </span>
          <span className="flex-1 min-w-0">{cmsHome.announcement}</span>
        </div>
      ) : null}

      {/* 1. Split Hero: Railway-first positioning + Hybrid Bullet-Train/Interactive Mini Live CBT Card */}
      <section
        aria-label="RailwayPrep PRO Hero and Interactive CBT Preview"
        className="rp-hero-stage rounded-2xl border border-[#E2E8F0] dark:border-[#27272A] p-5 sm:p-7 lg:p-9"
      >
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-9 items-center">
          {/* Left Column */}
          <div className="lg:col-span-7 space-y-4">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-[11.5px] font-semibold bg-[#EFF6FF] dark:bg-[#2563EB]/15 text-[#1D4ED8] dark:text-[#60A5FA] border border-[#BFDBFE] dark:border-[#2563EB]/35">
                <span className="w-1.5 h-1.5 rounded-full bg-[#10B981]" aria-hidden="true" />
                Updated for CEN 2026 &amp; SSC Cycles
              </span>
              {localPrefs.length > 0 && (
                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-semibold bg-[#ECFDF5] dark:bg-[#10B981]/15 text-[#047857] dark:text-[#34D399] border border-[#A7F3D0] dark:border-[#10B981]/30">
                  <Target className="w-3 h-3 shrink-0" aria-hidden="true" />
                  {localPrefs.length} Target Exam{localPrefs.length > 1 ? 's' : ''} Pinned
                </span>
              )}
            </div>

            <h1 className="text-[27px] sm:text-[36px] lg:text-[41px] font-bold leading-[1.12] tracking-tight text-[#0F172A] dark:text-[#FAFAFA]">
              Crack Railway &amp; SSC CBT Exams with{' '}
              <span className="text-[#2563EB] dark:text-[#60A5FA]">TCS iON Precision</span>
            </h1>

            <p className="text-[14.5px] sm:text-[15.5px] leading-relaxed text-[#475569] dark:text-[#A1A1AA] max-w-xl">
              {TEST_COUNT_LABEL} bilingual CBT mock tests, {PYQ_COUNT_LABEL} solved PYQs with SRS mistake revision, Digialm shift-rank predictor &amp; 26 NCERT Class 9–10 visual science labs.
            </p>

            <div className="pt-1 flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center gap-2.5">
              <button
                type="button"
                onClick={() => openAction('mock-tests')}
                className="min-h-[46px] px-5 rounded-xl bg-[#F59E0B] hover:bg-[#D97706] text-[#0F172A] text-[14px] font-bold inline-flex items-center justify-center gap-2 shadow-sm hover:shadow-md transition-all duration-200 hover:-translate-y-0.5 cursor-pointer"
              >
                <Play className="w-4 h-4 fill-current" aria-hidden="true" />
                <span>Start Free Shift-1 Mock</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => openAction('tools/rrb-answer-key-calculator')}
                className="min-h-[46px] px-5 rounded-xl bg-white dark:bg-[#18181B] border border-[#E2E8F0] dark:border-[#27272A] hover:border-[#2563EB] text-[#0F172A] dark:text-[#FAFAFA] text-[14px] font-semibold inline-flex items-center justify-center gap-2 shadow-xs transition-all duration-200 hover:-translate-y-0.5 cursor-pointer"
              >
                <FileCheck2 className="w-4 h-4 text-[#2563EB] dark:text-[#60A5FA]" aria-hidden="true" />
                <span>Check Answer Key &amp; Rank</span>
              </button>
            </div>

            <div className="pt-1 flex flex-col sm:flex-row sm:items-center gap-3">
              {onOpenSearch && (
                <button
                  type="button"
                  onClick={onOpenSearch}
                  aria-label="Search exams, mock tests, PYQs and tools"
                  className="w-full sm:w-[310px] h-10 px-3.5 rounded-xl bg-white/95 dark:bg-[#09090B]/85 border border-[#E2E8F0] dark:border-[#27272A] hover:border-[#2563EB]/60 flex items-center gap-2 text-left text-[12.5px] text-[#64748B] dark:text-[#A1A1AA] cursor-pointer transition-colors"
                >
                  <svg className="w-3.5 h-3.5 text-[#2563EB] shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/></svg>
                  <span className="truncate">Search ALP, NTPC, Group D, SSC CGL…</span>
                </button>
              )}
              <span className="inline-flex items-center gap-1.5 text-[12px] font-medium text-[#047857] dark:text-[#34D399]">
                <CheckCircle2 className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                Bilingual EN/हिं · Free Shift-1 with signup
              </span>
            </div>
          </div>

          {/* Right Column: Hybrid Bullet-Train Visual Header + Working Mini Live CBT Question */}
          <div className="lg:col-span-5">
            <div className="rounded-2xl bg-white dark:bg-[#09090B] border border-[#E2E8F0] dark:border-[#27272A] shadow-md overflow-hidden">
              {/* Bullet-train showcase strip (reuses 31KB preloaded WebP — zero extra bytes!) */}
              <div className="relative h-[68px] bg-[#0B0F19] overflow-hidden rp-keep-dark">
                <img
                  src="/images/slide-cbt-simulator.webp"
                  width="460"
                  height="68"
                  fetchPriority="high"
                  decoding="async"
                  alt="RailwayPrep bilingual CBT exam simulator"
                  className="w-full h-full object-cover object-center opacity-70"
                />
                <div className="absolute inset-0 bg-gradient-to-r from-[#09090B]/90 via-[#09090B]/55 to-[#09090B]/85 flex items-center justify-between px-4 gap-2 text-white">
                  <div className="flex items-center gap-2 min-w-0">
                    <span className="w-2 h-2 rounded-full bg-[#10B981] shrink-0" aria-hidden="true" />
                    <span className="text-[11.5px] font-bold tracking-wide truncate">
                      {MINI_CBT_QUESTION.exam}
                    </span>
                  </div>
                  <span className="px-2 py-0.5 rounded-md bg-black/55 border border-white/15 text-[10.5px] font-bold tabular-nums inline-flex items-center gap-1 shrink-0 backdrop-blur-xs">
                    <Clock className="w-3 h-3 text-[#60A5FA]" aria-hidden="true" />
                    {formatMiniTimer(miniSec)}
                  </span>
                </div>
              </div>

              <div className="p-4 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5">
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-[#ECFDF5] dark:bg-[#10B981]/15 text-[#047857] dark:text-[#34D399] border border-[#A7F3D0] dark:border-[#10B981]/30">
                      Try 1 Q · No Login
                    </span>
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-[#F1F5F9] dark:bg-[#27272A] text-[#334155] dark:text-[#D4D4D8] tabular-nums">
                      {MINI_CBT_QUESTION.marks}
                    </span>
                  </div>
                  <div className="inline-flex rounded-lg border border-[#E2E8F0] dark:border-[#27272A] p-0.5 bg-[#F8FAFC] dark:bg-[#18181B]">
                    {[
                      ['en', 'EN'],
                      ['hi', 'हिं'],
                    ].map(([code, label]) => (
                      <button
                        key={code}
                        type="button"
                        onClick={() => setMiniLang(code)}
                        className={`px-2 py-0.5 rounded-md text-[11px] font-semibold cursor-pointer transition-colors ${
                          miniLang === code
                            ? 'bg-[#2563EB] text-white rp-keep-white'
                            : 'text-[#475569] dark:text-[#A1A1AA]'
                        }`}
                      >
                        {label}
                      </button>
                    ))}
                  </div>
                </div>

                <p className="text-[13.5px] font-semibold text-[#0F172A] dark:text-[#FAFAFA] leading-snug">
                  {activeMini.q}
                </p>

                <div className="grid grid-cols-2 gap-2">
                  {activeMini.options.map((opt, idx) => {
                    const selected = miniChoice === idx;
                    const correct = idx === MINI_CBT_QUESTION.answerIndex;
                    let cls =
                      'bg-[#F8FAFC] dark:bg-[#18181B] border-[#E2E8F0] dark:border-[#27272A] text-[#0F172A] dark:text-[#FAFAFA] hover:border-[#2563EB]';
                    if (miniChoice !== null) {
                      if (correct) {
                        cls = 'bg-[#ECFDF5] dark:bg-[#10B981]/20 border-[#10B981] text-[#065F46] dark:text-[#6EE7B7] font-bold';
                      } else if (selected && !correct) {
                        cls = 'bg-red-50 dark:bg-red-950/40 border-red-500 text-red-700 dark:text-red-300 font-bold';
                      }
                    }
                    return (
                      <button
                        key={opt}
                        type="button"
                        onClick={() => setMiniChoice(idx)}
                        className={`min-h-[38px] px-2.5 py-1.5 rounded-xl border text-left text-[12.5px] font-medium tabular-nums cursor-pointer transition-all flex items-center gap-2 ${cls}`}
                      >
                        <span className="w-5 h-5 rounded-md bg-white dark:bg-[#27272A] border border-[#CBD5E1] dark:border-[#3F3F46] text-[10.5px] font-bold text-[#334155] dark:text-[#D4D4D8] flex items-center justify-center shrink-0">
                          {String.fromCharCode(65 + idx)}
                        </span>
                        <span className="truncate">{opt}</span>
                      </button>
                    );
                  })}
                </div>

                {miniChoice !== null ? (
                  <div
                    className={`rounded-xl p-2.5 border text-[12px] leading-snug flex items-start justify-between gap-2 ${
                      isMiniCorrect
                        ? 'bg-[#ECFDF5] dark:bg-[#10B981]/10 border-[#A7F3D0] dark:border-[#10B981]/30 text-[#065F46] dark:text-[#6EE7B7]'
                        : 'bg-red-50 dark:bg-red-950/30 border-red-200 dark:border-red-900/50 text-red-800 dark:text-red-200'
                    }`}
                  >
                    <div className="flex items-start gap-1.5 min-w-0">
                      {isMiniCorrect ? (
                        <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
                      ) : (
                        <XCircle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
                      )}
                      <span>
                        <strong>{isMiniCorrect ? 'Correct (+1)' : 'Wrong (-0.33)'}:</strong>{' '}
                        {activeMini.explanation}
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => setMiniChoice(null)}
                      aria-label="Reset sample question"
                      className="p-1 rounded hover:bg-black/5 cursor-pointer shrink-0"
                    >
                      <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                    </button>
                  </div>
                ) : (
                  <p className="text-[11.5px] text-[#64748B] dark:text-[#A1A1AA]">
                    Tap any option to test instant scoring &amp; bilingual solution preview.
                  </p>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. High-Intent Above-the-Fold Row: Live Contest + Digialm Quick URL Checker (from live main!) */}
      <section aria-label="Live Contest and Instant Answer Key Checker" className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        {/* Left: Today's All-India Live Contest */}
        <div className="lg:col-span-6 rp-live-stage rounded-2xl border border-[#BFDBFE] dark:border-[#2563EB]/35 p-4 sm:p-5 flex flex-col justify-between gap-3">
          <div className="flex items-start justify-between gap-3">
            <div className="space-y-1 min-w-0">
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-[10px] font-bold bg-[#EFF6FF] dark:bg-[#2563EB]/20 text-[#1D4ED8] dark:text-[#60A5FA] border border-[#BFDBFE] dark:border-[#2563EB]/40">
                  <span className={`w-1.5 h-1.5 rounded-full ${todaySlot?.state === 'live' ? 'bg-red-500 animate-pulse' : 'bg-[#2563EB]'}`} aria-hidden="true" />
                  {todaySlot?.state === 'live' ? 'LIVE NOW' : todaySlot?.state === 'upcoming' ? 'UPCOMING LIVE' : 'DAILY LIVE CBT'}
                </span>
                {cmsHome.leaderboardRewards?.active && (
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-[#ECFDF5] dark:bg-[#10B981]/15 text-[#047857] dark:text-[#34D399] border border-[#A7F3D0] dark:border-[#10B981]/30">
                    <Wallet className="w-3 h-3" aria-hidden="true" />
                    {cmsHome.leaderboardRewards.homeBadgeText}
                  </span>
                )}
              </div>
              <h2 className="text-[16.5px] font-bold text-[#0F172A] dark:text-[#FAFAFA] tracking-tight">
                Today&apos;s All-India Mixed Live Contest
              </h2>
              <p className="text-[12.5px] text-[#475569] dark:text-[#A1A1AA] leading-snug">
                {todaySlot?.baseTest
                  ? `${todaySlot.label} · ${todaySlot.baseTest.totalQuestions} Qs · Mixed Multi-Shift · 9 PM Unlock`
                  : 'RRB NTPC, ALP & Group D Daily CBT · 9 PM Scorecard & Certificates'}
              </p>
            </div>
            <div className="text-right shrink-0">
              <div className="text-[20px] font-bold tabular-nums text-[#2563EB] dark:text-[#60A5FA] leading-none">
                {liveCountdownText}
              </div>
              <div className="text-[10px] font-bold uppercase tracking-wider text-[#64748B] dark:text-[#A1A1AA] mt-1">
                {liveCountdownCaption}
              </div>
            </div>
          </div>

          <div className="pt-2 border-t border-[#E2E8F0]/80 dark:border-[#27272A] flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-3 text-[12px] font-semibold">
              <button type="button" onClick={() => openAction('live-tests')} className="text-[#2563EB] dark:text-[#60A5FA] hover:underline cursor-pointer">
                Live Schedule →
              </button>
              <button type="button" onClick={() => openAction('leaderboard')} className="text-[#047857] dark:text-[#34D399] hover:underline cursor-pointer">
                Prizes &amp; Ranks →
              </button>
            </div>
            <button
              type="button"
              onClick={handleLivePrimaryAction}
              disabled={Boolean(todaySlot?.baseTest && loadingTestId === todaySlot.baseTest.id) || liveReg.busy}
              className="min-h-[38px] px-3.5 rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] text-white rp-keep-white text-[12.5px] font-semibold inline-flex items-center gap-1.5 cursor-pointer transition-colors whitespace-nowrap"
            >
              {todaySlot?.state === 'live' ? (
                todayLiveAttempt ? 'Sealed · 9 PM Unlock' : user ? 'Start Live Now →' : (
                  <><Lock className="w-3.5 h-3.5" aria-hidden="true" /><span>Login &amp; Join Live</span></>
                )
              ) : todaySlot?.state === 'upcoming' ? (
                liveReg.registered ? 'Registered ✓' : 'Register Free'
              ) : 'Open Live Hub →'}
            </button>
          </div>
        </div>

        {/* Right: Quick Digialm Answer Key URL Checker */}
        <div className="lg:col-span-6 rounded-2xl bg-white dark:bg-[#18181B] border border-[#E2E8F0] dark:border-[#27272A] shadow-sm p-4 sm:p-5 flex flex-col justify-between gap-3">
          <div className="space-y-1">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="inline-flex items-center gap-2 text-[15.5px] font-bold text-[#0F172A] dark:text-[#FAFAFA]">
                <FileCheck2 className="w-4 h-4 text-[#2563EB] dark:text-[#60A5FA]" aria-hidden="true" />
                Digialm Answer Key URL Checker
              </h2>
              <span className="px-2 py-0.5 rounded-full text-[10px] font-bold uppercase bg-[#ECFDF5] dark:bg-[#10B981]/15 text-[#047857] dark:text-[#34D399] border border-[#A7F3D0] dark:border-[#10B981]/30 whitespace-nowrap">
                Instant · Free
              </span>
            </div>
            <p className="text-[12.5px] text-[#475569] dark:text-[#A1A1AA]">
              Paste any RRB or SSC Digialm response sheet URL for raw marks, TCS-normalized score &amp; live shift rank.
            </p>
          </div>
          <form onSubmit={handleQuickAnswerKeySubmit} className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
            <input
              type="url"
              value={quickAnswerUrl}
              onChange={(e) => setQuickAnswerUrl(e.target.value)}
              placeholder="https://rrb.digialm.com/per/..."
              aria-label="Paste RRB Digialm response sheet URL"
              className="flex-1 min-w-0 h-10 px-3 rounded-xl border border-[#E2E8F0] dark:border-[#27272A] bg-[#F8FAFC] dark:bg-[#09090B] text-[12.5px] text-[#0F172A] dark:text-[#FAFAFA] placeholder:text-[#64748B] focus:outline-none focus:ring-2 focus:ring-[#2563EB]/30"
            />
            <button
              type="submit"
              className="h-10 px-4 rounded-xl bg-[#0F172A] dark:bg-[#2563EB] hover:bg-[#1E293B] dark:hover:bg-[#1D4ED8] text-white rp-keep-white text-[12.5px] font-semibold whitespace-nowrap cursor-pointer transition-colors shrink-0"
            >
              Check Rank Free →
            </button>
          </form>
        </div>
      </section>

      {/* 3. KPI Trust Strip */}
      <section aria-label="Platform key metrics" className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        {[
          {
            icon: Layers,
            value: TEST_COUNT_LABEL,
            label: 'Bilingual Mocks',
            sub: 'RRB & SSC CBT pattern',
            tone: 'bg-[#EFF6FF] dark:bg-[#2563EB]/15 text-[#2563EB] dark:text-[#60A5FA] border-[#BFDBFE] dark:border-[#2563EB]/30',
          },
          {
            icon: BookOpen,
            value: PYQ_COUNT_LABEL,
            label: 'Solved PYQs',
            sub: 'Shift-wise + SRS review',
            tone: 'bg-[#ECFDF5] dark:bg-[#10B981]/15 text-[#047857] dark:text-[#34D399] border-[#A7F3D0] dark:border-[#10B981]/30',
          },
          {
            icon: FlaskConical,
            value: '26 Labs',
            label: 'NCERT Science Visuals',
            sub: 'Class 9–10 interactive',
            tone: 'bg-[#F1F5F9] dark:bg-[#27272A] text-[#0F172A] dark:text-[#FAFAFA] border-[#CBD5E1] dark:border-[#3F3F46]',
          },
          {
            icon: Crown,
            value: '₹49 / 18M',
            label: 'Pass Pro Offer',
            sub: '₹99 base · ₹40 Wallet + ₹10 gift',
            tone: 'bg-[#FFFBEB] dark:bg-[#F59E0B]/15 text-[#B45309] dark:text-[#FCD34D] border-[#FDE68A] dark:border-[#F59E0B]/30',
          },
        ].map((kpi) => {
          const Icon = kpi.icon;
          return (
            <div
              key={kpi.label}
              className="rounded-2xl bg-white dark:bg-[#18181B] border border-[#E2E8F0] dark:border-[#27272A] shadow-sm hover:shadow-md transition-all duration-200 hover:-translate-y-0.5 p-3.5 sm:p-4 flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-3.5"
            >
              <span className={`w-10 h-10 rounded-xl border flex items-center justify-center shrink-0 ${kpi.tone}`}>
                <Icon className="w-5 h-5" aria-hidden="true" />
              </span>
              <div className="min-w-0">
                <div className="text-[18px] sm:text-[20px] font-bold text-[#0F172A] dark:text-[#FAFAFA] tracking-tight tabular-nums leading-tight">
                  {kpi.value}
                </div>
                <div className="text-[12px] sm:text-[12.5px] font-semibold text-[#334155] dark:text-[#E4E4E7] leading-snug">
                  {kpi.label}
                </div>
                <div className="text-[11px] text-[#64748B] dark:text-[#A1A1AA] leading-snug mt-0.5">
                  {kpi.sub}
                </div>
              </div>
            </div>
          );
        })}
      </section>

      {/* Resume Paused Session Strip (only when user has an active paused attempt!) */}
      {activeSaved && onResumeTest && (
        <button
          type="button"
          onClick={() => onResumeTest(activeSaved)}
          className="w-full rounded-2xl bg-[#EFF6FF] dark:bg-[#172554]/45 border border-[#BFDBFE] dark:border-[#2563EB]/40 px-4 py-3 flex items-center justify-between gap-3 text-left cursor-pointer hover:border-[#2563EB] transition-colors"
        >
          <span className="flex items-center gap-2.5 min-w-0">
            <span className="w-8 h-8 rounded-lg bg-[#2563EB] text-white flex items-center justify-center shrink-0">
              <Play className="w-3.5 h-3.5 fill-current" aria-hidden="true" />
            </span>
            <span className="min-w-0">
              <span className="block text-[11px] font-bold uppercase tracking-wider text-[#2563EB] dark:text-[#60A5FA]">
                Resume Paused Mock Test
              </span>
              <span className="block text-[13.5px] font-semibold text-[#0F172A] dark:text-[#FAFAFA] truncate">
                {activeSaved.title || 'Saved CBT Attempt'}
              </span>
            </span>
          </span>
          <span className="shrink-0 text-[12.5px] font-bold text-[#2563EB] dark:text-[#60A5FA] whitespace-nowrap">
            Continue Q#{(Number(activeSaved.currentIndex || 0) + 1)} →
          </span>
        </button>
      )}

      {/* 4. Interactive Exam & Vacancy Explorer + Real Personalization Pinning */}
      <section aria-labelledby="exam-explorer-heading" className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-wider text-[#2563EB] dark:text-[#60A5FA]">
              Railway-First Exam Tracks
            </p>
            <h2 id="exam-explorer-heading" className="text-[22px] sm:text-[26px] font-bold tracking-tight text-[#0F172A] dark:text-[#FAFAFA] mt-0.5">
              Exam &amp; Vacancy Explorer
            </h2>
          </div>
          <div className="flex items-center gap-2 flex-wrap">
            <button
              type="button"
              onClick={() => setShowPrefEditor((v) => !v)}
              className="min-h-[34px] px-3 rounded-xl text-[12px] font-semibold border border-[#E2E8F0] dark:border-[#27272A] bg-white dark:bg-[#18181B] text-[#0F172A] dark:text-[#FAFAFA] hover:border-[#2563EB] inline-flex items-center gap-1.5 cursor-pointer transition-colors"
            >
              <SlidersHorizontal className="w-3.5 h-3.5 text-[#2563EB]" aria-hidden="true" />
              {showPrefEditor ? 'Done' : localPrefs.length > 0 ? `My Exams (${localPrefs.length})` : 'Pin My Exams'}
            </button>
          </div>
        </div>

        {showPrefEditor && (
          <div className="rounded-2xl bg-white dark:bg-[#18181B] border border-[#BFDBFE] dark:border-[#2563EB]/40 p-4 space-y-3 shadow-sm">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="text-[12.5px] font-medium text-[#475569] dark:text-[#A1A1AA]">
                Pin your target exams so they appear first here and in Popular Free Mock Tests (no login needed).
              </p>
              <div className="flex items-center gap-1.5">
                {EXAM_BOARDS.map((board) => (
                  <button
                    key={board}
                    type="button"
                    onClick={() => setPrefBoardTab(board)}
                    className={`min-h-[30px] px-2.5 rounded-lg text-[11px] font-semibold cursor-pointer transition-colors ${
                      prefBoardTab === board
                        ? 'bg-[#2563EB] text-white rp-keep-white'
                        : 'bg-[#F1F5F9] dark:bg-[#27272A] text-[#475569] dark:text-[#A1A1AA]'
                    }`}
                  >
                    {board === 'Railway (RRB)' ? 'Railway' : board === 'Other Exams' ? 'Other' : board}
                  </button>
                ))}
              </div>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {EXAM_CATALOG.filter((item) => item.board === prefBoardTab).map((item) => {
                const picked = localPrefs.includes(item.id);
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => toggleExamPref(item.id)}
                    className={`min-h-[34px] px-3 py-1 rounded-lg text-[12px] font-semibold border cursor-pointer transition-colors ${
                      picked
                        ? 'bg-[#2563EB] text-white rp-keep-white border-[#2563EB]'
                        : 'bg-[#F8FAFC] dark:bg-[#09090B] text-[#0F172A] dark:text-[#E4E4E7] border-[#E2E8F0] dark:border-[#27272A] hover:border-[#2563EB]/60'
                    }`}
                  >
                    {picked ? '✓ ' : '+ '}{item.label}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
          {EXAM_FILTER_TABS.map((tab) => {
            const active = examFilter === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setExamFilter(tab.id)}
                className={`min-h-[36px] px-3.5 rounded-xl text-[12.5px] font-semibold whitespace-nowrap border cursor-pointer transition-colors shrink-0 ${
                  active
                    ? 'bg-[#2563EB] text-white rp-keep-white border-[#2563EB] shadow-xs'
                    : 'bg-white dark:bg-[#18181B] text-[#334155] dark:text-[#D4D4D8] border-[#E2E8F0] dark:border-[#27272A] hover:border-[#2563EB]/60'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
          {filteredExams.map((card) => {
            const isPinned = pinnedCardIds.has(card.id);
            return (
              <div
                key={card.id}
                className={`group rounded-2xl bg-white dark:bg-[#18181B] border shadow-xs hover:shadow-md transition-all duration-200 hover:-translate-y-0.5 p-4 flex flex-col justify-between gap-3 ${
                  isPinned ? 'border-[#2563EB] ring-1 ring-[#2563EB]/20' : 'border-[#E2E8F0] dark:border-[#27272A]'
                }`}
              >
                <div className="flex items-start gap-3">
                  <ExamEmblem examKey={card.id} size="md" active={isPinned} className="mt-0.5 group-hover:scale-105" />
                  <div className="min-w-0 flex-1 space-y-0.5">
                    <div className="flex items-center justify-between gap-1.5">
                      <span className="text-[10.5px] font-semibold uppercase tracking-wide text-[#64748B] dark:text-[#A1A1AA] truncate">
                        {isPinned ? '★ My Exam' : card.cen}
                      </span>
                      <span className="text-[11px] font-bold text-[#047857] dark:text-[#34D399] tabular-nums shrink-0">
                        {card.vacancy}
                      </span>
                    </div>
                    <h3 className="text-[15px] font-bold text-[#0F172A] dark:text-[#FAFAFA] leading-snug">
                      {card.title}
                    </h3>
                    <p className="text-[11.5px] text-[#475569] dark:text-[#A1A1AA] leading-snug truncate">
                      {card.meta} · {card.meritPill}
                    </p>
                  </div>
                </div>
                <div className="flex items-center justify-between gap-2 pt-2.5 border-t border-[#F1F5F9] dark:border-[#27272A]/80">
                  <button
                    type="button"
                    onClick={() => {
                      if (card.goal) onSelectGoal?.(card.goal);
                      openAction(card.mockTab, { search: card.mockSearch });
                    }}
                    className="min-h-[34px] px-3 rounded-lg bg-[#2563EB] hover:bg-[#1D4ED8] text-white rp-keep-white text-[11.5px] font-semibold cursor-pointer transition-colors whitespace-nowrap inline-flex items-center gap-1"
                  >
                    <span>Free Shift-1 Test</span>
                    <ArrowRight className="w-3 h-3" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={() => openAction(card.syllabusTab)}
                    className="min-h-[34px] px-2 text-[#475569] dark:text-[#A1A1AA] hover:text-[#2563EB] dark:hover:text-[#60A5FA] text-[11.5px] font-semibold cursor-pointer transition-colors whitespace-nowrap"
                  >
                    {card.syllabusLabel || 'Syllabus'}
                  </button>
                </div>
              </div>
            );
          })}

          {examFilter === 'all' && (
            <button
              type="button"
              onClick={() => openAction('rrb')}
              className="group text-left rounded-2xl bg-[#F8FAFC] dark:bg-[#18181B]/70 border border-dashed border-[#CBD5E1] dark:border-[#3F3F46] hover:border-[#2563EB] p-4 flex flex-col justify-between gap-3 cursor-pointer transition-all hover:-translate-y-0.5"
            >
              <div className="flex items-start gap-3">
                <span className="w-12 h-12 rounded-full bg-[#EFF6FF] dark:bg-[#2563EB]/15 text-[#2563EB] dark:text-[#60A5FA] inline-flex items-center justify-center shrink-0">
                  <MapPin className="w-5 h-5" aria-hidden="true" />
                </span>
                <div className="min-w-0">
                  <span className="text-[10.5px] font-semibold uppercase tracking-wide text-[#2563EB] dark:text-[#60A5FA]">
                    All 21 Zones
                  </span>
                  <h3 className="text-[15px] font-bold text-[#0F172A] dark:text-[#FAFAFA] leading-snug mt-0.5">
                    Official RRB Zone Portals
                  </h3>
                  <p className="text-[11.5px] text-[#64748B] dark:text-[#A1A1AA] truncate">
                    Zone cutoffs, notices &amp; official links
                  </p>
                </div>
              </div>
              <span className="inline-flex items-center gap-1 text-[12px] font-semibold text-[#2563EB] dark:text-[#60A5FA] pt-2.5 border-t border-[#E2E8F0]/70 dark:border-[#27272A]">
                Open Zone Hub
                <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" aria-hidden="true" />
              </span>
            </button>
          )}
        </div>
      </section>

      {/* 5. Popular Free Mock Tests (restored 1-tap Shift-1 launch, prioritized by pinned exams!) */}
      <section aria-label="Popular Free Mock Tests" className="rounded-2xl bg-white dark:bg-[#18181B] border border-[#E2E8F0] dark:border-[#27272A] shadow-sm p-4 sm:p-5 space-y-3.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Zap className="w-4 h-4 text-[#2563EB] dark:text-[#60A5FA]" aria-hidden="true" />
            <h2 className="text-[16px] font-bold text-[#0F172A] dark:text-[#FAFAFA]">
              Popular Free Mock Tests (Free with Signup)
            </h2>
          </div>
          <button
            type="button"
            onClick={() => openAction('mock-tests')}
            className="text-[12.5px] font-semibold text-[#2563EB] dark:text-[#60A5FA] hover:underline cursor-pointer"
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
                className="p-3.5 rounded-xl border border-[#E2E8F0] dark:border-[#27272A] bg-[#F8FAFC] dark:bg-[#09090B]/70 flex items-center justify-between gap-3"
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5 flex-wrap">
                    <span className="px-1.5 py-0.5 rounded text-[10px] font-bold bg-[#ECFDF5] text-[#047857] border border-[#A7F3D0] dark:bg-[#10B981]/15 dark:text-[#34D399] dark:border-[#10B981]/30">
                      FREE SHIFT-1
                    </span>
                    <span className="text-[11px] font-medium text-[#64748B] dark:text-[#A1A1AA]">
                      {t.exam} · {t.totalQuestions} Qs · {t.durationMinutes}m
                    </span>
                  </div>
                  <div className="mt-1 text-[13px] font-semibold text-[#0F172A] dark:text-[#FAFAFA] truncate">
                    {t.title}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => onStartMock?.(t)}
                  disabled={isLoading}
                  className="h-9 px-3.5 rounded-lg bg-[#2563EB] hover:bg-[#1D4ED8] text-white rp-keep-white text-[12px] font-semibold whitespace-nowrap cursor-pointer shrink-0 transition-colors"
                >
                  {isLoading ? 'Loading…' : 'Start Free →'}
                </button>
              </div>
            );
          })}
        </div>
      </section>

      {/* 6. Core Portal Modules — Sleek Asymmetric Bento Grid + All 21 RRB Zones Strip */}
      <section aria-labelledby="bento-modules-heading" className="space-y-4">
        <div>
          <p className="text-[11px] font-bold uppercase tracking-wider text-[#2563EB] dark:text-[#60A5FA]">
            Complete Preparation Ecosystem
          </p>
          <h2 id="bento-modules-heading" className="text-[22px] sm:text-[26px] font-bold tracking-tight text-[#0F172A] dark:text-[#FAFAFA] mt-0.5">
            Core Portal Modules
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <button
            type="button"
            onClick={() => openAction('pyq-explorer')}
            className="text-left rounded-2xl bg-white dark:bg-[#18181B] border border-[#E2E8F0] dark:border-[#27272A] shadow-sm hover:shadow-md hover:border-[#2563EB]/50 transition-all duration-200 hover:-translate-y-0.5 p-5 flex flex-col justify-between gap-4 cursor-pointer"
          >
            <div className="space-y-2">
              <span className="w-9 h-9 rounded-xl bg-[#EFF6FF] dark:bg-[#2563EB]/20 text-[#2563EB] dark:text-[#60A5FA] flex items-center justify-center">
                <FileText className="w-4 h-4" aria-hidden="true" />
              </span>
              <h3 className="text-[15.5px] font-bold text-[#0F172A] dark:text-[#FAFAFA] leading-snug">
                21,483+ PYQ Bank &amp; Mistake SRS
              </h3>
              <p className="text-[12.5px] text-[#475569] dark:text-[#A1A1AA]">
                Auto spaced repetition (Day 1 → 3 → 7 → 21) for weak concepts.
              </p>
            </div>
            <span className="inline-flex items-center gap-1 text-[12.5px] font-semibold text-[#2563EB] dark:text-[#60A5FA]">
              Explore PYQs <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
            </span>
          </button>

          <button
            type="button"
            onClick={() => openAction('super-coaching', { hubMode: 'ncert' })}
            className="text-left rounded-2xl bg-white dark:bg-[#18181B] border border-[#E2E8F0] dark:border-[#27272A] shadow-sm hover:shadow-md hover:border-[#2563EB]/50 transition-all duration-200 hover:-translate-y-0.5 p-5 flex flex-col justify-between gap-4 cursor-pointer"
          >
            <div className="space-y-2">
              <span className="w-9 h-9 rounded-xl bg-[#ECFDF5] dark:bg-[#10B981]/15 text-[#047857] dark:text-[#34D399] flex items-center justify-center">
                <FlaskConical className="w-4 h-4" aria-hidden="true" />
              </span>
              <h3 className="text-[15.5px] font-bold text-[#0F172A] dark:text-[#FAFAFA] leading-snug">
                26 NCERT Visual Labs &amp; Maths
              </h3>
              <p className="text-[12.5px] text-[#475569] dark:text-[#A1A1AA]">
                Class 9–10 interactive SVG labs &amp; formula sheets.
              </p>
            </div>
            <span className="inline-flex items-center gap-1 text-[12.5px] font-semibold text-[#047857] dark:text-[#34D399]">
              Open Labs <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
            </span>
          </button>

          <button
            type="button"
            onClick={() => openAction('tools/cbat-psycho-simulator')}
            className="text-left rounded-2xl bg-white dark:bg-[#18181B] border border-[#E2E8F0] dark:border-[#27272A] shadow-sm hover:shadow-md hover:border-[#2563EB]/50 transition-all duration-200 hover:-translate-y-0.5 p-5 flex flex-col justify-between gap-4 cursor-pointer"
          >
            <div className="space-y-2">
              <span className="w-9 h-9 rounded-xl bg-[#F1F5F9] dark:bg-[#27272A] text-[#0F172A] dark:text-[#FAFAFA] flex items-center justify-center">
                <Keyboard className="w-4 h-4" aria-hidden="true" />
              </span>
              <h3 className="text-[15.5px] font-bold text-[#0F172A] dark:text-[#FAFAFA] leading-snug">
                CBAT, DEST &amp; Steno Simulators
              </h3>
              <p className="text-[12.5px] text-[#475569] dark:text-[#A1A1AA]">
                Aptitude, typing speed &amp; dictation skill practice.
              </p>
            </div>
            <span className="inline-flex items-center gap-1 text-[12.5px] font-semibold text-[#2563EB] dark:text-[#60A5FA]">
              Launch Tools <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
            </span>
          </button>

          <div className="rounded-2xl bg-gradient-to-br from-[#0F172A] to-[#1E3A8A] border border-[#2563EB]/40 text-white rp-keep-dark p-5 flex flex-col justify-between gap-4 shadow-md">
            <div className="space-y-2">
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold uppercase bg-[#F59E0B]/20 border border-[#F59E0B]/40 text-[#FCD34D]">
                <Crown className="w-3 h-3" aria-hidden="true" />
                18 Months
              </span>
              <div className="text-[26px] font-bold leading-none tabular-nums">
                ₹49 <span className="text-[12px] font-normal text-blue-200 line-through">₹99 base</span>
              </div>
              <p className="text-[12px] text-zinc-200 leading-snug">
                After ₹40 Welcome Wallet + ₹10 auto gift. 8,300+ mocks &amp; 3M free per referral.
              </p>
            </div>
            <button
              type="button"
              onClick={() => (onOpenPassPro ? onOpenPassPro() : openAction('pricing'))}
              className="min-h-[38px] px-3.5 rounded-xl bg-[#F59E0B] hover:bg-[#D97706] text-[#0F172A] font-bold text-[12.5px] inline-flex items-center justify-center gap-1.5 cursor-pointer transition-colors"
            >
              <span>{isPaidPro ? 'Manage Pass' : 'Unlock ₹49'}</span>
              <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
          </div>
        </div>

        <div className="rounded-2xl bg-white dark:bg-[#18181B] border border-[#E2E8F0] dark:border-[#27272A] p-4 flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-1.5 text-[12px] font-bold text-[#0F172A] dark:text-[#FAFAFA] mr-1 shrink-0">
            <MapPin className="w-4 h-4 text-[#2563EB] dark:text-[#60A5FA]" aria-hidden="true" />
            All 21 RRB Zone Portals &amp; Cutoffs:
          </span>
          {QUICK_ZONES.map(([slug, label]) => (
            <a
              key={slug}
              href={`/rrb/${slug}`}
              onClick={(e) => {
                e.preventDefault();
                openAction(`rrb/${slug}`);
              }}
              className="px-2.5 py-1 rounded-full text-[11.5px] font-medium bg-[#F8FAFC] dark:bg-[#09090B] border border-[#E2E8F0] dark:border-[#27272A] text-[#334155] dark:text-[#D4D4D8] hover:border-[#2563EB] hover:text-[#2563EB] dark:hover:text-[#60A5FA] transition-colors whitespace-nowrap"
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
            className="px-2.5 py-1 rounded-full text-[11.5px] font-bold text-[#2563EB] dark:text-[#60A5FA] hover:underline whitespace-nowrap"
          >
            All 21 Zones →
          </a>
        </div>
      </section>

      {/* 7. Live All-India Leaderboard */}
      {cmsHome.leaderboardRewards?.highlightOnHome !== false && (
        <section aria-label="All-India Leaderboard and Rewards">
          <LeaderboardCard
            limit={5}
            onOpenLeaderboard={(tab) => openAction(tab)}
            initialPeriod={cmsHome.leaderboardRewards?.activePeriod || 'daily'}
          />
        </section>
      )}

      {/* 8. Categorized 12 Study Guides & Formula Handbooks */}
      <section aria-labelledby="study-guides-heading" className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-wider text-[#2563EB] dark:text-[#60A5FA]">
              12 Printable Handbooks
            </p>
            <h2 id="study-guides-heading" className="text-[22px] sm:text-[26px] font-bold tracking-tight text-[#0F172A] dark:text-[#FAFAFA] mt-0.5">
              Study Guides &amp; Formula Handbooks
            </h2>
          </div>
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
            {GUIDE_CATEGORIES.map((cat) => {
              const active = guideFilter === cat.id;
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setGuideFilter(cat.id)}
                  className={`min-h-[34px] px-3 rounded-xl text-[12px] font-semibold whitespace-nowrap border cursor-pointer transition-colors shrink-0 ${
                    active
                      ? 'bg-[#0F172A] dark:bg-[#2563EB] text-white rp-keep-white border-transparent'
                      : 'bg-white dark:bg-[#18181B] text-[#475569] dark:text-[#A1A1AA] border-[#E2E8F0] dark:border-[#27272A] hover:border-[#2563EB]/50'
                  }`}
                >
                  {cat.label}
                </button>
              );
            })}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
          {filteredGuides.map((g) => (
            <a
              key={g.route}
              href={`/${g.route}`}
              onClick={(e) => {
                e.preventDefault();
                openAction(g.route);
              }}
              className="group rounded-2xl bg-white dark:bg-[#18181B] border border-[#E2E8F0] dark:border-[#27272A] hover:border-[#2563EB]/60 shadow-sm hover:shadow-md transition-all duration-200 hover:-translate-y-0.5 p-4 flex items-center justify-between gap-3"
            >
              <div className="min-w-0 space-y-1">
                <span className="inline-block px-2 py-0.5 rounded-md text-[10px] font-bold uppercase tracking-wider bg-[#F1F5F9] dark:bg-[#27272A] text-[#2563EB] dark:text-[#60A5FA]">
                  {g.tag}
                </span>
                <div className="text-[13.5px] font-semibold text-[#0F172A] dark:text-[#FAFAFA] leading-snug group-hover:text-[#2563EB] dark:group-hover:text-[#60A5FA] transition-colors">
                  {g.title}
                </div>
              </div>
              <ArrowRight className="w-4 h-4 text-[#64748B] group-hover:text-[#2563EB] group-hover:translate-x-0.5 transition-all shrink-0" aria-hidden="true" />
            </a>
          ))}
        </div>
      </section>

      <NtpcHomeStrip
        onNavigate={(route) => {
          const [tab, search] = String(route || '').split('?');
          openAction(tab, { search: search ? `?${search}` : undefined, examId: tab === 'mock-tests' ? 'ntpc' : undefined });
        }}
      />
    </div>
  );
}
