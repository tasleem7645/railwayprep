import React, { useEffect, useState } from 'react';
import {
  BookOpen,
  FileCheck2,
  FileText,
  Layers,
  Megaphone,
  Play,
  Target,
  Trophy,
} from 'lucide-react';
import ContinueTestsSection from './ContinueTestsSection';
import FirstFreeTestSection from './FirstFreeTestSection';
import { EXAM_HOME_SEED_TESTS } from '../data/examHomeSeed';
import { HOME_EXAM_TEST_COUNTS } from '../data/featuredHomeTests';
import {
  EXAM_CATALOG,
  examById,
  prefIdToMockExamKey,
  saveExamPreferences,
} from '../utils/examPreferences';
import {
  DEFAULT_HOME_PREF_ID,
  boardOfPref,
  pickFirstFreeTest,
} from '../utils/firstFreePick';

// Railway PYQ Explorer deep-link keys (utils/pyqTaxonomy hierarchy).
const PYQ_EXPLORER_KEY = {
  'rrb-alp': 'alp',
  'rrb-ntpc-grad': 'ntpc-grad',
  'rrb-ntpc-ug': 'ntpc-ug',
  'rrb-group-d': 'groupd',
  'rrb-technician': 'tech3',
};

const chipLabel = (meta) =>
  meta.label.replace(/^RRB /, '').replace(/^SSC /, '');

/**
 * Exam Home — the homepage first screen is the student's own exam:
 * pick an exam in one tap (Railway and SSC in separate rows, never
 * mixed; guests included, saved on device and synced to the profile
 * after login), then Start its free full paper or open its PYQs in
 * one more tap. A paused test's Resume strip sits above everything.
 * Pass Pro banner + Notice Board render below this section on home.
 */
export default function ExamHomeStrip({
  examPreferences = [],
  savedSessions = [],
  attemptSummaries = {},
  loadingTestId = null,
  onStartMock,
  onResumeTest,
  onDiscardSavedSession,
  onDiscardAllSavedSessions,
  onNavigate,
  railwayTests = [],
  selectedLang = 'hi',
  onSelectLang,
}) {
  const prefs = Array.isArray(examPreferences) ? examPreferences : [];
  const primaryId = prefs[0] || DEFAULT_HOME_PREF_ID;
  const primary = examById(primaryId) || examById(DEFAULT_HOME_PREF_ID);
  const board = boardOfPref(primary.id);
  const hasSaved = Array.isArray(savedSessions) && savedSessions.some((s) => s?.testId);
  const [boardTab, setBoardTab] = useState(board);
  useEffect(() => { setBoardTab(board); }, [primary.id, board]);
  const mockKey = prefIdToMockExamKey(primary.id);
  const testCount = mockKey ? HOME_EXAM_TEST_COUNTS[mockKey] : null;

  const chooseExam = (prefId) => {
    if (prefId === prefs[0]) return;
    // Primary first, keep the student's other chosen exams after it.
    saveExamPreferences([prefId, ...prefs.filter((id) => id !== prefId)]);
  };

  const open = (tab, search) => onNavigate?.({ tab, search });

  const pyqButton = (() => {
    if (board === 'railway' && PYQ_EXPLORER_KEY[primary.id]) {
      return (
        <button
          type="button"
          onClick={() => open('pyq-explorer', `?exam=${PYQ_EXPLORER_KEY[primary.id]}`)}
          className="min-h-[44px] px-4 rounded-xl bg-white dark:bg-[#141822] border border-[#DFE3E8] dark:border-[#252B3B] hover:border-[#EA580C]/60 text-[#102A43] dark:text-[#F8FAFC] text-[13px] font-extrabold inline-flex items-center justify-center gap-1.5 cursor-pointer transition-colors"
        >
          <FileText className="w-4 h-4 text-[#EA580C]" aria-hidden="true" />
          {primary.label} PYQs
        </button>
      );
    }
    if (mockKey) {
      // SSC (and JE/RPF): PYQ papers live inside that exam's mock series —
      // never send an SSC student to the Railway PYQ Explorer.
      return (
        <button
          type="button"
          onClick={() => open('mock-tests', `?exam=${mockKey}`)}
          className="min-h-[44px] px-4 rounded-xl bg-white dark:bg-[#141822] border border-[#DFE3E8] dark:border-[#252B3B] hover:border-[#EA580C]/60 text-[#102A43] dark:text-[#F8FAFC] text-[13px] font-extrabold inline-flex items-center justify-center gap-1.5 cursor-pointer transition-colors"
        >
          <FileText className="w-4 h-4 text-[#EA580C]" aria-hidden="true" />
          {primary.label} PYQ Papers
        </button>
      );
    }
    return null;
  })();

  const freeTest = pickFirstFreeTest({
    prefId: primary.id,
    tests: EXAM_HOME_SEED_TESTS,
    savedSessions,
    attemptSummaries,
  });

  const quickTiles = [
    board === 'railway'
      ? { label: 'Live Test', icon: Trophy, onClick: () => open('live-tests') }
      : null,
    board === 'railway'
      ? { label: 'Notes', icon: BookOpen, onClick: () => open('super-coaching') }
      : null,
    primary.checker
      ? { label: 'Answer Key', icon: FileCheck2, onClick: () => open(primary.checker) }
      : null,
    mockKey
      ? {
          label: testCount ? `All ${testCount.toLocaleString('en-IN')} Mocks` : 'All Mocks',
          icon: Layers,
          onClick: () => open('mock-tests', `?exam=${mockKey}`),
        }
      : null,
    primary.landing
      ? { label: 'Updates', icon: Megaphone, onClick: () => open(primary.landing) }
      : null,
  ].filter(Boolean).slice(0, 4);

  const renderChipRow = (boardName, rowLabel) => (
    <div className="flex items-center gap-2 min-w-0">
      <span className="shrink-0 w-[58px] text-[9.5px] font-black uppercase tracking-wide whitespace-nowrap text-[#5B6570] dark:text-[#94A3B8]">
        {rowLabel}
      </span>
      <div className="flex gap-1.5 overflow-x-auto pb-0.5 -mr-3 pr-3 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        {EXAM_CATALOG.filter((e) => e.board === boardName).map((meta) => {
          const active = meta.id === primary.id && prefs.length > 0;
          const chosen = prefs.includes(meta.id);
          return (
            <button
              key={meta.id}
              type="button"
              aria-pressed={active}
              onClick={() => chooseExam(meta.id)}
              className={`shrink-0 min-h-[34px] px-3 rounded-full text-[12px] font-bold border whitespace-nowrap cursor-pointer transition-colors ${
                active
                  ? 'bg-[#EA580C] text-white border-[#EA580C]'
                  : chosen
                    ? 'bg-[#FFF3EC] dark:bg-[#2A1A10] text-[#C24E0A] dark:text-[#FB923C] border-[#F0C9A8] dark:border-[#EA580C]/50'
                    : 'bg-white dark:bg-[#141822] text-[#102A43] dark:text-[#E2E8F0] border-[#DFE3E8] dark:border-[#252B3B] hover:border-[#EA580C]/60'
              }`}
            >
              {chipLabel(meta)}
            </button>
          );
        })}
      </div>
    </div>
  );

  return (
    <section aria-label="Your exam home" className="space-y-3">
      {hasSaved ? (
        <ContinueTestsSection
          savedSessions={savedSessions}
          railwayTests={railwayTests}
          onResumeTest={onResumeTest}
          onDiscardSavedSession={onDiscardSavedSession}
          onDiscardAllSavedSessions={onDiscardAllSavedSessions}
          loadingTestId={loadingTestId}
        />
      ) : null}

      <div className="bg-white dark:bg-[#141822] border border-[#DFE3E8] dark:border-[#252B3B] rounded-2xl p-3.5 sm:p-5 shadow-xs">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <p className="flex items-center gap-1.5 text-[11px] font-black uppercase tracking-wider text-[#EA580C]">
              <Target className="w-3.5 h-3.5" aria-hidden="true" />
              {prefs.length ? 'Your Exam Home' : 'Choose Your Exam'}
            </p>
            <h2 className="mt-0.5 text-[19px] sm:text-[22px] font-extrabold leading-tight text-[#102A43] dark:text-[#F8FAFC]">
              {primary.label}
              <span className="font-semibold text-[#5B6570] dark:text-[#94A3B8] text-[13px] sm:text-[14px]">
                {' '}· {String(primary.sub || '').split('·')[0].trim()}
              </span>
            </h2>
          </div>
          {testCount ? (
            <span className="shrink-0 px-2 py-1 rounded-lg bg-slate-100 dark:bg-slate-800 text-[11px] font-extrabold text-[#102A43] dark:text-slate-200 tabular-nums">
              {testCount.toLocaleString('en-IN')} tests
            </span>
          ) : null}
        </div>

        <div className="mt-3 space-y-2">
          <div className="flex flex-wrap items-center gap-2">
            <div className="inline-flex rounded-full bg-slate-100 dark:bg-slate-800 p-1" role="tablist" aria-label="Choose board">
              {[{key:'railway',label:'Railway'},{key:'ssc',label:'SSC'}].map((b) => (
                <button key={b.key} type="button" role="tab" aria-selected={boardTab===b.key} onClick={() => setBoardTab(b.key)} className={`min-h-[34px] px-4 rounded-full text-[12px] font-extrabold cursor-pointer ${boardTab===b.key ? 'bg-[#102A43] text-white' : 'text-[#475569] dark:text-slate-300'}`}>{b.label}</button>
              ))}
            </div>
            <div className="ml-auto inline-flex rounded-full border border-[#DFE3E8] dark:border-[#252B3B] p-1" role="group" aria-label="Question language">
              <button type="button" onClick={() => onSelectLang?.('hi')} className={`min-h-[30px] px-3 rounded-full text-[11px] font-extrabold cursor-pointer ${selectedLang!=='en' ? 'bg-[#EA580C] text-white' : 'text-[#475569] dark:text-slate-300'}`}>हिन्दी</button>
              <button type="button" onClick={() => onSelectLang?.('en')} className={`min-h-[30px] px-3 rounded-full text-[11px] font-extrabold cursor-pointer ${selectedLang==='en' ? 'bg-[#EA580C] text-white' : 'text-[#475569] dark:text-slate-300'}`}>English</button>
            </div>
          </div>
          {renderChipRow(boardTab === 'ssc' ? 'SSC' : 'Railway (RRB)', boardTab === 'ssc' ? 'SSC' : 'Railway')}
          <p className="text-[11px] font-semibold text-[#64748B] dark:text-slate-400">Start here: one free full mock and the latest PYQs for your exam. No login needed for the free mock.</p>
        </div>

        <div className="mt-3.5">
          {freeTest ? (
            <FirstFreeTestSection
              prefId={primary.id}
              tests={EXAM_HOME_SEED_TESTS}
              savedSessions={savedSessions}
              attemptSummaries={attemptSummaries}
              loadingTestId={loadingTestId}
              onStartMock={onStartMock}
              pyqAction={pyqButton}
            />
          ) : hasSaved ? (
            <div className="flex flex-wrap gap-2">{pyqButton}</div>
          ) : (
            <div className="rounded-2xl border border-[#DFE3E8] dark:border-[#252B3B] bg-[#F8FAFC] dark:bg-[#0B0E14] p-3.5 sm:p-4">
              <p className="text-[13.5px] font-bold text-[#102A43] dark:text-[#F8FAFC]">
                {primary.label} mocks, PYQ papers and answer-key tools are ready.
              </p>
              <div className="mt-3 flex flex-wrap gap-2">
                {mockKey ? (
                  <button
                    type="button"
                    onClick={() => open('mock-tests', `?exam=${mockKey}`)}
                    className="flex-1 min-w-[150px] min-h-[44px] px-4 rounded-xl bg-[#EA580C] hover:bg-[#C24E0A] text-white text-[13.5px] font-extrabold inline-flex items-center justify-center gap-1.5 cursor-pointer transition-colors"
                  >
                    <Play className="w-4 h-4 fill-current" aria-hidden="true" />
                    Open {primary.label} Mocks
                  </button>
                ) : null}
                {pyqButton}
                {!mockKey && primary.checker ? (
                  <button
                    type="button"
                    onClick={() => open(primary.checker)}
                    className="flex-1 min-w-[150px] min-h-[44px] px-4 rounded-xl bg-[#EA580C] hover:bg-[#C24E0A] text-white text-[13.5px] font-extrabold inline-flex items-center justify-center gap-1.5 cursor-pointer transition-colors"
                  >
                    <FileCheck2 className="w-4 h-4" aria-hidden="true" />
                    Open Answer Key Checker
                  </button>
                ) : null}
              </div>
            </div>
          )}
        </div>

        {quickTiles.length ? (
          <div className="mt-3 grid gap-2" style={{ gridTemplateColumns: `repeat(${quickTiles.length}, minmax(0, 1fr))` }}>
            {quickTiles.map((tile) => {
              const Icon = tile.icon;
              return (
                <button
                  key={tile.label}
                  type="button"
                  onClick={tile.onClick}
                  className="min-h-[52px] px-1 py-2 rounded-xl border border-[#DFE3E8] dark:border-[#252B3B] bg-white dark:bg-[#141822] hover:border-[#EA580C]/60 flex flex-col items-center justify-center gap-1 cursor-pointer transition-colors"
                >
                  <Icon className="w-[18px] h-[18px] text-[#EA580C]" aria-hidden="true" />
                  <span className="text-[10.5px] sm:text-[11.5px] font-bold leading-tight text-center text-[#102A43] dark:text-[#E2E8F0]">
                    {tile.label}
                  </span>
                </button>
              );
            })}
          </div>
        ) : null}
      </div>
    </section>
  );
}
