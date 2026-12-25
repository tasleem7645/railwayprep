import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowRight,
  Bell,
  BellRing,
  Building2,
  CheckCircle2,
  ChevronRight,
  ExternalLink,
  FileCheck2,
  Globe,
  MapPin,
  Play,
  Search,
  Send,
  ShieldCheck,
  Sparkles,
  Target,
} from 'lucide-react';
import {
  RRB_ZONE_SEO_ENTRIES,
  getRrbZoneSeoBySlug,
  matchNoticesForZone,
} from '../data/seoExpansionData';
import { CUTOFF_CATEGORIES, getCutoffBenchmark } from '../utils/cutoffCalculator';
import { MONETIZATION_CONFIG } from '../config/monetizationConfig';
import { trackEvent } from '../utils/googleServices';
import { fetchLatestLiveNotices } from '../utils/liveNoticesHelper';
import { enableExamPushAlerts, getSavedAlertPreferences, saveZoneAlertPreference } from '../utils/webPushHelper';
import {
  buildBreadcrumbListSchema,
  buildFaqPageSchema,
  injectPageJsonLd,
} from '../utils/seoConfig';
import { SEO_PAGE, SEO_CARD, SEO_MUTED, SEO_HERO, SEO_TABLE_WRAP } from './SeoTemplateShell';
import { MiniBar, StatCard, StatGrid, competitionTone } from './VisualBits';
import InlineMiniPyqQuiz from './InlineMiniPyqQuiz';
import { NtpcQuickAnswerBox } from './NtpcExamWindow';

const ZONE_CUTOFF_TRACKS = [
  { id: 'alp_cbt1', label: 'RRB ALP CBT-1', test: { title: 'RRB ALP CBT-1', maxMarks: 75 } },
  { id: 'alp_cbt2_a', label: 'RRB ALP CBT-2 Part A', test: { title: 'RRB ALP CBT-2 Part A', maxMarks: 100 } },
  { id: 'ntpc_ug', label: 'RRB NTPC UG CBT-1', test: { title: 'RRB NTPC UG', exam: 'RRB NTPC', maxMarks: 100 } },
  { id: 'ntpc_grad', label: 'RRB NTPC Graduate CBT-1', test: { title: 'RRB NTPC Graduate', exam: 'RRB NTPC Graduate', maxMarks: 100 } },
  { id: 'tech3', label: 'RRB Technician Gr-III', test: { title: 'RRB Technician Grade III', exam: 'Technician', maxMarks: 100 } },
  { id: 'groupd', label: 'RRB Group D Level-1', test: { title: 'RRB Group D Level-1', exam: 'Group D', maxMarks: 100 } },
];

const ZONE_EXAM_LINKS = [
  {
    title: 'RRB NTPC',
    landing: { href: '/rrb-ntpc', route: 'rrb-ntpc', label: 'NTPC pattern & syllabus' },
    mocks: [
      { href: '/mock-tests?exam=ntpc-grad', label: 'NTPC Graduate mock tests' },
      { href: '/mock-tests?exam=ntpc-ug', label: 'NTPC UG (12th) mock tests' },
    ],
    cutoff: { href: '/rrb-ntpc-cutoff', route: 'rrb-ntpc-cutoff', label: 'NTPC expected cutoff' },
  },
  {
    title: 'RRB ALP',
    landing: { href: '/rrb-alp', route: 'rrb-alp', label: 'ALP pattern & syllabus' },
    mocks: [{ href: '/mock-tests?exam=alp', label: 'ALP mock tests' }],
    cutoff: { href: '/rrb-alp-cutoff', route: 'rrb-alp-cutoff', label: 'ALP expected cutoff' },
  },
  {
    title: 'RRB Group D',
    landing: { href: '/rrb-group-d', route: 'rrb-group-d', label: 'Group D pattern & syllabus' },
    mocks: [{ href: '/mock-tests?exam=groupd', label: 'Group D mock tests' }],
    cutoff: { href: '/rrb-group-d-cutoff', route: 'rrb-group-d-cutoff', label: 'Group D expected cutoff' },
  },
];

function tierBadgeClass(tier) {
  if (tier === 'Very High') return 'bg-rose-50 dark:bg-rose-950/50 text-[#BE123C] dark:text-[#FDA4AF] border-rose-200 dark:border-rose-800/60';
  if (tier === 'High') return 'bg-orange-50 dark:bg-orange-950/50 text-[#C24E0A] dark:text-[#FB923C] border-orange-200 dark:border-orange-800/60';
  if (tier === 'Low') return 'bg-emerald-50 dark:bg-emerald-950/50 text-[#15803D] dark:text-[#4ADE80] border-emerald-200 dark:border-emerald-800/60';
  return 'bg-sky-50 dark:bg-sky-950/50 text-[#0369A1] dark:text-[#38BDF8] border-sky-200 dark:border-sky-800/60';
}

// Generic, truthful zone FAQs built only from the existing zone data.
// The static generator emits the identical Q&A (visible + FAQPage JSON-LD).
function buildZoneFaqs(zone, alpUr, groupDUr) {
  return [
    {
      q: `What is the official website of ${zone.name} (${zone.code})?`,
      a: `The official website of ${zone.name} is ${zone.officialUrl}, serving ${zone.railwayZone} (${zone.states}). Check it for the latest notification, admit card, result and document verification updates for this zone.`,
    },
    {
      q: `Which railway exams are recruited through ${zone.name}?`,
      a: `Railway Recruitment Boards such as ${zone.name} recruit for exams including RRB NTPC, RRB ALP (Assistant Loco Pilot), RRB Group D Level-1 and RRB Technician. Always confirm the posts, eligibility and dates in the latest official notification on the zone website above.`,
    },
    {
      q: `Where can I practise for ${zone.name} exams?`,
      a: 'On RailwayPrep you can attempt bilingual (Hindi + English) NTPC, ALP and Group D mock tests, topic-wise previous-year questions and the free daily quiz linked on this page.',
    },
    {
      q: `What is the expected safe cutoff for ${zone.name} in RRB ALP and Group D?`,
      a: `${zone.name} falls in the ${zone.competition} competition tier. The expected UR safe-score benchmark on this page is about ${alpUr}/75 for ALP CBT-1 and about ${groupDUr}/100 for Group D Level-1. These are estimates for setting a preparation target, not official cutoffs; the official cutoff is published by ${zone.name} along with the result.`,
    },
  ];
}

export default function RrbZonePageView({
  activeZoneSlug = null,
  user = null,
  selectedGoal = '',
  onSelectZoneSlug,
  onStartMock,
  onNavigateTab,
  onOpenAuth = null,
}) {
  const [notices, setNotices] = useState([]);
  const [loadingNotices, setLoadingNotices] = useState(true);
  const [showAllNotices, setShowAllNotices] = useState(false);
  const [updatedAt, setUpdatedAt] = useState('');
  const [query, setQuery] = useState('');
  const [tierFilter, setTierFilter] = useState('All');
  const [selectedCat, setSelectedCat] = useState('UR');
  const [zoneAlertState, setZoneAlertState] = useState('idle');

  const activeZone = activeZoneSlug ? getRrbZoneSeoBySlug(activeZoneSlug) : null;

  useEffect(() => {
    if (!activeZone?.code) {
      setZoneAlertState('idle');
      return;
    }
    const prefs = getSavedAlertPreferences();
    setZoneAlertState(prefs.zones.includes(activeZone.code) ? 'saved' : 'idle');
  }, [activeZone?.code]);

  const handleEnableZoneAlert = async () => {
    if (!activeZone?.code || zoneAlertState === 'saving') return;
    setZoneAlertState('saving');
    trackEvent('zone_alert_subscribe_click', { rrb_code: activeZone.code });
    saveZoneAlertPreference(activeZone.code, selectedGoal);
    const res = await enableExamPushAlerts({
      rrbZoneCode: activeZone.code,
      examGoal: selectedGoal,
      userId: user?.id || null,
      title: `${activeZone.name} (${activeZone.code}) Notice Alerts Active ✓`,
    });
    if (res.permission === 'denied') {
      setZoneAlertState('denied');
    } else {
      setZoneAlertState('saved');
    }
  };

  useEffect(() => {
    let mounted = true;
    fetchLatestLiveNotices((fresh) => {
      if (mounted && Array.isArray(fresh?.notices)) {
        setNotices(fresh.notices);
        setUpdatedAt(fresh.updated_at_ist || '');
      }
    })
      .then((data) => {
        if (mounted && Array.isArray(data?.notices)) {
          setNotices(data.notices);
          setUpdatedAt(data.updated_at_ist || '');
        }
      })
      .finally(() => {
        if (mounted) setLoadingNotices(false);
      });
    return () => {
      mounted = false;
    };
  }, []);

  useEffect(() => {
    if (activeZone?.code) {
      trackEvent('rrb_zone_view', { rrb_code: activeZone.code, rrb_slug: activeZone.slug });
    }
  }, [activeZone?.code, activeZone?.slug]);

  const zoneCutoffRows = useMemo(() => {
    if (!activeZone) return [];
    return ZONE_CUTOFF_TRACKS.map((tr) => {
      const bm = getCutoffBenchmark(tr.test, activeZone.code);
      const allBm = getCutoffBenchmark(tr.test, 'ALL');
      const deltaUr = Number(((bm.cutoffs?.UR || 0) - (allBm.cutoffs?.UR || 0)).toFixed(1));
      return {
        ...tr,
        maxMarks: bm.maxMarks,
        cutoffs: bm.cutoffs,
        deltaUr,
      };
    });
  }, [activeZone]);

  const zoneFaqs = useMemo(() => {
    if (!activeZone) return [];
    return buildZoneFaqs(
      activeZone,
      zoneCutoffRows[0]?.cutoffs?.UR ?? activeZone.expectedCutoff,
      zoneCutoffRows[5]?.cutoffs?.UR ?? 62
    );
  }, [activeZone, zoneCutoffRows]);

  useEffect(() => {
    if (!activeZone) {
      return injectPageJsonLd([
        buildBreadcrumbListSchema([
          { name: 'Home', path: '/' },
          { name: 'RRB Zones', path: '/rrb' },
        ]),
      ]);
    }
    return injectPageJsonLd([
      buildBreadcrumbListSchema([
        { name: 'Home', path: '/' },
        { name: 'RRB Zones', path: '/rrb' },
        { name: `${activeZone.name} (${activeZone.code})`, path: activeZone.path },
      ]),
      buildFaqPageSchema(zoneFaqs),
    ]);
  }, [activeZone, zoneFaqs]);

  const matchedNotices = useMemo(() => {
    if (!activeZone) return [];
    // Only this zone's own notices — never fall back to other zones' notices.
    return matchNoticesForZone(notices, activeZone).slice(0, 12);
  }, [activeZone, notices]);

  const filteredDirectory = useMemo(() => {
    const q = query.trim().toLowerCase();
    return RRB_ZONE_SEO_ENTRIES.filter((z) => {
      if (tierFilter !== 'All' && z.competition !== tierFilter) return false;
      if (!q) return true;
      return `${z.code} ${z.name} ${z.states} ${z.railwayZone}`.toLowerCase().includes(q);
    });
  }, [query, tierFilter]);

  const spotlightZone = filteredDirectory[0] || RRB_ZONE_SEO_ENTRIES[0];

  const nav = (tab) => (e) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
    if (!onNavigateTab) return;
    e.preventDefault();
    onNavigateTab(tab, '');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleOpenZone = (e, slug) => {
    if (e && (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0)) return;
    if (e) e.preventDefault();
    onSelectZoneSlug?.(slug);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  if (activeZone) {
    return (
      <div className={SEO_PAGE}>
        <article className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-9">
          <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
            <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-x-1 gap-y-1 text-[13px] text-[#64748B] dark:text-[#94A3B8]">
              <a href="/" onClick={nav('home')} className="hover:text-[#EA580C] hover:underline">Home</a>
              <ChevronRight className="w-3.5 h-3.5" aria-hidden="true" />
              <a href="/rrb" onClick={(e) => handleOpenZone(e, null)} className="hover:text-[#EA580C] hover:underline">RRB Zones</a>
              <ChevronRight className="w-3.5 h-3.5" aria-hidden="true" />
              <span className="text-[#111827] dark:text-[#F8FAFC] font-semibold">{activeZone.name} ({activeZone.code})</span>
            </nav>
            <div className="flex items-center gap-2 text-[12px] font-semibold">
              <span className="px-2.5 py-0.5 rounded-full bg-white dark:bg-[#141822] border border-[#DFE3E8] dark:border-[#252B3B] text-[#111827] dark:text-[#F8FAFC] font-mono">
                Code: {activeZone.code}
              </span>
              <span className={`px-2.5 py-0.5 rounded-full border ${tierBadgeClass(activeZone.competition)}`}>
                {activeZone.competition} Competition
              </span>
            </div>
          </div>

          {/* Charcoal Zone Masthead */}
          <header className={SEO_HERO}>
            <div className="flex flex-wrap items-center gap-2 mb-3">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#EA580C] text-white rp-keep-white text-[11px] font-black uppercase tracking-wider">
                <MapPin className="w-3.5 h-3.5" aria-hidden="true" />
                {activeZone.code} Official Zone Hub
              </span>
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/10 border border-white/15 text-slate-200 text-[11px] font-bold">
                <Building2 className="w-3.5 h-3.5 text-[#FDBA74]" aria-hidden="true" />
                {activeZone.railwayZone}
              </span>
            </div>

            <h1 className="font-display text-[25px] sm:text-[34px] font-black tracking-tight text-white leading-tight">
              {activeZone.code === 'MAS'
                ? 'RRB Chennai NTPC Admit Card & City Slip 2026 — Exam Dates, Result, Cutoff, Free Mock'
                : `${activeZone.name} (${activeZone.code}) — Official Website, Notice Today 2026: Vacancy, Admit Card, Result & Cutoff`}
            </h1>

            <p className="mt-2.5 text-[13.5px] sm:text-[14px] text-[#FDBA74] font-semibold">
              States / Jurisdiction: {activeZone.states}
            </p>

            <p className="mt-3 text-[14.5px] sm:text-[15.5px] text-slate-300 leading-relaxed max-w-4xl">
              {activeZone.name} is the Railway Recruitment Board for {activeZone.railwayZone} covering{' '}
              {activeZone.states}. This page links to its official website for vacancy, admit card and result
              updates, lists the latest notices matched to this zone, shows category-wise expected safe-score
              benchmarks for ALP, NTPC, Technician and Group D, and lets you try Shift-1 free or sign in with Google in one tap to save your target &amp; unlock Shifts 2–3. {activeZone.name} की आधिकारिक वेबसाइट, ताज़ा नोटिस
              और अपेक्षित कटऑफ बेंचमार्क नीचे दिए गए हैं।
            </p>

            <div className="mt-5 flex flex-col sm:flex-row sm:flex-wrap sm:items-center gap-2.5">
              <button
                type="button"
                onClick={() => {
                  handleEnableZoneAlert();
                  document.getElementById('zone-alert-hub')?.scrollIntoView({ behavior: 'smooth', block: 'center' });
                }}
                className="inline-flex items-center justify-center gap-2 min-h-[44px] px-5 rounded-xl bg-[#EA580C] hover:bg-[#C24E0A] text-white rp-keep-white text-[14px] font-extrabold cursor-pointer transition-colors"
              >
                {zoneAlertState === 'saved' ? (
                  <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
                ) : (
                  <Bell className="w-4 h-4" aria-hidden="true" />
                )}
                {zoneAlertState === 'saved'
                  ? `${activeZone.code} Notice Alerts Active ✓`
                  : `Get Free ${activeZone.code} Notice Alerts`}
              </button>
              <button
                type="button"
                onClick={() => onStartMock?.()}
                className="inline-flex items-center justify-center gap-2 min-h-[44px] px-5 rounded-xl bg-white/10 hover:bg-white/20 border border-white/25 text-white rp-keep-white text-[14px] font-bold cursor-pointer transition-colors"
              >
                <Play className="w-4 h-4" aria-hidden="true" />
                Attempt a Free CBT Mock
              </button>
              <a
                href={activeZone.officialUrl}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => trackEvent('official_rrb_site_click', { rrb_code: activeZone.code })}
                className="inline-flex items-center justify-center gap-2 min-h-[44px] px-4 rounded-xl bg-white/10 hover:bg-white/20 border border-white/20 text-white rp-keep-white text-[14px] font-semibold transition-colors"
              >
                <Globe className="w-4 h-4 text-[#FDBA74]" aria-hidden="true" />
                Official {activeZone.code} Portal
                <ExternalLink className="w-3.5 h-3.5 text-slate-300" aria-hidden="true" />
              </a>
              <a
                href="/daily-quiz"
                onClick={nav('daily-quiz')}
                className="inline-flex items-center justify-center gap-2 min-h-[44px] px-4 rounded-xl bg-white/10 hover:bg-white/20 border border-white/20 text-white rp-keep-white text-[14px] font-semibold transition-colors"
              >
                Today&apos;s Daily Quiz
              </a>
            </div>

            <div className="mt-4 flex flex-wrap gap-2 text-[12.5px] font-semibold">
              <span className="px-3 py-1 rounded-full bg-emerald-500/15 border border-emerald-400/30 text-[#86EFAC]">
                ALP CBT-1 UR target: ~{zoneCutoffRows[0]?.cutoffs?.UR ?? activeZone.expectedCutoff}/75
              </span>
              <span className="px-3 py-1 rounded-full bg-sky-500/15 border border-sky-400/30 text-[#7DD3FC]">
                Group D UR target: ~{zoneCutoffRows[5]?.cutoffs?.UR ?? 62}/100
              </span>
            </div>
          </header>

          {/* NTPC exam-window box (all zones; Chennai title above matches it) */}
          <NtpcQuickAnswerBox
            onNavigate={(route) => {
              const [tab, search] = String(route || '').split('?');
              onNavigateTab?.(tab, search ? `?${search}` : '');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
          />
          <p className="mt-3 text-[13px] leading-relaxed text-[#475569] dark:text-[#94A3B8]">
            Cutoff figures on this page are <strong>expected safe-score benchmarks</strong> for preparation targets,
            while the Answer Key Checker shows a <strong>live estimate from actual response-sheet scores</strong> —
            that is why the two numbers can differ. Neither is the official cutoff; {activeZone.name} publishes the
            official cutoff with the result.
          </p>

          {/* Zone Alert Capture & Category Safe-Target Filter */}
          <section id="zone-alert-hub" className={`mt-6 ${SEO_CARD} border-l-4 border-l-[#EA580C] p-5`}>
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
              <div>
                <span className="inline-flex items-center gap-1.5 text-[11px] font-extrabold uppercase tracking-wide text-[#C24E0A] dark:text-[#FB923C]">
                  <BellRing className="w-3.5 h-3.5" aria-hidden="true" />
                  {activeZone.code} Instant Notice Alert &amp; Safe Score
                </span>
                <h2 className="mt-1 text-[17px] sm:text-[18px] font-bold text-[#111827] dark:text-[#F8FAFC]">
                  Never miss {activeZone.name} Admit Card, Result &amp; Cutoff updates
                </h2>
                <p className="mt-0.5 text-[13.5px] text-[#475569] dark:text-[#94A3B8]">
                  Select your category for {activeZone.code} target marks &amp; enable instant notice alerts:
                </p>
              </div>
              <div className="flex flex-wrap gap-1.5 shrink-0" role="group" aria-label="Select Category">
                {CUTOFF_CATEGORIES.map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setSelectedCat(cat)}
                    className={`min-h-[36px] px-3 rounded-lg text-xs font-bold border cursor-pointer transition-colors ${
                      selectedCat === cat
                        ? 'bg-[#181B22] dark:bg-[#EA580C] text-white rp-keep-white border-[#181B22] dark:border-[#EA580C]'
                        : 'bg-[#F8FAFC] dark:bg-[#1A202C] text-[#475569] dark:text-[#CBD5E1] border-[#DFE3E8] dark:border-[#2A3244] hover:border-[#EA580C]'
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>
            </div>

            <div className={`mt-4 ${SEO_MUTED} p-3.5 flex flex-col md:flex-row md:items-center justify-between gap-3 text-[13.5px]`}>
              <div>
                <div className="text-[11px] font-extrabold uppercase text-[#C24E0A] dark:text-[#FB923C]">
                  {activeZone.code} • {selectedCat} Expected Safe Target
                </div>
                <div className="font-bold text-[#111827] dark:text-[#F8FAFC] mt-0.5 tabular-nums">
                  ALP CBT-1: ~{zoneCutoffRows[0]?.cutoffs?.[selectedCat] ?? '-'}/75 · NTPC Grad: ~{zoneCutoffRows[3]?.cutoffs?.[selectedCat] ?? '-'}/100 · Group D: ~{zoneCutoffRows[5]?.cutoffs?.[selectedCat] ?? '-'}/100
                </div>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={handleEnableZoneAlert}
                  className={`min-h-[40px] px-3.5 py-2 rounded-xl text-xs font-bold border inline-flex items-center gap-1.5 cursor-pointer transition-colors ${
                    zoneAlertState === 'saved'
                      ? 'bg-emerald-50 dark:bg-emerald-950/50 border-emerald-200 dark:border-emerald-800/60 text-[#15803D] dark:text-[#4ADE80]'
                      : 'bg-[#C24E0A] hover:bg-[#A84308] border-[#C24E0A] text-white rp-keep-white'
                  }`}
                >
                  {zoneAlertState === 'saved' ? <CheckCircle2 className="w-3.5 h-3.5" /> : <Bell className="w-3.5 h-3.5" />}
                  {zoneAlertState === 'saved'
                    ? `${activeZone.code} Push Saved ✓`
                    : zoneAlertState === 'denied'
                    ? 'Alerts Blocked in Browser'
                    : `Enable ${activeZone.code} Alerts`}
                </button>
                <a
                  href={MONETIZATION_CONFIG.community.telegramAlertsChannelUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => trackEvent('zone_telegram_alert_click', { rrb_code: activeZone.code })}
                  className="min-h-[40px] px-3.5 py-2 rounded-xl bg-sky-50 dark:bg-sky-950/50 hover:bg-sky-100 dark:hover:bg-sky-950/80 border border-sky-200 dark:border-sky-800/60 text-[#0369A1] dark:text-[#38BDF8] text-xs font-bold inline-flex items-center gap-1.5"
                >
                  <Send className="w-3.5 h-3.5" />
                  Telegram {MONETIZATION_CONFIG.community.telegramAlertsChannelName}
                </a>
                {!user && onOpenAuth && (
                  <button
                    type="button"
                    onClick={() => {
                      saveZoneAlertPreference(activeZone.code, selectedGoal);
                      onOpenAuth(`Save ${activeZone.name} (${activeZone.code}) cutoff targets & get FREE CBT Shifts 2 & 3!`);
                    }}
                    className="min-h-[40px] px-3.5 py-2 rounded-xl bg-[#181B22] hover:bg-[#252936] text-white rp-keep-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
                  >
                    <ShieldCheck className="w-3.5 h-3.5 text-[#FDBA74]" />
                    Save {activeZone.code} Free
                  </button>
                )}
              </div>
            </div>
          </section>

          <InlineMiniPyqQuiz
            examKey="zone"
            examLabel={activeZone.name}
            contextTag={`zone_${activeZone.code}`}
            user={user}
            onStartMock={() => onStartMock?.()}
            onOpenAuth={onOpenAuth}
          />

          {/* Exam preparation links */}
          <section className="mt-8">
            <h2 className="text-[20px] sm:text-[22px] font-bold text-[#111827] dark:text-[#F8FAFC]">
              Prepare for exams recruited through {activeZone.name}
            </h2>
            <div className="mt-3 grid grid-cols-1 md:grid-cols-3 gap-3.5">
              {ZONE_EXAM_LINKS.map((exam) => (
                <div key={exam.title} className={`${SEO_CARD} p-4 sm:p-5`}>
                  <h3 className="text-[16px] font-bold text-[#111827] dark:text-[#F8FAFC]">{exam.title}</h3>
                  <ul className="mt-3 space-y-2 text-[14.5px]">
                    <li>
                      <a href={exam.landing.href} onClick={nav(exam.landing.route)} className="inline-flex flex-wrap items-center gap-1.5 font-semibold text-[#C24E0A] dark:text-[#FB923C] hover:underline break-words">
                        {exam.landing.label} <ArrowRight className="w-4 h-4" aria-hidden="true" />
                      </a>
                    </li>
                    {exam.mocks.map((mock) => (
                      <li key={mock.href}>
                        <a href={mock.href} className="inline-flex flex-wrap items-center gap-1.5 font-semibold text-[#0369A1] dark:text-[#38BDF8] hover:underline break-words">
                          {mock.label} <ArrowRight className="w-4 h-4" aria-hidden="true" />
                        </a>
                      </li>
                    ))}
                    <li>
                      <a href={exam.cutoff.href} onClick={nav(exam.cutoff.route)} className="inline-flex flex-wrap items-center gap-1.5 font-semibold text-[#475569] dark:text-[#CBD5E1] hover:text-[#EA580C] hover:underline break-words">
                        {exam.cutoff.label} <ArrowRight className="w-4 h-4" aria-hidden="true" />
                      </a>
                    </li>
                  </ul>
                </div>
              ))}
            </div>
            <p className="mt-3 text-[14.5px]">
              <a href="/pyq-explorer" onClick={nav('pyq-explorer')} className="font-semibold text-[#C24E0A] dark:text-[#FB923C] hover:underline">
                Topic-wise previous-year questions (PYQs)
              </a>
              {' · '}
              <a href="/daily-quiz" onClick={nav('daily-quiz')} className="font-semibold text-[#C24E0A] dark:text-[#FB923C] hover:underline">
                Today&apos;s daily quiz (10 questions)
              </a>
            </p>
          </section>

          {/* Category-wise expected safe cutoff table */}
          <section className="mt-8">
            <h2 className="text-[20px] sm:text-[22px] font-bold text-[#111827] dark:text-[#F8FAFC] flex items-center gap-2">
              <Target className="w-5 h-5 text-[#EA580C]" aria-hidden="true" />
              {activeZone.name} Expected Safe Cutoff Benchmarks
            </h2>
            <p className="mt-2 text-[14.5px] sm:text-[15px] text-[#475569] dark:text-[#CBD5E1] leading-relaxed">
              Category-wise (UR / OBC / EWS / SC / ST) safe-score targets for ALP, NTPC, Technician Grade-III
              and Group D at this zone&apos;s {activeZone.competition} competition level. These are{' '}
              <strong className="text-[#111827] dark:text-[#F8FAFC]">expected benchmarks (estimates)</strong> for preparation, not official RRB cutoffs.
            </p>
            <div className={`mt-3 ${SEO_TABLE_WRAP}`}>
              <table className="w-full text-[14.5px] min-w-[640px]">
                <thead>
                  <tr className="border-b border-[#DFE3E8] dark:border-[#252B3B] bg-[#F8FAFC] dark:bg-[#1A202C] text-left">
                    <th scope="col" className="px-3 sm:px-4 py-3 font-semibold text-[#111827] dark:text-[#F8FAFC]">Exam stage</th>
                    <th scope="col" className="px-3 sm:px-4 py-3 font-semibold text-[#111827] dark:text-[#F8FAFC] text-right">Max marks</th>
                    {CUTOFF_CATEGORIES.map((cat) => (
                      <th key={cat} scope="col" className="px-3 sm:px-4 py-3 font-semibold text-[#111827] dark:text-[#F8FAFC] text-right">{cat}</th>
                    ))}
                    <th scope="col" className="px-3 sm:px-4 py-3 font-semibold text-[#111827] dark:text-[#F8FAFC] text-right">vs zone average (reference)</th>
                  </tr>
                </thead>
                <tbody>
                  {zoneCutoffRows.map((row) => (
                    <tr key={row.id} className="border-b border-[#E5E7EB] dark:border-[#252B3B] last:border-0 hover:bg-[#F8FAFC] dark:hover:bg-[#1A202C]">
                      <td className="px-3 sm:px-4 py-3 font-semibold text-[#111827] dark:text-[#F8FAFC]">{row.label}</td>
                      <td className="px-3 sm:px-4 py-3 text-right tabular-nums text-[#475569] dark:text-[#94A3B8]">{row.maxMarks}</td>
                      {CUTOFF_CATEGORIES.map((cat) => (
                        <td
                          key={cat}
                          className={`px-3 sm:px-4 py-3 text-right tabular-nums font-semibold ${
                            cat === selectedCat
                              ? 'bg-orange-50/70 dark:bg-orange-950/35 text-[#C24E0A] dark:text-[#FB923C] font-bold'
                              : cat === 'UR'
                              ? 'text-[#111827] dark:text-[#F8FAFC]'
                              : 'text-[#475569] dark:text-[#CBD5E1]'
                          }`}
                        >
                          {row.cutoffs?.[cat]}
                          {cat === selectedCat && typeof row.cutoffs?.[cat] === 'number' && (
                            <MiniBar value={row.cutoffs[cat]} max={row.maxMarks || 100} tone="orange" className="mt-1.5 ml-auto w-16" />
                          )}
                        </td>
                      ))}
                      <td className="px-3 sm:px-4 py-3 text-right font-semibold">
                        {row.deltaUr === 0 ? (
                          <span className="text-[#64748B] dark:text-[#94A3B8]">Baseline</span>
                        ) : row.deltaUr > 0 ? (
                          <span className="text-[#BE123C] dark:text-[#FDA4AF]">+{row.deltaUr} higher</span>
                        ) : (
                          <span className="text-[#15803D] dark:text-[#4ADE80]">{row.deltaUr} easier</span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <p className="mt-2.5 text-[13px] text-[#64748B] dark:text-[#94A3B8] leading-relaxed">
              ALP CBT-2 Part B (ITI trade test) has a fixed official qualifying rule of 35% for all zones and
              categories.
            </p>
            <p className="mt-3 flex flex-wrap gap-x-4 gap-y-2 text-[14.5px]">
              <a href="/tools/rrb-cutoff-competition-archive" onClick={nav('tools/rrb-cutoff-competition-archive')} className="font-semibold text-[#C24E0A] dark:text-[#FB923C] hover:underline">
                Compare all zones&apos; cutoffs
              </a>
              <a href="/rrb-technician-cutoff" onClick={nav('rrb-technician-cutoff')} className="font-semibold text-[#0369A1] dark:text-[#38BDF8] hover:underline">
                Technician expected cutoff
              </a>
            </p>
          </section>

          {/* Live notices */}
          <section className="mt-8">
            <div className="flex flex-wrap items-end justify-between gap-2">
              <div>
                <h2 className="text-[20px] sm:text-[22px] font-bold text-[#111827] dark:text-[#F8FAFC] flex items-center gap-2">
                  <BellRing className="w-5 h-5 text-[#EA580C]" aria-hidden="true" />
                  {`${activeZone.name} Latest Notices`}
                </h2>
                <p className="mt-1 text-[13.5px] text-[#64748B] dark:text-[#94A3B8]">
                  {updatedAt ? `Auto-synced ${updatedAt.slice(0, 10)}` : 'Live RRB notice feed'}
                </p>
              </div>
              <a
                href="/tools/rrb-admit-card-links"
                onClick={nav('tools/rrb-admit-card-links')}
                className="min-h-[42px] px-4 py-2 rounded-xl bg-[#C24E0A] hover:bg-[#A84308] text-white rp-keep-white text-[13.5px] font-bold inline-flex items-center justify-center gap-1.5 text-center transition-colors"
              >
                Admit card &amp; notice hub <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </a>
            </div>

            {loadingNotices ? (
              <div className="mt-3 space-y-2.5 min-h-[300px]" aria-busy="true" aria-label="Loading RRB notices">
                {[0, 1, 2, 3].map((i) => (
                  <div key={i} className="h-[78px] rounded-2xl rp-shimmer" />
                ))}
              </div>
            ) : matchedNotices.length > 0 ? (
              <div className="mt-3 space-y-2.5 min-h-[260px]">
                {(showAllNotices ? matchedNotices : matchedNotices.slice(0, 4)).map((n) => (
                  <div
                    key={n.uid}
                    className={`p-4 ${SEO_CARD} border-l-4 border-l-[#EA580C] flex flex-col sm:flex-row sm:items-center justify-between gap-3`}
                  >
                    <div className="space-y-1 min-w-0">
                      <div className="flex flex-wrap items-center gap-2 text-[12px] font-semibold">
                        <span className="px-2 py-0.5 rounded bg-sky-50 dark:bg-sky-950/50 text-[#0369A1] dark:text-[#38BDF8] border border-sky-200 dark:border-sky-800/60">
                          {n.source}
                        </span>
                        {n.cen && (
                          <span className="px-2 py-0.5 rounded bg-orange-50 dark:bg-orange-950/50 text-[#C24E0A] dark:text-[#FB923C] border border-orange-200 dark:border-orange-800/60">
                            CEN {n.cen}
                          </span>
                        )}
                        <span className="text-[#64748B] dark:text-[#94A3B8]">{n.published}</span>
                      </div>
                      <div className="text-[15px] font-bold leading-snug text-[#111827] dark:text-[#F8FAFC] break-words">{n.headline}</div>
                    </div>
                    {n.link && (
                      <a
                        href={n.link}
                        target="_blank"
                        rel="noopener noreferrer"
                        onClick={() => trackEvent('official_notice_link_click', { source: n.source, cen: n.cen || 'na' })}
                        className="min-h-[42px] w-full sm:w-auto justify-center px-4 py-2 rounded-xl bg-[#181B22] hover:bg-[#252936] text-white rp-keep-white font-bold text-[13.5px] inline-flex items-center gap-1.5 shrink-0 text-center transition-colors"
                      >
                        Open notice <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                      </a>
                    )}
                  </div>
                ))}
                {matchedNotices.length > 4 && (
                  <button
                    type="button"
                    onClick={() => setShowAllNotices((v) => !v)}
                    className="w-full py-2.5 rounded-xl bg-white dark:bg-[#141822] border border-[#DFE3E8] dark:border-[#252B3B] transition-colors text-[14px] font-semibold text-[#C24E0A] dark:text-[#FB923C] cursor-pointer hover:border-[#EA580C]"
                  >
                    {showAllNotices ? 'Show fewer notices' : `Show all ${matchedNotices.length} notices`}
                  </button>
                )}
              </div>
            ) : (
              <p className={`mt-3 p-4 ${SEO_CARD} text-[15px] text-[#475569] dark:text-[#CBD5E1]`}>
                No new {activeZone.name} notice is in the live feed right now. For the latest
                notification, admit card and result updates, check the{' '}
                <a
                  href={activeZone.officialUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-semibold text-[#C24E0A] dark:text-[#FB923C] hover:underline"
                >
                  official {activeZone.name} website
                </a>
                .
              </p>
            )}
          </section>

          {/* Answer key checkers */}
          <section className={`mt-8 ${SEO_CARD} border-l-4 border-l-[#DC2626] p-5`}>
            <h2 className="text-[19px] sm:text-[20px] font-extrabold text-[#111827] dark:text-[#F8FAFC] flex flex-wrap items-center gap-2">
              <FileCheck2 className="w-5 h-5 text-[#EA580C]" aria-hidden="true" />
              Check your {activeZone.name} ({activeZone.code}) answer key score
            </h2>
            <p className="mt-2 text-[14.5px] sm:text-[15px] text-[#475569] dark:text-[#CBD5E1] leading-relaxed">
              After your exam, paste your Digialm answer key URL to check your score and zone rank for{' '}
              {activeZone.code}:
            </p>
            <ul className="mt-3.5 grid grid-cols-1 min-[430px]:grid-cols-2 sm:flex sm:flex-wrap gap-2 text-[13.5px]">
              {[
                { href: '/tools/rrb-alp-answer-key-calculator', route: 'tools/rrb-alp-answer-key-calculator', label: `ALP CBT-1/2 (${activeZone.code})` },
                { href: '/tools/rrb-ntpc-answer-key-calculator', route: 'tools/rrb-ntpc-answer-key-calculator', label: `NTPC Grad/UG (${activeZone.code})` },
                { href: '/tools/rrb-group-d-answer-key-calculator', route: 'tools/rrb-group-d-answer-key-calculator', label: `Group D Level-1 (${activeZone.code})` },
                { href: '/tools/rrb-technician-je-answer-key-calculator', route: 'tools/rrb-technician-je-answer-key-calculator', label: `Technician / JE (${activeZone.code})` },
                { href: '/tools/rrb-answer-key-calculator', route: 'tools/rrb-answer-key-calculator', label: 'All-in-one answer key checker' },
              ].map((item) => (
                <li key={item.route}>
                  <a
                    href={item.href}
                    onClick={nav(item.route)}
                    className="inline-flex items-center justify-center min-h-[42px] px-3.5 py-2 rounded-xl bg-[#F8FAFC] dark:bg-[#1A202C] border border-[#DFE3E8] dark:border-[#2A3244] font-bold text-[#111827] dark:text-[#F8FAFC] hover:border-[#EA580C] hover:text-[#C24E0A] dark:hover:text-[#FB923C] text-center break-words transition-colors"
                  >
                    {item.label}
                  </a>
                </li>
              ))}
            </ul>
          </section>

          {/* FAQs (matches FAQPage JSON-LD) */}
          <section className="mt-8">
            <h2 className="text-[20px] font-bold text-[#111827] dark:text-[#F8FAFC]">
              {activeZone.name} ({activeZone.code}) Frequently Asked Questions
            </h2>
            <div className={`mt-3 ${SEO_CARD} divide-y divide-[#E5E7EB] dark:divide-[#252B3B] overflow-hidden`}>
              {zoneFaqs.map((faq, i) => (
                <details key={faq.q} open={i === 0} className="px-4 sm:px-5 py-4">
                  <summary className="text-[15px] font-semibold text-[#111827] dark:text-[#F8FAFC] cursor-pointer marker:text-[#EA580C]">{faq.q}</summary>
                  <p className="mt-2 text-[14.5px] sm:text-[15px] text-[#475569] dark:text-[#CBD5E1] leading-relaxed">
                    {faq.a.split(activeZone.officialUrl).map((part, j, arr) => (
                      <React.Fragment key={j}>
                        {part}
                        {j < arr.length - 1 && (
                          <a
                            href={activeZone.officialUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="font-semibold text-[#C24E0A] dark:text-[#FB923C] hover:underline break-all"
                          >
                            {activeZone.officialUrl}
                          </a>
                        )}
                      </React.Fragment>
                    ))}
                  </p>
                </details>
              ))}
            </div>
            <p className="mt-4 text-[13px] text-[#64748B] dark:text-[#94A3B8] leading-relaxed">
              RailwayPrep is an independent practice portal and is not affiliated with Indian Railways or the
              Railway Recruitment Boards. Always verify notifications, dates and eligibility on the official{' '}
              {activeZone.name} website linked above.
            </p>
          </section>

          {/* Other zones */}
          <section className="mt-8">
            <h2 className="text-[18px] font-bold text-[#111827] dark:text-[#F8FAFC]">Explore other RRB zones</h2>
            <ul className="mt-3 flex flex-wrap gap-2 text-[13.5px]">
              {RRB_ZONE_SEO_ENTRIES.map((z) => {
                const isCurrent = z.slug === activeZone.slug;
                return (
                  <li key={z.code}>
                    <a
                      href={z.path}
                      onClick={(e) => handleOpenZone(e, z.slug)}
                      aria-current={isCurrent ? 'page' : undefined}
                      className={`inline-block px-3.5 py-1.5 rounded-full font-semibold border transition-colors ${
                        isCurrent
                          ? 'bg-[#EA580C] text-white rp-keep-white border-[#EA580C]'
                          : 'bg-white dark:bg-[#141822] border-[#DFE3E8] dark:border-[#252B3B] text-[#111827] dark:text-[#F8FAFC] hover:border-[#EA580C]'
                      }`}
                    >
                      {z.name} ({z.code})
                    </a>
                  </li>
                );
              })}
            </ul>
          </section>
        </article>
      </div>
    );
  }

  // /rrb index directory view (Stitch Option 2 Directory + Active Spotlight + Live Official Notices)
  return (
    <div className={SEO_PAGE}>
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-9">
        <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-x-1 gap-y-1 text-[13px] text-[#64748B] dark:text-[#94A3B8] mb-4">
          <a href="/" onClick={nav('home')} className="hover:text-[#EA580C] hover:underline">Home</a>
          <ChevronRight className="w-3.5 h-3.5" aria-hidden="true" />
          <span className="text-[#111827] dark:text-[#F8FAFC] font-semibold">RRB Zones</span>
        </nav>

        {/* Charcoal Hero + Search & Tier Controls */}
        <section className={SEO_HERO}>
          <div className="flex flex-wrap items-center gap-2 mb-3">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#EA580C] text-white rp-keep-white text-[11px] font-black uppercase tracking-wider">
              <Building2 className="w-3.5 h-3.5" aria-hidden="true" />
              21 Regional Boards
            </span>
            <span className="px-3 py-1 rounded-full bg-white/10 border border-white/15 text-[#4ADE80] text-[11px] font-bold">
              Official gov.in Links + Zone Benchmarks
            </span>
          </div>

          <h1 className="font-display text-[26px] sm:text-[35px] font-black tracking-tight text-white leading-tight">
            All 21 RRB Zones — Official Websites, Cutoffs &amp; Notices
          </h1>
          <p className="mt-2.5 text-[14.5px] sm:text-[15.5px] text-slate-300 leading-relaxed max-w-3xl">
            Choose your Railway Recruitment Board to open its official website link, see its competition level,
            and check expected safe-score benchmarks for ALP, NTPC and Group D. अपने RRB ज़ोन का चयन करें —
            आधिकारिक वेबसाइट लिंक और अपेक्षित कटऑफ देखें।
          </p>

          <div className="mt-5 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
            <div className="relative w-full lg:w-96">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" aria-hidden="true" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search Patna, Prayagraj, Bilaspur, PRYJ..."
                aria-label="Search RRB zones"
                className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-white/10 border border-white/20 text-[14.5px] text-white rp-keep-white placeholder:text-slate-400 focus:outline-none focus:border-[#EA580C] focus:ring-2 focus:ring-[#EA580C]/30 transition"
              />
            </div>

            <div className="flex flex-wrap gap-2 text-[13px]">
              {['All', 'Very High', 'High', 'Moderate', 'Low'].map((tier) => (
                <button
                  key={tier}
                  type="button"
                  onClick={() => setTierFilter(tier)}
                  className={`px-3.5 py-1.5 rounded-full font-bold border cursor-pointer transition-colors ${
                    tierFilter === tier
                      ? 'bg-[#EA580C] text-white rp-keep-white border-[#EA580C]'
                      : 'bg-white/10 border-white/20 text-slate-200 hover:bg-white/20'
                  }`}
                >
                  {tier}
                </button>
              ))}
            </div>
          </div>
        </section>

        {/* Stat KPI Row */}
        <div className="mt-6">
          <StatGrid>
            <StatCard icon={Building2} tone="navy" label="RRB zones" value={RRB_ZONE_SEO_ENTRIES.length} sub="Official website link for each" />
            <StatCard icon={Target} tone="red" label="Very High competition" value={RRB_ZONE_SEO_ENTRIES.filter((z) => z.competition === 'Very High').length} sub="Highest expected benchmarks" />
            <StatCard icon={Target} tone="green" label="Low competition" value={RRB_ZONE_SEO_ENTRIES.filter((z) => z.competition === 'Low').length} sub="Lowest expected benchmarks" />
            <StatCard icon={BellRing} tone="orange" label="Showing" value={filteredDirectory.length} sub={tierFilter === 'All' ? 'All competition tiers' : `${tierFilter} tier`} />
          </StatGrid>
        </div>

        {/* Option 2 Spotlight Row: Active Zone Spotlight + Latest Official RRB Notices */}
        <div className="mt-6 grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch">
          {spotlightZone && (
            <div className={`lg:col-span-5 ${SEO_CARD} p-5 flex flex-col justify-between border-l-4 border-l-[#EA580C]`}>
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-orange-50 dark:bg-orange-950/50 text-[#C24E0A] dark:text-[#FB923C] border border-orange-200 dark:border-orange-800/60 text-[11px] font-extrabold uppercase">
                    <Sparkles className="w-3 h-3" /> Zone Spotlight
                  </span>
                  <span className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold border ${tierBadgeClass(spotlightZone.competition)}`}>
                    {spotlightZone.competition}
                  </span>
                </div>
                <h2 className="mt-3 text-xl font-black text-[#111827] dark:text-[#F8FAFC]">
                  {spotlightZone.name} ({spotlightZone.code})
                </h2>
                <p className="mt-1 text-[13px] text-[#475569] dark:text-[#94A3B8]">
                  {spotlightZone.railwayZone} • {spotlightZone.states}
                </p>
                <div className="mt-3 text-[12.5px] font-mono text-[#0369A1] dark:text-[#38BDF8] break-all">
                  {spotlightZone.officialUrl}
                </div>
              </div>

              <div className="mt-4 pt-4 border-t border-[#E5E7EB] dark:border-[#252B3B] flex flex-wrap items-center justify-between gap-2">
                <span className="text-[13px] text-[#475569] dark:text-[#94A3B8]">
                  UR Safe Target: <strong className="text-[#16A34A] dark:text-[#4ADE80]">{spotlightZone.expectedCutoff}+</strong>
                </span>
                <a
                  href={spotlightZone.path}
                  onClick={(e) => handleOpenZone(e, spotlightZone.slug)}
                  className="px-4 py-2 rounded-xl bg-[#EA580C] hover:bg-[#C24E0A] text-white rp-keep-white text-xs font-extrabold inline-flex items-center gap-1.5 transition-colors"
                >
                  Open Zone Hub <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                </a>
              </div>
            </div>
          )}

          <div className={`lg:col-span-7 ${SEO_CARD} p-5 flex flex-col justify-between`}>
            <div>
              <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[#E5E7EB] dark:border-[#252B3B]">
                <h2 className="text-base font-extrabold text-[#111827] dark:text-[#F8FAFC] flex items-center gap-2">
                  <BellRing className="w-4 h-4 text-[#EA580C]" aria-hidden="true" />
                  Latest Official RRB Notices
                </h2>
                <span className="text-[11.5px] text-[#64748B] dark:text-[#94A3B8] font-semibold">
                  {updatedAt ? `Synced ${updatedAt.slice(0, 10)}` : 'Live Notice Feed'}
                </span>
              </div>

              {loadingNotices ? (
                <div className="mt-3 space-y-2" aria-busy="true">
                  {[0, 1, 2].map((i) => <div key={i} className="h-12 rounded-xl rp-shimmer" />)}
                </div>
              ) : notices.length > 0 ? (
                <div className="mt-3 divide-y divide-[#E5E7EB] dark:divide-[#252B3B]">
                  {notices.slice(0, 3).map((n) => (
                    <div key={n.uid} className="py-2.5 flex items-center justify-between gap-3">
                      <div className="min-w-0">
                        <div className="text-[11px] font-bold text-[#C24E0A] dark:text-[#FB923C]">
                          {n.source} {n.cen ? `· CEN ${n.cen}` : ''} · {n.published}
                        </div>
                        <div className="text-[13.5px] font-semibold text-[#111827] dark:text-[#F8FAFC] truncate">
                          {n.headline}
                        </div>
                      </div>
                      {n.link && (
                        <a
                          href={n.link}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="px-3 py-1.5 rounded-lg bg-[#F8FAFC] dark:bg-[#1A202C] border border-[#DFE3E8] dark:border-[#2A3244] text-[12px] font-bold text-[#111827] dark:text-[#F8FAFC] hover:border-[#EA580C] shrink-0"
                        >
                          Notice
                        </a>
                      )}
                    </div>
                  ))}
                </div>
              ) : (
                <p className="mt-3 text-[13.5px] text-[#475569] dark:text-[#94A3B8]">
                  Select any zone below to view zone-specific official portal notices and cutoffs.
                </p>
              )}
            </div>

            <div className="mt-3 pt-3 border-t border-[#E5E7EB] dark:border-[#252B3B] flex flex-wrap gap-3 text-[12.5px] font-bold">
              <a href="/tools/rrb-admit-card-links" onClick={nav('tools/rrb-admit-card-links')} className="text-[#C24E0A] dark:text-[#FB923C] hover:underline inline-flex items-center gap-1">
                Admit Card &amp; Notice Tracker <ArrowRight className="w-3.5 h-3.5" />
              </a>
              <a href="/tools/rrb-answer-key-calculator" onClick={nav('tools/rrb-answer-key-calculator')} className="text-[#0369A1] dark:text-[#38BDF8] hover:underline inline-flex items-center gap-1">
                Digialm Answer Key Checker <ArrowRight className="w-3.5 h-3.5" />
              </a>
            </div>
          </div>
        </div>

        {/* 21-Zone Directory Bento Grid */}
        <div className="mt-6 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3.5">
          {filteredDirectory.map((z) => (
            <a
              key={z.code}
              href={z.path}
              onClick={(e) => handleOpenZone(e, z.slug)}
              className={`min-w-0 p-4 sm:p-5 ${SEO_CARD} hover:border-[#EA580C] transition flex flex-col justify-between gap-4`}
            >
              <div className="space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <span className="px-2.5 py-0.5 rounded-full bg-[#F8FAFC] dark:bg-[#1A202C] border border-[#DFE3E8] dark:border-[#2A3244] text-[#111827] dark:text-[#F8FAFC] font-mono text-[12px] font-bold">
                    {z.code}
                  </span>
                  <span className={`px-2.5 py-0.5 rounded-full text-[12px] font-semibold border ${tierBadgeClass(z.competition)}`}>
                    {z.competition}
                  </span>
                </div>
                <h2 className="text-[17px] font-bold text-[#111827] dark:text-[#F8FAFC]">{z.name}</h2>
                <p className="text-[13.5px] text-[#475569] dark:text-[#94A3B8] leading-relaxed">
                  {z.railwayZone} • {z.states}
                </p>
                <div className="text-[12.5px] font-mono text-[#0369A1] dark:text-[#38BDF8] break-all">{z.officialUrl}</div>
              </div>

              <div className="pt-3 border-t border-[#E5E7EB] dark:border-[#252B3B]">
                <MiniBar value={z.expectedCutoff} max={Math.max(...RRB_ZONE_SEO_ENTRIES.map((x) => x.expectedCutoff || 0), 1)} tone={competitionTone(z.competition)} className="mb-2.5" />
                <div className="flex items-center justify-between text-[13.5px]">
                  <span className="text-[#475569] dark:text-[#94A3B8]">
                    Safe baseline: <strong className="text-[#16A34A] dark:text-[#4ADE80]">{z.expectedCutoff}+</strong>
                  </span>
                  <span className="font-bold text-[#C24E0A] dark:text-[#FB923C] inline-flex items-center gap-1">
                    Open Zone Hub <ArrowRight className="w-4 h-4" aria-hidden="true" />
                  </span>
                </div>
              </div>
            </a>
          ))}
        </div>
        {filteredDirectory.length === 0 && (
          <p className="mt-5 text-[15px] text-[#475569] dark:text-[#94A3B8]">No RRB zone matches your search. Try a city name or zone code.</p>
        )}
      </div>
    </div>
  );
}
