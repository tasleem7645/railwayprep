/**
 * Official RailwayPrep Winner & Merit Certificate Generator (1400x1000 PNG).
 * Draws an institutional landscape certificate via Canvas 2D with tier medal badge,
 * deterministic Verification ID, scannable QR code, and official board seal.
 */
import { drawQrCodeOnCanvas } from './qrCanvas.js';

export const CERTIFICATE_TIERS = {
  GOLD_CHAMPION: {
    key: 'GOLD_CHAMPION',
    badge: 'ALL-INDIA #1 CHAMPION',
    ribbon: 'GOLD MEDALIST • RANK #1',
    headline: 'CERTIFICATE OF EXCELLENCE',
    accent: '#D97706',
    accentLight: '#FEF3C7',
    border: '#F59E0B',
  },
  SILVER_MEDALIST: {
    key: 'SILVER_MEDALIST',
    badge: 'ALL-INDIA #2 MEDALIST',
    ribbon: 'SILVER MEDALIST • RANK #2',
    headline: 'CERTIFICATE OF EXCELLENCE',
    accent: '#475569',
    accentLight: '#F1F5F9',
    border: '#94A3B8',
  },
  BRONZE_MEDALIST: {
    key: 'BRONZE_MEDALIST',
    badge: 'ALL-INDIA #3 MEDALIST',
    ribbon: 'BRONZE MEDALIST • RANK #3',
    headline: 'CERTIFICATE OF MERIT',
    accent: '#B45309',
    accentLight: '#FFEDD5',
    border: '#D97706',
  },
  TOP_10_MERIT: {
    key: 'TOP_10_MERIT',
    badge: 'ALL-INDIA TOP 10 WINNER',
    ribbon: 'TOP 10 MERIT HONOUR',
    headline: 'CERTIFICATE OF MERIT',
    accent: '#EA580C',
    accentLight: '#FFF7ED',
    border: '#EA580C',
  },
  TOP_10_PCT_DISTINCTION: {
    key: 'TOP_10_PCT_DISTINCTION',
    badge: 'TOP 10% DISTINCTION',
    ribbon: '90+ PERCENTILE DISTINCTION',
    headline: 'CERTIFICATE OF DISTINCTION',
    accent: '#15803D',
    accentLight: '#ECFDF5',
    border: '#16A34A',
  },
};

export function deriveWinnerTier({ rank = null, totalParticipants = 0, percentile = null } = {}) {
  const r = Number(rank);
  const total = Number(totalParticipants || 0);
  const pct = percentile !== null && percentile !== undefined ? Number(percentile) : null;

  if (Number.isFinite(r) && r >= 1) {
    if (r === 1) return CERTIFICATE_TIERS.GOLD_CHAMPION;
    if (r === 2) return CERTIFICATE_TIERS.SILVER_MEDALIST;
    if (r === 3) return CERTIFICATE_TIERS.BRONZE_MEDALIST;
    if (r <= 10) return CERTIFICATE_TIERS.TOP_10_MERIT;
  }
  if (Number.isFinite(pct) && pct >= 90 && total >= 10) {
    return CERTIFICATE_TIERS.TOP_10_PCT_DISTINCTION;
  }
  return null;
}

export function buildCertificateCode(studentName = '', eventId = '', rank = 1) {
  const seed = `${String(studentName).trim().toLowerCase()}|${String(eventId).trim()}|${rank}`;
  let h = 0x811c9dc5;
  for (let i = 0; i < seed.length; i += 1) {
    h ^= seed.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  return `RP-${(h >>> 0).toString(16).toUpperCase().padStart(8, '0')}`;
}

function drawRoundedRect(ctx, x, y, w, h, r) {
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
}

function fitText(ctx, text, maxW, startPx, minPx, weight = '700', family = 'Georgia, serif') {
  const s = String(text ?? '');
  let size = startPx;
  while (size > minPx) {
    ctx.font = `${weight} ${size}px ${family}`;
    if (ctx.measureText(s).width <= maxW) break;
    size -= 1;
  }
  ctx.font = `${weight} ${size}px ${family}`;
  if (ctx.measureText(s).width <= maxW) return s;
  let trimmed = s;
  while (trimmed.length > 3 && ctx.measureText(`${trimmed}...`).width > maxW) {
    trimmed = trimmed.slice(0, -1);
  }
  return `${trimmed}...`;
}

export async function generateWinnerCertificateImage({
  studentName = 'Railway Aspirant',
  eventTitle = 'All-India Live CBT Test',
  targetExam = 'Railway CBT',
  rrbZone = '',
  rank = 1,
  totalParticipants = 1,
  scoreDisplay = '',
  accuracy = null,
  percentile = null,
  awardedDateText = '',
  certCode = '',
  tierKey = null,
  verifyUrl = 'https://railwayprep.com/leaderboard',
} = {}) {
  const tier =
    (tierKey && CERTIFICATE_TIERS[tierKey]) ||
    deriveWinnerTier({ rank, totalParticipants, percentile }) ||
    CERTIFICATE_TIERS.TOP_10_MERIT;

  const finalCode = certCode || buildCertificateCode(studentName, eventTitle, rank);

  const W = 1400;
  const H = 1000;
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');

  // Ivory parchment background
  const bg = ctx.createLinearGradient(0, 0, W, H);
  bg.addColorStop(0, '#FFFDF8');
  bg.addColorStop(0.5, '#FFFFFF');
  bg.addColorStop(1, '#FFF8EE');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, W, H);

  // Outer institutional border (Dark Navy + Gold inner trim)
  ctx.strokeStyle = '#181B22';
  ctx.lineWidth = 14;
  ctx.strokeRect(28, 28, W - 56, H - 56);

  ctx.strokeStyle = tier.border;
  ctx.lineWidth = 3;
  ctx.strokeRect(46, 46, W - 92, H - 92);

  // Decorative corner accents
  const corners = [
    [46, 46],
    [W - 46, 46],
    [46, H - 46],
    [W - 46, H - 46],
  ];
  corners.forEach(([cx, cy]) => {
    ctx.fillStyle = '#181B22';
    ctx.beginPath();
    ctx.arc(cx, cy, 8, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = tier.border;
    ctx.beginPath();
    ctx.arc(cx, cy, 4, 0, Math.PI * 2);
    ctx.fill();
  });

  // Top dark crest band
  drawRoundedRect(ctx, 84, 76, W - 168, 92, 14);
  ctx.fillStyle = '#181B22';
  ctx.fill();

  ctx.fillStyle = '#FDBA74';
  ctx.textAlign = 'left';
  ctx.font = '800 16px sans-serif';
  ctx.fillText('RAILWAYPREP PRO • ALL-INDIA CBT EXAMINATION BOARD', 118, 114);

  ctx.fillStyle = '#FFFFFF';
  ctx.font = '900 28px sans-serif';
  ctx.fillText('OFFICIAL ACHIEVEMENT CERTIFICATE', 118, 150);

  // Right ribbon badge in top bar
  const badgeText = tier.badge;
  drawRoundedRect(ctx, W - 430, 96, 314, 50, 25);
  ctx.fillStyle = tier.accent;
  ctx.fill();
  ctx.fillStyle = '#FFFFFF';
  ctx.textAlign = 'center';
  ctx.font = '900 17px sans-serif';
  ctx.fillText(badgeText, W - 273, 127);

  // Certificate headline & presenter line
  ctx.textAlign = 'center';
  ctx.fillStyle = '#64748B';
  ctx.font = '700 18px sans-serif';
  ctx.fillText('THIS MERIT CERTIFICATE IS PROUDLY PRESENTED TO', W / 2, 240);

  // Recipient Name
  ctx.fillStyle = '#102A43';
  const fittedName = fitText(ctx, studentName, 1080, 62, 34, '700', 'Georgia, serif');
  ctx.fillText(fittedName, W / 2, 326);

  // Underline beneath recipient name
  ctx.strokeStyle = tier.border;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(310, 348);
  ctx.lineTo(W - 310, 348);
  ctx.stroke();

  if (rrbZone || targetExam) {
    ctx.fillStyle = '#475569';
    ctx.font = '700 18px sans-serif';
    const metaStr = [targetExam, rrbZone ? `RRB ${rrbZone}` : ''].filter(Boolean).join('  •  ');
    ctx.fillText(fitText(ctx, metaStr, 920, 18, 13, '700', 'sans-serif'), W / 2, 384);
  }

  // Citation paragraph
  ctx.fillStyle = '#334155';
  ctx.font = '500 22px sans-serif';
  ctx.fillText('for outstanding performance and verified fair-play excellence in', W / 2, 434);

  ctx.fillStyle = '#C24E0A';
  const fittedEvent = fitText(ctx, eventTitle, 1120, 30, 19, '800', 'sans-serif');
  ctx.fillText(fittedEvent, W / 2, 478);

  // Metrics Cards Row
  const cards = [
    {
      label: 'ALL-INDIA RANK',
      val: rank ? `#${rank}${totalParticipants > 1 ? ` / ${totalParticipants}` : ''}` : 'Merit',
      color: tier.accent,
    },
    {
      label: 'SCORE SECURED',
      val: scoreDisplay || 'Qualified',
      color: '#102A43',
    },
    {
      label: 'ACCURACY',
      val: accuracy !== null && accuracy !== undefined ? `${Number(accuracy).toFixed(0)}%` : 'Verified',
      color: '#15803D',
    },
    {
      label: 'PERCENTILE / TIER',
      val: percentile !== null && percentile !== undefined ? `${Number(percentile).toFixed(1)}%ile` : tier.ribbon.split('•')[0].trim(),
      color: '#1D6FB8',
    },
  ];

  const cardW = 272;
  const cardGap = 24;
  const startX = (W - (cardW * 4 + cardGap * 3)) / 2;
  const cardY = 532;
  const cardH = 128;

  cards.forEach((c, idx) => {
    const x = startX + idx * (cardW + cardGap);
    drawRoundedRect(ctx, x, cardY, cardW, cardH, 16);
    ctx.fillStyle = '#FFFFFF';
    ctx.fill();
    ctx.strokeStyle = '#DFE3E8';
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.fillStyle = '#64748B';
    ctx.textAlign = 'center';
    ctx.font = '800 14px sans-serif';
    ctx.fillText(c.label, x + cardW / 2, cardY + 38);

    ctx.fillStyle = c.color;
    const fittedVal = fitText(ctx, c.val, cardW - 28, 32, 18, '900', 'sans-serif');
    ctx.fillText(fittedVal, x + cardW / 2, cardY + 90);
  });

  // Footer Row: Left Issue Info, Center Gold Medallion Seal, Right Signature + QR
  const footY = 720;

  // Left block: Date + Certificate ID
  ctx.textAlign = 'left';
  ctx.fillStyle = '#64748B';
  ctx.font = '700 14px sans-serif';
  ctx.fillText('AWARD DATE (IST)', 110, footY + 36);
  ctx.fillStyle = '#102A43';
  ctx.font = '800 20px sans-serif';
  ctx.fillText(
    awardedDateText || new Date().toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }),
    110,
    footY + 66
  );

  ctx.fillStyle = '#64748B';
  ctx.font = '700 14px sans-serif';
  ctx.fillText('VERIFICATION CODE', 110, footY + 114);
  ctx.fillStyle = '#EA580C';
  ctx.font = '900 20px monospace';
  ctx.fillText(finalCode, 110, footY + 144);

  // Center Official Seal
  const sealX = W / 2 - 70;
  const sealY = footY + 76;
  ctx.save();
  ctx.beginPath();
  ctx.arc(sealX, sealY, 64, 0, Math.PI * 2);
  ctx.fillStyle = tier.accentLight;
  ctx.fill();
  ctx.lineWidth = 5;
  ctx.strokeStyle = tier.accent;
  ctx.stroke();

  ctx.beginPath();
  ctx.arc(sealX, sealY, 52, 0, Math.PI * 2);
  ctx.lineWidth = 2;
  ctx.setLineDash([5, 4]);
  ctx.stroke();
  ctx.setLineDash([]);

  ctx.fillStyle = tier.accent;
  ctx.textAlign = 'center';
  ctx.font = '900 15px sans-serif';
  ctx.fillText('VERIFIED', sealX, sealY - 12);
  ctx.font = '900 18px sans-serif';
  ctx.fillText(rank ? `#${rank}` : 'MERIT', sealX, sealY + 14);
  ctx.font = '800 11px sans-serif';
  ctx.fillText('RAILWAYPREP', sealX, sealY + 34);
  ctx.restore();

  // Signature line right of seal
  const sigX = W / 2 + 125;
  ctx.strokeStyle = '#94A3B8';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(sigX, footY + 90);
  ctx.lineTo(sigX + 260, footY + 90);
  ctx.stroke();

  ctx.textAlign = 'center';
  ctx.fillStyle = '#181B22';
  ctx.font = 'italic 700 24px Georgia, serif';
  ctx.fillText('RailwayPrep Board', sigX + 130, footY + 76);

  ctx.fillStyle = '#64748B';
  ctx.font = '700 13px sans-serif';
  ctx.fillText('EXAMINATION CONTROLLER • RAILWAYPREP.COM', sigX + 130, footY + 114);

  // QR Box right corner
  const qrSize = 128;
  const qrX = W - 110 - qrSize;
  const qrY = footY + 14;
  drawRoundedRect(ctx, qrX - 8, qrY - 8, qrSize + 16, qrSize + 16, 12);
  ctx.fillStyle = '#FFFFFF';
  ctx.fill();
  ctx.strokeStyle = '#DFE3E8';
  ctx.lineWidth = 2;
  ctx.stroke();

  try {
    drawQrCodeOnCanvas(ctx, verifyUrl, qrX, qrY, qrSize, '#181B22', '#FFFFFF');
  } catch {}

  ctx.textAlign = 'center';
  ctx.fillStyle = '#64748B';
  ctx.font = '700 11px sans-serif';
  ctx.fillText('SCAN VERIFIED STANDINGS', qrX + qrSize / 2, qrY + qrSize + 24);

  const dataUrl = canvas.toDataURL('image/png');
  const blob = await new Promise((resolve) => canvas.toBlob((b) => resolve(b), 'image/png'));
  const safeSlug = String(studentName || 'Winner').replace(/[^a-z0-9]+/gi, '_').slice(0, 32);
  return {
    dataUrl,
    blob,
    certCode: finalCode,
    tier,
    fileName: `RailwayPrep_Certificate_${safeSlug}_${finalCode}.png`,
  };
}
