import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { isAdFreeUser } from '../src/utils/passType.js';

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
