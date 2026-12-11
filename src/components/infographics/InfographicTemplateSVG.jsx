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
        className={`relative rounded-2xl border border-[#E3EAF2] bg-[#F5F8FC] p-2.5 sm:p-4 shadow-lg overflow-hidden ${className}`}
      >
        <div className="flex items-center justify-between gap-2 mb-2 px-1">
          <span className="inline-flex items-center gap-1.5 text-[10px] font-extrabold uppercase tracking-wider text-[#102A43]">
            <Sparkles className="w-3 h-3" />
            <span>{badgeLabel || (lang === 'hi' ? 'विज़ुअल इन्फोग्राफिक नोट्स' : 'Visual Concept Infographic')}</span>
          </span>
          <button
            type="button"
            onClick={() => setZoomed(true)}
            className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-[#F5F8FC] hover:bg-[#EEF3F9] border border-[#E3EAF2] text-[10px] font-bold text-[#5B6570] hover:text-[#102A43] cursor-pointer transition-colors"
            title="Expand infographic"
          >
            <Maximize2 className="w-3 h-3" />
            <span>Zoom</span>
          </button>
        </div>

        <div
          onClick={() => setZoomed(true)}
          className="cursor-zoom-in rounded-xl overflow-x-auto"
          dangerouslySetInnerHTML={{ __html: svgMarkup }}
        />
      </div>

      {zoomed && (
        <div
          className="fixed inset-0 z-[70] bg-black/90 backdrop-blur-sm flex items-center justify-center p-3 sm:p-6"
          onClick={() => setZoomed(false)}
        >
          <div
            className="relative w-full max-w-5xl max-h-[92vh] overflow-auto rounded-2xl border border-[#E3EAF2] bg-[#F5F8FC] p-3 sm:p-5 shadow-[0_1px_3px_rgba(16,42,67,0.07),0_4px_14px_rgba(16,42,67,0.04)]"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setZoomed(false)}
              className="sticky top-0 float-right z-10 p-2 rounded-xl bg-[#F5F8FC] border border-[#E3EAF2] text-[#5B6570] hover:text-[#102A43] cursor-pointer"
              aria-label="Close infographic zoom"
            >
              <X className="w-4 h-4" />
            </button>
            <div dangerouslySetInnerHTML={{ __html: svgMarkup }} />
          </div>
        </div>
      )}
    </>
  );
}
