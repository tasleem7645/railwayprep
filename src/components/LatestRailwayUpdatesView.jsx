import React from 'react';
import {
  ArrowRight, BadgeCheck, BellRing, BookOpen, CalendarDays, ChevronRight,
  ClipboardCheck, ExternalLink, Play, Share2,
} from 'lucide-react';
import { LinkTile, SectionHeading } from './VisualBits';
import { SEO_PAGE, SEO_CARD, SEO_MUTED, SEO_HERO } from './SeoTemplateShell';
import {
  LATEST_OFFICIAL_UPDATES,
  OFFICIAL_UPDATES_VERIFIED_ON,
  OFFICIAL_UPDATE_GROUPS,
} from '../data/officialUpdates';

// Central Latest Railway Updates page — every tile is rendered from the
// single source of truth (src/data/officialUpdates.js), grouped by type,
// latest first. Each tile opens the corresponding exam update page.
export default function LatestRailwayUpdatesView({ routeKey = 'railway-updates', onNavigateTab, user = null, onOpenAuth = null }) {
  const hi = String(routeKey).startsWith('hi/');
  const nav = (tab) => (e) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
    if (!onNavigateTab) return;
    e.preventDefault();
    onNavigateTab(tab);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };
  const statusTone = {
    live: 'bg-emerald-600', out: 'bg-emerald-600', expected: 'bg-amber-600',
    closed: 'bg-slate-500', awaited: 'bg-amber-600', circulating: 'bg-amber-600',
  };
  const groupHi = {
    'Results & Scorecards': 'परिणाम और स्कोरकार्ड',
    'City Slip & Admit Card': 'सिटी स्लिप और एडमिट कार्ड',
    'Exam Dates': 'परीक्षा तिथियाँ',
    'Answer Keys': 'उत्तर कुंजियाँ',
    'Vacancies & Apply': 'रिक्तियाँ और आवेदन',
  };
  const shareText = encodeURIComponent(
    hi
      ? 'नवीनतम आधिकारिक रेलवे अपडेट — https://railwayprep.com/hi/railway-updates'
      : 'Latest official Railway updates — https://railwayprep.com/railway-updates'
  );

  return (
    <div className={SEO_PAGE}>
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-9">
        <nav aria-label="Breadcrumb" className="flex items-center gap-1 text-[13px] text-[#64748B] dark:text-[#94A3B8] mb-4 flex-wrap">
          <a href={hi ? '/hi' : '/'} onClick={nav(hi ? 'hi' : 'home')} className="hover:text-[#EA580C] hover:underline">
            {hi ? 'होम' : 'Home'}
          </a>
          <ChevronRight className="w-3.5 h-3.5" aria-hidden="true" />
          <span className="text-[#111827] dark:text-[#F8FAFC] font-semibold">
            {hi ? 'नवीनतम रेलवे अपडेट' : 'Latest Railway Updates'}
          </span>
          <span className="ml-auto text-[13px] font-semibold">
            {hi ? (
              <a href="/railway-updates" onClick={nav('railway-updates')} className="hover:text-[#EA580C] hover:underline">English</a>
            ) : (
              <a href="/hi/railway-updates" onClick={nav('hi/railway-updates')} className="hover:text-[#EA580C] hover:underline">हिंदी</a>
            )}
          </span>
        </nav>

        <header className={SEO_HERO}>
          <div className="flex flex-wrap items-center gap-2 mb-3">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#EA580C] text-white rp-keep-white text-[11px] font-black uppercase tracking-wider">
              <BellRing className="w-3.5 h-3.5" aria-hidden="true" />
              {hi ? 'आधिकारिक अपडेट' : 'Official Updates'}
            </span>
            <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-sky-500/15 border border-sky-400/30 text-[#7DD3FC] text-[11px] font-bold">
              <CalendarDays className="w-3 h-3" aria-hidden="true" />
              {hi ? 'अंतिम सत्यापन' : 'Last verified'}: {OFFICIAL_UPDATES_VERIFIED_ON}
            </span>
          </div>
          <h1 className="font-display text-[26px] sm:text-[35px] font-black tracking-tight text-white leading-tight max-w-4xl">
            {hi
              ? 'नवीनतम रेलवे अपडेट — परिणाम, एडमिट कार्ड, परीक्षा तिथि, उत्तर कुंजी'
              : 'Latest Railway Updates — Result, Admit Card, Exam Date & Answer Key'}
          </h1>
          <p className="mt-3 text-[14.5px] sm:text-[15.5px] text-slate-300 leading-relaxed max-w-3xl">
            {hi
              ? 'सभी वर्तमान आधिकारिक RRB अपडेट एक जगह: NTPC Graduate सिटी स्लिप लाइव है (परीक्षा 23–31 दिसंबर 2026), Section Controller परिणाम RRB-वार जारी हो रहा है, Station Master CBT फरवरी 2027 के पहले सप्ताह में और Isolated Categories CBT 11–12 जनवरी 2027 को संभावित है। Group D 35,600 रिक्तियों का circulating पत्र (CEN awaited) भी शामिल है। हर अपडेट आधिकारिक RRB/RRC स्रोत से सत्यापित है; circulating जानकारी पर साफ़ label है और पुरानी या बंद जानकारी “Closed” लिखकर दिखाई जाती है।'
              : 'All current official RRB updates in one place: NTPC Graduate city slip is live (CBT 23–31 December 2026), the Section Controller result is releasing RRB-wise, Station Master CBT is tentatively in the first week of February 2027 and Isolated Categories CBT on 11–12 January 2027. The circulating Group D 35,600 vacancy letter (CEN awaited) is also listed. Every update is verified from official RRB/RRC sources; circulating items carry a clear label and expired items are labelled Closed, never shown as live.'}
          </p>
          <div className="mt-5 flex flex-wrap gap-2.5">
            <a href="/mock-tests" onClick={nav('mock-tests')}
              className="inline-flex items-center gap-2 min-h-[44px] bg-[#EA580C] hover:bg-[#C24E0A] transition-colors text-white rp-keep-white font-extrabold text-[14px] px-5 py-2.5 rounded-xl">
              <Play className="w-4 h-4 fill-white" aria-hidden="true" />
              {hi ? 'मुफ़्त मॉक टेस्ट दें' : 'Try a free mock test'}
            </a>
            <a href={`https://wa.me/?text=${shareText}`} target="_blank" rel="noopener noreferrer"
              className="inline-flex items-center gap-2 min-h-[44px] bg-white/10 hover:bg-white/20 text-white rp-keep-white border border-white/20 transition-colors font-bold text-[14px] px-4 py-2.5 rounded-xl">
              <Share2 className="w-4 h-4 text-[#FDBA74]" aria-hidden="true" />
              {hi ? 'शेयर करें' : 'Share updates'}
            </a>
          </div>
        </header>

        <section className="mt-5" aria-label="Free preparation tools">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <LinkTile href="/mock-tests" onClick={nav('mock-tests')} icon={Play} tone="orange"
              title={hi ? 'मुफ़्त रेलवे मॉक टेस्ट' : 'Free railway mock tests'} sub={hi ? 'NTPC, ALP, Group D, Technician' : 'NTPC, ALP, Group D, Technician'} />
            <LinkTile href="/tools/rrb-answer-key-calculator" onClick={nav('tools/rrb-answer-key-calculator')} icon={ClipboardCheck} tone="blue"
              title="Answer Key Checker" sub={hi ? 'स्कोर, रैंक और अपेक्षित कटऑफ' : 'Score, rank & expected cutoff'} />
            <LinkTile href="/daily-quiz" onClick={nav('daily-quiz')} icon={CalendarDays} tone="green"
              title={hi ? 'आज की डेली क्विज़' : "Today's Daily Quiz"} sub={hi ? '10 द्विभाषी प्रश्न, मुफ़्त' : '10 bilingual questions, free'} />
            <LinkTile href="/notes" onClick={nav('notes')} icon={BookOpen} tone="navy"
              title={hi ? 'स्मार्ट नोट्स' : 'Smart Notes'} sub={hi ? 'Maths, Reasoning और Science' : 'Maths, Reasoning & Science chapters'} />
          </div>
          {!user && onOpenAuth && (
            <div className={`mt-3 ${SEO_CARD} p-4 sm:p-5 flex flex-wrap items-center gap-3 justify-between`}>
              <p className="text-[14.5px] text-[#475569] dark:text-[#CBD5E1] leading-relaxed max-w-xl">
                <strong className="text-[#111827] dark:text-[#F8FAFC]">{hi ? 'मुफ़्त साइनअप:' : 'Free signup:'}</strong>{' '}
                {hi
                  ? 'अपनी रैंक सेव करें और अपने एग्ज़ाम के परिणाम/एडमिट कार्ड अपडेट पाएँ।'
                  : 'save your rank and get result and admit card updates for your exam.'}
              </p>
              <button type="button" onClick={() => onOpenAuth('signup')}
                className="inline-flex items-center gap-2 min-h-[44px] bg-[#EA580C] hover:bg-[#C24E0A] transition-colors text-white rp-keep-white font-extrabold text-[14px] px-5 py-2.5 rounded-xl">
                {hi ? 'मुफ़्त साइन अप करें' : 'Sign up free'} <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>
          )}
        </section>

        {OFFICIAL_UPDATE_GROUPS.map((group) => {
          const items = LATEST_OFFICIAL_UPDATES.filter((u) => u.group === group);
          if (!items.length) return null;
          return (
            <section key={group} className="mt-8">
              <SectionHeading icon={BellRing} eyebrow={hi ? 'आधिकारिक' : 'Official'}
                title={hi ? groupHi[group] || group : group} />
              <div className="mt-3 grid grid-cols-1 md:grid-cols-2 gap-3.5">
                {items.map((u) => (
                  <article key={u.id} className={`${SEO_CARD} p-4 sm:p-5 flex flex-col`}>
                    <div className="flex flex-wrap items-center gap-1.5 mb-2">
                      <span className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full ${statusTone[u.status] || 'bg-slate-500'} text-white rp-keep-white text-[10.5px] font-black uppercase tracking-wide`}>
                        <BadgeCheck className="w-3 h-3" aria-hidden="true" /> {u.statusLabel}
                      </span>
                      <span className={`${SEO_MUTED} px-2.5 py-0.5 text-[10.5px] font-bold text-[#111827] dark:text-[#F8FAFC]`}>
                        CEN {u.cen}
                      </span>
                      {u.vacancy && (
                        <span className={`${SEO_MUTED} px-2.5 py-0.5 text-[10.5px] font-bold text-[#111827] dark:text-[#F8FAFC]`}>{u.vacancy}</span>
                      )}
                    </div>
                    <h3 className="text-[16px] font-bold text-[#111827] dark:text-[#F8FAFC] leading-snug">
                      <a href={`/${u.route}`} onClick={nav(u.route)} className="hover:text-[#C24E0A] dark:hover:text-[#FB923C] hover:underline">
                        {u.headline}
                      </a>
                    </h3>
                    <p className="mt-1.5 text-[14px] text-[#475569] dark:text-[#CBD5E1] leading-relaxed line-clamp-3">
                      {hi ? u.quickAnswerHi : u.quickAnswerEn}
                    </p>
                    <div className="mt-3 pt-1 flex flex-wrap items-center gap-3 mt-auto">
                      <a href={`/${u.route}`} onClick={nav(u.route)}
                        className="inline-flex items-center gap-1.5 font-bold text-[14px] text-[#C24E0A] dark:text-[#FB923C] hover:underline">
                        {hi ? 'पूरी जानकारी' : 'Full details'} <ArrowRight className="w-4 h-4" aria-hidden="true" />
                      </a>
                      <a href={u.officialPdfUrl || u.officialUrl} target="_blank" rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 font-semibold text-[13.5px] text-[#475569] dark:text-[#CBD5E1] hover:underline">
                        {u.officialPdfUrl ? (hi ? 'आधिकारिक नोटिस PDF' : 'Official notice PDF') : (hi ? 'आधिकारिक वेबसाइट' : 'Official website')}
                        <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                      </a>
                    </div>
                  </article>
                ))}
              </div>
            </section>
          );
        })}

        <p className="mt-8 text-[13px] text-[#64748B] dark:text-[#94A3B8] leading-relaxed">
          {hi
            ? 'RailwayPrep एक स्वतंत्र अभ्यास पोर्टल है और Indian Railways या Railway Recruitment Boards से संबद्ध नहीं है। हर अपडेट आधिकारिक RRB/RRC नोटिस से सत्यापित है; आवेदन, एडमिट कार्ड और परिणाम के लिए हमेशा अपनी ज़ोन RRB वेबसाइट देखें।'
            : 'RailwayPrep is an independent practice portal and is not affiliated with Indian Railways or the Railway Recruitment Boards. Every update above is verified from official RRB/RRC notices; for applications, admit cards and results, always check your zone RRB website.'}
        </p>
      </div>
    </div>
  );
}
