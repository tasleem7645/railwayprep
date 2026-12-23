import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Award,
  ClipboardList,
  Crown,
  Download,
  FileCheck2,
  Filter,
  Info,
  Layers,
  LogIn,
  MapPin,
  Radio,
  Search,
  Trophy,
  Users,
  Wallet,
} from 'lucide-react';
import { exportLeaderboardPdf } from '../utils/leaderboardPdfExport';
import WinnerCertificateModal from './WinnerCertificateModal';
import { deriveWinnerTier } from '../utils/winnerCertificateGenerator';
import PassTypeBadge, { PassTypeLegend } from './PassTypeBadge';
import ContributorRoleBadge, { ContributorRoleLegend } from './ContributorRoleBadge';
import { passTypeFromKey } from '../utils/passType';
import {
  PROFILE_ZONE_OPTIONS,
  PROFILE_CATEGORY_OPTIONS,
  zoneLabel,
  isSharedValue,
} from '../utils/profileLeaderboardOptions';
import {
  DEFAULT_LEADERBOARD_REWARDS_CONFIG,
  LEADERBOARD_PERIOD_OPTIONS,
  fetchLeaderboardRewardsConfig,
  formatLeaderboardCycleTag,
  formatLeaderboardPeriodLabel,
  getRankRewardBadge,
} from '../utils/leaderboardRewardsConfig';

const CATEGORIES = PROFILE_CATEGORY_OPTIONS.map((c) => c.value);

function initials(name = '') {
  const parts = String(name).trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'S';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

function normalizeRow(r, board = 'railway') {
  const pct = r.best_score_pct != null ? Number(r.best_score_pct) : null;
  const zone = board === 'ssc' ? '' : zoneLabel(r.rrb_zone);
  const target = String(r.target_exam || '');
  const subParts =
    board === 'ssc'
      ? [/ssc/i.test(target) ? target : 'SSC aspirant', r.category || null].filter(Boolean)
      : [target || 'Railway aspirant', zone, r.category || null].filter(Boolean);
  return {
    rank: Number(r.rank),
    name: r.display_name || 'Student',
    sub: subParts.join(' · '),
    zone: board === 'ssc' ? null : r.rrb_zone || null,
    targetExam: target || null,
    zoneLabelText: zone || '',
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

function PodiumCard({ row, first = false, rewardsCfg }) {
  const rankNum = row.rank;
  const prize = getRankRewardBadge(rankNum, rewardsCfg);

  return (
    <div
      className={`rounded-2xl text-center px-2.5 py-4 sm:px-4 sm:py-5 min-w-0 border transition ${
        first
          ? 'bg-white dark:bg-[#141822] border-2 border-[#EA580C]/70 shadow-md -mt-2 sm:-mt-4'
          : 'bg-white dark:bg-[#141822] border-[#DFE3E8] dark:border-[#252B3B] shadow-xs'
      }`}
    >
      <div className="flex flex-wrap items-center justify-center gap-1.5">
        {first ? (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-amber-50 dark:bg-amber-950/60 border border-amber-200 dark:border-amber-800/70 text-[#B45309] dark:text-[#FBBF24] text-[11px] font-black">
            <Crown className="w-3.5 h-3.5" aria-hidden="true" />
            #1 Topper
          </span>
        ) : (
          <span className="inline-flex px-2.5 py-0.5 rounded-full bg-[#F1F5F9] dark:bg-[#252B3B] text-[#334155] dark:text-[#CBD5E1] text-[11px] font-black tabular-nums">
            #{rankNum}
          </span>
        )}
      </div>

      <div
        className={`mx-auto mt-3 flex items-center justify-center rounded-full font-black ${
          first
            ? 'w-14 h-14 sm:w-16 sm:h-16 text-[20px] bg-[#EA580C] text-white shadow-sm'
            : 'w-12 h-12 sm:w-14 sm:h-14 text-[17px] bg-[#E2E8F0] dark:bg-[#252B3B] text-[#111827] dark:text-[#F8FAFC]'
        }`}
        aria-hidden="true"
      >
        {initials(row.name)}
      </div>

      <p className="mt-2.5 flex items-center justify-center gap-1 text-[14px] sm:text-[16px] font-extrabold text-[#111827] dark:text-[#F8FAFC] truncate">
        {row.passType.vip && <Crown className="h-3.5 w-3.5 shrink-0 text-[#D97706]" aria-label="VIP pass" />}
        <span className="truncate">{row.name}</span>
      </p>

      <div className="mt-1.5 flex flex-wrap justify-center gap-1">
        <PassTypeBadge passType={row.passType.key} short />
        <ContributorRoleBadge role={row.contributorRole} badge={row.contributorBadge} short />
      </div>

      {prize && (
        <div className="mt-2 flex justify-center">
          <span className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10.5px] font-extrabold border ${prize.tone}`}>
            <Award className="w-3 h-3 shrink-0" aria-hidden="true" />
            {prize.label}
          </span>
        </div>
      )}

      <p className="mt-1.5 text-[11.5px] sm:text-[12.5px] text-[#64748B] dark:text-[#94A3B8] truncate">{row.sub}</p>

      <div className="my-2.5 border-t border-[#ECEFF4] dark:border-[#232938]" aria-hidden="true" />

      <p
        className={`text-[16px] sm:text-[19px] font-black tabular-nums ${
          first ? 'text-[#EA580C] dark:text-[#FB923C]' : 'text-[#111827] dark:text-[#F8FAFC]'
        }`}
      >
        {row.scoreDisplay}
      </p>
      {row.accuracy != null && (
        <p className="text-[12px] font-bold text-[#16A34A] dark:text-[#4ADE80] tabular-nums">
          {Number(row.accuracy).toFixed(0)}% acc
        </p>
      )}
    </div>
  );
}

function RankRow({ row, rewardsCfg }) {
  const prize = getRankRewardBadge(row.rank, rewardsCfg);

  return (
    <li
      className={`flex items-center gap-3 sm:gap-4 rounded-2xl border px-4 py-3 transition ${
        row.isMe
          ? 'bg-orange-50/60 dark:bg-orange-950/30 border-[#EA580C] ring-1 ring-[#EA580C]/40'
          : 'bg-white dark:bg-[#141822] border-[#DFE3E8] dark:border-[#252B3B] hover:border-[#EA580C]/40'
      }`}
    >
      <span className="w-7 shrink-0 text-center text-[15px] font-black text-[#64748B] dark:text-[#94A3B8] tabular-nums">
        #{row.rank}
      </span>
      <span
        className="flex w-10 h-10 sm:w-11 sm:h-11 shrink-0 items-center justify-center rounded-full bg-[#F1F5F9] dark:bg-[#252B3B] text-[13px] font-black text-[#111827] dark:text-[#F8FAFC]"
        aria-hidden="true"
      >
        {initials(row.name)}
      </span>
      <span className="min-w-0 flex-1">
        <span className="flex flex-wrap items-center gap-1.5 text-[14.5px] sm:text-[15.5px] font-extrabold text-[#111827] dark:text-[#F8FAFC]">
          {row.passType.vip && <Crown className="h-3.5 w-3.5 shrink-0 text-[#D97706]" aria-label="VIP pass" />}
          <span className="truncate">{row.name}</span>
          <PassTypeBadge passType={row.passType.key} short />
          <ContributorRoleBadge role={row.contributorRole} badge={row.contributorBadge} short />
          {row.isMe && (
            <span className="px-1.5 py-0.5 rounded bg-[#EA580C] text-white text-[10px] font-black uppercase">
              You
            </span>
          )}
          {prize && (
            <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-extrabold border ${prize.tone}`}>
              <Award className="w-2.5 h-2.5 shrink-0" aria-hidden="true" />
              {prize.label}
            </span>
          )}
        </span>
        <span className="block text-[12px] text-[#64748B] dark:text-[#94A3B8] truncate mt-0.5">
          {row.sub}
          {row.attempts != null ? ` · ${row.attempts} ${row.attempts === 1 ? 'test' : 'tests'}` : ''}
        </span>
      </span>
      <span className="shrink-0 text-right">
        <span className="block text-[15.5px] sm:text-[17px] font-black text-[#111827] dark:text-[#F8FAFC] tabular-nums">
          {row.scoreDisplay}
        </span>
        {row.accuracy != null && (
          <span className="block text-[12px] font-bold text-[#16A34A] dark:text-[#4ADE80] tabular-nums">
            {Number(row.accuracy).toFixed(0)}% acc
          </span>
        )}
      </span>
    </li>
  );
}

export default function LeaderboardView({
  user = null,
  profile = null,
  attemptSummaries = {},
  onOpenAuth,
  onNavigateTab,
  embedded = false,
}) {
  const [rewardsCfg, setRewardsCfg] = useState(DEFAULT_LEADERBOARD_REWARDS_CONFIG);
  const [board, setBoard] = useState(() => { try { return new URLSearchParams(window.location.search).get('board') === 'ssc' ? 'ssc' : 'railway'; } catch { return 'railway'; } }); // 'railway' | 'ssc'
  const [sscExam, setSscExam] = useState('all'); // 'all' | 'ssc-gd' | 'ssc-mts' | 'ssc-cgl' | 'ssc-chsl' | 'ssc-dp-constable' | 'ssc-selection-post'
  const isSsc = board === 'ssc';
  const [scope, setScope] = useState(() => { try { const v = new URLSearchParams(window.location.search).get('scope'); return ['all-india','zone','category','per-test'].includes(v) ? v : 'all-india'; } catch { return 'all-india'; } }); // 'all-india' | 'zone' | 'category' | 'per-test'
  const [period, setPeriod] = useState(() => { try { const v = new URLSearchParams(window.location.search).get('period'); return ['daily','weekly','monthly','yearly'].includes(v) ? v : 'daily'; } catch { return 'daily'; } });
  const [periodTouched, setPeriodTouched] = useState(false);
  const [rows, setRows] = useState(null); // null = loading
  const [failed, setFailed] = useState(false);
  const [zoneFilter, setZoneFilter] = useState(() =>
    isSharedValue(profile?.rrb_zone) ? profile.rrb_zone : 'all'
  );
  const [categoryFilter, setCategoryFilter] = useState(() =>
    isSharedValue(profile?.category) ? profile.category : 'all'
  );
  const [searchQuery, setSearchQuery] = useState('');
  const [prizeOnly, setPrizeOnly] = useState(false);
  const filtersTouchedRef = useRef(false);
  const [pdfNote, setPdfNote] = useState('');
  const [certModalOpen, setCertModalOpen] = useState(false);
  const [rankStuck, setRankStuck] = useState(false);
  const podiumRef = useRef(null);
  // Filters in the URL (replace, never push): refresh/share reopen the
  // same board/scope/period without filling back history.
  useEffect(() => {
    if (embedded || window.location.pathname !== '/leaderboard') return;
    try {
      const url = new URL(window.location.href);
      const setOrDelete = (k, v, dflt) => { if (v && v !== dflt) url.searchParams.set(k, v); else url.searchParams.delete(k); };
      setOrDelete('board', board, 'railway');
      setOrDelete('scope', scope, 'all-india');
      setOrDelete('period', period, 'daily');
      setOrDelete('zone', zoneFilter, 'all');
      setOrDelete('category', categoryFilter, 'all');
      window.history.replaceState(window.history.state, '', url);
    } catch {}
  }, [embedded, board, scope, period, zoneFilter, categoryFilter]);

  // Sync admin-configured flexible reward cycle (Daily / Weekly / Monthly / 1 Year)
  useEffect(() => {
    let cancelled = false;
    import('../lib/supabaseClient')
      .then(({ supabase }) => fetchLeaderboardRewardsConfig(supabase))
      .then((cfg) => {
        if (cancelled || !cfg) return;
        setRewardsCfg(cfg);
        if (!periodTouched && cfg.activePeriod) {
          setPeriod(cfg.activePeriod);
        }
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [periodTouched]);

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
  const choosePeriod = (nextPeriod) => {
    setPeriodTouched(true);
    setPeriod(nextPeriod);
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
  }, [rows, scope]);

  useEffect(() => {
    if (scope === 'per-test') return undefined;
    let cancelled = false;
    setRows(null);
    setFailed(false);
    import('../lib/supabaseClient')
      .then(async ({ supabase }) => {
        const baseArgs = {
          p_period: period,
          p_limit: 50,
          p_zone: !isSsc && scope === 'zone' && zoneFilter !== 'all' ? zoneFilter : null,
          p_category: scope === 'category' && categoryFilter !== 'all' ? categoryFilter : null,
          p_gender: null,
        };
        // Board filter lives in the RPC (test_attempts.test_id prefix:
        // 'ssc-gd-%' / 'ssc-mts-%' vs everything else = Railway). The RPC
        // returns no per-test field, so the frontend cannot filter reliably
        // on its own — see migration 20261217_leaderboard_board_filter.sql.
        const boardArg = isSsc ? (sscExam === 'all' ? 'ssc' : sscExam) : 'railway';
        const primary = await supabase.rpc('get_leaderboard', { ...baseArgs, p_board: boardArg });
        if (!primary.error) return { data: primary.data, boardFiltered: true };
        // Fallback until that migration is deployed: old signature, then a
        // best-effort filter on the profile target_exam the RPC does return.
        const legacy = await supabase.rpc('get_leaderboard', baseArgs);
        return { data: legacy.data, error: legacy.error, boardFiltered: false };
      })
      .then(({ data, error, boardFiltered }) => {
        if (cancelled) return;
        if (error) {
          setFailed(true);
          setRows([]);
        } else {
          let list = Array.isArray(data) ? data : [];
          if (!boardFiltered) {
            list = list.filter((r) => {
              const t = String(r.target_exam || '').toLowerCase();
              if (!isSsc) return !t.includes('ssc');
              if (sscExam === 'ssc-gd') return t.includes('ssc') && (t.includes('gd') || (t.includes('constable') && !t.includes('delhi')));
              if (sscExam === 'ssc-mts') return t.includes('ssc') && (t.includes('mts') || t.includes('havaldar'));
              if (sscExam === 'ssc-cgl') return t.includes('ssc') && t.includes('cgl');
              if (sscExam === 'ssc-chsl') return t.includes('ssc') && t.includes('chsl');
              if (sscExam === 'ssc-dp-constable') return t.includes('delhi police');
              if (sscExam === 'ssc-selection-post') return t.includes('selection post');
              if (sscExam === 'ssc-stenographer') return t.includes('stenographer');
              if (sscExam === 'ssc-je') return t.includes('ssc') && (t.includes(' je') || t.includes('junior engineer'));
              if (sscExam === 'ssc-si-dp-capf') return t.includes('sub') || t.includes('capf') || t.includes('cpo');
              if (sscExam === 'ssc-jht') return t.includes('jht') || t.includes('translator');
              if (sscExam === 'ssc-dp-head-constable') return t.includes('head constable');
              if (sscExam === 'ssc-dp-driver') return t.includes('driver');
              return t.includes('ssc');
            });
            list = list.map((r, i) => ({ ...r, rank: i + 1 }));
          }
          setRows(list.map((r) => normalizeRow(r, board)));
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
  }, [period, scope, zoneFilter, categoryFilter, board, sscExam, isSsc]);

  const loading = rows === null && scope !== 'per-test';
  const allRows = rows || [];

  const filteredRows = useMemo(() => {
    let list = allRows;
    if (prizeOnly) {
      list = list.filter((r) => r.rank <= 10);
    }
    const q = searchQuery.trim().toLowerCase();
    if (q) {
      list = list.filter(
        (r) =>
          r.name.toLowerCase().includes(q) ||
          r.sub.toLowerCase().includes(q) ||
          r.zoneLabelText.toLowerCase().includes(q)
      );
    }
    return list;
  }, [allRows, prizeOnly, searchQuery]);

  const myRow = allRows.find((r) => r.isMe) || null;
  const podium = !searchQuery.trim() && !prizeOnly ? filteredRows.slice(0, 3) : [];
  const rest = !searchQuery.trim() && !prizeOnly ? filteredRows.slice(3) : filteredRows;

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

  const periodLabel = formatLeaderboardPeriodLabel(period);
  const scopeLabel = isSsc
    ? sscExam === 'ssc-gd'
      ? 'SSC GD'
      : sscExam === 'ssc-mts'
        ? 'SSC MTS'
        : sscExam === 'ssc-cgl'
          ? 'SSC CGL'
          : sscExam === 'ssc-chsl'
            ? 'SSC CHSL'
            : sscExam === 'ssc-dp-constable'
              ? 'SSC Delhi Police Constable'
              : sscExam === 'ssc-selection-post'
                ? 'SSC Selection Post'
              : sscExam === 'ssc-je'
                ? 'SSC JE'
                : sscExam === 'ssc-stenographer'
                ? 'SSC Stenographer'
                : sscExam === 'ssc-si-dp-capf'
                ? 'SSC SI Delhi Police & CAPF'
                : sscExam === 'ssc-jht'
                ? 'SSC JHT (Hindi Translators)'
                : sscExam === 'ssc-dp-head-constable'
                ? 'SSC Delhi Police Head Constable'
                : sscExam === 'ssc-dp-driver'
                ? 'SSC Delhi Police Driver'
              : scope === 'category' && categoryFilter !== 'all'
          ? `${categoryFilter} Category`
          : 'All-India SSC'
    : scope === 'zone'
      ? zoneFilter === 'all'
        ? 'Zone-wise'
        : zoneLabel(zoneFilter) || zoneFilter
      : scope === 'category'
        ? categoryFilter === 'all'
          ? 'Category-wise'
          : `${categoryFilter} Category`
        : 'All India';

  const handleDownloadPdf = () => {
    if (filteredRows.length === 0) {
      setPdfNote('PDF download will be available once ranks are recorded for this selection.');
      return;
    }
    const ok = exportLeaderboardPdf({ rows: filteredRows, scopeLabel, periodLabel });
    setPdfNote(
      ok
        ? 'Your printable leaderboard opened in a new tab — choose “Save as PDF” in the print dialog.'
        : 'The print tab could not be opened. Please allow pop-ups for railwayprep.com and try again.'
    );
  };

  return (
    <div className={embedded ? 'space-y-5' : 'max-w-5xl mx-auto px-3 sm:px-6 lg:px-8 py-5 sm:py-7 space-y-5'}>
      {/* Board separation tabs */}
      <div className="flex flex-wrap gap-2" role="tablist" aria-label="Leaderboard board">
        {[
          { id: 'railway', label: 'Railway Leaderboard' },
          { id: 'ssc', label: 'SSC Leaderboard' },
        ].map((item) => {
          const active = board === item.id;
          return (
            <button
              key={item.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => {
                setBoard(item.id);
                if (item.id === 'ssc' && scope === 'zone') setScope('all-india');
              }}
              className={`min-h-[42px] px-4 py-2 rounded-xl text-[13.5px] font-extrabold border cursor-pointer transition ${
                active
                  ? 'bg-[#EA580C] border-[#EA580C] text-white'
                  : 'bg-white dark:bg-[#141822] border-[#DFE3E8] dark:border-[#252B3B] text-[#334155] dark:text-[#CBD5E1] hover:border-[#EA580C]/60'
              }`}
            >
              {item.label}
            </button>
          );
        })}
      </div>
      {embedded && (
        <h2 className="text-xl sm:text-2xl font-black tracking-tight text-[#111827] dark:text-[#F8FAFC]">
          {isSsc ? 'All-India SSC Leaderboard' : 'All-India Railway Leaderboard'}
        </h2>
      )}

      {/* Flagship Charcoal Hero Banner (unless embedded cleanly inside LiveTestsView Hero) */}
      {!embedded && (
        <section className="rp-keep-dark rounded-2xl bg-gradient-to-r from-[#181B22] to-[#242936] border border-[#2A303E] p-5 sm:p-6 text-white shadow-sm">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-emerald-500/20 border border-emerald-400/40 text-[#4ADE80] text-[10.5px] font-black uppercase tracking-wider">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#4ADE80] animate-pulse" />
                  LIVE AIR RANKINGS
                </span>
                {rewardsCfg.active && (
                  <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-[#EA580C]/20 border border-[#EA580C]/45 text-[#FDBA74] text-[10.5px] font-black uppercase tracking-wider">
                    <Wallet className="w-3 h-3" aria-hidden="true" />
                    {formatLeaderboardCycleTag(rewardsCfg.activePeriod)}
                  </span>
                )}
              </div>

              <h1 className="mt-2.5 text-2xl sm:text-3xl font-black tracking-tight text-white">
                {isSsc
                  ? 'All-India SSC Leaderboard & Topper Rewards'
                  : 'All-India Railway Leaderboard & Topper Rewards'}
              </h1>
              <p className="mt-1.5 text-[13.5px] text-slate-300 max-w-2xl">
                {isSsc
                  ? 'Compare live SSC GD and SSC MTS mock scores across India in real time.'
                  : rewardsCfg.active
                    ? rewardsCfg.headline + ' — ' + rewardsCfg.subheadline
                    : 'Compare live mock & PYQ scores across every RRB Zone and Category in real time.'}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2.5 shrink-0">
              {onNavigateTab && (
                <button
                  type="button"
                  onClick={() => onNavigateTab('live-tests')}
                  className="min-h-[42px] px-4 py-2 rounded-xl bg-[#EA580C] hover:bg-[#C24E0A] text-white text-[13px] font-extrabold inline-flex items-center gap-1.5 cursor-pointer transition"
                >
                  <Radio className="w-4 h-4" aria-hidden="true" />
                  Attempt Today&rsquo;s Live Test
                </button>
              )}
              <button
                type="button"
                onClick={handleDownloadPdf}
                className="min-h-[42px] px-4 py-2 rounded-xl bg-white/10 hover:bg-white/20 border border-white/15 text-white text-[13px] font-bold inline-flex items-center gap-1.5 cursor-pointer transition"
              >
                <Download className="w-4 h-4" aria-hidden="true" />
                Export PDF
              </button>
            </div>
          </div>
        </section>
      )}

      {/* 3-Card Prize & Wallet Showcase Strip (Option 3 Highlight) */}
      {rewardsCfg.active && (
        <section aria-label="Leaderboard Wallet Cash & Pass Pro Prizes" className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          {rewardsCfg.tiers.map((tier, idx) => {
            const accents = [
              {
                border: 'border-amber-200 dark:border-amber-800/70',
                iconBg: 'bg-amber-50 dark:bg-amber-950/50 text-[#D97706] dark:text-[#FBBF24]',
                pill: 'bg-emerald-50 dark:bg-emerald-950/60 text-[#15803D] dark:text-[#4ADE80] border-emerald-200 dark:border-emerald-800/60',
                tag: tier.walletInr > 0 ? 'Instant Wallet' : 'Champion',
              },
              {
                border: 'border-orange-200 dark:border-orange-800/70',
                iconBg: 'bg-orange-50 dark:bg-orange-950/50 text-[#EA580C] dark:text-[#FB923C]',
                pill: 'bg-orange-50 dark:bg-orange-950/60 text-[#C24E0A] dark:text-[#FB923C] border-orange-200 dark:border-orange-800/60',
                tag: tier.walletInr > 0 ? 'Wallet + Pass' : 'Runner-Up',
              },
              {
                border: 'border-[#DFE3E8] dark:border-[#252B3B]',
                iconBg: 'bg-sky-50 dark:bg-sky-950/50 text-[#1D6FB8] dark:text-[#38BDF8]',
                pill: 'bg-sky-50 dark:bg-sky-950/60 text-[#1D6FB8] dark:text-[#38BDF8] border-sky-200 dark:border-sky-800/60',
                tag: 'Top 10 Pool',
              },
            ][idx] || {};

            return (
              <div
                key={tier.rankLabel}
                className={`rounded-2xl bg-white dark:bg-[#141822] border ${accents.border} p-4 shadow-xs flex items-start gap-3`}
              >
                <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${accents.iconBg}`}>
                  {idx === 0 ? <Crown className="w-5 h-5" /> : idx === 1 ? <Wallet className="w-5 h-5" /> : <Award className="w-5 h-5" />}
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="text-[11px] font-black uppercase tracking-wider text-[#64748B] dark:text-[#94A3B8]">
                      {tier.rankLabel}
                    </span>
                    <span className={`px-2 py-0.5 rounded-full text-[9.5px] font-black uppercase border ${accents.pill}`}>
                      {accents.tag}
                    </span>
                  </div>
                  <p className="mt-1 text-[14.5px] font-extrabold text-[#111827] dark:text-[#F8FAFC] leading-snug">
                    {tier.bonusLabel}
                  </p>
                  <p className="mt-0.5 text-[11.5px] text-[#64748B] dark:text-[#94A3B8]">
                    Active Cycle: <strong className="text-[#111827] dark:text-[#E2E8F0]">{formatLeaderboardPeriodLabel(rewardsCfg.activePeriod)}</strong>
                  </p>
                </div>
              </div>
            );
          })}
        </section>
      )}

      {/* Unified Period + Scope + Search Bar (Zero Nested Wizard Traps) */}
      <section className="rounded-2xl bg-white dark:bg-[#141822] border border-[#DFE3E8] dark:border-[#252B3B] p-4 sm:p-5 shadow-xs space-y-4">
        {/* Row 1: Flexible Period Selector */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <span className="block text-[10.5px] font-black uppercase tracking-wider text-[#EA580C]">
              Leaderboard Period (Flexible Cycle)
            </span>
            <p className="text-[12.5px] text-[#64748B] dark:text-[#94A3B8] mt-0.5">
              Switch between Daily, Weekly, Monthly, 1-Year Championship &amp; All-Time rankings.
            </p>
          </div>
          <div className="flex flex-wrap gap-1.5 rounded-xl bg-[#FAF9F6] dark:bg-[#0B0E14] border border-[#DFE3E8] dark:border-[#252B3B] p-1" role="tablist" aria-label="Leaderboard timeframe">
            {LEADERBOARD_PERIOD_OPTIONS.map((opt) => {
              const active = period === opt.id;
              const isReward = rewardsCfg.active && rewardsCfg.activePeriod === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => choosePeriod(opt.id)}
                  className={`min-h-[36px] px-3 py-1.5 rounded-lg text-[12.5px] font-bold cursor-pointer transition inline-flex items-center gap-1.5 ${
                    active
                      ? 'bg-[#EA580C] text-white shadow-xs'
                      : 'text-[#475569] dark:text-[#94A3B8] hover:text-[#111827] dark:hover:text-white'
                  }`}
                >
                  <span>{opt.label}</span>
                  {isReward && (
                    <span
                      className={`px-1.5 py-0.5 rounded text-[9px] font-black uppercase ${
                        active ? 'bg-white/20 text-white' : 'bg-emerald-50 dark:bg-emerald-950/60 text-[#15803D] dark:text-[#4ADE80]'
                      }`}
                    >
                      Prize
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* Row 2: Scope Tabs + Quick Search + Prize Toggle */}
        <div className="pt-3 border-t border-[#ECEFF4] dark:border-[#232938] flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div className="flex flex-wrap gap-2" role="tablist" aria-label="Leaderboard scope">
            {[
              { id: 'all-india', label: 'All India', icon: Trophy },
              ...(!isSsc ? [{ id: 'zone', label: 'Zone-wise', icon: MapPin }] : []),
              { id: 'category', label: 'Category-wise', icon: Users },
              { id: 'per-test', label: 'Per-Test Ranks', icon: ClipboardList },
            ].map((item) => {
              const Icon = item.icon;
              const active = scope === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setScope(item.id)}
                  className={`min-h-[38px] px-3.5 py-1.5 rounded-xl text-[12.5px] font-bold border cursor-pointer transition inline-flex items-center gap-1.5 ${
                    active
                      ? 'bg-[#181B22] dark:bg-[#EA580C] border-[#181B22] dark:border-[#EA580C] text-white'
                      : 'bg-[#FAF9F6] dark:bg-[#0B0E14] border-[#DFE3E8] dark:border-[#252B3B] text-[#334155] dark:text-[#CBD5E1] hover:border-[#EA580C]/60'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" aria-hidden="true" />
                  {item.label}
                </button>
              );
            })}
          </div>

          {scope !== 'per-test' && (
            <div className="flex flex-wrap items-center gap-2">
              <div className="relative flex-1 sm:flex-none sm:w-52">
                <Search className="w-3.5 h-3.5 text-[#64748B] absolute left-3 top-1/2 -translate-y-1/2" aria-hidden="true" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder={isSsc ? "Search name..." : "Search name or RRB zone..."}
                  aria-label={isSsc ? "Search SSC aspirant" : "Search aspirant or RRB zone"}
                  className="w-full h-9 pl-8 pr-3 rounded-xl border border-[#DFE3E8] dark:border-[#2E3648] bg-[#FAF9F6] dark:bg-[#0B0E14] text-[12.5px] text-[#111827] dark:text-[#F8FAFC] placeholder:text-[#94A3B8] focus:outline-none focus:border-[#EA580C]"
                />
              </div>

              <button
                type="button"
                aria-pressed={prizeOnly}
                onClick={() => setPrizeOnly((v) => !v)}
                className={`h-9 px-3 rounded-xl border text-[12px] font-bold inline-flex items-center gap-1.5 cursor-pointer transition ${
                  prizeOnly
                    ? 'bg-emerald-50 dark:bg-emerald-950/60 border-emerald-300 dark:border-emerald-700 text-[#15803D] dark:text-[#4ADE80]'
                    : 'bg-[#FAF9F6] dark:bg-[#0B0E14] border-[#DFE3E8] dark:border-[#252B3B] text-[#475569] dark:text-[#94A3B8]'
                }`}
              >
                <Filter className="w-3.5 h-3.5" aria-hidden="true" />
                Top 10 Prize Zone
              </button>
            </div>
          )}
        </div>

        {/* SSC exam filter (GD / MTS) — no RRB zone filter on the SSC board */}
        {isSsc && scope !== 'per-test' && (
          <div className="pt-3 border-t border-[#ECEFF4] dark:border-[#232938] flex flex-wrap items-center gap-2">
            <span className="text-[12px] font-extrabold text-[#111827] dark:text-[#F8FAFC] mr-1">SSC Exam:</span>
            {[
              { id: 'all', label: 'All SSC' },
              { id: 'ssc-gd', label: 'SSC GD' },
              { id: 'ssc-mts', label: 'SSC MTS' },
              { id: 'ssc-cgl', label: 'SSC CGL' },
              { id: 'ssc-chsl', label: 'SSC CHSL' },
              { id: 'ssc-dp-constable', label: 'SSC Delhi Police' },
              { id: 'ssc-selection-post', label: 'SSC Selection Post' },
              { id: 'ssc-stenographer', label: 'SSC Stenographer' },
              { id: 'ssc-je', label: 'SSC JE' },
              { id: 'ssc-si-dp-capf', label: 'SSC SI Delhi Police' },
              { id: 'ssc-jht', label: 'SSC JHT' },
              { id: 'ssc-dp-head-constable', label: 'SSC DP Head Constable' },
              { id: 'ssc-dp-driver', label: 'SSC DP Driver' },
            ].map((item) => {
              const active = sscExam === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setSscExam(item.id)}
                  className={`h-8 px-3 rounded-lg text-[12px] font-bold border cursor-pointer transition ${
                    active
                      ? 'bg-[#EA580C] border-[#EA580C] text-white'
                      : 'bg-[#FAF9F6] dark:bg-[#0B0E14] border-[#DFE3E8] dark:border-[#252B3B] text-[#475569] dark:text-[#94A3B8]'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </div>
        )}

        {/* Conditional Sub-Filter: Clean RRB Zone Picker OR Category Chips */}
        {!isSsc && scope === 'zone' && (
          <div className="pt-3 border-t border-[#ECEFF4] dark:border-[#232938] flex flex-wrap items-center gap-2.5">
            <label htmlFor="lb-zone-select" className="text-[12px] font-extrabold text-[#111827] dark:text-[#F8FAFC]">
              RRB Zone:
            </label>
            <select
              id="lb-zone-select"
              value={zoneFilter}
              onChange={(e) => chooseZone(e.target.value)}
              className="h-9 px-3 rounded-xl border border-[#DFE3E8] dark:border-[#2E3648] bg-[#FAF9F6] dark:bg-[#0B0E14] text-[12.5px] font-bold text-[#111827] dark:text-[#F8FAFC] focus:outline-none focus:border-[#EA580C]"
            >
              <option value="all">All 21 RRB Zones</option>
              {PROFILE_ZONE_OPTIONS.map((z) => (
                <option key={z.value} value={z.value}>
                  {z.label}
                </option>
              ))}
            </select>
            <span className="text-[12px] text-[#64748B] dark:text-[#94A3B8]">
              Defaults to your Dashboard profile zone when set.
            </span>
          </div>
        )}

        {scope === 'category' && (
          <div className="pt-3 border-t border-[#ECEFF4] dark:border-[#232938] flex flex-wrap items-center gap-2">
            <span className="text-[12px] font-extrabold text-[#111827] dark:text-[#F8FAFC] mr-1">Category:</span>
            {['all', ...CATEGORIES].map((cat) => {
              const active = categoryFilter === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  aria-pressed={active}
                  onClick={() => chooseCategory(cat)}
                  className={`h-8 px-3 rounded-lg text-[12px] font-bold border cursor-pointer transition ${
                    active
                      ? 'bg-[#EA580C] border-[#EA580C] text-white'
                      : 'bg-[#FAF9F6] dark:bg-[#0B0E14] border-[#DFE3E8] dark:border-[#252B3B] text-[#475569] dark:text-[#94A3B8]'
                  }`}
                >
                  {cat === 'all' ? 'All Categories' : cat}
                </button>
              );
            })}
          </div>
        )}
      </section>

      {/* Per-Test Leaderboard Explainer Panel */}
      {scope === 'per-test' ? (
        <section className="rounded-2xl bg-white dark:bg-[#141822] border border-[#DFE3E8] dark:border-[#252B3B] px-5 py-8 text-center shadow-xs">
          <Trophy className="w-10 h-10 text-[#EA580C] mx-auto" aria-hidden="true" />
          <h2 className="mt-3 text-lg font-extrabold text-[#111827] dark:text-[#F8FAFC]">
            Every Mock Test &amp; PYQ Shift Has Its Own Live Rank
          </h2>
          <p className="mx-auto mt-2 max-w-lg text-[13.5px] leading-relaxed text-[#475569] dark:text-[#94A3B8]">
            Submit any Railway or SSC full mock test, sectional test, or PYQ paper to unlock that paper&rsquo;s instant
            percentile &amp; topper table right on the result screen — no extra registration required.
          </p>
          <div className="mt-5 flex flex-wrap justify-center gap-3">
            <button
              type="button"
              onClick={() => onNavigateTab?.('mock-tests')}
              className="min-h-[42px] px-5 rounded-xl bg-[#EA580C] hover:bg-[#C24E0A] text-white text-[13.5px] font-bold cursor-pointer transition"
            >
              Browse 8,300+ CBT Mocks →
            </button>
            <button
              type="button"
              onClick={() => setScope('all-india')}
              className="min-h-[42px] px-5 rounded-xl bg-[#FAF9F6] dark:bg-[#1C2230] border border-[#DFE3E8] dark:border-[#2E3648] text-[#111827] dark:text-[#F8FAFC] text-[13.5px] font-bold cursor-pointer transition"
            >
              Back to All-India Board
            </button>
          </div>
        </section>
      ) : (
        <>
          {failed && !loading && (
            <p className="rounded-xl bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-800/60 px-4 py-3 text-[13px] font-bold text-[#B91C1C] dark:text-[#FCA5A5]" role="status">
              Live ranks could not be loaded right now. Please try again shortly.
            </p>
          )}

          {loading ? (
            <div className="space-y-3" aria-busy="true" aria-label="Loading leaderboard">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="h-44 rounded-2xl bg-white dark:bg-[#141822] border border-[#DFE3E8] dark:border-[#252B3B] animate-pulse" />
                <div className="h-44 rounded-2xl bg-white dark:bg-[#141822] border border-[#DFE3E8] dark:border-[#252B3B] animate-pulse" />
                <div className="h-44 rounded-2xl bg-white dark:bg-[#141822] border border-[#DFE3E8] dark:border-[#252B3B] animate-pulse" />
              </div>
              <div className="h-16 rounded-2xl bg-white dark:bg-[#141822] border border-[#DFE3E8] dark:border-[#252B3B] animate-pulse" />
            </div>
          ) : filteredRows.length === 0 ? (
            <div className="rounded-2xl bg-white dark:bg-[#141822] border border-[#DFE3E8] dark:border-[#252B3B] shadow-xs px-5 py-8 text-center">
              <p className="text-[17px] font-extrabold text-[#111827] dark:text-[#F8FAFC]">No ranks in this selection yet</p>
              <p className="mx-auto mt-2 max-w-md text-[13.5px] leading-relaxed text-[#475569] dark:text-[#94A3B8]">
                {searchQuery.trim()
                  ? `No aspirant matched "${searchQuery}" in ${periodLabel}.`
                  : scope === 'zone' && zoneFilter !== 'all'
                    ? `No student from ${scopeLabel} has a scored attempt in ${periodLabel} yet.`
                    : scope === 'category' && categoryFilter !== 'all'
                      ? `No ${categoryFilter} student has a scored attempt in ${periodLabel} yet.`
                      : `No scored attempts recorded in ${periodLabel} yet. Attempt a mock test today to claim #1 Rank!`}
              </p>
              <div className="mt-4 flex flex-wrap justify-center gap-2.5">
                {scope !== 'all-india' && (
                  <button
                    type="button"
                    onClick={() => setScope('all-india')}
                    className="min-h-[42px] px-4 rounded-xl bg-[#181B22] dark:bg-[#252B3B] text-white text-[13px] font-bold cursor-pointer"
                  >
                    View All India
                  </button>
                )}
                {onNavigateTab && (
                  <button
                    type="button"
                    onClick={() => onNavigateTab(isSsc ? 'mock-tests' : 'live-tests')}
                    className="min-h-[42px] px-4 rounded-xl bg-[#EA580C] hover:bg-[#C24E0A] text-white text-[13px] font-bold cursor-pointer"
                  >
                    {isSsc ? 'Attempt SSC Mock →' : 'Attempt Live Test →'}
                  </button>
                )}
              </div>
            </div>
          ) : (
            <>
              {/* Top-3 Podium (#2 Left, #1 Center Elevated, #3 Right on sm+) */}
              {podium.length > 0 && (
                <div ref={podiumRef} className="pt-3 grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-4 items-start">
                  <div className="order-2 sm:order-1">
                    {podium[1] ? <PodiumCard row={podium[1]} rewardsCfg={rewardsCfg} /> : <div aria-hidden="true" />}
                  </div>
                  <div className="order-1 sm:order-2">
                    {podium[0] && <PodiumCard row={podium[0]} first rewardsCfg={rewardsCfg} />}
                  </div>
                  <div className="order-3">
                    {podium[2] ? <PodiumCard row={podium[2]} rewardsCfg={rewardsCfg} /> : <div aria-hidden="true" />}
                  </div>
                </div>
              )}

              {rest.length > 0 && (
                <ol className="space-y-2.5">
                  {rest.map((row) => (
                    <RankRow key={`${row.rank}-${row.name}`} row={row} rewardsCfg={rewardsCfg} />
                  ))}
                </ol>
              )}
            </>
          )}

          {/* Legends & Info Note */}
          <div className="space-y-3">
            <ContributorRoleLegend />
            <PassTypeLegend compact />
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-2xl bg-white dark:bg-[#141822] border border-[#DFE3E8] dark:border-[#252B3B] px-4 py-3.5 text-[13px] leading-relaxed text-[#475569] dark:text-[#94A3B8]">
            <div className="flex items-start gap-2.5">
              <Info className="mt-0.5 w-4 h-4 shrink-0 text-[#EA580C]" aria-hidden="true" />
              <span>
                Showing <strong>{scopeLabel}</strong> · <strong>{periodLabel}</strong> standings.{' '}
                {isSsc
                  ? 'SSC ranks are All-India — set your Category in Dashboard settings to appear in Category leaderboards.'
                  : 'Set your RRB Zone & Category in Dashboard settings to appear in Zone/Category leaderboards.'}
              </span>
            </div>
            <button
              type="button"
              onClick={handleDownloadPdf}
              className="shrink-0 min-h-[38px] px-3.5 rounded-xl border border-[#DFE3E8] dark:border-[#2E3648] bg-[#FAF9F6] dark:bg-[#0B0E14] hover:border-[#EA580C] text-[12.5px] font-extrabold text-[#EA580C] dark:text-[#FB923C] inline-flex items-center gap-1.5 cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" aria-hidden="true" />
              Download PDF
            </button>
          </div>
          {pdfNote && (
            <p className="text-center text-[12.5px] text-[#64748B] dark:text-[#94A3B8]" role="status">
              {pdfNote}
            </p>
          )}

          {/* Sticky Your Rank Bar */}
          <section
            aria-label="Your rank"
            className={`rp-keep-dark ${rankStuck ? 'sticky bottom-[76px] md:bottom-4 z-30' : 'relative'} rounded-2xl bg-[#181B22] border border-[#2A303E] text-white shadow-lg px-5 py-4`}
          >
            {user ? (
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="min-w-0">
                  <p className="flex flex-wrap items-center gap-2 text-[14px] font-bold text-slate-300">
                    Your Rank ({periodLabel})
                    {myRow && <PassTypeBadge passType={myRow.passType.key} short />}
                  </p>
                  {myRow ? (
                    <p className="mt-0.5 text-[28px] leading-none font-black text-[#FB923C] tabular-nums">
                      #{myRow.rank}
                      <span className="ml-2 align-middle text-[13px] font-semibold text-slate-300">{scopeLabel}</span>
                    </p>
                  ) : (
                    <p className="mt-1 text-[13px] leading-relaxed text-slate-300">
                      {!isSsc && scope === 'zone' && !isSharedValue(profile?.rrb_zone)
                        ? 'Set your RRB Zone in Dashboard settings to appear in Zone rankings.'
                        : scope === 'category' && !isSharedValue(profile?.category)
                          ? 'Set your Category in Dashboard settings to appear in Category rankings.'
                          : myBest
                            ? `Attempt any scored mock during ${periodLabel} to rank on this board.`
                            : 'Attempt a mock test free to see your All-India rank.'}
                    </p>
                  )}
                </div>

                {myRow || myBest ? (
                  <div className="text-right shrink-0">
                    <p className="text-[10.5px] font-bold uppercase tracking-wider text-slate-400">Your Best Score</p>
                    <p className="text-[22px] leading-tight font-black tabular-nums text-white">
                      {myRow ? myRow.scoreDisplay : `${myBest.pct.toFixed(1)}%`}
                    </p>
                    {(myRow?.accuracy ?? myBest?.accuracy) != null && (
                      <p className="text-[12.5px] font-bold text-[#4ADE80] tabular-nums">
                        {Number(myRow?.accuracy ?? myBest.accuracy).toFixed(0)}% accuracy
                      </p>
                    )}
                    {myRow && deriveWinnerTier({ rank: myRow.rank, totalParticipants: rows.length }) && (
                      <button
                        type="button"
                        onClick={() => setCertModalOpen(true)}
                        className="mt-2 min-h-[34px] px-3 rounded-lg bg-[#D97706] hover:bg-[#B45309] text-white text-[11.5px] font-extrabold inline-flex items-center gap-1.5 cursor-pointer"
                      >
                        <Award className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>Download Winner Certificate</span>
                      </button>
                    )}
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => onNavigateTab?.('mock-tests')}
                    className="shrink-0 min-h-[42px] px-4 rounded-xl bg-[#EA580C] hover:bg-[#C24E0A] text-white text-[13px] font-extrabold cursor-pointer"
                  >
                    Start a Mock Test →
                  </button>
                )}
              </div>
            ) : (
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="min-w-0">
                  <p className="text-[15px] font-extrabold text-white">Track Your Rank &amp; Wallet Prizes</p>
                  <p className="mt-0.5 text-[12.5px] text-slate-300">
                    Log in free to save your All-India scores &amp; claim leaderboard wallet rewards.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => onOpenAuth?.('Log in free to save your test scores and see your rank:')}
                  className="shrink-0 inline-flex min-h-[42px] items-center gap-2 px-4 rounded-xl bg-[#EA580C] hover:bg-[#C24E0A] text-white text-[13.5px] font-extrabold cursor-pointer"
                >
                  <LogIn className="w-4 h-4" aria-hidden="true" />
                  Login Free
                </button>
              </div>
            )}
          </section>
        </>
      )}

      {/* Cross-Promotion Cards for Mocks & Digialm Answer Key Checker */}
      {!embedded && onNavigateTab && (
        <section aria-label="More preparation tools" className="grid grid-cols-1 md:grid-cols-2 gap-3.5 pt-2">
          <button
            type="button"
            onClick={() => onNavigateTab('mock-tests')}
            className="text-left rounded-2xl bg-white dark:bg-[#141822] border border-[#DFE3E8] dark:border-[#252B3B] hover:border-[#EA580C] p-4 flex items-center justify-between gap-3 cursor-pointer transition shadow-xs"
          >
            <div>
              <span className="text-[10.5px] font-black uppercase tracking-wider text-[#EA580C]">Full Test Series</span>
              <div className="mt-1 text-[15px] font-extrabold text-[#111827] dark:text-[#F8FAFC]">
                8,300+ CBT Mock Tests
              </div>
              <p className="text-[12px] text-[#64748B] dark:text-[#94A3B8] mt-0.5">
                Railway: RRB ALP, NTPC, Group D &amp; Technician. SSC: GD 567 + MTS 409 full &amp; sectional series.
              </p>
            </div>
            <Layers className="w-6 h-6 text-[#EA580C] shrink-0" aria-hidden="true" />
          </button>

          <button
            type="button"
            onClick={() => onNavigateTab('cutoff-predictor')}
            className="text-left rounded-2xl bg-white dark:bg-[#141822] border border-[#DFE3E8] dark:border-[#252B3B] hover:border-[#16A34A] p-4 flex items-center justify-between gap-3 cursor-pointer transition shadow-xs"
          >
            <div>
              <span className="text-[10.5px] font-black uppercase tracking-wider text-[#16A34A]">Instant URL Parser</span>
              <div className="mt-1 text-[15px] font-extrabold text-[#111827] dark:text-[#F8FAFC]">
                Answer Key Rank Checker — Railway &amp; SSC
              </div>
              <p className="text-[12px] text-[#64748B] dark:text-[#94A3B8] mt-0.5">
                Paste your RRB Digialm response URL, or check your SSC GD / SSC MTS score, shift rank &amp; expected cutoff.
              </p>
            </div>
            <FileCheck2 className="w-6 h-6 text-[#16A34A] shrink-0" aria-hidden="true" />
          </button>
        </section>
      )}
      {certModalOpen && myRow && (
        <WinnerCertificateModal
          studentName={profile?.full_name || myRow.name || (isSsc ? 'SSC Aspirant' : 'Railway Aspirant')}
          eventTitle={`RailwayPrep All-India ${isSsc ? 'SSC ' : 'Railway '}${periodLabel} Leaderboard (${scopeLabel})`}
          targetExam={
            isSsc
              ? /ssc/i.test(String(profile?.target_exam || ''))
                ? profile.target_exam
                : sscExam === 'ssc-gd'
                  ? 'SSC GD'
                  : sscExam === 'ssc-mts'
                    ? 'SSC MTS'
                    : sscExam === 'ssc-cgl'
                      ? 'SSC CGL'
                      : sscExam === 'ssc-chsl'
                        ? 'SSC CHSL'
                        : sscExam === 'ssc-dp-constable'
                          ? 'SSC Delhi Police Constable'
                          : sscExam === 'ssc-selection-post'
                            ? 'SSC Selection Post'
                            : sscExam === 'ssc-je'
                ? 'SSC JE'
                : sscExam === 'ssc-stenographer'
                              ? 'SSC Stenographer'
                              : 'SSC GD / MTS / CGL / CHSL / Delhi Police / Selection Post / Stenographer / JE / SI Delhi Police'
              : profile?.target_exam || 'Railway CBT'
          }
          rrbZone={!isSsc && profile?.rrb_zone && profile.rrb_zone !== 'prefer_not_to_say' ? profile.rrb_zone : ''}
          rank={myRow.rank}
          totalParticipants={Math.max(rows.length, myRow.rank)}
          scoreDisplay={myRow.scoreDisplay}
          accuracy={myRow.accuracy}
          onClose={() => setCertModalOpen(false)}
        />
      )}
    </div>
  );
}
