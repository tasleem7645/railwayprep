import React, { useState } from 'react';
import { FileText, Printer, Download, BookOpen, ArrowRight, CheckCircle2 } from 'lucide-react';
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
      <div className="rp-keep-dark rounded-2xl bg-gradient-to-r from-[#181B22] to-[#252936] border border-[#2A303E] p-5 sm:p-7 text-white text-center space-y-2 shadow-sm">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 border border-white/15 text-white font-bold text-xs">
          <span className="px-1.5 py-0.5 rounded bg-[#16A34A] text-white text-[10px] font-black uppercase">Free</span>
          <span>Printable Study Notes &amp; Formula Sheets</span>
        </div>
        <h1 className="font-display text-2xl sm:text-4xl font-extrabold text-white tracking-tight">
          Free Railway Formula &amp; NCERT Revision PDFs
        </h1>
        <p className="text-xs sm:text-sm text-slate-300 max-w-3xl mx-auto">
          Print or save Physics formulae, Chemistry reactions, Maths shortcuts, railway general knowledge and NCERT Class 9–10 revision sheets in one click. No login required.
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
              <button type="button" onClick={() => handlePrintSheet(pack.id)} aria-label={pack.title} className="relative aspect-[16/8] overflow-hidden bg-[#F7F9FB] border-b border-[var(--rp-border)] block w-full cursor-pointer touch-manipulation text-left">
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
                  <span className="px-2.5 py-0.5 rounded-md bg-white/95 border border-[#DFE3E8] text-[#B34A08] text-[10px] font-black uppercase">
                    {pack.badge}
                  </span>
                  <span className="px-2.5 py-0.5 rounded-md bg-white/95 border border-[#DFE3E8] text-[11px] font-bold text-[#102A43]">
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
                className="flex-1 min-w-[150px] min-h-[44px] py-2.5 px-3 sm:px-4 rounded-lg bg-[#EA580C] hover:bg-[#C24E0A] text-white font-bold text-xs flex items-center justify-center gap-2 cursor-pointer transition-colors"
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
              <BookOpen className="w-5 h-5 text-[#C24E0A]" aria-hidden="true" />
              <span>26 NCERT Class 9 &amp; 10 Chapter Notes &amp; Printable A4 Readers</span>
            </h2>
            <p className="text-xs text-[var(--rp-text-muted)] mt-1">
              Select any chapter to open its visual notes and printable A4 revision reader.
            </p>
          </div>
          <div className="flex flex-wrap gap-2 text-xs">
            {['all', 'physics', 'chemistry', 'biology'].map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => setSubjectFilter(s)}
                className={`min-h-[40px] px-3 py-1.5 rounded-lg font-bold capitalize cursor-pointer border transition-colors ${
                  subjectFilter === s
                    ? 'bg-[#EA580C] text-white border-[#EA580C] font-bold'
                    : 'bg-[var(--rp-surface-elevated)] border-[var(--rp-border)] text-[var(--rp-text)] hover:border-[#EA580C]/50'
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
                className="p-4 rounded-lg bg-white hover:bg-[#F7F9FB] border border-[var(--rp-border)] hover:border-[#C3CCD4] text-left transition-colors cursor-pointer flex flex-col justify-between gap-2"
              >
                <div>
                  <div className="flex items-center justify-between text-[10px] font-bold text-[var(--rp-text-muted)] uppercase">
                    <span>{ch.classId === 'class9' ? 'Class 9' : 'Class 10'} • {ch.subjectId}</span>
                    <span className="text-[#B34A08]">{ch.pyqHits} PYQs Mapped</span>
                  </div>
                  <div className="font-bold text-xs sm:text-sm text-[var(--rp-text)] mt-1 line-clamp-2">
                    {ch.title.en}
                  </div>
                  <div className="text-[11px] text-[var(--rp-text-muted)] mt-0.5 line-clamp-1">{ch.title.hi}</div>
                </div>
                <div className="text-[11px] font-bold text-[#C24E0A] flex items-center gap-1 pt-1">
                  <FileText className="w-3.5 h-3.5" /> Open Interactive Notes &amp; PDF <ArrowRight className="w-3 h-3" />
                </div>
              </a>
            );
          })}
        </div>
      </div>

      {/* Bottom CTA */}
      <div className="rp-keep-dark p-5 sm:p-6 rounded-2xl bg-gradient-to-r from-[#181B22] to-[#252936] border border-[#2A303E] flex flex-wrap items-center justify-between gap-4 text-white">
        <div>
          <h3 className="text-base sm:text-lg font-extrabold text-white">Finished revising? Test yourself in a real CBT shift mock.</h3>
          <p className="text-xs text-slate-300 mt-0.5">Check your preparation instantly with 2,280+ bilingual mock tests and 21,483+ solved PYQs.</p>
        </div>
        <button
          type="button"
          onClick={() => onStartMock?.()}
          className="w-full sm:w-auto min-h-[46px] px-5 py-3 rounded-lg bg-[#EA580C] hover:bg-[#C24E0A] text-white font-bold text-sm cursor-pointer transition-colors"
        >
          Attempt Free CBT Mock
        </button>
      </div>
    </div>
  );
}
