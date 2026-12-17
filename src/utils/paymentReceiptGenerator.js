/**
 * Client-side UPI Helpers & Official Pass Pro Payment Receipt / Slip Generator (PNG + A4 Print PDF).
 * Uses offline ISO/IEC 18004 QR renderer from qrCanvas.js (zero third-party API calls).
 */
import { drawQrCodeOnCanvas } from './qrCanvas.js';
import { MONETIZATION_CONFIG } from '../config/monetizationConfig.js';

export function generateOrderCode(user, fallbackSeed = '') {
  const raw = String(user?.id || user?.email || fallbackSeed || 'VIP99').replace(/[^a-zA-Z0-9]/g, '');
  const tail = raw.slice(0, 6).toUpperCase() || 'VIP99';
  return `RP${tail}`;
}

export function buildUpiPaymentUri({
  upiId,
  payeeName = 'RailwayPrep PRO',
  amount = 99,
  orderNote = 'RailwayPrepVIP',
  appScheme = 'upi', // 'upi' | 'gpay' | 'phonepe' | 'paytm'
}) {
  // Keep literal '@' in VPA per NPCI UPI deep-linking spec
  const cleanId = String(upiId || '').trim().replace(/[^a-zA-Z0-9._@-]/g, '');
  const cleanPn = encodeURIComponent(String(payeeName || 'RailwayPrep PRO').trim());
  const cleanAm = encodeURIComponent(String(Number(amount) || 99));
  const cleanTn = encodeURIComponent(String(orderNote || 'RailwayPrepVIP').trim());
  const query = `pa=${cleanId}&pn=${cleanPn}&am=${cleanAm}&cu=INR&tn=${cleanTn}`;

  if (appScheme === 'gpay') return `tez://upi/pay?${query}`;
  if (appScheme === 'phonepe') return `phonepe://pay?${query}`;
  if (appScheme === 'paytm') return `paytmmp://pay?${query}`;
  return `upi://pay?${query}`;
}

function esc(val = '') {
  return String(val ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function fmtDate(iso) {
  if (!iso) return 'N/A';
  try {
    return new Date(iso).toLocaleString('en-IN', {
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

function buildReceiptData({ payment, user, profile, planName, validityDays }) {
  const { payments, business } = MONETIZATION_CONFIG;
  const status = payment?.status === 'approved' || profile?.pass_pro_plan === 'paid'
    ? 'approved'
    : payment?.status === 'rejected'
    ? 'rejected'
    : 'pending';

  const utr = payment?.utr_or_payment_id || `PASSPRO-${generateOrderCode(user)}`;
  const issuedAt = payment?.verified_at || payment?.created_at || new Date().toISOString();
  const validUntil = profile?.pass_pro_expires_at
    ? new Date(profile.pass_pro_expires_at).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })
    : `${validityDays || payments.passProValidityDays || 547} Days from Approval`;
  const amountInr = Number(payment?.amount || payments.passProPrice || 99);
  const receiptNo = `RP-${String(payment?.id || utr).replace(/[^A-Za-z0-9]/g, '').slice(0, 8).toUpperCase()}`;
  const studentName =
    profile?.full_name || user?.user_metadata?.full_name || (user?.email ? user.email.split('@')[0] : 'Aspirant');
  const studentEmail = payment?.user_email || user?.email || 'aspirant@railwayprep.com';

  return {
    status,
    receiptNo,
    utr,
    amountInr,
    issuedAtFormatted: fmtDate(issuedAt),
    validUntil,
    studentName,
    studentEmail,
    planName: planName || `RailwayPrep Pass Pro (${validityDays || payments.passProValidityDays || 547} Days VIP)`,
    paymentChannel: String(payment?.payment_method || '').toLowerCase() === 'razorpay'
      ? 'Razorpay Checkout (UPI / Cards / NetBanking)'
      : 'Razorpay / Verified Online Checkout',
    brandName: business.brandName || 'RailwayPrep PRO',
    websiteUrl: business.websiteUrl || 'https://railwayprep.com',
    verifyUrl: `https://railwayprep.com/pricing?receipt=${encodeURIComponent(receiptNo)}`,
  };
}

function drawRoundedRect(ctx, x, y, w, h, r, fill, stroke) {
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
  if (fill) {
    ctx.fillStyle = fill;
    ctx.fill();
  }
  if (stroke) {
    ctx.strokeStyle = stroke;
    ctx.lineWidth = 2;
    ctx.stroke();
  }
  ctx.restore();
}

export function downloadPaymentReceiptPng(opts) {
  if (typeof document === 'undefined') return false;
  const d = buildReceiptData(opts);

  const W = 1000;
  const H = 1240;
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');
  if (!ctx) return false;

  // Background
  const grad = ctx.createLinearGradient(0, 0, W, H);
  grad.addColorStop(0, '#070B18');
  grad.addColorStop(0.5, '#0B1328');
  grad.addColorStop(1, '#050811');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, W, H);

  drawRoundedRect(ctx, 36, 36, W - 72, H - 72, 32, 'rgba(15, 23, 42, 0.85)', 'rgba(245, 158, 11, 0.35)');

  // Top Header
  ctx.fillStyle = '#FFFFFF';
  ctx.font = 'bold 40px system-ui, -apple-system, sans-serif';
  ctx.fillText(d.brandName, 76, 112);

  ctx.fillStyle = '#2DD4BF';
  ctx.font = 'bold 20px system-ui, -apple-system, sans-serif';
  ctx.fillText('OFFICIAL DIGITAL PAYMENT RECEIPT & PASS CERTIFICATE', 76, 148);

  // Status Badge
  const isApproved = d.status === 'approved';
  const badgeBg = isApproved ? 'rgba(16, 185, 129, 0.18)' : 'rgba(245, 158, 11, 0.18)';
  const badgeBorder = isApproved ? '#10B981' : '#F59E0B';
  const badgeColor = isApproved ? '#34D399' : '#FBBF24';
  const badgeText = isApproved ? '✓ PAID & VERIFIED VIP' : '⏳ PENDING VERIFICATION';
  drawRoundedRect(ctx, W - 380, 78, 304, 58, 16, badgeBg, badgeBorder);
  ctx.fillStyle = badgeColor;
  ctx.font = 'bold 20px system-ui, sans-serif';
  ctx.fillText(badgeText, W - 356, 114);

  // Amount Hero Box
  drawRoundedRect(ctx, 76, 190, W - 152, 160, 24, 'rgba(2, 6, 23, 0.72)', 'rgba(51, 65, 85, 0.8)');
  ctx.fillStyle = '#94A3B8';
  ctx.font = 'bold 20px system-ui, sans-serif';
  ctx.fillText('TOTAL AMOUNT PAID (INR)', 110, 238);

  ctx.fillStyle = '#FBBF24';
  ctx.font = 'bold 64px system-ui, sans-serif';
  ctx.fillText(`₹${d.amountInr}.00`, 110, 314);

  ctx.fillStyle = '#E2E8F0';
  ctx.font = 'bold 22px system-ui, sans-serif';
  ctx.fillText(d.planName, 360, 272);
  ctx.fillStyle = '#34D399';
  ctx.font = '19px system-ui, sans-serif';
  ctx.fillText(`Valid Until: ${d.validUntil}`, 360, 308);

  // Key-Value Details Card
  drawRoundedRect(ctx, 76, 382, W - 152, 510, 24, 'rgba(15, 23, 42, 0.92)', 'rgba(51, 65, 85, 0.7)');
  const rows = [
    ['Receipt Number', d.receiptNo],
    ['Payment / Reference ID', d.utr],
    ['Payment Channel', d.paymentChannel],
    ['Student Name', d.studentName],
    ['Registered Email', d.studentEmail],
    ['Date & Time (IST)', d.issuedAtFormatted],
    ['Billing Status', isApproved ? 'Settled — Full VIP Access Enabled' : 'Submitted — Under Admin Verification (5-15m)'],
  ];

  rows.forEach(([label, val], idx) => {
    const y = 442 + idx * 66;
    if (idx > 0) {
      ctx.strokeStyle = 'rgba(51, 65, 85, 0.55)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(106, y - 34);
      ctx.lineTo(W - 106, y - 34);
      ctx.stroke();
    }
    ctx.fillStyle = '#94A3B8';
    ctx.font = 'bold 20px system-ui, sans-serif';
    ctx.fillText(label, 110, y);

    ctx.fillStyle = idx === 1 ? '#FBBF24' : '#FFFFFF';
    ctx.font = idx <= 2 ? 'bold 21px monospace' : 'bold 21px system-ui, sans-serif';
    ctx.fillText(String(val).slice(0, 44), 410, y);
  });

  // Footer with Offline Verification QR
  drawRoundedRect(ctx, 76, 924, W - 152, 236, 24, 'rgba(2, 6, 23, 0.85)', 'rgba(45, 212, 191, 0.35)');
  drawQrCodeOnCanvas(ctx, d.verifyUrl, 108, 954, 176, '#0F172A', '#FFFFFF');

  ctx.fillStyle = '#FFFFFF';
  ctx.font = 'bold 26px system-ui, sans-serif';
  ctx.fillText('100% Digital Service • Zero Auto-Renewal', 316, 998);

  ctx.fillStyle = '#CBD5E1';
  ctx.font = '19px system-ui, sans-serif';
  ctx.fillText('Includes All 3,680+ Mock Tests, 26 NCERT SVG Labs & PDF Exports.', 316, 1038);
  ctx.fillText(`Support: support@railwayprep.com  |  Portal: ${d.websiteUrl}`, 316, 1076);

  ctx.fillStyle = '#5EEAD4';
  ctx.font = 'bold 19px monospace';
  ctx.fillText(`Verify Ref: ${d.receiptNo}  •  Verified Online Receipt`, 316, 1122);

  const link = document.createElement('a');
  link.download = `${d.receiptNo}-RailwayPrep-Receipt.png`;
  link.href = canvas.toDataURL('image/png');
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  return true;
}

export function printPaymentReceiptPdf(opts) {
  if (typeof window === 'undefined') return false;
  const d = buildReceiptData(opts);
  const win = window.open('', '_blank', 'width=860,height=920');
  if (!win) return false;

  const isApproved = d.status === 'approved';
  const html = `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <title>${esc(d.receiptNo)} — RailwayPrep PRO Payment Receipt</title>
  <style>
    body { font-family: system-ui, -apple-system, sans-serif; margin: 0; padding: 28px; color: #0f172a; background: #fff; }
    .card { max-width: 720px; margin: 0 auto; border: 2px solid #cbd5e1; border-radius: 16px; padding: 28px; }
    .hdr { display: flex; justify-content: space-between; align-items: flex-start; border-bottom: 2px solid #e2e8f0; padding-bottom: 16px; margin-bottom: 20px; }
    .brand { font-size: 22px; font-weight: 900; color: #0f172a; }
    .sub { font-size: 11px; font-weight: 700; color: #0d9488; margin-top: 4px; text-transform: uppercase; letter-spacing: .04em; }
    .badge { padding: 6px 12px; border-radius: 999px; font-size: 12px; font-weight: 800; background: ${isApproved ? '#dcfce7' : '#fef3c7'}; color: ${isApproved ? '#166534' : '#92400e'}; border: 1px solid ${isApproved ? '#86efac' : '#fcd34d'}; }
    .hero { background: #f8fafc; border: 1px solid #cbd5e1; border-radius: 12px; padding: 16px 20px; display: flex; justify-content: space-between; align-items: center; margin-bottom: 20px; }
    .amt { font-size: 32px; font-weight: 900; color: #b45309; }
    table { width: 100%; border-collapse: collapse; font-size: 13px; margin-bottom: 20px; }
    td { padding: 10px 8px; border-bottom: 1px solid #e2e8f0; }
    td:first-child { color: #475569; font-weight: 600; width: 42%; }
    td:last-child { font-weight: 700; color: #0f172a; }
    .mono { font-family: ui-monospace, monospace; }
    .foot { font-size: 11px; color: #475569; background: #f1f5f9; padding: 12px 14px; border-radius: 10px; line-height: 1.5; }
    @media print { .no-print { display: none; } body { padding: 0; } .card { border: 1px solid #94a3b8; } }
  </style>
</head>
<body>
  <div class="card">
    <div class="hdr">
      <div>
        <div class="brand">${esc(d.brandName)}</div>
        <div class="sub">Official Digital Payment Receipt &amp; Pass Certificate</div>
      </div>
      <div class="badge">${isApproved ? 'PAID &amp; VERIFIED VIP' : 'PENDING VERIFICATION'}</div>
    </div>
    <div class="hero">
      <div>
        <div style="font-size:11px;font-weight:700;color:#64748b">TOTAL PAID AMOUNT</div>
        <div class="amt">&#8377;${esc(d.amountInr)}.00 INR</div>
      </div>
      <div style="text-align:right">
        <div style="font-size:13px;font-weight:800">${esc(d.planName)}</div>
        <div style="font-size:12px;color:#047857;font-weight:700;margin-top:4px">Valid Until: ${esc(d.validUntil)}</div>
      </div>
    </div>
    <table>
      <tr><td>Receipt Number</td><td class="mono">${esc(d.receiptNo)}</td></tr>
      <tr><td>Payment / Reference ID</td><td class="mono">${esc(d.utr)}</td></tr>
      <tr><td>Payment Method</td><td>${esc(d.paymentChannel)}</td></tr>
      <tr><td>Aspirant Name</td><td>${esc(d.studentName)}</td></tr>
      <tr><td>Account Email</td><td>${esc(d.studentEmail)}</td></tr>
      <tr><td>Date &amp; Time (IST)</td><td>${esc(d.issuedAtFormatted)}</td></tr>
      <tr><td>Status</td><td>${isApproved ? 'Active &mdash; 100% Ad-Free VIP Pass Pro Unlocked' : 'Received &mdash; Under Admin Verification (5-15 mins)'}</td></tr>
    </table>
    <div class="foot">
      <strong>Digital Delivery Declaration:</strong> All RailwayPrep PRO test series, interactive NCERT Science labs, and A4 bilingual solved PDFs are delivered digitally on your registered portal account. Zero auto-renewal charges. Support: support@railwayprep.com | ${esc(d.websiteUrl)}
    </div>
    <div class="no-print" style="margin-top:16px;text-align:center">
      <button onclick="window.print()" style="padding:10px 20px;background:#0f172a;color:#fff;border:none;border-radius:8px;font-weight:800;cursor:pointer">Print / Save as PDF</button>
    </div>
  </div>
  <script>setTimeout(function(){ window.print(); }, 250);</script>
</body>
</html>`;
  win.document.open();
  win.document.write(html);
  win.document.close();
  return true;
}
