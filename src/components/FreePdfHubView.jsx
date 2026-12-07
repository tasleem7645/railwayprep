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
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-10">
      {/* Header */}
      <div className="text-center max-w-3xl mx-auto">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/12 border border-emerald-500/30 text-emerald-300 font-bold text-xs mb-3">
          <Sparkles className="w-3.5 h-3.5 text-emerald-400" />
          <span>100% Free Printable Study Notes &amp; Formula Sheets</span>
        </div>
        <h1 className="font-display text-3xl sm:text-4xl font-extrabold text-white tracking-tight">
          Free Railway Formula &amp;{' '}
          <span className="text-teal-400">
            NCERT Revision PDFs
          </span>
        </h1>
        <p className="text-xs sm:text-sm text-slate-400 mt-2">
          Physics सूत्र, Chemistry अभिक्रियाएँ, Maths शॉर्टकट्स, 18 Railway Zones और NCERT Class 9–10 प्रैक्टिस बुकलेट 1 क्लिक में प्रिंट/सेव करें।
        </p>
      </div>

      {/* Free Instant A4 Sheets */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {FREE_PDF_PACKS.map((pack) => (
          <div
            key={pack.id}
            className="rounded-3xl bg-slate-900/80 border border-slate-800 hover:border-teal-500/45 transition-all shadow-xl flex flex-col justify-between overflow-hidden group"
          >
            <div>
              <div className="rp-keep-dark relative aspect-[16/8] overflow-hidden bg-[#0B1120] border-b border-slate-800/80">
                <img
                  src={PACK_COVERS[pack.id] || '/images/pdf-gk.webp'}
                  alt={pack.title}
                  width="768"
                  height="432"
                  decoding="async"
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#0B1120] via-[#0B1120]/20 to-transparent pointer-events-none" />
                <div className="absolute top-3 left-3 right-3 flex items-center justify-between gap-2">
                  <span className="px-2.5 py-0.5 rounded-full bg-slate-950/85 backdrop-blur-md border border-white/15 text-teal-300 text-[10px] font-black uppercase">
                    {pack.badge}
                  </span>
                  <span className="px-2.5 py-0.5 rounded-lg bg-slate-950/85 backdrop-blur-md border border-white/15 text-[11px] font-bold text-slate-200">
                    {pack.topicCount} Topics / Cards
                  </span>
                </div>
              </div>
              <div className="p-6 pb-4">
                <h2 className="text-lg font-black text-white">{pack.title}</h2>
                <p className="text-xs text-teal-300 font-semibold mt-0.5">{pack.titleHi}</p>
                <p className="text-xs text-slate-400 mt-2 leading-relaxed">{pack.description}</p>
              </div>
            </div>

            <div className="px-6 pb-6 flex flex-wrap gap-2.5">
              <button
                type="button"
                onClick={() => handlePrintSheet(pack.id)}
                className="flex-1 min-w-[160px] py-2.5 px-4 rounded-xl bg-gradient-to-r from-teal-500 to-emerald-500 hover:brightness-105 text-slate-950 font-black text-xs flex items-center justify-center gap-2 cursor-pointer"
              >
                <Printer className="w-4 h-4" />
                <span>Print / Save A4 PDF</span>
              </button>
              <button
                type="button"
                onClick={() => handleDownloadHtml(pack.id)}
                className="py-2.5 px-4 rounded-xl bg-slate-950 hover:bg-slate-800 border border-slate-700 text-slate-200 font-bold text-xs flex items-center gap-1.5 cursor-pointer"
              >
                {downloadedId === pack.id ? (
                  <>
                    <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                    <span className="text-emerald-300">Saved!</span>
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
      <div className="rounded-3xl bg-slate-900/70 border border-slate-800 p-6 sm:p-8 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="text-xl font-black text-white flex items-center gap-2">
              <BookOpen className="w-5 h-5 text-teal-400" />
              <span>26 NCERT Class 9 &amp; 10 Chapter Notes &amp; Printable A4 Readers</span>
            </h2>
            <p className="text-xs text-slate-400 mt-1">
              किसी भी अध्याय को चुनकर Visual Studio व Printable Revision नोट्स खोलें।
            </p>
          </div>
          <div className="flex gap-2 text-xs">
            {['all', 'physics', 'chemistry', 'biology'].map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => setSubjectFilter(s)}
                className={`px-3 py-1.5 rounded-xl font-bold capitalize cursor-pointer border ${
                  subjectFilter === s
                    ? 'bg-teal-500 text-slate-950 border-teal-400 font-black'
                    : 'bg-slate-950 border-slate-800 text-slate-300'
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
                className="p-4 rounded-2xl bg-slate-950/90 hover:bg-slate-900 border border-slate-800 hover:border-teal-500/40 text-left transition-all cursor-pointer flex flex-col justify-between gap-2"
              >
                <div>
                  <div className="flex items-center justify-between text-[10px] font-bold text-teal-300 uppercase">
                    <span>{ch.classId === 'class9' ? 'Class 9' : 'Class 10'} • {ch.subjectId}</span>
                    <span className="text-amber-300">{ch.pyqHits} PYQs Mapped</span>
                  </div>
                  <div className="font-bold text-xs sm:text-sm text-white mt-1 line-clamp-2">
                    {ch.title.en}
                  </div>
                  <div className="text-[11px] text-slate-400 mt-0.5 line-clamp-1">{ch.title.hi}</div>
                </div>
                <div className="text-[11px] font-bold text-emerald-400 flex items-center gap-1 pt-1">
                  <FileText className="w-3.5 h-3.5" /> Open Interactive Notes &amp; PDF <ArrowRight className="w-3 h-3" />
                </div>
              </a>
            );
          })}
        </div>
      </div>

      {/* Bottom CTA */}
      <div className="p-6 rounded-3xl bg-gradient-to-r from-teal-950/70 via-slate-900 to-emerald-950/70 border border-teal-500/35 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h3 className="text-base sm:text-lg font-black text-white">नोट्स पढ़ लिए? अब असली CBT शिफ्ट मॉक में खुद को परखें!</h3>
          <p className="text-xs text-slate-300 mt-0.5">1,075+ द्विभाषी मॉक टेस्ट व 21,483+ हल PYQ के साथ तुरंत तैयारी जाँचें।</p>
        </div>
        <button
          type="button"
          onClick={() => onStartMock?.()}
          className="px-5 py-3 rounded-xl bg-gradient-to-r from-teal-500 to-emerald-500 text-slate-950 font-black text-xs sm:text-sm cursor-pointer shadow-lg"
        >
          Attempt Free CBT Mock →
        </button>
      </div>
    </div>
  );
}
