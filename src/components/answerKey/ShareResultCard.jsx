import React, { useMemo, useRef, useState } from 'react';
import { Share2, Download, Copy, Check, ShieldCheck } from 'lucide-react';
import { RRB_ZONES } from '../../utils/cutoffCalculator';

/**
 * ShareResultCard — privacy-safe shareable result card.
 *
 * Props:
 *   result: {
 *     examTitle,            // e.g. "RRB NTPC CBT-1"
 *     score, maxMarks,      // raw score
 *     normalised,           // estimated normalised marks (nullable)
 *     rank, rankTotal,      // live rank among checked students (nullable)
 *     category,             // e.g. "OBC" (optional)
 *     zoneCode,             // RRB zone code, resolved via RRB_ZONES (optional)
 *     percentile,           // optional, 0–100
 *   }
 *   shareUrl: string        // link back to the checker (default railwayprep.com)
 *
 * PRIVACY: candidate name / roll number are deliberately NEVER read from
 * `result`, even if present — only score, rank, zone and exam are shared.
 * Renders a styled preview + a 1080×1080 canvas PNG for download /
 * Web Share (file), plus WhatsApp / Telegram / copy-text fallbacks.
 */

const fmt = (n) => (n == null || Number.isNaN(Number(n)) ? '—' : Number(n).toFixed(2).replace(/\.?0+$/, ''));

function drawCard(canvas, d) {
  const S = 1080;
  canvas.width = S; canvas.height = S;
  const ctx = canvas.getContext('2d');
  // Background: deep navy with soft orange/blue glows (Option A identity).
  ctx.fillStyle = '#09090B'; ctx.fillRect(0, 0, S, S);
  const glow = (x, y, r, color) => {
    const g = ctx.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, color); g.addColorStop(1, 'rgba(9,9,11,0)');
    ctx.fillStyle = g; ctx.fillRect(0, 0, S, S);
  };
  glow(950, 60, 560, 'rgba(37,99,235,0.45)');
  glow(60, 1020, 560, 'rgba(16,185,129,0.30)');

  ctx.textAlign = 'center';
  ctx.fillStyle = '#60A5FA';
  ctx.font = '800 38px system-ui, sans-serif';
  ctx.fillText('RAILWAYPREP.COM · @RAILWAYPREP_OFFICIAL', S / 2, 120);

  ctx.fillStyle = '#FFFFFF';
  ctx.font = '800 58px system-ui, sans-serif';
  ctx.fillText(d.examTitle || 'RRB Exam', S / 2, 210, S - 140);

  // Score hero
  ctx.font = '900 230px system-ui, sans-serif';
  ctx.fillText(fmt(d.score), S / 2, 480);
  ctx.fillStyle = '#B9C9D8';
  ctx.font = '700 44px system-ui, sans-serif';
  ctx.fillText(d.maxMarks ? `out of ${d.maxMarks} marks` : 'marks', S / 2, 545);

  // Stat pills row
  const pills = [];
  if (d.normalised != null) pills.push(['Normalised (est.)', fmt(d.normalised)]);
  if (d.rank) pills.push(['Live Rank', `#${d.rank}${d.rankTotal ? ` / ${d.rankTotal}` : ''}`]);
  if (d.percentile != null) pills.push(['Percentile', `${fmt(d.percentile)}%`]);
  const pw = 300, gap = 28, totalW = pills.length * pw + (pills.length - 1) * gap;
  pills.forEach(([label, value], i) => {
    const x = (S - totalW) / 2 + i * (pw + gap), y = 610;
    ctx.fillStyle = 'rgba(255,255,255,0.10)';
    ctx.beginPath(); ctx.roundRect(x, y, pw, 150, 28); ctx.fill();
    ctx.fillStyle = '#FFFFFF'; ctx.font = '900 54px system-ui, sans-serif';
    ctx.fillText(value, x + pw / 2, y + 72, pw - 24);
    ctx.fillStyle = '#B9C9D8'; ctx.font = '700 30px system-ui, sans-serif';
    ctx.fillText(label, x + pw / 2, y + 118, pw - 24);
  });

  const meta = [d.category, d.zoneName].filter(Boolean).join('  ·  ');
  if (meta) {
    ctx.fillStyle = '#E8EEF4'; ctx.font = '700 42px system-ui, sans-serif';
    ctx.fillText(meta, S / 2, 860, S - 140);
  }
  ctx.fillStyle = '#A1A1AA'; ctx.font = '600 32px system-ui, sans-serif';
  ctx.fillText('RailwayPrep.com · @RailwayPrep_Official', S / 2, 970);
  ctx.font = '500 28px system-ui, sans-serif';
  ctx.fillText('Rank among students who checked on RailwayPrep · Normalised marks are an estimate', S / 2, 1020, S - 100);
}

export default function ShareResultCard({ result, shareUrl = 'https://railwayprep.com' }) {
  const canvasRef = useRef(null);
  const [copied, setCopied] = useState(false);
  const [busy, setBusy] = useState(false);

  // Whitelist ONLY shareable fields — name/roll can never leak via props.
  const d = useMemo(() => {
    if (!result) return null;
    const { examTitle, score, maxMarks, normalised, rank, rankTotal, category, zoneCode, percentile } = result;
    return {
      examTitle, score, maxMarks, normalised, rank, rankTotal, category, percentile,
      zoneName: RRB_ZONES.find((z) => z.code === zoneCode)?.name || '',
    };
  }, [result]);

  if (!d || d.score == null) return null;

  const shareText = [
    `My ${d.examTitle || 'RRB'} score: ${fmt(d.score)}${d.maxMarks ? `/${d.maxMarks}` : ''}`,
    d.normalised != null ? `Normalised (est.): ${fmt(d.normalised)}` : '',
    d.rank ? `Live rank: #${d.rank}${d.rankTotal ? ` of ${d.rankTotal} checked` : ''}` : '',
    `Check yours free: ${shareUrl}`,
  ].filter(Boolean).join('\n');

  const makeBlob = () => new Promise((resolve) => {
    drawCard(canvasRef.current, d);
    canvasRef.current.toBlob(resolve, 'image/png');
  });

  const onShareImage = async () => {
    setBusy(true);
    try {
      const blob = await makeBlob();
      const file = new File([blob], 'railwayprep-result.png', { type: 'image/png' });
      if (navigator.canShare?.({ files: [file] })) {
        await navigator.share({ files: [file], text: shareText });
      } else {
        const a = document.createElement('a');
        a.href = URL.createObjectURL(blob);
        a.download = 'railwayprep-result.png';
        a.click();
        URL.revokeObjectURL(a.href);
      }
    } catch { /* user cancelled share sheet */ } finally { setBusy(false); }
  };

  const onCopy = async () => {
    try { await navigator.clipboard.writeText(shareText); setCopied(true); setTimeout(() => setCopied(false), 2000); } catch { /* clipboard blocked */ }
  };

  const btn = 'flex-1 min-h-[44px] rounded-xl text-[13px] sm:text-sm font-black whitespace-nowrap inline-flex items-center justify-center gap-1.5 cursor-pointer px-2';

  return (
    <section aria-label="Share your result" className="rounded-2xl bg-white dark:bg-[#18181B] border border-[#E2E8F0] dark:border-[#27272A] p-4 space-y-3 shadow-sm">
      <h3 className="text-sm font-bold text-[#0F172A] dark:text-[#FAFAFA] inline-flex items-center gap-1.5">
        <Share2 className="w-4 h-4 text-[#2563EB] dark:text-[#60A5FA]" /> Share Rank Card on WhatsApp / Telegram
      </h3>

      {/* Styled preview (mirrors the PNG) */}
      <div className="rounded-2xl bg-[#09090B] border border-[#27272A] text-center px-4 py-5 space-y-1 rp-keep-dark">
        <div className="text-[10px] font-bold tracking-widest text-[#60A5FA]">RAILWAYPREP.COM · @RAILWAYPREP_OFFICIAL</div>
        <div className="text-white rp-keep-white font-black text-base">{d.examTitle || 'RRB Exam'}</div>
        <div className="text-white rp-keep-white font-black text-5xl leading-none pt-1">{fmt(d.score)}</div>
        <div className="text-[#B9C9D8] text-xs font-bold">{d.maxMarks ? `out of ${d.maxMarks} marks` : 'marks'}</div>
        <div className="flex flex-wrap justify-center gap-2 pt-2">
          {d.normalised != null && <span className="rounded-lg bg-white/10 text-white rp-keep-white text-xs font-bold px-2.5 py-1.5">Normalised (est.) {fmt(d.normalised)}</span>}
          {d.rank ? <span className="rounded-lg bg-white/10 text-white rp-keep-white text-xs font-bold px-2.5 py-1.5">Live Rank #{d.rank}{d.rankTotal ? ` / ${d.rankTotal}` : ''}</span> : null}
          {d.percentile != null && <span className="rounded-lg bg-white/10 text-white rp-keep-white text-xs font-bold px-2.5 py-1.5">{fmt(d.percentile)} percentile</span>}
        </div>
        {[d.category, d.zoneName].filter(Boolean).length > 0 && (
          <div className="text-[#E8EEF4] text-xs font-bold pt-1">{[d.category, d.zoneName].filter(Boolean).join(' · ')}</div>
        )}
      </div>

      <div className="flex gap-2">
        <button type="button" onClick={onShareImage} disabled={busy}
          className={`${btn} bg-[#C24E0A] hover:bg-[#B34A08] disabled:opacity-60 text-white rp-keep-white`}>
          <Download className="w-4 h-4" /> {busy ? 'Preparing…' : 'Share image'}
        </button>
        <a className={`${btn} bg-[#1E7A46] text-white rp-keep-white`} target="_blank" rel="noreferrer"
          href={`https://wa.me/?text=${encodeURIComponent(shareText)}`}>WhatsApp</a>
        <a className={`${btn} bg-[#1D6FB8] text-white rp-keep-white`} target="_blank" rel="noreferrer"
          href={`https://t.me/share/url?url=${encodeURIComponent(shareUrl)}&text=${encodeURIComponent(shareText)}`}>Telegram</a>
        <button type="button" onClick={onCopy} aria-label="Copy result text"
          className="min-h-[44px] w-11 rounded-xl border border-[#DFE3E8] text-[#102A43] inline-flex items-center justify-center cursor-pointer">
          {copied ? <Check className="w-4 h-4 text-[#1E7A46]" /> : <Copy className="w-4 h-4" />}
        </button>
      </div>

      <p className="text-[11px] text-[#5B6570] leading-relaxed inline-flex items-start gap-1.5">
        <ShieldCheck className="w-3.5 h-3.5 text-[#1E7A46] shrink-0 mt-px" />
        <span>Only your score, rank, zone and exam are shared — never your name or roll number. Rank is among students who checked on RailwayPrep; normalised marks are an estimate.</span>
      </p>
      <canvas ref={canvasRef} className="hidden" aria-hidden="true" />
    </section>
  );
}
