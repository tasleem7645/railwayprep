// Supabase Edge Function: Real-Time & Full-Backfill Sync to Google Sheets Income Proof & Users Ledger
// Deploy: supabase functions deploy sheets-sync --no-verify-jwt
// Required Secret: GSHEETS_WEBHOOK_URL (from Apps Script Web App)
// Optional Secret: GSHEETS_WEBHOOK_SECRET, ADMIN_EMAIL (default mdtasleem7645@gmail.com)

import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';
import {
  syncFullLedgerToGoogleSheets,
  syncSinglePaymentToGoogleSheets,
  syncSingleProfileToGoogleSheets,
} from '../_shared/ledgerSync.ts';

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

    const sheetsCfg = { webhookUrl: GSHEETS_WEBHOOK_URL, webhookSecret: GSHEETS_WEBHOOK_SECRET };

    if (mode === 'full_sync') {
      if (!isAdminCaller) {
        return jsonRes({ ok: false, stage: 'authz', error: 'Admin permission required for full_sync' }, 403);
      }
      const result = await syncFullLedgerToGoogleSheets(adminClient, sheetsCfg);
      return jsonRes(result, result.stage?.startsWith('db_') ? 500 : 200);
    }

    if (mode === 'payment' || mode === 'webhook_payment') {
      const paymentId = String(body.payment_id || body.record?.id || '').trim();
      if (!paymentId) return jsonRes({ ok: false, stage: 'input', error: 'Missing payment_id' }, 400);

      const { data: pRow, error: pErr } = await adminClient
        .from('pass_pro_payments')
        .select('user_id')
        .eq('id', paymentId)
        .single();
      if (pErr || !pRow) return jsonRes({ ok: false, stage: 'db_payment', error: 'Payment not found' }, 404);
      if (!isAdminCaller && String(pRow.user_id) !== callerId) {
        return jsonRes({ ok: false, stage: 'authz', error: 'Forbidden' }, 403);
      }

      const result = await syncSinglePaymentToGoogleSheets(adminClient, sheetsCfg, paymentId, {
        sendReceiptEmail: isAdminCaller && body.send_receipt_email === true,
      });
      return jsonRes(result, result.stage?.startsWith('db_') ? 500 : 200);
    }

    if (mode === 'profile' || mode === 'webhook_profile') {
      const targetUserId = String(body.user_id || body.record?.id || callerId || '').trim();
      if (!targetUserId) return jsonRes({ ok: false, stage: 'input', error: 'Missing user_id' }, 400);
      if (!isAdminCaller && targetUserId !== callerId) {
        return jsonRes({ ok: false, stage: 'authz', error: 'Forbidden' }, 403);
      }

      const result = await syncSingleProfileToGoogleSheets(adminClient, sheetsCfg, targetUserId);
      return jsonRes(result, result.stage === 'db_profile' ? 404 : 200);
    }

    return jsonRes({ ok: false, stage: 'input', error: `Unsupported mode: ${mode || 'empty'}` }, 400);
  } catch (err) {
    return jsonRes({ ok: false, stage: 'runtime', error: String((err as Error)?.message || err) }, 500);
  }
});
