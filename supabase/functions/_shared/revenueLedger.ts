// Revenue-ledger helpers shared by razorpay-webhook and
// verify-razorpay-payment (2026-12-22). Razorpay sends fee/tax in paise on
// the payment entity; we store rupees in pass_pro_payments so the admin
// Revenue Ledger can show Net = Paid − Fee − GST − Refund with real
// numbers only. Everything here is best-effort: ledger recording must
// never break payment activation.

// deno-lint-ignore no-explicit-any
type AnyClient = any;

export function paiseToInr(v: unknown): number | null {
  const n = Number(v);
  if (!Number.isFinite(n)) return null;
  return Math.round(n) / 100;
}

// Fee/GST/paid-at fields from a Razorpay payment entity. Keys are omitted
// when Razorpay did not send a number, so an update never overwrites a
// recorded fee with null.
export function feeFieldsFromPayment(payment: Record<string, unknown> | null | undefined) {
  const out: Record<string, unknown> = {};
  if (!payment) return out;
  const fee = paiseToInr(payment.fee);
  const tax = paiseToInr(payment.tax);
  if (fee != null) out.razorpay_fee_inr = fee;
  if (tax != null) out.razorpay_tax_inr = tax;
  const created = Number(payment.created_at || 0);
  if (created > 0) out.paid_at = new Date(created * 1000).toISOString();
  return out;
}

// Append-only copy of the useful part of a Razorpay webhook event, so a
// later accounting mismatch can be traced to what Razorpay actually sent.
// payment_events arrives with the revenue-ledger migration; before that
// (or on any error) this silently does nothing.
export async function recordPaymentEvent(
  client: AnyClient,
  eventType: string,
  paymentRef: string,
  entity: Record<string, unknown> | null | undefined,
) {
  try {
    await client.from('payment_events').insert({
      event_type: eventType,
      payment_ref: paymentRef || null,
      entity: entity || {},
    });
  } catch (_e) { /* ledger evidence is best-effort */ }
}
