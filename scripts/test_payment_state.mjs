// Unit checks for src/utils/paymentState.js — run: node scripts/test_payment_state.mjs
import assert from 'node:assert';
import {
  classifyPayment, countActionablePending, normalizeOrderId,
  paymentFilterBucket, paymentReference,
} from '../src/utils/paymentState.js';

const now = new Date('2026-12-17T17:30:00+05:30').getTime();

// The two abandoned rows from the 17 Dec screenshot (double order_ prefix).
const abandoned1 = { status: 'pending', payment_method: 'razorpay', amount: 49, plan_key: 'pass_pro_annual', utr_or_payment_id: 'order_order_UD1khEAKHoN5g9', razorpay_order_id: 'order_UD1khEAKHoN5g9', created_at: '2026-12-17T12:43:11+05:30' };
const abandoned2 = { ...abandoned1, utr_or_payment_id: 'order_order_UD1mglTgvRHhCx', razorpay_order_id: 'order_UD1mglTgvRHhCx', created_at: '2026-12-17T12:45:05+05:30' };
assert.equal(classifyPayment(abandoned1, now).kind, 'incomplete_checkout');
assert.equal(classifyPayment(abandoned1, now).actionable, false);
assert.equal(normalizeOrderId(abandoned1), 'order_UD1khEAKHoN5g9');
assert.deepEqual(paymentReference(abandoned2), { label: 'Order ID', value: 'order_UD1mglTgvRHhCx' });
assert.equal(paymentFilterBucket(abandoned1, now), 'incomplete');

// Fresh checkout attempt (<30 min) is in-progress, still not actionable.
const fresh = { ...abandoned1, created_at: '2026-12-17T17:20:00+05:30' };
assert.equal(classifyPayment(fresh, now).kind, 'checkout_in_progress');
assert.equal(classifyPayment(fresh, now).actionable, false);

// Paid but not activated (real pay_ id) is actionable reconcile.
const paidPending = { status: 'pending', payment_method: 'razorpay', utr_or_payment_id: 'pay_ABC123', razorpay_order_id: 'order_XYZ', created_at: '2026-12-17T12:43:11+05:30' };
assert.equal(classifyPayment(paidPending, now).kind, 'pending_activation');
assert.equal(classifyPayment(paidPending, now).actionable, true);
assert.deepEqual(paymentReference(paidPending), { label: 'Payment ID', value: 'pay_ABC123' });

// Manual UPI/UTR was removed 2026-12-22: a pending row without a Razorpay
// pay_ id is never actionable and its reference is never labelled UTR.
const manual = { status: 'pending', payment_method: 'manual_upi', utr_or_payment_id: '123456789012', razorpay_order_id: null, created_at: '2026-12-17T12:43:11+05:30' };
assert.equal(classifyPayment(manual, now).kind, 'pending_no_payment_id');
assert.equal(classifyPayment(manual, now).actionable, false);
assert.deepEqual(paymentReference(manual), { label: 'Reference', value: '123456789012' });

// Terminal states.
assert.equal(classifyPayment({ status: 'approved', utr_or_payment_id: 'pay_UCeRAk0ZibQU2E' }, now).kind, 'approved');
assert.equal(classifyPayment({ status: 'expired', payment_method: 'razorpay', utr_or_payment_id: 'order_ABC' }, now).label, 'Incomplete Checkout');
assert.equal(classifyPayment({ status: 'failed', payment_method: 'razorpay', utr_or_payment_id: 'order_ABC' }, now).kind, 'failed');
assert.equal(classifyPayment({ status: 'rejected', utr_or_payment_id: '999' }, now).kind, 'rejected');

// Screenshot state: 2 abandoned + 1 approved => pending approvals must be 0.
assert.equal(countActionablePending([abandoned1, abandoned2, { status: 'approved' }], now), 0);
assert.equal(countActionablePending([abandoned1, manual, paidPending], now), 1);

console.log('test_payment_state: all assertions passed');
