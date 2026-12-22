/**
 * Income Proof & Users CRM Export Utilities (CSV for Google Sheets / Excel + A4 Printable ITR Statement PDF).
 */
import { MONETIZATION_CONFIG } from '../config/monetizationConfig.js';
import { classifyPayment, paymentReference } from './paymentState.js';

function escHtml(val = '') {
  return String(val ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function csvCell(val = '') {
  let s = String(val ?? '').replace(/\r?\n/g, ' ');
  // Neutralise spreadsheet formula injection from student-controlled
  // name/email cells (=, +, -, @ at the start execute in Excel/Sheets).
  if (/^[=+\-@\t\r]/.test(s)) s = `'${s}`;
  return `"${s.replace(/"/g, '""')}"`;
}

const SETTLED = ['approved', 'verified'];
const planLabel = (p) => (p.plan_key === 'maha_pack_vip'
  ? 'RailwayPrep Maha Pack VIP (547 Days · 18M Digital Access)'
  : 'RailwayPrep Pass Pro (547 Days · 18M Digital Access)');

export function formatIstDateTime(iso) {
  if (!iso) return '';
  try {
    return new Date(iso).toLocaleString('en-IN', {
      timeZone: 'Asia/Kolkata',
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  } catch {
    return String(iso);
  }
}

export function getReceiptCode(p) {
  const raw = String(p?.id || p?.utr_or_payment_id || 'VIP').replace(/[^a-zA-Z0-9]/g, '');
  return `RP-${raw.slice(0, 8).toUpperCase()}`;
}

function triggerCsvDownload(filename, headers, rows) {
  if (typeof document === 'undefined') return false;
  const csvBody = [
    headers.map(csvCell).join(','),
    ...rows.map((r) => r.map(csvCell).join(',')),
  ].join('\n');
  const blob = new Blob(['\uFEFF' + csvBody], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
  return true;
}

export function exportIncomeProofCsv(payments = [], profiles = []) {
  const nameById = new Map((profiles || []).map((u) => [String(u.id), u.full_name || '']));
  const { payments: payCfg } = MONETIZATION_CONFIG;
  const payeeLabel = 'Razorpay Payment Gateway (RailwayPrep PRO)';

  const headers = [
    'Receipt No',
    'Payment ID',
    'Date & Time (IST)',
    'Verified At (IST)',
    'Student Name',
    'Student Email',
    'Plan Description',
    'Gross Amount (INR)',
    'Currency',
    'Payment Method',
    'Payee Account',
    'Reference (Payment ID / Order ID)',
    'List Price (INR)',
    'Wallet Discount (INR)',
    'Coupon Code',
    'Coupon Discount (INR)',
    'Razorpay Fee (INR)',
    'GST on Fee (INR)',
    'Refund (INR)',
    'Net to Bank (INR)',
    'Settlement Date (IST)',
    'Verification Status',
  ];

  // Income proof = settled money only. Pending/incomplete/rejected rows
  // are not income and must not appear in this file.
  const rows = (payments || []).filter((p) => SETTLED.includes(p.status)).map((p) => [
    getReceiptCode(p),
    p.id || '',
    formatIstDateTime(p.created_at),
    formatIstDateTime(p.verified_at),
    nameById.get(String(p.user_id)) || String(p.user_email || '').split('@')[0],
    p.user_email || '',
    planLabel(p),
    Number(p.amount || 0),
    'INR',
    p.payment_method || 'razorpay',
    payeeLabel,
    `${paymentReference(p).label}: ${paymentReference(p).value}`,
    p.list_price_inr ?? '',
    Number(p.wallet_used_inr || 0),
    p.coupon_code || '',
    p.coupon_discount_inr ?? '',
    p.razorpay_fee_inr ?? '',
    p.razorpay_tax_inr ?? '',
    p.refund_amount_inr ?? '',
    (p.razorpay_fee_inr == null && p.razorpay_tax_inr == null && p.refund_amount_inr == null)
      ? ''
      : Number(p.amount || 0) - Number(p.razorpay_fee_inr || 0) - Number(p.razorpay_tax_inr || 0) - Number(p.refund_amount_inr || 0),
    formatIstDateTime(p.settled_at),
    classifyPayment(p).label.toUpperCase(),
  ]);

  const stamp = new Date().toISOString().slice(0, 10);
  return triggerCsvDownload(`RailwayPrep-Income-Proof-${stamp}.csv`, headers, rows);
}

export function exportUsersCrmCsv(profiles = []) {
  const headers = [
    'User ID',
    'Joined At (IST)',
    'Full Name',
    'Email',
    'Target Exam',
    'Plan Tier',
    'Is Pass Pro',
    'Pass Pro Expires (IST)',
    'Referral Code',
    'Referrals Count',
  ];

  const rows = (profiles || []).map((u) => [
    u.id || '',
    formatIstDateTime(u.created_at),
    u.full_name || '',
    u.email || '',
    u.target_exam || '',
    u.pass_pro_plan || 'free',
    u.is_pass_pro ? 'YES' : 'NO',
    formatIstDateTime(u.pass_pro_expires_at),
    u.referral_code || '',
    Number(u.referral_count || 0),
  ]);

  const stamp = new Date().toISOString().slice(0, 10);
  return triggerCsvDownload(`RailwayPrep-Users-CRM-${stamp}.csv`, headers, rows);
}

export function printIncomeProofStatementPdf({ payments = [], profiles = [] }) {
  if (typeof window === 'undefined') return false;
  const win = window.open('', '_blank', 'width=940,height=920');
  if (!win) return false;

  const { business } = MONETIZATION_CONFIG;
  const nameById = new Map((profiles || []).map((u) => [String(u.id), u.full_name || '']));
  const approved = (payments || []).filter((p) => SETTLED.includes(p.status));
  const pending = (payments || []).filter((p) => classifyPayment(p).actionable);
  const totalApprovedInr = approved.reduce((sum, p) => sum + Number(p.amount || 0), 0);
  const feeKnown = approved.filter((p) => p.razorpay_fee_inr != null || p.razorpay_tax_inr != null);
  const feeTaxInr = feeKnown.reduce((sum, p) => sum + Number(p.razorpay_fee_inr || 0) + Number(p.razorpay_tax_inr || 0), 0);
  const refundInr = approved.reduce((sum, p) => sum + Number(p.refund_amount_inr || 0), 0);

  const tableRowsHtml = approved
    .map(
      (p, idx) => `
      <tr>
        <td>${idx + 1}</td>
        <td class="mono">${escHtml(getReceiptCode(p))}</td>
        <td>${escHtml(formatIstDateTime(p.verified_at || p.created_at))}</td>
        <td>${escHtml(nameById.get(String(p.user_id)) || '-')} (${escHtml(p.user_email || '')})</td>
        <td class="mono">${escHtml(paymentReference(p).label + ': ' + paymentReference(p).value)}</td>
        <td>${escHtml(p.payment_method || 'razorpay')}</td>
        <td style="text-align:right;font-weight:800">&#8377;${escHtml(Number(p.amount || 0).toFixed(2))}</td>
        <td>${escHtml(classifyPayment(p).label.toUpperCase())}</td>
      </tr>`
    )
    .join('');

  const html = `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <title>RailwayPrep PRO — Source of Income &amp; Revenue Ledger Statement</title>
  <style>
    body { font-family: system-ui, -apple-system, sans-serif; margin: 0; padding: 24px; color: #0f172a; background: #fff; font-size: 12px; }
    .hdr { display: flex; justify-content: space-between; border-bottom: 2px solid #0f172a; padding-bottom: 12px; margin-bottom: 16px; }
    .kpis { display: grid; grid-template-columns: repeat(4, 1fr); gap: 10px; margin-bottom: 16px; }
    .kpi { border: 1px solid #cbd5e1; border-radius: 10px; padding: 10px 12px; background: #f8fafc; }
    .kpi .l { font-size: 10px; font-weight: 700; color: #475569; text-transform: uppercase; }
    .kpi .v { font-size: 18px; font-weight: 900; color: #0f172a; margin-top: 4px; }
    table { width: 100%; border-collapse: collapse; margin-top: 10px; font-size: 11px; }
    th, td { border: 1px solid #cbd5e1; padding: 6px 8px; text-align: left; }
    th { background: #0f172a; color: #fff; font-weight: 700; }
    .mono { font-family: ui-monospace, monospace; }
    .foot { margin-top: 16px; padding: 10px 12px; background: #f1f5f9; border-radius: 8px; font-size: 10px; color: #334155; }
    @media print { .no-print { display: none; } body { padding: 8px; } }
  </style>
</head>
<body>
  <div class="hdr">
    <div>
      <div style="font-size:20px;font-weight:900">${escHtml(business.brandName || 'RailwayPrep PRO')} &mdash; Digital Education Revenue Ledger</div>
      <div style="color:#475569;margin-top:4px">Source of Income Proof Statement &bull; Gateway: <b>Razorpay / Verified Online Settlements</b> (Beneficiary: RailwayPrep PRO)</div>
    </div>
    <div style="text-align:right;font-size:11px;color:#475569">
      <div>Generated: <b>${escHtml(formatIstDateTime(new Date().toISOString()))}</b></div>
      <div>Portal: <b>${escHtml(business.websiteUrl || 'https://railwayprep.com')}</b></div>
    </div>
  </div>
  <div class="kpis">
    <div class="kpi"><div class="l">Settled Approved Income</div><div class="v">&#8377;${totalApprovedInr.toFixed(2)}</div></div>
    <div class="kpi"><div class="l">Approved Transactions</div><div class="v">${approved.length} Txns</div></div>
    <div class="kpi"><div class="l">Razorpay Fee + GST (recorded)</div><div class="v">${feeKnown.length ? `&#8377;${feeTaxInr.toFixed(2)}` : 'Not recorded yet'}</div></div>
    <div class="kpi"><div class="l">Registered Students</div><div class="v">${(profiles || []).length} (Activation Pending: ${pending.length})</div></div>
  </div>
  <table>
    <thead>
      <tr>
        <th>#</th><th>Receipt</th><th>Date (IST)</th><th>Student</th><th>Payment ID / Reference</th><th>Method</th><th style="text-align:right">Amount</th><th>Status</th>
      </tr>
    </thead>
    <tbody>${tableRowsHtml || '<tr><td colspan="8" style="text-align:center">No transactions recorded yet.</td></tr>'}</tbody>
  </table>
  <div class="foot">
    <b>Declaration:</b> Revenue listed above represents online educational test-series &amp; digital study-note subscriptions sold on railwayprep.com in INR with verified Razorpay Payment IDs matching gateway settlements and bank credits.
  </div>
  <div class="no-print" style="margin-top:14px;text-align:center">
    <button onclick="window.print()" style="padding:10px 20px;background:#0f172a;color:#fff;border:none;border-radius:8px;font-weight:800;cursor:pointer">Print / Save Income Statement PDF</button>
  </div>
  <script>setTimeout(function(){ window.print(); }, 250);</script>
</body>
</html>`;
  win.document.open();
  win.document.write(html);
  win.document.close();
  return true;
}
