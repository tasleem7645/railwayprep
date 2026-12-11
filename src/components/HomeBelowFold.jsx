import React, { lazy, Suspense } from 'react';
import LiveMegaBanner from './LiveMegaBanner';
import LiveTestHomeCard from './LiveTestHomeCard';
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
  savedSessions = [],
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
      <LiveTestHomeCard
        railwayTests={railwayTests}
        onStartMock={onStartMock}
        onOpenLiveTests={() => onSetActiveTab('live-tests', '')}
        loadingTestId={loadingTestId}
      />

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
        savedSessions={savedSessions}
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
        <DailyQuizCard onStartMock={() => onSetActiveTab('daily-quiz')} onOpenCurrentAffairs={() => { onSetActiveTab('current-affairs'); window.scrollTo({ top: 0, behavior: 'smooth' }); }} studyStreak={studyStreak} />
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
