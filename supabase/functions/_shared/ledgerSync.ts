import type { SupabaseClient } from 'https://esm.sh/@supabase/supabase-js@2';

export function toIstString(iso?: string | null): string {
  if (!iso) return '';
  try {
    return new Date(iso).toLocaleString('sv-SE', { timeZone: 'Asia/Kolkata' });
  } catch {
    return String(iso);
  }
}

export function toMonthYm(iso?: string | null): string {
  const ist = toIstString(iso || new Date().toISOString());
  return ist.slice(0, 7);
}

export function buildReceiptNo(payment: Record<string, unknown>): string {
  const seed = String(payment.id || payment.utr_or_payment_id || 'VIP').replace(/[^a-zA-Z0-9]/g, '');
  return `RP-${seed.slice(0, 8).toUpperCase()}`;
}

export function resolvePlanDisplayName(p: Record<string, unknown>): string {
  const notes = String(p.notes || '').toUpperCase();
  const amt = Number(p.amount || 99);
  if (notes.includes('MAHA') || amt >= 120) return 'Railway Maha Pack VIP (547 Days)';
  if (notes.includes('15D') || notes.includes('EXPRESS') || (amt > 0 && amt <= 25)) {
    return 'Exam Express / CBAT Pass (15 Days)';
  }
  return 'RailwayPrep Pass Pro (547 Days · 18M)';
}

export function enrichPayment(p: Record<string, unknown>, profileName?: string) {
  return {
    ...p,
    receipt_no: buildReceiptNo(p),
    student_name: profileName || String(p.user_email || '').split('@')[0] || 'Aspirant',
    plan_name: resolvePlanDisplayName(p),
    payee_account: String(p.payment_method || '').toLowerCase() === 'razorpay' ? 'Razorpay Online Checkout' : 'RailwayPrep PRO',
    created_at_ist: toIstString(p.created_at as string | null),
    verified_at_ist: toIstString(p.verified_at as string | null),
    month_ym: toMonthYm((p.verified_at || p.created_at) as string | null),
  };
}

export function enrichProfile(u: Record<string, unknown>) {
  return {
    ...u,
    created_at_ist: toIstString(u.created_at as string | null),
    expires_at_ist: toIstString(u.pass_pro_expires_at as string | null),
  };
}

export interface SheetsSyncConfig {
  webhookUrl: string;
  webhookSecret?: string;
}

export async function postToGoogleSheetsWebhook(
  cfg: SheetsSyncConfig,
  payload: Record<string, unknown>
) {
  if (!cfg.webhookUrl) {
    return {
      ok: true,
      configured: false,
      setup_needed: 'GSHEETS_WEBHOOK_URL',
      message: 'Supabase DB saved; configure GSHEETS_WEBHOOK_URL secret to enable 24x7 Google Sheet push.',
    };
  }

  const gsRes = await fetch(cfg.webhookUrl, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      ...payload,
      secret: cfg.webhookSecret || undefined,
    }),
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
    return { ok: false, configured: true, stage: 'apps_script', http_status: gsRes.status, error: hint };
  }

  return {
    ok: gsRes.ok && gsJson.ok !== false,
    configured: true,
    http_status: gsRes.status,
    error: gsJson.ok === false ? String(gsJson.error || 'Apps Script error') : undefined,
    sheet_response: gsJson,
  };
}

export async function syncFullLedgerToGoogleSheets(
  adminClient: SupabaseClient,
  cfg: SheetsSyncConfig
) {
  const [{ data: allProfiles, error: profErr }, { data: allPayments, error: payErr }] = await Promise.all([
    adminClient.from('profiles').select('*').order('created_at', { ascending: false }).limit(5000),
    adminClient.from('pass_pro_payments').select('*').order('created_at', { ascending: false }).limit(5000),
  ]);

  if (profErr) return { ok: false, stage: 'db_profiles', error: profErr.message };
  if (payErr) return { ok: false, stage: 'db_payments', error: payErr.message };

  const nameMap = new Map<string, string>();
  for (const u of allProfiles || []) {
    nameMap.set(String(u.id), String(u.full_name || ''));
  }

  return postToGoogleSheetsWebhook(cfg, {
    action: 'full_sync',
    payments: (allPayments || []).map((p) => enrichPayment(p, nameMap.get(String(p.user_id)))),
    profiles: (allProfiles || []).map((u) => enrichProfile(u)),
  });
}

export async function syncSinglePaymentToGoogleSheets(
  adminClient: SupabaseClient,
  cfg: SheetsSyncConfig,
  paymentId: string,
  options: { sendReceiptEmail?: boolean } = {}
) {
  const { data: pRow, error: pErr } = await adminClient
    .from('pass_pro_payments')
    .select('*')
    .eq('id', paymentId)
    .single();
  if (pErr || !pRow) return { ok: false, stage: 'db_payment', error: 'Payment not found' };

  const { data: uRow } = await adminClient.from('profiles').select('*').eq('id', pRow.user_id).single();
  return postToGoogleSheetsWebhook(cfg, {
    action: 'sync_payment',
    send_receipt_email: Boolean(options.sendReceiptEmail),
    payment: enrichPayment(pRow, uRow?.full_name),
    profile: uRow ? enrichProfile(uRow) : undefined,
  });
}

export async function syncSingleProfileToGoogleSheets(
  adminClient: SupabaseClient,
  cfg: SheetsSyncConfig,
  userId: string
) {
  const { data: uRow, error: uErr } = await adminClient
    .from('profiles')
    .select('*')
    .eq('id', userId)
    .single();
  if (uErr || !uRow) return { ok: false, stage: 'db_profile', error: 'Profile not found' };

  return postToGoogleSheetsWebhook(cfg, {
    action: 'sync_profile',
    profile: enrichProfile(uRow),
  });
}
