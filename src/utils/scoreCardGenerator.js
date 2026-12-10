/**
 * Pure HTML5 Canvas PNG Score Card Generator (1080x1350 - ideal 4:5 ratio for WhatsApp Status & Telegram).
 * Supports both CBT Mock Test results and Official Digialm Answer Key reports with Dark/Light themes & Scannable QR.
 */
import { drawQrCodeOnCanvas } from './qrCanvas.js';
import { PYQ_COUNT_LABEL } from '../constants.js';

const THEMES = {
  dark: {
    bgStops: ['#070B18', '#091124', '#050811'],
    outerStroke: 'rgba(20, 184, 166, 0.28)',
    brandTitle: '#FFFFFF',
    brandSub: '#2DD4BF',
    boxFill: 'rgba(15, 23, 42, 0.88)',
    boxStroke: 'rgba(148, 163, 184, 0.22)',
    metricFill: 'rgba(15, 23, 42, 0.90)',
    metricStroke: 'rgba(51, 65, 85, 0.80)',
    chipFill: 'rgba(2, 6, 23, 0.85)',
    chipStroke: 'rgba(45, 212, 191, 0.25)',
    chipText: '#E2E8F0',
    titleText: '#FFFFFF',
    mutedText: '#94A3B8',
    subText: '#CBD5E1',
    heroGrad: ['rgba(13, 148, 136, 0.22)', 'rgba(16, 185, 129, 0.10)'],
    heroStroke: 'rgba(45, 212, 191, 0.45)',
    scoreNum: '#5EEAD4',
    footGrad: ['rgba(16, 185, 129, 0.22)', 'rgba(20, 184, 166, 0.14)'],
    footStroke: 'rgba(16, 185, 129, 0.45)',
    urlPillBg: 'rgba(2, 6, 23, 0.72)',
    urlPillStroke: 'rgba(94, 234, 212, 0.45)',
    urlText: '#5EEAD4',
    accentGreen: '#34D399',
    accentAmber: '#FBBF24',
    accentPurple: '#C084FC',
    accentBlue: '#38BDF8',
  },
  light: {
    bgStops: ['#F8FAFC', '#F1F5F9', '#E2E8F0'],
    outerStroke: 'rgba(13, 148, 136, 0.35)',
    brandTitle: '#0F172A',
    brandSub: '#0F766E',
    boxFill: 'rgba(255, 255, 255, 0.94)',
    boxStroke: 'rgba(148, 163, 184, 0.45)',
    metricFill: 'rgba(255, 255, 255, 0.94)',
    metricStroke: 'rgba(148, 163, 184, 0.45)',
    chipFill: '#F1F5F9',
    chipStroke: 'rgba(13, 148, 136, 0.35)',
    chipText: '#0F172A',
    titleText: '#0F172A',
    mutedText: '#475569',
    subText: '#334155',
    heroGrad: ['rgba(13, 148, 136, 0.14)', 'rgba(16, 185, 129, 0.08)'],
    heroStroke: 'rgba(13, 148, 136, 0.55)',
    scoreNum: '#0F766E',
    footGrad: ['rgba(13, 148, 136, 0.14)', 'rgba(16, 185, 129, 0.08)'],
    footStroke: 'rgba(13, 148, 136, 0.45)',
    urlPillBg: '#0F172A',
    urlPillStroke: '#0D9488',
    urlText: '#5EEAD4',
    accentGreen: '#059669',
    accentAmber: '#D97706',
    accentPurple: '#7C3AED',
    accentBlue: '#0284C7',
  },
};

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

function drawFittedText(
  ctx,
  text,
  x,
  y,
  maxWidth,
  startSizePx = 28,
  minSizePx = 15,
  weight = '700',
  family = 'sans-serif'
) {
  const str = String(text ?? '');
  let size = startSizePx;
  while (size > minSizePx) {
    ctx.font = `${weight} ${size}px ${family}`;
    if (ctx.measureText(str).width <= maxWidth) break;
    size -= 1;
  }
  ctx.font = `${weight} ${size}px ${family}`;
  // Safety ellipsis only if even minSizePx exceeds maxWidth
  let out = str;
  if (ctx.measureText(out).width > maxWidth) {
    while (out.length > 4 && ctx.measureText(`${out}…`).width > maxWidth) {
      out = out.slice(0, -1);
    }
    out = `${out}…`;
  }
  ctx.fillText(out, x, y);
  return { size, width: ctx.measureText(out).width };
}

function loadImage(src) {
  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = src;
  });
}

export async function generateScoreCardImage({
  testTitle,
  score,
  maxMarks,
  accuracy,
  correctCount,
  wrongCount,
  skippedCount = null,
  timeTakenText,
  percentile = null,
  rankLabel = null,
  cutoffBadge,
  cutoffText,
  cutoffStatus,
  studentName = 'Railway Aspirant',
  streakDays = 0,
  inviteUrl = 'https://railwayprep.com/tools/rrb-answer-key-calculator',
  isAnswerKey = false,
  shiftMetaLine = '',
  normalizedScore = null,
  normBoost = null,
  sections = [],
  markingLabel = 'Official RRB +1 / -0.33 Rule',
  cardTheme = 'dark',
  includeQr = true,
  qualifyingNote = '',
  maskedRoll = '',
  resultDate = null,
}) {
  const T = THEMES[cardTheme === 'light' ? 'light' : 'dark'];
  const W = 1080;
  const H = 1350;
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');

  // 1. Background + Ambient Glows
  const bgGrad = ctx.createLinearGradient(0, 0, 0, H);
  bgGrad.addColorStop(0, T.bgStops[0]);
  bgGrad.addColorStop(0.5, T.bgStops[1]);
  bgGrad.addColorStop(1, T.bgStops[2]);
  ctx.fillStyle = bgGrad;
  ctx.fillRect(0, 0, W, H);

  if (cardTheme !== 'light') {
    const glow1 = ctx.createRadialGradient(180, 180, 20, 180, 180, 420);
    glow1.addColorStop(0, 'rgba(20, 184, 166, 0.22)');
    glow1.addColorStop(1, 'rgba(20, 184, 166, 0)');
    ctx.fillStyle = glow1;
    ctx.fillRect(0, 0, W, H);

    const glow2 = ctx.createRadialGradient(900, 1100, 20, 900, 1100, 460);
    glow2.addColorStop(0, 'rgba(245, 158, 11, 0.16)');
    glow2.addColorStop(1, 'rgba(245, 158, 11, 0)');
    ctx.fillStyle = glow2;
    ctx.fillRect(0, 0, W, H);
  }

  // Subtle card border frame
  drawRoundedRect(ctx, 36, 36, W - 72, H - 72, 42);
  ctx.strokeStyle = T.outerStroke;
  ctx.lineWidth = 3;
  ctx.stroke();

  // 2. Top Brand Row (Logo + Name + Badge)
  const logoImg = await loadImage('/logo.jpg');
  if (logoImg) {
    ctx.save();
    drawRoundedRect(ctx, 76, 74, 82, 82, 20);
    ctx.clip();
    ctx.drawImage(logoImg, 76, 74, 82, 82);
    ctx.restore();
  } else {
    drawRoundedRect(ctx, 76, 74, 82, 82, 20);
    ctx.fillStyle = '#14B8A6';
    ctx.fill();
  }

  ctx.textAlign = 'left';
  ctx.fillStyle = T.brandTitle;
  ctx.font = '800 38px sans-serif';
  ctx.fillText('RailwayPrep', 180, 112);

  const nameWidth = ctx.measureText('RailwayPrep').width;
  drawRoundedRect(ctx, 180 + nameWidth + 14, 82, 76, 34, 8);
  ctx.fillStyle = cardTheme === 'light' ? '#FEF3C7' : 'rgba(245, 158, 11, 0.22)';
  ctx.fill();
  ctx.fillStyle = cardTheme === 'light' ? '#B45309' : '#FCD34D';
  ctx.font = '800 20px sans-serif';
  ctx.fillText('PRO', 180 + nameWidth + 30, 106);

  ctx.fillStyle = T.brandSub;
  ctx.font = '600 21px sans-serif';
  ctx.fillText(
    isAnswerKey ? 'Digialm Answer Key & Rank Analyzer' : 'Railway CBT Mock Test Simulator',
    180,
    146
  );

  // Top-right badge (Streak or Verified Official Key pill)
  if (streakDays >= 1) {
    const streakLabel = `🔥 ${streakDays} Day Streak`;
    ctx.font = '800 22px sans-serif';
    const sw = ctx.measureText(streakLabel).width + 40;
    drawRoundedRect(ctx, W - 76 - sw, 86, sw, 48, 24);
    ctx.fillStyle = cardTheme === 'light' ? '#FEF3C7' : 'rgba(245, 158, 11, 0.16)';
    ctx.fill();
    ctx.strokeStyle = 'rgba(245, 158, 11, 0.55)';
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.fillStyle = cardTheme === 'light' ? '#B45309' : '#FCD34D';
    ctx.fillText(streakLabel, W - 76 - sw + 20, 118);
  } else if (isAnswerKey) {
    const badgeLbl = '✓ VERIFIED KEY';
    ctx.font = '800 18px sans-serif';
    const sw = ctx.measureText(badgeLbl).width + 32;
    drawRoundedRect(ctx, W - 76 - sw, 88, sw, 44, 22);
    ctx.fillStyle = cardTheme === 'light' ? '#D1FAE5' : 'rgba(16, 185, 129, 0.16)';
    ctx.fill();
    ctx.strokeStyle = 'rgba(16, 185, 129, 0.55)';
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.fillStyle = cardTheme === 'light' ? '#047857' : '#6EE7B7';
    ctx.fillText(badgeLbl, W - 76 - sw + 16, 116);
  }

  // 3. Test Title & Candidate Box (with Section Chips when Answer Key)
  const hasSecs = isAnswerKey && Array.isArray(sections) && sections.length > 0;
  drawRoundedRect(ctx, 76, 186, W - 152, hasSecs ? 202 : 172, 28);
  ctx.fillStyle = T.boxFill;
  ctx.fill();
  ctx.strokeStyle = T.boxStroke;
  ctx.lineWidth = 2;
  ctx.stroke();

  ctx.textAlign = 'left';
  ctx.fillStyle = T.brandSub;
  const candidateHeader = maskedRoll
    ? `CANDIDATE: ${String(studentName || 'Railway Aspirant').toUpperCase()}  •  ROLL: ${maskedRoll}`
    : `CANDIDATE: ${String(studentName || 'Railway Aspirant').toUpperCase()}`;
  drawFittedText(ctx, candidateHeader, 110, 230, W - 220, 20, 14, '800');

  ctx.fillStyle = T.titleText;
  drawFittedText(ctx, testTitle || 'Railway CBT Examination', 110, 276, W - 220, 32, 20, '800');

  const dateLabel = (() => {
    const d = resultDate ? new Date(resultDate) : new Date();
    if (Number.isNaN(d.getTime())) return '';
    return d.toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'Asia/Kolkata' });
  })();
  const metaDisplay = [shiftMetaLine, qualifyingNote, dateLabel].filter(Boolean).join('  •  ');
  if (metaDisplay) {
    ctx.fillStyle = T.mutedText;
    drawFittedText(ctx, metaDisplay, 110, 314, W - 220, 18, 13, '600');
  }

  // Compact Sectional Pills inside candidate box cleanly bounded
  if (hasSecs) {
    const shownSecs = sections.slice(0, 4);
    const chipGap = 12;
    const chipAreaW = W - 220;
    const chipW = (chipAreaW - chipGap * (shownSecs.length - 1)) / shownSecs.length;
    shownSecs.forEach((sec, idx) => {
      const cx = 110 + idx * (chipW + chipGap);
      const cy = 330;
      drawRoundedRect(ctx, cx, cy, chipW, 42, 12);
      ctx.fillStyle = T.chipFill;
      ctx.fill();
      ctx.strokeStyle = T.chipStroke;
      ctx.lineWidth = 1.5;
      ctx.stroke();

      const shortName = String(sec.name || 'Sec')
        .replace(/General Intelligence & Reasoning/i, 'Reasoning')
        .replace(/General Awareness/i, 'GA/GK')
        .replace(/General Science/i, 'Science')
        .replace(/Mathematics/i, 'Maths')
        .replace(/Part\s*B\s*[-:]?\s*/i, 'Pt-B ')
        .slice(0, 10);
      const secTotal = sec.total ? `/${sec.total}` : '';
      ctx.textAlign = 'center';
      ctx.fillStyle = T.chipText;
      drawFittedText(ctx, `${shortName}: ${sec.rawScore}${secTotal}`, cx + chipW / 2, cy + 27, chipW - 18, 17, 11, '800');
    });
    ctx.textAlign = 'left';
  }

  // 4. Giant Hero Score Card
  const heroY = hasSecs ? 412 : 390;
  const heroH = 266;
  drawRoundedRect(ctx, 76, heroY, W - 152, heroH, 34);
  const scoreCardGrad = ctx.createLinearGradient(76, heroY, W - 76, heroY + heroH);
  scoreCardGrad.addColorStop(0, T.heroGrad[0]);
  scoreCardGrad.addColorStop(1, T.heroGrad[1]);
  ctx.fillStyle = scoreCardGrad;
  ctx.fill();
  ctx.strokeStyle = T.heroStroke;
  ctx.lineWidth = 2.5;
  ctx.stroke();

  ctx.textAlign = 'center';
  ctx.fillStyle = T.mutedText;
  ctx.font = '700 23px sans-serif';
  ctx.fillText(isAnswerKey ? 'RAW ANSWER KEY SCORE' : 'TOTAL CBT SCORE', W / 2, heroY + 54);

  // Optically center `score / maxMarks` strictly together
  const scoreStr = `${score}`;
  const maxStr = `/ ${maxMarks}`;
  ctx.font = '900 108px sans-serif';
  const sW = ctx.measureText(scoreStr).width;
  ctx.font = '700 42px sans-serif';
  const mW = ctx.measureText(maxStr).width;
  const totalScoreW = sW + 16 + mW;
  const startX = W / 2 - totalScoreW / 2;

  ctx.textAlign = 'left';
  ctx.fillStyle = T.scoreNum;
  ctx.font = '900 108px sans-serif';
  ctx.fillText(scoreStr, startX, heroY + 168);

  ctx.fillStyle = T.mutedText;
  ctx.font = '700 42px sans-serif';
  ctx.fillText(maxStr, startX + sW + 16, heroY + 166);

  // Cutoff Verdict Pill strictly fitted inside card bounds (never clipped!)
  const pillColor =
    cardTheme === 'light'
      ? cutoffStatus === 'safe'
        ? { bg: '#D1FAE5', border: '#059669', text: '#065F46' }
        : cutoffStatus === 'borderline'
        ? { bg: '#FEF3C7', border: '#D97706', text: '#92400E' }
        : { bg: '#FFE4E6', border: '#E11D48', text: '#9F1239' }
      : cutoffStatus === 'safe'
      ? { bg: 'rgba(16, 185, 129, 0.25)', border: '#10B981', text: '#6EE7B7' }
      : cutoffStatus === 'borderline'
      ? { bg: 'rgba(245, 158, 11, 0.22)', border: '#F59E0B', text: '#FCD34D' }
      : { bg: 'rgba(244, 63, 94, 0.22)', border: '#F43F5E', text: '#FDA4AF' };

  const verdictLabel = [cutoffBadge || 'SCORECARD', cutoffText || ''].filter(Boolean).join('  •  ');
  const maxPillInnerW = W - 260;
  let pillFont = 22;
  while (pillFont > 15) {
    ctx.font = `800 ${pillFont}px sans-serif`;
    if (ctx.measureText(verdictLabel).width <= maxPillInnerW) break;
    pillFont -= 1;
  }
  ctx.font = `800 ${pillFont}px sans-serif`;
  const vw = Math.min(W - 196, ctx.measureText(verdictLabel).width + 52);
  drawRoundedRect(ctx, W / 2 - vw / 2, heroY + 198, vw, 46, 23);
  ctx.fillStyle = pillColor.bg;
  ctx.fill();
  ctx.strokeStyle = pillColor.border;
  ctx.lineWidth = 2;
  ctx.stroke();

  ctx.textAlign = 'center';
  ctx.fillStyle = pillColor.text;
  drawFittedText(ctx, verdictLabel, W / 2, heroY + 228, vw - 36, pillFont, 14, '800');

  // 5. 2x2 Metrics Grid cleanly positioned above footer
  const gridY = heroY + heroH + 26;
  const boxW = (W - 152 - 28) / 2;
  const boxH = 160;

  const hasRealRank = (percentile !== null && percentile !== undefined) || Boolean(rankLabel);
  const pctDisplay = percentile !== null && percentile !== undefined ? `${percentile}%ile` : rankLabel || '';
  const attemptSub =
    skippedCount !== null && skippedCount !== undefined
      ? `${correctCount} Right • ${wrongCount} Wrong • ${skippedCount} Skip`
      : `${correctCount} Correct • ${wrongCount} Wrong`;

  const metrics = [
    {
      label: 'ACCURACY',
      val: `${accuracy}%`,
      sub: attemptSub,
      color: T.accentGreen,
      x: 76,
      y: gridY,
    },
    hasRealRank
      ? {
          label: isAnswerKey ? 'SHIFT RANK & PERCENTILE' : 'PERCENTILE & RANK',
          val: pctDisplay,
          sub: rankLabel && percentile !== null && percentile !== undefined ? rankLabel : 'From live leaderboard data',
          color: T.accentAmber,
          x: 76 + boxW + 28,
          y: gridY,
        }
      : {
          // No live leaderboard data for this attempt: show real attempt
          // counts instead of an invented rank or percentile.
          label: 'QUESTIONS ATTEMPTED',
          val: `${Number(correctCount || 0) + Number(wrongCount || 0)}`,
          sub: `${correctCount} correct \u2022 ${wrongCount} incorrect`,
          color: T.accentAmber,
          x: 76 + boxW + 28,
          y: gridY,
        },
    {
      label: isAnswerKey ? 'EXAM SHIFT' : 'TIME TAKEN',
      val: `${timeTakenText || 'Verified'}`,
      sub: markingLabel || 'Official RRB +1 / -0.33 Rule',
      color: T.accentPurple,
      x: 76,
      y: gridY + boxH + 22,
    },
    isAnswerKey && normalizedScore !== null
      ? {
          label: 'NORMALIZED ESTIMATE',
          val: `${normalizedScore}`,
          sub: `${normBoost !== null ? `+${normBoost} Difficulty Gain` : 'Calibrated Benchmark'}`,
          color: T.accentBlue,
          x: 76 + boxW + 28,
          y: gridY + boxH + 22,
        }
      : {
          label: 'EXAM LEVEL',
          val: 'OFFICIAL PYQ',
          sub: 'Bilingual Hindi & English CBT',
          color: T.accentBlue,
          x: 76 + boxW + 28,
          y: gridY + boxH + 22,
        },
  ];

  metrics.forEach((m) => {
    drawRoundedRect(ctx, m.x, m.y, boxW, boxH, 26);
    ctx.fillStyle = T.metricFill;
    ctx.fill();
    ctx.strokeStyle = T.metricStroke;
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.textAlign = 'left';
    ctx.fillStyle = T.mutedText;
    ctx.font = '700 18px sans-serif';
    ctx.fillText(m.label, m.x + 26, m.y + 42);

    ctx.fillStyle = m.color;
    drawFittedText(ctx, m.val, m.x + 26, m.y + 98, boxW - 52, 42, 22, '900');

    ctx.fillStyle = T.subText;
    drawFittedText(ctx, m.sub, m.x + 26, m.y + 134, boxW - 52, 19, 13, '600');
  });

  // 6. Crisp Auto-Fitted Viral Footer + Scannable QR Code Badge + Highlighted Checker URL
  const footY = 1094;
  const footH = 182;
  drawRoundedRect(ctx, 76, footY, W - 152, footH, 30);
  const footGrad = ctx.createLinearGradient(76, footY, W - 76, footY + footH);
  footGrad.addColorStop(0, T.footGrad[0]);
  footGrad.addColorStop(1, T.footGrad[1]);
  ctx.fillStyle = footGrad;
  ctx.fill();
  ctx.strokeStyle = T.footStroke;
  ctx.lineWidth = 2;
  ctx.stroke();

  const fullInviteUrl = String(inviteUrl || 'https://railwayprep.com/tools/rrb-answer-key-calculator');
  const displayUrl = fullInviteUrl.split('?')[0].replace(/^https?:\/\//i, '');
  const qrSize = 128;
  const textAreaLeft = includeQr ? 104 : 76;
  const textAreaRight = includeQr ? W - 252 : W - 76;
  const textCenter = (textAreaLeft + textAreaRight) / 2;
  const textMaxW = textAreaRight - textAreaLeft - 20;

  ctx.textAlign = 'center';
  ctx.fillStyle = T.titleText;
  drawFittedText(
    ctx,
    isAnswerKey
      ? '🚂 Check RRB Answer Key & Shift Rank Free!'
      : '🚂 Can You Beat My Score in This Shift?',
    textCenter,
    footY + 46,
    textMaxW,
    27,
    17,
    '800'
  );

  ctx.fillStyle = T.subText;
  drawFittedText(
    ctx,
    `Digialm URL • 21 RRB Zones • ${PYQ_COUNT_LABEL} Bilingual PYQs`,
    textCenter,
    footY + 82,
    textMaxW,
    20,
    14,
    '600'
  );

  // Clean Highlighted URL Pill
  const pillX = includeQr ? 104 : 118;
  const pillW = includeQr ? textMaxW + 16 : W - 236;
  drawRoundedRect(ctx, pillX, footY + 106, pillW, 50, 15);
  ctx.fillStyle = T.urlPillBg;
  ctx.fill();
  ctx.strokeStyle = T.urlPillStroke;
  ctx.lineWidth = 1.5;
  ctx.stroke();

  ctx.fillStyle = T.urlText;
  drawFittedText(ctx, displayUrl, pillX + pillW / 2, footY + 139, pillW - 36, 22, 13, '800', 'monospace');

  if (includeQr) {
    const qrX = W - 76 - 24 - qrSize;
    const qrY = footY + 16;
    drawQrCodeOnCanvas(ctx, `https://${displayUrl}`, qrX, qrY, qrSize, '#0F172A', '#FFFFFF');
    ctx.textAlign = 'center';
    ctx.fillStyle = T.brandSub;
    ctx.font = '800 13px sans-serif';
    ctx.fillText('SCAN TO CHECK', qrX + qrSize / 2, qrY + qrSize + 19);
  }

  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) => {
        if (!blob) {
          reject(new Error('Could not generate image blob'));
          return;
        }
        resolve({
          blob,
          dataUrl: canvas.toDataURL('image/png'),
          fileName: 'RailwayPrep_ScoreCard.png',
        });
      },
      'image/png',
      0.95
    );
  });
}
