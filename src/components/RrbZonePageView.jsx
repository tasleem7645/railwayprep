import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  BellRing,
  Building2,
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

const ZONE_CUTOFF_TRACKS = [
  { id: 'alp_cbt1', label: 'RRB ALP CBT-1', test: { title: 'RRB ALP CBT-1', maxMarks: 75 } },
  { id: 'alp_cbt2_a', label: 'RRB ALP CBT-2 Part A', test: { title: 'RRB ALP CBT-2 Part A', maxMarks: 100 } },
  { id: 'ntpc_ug', label: 'RRB NTPC UG CBT-1', test: { title: 'RRB NTPC UG', exam: 'RRB NTPC', maxMarks: 100 } },
  { id: 'ntpc_grad', label: 'RRB NTPC Graduate CBT-1', test: { title: 'RRB NTPC Graduate', exam: 'RRB NTPC Graduate', maxMarks: 100 } },
  { id: 'tech3', label: 'RRB Technician Gr-III', test: { title: 'RRB Technician Grade III', exam: 'Technician', maxMarks: 100 } },
  { id: 'groupd', label: 'RRB Group D Level-1', test: { title: 'RRB Group D Level-1', exam: 'Group D', maxMarks: 100 } },
];

function tierBadgeClass(tier) {
  if (tier === 'Very High') return 'bg-rose-500/15 text-rose-300 border-rose-500/35';
  if (tier === 'High') return 'bg-amber-500/15 text-amber-300 border-amber-500/35';
  if (tier === 'Low') return 'bg-emerald-500/15 text-emerald-300 border-emerald-500/35';
  return 'bg-sky-500/15 text-sky-300 border-sky-500/35';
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

  const handleOpenZone = (e, slug) => {
    if (e) e.preventDefault();
    onSelectZoneSlug?.(slug);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  if (activeZone) {
    return (
      <article className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10 space-y-7">
        {/* Top Breadcrumb */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <a
            href="/rrb"
            onClick={(e) => handleOpenZone(e, null)}
            className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-300 hover:text-teal-300 transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>All 21 Official RRB Zones Directory</span>
          </a>
          <div className="flex items-center gap-2 text-[11px] font-bold">
            <span className="px-2.5 py-0.5 rounded-full bg-teal-500/15 border border-teal-500/35 text-teal-300 font-mono">
              Code: {activeZone.code}
            </span>
            <span className={`px-2.5 py-0.5 rounded-full border ${tierBadgeClass(activeZone.competition)}`}>
              {activeZone.competition} Competition
            </span>
          </div>
        </div>

        {/* Zone Header Card */}
        <header className="rounded-3xl bg-gradient-to-br from-[#0D1528] via-[#0B1120] to-slate-950 border border-slate-800 p-6 sm:p-8 shadow-2xl space-y-4">
          <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-5">
            <div className="space-y-2.5">
              <h1 className="text-2xl sm:text-3xl font-black text-white tracking-tight">
                {activeZone.name} ({activeZone.code}) — Admit Card, Live Notices &amp; Safe Cutoff 2026
              </h1>
              <div className="flex flex-wrap items-center gap-4 text-xs text-slate-300">
                <span className="inline-flex items-center gap-1.5">
                  <Building2 className="w-3.5 h-3.5 text-teal-400" />
                  <span>{activeZone.railwayZone}</span>
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <MapPin className="w-3.5 h-3.5 text-amber-400" />
                  <span>{activeZone.states}</span>
                </span>
              </div>
              <p className="text-xs sm:text-sm text-slate-400 max-w-3xl leading-relaxed">
                {activeZone.name} आधिकारिक वेबसाइट ({activeZone.officialUrl}), सभी 5 प्रमुख रेलवे CBT परीक्षाओं के श्रेणी-वार Expected Safe Cutoff (UR / OBC / EWS / SC / ST) और लाइव एडमिट कार्ड / DV नोटिस अपडेट।
              </p>
              <div className="flex flex-wrap items-center gap-2 pt-0.5 text-[11px]">
                <span className="px-2.5 py-1 rounded-lg bg-emerald-500/12 border border-emerald-500/30 text-emerald-300 font-bold">
                  ALP CBT-1 UR Target: ~{zoneCutoffRows[0]?.cutoffs?.UR ?? activeZone.expectedCutoff}/75
                </span>
                <span className="px-2.5 py-1 rounded-lg bg-cyan-500/12 border border-cyan-500/30 text-cyan-300 font-bold">
                  Group D UR Target: ~{zoneCutoffRows[5]?.cutoffs?.UR ?? 62}/100
                </span>
              </div>
            </div>

            <a
              href={activeZone.officialUrl}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => trackEvent('official_rrb_site_click', { rrb_code: activeZone.code })}
              className="px-4 py-3 rounded-xl bg-teal-500 hover:bg-teal-400 text-slate-950 font-black text-xs inline-flex items-center justify-center gap-2 shrink-0 shadow-lg"
            >
              <Globe className="w-4 h-4" />
              <span>Open Official {activeZone.code} Website</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
          </div>

          <div className="pt-2 flex flex-wrap gap-2.5">
            <button
              type="button"
              onClick={() => onStartMock?.()}
              className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-500 text-slate-950 font-black text-xs inline-flex items-center gap-1.5 cursor-pointer"
            >
              <Play className="w-3.5 h-3.5 fill-slate-950" />
              <span>Attempt Free CBT Shift Mock</span>
            </button>
            <button
              type="button"
              onClick={() => {
                onNavigateTab?.('tools/rrb-answer-key-calculator', '');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className="px-4 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-700 text-teal-300 font-bold text-xs inline-flex items-center gap-1.5 cursor-pointer"
            >
              <FileCheck2 className="w-3.5 h-3.5" />
              <span>Answer Key Score Checker</span>
            </button>
            <button
              type="button"
              onClick={() => {
                onNavigateTab?.('tools/rrb-cutoff-competition-archive', '');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className="px-4 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-700 text-slate-200 font-bold text-xs inline-flex items-center gap-1.5 cursor-pointer"
            >
              <Target className="w-3.5 h-3.5 text-amber-400" />
              <span>Compare All Zones Cutoff</span>
            </button>
          </div>
        </header>

        {/* Category-wise Expected Safe Cutoff Table */}
        <section className="rounded-3xl bg-slate-900/75 border border-slate-800 p-6 sm:p-8 space-y-4">
          <div>
            <h2 className="text-lg sm:text-xl font-black text-white flex items-center gap-2">
              <Target className="w-5 h-5 text-teal-400" />
              <span>{activeZone.name} Category-Wise Expected Safe Cutoff Benchmarks</span>
            </h2>
            <p className="text-xs text-slate-400 mt-1">
              ALP, NTPC, Technician Grade-III व Group D के लिए {activeZone.competition} प्रतिस्पर्धा स्तर के अनुसार सुरक्षित लक्ष्य स्कोर (Normalized / Raw Target):
            </p>
          </div>

          <div className="overflow-x-auto rounded-2xl border border-slate-800">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-950 text-slate-400 uppercase text-[10px]">
                <tr>
                  <th className="py-3 px-4">Exam Stage</th>
                  <th className="py-3 px-4">Max Marks</th>
                  {CUTOFF_CATEGORIES.map((cat) => (
                    <th key={cat} className="py-3 px-4">{cat}</th>
                  ))}
                  <th className="py-3 px-4">vs All-India</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/80 bg-slate-950/50">
                {zoneCutoffRows.map((row) => (
                  <tr key={row.id} className="hover:bg-slate-900/60">
                    <td className="py-3 px-4 font-bold text-white">{row.label}</td>
                    <td className="py-3 px-4 text-slate-400">{row.maxMarks}</td>
                    {CUTOFF_CATEGORIES.map((cat) => (
                      <td key={cat} className="py-3 px-4 font-black text-emerald-300">
                        {row.cutoffs?.[cat]}
                      </td>
                    ))}
                    <td className="py-3 px-4 font-bold">
                      {row.deltaUr === 0 ? (
                        <span className="text-slate-400">Baseline</span>
                      ) : row.deltaUr > 0 ? (
                        <span className="text-rose-300">+{row.deltaUr} higher</span>
                      ) : (
                        <span className="text-emerald-300">{row.deltaUr} easier</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <p className="text-[11px] text-slate-500">
            *ALP CBT-2 Part B (ITI Trade Test) के लिए सभी ज़ोन व श्रेणियों में न्यूनतम 35% (Qualifying) अनिवार्य है।
          </p>
        </section>

        {/* Live Notices Section */}
        <section className="rounded-3xl bg-slate-900/75 border border-slate-800 p-6 sm:p-8 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-lg sm:text-xl font-black text-white flex items-center gap-2">
                <BellRing className="w-5 h-5 text-rose-400" />
                <span>
                  {showingGeneralFallback
                    ? `Latest RRB Official Notices (Check ${activeZone.code} Portal Above)`
                    : `${activeZone.name} Live Official Notices & PDFs`}
                </span>
              </h2>
              <p className="text-xs text-slate-400 mt-0.5">
                {updatedAt ? `Auto-synced ${updatedAt.slice(0, 10)}` : 'Live RRB Notice Radar Feed'}
              </p>
            </div>
            <a
              href="/tools/rrb-admit-card-links"
              onClick={(e) => {
                e.preventDefault();
                onNavigateTab?.('tools/rrb-admit-card-links', '');
              }}
              className="text-xs font-bold text-teal-300 hover:underline inline-flex items-center gap-1"
            >
              <span>Full Admit Card &amp; Notice Hub</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </a>
          </div>

          {loadingNotices ? (
            <div className="space-y-2.5 min-h-[340px]" aria-busy="true" aria-label="Loading RRB notices">
              {[0, 1, 2, 3].map((i) => (
                <div key={i} className="h-[78px] rounded-2xl rp-shimmer" />
              ))}
            </div>
          ) : matchedNotices.length > 0 ? (
            <div className="space-y-2.5 min-h-[340px]">
              {(showAllNotices ? matchedNotices : matchedNotices.slice(0, 4)).map((n) => (
                <div
                  key={n.uid}
                  className="p-4 rounded-2xl bg-slate-950/90 border border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                >
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2 text-[10px] font-black">
                      <span className="px-2 py-0.5 rounded bg-teal-500/15 text-teal-300 border border-teal-500/30">
                        {n.source}
                      </span>
                      {n.cen && (
                        <span className="px-2 py-0.5 rounded bg-amber-500/15 text-amber-300 border border-amber-500/30">
                          CEN {n.cen}
                        </span>
                      )}
                      <span className="text-slate-400">{n.published}</span>
                    </div>
                    <div className="text-xs sm:text-sm font-bold text-white">{n.headline}</div>
                  </div>
                  {n.link && (
                    <a
                      href={n.link}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={() => trackEvent('official_notice_link_click', { source: n.source, cen: n.cen || 'na' })}
                      className="px-3.5 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-700 text-teal-300 font-bold text-xs inline-flex items-center gap-1.5 shrink-0"
                    >
                      <span>Open Notice</span>
                      <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                  )}
                </div>
              ))}
              {matchedNotices.length > 4 && (
                <button
                  type="button"
                  onClick={() => setShowAllNotices((v) => !v)}
                  className="w-full py-2.5 rounded-xl bg-slate-950 hover:bg-slate-800 border border-slate-800 text-xs font-bold text-teal-300 cursor-pointer transition-colors"
                >
                  {showAllNotices
                    ? 'Show Fewer Notices'
                    : `Show All ${matchedNotices.length} Notices`}
                </button>
              )}
            </div>
          ) : (
            <div className="p-5 rounded-2xl bg-slate-950 border border-slate-800 text-xs text-slate-400">
              {activeZone.name} के ताज़ा अपडेट्स देखने के लिए ऊपर दिए आधिकारिक पोर्टल बटन पर क्लिक करें।
            </div>
          )}
        </section>

        {/* Exam-Wise Answer Key Checkers for This RRB Zone */}
        <section className="rounded-3xl bg-gradient-to-br from-slate-900 via-[#0C1324] to-teal-950/30 border border-teal-500/30 p-6 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="text-base font-black text-white">
              Check {activeZone.name} ({activeZone.code}) Live Shift Rank &amp; Answer Key
            </h3>
            <span className="text-[11px] text-teal-300 font-bold">Instant Digialm URL &amp; .HTML Parser</span>
          </div>
          <p className="text-xs text-slate-300 leading-relaxed">
            {activeZone.name} ज़ोन से परीक्षा देने के बाद अपनी Digialm Answer Key URL पेस्ट करके सीधे {activeZone.code} Zone Rank, Shift Category Zone Rank और 35% Trade Eligibility जांचें:
          </p>
          <div className="flex flex-wrap gap-2">
            {[
              { href: '/tools/rrb-alp-answer-key-calculator', route: 'tools/rrb-alp-answer-key-calculator', label: `ALP CBT-1/2 (${activeZone.code})` },
              { href: '/tools/rrb-ntpc-answer-key-calculator', route: 'tools/rrb-ntpc-answer-key-calculator', label: `NTPC Grad/UG (${activeZone.code})` },
              { href: '/tools/rrb-group-d-answer-key-calculator', route: 'tools/rrb-group-d-answer-key-calculator', label: `Group D Level-1 (${activeZone.code})` },
              { href: '/tools/rrb-technician-je-answer-key-calculator', route: 'tools/rrb-technician-je-answer-key-calculator', label: `Technician / JE (${activeZone.code})` },
              { href: '/tools/rrb-answer-key-calculator', route: 'tools/rrb-answer-key-calculator', label: 'All-in-One Answer Key Checker' },
            ].map((item) => (
              <a
                key={item.route}
                href={item.href}
                onClick={(e) => {
                  e.preventDefault();
                  onNavigateTab?.(item.route, '');
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                className="px-3 py-1.5 rounded-xl bg-slate-950 hover:bg-slate-800 border border-slate-800 hover:border-teal-500/50 text-xs font-bold text-teal-300 transition-colors"
              >
                {item.label} →
              </a>
            ))}
          </div>
        </section>

        {/* Zone FAQs (matches FAQPage JSON-LD) */}
        <section className="rounded-3xl bg-slate-900/75 border border-slate-800 p-6 space-y-3">
          <h3 className="text-base font-black text-white">
            {activeZone.name} ({activeZone.code}) Frequently Asked Questions
          </h3>
          <div className="space-y-2.5 text-xs">
            <details open className="rp-details-panel rounded-2xl bg-slate-950/75 border border-slate-800 p-4">
              <summary className="font-bold text-white cursor-pointer">
                What is the official website of {activeZone.name} ({activeZone.code})?
              </summary>
              <p className="text-slate-300 mt-2 leading-relaxed">
                The verified official website of {activeZone.name} is{' '}
                <a href={activeZone.officialUrl} target="_blank" rel="noopener noreferrer" className="text-teal-300 underline font-semibold">
                  {activeZone.officialUrl}
                </a>
                , serving {activeZone.railwayZone} ({activeZone.states}).
              </p>
            </details>
            <details className="rp-details-panel rounded-2xl bg-slate-950/75 border border-slate-800 p-4">
              <summary className="font-bold text-white cursor-pointer">
                What is the expected safe cutoff for {activeZone.name} in RRB ALP and Group D?
              </summary>
              <p className="text-slate-300 mt-2 leading-relaxed">
                {activeZone.name} falls in the {activeZone.competition} competition tier. Expected UR safe benchmark is ~
                {zoneCutoffRows[0]?.cutoffs?.UR ?? activeZone.expectedCutoff}/75 for ALP CBT-1 and ~
                {zoneCutoffRows[5]?.cutoffs?.UR ?? 62}/100 for Group D Level-1 (plus 35% mandatory in ALP CBT-2 Part B Trade Test).
              </p>
            </details>
          </div>
        </section>

        {/* All 21 RRB Zones Internal Links */}
        <section className="rounded-3xl bg-slate-900/50 border border-slate-800/80 p-6 space-y-4">
          <h3 className="text-base font-black text-white">Explore Other Official RRB Zones</h3>
          <div className="flex flex-wrap gap-2">
            {RRB_ZONE_SEO_ENTRIES.map((z) => {
              const isCurrent = z.slug === activeZone.slug;
              return (
                <a
                  key={z.code}
                  href={z.path}
                  onClick={(e) => handleOpenZone(e, z.slug)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition-all ${
                    isCurrent
                      ? 'bg-teal-500 text-slate-950 border-teal-400 font-black'
                      : 'bg-slate-950 border-slate-800 text-slate-300 hover:text-teal-300 hover:border-teal-500/40'
                  }`}
                >
                  {z.name} ({z.code})
                </a>
              );
            })}
          </div>
        </section>
      </article>
    );
  }

  // /rrb Index Directory View
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <div className="text-center max-w-3xl mx-auto space-y-2.5">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-teal-500/12 border border-teal-500/30 text-teal-300 font-bold text-xs">
          <Globe className="w-3.5 h-3.5 text-teal-400" />
          <span>21 Regional Railway Recruitment Boards Directory</span>
        </div>
        <h1 className="font-display text-3xl sm:text-4xl font-extrabold text-white tracking-tight">
          All 21 RRB Zones:{' '}
          <span className="text-teal-400">Official Portals, Cutoffs &amp; Notices</span>
        </h1>
        <p className="text-xs sm:text-sm text-slate-400">
          अपने RRB ज़ोन का चयन करें — आधिकारिक वेबसाइट लिंक, प्रतिस्पर्धा स्तर (Very High / High / Moderate / Low), और ALP/NTPC/Group D Safe Cutoff देखें।
        </p>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-3">
        <div className="flex flex-wrap gap-2 text-xs">
          {['All', 'Very High', 'High', 'Moderate', 'Low'].map((tier) => (
            <button
              key={tier}
              type="button"
              onClick={() => setTierFilter(tier)}
              className={`px-3.5 py-1.5 rounded-xl font-bold border cursor-pointer ${
                tierFilter === tier
                  ? 'bg-teal-500 text-slate-950 border-teal-400 font-black'
                  : 'bg-slate-900 border-slate-800 text-slate-300 hover:text-white'
              }`}
            >
              {tier}
            </button>
          ))}
        </div>

        <div className="relative w-full sm:w-72">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search Patna, Prayagraj, PRYJ..."
            className="w-full pl-9 pr-4 py-2 rounded-xl bg-slate-900 border border-slate-800 text-xs text-slate-200 placeholder:text-slate-500 focus:outline-none focus:border-teal-500"
          />
        </div>
      </div>

      {/* 21 RRB Zone Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {filteredDirectory.map((z) => (
          <a
            key={z.code}
            href={z.path}
            onClick={(e) => handleOpenZone(e, z.slug)}
            className="p-5 rounded-3xl bg-slate-900/80 hover:bg-slate-900 border border-slate-800 hover:border-teal-500/45 transition-all shadow-lg flex flex-col justify-between gap-4"
          >
            <div className="space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <span className="px-2.5 py-0.5 rounded-lg bg-slate-800 text-teal-300 font-mono text-[11px] font-black">
                  {z.code}
                </span>
                <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-black border ${tierBadgeClass(z.competition)}`}>
                  {z.competition}
                </span>
              </div>
              <h2 className="text-base sm:text-lg font-black text-white">{z.name}</h2>
              <p className="text-xs text-slate-400 leading-relaxed">
                {z.railwayZone} • {z.states}
              </p>
              <div className="text-[11px] font-mono text-teal-400/90 truncate">{z.officialUrl}</div>
            </div>

            <div className="pt-3 border-t border-slate-800/80 flex items-center justify-between text-xs">
              <span className="text-slate-300 font-semibold">
                Safe Baseline: <strong className="text-emerald-300">{z.expectedCutoff}+</strong>
              </span>
              <span className="font-black text-teal-300 inline-flex items-center gap-1">
                <span>View Zone Hub</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </span>
            </div>
          </a>
        ))}
      </div>
    </div>
  );
}
