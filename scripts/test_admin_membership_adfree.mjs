import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { isAdFreeUser } from '../src/utils/passType.js';
import { applyQuestionOverridesToList } from '../src/utils/cmsBridge.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');

test('isAdFreeUser grants Ad-Free strictly to paid or explicitly Ad-Free Admin grants', () => {
  const futureIso = new Date(Date.now() + 30 * 86400 * 1000).toISOString();
  const pastIso = new Date(Date.now() - 86400 * 1000).toISOString();

  // Paid active -> Ad-Free
  assert.equal(isAdFreeUser({ is_pass_pro: true, pass_pro_plan: 'paid', pass_pro_expires_at: futureIso, paid_until: futureIso }), true);
  // Legacy paid (null paid_until) -> Ad-Free
  assert.equal(isAdFreeUser({ is_pass_pro: true, pass_pro_plan: 'paid', pass_pro_expires_at: null, paid_until: null }), true);
  // Admin disabled ads on paid -> Ads shown
  assert.equal(isAdFreeUser({ is_pass_pro: true, pass_pro_plan: 'paid', pass_pro_expires_at: futureIso, paid_until: '1970-01-01T00:00:00Z' }), false);

  // Admin grant WITHOUT explicit paid_until -> Pass Pro active, Ads SHOWN
  assert.equal(isAdFreeUser({ is_pass_pro: true, pass_pro_plan: 'admin_grant', pass_pro_expires_at: futureIso, paid_until: null }), false);
  // Admin grant WITH explicit Ad-Free -> Ad-Free
  assert.equal(isAdFreeUser({ is_pass_pro: true, pass_pro_plan: 'admin_grant', pass_pro_expires_at: futureIso, paid_until: futureIso }), true);

  // Points / Coupon / Referral -> Ads SHOWN unless paid_until active
  for (const plan of ['points', 'coupon', 'referral_trial']) {
    assert.equal(isAdFreeUser({ is_pass_pro: true, pass_pro_plan: plan, pass_pro_expires_at: futureIso, paid_until: null }), false);
  }

  // Expired paid_until or free -> Ads SHOWN
  assert.equal(isAdFreeUser({ is_pass_pro: true, pass_pro_plan: 'paid', pass_pro_expires_at: futureIso, paid_until: pastIso }), false);
  assert.equal(isAdFreeUser({ is_pass_pro: false, pass_pro_plan: 'free', paid_until: futureIso }), false);
});

test('SQL migration & Admin drill-down components preserve strict rules and controls', () => {
  const sql = fs.readFileSync(path.join(rootDir, 'supabase', 'migrations', '20261214_admin_membership_and_drilldown.sql'), 'utf8');
  assert.ok(sql.includes('admin_set_membership'));
  assert.ok(sql.includes('admin_metric_drilldown'));
  assert.ok(sql.includes('live_students_15m'));
  assert.ok(sql.includes('active_today'));

  const panel = fs.readFileSync(path.join(rootDir, 'src', 'components', 'AdminPanel.jsx'), 'utf8');
  assert.ok(panel.includes('AdminDrilldownPanel'));
  assert.ok(panel.includes('admin_set_membership'));
  assert.ok(panel.includes('Flexible Membership'));

  const addons = fs.readFileSync(path.join(rootDir, 'src', 'components', 'AdminAddons.jsx'), 'utf8');
  assert.ok(addons.includes('AdminDrilldownPanel'));
  assert.ok(addons.includes('live_students_15m'));
});

test('applyQuestionOverridesToList patches static questions, hides flagged items, and leaves others untouched', () => {
  const sampleQs = [
    { id: 1, question: { en: 'Old Q1', hi: 'Old H1' }, options: { en: ['A', 'B', 'C', 'D'], hi: ['A', 'B', 'C', 'D'] }, correctIndex: 0, explanation: { en: 'Old E1', hi: 'Old E1' } },
    { id: 2, question: { en: 'Bad Q2', hi: 'Bad H2' }, options: ['X', 'Y', 'Z', 'W'], correctIndex: 1 },
    { id: 3, question: { en: 'Keep Q3', hi: 'Keep H3' }, options: { en: ['P', 'Q', 'R', 'S'], hi: ['P', 'Q', 'R', 'S'] }, correctIndex: 2 },
  ];
  const overrides = [
    {
      question_uid: 'alp-cbt1-s1::1',
      question_en: 'Fixed Q1',
      options_en: ['A1', 'B1', 'C1', 'D1'],
      correct_index: 3,
      explanation_en: 'Updated explanation',
      is_hidden: false,
    },
    {
      question_uid: 'alp-cbt1-s1::2',
      is_hidden: true,
    },
  ];

  // Empty overrides returns list unmodified
  assert.deepEqual(applyQuestionOverridesToList('alp-cbt1-s1', sampleQs, []), sampleQs);

  const patched = applyQuestionOverridesToList('alp-cbt1-s1', sampleQs, overrides);
  assert.equal(patched.length, 2);
  assert.equal(patched[0].question.en, 'Fixed Q1');
  assert.deepEqual(patched[0].options.en, ['A1', 'B1', 'C1', 'D1']);
  assert.equal(patched[0].correctIndex, 3);
  assert.equal(patched[0]._overridden, true);
  assert.equal(patched[1].id, 3);
  assert.equal(patched[1].question.en, 'Keep Q3');
});

test('Admin Full Access V3 SQL migration, views, and live pricing/maintenance hooks are completely wired', () => {
  const sqlV3 = fs.readFileSync(path.join(rootDir, 'supabase', 'migrations', '20261214_admin_full_access_v3.sql'), 'utf8');
  for (const fn of ['question_overrides', 'admin_manual_payment', 'admin_rollback_payment', 'admin_student_360', 'admin_bulk_action', 'admin_growth_funnel']) {
    assert.ok(sqlV3.includes(fn), `Missing SQL symbol: ${fn}`);
  }

  const panel = fs.readFileSync(path.join(rootDir, 'src', 'components', 'AdminPanel.jsx'), 'utf8');
  for (const token of [
    'AdminStudent360Modal', 'AdminGrowthFunnelView', 'AdminOverridesView',
    'admin_manual_payment', 'admin_rollback_payment', 'admin_bulk_action',
    'pricing_config', 'maintenance', '360° View',
  ]) {
    assert.ok(panel.includes(token), `AdminPanel missing token: ${token}`);
  }

  assert.ok(fs.readFileSync(path.join(rootDir, 'src', 'components', 'AdminStudent360Modal.jsx'), 'utf8').includes('admin_student_360'));
  assert.ok(fs.readFileSync(path.join(rootDir, 'src', 'components', 'AdminGrowthFunnelView.jsx'), 'utf8').includes('admin_growth_funnel'));
  assert.ok(fs.readFileSync(path.join(rootDir, 'src', 'components', 'AdminOverridesView.jsx'), 'utf8').includes('question_overrides'));
  assert.ok(fs.readFileSync(path.join(rootDir, 'src', 'components', 'PassProModal.jsx'), 'utf8').includes('sitePricing'));
  assert.ok(fs.readFileSync(path.join(rootDir, 'src', 'App.jsx'), 'utf8').includes('fetchSiteOverrides'));
  assert.ok(fs.readFileSync(path.join(rootDir, 'src', 'data', 'testQuestionLoader.js'), 'utf8').includes('applyQuestionOverridesToList'));

  const wf = fs.readFileSync(path.join(rootDir, '.github', 'workflows', 'deploy-supabase-functions.yml'), 'utf8');
  assert.ok(wf.includes('20261214_admin_membership_and_drilldown.sql'));
  assert.ok(wf.includes('20261214_admin_full_access_v3.sql'));
});

test('Admin Drilldown, 360 Diagnostic, and Custom Membership render as dedicated full-screen views (no popups or inline dumps)', () => {
  const drill = fs.readFileSync(path.join(rootDir, 'src', 'components', 'AdminDrilldownPanel.jsx'), 'utf8');
  assert.ok(!drill.includes('fixed inset-0'));
  assert.ok(!drill.includes('aria-modal="true"'));
  assert.ok(drill.includes('onOpen360'));

  const modal360 = fs.readFileSync(path.join(rootDir, 'src', 'components', 'AdminStudent360Modal.jsx'), 'utf8');
  assert.ok(!modal360.includes('fixed inset-0'));

  const panel = fs.readFileSync(path.join(rootDir, 'src', 'components', 'AdminPanel.jsx'), 'utf8');
  assert.ok(!panel.includes('Viewing details below'));
  assert.ok(!panel.includes('fixed inset-0'));
  assert.ok(panel.includes('student360State'));
  assert.ok(panel.includes('drilldownState'));
  assert.ok(panel.includes('membershipModalUser'));

  const addons = fs.readFileSync(path.join(rootDir, 'src', 'components', 'AdminAddons.jsx'), 'utf8');
  assert.ok(!addons.includes('Showing details below'));
  assert.ok(addons.includes('onOpenDrilldown'));
  assert.ok(addons.includes('onOpen360'));
});
