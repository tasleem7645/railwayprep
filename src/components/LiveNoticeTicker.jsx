import React, { useEffect, useRef, useState } from 'react';
import { BellRing, ChevronLeft, ChevronRight, ExternalLink, FileText, Radio, Send, X } from 'lucide-react';
import { MONETIZATION_CONFIG } from '../config/monetizationConfig';
import { fetchLatestLiveNotices } from '../utils/liveNoticesHelper';

const RRB_ZONES = [
  'Ahmedabad', 'Ajmer', 'Bengaluru', 'Bhopal', 'Bhubaneswar', 'Bilaspur',
  'Chandigarh', 'Chennai', 'Gorakhpur', 'Guwahati', 'Jammu-Srinagar',
  'Kolkata', 'Malda', 'Mumbai', 'Muzaffarpur', 'Patna', 'Prayagraj',
  'Ranchi', 'Secunderabad', 'Siliguri', 'Thiruvananthapuram',
];

function isPointerOutsideRect(event, element) {
  if (!element) return false;
  const r = element.getBoundingClientRect();
  return (
    event.clientX < r.left ||
    event.clientX > r.right ||
    event.clientY < r.top ||
    event.clientY > r.bottom
  );
}

export default function LiveNoticeTicker({ onOpenRoute = null }) {
  const [feedData, setFeedData] = useState(null);
  const [activeIndex, setActiveIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [filterKind, setFilterKind] = useState('all');
  const [selectedZone, setSelectedZone] = useState('all');
  const dialogRef = useRef(null);
  const pressedOutsideRef = useRef(false);

  const alertsUrl =
    MONETIZATION_CONFIG.community.telegramAlertsChannelUrl || 'https://t.me/RRB_Alerts_Official';

  useEffect(() => {
    let cancelled = false;
    async function loadNotices() {
      const best = await fetchLatestLiveNotices((fresh) => {
        if (!cancelled && fresh?.notices?.length) {
          setFeedData(fresh);
        }
      });
      if (!cancelled && best?.notices?.length) {
        setFeedData(best);
      }
    }
    loadNotices();
    return () => {
      cancelled = true;
    };
  }, []);

  const rawNotices = feedData?.notices || [];
  const paramedicalPinnedNotice = {
    uid: 'pinned_paramedical_2026_ak',
    kind: 'official_rrb',
    cen: '05/2026',
    category: 'Answer Key Out',
    headline: 'RRB Paramedical Categories 2026 Answer Key Out — Check Marks, Shift Rank & ₹10 Gift',
    source: 'Paramedical 2026',
    internalRoute: 'tools/rrb-paramedical-answer-key-calculator',
    link: '/tools/rrb-paramedical-answer-key-calculator',
    published: 'LIVE NOW',
  };
  const notices = [paramedicalPinnedNotice, ...rawNotices.filter((n) => n.uid !== paramedicalPinnedNotice.uid)];

  useEffect(() => {
    if (notices.length <= 1 || isPaused) return undefined;
    const id = setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % notices.length);
    }, 5500);
    return () => clearInterval(id);
  }, [notices.length, isPaused]);

  const currentNotice = notices.length ? notices[activeIndex % notices.length] : null;
  const kindFilteredNotices =
    filterKind === 'official_rrb'
      ? notices.filter((n) => n.kind === 'official_rrb')
      : filterKind === 'news'
        ? notices.filter((n) => n.kind !== 'official_rrb')
        : notices;
  const filteredNotices =
    selectedZone === 'all'
      ? kindFilteredNotices
      : kindFilteredNotices.filter((n) => {
          const src = (n.source || '').toLowerCase();
          const hdl = (n.headline || '').toLowerCase();
          const z = selectedZone.toLowerCase();
          return src.includes(z) || src.includes('all 21 official') || hdl.includes(z);
        });

  const openModal = () => {
    const dlg = dialogRef.current;
    if (dlg && !dlg.open) {
      dlg.showModal();
    }
  };

  const closeModal = () => {
    const dlg = dialogRef.current;
    if (dlg && dlg.open) {
      dlg.close();
    }
  };

  return (
    <section
      aria-label="Live Official RRB Notices Ticker"
      className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-4"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
    >
      <div className="rp-card-editorial min-h-[52px] rounded-2xl bg-slate-900/80 border border-slate-800/90 px-3 sm:px-4 py-2.5 flex flex-col md:flex-row items-stretch md:items-center justify-between gap-2.5">
        {/* Left Live Status + Active Rotating Notice */}
        <div className="flex items-center gap-2.5 min-w-0 flex-1">
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-rose-500/12 border border-rose-500/30 text-rose-300 text-[10px] font-bold uppercase tracking-wider shrink-0">
            <span className="w-2 h-2 rounded-full bg-rose-500 shrink-0" />
            <span>RRB Live</span>
          </span>

          {currentNotice ? (
            <div className="flex items-center gap-2 min-w-0 flex-1">
              <a
                href={currentNotice.link || alertsUrl}
                target={currentNotice.internalRoute ? undefined : '_blank'}
                rel={currentNotice.internalRoute ? undefined : 'noopener noreferrer'}
                onClick={(e) => {
                  if (currentNotice.internalRoute && onOpenRoute && !e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey) {
                    e.preventDefault();
                    onOpenRoute(currentNotice.internalRoute);
                  }
                }}
                className="min-w-0 flex-1 flex items-center gap-2 text-xs sm:text-sm font-semibold text-slate-100 hover:text-teal-300 transition-colors group"
                title={currentNotice.headline}
              >
                <span className="hidden sm:inline-block px-1.5 py-0.5 rounded bg-slate-800 border border-slate-700 text-[10px] font-bold text-amber-300 shrink-0">
                  {currentNotice.source}
                </span>
                <span className="truncate">{currentNotice.headline}</span>
                <span className="text-[10px] text-slate-400 font-mono shrink-0 hidden lg:inline">
                  ({currentNotice.published})
                </span>
                <ExternalLink className="w-3.5 h-3.5 text-slate-400 group-hover:text-teal-300 shrink-0" />
              </a>

              <div className="hidden sm:flex items-center gap-1 shrink-0">
                <button
                  type="button"
                  disabled={notices.length <= 1}
                  aria-label="Previous railway notice"
                  onClick={() => setActiveIndex((prev) => (prev - 1 + notices.length) % notices.length)}
                  className="p-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 cursor-pointer transition-colors disabled:opacity-40 disabled:cursor-default"
                >
                  <ChevronLeft className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  disabled={notices.length <= 1}
                  aria-label="Next railway notice"
                  onClick={() => setActiveIndex((prev) => (prev + 1) % notices.length)}
                  className="p-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 cursor-pointer transition-colors disabled:opacity-40 disabled:cursor-default"
                >
                  <ChevronRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ) : (
            <span className="text-xs text-slate-300 truncate">
              21 RRBs Official Notices, Admit Cards, City Slips &amp; PDFs — Real-Time Feed
            </span>
          )}
        </div>

        {/* Right Actions: View All Dialog + Direct Telegram Alerts CTA */}
        <div className="flex items-center justify-between md:justify-end gap-2 shrink-0">
            <button
              type="button"
              onClick={openModal}
              className="rp-press min-w-[120px] justify-center px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-[11px] font-bold text-slate-200 flex items-center gap-1.5 cursor-pointer touch-manipulation tabular-nums"
            >
              <BellRing className="w-3.5 h-3.5 text-amber-400 shrink-0" />
              <span>All Notices ({notices.length})</span>
            </button>
          <a
            href={alertsUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="rp-cta-amber px-3 py-1.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-bold text-[11px] flex items-center gap-1.5 whitespace-nowrap shrink-0 touch-manipulation"
          >
            <Send className="w-3.5 h-3.5" />
            <span>@RRB_Alerts_Official</span>
          </a>
        </div>
      </div>

      {/* Native Accessible Top-Layer Dialog for Full Live Notice Board */}
      <dialog
        ref={dialogRef}
        aria-labelledby="live-notices-dialog-title"
        closedby="any"
        onPointerDown={(e) => {
          pressedOutsideRef.current = isPointerOutsideRect(e, dialogRef.current);
        }}
        onPointerUp={(e) => {
          if (pressedOutsideRef.current && isPointerOutsideRect(e, dialogRef.current)) {
            closeModal();
          }
          pressedOutsideRef.current = false;
        }}
        className="m-auto w-[min(94vw,46rem)] max-h-[85vh] rounded-2xl bg-[#0B1120] text-slate-100 border border-slate-700/80 shadow-2xl p-0 backdrop:bg-slate-950/75 backdrop:backdrop-blur-sm"
      >
        <div className="flex flex-col max-h-[85vh]">
          <div className="p-4 sm:p-5 border-b border-slate-800 flex items-center justify-between gap-3">
            <div>
              <h1 id="live-notices-dialog-title" className="font-display text-base sm:text-lg font-bold text-white flex items-center gap-2">
                <Radio className="w-4 h-4 text-rose-400" />
                <span>Real-Time 21-RRB Official Notice Board</span>
              </h1>
              <p className="text-[11px] text-slate-400 mt-0.5">
                {feedData?.updated_at_ist
                  ? `Last synced (IST): ${feedData.updated_at_ist.slice(0, 16).replace('T', ' ')}`
                  : 'Official PDFs & fresh Railway updates'}
              </p>
            </div>
            <button
              type="button"
              onClick={closeModal}
              aria-label="Close live notices board"
              className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white cursor-pointer transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Filter Strip */}
          <div className="px-4 sm:px-5 py-2.5 border-b border-slate-800/80 flex flex-wrap items-center justify-between gap-2 bg-slate-900/50">
            <div className="flex flex-wrap items-center gap-2">
              {[
                { id: 'all', label: `All (${notices.length})` },
                { id: 'official_rrb', label: `Official RRB PDFs (${notices.filter((n) => n.kind === 'official_rrb').length})` },
                { id: 'news', label: `Exam Updates (${notices.filter((n) => n.kind !== 'official_rrb').length})` },
              ].map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setFilterKind(tab.id)}
                  className={`px-3 py-1 rounded-lg text-xs font-bold cursor-pointer transition-colors ${
                    filterKind === tab.id
                      ? 'bg-teal-500 text-slate-950'
                      : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
            <div className="flex items-center gap-2">
              <label htmlFor="rrb-zone-filter" className="text-[11px] font-bold text-slate-400">
                Zone:
              </label>
              <select
                id="rrb-zone-filter"
                name="rrb-zone-filter"
                value={selectedZone}
                onChange={(e) => setSelectedZone(e.target.value)}
                className="px-2.5 py-1 rounded-lg bg-slate-800 border border-slate-700 text-xs font-bold text-slate-100 focus:outline-none focus:border-teal-400 cursor-pointer"
              >
                <option value="all">All 21 RRB Zones</option>
                {RRB_ZONES.map((z) => (
                  <option key={z} value={z}>
                    RRB {z}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Notice List */}
          <div className="p-4 sm:p-5 space-y-2.5 overflow-y-auto flex-1">
            {filteredNotices.length === 0 ? (
              <div className="py-10 text-center text-xs text-slate-400">
                No notices matched this filter right now. Try selecting All 21 RRB Zones.
              </div>
            ) : (
              filteredNotices.map((item) => (
                <a
                  key={item.uid || item.headline}
                  href={item.link || alertsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="block p-3.5 rounded-2xl bg-slate-900/90 hover:bg-slate-800/90 border border-slate-800 hover:border-teal-500/40 transition-all group"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 mb-1">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span
                        className={`px-2 py-0.5 rounded text-[10px] font-black uppercase ${
                          item.kind === 'official_rrb'
                            ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                            : 'bg-sky-500/20 text-sky-300 border border-sky-500/30'
                        }`}
                      >
                        {item.kind === 'official_rrb' ? 'Official PDF' : 'Breaking'}
                      </span>
                      <span className="text-[11px] font-bold text-amber-300">{item.source}</span>
                      {item.cen && (
                        <span className="text-[10px] font-mono text-slate-400">CEN {item.cen}</span>
                      )}
                    </div>
                    <span className="text-[10px] font-mono text-slate-400">{item.published}</span>
                  </div>
                  <div className="text-xs sm:text-sm font-semibold text-slate-100 group-hover:text-teal-300 flex items-start justify-between gap-2">
                    <span>{item.headline}</span>
                    <FileText className="w-4 h-4 text-slate-500 group-hover:text-teal-400 shrink-0 mt-0.5" />
                  </div>
                </a>
              ))
            )}
          </div>

          {/* Modal Footer CTA */}
          <div className="p-4 border-t border-slate-800 bg-slate-950/70 flex flex-col sm:flex-row items-center justify-between gap-3">
            <span className="text-xs text-slate-300">
              Page-1 PDF Preview, Instant Alerts & Free Revision PDFs Telegram पर पाने के लिए:
            </span>
            <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto justify-end">
              <a
                href="https://t.me/RailwayPrepOfficialBot?start=formula"
                target="_blank"
                rel="noopener noreferrer"
                className="px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 border border-teal-500/40 text-teal-300 font-bold text-xs flex items-center justify-center gap-1.5"
              >
                <FileText className="w-3.5 h-3.5" />
                <span>Free Formula PDF Bot</span>
              </a>
              <a
                href={alertsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="px-4 py-2 rounded-xl bg-gradient-to-r from-rose-500 to-amber-500 text-slate-950 font-black text-xs flex items-center justify-center gap-1.5"
              >
                <Send className="w-3.5 h-3.5" />
                <span>Join @RRB_Alerts_Official</span>
              </a>
            </div>
          </div>
        </div>
      </dialog>
    </section>
  );
}
