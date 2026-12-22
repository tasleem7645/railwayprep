import React, { useEffect, useMemo, useState } from 'react';
import {
  BookOpen, CalendarDays, ChevronRight, FileText, Gauge,
  Info, Play, Scale, Search, Target, TrendingDown, TrendingUp,
} from 'lucide-react';
import { Chip, LinkTile, MiniBar, SectionHeading, StatCard, StatGrid, competitionTone } from './VisualBits';
import { CUTOFF_CATEGORIES, RRB_ZONES, getCutoffBenchmark } from '../utils/cutoffCalculator';
import {
  buildBreadcrumbListSchema,
  buildFaqPageSchema,
  injectPageJsonLd,
} from '../utils/seoConfig';
import { SEO_PAGE, SEO_CARD, SEO_MUTED, SEO_HERO, SEO_TABLE_WRAP } from './SeoTemplateShell';

// Expected-cutoff benchmark pages. Every number here comes from
// src/utils/cutoffCalculator.js, which stores calibrated *estimates*
// (safe-score targets), not official RRB cutoffs — the page says so plainly.
const CUTOFF_PAGES = {
  'rrb-ntpc-cutoff': {
    crumb: 'RRB NTPC Cutoff',
    heading: 'RRB NTPC Expected Cutoff Benchmarks — Zone & Category Wise',
    intro:
      'Use these expected safe-score benchmarks to set your RRB NTPC CBT-1 preparation target. They are calibrated estimates for CBT-2 shortlisting, shown category-wise (UR, OBC, EWS, SC, ST) and zone-wise — not official RRB cutoffs, which are published only with the result.',
    examLink: { href: '/rrb-ntpc', route: 'rrb-ntpc', label: 'RRB NTPC pattern, syllabus & mock tests' },
    tracks: [
      { label: 'NTPC Graduate CBT-1 (100 marks)', test: { exam: 'RRB NTPC Graduate', examYear: 'ntpc-grad-2025', maxMarks: 100 } },
      { label: 'NTPC UG (12th) CBT-1 (100 marks)', test: { exam: 'RRB NTPC', maxMarks: 100 } },
    ],
    faqs: [
      {
        q: 'Are these the official RRB NTPC cutoffs?',
        a: 'No. These are expected safe-score benchmarks calibrated for preparation targets. The official category-wise cutoff for your zone is published by your RRB along with the CBT-1 result and scorecard.',
      },
      {
        q: 'Why does the benchmark differ by zone?',
        a: 'Competition and vacancy counts differ across RRB zones, so the score needed for CBT-2 shortlisting is usually higher in high-competition zones such as Prayagraj and Chandigarh than in lower-competition zones.',
      },
      {
        q: 'How should I use these numbers?',
        a: 'Treat the benchmark for your category and zone as a minimum target in full mock tests, and aim a few marks above it to allow for shift difficulty and normalization.',
      },
    ],
  },
  'rrb-alp-cutoff': {
    crumb: 'RRB ALP Cutoff',
    heading: 'RRB ALP Expected Cutoff Benchmarks — Zone & Category Wise',
    intro:
      'Use these expected safe-score benchmarks to set your RRB ALP preparation target for CBT-1 shortlisting and CBT-2 Part A merit. They are calibrated estimates, not official RRB cutoffs. CBT-2 Part B (trade) has a fixed official qualifying rule: 35% marks for all categories.',
    examLink: { href: '/rrb-alp', route: 'rrb-alp', label: 'RRB ALP pattern, syllabus & mock tests' },
    tracks: [
      { label: 'ALP CBT-1 (75 marks)', test: { title: 'RRB ALP CBT-1', maxMarks: 75 } },
      { label: 'ALP CBT-2 Part A (100 marks)', test: { stage: 'CBT-2', examYear: 'alp-2025-cbt2', maxMarks: 100 } },
    ],
    faqs: [
      {
        q: 'Are these the official RRB ALP cutoffs?',
        a: 'No. These are expected safe-score benchmarks calibrated for preparation targets. The official category-wise cutoff for your zone is published by your RRB along with the result.',
      },
      {
        q: 'What is the qualifying mark for ALP CBT-2 Part B?',
        a: 'Part B is a qualifying trade test: you must score at least 35% (26.25 out of 75) regardless of category or zone. Part B marks are not added to the merit score.',
      },
      {
        q: 'How should I use these numbers?',
        a: 'Treat the benchmark for your category and zone as a minimum target in full mock tests, and aim a few marks above it to allow for shift difficulty and normalization.',
      },
    ],
  },
  'rrb-group-d-cutoff': {
    crumb: 'RRB Group D Cutoff',
    heading: 'RRB Group D Expected Cutoff Benchmarks — Zone & Category Wise',
    intro:
      'Use these expected safe-score benchmarks to set your RRB Group D Level-1 CBT preparation target for PET shortlisting. They are calibrated estimates shown category-wise (UR, OBC, EWS, SC, ST) and zone-wise — not official RRB cutoffs, which are published only with the result.',
    examLink: { href: '/rrb-group-d', route: 'rrb-group-d', label: 'RRB Group D pattern, syllabus & mock tests' },
    tracks: [
      { label: 'Group D Level-1 CBT (100 marks)', test: { exam: 'Group D', examYear: 'groupd-2025', maxMarks: 100 } },
    ],
    faqs: [
      {
        q: 'Are these the official RRB Group D cutoffs?',
        a: 'No. These are expected safe-score benchmarks calibrated for preparation targets. The official category-wise cutoff for your zone is published by your RRB along with the CBT result.',
      },
      {
        q: 'Why does the benchmark differ by zone?',
        a: 'Competition and vacancy counts differ across RRB zones, so the score needed for PET shortlisting is usually higher in high-competition zones such as Prayagraj and Chandigarh than in lower-competition zones.',
      },
      {
        q: 'How should I use these numbers?',
        a: 'Treat the benchmark for your category and zone as a minimum target in full mock tests, and aim a few marks above it to allow for shift difficulty and normalization.',
      },
    ],
  },
  'rrb-technician-cutoff': {
    crumb: 'RRB Technician Cutoff',
    heading: 'RRB Technician Expected Cutoff Benchmarks — Zone & Category Wise',
    intro:
      'Use these expected safe-score benchmarks to set your RRB Technician Grade-III CBT preparation target. They are calibrated estimates shown category-wise (UR, OBC, EWS, SC, ST) and zone-wise — not official RRB cutoffs, which are published only with the result.',
    examLink: { href: '/rrb-technician', route: 'rrb-technician', label: 'RRB Technician pattern, syllabus & mock tests' },
    tracks: [
      { label: 'Technician Grade-III CBT (100 marks)', test: { exam: 'Technician', examYear: 'tech3-2024', maxMarks: 100 } },
    ],
    faqs: [
      {
        q: 'Are these the official RRB Technician cutoffs?',
        a: 'No. These are expected safe-score benchmarks calibrated for preparation targets. The official category-wise cutoff for your zone is published by your RRB along with the CBT result.',
      },
      {
        q: 'Why does the benchmark differ by zone?',
        a: 'Competition and vacancy counts differ across RRB zones, so the merit score is usually higher in high-competition zones such as Prayagraj and Chandigarh than in lower-competition zones.',
      },
      {
        q: 'How should I use these numbers?',
        a: 'Treat the benchmark for your category and zone as a minimum target in full mock tests, and aim a few marks above it to allow for shift difficulty and normalization.',
      },
    ],
  },
  'rrb-je-cutoff': {
    crumb: 'RRB JE Cutoff',
    heading: 'RRB JE Cutoff 2026 (CEN 04/2026) — Official Zone & Category Wise Cutoff With Result',
    intro:
      'RRB JE CBT-1 under CEN 04/2026 (4,487 posts) was held on 27–28 October and 2 November 2026 and answer key objections closed on 20 November 2026. The CBT-1 result is out RRB-wise — 13 RRBs declared results on 21 December 2026 with 42,211 candidates shortlisted for CBT-2 (remaining zones awaited); the official category-wise cutoff is published by each RRB zone along with its result. The scorecard login is live till 5 January 2027 and CBT-2 is tentatively scheduled on 19 January 2027. RailwayPrep does not publish invented JE cutoff numbers — check your score and rank with the Answer Key Checker and compare with your zone cutoff.',
    examLink: { href: '/rrb-je', route: 'rrb-je', label: 'RRB JE pattern, syllabus & mock tests' },
    tracks: [],
    note: 'Quick answer: the RRB JE CEN 04/2026 CBT-1 result is out RRB-wise (13 RRBs, 42,211 shortlisted for CBT-2, verified 22 December 2026); each zone publishes its official category-wise cutoff with its result. Cutoff is decided zone-wise and category-wise (UR, OBC, EWS, SC, ST) by each Railway Recruitment Board — there is no single All-India JE cutoff. CBT-1 is a screening stage for CBT-2 shortlisting; CBT-2 is tentatively scheduled on 19 January 2027.',
    faqs: [
      {
        q: 'Is the RRB JE cutoff 2026 out?',
        a: 'Zone-wise, yes. 13 RRBs declared the CEN 04/2026 CBT-1 result on 21 December 2026 (42,211 shortlisted for CBT-2) and each publishes its official category-wise cutoff with its result; remaining zones are awaited. Any exact JE cutoff number for a zone whose result is not out yet is an estimate, not an official figure.',
      },
      {
        q: 'Is RRB JE cutoff zone-wise or All India?',
        a: 'Zone-wise and category-wise. Each Railway Recruitment Board shortlists candidates for CBT-2 against its own vacancies, so the cutoff differs by RRB zone and category. All-India rank is only for comparison.',
      },
      {
        q: 'How can I estimate my JE score before the result?',
        a: 'Use the free RailwayPrep Answer Key Checker with your official response sheet to get your raw score (+1 / −1/3), All-India and zone rank, and an expected cutoff range from real student data. It is an estimate, not the official cutoff.',
      },
    ],
  },
  'rrb-rpf-cutoff': {
    crumb: 'RPF Cutoff',
    heading: 'RPF Cutoff (CEN 01/2024 & 02/2024) — SI & Constable Category Wise Cutoff',
    intro:
      'The last RPF recruitment cycle was CEN 01/2024 (Sub-Inspector) and CEN 02/2024 (Constable) with 4,660 posts; its category-wise cutoffs were published with the results by the Railway Recruitment Boards. No new RPF notification is open yet — the next RPF recruitment is expected through the SSC CAPF procedure, but no official notice has been published. RailwayPrep does not publish invented RPF cutoff numbers for a future cycle.',
    examLink: { href: '/rrb-rpf', route: 'rrb-rpf', label: 'RPF SI & Constable pattern & practice' },
    tracks: [],
    note: 'Quick answer: there is no RPF cutoff for 2026 because no new RPF notification, exam or result exists yet (verified 18 December 2026). The last cycle was CEN 01/2024 (SI) and CEN 02/2024 (Constable); cutoff was category-wise and published with the result. Wait for the official notice before trusting any RPF vacancy or cutoff claim.',
    faqs: [
      {
        q: 'What is the RPF cutoff for 2026?',
        a: 'There is none yet. No new RPF notification has been published for 2026, so there is no exam, result or cutoff. The last cycle was CEN 01/2024 (SI) and CEN 02/2024 (Constable) with 4,660 posts.',
      },
      {
        q: 'How is RPF cutoff decided?',
        a: 'Category-wise (UR, OBC, EWS, SC, ST) for Sub-Inspector and Constable separately, based on CBT performance and the number of vacancies, and published with the result. Physical tests (PET/PMT) are qualifying stages after the CBT shortlist.',
      },
      {
        q: 'When will the next RPF recruitment come?',
        a: 'The next RPF recruitment is expected through the SSC CAPF procedure under the amended RPF rules, but no official notice has been published yet. This page is updated only from official RRB/SSC notices.',
      },
    ],
  },
};

const OTHER_CUTOFF_LINKS = [
  { href: '/rrb-ntpc-cutoff', route: 'rrb-ntpc-cutoff', shortLabel: 'RRB NTPC', label: 'NTPC cutoff benchmarks' },
  { href: '/rrb-alp-cutoff', route: 'rrb-alp-cutoff', shortLabel: 'RRB ALP', label: 'ALP cutoff benchmarks' },
  { href: '/rrb-group-d-cutoff', route: 'rrb-group-d-cutoff', shortLabel: 'Group D', label: 'Group D cutoff benchmarks' },
  { href: '/rrb-technician-cutoff', route: 'rrb-technician-cutoff', shortLabel: 'Technician Gr-III', label: 'Technician cutoff benchmarks' },
  { href: '/rrb-je-cutoff', route: 'rrb-je-cutoff', shortLabel: 'RRB JE', label: 'JE cutoff status' },
  { href: '/rrb-rpf-cutoff', route: 'rrb-rpf-cutoff', shortLabel: 'RPF', label: 'RPF cutoff status' },
];

export default function CutoffPageView({ routeKey = 'rrb-ntpc-cutoff', onNavigateTab }) {
  const page = CUTOFF_PAGES[routeKey] || CUTOFF_PAGES['rrb-ntpc-cutoff'];
  const [zoneSearch, setZoneSearch] = useState('');
  const [tierFilter, setTierFilter] = useState('All');
  const [focusCat, setFocusCat] = useState('UR');

  useEffect(
    () =>
      injectPageJsonLd([
        buildFaqPageSchema(page.faqs),
        buildBreadcrumbListSchema([
          { name: 'Home', path: '/' },
          { name: page.crumb.replace(' Cutoff', ''), path: page.examLink.href },
          { name: 'Expected Cutoff', path: `/${routeKey}` },
        ]),
      ]),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [routeKey]
  );

  const nav = (tab, opts) => (e) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
    if (!onNavigateTab) return;
    e.preventDefault();
    onNavigateTab(tab, opts);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const filteredZones = useMemo(() => {
    const q = zoneSearch.trim().toLowerCase();
    return RRB_ZONES.filter((z) => z.code !== 'ALL').filter((z) => {
      if (tierFilter !== 'All' && z.competition !== tierFilter) return false;
      if (!q) return true;
      return `${z.name} ${z.code} ${z.competition}`.toLowerCase().includes(q);
    });
  }, [zoneSearch, tierFilter]);

  return (
    <div className={SEO_PAGE}>
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-9">
        <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-x-1 gap-y-1 text-[13px] text-[#64748B] dark:text-[#94A3B8] mb-4">
          <a href="/" onClick={nav('home')} className="hover:text-[#EA580C] hover:underline">Home</a>
          <ChevronRight className="w-3.5 h-3.5" aria-hidden="true" />
          <a href={page.examLink.href} onClick={nav(page.examLink.route)} className="hover:text-[#EA580C] hover:underline">{page.crumb.replace(' Cutoff', '')}</a>
          <ChevronRight className="w-3.5 h-3.5" aria-hidden="true" />
          <span className="text-[#111827] dark:text-[#F8FAFC] font-semibold">Expected Cutoff</span>
        </nav>

        {/* Flagship Option 4 Charcoal Hero with Exam Cross-Switcher */}
        <section className={SEO_HERO}>
          <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#EA580C] text-white rp-keep-white text-[11px] font-black uppercase tracking-wider">
              <Target className="w-3.5 h-3.5" aria-hidden="true" />
              21-Zone Safe Score Matrix
            </span>
            <a
              href="/cutoff-predictor"
              onClick={nav('cutoff-predictor')}
              className="px-3.5 py-1.5 rounded-xl bg-white/10 hover:bg-white/20 border border-white/20 text-xs font-extrabold text-white rp-keep-white inline-flex items-center gap-1.5 transition-colors"
            >
              <Gauge className="w-3.5 h-3.5 text-[#FDBA74]" /> Check My Zone Rank
            </a>
          </div>

          {/* Exam Cross-Switcher */}
          <div className="flex flex-wrap gap-2 mb-4" aria-label="Switch exam cutoff page">
            {OTHER_CUTOFF_LINKS.map((item) => {
              const active = item.route === routeKey;
              return (
                <a
                  key={item.route}
                  href={item.href}
                  onClick={nav(item.route)}
                  className={`px-3.5 py-1.5 rounded-full text-xs font-extrabold border transition-colors ${
                    active
                      ? 'bg-[#EA580C] border-[#EA580C] text-white rp-keep-white'
                      : 'bg-white/10 border-white/15 text-slate-200 hover:bg-white/20'
                  }`}
                >
                  {item.shortLabel}
                </a>
              );
            })}
          </div>

          <h1 className="font-display text-[26px] sm:text-[34px] font-black tracking-tight text-white leading-tight">
            {page.heading}
          </h1>
          <p className="mt-2.5 text-[14.5px] sm:text-[15.5px] text-slate-300 leading-relaxed max-w-3xl">
            {page.intro}
          </p>
        </section>

        {/* Honest Estimate Warning Strip */}
        <p className="mt-4 border border-l-4 border-orange-200 dark:border-orange-800/60 border-l-[#EA580C] bg-orange-50/80 dark:bg-orange-950/30 rounded-2xl px-4 sm:px-5 py-3.5 text-[14px] font-medium text-[#7C2D12] dark:text-[#FDBA74] leading-relaxed">
          Cutoff is decided zone-wise in RRB recruitment; All India rank is for comparison only. These are{' '}
          <strong className="font-bold">expected zone benchmarks (estimates)</strong> for setting a preparation target — not official
          RRB cutoffs and not previous-year official figures. Always check your official scorecard and zone RRB
          notice for the real cutoff.
        </p>

        {page.note && (
          <section className={`mt-5 ${SEO_CARD} p-5 sm:p-6 border-l-4 border-l-[#EA580C]`} aria-label="Cutoff quick answer">
            <h2 className="text-[18px] font-bold text-[#111827] dark:text-[#F8FAFC]">Quick answer</h2>
            <p className="mt-2 text-[15px] text-[#334155] dark:text-[#E2E8F0] leading-relaxed">{page.note}</p>
            <p className="mt-2 text-[13px] text-[#64748B] dark:text-[#94A3B8]">Last verified: 18 December 2026 · Source: official RRB websites (rrb.indianrailways.gov.in)</p>
          </section>
        )}

        {/* Interactive Zone Search, Tier & Category Matrix Controls */}
        {page.tracks.length > 0 && (
        <section className={`mt-5 ${SEO_CARD} p-4 sm:p-5`} aria-label="Filter cutoff benchmarks table">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
            <div className="relative w-full lg:w-72">
              <Search className="w-4 h-4 text-[#64748B] dark:text-[#94A3B8] absolute left-3 top-1/2 -translate-y-1/2" aria-hidden="true" />
              <input
                type="text"
                value={zoneSearch}
                onChange={(e) => setZoneSearch(e.target.value)}
                placeholder="Search Patna, Prayagraj, Ajmer..."
                aria-label="Filter RRB zones"
                className="w-full pl-9 pr-3 py-2 rounded-xl bg-[#F8FAFC] dark:bg-[#1A202C] border border-[#DFE3E8] dark:border-[#2A3244] text-[13.5px] text-[#111827] dark:text-[#F8FAFC] placeholder:text-[#64748B] focus:outline-none focus:border-[#EA580C]"
              />
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <span className="text-[11px] font-extrabold uppercase text-[#64748B] dark:text-[#94A3B8] mr-1">Tier:</span>
              {['All', 'Very High', 'High', 'Moderate', 'Low'].map((t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => setTierFilter(t)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold border cursor-pointer transition-colors ${
                    tierFilter === t
                      ? 'bg-[#181B22] dark:bg-[#EA580C] text-white rp-keep-white border-[#181B22] dark:border-[#EA580C]'
                      : 'bg-[#F8FAFC] dark:bg-[#1A202C] border-[#DFE3E8] dark:border-[#2A3244] text-[#475569] dark:text-[#CBD5E1] hover:border-[#EA580C]'
                  }`}
                >
                  {t}
                </button>
              ))}
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              <span className="text-[11px] font-extrabold uppercase text-[#64748B] dark:text-[#94A3B8] mr-1">Focus:</span>
              {CUTOFF_CATEGORIES.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setFocusCat(cat)}
                  className={`px-2.5 py-1.5 rounded-lg text-xs font-bold border cursor-pointer transition-colors ${
                    focusCat === cat
                      ? 'bg-[#EA580C] text-white rp-keep-white border-[#EA580C]'
                      : 'bg-[#F8FAFC] dark:bg-[#1A202C] border-[#DFE3E8] dark:border-[#2A3244] text-[#475569] dark:text-[#CBD5E1] hover:border-[#EA580C]'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>
        </section>
        )}

        {page.tracks.map((track) => {
          const trackBench = getCutoffBenchmark(track.test, 'ALL');
          const allZoneRows = RRB_ZONES.filter((z) => z.code !== 'ALL').map((zone) => ({
            zone,
            bench: getCutoffBenchmark(track.test, zone.code),
          }));
          const visibleRows = filteredZones.map((zone) => ({
            zone,
            bench: getCutoffBenchmark(track.test, zone.code),
          }));
          const urValues = allZoneRows.map((r) => r.bench.cutoffs.UR).filter((v) => typeof v === 'number');
          const highest = allZoneRows.reduce((a, b) => (b.bench.cutoffs.UR > a.bench.cutoffs.UR ? b : a), allZoneRows[0]);
          const lowest = allZoneRows.reduce((a, b) => (b.bench.cutoffs.UR < a.bench.cutoffs.UR ? b : a), allZoneRows[0]);
          const maxMarks = track.test.maxMarks || trackBench.maxMarks || 100;

          return (
            <section key={track.label} className="mt-8">
              <SectionHeading icon={Target} eyebrow="Expected benchmark — estimate, not official cutoff" title={track.label} sub={`${trackBench.label}. ${trackBench.note}`} />
              <div className="mt-4">
                <StatGrid>
                  <StatCard icon={TrendingUp} tone="red" label="Highest UR benchmark" value={`${highest.bench.cutoffs.UR} / ${maxMarks}`} sub={highest.zone.name} barValue={highest.bench.cutoffs.UR} barMax={maxMarks} />
                  <StatCard icon={TrendingDown} tone="green" label="Lowest UR benchmark" value={`${lowest.bench.cutoffs.UR} / ${maxMarks}`} sub={lowest.zone.name} barValue={lowest.bench.cutoffs.UR} barMax={maxMarks} />
                  <StatCard icon={Gauge} tone="orange" label="Zone-to-zone UR gap" value={`${(Math.max(...urValues) - Math.min(...urValues)).toFixed(1)} marks`} sub="Why zone choice matters" />
                  <StatCard icon={Scale} tone="blue" label="Categories shown" value={CUTOFF_CATEGORIES.join(' · ')} sub={`${visibleRows.length} / ${allZoneRows.length} RRB zones shown`} />
                </StatGrid>
              </div>

              <div className="mt-6 flex flex-wrap items-center justify-between gap-2">
                <h3 className="text-[17px] font-bold text-[#111827] dark:text-[#F8FAFC]">
                  Zone-wise expected cutoff benchmark by category
                </h3>
                <span className="text-[12px] font-semibold text-[#C24E0A] dark:text-[#FB923C]">
                  Highlighted column: {focusCat}
                </span>
              </div>
              <div className={`mt-3 ${SEO_TABLE_WRAP}`}>
                <table className="w-full text-[14.5px] min-w-[660px]">
                  <thead>
                    <tr className="border-b border-[#DFE3E8] dark:border-[#252B3B] bg-[#F8FAFC] dark:bg-[#1A202C] text-left">
                      <th scope="col" className="px-3 sm:px-4 py-3 font-semibold text-[#111827] dark:text-[#F8FAFC]">RRB zone</th>
                      <th scope="col" className="px-3 sm:px-4 py-3 font-semibold text-[#111827] dark:text-[#F8FAFC]">Competition</th>
                      {CUTOFF_CATEGORIES.map((cat) => (
                        <th key={cat} scope="col" className="px-3 sm:px-4 py-3 font-semibold text-[#111827] dark:text-[#F8FAFC] text-right">
                          <Chip tone={cat === focusCat ? 'orange' : 'blue'}>{cat}</Chip>
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {visibleRows.length === 0 ? (
                      <tr>
                        <td colSpan={7} className="px-4 py-6 text-center text-sm text-[#64748B] dark:text-[#94A3B8]">
                          No RRB zones match this filter. Reset search or competition tier.
                        </td>
                      </tr>
                    ) : (
                      visibleRows.map(({ zone, bench }) => (
                        <tr key={zone.code} className="border-b border-[#E5E7EB] dark:border-[#252B3B] last:border-0 hover:bg-[#F8FAFC] dark:hover:bg-[#1A202C]">
                          <td className="px-3 sm:px-4 py-3 font-semibold text-[#111827] dark:text-[#F8FAFC]">{zone.name}</td>
                          <td className="px-3 sm:px-4 py-3"><Chip tone={competitionTone(zone.competition)}>{zone.competition}</Chip></td>
                          {CUTOFF_CATEGORIES.map((cat) => (
                            <td
                              key={cat}
                              className={`px-3 sm:px-4 py-3 text-right tabular-nums ${
                                cat === focusCat
                                  ? 'bg-orange-50/70 dark:bg-orange-950/35 font-extrabold text-[#C24E0A] dark:text-[#FB923C]'
                                  : cat === 'UR'
                                  ? 'font-bold text-[#111827] dark:text-[#F8FAFC]'
                                  : 'text-[#475569] dark:text-[#CBD5E1]'
                              }`}
                            >
                              {bench.cutoffs[cat]}
                              {cat === focusCat && typeof bench.cutoffs[cat] === 'number' && (
                                <MiniBar value={bench.cutoffs[cat]} max={maxMarks} tone={competitionTone(zone.competition)} className="mt-1.5 ml-auto w-16" />
                              )}
                            </td>
                          ))}
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </section>
          );
        })}

        <section className="mt-9">
          <SectionHeading
            icon={Info}
            eyebrow="How to use these benchmarks"
            title="Reading the table without fooling yourself"
            sub="Original preparation guidance. These benchmarks are calibrated estimates for setting a target — they are not official cutoffs and not previous-year official figures."
          />
          <div className="mt-4 grid grid-cols-1 md:grid-cols-3 gap-3.5">
            {[
              { icon: Target, tone: 'orange', title: 'Set your target above the line', body: 'Find your zone and category row, then aim a few marks above that benchmark in full mock tests. The margin covers a harder shift, normalisation movement and exam-day mistakes.' },
              { icon: Scale, tone: 'blue', title: 'Normalisation changes raw marks', body: 'RRB exams run in multiple shifts, so raw scores are normalised before shortlisting. A raw score near the benchmark in an easy shift may normalise lower — judge yourself on consistent mock performance, not one paper.' },
              { icon: Gauge, tone: 'green', title: 'Zone choice is a real decision', body: 'The gap between the highest and lowest UR benchmarks above shows how much competition differs by zone. Choose a zone you can genuinely join and stay in, and prepare to that zone\u2019s benchmark.' },
            ].map((card) => (
              <div key={card.title} className={`${SEO_CARD} p-4 sm:p-5`}>
                <Chip tone={card.tone} icon={card.icon}>{card.title}</Chip>
                <p className="mt-2.5 text-[14px] text-[#475569] dark:text-[#CBD5E1] leading-relaxed">{card.body}</p>
              </div>
            ))}
          </div>
          <div className={`mt-4 ${SEO_CARD} p-5`}>
            <h3 className="text-[16px] font-bold text-[#111827] dark:text-[#F8FAFC]">A simple weekly routine to reach the safe score</h3>
            <ol className="mt-3 space-y-2 text-[14.5px] sm:text-[15px] text-[#475569] dark:text-[#CBD5E1] leading-relaxed list-decimal pl-5">
              <li>Take two full mock tests a week in real exam timing and note your score against your zone benchmark each time.</li>
              <li>After every mock, revise the topics behind your wrong and skipped questions before attempting the next test.</li>
              <li>Use topic-wise previous-year questions for weak subjects, and the daily quiz to keep General Awareness current.</li>
              <li>Once your mock scores stay above the benchmark consistently, shift to speed: fewer guesses, cleaner attempt order.</li>
            </ol>
          </div>
        </section>

        <section className={`mt-9 ${SEO_CARD} p-5 sm:p-6`}>
          <h2 className="text-[18px] font-bold text-[#111827] dark:text-[#F8FAFC]">Reach the safe score</h2>
          <div className="mt-3 grid grid-cols-1 sm:grid-cols-2 gap-3">
            <LinkTile href={page.examLink.href} onClick={nav(page.examLink.route)} icon={BookOpen} tone="navy" title={page.examLink.label} />
            <LinkTile href="/mock-tests" onClick={nav('mock-tests')} icon={Play} tone="orange" title="Full CBT mock tests" />
            <LinkTile href="/pyq-explorer" onClick={nav('pyq-explorer')} icon={FileText} tone="blue" title="Topic-wise previous-year questions (PYQs)" />
            <LinkTile href="/daily-quiz" onClick={nav('daily-quiz')} icon={CalendarDays} tone="green" title="Today's daily quiz (10 questions)" />
            <LinkTile href="/cutoff-predictor" onClick={nav('cutoff-predictor')} icon={Gauge} tone="amber" title="Cutoff Predictor — check your marks against real student data" />
            <LinkTile href="/tools/rrb-cutoff-competition-archive" onClick={nav('tools/rrb-cutoff-competition-archive')} icon={Scale} tone="blue" title="Zone cutoff & competition explorer tool" />
          </div>
          <h3 className="mt-5 text-[15px] font-bold text-[#111827] dark:text-[#F8FAFC]">Other exams&apos; cutoff benchmarks</h3>
          <ul className="mt-2.5 flex flex-wrap gap-2.5 text-[14px]">
            {OTHER_CUTOFF_LINKS.filter((l) => l.route !== routeKey).map((l) => (
              <li key={l.route}>
                <a
                  href={l.href}
                  onClick={nav(l.route)}
                  className="inline-block px-3.5 py-1.5 rounded-full bg-[#F8FAFC] dark:bg-[#1A202C] border border-[#DFE3E8] dark:border-[#2A3244] font-semibold text-[#111827] dark:text-[#F8FAFC] hover:border-[#EA580C] hover:text-[#C24E0A] dark:hover:text-[#FB923C] transition-colors"
                >
                  {l.label}
                </a>
              </li>
            ))}
          </ul>
        </section>

        <section className="mt-9">
          <h2 className="text-[20px] font-bold text-[#111827] dark:text-[#F8FAFC]">Frequently asked questions</h2>
          <div className={`mt-3 ${SEO_CARD} divide-y divide-[#E5E7EB] dark:divide-[#252B3B] overflow-hidden`}>
            {page.faqs.map((faq) => (
              <details key={faq.q} className="px-4 sm:px-5 py-4">
                <summary className="text-[15px] font-semibold text-[#111827] dark:text-[#F8FAFC] cursor-pointer marker:text-[#EA580C]">{faq.q}</summary>
                <p className="mt-2 text-[14.5px] sm:text-[15px] text-[#475569] dark:text-[#CBD5E1] leading-relaxed">{faq.a}</p>
              </details>
            ))}
          </div>
          <p className="mt-4 text-[13px] text-[#64748B] dark:text-[#94A3B8] leading-relaxed">
            RailwayPrep is an independent practice portal and is not affiliated with Indian Railways or the
            Railway Recruitment Boards. Official cutoffs are published only by your zone RRB with the result.
          </p>
        </section>
      </div>
    </div>
  );
}
