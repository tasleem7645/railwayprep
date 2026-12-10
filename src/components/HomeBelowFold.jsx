import React, { lazy, Suspense } from 'react';
import { PauseCircle, Play } from 'lucide-react';
import LiveMegaBanner from './LiveMegaBanner';
import AdBanner from './AdBanner';
import HomeShowcaseSections from './HomeShowcaseSections';
import { lazyWithRetry } from '../utils/chunkRecovery';

// Bottom-most home sections: split out of the below-fold chunk, each in its
// own boundary so neither blocks the showcase content above it.
const DailyQuizCard = lazyWithRetry(() => import('./DailyQuizCard'), lazy);
const HomeFaqSection = lazyWithRetry(() => import('./HomeFaqSection'), lazy);
import { HOME_CATALOG_COUNTS } from '../data/featuredHomeTests';
import { mapTrackKeyToNestedState } from '../utils/testSeriesHierarchy';

export default function HomeBelowFold({
  selectedGoal,
  studyStreak,
  attemptSummaries,
  railwayTests,
  savedSession,
  loadingTestId,
  isPaidPro,
  onStartMock,
  onResumeTest,
  onDiscardSavedSession,
  onViewAttemptResult,
  onOpenPassPro,
  onOpenPdfModal,
  onOpenMistakes,
  onOpenMegaResult,
  onSetNotesHubMode,
  onSetActiveTab,
  onSetNestedSelection,
  getTestAccess,
  isGuestDemoTest,
}) {
  return (
    <>
      {savedSession && (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-4">
          <div className="p-4 rounded-lg bg-white border border-[#DFE3E8] shadow-[0_1px_2px_rgba(16,42,67,0.06)] flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-3.5 text-center sm:text-left">
              <div className="w-10 h-10 rounded-md bg-[#FFF3EC] text-[#F06414] flex items-center justify-center shrink-0">
                <PauseCircle className="w-5 h-5" />
              </div>
              <div>
                <div className="flex items-center gap-2 justify-center sm:justify-start">
                  <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-[#FFF3EC] text-[#102A43] border border-[#DFE3E8] uppercase tracking-wider">
                    Incomplete Test / प्रगति सुरक्षित
                  </span>
                  <span className="text-xs text-[#68707A] hidden sm:inline">
                    Q.{savedSession.currentIndex + 1} • हल किए: {Object.keys(savedSession.answers || {}).length} प्रश्न
                  </span>
                </div>
                <h4 className="text-sm font-semibold text-[#102A43] mt-0.5">
                  {railwayTests.find((t) => t.id === savedSession.testId)?.title || 'Railway Mock Test'}
                </h4>
              </div>
            </div>

            <div className="flex items-center gap-2.5 w-full sm:w-auto justify-end">
              <button
                onClick={onDiscardSavedSession}
                className="px-3.5 py-2 rounded-md bg-white hover:bg-[#E8ECF0] text-[#3D4A57] text-xs font-semibold border border-[#DFE3E8] transition-all cursor-pointer"
              >
                रद्द करें (Discard)
              </button>
              <button
                onClick={() => onResumeTest(savedSession.testId)}
                className="px-5 py-2 rounded-md bg-[#F06414] hover:bg-[#D9570E] text-white text-xs font-semibold  transition-all flex items-center gap-2 cursor-pointer"
              >
                <Play className="w-4 h-4 fill-current" />
                <span>Resume Test (रीज़्यूम करें)</span>
              </button>
            </div>
          </div>
        </div>
      )}

      <LiveMegaBanner
        railwayTests={railwayTests}
        onStartLiveMega={(payload) => onStartMock(payload)}
        onOpenMegaResult={onOpenMegaResult}
        loadingTestId={loadingTestId}
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <AdBanner
          slot="header"
          onOpenPassPro={() => onOpenPassPro()}
          onOpenPdfModal={onOpenPdfModal}
          hideAds={isPaidPro}
        />
      </div>

      <HomeShowcaseSections
        railwayTests={railwayTests}
        catalogCounts={HOME_CATALOG_COUNTS}
        selectedGoal={selectedGoal}
        onSelectExamTrack={(yearKey) => {
          const nextSel = mapTrackKeyToNestedState(yearKey);
          onSetNestedSelection(nextSel);
          const sp = new URLSearchParams();
          if (nextSel.examKey) sp.set('exam', nextSel.examKey);
          if (nextSel.yearKey) sp.set('year', nextSel.yearKey);
          if (nextSel.cbtKey) sp.set('cbt', nextSel.cbtKey);
          if (nextSel.modeKey) sp.set('mode', nextSel.modeKey);
          onSetActiveTab('mock-tests', sp.toString() ? `?${sp.toString()}` : '');
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
        onOpenTab={(tab, hubHint) => {
          if (tab === 'mock-tests') {
            onSetNestedSelection(mapTrackKeyToNestedState(null));
          }
          if (tab === 'super-coaching') {
            onSetNotesHubMode(hubHint || 'maths');
          }
          onSetActiveTab(tab, '');
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
        onStartMock={onStartMock}
        onResumeTest={onResumeTest}
        onDiscardSavedSession={onDiscardSavedSession}
        onViewAttemptResult={onViewAttemptResult}
        onOpenPassPro={() => onOpenPassPro()}
        onOpenPdfModal={onOpenPdfModal}
        onOpenMistakes={onOpenMistakes}
        getTestAccess={getTestAccess}
        isGuestDemoTest={isGuestDemoTest}
        savedSession={savedSession}
        attemptSummaries={attemptSummaries}
        loadingTestId={loadingTestId}
      />

      <Suspense
        fallback={
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-8 sm:pb-10" aria-hidden="true">
            <div className="min-h-[280px] rounded-lg rp-shimmer" />
          </div>
        }
      >
        <DailyQuizCard onStartMock={() => onSetActiveTab('daily-quiz')} studyStreak={studyStreak} />
      </Suspense>

      <Suspense
        fallback={
          <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8" aria-hidden="true">
            <div className="min-h-[420px] rounded-lg rp-shimmer" />
          </div>
        }
      >
        <HomeFaqSection
          onOpenRoute={(routeKey) => {
            onSetActiveTab(routeKey);
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
        />
      </Suspense>
    </>
  );
}
