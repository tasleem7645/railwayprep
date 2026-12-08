import React from 'react';
import { Play } from 'lucide-react';
import HeroSection from './HeroSection';
import LiveNoticeTicker from './LiveNoticeTicker';
import StudentRetentionHub from './StudentRetentionHub';
import LiveMegaBanner from './LiveMegaBanner';
import AdBanner from './AdBanner';
import HomeShowcaseSections from './HomeShowcaseSections';
import DailyQuizCard from './DailyQuizCard';
import HomeFaqSection from './HomeFaqSection';
import { HOME_CATALOG_COUNTS } from '../data/featuredHomeTests';
import { mapTrackKeyToNestedState } from '../utils/testSeriesHierarchy';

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
  getTestAccess,
  isGuestDemoTest,
}) {
  return (
    <>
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

      {/* Ongoing / Incomplete Test Resume Banner */}
      {savedSession && (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-6">
          <div className="p-4 sm:p-5 rounded-2xl bg-gradient-to-r from-amber-950/70 via-slate-900 to-amber-950/50 border border-amber-500/40 shadow-xl flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-3.5 text-center sm:text-left">
              <div className="w-11 h-11 rounded-xl bg-amber-500/20 text-amber-400 flex items-center justify-center shrink-0 text-xl font-black animate-pulse">
                ⏸
              </div>
              <div>
                <div className="flex items-center gap-2 justify-center sm:justify-start">
                  <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-amber-500/20 text-amber-300 border border-amber-500/30 uppercase tracking-wider">
                    Incomplete Test / प्रगति सुरक्षित
                  </span>
                  <span className="text-xs text-slate-400 hidden sm:inline">
                    Q.{savedSession.currentIndex + 1} • हल किए: {Object.keys(savedSession.answers || {}).length} प्रश्न
                  </span>
                </div>
                <h4 className="text-sm sm:text-base font-bold text-white mt-0.5">
                  {railwayTests.find((t) => t.id === savedSession.testId)?.title || 'Railway Mock Test'}
                </h4>
              </div>
            </div>

            <div className="flex items-center gap-2.5 w-full sm:w-auto justify-end">
              <button
                onClick={onDiscardSavedSession}
                className="px-3.5 py-2 rounded-xl bg-slate-800/80 hover:bg-slate-700 text-slate-300 text-xs font-semibold border border-slate-700 transition-all cursor-pointer"
              >
                रद्द करें (Discard)
              </button>
              <button
                onClick={() => onResumeTest(savedSession.testId)}
                className="px-5 py-2 rounded-xl bg-gradient-to-r from-teal-400 to-emerald-400 hover:from-teal-300 hover:to-emerald-300 text-slate-950 text-xs font-black shadow-lg shadow-teal-950 transition-all flex items-center gap-2 cursor-pointer"
              >
                <Play className="w-4 h-4 fill-slate-950" />
                <span>Resume Test (रीज़्यूम करें)</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* All-India Weekend Live Mega Mock + Countdown & AIR Ranklist */}
      <LiveMegaBanner
        railwayTests={railwayTests}
        onStartLiveMega={(payload) => onStartMock(payload)}
        onOpenMegaResult={onOpenMegaResult}
        loadingTestId={loadingTestId}
      />

      {/* High-Converting Ad & Study Material Banner */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <AdBanner
          slot="header"
          onOpenPassPro={() => onOpenPassPro()}
          onOpenPdfModal={onOpenPdfModal}
          hideAds={isPaidPro}
        />
      </div>

      {/* Compact Home Sections (Illustrated Carousel, Quick Dock, Free Shift-1 Demos, Visual Walkthrough) */}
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

      {/* Daily Quiz Streak Section */}
      <DailyQuizCard onStartMock={() => onSetActiveTab('daily-quiz')} studyStreak={studyStreak} />

      {/* Aspirant FAQ & Exam Preparation Guide */}
      <HomeFaqSection
        onOpenRoute={(routeKey) => {
          onSetActiveTab(routeKey);
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
      />
    </>
  );
}
