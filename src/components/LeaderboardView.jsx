import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Award, Download, Info, LogIn, Trophy } from 'lucide-react';
import { exportLeaderboardPdf } from '../utils/leaderboardPdfExport';

/**
 * /leaderboard — Stitch Option A design.
 *
 * Data: the existing anon-readable `get_leaderboard(p_period, p_limit)` RPC
 * (rank, first name, target exam, best score %, best accuracy, attempts).
 * It carries no zone/category and no "is me" flag, so:
 *  - Zone-wise / Category tabs filter real rows only when the RPC returns
 *    those fields; until then they show an honest notice (sample rows are
 *    shown, clearly labelled, only when there is no real data at all).
 *  - "Your Rank" never guesses a rank from a first-name match. Guests get a
 *    login prompt; signed-in students see their own best local score.
 * Sample rows are labelled everywhere and are never exported to PDF.
 */

const SAMPLE_ROWS = [
  { rank: 1, name: 'Student B', zone: 'RRB Patna', category: 'OBC', score: 94.0, accuracy: 95 },
  { rank: 2, name: 'Student A', zone: 'RRB Mumbai', category: 'UR', score: 91.5, accuracy: 92 },
  { rank: 3, name: 'Student C', zone: 'RRB Kolkata', category: 'EWS', score: 89.0, accuracy: 90 },
  { rank: 4, name: 'Student D', zone: 'RRB Chennai', category: 'SC', score: 87.5, accuracy: 89 },
  { rank: 5, name: 'Student E', zone: 'RRB Allahabad', category: 'UR', score: 86.0, accuracy: 88 },
  { rank: 6, name: 'Student F', zone: 'RRB Secunderabad', category: 'OBC', score: 84.5, accuracy: 87 },
  { rank: 7, name: 'Student G', zone: 'RRB Bhopal', category: 'ST', score: 83.0, accuracy: 86 },
  { rank: 8, name: 'Student H', zone: 'RRB Ahmedabad', category: 'UR', score: 81.5, accuracy: 85 },
].map((r) => ({
  ...r,
  isSample: true,
  sub: r.zone,
  scoreDisplay: `${r.score.toFixed(1)}/100`,
  attempts: null,
}));

const TABS = [
  ['all-india', 'All India'],
  ['zone', 'Zone-wise'],
  ['category', 'Category'],
];

const CATEGORIES = ['UR', 'OBC', 'EWS', 'SC', 'ST'];

function initials(name = '') {
  const parts = String(name).trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'S';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

function normalizeRow(r) {
  const pct = r.best_score_pct != null ? Number(r.best_score_pct) : null;
  return {
    rank: Number(r.rank),
    name: r.display_name || 'Student',
    sub: r.target_exam || 'Railway aspirant',
    zone: r.zone || r.rrb_zone || null,
    category: r.category || null,
    score: pct,
    scoreDisplay: pct != null ? `${pct.toFixed(1)}%` : '—',
    accuracy: r.best_accuracy != null ? Number(r.best_accuracy) : null,
    attempts: r.attempts != null ? Number(r.attempts) : null,
    isSample: false,
  };
}

function SampleBadge({ dark = false }) {
  return (
    <span
      className={`inline-flex items-center px-2.5 py-1 rounded-full text-[11px] font-bold shrink-0 ${
        dark ? 'bg-white/15 text-white' : 'bg-[#DCEBFA] text-[#33506E]'
      }`}
    >
      Sample preview
    </span>
  );
}

function PodiumCard({ row, first = false }) {
  return (
    <div
      className={`rounded-3xl bg-white text-center px-2 py-4 sm:px-4 sm:py-5 min-w-0 ${
        first
          ? 'border-2 border-[#C24E0A] shadow-[0_10px_28px_rgba(194,78,10,0.16)] -mt-3 sm:-mt-5'
          : 'border border-[#E3EAF2] shadow-[0_2px_10px_rgba(16,42,67,0.05)]'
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
            ? 'w-16 h-16 sm:w-[72px] sm:h-[72px] bg-[#C24E0A] text-white text-[22px]'
            : 'w-14 h-14 sm:w-16 sm:h-16 bg-[#DCEBFA] text-[#102A43] text-[19px]'
        }`}
        aria-hidden="true"
      >
        {initials(row.name)}
      </div>
      <p className="mt-2.5 text-[15px] sm:text-[17px] font-extrabold text-[#102A43] truncate">{row.name}</p>
      <p className="text-[12px] sm:text-[13px] text-[#5B6B7C] truncate">{row.sub}</p>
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
    <li className="flex items-center gap-3 sm:gap-4 rounded-3xl bg-white border border-[#E3EAF2] shadow-[0_2px_10px_rgba(16,42,67,0.04)] px-4 py-3.5 sm:px-5">
      <span className="w-6 shrink-0 text-center text-[16px] font-extrabold text-[#5B6B7C] tabular-nums">
        {row.rank}
      </span>
      <span
        className="flex w-11 h-11 sm:w-12 sm:h-12 shrink-0 items-center justify-center rounded-full bg-[#EAF2FB] text-[#102A43] text-[14px] font-extrabold"
        aria-hidden="true"
      >
        {initials(row.name)}
      </span>
      <span className="min-w-0 flex-1">
        <span className="block text-[15.5px] sm:text-[17px] font-extrabold text-[#102A43] truncate">{row.name}</span>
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

export default function LeaderboardView({ user = null, attemptSummaries = {}, onOpenAuth, onNavigateTab }) {
  const [tab, setTab] = useState('all-india');
  const [period, setPeriod] = useState('weekly');
  const [rows, setRows] = useState(null); // null = loading
  const [failed, setFailed] = useState(false);
  const [zoneFilter, setZoneFilter] = useState('all');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [pdfNote, setPdfNote] = useState('');
  // Your Rank sticks only after the podium has scrolled past, so it never
  // covers the top-3 scores on first paint.
  const [rankStuck, setRankStuck] = useState(false);
  const podiumRef = useRef(null);

  useEffect(() => {
    const el = podiumRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') return undefined;
    const io = new IntersectionObserver(
      (entries) => entries.forEach((e) => setRankStuck(!e.isIntersecting && e.boundingClientRect.top < 0)),
      { threshold: 0 }
    );
    io.observe(el);
    return () => io.disconnect();
  }, [rows, tab]);

  useEffect(() => {
    let cancelled = false;
    setRows(null);
    setFailed(false);
    import('../lib/supabaseClient')
      .then(({ supabase }) => supabase.rpc('get_leaderboard', { p_period: period, p_limit: 50 }))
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
  }, [period]);

  const loading = rows === null;
  const isSample = !loading && rows.length === 0;
  const sourceRows = isSample ? SAMPLE_ROWS : rows || [];

  const hasZoneData = sourceRows.some((r) => r.zone);
  const hasCategoryData = sourceRows.some((r) => r.category);
  const zones = useMemo(
    () => [...new Set(sourceRows.map((r) => r.zone).filter(Boolean))].sort(),
    [sourceRows]
  );

  const visibleRows = useMemo(() => {
    let list = sourceRows;
    if (tab === 'zone' && hasZoneData && zoneFilter !== 'all') {
      list = list.filter((r) => r.zone === zoneFilter);
    }
    if (tab === 'category' && hasCategoryData && categoryFilter !== 'all') {
      list = list.filter((r) => r.category === categoryFilter);
    }
    // Re-rank within a filtered view; All India keeps the RPC rank.
    if (tab !== 'all-india' && (zoneFilter !== 'all' || categoryFilter !== 'all')) {
      list = list.map((r, i) => ({ ...r, rank: i + 1 }));
    }
    return list;
  }, [sourceRows, tab, hasZoneData, hasCategoryData, zoneFilter, categoryFilter]);

  const tabUnavailable =
    !loading &&
    !isSample &&
    ((tab === 'zone' && !hasZoneData) || (tab === 'category' && !hasCategoryData));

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
        : zoneFilter
      : tab === 'category'
        ? categoryFilter === 'all'
          ? 'Category-wise'
          : `${categoryFilter} Category`
        : 'All India';

  const handleDownloadPdf = () => {
    if (isSample || visibleRows.length === 0) {
      setPdfNote('PDF download will be available once real ranks are recorded — sample data is never exported.');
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
            All India rank based on test scores
          </p>
        </div>
        {isSample && <SampleBadge />}
      </header>

      {/* Scope tabs */}
      <div
        className="mt-5 grid grid-cols-3 gap-1 rounded-2xl bg-white border border-[#E3EAF2] shadow-[0_2px_10px_rgba(16,42,67,0.05)] p-1.5"
        role="tablist"
        aria-label="Leaderboard scope"
      >
        {TABS.map(([value, label]) => (
          <button
            key={value}
            type="button"
            role="tab"
            aria-selected={tab === value}
            onClick={() => setTab(value)}
            className={`min-h-[46px] rounded-xl px-2 text-[14.5px] sm:text-[16px] font-bold cursor-pointer transition-colors ${
              tab === value ? 'bg-[#102A43] text-white' : 'text-[#5B6B7C] hover:text-[#102A43]'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {/* Period + filters */}
      <div className="mt-3.5 flex flex-wrap items-center gap-2">
        <div className="flex rounded-full border border-[#DCE6F0] bg-white overflow-hidden" role="group" aria-label="Leaderboard period">
          {[
            ['daily', 'Today'],
            ['weekly', 'This Week'],
          ].map(([value, label]) => (
            <button
              key={value}
              type="button"
              aria-pressed={period === value}
              onClick={() => setPeriod(value)}
              className={`min-h-[38px] px-3.5 text-[13px] font-bold cursor-pointer ${
                period === value ? 'bg-[#FFF3EC] text-[#C24E0A]' : 'text-[#5B6B7C] hover:text-[#102A43]'
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        {tab === 'zone' && hasZoneData && (
          <label className="flex items-center gap-2 text-[13px] font-semibold text-[#5B6B7C]">
            Zone
            <select
              value={zoneFilter}
              onChange={(e) => setZoneFilter(e.target.value)}
              className="min-h-[38px] rounded-full border border-[#DCE6F0] bg-white px-3 text-[13px] font-bold text-[#102A43] cursor-pointer"
            >
              <option value="all">All Zones</option>
              {zones.map((z) => (
                <option key={z} value={z}>
                  {z}
                </option>
              ))}
            </select>
          </label>
        )}

        {tab === 'category' && hasCategoryData && (
          <div className="flex flex-wrap gap-1.5" role="group" aria-label="Category filter">
            {['all', ...CATEGORIES].map((c) => (
              <button
                key={c}
                type="button"
                aria-pressed={categoryFilter === c}
                onClick={() => setCategoryFilter(c)}
                className={`min-h-[38px] px-3 rounded-full border text-[13px] font-bold cursor-pointer ${
                  categoryFilter === c
                    ? 'bg-[#102A43] border-[#102A43] text-white'
                    : 'bg-white border-[#DCE6F0] text-[#5B6B7C] hover:text-[#102A43]'
                }`}
              >
                {c === 'all' ? 'All' : c}
              </button>
            ))}
          </div>
        )}
      </div>

      {isSample && (
        <p className="mt-4 rounded-2xl bg-[#EAF2FB] border border-[#DCEBFA] px-4 py-3 text-[13.5px] leading-relaxed text-[#33506E]">
          {failed
            ? 'Live ranks could not be loaded right now, so a sample preview is shown below. '
            : period === 'daily'
              ? 'No scored attempts yet today, so a sample preview is shown below. '
              : 'No scored attempts yet this week, so a sample preview is shown below. '}
          Attempt a mock test and your real rank will appear here — every student is included automatically.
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
      ) : tabUnavailable ? (
        <div className="mt-6 rounded-3xl bg-white border border-[#E3EAF2] shadow-[0_2px_10px_rgba(16,42,67,0.05)] px-5 py-7 text-center">
          <p className="text-[17px] font-extrabold text-[#102A43]">
            {tab === 'zone' ? 'Zone-wise ranks are coming soon' : 'Category-wise ranks are coming soon'}
          </p>
          <p className="mx-auto mt-2 max-w-md text-[14px] leading-relaxed text-[#5B6B7C]">
            {tab === 'zone'
              ? 'Zone-wise ranking needs each student’s RRB zone, which student profiles do not store yet. The All India ranking below is live and based on real test scores.'
              : 'Category-wise ranking needs each student’s category (UR, OBC, EWS, SC, ST), which student profiles do not store yet. The All India ranking below is live and based on real test scores.'}
          </p>
          <button
            type="button"
            onClick={() => setTab('all-india')}
            className="mt-4 min-h-[44px] px-5 rounded-xl bg-[#C24E0A] hover:bg-[#B34A08] text-white text-[14.5px] font-bold cursor-pointer"
          >
            View All India Leaderboard
          </button>
        </div>
      ) : visibleRows.length === 0 ? (
        <p className="mt-6 rounded-3xl bg-white border border-[#E3EAF2] px-5 py-7 text-center text-[14.5px] text-[#5B6B7C]">
          No students in this selection yet. Try “All” to see the full ranking.
        </p>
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

      <p className="mt-5 flex items-start gap-2.5 rounded-2xl bg-[#EAF2FB] px-4 py-3.5 text-[13.5px] sm:text-[14.5px] leading-relaxed text-[#33506E]">
        <Info className="mt-0.5 w-5 h-5 shrink-0 text-[#33506E]" aria-hidden="true" />
        <span>
          Every test also has its own leaderboard shown right after you submit. Ranks here are based on
          your best mock test score {period === 'daily' ? 'today' : 'in the last 7 days'}.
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
        {isSample ? (
          <div className="flex items-end justify-between gap-3">
            <div className="min-w-0">
              <p className="flex flex-wrap items-center gap-2 text-[16px] font-bold">
                Your Rank <SampleBadge dark />
              </p>
              <p className="mt-0.5 text-[30px] leading-none font-extrabold text-[#FFB38A] tabular-nums">#1,248</p>
            </div>
            <div className="text-right shrink-0">
              <p className="text-[17px] font-extrabold tabular-nums">72.5/100</p>
              <p className="text-[13.5px] font-semibold text-[#5EEAD4] tabular-nums">84% accuracy</p>
            </div>
          </div>
        ) : user ? (
          <div className="flex items-end justify-between gap-3">
            <div className="min-w-0">
              <p className="text-[16px] font-bold">Your Rank</p>
              <p className="mt-1 text-[13.5px] leading-relaxed text-[#C9DCEC]">
                {myBest
                  ? 'You are included automatically — find your name in the list above after your next test.'
                  : 'Attempt a mock test to appear on this leaderboard.'}
              </p>
            </div>
            {myBest ? (
              <div className="text-right shrink-0">
                <p className="text-[11px] font-bold uppercase tracking-wide text-[#9FB8CC]">Your best score</p>
                <p className="text-[22px] leading-tight font-extrabold tabular-nums">{myBest.pct.toFixed(1)}%</p>
                {myBest.accuracy != null && (
                  <p className="text-[13px] font-semibold text-[#5EEAD4] tabular-nums">
                    {myBest.accuracy.toFixed(0)}% accuracy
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
    </div>
  );
}
