// Supabase Edge Function: Asynchronous Razorpay Webhook fallback
// (order.paid / payment.captured / payment.failed / refund.processed /
// settlement.processed — enable the last two in Razorpay dashboard)
// Deploy: supabase functions deploy razorpay-webhook --no-verify-jwt
// Required Secrets: RAZORPAY_WEBHOOK_SECRET, SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY

import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';
import { sendPassActivationEmailOnce } from '../_shared/passActivationEmail.ts';
import { feeFieldsFromPayment, paiseToInr, recordPaymentEvent } from '../_shared/revenueLedger.ts';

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

    // Refund: record it on the payment row (status stays approved so the
    // ledger shows Paid − Refund). Enable refund.processed in Razorpay.
    //
    // Pass revocation (zero-payment guard): on refund.processed — money
    // actually returned, not merely requested — a FULL refund of the
    // payment that is the student's current paid source revokes the Pass
    // automatically, mirroring admin_rollback_payment. Safeguards:
    //   * Partial refund: record + owner alert only, Pass untouched.
    //   * Another approved, not-fully-refunded payment still covering
    //     today: Pass stays, paid_until recomputed from that payment.
    //   * pass_source is not 'paid' (admin grant / referral / points):
    //     Pass untouched — it may not depend on this payment at all.
    //   * Wallet discount consumed by this payment is restored once
    //     (ref_id-guarded), and a duration entitlement consumed by this
    //     payment returns to pending so a fresh ₹49 payment can use it.
    //   * Every outcome writes an admin_activity_log owner alert.
    // The whole block is idempotent: a repeated webhook finds the Pass
    // already revoked / wallet already restored and changes nothing.
    if (eventName === 'refund.processed' || eventName === 'refund.created') {
      const refund = event?.payload?.refund?.entity;
      const refundPaymentId = refund?.payment_id;
      let refundAction = 'recorded';
      if (refundPaymentId) {
        const svc = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY);
        await recordPaymentEvent(svc, eventName, refundPaymentId, refund);
        const { data: row } = await svc
          .from('pass_pro_payments')
          .select('id, user_id, amount, plan_key, wallet_used_inr, refund_amount_inr')
          .eq('utr_or_payment_id', refundPaymentId)
          .maybeSingle();
        if (row) {
          // Cumulative refunded total: prefer Razorpay's own
          // amount_refunded on the payment entity (correct across
          // multiple partial refunds and webhook retries); fall back to
          // this refund's amount.
          let cumulativeRefundInr = paiseToInr(refund?.amount);
          try {
            const keyId = Deno.env.get('RAZORPAY_KEY_ID') || '';
            const keySecret = Deno.env.get('RAZORPAY_KEY_SECRET') || '';
            if (keyId && keySecret) {
              const payRes = await fetch(
                `https://api.razorpay.com/v1/payments/${refundPaymentId}`,
                { headers: { Authorization: `Basic ${btoa(`${keyId}:${keySecret}`)}` } },
              );
              const payment = payRes.ok ? await payRes.json().catch(() => null) : null;
              const totalRefunded = paiseToInr(payment?.amount_refunded);
              if (totalRefunded != null) cumulativeRefundInr = totalRefunded;
            }
          } catch (_e) { /* fall back to the refund entity amount */ }
          if (cumulativeRefundInr != null) {
            await svc.from('pass_pro_payments').update({
              refund_id: refund?.id || null,
              refund_amount_inr: Math.max(Number(row.refund_amount_inr || 0), cumulativeRefundInr),
              refunded_at: refund?.created_at
                ? new Date(Number(refund.created_at) * 1000).toISOString()
                : new Date().toISOString(),
            }).eq('id', row.id);
          }

          const paidInr = Number(row.amount || 0);
          const isFullRefund =
            eventName === 'refund.processed' &&
            paidInr > 0 &&
            cumulativeRefundInr != null &&
            cumulativeRefundInr >= paidInr - 0.01;

          if (eventName === 'refund.processed' && row.user_id) {
            const alert = async (action: string, detail: Record<string, unknown>) => {
              try {
                await svc.from('admin_activity_log').insert({
                  action,
                  detail: { payment_id: row.id, razorpay_payment_id: refundPaymentId, user_id: row.user_id, paid_inr: paidInr, refunded_inr: cumulativeRefundInr, ...detail },
                });
              } catch (_e) { /* alert is best-effort; payment_events has the evidence */ }
            };

            if (!isFullRefund) {
              refundAction = 'partial_no_revoke';
              await alert('refund_partial_no_revoke', { note: 'Partial refund processed; Pass left untouched. Review in admin if needed.' });
            } else {
              const { data: prof } = await svc
                .from('profiles')
                .select('is_pass_pro, pass_source, pass_pro_plan, paid_until, pass_pro_expires_at, wallet_balance_inr')
                .eq('id', row.user_id)
                .maybeSingle();

              // Any other approved payment that still covers today?
              const { data: others } = await svc
                .from('pass_pro_payments')
                .select('id, plan_key, amount, refund_amount_inr, paid_at, verified_at, created_at')
                .eq('user_id', row.user_id)
                .in('status', ['approved', 'verified'])
                .neq('id', row.id);
              let coverUntilMs = 0;
              for (const other of others || []) {
                const otherPaid = Number(other.amount || 0);
                const otherRefunded = Number(other.refund_amount_inr || 0);
                if (otherPaid > 0 && otherRefunded >= otherPaid - 0.01) continue;
                const baseMs = new Date(other.paid_at || other.verified_at || other.created_at || 0).getTime();
                if (!Number.isFinite(baseMs) || baseMs <= 0) continue;
                const days = other.plan_key === 'cbat_express_15d' ? 15 : 547;
                coverUntilMs = Math.max(coverUntilMs, baseMs + days * 24 * 60 * 60 * 1000);
              }

              if (coverUntilMs > Date.now()) {
                // A different payment still pays for the Pass: keep it,
                // only pull paid_until back to what that payment covers.
                const coverIso = new Date(coverUntilMs).toISOString();
                await svc.from('profiles').update({
                  is_pass_pro: true,
                  pass_pro_plan: 'paid',
                  pass_source: 'paid',
                  paid_until: coverIso,
                  pass_pro_expires_at: coverIso,
                  updated_at: new Date().toISOString(),
                }).eq('id', row.user_id);
                refundAction = 'full_refund_covered_by_other_payment';
                await alert('refund_full_covered_by_other_payment', { paid_until: coverIso });
              } else if (prof && String(prof.pass_source || '') !== 'paid') {
                // Pass came from admin grant / referral / points, not
                // (only) from this payment: never auto-revoke it.
                refundAction = 'full_refund_non_paid_source_no_revoke';
                await alert('refund_full_non_paid_source', { pass_source: prof.pass_source || null, note: 'Full refund but Pass source is not paid; Pass left untouched. Review in admin.' });
              } else if (prof) {
                const nowIso = new Date().toISOString();
                await svc.from('profiles').update({
                  is_pass_pro: false,
                  pass_pro_plan: 'free',
                  pass_source: 'free',
                  pass_pro_expires_at: new Date(Date.now() - 1000).toISOString(),
                  paid_until: null,
                  updated_at: nowIso,
                }).eq('id', row.user_id);
                refundAction = 'full_refund_pass_revoked';

                // Restore the wallet discount this payment consumed,
                // exactly once (unique ref_id), so the student is back
                // to their pre-purchase position.
                const walletUsed = Number(row.wallet_used_inr || 0);
                if (walletUsed > 0) {
                  const { data: deducted } = await svc
                    .from('wallet_transactions')
                    .select('amount_inr')
                    .eq('ref_id', `pay_${row.id}`)
                    .maybeSingle();
                  const restoreInr = Math.abs(Number(deducted?.amount_inr || 0));
                  if (restoreInr > 0) {
                    const { error: txErr } = await svc.from('wallet_transactions').insert({
                      user_id: row.user_id,
                      amount_inr: restoreInr,
                      kind: 'refund_wallet_restore',
                      description: 'Wallet restored after full refund',
                      ref_id: `refund_${row.id}`,
                    });
                    if (!txErr) {
                      const { data: freshProf } = await svc
                        .from('profiles')
                        .select('wallet_balance_inr')
                        .eq('id', row.user_id)
                        .maybeSingle();
                      await svc.from('profiles').update({
                        wallet_balance_inr: Number(freshProf?.wallet_balance_inr || 0) + restoreInr,
                        updated_at: nowIso,
                      }).eq('id', row.user_id);
                    }
                  }
                }

                // Duration entitlement consumed by this payment goes
                // back to pending: the extra duration was conditional
                // on this ₹49 payment, which no longer stands.
                await svc.from('pass_duration_entitlements')
                  .update({ status: 'pending', consumed_payment_id: null, consumed_at: null })
                  .eq('consumed_payment_id', row.id)
                  .eq('status', 'consumed');

                await alert('refund_full_pass_revoked', { wallet_used_inr: walletUsed });
              }
            }
          }
        }
      }
      return new Response(JSON.stringify({ ok: true, refund_recorded: Boolean(refundPaymentId), refund_action: refundAction }), { status: 200 });
    }

    // Settlement: Razorpay settled money to the bank. The entity alone does
    // not name the payments, so reconcile via the settlement recon API
    // (best effort) and stamp each payment row. Enable
    // settlement.processed in the Razorpay dashboard webhook settings.
    if (eventName === 'settlement.processed') {
      const settlement = event?.payload?.settlement?.entity;
      const settlementId = settlement?.id;
      const svc = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY);
      await recordPaymentEvent(svc, eventName, settlementId || '', settlement);
      let stamped = 0;
      try {
        const keyId = Deno.env.get('RAZORPAY_KEY_ID') || '';
        const keySecret = Deno.env.get('RAZORPAY_KEY_SECRET') || '';
        if (settlementId && keyId && keySecret) {
          const reconRes = await fetch(
            `https://api.razorpay.com/v1/settlements/${settlementId}/recon?count=100`,
            { headers: { Authorization: `Basic ${btoa(`${keyId}:${keySecret}`)}` } },
          );
          const recon = await reconRes.json().catch(() => null);
          const items = Array.isArray(recon?.items) ? recon.items : [];
          const settledAt = settlement?.created_at
            ? new Date(Number(settlement.created_at) * 1000).toISOString()
            : new Date().toISOString();
          for (const item of items) {
            if (item?.type !== 'payment' || !item?.entity_id) continue;
            const { data: upd } = await svc.from('pass_pro_payments').update({
              settlement_id: settlementId,
              settlement_amount_inr: paiseToInr(item.amount),
              settled_at: settledAt,
              ...(paiseToInr(item.fee) != null ? { razorpay_fee_inr: paiseToInr(item.fee) } : {}),
              ...(paiseToInr(item.tax) != null ? { razorpay_tax_inr: paiseToInr(item.tax) } : {}),
            }).eq('utr_or_payment_id', item.entity_id).select('id');
            if (upd?.length) stamped += upd.length;
          }
        }
      } catch (_e) { /* settlement stamping is best-effort; event is recorded */ }
      return new Response(JSON.stringify({ ok: true, settlement_recorded: Boolean(settlementId), payments_stamped: stamped }), { status: 200 });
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
    await recordPaymentEvent(adminClient, eventName, paymentId, payment);
    if (existing.status === 'approved') {
      // Heal fee/GST if the verify path activated first without them.
      const feeFields = feeFieldsFromPayment(payment);
      if (Object.keys(feeFields).length) {
        await adminClient.from('pass_pro_payments').update(feeFields).eq('id', existing.id);
      }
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
        ...feeFieldsFromPayment(payment),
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
