import React, { useState, useMemo } from 'react';
import {
  Zap, Search, Printer, Download, ArrowLeft, ArrowUpRight, AlertTriangle, BookOpen, Globe
} from 'lucide-react';
import { ReasoningRichText } from './ReasoningRichText';
import {
  triggerAllReasoningRevisionPrint,
  downloadAllReasoningRevisionHtml,
} from '../../utils/reasoningPdfGenerator';

/**
 * Exam-Eve Quick All-Concept, Formula & Shortcut Revision Vault across all 19 Reasoning chapters.
 * Instant keyword search, track filter pills, A4 PDF print/download, and 1-tap open into full chapter reader.
 */
export default function ReasoningQuickRevisionView({
  tracks = [],
  chapters = [],
  revisionItems = [],
  onOpenChapter = null,
  onBack = null,
}) {
  const [lang, setLang] = useState('hi');
  const [trackFilter, setTrackFilter] = useState('all');
  const [query, setQuery] = useState('');
  const [downloaded, setDownloaded] = useState(false);

  const isHi = lang !== 'en';
  const pick = (v) => (typeof v === 'object' && v !== null ? v[lang] || v.hi || v.en || '' : String(v || ''));

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return revisionItems.filter((item) => {
      if (trackFilter !== 'all' && item.trackId !== trackFilter) return false;
      if (!q) return true;
      const hay = [
        item.title?.en,
        item.title?.hi,
        item.summary?.en,
        item.summary?.hi,
        item.trap?.en,
        item.trap?.hi,
        ...(item.formulas || []).map((f) => `${f?.en || ''} ${f?.hi || ''} ${typeof f === 'string' ? f : ''}`),
      ]
        .filter(Boolean)
        .join(' ')
        .toLowerCase();
      return hay.includes(q);
    });
  }, [revisionItems, trackFilter, query]);

  const chapterMap = useMemo(() => new Map(chapters.map((c) => [c.id, c])), [chapters]);

  return (
    <div className="space-y-5">
      {/* Charcoal Masthead */}
      <div className="rp-keep-dark rounded-3xl bg-[#181B22] bg-gradient-to-br from-[#181B22] via-[#1E232F] to-[#252936] border border-[#2A303E] p-5 sm:p-7 text-white shadow-sm space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          {onBack && (
            <button
              type="button"
              onClick={onBack}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/10 hover:bg-white/20 text-xs font-extrabold text-white rp-keep-white cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{isHi ? 'सभी अध्याय' : 'Back to Chapters'}</span>
            </button>
          )}
          <button
            type="button"
            onClick={() => setLang((l) => (l === 'hi' ? 'en' : 'hi'))}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/10 hover:bg-white/20 border border-white/15 text-xs font-extrabold text-white rp-keep-white cursor-pointer ml-auto"
          >
            <Globe className="w-3.5 h-3.5 text-[#FF8A3D]" aria-hidden="true" />
            <span>{isHi ? 'हिन्दी Mode' : 'English Mode'}</span>
          </button>
        </div>

        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="space-y-2 max-w-3xl">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#EA580C] text-white rp-keep-white text-[11px] font-black uppercase tracking-wider">
              <Zap className="w-3.5 h-3.5" aria-hidden="true" />
              {isHi ? 'एग्ज़ाम-पूर्व तेज़ रिविजन शीट (सभी 19 अध्याय)' : 'Exam-Eve Master Quick Revision (All 19 Chapters)'}
            </span>
            <h1 className="font-display text-2xl sm:text-3xl font-black text-white leading-tight">
              {isHi ? 'रीजनिंग: सभी सूत्र, कॉन्सेप्ट व ट्रिक्स (1-पेज मास्टर वॉल्ट)' : 'Reasoning All-Chapter Formulas, Rules & Tricks Vault'}
            </h1>
            <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
              {isHi
                ? 'RRB ALP, NTPC, Group D, JE व Technician PYQs आधारित 23 PDF का पूरा निचोड़ — तुरंत किसी भी सूत्र को सर्च करें या A4 PDF प्रिंट करें।'
                : 'Complete condensed revision sheet distilled from your 23 chapters — search any shortcut or export A4 PDF.'}
            </p>
          </div>

          <div className="flex flex-wrap gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => triggerAllReasoningRevisionPrint(revisionItems, lang)}
              className="px-4 py-2.5 rounded-xl bg-[#EA580C] hover:bg-[#C24E0A] text-white rp-keep-white text-xs sm:text-[13px] font-black cursor-pointer inline-flex items-center gap-1.5"
            >
              <Printer className="w-4 h-4" aria-hidden="true" />
              <span>{isHi ? 'A4 PDF प्रिंट करें' : 'Print A4 Sheet'}</span>
            </button>
            <button
              type="button"
              onClick={() => {
                downloadAllReasoningRevisionHtml(revisionItems, lang);
                setDownloaded(true);
                setTimeout(() => setDownloaded(false), 2500);
              }}
              className="px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 border border-white/20 text-white rp-keep-white text-xs sm:text-[13px] font-bold cursor-pointer inline-flex items-center gap-1.5"
            >
              <Download className="w-4 h-4" aria-hidden="true" />
              <span>{downloaded ? (isHi ? 'डाउनलोड हो गया ✓' : 'Downloaded ✓') : isHi ? 'ऑफलाइन सेव (.html)' : 'Save Offline (.html)'}</span>
            </button>
          </div>
        </div>
      </div>

      {/* Filter Bar: Search + Track Pills */}
      <div className="rounded-2xl bg-white dark:bg-[#141822] border border-[#DFE3E8] dark:border-[#252B3B] p-3.5 space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
          <div className="relative flex-1">
            <Search className="w-4 h-4 absolute left-3 top-3 text-[#64748B]" aria-hidden="true" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={isHi ? 'कोई भी नियम खोजें (जैसे EJOTY, 100-50, Shadow, Overlap, Pythagoras)...' : 'Search any formula or rule (e.g., EJOTY, 100-50, Shadow, Overlap)...'}
              className="w-full pl-9 pr-3 py-2.5 rounded-xl bg-[#F8FAFC] dark:bg-[#0B0E14] border border-[#DFE3E8] dark:border-[#252B3B] text-xs sm:text-sm font-bold text-[#111827] dark:text-[#F8FAFC]"
            />
          </div>
          <span className="text-xs font-extrabold text-[#5B6570] dark:text-[#94A3B8] shrink-0">
            {filtered.length} / {revisionItems.length} {isHi ? 'अध्याय दिख रहे हैं' : 'Chapters Shown'}
          </span>
        </div>

        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 no-scrollbar">
          <button
            type="button"
            onClick={() => setTrackFilter('all')}
            className={`px-3 py-1.5 rounded-xl text-xs font-extrabold border whitespace-nowrap cursor-pointer shrink-0 ${
              trackFilter === 'all'
                ? 'bg-[#EA580C] text-white rp-keep-white border-[#EA580C]'
                : 'bg-[#F8FAFC] dark:bg-[#0B0E14] border-[#DFE3E8] dark:border-[#252B3B] text-[#475569] dark:text-[#CBD5E1]'
            }`}
          >
            {isHi ? 'सभी ट्रैक्स (19)' : 'All Tracks (19)'}
          </button>
          {tracks.map((tr) => (
            <button
              key={tr.id}
              type="button"
              onClick={() => setTrackFilter(tr.id)}
              className={`px-3 py-1.5 rounded-xl text-xs font-extrabold border whitespace-nowrap cursor-pointer shrink-0 ${
                trackFilter === tr.id
                  ? 'bg-[#EA580C] text-white rp-keep-white border-[#EA580C]'
                  : 'bg-[#F8FAFC] dark:bg-[#0B0E14] border-[#DFE3E8] dark:border-[#252B3B] text-[#475569] dark:text-[#CBD5E1]'
              }`}
            >
              {pick(tr.shortLabel)}
            </button>
          ))}
        </div>
      </div>

      {/* 2-Column Scannable Master Formula Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {filtered.map((item) => {
          const chObj = chapterMap.get(item.chapterId);
          return (
            <div
              key={item.chapterId}
              className="rounded-2xl bg-white dark:bg-[#141822] border border-[#DFE3E8] dark:border-[#252B3B] p-4 sm:p-5 flex flex-col justify-between gap-3.5 shadow-2xs"
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <span className="px-2.5 py-0.5 rounded-lg bg-[#181B22] text-white rp-keep-dark text-[10px] font-black uppercase">
                    CH {item.chapterNumber}
                  </span>
                  {item.pyqBadge && (
                    <span className="text-[11px] font-black text-[#EA580C] dark:text-[#FF8A3D]">
                      {item.pyqBadge}
                    </span>
                  )}
                </div>

                <h2 className="text-base sm:text-lg font-black text-[#111827] dark:text-[#F8FAFC] leading-snug">
                  {pick(item.title)}
                </h2>

                {/* Formula Chips */}
                <div className="space-y-1.5">
                  {(item.formulas || []).map((f, idx) => (
                    <div
                      key={idx}
                      className="px-3 py-2 rounded-xl bg-[#FFF7ED] dark:bg-[#431407]/40 border border-[#FED7AA] dark:border-[#9A3412] text-xs font-mono font-bold text-[#9A3412] dark:text-[#FDBA74]"
                    >
                      <ReasoningRichText text={pick(f)} />
                    </div>
                  ))}
                </div>

                {/* Concept Summary */}
                <div className="text-xs sm:text-[13px] text-[#334155] dark:text-[#CBD5E1] leading-relaxed whitespace-pre-line">
                  <ReasoningRichText text={pick(item.summary)} />
                </div>

                {item.trap && (
                  <div className="px-3 py-2 rounded-xl bg-rose-50 dark:bg-rose-950/30 border border-rose-200 dark:border-rose-800/50 text-xs font-bold text-rose-800 dark:text-rose-200 flex items-start gap-2">
                    <AlertTriangle className="w-3.5 h-3.5 shrink-0 mt-0.5 text-rose-600 dark:text-rose-400" aria-hidden="true" />
                    <span><ReasoningRichText text={pick(item.trap)} /></span>
                  </div>
                )}
              </div>

              {chObj && onOpenChapter && (
                <button
                  type="button"
                  onClick={() => onOpenChapter(chObj)}
                  className="w-full py-2.5 px-3 rounded-xl bg-[#F4F7FA] dark:bg-[#0B0E14] hover:bg-[#EA580C] hover:text-white dark:hover:bg-[#EA580C] border border-[#DFE3E8] dark:border-[#252B3B] text-xs font-black text-[#111827] dark:text-[#F8FAFC] transition-colors cursor-pointer flex items-center justify-center gap-1.5"
                >
                  <BookOpen className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>{isHi ? 'पूरा अध्याय + 3D लैब व प्रश्न खोलें' : 'Open Full Chapter + 3D Lab & Questions'}</span>
                  <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
                </button>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
