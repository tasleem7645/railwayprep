// Supabase Edge Function: Create authoritative Razorpay Order server-side
// Deploy: supabase functions deploy create-razorpay-order
// Required Secrets: RAZORPAY_KEY_ID, RAZORPAY_KEY_SECRET, SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY, SUPABASE_ANON_KEY

import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
};

const PLAN_CATALOG: Record<string, { amountInr: number; maxDiscountInr: number; minPayableInr: number; description: string }> = {
  pass_pro_annual: {
    amountInr: 49,
    maxDiscountInr: 20,
    minPayableInr: 29,
    description: 'RailwayPrep Pass Pro (1 Year Unlimited Access)',
  },
  maha_pack_vip: {
    amountInr: 149,
    maxDiscountInr: 50,
    minPayableInr: 99,
    description: 'Railway Maha Pack VIP (1 Year + CBAT + AI Tutor + Crash PDFs)',
  },
  cbat_express_15d: {
    amountInr: 19,
    maxDiscountInr: 0,
    minPayableInr: 19,
    description: 'Exam Express & CBAT Micro-Pass (15 Days)',
  },
};

const COUPON_DISCOUNTS_INR: Record<string, number> = {
  RAIL10: 10,
  ALP20: 10,
  EXAM10: 10,
  PARA10: 10,
  GIFT10: 10,
  MAHA20: 20,
};

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  try {
    const RAZORPAY_KEY_ID = Deno.env.get('RAZORPAY_KEY_ID') || '';
    const RAZORPAY_KEY_SECRET = Deno.env.get('RAZORPAY_KEY_SECRET') || '';
    const SUPABASE_URL = Deno.env.get('SUPABASE_URL') || '';
    const SUPABASE_ANON_KEY = Deno.env.get('SUPABASE_ANON_KEY') || '';
    const SUPABASE_SERVICE_ROLE_KEY = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') || '';

    if (!RAZORPAY_KEY_ID || !RAZORPAY_KEY_SECRET || !SUPABASE_URL || !SUPABASE_SERVICE_ROLE_KEY) {
      return new Response(
        JSON.stringify({ error: 'Payment gateway server secrets are not configured yet.' }),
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
    const planKey = typeof body.planKey === 'string' && PLAN_CATALOG[body.planKey]
      ? body.planKey
      : 'pass_pro_annual';
    const rawCoupon = typeof body.couponCode === 'string' ? body.couponCode.trim().toUpperCase() : '';
    const useWallet = Boolean(body.useWallet);

    const plan = PLAN_CATALOG[planKey];
    const adminClient = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY);

    let walletBalance = 0;
    if (useWallet && plan.maxDiscountInr > 0) {
      const { data: profRow } = await adminClient
        .from('profiles')
        .select('wallet_balance_inr')
        .eq('id', user.id)
        .maybeSingle();
      walletBalance = Math.max(0, Number(profRow?.wallet_balance_inr || 0));
    }

    const rawCouponDiscount = plan.maxDiscountInr > 0 ? (COUPON_DISCOUNTS_INR[rawCoupon] || 0) : 0;
    const couponApplied = Math.min(rawCouponDiscount, plan.maxDiscountInr);
    const remainingDiscountHeadroom = Math.max(0, plan.maxDiscountInr - couponApplied);
    const walletUsedInr = useWallet
      ? Number(Math.min(walletBalance, remainingDiscountHeadroom).toFixed(2))
      : 0;
    const totalDiscount = Math.min(plan.maxDiscountInr, couponApplied + walletUsedInr);
    const effectiveInr = Math.max(plan.minPayableInr, Number((plan.amountInr - totalDiscount).toFixed(2)));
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
      return new Response(
        JSON.stringify({ error: orderData?.error?.description || 'Failed to create Razorpay order' }),
        { status: 502, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    const noteParts = [];
    if (couponApplied > 0) noteParts.push(`Coupon: ${rawCoupon} (-₹${couponApplied})`);
    if (walletUsedInr > 0) noteParts.push(`Wallet: -₹${walletUsedInr}`);

    await adminClient.from('pass_pro_payments').insert({
      user_id: user.id,
      user_email: user.email || '',
      amount: effectiveInr,
      currency: 'INR',
      plan_key: planKey,
      wallet_used_inr: walletUsedInr,
      payment_method: 'razorpay',
      razorpay_order_id: orderData.id,
      utr_or_payment_id: `order_${orderData.id}`,
      notes: noteParts.length ? noteParts.join(' | ') : null,
      status: 'pending',
    });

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
    return new Response(JSON.stringify({ error: String(err) }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }
});
