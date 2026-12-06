// Supabase Edge Function: Real-Time & Full-Backfill Sync to Google Sheets Income Proof & Users Ledger
// Deploy: supabase functions deploy sheets-sync --no-verify-jwt
// Required Secret: GSHEETS_WEBHOOK_URL (from Apps Script Web App)
// Optional Secret: GSHEETS_WEBHOOK_SECRET, ADMIN_EMAIL (default mdtasleem7645@gmail.com)

import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type, x-sheets-secret',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
};

function jsonRes(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, 'Content-Type': 'application/json' },
  });
}

function toIstString(iso?: string | null): string {
  if (!iso) return '';
  try {
    return new Date(iso).toLocaleString('sv-SE', { timeZone: 'Asia/Kolkata' });
  } catch {
    return String(iso);
  }
}

function toMonthYm(iso?: string | null): string {
  const ist = toIstString(iso || new Date().toISOString());
  return ist.slice(0, 7);
}

function buildReceiptNo(payment: Record<string, unknown>): string {
  const seed = String(payment.id || payment.utr_or_payment_id || 'VIP').replace(/[^a-zA-Z0-9]/g, '');
  return `RP-${seed.slice(0, 8).toUpperCase()}`;
}

function enrichPayment(p: Record<string, unknown>, profileName?: string) {
  return {
    ...p,
    receipt_no: buildReceiptNo(p),
    student_name: profileName || String(p.user_email || '').split('@')[0] || 'Aspirant',
    plan_name: 'RailwayPrep Pass Pro (365 Days)',
    payee_account: 'railwayprep@pz (MD)',
    created_at_ist: toIstString(p.created_at as string | null),
    verified_at_ist: toIstString(p.verified_at as string | null),
    month_ym: toMonthYm((p.verified_at || p.created_at) as string | null),
  };
}

function enrichProfile(u: Record<string, unknown>) {
  return {
    ...u,
    created_at_ist: toIstString(u.created_at as string | null),
    expires_at_ist: toIstString(u.pass_pro_expires_at as string | null),
  };
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  try {
    const SUPABASE_URL = Deno.env.get('SUPABASE_URL') || '';
    const SUPABASE_SERVICE_ROLE_KEY = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') || '';
    const GSHEETS_WEBHOOK_URL = (Deno.env.get('GSHEETS_WEBHOOK_URL') || '').trim();
    const GSHEETS_WEBHOOK_SECRET = (Deno.env.get('GSHEETS_WEBHOOK_SECRET') || '').trim();
    const ADMIN_EMAIL = (Deno.env.get('ADMIN_EMAIL') || 'mdtasleem7645@gmail.com').toLowerCase();

    if (!SUPABASE_URL || !SUPABASE_SERVICE_ROLE_KEY) {
      return jsonRes({ ok: false, stage: 'env', error: 'Missing Supabase server credentials' }, 500);
    }

    const adminClient = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY);
    const body = await req.json().catch(() => ({}));
    const headerSecret = (req.headers.get('x-sheets-secret') || '').trim();
    const hasSecretBypass = Boolean(GSHEETS_WEBHOOK_SECRET && headerSecret === GSHEETS_WEBHOOK_SECRET);

    let callerEmail = '';
    let callerId = '';
    if (!hasSecretBypass) {
      const authHeader = req.headers.get('Authorization') || req.headers.get('authorization') || '';
      const token = authHeader.replace(/^Bearer\s+/i, '').trim();
      if (!token) {
        return jsonRes({ ok: false, stage: 'auth', error: 'Missing Authorization Bearer token' }, 401);
      }
      const { data: authData, error: authErr } = await adminClient.auth.getUser(token);
      if (authErr || !authData?.user) {
        return jsonRes(
          { ok: false, stage: 'auth', error: `Session verify failed: ${authErr?.message || 'Invalid session'}` },
          401
        );
      }
      callerId = authData.user.id;
      callerEmail = String(authData.user.email || '').toLowerCase();
    }

    const isAdminCaller = hasSecretBypass || callerEmail === ADMIN_EMAIL;
    const mode = String(
      body.mode ||
        (body.table === 'pass_pro_payments'
          ? 'webhook_payment'
          : body.table === 'profiles'
          ? 'webhook_profile'
          : '')
    );

    // Admin snapshot allows Dashboard Admin tab to reliably hydrate Users CRM & Payments even if client RLS blocks profiles
    if (mode === 'admin_snapshot') {
      if (!isAdminCaller) {
        return jsonRes({ ok: false, stage: 'authz', error: 'Admin permission required' }, 403);
      }
      const [{ data: allProfiles, error: profErr }, { data: allPayments, error: payErr }] = await Promise.all([
        adminClient.from('profiles').select('*').order('created_at', { ascending: false }).limit(500),
        adminClient.from('pass_pro_payments').select('*').order('created_at', { ascending: false }).limit(500),
      ]);
      if (profErr) return jsonRes({ ok: false, stage: 'db_profiles', error: profErr.message }, 500);
      if (payErr) return jsonRes({ ok: false, stage: 'db_payments', error: payErr.message }, 500);
      return jsonRes({ ok: true, profiles: allProfiles || [], payments: allPayments || [] });
    }

    if (!GSHEETS_WEBHOOK_URL) {
      return jsonRes({
        ok: true,
        configured: false,
        setup_needed: 'GSHEETS_WEBHOOK_URL',
        message: 'Supabase DB saved; configure GSHEETS_WEBHOOK_URL secret to enable 24x7 Google Sheet push.',
      });
    }

    let outboundPayload: Record<string, unknown> | null = null;

    if (mode === 'full_sync') {
      if (!isAdminCaller) {
        return jsonRes({ ok: false, stage: 'authz', error: 'Admin permission required for full_sync' }, 403);
      }
      const [{ data: allProfiles, error: profErr }, { data: allPayments, error: payErr }] = await Promise.all([
        adminClient.from('profiles').select('*').order('created_at', { ascending: false }).limit(5000),
        adminClient.from('pass_pro_payments').select('*').order('created_at', { ascending: false }).limit(5000),
      ]);
      if (profErr) return jsonRes({ ok: false, stage: 'db_profiles', error: profErr.message }, 500);
      if (payErr) return jsonRes({ ok: false, stage: 'db_payments', error: payErr.message }, 500);

      const nameMap = new Map<string, string>();
      for (const u of allProfiles || []) {
        nameMap.set(String(u.id), String(u.full_name || ''));
      }

      outboundPayload = {
        secret: GSHEETS_WEBHOOK_SECRET || undefined,
        action: 'full_sync',
        payments: (allPayments || []).map((p) => enrichPayment(p, nameMap.get(String(p.user_id)))),
        profiles: (allProfiles || []).map((u) => enrichProfile(u)),
      };
    } else if (mode === 'payment' || mode === 'webhook_payment') {
      const paymentId = String(body.payment_id || body.record?.id || '').trim();
      if (!paymentId) return jsonRes({ ok: false, stage: 'input', error: 'Missing payment_id' }, 400);

      const { data: pRow, error: pErr } = await adminClient
        .from('pass_pro_payments')
        .select('*')
        .eq('id', paymentId)
        .single();
      if (pErr || !pRow) return jsonRes({ ok: false, stage: 'db_payment', error: 'Payment not found' }, 404);
      if (!isAdminCaller && String(pRow.user_id) !== callerId) {
        return jsonRes({ ok: false, stage: 'authz', error: 'Forbidden' }, 403);
      }

      const { data: uRow } = await adminClient.from('profiles').select('*').eq('id', pRow.user_id).single();
      outboundPayload = {
        secret: GSHEETS_WEBHOOK_SECRET || undefined,
        action: 'sync_payment',
        payment: enrichPayment(pRow, uRow?.full_name),
        profile: uRow ? enrichProfile(uRow) : undefined,
      };
    } else if (mode === 'profile' || mode === 'webhook_profile') {
      const targetUserId = String(body.user_id || body.record?.id || callerId || '').trim();
      if (!targetUserId) return jsonRes({ ok: false, stage: 'input', error: 'Missing user_id' }, 400);
      if (!isAdminCaller && targetUserId !== callerId) {
        return jsonRes({ ok: false, stage: 'authz', error: 'Forbidden' }, 403);
      }

      const { data: uRow, error: uErr } = await adminClient
        .from('profiles')
        .select('*')
        .eq('id', targetUserId)
        .single();
      if (uErr || !uRow) return jsonRes({ ok: false, stage: 'db_profile', error: 'Profile not found' }, 404);

      outboundPayload = {
        secret: GSHEETS_WEBHOOK_SECRET || undefined,
        action: 'sync_profile',
        profile: enrichProfile(uRow),
      };
    } else {
      return jsonRes({ ok: false, stage: 'input', error: `Unsupported mode: ${mode || 'empty'}` }, 400);
    }

    const gsRes = await fetch(GSHEETS_WEBHOOK_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(outboundPayload),
    });
    const gsText = await gsRes.text();
    let gsJson: Record<string, unknown> = {};
    let parsedJson = false;
    try {
      gsJson = JSON.parse(gsText);
      parsedJson = true;
    } catch {
      gsJson = { raw: gsText.slice(0, 220) };
    }

    if (!parsedJson && /<html|<!doctype/i.test(gsText)) {
      const hint = gsText.includes('accounts.google') || gsText.includes('ServiceLogin')
        ? 'Google Apps Script requires "Who has access = Anyone" (currently redirecting to Google Login).'
        : gsRes.status === 404
        ? 'GSHEETS_WEBHOOK_URL returned 404 (check the copied /exec URL in Supabase Secrets).'
        : `Google Apps Script returned HTML (HTTP ${gsRes.status}). Check Deployment URL & Anyone access.`;
      return jsonRes({ ok: false, configured: true, stage: 'apps_script', http_status: gsRes.status, error: hint }, 200);
    }

    return jsonRes({
      ok: gsRes.ok && gsJson.ok !== false,
      configured: true,
      http_status: gsRes.status,
      error: gsJson.ok === false ? String(gsJson.error || 'Apps Script error') : undefined,
      sheet_response: gsJson,
    });
  } catch (err) {
    return jsonRes({ ok: false, stage: 'runtime', error: String((err as Error)?.message || err) }, 500);
  }
});
