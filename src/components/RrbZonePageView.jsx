import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowRight,
  BellRing,
  Building2,
  ChevronRight,
  ExternalLink,
  FileCheck2,
  Globe,
  MapPin,
  Play,
  Search,
  Target,
} from 'lucide-react';
import {
  RRB_ZONE_SEO_ENTRIES,
  getRrbZoneSeoBySlug,
  matchNoticesForZone,
} from '../data/seoExpansionData';
import { CUTOFF_CATEGORIES, getCutoffBenchmark } from '../utils/cutoffCalculator';
import { trackEvent } from '../utils/googleServices';
import { fetchLatestLiveNotices } from '../utils/liveNoticesHelper';
import {
  buildBreadcrumbListSchema,
  buildFaqPageSchema,
  injectPageJsonLd,
} from '../utils/seoConfig';

const ZONE_CUTOFF_TRACKS = [
  { id: 'alp_cbt1', label: 'RRB ALP CBT-1', test: { title: 'RRB ALP CBT-1', maxMarks: 75 } },
  { id: 'alp_cbt2_a', label: 'RRB ALP CBT-2 Part A', test: { title: 'RRB ALP CBT-2 Part A', maxMarks: 100 } },
  { id: 'ntpc_ug', label: 'RRB NTPC UG CBT-1', test: { title: 'RRB NTPC UG', exam: 'RRB NTPC', maxMarks: 100 } },
  { id: 'ntpc_grad', label: 'RRB NTPC Graduate CBT-1', test: { title: 'RRB NTPC Graduate', exam: 'RRB NTPC Graduate', maxMarks: 100 } },
  { id: 'tech3', label: 'RRB Technician Gr-III', test: { title: 'RRB Technician Grade III', exam: 'Technician', maxMarks: 100 } },
  { id: 'groupd', label: 'RRB Group D Level-1', test: { title: 'RRB Group D Level-1', exam: 'Group D', maxMarks: 100 } },
];

// Exam preparation links shown on every zone page. Landing/cutoff links use
// SPA navigation; mock links are plain anchors so the ?exam= filter is read
// on load (the zone view's onNavigateTab does not carry mock-filter state).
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
  {
    title: 'RRB Technician',
    landing: { href: '/rrb-technician', route: 'rrb-technician', label: 'Technician pattern & syllabus' },
    mocks: [{ href: '/mock-tests?exam=tech3', label: 'Technician mock tests' }],
    cutoff: { href: '/rrb-technician-cutoff', route: 'rrb-technician-cutoff', label: 'Technician expected cutoff' },
  },
  {
    title: 'RPF SI & Constable',
    landing: { href: '/rrb-rpf', route: 'rrb-rpf', label: 'RPF pattern & syllabus' },
    mocks: [{ href: '/mock-tests?exam=ntpc-grad', label: 'Related-subject practice sets' }],
    cutoff: null,
  },
  {
    title: 'RRB JE',
    landing: { href: '/rrb-je', route: 'rrb-je', label: 'JE pattern & syllabus' },
    mocks: [{ href: '/mock-tests?exam=tech3', label: 'Related-subject practice sets' }],
    cutoff: null,
  },
];

const HUB_FAQS = [
  {
    q: 'How many RRB zones are there in India?',
    a: 'There are 21 Railway Recruitment Boards (RRBs) in India, including RRB Chennai, RRB Ranchi, RRB Prayagraj, RRB Patna, RRB Chandigarh, RRB Mumbai and RRB Secunderabad. Each board publishes its own vacancy, admit card and result updates on its official website.',
  },
  {
    q: 'Where can I find the official website of my RRB zone?',
    a: 'Select your zone from the directory on this page. Each zone page links directly to that board\'s official website and lists its latest notices, competition level and expected cutoff benchmarks.',
  },
  {
    q: 'Does the cutoff differ from one RRB zone to another?',
    a: 'Yes. Competition and vacancy counts differ across zones, so the expected safe score for the same exam is usually higher in high-competition zones. Zone pages on RailwayPrep show category-wise expected benchmarks for NTPC, ALP, Technician and Group D. These are estimates for preparation, not official cutoffs.',
  },
];

function tierBadgeClass(tier) {
  if (tier === 'Very High') return 'bg-[#FDECEC] text-[#9B2226] border-[#F3C2C2]';
  if (tier === 'High') return 'bg-[#FFF3E0] text-[#8A4B00] border-[#F0D3A8]';
  if (tier === 'Low') return 'bg-[#E6F4EA] text-[#1E7A46] border-[#BFE3CC]';
  return 'bg-[#EAF2F8] text-[#1D6FB8] border-[#C7DCEC]';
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
      q: `How do I download the ${zone.name} admit card and check the result?`,
      a: `Open the official ${zone.name} website (${zone.officialUrl}) and use the admit card (e-call letter) or result link for your CEN notification. You will need your registration number and date of birth. RailwayPrep exam pages linked on this page summarise the same updates with official links for all 21 zones.`,
    },
    {
      q: `Can I apply from ${zone.name} if I live in another state?`,
      a: `Yes. RRB recruitment is open to eligible candidates from across India; you choose one board while applying and your exam centre is allotted within that board's region. Compare competition level and expected cutoff benchmarks across zones on this page before choosing, and confirm the rules in the official notification.`,
    },
    {
      q: `What is the expected safe cutoff for ${zone.name} in RRB ALP and Group D?`,
      a: `${zone.name} falls in the ${zone.competition} competition tier. The expected UR safe-score benchmark on this page is about ${alpUr}/75 for ALP CBT-1 and about ${groupDUr}/100 for Group D Level-1. These are estimates for setting a preparation target, not official cutoffs; the official cutoff is published by ${zone.name} along with the result.`,
    },
  ];
}

export default function RrbZonePageView({
  activeZoneSlug = null,
  onSelectZoneSlug,
  onStartMock,
  onNavigateTab,
}) {
  const [notices, setNotices] = useState([]);
  const [loadingNotices, setLoadingNotices] = useState(true);
  const [showAllNotices, setShowAllNotices] = useState(false);
  const [updatedAt, setUpdatedAt] = useState('');
  const [query, setQuery] = useState('');
  const [tierFilter, setTierFilter] = useState('All');

  const activeZone = activeZoneSlug ? getRrbZoneSeoBySlug(activeZoneSlug) : null;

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

  // BreadcrumbList (+ FAQPage on a zone page) JSON-LD matching the visible
  // breadcrumb and FAQ section; the static generator emits the same schema.
  useEffect(() => {
    if (!activeZone) {
      return injectPageJsonLd([
        buildBreadcrumbListSchema([
          { name: 'Home', path: '/' },
          { name: 'RRB Zones', path: '/rrb' },
        ]),
        buildFaqPageSchema(HUB_FAQS),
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

  const { matchedNotices, showingGeneralFallback } = useMemo(() => {
    if (!activeZone) return { matchedNotices: [], showingGeneralFallback: false };
    const direct = matchNoticesForZone(notices, activeZone);
    if (direct.length > 0) {
      return { matchedNotices: direct.slice(0, 12), showingGeneralFallback: false };
    }
    return { matchedNotices: notices.slice(0, 8), showingGeneralFallback: true };
  }, [activeZone, notices]);

  const filteredDirectory = useMemo(() => {
    const q = query.trim().toLowerCase();
    return RRB_ZONE_SEO_ENTRIES.filter((z) => {
      if (tierFilter !== 'All' && z.competition !== tierFilter) return false;
      if (!q) return true;
      return `${z.code} ${z.name} ${z.states} ${z.railwayZone}`.toLowerCase().includes(q);
    });
  }, [query, tierFilter]);

  // Real hrefs for crawlers / open-in-new-tab; SPA navigation on plain click.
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
      <div className="bg-white text-[#1C2733]">
        <article className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-9">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-x-1 gap-y-1 text-[13px] text-[#5B6570]">
              <a href="/" onClick={nav('home')} className="hover:underline">Home</a>
              <ChevronRight className="w-3.5 h-3.5" aria-hidden="true" />
              <a href="/rrb" onClick={(e) => handleOpenZone(e, null)} className="hover:underline">RRB Zones</a>
              <ChevronRight className="w-3.5 h-3.5" aria-hidden="true" />
              <span className="text-[#1C2733] font-medium">{activeZone.name} ({activeZone.code})</span>
            </nav>
            <div className="flex items-center gap-2 text-[12px] font-semibold">
              <span className="px-2.5 py-0.5 rounded-full bg-[#F7F8FA] border border-[#DFE3E8] text-[#102A43] font-mono">
                Code: {activeZone.code}
              </span>
              <span className={`px-2.5 py-0.5 rounded-full border ${tierBadgeClass(activeZone.competition)}`}>
                {activeZone.competition} Competition
              </span>
            </div>
          </div>

          <header className="mt-3">
            <h1 className="text-[26px] sm:text-[32px] font-bold text-[#102A43] leading-tight">
              {activeZone.name} ({activeZone.code}) — Official Website, Vacancy, Admit Card, Result &amp; Cutoff
            </h1>
            <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-[14px] text-[#3D4A57]">
              <span className="inline-flex items-center gap-1.5">
                <Building2 className="w-4 h-4 text-[#5B6570]" aria-hidden="true" />
                {activeZone.railwayZone}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <MapPin className="w-4 h-4 text-[#5B6570]" aria-hidden="true" />
                {activeZone.states}
              </span>
            </div>
            <p className="mt-3 text-[15px] sm:text-base text-[#3D4A57] leading-relaxed max-w-3xl">
              The official website of {activeZone.name} is {activeZone.officialUrl}. {activeZone.name} is the
              Railway Recruitment Board for {activeZone.railwayZone} covering {activeZone.states}. This page
              links to its official website, vacancy, notification, admit card and result updates, lists the
              latest notices matched to this zone, and shows category-wise expected safe-score benchmarks for
              NTPC, ALP, Technician and Group D so you can set a preparation target. {activeZone.name} की आधिकारिक वेबसाइट, ताज़ा नोटिस
              और अपेक्षित कटऑफ बेंचमार्क नीचे दिए गए हैं।
            </p>

            <div className="mt-5 flex flex-col sm:flex-row sm:flex-wrap sm:items-center gap-2.5">
              <a
                href={activeZone.officialUrl}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => trackEvent('official_rrb_site_click', { rrb_code: activeZone.code })}
                className="inline-flex items-center justify-center gap-2 min-h-[44px] px-5 rounded-lg bg-[#102A43] text-white text-[15px] font-semibold hover:bg-[#1B3A5C]"
              >
                <Globe className="w-4 h-4" aria-hidden="true" />
                Open Official {activeZone.code} Website
                <ExternalLink className="w-4 h-4" aria-hidden="true" />
              </a>
              <button
                type="button"
                onClick={() => onStartMock?.()}
                className="inline-flex items-center justify-center gap-2 min-h-[44px] px-5 rounded-lg bg-[#F06414] text-white text-[15px] font-semibold hover:bg-[#D9550D] cursor-pointer"
              >
                <Play className="w-4 h-4" aria-hidden="true" />
                Attempt a Free CBT Mock
              </button>
              <a
                href="/daily-quiz"
                onClick={nav('daily-quiz')}
                className="inline-flex items-center justify-center gap-2 min-h-[44px] px-5 rounded-lg bg-white border border-[#C3CCD4] text-[#102A43] text-[15px] font-semibold hover:border-[#102A43]"
              >
                Today&apos;s Daily Quiz
              </a>
            </div>

            <div className="mt-4 flex flex-wrap gap-2 text-[13px] font-semibold">
              <span className="px-2.5 py-1 rounded-lg bg-[#E6F4EA] border border-[#BFE3CC] text-[#1E7A46]">
                ALP CBT-1 UR target: ~{zoneCutoffRows[0]?.cutoffs?.UR ?? activeZone.expectedCutoff}/75
              </span>
              <span className="px-2.5 py-1 rounded-lg bg-[#EAF2F8] border border-[#C7DCEC] text-[#1D6FB8]">
                Group D UR target: ~{zoneCutoffRows[5]?.cutoffs?.UR ?? 62}/100
              </span>
            </div>
          </header>

          {/* Zone at a glance + how to use this page */}
          <section className="mt-8 grid grid-cols-1 lg:grid-cols-2 gap-3" aria-label={`${activeZone.name} at a glance`}>
            <div className="border border-[#DFE3E8] rounded-lg p-4">
              <h2 className="text-[18px] font-bold text-[#102A43]">{activeZone.name} at a glance</h2>
              <dl className="mt-3 space-y-2.5 text-[15px]">
                <div className="flex flex-wrap gap-x-2"><dt className="font-semibold text-[#102A43]">Board:</dt><dd className="text-[#3D4A57]">{activeZone.name} ({activeZone.code})</dd></div>
                <div className="flex flex-wrap gap-x-2"><dt className="font-semibold text-[#102A43]">Railway:</dt><dd className="text-[#3D4A57]">{activeZone.railwayZone}</dd></div>
                <div className="flex flex-wrap gap-x-2"><dt className="font-semibold text-[#102A43]">Region covered:</dt><dd className="text-[#3D4A57]">{activeZone.states}</dd></div>
                <div className="flex flex-wrap gap-x-2"><dt className="font-semibold text-[#102A43]">Competition level:</dt><dd className="text-[#3D4A57]">{activeZone.competition}</dd></div>
                <div className="flex flex-wrap gap-x-2"><dt className="font-semibold text-[#102A43]">Official website:</dt><dd><a href={activeZone.officialUrl} target="_blank" rel="noopener noreferrer" className="font-semibold text-[#1D6FB8] hover:underline break-all">{activeZone.officialUrl}</a></dd></div>
              </dl>
              <p className="mt-3 text-[14px] text-[#5B6570] leading-relaxed">
                Free mock tests on RailwayPrep need no login to start. Pass Pro is ₹49 per year for all exams, with no auto-debit.
              </p>
            </div>
            <div className="border border-[#DFE3E8] rounded-lg p-4">
              <h2 className="text-[18px] font-bold text-[#102A43]">How to track {activeZone.code} updates</h2>
              <ol className="mt-3 space-y-2.5 text-[15px] text-[#3D4A57] leading-relaxed list-decimal pl-5">
                <li>Check the latest {activeZone.name} notices listed on this page.</li>
                <li>Open your exam below for vacancy, notification, admit card and result updates.</li>
                <li>Confirm dates and eligibility on the official {activeZone.code} website before applying.</li>
                <li>Set your target from the expected cutoff benchmarks, then practise with a free mock test.</li>
              </ol>
            </div>
          </section>

          {/* Exam preparation links */}
          <section className="mt-9">
            <h2 className="text-[20px] sm:text-[22px] font-bold text-[#102A43]">
              Prepare for exams recruited through {activeZone.name}
            </h2>
            <div className="mt-3 grid grid-cols-1 md:grid-cols-3 gap-3">
              {ZONE_EXAM_LINKS.map((exam) => (
                <div key={exam.title} className="border border-[#DFE3E8] rounded-lg p-4">
                  <h3 className="text-[16px] font-bold text-[#102A43]">{exam.title}</h3>
                  <ul className="mt-2.5 space-y-2 text-[15px]">
                    <li>
                      <a href={exam.landing.href} onClick={nav(exam.landing.route)} className="inline-flex flex-wrap items-center gap-1.5 font-semibold text-[#1D6FB8] hover:underline break-words">
                        {exam.landing.label} <ArrowRight className="w-4 h-4" aria-hidden="true" />
                      </a>
                    </li>
                    {exam.mocks.map((mock) => (
                      <li key={mock.href}>
                        <a href={mock.href} className="inline-flex flex-wrap items-center gap-1.5 font-semibold text-[#1D6FB8] hover:underline break-words">
                          {mock.label} <ArrowRight className="w-4 h-4" aria-hidden="true" />
                        </a>
                      </li>
                    ))}
                    {exam.cutoff && (
                    <li>
                      <a href={exam.cutoff.href} onClick={nav(exam.cutoff.route)} className="inline-flex flex-wrap items-center gap-1.5 font-semibold text-[#1D6FB8] hover:underline break-words">
                        {exam.cutoff.label} <ArrowRight className="w-4 h-4" aria-hidden="true" />
                      </a>
                    </li>
                    )}
                  </ul>
                </div>
              ))}
            </div>
            <p className="mt-3 text-[15px]">
              <a href="/pyq-explorer" onClick={nav('pyq-explorer')} className="font-semibold text-[#1D6FB8] hover:underline">
                Topic-wise previous-year questions (PYQs)
              </a>
              {' · '}
              <a href="/daily-quiz" onClick={nav('daily-quiz')} className="font-semibold text-[#1D6FB8] hover:underline">
                Today&apos;s daily quiz (10 questions)
              </a>
            </p>
          </section>

          {/* Vacancy / notification / admit card / result updates */}
          <section className="mt-9">
            <h2 className="text-[20px] sm:text-[22px] font-bold text-[#102A43]">
              {activeZone.name} vacancy, admit card and result updates
            </h2>
            <p className="mt-2 text-[15px] text-[#3D4A57] leading-relaxed">
              Track the latest {activeZone.name} recruitment updates exam-wise. Vacancy, notification, admit
              card and result information is summarised from official RRB notifications; always confirm dates
              and eligibility on the official {activeZone.name} website linked at the top of this page.
            </p>
            <div className="mt-3 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {[
                { base: 'rrb-ntpc', name: 'RRB NTPC' },
                { base: 'rrb-alp', name: 'RRB ALP' },
                { base: 'rrb-group-d', name: 'RRB Group D' },
                { base: 'rrb-rpf', name: 'RPF SI & Constable' },
                { base: 'rrb-technician', name: 'RRB Technician' },
                { base: 'rrb-je', name: 'RRB JE' },
              ].map((exam) => (
                <div key={exam.base} className="border border-[#DFE3E8] rounded-lg p-4">
                  <h3 className="text-[16px] font-bold text-[#102A43]">{exam.name}</h3>
                  <ul className="mt-2 flex flex-wrap gap-x-4 gap-y-2 text-[15px]">
                    {['vacancy', 'notification', 'admit-card', 'result'].map((kind) => (
                      <li key={kind}>
                        <a
                          href={`/${exam.base}-${kind}`}
                          onClick={nav(`${exam.base}-${kind}`)}
                          className="font-semibold text-[#1D6FB8] hover:underline capitalize"
                        >
                          {kind.replace('-', ' ')}
                        </a>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </section>

          {/* Category-wise expected safe cutoff table */}
          <section className="mt-9">
            <h2 className="text-[20px] sm:text-[22px] font-bold text-[#102A43] flex items-center gap-2">
              <Target className="w-5 h-5 text-[#B34A08]" aria-hidden="true" />
              {activeZone.name} Expected Safe Cutoff Benchmarks
            </h2>
            <p className="mt-2 text-[15px] text-[#3D4A57] leading-relaxed">
              Category-wise (UR / OBC / EWS / SC / ST) safe-score targets for ALP, NTPC, Technician Grade-III
              and Group D at this zone&apos;s {activeZone.competition} competition level. These are{' '}
              <strong>expected benchmarks (estimates)</strong> for preparation, not official RRB cutoffs.
            </p>
            <div className="mt-3 border border-[#DFE3E8] rounded-lg overflow-x-auto">
              <table className="w-full text-[15px] min-w-[640px]">
                <thead>
                  <tr className="border-b border-[#DFE3E8] bg-[#F7F8FA] text-left">
                    <th scope="col" className="px-3 sm:px-4 py-2.5 font-semibold text-[#102A43]">Exam stage</th>
                    <th scope="col" className="px-3 sm:px-4 py-2.5 font-semibold text-[#102A43] text-right">Max marks</th>
                    {CUTOFF_CATEGORIES.map((cat) => (
                      <th key={cat} scope="col" className="px-3 sm:px-4 py-2.5 font-semibold text-[#102A43] text-right">{cat}</th>
                    ))}
                    <th scope="col" className="px-3 sm:px-4 py-2.5 font-semibold text-[#102A43] text-right">vs All-India</th>
                  </tr>
                </thead>
                <tbody>
                  {zoneCutoffRows.map((row) => (
                    <tr key={row.id} className="border-b border-[#EEF1F4] last:border-0">
                      <td className="px-3 sm:px-4 py-2.5 font-semibold text-[#102A43]">{row.label}</td>
                      <td className="px-3 sm:px-4 py-2.5 text-right tabular-nums text-[#3D4A57]">{row.maxMarks}</td>
                      {CUTOFF_CATEGORIES.map((cat) => (
                        <td key={cat} className="px-3 sm:px-4 py-2.5 text-right tabular-nums font-semibold">
                          {row.cutoffs?.[cat]}
                        </td>
                      ))}
                      <td className="px-3 sm:px-4 py-2.5 text-right font-semibold">
                        {row.deltaUr === 0 ? (
                          <span className="text-[#5B6570]">Baseline</span>
                        ) : row.deltaUr > 0 ? (
                          <span className="text-[#9B2226]">+{row.deltaUr} higher</span>
                        ) : (
                          <span className="text-[#1E7A46]">{row.deltaUr} easier</span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <p className="mt-2 text-[13px] text-[#5B6570] leading-relaxed">
              ALP CBT-2 Part B (ITI trade test) has a fixed official qualifying rule of 35% for all zones and
              categories.
            </p>
            <p className="mt-3 flex flex-wrap gap-x-4 gap-y-2 text-[15px]">
              <a href="/tools/rrb-cutoff-competition-archive" onClick={nav('tools/rrb-cutoff-competition-archive')} className="font-semibold text-[#1D6FB8] hover:underline">
                Compare all zones&apos; cutoffs
              </a>
              <a href="/rrb-technician-cutoff" onClick={nav('rrb-technician-cutoff')} className="font-semibold text-[#1D6FB8] hover:underline">
                Technician expected cutoff
              </a>
            </p>
          </section>

          {/* Live notices */}
          <section className="mt-9">
            <div className="flex flex-wrap items-end justify-between gap-2">
              <div>
                <h2 className="text-[20px] sm:text-[22px] font-bold text-[#102A43] flex items-center gap-2">
                  <BellRing className="w-5 h-5 text-[#B34A08]" aria-hidden="true" />
                  {showingGeneralFallback
                    ? `Latest RRB Notices (check the ${activeZone.code} portal above)`
                    : `${activeZone.name} Latest Notices`}
                </h2>
                <p className="mt-1 text-[14px] text-[#5B6570]">
                  {updatedAt ? `Auto-synced ${updatedAt.slice(0, 10)}` : 'Live RRB notice feed'}
                </p>
              </div>
              <a
                href="/tools/rrb-admit-card-links"
                onClick={nav('tools/rrb-admit-card-links')}
                className="min-h-[44px] px-4 py-2 rounded-lg bg-[#F06414] hover:bg-[#D9570E] text-white text-[14px] font-bold inline-flex items-center justify-center gap-1 text-center"
              >
                Admit card &amp; notice hub <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </a>
            </div>

            {loadingNotices ? (
              <div className="mt-3 space-y-2.5 min-h-[340px]" aria-busy="true" aria-label="Loading RRB notices">
                {[0, 1, 2, 3].map((i) => (
                  <div key={i} className="h-[78px] rounded-lg rp-shimmer" />
                ))}
              </div>
            ) : matchedNotices.length > 0 ? (
              <div className="mt-3 space-y-2.5 min-h-[340px]">
                {(showAllNotices ? matchedNotices : matchedNotices.slice(0, 4)).map((n) => (
                  <div
                    key={n.uid}
                    className="p-4 rounded-lg border border-l-[6px] border-[#F0C9A8] border-l-[#F06414] bg-[#FFF7EF] shadow-[0_1px_3px_rgba(16,42,67,0.08)] flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                  >
                    <div className="space-y-1 min-w-0">
                      <div className="flex flex-wrap items-center gap-2 text-[12px] font-semibold">
                        <span className="px-2 py-0.5 rounded bg-[#EAF2F8] text-[#1D6FB8] border border-[#C7DCEC]">
                          {n.source}
                        </span>
                        {n.cen && (
                          <span className="px-2 py-0.5 rounded bg-[#FFF3E0] text-[#8A4B00] border border-[#F0D3A8]">
                            CEN {n.cen}
                          </span>
                        )}
                        <span className="text-[#5B6570]">{n.published}</span>
                      </div>
                      <div className="text-[15px] font-bold leading-snug text-[#102A43] break-words">{n.headline}</div>
                    </div>
                    {n.link && (
                      <a
                        href={n.link}
                        target="_blank"
                        rel="noopener noreferrer"
                        onClick={() => trackEvent('official_notice_link_click', { source: n.source, cen: n.cen || 'na' })}
                        className="min-h-[44px] w-full sm:w-auto justify-center px-4 py-2 rounded-lg bg-[#102A43] hover:bg-[#1B3A5C] text-white font-bold text-[14px] inline-flex items-center gap-1.5 shrink-0 text-center"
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
                    className="w-full py-2.5 rounded-lg bg-white border border-[#DFE3E8] text-[14px] font-semibold text-[#1D6FB8] cursor-pointer hover:border-[#102A43]"
                  >
                    {showAllNotices ? 'Show fewer notices' : `Show all ${matchedNotices.length} notices`}
                  </button>
                )}
              </div>
            ) : (
              <p className="mt-3 p-4 rounded-lg border border-[#DFE3E8] text-[15px] text-[#3D4A57]">
                {activeZone.name} के ताज़ा अपडेट्स देखने के लिए ऊपर दिए गए आधिकारिक पोर्टल बटन पर क्लिक करें।
              </p>
            )}
          </section>

          {/* Answer key checkers */}
          <section className="mt-9 border border-l-[6px] border-[#F0C9A8] border-l-[#B42318] bg-[#FFF7EF] shadow-[0_2px_8px_rgba(16,42,67,0.10)] rounded-lg p-4 sm:p-5">
            <h2 className="text-[19px] sm:text-[20px] font-extrabold text-[#102A43] flex flex-wrap items-center gap-2">
              <FileCheck2 className="w-5 h-5 text-[#B34A08]" aria-hidden="true" />
              Check your {activeZone.name} ({activeZone.code}) answer key score
            </h2>
            <p className="mt-2 text-[15px] text-[#3D4A57] leading-relaxed">
              After your exam, paste your Digialm answer key URL to check your score and zone rank for{' '}
              {activeZone.code}:
            </p>
            <ul className="mt-3 grid grid-cols-1 min-[430px]:grid-cols-2 sm:flex sm:flex-wrap gap-2 text-[14px]">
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
                    className="inline-flex items-center justify-center min-h-[44px] px-3.5 py-2 rounded-lg bg-white border border-[#C3CCD4] font-bold text-[#1D6FB8] hover:border-[#102A43] text-center break-words"
                  >
                    {item.label}
                  </a>
                </li>
              ))}
            </ul>
          </section>

          {/* FAQs (matches FAQPage JSON-LD) */}
          <section className="mt-9">
            <h2 className="text-[20px] font-bold text-[#102A43]">
              {activeZone.name} ({activeZone.code}) Frequently Asked Questions
            </h2>
            <div className="mt-3 border border-[#DFE3E8] rounded-lg divide-y divide-[#EEF1F4]">
              {zoneFaqs.map((faq, i) => (
                <details key={faq.q} open={i === 0} className="px-4 py-3">
                  <summary className="text-[15px] font-semibold text-[#1C2733] cursor-pointer">{faq.q}</summary>
                  <p className="mt-2 text-[15px] text-[#3D4A57] leading-relaxed">
                    {faq.a.split(activeZone.officialUrl).map((part, j, arr) => (
                      <React.Fragment key={j}>
                        {part}
                        {j < arr.length - 1 && (
                          <a
                            href={activeZone.officialUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="font-semibold text-[#1D6FB8] hover:underline break-all"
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
            <p className="mt-4 text-[13px] text-[#5B6570] leading-relaxed">
              RailwayPrep is an independent practice portal and is not affiliated with Indian Railways or the
              Railway Recruitment Boards. Always verify notifications, dates and eligibility on the official{' '}
              {activeZone.name} website linked above.
            </p>
          </section>

          {/* Other zones */}
          <section className="mt-9">
            <h2 className="text-[18px] font-bold text-[#102A43]">Explore other RRB zones</h2>
            <ul className="mt-3 flex flex-wrap gap-2 text-[14px]">
              {RRB_ZONE_SEO_ENTRIES.map((z) => {
                const isCurrent = z.slug === activeZone.slug;
                return (
                  <li key={z.code}>
                    <a
                      href={z.path}
                      onClick={(e) => handleOpenZone(e, z.slug)}
                      aria-current={isCurrent ? 'page' : undefined}
                      className={`inline-block px-3 py-1.5 rounded-lg font-semibold border ${
                        isCurrent
                          ? 'bg-[#102A43] text-white border-[#102A43]'
                          : 'bg-white border-[#C3CCD4] text-[#102A43] hover:border-[#102A43]'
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

  // /rrb index directory view
  return (
    <div className="bg-white text-[#1C2733]">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-9">
        <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-x-1 gap-y-1 text-[13px] text-[#5B6570]">
          <a href="/" onClick={nav('home')} className="hover:underline">Home</a>
          <ChevronRight className="w-3.5 h-3.5" aria-hidden="true" />
          <span className="text-[#1C2733] font-medium">RRB Zones</span>
        </nav>

        <h1 className="mt-3 text-[26px] sm:text-[32px] font-bold text-[#102A43] leading-tight">
          All 21 RRB Zones (RRB All Zone) — Official Websites, Vacancy, Admit Card, Result &amp; Cutoff
        </h1>
        <p className="mt-3 text-[15px] sm:text-base text-[#3D4A57] leading-relaxed max-w-3xl">
          There are 21 Railway Recruitment Boards (RRBs) in India, including RRB Chennai, RRB Ranchi and RRB
          Prayagraj. Choose your zone to open its official website link, vacancy, admit card and result
          updates, see its competition level, and check expected safe-score benchmarks for NTPC, ALP and
          Group D. अपने RRB ज़ोन का चयन करें —
          आधिकारिक वेबसाइट लिंक और अपेक्षित कटऑफ देखें।
        </p>

        <div className="mt-6 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex flex-wrap gap-2 text-[14px]">
            {['All', 'Very High', 'High', 'Moderate', 'Low'].map((tier) => (
              <button
                key={tier}
                type="button"
                onClick={() => setTierFilter(tier)}
                className={`px-3.5 py-1.5 rounded-lg font-semibold border cursor-pointer ${
                  tierFilter === tier
                    ? 'bg-[#102A43] text-white border-[#102A43]'
                    : 'bg-white border-[#C3CCD4] text-[#102A43] hover:border-[#102A43]'
                }`}
              >
                {tier}
              </button>
            ))}
          </div>

          <div className="relative w-full sm:w-72">
            <Search className="w-4 h-4 text-[#5B6570] absolute left-3 top-1/2 -translate-y-1/2" aria-hidden="true" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search Patna, Prayagraj, PRYJ..."
              aria-label="Search RRB zones"
              className="w-full pl-9 pr-4 py-2.5 rounded-lg bg-white border border-[#C3CCD4] text-[15px] text-[#1C2733] placeholder:text-[#5B6570] focus:outline-none focus:border-[#102A43]"
            />
          </div>
        </div>

        <div className="mt-5 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
          {filteredDirectory.map((z) => (
            <a
              key={z.code}
              href={z.path}
              onClick={(e) => handleOpenZone(e, z.slug)}
              className="min-w-0 p-4 rounded-lg border border-[#DFE3E8] hover:border-[#102A43] flex flex-col justify-between gap-4"
            >
              <div className="space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <span className="px-2.5 py-0.5 rounded-lg bg-[#F7F8FA] border border-[#DFE3E8] text-[#102A43] font-mono text-[12px] font-bold">
                    {z.code}
                  </span>
                  <span className={`px-2.5 py-0.5 rounded-full text-[12px] font-semibold border ${tierBadgeClass(z.competition)}`}>
                    {z.competition}
                  </span>
                </div>
                <h2 className="text-[17px] font-bold text-[#102A43]">{z.name}</h2>
                <p className="text-[14px] text-[#3D4A57] leading-relaxed">
                  {z.railwayZone} • {z.states}
                </p>
                <div className="text-[13px] font-mono text-[#1D6FB8] break-all">{z.officialUrl}</div>
              </div>

              <div className="pt-3 border-t border-[#EEF1F4] flex items-center justify-between text-[14px]">
                <span className="text-[#3D4A57]">
                  Safe baseline: <strong className="text-[#1E7A46]">{z.expectedCutoff}+</strong>
                </span>
                <span className="font-semibold text-[#1D6FB8] inline-flex items-center gap-1">
                  View zone <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </span>
              </div>
            </a>
          ))}
        </div>
        {filteredDirectory.length === 0 && (
          <p className="mt-5 text-[15px] text-[#3D4A57]">No RRB zone matches your search. Try a city name or zone code.</p>
        )}

        <section className="mt-10">
          <h2 className="text-[20px] font-bold text-[#102A43]">RRB Zones — Frequently Asked Questions</h2>
          <div className="mt-3 border border-[#DFE3E8] rounded-lg divide-y divide-[#EEF1F4]">
            {HUB_FAQS.map((faq, i) => (
              <details key={faq.q} open={i === 0} className="px-4 py-3">
                <summary className="text-[15px] font-semibold text-[#1C2733] cursor-pointer">{faq.q}</summary>
                <p className="mt-2 text-[15px] text-[#3D4A57] leading-relaxed">{faq.a}</p>
              </details>
            ))}
          </div>
          <p className="mt-4 text-[13px] text-[#5B6570] leading-relaxed">
            RailwayPrep is an independent practice portal and is not affiliated with Indian Railways or the
            Railway Recruitment Boards. Always verify notifications, dates and eligibility on the official
            zone website.
          </p>
        </section>
      </div>
    </div>
  );
}
