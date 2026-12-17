// Single source of truth for what a pass_pro_payments row actually means.
//
// A Razorpay row is inserted as `pending` when the order is created, BEFORE
// checkout opens. If the student closes checkout or the payment fails, that
// row is only an abandoned attempt — no money was received. It must never be
// shown as an actionable "Pending Approval" with Approve/Reject, and must
// never inflate pending counts. Only these pending rows need admin action:
//   - manual UPI rows awaiting UTR verification, and
//   - rows carrying a real Razorpay payment id (pay_…) whose activation is
//     still catching up (paid but not activated — reconcile, do not re-charge).

export const CHECKOUT_IN_PROGRESS_MS = 30 * 60 * 1000;

// Rows created before the fix stored `order_order_…` in utr_or_payment_id
// (the order id already starts with `order_`). Normalise for display and
// classification so existing rows read correctly even before the backfill.
export function normalizeOrderId(payment) {
  if (!payment) return '';
  const stored = String(payment.razorpay_order_id || '').trim();
  if (stored) return stored.replace(/^(order_)+/, 'order_');
  const utr = String(payment.utr_or_payment_id || '').trim();
  if (utr.startsWith('order_')) return utr.replace(/^(order_)+/, 'order_');
  return '';
}

export function paymentReference(payment) {
  const utr = String(payment?.utr_or_payment_id || '').trim();
  if (utr.startsWith('pay_')) return { label: 'Payment ID', value: utr };
  const orderId = normalizeOrderId(payment);
  if (orderId) return { label: 'Order ID', value: orderId };
  if (utr) return { label: 'UTR', value: utr };
  return { label: 'Reference', value: '—' };
}

export function isRazorpayOrderOnly(payment) {
  if (!payment) return false;
  const utr = String(payment.utr_or_payment_id || '').trim();
  if (utr.startsWith('pay_')) return false;
  return Boolean(normalizeOrderId(payment)) || payment.payment_method === 'razorpay';
}

// kind: approved | rejected | refunded | failed | expired |
//       pending_activation | pending_manual | checkout_in_progress |
//       incomplete_checkout
export function classifyPayment(payment, now = Date.now()) {
  const status = String(payment?.status || '').toLowerCase();
  if (status === 'approved' || status === 'verified') return { kind: 'approved', actionable: false, label: 'Approved' };
  if (status === 'rejected') return { kind: 'rejected', actionable: false, label: 'Rejected' };
  if (status === 'refunded') return { kind: 'refunded', actionable: false, label: 'Refunded' };
  if (status === 'failed') return { kind: 'failed', actionable: false, label: 'Payment Failed' };
  if (status === 'expired') return { kind: 'expired', actionable: false, label: 'Incomplete Checkout' };
  if (status !== 'pending') return { kind: status || 'unknown', actionable: false, label: status || 'Unknown' };

  const utr = String(payment.utr_or_payment_id || '').trim();
  if (utr.startsWith('pay_')) {
    return { kind: 'pending_activation', actionable: true, label: 'Paid — Activation Pending' };
  }
  if (isRazorpayOrderOnly(payment)) {
    const created = new Date(payment.created_at || 0).getTime();
    const ageMs = Number.isFinite(created) ? now - created : Infinity;
    if (ageMs < CHECKOUT_IN_PROGRESS_MS) {
      return { kind: 'checkout_in_progress', actionable: false, label: 'Checkout In Progress' };
    }
    return { kind: 'incomplete_checkout', actionable: false, label: 'Incomplete Checkout' };
  }
  return { kind: 'pending_manual', actionable: true, label: 'Pending Verification' };
}

export function isActionablePending(payment, now = Date.now()) {
  return classifyPayment(payment, now).actionable;
}

export function countActionablePending(payments, now = Date.now()) {
  return (payments || []).filter((p) => isActionablePending(p, now)).length;
}

// Filter buckets for admin lists. `pending` means action-needed only;
// abandoned/failed attempts live under `incomplete`.
export function paymentFilterBucket(payment, now = Date.now()) {
  const { kind } = classifyPayment(payment, now);
  if (kind === 'pending_activation' || kind === 'pending_manual') return 'pending';
  if (kind === 'approved') return 'approved';
  if (kind === 'rejected') return 'rejected';
  return 'incomplete';
}
