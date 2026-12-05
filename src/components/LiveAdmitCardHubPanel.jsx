import React, { useEffect, useState } from 'react';
import { BellRing, ExternalLink, FileCheck2, Globe, Search } from 'lucide-react';
import { OFFICIAL_21_RRB_ZONES_LINKS } from '../data/trafficToolsData';
import { getRrbZoneSeoByCode } from '../data/seoExpansionData';
import { trackEvent } from '../utils/googleServices';

export default function LiveAdmitCardHubPanel({ onSwitchTool, onNavigateRoute }) {
  const [notices, setNotices] = useState([]);
  const [updatedAt, setUpdatedAt] = useState('');
  const [filterCat, setFilterCat] = useState('All');
  const [zoneQuery, setZoneQuery] = useState('');

  useEffect(() => {
    let mounted = true;
    const load = async () => {
      try {
        const res = await fetch('/live_notices_cache.json');
        if (!res.ok) throw new Error('local cache miss');
        const data = await res.json();
        if (mounted && Array.isArray(data?.notices)) {
          setNotices(data.notices);
          setUpdatedAt(data.updated_at_ist || '');
        }
      } catch {
        try {
          const fallbackRes = await fetch(
            'https://raw.githubusercontent.com/tasleem7645/railwayprep/main/public/live_notices_cache.json'
          );
          if (fallbackRes.ok) {
            const fbData = await fallbackRes.json();
            if (mounted && Array.isArray(fbData?.notices)) {
              setNotices(fbData.notices);
              setUpdatedAt(fbData.updated_at_ist || '');
            }
          }
        } catch {}
      }
    };
    load();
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
    <div className="space-y-8">
      {/* Live Notice & Admit Card Links Feed */}
      <div className="bg-slate-900/70 border border-slate-800 rounded-3xl p-6 sm:p-8 shadow-xl space-y-5">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <h2 className="text-lg sm:text-xl font-black text-white flex items-center gap-2">
              <BellRing className="w-5 h-5 text-rose-400" />
              <span>Live RRB Admit Card, E-Call Letter &amp; Official Notice Links</span>
            </h2>
            <p className="text-xs text-slate-400 mt-1">
              21 आधिकारिक RRB बोर्ड से सीधे अपडेटेड ई-कॉल लेटर, DV शेड्यूल, और रिजल्ट लिंक (ऑटो-सिंक {updatedAt ? updatedAt.slice(0, 10) : 'Live'})।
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
                  ? 'bg-rose-500 text-white border-rose-400 font-black'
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
                  <div className="text-xs sm:text-sm font-bold text-white leading-snug">{n.headline}</div>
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
          <div className="p-6 rounded-2xl bg-slate-950 border border-slate-800 text-xs text-slate-400 text-center">
            आधिकारिक नोटिस लोड हो रहे हैं — या नीचे दी गई 21 आधिकारिक RRB वेबसाइट्स सूची से सीधे अपना ज़ोन खोलें।
          </div>
        )}
      </div>

      {/* Verified 21 RRB Official Websites Directory */}
      <div className="bg-slate-900/70 border border-slate-800 rounded-3xl p-6 sm:p-8 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="text-base sm:text-lg font-black text-white flex items-center gap-2">
              <Globe className="w-5 h-5 text-teal-400" />
              <span>All 21 Official RRB Regional Websites Directory</span>
            </h3>
            <p className="text-xs text-slate-400 mt-0.5">नकली वेबसाइटों से बचें — सीधे आधिकारिक .gov.in / .nic.in पोर्टल या <a href="/rrb" onClick={(e) => { e.preventDefault(); onNavigateRoute?.('rrb'); }} className="text-teal-300 font-bold hover:underline">Zone Cutoff &amp; Notices Hub →</a> खोलें:</p>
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
                    className="text-[10px] font-bold text-emerald-400 hover:underline pt-1 border-t border-slate-800/80"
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
