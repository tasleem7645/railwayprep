import React, { Suspense, lazy } from 'react';
import HeroSection from './HeroSection';
import LiveNoticeTicker from './LiveNoticeTicker';
import StudentRetentionHub from './StudentRetentionHub';
import ContinueTestsSection from './ContinueTestsSection';
import ContinueReadingCard from './ContinueReadingCard';
import QuickSelector from './navigation/QuickSelector';
import PassProValueSection from './PriceComparisonSection';
import LiveTestHomeCard from './LiveTestHomeCard';
import HomeDesignASections from './HomeDesignASections';
import { lazyWithRetry } from '../utils/chunkRecovery';

const HomeBelowFold = lazyWithRetry(() => import('./HomeBelowFold'), lazy);

export default function HomePageView({
  selectedGoal,
  onSelectGoal,
  studyStreak,
  attemptSummaries,
  railwayTests,
  savedSession,
  savedSessions = [],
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
  onNavigate,
  getTestAccess,
  isGuestDemoTest,
}) {
  return (
    <div className="bg-white text-[#1C2733]">
      {savedSessions.length > 0 && (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-4">
          <ContinueTestsSection
            savedSessions={savedSessions}
            railwayTests={railwayTests}
            loadingTestId={loadingTestId}
            onResumeTest={onResumeTest}
            onDiscardSavedSession={onDiscardSavedSession}
          />
        </div>
      )}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-4">
        <ContinueReadingCard
          lang={selectedLang === 'en' ? 'en' : 'hi'}
          onContinue={(entry) => {
            try { sessionStorage.setItem('rp_resume_reading_open', '1'); } catch {}
            onSetNotesHubMode(entry.hub === 'maths' ? 'maths' : 'ncert');
            onSetActiveTab('super-coaching');
          }}
        />
      </div>
      {onNavigate && (
        <QuickSelector onNavigate={onNavigate} selectedGoal={selectedGoal} onSelectExamGoal={onSelectGoal} />
      )}
      <HeroSection
        onStartMock={() => onStartMock(railwayTests[0])}
        onExploreNotes={() => {
          onSetNotesHubMode('home');
          onSetActiveTab('super-coaching');
        }}
        selectedGoal={selectedGoal}
        onSelectGoal={onSelectGoal}
        onNavigate={onNavigate}
        onOpenPassPro={(tab, pk) => onOpenPassPro(tab, pk)}
        onOpenAnswerKey={() => onSetActiveTab('tools/rrb-answer-key-calculator')}
        onOpenParamedicalKey={() => onSetActiveTab('tools/rrb-paramedical-answer-key-calculator')}
        onOpenTab={(tab) => onSetActiveTab(tab)}
        onOpenExam={onOpenExam}
        onOpenSearch={onOpenSearch}
        selectedLang={selectedLang}
        publicStats={publicStats}
      />

      <div className="bg-[#F5F8FC] pb-2">
        <LiveTestHomeCard
          railwayTests={railwayTests}
          onStartMock={onStartMock}
          onOpenLiveTests={() => onSetActiveTab('live-tests', '')}
          loadingTestId={loadingTestId}
        />
      </div>

      <HomeDesignASections
        onOpenTab={(tab) => { onSetActiveTab(tab, ''); window.scrollTo({ top: 0, behavior: 'smooth' }); }}
        onStartMock={onStartMock}
        onOpenPassPro={onOpenPassPro}
        onOpenMistakes={onOpenMistakes}
        onExploreNotes={() => { onSetNotesHubMode('home'); onSetActiveTab('super-coaching'); }}
        getTestAccess={getTestAccess}
        loadingTestId={loadingTestId}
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

      {/* Pass Pro value: Free plan vs Pass Pro */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
        <PassProValueSection
          placement="home"
          onGetPassPro={() => onOpenPassPro('paid', 'pass_pro_annual')}
          onStartFreeMock={() => onStartMock(railwayTests[0])}
          onViewPricing={() => {
            onSetActiveTab('pricing');
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
        />
      </div>

      <Suspense fallback={<div className="min-h-[115vh]" aria-hidden="true" />}>
        <HomeBelowFold
          selectedGoal={selectedGoal}
          studyStreak={studyStreak}
          attemptSummaries={attemptSummaries}
          railwayTests={railwayTests}
          savedSession={savedSession}
          savedSessions={savedSessions}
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
