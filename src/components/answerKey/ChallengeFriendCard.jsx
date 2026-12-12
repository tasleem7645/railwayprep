import React, { useState } from 'react';
import { Swords, Send, Copy, Check, ShieldCheck } from 'lucide-react';

/**
 * ChallengeFriendCard — Stitch design navy card: "Challenge a friend:
 * My score X, Live Rank #Y. Can you beat it?" WhatsApp / Telegram /
 * copy-link. The deep link carries only score + rank + exam (built by
 * buildRankCompareUrl) — name and roll number are never shared. The
 * friend lands on the checker with a challenge banner and compares
 * after pasting their own answer key link.
 *
 * Props: score, maxMarks, rank, rankTotal, examTitle, challengeUrl.
 */

const fmt = (n) => (n == null || Number.isNaN(Number(n)) ? '—' : Number(n).toFixed(2).replace(/\.?0+$/, ''));

export default function ChallengeFriendCard({ score, maxMarks, rank, rankTotal, examTitle, challengeUrl }) {
  const [copied, setCopied] = useState(false);
  if (score == null || !challengeUrl) return null;

  const rankLine = rank ? `, Live Rank #${rank}${rankTotal ? ` of ${Number(rankTotal).toLocaleString('en-IN')} checked` : ''}` : '';
  const headline = `My score ${fmt(score)}${maxMarks ? `/${maxMarks}` : ''}${rankLine}. Can you beat it?`;
  const shareText = [
    `${examTitle || 'RRB Exam'} — my score is ${fmt(score)}${maxMarks ? `/${maxMarks}` : ''}${rank ? `, live rank #${rank}` : ''}. Check your own score and compare.`,
    'Paste your answer key link and compare your score & rank free:',
    challengeUrl,
  ].join('\n');

  const openShare = (url) => window.open(url, '_blank', 'noopener,noreferrer');
  const onWhatsApp = () => openShare(`https://api.whatsapp.com/send?text=${encodeURIComponent(shareText)}`);
  const onTelegram = () => openShare(
    `https://t.me/share/url?url=${encodeURIComponent(challengeUrl)}&text=${encodeURIComponent(shareText.split('\n')[0])}`
  );
  const onCopy = async () => {
    try {
      await navigator.clipboard.writeText(shareText);
      setCopied(true);
      setTimeout(() => setCopied(false), 2200);
    } catch { /* clipboard unavailable */ }
  };

  return (
    <section aria-label="Challenge a friend" className="rp-keep-dark rounded-2xl bg-[#102A43] p-4 sm:p-5 space-y-3.5">
      <h3 className="text-base sm:text-lg font-black text-white leading-snug inline-flex items-start gap-2">
        <Swords className="w-5 h-5 text-[#F5A25D] shrink-0 mt-0.5" aria-hidden="true" />
        <span>Challenge a friend: {headline}</span>
      </h3>
      <p className="text-[12.5px] text-[#B9C9D8] leading-relaxed">
        Send this challenge — your friend pastes their answer key link and sees head-to-head who scored more.
      </p>
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={onWhatsApp}
          className="min-h-[44px] px-4 py-2.5 rounded-xl bg-[#1E7A46] hover:bg-[#18663B] text-white rp-keep-white text-sm font-extrabold inline-flex items-center gap-2 cursor-pointer transition-colors"
        >
          <Send className="w-4 h-4" aria-hidden="true" /> WhatsApp
        </button>
        <button
          type="button"
          onClick={onTelegram}
          className="min-h-[44px] px-4 py-2.5 rounded-xl bg-[#3D5A76] hover:bg-[#33506A] text-white rp-keep-white text-sm font-extrabold inline-flex items-center gap-2 cursor-pointer transition-colors"
        >
          <Send className="w-4 h-4" aria-hidden="true" /> Telegram
        </button>
        <button
          type="button"
          onClick={onCopy}
          className="min-h-[44px] px-4 py-2.5 rounded-xl bg-white/10 border border-white/25 text-white rp-keep-white text-sm font-extrabold inline-flex items-center gap-2 cursor-pointer transition-colors"
        >
          {copied ? <Check className="w-4 h-4" aria-hidden="true" /> : <Copy className="w-4 h-4" aria-hidden="true" />}
          {copied ? 'Copied!' : 'Copy link'}
        </button>
      </div>
      <p className="text-[11.5px] text-[#8FA6BA] inline-flex items-center gap-1.5">
        <ShieldCheck className="w-3.5 h-3.5" aria-hidden="true" />
        No name or roll number is shared — only score, rank and exam.
      </p>
    </section>
  );
}
