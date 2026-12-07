import React, { useEffect, useState } from 'react';
import { loadNcertDiagramSvg } from '../../data/ncert/diagrams/ncertDiagramLoader';

export function SectionFlowDiagramSVG({ flowKey, lang = 'hi' }) {
  const [svgMarkup, setSvgMarkup] = useState('');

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
    <div
      className="rounded-2xl border border-slate-800 bg-[#070D1B] p-2.5 sm:p-3.5 overflow-x-auto"
      dangerouslySetInnerHTML={{ __html: svgMarkup }}
    />
  );
}

export default SectionFlowDiagramSVG;
