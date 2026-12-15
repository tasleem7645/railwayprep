import React, { useState } from 'react';
import { Languages } from 'lucide-react';
import { PDF_LANGUAGES, getSavedPdfLanguage, savePdfLanguage } from '../utils/bilingualPdf';

/**
 * Shared PDF language picker (English / हिंदी / Both) in Flagship Paper Light +
 * Cool Midnight Dark Mode. Choice persists across all exam & analytics PDF exports.
 */
export default function PdfLanguageSelector({ value, onChange, compact = false, variant = 'adaptive' }) {
  const [internal, setInternal] = useState(getSavedPdfLanguage);
  const selected = value ?? internal;
  const pick = (id) => {
    savePdfLanguage(id);
    setInternal(id);
    if (onChange) onChange(id);
  };
  const onDarkHero = variant === 'dark';

  return (
    <div className="flex flex-wrap items-center gap-2" role="radiogroup" aria-label="PDF language">
      <span className={`inline-flex items-center gap-1.5 text-[12.5px] font-bold ${onDarkHero ? 'text-slate-300' : 'text-[#475569] dark:text-[#94A3B8]'}`}>
        <Languages className="w-4 h-4 text-[#EA580C]" aria-hidden="true" /> PDF Language:
      </span>
      <div className={`inline-flex rounded-full border p-1 ${onDarkHero ? 'border-white/15 bg-white/10' : 'border-[#DFE3E8] dark:border-[#252B3B] bg-[#FAF9F6] dark:bg-[#0B0E14]'}`}>
        {PDF_LANGUAGES.map((lang) => {
          const active = selected === lang.id;
          return (
            <button
              key={lang.id}
              type="button"
              role="radio"
              aria-checked={active}
              onClick={() => pick(lang.id)}
              className={`${compact ? 'px-3 py-1 text-[12px]' : 'px-3.5 py-1.5 text-[13px]'} rounded-full font-extrabold cursor-pointer transition-colors ${
                active
                  ? 'bg-[#EA580C] text-white shadow-xs'
                  : onDarkHero
                  ? 'text-slate-200 hover:text-white'
                  : 'text-[#475569] dark:text-[#94A3B8] hover:text-[#111827] dark:hover:text-white'
              }`}
            >
              {lang.label}
            </button>
          );
        })}
      </div>
    </div>
  );
}
