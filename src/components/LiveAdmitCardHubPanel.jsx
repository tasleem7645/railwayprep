import React, { useEffect, useState } from 'react';
import { BellRing, ExternalLink, FileCheck2, Globe, Search } from 'lucide-react';
import { OFFICIAL_21_RRB_ZONES_LINKS } from '../data/trafficToolsData';
import { getRrbZoneSeoByCode } from '../data/seoExpansionData';
import { trackEvent } from '../utils/googleServices';
import { fetchLatestLiveNotices } from '../utils/liveNoticesHelper';
import { NtpcFunnelTiles, NTPC_WINDOW_UPDATED } from './NtpcExamWindow';

export default function LiveAdmitCardHubPanel({ onSwitchTool, onNavigateRoute, onOpenAuth = null, onOpenPassPro = null, user = null, hasPassPro = false }) {
  const [notices, setNotices] = useState([]);
  const [updatedAt, setUpdatedAt] = useState('');
  const [filterCat, setFilterCat] = useState('All');
  const [zoneQuery, setZoneQuery] = useState('');

  useEffect(() => {
    let mounted = true;
    fetchLatestLiveNotices().then((data) => {
      if (mounted && Array.isArray(data?.notices)) {
        setNotices(data.notices);
        setUpdatedAt(data.updated_at_ist || '');
      }
    });
    return () => {
      mounted = false;
    };
  }, []);

  const filteredNotices = notices.filter((n) => {
    if (filterCat === 'All') return true;
    const cat = String(n.category || '').toLowerCase();
    const hl = String(n.headline || '').toLowerCase();
    if (filterCat === 'Admit / E-Call') {
      return cat.includes('admit') || hl.includes('e-call') || hl.includes('call letter') || hl.includes('city') || hl.includes('schedule');
    }
    if (filterCat === 'DV / Panel') {
      return cat.includes('document') || cat.includes('selection') || hl.includes('dv') || hl.includes('panel');
    }
    if (filterCat === 'Results / Cutoff') {
      return cat.includes('result') || hl.includes('result') || hl.includes('cut off') || hl.includes('score');
    }
    return true;
  });

  const filteredZones = OFFICIAL_21_RRB_ZONES_LINKS.filter((z) => {
    const q = zoneQuery.trim().toLowerCase();
    if (!q) return true;
    return `${z.code} ${z.name}`.toLowerCase().includes(q);
  });

  return (
    <div className="rp-tool-a space-y-8">
      {/* Exam-window funnel tiles: free mock, daily quiz, signup, Pass Pro */}
      <NtpcFunnelTiles
        onNavigate={onNavigateRoute}
        onOpenAuth={onOpenAuth}
        onOpenPassPro={onOpenPassPro}
        user={user}
        hasPassPro={hasPassPro}
        source="admit_card_links"
      />

      {/* NTPC Graduate City Intimation Slip update (CEN 06/2026) */}
      <div className="bg-slate-900/70 border border-slate-800 rounded-3xl p-4 sm:p-8 shadow-xl space-y-5">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <h2 className="text-lg sm:text-xl font-black text-white flex items-center gap-2">
              <BellRing className="w-5 h-5 text-[#C24E0A]" />
              <span>RRB NTPC Graduate City Intimation Slip 2026 Out (CEN 06/2026)</span>
            </h2>
            <p className="text-xs text-slate-400 mt-1">
              CBT-1 for 3,548 Graduate posts is scheduled on 23, 24, 28, 29, 30 and 31 December 2026 (tentative schedule). The exam city and date link is live on the official RRB website for all six exam dates (31 December slip live 21 December). Updated on {NTPC_WINDOW_UPDATED}.
            </p>
          </div>
          <a
            href="https://rrb.indianrailways.gov.in/"
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => trackEvent('official_notice_link_click', { source: 'ntpc_city_slip', cen: '06/2026' })}
            className="px-4 py-2 rounded-xl bg-[#C24E0A] hover:bg-[#B34A08] text-white font-black text-xs inline-flex items-center gap-1.5"
          >
            <span>Check Exam City on Official RRB Website</span>
            <ExternalLink className="w-4 h-4" />
          </a>
        </div>
        <div className="space-y-2.5 text-xs">
          {[
            ['23 December 2026', 'City slip link live — check now', 'E-call letter out (19 December) — download now'],
            ['24 December 2026', 'City slip link live — check now', 'E-call letter out (20 December) — download now'],
            ['28 December 2026', 'City slip link live — check now', 'E-call letter around 24 December'],
            ['29 December 2026', 'City slip link live — check now', 'E-call letter around 25 December'],
            ['30 December 2026', 'City slip link live — check now', 'E-call letter around 26 December'],
            ['31 December 2026', 'City slip link live (21 December) — check now', 'E-call letter around 27 December'],
          ].map(([exam, slip, admit]) => (
            <div key={exam} className="p-3.5 rounded-2xl bg-slate-950/90 border border-slate-800 grid grid-cols-1 sm:grid-cols-3 gap-1.5 sm:gap-3">
              <div className="font-bold text-white">Exam: {exam}</div>
              <div className="text-slate-300">{slip}</div>
              <div className="text-slate-300">{admit}</div>
            </div>
          ))}
        </div>
        <div className="text-xs text-slate-300 space-y-2">
          <p className="font-bold text-white">How to check your exam city</p>
          <ol className="list-decimal pl-5 space-y-1">
            <li>Open the official RRB website from the button above.</li>
            <li>Open the CEN 06/2026 link for viewing the exam city and date.</li>
            <li>Log in with your registration number and date of birth / password, as asked on the official portal.</li>
            <li>Check your exam city and date, and download the slip for travel planning.</li>
          </ol>
          <p>
            Full status, dates table and FAQs:{' '}
            <a href="/rrb-ntpc-admit-card" onClick={(e) => { e.preventDefault(); onNavigateRoute?.('rrb-ntpc-admit-card'); }} className="font-bold text-orange-300 hover:underline">RRB NTPC Admit Card 2026 (primary page)</a>
            {' · '}
            <a href="/rrb-ntpc-city-intimation-slip" onClick={(e) => { e.preventDefault(); onNavigateRoute?.('rrb-ntpc-city-intimation-slip'); }} className="font-bold text-orange-300 hover:underline">NTPC City Intimation Slip</a>
            {' · '}
            <a href="/railway-updates" onClick={(e) => { e.preventDefault(); onNavigateRoute?.('railway-updates'); }} className="font-bold text-orange-300 hover:underline">Latest Railway Updates</a>
          </p>
          <p>SC/ST candidates can download the travel authority from the same official link. The city intimation slip is not the admit card — the exact exam centre address comes with the e-call letter, which is issued about 4 days before your exam date (around 19 December for the 23 December exam). Dates after 24 December are approximate, based on the official 10-day / 4-day schedule. Carry your original Aadhaar (keep it unlocked) — Aadhaar-linked biometric verification is done before entry, and there is no sectional time limit in the actual CBT-1.</p>
        </div>
      </div>

      {/* Live Notice & Admit Card Links Feed */}
      <div className="bg-slate-900/70 border border-slate-800 rounded-3xl p-4 sm:p-8 shadow-xl space-y-5">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <h2 className="text-lg sm:text-xl font-black text-white flex items-center gap-2">
              <BellRing className="w-5 h-5 text-[#C24E0A]" />
              <span>Live RRB Admit Card, E-Call Letter &amp; Official Notice Links</span>
            </h2>
            <p className="text-xs text-slate-400 mt-1">
              Updated e-call letter, document-verification schedule and result links from all 21 official RRB boards (last synced: {updatedAt ? updatedAt.slice(0, 10) : 'Live'}).
            </p>
          </div>
          <button
            type="button"
            onClick={() => onSwitchTool?.('answer-key')}
            className="px-4 py-2 rounded-xl bg-teal-500 hover:bg-teal-400 text-slate-950 font-black text-xs inline-flex items-center gap-1.5 cursor-pointer"
          >
            <FileCheck2 className="w-4 h-4" />
            <span>Open Answer Key Checker →</span>
          </button>
        </div>

        <div className="flex flex-wrap gap-2 text-xs">
          {['All', 'Admit / E-Call', 'DV / Panel', 'Results / Cutoff'].map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setFilterCat(cat)}
              className={`px-3.5 py-1.5 rounded-xl font-bold cursor-pointer border ${
                filterCat === cat
                  ? 'bg-[#C24E0A] text-white border-[#C24E0A] font-black'
                  : 'bg-slate-950 border-slate-800 text-slate-300 hover:text-white'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {filteredNotices.length > 0 ? (
          <div className="space-y-2.5 max-h-[430px] overflow-y-auto pr-1">
            {filteredNotices.slice(0, 20).map((n) => (
              <div
                key={n.uid}
                className="p-4 rounded-2xl bg-slate-950/90 border border-slate-800 hover:border-teal-500/40 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
              >
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2 text-[10px] font-black">
                    <span className="px-2 py-0.5 rounded bg-teal-500/15 text-teal-300 border border-teal-500/30">
                      {n.source}
                    </span>
                    {n.cen && (
                      <span className="px-2 py-0.5 rounded bg-amber-500/15 text-amber-300 border border-amber-500/30">
                        CEN {n.cen}
                      </span>
                    )}
                    <span className="text-slate-400">{n.published}</span>
                  </div>
                  {n.link ? (
                    <a href={n.link} target="_blank" rel="noopener noreferrer" onClick={() => trackEvent('official_notice_link_click', { source: n.source, cen: n.cen || 'na' })} className="block text-xs sm:text-sm font-bold text-white leading-snug hover:underline">{n.headline}</a>
                  ) : (
                    <div className="text-xs sm:text-sm font-bold text-white leading-snug">{n.headline}</div>
                  )}
                </div>
                {n.link && (
                  <a
                    href={n.link}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() => trackEvent('official_notice_link_click', { source: n.source, cen: n.cen || 'na' })}
                    className="px-3.5 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-700 text-teal-300 font-bold text-xs inline-flex items-center gap-1.5 shrink-0"
                  >
                    <span>Open Official Link</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                )}
              </div>
            ))}
          </div>
        ) : (
          <div className="p-4 sm:p-6 rounded-2xl bg-slate-950 border border-slate-800 text-xs text-slate-400 text-center">
            Official notices are loading. You can also open your zone directly from the list of 21 official RRB websites below.
          </div>
        )}
      </div>

      {/* Verified 21 RRB Official Websites Directory */}
      <div className="bg-slate-900/70 border border-slate-800 rounded-3xl p-4 sm:p-8 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="text-base sm:text-lg font-black text-white flex items-center gap-2">
              <Globe className="w-5 h-5 text-teal-400" />
              <span>All 21 Official RRB Regional Websites Directory</span>
            </h3>
            <p className="text-xs text-slate-400 mt-0.5">Avoid fake websites — use only the official .gov.in / .nic.in portals, or open the <a href="/rrb" onClick={(e) => { e.preventDefault(); onNavigateRoute?.('rrb'); }} className="text-teal-300 font-bold hover:underline">Zone Cutoff and Notices Hub</a>:</p>
          </div>
          <div className="relative w-full sm:w-64">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-2.5" />
            <input
              type="text"
              value={zoneQuery}
              onChange={(e) => setZoneQuery(e.target.value)}
              placeholder="Search RRB Ahmedabad, Patna..."
              className="w-full rounded-xl bg-slate-950 border border-slate-700 pl-8 pr-3 py-2 text-xs text-white focus:border-teal-400 focus:outline-none"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
          {filteredZones.map((z) => {
            const zoneSeo = getRrbZoneSeoByCode(z.code);
            return (
              <div
                key={z.code}
                className="p-3.5 rounded-2xl bg-slate-950/90 hover:bg-slate-900 border border-slate-800 hover:border-teal-500/40 flex flex-col justify-between gap-2 text-xs transition-all"
              >
                <a
                  href={z.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => trackEvent('official_rrb_site_click', { rrb_code: z.code })}
                  className="flex items-center justify-between gap-2"
                >
                  <div className="min-w-0">
                    <div className="font-bold text-white">{z.name}</div>
                    <div className="text-[11px] font-mono text-teal-400 truncate">{z.url}</div>
                  </div>
                  <ExternalLink className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                </a>
                {zoneSeo && (
                  <a
                    href={zoneSeo.path}
                    onClick={(e) => {
                      e.preventDefault();
                      onNavigateRoute?.(zoneSeo.routeKey);
                    }}
                    className="text-[10px] font-bold text-[#B34A08] hover:underline pt-1 border-t border-slate-800/80"
                  >
                    View {z.code} Safe Cutoff &amp; Zone Notices →
                  </a>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
