#!/usr/bin/env node
/**
 * One-time revenue-ledger backfill for already-approved Razorpay payments.
 *
 * Fetches each approved payment from the Razorpay API and fills
 * razorpay_fee_inr / razorpay_tax_inr / paid_at (and settlement fields via
 * the settlement recon API when the payment is settled). Real Razorpay
 * numbers only — never estimates.
 *
 * Dry-run by default (prints what would change, writes nothing):
 *   RAZORPAY_KEY_ID=... RAZORPAY_KEY_SECRET=... \
 *   SUPABASE_URL=https://<project>.supabase.co \
 *   SUPABASE_SERVICE_ROLE_KEY=... \
 *   node scripts/revenue-backfill.mjs            # dry-run
 *   node scripts/revenue-backfill.mjs --apply    # write (live approval only)
 *
 * Secrets come from the environment at run time; never commit them.
 */
const SUPABASE_URL = (process.env.SUPABASE_URL || '').replace(/\/$/, '');
const SERVICE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY || '';
const RZP_ID = process.env.RAZORPAY_KEY_ID || '';
const RZP_SECRET = process.env.RAZORPAY_KEY_SECRET || '';
const APPLY = process.argv.includes('--apply');

if (!SUPABASE_URL || !SERVICE_KEY || !RZP_ID || !RZP_SECRET) {
  console.error('Missing SUPABASE_URL / SUPABASE_SERVICE_ROLE_KEY / RAZORPAY_KEY_ID / RAZORPAY_KEY_SECRET env vars.');
  process.exit(1);
}

const basicAuth = Buffer.from(`${RZP_ID}:${RZP_SECRET}`).toString('base64');

async function rest(pathAndQuery, options = {}) {
  const res = await fetch(`${SUPABASE_URL}/rest/v1/${pathAndQuery}`, {
    ...options,
    headers: {
      apikey: SERVICE_KEY,
      Authorization: `Bearer ${SERVICE_KEY}`,
      'Content-Type': 'application/json',
      ...(options.headers || {}),
    },
  });
  if (!res.ok) throw new Error(`Supabase HTTP ${res.status} ${await res.text()}`);
  return res.status === 204 ? null : res.json();
}

async function razorpay(path) {
  const res = await fetch(`https://api.razorpay.com/v1/${path}`, {
    headers: { Authorization: `Basic ${basicAuth}` },
  });
  if (!res.ok) throw new Error(`Razorpay HTTP ${res.status} on ${path}`);
  return res.json();
}

const paise = (v) => (Number.isFinite(Number(v)) ? Math.round(Number(v)) / 100 : null);

const rows = await rest(
  'pass_pro_payments?select=id,amount,plan_key,utr_or_payment_id,razorpay_fee_inr,razorpay_tax_inr,settled_at'
  + '&status=in.(approved,verified)&utr_or_payment_id=like.pay_*&order=created_at.asc',
);
console.log(`${rows.length} approved Razorpay payment(s) found. Mode: ${APPLY ? 'APPLY' : 'DRY-RUN (no writes)'}`);

for (const row of rows) {
  const payment = await razorpay(`payments/${row.utr_or_payment_id}`);
  const patch = {};
  if (paise(payment.fee) != null) patch.razorpay_fee_inr = paise(payment.fee);
  if (paise(payment.tax) != null) patch.razorpay_tax_inr = paise(payment.tax);
  if (payment.created_at) patch.paid_at = new Date(payment.created_at * 1000).toISOString();
  // List price by plan (Pass Pro ₹99 / Maha Pack ₹149) when still empty.
  patch.list_price_inr = row.plan_key === 'maha_pack_vip' ? 149 : 99;

  if (payment.settlement_id) {
    patch.settlement_id = payment.settlement_id;
    try {
      const recon = await razorpay(`settlements/${payment.settlement_id}/recon?count=100`);
      const item = (recon.items || []).find(
        (i) => i.type === 'payment' && i.entity_id === row.utr_or_payment_id,
      );
      if (item) {
        patch.settlement_amount_inr = paise(item.amount);
        if (item.settled_at) patch.settled_at = new Date(item.settled_at * 1000).toISOString();
      }
    } catch (e) {
      console.warn(`  settlement recon skipped for ${row.utr_or_payment_id}: ${e.message}`);
    }
  }

  console.log(`- ${row.utr_or_payment_id} paid ₹${row.amount} fee ₹${patch.razorpay_fee_inr ?? '—'}`
    + ` GST ₹${patch.razorpay_tax_inr ?? '—'} settlement ${patch.settlement_id || '—'}`
    + ` settled_at ${patch.settled_at || '—'}`);

  if (APPLY) {
    await rest(`pass_pro_payments?id=eq.${row.id}`, {
      method: 'PATCH',
      headers: { Prefer: 'return=minimal' },
      body: JSON.stringify(patch),
    });
    console.log('  written.');
  }
}

console.log(APPLY ? 'Backfill applied.' : 'Dry-run only — re-run with --apply after live approval to write.');
