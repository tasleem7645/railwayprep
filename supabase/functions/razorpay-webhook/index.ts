// Supabase Edge Function: Asynchronous Razorpay Webhook fallback (order.paid / payment.captured)
// Deploy: supabase functions deploy razorpay-webhook --no-verify-jwt
// Required Secrets: RAZORPAY_WEBHOOK_SECRET, SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY

import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';
import { sendPassActivationEmailOnce } from '../_shared/passActivationEmail.ts';

async function computeHmacHex(secret: string, rawBody: string): Promise<string> {
  const enc = new TextEncoder();
  const key = await crypto.subtle.importKey(
    'raw',
    enc.encode(secret),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign']
  );
  const sig = await crypto.subtle.sign('HMAC', key, enc.encode(rawBody));
  return Array.from(new Uint8Array(sig))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

Deno.serve(async (req) => {
  try {
    const WEBHOOK_SECRET = Deno.env.get('RAZORPAY_WEBHOOK_SECRET') || '';
    const SUPABASE_URL = Deno.env.get('SUPABASE_URL') || '';
    const SUPABASE_SERVICE_ROLE_KEY = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') || '';

    if (!WEBHOOK_SECRET || !SUPABASE_URL || !SUPABASE_SERVICE_ROLE_KEY) {
      return new Response('Webhook not configured', { status: 503 });
    }

    const rawBody = await req.text();
    const signature = req.headers.get('X-Razorpay-Signature') || '';
    const expected = await computeHmacHex(WEBHOOK_SECRET, rawBody);

    let sigDiff = expected.length ^ signature.length;
    for (let i = 0; i < Math.min(expected.length, signature.length); i++) {
      sigDiff |= expected.charCodeAt(i) ^ signature.charCodeAt(i);
    }
    if (!signature || sigDiff !== 0) {
      return new Response('Invalid webhook signature', { status: 400 });
    }

    const event = JSON.parse(rawBody);
    const eventName = event?.event;

    // Failed attempt: close the pending row so it never sits in admin as a
    // fake Pending Approval. Only order-only pending rows are touched; a
    // later successful retry on the same order still activates below.
    // (Requires payment.failed enabled on the Razorpay webhook — see report.)
    if (eventName === 'payment.failed') {
      const failedPayment = event?.payload?.payment?.entity;
      const failedOrderId = failedPayment?.order_id;
      if (failedOrderId) {
        const svc = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY);
        await svc
          .from('pass_pro_payments')
          .update({
            status: 'failed',
            // Failure detail drives the abandoned-checkout follow-up
            // advice (e.g. bank-account UPI retry). Columns added by
            // 20261221_abandoned_checkout_followup.sql.
            failure_reason:
              failedPayment?.error_reason || failedPayment?.error_code || null,
            failure_description: failedPayment?.error_description || null,
          })
          .eq('razorpay_order_id', failedOrderId)
          .eq('status', 'pending')
          .like('utr_or_payment_id', 'order_%');
      }
      return new Response(JSON.stringify({ ok: true, failed_recorded: Boolean(failedOrderId) }), { status: 200 });
    }

    if (eventName !== 'payment.captured' && eventName !== 'order.paid') {
      return new Response(JSON.stringify({ ok: true, ignored: eventName }), { status: 200 });
    }

    const payment = event?.payload?.payment?.entity;
    const orderId = payment?.order_id;
    const paymentId = payment?.id;
    const userId = payment?.notes?.user_id;

    if (!orderId || !paymentId) {
      return new Response(JSON.stringify({ ok: true, skipped: 'Missing order/payment ID' }), { status: 200 });
    }

    const adminClient = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY);
    const nowIso = new Date().toISOString();

    // Replay/upgrade guard: only a pending row activates, plan length from
    // plan_key, and no activation from notes.user_id alone.
    let { data: existing } = await adminClient
      .from('pass_pro_payments')
      .select('id, user_id, status, plan_key, wallet_used_inr, utr_or_payment_id, amount')
      .eq('razorpay_order_id', orderId)
      .maybeSingle();

    if (!existing) {
      // Self-heal from order notes (set server-side at order creation) so a
      // captured payment still activates even if the pending row insert
      // failed at checkout time.
      const notes = payment?.notes || {};
      if (notes.user_id && payment?.status === 'captured') {
        const { data: insRow, error: insErr } = await adminClient
          .from('pass_pro_payments')
          .insert({
            user_id: notes.user_id,
            user_email: notes.user_email || '',
            amount: Number(payment.amount || 0) / 100,
            currency: payment.currency || 'INR',
            plan_key: notes.plan_key || 'pass_pro_annual',
            wallet_used_inr: Number(notes.wallet_used_inr || 0),
            payment_method: 'razorpay',
            razorpay_order_id: orderId,
            utr_or_payment_id: orderId,
            notes: 'Recovered at webhook (pending row was missing)',
            status: 'pending',
          })
          .select('id, user_id, status, plan_key, wallet_used_inr, utr_or_payment_id')
          .maybeSingle();
        if (insErr) console.error('webhook recovery insert failed', insErr);
        existing = insRow;
      }
      if (!existing) {
        return new Response(JSON.stringify({ ok: true, skipped: 'No matching payment row' }), { status: 200 });
      }
    }
    if (existing.status === 'approved') {
      return new Response(JSON.stringify({ ok: true, already_approved: true }), { status: 200 });
    }
    // Captured money activates even from expired/failed (attempt was closed
    // as abandoned, then the payment actually went through).
    if (!['pending', 'expired', 'failed'].includes(existing.status)) {
      return new Response(JSON.stringify({ ok: true, skipped: 'Payment not pending' }), { status: 200 });
    }

    // Amount guard: never activate a plan from a captured payment whose
    // amount does not match the order row (tampered/mismatched order).
    if (Number(payment?.amount || 0) !== Math.round(Number(existing.amount || 0) * 100)) {
      console.error('webhook amount mismatch', { orderId, paymentAmount: payment?.amount, rowAmount: existing.amount });
      return new Response(JSON.stringify({ ok: true, skipped: 'Amount mismatch' }), { status: 200 });
    }

    const planDays = existing.plan_key === 'cbat_express_15d' ? 15 : 547;
    const expiryIso = new Date(Date.now() + planDays * 24 * 60 * 60 * 1000).toISOString();

    const { data: orderRow } = await adminClient
      .from('pass_pro_payments')
      .update({
        utr_or_payment_id: paymentId,
        status: 'approved',
        verified_at: nowIso,
      })
      .eq('id', existing.id)
      .in('status', ['pending', 'expired', 'failed'])
      .select('id, user_id, wallet_used_inr')
      .maybeSingle();

    if (!orderRow) {
      return new Response(JSON.stringify({ ok: true, already_approved: true }), { status: 200 });
    }
    const targetUserId = orderRow.user_id;
    if (targetUserId) {
      await adminClient
        .from('profiles')
        .update({
          is_pass_pro: true,
          pass_pro_plan: 'paid',
          pass_source: 'paid',
          pass_pro_expires_at: expiryIso,
          paid_until: expiryIso,
          updated_at: nowIso,
        })
        .eq('id', targetUserId);
      if (orderRow?.id && Number(orderRow.wallet_used_inr || 0) > 0) {
        try {
          await adminClient.rpc('_deduct_wallet_for_payment', { p_payment_id: orderRow.id });
        } catch {}
      }
      // RailwayPrep's own activation email (Resend). Claim-guarded
      // against the verify path — sent exactly once per payment.
      if (orderRow?.id) {
        await sendPassActivationEmailOnce(adminClient, orderRow.id, expiryIso);
      }
    }

    return new Response(JSON.stringify({ ok: true, activated: Boolean(targetUserId) }), { status: 200 });
  } catch (err) {
    return new Response(JSON.stringify({ ok: false, error: String(err) }), { status: 500 });
  }
});
