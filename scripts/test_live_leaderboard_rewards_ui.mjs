import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  LEADERBOARD_PERIOD_OPTIONS,
  normalizeLeaderboardPeriod,
  normalizeLeaderboardRewardsConfig,
  getRankRewardBadge,
  formatLeaderboardPeriodLabel,
  formatLeaderboardCycleTag,
} from '../src/utils/leaderboardRewardsConfig.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');

test('leaderboardRewardsConfig normalizes periods, custom wallet tiers, and rank badges cleanly', () => {
  assert.deepEqual(
    LEADERBOARD_PERIOD_OPTIONS.map((p) => p.id),
    ['daily', 'weekly', 'monthly', 'yearly', 'all_time']
  );

  assert.equal(normalizeLeaderboardPeriod('1y'), 'yearly');
  assert.equal(normalizeLeaderboardPeriod('1_year'), 'yearly');
  assert.equal(normalizeLeaderboardPeriod('TODAY'), 'daily');
  assert.equal(normalizeLeaderboardPeriod('30d'), 'monthly');
  assert.equal(normalizeLeaderboardPeriod('all'), 'all_time');
  assert.equal(normalizeLeaderboardPeriod('unknown'), 'daily');

  assert.equal(formatLeaderboardPeriodLabel('yearly'), '1 Year');
  assert.equal(formatLeaderboardCycleTag('yearly'), '1-Year Championship');

  const cfg = normalizeLeaderboardRewardsConfig({
    active: true,
    activePeriod: 'yearly',
    highlightOnHome: true,
    tiers: [
      { rankLabel: 'Rank #1', walletInr: 100, passDays: 0, bonusLabel: '₹100 Wallet + Crown' },
      { rankLabel: 'Rank #2', walletInr: 50, passDays: 30, bonusLabel: '₹50 Wallet + Pass Pro' },
      { rankLabel: 'Rank #3–#10', walletInr: 0, passDays: 7, bonusLabel: 'Free Pass Pro' },
    ],
  });

  assert.equal(cfg.activePeriod, 'yearly');
  assert.equal(cfg.homeBadgeText, 'Win ₹100 / ₹50 Wallet');
  assert.equal(getRankRewardBadge(1, cfg)?.label, '₹100 Wallet');
  assert.equal(getRankRewardBadge(2, cfg)?.label, '₹50 Wallet');
  assert.equal(getRankRewardBadge(5, cfg)?.label, '7d Pass Pro');
  assert.equal(getRankRewardBadge(15, cfg), null);
});

test('LiveTestsView & LeaderboardView remove ServiceHub click-walls and follow Paper Light + Cool Midnight Dark Mode', () => {
  const liveSrc = fs.readFileSync(path.join(rootDir, 'src', 'components', 'LiveTestsView.jsx'), 'utf8');
  const lbSrc = fs.readFileSync(path.join(rootDir, 'src', 'components', 'LeaderboardView.jsx'), 'utf8');
  const lbCardSrc = fs.readFileSync(path.join(rootDir, 'src', 'components', 'LeaderboardCard.jsx'), 'utf8');
  const cardSrc = fs.readFileSync(path.join(rootDir, 'src', 'components', 'LiveTestCard.jsx'), 'utf8');

  for (const [name, src] of [
    ['LiveTestsView', liveSrc],
    ['LeaderboardView', lbSrc],
    ['LeaderboardCard', lbCardSrc],
    ['LiveTestCard', cardSrc],
  ]) {
    for (const legacy of ['ServiceHub', 'ServiceBackBar', '#FFF3EC']) {
      assert.ok(!src.includes(legacy), `${name} must not contain legacy token ${legacy}`);
    }
    const hasDarkBg = src.includes('dark:bg-[#141822]') || src.includes('dark:bg-[#18181B]');
    const hasDarkBorder = src.includes('dark:border-[#252B3B]') || src.includes('dark:border-[#27272A]');
    assert.ok(hasDarkBg, `${name} missing dark card background token`);
    assert.ok(hasDarkBorder, `${name} missing dark border token`);
  }

  assert.ok(liveSrc.includes('rp-keep-dark'), 'LiveTestsView missing .rp-keep-dark hero strip');
  assert.ok(liveSrc.includes('8,300+ CBT Mock'), 'LiveTestsView missing 8,300+ Mock promotion');
  assert.ok(liveSrc.includes('cutoff-predictor'), 'LiveTestsView missing Digialm Answer Key Checker promotion');
  assert.ok(lbSrc.includes('exportLeaderboardPdf'), 'LeaderboardView missing Export PDF support');
  assert.ok(lbSrc.includes('LEADERBOARD_PERIOD_OPTIONS'), 'LeaderboardView must use shared flexible periods');
});

test('Homepage, Admin Panel & SQL Migration expose Flexible Leaderboard Rewards & Wallet Payouts', () => {
  const homeSrc = fs.readFileSync(path.join(rootDir, 'src', 'components', 'HomeExactA.jsx'), 'utf8');
  const adminSrc = fs.readFileSync(path.join(rootDir, 'src', 'components', 'AdminLeaderboardRewardsPanel.jsx'), 'utf8');
  const addonsSrc = fs.readFileSync(path.join(rootDir, 'src', 'components', 'AdminAddons.jsx'), 'utf8');
  const sqlSrc = fs.readFileSync(
    path.join(rootDir, 'supabase', 'migrations', '20261214_flexible_leaderboard_rewards.sql'),
    'utf8'
  );

  assert.ok(homeSrc.includes('leaderboardRewards'), 'HomeExactA missing leaderboardRewards integration');
  assert.ok(homeSrc.includes('<LeaderboardCard'), 'HomeExactA missing Homepage LeaderboardCard spotlight');
  assert.ok(adminSrc.includes('admin_credit_wallet_prize'), 'Admin panel missing direct wallet payout RPC');
  assert.ok(adminSrc.includes('admin_leaderboard_standings'), 'Admin panel missing standings inspector RPC');
  assert.ok(adminSrc.includes('leaderboard_rewards_config'), 'Admin panel missing flexible config key');
  assert.ok(addonsSrc.includes('AdminLeaderboardRewardsPanel'), 'AdminAddons must mount AdminLeaderboardRewardsPanel');
  assert.ok(sqlSrc.includes("when 'yearly' then now() - interval '365 days'"), 'SQL migration missing 1-year interval');
  assert.ok(sqlSrc.includes('create or replace function public.admin_credit_wallet_prize'), 'SQL migration missing admin_credit_wallet_prize');
});
