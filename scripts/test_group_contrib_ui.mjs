import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');

test('GroupTestView, ShiftQuestionsView & ContributorPanels follow Paper Light + Cool Midnight Dark Mode with zero legacy tokens', () => {
  const files = [
    'src/components/GroupTestView.jsx',
    'src/components/ShiftQuestionsView.jsx',
    'src/components/ContributorPanels.jsx',
  ];

  const forbiddenTokens = [
    'ServiceHub',
    'ServiceBackBar',
    '#FFF3EC',
    '#FFE3D3',
    '#FFF7EF',
    '#102A43',
    '#F7F9FB',
  ];

  for (const rel of files) {
    const src = fs.readFileSync(path.join(rootDir, rel), 'utf8');
    for (const legacy of forbiddenTokens) {
      assert.ok(!src.includes(legacy), `${rel} must not contain legacy token ${legacy}`);
    }
    assert.ok(src.includes('dark:bg-[#141822]'), `${rel} missing dark:bg-[#141822]`);
    assert.ok(src.includes('dark:border-[#252B3B]'), `${rel} missing dark:border-[#252B3B]`);
  }

  const gtSrc = fs.readFileSync(path.join(rootDir, 'src/components/GroupTestView.jsx'), 'utf8');
  const sqSrc = fs.readFileSync(path.join(rootDir, 'src/components/ShiftQuestionsView.jsx'), 'utf8');

  for (const token of ['rp-keep-dark', 'dark:bg-[#0B0E14]']) {
    assert.ok(gtSrc.includes(token), `GroupTestView missing ${token}`);
    assert.ok(sqSrc.includes(token), `ShiftQuestionsView missing ${token}`);
  }
});

test('GroupTestView preserves all live room RPCs, compare bars, streaks, rematch, and cross-promo wiring', () => {
  const gtSrc = fs.readFileSync(path.join(rootDir, 'src/components/GroupTestView.jsx'), 'utf8');

  for (const feature of [
    'createGroupRoom',
    'joinGroupRoom',
    'getGroupRoom',
    'setGroupReady',
    'startGroupRoom',
    'sendGroupMessage',
    'reactGroupMessage',
    'rematchGroupRoom',
    'myGroupHistory',
    'getGroupAllIndia',
    'setGroupNotify',
    'computeStreaks',
    'trophiesFor',
    'groupInviteLink',
    'DailyCrossPromoStrip',
    'shift-questions',
  ]) {
    assert.ok(gtSrc.includes(feature), `GroupTestView missing preserved feature: ${feature}`);
  }
});

test('ShiftQuestionsView & ContributorPanels preserve RPCs, direct tabs, role ladder, and App.jsx passes onNavigateTab', () => {
  const sqSrc = fs.readFileSync(path.join(rootDir, 'src/components/ShiftQuestionsView.jsx'), 'utf8');
  const cpSrc = fs.readFileSync(path.join(rootDir, 'src/components/ContributorPanels.jsx'), 'utf8');
  const appSrc = fs.readFileSync(path.join(rootDir, 'src/App.jsx'), 'utf8');

  for (const feature of [
    'submit_shift_question',
    'get_expected_tests',
    'ContributorDashboardPanel',
    'TrustedReviewPanel',
    'ROLE_LADDER',
    'DailyCrossPromoStrip',
    'group-test',
  ]) {
    assert.ok(sqSrc.includes(feature), `ShiftQuestionsView missing preserved feature: ${feature}`);
  }

  for (const symbol of [
    'ContributorDashboardPanel',
    'TrustedReviewPanel',
    'AdminRoleManagementPanel',
    'get_my_contributor_panel',
    'trusted_pre_review_shift_question',
    'admin_list_contributor_roles',
    'admin_set_contributor_role',
  ]) {
    assert.ok(cpSrc.includes(symbol), `ContributorPanels missing preserved symbol: ${symbol}`);
  }

  assert.match(
    appSrc,
    /<ShiftQuestionsView[\s\S]*?onNavigateTab=\{handleNavigateFromFooter\}/,
    'App.jsx must pass onNavigateTab={handleNavigateFromFooter} to ShiftQuestionsView'
  );
});
