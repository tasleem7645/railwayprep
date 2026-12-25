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
    published: 'New',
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
      aria-label="Official RRB Notices"
      className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-4"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
      onTouchStart={() => setIsPaused(true)}
      onFocusCapture={() => setIsPaused(true)}
    >
      <div className="min-h-[52px] rounded-lg bg-[#FFF7EF] border border-l-[6px] shadow-[0_2px_8px_rgba(16,42,67,0.10)] border-[#F0C9A8] border-l-[#B42318] px-3 sm:px-4 py-3 flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3">
        {/* Left Live Status + Active Rotating Notice */}
        <div className="flex items-center gap-2.5 min-w-0 flex-1">
          <button type="button" onClick={openModal} aria-label="Open all RRB notices" className="inline-flex items-center gap-1.5 min-h-[36px] px-2 py-1 rounded bg-[#B42318] border border-[#B42318] text-white text-[10px] font-bold uppercase tracking-wider shrink-0 cursor-pointer touch-manipulation">
            <span className="w-2 h-2 rounded-full bg-white shrink-0" aria-hidden="true" />
            <span>RRB Notices</span>
          </button>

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
                className="min-w-0 flex-1 flex items-start sm:items-center gap-2 text-sm font-bold leading-snug text-[#102A43] hover:text-[#1D6FB8] transition-colors group"
                title={currentNotice.headline}
              >
                <span className="hidden min-[430px]:inline-block px-1.5 py-0.5 rounded bg-white dark:bg-[#141822] border border-[#F0C9A8] dark:border-[#252B3B] text-[10px] font-bold text-[#102A43] dark:text-[#F8FAFC] shrink-0">
                  {currentNotice.source}
                </span>
                <span className="min-w-0 break-words line-clamp-2 sm:line-clamp-1">{currentNotice.headline}</span>
                <span className="text-[10px] text-[#5B6570] font-mono shrink-0 hidden lg:inline">
                  ({currentNotice.published})
                </span>
                <ExternalLink className="w-3.5 h-3.5 text-[#5B6570] group-hover:text-[#1D6FB8] shrink-0" />
              </a>

              <div className="hidden sm:flex items-center gap-1 shrink-0">
                <button
                  type="button"
                  disabled={notices.length <= 1}
                  aria-label="Previous railway notice"
                  onClick={() => setActiveIndex((prev) => (prev - 1 + notices.length) % notices.length)}
                  className="p-1 rounded-lg bg-[#F2F4F7] hover:bg-[#E8ECF0] text-[#3D4A57] cursor-pointer transition-colors disabled:opacity-40 disabled:cursor-default"
                >
                  <ChevronLeft className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  disabled={notices.length <= 1}
                  aria-label="Next railway notice"
                  onClick={() => setActiveIndex((prev) => (prev + 1) % notices.length)}
                  className="p-1 rounded-lg bg-[#F2F4F7] hover:bg-[#E8ECF0] text-[#3D4A57] cursor-pointer transition-colors disabled:opacity-40 disabled:cursor-default"
                >
                  <ChevronRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ) : (
            <span className="text-xs text-[#3D4A57] truncate">
              21 RRBs Official Notices, Admit Cards, City Slips &amp; PDFs
            </span>
          )}
        </div>

        {/* Right Actions: View All Dialog + Direct Telegram Alerts CTA */}
        <div className="grid grid-cols-2 md:flex md:items-center md:justify-end gap-2 shrink-0">
            <button
              type="button"
              onClick={openModal}
              className="rp-press min-w-0 min-h-[44px] justify-center px-3 py-2 rounded-md bg-[#102A43] hover:bg-[#1B3A5C] border border-[#102A43] text-xs font-bold text-white flex items-center gap-1.5 cursor-pointer touch-manipulation tabular-nums text-center"
            >
              <BellRing className="w-3.5 h-3.5 text-white shrink-0" />
              <span>All Notices ({notices.length})</span>
            </button>
          <a
            href={alertsUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="min-w-0 min-h-[44px] justify-center px-3 py-2 rounded-md bg-[#C24E0A] hover:bg-[#B34A08] text-white font-bold text-xs flex items-center gap-1.5 shrink-0 touch-manipulation text-center"
          >
            <Send className="w-3.5 h-3.5" />
            <span>Telegram Alerts</span>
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
        className="m-auto w-[min(94vw,46rem)] max-h-[85vh] rounded-lg bg-white dark:bg-[#141822] text-[#1C2733] dark:text-[#F8FAFC] border border-[#DFE3E8] dark:border-[#252B3B] shadow-[0_1px_2px_rgba(16,42,67,0.06)] p-0 backdrop:bg-[#102A43]/50"
      >
        <div className="flex flex-col max-h-[85vh]">
          <div className="p-4 sm:p-5 border-b border-[#DFE3E8] flex items-center justify-between gap-3">
            <div>
              <h1 id="live-notices-dialog-title" className="text-base sm:text-lg font-bold text-[#102A43] flex items-center gap-2">
                <Radio className="w-4 h-4 text-[#B42318]" />
                <span>21-RRB Official Notice Board</span>
              </h1>
              <p className="text-[11px] text-[#5B6570] mt-0.5">
                {feedData?.updated_at_ist
                  ? `Last synced (IST): ${feedData.updated_at_ist.slice(0, 16).replace('T', ' ')}`
                  : 'Official PDFs & fresh Railway updates'}
              </p>
            </div>
            <button
              type="button"
              onClick={closeModal}
              aria-label="Close live notices board"
              className="p-2 rounded-md bg-[#F2F4F7] hover:bg-[#E8ECF0] text-[#3D4A57] hover:text-[#102A43] cursor-pointer transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Filter Strip */}
          <div className="px-4 sm:px-5 py-2.5 border-b border-[#DFE3E8] flex flex-wrap items-center justify-between gap-2 bg-[#F2F4F7]">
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
                  className={`min-h-[40px] px-3 py-1.5 rounded-lg text-xs font-bold cursor-pointer transition-colors ${
                    filterKind === tab.id
                      ? 'bg-[#102A43] text-white'
                      : 'bg-[#F2F4F7] text-[#3D4A57] hover:bg-[#E8ECF0]'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
            <div className="flex items-center gap-2">
              <label htmlFor="rrb-zone-filter" className="text-[11px] font-bold text-[#5B6570]">
                Zone:
              </label>
              <select
                id="rrb-zone-filter"
                name="rrb-zone-filter"
                value={selectedZone}
                onChange={(e) => setSelectedZone(e.target.value)}
                className="max-w-[180px] min-h-[40px] px-2 py-1 rounded bg-white dark:bg-[#141822] border border-[#C3CCD4] dark:border-[#252B3B] text-xs font-bold text-[#1C2733] dark:text-[#F8FAFC] focus:outline-none focus:border-[#1D6FB8] cursor-pointer"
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
              <div className="py-10 text-center text-xs text-[#5B6570]">
                No notices matched this filter right now. Try selecting All 21 RRB Zones.
              </div>
            ) : (
              filteredNotices.map((item) => (
                <a
                  key={item.uid || item.headline}
                  href={item.link || alertsUrl}
                  target={item.internalRoute ? undefined : '_blank'}
                  rel={item.internalRoute ? undefined : 'noopener noreferrer'}
                  onClick={(e) => {
                    if (item.internalRoute && onOpenRoute && !e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey) {
                      e.preventDefault();
                      closeModal();
                      onOpenRoute(item.internalRoute);
                    }
                  }}
                  className="block p-3.5 rounded-lg bg-[#FFF7EF] hover:bg-[#FFF3EC] border border-l-4 border-[#F0C9A8] border-l-[#C24E0A] transition-all group"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 mb-1">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span
                        className={`px-2 py-0.5 rounded text-[10px] font-semibold uppercase ${
                          item.kind === 'official_rrb'
                            ? 'bg-[#F2F4F7] text-[#1E7A46] border border-[#DFE3E8]'
                            : 'bg-[#F2F4F7] text-[#1D6FB8] border border-[#DFE3E8]'
                        }`}
                      >
                        {item.kind === 'official_rrb' ? 'Official PDF' : 'Breaking'}
                      </span>
                      <span className="text-[11px] font-bold text-[#102A43]">{item.source}</span>
                      {item.cen && (
                        <span className="text-[10px] font-mono text-[#5B6570]">CEN {item.cen}</span>
                      )}
                    </div>
                    <span className="text-[10px] font-mono text-[#5B6570]">{item.published}</span>
                  </div>
                  <div className="text-sm font-bold leading-snug text-[#102A43] group-hover:text-[#1D6FB8] flex items-start justify-between gap-2">
                    <span className="min-w-0 break-words">{item.headline}</span>
                    <FileText className="w-4 h-4 text-[#5B6570] group-hover:text-[#1D6FB8] shrink-0 mt-0.5" />
                  </div>
                </a>
              ))
            )}
          </div>

          {/* Modal Footer CTA */}
          <div className="p-4 border-t border-[#DFE3E8] dark:border-[#252B3B] bg-white dark:bg-[#141822] flex flex-col sm:flex-row items-center justify-between gap-3">
            <span className="text-xs text-[#3D4A57]">
              Get first-page PDF previews, instant alerts and free revision PDFs on Telegram:
            </span>
            <div className="grid grid-cols-1 min-[430px]:grid-cols-2 sm:flex sm:flex-wrap items-center gap-2 w-full sm:w-auto sm:justify-end">
              <a
                href="https://t.me/RailwayPrepOfficialBot?start=formula"
                target="_blank"
                rel="noopener noreferrer"
                className="px-3.5 py-2 rounded-md bg-[#F2F4F7] hover:bg-[#E8ECF0] border border-[#DFE3E8] text-[#1D6FB8] font-bold text-xs flex items-center justify-center gap-1.5"
              >
                <FileText className="w-3.5 h-3.5" />
                <span>Free Formula PDF Bot</span>
              </a>
              <a
                href={alertsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="px-4 py-2 rounded-md bg-[#C24E0A] hover:bg-[#B34A08] text-white font-semibold text-xs flex items-center justify-center gap-1.5"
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
