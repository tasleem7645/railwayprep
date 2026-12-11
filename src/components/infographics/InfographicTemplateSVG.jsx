import React, { useEffect, useMemo, useState } from 'react';
import { Maximize2, X, Sparkles } from 'lucide-react';
import { renderInfographicSvg } from '../../data/infographics/infographicSvgRenderer';

function detectPortalTheme() {
  if (typeof document === 'undefined') return 'dark';
  return document.documentElement?.getAttribute('data-theme') === 'light' ? 'light' : 'dark';
}

export default function InfographicTemplateSVG({
  spec,
  lang = 'hi',
  badgeLabel = '',
  className = '',
}) {
  const [theme, setTheme] = useState(detectPortalTheme);
  const [zoomed, setZoomed] = useState(false);

  useEffect(() => {
    if (typeof document === 'undefined' || typeof MutationObserver === 'undefined') return undefined;
    const root = document.documentElement;
    const obs = new MutationObserver(() => setTheme(detectPortalTheme()));
    obs.observe(root, { attributes: true, attributeFilter: ['data-theme'] });
    return () => obs.disconnect();
  }, []);

  const svgMarkup = useMemo(
    () => (spec ? renderInfographicSvg(spec, { lang, theme }) : ''),
    [spec, lang, theme]
  );

  if (!svgMarkup) return null;

  return (
    <>
      <div
        className={`relative rounded-2xl border border-slate-800/90 bg-slate-950/60 p-2.5 sm:p-4 shadow-lg overflow-hidden ${className}`}
      >
        <div className="flex items-center justify-between gap-2 mb-2 px-1">
          <span className="inline-flex items-center gap-1.5 text-[10px] font-extrabold uppercase tracking-wider text-teal-400">
            <Sparkles className="w-3 h-3" />
            <span>{badgeLabel || (lang === 'hi' ? 'विज़ुअल इन्फोग्राफिक नोट्स' : 'Visual Concept Infographic')}</span>
          </span>
          <button
            type="button"
            onClick={() => setZoomed(true)}
            className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-slate-900/90 hover:bg-slate-800 border border-slate-700 text-[10px] font-bold text-slate-300 hover:text-white cursor-pointer transition-colors"
            title="Expand infographic"
          >
            <Maximize2 className="w-3 h-3" />
            <span>{lang === 'hi' ? 'बड़ा देखें' : 'Tap to Zoom'}</span>
          </button>
        </div>

        <div
          onClick={() => setZoomed(true)}
          className="rp-diagram-scroll cursor-zoom-in rounded-xl overflow-x-auto"
          dangerouslySetInnerHTML={{ __html: svgMarkup }}
        />
        <div className="sm:hidden mt-1.5 text-center text-[11px] font-bold text-slate-400">
          {lang === 'hi' ? '← Swipe karke dekho • Tap karke bada karo →' : '← Swipe to view • Tap to zoom →'}
        </div>
      </div>

      {zoomed && (
        <div
          className="fixed inset-0 z-[70] bg-black/90 backdrop-blur-sm flex items-center justify-center p-3 sm:p-6"
          onClick={() => setZoomed(false)}
        >
          <div
            className="relative w-full max-w-5xl max-h-[92vh] overflow-auto rounded-2xl border border-slate-700 bg-slate-950 p-3 sm:p-5 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setZoomed(false)}
              className="sticky top-0 float-right z-10 p-2 rounded-xl bg-slate-900 border border-slate-700 text-slate-300 hover:text-white cursor-pointer"
              aria-label="Close infographic zoom"
            >
              <X className="w-4 h-4" />
            </button>
            <div className="rp-diagram-zoom overflow-x-auto" dangerouslySetInnerHTML={{ __html: svgMarkup }} />
          </div>
        </div>
      )}
    </>
  );
}
