import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Award, CalendarDays, CalendarRange, ClipboardList, Crown, Download, Info, LogIn, MapPin, Radio, Trophy, Users } from 'lucide-react';
import { ServiceHub, ServiceBackBar } from './ServiceHub';
import { exportLeaderboardPdf } from '../utils/leaderboardPdfExport';
import PassTypeBadge, { PassTypeLegend } from './PassTypeBadge';
import ContributorRoleBadge, { ContributorRoleLegend } from './ContributorRoleBadge';
import { passTypeFromKey } from '../utils/passType';
import {
  PROFILE_ZONE_OPTIONS,
  PROFILE_CATEGORY_OPTIONS,
  zoneLabel,
  isSharedValue,
} from '../utils/profileLeaderboardOptions';

/**
 * /leaderboard — Stitch Option A design.
 *
 * Data: `get_leaderboard(p_period, p_limit, p_zone, p_category, p_gender)`
 * (rank, first name, target exam, best score %, best accuracy, attempts,
 * zone/category when the student chose to share them, is_me). Filtering is
 * done by the RPC; null filter = All India. No sample rows: an empty
 * selection shows an honest empty state. Zone/Category tabs default to the
 * signed-in student's own profile values when set.
 */

const CATEGORIES = PROFILE_CATEGORY_OPTIONS.map((c) => c.value);

function initials(name = '') {
  const parts = String(name).trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'S';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

function normalizeRow(r) {
  const pct = r.best_score_pct != null ? Number(r.best_score_pct) : null;
  const zone = zoneLabel(r.rrb_zone);
  const subParts = [r.target_exam || 'Railway aspirant', zone, r.category || null].filter(Boolean);
  return {
    rank: Number(r.rank),
    name: r.display_name || 'Student',
    sub: subParts.join(' · '),
    zone: r.rrb_zone || null,
    category: r.category || null,
    score: pct,
    scoreDisplay: pct != null ? `${pct.toFixed(1)}%` : '—',
    accuracy: r.best_accuracy != null ? Number(r.best_accuracy) : null,
    attempts: r.attempts != null ? Number(r.attempts) : null,
    isMe: Boolean(r.is_me),
    passType: passTypeFromKey(r.pass_type),
    contributorRole: r.contributor_role,
    contributorBadge: r.contributor_badge,
    isSample: false,
  };
}

function PodiumCard({ row, first = false }) {
  return (
    <div
      className={`rounded-3xl text-center px-2 py-4 sm:px-4 sm:py-5 min-w-0 border ${row.passType.rowClass} ${
        first ? 'border-2 shadow-[0_10px_28px_rgba(194,78,10,0.16)] -mt-3 sm:-mt-5' : 'shadow-[0_2px_10px_rgba(16,42,67,0.05)]'
      }`}
    >
      {first ? (
        <span className="mx-auto mb-2 flex w-9 h-9 items-center justify-center rounded-full bg-[#FDEBDD] text-[#C24E0A]">
          <Award className="w-5 h-5" aria-hidden="true" />
        </span>
      ) : (
        <span className="inline-flex px-2.5 py-0.5 rounded-full bg-[#DCEBFA] text-[#33506E] text-[12px] font-extrabold tabular-nums">
          #{row.rank}
        </span>
      )}
      <div
        className={`mx-auto mt-2.5 flex items-center justify-center rounded-full font-extrabold ${
          first
            ? `w-16 h-16 sm:w-[72px] sm:h-[72px] text-[22px] ${row.passType.key === 'free' ? 'bg-[#C24E0A] text-white' : row.passType.avatarClass}`
            : `w-14 h-14 sm:w-16 sm:h-16 text-[19px] ${row.passType.key === 'free' ? 'bg-[#DCEBFA] text-[#102A43]' : row.passType.avatarClass}`
        }`}
        aria-hidden="true"
      >
        {initials(row.name)}
      </div>
      <p className="mt-2.5 flex items-center justify-center gap-1 text-[15px] sm:text-[17px] font-extrabold text-[#102A43] truncate">
        {row.passType.vip && <Crown className={`h-4 w-4 shrink-0 ${row.passType.accentClass}`} aria-label="VIP pass" />}{row.name}
      </p>
      <div className="mt-1.5 flex flex-wrap justify-center gap-1"><PassTypeBadge passType={row.passType.key} short /><ContributorRoleBadge role={row.contributorRole} badge={row.contributorBadge} short /></div>
      <p className="mt-1.5 text-[12px] sm:text-[13px] text-[#5B6B7C] truncate">{row.sub}</p>
      <div className="my-3 border-t border-[#DCE6F0]" aria-hidden="true" />
      <p
        className={`text-[16px] sm:text-[19px] font-extrabold tabular-nums ${
          first ? 'text-[#C24E0A]' : 'text-[#102A43]'
        }`}
      >
        {row.scoreDisplay}
      </p>
      {row.accuracy != null && (
        <p className="text-[12.5px] sm:text-[13.5px] font-semibold text-[#1E7A46] tabular-nums">
          {Number(row.accuracy).toFixed(0)}% acc
        </p>
      )}
    </div>
  );
}

function RankRow({ row }) {
  return (
    <li className={`flex items-center gap-3 sm:gap-4 rounded-3xl border shadow-[0_2px_10px_rgba(16,42,67,0.04)] px-4 py-3.5 sm:px-5 ${row.passType.rowClass} ${row.isMe ? 'ring-2 ring-[#C24E0A] ring-offset-1' : ''}`}>
      <span className="w-6 shrink-0 text-center text-[16px] font-extrabold text-[#5B6B7C] tabular-nums">
        {row.rank}
      </span>
      <span
        className={`flex w-11 h-11 sm:w-12 sm:h-12 shrink-0 items-center justify-center rounded-full text-[14px] font-extrabold ${row.passType.avatarClass}`}
        aria-hidden="true"
      >
        {initials(row.name)}
      </span>
      <span className="min-w-0 flex-1">
        <span className="flex flex-wrap items-center gap-1.5 text-[15.5px] sm:text-[17px] font-extrabold text-[#102A43]">
          {row.passType.vip && <Crown className={`h-4 w-4 shrink-0 ${row.passType.accentClass}`} aria-label="VIP pass" />}
          <span className="truncate">{row.name}</span>
          <PassTypeBadge passType={row.passType.key} short />
          <ContributorRoleBadge role={row.contributorRole} badge={row.contributorBadge} short />
          {row.isMe && <span className="text-[11px] font-bold text-[#C24E0A]">YOU</span>}
        </span>
        <span className="block text-[12.5px] sm:text-[13.5px] text-[#5B6B7C] truncate">
          {row.sub}
          {row.attempts != null ? ` · ${row.attempts} ${row.attempts === 1 ? 'test' : 'tests'}` : ''}
        </span>
      </span>
      <span className="shrink-0 text-right">
        <span className="block text-[16px] sm:text-[18px] font-extrabold text-[#102A43] tabular-nums">
          {row.scoreDisplay}
        </span>
        {row.accuracy != null && (
          <span className="block text-[12.5px] sm:text-[13.5px] font-semibold text-[#1E7A46] tabular-nums">
            {Number(row.accuracy).toFixed(0)}% acc
          </span>
        )}
      </span>
    </li>
  );
}

/**
 * Nested checker-style selectable tiles for leaderboard filters:
 * grouped tiles (icon, title, one line, badge); the selected tile
 * carries a check badge. Filtering stays one tap, as before.
 */
function OptionTiles({ label, options, value, onChange, ariaLabel }) {
  return (
    <div className="space-y-2.5">
      <h4 className="text-[11px] font-black uppercase tracking-wider text-[#C24E0A]">{label}</h4>
      <div className="grid grid-cols-2 lg:grid-cols-3 gap-2.5 sm:gap-3" role="group" aria-label={ariaLabel || label}>
        {options.map((o) => {
          const Icon = o.icon;
          const selected = value === o.value;
          return (
            <button
              key={o.value}
              type="button"
              aria-pressed={selected}
              onClick={() => onChange(o.value)}
              className={`rounded-2xl border p-3.5 sm:p-4 shadow-sm text-left w-full min-w-0 cursor-pointer transition-colors ${selected ? 'bg-[#FFF7F0] border-[#C24E0A]' : 'bg-white border-[#DFE3E8] hover:border-[#BFD9F2] active:bg-[#F7F9FB]'}`}
            >
              <span className="flex items-start justify-between gap-2">
                <span className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full ${o.tint || 'bg-[#EEF5FC] text-[#1D6FB8]'}`}>
                  {Icon ? <Icon className="w-5 h-5" aria-hidden="true" /> : null}
                </span>
                {selected ? <span className="shrink-0 rounded-full bg-[#ECFDF5] text-[#1E7A46] text-[9px] font-black uppercase tracking-wide px-1.5 py-0.5">Selected</span> : o.badge ? <span className="shrink-0 rounded-full bg-[#ECFDF5] text-[#1E7A46] text-[9px] font-black uppercase tracking-wide px-1.5 py-0.5">{o.badge}</span> : null}
              </span>
              <span className="block mt-2.5 text-[14px] sm:text-[15px] font-extrabold leading-snug text-[#102A43]">{o.title}</span>
              <span className="block mt-0.5 text-[12px] leading-snug text-[#5B6570]">{o.desc}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}

export default function LeaderboardView({ user = null, profile = null, attemptSummaries = {}, onOpenAuth, onNavigateTab }) {
  // Hub flow: landing shows leaderboard tiles; clicking one opens exactly
  // that board, and the back bar returns to the hub. `view` is null on the
  // hub, 'board' for an RPC-backed ranking, 'per-test' for the per-test
  // leaderboard explainer (that board itself lives on each result screen).
  const [view, setView] = useState(null);
  const [tab, setTab] = useState('all-india');
  const [period, setPeriod] = useState('weekly');
  const [rows, setRows] = useState(null); // null = loading
  const [failed, setFailed] = useState(false);
  // Zone/Category tabs default to the student's own profile values.
  const [zoneFilter, setZoneFilter] = useState(() =>
    isSharedValue(profile?.rrb_zone) ? profile.rrb_zone : 'all'
  );
  const [categoryFilter, setCategoryFilter] = useState(() =>
    isSharedValue(profile?.category) ? profile.category : 'all'
  );
  const filtersTouchedRef = useRef(false);
  const [pdfNote, setPdfNote] = useState('');
  // Your Rank sticks only after the podium has scrolled past, so it never
  // covers the top-3 scores on first paint.
  const [rankStuck, setRankStuck] = useState(false);
  const podiumRef = useRef(null);

  // Profile may load after first paint; adopt its zone/category as the
  // default filters until the student changes a filter manually.
  useEffect(() => {
    if (filtersTouchedRef.current) return;
    if (isSharedValue(profile?.rrb_zone)) setZoneFilter(profile.rrb_zone);
    if (isSharedValue(profile?.category)) setCategoryFilter(profile.category);
  }, [profile?.rrb_zone, profile?.category]);

  const chooseZone = (value) => {
    filtersTouchedRef.current = true;
    setZoneFilter(value);
  };
  const chooseCategory = (value) => {
    filtersTouchedRef.current = true;
    setCategoryFilter(value);
  };

  const openBoard = (nextTab, nextPeriod) => {
    setTab(nextTab);
    if (nextPeriod) setPeriod(nextPeriod);
    setView('board');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };
  const backToHub = () => {
    setView(null);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  useEffect(() => {
    const el = podiumRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') return undefined;
    const io = new IntersectionObserver(
      (entries) => entries.forEach((e) => setRankStuck(!e.isIntersecting && e.boundingClientRect.top < 0)),
      { threshold: 0 }
    );
    io.observe(el);
    return () => io.disconnect();
  }, [rows, tab, view]);

  useEffect(() => {
    let cancelled = false;
    setRows(null);
    setFailed(false);
    import('../lib/supabaseClient')
      .then(({ supabase }) =>
        supabase.rpc('get_leaderboard', {
          p_period: period,
          p_limit: 50,
          p_zone: tab === 'zone' && zoneFilter !== 'all' ? zoneFilter : null,
          p_category: tab === 'category' && categoryFilter !== 'all' ? categoryFilter : null,
          p_gender: null,
        })
      )
      .then(({ data, error }) => {
        if (cancelled) return;
        if (error) {
          setFailed(true);
          setRows([]);
        } else {
          setRows((Array.isArray(data) ? data : []).map(normalizeRow));
        }
      })
      .catch(() => {
        if (!cancelled) {
          setFailed(true);
          setRows([]);
        }
      });
    return () => {
      cancelled = true;
    };
  }, [period, tab, zoneFilter, categoryFilter]);

  const loading = rows === null;
  const visibleRows = rows || [];
  const myRow = visibleRows.find((r) => r.isMe) || null;

  const podium = visibleRows.slice(0, 3);
  const rest = visibleRows.slice(3);

  const myBest = useMemo(() => {
    const summaries = Object.values(attemptSummaries || {});
    let best = null;
    summaries.forEach((s) => {
      const total = Number(s?.totalMarks);
      const score = Number(s?.score);
      if (total > 0 && Number.isFinite(score)) {
        const pct = (score / total) * 100;
        if (best === null || pct > best.pct) {
          best = { pct, accuracy: s?.accuracy != null ? Number(s.accuracy) : null };
        }
      }
    });
    return best;
  }, [attemptSummaries]);

  const periodLabel = period === 'daily' ? 'Today' : 'This Week';
  const scopeLabel =
    tab === 'zone'
      ? zoneFilter === 'all'
        ? 'Zone-wise'
        : zoneLabel(zoneFilter) || zoneFilter
      : tab === 'category'
        ? categoryFilter === 'all'
          ? 'Category-wise'
          : `${categoryFilter} Category`
        : 'All India';

  const handleDownloadPdf = () => {
    if (visibleRows.length === 0) {
      setPdfNote('PDF download will be available once ranks are recorded for this selection.');
      return;
    }
    const ok = exportLeaderboardPdf({ rows: visibleRows, scopeLabel, periodLabel });
    setPdfNote(
      ok
        ? 'Your printable leaderboard opened in a new tab — choose “Save as PDF” in the print dialog.'
        : 'The print tab could not be opened. Please allow pop-ups for railwayprep.com and try again.'
    );
  };

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 pt-6 sm:pt-9 pb-8">
      <header className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <h1 className="flex items-center gap-2.5 text-[30px] sm:text-[36px] leading-tight font-extrabold tracking-tight text-[#102A43]">
            <Trophy className="w-7 h-7 text-[#C24E0A] shrink-0" aria-hidden="true" />
            Leaderboard
          </h1>
          <p className="mt-1 text-[14.5px] sm:text-[16px] text-[#5B6B7C]">
            {view === 'board'
              ? `${scopeLabel} rank based on test scores`
              : 'Choose a leaderboard to see real student ranks'}
          </p>
        </div>
      </header>

      {view === null && (
        <div className="mt-5">
          <ServiceHub
            title="All Leaderboards"
            subtitle="Every student is included automatically — only first name and score are shown."
            ariaLabel="All leaderboards"
            groups={[
              {
                label: 'Rankings',
                tiles: [
                  { icon: Trophy, tint: 'bg-[#FFF3EA] text-[#C24E0A]', title: 'All India', desc: 'Overall ranking across all RRB zones', badge: 'Live', onClick: () => openBoard('all-india', 'weekly') },
                  { icon: MapPin, tint: 'bg-[#EEF5FC] text-[#1D6FB8]', title: 'Zone-wise', desc: 'Rank within your RRB zone', onClick: () => openBoard('zone') },
                  { icon: Users, tint: 'bg-[#F3EEFC] text-[#5B3FA8]', title: 'Category-wise', desc: 'UR, OBC, EWS, SC and ST rankings', onClick: () => openBoard('category') },
                ],
              },
              {
                label: 'By Period',
                tiles: [
                  { icon: CalendarRange, tint: 'bg-[#ECFDF5] text-[#1E7A46]', title: 'Weekly', desc: 'Best scores in the last 7 days', onClick: () => openBoard('all-india', 'weekly') },
                  { icon: CalendarDays, tint: 'bg-[#EEF5FC] text-[#1D6FB8]', title: "Today's Ranks", desc: 'Best scores recorded today', onClick: () => openBoard('all-india', 'daily') },
                ],
              },
              {
                label: 'More Ranks',
                tiles: [
                  { icon: ClipboardList, tint: 'bg-[#FFF3EA] text-[#C24E0A]', title: 'Per-Test Leaderboard', desc: 'Rank for every mock and PYQ test', onClick: () => { setView('per-test'); window.scrollTo({ top: 0, behavior: 'smooth' }); } },
                  { icon: Radio, tint: 'bg-[#F3EEFC] text-[#5B3FA8]', title: 'Live Test Ranks', desc: 'Daily live test standings', badge: 'Live', onClick: () => onNavigateTab?.('live-tests') },
                  { icon: Award, tint: 'bg-[#ECFDF5] text-[#1E7A46]', title: 'Answer-Key Toppers', desc: 'Marks distribution and top 10, free PDF', badge: 'Free', onClick: () => onNavigateTab?.('cutoff-predictor') },
                ],
              },
            ]}
          />
        </div>
      )}

      {view === 'per-test' && (
        <div className="mt-5 space-y-4">
          <ServiceBackBar backLabel="All Leaderboards" onBack={backToHub} />
          <section aria-label="Per-test leaderboard" className="rounded-3xl bg-white border border-[#E3EAF2] shadow-[0_2px_10px_rgba(16,42,67,0.05)] px-5 py-7 text-center">
            <p className="text-[17px] font-extrabold text-[#102A43]">Every test has its own leaderboard</p>
            <p className="mx-auto mt-2 max-w-md text-[14px] leading-relaxed text-[#5B6B7C]">
              Submit any mock test or PYQ paper and that test&rsquo;s leaderboard is shown right after
              your result, with your rank among everyone who attempted the same test. Inclusion is
              automatic — no opt-in needed.
            </p>
            <button
              type="button"
              onClick={() => onNavigateTab?.('mock-tests')}
              className="mt-4 min-h-[44px] px-5 rounded-xl bg-[#C24E0A] hover:bg-[#B34A08] text-white text-[14.5px] font-bold cursor-pointer"
            >
              Start a Mock Test
            </button>
          </section>
        </div>
      )}

      {view === 'board' && (
      <>
      <div className="mt-5">
        <ServiceBackBar backLabel="All Leaderboards" onBack={backToHub} />
      </div>
      <a
        href="/cutoff-predictor#toppers"
        onClick={(e) => { if (onNavigateTab) { e.preventDefault(); onNavigateTab('cutoff-predictor'); } }}
        className="mt-4 flex items-center justify-between gap-3 rounded-2xl border border-[#E3EAF2] bg-white px-4 py-3 shadow-[0_2px_10px_rgba(16,42,67,0.05)]"
      >
        <span className="text-[14.5px] font-bold text-[#102A43]">
          Answer-key toppers &amp; marks distribution
          <span className="block text-[12.5px] font-semibold text-[#5B6B7C]">All India, zone and category top 10 — view and download free</span>
        </span>
        <span className="shrink-0 rounded-xl bg-[#C24E0A] px-3.5 py-2 text-[13px] font-extrabold text-white">View</span>
      </a>

      {/* Nested filter tiles: scope, period, then zone or category */}
      <div className="mt-5 space-y-4">
        <OptionTiles
          label="Leaderboard Scope"
          ariaLabel="Leaderboard scope"
          value={tab}
          onChange={setTab}
          options={[
            { value: 'all-india', icon: Trophy, tint: 'bg-[#FFF3EA] text-[#C24E0A]', title: 'All India', desc: 'Overall ranking across all RRB zones', badge: 'Live' },
            { value: 'zone', icon: MapPin, tint: 'bg-[#EEF5FC] text-[#1D6FB8]', title: 'Zone-wise', desc: 'Rank within your RRB zone' },
            { value: 'category', icon: Users, tint: 'bg-[#F3EEFC] text-[#5B3FA8]', title: 'Category', desc: 'UR, OBC, EWS, SC and ST rankings' },
          ]}
        />
        <OptionTiles
          label="Period"
          ariaLabel="Leaderboard period"
          value={period}
          onChange={setPeriod}
          options={[
            { value: 'daily', icon: CalendarDays, tint: 'bg-[#EEF5FC] text-[#1D6FB8]', title: 'Today', desc: 'Best scores recorded today' },
            { value: 'weekly', icon: CalendarRange, tint: 'bg-[#ECFDF5] text-[#1E7A46]', title: 'This Week', desc: 'Best scores in the last 7 days' },
          ]}
        />
        {tab === 'zone' && (
          <OptionTiles
            label="RRB Zone"
            ariaLabel="Zone filter"
            value={zoneFilter}
            onChange={chooseZone}
            options={[
              { value: 'all', icon: Trophy, tint: 'bg-[#FFF3EA] text-[#C24E0A]', title: 'All Zones', desc: 'Every RRB zone together' },
              ...PROFILE_ZONE_OPTIONS.map((z) => ({
                value: z.value,
                icon: MapPin,
                tint: 'bg-[#EEF5FC] text-[#1D6FB8]',
                title: z.label,
                desc: 'Zone-wise ranking',
              })),
            ]}
          />
        )}
        {tab === 'category' && (
          <OptionTiles
            label="Category"
            ariaLabel="Category filter"
            value={categoryFilter}
            onChange={chooseCategory}
            options={[
              { value: 'all', icon: Users, tint: 'bg-[#F3EEFC] text-[#5B3FA8]', title: 'All Categories', desc: 'Every category together' },
              ...CATEGORIES.map((c) => ({
                value: c,
                icon: Users,
                tint: 'bg-[#EEF5FC] text-[#1D6FB8]',
                title: c,
                desc: `${c} category ranking`,
              })),
            ]}
          />
        )}
      </div>

      {failed && !loading && (
        <p className="mt-4 rounded-2xl bg-[#EAF2FB] border border-[#DCEBFA] px-4 py-3 text-[13.5px] leading-relaxed text-[#33506E]" role="status">
          Live ranks could not be loaded right now. Please try again shortly.
        </p>
      )}

      {loading ? (
        <div className="mt-8 space-y-3" aria-busy="true" aria-label="Loading leaderboard">
          <div className="grid grid-cols-3 gap-3">
            <div className="h-44 rounded-3xl rp-shimmer" />
            <div className="h-44 rounded-3xl rp-shimmer" />
            <div className="h-44 rounded-3xl rp-shimmer" />
          </div>
          <div className="h-[76px] rounded-3xl rp-shimmer" />
          <div className="h-[76px] rounded-3xl rp-shimmer" />
          <p className="text-center text-[13.5px] text-[#5B6B7C]">Loading leaderboard…</p>
        </div>
      ) : visibleRows.length === 0 ? (
        <div className="mt-6 rounded-3xl bg-white border border-[#E3EAF2] shadow-[0_2px_10px_rgba(16,42,67,0.05)] px-5 py-7 text-center">
          <p className="text-[17px] font-extrabold text-[#102A43]">No ranks in this selection yet</p>
          <p className="mx-auto mt-2 max-w-md text-[14px] leading-relaxed text-[#5B6B7C]">
            {failed
              ? 'The leaderboard could not be loaded. Please check your connection and try again.'
              : tab === 'zone' && zoneFilter !== 'all'
                ? `No student from ${scopeLabel} has a scored attempt ${period === 'daily' ? 'today' : 'this week'} yet. Students appear here after setting their RRB zone in Dashboard settings and attempting a mock test.`
                : tab === 'category' && categoryFilter !== 'all'
                  ? `No ${categoryFilter} category student has a scored attempt ${period === 'daily' ? 'today' : 'this week'} yet. Students appear here after setting their category in Dashboard settings and attempting a mock test.`
                  : `No scored attempts ${period === 'daily' ? 'today' : 'this week'} yet. Attempt a mock test and your real rank will appear here — every student is included automatically.`}
          </p>
          {(tab !== 'all-india') && (
            <button
              type="button"
              onClick={() => setTab('all-india')}
              className="mt-4 min-h-[44px] px-5 rounded-xl bg-[#C24E0A] hover:bg-[#B34A08] text-white text-[14.5px] font-bold cursor-pointer"
            >
              View All India Leaderboard
            </button>
          )}
        </div>
      ) : (
        <>
          {/* Top-3 podium: #2, #1, #3 */}
          <div ref={podiumRef} className="mt-9 grid grid-cols-3 gap-2.5 sm:gap-4 items-start">
            {podium[1] ? <PodiumCard row={podium[1]} /> : <div aria-hidden="true" />}
            {podium[0] && <PodiumCard row={podium[0]} first />}
            {podium[2] ? <PodiumCard row={podium[2]} /> : <div aria-hidden="true" />}
          </div>

          {rest.length > 0 && (
            <ol className="mt-4 space-y-3">
              {rest.map((row) => (
                <RankRow key={`${row.rank}-${row.name}`} row={row} />
              ))}
            </ol>
          )}
        </>
      )}

      <div className="mt-5 space-y-3"><ContributorRoleLegend /><PassTypeLegend compact /></div>
      <p className="mt-4 flex items-start gap-2.5 rounded-2xl bg-[#EAF2FB] px-4 py-3.5 text-[13.5px] sm:text-[14.5px] leading-relaxed text-[#33506E]">
        <Info className="mt-0.5 w-5 h-5 shrink-0 text-[#33506E]" aria-hidden="true" />
        <span>
          Every test also has its own leaderboard shown right after you submit. Ranks here are based on
          your best mock test score {period === 'daily' ? 'today' : 'in the last 7 days'}. Set your RRB
          zone and category in Dashboard settings to appear in those rankings — only your first name
          and score are shown.
        </span>
      </p>

      <button
        type="button"
        onClick={handleDownloadPdf}
        className="mt-4 flex w-full min-h-[56px] items-center justify-center gap-2.5 rounded-2xl border-2 border-[#C24E0A] bg-white text-[16px] font-extrabold text-[#C24E0A] hover:bg-[#FFF3EC] cursor-pointer transition-colors"
      >
        <Download className="w-5 h-5" aria-hidden="true" />
        Download PDF
      </button>
      {pdfNote && (
        <p className="mt-2 text-center text-[13px] text-[#5B6B7C]" role="status">
          {pdfNote}
        </p>
      )}

      {/* Your Rank — sticky above the mobile bottom nav */}
      <section
        aria-label="Your rank"
        className={`${rankStuck ? 'sticky bottom-[128px] md:bottom-[80px] z-30' : 'relative'} mt-4 rounded-3xl bg-[#102A43] text-white shadow-[0_14px_34px_rgba(16,42,67,0.32)] px-5 py-4`}
      >
        {user ? (
          <div className="flex items-end justify-between gap-3">
            <div className="min-w-0">
              <p className="flex flex-wrap items-center gap-2 text-[16px] font-bold">Your Rank {myRow && <PassTypeBadge passType={myRow.passType.key} short />}</p>
              {myRow ? (
                <p className="mt-0.5 text-[30px] leading-none font-extrabold text-[#FFB38A] tabular-nums">
                  #{myRow.rank}
                  <span className="ml-2 align-middle text-[13px] font-semibold text-[#C9DCEC]">{scopeLabel}</span>
                </p>
              ) : (
                <p className="mt-1 text-[13.5px] leading-relaxed text-[#C9DCEC]">
                  {tab === 'zone' && !isSharedValue(profile?.rrb_zone)
                    ? 'Set your RRB zone in Dashboard settings to see your zone-wise rank.'
                    : tab === 'category' && !isSharedValue(profile?.category)
                      ? 'Set your category in Dashboard settings to see your category-wise rank.'
                      : myBest
                        ? 'You are included automatically — your rank appears here after a scored attempt in this selection.'
                        : 'Attempt a mock test to appear on this leaderboard.'}
                </p>
              )}
            </div>
            {myRow || myBest ? (
              <div className="text-right shrink-0">
                <p className="text-[11px] font-bold uppercase tracking-wide text-[#9FB8CC]">Your best score</p>
                <p className="text-[22px] leading-tight font-extrabold tabular-nums">
                  {myRow ? myRow.scoreDisplay : `${myBest.pct.toFixed(1)}%`}
                </p>
                {(myRow?.accuracy ?? myBest?.accuracy) != null && (
                  <p className="text-[13px] font-semibold text-[#5EEAD4] tabular-nums">
                    {Number(myRow?.accuracy ?? myBest.accuracy).toFixed(0)}% accuracy
                  </p>
                )}
              </div>
            ) : (
              <button
                type="button"
                onClick={() => onNavigateTab?.('mock-tests')}
                className="shrink-0 min-h-[44px] px-4 rounded-xl bg-[#C24E0A] hover:bg-[#B34A08] text-white text-[14px] font-bold cursor-pointer"
              >
                Start a Mock Test
              </button>
            )}
          </div>
        ) : (
          <div className="flex items-center justify-between gap-3">
            <div className="min-w-0">
              <p className="text-[16px] font-bold">Your Rank</p>
              <p className="mt-1 text-[13.5px] leading-relaxed text-[#C9DCEC]">
                Log in free so your test scores and rank are saved.
              </p>
            </div>
            <button
              type="button"
              onClick={() => onOpenAuth?.('Log in to save your test scores and see your rank:')}
              className="shrink-0 flex min-h-[44px] items-center gap-2 px-4 rounded-xl bg-[#C24E0A] hover:bg-[#B34A08] text-white text-[14px] font-bold cursor-pointer"
            >
              <LogIn className="w-4 h-4" aria-hidden="true" />
              Login Free
            </button>
          </div>
        )}
      </section>
      </>
      )}
    </div>
  );
}
