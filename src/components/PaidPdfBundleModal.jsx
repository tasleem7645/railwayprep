import React, { useState, useMemo } from 'react';
import {
  X, Download, Printer,
  Globe, BookOpen, CheckCircle2, AlertCircle, FileText
} from 'lucide-react';
import { EXAM_HIERARCHY } from '../utils/pyqTaxonomy';
import { hydrateTest } from '../data/testQuestionLoader';
import {
  renderPrintableShiftWindow,
  downloadOfflineSolvedSheet,
} from '../utils/shiftPdfGenerator';

export default function PaidPdfBundleModal({
  onClose,
  railwayTests = [],
  getTestAccess,
  hasPassPro = false,
  user = null,
  onOpenPassPro,
  onOpenAuth,
}) {
  const [selectedExamKey, setSelectedExamKey] = useState('alp');
  const [selectedYearKey, setSelectedYearKey] = useState('alp-2026');
  const [selectedTestId, setSelectedTestId] = useState('');
  const [langMode, setLangMode] = useState('bilingual'); // 'bilingual' | 'hi' | 'en'
  const [layoutMode, setLayoutMode] = useState('solved'); // 'solved' | 'practice'
  const [generating, setGenerating] = useState(false);
  const [exportError, setExportError] = useState('');

  const activeExam = useMemo(
    () => EXAM_HIERARCHY.find((e) => e.key === selectedExamKey) || EXAM_HIERARCHY[0],
    [selectedExamKey]
  );

  const activeYear = useMemo(
    () => activeExam.years.find((y) => y.key === selectedYearKey) || activeExam.years[0],
    [activeExam, selectedYearKey]
  );

  const shiftsList = useMemo(
    () => railwayTests.filter(activeYear.filter),
    [railwayTests, activeYear]
  );

  const selectedTest = useMemo(
    () => shiftsList.find((t) => t.id === selectedTestId) || shiftsList[0] || null,
    [shiftsList, selectedTestId]
  );

  // ALL PYQ PDFs are open without login (23 Dec 2026) for organic and
  // AI-assistant traffic. Only attempting a timed test needs signup.
  const getPdfAccess = () => 'open';
  const accessStatus = getPdfAccess(selectedTest);

  const handleSelectExam = (exKey) => {
    setExportError('');
    const ex = EXAM_HIERARCHY.find((e) => e.key === exKey) || EXAM_HIERARCHY[0];
    setSelectedExamKey(ex.key);
    setSelectedYearKey(ex.years[0].key);
    setSelectedTestId('');
  };

  const handleSelectYear = (yrKey) => {
    setExportError('');
    setSelectedYearKey(yrKey);
    setSelectedTestId('');
  };

  const handleExportPdf = async (mode = 'print') => {
    if (!selectedTest || generating) return;
    // Open blank window synchronously during click gesture to bypass mobile popup blockers
    const preWin = mode === 'print' ? window.open('', '_blank') : null;
    if (preWin) {
      preWin.document.write(
        '<body style="background:#ffffff;color:#102A43;font-family:sans-serif;display:flex;align-items:center;justify-content:center;height:100vh;margin:0"><p>Generating your bilingual solved PDF sheet…</p></body>'
      );
    }

    setExportError('');
    setGenerating(true);
    try {
      const hydrated = await hydrateTest(selectedTest);
      if (mode === 'print') {
        renderPrintableShiftWindow(hydrated, { langMode, layoutMode }, preWin);
      } else {
        downloadOfflineSolvedSheet(hydrated, { langMode, layoutMode });
      }
    } catch (err) {
      console.error('PDF generation failed:', err);
      if (preWin) preWin.close();
      setExportError('We could not generate the PDF. Please check your connection and try again.');
    } finally {
      setGenerating(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-[#102A43]/60 flex items-center justify-center p-3 sm:p-4" role="dialog" aria-modal="true" aria-labelledby="paid-pdf-modal-title">
      <div className="max-w-2xl w-full max-h-[90vh] bg-white dark:bg-[#141822] border border-[#F0C9A8] dark:border-[#252B3B] border-t-[6px] border-t-[#C24E0A] rounded-lg p-5 sm:p-7 shadow-[0_2px_8px_rgba(16,42,67,0.10)] relative flex flex-col overflow-hidden">
        <button
          type="button"
          onClick={onClose}
          aria-label="Close solved PDF dialog"
          className="absolute top-3 right-3 min-h-[44px] min-w-[44px] p-2 rounded-md text-[#5B6570] hover:text-[#102A43] hover:bg-[#F6F8F9] transition-colors cursor-pointer flex items-center justify-center"
        >
          <X className="w-5 h-5" aria-hidden="true" />
        </button>

        {/* Header */}
        <div className="pb-4 border-b border-[#DFE3E8] pr-10">
          <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-md bg-[#FFF3E8] border border-[#F3C9A8] text-[#B34A08] font-bold text-[10px] uppercase tracking-wider mb-2">
            <FileText className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Bilingual Solved Shift PDFs</span>
          </div>
          <h2 id="paid-pdf-modal-title" className="text-xl sm:text-2xl font-black text-[#102A43]">
            Download Printable Solved Question PDFs
          </h2>
          <p className="text-xs text-[#5B6570] mt-1">
            Select your shift and language mode, then save a print-ready A4 solved PDF.
          </p>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto space-y-4 py-4 custom-scrollbar">
          {exportError && (
            <div role="alert" aria-live="polite" className="p-3 rounded-lg bg-[#FDECEA] border border-[#D92D20]/40 text-[#7A271A] text-xs flex items-start gap-2">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
              <span>{exportError}</span>
            </div>
          )}
          {/* Exam & Year Selectors */}
          <div className="p-4 rounded-lg bg-[#F7F9FB] border border-[#DFE3E8] space-y-3">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-[11px] font-bold text-[#5B6570] mr-1">1. Exam:</span>
              {EXAM_HIERARCHY.map((ex) => (
                <button
                  key={ex.key}
                  type="button"
                  onClick={() => handleSelectExam(ex.key)}
                  className={`min-h-[40px] px-3 py-1.5 rounded-md text-xs font-bold cursor-pointer transition-colors ${
                    selectedExamKey === ex.key
                      ? 'bg-[#C24E0A] text-white'
                      : 'bg-white dark:bg-[#141822] border border-[#DFE3E8] dark:border-[#252B3B] text-[#102A43] dark:text-[#F8FAFC] hover:border-[#C3CCD4] dark:hover:border-[#334155]'
                  }`}
                >
                  {ex.label}
                </button>
              ))}
            </div>

            <div className="flex flex-wrap items-center gap-1.5 pt-2 border-t border-[#DFE3E8]">
              <span className="text-[11px] font-bold text-[#5B6570] mr-1">2. Year / Stage:</span>
              {activeExam.years.map((yr) => (
                <button
                  key={yr.key}
                  type="button"
                  onClick={() => handleSelectYear(yr.key)}
                  className={`min-h-[40px] px-3 py-1.5 rounded-md text-xs font-bold cursor-pointer border ${
                    activeYear.key === yr.key
                      ? 'bg-[#102A43] text-white border-[#102A43]'
                      : 'bg-white dark:bg-[#141822] text-[#102A43] dark:text-[#F8FAFC] border-[#DFE3E8] dark:border-[#252B3B] hover:border-[#C3CCD4] dark:hover:border-[#334155]'
                  }`}
                >
                  {yr.shortLabel}
                </button>
              ))}
            </div>

            {/* Shift Picker */}
            <div className="pt-2 border-t border-[#DFE3E8] space-y-1.5">
              <label className="block text-[11px] font-bold text-[#5B6570]">
                3. Select Exam Shift ({shiftsList.length} Available):
              </label>
              <select
                value={selectedTest?.id || ''}
                onChange={(e) => setSelectedTestId(e.target.value)}
                className="w-full min-h-[48px] px-3 py-2.5 rounded-md bg-white dark:bg-[#141822] border border-[#C3CCD4] dark:border-[#252B3B] text-xs font-bold text-[#102A43] dark:text-[#F8FAFC] focus:outline-none focus:border-[#C24E0A] cursor-pointer"
              >
                {shiftsList.map((t) => {
                  const st = getPdfAccess(t);
                  const tag = 'FREE PDF';
                  return (
                    <option key={t.id} value={t.id}>
                      {tag} — {t.title} ({t.totalQuestions} Qs)
                    </option>
                  );
                })}
              </select>
            </div>
          </div>

          {/* PDF Language & Layout Options */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="p-3.5 rounded-lg bg-white dark:bg-[#141822] border border-[#DFE3E8] dark:border-[#252B3B] space-y-2">
              <div className="text-[11px] font-bold text-[#5B6570] flex items-center gap-1.5">
                <Globe className="w-3.5 h-3.5 text-[#C24E0A]" aria-hidden="true" />
                <span>PDF Language Mode</span>
              </div>
              <div className="grid grid-cols-3 gap-1.5">
                {[
                  { key: 'bilingual', label: 'English + हिंदी' },
                  { key: 'hi', label: 'हिंदी' },
                  { key: 'en', label: 'English' },
                ].map((l) => (
                  <button
                    key={l.key}
                    type="button"
                    onClick={() => setLangMode(l.key)}
                    className={`min-h-[44px] py-2 rounded-md text-[11px] font-bold cursor-pointer border ${
                      langMode === l.key
                        ? 'bg-[#C24E0A] text-white border-[#C24E0A]'
                        : 'bg-white dark:bg-[#141822] border-[#DFE3E8] dark:border-[#252B3B] text-[#102A43] dark:text-[#F8FAFC] hover:border-[#C3CCD4] dark:hover:border-[#334155]'
                    }`}
                  >
                    {l.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="p-3.5 rounded-lg bg-white dark:bg-[#141822] border border-[#DFE3E8] dark:border-[#252B3B] space-y-2">
              <div className="text-[11px] font-bold text-[#5B6570] flex items-center gap-1.5">
                <BookOpen className="w-3.5 h-3.5 text-[#C24E0A]" aria-hidden="true" />
                <span>Paper Format</span>
              </div>
              <div className="grid grid-cols-2 gap-1.5">
                {[
                  { key: 'solved', label: 'Solved + Solutions' },
                  { key: 'practice', label: 'Practice + Key' },
                ].map((m) => (
                  <button
                    key={m.key}
                    type="button"
                    onClick={() => setLayoutMode(m.key)}
                    className={`min-h-[44px] py-2 rounded-md text-[11px] font-bold cursor-pointer border ${
                      layoutMode === m.key
                        ? 'bg-[#102A43] text-white border-[#102A43]'
                        : 'bg-white dark:bg-[#141822] border-[#DFE3E8] dark:border-[#252B3B] text-[#102A43] dark:text-[#F8FAFC] hover:border-[#C3CCD4] dark:hover:border-[#334155]'
                    }`}
                  >
                    {m.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Selected Shift Summary & Action Buttons */}
          {selectedTest && (
            <div className="p-4 rounded-lg bg-[#F7F9FB] border border-[#DFE3E8] space-y-3">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <div className="text-xs font-bold text-[#102A43]">{selectedTest.title}</div>
                  <div className="text-[11px] text-[#5B6570] mt-0.5">
                    Includes diagrams, tables, highlighted official answer keys and bilingual solutions.
                  </div>
                </div>
                {accessStatus === 'open' && (
                  <span className="px-2 py-0.5 rounded-md bg-[#1E7A46] text-white text-[10px] font-bold shrink-0 flex items-center gap-1">
                    <CheckCircle2 className="w-3 h-3" aria-hidden="true" /> FREE
                  </span>
                )}
              </div>

              {accessStatus === 'open' ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1">
                  <button
                    type="button"
                    disabled={generating}
                    onClick={() => handleExportPdf('print')}
                    className="min-h-[48px] py-3 rounded-md bg-[#C24E0A] hover:bg-[#B34A08] text-white font-bold text-xs flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
                  >
                    <Printer className="w-4 h-4" />
                    <span>{generating ? 'Preparing PDF…' : 'Save A4 PDF / Print'}</span>
                  </button>

                  <button
                    type="button"
                    disabled={generating}
                    onClick={() => handleExportPdf('offline')}
                    className="min-h-[48px] py-3 rounded-md bg-white dark:bg-[#141822] hover:bg-[#F6F8F9] dark:hover:bg-[#1B2230] text-[#102A43] dark:text-[#F8FAFC] border border-[#C3CCD4] dark:border-[#252B3B] font-bold text-xs flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
                  >
                    <Download className="w-4 h-4" />
                    <span>Download Offline Sheet</span>
                  </button>
                </div>
              ) : null}
            </div>
          )}

          <div className="text-[11px] text-[#5B6570] text-center">
            Every shift PDF is <b className="text-[#1E7A46]">free without login</b>. Sign up free only when you want to attempt a timed test.
          </div>
        </div>
      </div>
    </div>
  );
}
