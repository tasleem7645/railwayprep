import React from 'react';
import {
  ArrowRight, BadgeCheck, BellRing, CalendarDays, ChevronRight, ClipboardCheck,
  ExternalLink, FileText, Play, Share2,
} from 'lucide-react';
import { LinkTile, SectionHeading } from './VisualBits';
import { SEO_PAGE, SEO_CARD, SEO_MUTED, SEO_HERO, SEO_TABLE_WRAP } from './SeoTemplateShell';
import {
  LATEST_SSC_UPDATES, SSC_UPDATES_VERIFIED_ON, getSscUpdate,
} from '../data/sscUpdates';

// SSC updates — fully separate section from Railway updates.
// Central page: /ssc-updates (+ /hi/ssc-updates). Detail pages:
// /ssc-mts-result, /ssc-delhi-police-constable-result, /ssc-jht-result
// (+ Hindi versions). All content comes from src/data/sscUpdates.js.
const STATUS_TONE = {
  live: 'bg-emerald-600', out: 'bg-emerald-600', expected: 'bg-amber-600',
  closed: 'bg-slate-500', awaited: 'bg-amber-600',
};

function StatusBadge({ update }) {
  return (
    <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full ${STATUS_TONE[update.status] || 'bg-slate-500'} text-white rp-keep-white text-[11px] font-black uppercase tracking-wider`}>
      <BadgeCheck className="w-3.5 h-3.5" aria-hidden="true" /> {update.statusLabel}
    </span>
  );
}

function FunnelTiles({ update, nav, user, onOpenAuth, hi }) {
  const funnel = update?.funnel || {};
  return (
    <section className="mt-5" aria-label="Free preparation tools">
      <h2 className="text-[18px] font-bold text-[#111827] dark:text-[#F8FAFC]">
        {hi ? 'मुफ़्त तैयारी — अभी शुरू करें' : 'Start your preparation now — free'}
      </h2>
      <div className="mt-3 grid grid-cols-1 sm:grid-cols-2 gap-3">
        {funnel.mockHref && (
          <LinkTile href={funnel.mockHref} onClick={nav(funnel.mockHref.replace(/^\//, ''))} icon={Play} tone="orange"
            title={hi ? 'मुफ़्त मॉक टेस्ट' : 'Free SSC mock tests'} sub={funnel.mockLabel} />
        )}
        {funnel.checkerRoute && (
          <LinkTile href={`/${funnel.checkerRoute}`} onClick={nav(funnel.checkerRoute)} icon={ClipboardCheck} tone="blue"
            title="Answer Key Checker" sub={hi ? 'स्कोर, रैंक और अपेक्षित कटऑफ' : 'Score, rank & expected cutoff'} />
        )}
        <LinkTile href="/ssc-updates" onClick={nav('ssc-updates')} icon={BellRing} tone="green"
          title={hi ? 'सभी नवीनतम SSC अपडेट' : 'Latest SSC Updates'} sub={hi ? 'सभी आधिकारिक SSC अपडेट एक जगह' : 'All official SSC updates in one place'} />
        <LinkTile href="/daily-quiz" onClick={nav('daily-quiz')} icon={CalendarDays} tone="navy"
          title={hi ? 'आज की डेली क्विज़' : "Today's Daily Quiz"} sub={hi ? '10 द्विभाषी प्रश्न, मुफ़्त' : '10 bilingual questions, free'} />
      </div>
      {!user && onOpenAuth && (
        <div className={`${SEO_CARD} mt-3 p-4 sm:p-5 flex flex-wrap items-center gap-3 justify-between`}>
          <p className="text-[14.5px] text-[#475569] dark:text-[#CBD5E1] leading-relaxed max-w-xl">
            <strong className="text-[#111827] dark:text-[#F8FAFC]">{hi ? 'मुफ़्त साइनअप लाभ:' : 'Free signup benefits:'}</strong>{' '}
            {hi
              ? 'अपनी मॉक-टेस्ट रैंक सेव करें, कमज़ोर विषय ट्रैक करें और अपने SSC एग्ज़ाम के अपडेट पाएँ।'
              : 'save your mock-test rank, track weak topics, and get result updates for your SSC exam.'}
          </p>
          <button type="button" onClick={() => onOpenAuth('signup')}
            className="inline-flex items-center gap-2 min-h-[44px] bg-[#EA580C] hover:bg-[#C24E0A] transition-colors text-white rp-keep-white font-extrabold text-[14px] px-5 py-2.5 rounded-xl">
            {hi ? 'मुफ़्त साइन अप करें' : 'Sign up free'} <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>
      )}
    </section>
  );
}

function DetailTable({ table }) {
  if (!table) return null;
  return (
    <div className="mt-5">
      <h3 className="text-[16px] font-bold text-[#111827] dark:text-[#F8FAFC]">{table.title}</h3>
      <div className={`mt-3 ${SEO_TABLE_WRAP}`}>
        <table className="w-full min-w-[320px] text-[14.5px]">
          <thead>
            <tr className="border-b border-[#E5E7EB] dark:border-[#252B3B] bg-[#F8FAFC] dark:bg-[#1A202C] text-left">
              {table.columns.map((c) => (
                <th key={c} scope="col" className="px-4 py-3 font-bold text-[#111827] dark:text-[#F8FAFC]">{c}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {table.rows.map((row) => (
              <tr key={row[0]} className="border-b border-[#E5E7EB] dark:border-[#252B3B] last:border-0">
                <th scope="row" className="px-4 py-3 text-left font-semibold text-[#111827] dark:text-[#F8FAFC] align-top">{row[0]}</th>
                <td className="px-4 py-3 text-[#475569] dark:text-[#CBD5E1]">{row[1]}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {table.note && (
        <p className="mt-2.5 text-[13px] text-[#64748B] dark:text-[#94A3B8] leading-relaxed">{table.note}</p>
      )}
    </div>
  );
}

function SscDetailPage({ update, nav, user, onOpenAuth, hi }) {
  const shareText = encodeURIComponent(`${update.headline} — https://railwayprep.com/${update.route}`);
  return (
    <>
      <section className={`mt-5 ${SEO_CARD} p-5 sm:p-6 border-l-4 border-l-[#EA580C]`} aria-label="SSC update quick answer">
        <div className="flex flex-wrap items-center gap-2 mb-2.5">
          <StatusBadge update={update} />
          {update.vacancy && (
            <span className={`${SEO_MUTED} px-3 py-1 text-[11px] font-bold text-[#111827] dark:text-[#F8FAFC]`}>{update.vacancy}</span>
          )}
          <span className="text-[12px] font-semibold text-[#64748B] dark:text-[#94A3B8]">
            {hi ? 'अंतिम जाँच' : 'Last checked'}: {SSC_UPDATES_VERIFIED_ON}
          </span>
        </div>
        <h2 className="text-[19px] sm:text-[21px] font-black text-[#111827] dark:text-[#F8FAFC] leading-snug">
          {hi ? 'त्वरित उत्तर' : 'Quick answer'}
        </h2>
        <p className="mt-2 text-[15px] text-[#334155] dark:text-[#E2E8F0] leading-relaxed">
          {hi ? update.quickAnswerHi : update.quickAnswerEn}
        </p>
        {!hi && (
          <p lang="hi" className="mt-2.5 text-[14.5px] text-[#475569] dark:text-[#CBD5E1] leading-relaxed">
            {update.quickAnswerHi}
          </p>
        )}
        <div className={`mt-4 ${SEO_TABLE_WRAP}`}>
          <table className="w-full min-w-[320px] text-[14.5px]">
            <tbody>
              {update.keyDates.map((row) => (
                <tr key={row.label} className="border-b border-[#E5E7EB] dark:border-[#252B3B] last:border-0">
                  <th scope="row" className="px-4 py-3 text-left font-semibold text-[#111827] dark:text-[#F8FAFC] align-top w-44">{row.label}</th>
                  <td className="px-4 py-3 text-[#475569] dark:text-[#CBD5E1]">
                    {row.value}
                    {row.status === 'closed' && (
                      <span className="ml-2 inline-block px-2 py-0.5 rounded-full bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-200 text-[11px] font-black uppercase">Closed</span>
                    )}
                    {row.status === 'expected' && (
                      <span className="ml-2 inline-block px-2 py-0.5 rounded-full bg-amber-100 dark:bg-amber-900/50 text-amber-800 dark:text-amber-200 text-[11px] font-black uppercase">Awaited</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <DetailTable table={update.detailTable} />
        <div className="mt-4 flex flex-wrap gap-2.5">
          <a href={update.officialUrl} target="_blank" rel="noopener noreferrer"
            className="inline-flex items-center gap-2 min-h-[48px] bg-[#EA580C] hover:bg-[#C24E0A] transition-colors text-white rp-keep-white font-extrabold text-[15px] px-6 py-3 rounded-xl">
            {hi ? 'आधिकारिक SSC वेबसाइट खोलें' : 'Open official SSC website'}
            <ExternalLink className="w-4 h-4" aria-hidden="true" />
          </a>
          {update.officialPdfUrl && (
            <a href={update.officialPdfUrl} target="_blank" rel="noopener noreferrer"
              className="inline-flex items-center gap-2 min-h-[48px] bg-white dark:bg-[#141822] border border-[#DFE3E8] dark:border-[#252B3B] hover:border-[#EA580C]/60 transition-colors text-[#111827] dark:text-[#F8FAFC] font-bold text-[15px] px-5 py-3 rounded-xl">
              <FileText className="w-5 h-5 text-[#EA580C]" aria-hidden="true" />
              {update.officialPdfLabel || (hi ? 'आधिकारिक नोटिस PDF' : 'Official notice PDF')}
            </a>
          )}
          {(update.extraLinks || []).map((link) => (
            <a key={link.url} href={link.url} target="_blank" rel="noopener noreferrer"
              className="inline-flex items-center gap-2 min-h-[48px] bg-white dark:bg-[#141822] border border-[#DFE3E8] dark:border-[#252B3B] hover:border-[#EA580C]/60 transition-colors text-[#111827] dark:text-[#F8FAFC] font-bold text-[15px] px-5 py-3 rounded-xl">
              <FileText className="w-5 h-5 text-[#EA580C]" aria-hidden="true" />
              {link.label}
            </a>
          ))}
          <a href={`https://wa.me/?text=${shareText}`} target="_blank" rel="noopener noreferrer"
            className="inline-flex items-center gap-2 min-h-[48px] bg-white dark:bg-[#141822] border border-[#DFE3E8] dark:border-[#252B3B] hover:border-[#EA580C]/60 transition-colors text-[#111827] dark:text-[#F8FAFC] font-bold text-[15px] px-5 py-3 rounded-xl">
            <Share2 className="w-5 h-5 text-[#EA580C]" aria-hidden="true" /> {hi ? 'शेयर करें' : 'Share'}
          </a>
        </div>
        <p className="mt-3 text-[13px] text-[#64748B] dark:text-[#94A3B8]">{update.sourceNote}</p>
      </section>

      <FunnelTiles update={update} nav={nav} user={user} onOpenAuth={onOpenAuth} hi={hi} />

      {update.faqs?.length > 0 && (
        <section className="mt-8">
          <SectionHeading icon={FileText} eyebrow="FAQs"
            title={hi ? 'आम प्रश्न' : 'Common questions'} />
          <div className={`mt-3 ${SEO_CARD} divide-y divide-[#E5E7EB] dark:divide-[#252B3B] overflow-hidden`}>
            {update.faqs.map((faq) => (
              <details key={faq.q} className="px-4 sm:px-5 py-3.5">
                <summary className="text-[15px] font-semibold text-[#111827] dark:text-[#F8FAFC] cursor-pointer marker:text-[#EA580C]">{faq.q}</summary>
                <p className="mt-2 text-[14.5px] text-[#475569] dark:text-[#CBD5E1] leading-relaxed">{faq.a}</p>
              </details>
            ))}
          </div>
        </section>
      )}
    </>
  );
}

export default function SscUpdatesView({ routeKey = 'ssc-updates', onNavigateTab, user = null, onOpenAuth = null }) {
  const hi = String(routeKey).startsWith('hi/');
  const detail = getSscUpdate(routeKey);
  const nav = (tab) => (e) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
    if (!onNavigateTab) return;
    e.preventDefault();
    onNavigateTab(tab);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };
  const shareText = encodeURIComponent(
    hi ? 'नवीनतम SSC अपडेट — https://railwayprep.com/hi/ssc-updates'
      : 'Latest SSC updates — https://railwayprep.com/ssc-updates'
  );

  return (
    <div className={SEO_PAGE}>
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-9">
        <nav aria-label="Breadcrumb" className="flex items-center gap-1 text-[13px] text-[#64748B] dark:text-[#94A3B8] mb-4 flex-wrap">
          <a href={hi ? '/hi' : '/'} onClick={nav(hi ? 'hi' : 'home')} className="hover:text-[#EA580C] hover:underline">
            {hi ? 'होम' : 'Home'}
          </a>
          <ChevronRight className="w-3.5 h-3.5" aria-hidden="true" />
          <a href="/ssc-updates" onClick={nav('ssc-updates')} className="hover:text-[#EA580C] hover:underline">
            {hi ? 'SSC अपडेट' : 'SSC Updates'}
          </a>
          {detail && (
            <>
              <ChevronRight className="w-3.5 h-3.5" aria-hidden="true" />
              <span className="text-[#111827] dark:text-[#F8FAFC] font-semibold">{detail.statusLabel}</span>
            </>
          )}
          <span className="ml-auto text-[13px] font-semibold">
            {hi ? (
              <a href={`/${detail ? detail.route : 'ssc-updates'}`} onClick={nav(detail ? detail.route : 'ssc-updates')} className="hover:text-[#EA580C] hover:underline">English</a>
            ) : (
              <a href={`/hi/${detail ? detail.route : 'ssc-updates'}`} onClick={nav(`hi/${detail ? detail.route : 'ssc-updates'}`)} className="hover:text-[#EA580C] hover:underline">हिंदी</a>
            )}
          </span>
        </nav>

        <header className={SEO_HERO}>
          <div className="flex flex-wrap items-center gap-2 mb-3">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#EA580C] text-white rp-keep-white text-[11px] font-black uppercase tracking-wider">
              <BellRing className="w-3.5 h-3.5" aria-hidden="true" />
              {hi ? 'आधिकारिक SSC अपडेट' : 'Official SSC Updates'}
            </span>
            <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-sky-500/15 border border-sky-400/30 text-[#7DD3FC] text-[11px] font-bold">
              <CalendarDays className="w-3 h-3" aria-hidden="true" />
              {hi ? 'अंतिम जाँच' : 'Last checked'}: {SSC_UPDATES_VERIFIED_ON}
            </span>
          </div>
          <h1 className="font-display text-[26px] sm:text-[35px] font-black tracking-tight text-white leading-tight max-w-4xl">
            {detail
              ? detail.headline
              : (hi
                ? 'नवीनतम SSC अपडेट — परिणाम, एडवाइज़री और परीक्षा स्थिति'
                : 'Latest SSC Updates — Results, Advisories & Exam Status')}
          </h1>
          <p className="mt-3 text-[14.5px] sm:text-[15.5px] text-slate-300 leading-relaxed max-w-3xl">
            {detail
              ? (hi ? detail.quickAnswerHi : detail.quickAnswerEn)
              : (hi
                ? 'सभी वर्तमान आधिकारिक SSC अपडेट एक जगह: MTS & Havaldar 2025 FRTA परिणाम जारी (8,553 शॉर्टलिस्ट), Delhi Police Constable final परिणाम (6,907 चयनित), JHT Paper-I परिणाम (2,488 शॉर्टलिस्ट) और awaited परिणामों की स्थिति। हर अपडेट आधिकारिक SSC/Delhi Police स्रोत से जाँचा गया है; awaited जानकारी “Awaited” लिखकर दिखाई जाती है।'
                : 'All current official SSC updates in one place: MTS & Havaldar 2025 FRTA result out (8,553 shortlisted), Delhi Police Constable final result (6,907 selected), JHT Paper-I result (2,488 shortlisted) and awaited-result status. Every update is checked against official SSC / Delhi Police sources; awaited items are labelled Awaited, never shown as out.')}
          </p>
          <div className="mt-5 flex flex-wrap gap-2.5">
            <a href="/ssc-mts" onClick={nav('ssc-mts')}
              className="inline-flex items-center gap-2 min-h-[44px] bg-[#EA580C] hover:bg-[#C24E0A] transition-colors text-white rp-keep-white font-extrabold text-[14px] px-5 py-2.5 rounded-xl">
              <Play className="w-4 h-4 fill-white" aria-hidden="true" />
              {hi ? 'मुफ़्त SSC मॉक टेस्ट दें' : 'Try a free SSC mock test'}
            </a>
            <a href={`https://wa.me/?text=${shareText}`} target="_blank" rel="noopener noreferrer"
              className="inline-flex items-center gap-2 min-h-[44px] bg-white/10 hover:bg-white/20 text-white rp-keep-white border border-white/20 transition-colors font-bold text-[14px] px-4 py-2.5 rounded-xl">
              <Share2 className="w-4 h-4 text-[#FDBA74]" aria-hidden="true" />
              {hi ? 'शेयर करें' : 'Share updates'}
            </a>
          </div>
        </header>

        {detail ? (
          <SscDetailPage update={detail} nav={nav} user={user} onOpenAuth={onOpenAuth} hi={hi} />
        ) : (
          <>
            <FunnelTiles update={LATEST_SSC_UPDATES[0]} nav={nav} user={user} onOpenAuth={onOpenAuth} hi={hi} />
            <section className="mt-8">
              <SectionHeading icon={BellRing} eyebrow={hi ? 'आधिकारिक' : 'Official'}
                title={hi ? 'सभी SSC अपडेट' : 'All SSC updates'} />
              <div className="mt-3 grid grid-cols-1 md:grid-cols-2 gap-3.5">
                {LATEST_SSC_UPDATES.map((u) => (
                  <article key={u.id} className={`${SEO_CARD} p-4 sm:p-5 flex flex-col`}>
                    <div className="flex flex-wrap items-center gap-1.5 mb-2">
                      <StatusBadge update={u} />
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
          </>
        )}

        <p className="mt-8 text-[13px] text-[#64748B] dark:text-[#94A3B8] leading-relaxed">
          {hi
            ? 'RailwayPrep एक स्वतंत्र अभ्यास पोर्टल है और Staff Selection Commission या Delhi Police से संबद्ध नहीं है। आवेदन, परिणाम और reporting के लिए हमेशा आधिकारिक ssc.gov.in / delhipolice.gov.in देखें।'
            : 'RailwayPrep is an independent practice portal and is not affiliated with the Staff Selection Commission or Delhi Police. For applications, results and reporting, always check the official ssc.gov.in / delhipolice.gov.in websites.'}
        </p>
      </div>
    </div>
  );
}
