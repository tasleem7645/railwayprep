import React, { useEffect, useRef, useState } from 'react';
import { ArrowRight, Award, Crown, Trophy, Wallet } from 'lucide-react';
import PassTypeBadge from './PassTypeBadge';
import ContributorRoleBadge from './ContributorRoleBadge';
import { passTypeFromKey } from '../utils/passType';
import {
  DEFAULT_LEADERBOARD_REWARDS_CONFIG,
  LEADERBOARD_PERIOD_OPTIONS,
  fetchLeaderboardRewardsConfig,
  formatLeaderboardCycleTag,
  getRankRewardBadge,
} from '../utils/leaderboardRewardsConfig';

// Automatic leaderboard: every student with a scored attempt is included.
// Only safe fields come back from get_leaderboard (first name, target exam,
// best score %, accuracy, attempts) — never email or full name.
export default function LeaderboardCard({ limit = 10, onOpenLeaderboard = null, initialPeriod = null, board = 'railway' }) {
  const [period, setPeriod] = useState(initialPeriod || 'daily');
  const [rewardsCfg, setRewardsCfg] = useState(DEFAULT_LEADERBOARD_REWARDS_CONFIG);
  const [rows, setRows] = useState(null); // null = loading
  const [failed, setFailed] = useState(false);
  const [visible, setVisible] = useState(false);
  const rootRef = useRef(null);

  useEffect(() => {
    const el = rootRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') {
      setVisible(true);
      return undefined;
    }
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setVisible(true);
          io.disconnect();
        }
      },
      { rootMargin: '400px' }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    if (!visible) return undefined;
    let cancelled = false;
    import('../lib/supabaseClient')
      .then(({ supabase }) => fetchLeaderboardRewardsConfig(supabase))
      .then((cfg) => {
        if (cancelled || !cfg) return;
        setRewardsCfg(cfg);
        if (!initialPeriod && cfg.activePeriod) {
          setPeriod(cfg.activePeriod);
        }
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [visible, initialPeriod]);

  useEffect(() => {
    if (!visible) return undefined;
    let cancelled = false;
    setRows(null);
    setFailed(false);
    import('../lib/supabaseClient')
      .then(({ supabase }) => supabase.rpc('get_leaderboard', { p_period: period, p_limit: limit, p_board: board }))
      .then(({ data, error }) => {
        if (cancelled) return;
        if (error) {
          setFailed(true);
          setRows([]);
        } else {
          setRows(Array.isArray(data) ? data : []);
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
  }, [period, limit, visible, board]);

  const initials = (name = '') => {
    const parts = String(name).trim().split(/\s+/).filter(Boolean);
    if (parts.length === 0) return 'S';
    if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
    return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
  };

  const compactPeriods = LEADERBOARD_PERIOD_OPTIONS.filter((p) =>
    ['daily', 'weekly', 'monthly', 'yearly'].includes(p.id)
  );

  return (
    <div
      ref={rootRef}
      className="rounded-2xl bg-white dark:bg-[#141822] border border-[#DFE3E8] dark:border-[#252B3B] shadow-xs p-4 sm:p-5"
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="flex items-center gap-2 text-[17px] sm:text-lg font-extrabold text-[#111827] dark:text-[#F8FAFC]">
              <Trophy className="w-5 h-5 text-[#EA580C]" aria-hidden="true" />
              {board === 'ssc' ? 'All-India SSC Leaderboard' : 'All-India Railway Leaderboard'}
            </h2>
            {rewardsCfg.active && (
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-800/70 text-[#15803D] dark:text-[#4ADE80] text-[10.5px] font-black uppercase tracking-wider">
                <Wallet className="w-3 h-3" aria-hidden="true" />
                {rewardsCfg.homeBadgeText}
              </span>
            )}
          </div>
          <p className="mt-1 text-[12.5px] text-[#475569] dark:text-[#94A3B8]">
            {rewardsCfg.active
              ? `${formatLeaderboardCycleTag(rewardsCfg.activePeriod)} · Top toppers win Wallet Cash & Pass Pro.`
              : board === 'ssc' ? 'Ranked by best SSC mock test score.' : 'Ranked by best Railway mock test score. SSC has its own leaderboard.'}
          </p>
        </div>

        <div
          className="inline-flex flex-wrap rounded-xl bg-[#FAF9F6] dark:bg-[#0B0E14] border border-[#DFE3E8] dark:border-[#252B3B] p-1 gap-1"
          role="tablist"
          aria-label="Leaderboard period"
        >
          {compactPeriods.map((p) => {
            const active = period === p.id;
            const isRewardCycle = rewardsCfg.active && rewardsCfg.activePeriod === p.id;
            return (
              <button
                key={p.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setPeriod(p.id)}
                className={`min-h-[34px] px-2.5 sm:px-3 py-1 rounded-lg text-[12px] font-bold cursor-pointer transition inline-flex items-center gap-1 ${
                  active
                    ? 'bg-[#EA580C] text-white shadow-xs'
                    : 'text-[#475569] dark:text-[#94A3B8] hover:text-[#111827] dark:hover:text-white'
                }`}
              >
                <span>{p.label}</span>
                {isRewardCycle && (
                  <span
                    className={`w-1.5 h-1.5 rounded-full ${active ? 'bg-white' : 'bg-[#16A34A]'}`}
                    title="Active Prize Cycle"
                  />
                )}
              </button>
            );
          })}
        </div>
      </div>

      {rows === null ? (
        <div className="mt-4 space-y-2" aria-busy="true">
          <div className="h-14 rounded-xl bg-[#FAF9F6] dark:bg-[#0B0E14] animate-pulse" />
          <div className="h-14 rounded-xl bg-[#FAF9F6] dark:bg-[#0B0E14] animate-pulse" />
          <div className="h-14 rounded-xl bg-[#FAF9F6] dark:bg-[#0B0E14] animate-pulse" />
        </div>
      ) : rows.length === 0 ? (
        <div className="mt-4 rounded-xl border border-dashed border-[#DFE3E8] dark:border-[#252B3B] bg-[#FAF9F6] dark:bg-[#0B0E14] p-4 text-[13px] text-[#475569] dark:text-[#94A3B8]">
          {failed
            ? 'The leaderboard could not be loaded right now. Please try again shortly.'
            : period === 'daily'
              ? 'No scored attempts recorded yet today. Attempt any live or full mock test to claim #1 Rank today!'
              : `No scored attempts recorded for ${compactPeriods.find((x) => x.id === period)?.label || period}.`}
        </div>
      ) : (
        <ol className="mt-3.5 space-y-2">
          {rows.map((r) => {
            const passType = passTypeFromKey(r.pass_type);
            const rankNum = Number(r.rank);
            const prizeBadge = getRankRewardBadge(rankNum, rewardsCfg);
            return (
              <li
                key={`${r.rank}-${r.display_name}`}
                className={`flex items-center gap-3 rounded-xl border px-3.5 py-2.5 transition ${
                  rankNum === 1
                    ? 'border-[#EA580C]/60 bg-orange-50/45 dark:bg-orange-950/25'
                    : 'border-[#DFE3E8] dark:border-[#252B3B] bg-[#FAF9F6] dark:bg-[#0B0E14]/70'
                }`}
              >
                <span
                  className={`w-6 shrink-0 text-center text-[14px] font-black tabular-nums ${
                    rankNum === 1 ? 'text-[#EA580C] dark:text-[#FB923C]' : 'text-[#64748B] dark:text-[#94A3B8]'
                  }`}
                >
                  #{rankNum}
                </span>
                <span
                  className={`flex w-9 h-9 shrink-0 items-center justify-center rounded-full text-[12px] font-black ${
                    rankNum === 1
                      ? 'bg-[#EA580C] text-white'
                      : 'bg-[#E2E8F0] dark:bg-[#252B3B] text-[#111827] dark:text-[#F8FAFC]'
                  }`}
                  aria-hidden="true"
                >
                  {initials(r.display_name)}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="flex flex-wrap items-center gap-1.5 font-extrabold text-[13.5px] text-[#111827] dark:text-[#F8FAFC]">
                    {passType.vip && <Crown className="h-3.5 w-3.5 shrink-0 text-[#D97706]" aria-label="VIP pass" />}
                    <span className="truncate">{r.display_name}</span>
                    <PassTypeBadge passType={passType.key} short />
                    <ContributorRoleBadge role={r.contributor_role} badge={r.contributor_badge} short />
                    {prizeBadge && (
                      <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-extrabold border ${prizeBadge.tone}`}>
                        <Award className="w-2.5 h-2.5 shrink-0" aria-hidden="true" />
                        {prizeBadge.label}
                      </span>
                    )}
                  </span>
                  <span className="block text-[12px] text-[#64748B] dark:text-[#94A3B8] truncate">
                    {r.target_exam || 'Railway aspirant'} · {r.attempts} {Number(r.attempts) === 1 ? 'test' : 'tests'}
                  </span>
                </span>
                <span className="shrink-0 text-right">
                  <span className={`block text-[14.5px] font-black tabular-nums ${rankNum === 1 ? 'text-[#EA580C] dark:text-[#FB923C]' : 'text-[#111827] dark:text-[#F8FAFC]'}`}>
                    {r.best_score_pct != null ? `${Number(r.best_score_pct).toFixed(1)}%` : '—'}
                  </span>
                  {r.best_accuracy != null && (
                    <span className="block text-[11.5px] font-bold text-[#16A34A] dark:text-[#4ADE80] tabular-nums">
                      {Number(r.best_accuracy).toFixed(0)}% acc
                    </span>
                  )}
                </span>
              </li>
            );
          })}
        </ol>
      )}

      <a
        href="/leaderboard"
        onClick={(e) => {
          if (onOpenLeaderboard) {
            e.preventDefault();
            onOpenLeaderboard('leaderboard');
          }
        }}
        className="mt-4 flex min-h-[42px] items-center justify-center gap-2 rounded-xl border border-[#DFE3E8] dark:border-[#2E3648] bg-[#FAF9F6] dark:bg-[#0B0E14] hover:border-[#EA580C] text-[13.5px] font-extrabold text-[#EA580C] dark:text-[#FB923C] transition"
      >
        View Full Leaderboard &amp; Wallet Prizes
        <ArrowRight className="w-4 h-4" aria-hidden="true" />
      </a>
    </div>
  );
}
