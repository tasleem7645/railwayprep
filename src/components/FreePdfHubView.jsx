import React, { useMemo, useState } from 'react';
import {
  FileText,
  Printer,
  Download,
  BookOpen,
  ArrowRight,
  CheckCircle2,
  Search,
  Sparkles,
  Target,
} from 'lucide-react';
import { FREE_PDF_PACKS, buildFreePdfSheetHtml } from '../utils/freePdfBuilder';
import { NCERT_CHAPTER_CATALOG } from '../data/ncert/ncertCatalog';
import { getNcertSlugByChapterId } from '../data/seoExpansionData';
import { trackEvent } from '../utils/googleServices';
import { loadReadingProgressMap } from '../utils/readingProgress';
import ProgressBar from './ProgressBar';

const PACK_COVERS = {
  'physics-a4': '/images/notes-science.webp',
  'chemistry-a4': '/images/slide-ncert-labs.webp',
  'maths-a4': '/images/notes-maths.webp',
  'gk-zones-cram': '/images/pdf-gk.webp',
};

export default function FreePdfHubView({
  onOpenSuperCoaching,
  onOpenNcertSlug,
  onStartMock,
  onNavigateTab = null,
}) {
  const [downloadedId, setDownloadedId] = useState(null);
  const [subjectFilter, setSubjectFilter] = useState('all');
  const [chapterQuery, setChapterQuery] = useState('');
  const progressMap = useMemo(() => loadReadingProgressMap(), []);

  const handlePrintSheet = (packId) => {
    trackEvent('free_pdf_open', { pack_id: packId, action: 'print' });
    const html = buildFreePdfSheetHtml(packId);
    const win = window.open('', '_blank');
    if (win) {
      win.document.open();
      win.document.write(html);
      win.document.close();
      win.focus();
      setTimeout(() => {
        try {
          win.print();
        } catch {}
      }, 250);
    }
  };

  const handleDownloadHtml = (packId) => {
    trackEvent('free_pdf_open', { pack_id: packId, action: 'download' });
    const html = buildFreePdfSheetHtml(packId);
    const blob = new Blob([html], { type: 'text/html;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `RailwayPrep_${packId}_Free_Sheet.html`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    setDownloadedId(packId);
    setTimeout(() => setDownloadedId(null), 2500);
  };

  const goToRoute = (route) => {
    if (onNavigateTab) {
      onNavigateTab(route);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else {
      window.location.assign(`/${route}`);
    }
  };

  const ncertFiltered = useMemo(() => {
    const q = chapterQuery.trim().toLowerCase();
    return NCERT_CHAPTER_CATALOG.filter((ch) => {
      if (subjectFilter !== 'all' && ch.subjectId !== subjectFilter) return false;
      if (!q) return true;
      return `${ch.title?.en || ''} ${ch.title?.hi || ''} ${ch.tagline?.en || ''}`
        .toLowerCase()
        .includes(q);
    });
  }, [subjectFilter, chapterQuery]);

  const completedNcertCount = NCERT_CHAPTER_CATALOG.filter(
    (c) => progressMap[`ncert:${c.id}`]?.completed
  ).length;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-10 space-y-6 sm:space-y-8 min-w-0">
      {/* Option 1 + 5 Command Hero */}
      <div className="rp-keep-dark rounded-2xl bg-[#181B22] border border-white/10 p-5 sm:p-7 text-white shadow-sm">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-5">
          <div className="space-y-3 max-w-2xl">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 border border-white/15 text-white font-bold text-xs">
              <span className="px-2 py-0.5 rounded bg-[#16A34A] text-white rp-keep-white text-[10px] font-black uppercase">
                FREE • NO LOGIN
              </span>
              <span>Printable A4 Study Notes &amp; Formula Sheets</span>
            </div>
            <h1 className="font-display text-2xl sm:text-4xl font-extrabold text-white tracking-tight">
              Free Railway Formula &amp; NCERT Revision PDFs
            </h1>
            <p className="text-xs sm:text-sm text-white/75 leading-relaxed">
              Print or save Physics formulae, Chemistry reactions, Maths shortcuts, 18 Railway Zones GK, and 26 NCERT Class 9–10 bilingual revision sheets in one click.
            </p>
            <div className="flex flex-wrap gap-2 pt-1 text-[11px] font-bold">
              <span className="px-2.5 py-1 rounded-lg bg-white/10 border border-white/10 text-white">
                4 Instant A4 Cheat Sheets
              </span>
              <span className="px-2.5 py-1 rounded-lg bg-white/10 border border-white/10 text-white">
                26 NCERT Visual A4 Readers
              </span>
              <span className="px-2.5 py-1 rounded-lg bg-[#16A34A]/20 border border-[#16A34A]/35 text-[#4ADE80]">
                {completedNcertCount}/26 Read on Device
              </span>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row lg:flex-col gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => onOpenSuperCoaching?.()}
              className="min-h-[44px] px-4 py-2.5 rounded-xl bg-[#EA580C] hover:bg-[#C24E0A] text-white rp-keep-white text-xs sm:text-sm font-black inline-flex items-center justify-center gap-2 cursor-pointer transition-colors"
            >
              <BookOpen className="w-4 h-4" />
              <span>Open Smart Notes Hub →</span>
            </button>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => goToRoute('mock-tests')}
                className="flex-1 min-h-[40px] px-3 py-2 rounded-xl bg-white/10 hover:bg-white/15 border border-white/15 text-white text-xs font-bold cursor-pointer transition-colors"
              >
                5,860+ CBT Mocks
              </button>
              <button
                type="button"
                onClick={() => goToRoute('tools/rrb-answer-key-calculator')}
                className="flex-1 min-h-[40px] px-3 py-2 rounded-xl bg-white/10 hover:bg-white/15 border border-white/15 text-white text-xs font-bold cursor-pointer transition-colors"
              >
                Answer Key Rank
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Free Instant A4 Sheets (Option 1 + Option 4 Cards) */}
      <section aria-label="Instant Printable A4 Formula Packs" className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-lg sm:text-xl font-black text-[#102A43] dark:text-[#F8FAFC]">
              Instant Printable A4 Formula PDF Packs
            </h2>
            <p className="text-xs text-[#5B6570] dark:text-[#94A3B8]">
              Print clean A4 PDFs directly in Chrome/Android or save offline HTML sheets for train travel.
            </p>
          </div>
          <span className="px-2.5 py-1 rounded-full bg-[#ECFDF5] dark:bg-[#16A34A]/20 text-[#16A34A] dark:text-[#4ADE80] border border-[#16A34A]/25 text-[11px] font-black">
            4 High-Yield A4 Sheets
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {FREE_PDF_PACKS.map((pack) => (
            <div
              key={pack.id}
              className="rounded-2xl bg-white dark:bg-[#141822] border border-[#DFE3E8] dark:border-[#252B3B] hover:border-[#EA580C]/50 shadow-sm transition-colors flex flex-col justify-between overflow-hidden group"
            >
              <div>
                <button
                  type="button"
                  onClick={() => handlePrintSheet(pack.id)}
                  aria-label={pack.title}
                  className="relative aspect-[16/8] overflow-hidden bg-[#F4F7FA] dark:bg-[#1B2230] border-b border-[#DFE3E8] dark:border-[#252B3B] block w-full cursor-pointer touch-manipulation text-left"
                >
                  <img
                    src={PACK_COVERS[pack.id] || '/images/pdf-gk.webp'}
                    alt={pack.title}
                    width="768"
                    height="432"
                    decoding="async"
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                  <span className="absolute inset-0 bg-gradient-to-t from-black/35 via-transparent to-transparent pointer-events-none" aria-hidden="true" />
                  <span className="absolute top-3 left-3 right-3 flex items-center justify-between gap-2">
                    <span className="px-2.5 py-1 rounded-lg bg-white/95 dark:bg-[#141822]/95 border border-[#DFE3E8] dark:border-[#252B3B] text-[#EA580C] dark:text-[#FF8A3D] text-[10px] font-black uppercase shadow-sm">
                      {pack.badge}
                    </span>
                    <span className="px-2.5 py-1 rounded-lg bg-white/95 dark:bg-[#141822]/95 border border-[#DFE3E8] dark:border-[#252B3B] text-[11px] font-bold text-[#102A43] dark:text-[#F8FAFC] shadow-sm">
                      {pack.topicCount} Topics / Cards
                    </span>
                  </span>
                </button>
                <div className="p-4 pb-3 sm:p-5 sm:pb-3">
                  <h3 className="text-base sm:text-lg font-black text-[#102A43] dark:text-[#F8FAFC]">
                    <button
                      type="button"
                      onClick={() => handlePrintSheet(pack.id)}
                      className="text-left cursor-pointer touch-manipulation hover:text-[#EA580C] dark:hover:text-[#FF8A3D] transition-colors"
                    >
                      {pack.title}
                    </button>
                  </h3>
                  <p className="text-xs text-[#1D6FB8] dark:text-[#60A5FA] font-semibold mt-0.5">{pack.titleHi}</p>
                  <p className="text-xs text-[#5B6570] dark:text-[#94A3B8] mt-2 leading-relaxed">{pack.description}</p>
                </div>
              </div>

              <div className="px-4 pb-4 sm:px-5 sm:pb-5 flex flex-wrap gap-2.5">
                <button
                  type="button"
                  onClick={() => handlePrintSheet(pack.id)}
                  className="flex-1 min-w-[160px] min-h-[44px] py-2.5 px-4 rounded-xl bg-[#EA580C] hover:bg-[#C24E0A] text-white rp-keep-white font-black text-xs flex items-center justify-center gap-2 cursor-pointer transition-colors"
                >
                  <Printer className="w-4 h-4" />
                  <span>Print / Save A4 PDF</span>
                </button>
                <button
                  type="button"
                  onClick={() => handleDownloadHtml(pack.id)}
                  className="flex-1 sm:flex-none justify-center min-h-[44px] py-2.5 px-4 rounded-xl bg-[#F4F7FA] dark:bg-[#1B2230] hover:bg-[#EEF2F6] dark:hover:bg-[#252B3B] border border-[#DFE3E8] dark:border-[#252B3B] text-[#102A43] dark:text-[#F8FAFC] font-bold text-xs flex items-center gap-1.5 cursor-pointer transition-colors"
                >
                  {downloadedId === pack.id ? (
                    <>
                      <CheckCircle2 className="w-4 h-4 text-[#16A34A] dark:text-[#4ADE80]" />
                      <span className="text-[#16A34A] dark:text-[#4ADE80]">Saved!</span>
                    </>
                  ) : (
                    <>
                      <Download className="w-4 h-4" />
                      <span>Offline File</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* NCERT 26 Chapter Revision Index */}
      <div className="rounded-2xl bg-white dark:bg-[#141822] border border-[#DFE3E8] dark:border-[#252B3B] shadow-sm p-4 sm:p-6 space-y-5">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div>
            <h2 className="text-lg sm:text-xl font-black text-[#102A43] dark:text-[#F8FAFC] flex items-center gap-2">
              <BookOpen className="w-5 h-5 text-[#EA580C]" aria-hidden="true" />
              <span>26 NCERT Class 9 &amp; 10 Chapter Notes &amp; Printable A4 Readers</span>
            </h2>
            <p className="text-xs text-[#5B6570] dark:text-[#94A3B8] mt-1">
              Select any chapter to open its bilingual visual capsule, PYQ traps and printable A4 reader.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2 text-xs">
            <div className="relative flex-1 sm:w-56">
              <Search className="w-3.5 h-3.5 text-[#5B6570] dark:text-[#94A3B8] absolute left-3 top-1/2 -translate-y-1/2" aria-hidden="true" />
              <input
                type="text"
                value={chapterQuery}
                onChange={(e) => setChapterQuery(e.target.value)}
                placeholder="Filter chapters..."
                className="w-full min-h-[38px] pl-8 pr-3 py-1.5 rounded-xl bg-[#F4F7FA] dark:bg-[#0B0E14] border border-[#DFE3E8] dark:border-[#252B3B] text-xs text-[#102A43] dark:text-[#F8FAFC] placeholder:text-[#5B6570] dark:placeholder:text-[#94A3B8] focus:outline-none focus:border-[#EA580C]"
              />
            </div>
            {['all', 'physics', 'chemistry', 'biology'].map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => setSubjectFilter(s)}
                className={`min-h-[38px] px-3 py-1.5 rounded-xl font-bold capitalize cursor-pointer border transition-colors ${
                  subjectFilter === s
                    ? 'bg-[#EA580C] text-white rp-keep-white border-[#EA580C]'
                    : 'bg-[#F4F7FA] dark:bg-[#1B2230] border-[#DFE3E8] dark:border-[#252B3B] text-[#3D4A57] dark:text-[#CBD5E1] hover:border-[#EA580C]/50'
                }`}
              >
                {s}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
          {ncertFiltered.map((ch) => {
            const slug = getNcertSlugByChapterId(ch.id);
            const href = slug ? `/notes/${slug}` : '/notes';
            const entry = progressMap[`ncert:${ch.id}`];
            const pct = Math.min(100, Math.max(0, Math.round(entry?.progressPct || 0)));
            return (
              <a
                key={ch.id}
                href={href}
                onClick={(e) => {
                  e.preventDefault();
                  trackEvent('free_pdf_open', { pack_id: ch.id, action: 'open_ncert_notes' });
                  if (onOpenNcertSlug && slug) {
                    onOpenNcertSlug(slug);
                  } else {
                    onOpenSuperCoaching?.();
                  }
                }}
                className="p-4 rounded-2xl bg-[#F4F7FA] dark:bg-[#1B2230] hover:bg-[#EEF2F6] dark:hover:bg-[#222B3D] border border-[#DFE3E8] dark:border-[#252B3B] hover:border-[#EA580C]/50 text-left transition-colors cursor-pointer flex flex-col justify-between gap-2.5"
              >
                <div className="space-y-1">
                  <div className="flex items-center justify-between text-[10px] font-bold uppercase">
                    <span className="text-[#5B6570] dark:text-[#94A3B8]">
                      {ch.classId === 'class9' ? 'Class 9' : 'Class 10'} • {ch.subjectId}
                    </span>
                    <span className="px-2 py-0.5 rounded-full bg-[#EA580C]/10 dark:bg-[#EA580C]/20 text-[#EA580C] dark:text-[#FF8A3D] font-black">
                      {ch.pyqHits} PYQs
                    </span>
                  </div>
                  <div className="font-extrabold text-xs sm:text-sm text-[#102A43] dark:text-[#F8FAFC] line-clamp-2">
                    {ch.title.en}
                  </div>
                  <div className="text-[11px] text-[#5B6570] dark:text-[#94A3B8] line-clamp-1">{ch.title.hi}</div>
                </div>
                <div className="space-y-2 pt-1">
                  {pct > 0 && (
                    <div className="space-y-1">
                      <ProgressBar pct={pct} tone="green" />
                      <div className="text-[10px] font-bold text-[#16A34A] dark:text-[#4ADE80] tabular-nums">
                        {entry?.completed ? 'Completed ✓' : `${pct}% read`}
                      </div>
                    </div>
                  )}
                  <div className="text-[11px] font-black text-[#EA580C] dark:text-[#FF8A3D] flex items-center gap-1">
                    <FileText className="w-3.5 h-3.5" />
                    <span>Open Interactive Notes &amp; PDF</span>
                    <ArrowRight className="w-3 h-3" />
                  </div>
                </div>
              </a>
            );
          })}
        </div>
      </div>

      {/* Bottom Dual Promo Strip (Test Series + Answer Key Checker) */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="rp-keep-dark p-5 sm:p-6 rounded-2xl bg-[#181B22] border border-white/10 flex flex-col justify-between gap-4 text-white">
          <div>
            <span className="text-[10px] font-black uppercase tracking-wider text-[#FF8A3D]">FULL-LENGTH CBT SERIES</span>
            <h3 className="text-base sm:text-lg font-extrabold text-white mt-1">
              Finished revising? Test yourself in a real CBT shift mock.
            </h3>
            <p className="text-xs text-white/75 mt-1">
              Attempt 5,860+ bilingual RRB ALP, NTPC &amp; Group D mock tests with All-India Rank.
            </p>
          </div>
          <button
            type="button"
            onClick={() => (onStartMock ? onStartMock() : goToRoute('mock-tests'))}
            className="w-full sm:w-auto min-h-[44px] px-5 py-2.5 rounded-xl bg-[#EA580C] hover:bg-[#C24E0A] text-white rp-keep-white font-black text-xs sm:text-sm inline-flex items-center justify-center gap-1.5 cursor-pointer transition-colors"
          >
            <Sparkles className="w-4 h-4" />
            <span>Attempt Free CBT Mock →</span>
          </button>
        </div>

        <div className="p-5 sm:p-6 rounded-2xl bg-white dark:bg-[#141822] border border-[#DFE3E8] dark:border-[#252B3B] flex flex-col justify-between gap-4 shadow-sm">
          <div>
            <span className="text-[10px] font-black uppercase tracking-wider text-[#16A34A] dark:text-[#4ADE80]">FREE UTILITY TOOL</span>
            <h3 className="text-base sm:text-lg font-extrabold text-[#102A43] dark:text-[#F8FAFC] mt-1">
              Digialm Answer Key &amp; Normalized Rank Checker
            </h3>
            <p className="text-xs text-[#5B6570] dark:text-[#94A3B8] mt-1">
              Paste any RRB response sheet URL to compute shift normalization, cutoff buffer, and rank.
            </p>
          </div>
          <button
            type="button"
            onClick={() => goToRoute('tools/rrb-answer-key-calculator')}
            className="w-full sm:w-auto min-h-[44px] px-5 py-2.5 rounded-xl bg-[#181B22] dark:bg-[#1B2230] hover:bg-[#252B3B] text-white rp-keep-white font-black text-xs sm:text-sm inline-flex items-center justify-center gap-1.5 cursor-pointer transition-colors border border-[#252B3B]"
          >
            <Target className="w-4 h-4 text-[#FF8A3D]" />
            <span>Check Answer Key Rank →</span>
          </button>
        </div>
      </div>
    </div>
  );
}
