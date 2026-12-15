import React from 'react';
import { MathText } from '../QuestionContentRenderer';

/**
 * Light + Cool Midnight Navy Dark Mode safe inline rich-text renderer.
 * Supports:
 * - ==highlight==  (Amber pill readable in both light and dark modes)
 * - **bold**       (Crisp charcoal #111827 in light mode, #F8FAFC in dark mode)
 * - `chip`         (Code/formula chip with slate surface)
 * - $KaTeX$        (Delegated to MathText)
 */
export function ReasoningRichText({ text = '', className = '' }) {
  const raw = String(text ?? '');
  const parts = raw.split(/(==[^=]+==|\*\*[^*]+\*\*|`[^`]+`)/g);
  const content = parts.map((part, idx) => {
    if (!part) return null;
    if (part.startsWith('==') && part.endsWith('==') && part.length > 4) {
      return (
        <mark
          key={idx}
          className="px-1.5 py-0.5 mx-0.5 rounded-md bg-amber-100 text-amber-950 border border-amber-300 dark:bg-amber-400/20 dark:text-amber-200 dark:border-amber-400/40 font-bold"
        >
          <ReasoningRichText text={part.slice(2, -2)} />
        </mark>
      );
    }
    if (part.startsWith('**') && part.endsWith('**') && part.length > 4) {
      return (
        <strong key={idx} className="font-extrabold text-[#111827] dark:text-[#F8FAFC]">
          <ReasoningRichText text={part.slice(2, -2)} />
        </strong>
      );
    }
    if (part.startsWith('`') && part.endsWith('`') && part.length > 2) {
      return (
        <span
          key={idx}
          className="px-1.5 py-0.5 mx-0.5 rounded bg-[#EEF3F9] text-[#0F172A] border border-[#CBD5E1] dark:bg-[#1E293B] dark:text-[#7DD3FC] dark:border-[#334155] font-mono font-bold text-[0.9em]"
        >
          <MathText text={part.slice(1, -1)} />
        </span>
      );
    }
    return <MathText key={idx} text={part} />;
  });
  return className ? <span className={className}>{content}</span> : <>{content}</>;
}

export default ReasoningRichText;
