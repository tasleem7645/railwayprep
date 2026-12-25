import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowRight, BadgeCheck, BookOpen, CalendarDays, Check, ChevronDown, ClipboardCheck,
  Copy, ExternalLink, ListChecks, Newspaper, Play, Search, Send, Trophy, UserPlus,
} from 'lucide-react';
import { Chip, SectionHeading } from './VisualBits';
import { ALP_CBAT_SCORECARD, ALP_CBAT_ZONES } from '../data/alpCbatResultData';
import { SEO_CARD } from './SeoTemplateShell';

// Roll-number check + zone-wise shortlisted list for ALP CEN 01/2025 CBAT.
// Lists are extracted from each zone's official result PDF (see
// src/data/alpCbatShortlist.js) and loaded lazily so the page bundle
// stays light. The official PDF is always the final word.
let shortlistPromise = null;
function loadShortlist() {
  if (!shortlistPromise) {
    shortlistPromise = import('../data/alpCbatShortlist').then((m) => m.ALP_CBAT_SHORTLIST);
  }
  return shortlistPromise;
}

const OUT_ZONES = ALP_CBAT_ZONES.filter((z) => z.status === 'out');
const AWAITED_ZONES = ALP_CBAT_ZONES.filter((z) => z.status === 'awaited');
const TOTAL_SHORTLISTED = OUT_ZONES.reduce((n, z) => n + (z.shortlisted || 0), 0);

const TILE_CLS = 'flex items-start gap-3 rounded-xl border border-[#DFE3E8] dark:border-[#252B3B] bg-white dark:bg-[#141822] p-3.5 hover:border-[#EA580C]/60 transition-colors text-left w-full';
const TILE_TITLE_CLS = 'block text-[14.5px] font-extrabold text-[#111827] dark:text-[#F8FAFC]';
const TILE_SUB_CLS = 'block mt-0.5 text-[13px] leading-snug text-[#475569] dark:text-[#94A3B8]';

// Conversion funnel shown when a roll number is not in the DV list (and a
// shorter version for awaited zones): every tile is a real, existing
// RailwayPrep feature, ordered signup -> practice -> daily habit -> notes
// -> checker -> updates.
function NextAttemptTiles({ onOpenAuth, user, compact = false }) {
  const tiles = [
    {
      icon: Play, href: '/mock-tests?exam=alp',
      title: 'Start a free ALP mock test now',
      sub: 'CBT-1 & CBT-2 bilingual shift papers with instant analysis',
    },
    {
      icon: CalendarDays, href: '/daily-quiz',
      title: "Today's Daily Quiz",
      sub: '10 bilingual questions in 10 minutes — build a daily streak',
    },
    {
      icon: Newspaper, href: '/current-affairs',
      title: 'Daily Current Affairs',
      sub: 'Fresh capsule every morning for GA marks',
    },
    {
      icon: BookOpen, href: '/notes',
      title: 'Smart Notes',
      sub: 'Maths, Reasoning & Science chapters, exam-oriented',
    },
    {
      icon: ClipboardCheck, href: '/tools/rrb-alp-answer-key-calculator',
      title: 'Answer Key Checker',
      sub: 'For CBT stages — score, rank & expected cutoff',
    },
    {
      icon: Send, href: 'https://t.me/RailwayPrep_Official', external: true,
      title: 'Join Telegram for updates',
      sub: 'Next ALP vacancy, result & DV updates on @RailwayPrep_Official',
    },
  ];
  const shown = compact ? tiles.filter((t) => t.external || t.href === '/daily-quiz') : tiles;
  return (
    <div className="mt-4">
      {!user && (
        <div className="rounded-xl border border-[#EA580C]/40 bg-[#FFF7ED] dark:bg-[#2A1503] p-4 flex flex-wrap items-center gap-3 justify-between">
          <p className="text-[14.5px] text-[#475569] dark:text-[#CBD5E1] leading-relaxed max-w-xl">
            <strong className="text-[#111827] dark:text-[#F8FAFC]">Create your free account</strong> — your mock-test rank, streak, weak topics and progress stay saved, and result updates for your exam reach you first.
          </p>
          {onOpenAuth ? (
            <button
              type="button"
              onClick={() => onOpenAuth('signup')}
              className="inline-flex items-center gap-2 min-h-[44px] bg-[#EA580C] hover:bg-[#C24E0A] transition-colors text-white rp-keep-white font-extrabold text-[14px] px-5 py-2.5 rounded-xl"
            >
              <UserPlus className="w-4 h-4" aria-hidden="true" /> Sign up free
            </button>
          ) : (
            <a
              href="/signup"
              className="inline-flex items-center gap-2 min-h-[44px] bg-[#EA580C] hover:bg-[#C24E0A] transition-colors text-white rp-keep-white font-extrabold text-[14px] px-5 py-2.5 rounded-xl"
            >
              <UserPlus className="w-4 h-4" aria-hidden="true" /> Sign up free
            </a>
          )}
        </div>
      )}
      <div className="mt-3 grid grid-cols-1 sm:grid-cols-2 gap-3">
        {shown.map((t) => (
          <a
            key={t.title}
            href={t.href}
            {...(t.external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
            className={TILE_CLS}
          >
            <t.icon className="w-5 h-5 shrink-0 mt-0.5 text-[#C24E0A]" aria-hidden="true" />
            <span className="min-w-0">
              <span className={TILE_TITLE_CLS}>{t.title}</span>
              <span className={TILE_SUB_CLS}>{t.sub}</span>
            </span>
            <ArrowRight className="w-4 h-4 shrink-0 ml-auto mt-1 text-[#94A3B8]" aria-hidden="true" />
          </a>
        ))}
      </div>
    </div>
  );
}

export function AlpCbatRollCheck({ onOpenAuth = null, user = null } = {}) {
  const [zoneName, setZoneName] = useState(OUT_ZONES[0]?.name || '');
  const [roll, setRoll] = useState('');
  const [result, setResult] = useState(null); // { found | awaited, zone, roll }
  const [error, setError] = useState('');
  const [checking, setChecking] = useState(false);
  const [copied, setCopied] = useState(false);
  const resultRef = useRef(null);

  const zone = ALP_CBAT_ZONES.find((z) => z.name === zoneName);
  const resultZone = result ? ALP_CBAT_ZONES.find((z) => z.name === result.zone) : null;

  // Celebration confetti (canvas-confetti already ships with the site for
  // quiz/test results) + bring the result card into view so floating
  // overlays never hide the outcome. Reduced-motion users get no confetti.
  useEffect(() => {
    if (!result) return undefined;
    const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    const t = setTimeout(() => {
      resultRef.current?.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'start' });
    }, 60);
    if (result.found && !reduced) {
      import('canvas-confetti')
        .then(({ default: confetti }) => {
          const opts = { spread: 75, startVelocity: 38, ticks: 180, zIndex: 60, disableForReducedMotion: true };
          confetti({ ...opts, particleCount: 90, origin: { x: 0.5, y: 0.65 } });
          setTimeout(() => confetti({ ...opts, particleCount: 55, angle: 60, origin: { x: 0, y: 0.75 } }), 220);
          setTimeout(() => confetti({ ...opts, particleCount: 55, angle: 120, origin: { x: 1, y: 0.75 } }), 380);
        })
        .catch(() => {});
    }
    return () => clearTimeout(t);
  }, [result]);

  async function handleCheck(event) {
    event.preventDefault();
    const cleaned = roll.replace(/\D/g, '');
    setResult(null);
    setCopied(false);
    if (zone?.status === 'awaited') {
      setError('');
      setResult({ awaited: true, zone: zoneName, roll: cleaned });
      return;
    }
    if (cleaned.length !== 16) {
      setError('Enter your full 16-digit roll number.');
      return;
    }
    setError('');
    setChecking(true);
    try {
      const lists = await loadShortlist();
      const list = lists[zoneName] || [];
      setResult({ found: list.includes(cleaned), zone: zoneName, roll: cleaned });
    } catch {
      setError('The list could not be loaded. Please open your zone official PDF below.');
    } finally {
      setChecking(false);
    }
  }

  const shareText = result?.found
    ? `I am shortlisted for RRB ALP DV (CEN 01/2025), ${result.zone} — check your roll number: https://railwayprep.com/rrb-alp-result`
    : '';

  async function handleCopyShare() {
    try {
      await navigator.clipboard.writeText(shareText);
      setCopied(true);
    } catch {
      setCopied(false);
    }
  }

  return (
    <section id="alp-cbat-roll-check" className={`mt-5 ${SEO_CARD} p-5 sm:p-6 scroll-mt-24`} aria-label="Check your roll number in the DV shortlist">
      <SectionHeading
        icon={Search}
        eyebrow="DV shortlist · CEN 01/2025"
        title="Check your roll number"
        sub={`${TOTAL_SHORTLISTED.toLocaleString('en-IN')} candidates shortlisted for Document Verification across ${OUT_ZONES.length} RRB regions. Select your zone and enter your 16-digit roll number.`}
      />
      <form onSubmit={handleCheck} className="mt-4 grid grid-cols-1 sm:grid-cols-[1fr_1.4fr_auto] gap-3">
        <label className="block">
          <span className="block text-[13px] font-semibold text-[#475569] dark:text-[#94A3B8] mb-1.5">Your RRB zone</span>
          <select
            value={zoneName}
            onChange={(e) => { setZoneName(e.target.value); setResult(null); }}
            className="w-full min-h-[48px] rounded-xl border border-[#DFE3E8] dark:border-[#252B3B] bg-white dark:bg-[#141822] px-3.5 text-[15px] font-semibold text-[#111827] dark:text-[#F8FAFC]"
          >
            <optgroup label="Result out">
              {OUT_ZONES.map((z) => (
                <option key={z.name} value={z.name}>{z.name} ({z.shortlisted.toLocaleString('en-IN')} shortlisted)</option>
              ))}
            </optgroup>
            <optgroup label="Result awaited">
              {AWAITED_ZONES.map((z) => (
                <option key={z.name} value={z.name}>{z.name} (result awaited)</option>
              ))}
            </optgroup>
          </select>
        </label>
        <label className="block">
          <span className="block text-[13px] font-semibold text-[#475569] dark:text-[#94A3B8] mb-1.5">Roll number (16 digits)</span>
          <input
            value={roll}
            onChange={(e) => { setRoll(e.target.value.replace(/\D/g, '').slice(0, 16)); setResult(null); setError(''); }}
            inputMode="numeric"
            autoComplete="off"
            placeholder="e.g. 1612542600139151"
            className="w-full min-h-[48px] rounded-xl border border-[#DFE3E8] dark:border-[#252B3B] bg-white dark:bg-[#141822] px-3.5 text-[15px] font-semibold tabular-nums text-[#111827] dark:text-[#F8FAFC] placeholder:font-normal placeholder:text-[#94A3B8]"
          />
        </label>
        <div className="flex items-end">
          <button
            type="submit"
            disabled={checking}
            className="inline-flex items-center justify-center gap-2 w-full sm:w-auto min-h-[48px] bg-[#EA580C] hover:bg-[#C24E0A] disabled:opacity-60 transition-colors text-white rp-keep-white font-extrabold text-[15px] px-6 py-3 rounded-xl"
          >
            <Search className="w-5 h-5" aria-hidden="true" /> {checking ? 'Checking…' : 'Check'}
          </button>
        </div>
      </form>
      {error && <p className="mt-3 text-[14px] font-semibold text-[#B91C1C] dark:text-[#FCA5A5]">{error}</p>}
      {result && result.found && (
        <div ref={resultRef} className="rp-congrats-pop mt-4 rounded-2xl border-2 border-[#16A34A]/50 bg-[#F0FDF4] dark:bg-[#052E16] p-5 sm:p-6 text-center scroll-mt-24" role="status">
          <style>{`@keyframes rpCongratsPop{0%{transform:scale(.96);opacity:0}60%{transform:scale(1.015);opacity:1}100%{transform:scale(1);opacity:1}}.rp-congrats-pop{animation:rpCongratsPop .45s ease-out}@keyframes rpTrophyBounce{0%,100%{transform:translateY(0) rotate(-4deg)}50%{transform:translateY(-7px) rotate(4deg)}}.rp-trophy{animation:rpTrophyBounce 1.1s ease-in-out 3}@media (prefers-reduced-motion: reduce){.rp-congrats-pop,.rp-trophy{animation:none}}`}</style>
          <Trophy className="rp-trophy mx-auto w-12 h-12 text-[#C24E0A]" aria-hidden="true" />
          <p className="mt-2 text-[26px] sm:text-[30px] leading-tight font-extrabold text-[#15803D] dark:text-[#4ADE80]">
            Congratulations!
          </p>
          <p className="mt-1.5 text-[16px] font-bold text-[#111827] dark:text-[#F8FAFC]">
            You are shortlisted for Document Verification
          </p>
          <p className="mt-2 text-[14.5px] text-[#334155] dark:text-[#CBD5E1] leading-relaxed max-w-xl mx-auto">
            Roll number <strong className="tabular-nums">{result.roll}</strong> is in the {result.zone} CEN 01/2025 CBAT DV shortlist. Confirm in the{' '}
            <a href={resultZone?.url} target="_blank" rel="noopener noreferrer" className="font-bold text-[#C24E0A] dark:text-[#FB923C] hover:underline">official {result.zone} result PDF</a>{' '}
            — the official PDF is final.
          </p>
          <div className="mt-4 text-left max-w-xl mx-auto rounded-xl bg-white/70 dark:bg-[#141822]/70 border border-[#16A34A]/30 p-4">
            <p className="text-[14px] font-extrabold text-[#111827] dark:text-[#F8FAFC]">Your next steps</p>
            <ol className="mt-2 space-y-1.5 text-[14px] leading-relaxed text-[#334155] dark:text-[#CBD5E1] list-decimal pl-5">
              <li>DV e-call letter: your date, reporting time and venue will come by email/SMS and on your zone RRB website.</li>
              <li>Keep originals + two sets of self-attested copies ready — see the <a href="#alp-cbat-dv-checklist" className="font-bold text-[#C24E0A] dark:text-[#FB923C] hover:underline">DV &amp; Medical checklist</a> on this page.</li>
              <li>Medical Examination (A-1 standard) follows DV at the nominated Railway Hospital.</li>
              <li>Download your CBAT scorecard from the <a href={ALP_CBAT_SCORECARD.loginUrl} target="_blank" rel="noopener noreferrer" className="font-bold text-[#C24E0A] dark:text-[#FB923C] hover:underline">official Digialm login</a> — live {ALP_CBAT_SCORECARD.scorecardFrom}, for {ALP_CBAT_SCORECARD.scorecardDays} days.</li>
            </ol>
          </div>
          <div className="mt-4 flex flex-wrap justify-center gap-2.5">
            <a
              href={`https://wa.me/?text=${encodeURIComponent(shareText)}`}
              target="_blank" rel="noopener noreferrer"
              className="inline-flex items-center gap-2 min-h-[44px] bg-[#16A34A] hover:bg-[#15803D] transition-colors text-white rp-keep-white font-extrabold text-[14px] px-5 py-2.5 rounded-xl"
            >
              Share on WhatsApp
            </a>
            <a
              href={`https://t.me/share/url?url=${encodeURIComponent('https://railwayprep.com/rrb-alp-result')}&text=${encodeURIComponent(shareText)}`}
              target="_blank" rel="noopener noreferrer"
              className="inline-flex items-center gap-2 min-h-[44px] bg-white dark:bg-[#141822] border border-[#DFE3E8] dark:border-[#252B3B] hover:border-[#EA580C]/60 transition-colors text-[#111827] dark:text-[#F8FAFC] font-bold text-[14px] px-5 py-2.5 rounded-xl"
            >
              <Send className="w-4 h-4 text-[#C24E0A]" aria-hidden="true" /> Telegram
            </a>
            <button
              type="button"
              onClick={handleCopyShare}
              className="inline-flex items-center gap-2 min-h-[44px] bg-white dark:bg-[#141822] border border-[#DFE3E8] dark:border-[#252B3B] hover:border-[#EA580C]/60 transition-colors text-[#111827] dark:text-[#F8FAFC] font-bold text-[14px] px-5 py-2.5 rounded-xl"
            >
              {copied ? <Check className="w-4 h-4 text-[#16A34A]" aria-hidden="true" /> : <Copy className="w-4 h-4 text-[#C24E0A]" aria-hidden="true" />}
              {copied ? 'Copied!' : 'Copy message'}
            </button>
          </div>
          {!user && onOpenAuth && (
            <p className="mt-4 text-[13.5px] text-[#475569] dark:text-[#94A3B8]">
              <button type="button" onClick={() => onOpenAuth('signup')} className="font-bold text-[#C24E0A] dark:text-[#FB923C] hover:underline">
                Create a free account
              </button>{' '}
              to save your progress and get DV updates for your exam.
            </p>
          )}
        </div>
      )}
      {result && result.awaited && (
        <div ref={resultRef} className="mt-4 rounded-2xl border border-[#F59E0B]/50 bg-[#FFFBEB] dark:bg-[#2A1D03] p-5 scroll-mt-24" role="status">
          <p className="text-[18px] font-extrabold text-[#111827] dark:text-[#F8FAFC]">
            {result.zone} result is still awaited
          </p>
          <p className="mt-1.5 text-[14.5px] text-[#475569] dark:text-[#CBD5E1] leading-relaxed">
            The DV shortlist for {result.zone} has not been published yet, so there is nothing to check against right now — this does not mean you are not selected. {OUT_ZONES.length} of 20 regions are out so far; the remaining {AWAITED_ZONES.length} will follow zone-wise. Watch the{' '}
            <a href={resultZone?.url} target="_blank" rel="noopener noreferrer" className="font-bold text-[#C24E0A] dark:text-[#FB923C] hover:underline">official {result.zone} website</a>,
            and join free below so the update reaches you the day it comes.
          </p>
          <NextAttemptTiles onOpenAuth={onOpenAuth} user={user} compact />
        </div>
      )}
      {result && !result.found && !result.awaited && (
        <div ref={resultRef} className="mt-4 rounded-2xl border border-[#DFE3E8] dark:border-[#252B3B] bg-[#F8FAFC] dark:bg-[#1A202C] p-5 scroll-mt-24" role="status">
          <p className="text-[18px] font-extrabold text-[#111827] dark:text-[#F8FAFC]">
            Not in this zone's DV list
          </p>
          <p className="mt-1.5 text-[14.5px] text-[#475569] dark:text-[#CBD5E1] leading-relaxed">
            Roll number <strong className="tabular-nums">{result.roll}</strong> is not in the {result.zone} shortlist. Before you conclude anything, please re-check three things:
          </p>
          <ol className="mt-2 space-y-1 text-[14px] leading-relaxed text-[#475569] dark:text-[#CBD5E1] list-decimal pl-5">
            <li>You selected the RRB zone you actually applied under.</li>
            <li>All 16 digits of the roll number are correct, with no digit swapped.</li>
            <li>Confirm in the <a href={resultZone?.url} target="_blank" rel="noopener noreferrer" className="font-bold text-[#C24E0A] dark:text-[#FB923C] hover:underline">official {result.zone} result PDF</a> — the official PDF is final.</li>
          </ol>
          <p className="mt-3 text-[14.5px] text-[#475569] dark:text-[#CBD5E1] leading-relaxed">
            {AWAITED_ZONES.length} zones are still awaited — if you applied under one of them, your list is not out yet. And if this attempt did not go your way: one result does not decide your selection. The candidates who clear the next cycle start preparing today, and everything below is free.
          </p>
          <h3 className="mt-5 text-[16px] font-extrabold text-[#111827] dark:text-[#F8FAFC]">Your next-attempt plan — start today, free</h3>
          <NextAttemptTiles onOpenAuth={onOpenAuth} user={user} />
        </div>
      )}
      <p className="mt-3 text-[13px] text-[#64748B] dark:text-[#94A3B8]">
        Lists are taken from each zone's official CEN 01/2025 CBAT result PDF. If your zone is marked awaited, its list is not published yet.
      </p>
    </section>
  );
}

export function AlpCbatZoneListPanel({ zoneName, onClose }) {
  const [lists, setLists] = useState(null);
  const [filter, setFilter] = useState('');
  const zone = OUT_ZONES.find((z) => z.name === zoneName);

  React.useEffect(() => {
    let cancelled = false;
    setLists(null);
    setFilter('');
    loadShortlist()
      .then((data) => { if (!cancelled) setLists(data); })
      .catch(() => { if (!cancelled) setLists({}); });
    return () => { cancelled = true; };
  }, [zoneName]);

  const rolls = useMemo(() => {
    const all = lists?.[zoneName] || [];
    const q = filter.replace(/\D/g, '');
    return q ? all.filter((r) => r.includes(q)) : all;
  }, [lists, zoneName, filter]);

  if (!zone) return null;

  return (
    <div id="alp-cbat-zone-list" className={`mt-4 ${SEO_CARD} p-4 sm:p-5 scroll-mt-24`}>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h3 className="flex items-center gap-2 text-[16px] font-extrabold text-[#111827] dark:text-[#F8FAFC]">
          <ListChecks className="w-5 h-5 text-[#C24E0A]" aria-hidden="true" />
          {zone.name} — shortlisted roll numbers
          <Chip tone="green" icon={BadgeCheck}>{zone.shortlisted.toLocaleString('en-IN')} for DV</Chip>
        </h3>
        <button
          type="button"
          onClick={onClose}
          className="inline-flex items-center gap-1 min-h-[40px] px-3 rounded-lg border border-[#DFE3E8] dark:border-[#252B3B] text-[13.5px] font-bold text-[#111827] dark:text-[#F8FAFC]"
        >
          Close <ChevronDown className="w-4 h-4 rotate-180" aria-hidden="true" />
        </button>
      </div>
      <div className="mt-3 flex flex-wrap items-center gap-3">
        <input
          value={filter}
          onChange={(e) => setFilter(e.target.value.replace(/\D/g, '').slice(0, 16))}
          inputMode="numeric"
          autoComplete="off"
          placeholder="Search in this list…"
          aria-label={`Search roll numbers in ${zone.name} list`}
          className="min-h-[44px] flex-1 min-w-[180px] rounded-xl border border-[#DFE3E8] dark:border-[#252B3B] bg-white dark:bg-[#141822] px-3.5 text-[14.5px] font-semibold tabular-nums text-[#111827] dark:text-[#F8FAFC] placeholder:font-normal placeholder:text-[#94A3B8]"
        />
        <a href={zone.url} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 font-bold text-[14px] text-[#C24E0A] dark:text-[#FB923C] hover:underline">
          Official PDF <ExternalLink className="w-4 h-4" aria-hidden="true" />
        </a>
      </div>
      {!lists ? (
        <p className="mt-4 text-[14.5px] text-[#475569] dark:text-[#94A3B8]">Loading list…</p>
      ) : rolls.length === 0 ? (
        <p className="mt-4 text-[14.5px] text-[#475569] dark:text-[#94A3B8]">No roll number in this list matches your search.</p>
      ) : (
        <>
          <p className="mt-3 text-[13px] text-[#64748B] dark:text-[#94A3B8]">
            Showing {rolls.length.toLocaleString('en-IN')} of {zone.shortlisted.toLocaleString('en-IN')} roll numbers, in ascending order as published (not merit order).
          </p>
          <div className="mt-2 max-h-[420px] overflow-y-auto rounded-xl border border-[#E5E7EB] dark:border-[#252B3B] p-3">
            <ol className="grid grid-cols-1 min-[420px]:grid-cols-2 lg:grid-cols-3 gap-x-4 gap-y-1.5">
              {rolls.map((r) => (
                <li key={r} className="text-[13.5px] tabular-nums font-medium text-[#111827] dark:text-[#F8FAFC]">{r}</li>
              ))}
            </ol>
          </div>
        </>
      )}
    </div>
  );
}
