import React, { useState } from 'react';
import 'katex/dist/katex.min.css';
import { X, ZoomIn } from 'lucide-react';
import { parseMathSegments } from '../utils/mathParser';

const INLINE_IMG_RE = /!\[([^\]]*)\]\(([^)]+)\)/g;

/**
 * Renders text with inline/block KaTeX expressions (`$$...$$` or verified math `$...$`).
 */
export function MathText({ text = '', className = '' }) {
  const str = text == null ? '' : String(text);
  // **bold** and `chip` markers appear in ingested question/solution text;
  // render them instead of leaking literal markdown.
  if (/\*\*[^*]+\*\*|`[^`]+`/.test(str)) {
    const parts = str.split(/(\*\*[^*]+\*\*|`[^`]+`)/g).filter(Boolean);
    const body = parts.map((part, i) => {
      if (part.startsWith('**') && part.endsWith('**')) {
        return (
          <strong key={i} className="font-bold underline decoration-2 underline-offset-2">
            <MathText text={part.slice(2, -2)} />
          </strong>
        );
      }
      if (part.startsWith('`') && part.endsWith('`')) {
        return (
          <span key={i} className="px-1 py-0.5 mx-0.5 rounded bg-slate-500/15 font-semibold text-[0.95em]">
            <MathText text={part.slice(1, -1)} />
          </span>
        );
      }
      return <MathText key={i} text={part} />;
    });
    return className ? <span className={className}>{body}</span> : <>{body}</>;
  }
  const segments = parseMathSegments(str);
  if (segments.length === 1 && segments[0].type === 'text') {
    return className ? <span className={className}>{segments[0].val}</span> : <>{segments[0].val}</>;
  }

  const body = segments.map((seg, i) =>
    seg.type === 'text' ? (
      <React.Fragment key={i}>{seg.val}</React.Fragment>
    ) : seg.isBlock ? (
      <span
        key={i}
        className="block my-1.5 overflow-x-auto max-w-full"
        dangerouslySetInnerHTML={{ __html: seg.html }}
      />
    ) : (
      <span
        key={i}
        className="inline-block align-middle mx-0.5"
        dangerouslySetInnerHTML={{ __html: seg.html }}
      />
    )
  );

  return className ? <span className={className}>{body}</span> : <>{body}</>;
}

/**
 * Recursively renders Smart-Board rich inline formatting (`==highlight==`, `**bold**`, `` `chip` ``, `$KaTeX$`)
 * without leaking literal backticks or markdown markers inside nested spans.
 */
export function RichFormatText({ text = '', className = '' }) {
  const raw = String(text ?? '');
  const parts = raw.split(/(==[^=]+==|\*\*[^*]+\*\*|`[^`]+`)/g);
  const content = parts.map((part, idx) => {
    if (!part) return null;
    if (part.startsWith('==') && part.endsWith('==') && part.length > 4) {
      return (
        <mark
          key={idx}
          className="px-1.5 py-0.5 mx-0.5 rounded-md bg-amber-400/20 text-amber-200 border border-amber-400/40 font-bold"
        >
          <RichFormatText text={part.slice(2, -2)} />
        </mark>
      );
    }
    if (part.startsWith('**') && part.endsWith('**') && part.length > 4) {
      return (
        <strong key={idx} className="font-extrabold text-white">
          <RichFormatText text={part.slice(2, -2)} />
        </strong>
      );
    }
    if (part.startsWith('`') && part.endsWith('`') && part.length > 2) {
      return (
        <span
          key={idx}
          className="px-1.5 py-0.5 mx-0.5 rounded bg-slate-800/90 text-sky-200 border border-slate-700 font-bold text-[0.92em]"
        >
          <MathText text={part.slice(1, -1)} />
        </span>
      );
    }
    return <MathText key={idx} text={part} />;
  });
  return className ? <span className={className}>{content}</span> : <>{content}</>;
}

function normalizeLatexDelimiters(raw = '') {
  return String(raw || '')
    .replace(/\\\[([\s\S]+?)\\\]/g, (_m, inner) => `$$${inner.trim()}$$`)
    .replace(/\\\((.+?)\\\)/g, (_m, inner) => `$${inner.trim()}$`);
}

/**
 * Rich AI response renderer supporting KaTeX math, **bold**, `chips`, ==highlights==, headings, and bullet lists.
 */
export function AiFormattedText({ text = '', className = '' }) {
  const normalized = normalizeLatexDelimiters(text);
  if (!normalized.trim()) return null;

  const lines = normalized.split('\n');
  return (
    <div className={`space-y-1.5 leading-relaxed ${className}`}>
      {lines.map((rawLine, idx) => {
        const line = rawLine.trim();
        if (!line) return <div key={idx} className="h-1" />;

        if (/^#{1,3}\s+/.test(line)) {
          const title = line.replace(/^#{1,3}\s+/, '');
          return (
            <div key={idx} className="font-black text-sky-200 pt-0.5">
              <RichFormatText text={title} />
            </div>
          );
        }

        const bulletMatch = line.match(/^(?:[-•*]|\d+[.)])\s+(.+)$/);
        if (bulletMatch) {
          const prefix = line.match(/^(\d+[.)])/)?.[1] || '•';
          return (
            <div key={idx} className="flex items-start gap-2 pl-0.5">
              <span className="text-sky-400 font-black shrink-0">{prefix}</span>
              <span className="min-w-0 flex-1 break-words">
                <RichFormatText text={bulletMatch[1]} />
              </span>
            </div>
          );
        }

        return (
          <div key={idx} className="break-words">
            <RichFormatText text={rawLine} />
          </div>
        );
      })}
    </div>
  );
}

/**
 * Renders an option value that may contain plain text, KaTeX math, inline figure/fraction PNGs (`![alt](url)`), or both.
 */
export function OptionContentRenderer({ value = '' }) {
  const str = value == null ? '' : String(value);
  if (!str.includes('![')) {
    return (
      <span className="break-words">
        <MathText text={str} />
      </span>
    );
  }

  const parts = [];
  let lastIdx = 0;
  let match;
  const re = new RegExp(INLINE_IMG_RE.source, 'g');
  while ((match = re.exec(str)) !== null) {
    if (match.index > lastIdx) {
      parts.push({ type: 'text', val: str.slice(lastIdx, match.index) });
    }
    parts.push({ type: 'img', alt: match[1] || 'Option Figure', src: match[2] });
    lastIdx = re.lastIndex;
  }
  if (lastIdx < str.length) {
    parts.push({ type: 'text', val: str.slice(lastIdx) });
  }

  return (
    <span className="inline-flex flex-wrap items-center gap-2 break-words">
      {parts.map((p, idx) =>
        p.type === 'text' ? (
          <span key={idx}>
            <MathText text={p.val} />
          </span>
        ) : (
          <img
            key={idx}
            src={p.src}
            alt={p.alt}
            loading="lazy"
            style={{ colorScheme: 'light', forcedColorAdjust: 'none' }}
            className="inline-block max-h-14 sm:max-h-16 max-w-full bg-white dark:bg-white text-slate-900 px-2 py-1 rounded-lg border border-slate-300/70 shadow-sm object-contain align-middle"
          />
        )
      )}
    </span>
  );
}

/**
 * Renders question text, KaTeX formulas, markdown tables, inline math/figure PNGs, and standalone diagrams with click-to-zoom.
 */
export default function QuestionContentRenderer({ text = '', image = null, className = '', imageCaption = 'Question figure — tap to zoom' }) {
  const [zoomSrc, setZoomSrc] = useState(null);

  if (!text && !image) return null;

  const renderLineWithInlineImages = (lineStr, keyPrefix) => {
    if (!lineStr.includes('![')) {
      return (
        <div key={keyPrefix} className="break-words">
          <MathText text={lineStr} />
        </div>
      );
    }
    const parts = [];
    let lastIdx = 0;
    let match;
    const re = new RegExp(INLINE_IMG_RE.source, 'g');
    while ((match = re.exec(lineStr)) !== null) {
      if (match.index > lastIdx) {
        parts.push({ type: 'text', val: lineStr.slice(lastIdx, match.index) });
      }
      parts.push({ type: 'img', alt: match[1] || 'Equation / Figure', src: match[2] });
      lastIdx = re.lastIndex;
    }
    if (lastIdx < lineStr.length) {
      parts.push({ type: 'text', val: lineStr.slice(lastIdx) });
    }
    return (
      <div key={keyPrefix} className="flex flex-wrap items-center gap-2 leading-relaxed">
        {parts.map((p, idx) =>
          p.type === 'text' ? (
            <span key={idx}>
              <MathText text={p.val} />
            </span>
          ) : (
            <button
              key={idx}
              type="button"
              onClick={() => setZoomSrc(p.src)}
              title="Tap to zoom diagram/equation"
              style={{ colorScheme: 'light', forcedColorAdjust: 'none' }}
              className="inline-flex items-center bg-white dark:bg-white text-slate-900 px-2.5 py-1.5 rounded-xl border border-slate-300 shadow-sm hover:ring-2 hover:ring-sky-400 cursor-zoom-in"
            >
              <img
                src={p.src}
                alt={p.alt}
                loading="lazy"
                style={{ colorScheme: 'light', forcedColorAdjust: 'none' }}
                className={`${p.alt === 'Question' ? 'max-h-52 sm:max-h-64' : 'max-h-40'} max-w-full bg-white dark:bg-white object-contain`}
              />
            </button>
          )
        )}
      </div>
    );
  };

  const renderFormattedContent = (content) => {
    if (!content) return null;

    const lines = content.split('\n');
    const tableLineIndices = [];
    lines.forEach((line, idx) => {
      const trimmed = line.trim();
      if (trimmed.startsWith('|') && trimmed.endsWith('|') && trimmed.split('|').length >= 3) {
        tableLineIndices.push(idx);
      }
    });

    if (tableLineIndices.length >= 2) {
      const startIdx = tableLineIndices[0];
      const endIdx = tableLineIndices[tableLineIndices.length - 1];
      const beforeText = lines.slice(0, startIdx).join('\n').trim();
      const tableLines = lines.slice(startIdx, endIdx + 1);
      const afterText = lines.slice(endIdx + 1).join('\n').trim();

      const rows = tableLines
        .filter((l) => !l.includes('---'))
        .map((l) => l.split('|').map((c) => c.trim()).filter((_, i, arr) => i > 0 && i < arr.length - 1));

      const headerRow = rows[0] || [];
      const bodyRows = rows.slice(1);

      return (
        <div className="space-y-3">
          {beforeText && <div className="space-y-2">{beforeText.split('\n').map((l, i) => renderLineWithInlineImages(l, `b_${i}`))}</div>}

          <div className="my-3 overflow-x-auto rounded-xl border border-slate-700/80 bg-slate-900/90 shadow-md">
            <table className="min-w-full divide-y divide-slate-700/80 text-center text-xs sm:text-sm">
              <thead className="bg-[#EFF5FB] font-bold text-[#102A43]">
                <tr>
                  {headerRow.map((th, i) => (
                    <th key={i} className="px-4 py-2.5 border-r last:border-r-0 border-slate-700/80 uppercase tracking-wider">
                      <MathText text={th} />
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800 text-slate-200">
                {bodyRows.map((tr, rIdx) => (
                  <tr key={rIdx} className={rIdx % 2 === 0 ? 'bg-slate-950/40' : 'bg-slate-900/60'}>
                    {tr.map((td, cIdx) => (
                      <td key={cIdx} className="px-4 py-2 border-r last:border-r-0 border-slate-800 font-mono">
                        <MathText text={td} />
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {afterText && <div className="space-y-2">{afterText.split('\n').map((l, i) => renderLineWithInlineImages(l, `a_${i}`))}</div>}
        </div>
      );
    }

    return (
      <div className="space-y-2 leading-relaxed">
        {lines.map((l, i) => renderLineWithInlineImages(l, `l_${i}`))}
      </div>
    );
  };

  return (
    <div className={`question-content rp-tool-a ${className}`}>
      {renderFormattedContent(text)}

      {image && (
        <div className="my-4 flex flex-col items-center sm:items-start">
          <button
            type="button"
            onClick={() => setZoomSrc(image)}
            style={{ colorScheme: 'light', forcedColorAdjust: 'none' }}
            className="group p-2.5 rounded-xl bg-white dark:bg-white text-slate-900 border border-slate-300 inline-block shadow-lg hover:ring-2 hover:ring-sky-400 cursor-zoom-in transition-all"
            title="Tap to zoom"
          >
            <img
              src={image}
              alt="Question Figure / Diagram"
              style={{ colorScheme: 'light', forcedColorAdjust: 'none' }}
              className="max-h-52 sm:max-h-64 max-w-full rounded-lg bg-white dark:bg-white object-contain"
              loading="lazy"
            />
          </button>
          <button
            type="button"
            onClick={() => setZoomSrc(image)}
            className="mt-1.5 inline-flex items-center gap-1 text-[10px] text-slate-400 hover:text-sky-300 italic cursor-zoom-in"
          >
            <ZoomIn className="w-3 h-3" />
            <span>{imageCaption}</span>
          </button>
        </div>
      )}

      {zoomSrc && (
        <div
          onClick={() => setZoomSrc(null)}
          className="rp-tool-overlay fixed inset-0 z-[100] bg-slate-950/90 backdrop-blur-sm flex items-center justify-center p-4 cursor-zoom-out"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative max-w-3xl w-full bg-white dark:bg-white rounded-2xl p-4 sm:p-6 shadow-2xl border border-slate-300 text-center"
          >
            <button
              type="button"
              onClick={() => setZoomSrc(null)}
              className="rp-navy-btn absolute top-2.5 right-2.5 w-8 h-8 rounded-full bg-slate-900 text-white flex items-center justify-center cursor-pointer hover:bg-slate-700"
            >
              <X className="w-4 h-4" />
            </button>
            <img
              src={zoomSrc}
              alt="Enlarged Equation or Diagram"
              className="max-h-[80vh] max-w-full mx-auto object-contain"
            />
          </div>
        </div>
      )}
    </div>
  );
}
