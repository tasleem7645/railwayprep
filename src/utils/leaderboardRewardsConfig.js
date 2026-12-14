/**
 * Shared Leaderboard Period & Flexible Wallet/Prize Reward Configuration.
 * Synchronizes Admin `site_settings` (`leaderboard_rewards_config`) across
 * Homepage, Live Tests, Leaderboard, and Admin Panel without duplicating logic.
 */

export const LEADERBOARD_PERIOD_OPTIONS = [
  { id: 'daily', label: 'Today', shortLabel: 'Daily', desc: 'Today IST live & mock best scores' },
  { id: 'weekly', label: 'This Week', shortLabel: 'Weekly', desc: 'Best scores across last 7 days' },
  { id: 'monthly', label: 'Monthly (30d)', shortLabel: 'Monthly', desc: 'Consistent toppers over last 30 days' },
  { id: 'yearly', label: '1 Year', shortLabel: '1-Year', desc: 'Annual championship across 365 days' },
  { id: 'all_time', label: 'All Time', shortLabel: 'All-Time', desc: 'Overall career RailwayPrep standings' },
];

export const DEFAULT_LEADERBOARD_REWARDS_CONFIG = {
  active: true,
  activePeriod: 'daily',
  badgeLabel: 'TOPPER REWARDS LIVE',
  headline: 'Top Ranks Win ₹100 / ₹50 Wallet Cash & Pass Pro',
  subheadline: 'Flexible reward cycles across Daily Live Tests, Weekly Sprints, Monthly & 1-Year All-India Championships.',
  highlightOnHome: true,
  homeBadgeText: 'Win ₹100 / ₹50 Wallet',
  tiers: [
    { rankLabel: 'Rank #1', walletInr: 100, bonusLabel: '₹100 Wallet + Gold Crown', passDays: 0 },
    { rankLabel: 'Rank #2', walletInr: 50, bonusLabel: '₹50 Wallet + Pass Pro', passDays: 30 },
    { rankLabel: 'Rank #3–#10', walletInr: 0, bonusLabel: 'Free Pass Pro & Points', passDays: 7 },
  ],
};

const PERIOD_ALIASES = {
  daily: 'daily',
  today: 'daily',
  weekly: 'weekly',
  '7d': 'weekly',
  monthly: 'monthly',
  '30d': 'monthly',
  yearly: 'yearly',
  '1y': 'yearly',
  '1_year': 'yearly',
  '365d': 'yearly',
  all_time: 'all_time',
  all: 'all_time',
};

export function normalizeLeaderboardPeriod(raw = 'daily') {
  const clean = String(raw || '').trim().toLowerCase();
  return PERIOD_ALIASES[clean] || 'daily';
}

export function formatLeaderboardPeriodLabel(period = 'daily') {
  const id = normalizeLeaderboardPeriod(period);
  const match = LEADERBOARD_PERIOD_OPTIONS.find((p) => p.id === id);
  return match ? match.label : 'Today';
}

export function formatLeaderboardCycleTag(period = 'daily') {
  const id = normalizeLeaderboardPeriod(period);
  if (id === 'daily') return 'Daily Topper Cycle';
  if (id === 'weekly') return 'Weekly Topper Cycle';
  if (id === 'monthly') return 'Monthly Championship';
  if (id === 'yearly') return '1-Year Championship';
  return 'All-Time Hall of Fame';
}

export function normalizeLeaderboardRewardsConfig(raw) {
  const base = DEFAULT_LEADERBOARD_REWARDS_CONFIG;
  if (!raw || typeof raw !== 'object') return { ...base, tiers: base.tiers.map((t) => ({ ...t })) };
  const rawTiers = Array.isArray(raw.tiers) && raw.tiers.length > 0 ? raw.tiers : base.tiers;
  const tiers = [0, 1, 2].map((idx) => {
    const src = rawTiers[idx] || base.tiers[idx];
    const walletInr = Math.max(0, Math.min(10000, Number(src?.walletInr ?? base.tiers[idx].walletInr) || 0));
    const passDays = Math.max(0, Math.min(3650, Number(src?.passDays ?? base.tiers[idx].passDays) || 0));
    return {
      rankLabel: String(src?.rankLabel || base.tiers[idx].rankLabel).trim() || base.tiers[idx].rankLabel,
      walletInr,
      passDays,
      bonusLabel: String(src?.bonusLabel || (walletInr > 0 ? `₹${walletInr} Wallet` : base.tiers[idx].bonusLabel)).trim(),
    };
  });

  const period = normalizeLeaderboardPeriod(raw.activePeriod || base.activePeriod);
  const r1 = tiers[0]?.walletInr ?? 100;
  const r2 = tiers[1]?.walletInr ?? 50;
  const derivedBadge = r1 > 0 && r2 > 0
    ? `Win ₹${r1} / ₹${r2} Wallet`
    : r1 > 0
      ? `Win ₹${r1} Wallet`
      : 'Win Pass Pro & Prizes';

  return {
    active: raw.active !== false,
    activePeriod: period,
    badgeLabel: String(raw.badgeLabel || base.badgeLabel).trim() || base.badgeLabel,
    headline: String(raw.headline || base.headline).trim() || base.headline,
    subheadline: String(raw.subheadline || base.subheadline).trim() || base.subheadline,
    highlightOnHome: raw.highlightOnHome !== false,
    homeBadgeText: String(raw.homeBadgeText || '').trim() || derivedBadge,
    tiers,
  };
}

export function getRankRewardBadge(rank, config = DEFAULT_LEADERBOARD_REWARDS_CONFIG) {
  const cfg = normalizeLeaderboardRewardsConfig(config);
  if (!cfg.active) return null;
  const r = Number(rank);
  if (!Number.isFinite(r) || r < 1) return null;
  if (r === 1 && cfg.tiers[0]) {
    const w = cfg.tiers[0].walletInr;
    return {
      label: w > 0 ? `₹${w} Wallet` : cfg.tiers[0].bonusLabel,
      tone: 'bg-emerald-50 text-[#15803D] border-emerald-200 dark:bg-emerald-950/60 dark:text-[#4ADE80] dark:border-emerald-800/70',
    };
  }
  if (r === 2 && cfg.tiers[1]) {
    const w = cfg.tiers[1].walletInr;
    return {
      label: w > 0 ? `₹${w} Wallet` : cfg.tiers[1].bonusLabel,
      tone: 'bg-orange-50 text-[#C24E0A] border-orange-200 dark:bg-orange-950/60 dark:text-[#FB923C] dark:border-orange-800/70',
    };
  }
  if (r >= 3 && r <= 10 && cfg.tiers[2]) {
    return {
      label: cfg.tiers[2].passDays > 0 ? `${cfg.tiers[2].passDays}d Pass Pro` : cfg.tiers[2].bonusLabel,
      tone: 'bg-sky-50 text-[#1D6FB8] border-sky-200 dark:bg-sky-950/60 dark:text-[#38BDF8] dark:border-sky-800/70',
    };
  }
  return null;
}

let cachedRewards = { ts: 0, value: DEFAULT_LEADERBOARD_REWARDS_CONFIG };

export function clearLeaderboardRewardsCache() {
  cachedRewards = { ts: 0, value: DEFAULT_LEADERBOARD_REWARDS_CONFIG };
}

export async function fetchLeaderboardRewardsConfig(supabase, { force = false } = {}) {
  if (!supabase) return cachedRewards.value;
  if (!force && cachedRewards.ts > Date.now() - 45_000) return cachedRewards.value;
  try {
    const { data, error } = await supabase
      .from('site_settings')
      .select('value')
      .eq('key', 'leaderboard_rewards_config')
      .maybeSingle();
    if (!error && data?.value) {
      cachedRewards = { ts: Date.now(), value: normalizeLeaderboardRewardsConfig(data.value) };
    } else if (!error) {
      cachedRewards = { ts: Date.now(), value: DEFAULT_LEADERBOARD_REWARDS_CONFIG };
    }
    return cachedRewards.value;
  } catch {
    return cachedRewards.value;
  }
}
