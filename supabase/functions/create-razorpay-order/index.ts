// Supabase Edge Function: Create authoritative Razorpay Order server-side
// Deploy: supabase functions deploy create-razorpay-order
// Required Secrets: RAZORPAY_KEY_ID, RAZORPAY_KEY_SECRET, SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY, SUPABASE_ANON_KEY

import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';
import { getCorsHeaders } from '../_shared/cors.ts';

const PLAN_CATALOG: Record<string, { amountInr: number; maxDiscountInr: number; minPayableInr: number; description: string }> = {
  pass_pro_annual: {
    amountInr: 99,
    maxDiscountInr: 70,
    minPayableInr: 29,
    description: 'RailwayPrep Pass Pro (1 Year + 6 Months Free · 547 Days)',
  },
  maha_pack_vip: {
    amountInr: 149,
    maxDiscountInr: 100,
    minPayableInr: 49,
    description: 'RailwayPrep Maha Pack VIP (18 Months · Unlimited AI Tutor + Crash PDFs)',
  },
  // cbat_express_15d removed: CBAT practice is free inside Pass Pro and must
  // never be sold as a separate plan again.
};

// Manual checkout coupons. NY49/NY50 were removed on 2026-12-23: a manual
// Rs50 code let the student pay Rs49 while keeping the whole Rs40 Study
// Wallet (double benefit) and leaked onto Maha Pack (Rs149 -> Rs59 with
// wallet). The Rs49 offer now always uses the wallet first, then the
// automatic gift fills the rest. MAHA20 is locked to the Maha Pack plan.
const COUPON_DISCOUNTS_INR: Record<string, { discountInr: number; planKey?: string }> = {
  RAIL10: { discountInr: 10 },
  ALP20: { discountInr: 10 },
  EXAM10: { discountInr: 10 },
  PARA10: { discountInr: 10 },
  GIFT10: { discountInr: 10 },
  MAHA20: { discountInr: 20, planKey: 'maha_pack_vip' },
};

Deno.serve(async (req) => {
  const corsHeaders = getCorsHeaders(req, { methods: 'GET, POST, OPTIONS' });
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  if (req.method === 'GET') {
    const rzpKeyId = (Deno.env.get('RAZORPAY_KEY_ID') || '').trim();
    const rzpSecret = (Deno.env.get('RAZORPAY_KEY_SECRET') || '').trim();
    const configured = Boolean(rzpKeyId && rzpSecret);
    return new Response(
      JSON.stringify({
        ok: true,
        configured,
        key_id: configured ? rzpKeyId : '',
        mode: rzpKeyId.startsWith('rzp_live_')
          ? 'live'
          : rzpKeyId.startsWith('rzp_test_')
            ? 'test'
            : 'unset',
      }),
      {
        status: 200,
        headers: {
          ...corsHeaders,
          'Content-Type': 'application/json',
          'Cache-Control': 'no-store',
        },
      }
    );
  }

  try {
    const RAZORPAY_KEY_ID = Deno.env.get('RAZORPAY_KEY_ID') || '';
    const RAZORPAY_KEY_SECRET = Deno.env.get('RAZORPAY_KEY_SECRET') || '';
    const SUPABASE_URL = Deno.env.get('SUPABASE_URL') || '';
    const SUPABASE_ANON_KEY = Deno.env.get('SUPABASE_ANON_KEY') || '';
    const SUPABASE_SERVICE_ROLE_KEY = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') || '';

    if (!RAZORPAY_KEY_ID || !RAZORPAY_KEY_SECRET || !SUPABASE_URL || !SUPABASE_SERVICE_ROLE_KEY) {
      console.error('create-razorpay-order: server configuration incomplete');
      return new Response(
        JSON.stringify({ error: 'Online payment is temporarily unavailable. Please try again in a few minutes or email support@railwayprep.com.' }),
        { status: 503, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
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

    const body = await req.json().catch(() => ({}));

    // Checkout abandoned/failed: the frontend reports the terminal outcome
    // so the pending row stops looking like a payment awaiting approval.
    // Only the owner's own still-pending, order-only row can be closed; a
    // row with a real payment id is never touched here, and a later captured
    // payment still activates from expired/failed via verify/webhook.
    if (body.action === 'mark_checkout_closed') {
      const orderId = typeof body.orderId === 'string' ? body.orderId.trim() : '';
      const outcome = body.outcome === 'failed' ? 'failed' : 'expired';
      if (!orderId) {
        return new Response(JSON.stringify({ error: 'Missing orderId' }), {
          status: 400,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        });
      }
      const svc = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY);
      const { data: closed } = await svc
        .from('pass_pro_payments')
        .update({ status: outcome })
        .eq('razorpay_order_id', orderId)
        .eq('user_id', user.id)
        .eq('status', 'pending')
        .like('utr_or_payment_id', 'order_%')
        .select('id')
        .maybeSingle();
      return new Response(JSON.stringify({ ok: true, closed: Boolean(closed), status: outcome }), {
        status: 200,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }
    if (typeof body.planKey === 'string' && body.planKey && !PLAN_CATALOG[body.planKey]) {
      // Unknown/retired plan (e.g. old cbat_express_15d clients): refuse
      // instead of silently charging for a different plan.
      return new Response(
        JSON.stringify({ error: 'This plan is no longer available. CBAT practice is free inside Pass Pro — please choose Pass Pro or Maha Pack VIP.' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }
    const planKey = typeof body.planKey === 'string' && PLAN_CATALOG[body.planKey]
      ? body.planKey
      : 'pass_pro_annual';
    const rawCoupon = typeof body.couponCode === 'string' ? body.couponCode.trim().toUpperCase() : '';
    const useWallet = Boolean(body.useWallet);

    const plan = PLAN_CATALOG[planKey];
    const adminClient = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY);

    let walletBalance = 0;
    // Checkout tier counts PAID referrals only (2026-12-23): a friend who
    // merely signed up no longer unlocks the Rs39/Rs29 tier. One paid
    // referral = one referral_credits row (friend paid Rs49+ for Pass Pro,
    // status earned/redeemed; a full refund reverses it and the tier drops).
    // profiles.referral_count stays the signup/invite count for display.
    let paidReferralCount = 0;
    if (plan.maxDiscountInr > 0) {
      const { data: profRow } = await adminClient
        .from('profiles')
        .select('wallet_balance_inr')
        .eq('id', user.id)
        .maybeSingle();
      walletBalance = Math.max(0, Number(profRow?.wallet_balance_inr || 0));
      const { count: paidRefs } = await adminClient
        .from('referral_credits')
        .select('id', { count: 'exact', head: true })
        .eq('referrer_id', user.id)
        .in('status', ['earned', 'redeemed']);
      paidReferralCount = Math.max(0, Number(paidRefs || 0));
    }

    const couponRule = COUPON_DISCOUNTS_INR[rawCoupon];
    const rawCouponDiscount = plan.maxDiscountInr > 0 && couponRule
      && (!couponRule.planKey || couponRule.planKey === planKey)
      ? couponRule.discountInr
      : 0;

    // Pending pass-duration entitlement (prize add-on): minimum Rs49 actual
    // payment is a condition of the extra duration, referral tier cannot
    // take payable below Rs49 for these students.
    let hasPendingEntitlement = false;
    if (planKey === 'pass_pro_annual') {
      const { data: entRow } = await adminClient
        .from('pass_duration_entitlements')
        .select('id')
        .eq('user_id', user.id)
        .eq('status', 'pending')
        .limit(1)
        .maybeSingle();
      hasPendingEntitlement = Boolean(entRow);
    }

    let tierMinPayable = plan.minPayableInr;
    let tierMaxDiscount = plan.maxDiscountInr;
    let maxWalletRedeem = plan.maxDiscountInr;
    if (planKey === 'pass_pro_annual' && hasPendingEntitlement) {
      tierMinPayable = 49;
      tierMaxDiscount = Math.max(0, plan.amountInr - 49);
      maxWalletRedeem = Math.min(40, tierMaxDiscount);
    } else if (planKey === 'pass_pro_annual') {
      if (paidReferralCount >= 2) {
        tierMinPayable = 29;
        tierMaxDiscount = Math.max(0, plan.amountInr - 29);
        maxWalletRedeem = tierMaxDiscount;
      } else if (paidReferralCount === 1) {
        tierMinPayable = 39;
        tierMaxDiscount = Math.max(0, plan.amountInr - 39);
        maxWalletRedeem = tierMaxDiscount;
      } else {
        tierMinPayable = 49;
        tierMaxDiscount = Math.max(0, plan.amountInr - 49);
        maxWalletRedeem = Math.min(40, tierMaxDiscount);
      }
    }

    const couponApplied = Math.min(rawCouponDiscount, tierMaxDiscount);
    const remainingDiscountHeadroom = Math.max(0, tierMaxDiscount - couponApplied);
    const walletUsedInr = useWallet
      ? Number(Math.min(walletBalance, maxWalletRedeem, remainingDiscountHeadroom).toFixed(2))
      : 0;
    const autoCouponInr =
      planKey === 'pass_pro_annual'
        ? (useWallet
            ? Number(Math.max(0, tierMaxDiscount - couponApplied - walletUsedInr).toFixed(2))
            : ((paidReferralCount <= 0 || hasPendingEntitlement) && couponApplied === 0 ? Math.min(10, tierMaxDiscount) : 0))
        : 0;
    const totalDiscount = Math.min(tierMaxDiscount, couponApplied + autoCouponInr + walletUsedInr);
    const effectiveInr = Math.max(tierMinPayable, Number((plan.amountInr - totalDiscount).toFixed(2)));
    const amountPaise = Math.round(effectiveInr * 100);
    const receipt = `rprep_${user.id.replace(/-/g, '').slice(0, 12)}_${Date.now()}`;

    const basicAuth = btoa(`${RAZORPAY_KEY_ID}:${RAZORPAY_KEY_SECRET}`);
    const orderRes = await fetch('https://api.razorpay.com/v1/orders', {
      method: 'POST',
      headers: {
        Authorization: `Basic ${basicAuth}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        amount: amountPaise,
        currency: 'INR',
        receipt,
        notes: {
          user_id: user.id,
          user_email: user.email || '',
          plan_key: planKey,
          coupon_code: couponApplied > 0 ? rawCoupon : '',
          wallet_used_inr: walletUsedInr > 0 ? String(walletUsedInr) : '0',
        },
      }),
    });

    const orderData = await orderRes.json();
    if (!orderRes.ok || !orderData?.id) {
      console.error('Razorpay order creation failed', orderData?.error || orderRes.status);
      return new Response(
        JSON.stringify({ error: 'Online payment could not be started right now. Please try again in a few minutes or email support@railwayprep.com.' }),
        { status: 502, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    const noteParts = [];
    if (couponApplied > 0) noteParts.push(`Coupon: ${rawCoupon} (-₹${couponApplied})`);
    if (autoCouponInr > 0) noteParts.push(`Auto Offer (-₹${autoCouponInr})`);
    if (walletUsedInr > 0) noteParts.push(`Wallet: -₹${walletUsedInr}`);

    const { error: insertErr } = await adminClient.from('pass_pro_payments').insert({
      user_id: user.id,
      user_email: user.email || '',
      amount: effectiveInr,
      currency: 'INR',
      plan_key: planKey,
      wallet_used_inr: walletUsedInr,
      // Revenue ledger: list price + coupon actually applied (incl. the
      // automatic offer), so Paid can be reconciled later.
      list_price_inr: plan.amountInr,
      coupon_code: couponApplied > 0 ? rawCoupon : (autoCouponInr > 0 ? 'AUTO_OFFER' : null),
      coupon_discount_inr: Number((couponApplied + autoCouponInr).toFixed(2)),
      payment_method: 'razorpay',
      razorpay_order_id: orderData.id,
      // Order id already starts with `order_`; store it as-is (the old
      // `order_${id}` produced the confusing `order_order_…` in admin).
      utr_or_payment_id: orderData.id,
      notes: noteParts.length ? noteParts.join(' | ') : null,
      status: 'pending',
    });

    if (insertErr) {
      // Never open checkout without a pending row: verify-razorpay-payment
      // can only approve an existing pending row, so a silent insert
      // failure here means a paid student never gets activated.
      console.error('pass_pro_payments insert failed', insertErr);
      return new Response(
        JSON.stringify({ error: 'Could not record the payment order. Please try again in a minute.' }),
        { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // Duplicate-attempt guard: earlier still-pending order-only attempts for
    // the same plan are superseded by this fresh order, so admin never sees
    // a pile of abandoned checkouts. If an old checkout was somehow paid,
    // verify/webhook still activate from the expired row.
    await adminClient
      .from('pass_pro_payments')
      .update({ status: 'expired' })
      .eq('user_id', user.id)
      .eq('plan_key', planKey)
      .eq('status', 'pending')
      .like('utr_or_payment_id', 'order_%')
      .neq('razorpay_order_id', orderData.id);

    return new Response(
      JSON.stringify({
        order_id: orderData.id,
        amount: amountPaise,
        currency: 'INR',
        key_id: RAZORPAY_KEY_ID,
        description: plan.description,
        wallet_used_inr: walletUsedInr,
      }),
      { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  } catch (err) {
    console.error('create-razorpay-order failed', err);
    return new Response(
      JSON.stringify({ error: 'Online payment could not be started right now. Please try again in a few minutes or email support@railwayprep.com.' }),
      {
        status: 500,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      }
    );
  }
});
