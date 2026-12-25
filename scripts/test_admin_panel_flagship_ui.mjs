import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');

test('AdminPanel removes ServiceHub click-walls and adopts Flagship Left-Rail Workstation Light+Dark UI', () => {
  const adminSrc = fs.readFileSync(path.join(rootDir, 'src/components/AdminPanel.jsx'), 'utf8');

  for (const forbidden of [
    'ServiceHub',
    'ServiceBackBar',
    '#F5F8FC',
    '#EEF2F6',
    '#5B6570',
    '#102A43',
    '#FFF3EC',
    'Viewing details below',
  ]) {
    assert.ok(!adminSrc.includes(forbidden), `AdminPanel.jsx must not contain "${forbidden}"`);
  }
  // Allow only the responsive mobile slide-in drawer backdrop (md:hidden fixed inset-0),
  // never a desktop/unconditional full-screen modal overlay wrapping the workstation.
  const fixedOverlays = adminSrc.split('\n').filter((line) => line.includes('fixed inset-0'));
  assert.ok(
    fixedOverlays.every((line) => line.includes('md:hidden')),
    `AdminPanel.jsx must not use desktop fixed inset-0 overlays; found: ${fixedOverlays.join(' | ')}`
  );

  for (const required of [
    'bg-[#FAF9F6]',
    'dark:bg-[#0B0E14]',
    'dark:bg-[#141822]',
    'dark:border-[#252B3B]',
    'rp-keep-dark',
    'rp-keep-white',
    'ADMIN_DOMAINS',
    'globalQuery',
    'Executive Overview',
    'Find in CRM',
    'Check Payment ID',
    'AdminDrilldownPanel',
    'AdminStudent360Modal',
    'AdminCmsEditor',
    'AdminOverridesView',
    'AdminGrowthFunnelView',
    'ShiftQuestionAdmin',
    'AdminRoleManagementPanel',
  ]) {
    assert.ok(adminSrc.includes(required), `AdminPanel.jsx missing required token/feature: "${required}"`);
  }

  // Verify all 24 domain view keys are registered inside ADMIN_DOMAINS
  const expectedViews = [
    'payments', 'live', 'ledger', 'coupons',
    'cms', 'settings', 'banners', 'notify',
    'qbank', 'overrides', 'builder', 'shiftquestions', 'akdata',
    'users', 'reports', 'contributions', 'roles', 'support', 'student', 'leaderboard',
    'funnel', 'telegram', 'ai', 'report',
  ];
  for (const key of expectedViews) {
    assert.ok(adminSrc.includes(`key: '${key}'`), `ADMIN_DOMAINS missing view key "${key}"`);
  }
});

test('Admin companion panels enforce rp-keep-white on solid Saffron/Red buttons for Paper Light contrast', () => {
  for (const rel of [
    'src/components/AdminPanel.jsx',
    'src/components/AdminAddons.jsx',
    'src/components/ShiftQuestionAdmin.jsx',
    'src/components/AdminGrowthFunnelView.jsx',
  ]) {
    const src = fs.readFileSync(path.join(rootDir, rel), 'utf8');
    assert.ok(src.includes('rp-keep-white'), `${rel} missing rp-keep-white on solid colored CTAs`);
  }
});
