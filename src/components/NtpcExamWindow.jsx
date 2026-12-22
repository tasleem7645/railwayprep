import React from 'react';
import {
  ArrowRight,
  Award,
  BellRing,
  BookOpen,
  CalendarDays,
  FileCheck2,
  Fingerprint,
  IdCard,
  Play,
  Sparkles,
  TimerOff,
  UserPlus,
} from 'lucide-react';
import { trackEvent } from '../utils/googleServices';

// NTPC Graduate CBT-1 exam-window (CEN 06/2026) shared blocks.
// Facts per RRB notices as verified 17 Dec 2026: exam 23, 24, 28, 29, 30,
// 31 Dec 2026 (tentative schedule), city slip live since 13 Dec phase-wise,
// e-call letter about 4 days before each exam date, Aadhaar biometric at
// entry, no sectional time limit in the actual CBT-1. UG CBT-1 (CEN 07/2026)
// tentative dates: 2, 4, 5, 6, 7, 8, 9, 11 Jan 2027.
// Update the "Updated on" date + phase wording daily during the window;
// when the e-call letter actually goes live, change the admit wording here
// and in seoConfig titles together.

export const NTPC_WINDOW_UPDATED = '22 Dec 2026';

const TILE_BASE =
  'group flex items-start gap-3 rounded-2xl border p-3.5 sm:p-4 text-left transition-colors min-h-[76px] w-full cursor-pointer';
const TILE_LIGHT =
  'bg-white dark:bg-[#141822] border-[#DFE3E8] dark:border-[#252B3B] hover:border-[#EA580C]/60';
const TILE_TITLE = 'text-[14px] sm:text-[15px] font-extrabold leading-snug text-[#102A43] dark:text-[#F8FAFC]';
const TILE_SUB = 'mt-0.5 text-[12px] sm:text-[12.5px] leading-snug text-[#5B6570] dark:text-[#94A3B8]';

function TileIcon({ icon: Icon, tone }) {
  return (
    <span
      className={`shrink-0 inline-flex items-center justify-center w-10 h-10 rounded-xl border ${tone}`}
      aria-hidden="true"
    >
      <Icon className="w-5 h-5" />
    </span>
  );
}

// Funnel tiles: free mock, daily quiz, free signup, Pass Pro.
// onNavigate(routeKey) SPA-navigates; hrefs stay real for crawlers/new tab.
export function NtpcFunnelTiles({
  onNavigate,
  onOpenAuth = null,
  onOpenPassPro = null,
  user = null,
  hasPassPro = false,
  lang = 'en',
  source = 'ntpc_window',
}) {
  const hi = lang === 'hi';
  const go = (route) => (e) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
    if (!onNavigate) return;
    e.preventDefault();
    onNavigate(route);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };
  const track = (tile) => trackEvent('ntpc_funnel_tile_click', { source, tile });

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-3" aria-label={hi ? 'NTPC अभ्यास विकल्प' : 'NTPC practice options'}>
      <a
        href="/mock-tests?exam=ntpc-grad"
        onClick={(e) => { track('free_mock'); go('mock-tests?exam=ntpc-grad')(e); }}
        className={`${TILE_BASE} bg-[#EA580C] border-[#EA580C] hover:bg-[#C24E0A]`}
      >
        <TileIcon icon={Play} tone="bg-white/15 border-white/25 text-white" />
        <span className="min-w-0">
          <span className="block text-[14px] sm:text-[15px] font-extrabold leading-snug text-white rp-keep-white" style={{color:"#ffffff"}}>
            {hi ? 'मुफ़्त NTPC मॉक टेस्ट शुरू करें' : 'Start Free NTPC Mock Test'}
          </span>
          <span className="mt-0.5 block text-[12px] sm:text-[12.5px] leading-snug text-orange-50 rp-keep-white" style={{color:"#FFF7ED"}}>
            {hi ? 'Shift-1 बिना लॉगिन मुफ़्त · हिंदी + English' : 'Shift-1 free without login · Hindi + English'}
          </span>
        </span>
        <ArrowRight className="w-4 h-4 ml-auto shrink-0 text-white mt-1" aria-hidden="true" />
      </a>

      <a
        href={hi ? '/hi/daily-quiz' : '/daily-quiz'}
        onClick={(e) => { track('daily_quiz'); go(hi ? 'hi/daily-quiz' : 'daily-quiz')(e); }}
        className={`${TILE_BASE} ${TILE_LIGHT}`}
      >
        <TileIcon icon={Sparkles} tone="bg-amber-50 dark:bg-amber-950/40 border-amber-200 dark:border-amber-800/60 text-[#B45309] dark:text-[#FBBF24]" />
        <span className="min-w-0">
          <span className={`block ${TILE_TITLE}`}>{hi ? 'आज का डेली क्विज़' : "Today's Daily Quiz"}</span>
          <span className={`block ${TILE_SUB}`}>
            {hi ? '10 प्रश्न · 10 मिनट · मुफ़्त रिवीज़न' : '10 questions · 10 minutes · free revision'}
          </span>
        </span>
        <ArrowRight className="w-4 h-4 ml-auto shrink-0 text-[#EA580C] mt-1" aria-hidden="true" />
      </a>

      {user ? (
        <a
          href="/tools/rrb-ntpc-answer-key-calculator"
          onClick={(e) => { track('checker'); go('tools/rrb-ntpc-answer-key-calculator')(e); }}
          className={`${TILE_BASE} ${TILE_LIGHT}`}
        >
          <TileIcon icon={FileCheck2} tone="bg-emerald-50 dark:bg-emerald-950/40 border-emerald-200 dark:border-emerald-800/60 text-[#15803D] dark:text-[#4ADE80]" />
          <span className="min-w-0">
            <span className={`block ${TILE_TITLE}`}>{hi ? 'आंसर की स्कोर चेकर' : 'Answer Key Score Checker'}</span>
            <span className={`block ${TILE_SUB}`}>
              {hi ? 'परीक्षा के बाद रिस्पॉन्स शीट से स्कोर व रैंक जाँचें' : 'Check score and rank from your response sheet after the exam'}
            </span>
          </span>
          <ArrowRight className="w-4 h-4 ml-auto shrink-0 text-[#EA580C] mt-1" aria-hidden="true" />
        </a>
      ) : (
        <button
          type="button"
          onClick={() => { track('signup'); onOpenAuth?.(hi ? 'मुफ़्त अकाउंट बनाएँ — Shifts 2–3 अनलॉक और ₹40 वॉलेट बोनस पाएँ' : 'Create your free account — unlock Shifts 2–3 and get ₹40 wallet bonus'); }}
          className={`${TILE_BASE} ${TILE_LIGHT}`}
        >
          <TileIcon icon={UserPlus} tone="bg-emerald-50 dark:bg-emerald-950/40 border-emerald-200 dark:border-emerald-800/60 text-[#15803D] dark:text-[#4ADE80]" />
          <span className="min-w-0">
            <span className={`block ${TILE_TITLE}`}>{hi ? 'मुफ़्त अकाउंट बनाएँ' : 'Create Free Account'}</span>
            <span className={`block ${TILE_SUB}`}>
              {hi ? 'Shifts 2–3 अनलॉक · ₹40 वॉलेट बोनस · रैंक सेव करें' : 'Unlock Shifts 2–3 · ₹40 wallet bonus · save your rank'}
            </span>
          </span>
          <ArrowRight className="w-4 h-4 ml-auto shrink-0 text-[#EA580C] mt-1" aria-hidden="true" />
        </button>
      )}

      {hasPassPro ? (
        <a
          href="/mock-tests?exam=ntpc-grad"
          onClick={(e) => { track('pro_mocks'); go('mock-tests?exam=ntpc-grad')(e); }}
          className={`${TILE_BASE} ${TILE_LIGHT}`}
        >
          <TileIcon icon={Award} tone="bg-orange-50 dark:bg-orange-950/40 border-orange-200 dark:border-orange-800/60 text-[#C24E0A] dark:text-[#FB923C]" />
          <span className="min-w-0">
            <span className={`block ${TILE_TITLE}`}>{hi ? 'Pass Pro सक्रिय है' : 'Pass Pro Active'}</span>
            <span className={`block ${TILE_SUB}`}>
              {hi ? 'सभी NTPC मॉक और PDF अनलॉक हैं' : 'All NTPC mocks and PDFs are unlocked'}
            </span>
          </span>
          <ArrowRight className="w-4 h-4 ml-auto shrink-0 text-[#EA580C] mt-1" aria-hidden="true" />
        </a>
      ) : (
        <button
          type="button"
          onClick={() => { track('pass_pro'); onOpenPassPro?.(null); }}
          className={`${TILE_BASE} ${TILE_LIGHT}`}
        >
          <TileIcon icon={Award} tone="bg-orange-50 dark:bg-orange-950/40 border-orange-200 dark:border-orange-800/60 text-[#C24E0A] dark:text-[#FB923C]" />
          <span className="min-w-0">
            <span className={`block ${TILE_TITLE}`}>
              {hi ? 'Pass Pro — ₹49 देय' : 'Pass Pro — ₹49 Payable'}
            </span>
            <span className={`block ${TILE_SUB}`}>
              {hi
                ? '₹99 बेस · ₹40 वॉलेट + ₹10 छूट के बाद · 18 महीने'
                : '₹99 base · after ₹40 wallet + ₹10 off · 18 months'}
            </span>
          </span>
          <ArrowRight className="w-4 h-4 ml-auto shrink-0 text-[#EA580C] mt-1" aria-hidden="true" />
        </button>
      )}
    </div>
  );
}

// Exam-window quick-answer box for /rrb-ntpc and /hi/rrb-ntpc.
export function NtpcQuickAnswerBox({ lang = 'en', onNavigate = null }) {
  const hi = lang === 'hi';
  const go = (route) => (e) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
    if (!onNavigate) return;
    e.preventDefault();
    onNavigate(route);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const rows = hi
    ? [
        {
          icon: CalendarDays,
          label: 'Graduate CBT-1 परीक्षा (CEN 06/2026)',
          value: '23, 24, 28, 29, 30, 31 दिसंबर 2026 (संभावित कार्यक्रम)',
        },
        {
          icon: IdCard,
          label: 'सिटी इंटिमेशन स्लिप',
          value: 'सभी छह परीक्षा तिथियों के लिए जारी — 23, 24, 28, 29, 30 व 31 दिसंबर (31 दिसंबर slip 21 दिसंबर को लाइव)',
        },
        {
          icon: BellRing,
          label: 'एडमिट कार्ड (ई-कॉल लेटर)',
          value: '23 दिसंबर परीक्षा (19 दिसंबर रिपोर्ट) और 24 दिसंबर परीक्षा (20 दिसंबर रिपोर्ट) के लिए जारी; बाकी तिथियों के लिए लगभग 4 दिन पहले',
        },
        {
          icon: Fingerprint,
          label: 'परीक्षा केंद्र पर',
          value: 'मूल आधार साथ रखें (अनलॉक रखें) — प्रवेश से पहले आधार-आधारित बायोमेट्रिक होगा',
        },
        {
          icon: TimerOff,
          label: 'सेक्शनल टाइम लिमिट',
          value: 'असली CBT-1 में कोई सेक्शनल टाइम लिमिट नहीं है; प्रश्न किसी भी क्रम में हल कर सकते हैं',
        },
        {
          icon: BookOpen,
          label: 'UG CBT-1 (CEN 07/2026)',
          value: '2, 4, 5, 6, 7, 8, 9, 11 जनवरी 2027 (संभावित)',
        },
      ]
    : [
        {
          icon: CalendarDays,
          label: 'Graduate CBT-1 exam (CEN 06/2026)',
          value: '23, 24, 28, 29, 30, 31 December 2026 (tentative schedule)',
        },
        {
          icon: IdCard,
          label: 'City intimation slip',
          value: 'Out for all six exam dates — 23, 24, 28, 29, 30 & 31 December (31 Dec slip live 21 Dec)',
        },
        {
          icon: BellRing,
          label: 'Admit card (e-call letter)',
          value: 'Out for the 23 December exam (reported 19 December) and 24 December exam (reported 20 December) — download from the official RRB login; later dates about 4 days before each exam',
        },
        {
          icon: Fingerprint,
          label: 'At the exam centre',
          value: 'Carry your original Aadhaar (keep it unlocked) — Aadhaar-linked biometric is done before entry',
        },
        {
          icon: TimerOff,
          label: 'Sectional time limit',
          value: 'There is no sectional time limit in the actual CBT-1; attempt questions in any order',
        },
        {
          icon: BookOpen,
          label: 'UG CBT-1 (CEN 07/2026)',
          value: '2, 4, 5, 6, 7, 8, 9, 11 January 2027 (tentative)',
        },
      ];

  return (
    <section
      aria-label={hi ? 'NTPC परीक्षा अपडेट' : 'NTPC exam update'}
      className="mt-6 rounded-2xl border border-[#F0C9A8] dark:border-[#EA580C]/40 bg-[#FFF7EF] dark:bg-[#1D1712] p-4 sm:p-6"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-[17px] sm:text-[19px] font-extrabold tracking-tight text-[#102A43] dark:text-[#F8FAFC]">
          {hi ? 'NTPC CBT-1 परीक्षा अपडेट — एक नज़र में' : 'NTPC CBT-1 Exam Update — At a Glance'}
        </h2>
        <span className="text-[11.5px] font-bold text-[#5B6570] dark:text-[#94A3B8]">
          {hi ? `अपडेट: ${NTPC_WINDOW_UPDATED}` : `Updated on ${NTPC_WINDOW_UPDATED}`}
        </span>
      </div>

      <dl className="mt-4 grid grid-cols-1 md:grid-cols-2 gap-3">
        {rows.map((row) => (
          <div
            key={row.label}
            className="flex items-start gap-3 rounded-xl bg-white dark:bg-[#141822] border border-[#F0C9A8]/70 dark:border-[#252B3B] p-3.5"
          >
            <row.icon className="w-5 h-5 shrink-0 text-[#C24E0A] dark:text-[#FB923C] mt-0.5" aria-hidden="true" />
            <div className="min-w-0">
              <dt className="text-[12px] font-extrabold uppercase tracking-wide text-[#C24E0A] dark:text-[#FB923C]">
                {row.label}
              </dt>
              <dd className="mt-0.5 text-[13.5px] sm:text-[14px] font-semibold leading-snug text-[#102A43] dark:text-[#E2E8F0]">
                {row.value}
              </dd>
            </div>
          </div>
        ))}
      </dl>

      <div className="mt-4 flex flex-col sm:flex-row sm:flex-wrap gap-2.5">
        <a
          href="/tools/rrb-admit-card-links"
          onClick={go('tools/rrb-admit-card-links')}
          className="inline-flex items-center justify-center gap-2 min-h-[46px] px-5 rounded-xl bg-[#EA580C] hover:bg-[#C24E0A] text-white rp-keep-white text-[14px] font-extrabold transition-colors"
        >
          <IdCard className="w-4 h-4" aria-hidden="true" />
          {hi ? 'सिटी स्लिप व एडमिट कार्ड लिंक' : 'City Slip & Admit Card Links'}
        </a>
        <a
          href="/mock-tests?exam=ntpc-grad"
          onClick={go('mock-tests?exam=ntpc-grad')}
          className="inline-flex items-center justify-center gap-2 min-h-[46px] px-5 rounded-xl bg-white dark:bg-[#141822] border border-[#DFE3E8] dark:border-[#252B3B] text-[#102A43] dark:text-[#F8FAFC] text-[14px] font-bold hover:border-[#EA580C]/60 transition-colors"
        >
          <Play className="w-4 h-4 text-[#EA580C]" aria-hidden="true" />
          {hi ? 'मुफ़्त NTPC मॉक टेस्ट' : 'Free NTPC Mock Test'}
        </a>
      </div>
    </section>
  );
}

// Compact homepage strip. Deliberately one slim row so it can sit above the
// hero without stacking with the Pass Pro banner / Notice Board.
export function NtpcHomeStrip({ onNavigate = null }) {
  const go = (route) => (e) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
    if (!onNavigate) return;
    e.preventDefault();
    onNavigate(route);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };
  return (
    <section
      aria-label="NTPC Graduate CBT-1 exam update"
      className="rounded-2xl border border-[#F0C9A8] dark:border-[#EA580C]/40 bg-[#FFF7EF] dark:bg-[#1D1712] px-4 py-3 sm:px-5 lg:pl-14"
    >
      <div className="flex flex-col sm:flex-row sm:items-center gap-3">
        <div className="flex items-start sm:items-center gap-3 min-w-0 flex-1">
          <span className="shrink-0 inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#EA580C] text-white rp-keep-white text-[10px] font-black uppercase tracking-wider">
            <BellRing className="w-3 h-3" aria-hidden="true" />
            Exam Alert
          </span>
          <p className="min-w-0 text-[13px] sm:text-[13.5px] font-semibold leading-snug text-[#102A43] dark:text-[#F8FAFC]">
            NTPC Graduate CBT-1: 23, 24, 28–31 Dec 2026 · City slip out for all 6 dates · Admit card out for 23 & 24 Dec exams
          </p>
        </div>
        <div className="flex gap-2 shrink-0">
          <a
            href="/tools/rrb-admit-card-links"
            onClick={go('tools/rrb-admit-card-links')}
            className="inline-flex items-center justify-center gap-1.5 min-h-[40px] px-4 rounded-xl bg-[#EA580C] hover:bg-[#C24E0A] text-white rp-keep-white text-[13px] font-extrabold transition-colors"
          >
            <IdCard className="w-4 h-4" aria-hidden="true" />
            Admit Card Links
          </a>
          <a
            href="/mock-tests?exam=ntpc-grad"
            onClick={go('mock-tests?exam=ntpc-grad')}
            className="inline-flex items-center justify-center gap-1.5 min-h-[40px] px-4 rounded-xl bg-white dark:bg-[#141822] border border-[#DFE3E8] dark:border-[#252B3B] text-[#102A43] dark:text-[#F8FAFC] text-[13px] font-bold hover:border-[#EA580C]/60 transition-colors"
          >
            <Play className="w-4 h-4 text-[#EA580C]" aria-hidden="true" />
            Free NTPC Mock
          </a>
        </div>
      </div>
    </section>
  );
}
