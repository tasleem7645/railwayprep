import React, { useCallback, useEffect, useState } from 'react';
import { Award, CheckCircle2, Crown, RefreshCw, Search, ShieldAlert, Trophy, Wallet } from 'lucide-react';
import WinnerCertificateModal from './WinnerCertificateModal';
import { formatLeaderboardPeriodLabel } from '../utils/leaderboardRewardsConfig';
import {
  DEFAULT_LEADERBOARD_REWARDS_CONFIG,
  LEADERBOARD_PERIOD_OPTIONS,
  clearLeaderboardRewardsCache,
  fetchLeaderboardRewardsConfig,
  normalizeLeaderboardRewardsConfig,
} from '../utils/leaderboardRewardsConfig';

export default function AdminLeaderboardRewardsPanel({
  supabase,
  user,
  exclusions = [],
  profiles = [],
  onReload,
  setMsg,
  onOpen360,
  cardCls,
  btnCls,
  ghostCls,
  inputCls,
  titleCls,
  subCls,
  labelCls,
}) {
  const [cfg, setCfg] = useState(DEFAULT_LEADERBOARD_REWARDS_CONFIG);
  const [savingCfg, setSavingCfg] = useState(false);

  const [period, setPeriod] = useState('daily');
  const [standings, setStandings] = useState([]);
  const [loadingStandings, setLoadingStandings] = useState(false);
  const [payoutBusyId, setPayoutBusyId] = useState(null);
  const [customDraft, setCustomDraft] = useState(null); // { userId, name, rank, amount, reason }
  const [confirmPrizeKey, setConfirmPrizeKey] = useState('');
  const [certTarget, setCertTarget] = useState(null);
  const [dirQuery, setDirQuery] = useState('');

  useEffect(() => {
    fetchLeaderboardRewardsConfig(supabase, { force: true })
      .then((res) => {
        if (res) {
          setCfg(res);
          if (res.activePeriod) setPeriod(res.activePeriod);
        }
      })
      .catch(() => {});
  }, [supabase]);

  const loadStandings = useCallback(async (targetPeriod = period) => {
    setLoadingStandings(true);
    try {
      const { data, error } = await supabase.rpc('admin_leaderboard_standings', {
        p_period: targetPeriod,
        p_limit: 40,
        p_zone: null,
        p_category: null,
      });
      if (error) throw error;
      setStandings(Array.isArray(data) ? data : []);
    } catch (e) {
      setMsg?.(`Standings error: ${e.message}`);
      setStandings([]);
    } finally {
      setLoadingStandings(false);
    }
  }, [supabase, period, setMsg]);

  useEffect(() => {
    loadStandings(period);
  }, [loadStandings, period]);

  const applyPreset = (presetKey) => {
    if (presetKey === 'daily') {
      setCfg((s) =>
        normalizeLeaderboardRewardsConfig({
          ...s,
          active: true,
          activePeriod: 'daily',
          headline: 'Daily Toppers Win ₹100 / ₹50 Wallet Cash & Pass Pro',
          homeBadgeText: 'Win ₹100 / ₹50 Wallet',
          tiers: [
            { rankLabel: 'Rank #1', walletInr: 100, bonusLabel: '₹100 Wallet + Gold Crown', passDays: 0 },
            { rankLabel: 'Rank #2', walletInr: 50, bonusLabel: '₹50 Wallet + Pass Pro', passDays: 30 },
            { rankLabel: 'Rank #3–#10', walletInr: 0, bonusLabel: 'Free Pass Pro & Points', passDays: 7 },
          ],
        })
      );
      return;
    }
    if (presetKey === 'weekly') {
      setCfg((s) =>
        normalizeLeaderboardRewardsConfig({
          ...s,
          active: true,
          activePeriod: 'weekly',
          headline: 'Weekly Champions Win ₹250 / ₹100 Wallet + Pass Pro',
          homeBadgeText: 'Win ₹250 / ₹100 Wallet',
          tiers: [
            { rankLabel: 'Rank #1', walletInr: 250, bonusLabel: '₹250 Wallet + Gold Crown', passDays: 30 },
            { rankLabel: 'Rank #2', walletInr: 100, bonusLabel: '₹100 Wallet + Pass Pro', passDays: 30 },
            { rankLabel: 'Rank #3–#10', walletInr: 0, bonusLabel: 'Free Pass Pro & Points', passDays: 14 },
          ],
        })
      );
      return;
    }
    setCfg((s) =>
      normalizeLeaderboardRewardsConfig({
        ...s,
        active: true,
        activePeriod: 'yearly',
        headline: '1-Year Toppers Win ₹500 / ₹200 Wallet + VIP Pack',
        homeBadgeText: 'Win ₹500 / ₹200 Wallet',
        tiers: [
          { rankLabel: 'Rank #1', walletInr: 500, bonusLabel: '₹500 Wallet + VIP Crown', passDays: 365 },
          { rankLabel: 'Rank #2', walletInr: 200, bonusLabel: '₹200 Wallet + Pass Pro', passDays: 180 },
          { rankLabel: 'Rank #3–#10', walletInr: 50, bonusLabel: '₹50 Wallet + 30d Pass', passDays: 30 },
        ],
      })
    );
  };

  const updateTier = (idx, patch) => {
    setCfg((prev) => {
      const nextTiers = prev.tiers.map((t, i) => (i === idx ? { ...t, ...patch } : t));
      return { ...prev, tiers: nextTiers };
    });
  };

  const handleSaveConfig = async () => {
    setSavingCfg(true);
    setMsg?.('');
    try {
      const clean = normalizeLeaderboardRewardsConfig(cfg);
      const { error } = await supabase.from('site_settings').upsert({
        key: 'leaderboard_rewards_config',
        value: clean,
        updated_at: new Date().toISOString(),
        updated_by: user?.id || null,
      });
      if (error) throw error;
      clearLeaderboardRewardsCache();
      setCfg(clean);
      setMsg?.(`Saved! Active cycle set to "${clean.activePeriod}" and highlighted live across Homepage & Leaderboard.`);
    } catch (e) {
      setMsg?.(`Save error: ${e.message}`);
    } finally {
      setSavingCfg(false);
    }
  };

  const creditWalletPrize = async ({ userId, fullName, rank, amountInr, reason }) => {
    const amt = Number(amountInr);
    if (!Number.isFinite(amt) || amt <= 0) {
      setMsg?.('Enter a valid positive ₹ wallet amount. Negative deductions are not allowed here.');
      return;
    }
    // Two-tap confirm: wallet credit is real money value and the RPC has no
    // period/rank dedupe, so a repeat click must never double-pay silently.
    const key = `${userId}:${amt}:${period}:${rank || ''}`;
    if (confirmPrizeKey !== key) {
      setConfirmPrizeKey(key);
      setMsg?.(`Tap the same prize button again to confirm crediting ₹${amt} wallet to ${fullName || 'Student'}.`);
      return;
    }
    setConfirmPrizeKey('');
    setPayoutBusyId(userId);
    setMsg?.('');
    try {
      const { data, error } = await supabase.rpc('admin_credit_wallet_prize', {
        p_user_id: userId,
        p_amount_inr: amt,
        p_reason: reason || `Leaderboard Prize (${period})`,
        p_period: period,
        p_rank: rank ? Number(rank) : null,
        p_notify: true,
      });
      if (error) throw error;
      setMsg?.(
        `Credited ₹${amt} Wallet prize to ${fullName || 'Student'}! New balance: ₹${data?.wallet_balance_inr ?? amt}.`
      );
      setCustomDraft(null);
      await loadStandings(period);
    } catch (e) {
      setMsg?.(`Wallet prize error: ${e.message}`);
    } finally {
      setPayoutBusyId(null);
    }
  };

  const grantPassPrize = async (userId, fullName, days = 30) => {
    setPayoutBusyId(userId);
    setMsg?.('');
    try {
      const { error } = await supabase.rpc('admin_set_membership', {
        p_user_id: userId,
        p_days: days,
        p_plan: 'admin_grant',
        p_ad_free: false,
        p_note: `leaderboard_reward_${period}`,
      });
      if (error) throw error;
      setMsg?.(`Granted ${days}d Admin Pass Pro to ${fullName || 'Student'}.`);
      await loadStandings(period);
    } catch (e) {
      setMsg?.(`Pass grant error: ${e.message}`);
    } finally {
      setPayoutBusyId(null);
    }
  };

  const toggleExclusion = async (userId, currentlyExcluded) => {
    setPayoutBusyId(userId);
    setMsg?.('');
    try {
      if (currentlyExcluded) {
        const { error } = await supabase.from('leaderboard_exclusions').delete().eq('user_id', userId);
        if (error) throw error;
        setMsg?.('Restored student to public leaderboards.');
      } else {
        const { error } = await supabase.from('leaderboard_exclusions').upsert({ user_id: userId, reason: 'admin' });
        if (error) throw error;
        setMsg?.('Excluded student from public leaderboards.');
      }
      await Promise.all([loadStandings(period), onReload?.()]);
    } catch (e) {
      setMsg?.(`Exclusion error: ${e.message}`);
    } finally {
      setPayoutBusyId(null);
    }
  };

  const excludedSet = new Set(exclusions.map((r) => r.user_id));
  const filteredDirectory = profiles
    .filter((p) => {
      const q = dirQuery.trim().toLowerCase();
      if (!q) return true;
      return (
        String(p.full_name || '').toLowerCase().includes(q) ||
        String(p.email || '').toLowerCase().includes(q)
      );
    })
    .slice(0, 60);

  return (
    <section className="space-y-5">
      {/* 1. Flexible Leaderboard Rewards & Cycle Config */}
      <div className={cardCls + ' space-y-4'}>
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <p className={labelCls}>Live Site Settings • Flexible Cycle &amp; Wallet Prizes</p>
            <h2 className="mt-1 text-lg font-black text-[#1C2733] dark:text-[#F8FAFC]">
              Leaderboard Reward Cycle &amp; Homepage Highlight Control
            </h2>
            <p className={subCls}>
              Switch Daily Topper / Weekly / Monthly / 1-Year reward cycle &amp; edit ₹50 / ₹100 wallet prizes live.
            </p>
          </div>
          <div className="flex flex-wrap gap-1.5">
            <button type="button" className={ghostCls + ' !min-h-[34px] !py-1 !px-3 !text-xs'} onClick={() => applyPreset('daily')}>
              Preset: Daily ₹100/₹50
            </button>
            <button type="button" className={ghostCls + ' !min-h-[34px] !py-1 !px-3 !text-xs'} onClick={() => applyPreset('weekly')}>
              Preset: Weekly ₹250/₹100
            </button>
            <button type="button" className={ghostCls + ' !min-h-[34px] !py-1 !px-3 !text-xs'} onClick={() => applyPreset('yearly')}>
              Preset: 1-Yr ₹500/₹200
            </button>
          </div>
        </div>

        <div className="flex flex-wrap gap-4 pt-1">
          <label className="flex items-center gap-2 text-xs font-extrabold text-[#1C2733] dark:text-[#F8FAFC] cursor-pointer">
            <input
              type="checkbox"
              className="accent-[#EA580C] w-4 h-4"
              checked={Boolean(cfg.active)}
              onChange={(e) => setCfg((s) => ({ ...s, active: e.target.checked }))}
            />
            Rewards Showcase Active on Leaderboard &amp; Live Tests
          </label>
          <label className="flex items-center gap-2 text-xs font-extrabold text-[#1C2733] dark:text-[#F8FAFC] cursor-pointer">
            <input
              type="checkbox"
              className="accent-[#16A34A] w-4 h-4"
              checked={Boolean(cfg.highlightOnHome)}
              onChange={(e) => setCfg((s) => ({ ...s, highlightOnHome: e.target.checked }))}
            />
            Highlight Wallet Prizes &amp; Leaderboard on Homepage
          </label>
        </div>

        <div className="grid sm:grid-cols-3 gap-3">
          <div>
            <label className="block text-[11px] font-bold text-[#5B6570] dark:text-[#94A3B8] mb-1">Active Reward Cycle</label>
            <select
              className={inputCls}
              value={cfg.activePeriod}
              onChange={(e) => setCfg((s) => ({ ...s, activePeriod: e.target.value }))}
            >
              {LEADERBOARD_PERIOD_OPTIONS.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.label} ({p.shortLabel})
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-[11px] font-bold text-[#5B6570] dark:text-[#94A3B8] mb-1">Homepage Pill Badge</label>
            <input
              className={inputCls}
              placeholder="e.g. Win ₹100 / ₹50 Wallet"
              value={cfg.homeBadgeText}
              onChange={(e) => setCfg((s) => ({ ...s, homeBadgeText: e.target.value }))}
            />
          </div>
          <div>
            <label className="block text-[11px] font-bold text-[#5B6570] dark:text-[#94A3B8] mb-1">Reward Headline</label>
            <input
              className={inputCls}
              placeholder="Top Ranks Win ₹100 / ₹50 Wallet Cash"
              value={cfg.headline}
              onChange={(e) => setCfg((s) => ({ ...s, headline: e.target.value }))}
            />
          </div>
        </div>

        {/* 3 Editable Prize Tiers */}
        <div className="grid sm:grid-cols-3 gap-3">
          {cfg.tiers.map((tier, idx) => (
            <div key={idx} className="rounded-xl border border-[#DFE3E8] dark:border-[#252B3B] bg-[#FAF9F6] dark:bg-[#0B0E14] p-3 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-black uppercase text-[#EA580C]">{tier.rankLabel}</span>
                <span className="text-[10.5px] font-bold text-[#16A34A]">₹{tier.walletInr} + {tier.passDays}d</span>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-[10px] font-bold text-[#64748B]">Wallet (₹)</label>
                  <input
                    type="number"
                    min="0"
                    max="10000"
                    className={inputCls + ' !py-1.5 !text-xs'}
                    value={tier.walletInr}
                    onChange={(e) => updateTier(idx, { walletInr: Number(e.target.value || 0) })}
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-bold text-[#64748B]">Pass Days</label>
                  <input
                    type="number"
                    min="0"
                    max="3650"
                    className={inputCls + ' !py-1.5 !text-xs'}
                    value={tier.passDays}
                    onChange={(e) => updateTier(idx, { passDays: Number(e.target.value || 0) })}
                  />
                </div>
              </div>
              <input
                className={inputCls + ' !py-1.5 !text-xs'}
                placeholder="Bonus display label"
                value={tier.bonusLabel}
                onChange={(e) => updateTier(idx, { bonusLabel: e.target.value })}
              />
            </div>
          ))}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
          <span className="text-xs text-[#5B6570] dark:text-[#94A3B8]">
            Changes immediately sync to Homepage, Live Tests &amp; All-India Leaderboard.
          </span>
          <button type="button" className={btnCls} disabled={savingCfg} onClick={handleSaveConfig}>
            {savingCfg ? 'Saving Config…' : 'Save & Publish Live Config'}
          </button>
        </div>
      </div>

      {/* 2. Ranked Topper Standings + Direct Wallet Prize Credit */}
      <div className={cardCls + ' space-y-4'}>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className={labelCls}>Instant Wallet &amp; Pass Pro Payouts</p>
            <h3 className={titleCls + ' text-base flex items-center gap-2'}>
              <Trophy className="w-4 h-4 text-[#EA580C]" />
              Live Standings &amp; 1-Click Topper Prize Payout
            </h3>
          </div>
          <div className="flex flex-wrap items-center gap-1.5">
            {LEADERBOARD_PERIOD_OPTIONS.map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => setPeriod(opt.id)}
                className={`min-h-[34px] px-3 py-1 rounded-lg text-xs font-bold border cursor-pointer ${
                  period === opt.id
                    ? 'bg-[#EA580C] border-[#EA580C] text-white'
                    : 'bg-[#FAF9F6] dark:bg-[#0B0E14] border-[#DFE3E8] dark:border-[#252B3B] text-[#5B6570] dark:text-[#94A3B8]'
                }`}
              >
                {opt.label}
              </button>
            ))}
            <button
              type="button"
              onClick={() => loadStandings(period)}
              className={ghostCls + ' !min-h-[34px] !py-1 !px-2.5 !text-xs'}
              title="Refresh Standings"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${loadingStandings ? 'animate-spin' : ''}`} />
            </button>
          </div>
        </div>

        {/* Inline Custom Amount Dialog */}
        {customDraft && (
          <div className="rounded-xl border-2 border-[#EA580C] bg-[#FFF7ED] dark:bg-[#1B2230] p-3.5 space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <p className="text-xs font-black text-[#1C2733] dark:text-[#FDBA74]">
                Custom Wallet Prize for #{customDraft.rank} {customDraft.name}
              </p>
              <button
                type="button"
                className="text-xs font-bold text-[#64748B] hover:text-[#111827] dark:hover:text-white cursor-pointer"
                onClick={() => setCustomDraft(null)}
              >
                Cancel
              </button>
            </div>
            <div className="grid sm:grid-cols-3 gap-2">
              <input
                type="number"
                className={inputCls + ' !py-1.5 !text-xs'}
                placeholder="Amount ₹ (e.g. 50, 100, 200)"
                value={customDraft.amount}
                onChange={(e) => setCustomDraft((s) => ({ ...s, amount: e.target.value }))}
              />
              <input
                className={inputCls + ' !py-1.5 !text-xs sm:col-span-2'}
                placeholder="Reason (shown in student Wallet History & Bell alert)"
                value={customDraft.reason}
                onChange={(e) => setCustomDraft((s) => ({ ...s, reason: e.target.value }))}
              />
            </div>
            <button
              type="button"
              disabled={payoutBusyId === customDraft.userId}
              className={btnCls + ' !min-h-[36px] !py-1.5 !text-xs'}
              onClick={() =>
                creditWalletPrize({
                  userId: customDraft.userId,
                  fullName: customDraft.name,
                  rank: customDraft.rank,
                  amountInr: customDraft.amount,
                  reason: customDraft.reason,
                })
              }
            >
              Credit ₹{customDraft.amount || 0} Wallet + Send Notification
            </button>
          </div>
        )}

        {loadingStandings ? (
          <p className={subCls}>Loading ranked toppers…</p>
        ) : standings.length === 0 ? (
          <p className={subCls}>No scored attempts recorded in this period yet.</p>
        ) : (
          <div className="space-y-2">
            {standings.map((r) => {
              const busyRow = payoutBusyId === r.user_id;
              return (
                <div
                  key={r.user_id}
                  className="rounded-xl border border-[#DFE3E8] dark:border-[#252B3B] bg-[#FAF9F6] dark:bg-[#0B0E14] p-3 flex flex-wrap items-center justify-between gap-3"
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="px-2 py-0.5 rounded-full bg-[#181B22] text-white text-[11px] font-black tabular-nums">
                        #{r.rank}
                      </span>
                      <span className="font-extrabold text-sm text-[#1C2733] dark:text-[#F8FAFC] truncate">
                        {r.full_name}
                      </span>
                      <span className="px-2 py-0.5 rounded-full bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-800/70 text-[#15803D] dark:text-[#4ADE80] text-[10.5px] font-black tabular-nums">
                        Wallet ₹{Number(r.wallet_balance_inr || 0)}
                      </span>
                      {r.is_excluded && (
                        <span className="px-2 py-0.5 rounded-full bg-red-50 text-[#DC2626] text-[10px] font-black uppercase">
                          Excluded
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-[#5B6570] dark:text-[#94A3B8] mt-1 truncate">
                      {r.email} • Best: <strong className="text-[#EA580C]">{Number(r.best_score_pct || 0).toFixed(1)}%</strong> ({Number(r.best_accuracy || 0).toFixed(0)}% acc, {r.attempts} tests)
                      {r.rrb_zone ? ` • ${r.rrb_zone}` : ''}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-1.5">
                    <button
                      type="button"
                      disabled={busyRow}
                      onClick={() =>
                        creditWalletPrize({
                          userId: r.user_id,
                          fullName: r.full_name,
                          rank: r.rank,
                          amountInr: 50,
                          reason: `Rank #${r.rank} Leaderboard Wallet Prize`,
                        })
                      }
                      className="min-h-[34px] px-2.5 py-1 rounded-lg bg-[#16A34A] hover:bg-[#15803D] text-white text-xs font-extrabold cursor-pointer disabled:opacity-50"
                    >
                      +₹50 Wallet
                    </button>
                    <button
                      type="button"
                      disabled={busyRow}
                      onClick={() =>
                        creditWalletPrize({
                          userId: r.user_id,
                          fullName: r.full_name,
                          rank: r.rank,
                          amountInr: 100,
                          reason: `Rank #${r.rank} Leaderboard Topper Prize`,
                        })
                      }
                      className="min-h-[34px] px-2.5 py-1 rounded-lg bg-[#EA580C] hover:bg-[#C24E0A] text-white text-xs font-extrabold cursor-pointer disabled:opacity-50"
                    >
                      +₹100 Wallet
                    </button>
                    <button
                      type="button"
                      disabled={busyRow}
                      onClick={() =>
                        setCustomDraft({
                          userId: r.user_id,
                          name: r.full_name,
                          rank: r.rank,
                          amount: '50',
                          reason: `Leaderboard Rank #${r.rank} Reward`,
                        })
                      }
                      className={ghostCls + ' !min-h-[34px] !py-1 !px-2.5 !text-xs'}
                    >
                      Custom ₹
                    </button>
                    <button
                      type="button"
                      disabled={busyRow}
                      onClick={() => grantPassPrize(r.user_id, r.full_name, 30)}
                      className={ghostCls + ' !min-h-[34px] !py-1 !px-2.5 !text-xs'}
                    >
                      +30d Pass
                    </button>
                    {r.rank <= 10 && !r.is_excluded && (
                      <button
                        type="button"
                        onClick={() => setCertTarget(r)}
                        className="min-h-[34px] px-2.5 py-1 rounded-lg bg-[#D97706] hover:bg-[#B45309] text-white text-xs font-extrabold inline-flex items-center gap-1 cursor-pointer"
                      >
                        <Award className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>Certificate</span>
                      </button>
                    )}
                    {onOpen360 && (
                      <button
                        type="button"
                        onClick={() => onOpen360(r.user_id, 'Leaderboard Control')}
                        className={ghostCls + ' !min-h-[34px] !py-1 !px-2.5 !text-xs'}
                      >
                        360°
                      </button>
                    )}
                    <button
                      type="button"
                      disabled={busyRow}
                      onClick={() => toggleExclusion(r.user_id, r.is_excluded)}
                      className={ghostCls + ' !min-h-[34px] !py-1 !px-2.5 !text-xs'}
                    >
                      {r.is_excluded ? 'Restore' : 'Exclude'}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* 3. Exclusions Search Directory */}
      <div className={cardCls + ' space-y-3'}>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className={titleCls + ' flex items-center gap-1.5 text-sm'}>
              <ShieldAlert className="w-4 h-4 text-[#EA580C]" />
              Student Exclusions ({exclusions.length} excluded)
            </h3>
            <p className={subCls + ' !text-xs'}>Search any registered account to exclude or restore from public leaderboards.</p>
          </div>
          <div className="relative w-full sm:w-64">
            <Search className="w-3.5 h-3.5 text-[#64748B] absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              className={inputCls + ' !pl-8 !py-1.5 !text-xs'}
              placeholder="Search name or email..."
              value={dirQuery}
              onChange={(e) => setDirQuery(e.target.value)}
            />
          </div>
        </div>
        <div className="space-y-2 max-h-[360px] overflow-y-auto pr-1">
          {filteredDirectory.map((p) => {
            const ex = excludedSet.has(p.id);
            return (
              <div
                key={p.id}
                className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#DFE3E8] dark:border-[#252B3B] bg-[#FAF9F6] dark:bg-[#0B0E14] px-3 py-2"
              >
                <div className="min-w-0">
                  <p className="font-bold text-xs text-[#1C2733] dark:text-[#F8FAFC] truncate">
                    {p.full_name || 'Student'}{' '}
                    <span className="text-[#16A34A] font-extrabold">· ₹{Number(p.wallet_balance_inr || 0)}</span>
                  </p>
                  <p className="text-[11px] text-[#5B6570] dark:text-[#94A3B8] truncate">{p.email}</p>
                </div>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    disabled={payoutBusyId === p.id}
                    onClick={() => toggleExclusion(p.id, ex)}
                    className={ghostCls + ' !min-h-[32px] !py-1 !px-3 !text-xs'}
                  >
                    {ex ? 'Restore' : 'Exclude'}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {certTarget && (
        <WinnerCertificateModal
          studentName={certTarget.full_name || 'Railway Aspirant'}
          eventTitle={`RailwayPrep ${formatLeaderboardPeriodLabel(period)} All-India Championship`}
          targetExam={certTarget.target_exam || 'Railway CBT'}
          rrbZone={certTarget.rrb_zone && certTarget.rrb_zone !== 'prefer_not_to_say' ? certTarget.rrb_zone : ''}
          rank={certTarget.rank}
          totalParticipants={standings.length}
          scoreDisplay={`${Number(certTarget.best_score_pct || 0).toFixed(1)}%`}
          accuracy={certTarget.best_accuracy}
          onClose={() => setCertTarget(null)}
        />
      )}
    </section>
  );
}
