import React, { useEffect, useState } from 'react';
import { Maximize2, X } from 'lucide-react';
import { loadNcertDiagramSvg } from '../../data/ncert/diagrams/ncertDiagramLoader';

export function SectionFlowDiagramSVG({ flowKey, lang = 'hi' }) {
  const [svgMarkup, setSvgMarkup] = useState('');
  const [zoomed, setZoomed] = useState(false);

  useEffect(() => {
    let cancelled = false;
    if (!flowKey) {
      setSvgMarkup('');
      return () => {
        cancelled = true;
      };
    }
    loadNcertDiagramSvg(flowKey, { lang, theme: 'dark' }).then((markup) => {
      if (!cancelled) setSvgMarkup(markup || '');
    });
    return () => {
      cancelled = true;
    };
  }, [flowKey, lang]);

  if (!flowKey) return null;
  if (!svgMarkup) {
    return (
      <div className="rounded-2xl border border-slate-800 bg-[#070D1B] p-4 min-h-[96px] rp-shimmer" />
    );
  }

  return (
    <>
      <div className="relative rounded-2xl border border-slate-800 bg-[#070D1B] p-2.5 sm:p-3.5">
        <button
          type="button"
          onClick={() => setZoomed(true)}
          className="absolute top-2 right-2 z-10 inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-slate-900/90 border border-slate-700 text-[10px] font-bold text-slate-200 cursor-pointer"
        >
          <Maximize2 className="w-3 h-3" />
          <span>{lang === 'hi' ? 'बड़ा देखें' : 'Tap to Zoom'}</span>
        </button>
        <div
          onClick={() => setZoomed(true)}
          className="rp-diagram-scroll cursor-zoom-in overflow-x-auto rounded-xl"
          dangerouslySetInnerHTML={{ __html: svgMarkup }}
        />
        <div className="sm:hidden mt-1.5 text-center text-[11px] font-bold text-slate-400">
          {lang === 'hi' ? '← Swipe karke dekho • Tap karke bada karo →' : '← Swipe to view • Tap to zoom →'}
        </div>
      </div>
      {zoomed && (
        <div className="fixed inset-0 z-[70] bg-black/90 backdrop-blur-sm flex items-center justify-center p-3 sm:p-6" onClick={() => setZoomed(false)}>
          <div className="relative w-full max-w-5xl max-h-[92vh] overflow-auto rounded-2xl border border-slate-700 bg-slate-950 p-3 sm:p-5 shadow-2xl" onClick={(e) => e.stopPropagation()}>
            <button type="button" onClick={() => setZoomed(false)} className="sticky top-0 float-right z-10 p-2 rounded-xl bg-slate-900 border border-slate-700 text-slate-300 cursor-pointer" aria-label="Close diagram zoom">
              <X className="w-4 h-4" />
            </button>
            <div className="rp-diagram-zoom overflow-x-auto" dangerouslySetInnerHTML={{ __html: svgMarkup }} />
          </div>
        </div>
      )}
    </>
  );
}

export default SectionFlowDiagramSVG;
