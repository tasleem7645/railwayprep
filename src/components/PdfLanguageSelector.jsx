import React, { useState } from 'react';
import { Languages } from 'lucide-react';
import { PDF_LANGUAGES, getSavedPdfLanguage, savePdfLanguage } from '../utils/bilingualPdf';

/**
 * PDF language picker (English / हिंदी / Both), Stitch Option A style.
 * Choice is remembered on the device and shared by every PDF download.
 * Controlled when value+onChange are passed; otherwise self-managed
 * (parent reads getSavedPdfLanguage() at download time).
 */
export default function PdfLanguageSelector({ value, onChange, compact = false }) {
  const [internal, setInternal] = useState(getSavedPdfLanguage);
  const selected = value ?? internal;
  const pick = (id) => {
    savePdfLanguage(id);
    setInternal(id);
    if (onChange) onChange(id);
  };
  return (
    <div className="flex flex-wrap items-center gap-2" role="radiogroup" aria-label="PDF language">
      <span className="inline-flex items-center gap-1.5 text-[13px] font-bold text-[#5B6570]">
        <Languages className="w-4 h-4" aria-hidden="true" /> PDF Language:
      </span>
      <div className="inline-flex rounded-full border border-[#E3EAF2] bg-[#F5F8FC] p-1">
        {PDF_LANGUAGES.map((lang) => (
          <button
            key={lang.id}
            type="button"
            role="radio"
            aria-checked={selected === lang.id}
            onClick={() => pick(lang.id)}
            className={`${compact ? 'px-3 py-1 text-[13px]' : 'px-4 py-1.5 text-[14px]'} rounded-full font-extrabold cursor-pointer transition-colors ${
              selected === lang.id ? 'bg-[#102A43] text-white shadow-sm' : 'text-[#33506E] hover:bg-[#E3EAF2]'
            }`}
          >
            {lang.label}
          </button>
        ))}
      </div>
    </div>
  );
}
