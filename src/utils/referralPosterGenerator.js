/**
 * Offline Canvas PNG Poster Generator for WhatsApp, Telegram & YouTube promotion.
 * Draws a high-contrast 1080x1080 RailwayPrep PRO New Year Offer poster with
 * personal referral code + scannable QR code (zero external network calls).
 * Public copy strictly highlights: 1 Yr + 6 Months FREE, ₹350 -> ₹99, ₹40 Signup + free 3-month Pass per friend who buys (no limit).
 */
import { drawQrCodeOnCanvas } from './qrCanvas.js';

function drawRoundRect(ctx, x, y, w, h, r) {
  const rad = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rad, y);
  ctx.lineTo(x + w - rad, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + rad);
  ctx.lineTo(x + w, y + h - rad);
  ctx.quadraticCurveTo(x + w, y + h, x + w - rad, y + h);
  ctx.lineTo(x + rad, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - rad);
  ctx.lineTo(x, y + rad);
  ctx.quadraticCurveTo(x, y, x + rad, y);
  ctx.closePath();
}

export function buildReferralShareMessage({
  refCode = '',
  refLink = 'https://railwayprep.com',
  channel = 'whatsapp',
} = {}) {
  const cleanCode = String(refCode || '').trim().toUpperCase();
  const targetUrl = refLink || (cleanCode ? `https://railwayprep.com/?ref=${cleanCode}` : 'https://railwayprep.com');

  if (channel === 'youtube') {
    return [
      `RRB ALP / NTPC / Group D / JE + SSC GD, MTS, CGL, CHSL, Delhi Police Constable & Selection Post — 8,300+ TCS-Pattern Mock Tests & 21,483+ Solved PYQs (Bilingual Hindi + English)`,
      `New Year Limited Offer: 1 Year + 6 Months FREE (18 Months) Pass Pro — Pay ₹49 only (Regular ₹350)`,
      `₹40 Welcome Bonus on Signup + Free 3-Month Pass per Friend Who Buys Pass Pro`,
      cleanCode ? `Use Invite Code: ${cleanCode} -> ${targetUrl}` : `Join Free -> ${targetUrl}`,
    ].join('\n');
  }

  if (channel === 'telegram') {
    return [
      `🚆 RailwayPrep PRO — New Year 18-Month Limited Offer!`,
      ``,
      `✅ 1 Year + 6 Months FREE (547 Days Full Access)`,
      `🔥 ₹350 cut -> Pay Only ₹49 (8,300+ CBT Mocks + 21,483+ PYQs + NCERT Notes + Solved PDFs)`,
      `🎁 ₹40 Welcome Bonus on Free Signup + Free 3-Month Pass per Friend Who Buys Pass Pro`,
      ``,
      cleanCode ? `🎟️ Invite Code: ${cleanCode}` : '',
      `👉 Join & Claim ₹40 Bonus: ${targetUrl}`,
    ]
      .filter(Boolean)
      .join('\n');
  }

  return [
    `*🚆 RailwayPrep PRO — Limited-Time New Year Offer!*`,
    ``,
    `🎁 *₹40 Signup Bonus + ₹40 Credit Per Friend Who Buys Pass Pro*`,
    `🔥 *1 Year + 6 Months FREE (18 Months)* Pass Pro: *~₹350~ -> Pay ₹49 Only*`,
    `✅ 8,300+ Official Pattern Mocks (ALP, NTPC, Group D, JE, RPF, SSC GD, MTS, CGL, CHSL, Delhi Police Constable & Selection Post) + 21,483+ Solved PYQs + NCERT Notes`,
    ``,
    cleanCode ? `🎟️ *Invite Code:* ${cleanCode}` : '',
    `👉 *Join Free & Claim ₹40 Bonus:* ${targetUrl}`,
  ]
    .filter(Boolean)
    .join('\n');
}

export function drawReferralPosterCanvas(canvas, { refCode = '', refLink = 'https://railwayprep.com', userName = '' } = {}) {
  if (!canvas) return null;
  const SIZE = 1080;
  canvas.width = SIZE;
  canvas.height = SIZE;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;

  const cleanCode = String(refCode || 'RAILWAY').trim().toUpperCase();
  const shareUrl = refLink || (refCode ? `https://railwayprep.com/?ref=${cleanCode}` : 'https://railwayprep.com');

  // Deep Midnight background canvas
  const bgGrad = ctx.createLinearGradient(0, 0, SIZE, SIZE);
  bgGrad.addColorStop(0, '#0B0E14');
  bgGrad.addColorStop(0.55, '#141822');
  bgGrad.addColorStop(1, '#1A1F2E');
  ctx.fillStyle = bgGrad;
  ctx.fillRect(0, 0, SIZE, SIZE);

  // Subtle decorative glow circles
  ctx.save();
  const glow1 = ctx.createRadialGradient(880, 180, 20, 880, 180, 420);
  glow1.addColorStop(0, 'rgba(234, 88, 12, 0.34)');
  glow1.addColorStop(1, 'rgba(234, 88, 12, 0)');
  ctx.fillStyle = glow1;
  ctx.fillRect(420, 0, 660, 620);

  const glow2 = ctx.createRadialGradient(180, 920, 20, 180, 920, 380);
  glow2.addColorStop(0, 'rgba(22, 163, 74, 0.22)');
  glow2.addColorStop(1, 'rgba(22, 163, 74, 0)');
  ctx.fillStyle = glow2;
  ctx.fillRect(0, 500, 620, 580);
  ctx.restore();

  // Top Header Strip
  drawRoundRect(ctx, 56, 54, 420, 54, 27);
  ctx.fillStyle = 'rgba(234, 88, 12, 0.18)';
  ctx.fill();
  ctx.lineWidth = 2;
  ctx.strokeStyle = '#EA580C';
  ctx.stroke();

  ctx.fillStyle = '#FF9E5E';
  ctx.font = '800 22px system-ui, -apple-system, sans-serif';
  ctx.textBaseline = 'middle';
  ctx.fillText('LIMITED TIME NEW YEAR OFFER', 84, 82);

  // Brand lockup top right
  ctx.textAlign = 'right';
  ctx.fillStyle = '#FFFFFF';
  ctx.font = '900 30px system-ui, -apple-system, sans-serif';
  ctx.fillText('RailwayPrep PRO', SIZE - 56, 82);
  ctx.textAlign = 'left';

  // Main Headline
  ctx.fillStyle = '#FFFFFF';
  ctx.font = '900 66px system-ui, -apple-system, sans-serif';
  ctx.fillText('1 YEAR + 6 MONTHS', 56, 178);
  ctx.fillStyle = '#FB923C';
  ctx.font = '900 66px system-ui, -apple-system, sans-serif';
  ctx.fillText('FREE UNLIMITED PASS', 56, 254);

  ctx.fillStyle = '#CBD5E1';
  ctx.font = '600 26px system-ui, -apple-system, sans-serif';
  ctx.fillText('18 Months Full Access · 8,300+ Mocks · 21,483+ PYQs · NCERT Labs & PDFs', 56, 316);

  // Central Offer Price Hero Card
  drawRoundRect(ctx, 56, 368, SIZE - 112, 238, 30);
  ctx.fillStyle = '#FFFFFF';
  ctx.fill();

  // Price Badge Left
  ctx.fillStyle = '#64748B';
  ctx.font = '800 22px system-ui, -apple-system, sans-serif';
  ctx.fillText('SPECIAL NEW YEAR PASS PRO', 96, 418);

  // Regular ₹350 strikethrough
  ctx.fillStyle = '#94A3B8';
  ctx.font = '800 44px system-ui, -apple-system, sans-serif';
  ctx.fillText('₹350', 96, 488);
  const strikeW = ctx.measureText('₹350').width;
  ctx.strokeStyle = '#DC2626';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(92, 490);
  ctx.lineTo(100 + strikeW, 482);
  ctx.stroke();

  // ₹99 Huge
  ctx.fillStyle = '#EA580C';
  ctx.font = '900 94px system-ui, -apple-system, sans-serif';
  ctx.fillText('₹49', 236, 488);

  ctx.fillStyle = '#0F172A';
  ctx.font = '800 28px system-ui, -apple-system, sans-serif';
  ctx.fillText('18 Months Valid (Limited Slots)', 96, 560);

  // Discount Ribbon on right inside price card
  drawRoundRect(ctx, SIZE - 368, 412, 272, 148, 22);
  ctx.fillStyle = '#141822';
  ctx.fill();
  ctx.textAlign = 'center';
  ctx.fillStyle = '#4ADE80';
  ctx.font = '900 32px system-ui, -apple-system, sans-serif';
  ctx.fillText('86% SAVING', SIZE - 232, 462);
  ctx.fillStyle = '#FFFFFF';
  ctx.font = '700 22px system-ui, -apple-system, sans-serif';
  ctx.fillText('One-Time Payment', SIZE - 232, 504);
  ctx.fillStyle = '#94A3B8';
  ctx.font = '600 18px system-ui, -apple-system, sans-serif';
  ctx.fillText('Zero Auto-Debit', SIZE - 232, 536);
  ctx.textAlign = 'left';

  // Two-Column Reward Cards: ₹40 Signup Bonus + ₹40 Credit Per Friend Who Buys Pass Pro
  const cardW = (SIZE - 112 - 24) / 2;
  drawRoundRect(ctx, 56, 636, cardW, 144, 24);
  ctx.fillStyle = '#0F2419';
  ctx.fill();
  ctx.lineWidth = 2;
  ctx.strokeStyle = '#16A34A';
  ctx.stroke();

  ctx.fillStyle = '#4ADE80';
  ctx.font = '900 44px system-ui, -apple-system, sans-serif';
  ctx.fillText('₹40 BONUS', 86, 694);
  ctx.fillStyle = '#E2E8F0';
  ctx.font = '700 23px system-ui, -apple-system, sans-serif';
  ctx.fillText('Instant Wallet Credit on Free Signup', 86, 744);

  const rx = 56 + cardW + 24;
  drawRoundRect(ctx, rx, 636, cardW, 144, 24);
  ctx.fillStyle = '#24160E';
  ctx.fill();
  ctx.strokeStyle = '#EA580C';
  ctx.stroke();

  ctx.fillStyle = '#FB923C';
  ctx.font = '900 44px system-ui, -apple-system, sans-serif';
  ctx.fillText('+₹40 / REFER', rx + 30, 694);
  ctx.fillStyle = '#E2E8F0';
  ctx.font = '700 23px system-ui, -apple-system, sans-serif';
  ctx.fillText('No Limit — Friend Buys Pass Pro, You Get 3 Months Free', rx + 30, 744);

  // Bottom Referral Code + QR Strip
  drawRoundRect(ctx, 56, 812, SIZE - 112, 212, 28);
  ctx.fillStyle = '#1B2130';
  ctx.fill();
  ctx.strokeStyle = '#334155';
  ctx.lineWidth = 2;
  ctx.stroke();

  ctx.fillStyle = '#94A3B8';
  ctx.font = '700 20px system-ui, -apple-system, sans-serif';
  ctx.fillText(
    userName ? `INVITED BY ${String(userName).toUpperCase().slice(0, 26)}` : 'SCAN OR JOIN WITH INVITE CODE',
    92,
    856
  );

  ctx.fillStyle = '#FFFFFF';
  ctx.font = '900 54px ui-monospace, SFMono-Regular, Menlo, monospace';
  ctx.fillText(`CODE: ${cleanCode}`, 92, 918);

  ctx.fillStyle = '#60A5FA';
  ctx.font = '700 24px system-ui, -apple-system, sans-serif';
  ctx.fillText(shareUrl.replace(/^https?:\/\//i, ''), 92, 976);

  // Render crisp QR code box on right side of bottom strip
  drawRoundRect(ctx, SIZE - 252, 832, 172, 172, 18);
  ctx.fillStyle = '#FFFFFF';
  ctx.fill();
  try {
    drawQrCodeOnCanvas(ctx, shareUrl, SIZE - 242, 842, 152, '#0B0E14', '#FFFFFF');
  } catch {}

  return canvas;
}

export function downloadReferralPosterPng(opts = {}) {
  if (typeof document === 'undefined') return false;
  const canvas = document.createElement('canvas');
  drawReferralPosterCanvas(canvas, opts);
  const code = String(opts?.refCode || 'OFFER99').trim().toUpperCase();
  const link = document.createElement('a');
  link.download = `RailwayPrep-18M-Offer-${code}.png`;
  link.href = canvas.toDataURL('image/png');
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  return true;
}
