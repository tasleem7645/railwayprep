import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  getBadgeTone,
  getDarkRailBadgeClass,
  getLightCardBadgeClass,
} from '../src/utils/promoBadges.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');

test('promoBadges classifies HOT, TRENDING, NEW, PRIZES, and FREE semantic tones consistently', () => {
  assert.equal(getBadgeTone('🔥 HOT'), 'hot');
  assert.equal(getBadgeTone('⚡ TRENDING'), 'trending');
  assert.equal(getBadgeTone('✨ NEW'), 'new');
  assert.equal(getBadgeTone('🎁 PRIZES'), 'prize');
  assert.equal(getBadgeTone('🎁 ₹20 + PRO'), 'prize');
  assert.equal(getBadgeTone('🎯 FREE SHIFT-1'), 'free');
  assert.equal(getBadgeTone('FREE'), 'free');

  assert.ok(getDarkRailBadgeClass('🔥 HOT').includes('bg-[#DC2626]'));
  assert.ok(getDarkRailBadgeClass('⚡ TRENDING').includes('text-[#7DD3FC]'));
  assert.ok(getDarkRailBadgeClass('✨ NEW').includes('text-[#FDBA74]'));
  assert.ok(getLightCardBadgeClass('⚡ TRENDING').includes('text-[#0369A1]'));
  assert.ok(getLightCardBadgeClass('✨ NEW').includes('text-[#C24E0A]'));
});

test('Semantic promotional badges (🔥 HOT, ⚡ TRENDING, ✨ NEW, 🎁 PRIZES, 🎯 FREE SHIFT-1) appear across navigation, homepage, and hubs', () => {
  const checks = [
    ['src/components/Navbar.jsx', ['🔥 HOT', '⚡ TRENDING']],
    ['src/components/SidePanel.jsx', ['getDarkRailBadgeClass', '⚡ TRENDING', '🔥 HOT', '✨ NEW', '🎁 PRIZES']],
    ['src/components/Footer.jsx', ['getDarkRailBadgeClass', '🔥 HOT', '✨ NEW', '🎯 FREE']],
    ['src/components/HomeExactA.jsx', ['🔥 HOT', '🎁 PRIZES LIVE', '⚡ TRENDING · INSTANT', '🎯 FREE SHIFT-1', '✨ NEW']],
    ['src/components/DailyCrossPromoStrip.jsx', ['HOT CONTEST', '🎯 FREE SHIFT-1', '⚡ TRENDING']],
    ['src/components/AspirantToolsHub.jsx', ['getLightCardBadgeClass', '⚡ TRENDING', '🔥 HOT', '✨ NEW']],
    ['src/components/TestCard.jsx', ['🎯 FREE SHIFT-1', '🎯 FREE']],
    ['src/components/StreakCard.jsx', ['🎁 WIN ₹20 + PRO']],
    ['src/components/navigation/QuickSelector.jsx', ['getLightCardBadgeClass', '🎯 FREE SHIFT-1', '⚡ TRENDING', '✨ NEW']],
  ];

  for (const [rel, needles] of checks) {
    const src = fs.readFileSync(path.join(rootDir, rel), 'utf8');
    for (const needle of needles) {
      assert.ok(src.includes(needle), `${rel} missing expected badge string "${needle}"`);
    }
  }
});
