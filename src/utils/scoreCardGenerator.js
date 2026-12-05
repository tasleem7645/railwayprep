/**
 * Pure HTML5 Canvas PNG Score Card Generator (1080x1350 - ideal 4:5 ratio for WhatsApp Status & Telegram).
 * Supports both CBT Mock Test results and Official Digialm Answer Key reports with strict overflow protection.
 */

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
}) {
  const W = 1080;
  const H = 1350;
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');

  // 1. Deep Midnight Navy Background + Ambient Glows
  const bgGrad = ctx.createLinearGradient(0, 0, 0, H);
  bgGrad.addColorStop(0, '#070B18');
  bgGrad.addColorStop(0.5, '#091124');
  bgGrad.addColorStop(1, '#050811');
  ctx.fillStyle = bgGrad;
  ctx.fillRect(0, 0, W, H);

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

  // Subtle card border frame
  drawRoundedRect(ctx, 36, 36, W - 72, H - 72, 42);
  ctx.strokeStyle = 'rgba(20, 184, 166, 0.28)';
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
  ctx.fillStyle = '#FFFFFF';
  ctx.font = '800 38px sans-serif';
  ctx.fillText('RailwayPrep', 180, 112);

  const nameWidth = ctx.measureText('RailwayPrep').width;
  drawRoundedRect(ctx, 180 + nameWidth + 14, 82, 76, 34, 8);
  ctx.fillStyle = 'rgba(245, 158, 11, 0.22)';
  ctx.fill();
  ctx.fillStyle = '#FCD34D';
  ctx.font = '800 20px sans-serif';
  ctx.fillText('PRO', 180 + nameWidth + 30, 106);

  ctx.fillStyle = '#2DD4BF';
  ctx.font = '600 21px sans-serif';
  ctx.fillText(
    isAnswerKey ? 'Official Digialm Answer Key & Rank Analyzer' : 'Official TCS iON CBT Simulator',
    180,
    146
  );

  // Top-right badge (Streak or Verified Official Key pill)
  if (streakDays >= 1) {
    const streakLabel = `🔥 ${streakDays} Day Streak`;
    ctx.font = '800 22px sans-serif';
    const sw = ctx.measureText(streakLabel).width + 40;
    drawRoundedRect(ctx, W - 76 - sw, 86, sw, 48, 24);
    ctx.fillStyle = 'rgba(245, 158, 11, 0.16)';
    ctx.fill();
    ctx.strokeStyle = 'rgba(245, 158, 11, 0.45)';
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.fillStyle = '#FCD34D';
    ctx.fillText(streakLabel, W - 76 - sw + 20, 118);
  } else if (isAnswerKey) {
    const badgeLbl = '✓ VERIFIED KEY';
    ctx.font = '800 18px sans-serif';
    const sw = ctx.measureText(badgeLbl).width + 32;
    drawRoundedRect(ctx, W - 76 - sw, 88, sw, 44, 22);
    ctx.fillStyle = 'rgba(16, 185, 129, 0.16)';
    ctx.fill();
    ctx.strokeStyle = 'rgba(16, 185, 129, 0.45)';
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.fillStyle = '#6EE7B7';
    ctx.fillText(badgeLbl, W - 76 - sw + 16, 116);
  }

  // 3. Test Title & Candidate Box (with Section Chips when Answer Key)
  const hasSecs = isAnswerKey && Array.isArray(sections) && sections.length > 0;
  drawRoundedRect(ctx, 76, 186, W - 152, hasSecs ? 202 : 172, 28);
  ctx.fillStyle = 'rgba(15, 23, 42, 0.88)';
  ctx.fill();
  ctx.strokeStyle = 'rgba(148, 163, 184, 0.22)';
  ctx.lineWidth = 2;
  ctx.stroke();

  ctx.textAlign = 'left';
  ctx.fillStyle = '#2DD4BF';
  drawFittedText(
    ctx,
    `CANDIDATE: ${String(studentName || 'Railway Aspirant').toUpperCase()}`,
    110,
    230,
    W - 220,
    20,
    15,
    '800'
  );

  ctx.fillStyle = '#FFFFFF';
  drawFittedText(ctx, testTitle || 'Railway CBT Examination', 110, 276, W - 220, 32, 20, '800');

  if (shiftMetaLine) {
    ctx.fillStyle = '#94A3B8';
    drawFittedText(ctx, shiftMetaLine, 110, 314, W - 220, 19, 14, '600');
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
      ctx.fillStyle = 'rgba(2, 6, 23, 0.85)';
      ctx.fill();
      ctx.strokeStyle = 'rgba(45, 212, 191, 0.25)';
      ctx.lineWidth = 1.5;
      ctx.stroke();

      const shortName = String(sec.name || 'Sec')
        .replace(/General Intelligence & Reasoning/i, 'Reasoning')
        .replace(/General Awareness/i, 'GA/GK')
        .replace(/General Science/i, 'Science')
        .replace(/Mathematics/i, 'Maths')
        .slice(0, 10);
      const secTotal = sec.total ? `/${sec.total}` : '';
      ctx.textAlign = 'center';
      ctx.fillStyle = '#E2E8F0';
      drawFittedText(ctx, `${shortName}: ${sec.rawScore}${secTotal}`, cx + chipW / 2, cy + 27, chipW - 18, 17, 11, '800');
    });
    ctx.textAlign = 'left';
  }

  // 4. Giant Hero Score Card
  const heroY = hasSecs ? 412 : 390;
  const heroH = 266;
  drawRoundedRect(ctx, 76, heroY, W - 152, heroH, 34);
  const scoreCardGrad = ctx.createLinearGradient(76, heroY, W - 76, heroY + heroH);
  scoreCardGrad.addColorStop(0, 'rgba(13, 148, 136, 0.22)');
  scoreCardGrad.addColorStop(1, 'rgba(16, 185, 129, 0.10)');
  ctx.fillStyle = scoreCardGrad;
  ctx.fill();
  ctx.strokeStyle = 'rgba(45, 212, 191, 0.45)';
  ctx.lineWidth = 2.5;
  ctx.stroke();

  ctx.textAlign = 'center';
  ctx.fillStyle = '#94A3B8';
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
  ctx.fillStyle = '#5EEAD4';
  ctx.font = '900 108px sans-serif';
  ctx.fillText(scoreStr, startX, heroY + 168);

  ctx.fillStyle = '#94A3B8';
  ctx.font = '700 42px sans-serif';
  ctx.fillText(maxStr, startX + sW + 16, heroY + 166);

  // Cutoff Verdict Pill strictly fitted inside card bounds (never clipped!)
  const pillColor =
    cutoffStatus === 'safe'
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

  const pctDisplay = percentile !== null && percentile !== undefined ? `${percentile}%ile` : rankLabel || 'Live Rank';
  const attemptSub =
    skippedCount !== null && skippedCount !== undefined
      ? `${correctCount} Right • ${wrongCount} Wrong • ${skippedCount} Skip`
      : `${correctCount} Correct • ${wrongCount} Wrong`;

  const metrics = [
    {
      label: 'ACCURACY',
      val: `${accuracy}%`,
      sub: attemptSub,
      color: '#34D399',
      x: 76,
      y: gridY,
    },
    {
      label: isAnswerKey ? 'SHIFT RANK & PERCENTILE' : 'PERCENTILE & RANK',
      val: pctDisplay,
      sub: rankLabel && percentile !== null && percentile !== undefined ? rankLabel : 'Crowdsourced Shift Rank',
      color: '#FBBF24',
      x: 76 + boxW + 28,
      y: gridY,
    },
    {
      label: isAnswerKey ? 'EXAM SHIFT' : 'TIME TAKEN',
      val: `${timeTakenText || 'Verified'}`,
      sub: markingLabel || 'Official RRB +1 / -0.33 Rule',
      color: '#C084FC',
      x: 76,
      y: gridY + boxH + 22,
    },
    isAnswerKey && normalizedScore !== null
      ? {
          label: 'NORMALIZED ESTIMATE',
          val: `${normalizedScore}`,
          sub: `${normBoost !== null ? `+${normBoost} Difficulty Gain` : 'Calibrated Benchmark'}`,
          color: '#38BDF8',
          x: 76 + boxW + 28,
          y: gridY + boxH + 22,
        }
      : {
          label: 'EXAM LEVEL',
          val: 'OFFICIAL PYQ',
          sub: 'Bilingual Hindi & English CBT',
          color: '#38BDF8',
          x: 76 + boxW + 28,
          y: gridY + boxH + 22,
        },
  ];

  metrics.forEach((m) => {
    drawRoundedRect(ctx, m.x, m.y, boxW, boxH, 26);
    ctx.fillStyle = 'rgba(15, 23, 42, 0.9)';
    ctx.fill();
    ctx.strokeStyle = 'rgba(51, 65, 85, 0.8)';
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.textAlign = 'left';
    ctx.fillStyle = '#94A3B8';
    ctx.font = '700 18px sans-serif';
    ctx.fillText(m.label, m.x + 26, m.y + 42);

    ctx.fillStyle = m.color;
    drawFittedText(ctx, m.val, m.x + 26, m.y + 98, boxW - 52, 42, 22, '900');

    ctx.fillStyle = '#CBD5E1';
    drawFittedText(ctx, m.sub, m.x + 26, m.y + 134, boxW - 52, 19, 13, '600');
  });

  // 6. Crisp Auto-Fitted Viral Footer Challenge & Clean Checker URL Bar
  const footY = 1094;
  const footH = 182;
  drawRoundedRect(ctx, 76, footY, W - 152, footH, 30);
  const footGrad = ctx.createLinearGradient(76, footY, W - 76, footY + footH);
  footGrad.addColorStop(0, 'rgba(16, 185, 129, 0.22)');
  footGrad.addColorStop(1, 'rgba(20, 184, 166, 0.14)');
  ctx.fillStyle = footGrad;
  ctx.fill();
  ctx.strokeStyle = 'rgba(16, 185, 129, 0.45)';
  ctx.lineWidth = 2;
  ctx.stroke();

  ctx.textAlign = 'center';
  ctx.fillStyle = '#FFFFFF';
  drawFittedText(
    ctx,
    isAnswerKey
      ? '🚂 Check Your RRB Answer Key, Shift Rank & Cut-off Free!'
      : '🚂 Can You Beat My Score in This Railway Shift?',
    W / 2,
    footY + 48,
    W - 210,
    28,
    18,
    '800'
  );

  ctx.fillStyle = '#CBD5E1';
  drawFittedText(
    ctx,
    'Direct Digialm URL • 21 RRB Zones Matrix • 21,525+ Bilingual PYQs',
    W / 2,
    footY + 86,
    W - 210,
    21,
    15,
    '600'
  );

  // Clean Highlighted URL Pill inside Footer — guaranteed centered with zero overflow
  const displayUrl = String(inviteUrl || 'https://railwayprep.com/tools/rrb-answer-key-calculator')
    .split('?')[0]
    .replace(/^https?:\/\//i, '');
  drawRoundedRect(ctx, 118, footY + 108, W - 236, 52, 16);
  ctx.fillStyle = 'rgba(2, 6, 23, 0.72)';
  ctx.fill();
  ctx.strokeStyle = 'rgba(94, 234, 212, 0.45)';
  ctx.lineWidth = 1.5;
  ctx.stroke();

  ctx.fillStyle = '#5EEAD4';
  drawFittedText(ctx, displayUrl, W / 2, footY + 142, W - 280, 24, 15, '800', 'monospace');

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
