import React, { useState } from 'react';
import { FileText, Printer, Download, BookOpen, Sparkles, ArrowRight, CheckCircle2 } from 'lucide-react';
import { FREE_PDF_PACKS, buildFreePdfSheetHtml } from '../utils/freePdfBuilder';
import { NCERT_CHAPTER_CATALOG } from '../data/ncert/ncertCatalog';
import { getNcertSlugByChapterId } from '../data/seoExpansionData';
import { trackEvent } from '../utils/googleServices';

const PACK_COVERS = {
  'physics-a4': '/images/notes-science.webp',
  'chemistry-a4': '/images/slide-ncert-labs.webp',
  'maths-a4': '/images/notes-maths.webp',
  'gk-zones-cram': '/images/pdf-gk.webp',
};

export default function FreePdfHubView({ onOpenSuperCoaching, onOpenNcertSlug, onStartMock }) {
  const [downloadedId, setDownloadedId] = useState(null);
  const [subjectFilter, setSubjectFilter] = useState('all');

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

  const ncertFiltered = NCERT_CHAPTER_CATALOG.filter((ch) =>
    subjectFilter === 'all' ? true : ch.subjectId === subjectFilter
  );

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-10 space-y-8 sm:space-y-10 min-w-0">
      {/* Header */}
      <div className="text-center max-w-3xl mx-auto">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-md bg-[var(--rp-surface-elevated)] border border-[var(--rp-border)] text-[var(--rp-text)] font-bold text-xs mb-3">
          <Sparkles className="w-3.5 h-3.5 text-[var(--rp-link)]" />
          <span>100% Free Printable Study Notes &amp; Formula Sheets</span>
        </div>
        <h1 className="font-display text-3xl sm:text-4xl font-extrabold text-[var(--rp-text)] tracking-tight">
          Free Railway Formula &amp;{' '}
          <span className="text-[var(--rp-link)]">
            NCERT Revision PDFs
          </span>
        </h1>
        <p className="text-xs sm:text-sm text-[var(--rp-text-muted)] mt-2">
          Physics सूत्र, Chemistry अभिक्रियाएँ, Maths शॉर्टकट्स, 18 Railway Zones और NCERT Class 9–10 प्रैक्टिस बुकलेट 1 क्लिक में प्रिंट/सेव करें।
        </p>
      </div>

      {/* Free Instant A4 Sheets */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {FREE_PDF_PACKS.map((pack) => (
          <div
            key={pack.id}
            className="rounded-lg bg-[var(--rp-surface)] border border-[var(--rp-border)] hover:border-[var(--rp-link)] transition-colors flex flex-col justify-between overflow-hidden group"
          >
            <div>
              <button type="button" onClick={() => handlePrintSheet(pack.id)} aria-label={pack.title} className="rp-keep-dark relative aspect-[16/8] overflow-hidden bg-[#0B1120] border-b border-[var(--rp-border)] block w-full cursor-pointer touch-manipulation text-left">
                <img
                  src={PACK_COVERS[pack.id] || '/images/pdf-gk.webp'}
                  alt={pack.title}
                  width="768"
                  height="432"
                  decoding="async"
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                />
                <span className="absolute inset-0 pointer-events-none" aria-hidden="true" />
                <span className="absolute top-3 left-3 right-3 flex items-center justify-between gap-2">
                  <span className="px-2.5 py-0.5 rounded-md bg-slate-950/85 backdrop-blur-md border border-white/15 text-[#7FB3E0] text-[10px] font-black uppercase">
                    {pack.badge}
                  </span>
                  <span className="px-2.5 py-0.5 rounded-md bg-slate-950/85 backdrop-blur-md border border-white/15 text-[11px] font-bold text-white">
                    {pack.topicCount} Topics / Cards
                  </span>
                </span>
              </button>
              <div className="p-4 pb-3 sm:p-6 sm:pb-4">
                <h2 className="text-lg font-black text-[var(--rp-text)]"><button type="button" onClick={() => handlePrintSheet(pack.id)} className="text-left cursor-pointer touch-manipulation hover:underline">{pack.title}</button></h2>
                <p className="text-xs text-[var(--rp-text-muted)] font-semibold mt-0.5">{pack.titleHi}</p>
                <p className="text-xs text-[var(--rp-text-muted)] mt-2 leading-relaxed">{pack.description}</p>
              </div>
            </div>

            <div className="px-4 pb-4 sm:px-6 sm:pb-6 flex flex-wrap gap-2.5">
              <button
                type="button"
                onClick={() => handlePrintSheet(pack.id)}
                className="flex-1 min-w-[150px] min-h-[44px] py-2.5 px-3 sm:px-4 rounded-lg bg-[#F06414] text-white font-black text-xs flex items-center justify-center gap-2 cursor-pointer"
              >
                <Printer className="w-4 h-4" />
                <span>Print / Save A4 PDF</span>
              </button>
              <button
                type="button"
                onClick={() => handleDownloadHtml(pack.id)}
                className="flex-1 sm:flex-none justify-center min-h-[44px] py-2.5 px-3 sm:px-4 rounded-lg bg-[var(--rp-surface-elevated)] hover:bg-[var(--rp-surface-elevated)] border border-[var(--rp-border)] text-[var(--rp-text)] font-bold text-xs flex items-center gap-1.5 cursor-pointer"
              >
                {downloadedId === pack.id ? (
                  <>
                    <CheckCircle2 className="w-4 h-4 text-[#1E7A46]" />
                    <span className="text-[#1E7A46]">Saved!</span>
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

      {/* NCERT 26 Chapter Revision Index */}
      <div className="rounded-lg bg-[var(--rp-surface)] border border-[var(--rp-border)] p-4 sm:p-8 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="text-xl font-black text-[var(--rp-text)] flex items-center gap-2">
              <BookOpen className="w-5 h-5 text-[var(--rp-link)]" />
              <span>26 NCERT Class 9 &amp; 10 Chapter Notes &amp; Printable A4 Readers</span>
            </h2>
            <p className="text-xs text-[var(--rp-text-muted)] mt-1">
              किसी भी अध्याय को चुनकर Visual Studio व Printable Revision नोट्स खोलें।
            </p>
          </div>
          <div className="flex flex-wrap gap-2 text-xs">
            {['all', 'physics', 'chemistry', 'biology'].map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => setSubjectFilter(s)}
                className={`px-3 py-1.5 rounded-lg font-bold capitalize cursor-pointer border ${
                  subjectFilter === s
                    ? 'bg-[#102A43] text-white border-[#102A43] font-black'
                    : 'bg-[var(--rp-surface-elevated)] border-[var(--rp-border)] text-[var(--rp-text)]'
                }`}
              >
                {s}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {ncertFiltered.map((ch) => {
            const slug = getNcertSlugByChapterId(ch.id);
            const href = slug ? `/notes/${slug}` : '/notes';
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
                className="p-4 rounded-lg bg-[var(--rp-surface-elevated)] hover:bg-[var(--rp-canvas)] border border-[var(--rp-border)] hover:border-[var(--rp-link)] text-left transition-colors cursor-pointer flex flex-col justify-between gap-2"
              >
                <div>
                  <div className="flex items-center justify-between text-[10px] font-bold text-[var(--rp-text-muted)] uppercase">
                    <span>{ch.classId === 'class9' ? 'Class 9' : 'Class 10'} • {ch.subjectId}</span>
                    <span className="text-[var(--rp-amber)]">{ch.pyqHits} PYQs Mapped</span>
                  </div>
                  <div className="font-bold text-xs sm:text-sm text-[var(--rp-text)] mt-1 line-clamp-2">
                    {ch.title.en}
                  </div>
                  <div className="text-[11px] text-[var(--rp-text-muted)] mt-0.5 line-clamp-1">{ch.title.hi}</div>
                </div>
                <div className="text-[11px] font-bold text-[var(--rp-link)] flex items-center gap-1 pt-1">
                  <FileText className="w-3.5 h-3.5" /> Open Interactive Notes &amp; PDF <ArrowRight className="w-3 h-3" />
                </div>
              </a>
            );
          })}
        </div>
      </div>

      {/* Bottom CTA */}
      <div className="p-4 sm:p-6 rounded-lg bg-[#FFF7F2] border-2 border-[#F06414]/50 shadow-[0_2px_10px_rgba(240,100,20,0.12)] flex flex-wrap items-center justify-between gap-4">
        <div>
          <h3 className="text-base sm:text-lg font-black text-[var(--rp-text)]">नोट्स पढ़ लिए? अब असली CBT शिफ्ट मॉक में खुद को परखें!</h3>
          <p className="text-xs text-[var(--rp-text)] mt-0.5">1,075+ द्विभाषी मॉक टेस्ट व 21,483+ हल PYQ के साथ तुरंत तैयारी जाँचें।</p>
        </div>
        <button
          type="button"
          onClick={() => onStartMock?.()}
          className="w-full sm:w-auto min-h-[48px] px-5 py-3 rounded-lg bg-[#F06414] hover:bg-[#D9570F] text-white font-black text-sm cursor-pointer"
        >
          Attempt Free CBT Mock →
        </button>
      </div>
    </div>
  );
}
