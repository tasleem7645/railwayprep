import React, { useMemo } from 'react';
import { ArrowRight, Play } from 'lucide-react';
import { buildAnnotatedCatalog, EXAM_CATALOG_DEFS } from '../utils/testSeriesHierarchy';
import { prefIdToMockExamKey } from '../utils/examPreferences';
import { TEST_COUNT_LABEL } from '../constants';

/**
 * First-test funnel (21 Dec 2026): data showed students reach the Mock
 * Tests page but never start a test — the first Start button sat ~2.5
 * phone screens below exam/stage/year/format filter rows. This section
 * puts ONE free test for the student's own target exam at the very top,
 * so the first test is a single tap. Design: Google Stitch project
 * "RailwayPrep First Free Test Funnel". Shown only until the student has
 * attempted a test; after that Continue/Resume sections take over.
 */
export default function FirstFreeTestSection({
  railwayTests = [],
  examPreferences = [],
  attemptSummaries = {},
  getTestAccess,
  loadingTestId = null,
  onStartMock,
  onBrowseAll,
}) {
  const pick = useMemo(() => {
    if (!railwayTests.length) return null;
    if (Object.keys(attemptSummaries || {}).length > 0) return null;
    const prefKeys = (examPreferences || [])
      .map((id) => prefIdToMockExamKey(id))
      .filter(Boolean);
    const catalog = buildAnnotatedCatalog(railwayTests);
    const isOpen = (t) => (getTestAccess ? getTestAccess(t) === 'open' : true);
    const isFullPaper = (item) =>
      item.meta?.modeKey === 'full' || /full paper/i.test(item.test?.title || '');
    const candidates = catalog.filter((i) => isOpen(i.test));
    const byPreference = (items) => {
      for (const key of prefKeys) {
        const hit = items.find((i) => i.meta?.examKey === key);
        if (hit) return hit;
      }
      return null;
    };
    const chosen =
      byPreference(candidates.filter(isFullPaper)) ||
      candidates.find(isFullPaper) ||
      byPreference(candidates) ||
      candidates[0] ||
      null;
    if (!chosen) return null;
    const examDef = EXAM_CATALOG_DEFS.find((e) => e.key === chosen.meta?.examKey);
    return { test: chosen.test, examTitle: examDef?.shortTitle || chosen.test.exam || '' };
  }, [railwayTests, examPreferences, attemptSummaries, getTestAccess]);

  if (!pick) return null;
  const { test, examTitle } = pick;
  const loading = loadingTestId === test.id;

  return (
    <section
      aria-label="Start your first free test"
      className="rounded-2xl border border-[#DFE3E8] dark:border-[#252B3B] bg-white dark:bg-[#141822] shadow-xs p-4 sm:p-5"
    >
      <h2 className="font-display text-[20px] sm:text-[23px] font-extrabold text-[#102A43] dark:text-[#F8FAFC] leading-tight">
        Start your first free test
      </h2>
      <p className="text-[13px] sm:text-sm text-[#475569] dark:text-[#94A3B8] mt-1">
        Picked for your {examTitle} preparation. No payment needed.
      </p>

      <div className="mt-3.5 rounded-xl border border-[#DFE3E8] dark:border-[#252B3B] bg-[#FAF9F6] dark:bg-[#0B0E14]/60 p-3.5 sm:p-4">
        <span className="inline-flex items-center px-2 py-0.5 rounded-full bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-200 dark:border-emerald-800/60 text-emerald-700 dark:text-emerald-300 text-[10.5px] font-extrabold uppercase tracking-wide">
          Free
        </span>
        <p className="mt-2 text-[15px] sm:text-base font-bold leading-snug text-[#102A43] dark:text-[#F8FAFC]">
          {test.title}
        </p>
        <p className="mt-1 text-[12.5px] text-[#475569] dark:text-[#94A3B8] tabular-nums">
          {test.totalQuestions} Questions · {test.durationMinutes} Minutes · Hindi/English
        </p>
        <button
          type="button"
          onClick={() => onStartMock?.(test)}
          disabled={Boolean(loadingTestId)}
          className="mt-3.5 w-full min-h-[48px] rounded-xl bg-[#EA580C] hover:bg-[#C24E0A] disabled:opacity-60 text-white text-[15px] font-extrabold inline-flex items-center justify-center gap-2 cursor-pointer transition-colors"
        >
          <Play className="w-4 h-4 fill-current shrink-0" />
          {loading ? 'Loading your test…' : 'Start Free Test'}
          {!loading && <ArrowRight className="w-4 h-4 shrink-0" />}
        </button>
      </div>

      <p className="mt-3 text-[12.5px] text-[#475569] dark:text-[#94A3B8]">
        Shift 1 is free for everyone. Shifts 2 and 3 unlock free after login.
      </p>
      {onBrowseAll && (
        <button
          type="button"
          onClick={onBrowseAll}
          className="mt-1.5 text-[13px] font-bold text-[#EA580C] hover:text-[#C24E0A] inline-flex items-center gap-1 cursor-pointer"
        >
          Browse all {TEST_COUNT_LABEL} mock tests
          <ArrowRight className="w-3.5 h-3.5" />
        </button>
      )}
    </section>
  );
}
