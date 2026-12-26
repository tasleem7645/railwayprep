import React, { useState } from 'react';
import { ArrowRight, BarChart3, BookOpen, CalendarCheck2, Crown, LogIn, Send, Share2, ShieldCheck, Target, X } from 'lucide-react';
import { trackEvent } from '../analytics';
import TelegramCta from './TelegramCta';

const NOTES_BY_SECTION = [
  [/math|quant|arithmetic/i, { href: '/notes/maths', route: 'notes/maths', label: 'Maths notes' }],
  [/reason|intelligence/i, { href: '/notes/reasoning', route: 'notes/reasoning', label: 'Reasoning notes' }],
  [/science|physics|chemistry|biology/i, { href: '/notes/science', route: 'notes/science', label: 'Science notes' }],
  [/awareness|gk|current|general/i, { href: '/notes/general-awareness', route: 'notes/general-awareness', label: 'General Awareness notes' }],
];

export function AnswerKeyHowItWorks() {
  const steps = [
    ['1. Open your response sheet', 'Log in on the official RRB Digialm portal and open Candidate Response.'],
    ['2. Paste the link or upload the file', 'Copy the response-sheet URL, or upload the saved .HTML file. No login is needed to check your score.'],
    ['3. See score, rank and next steps', 'Get marks after negative marking, section analysis, an expected-cutoff estimate and practice links.'],
  ];
  return (
    <section aria-label="How the answer key checker works" className="rounded-2xl border border-[#DFE3E8] dark:border-[#252B3B] bg-white dark:bg-[#141822] p-4 sm:p-5 shadow-xs min-w-0">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 className="text-lg font-bold text-[#102A43] dark:text-[#F8FAFC]">How it works</h3>
        <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#16A34A] dark:text-emerald-400">
          <ShieldCheck className="h-4 w-4" /> Free to check · No login needed
        </span>
      </div>
      <div className="mt-4 grid gap-3 sm:grid-cols-3">
        {steps.map(([title, body]) => (
          <div key={title} className="rounded-xl border border-[#DFE3E8] dark:border-[#252B3B] bg-[#F7F9FB] dark:bg-[#0B0E14] p-4">
            <div className="font-bold text-[#102A43] dark:text-[#F8FAFC]">{title}</div>
            <p className="mt-1 text-sm leading-relaxed text-[#5B6570] dark:text-slate-400">{body}</p>
          </div>
        ))}
      </div>
      <p className="mt-3 text-sm text-[#5B6570]">
        Your name, roll number and centre stay in your browser. Only anonymous shift score statistics are used for rank comparison.
      </p>
    </section>
  );
}

export default function AnswerKeyFunnel({
  result,
  rankReport,
  category,
  user,
  hasPassPro,
  passProQuote,
  examPreset,
  onOpenAuth,
  onOpenPassPro,
  onNavigateRoute,
  onShareWhatsApp,
  onShareTelegram,
}) {
  const [loginDismissed, setLoginDismissed] = useState(() => {
    try { return sessionStorage.getItem('rp_ak_login_dismissed') === '1'; } catch { return false; }
  });
  if (!result) return null;

  const score = result.meritSummary?.rawScore ?? result.rawScore;
  const maxMarks = result.meritSummary?.maxMarks ?? result.maxMarks ?? result.totalQuestions;
  const threshold = rankReport?.threshold;
  const participants = rankReport?.shiftStats?.total_in_shift || rankReport?.multidimStats?.exam_total || 0;
  const shiftRank = rankReport?.shiftStats?.overall_rank;
  const weak = result.weakestSection || '';
  const notes = NOTES_BY_SECTION.find(([re]) => re.test(weak))?.[1];
  const go = (route) => (e) => {
    if (onNavigateRoute) { e.preventDefault(); onNavigateRoute(route); window.scrollTo({ top: 0, behavior: 'smooth' }); }
  };

  return (
    <section aria-label="Your result and next steps" className="rounded-lg border border-[#DFE3E8] dark:border-[#252B3B] bg-white dark:bg-[#141822] p-4 sm:p-5 shadow-sm space-y-4 min-w-0">
      <div>
        <h3 className="text-lg font-bold text-[#102A43]">Your result and next steps</h3>
        <p className="mt-1 text-sm text-[#5B6570]">
          Score <strong className="text-[#1C2733]">{Number(score).toFixed(2)} / {maxMarks}</strong>
          {result.accuracy != null && <> · Accuracy <strong className="text-[#1C2733]">{result.accuracy}%</strong></>}
          {threshold != null && (
            <> · Expected {category} zone cutoff estimate (not official):{' '}
              <strong className="text-[#1C2733]">{threshold}</strong>
              {Number(score) >= Number(threshold) ? ' — your score is at or above this estimate.' : ' — your score is below this estimate.'}
            </>
          )}
        </p>
        {participants > 0 && (
          <p className="mt-1 text-sm text-[#5B6570]">
            Rank estimate based on <strong className="text-[#1C2733]">{participants.toLocaleString('en-IN')} students</strong> who checked this shift here
            {shiftRank ? <> · your shift rank <strong className="text-[#1C2733]">#{shiftRank}</strong></> : null}.
            Rank and cutoff are estimates, not official RRB figures; they change as more students check.
          </p>
        )}
        {weak && (
          <p className="mt-1 text-sm text-[#5B6570]">
            Weakest section: <strong className="text-[#1C2733]">{weak}</strong>
            {notes && (
              <> · <a href={notes.href} onClick={go(notes.route)} className="font-semibold text-[#1D6FB8] hover:underline">{notes.label}</a>
              {' · '}<a href="/pyq-explorer" onClick={go('pyq-explorer')} className="font-semibold text-[#1D6FB8] hover:underline">Practice previous-year questions</a></>
            )}
          </p>
        )}
      </div>

      {/* Share first, while the result is fresh: prominent, labelled actions
          instead of the previous small secondary buttons. */}
      <div className="rounded-xl border border-[#F0C9A8] dark:border-[#EA580C]/40 bg-[#FFF7F2] dark:bg-[#1B2230] p-4">
        <h4 className="text-sm font-bold text-[#102A43] dark:text-[#F8FAFC]">Share your result</h4>
        <p className="mt-0.5 text-[13px] leading-5 text-[#5B6570] dark:text-slate-400">
          Send your score and shift rank to your study group so friends from the same
          shift can check theirs too.
        </p>
        <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2">
          <button type="button" onClick={onShareWhatsApp} className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl bg-[#EA580C] px-4 py-2.5 text-sm font-bold text-white rp-keep-white hover:bg-[#C24E0A] cursor-pointer">
            <Share2 className="h-4 w-4" aria-hidden="true" /> Share result on WhatsApp
          </button>
          <button type="button" onClick={onShareTelegram} className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl bg-[#181B22] px-4 py-2.5 text-sm font-bold text-white rp-keep-white hover:bg-[#252936] cursor-pointer">
            <Send className="h-4 w-4" aria-hidden="true" /> Share on Telegram
          </button>
        </div>
      </div>

      <TelegramCta
        placement="answer-key-result"
        title="Get answer-key and result updates on Telegram"
        subtitle="Join free for the daily quiz, GK capsule and RRB exam updates."
      />

      <div className="grid gap-2 sm:grid-cols-2">
        <a href="/mock-tests" onClick={go('mock-tests')} className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl bg-[#EA580C] px-4 py-2.5 text-sm font-bold text-white rp-keep-white hover:bg-[#C24E0A]">
          <Target className="h-4 w-4" /> Take a free mock test
        </a>
        <a href="/daily-quiz" onClick={go('daily-quiz')} className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl border border-[#DFE3E8] dark:border-[#252B3B] bg-white dark:bg-[#0B0E14] px-4 py-2.5 text-sm font-bold text-[#102A43] dark:text-[#F8FAFC] hover:bg-[#F7F9FB] dark:hover:bg-[#1B2230]">
          <CalendarCheck2 className="h-4 w-4" /> Today&apos;s Daily Quiz
        </a>
      </div>

      <div className="flex flex-wrap gap-2">
        <a href="/notes/maths" onClick={go('notes/maths')} className="inline-flex min-h-[40px] items-center gap-2 rounded-xl border border-[#DFE3E8] dark:border-[#252B3B] px-3.5 py-2 text-sm font-semibold text-[#102A43] dark:text-[#F8FAFC] hover:bg-[#F7F9FB] dark:hover:bg-[#1B2230]">
          <BookOpen className="h-4 w-4" /> Explore free notes
        </a>
        <a href="#ak-distribution" className="inline-flex min-h-[44px] w-full sm:w-auto justify-center text-center items-center gap-2 rounded-xl border border-[#EA580C]/40 bg-[#FFF7F2] dark:bg-[#1B2230] px-3.5 py-2 text-sm font-bold text-[#102A43] dark:text-[#F8FAFC] hover:bg-[#FFEFE5] dark:hover:bg-[#252B3B]">
          <BarChart3 className="h-4 w-4 text-[#C24E0A]" /> See marks distribution, top 10 &amp; free PDF report
        </a>
      </div>

      {!user && onOpenAuth && !loginDismissed && (
        <div className="relative rounded-lg border border-[#DFE3E8] bg-[#F7F9FB] p-4 pr-10">
          <button
            type="button"
            aria-label="Dismiss login prompt"
            onClick={() => { setLoginDismissed(true); try { sessionStorage.setItem('rp_ak_login_dismissed', '1'); } catch {} }}
            className="absolute right-2 top-2 rounded p-1 text-[#5B6570] hover:bg-white cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
          <div className="font-bold text-[#102A43]">Save this result for later</div>
          <p className="mt-1 text-sm text-[#5B6570]">
            Create a free account to save your score, wrong questions and rank history, and to continue practice on any device. Checking the answer key stays free without an account.
          </p>
          <button
            type="button"
            onClick={() => { trackEvent('answer_key_login_click', { exam_preset: examPreset }); onOpenAuth('Save your answer key result, wrong questions and rank history with a free account.'); }}
            className="mt-3 inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-[#102A43] px-4 py-2.5 text-sm font-bold text-white hover:brightness-125 cursor-pointer"
          >
            <LogIn className="h-4 w-4" /> Save my result — free login
          </button>
        </div>
      )}

      <p className="text-xs text-[#5B6570]">RailwayPrep is an independent preparation platform and is not affiliated with the Railway Recruitment Boards. Marks are calculated from your own response sheet; the official result and cutoff are published by RRB.</p>

      {!hasPassPro && (
        <div className="rounded-2xl bg-gradient-to-br from-[#09090B] to-[#1E3A8A] border border-[#2563EB]/40 rp-keep-dark p-4 sm:p-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="min-w-0 flex-1">
              <div className="inline-flex items-center gap-2 font-bold text-white text-[15px]">
                <Crown className="h-4 w-4 text-[#FCD34D] shrink-0" aria-hidden="true" />
                <span>
                  {weak
                    ? `Improve your ${weak} score — Unlock 8,300+ Mocks & 26 NCERT Labs for ₹49`
                    : 'Improve your weak topics — Unlock 8,300+ Mocks & 26 NCERT Labs for ₹49'}
                </span>
              </div>
              <p className="mt-1 text-xs sm:text-sm text-zinc-200">
                ₹49 for 18 Months (effective price after ₹40 Welcome Wallet + ₹10 auto gift; standard base ₹99). No auto-debit.
              </p>
            </div>
            <div className="flex flex-wrap gap-2 shrink-0">
              <a href="/pricing" onClick={go('pricing')} className="inline-flex min-h-[42px] items-center gap-1.5 rounded-xl border border-white/20 bg-white/10 hover:bg-white/15 px-3.5 py-2 text-sm font-semibold text-white rp-keep-white transition-colors">
                View pricing <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </a>
              {onOpenPassPro && (
                <button
                  type="button"
                  onClick={() => { trackEvent('answer_key_pro_click', { exam_preset: examPreset, weak_section: weak }); onOpenPassPro('paid'); }}
                  className="inline-flex min-h-[42px] items-center gap-2 rounded-xl bg-[#F59E0B] hover:bg-[#D97706] px-4 py-2 text-sm font-bold text-[#0F172A] cursor-pointer transition-colors"
                >
                  <Crown className="h-4 w-4" aria-hidden="true" /> Unlock ₹49
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
