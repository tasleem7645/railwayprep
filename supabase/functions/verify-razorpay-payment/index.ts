// Supabase Edge Function: Cryptographically verify Razorpay payment signature & auto-activate Pass Pro
// Deploy: supabase functions deploy verify-razorpay-payment
// Required Secrets: RAZORPAY_KEY_ID, RAZORPAY_KEY_SECRET, SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY, SUPABASE_ANON_KEY

import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';
import { getCorsHeaders } from '../_shared/cors.ts';
import { sendPassActivationEmailOnce } from '../_shared/passActivationEmail.ts';
import { feeFieldsFromPayment } from '../_shared/revenueLedger.ts';

async function computeHmacHex(secret: string, payload: string): Promise<string> {
  const enc = new TextEncoder();
  const key = await crypto.subtle.importKey(
    'raw',
    enc.encode(secret),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign']
  );
  const sig = await crypto.subtle.sign('HMAC', key, enc.encode(payload));
  return Array.from(new Uint8Array(sig))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

function timingSafeEqualHex(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) {
    diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  }
  return diff === 0;
}

Deno.serve(async (req) => {
  const corsHeaders = getCorsHeaders(req, { methods: 'POST, OPTIONS' });
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  try {
    const RAZORPAY_KEY_SECRET = Deno.env.get('RAZORPAY_KEY_SECRET') || '';
    const SUPABASE_URL = Deno.env.get('SUPABASE_URL') || '';
    const SUPABASE_ANON_KEY = Deno.env.get('SUPABASE_ANON_KEY') || '';
    const SUPABASE_SERVICE_ROLE_KEY = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') || '';

    if (!RAZORPAY_KEY_SECRET || !SUPABASE_URL || !SUPABASE_SERVICE_ROLE_KEY) {
      console.error('verify-razorpay-payment: server configuration incomplete');
      return new Response(
        JSON.stringify({ error: 'Payment activation is temporarily unavailable. Please email support@railwayprep.com with your Payment ID.' }),
        {
          status: 503,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        }
      );
    }

    const authHeader = req.headers.get('Authorization') || '';
    const userClient = createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
      global: { headers: { Authorization: authHeader } },
    });
    const {
      data: { user },
      error: authError,
    } = await userClient.auth.getUser();

    if (authError || !user) {
      return new Response(JSON.stringify({ error: 'Authentication required' }), {
        status: 401,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    const { razorpay_order_id, razorpay_payment_id, razorpay_signature } = await req.json();
    if (!razorpay_order_id || !razorpay_payment_id || !razorpay_signature) {
      return new Response(JSON.stringify({ error: 'Missing payment verification fields' }), {
        status: 400,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    const expectedSig = await computeHmacHex(
      RAZORPAY_KEY_SECRET,
      `${razorpay_order_id}|${razorpay_payment_id}`
    );

    if (!timingSafeEqualHex(expectedSig, String(razorpay_signature).trim())) {
      return new Response(JSON.stringify({ error: 'Invalid payment signature' }), {
        status: 400,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    const adminClient = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY);
    const nowIso = new Date().toISOString();

    // Replay/upgrade guard: only a pending payment row owned by this user can
    // activate a plan, and the plan length comes from that row's plan_key.
    let { data: existing } = await adminClient
      .from('pass_pro_payments')
      .select('id, status, plan_key, wallet_used_inr, utr_or_payment_id, amount')
      .eq('razorpay_order_id', razorpay_order_id)
      .eq('user_id', user.id)
      .maybeSingle();
    // The Razorpay payment entity, once fetched from Razorpay's API (never
    // trusted from the client). Recovery below fills it; the normal path
    // fetches it before activation.
    let fetchedPayment: Record<string, unknown> | null = null;

    if (!existing) {
      // Self-heal: signature is already valid, so if the pending row is
      // missing (e.g. order-time insert failed), rebuild it from the
      // Razorpay order/payment records instead of stranding a paid user.
      const RAZORPAY_KEY_ID = Deno.env.get('RAZORPAY_KEY_ID') || '';
      let recovered = null;
      if (RAZORPAY_KEY_ID) {
        try {
          const basicAuth = btoa(`${RAZORPAY_KEY_ID}:${RAZORPAY_KEY_SECRET}`);
          const [orderRes, payRes] = await Promise.all([
            fetch(`https://api.razorpay.com/v1/orders/${razorpay_order_id}`, {
              headers: { Authorization: `Basic ${basicAuth}` },
            }),
            fetch(`https://api.razorpay.com/v1/payments/${razorpay_payment_id}`, {
              headers: { Authorization: `Basic ${basicAuth}` },
            }),
          ]);
          const order = await orderRes.json().catch(() => null);
          const payment = await payRes.json().catch(() => null);
          const notes = order?.notes || {};
          if (
            orderRes.ok && payRes.ok &&
            notes.user_id === user.id &&
            payment?.order_id === razorpay_order_id &&
            (payment?.status === 'captured' || payment?.status === 'authorized') &&
            Number(payment?.amount) === Number(order?.amount)
          ) {
            const { data: insRow, error: insErr } = await adminClient
              .from('pass_pro_payments')
              .insert({
                user_id: user.id,
                user_email: user.email || notes.user_email || '',
                amount: Number(order.amount) / 100,
                currency: order.currency || 'INR',
                plan_key: notes.plan_key || 'pass_pro_annual',
                wallet_used_inr: Number(notes.wallet_used_inr || 0),
                payment_method: 'razorpay',
                razorpay_order_id,
                utr_or_payment_id: razorpay_order_id,
                notes: 'Recovered at verify (pending row was missing)',
                status: 'pending',
              })
              .select('id, status, plan_key, wallet_used_inr, utr_or_payment_id, amount')
              .maybeSingle();
            if (insErr) console.error('verify recovery insert failed', insErr);
            recovered = insRow;
            if (insRow) fetchedPayment = payment;
          }
        } catch (recoverErr) {
          console.error('verify recovery failed', recoverErr);
        }
      }
      if (!recovered) {
        return new Response(JSON.stringify({ error: 'Payment order not found for this account' }), {
          status: 404,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        });
      }
      existing = recovered;
    }
    if (existing.status === 'approved') {
      // Idempotent retry of the same payment: do not extend expiry again.
      const samePayment = existing.utr_or_payment_id === razorpay_payment_id;
      let expiresAt = null;
      if (samePayment) {
        const { data: profRow } = await adminClient
          .from('profiles')
          .select('paid_until')
          .eq('id', user.id)
          .maybeSingle();
        expiresAt = profRow?.paid_until || null;
      }
      return new Response(
        JSON.stringify({ verified: samePayment, already_approved: true, expires_at: expiresAt }),
        { status: samePayment ? 200 : 409, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }
    // A signature-valid payment activates even if the attempt was earlier
    // marked expired/failed (checkout dismissed, then paid via retry):
    // money taken must never strand the student.
    if (!['pending', 'expired', 'failed'].includes(existing.status)) {
      return new Response(JSON.stringify({ error: 'Payment is not pending' }), {
        status: 409,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    // Money guard (same rule as the webhook amount guard): an HMAC-valid
    // signature alone never activates. The payment entity is fetched from
    // Razorpay and must belong to this order, be captured (or authorized
    // with auto-capture in flight, as the recovery path already accepts),
    // and match the pending row's amount exactly. If Razorpay cannot be
    // reached, nothing activates here — the payment.captured webhook is
    // the fallback, so a genuinely paid student is never stranded and
    // must not pay again.
    if (!fetchedPayment) {
      const RAZORPAY_KEY_ID = Deno.env.get('RAZORPAY_KEY_ID') || '';
      if (!RAZORPAY_KEY_ID) {
        console.error('verify-razorpay-payment: RAZORPAY_KEY_ID missing, cannot confirm payment');
        return new Response(
          JSON.stringify({ error: 'Payment confirmation is temporarily unavailable. If money was deducted, your Pass will activate automatically — please do not pay again. Email support@railwayprep.com with your Payment ID if it does not.' }),
          { status: 503, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
      }
      try {
        const payRes = await fetch(`https://api.razorpay.com/v1/payments/${razorpay_payment_id}`, {
          headers: { Authorization: `Basic ${btoa(`${RAZORPAY_KEY_ID}:${RAZORPAY_KEY_SECRET}`)}` },
        });
        fetchedPayment = payRes.ok ? await payRes.json().catch(() => null) : null;
      } catch (fetchErr) {
        console.error('verify payment fetch failed', fetchErr);
        fetchedPayment = null;
      }
      if (!fetchedPayment) {
        return new Response(
          JSON.stringify({ error: 'Payment confirmation is temporarily unavailable. If money was deducted, your Pass will activate automatically — please do not pay again. Email support@railwayprep.com with your Payment ID if it does not.' }),
          { status: 502, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
      }
    }
    const expectedPaise = Math.round(Number(existing.amount || 0) * 100);
    if (
      fetchedPayment.order_id !== razorpay_order_id ||
      !['captured', 'authorized'].includes(String(fetchedPayment.status || '')) ||
      Number(fetchedPayment.amount || 0) !== expectedPaise ||
      expectedPaise <= 0 ||
      String(fetchedPayment.currency || 'INR') !== 'INR'
    ) {
      console.error('verify payment guard rejected activation', {
        orderId: razorpay_order_id,
        paymentOrderId: fetchedPayment.order_id,
        paymentStatus: fetchedPayment.status,
        paymentAmount: fetchedPayment.amount,
        rowAmountPaise: expectedPaise,
      });
      return new Response(
        JSON.stringify({ error: 'Payment could not be confirmed for this order. If money was deducted, please do not pay again — email support@railwayprep.com with your Payment ID.' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // Legacy cbat_express_15d rows already paid for still honour 15 days;
    // the plan is no longer sold (removed from create-razorpay-order).
    const planDays = existing.plan_key === 'cbat_express_15d' ? 15 : 547;
    // Renewal extends from the current paid expiry, never resets it:
    // expiry = max(now, paid_until) + planDays, so remaining days survive.
    const { data: currentProfile } = await adminClient
      .from('profiles')
      .select('paid_until')
      .eq('id', user.id)
      .maybeSingle();
    const paidUntilMs = currentProfile?.paid_until
      ? new Date(currentProfile.paid_until).getTime()
      : NaN;
    const extensionBaseMs = Number.isFinite(paidUntilMs)
      ? Math.max(Date.now(), paidUntilMs)
      : Date.now();
    const expiryIso = new Date(extensionBaseMs + planDays * 24 * 60 * 60 * 1000).toISOString();

    // Revenue ledger: fee/GST from the payment entity already fetched for
    // the money guard above (best effort — the webhook also saves these,
    // so a miss here is healed there).
    const feeFields: Record<string, unknown> = feeFieldsFromPayment(fetchedPayment);

    const { data: payRow } = await adminClient
      .from('pass_pro_payments')
      .update({
        utr_or_payment_id: razorpay_payment_id,
        razorpay_signature,
        status: 'approved',
        verified_at: nowIso,
        ...feeFields,
      })
      .eq('id', existing.id)
      .in('status', ['pending', 'expired', 'failed'])
      .select('id, wallet_used_inr')
      .maybeSingle();

    if (!payRow) {
      return new Response(JSON.stringify({ error: 'Payment already processed' }), {
        status: 409,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    const { error: profileErr } = await adminClient
      .from('profiles')
      .update({
        is_pass_pro: true,
        pass_pro_plan: 'paid',
        pass_source: 'paid',
        pass_pro_expires_at: expiryIso,
        paid_until: expiryIso,
        updated_at: nowIso,
      })
      .eq('id', user.id);

    if (profileErr) {
      console.error('profile activation failed', profileErr);
      return new Response(
        JSON.stringify({ error: 'Payment verified but activation failed. Please contact support with your payment ID.' }),
        { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    if (payRow?.id && Number(payRow.wallet_used_inr || 0) > 0) {
      try {
        await adminClient.rpc('_deduct_wallet_for_payment', { p_payment_id: payRow.id });
      } catch {}
    }

    // RailwayPrep's own activation email (Resend, railwayprep.com sender).
    // Claim-guarded against the webhook path, so it is sent exactly once;
    // a failure here never fails the payment response.
    if (payRow?.id) {
      await sendPassActivationEmailOnce(adminClient, payRow.id, expiryIso);
    }

    return new Response(
      JSON.stringify({ verified: true, expires_at: expiryIso }),
      { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  } catch (err) {
    console.error('verify-razorpay-payment failed', err);
    return new Response(
      JSON.stringify({ error: 'Payment activation could not be completed automatically. Please email support@railwayprep.com with your Payment ID — please do not pay again.' }),
      {
        status: 500,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      }
    );
  }
});
