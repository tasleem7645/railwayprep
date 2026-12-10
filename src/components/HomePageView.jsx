import React, { Suspense, lazy } from 'react';
import HeroSection from './HeroSection';
import LiveNoticeTicker from './LiveNoticeTicker';
import StudentRetentionHub from './StudentRetentionHub';
import { lazyWithRetry } from '../utils/chunkRecovery';

const HomeBelowFold = lazyWithRetry(() => import('./HomeBelowFold'), lazy);

export default function HomePageView({
  selectedGoal,
  onSelectGoal,
  studyStreak,
  attemptSummaries,
  railwayTests,
  savedSession,
  loadingTestId,
  selectedLang,
  publicStats,
  isPaidPro,
  onStartMock,
  onResumeTest,
  onDiscardSavedSession,
  onViewAttemptResult,
  onOpenPassPro,
  onOpenPdfModal,
  onOpenMistakes,
  onOpenMegaResult,
  onOpenSearch,
  onSetNotesHubMode,
  onSetActiveTab,
  onSetNestedSelection,
  onOpenExam,
  getTestAccess,
  isGuestDemoTest,
}) {
  return (
    <div className="bg-white text-[#1C2733]">
      <HeroSection
        onStartMock={() => onStartMock(railwayTests[0])}
        onExploreNotes={() => {
          onSetNotesHubMode('maths');
          onSetActiveTab('super-coaching');
        }}
        onOpenPassPro={(tab, pk) => onOpenPassPro(tab, pk)}
        onOpenAnswerKey={() => onSetActiveTab('tools/rrb-answer-key-calculator')}
        onOpenParamedicalKey={() => onSetActiveTab('tools/rrb-paramedical-answer-key-calculator')}
        onOpenTab={(tab) => onSetActiveTab(tab)}
        onOpenExam={onOpenExam}
        onOpenSearch={onOpenSearch}
        selectedLang={selectedLang}
        publicStats={publicStats}
      />

      {/* Real-Time 21-RRB Official Notices Ticker & On-Demand Modal */}
      <LiveNoticeTicker onOpenRoute={(routeKey) => onSetActiveTab(routeKey)} />

      {/* Daily Study Habit, Mistakes Due & Last Score Retention Bar */}
      <StudentRetentionHub
        selectedGoal={selectedGoal}
        onSelectGoal={onSelectGoal}
        studyStreak={studyStreak}
        attemptSummaries={attemptSummaries}
        railwayTests={railwayTests}
        onOpenDailyQuiz={() => onSetActiveTab('daily-quiz')}
        onOpenMistakes={onOpenMistakes}
        onOpenPyqBank={() => onSetActiveTab('pyq-explorer')}
        onOpenTestCatalog={() => onSetActiveTab('mock-tests')}
        onViewAttemptResult={onViewAttemptResult}
      />

      <Suspense fallback={<div className="min-h-[115vh]" aria-hidden="true" />}>
        <HomeBelowFold
          selectedGoal={selectedGoal}
          studyStreak={studyStreak}
          attemptSummaries={attemptSummaries}
          railwayTests={railwayTests}
          savedSession={savedSession}
          loadingTestId={loadingTestId}
          isPaidPro={isPaidPro}
          onStartMock={onStartMock}
          onResumeTest={onResumeTest}
          onDiscardSavedSession={onDiscardSavedSession}
          onViewAttemptResult={onViewAttemptResult}
          onOpenPassPro={onOpenPassPro}
          onOpenPdfModal={onOpenPdfModal}
          onOpenMistakes={onOpenMistakes}
          onOpenMegaResult={onOpenMegaResult}
          onSetNotesHubMode={onSetNotesHubMode}
          onSetActiveTab={onSetActiveTab}
          onSetNestedSelection={onSetNestedSelection}
          getTestAccess={getTestAccess}
          isGuestDemoTest={isGuestDemoTest}
        />
      </Suspense>
    </div>
  );
}
