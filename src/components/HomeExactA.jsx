import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowRight,
  Award,
  BarChart3,
  BookOpen,
  Check,
  CheckCircle2,
  ClipboardList,
  Clock,
  FileText,
  Flame,
  Newspaper,
  Play,
  Sparkles,
  Zap,
} from 'lucide-react';
import { FEATURED_HOME_TESTS, HOME_EXAM_TEST_COUNTS } from '../data/featuredHomeTests';
import { NAV_EXAMS, examFromGoal } from './navigation/navData';
import { useLiveCatalog } from './useLiveCatalog';
import {
  createLiveTestPayload,
  formatCountdown,
  getLiveTestSchedule,
} from '../utils/liveTestSchedule';
import { useLiveRegistration } from './useLiveRegistration';
import StreakCard from './StreakCard';
import ContinueReadingCard from './ContinueReadingCard';
import RankChangeBanner from './answerKey/RankChangeBanner';
import PassProBanner from './PassProBanner';
import HomeBannerPro from './HomeBannerPro';
import { examById, loadExamPreferences } from '../utils/examPreferences';

// Homepage rebuilt to match the approved Stitch Option A picture exactly:
// hero + performance snapshot, exam cards, live card, four feature cards,
// popular tests + continue learning, Pass Pro banner. Nothing else.
// Honest data only: snapshot/continue show the student's real local data;
// guests see the same panel clearly labelled "Sample preview".

const ORANGE = 'bg-[#C24E0A] hover:bg-[#A84308]';
const EXAM_CARDS = [
  { id: 'ntpc', title: 'RRB NTPC' },
  { id: 'alp', title: 'RRB ALP' },
  { id: 'groupd', title: 'Group D' },
  { id: 'rpf', title: 'RPF SI/Const.' },
  { id: 'technician', title: 'Technician' },
  { id: 'je', title: 'RRB JE' },
];

function TrainArt({ className = '' }) {
  return (
    <svg viewBox="0 0 220 90" className={className} aria-hidden="true" fill="none">
      <rect x="18" y="18" width="184" height="46" rx="23" fill="#fff" stroke="#102A43" strokeWidth="3" />
      <rect x="42" y="30" width="34" height="18" rx="4" fill="#DCEBFA" stroke="#102A43" strokeWidth="2.5" />
      <rect x="86" y="30" width="34" height="18" rx="4" fill="#DCEBFA" stroke="#102A43" strokeWidth="2.5" />
      <rect x="130" y="30" width="34" height="18" rx="4" fill="#DCEBFA" stroke="#102A43" strokeWidth="2.5" />
      <path d="M18 56h184" stroke="#C24E0A" strokeWidth="4" />
      <circle cx="58" cy="72" r="7" fill="#fff" stroke="#102A43" strokeWidth="3" />
      <circle cx="162" cy="72" r="7" fill="#fff" stroke="#102A43" strokeWidth="3" />
      <path d="M8 82h204" stroke="#B9C9DA" strokeWidth="3" strokeLinecap="round" />
    </svg>
  );
}

function SnapshotCard({ attemptSummaries, studyStreak, slot, nowMs, onStartLive, onOpenLiveTests, loadingTestId }) {
  const attempts = useMemo(
    () => Object.values(attemptSummaries || {}).filter(Boolean).sort((a, b) => (b.timestamp || 0) - (a.timestamp || 0)),
    [attemptSummaries]
  );
  const real = attempts.length > 0;
  const last5 = real ? attempts.slice(0, 5).reverse() : null;
  const bars = real
    ? last5.map((a) => Math.max(8, Math.min(100, ((a.score || 0) / (a.totalMarks || 100)) * 100)))
    : [38, 48, 44, 58, 82];
  const latest = real ? attempts[0] : null;
  const prev = real && attempts[1] ? attempts[1] : null;
  const latestPct = real ? ((latest.score || 0) / (latest.totalMarks || 100)) * 100 : 78.4;
  const delta = prev ? latestPct - ((prev.score || 0) / (prev.totalMarks || 100)) * 100 : 6.2;
  const streak = real || studyStreak?.currentStreak ? studyStreak?.currentStreak || 0 : 12;
  const subjects = real
    ? [
        { label: 'Accuracy', value: Math.round(latest.accuracy || 0), color: '#1E7A46' },
        { label: 'Correct answers', value: Math.round(((latest.correctCount || 0) / Math.max(1, (latest.correctCount || 0) + (latest.wrongCount || 0))) * 100), color: '#102A43' },
        { label: 'Score', value: Math.round(latestPct), color: '#C24E0A' },
        { label: 'Target progress', value: Math.min(100, Math.round((latestPct / 80) * 100)), color: '#33506E' },
      ]
    : [
        { label: 'Mathematics', value: 82, color: '#1E7A46' },
        { label: 'General Intelligence', value: 86, color: '#102A43' },
        { label: 'General Science', value: 74, color: '#C24E0A' },
        { label: 'General Awareness', value: 68, color: '#33506E' },
      ];
  const liveMs = slot ? Math.max(0, (slot.state === 'upcoming' ? slot.startsAtMs : slot.endsAtMs) - nowMs) : 0;

  return (
    <div className="bg-white rounded-2xl border border-[#E3EAF2] shadow-[0_10px_34px_rgba(16,42,67,0.10)] p-5">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-[10.5px] font-bold tracking-[0.14em] text-[#68707A]">
            PERFORMANCE SNAPSHOT{!real && <span className="ml-2 px-1.5 py-0.5 rounded bg-[#FFF3EC] text-[#B34A08] tracking-normal normal-case">Sample preview</span>}
          </p>
          <h2 className="mt-1 text-[17px] font-bold text-[#102A43]">RRB NTPC CBT-1 Analytics</h2>
        </div>
        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#EAF1F8] text-[11.5px] font-semibold text-[#33506E]">
          <Flame className="w-3.5 h-3.5 text-[#C24E0A]" aria-hidden="true" /> {streak}-Day Streak
        </span>
      </div>

      <div className="mt-4 grid grid-cols-1 min-[480px]:grid-cols-[1fr_1.25fr] gap-5">
        <div className="rounded-xl bg-[#EEF4FB] p-3.5">
          <p className="text-[10px] font-bold tracking-[0.12em] text-[#68707A]">SCORE TREND</p>
          <p className="mt-1 text-[26px] font-extrabold text-[#102A43] leading-none tabular-nums">
            {real ? Number(latest.score || 0).toFixed(1) : '78.4'}
            <span className={`ml-1.5 align-middle text-[12px] font-bold ${delta >= 0 ? 'text-[#1E7A46]' : 'text-[#B42318]'}`}>
              {delta >= 0 ? '+' : ''}{delta.toFixed(1)}%
            </span>
          </p>
          <p className="mt-1 text-[11px] text-[#68707A]">{real ? `Last ${bars.length} mock${bars.length > 1 ? 's' : ''}` : 'Last 5 CBT-1 Mocks'}</p>
          <div className="mt-3 flex items-end gap-2 h-16" aria-hidden="true">
            {bars.map((h, i) => (
              <div key={i} className="flex-1 flex flex-col items-center gap-1">
                <div
                  className={`w-full rounded-t-md ${i === bars.length - 1 ? 'bg-[#102A43]' : 'bg-[#B9D2EC]'}`}
                  style={{ height: `${Math.max(10, h * 0.55)}px` }}
                />
                <span className="text-[10px] text-[#68707A]">M{i + 1}</span>
              </div>
            ))}
          </div>
        </div>

        <div>
          <div className="flex items-center justify-between">
            <p className="text-[10px] font-bold tracking-[0.12em] text-[#68707A]">{real ? 'YOUR LAST MOCK' : 'SUBJECT ACCURACY'}</p>
            <p className="text-[11px] text-[#68707A]">Target: 80%</p>
          </div>
          <div className="mt-2.5 space-y-3">
            {subjects.map((s) => (
              <div key={s.label}>
                <div className="flex justify-between text-[12.5px]">
                  <span className="font-medium text-[#1C2733]">{s.label}</span>
                  <span className="font-bold text-[#102A43] tabular-nums">{s.value}%</span>
                </div>
                <div className="mt-1 h-[5px] rounded-full bg-[#E4E9EF] overflow-hidden">
                  <div className="h-full rounded-full" style={{ width: `${Math.min(100, s.value)}%`, background: s.color }} />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="mt-4 flex items-center gap-3 rounded-xl bg-[#EEF4FB] px-4 py-3">
        <div className="flex-1 min-w-0">
          <p className="flex items-center gap-2 text-[13px] font-bold text-[#102A43]">
            <span className="shrink-0 px-2 py-0.5 rounded-full bg-[#B42318] text-white text-[10px] font-extrabold tracking-wide whitespace-nowrap">● LIVE</span>
            <span>{slot ? `All India Live Mock — ${(slot.label || 'RRB').replace(' All-India Live Mock', '')}` : 'All India Live Mock'}</span>
          </p>
          <p className="mt-0.5 text-[12px] text-[#5B6570] tabular-nums">
            {slot
              ? `${slot.state === 'upcoming' ? 'Starts in' : slot.state === 'live' ? 'Ends in' : 'Closed'} ${slot.state !== 'closed' ? formatCountdown(liveMs) : ''} · ${slot.baseTest?.totalQuestions || 100} Qs · ${slot.baseTest?.durationMinutes || 90} Mins`
              : 'Today · 9 AM – 9 PM'}
          </p>
        </div>
        <button
          type="button"
          disabled={Boolean(loadingTestId)}
          onClick={() => (slot && slot.state === 'live' ? onStartLive?.() : onOpenLiveTests?.())}
          className={`shrink-0 min-h-[40px] px-4 rounded-lg ${ORANGE} text-white text-[13px] font-bold cursor-pointer touch-manipulation disabled:opacity-60`}
        >
          {slot?.state === 'upcoming' ? 'Register' : 'Start Now'}
        </button>
      </div>
    </div>
  );
}

export default function HomeExactA({
  selectedGoal,
  onSelectGoal,
  examPreferences: examPreferencesProp = null,
  studyStreak,
  attemptSummaries,
  railwayTests = [],
  savedSessions = [],
  loadingTestId,
  onStartMock,
  onResumeTest,
  onOpenPassPro,
  onOpenMistakes,
  onSetNotesHubMode,
  onSetActiveTab,
  onOpenExam,
  onNavigate,
  getTestAccess,
  user = null,
  onOpenAuth = null,
  onStreakClaimed = null,
}) {
  const [nowMs, setNowMs] = useState(() => Date.now());
  useEffect(() => {
    const t = setInterval(() => setNowMs(Date.now()), 1000);
    return () => clearInterval(t);
  }, []);
  const { tests: catalog, catalogReady, ref } = useLiveCatalog(railwayTests);
  const schedule = useMemo(
    () => (catalogReady ? getLiveTestSchedule(catalog, nowMs, 1) : null),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [catalog, catalogReady, Math.floor(nowMs / 60000)]
  );
  const slot = schedule?.today?.full
    ? schedule.today.state === 'closed'
      ? schedule.upcoming[0]?.full
      : schedule.today.full
    : null;
  const {
    registered,
    source: registrationSource,
    counts: liveCounts,
    busy: registrationBusy,
    toggle: toggleRegistration,
  } = useLiveRegistration(slot?.liveTestId, { dateKey: slot?.dateKey, label: slot?.label });

  const exam = examFromGoal(selectedGoal);
  const prefIds = (examPreferencesProp && examPreferencesProp.length ? examPreferencesProp : loadExamPreferences());
  const prefExams = prefIds.map(examById).filter(Boolean);
  const hasPrefs = prefExams.length > 0;
  const prefLabels = prefExams.map((e) => e.label);
  const prefHeadline = hasPrefs
    ? `Crack ${prefLabels.slice(0, 2).join(' & ')}${prefLabels.length > 2 ? ` + ${prefLabels.length - 2} More Exams` : ''} with Smart Practice`
    : 'Crack Your Railway Exam with Smart Practice';
  const openTab = (tab) => { onSetActiveTab?.(tab, ''); window.scrollTo({ top: 0, behavior: 'smooth' }); };
  const startLive = () => { if (slot) onStartMock?.(createLiveTestPayload(slot)); };
  const toggleRegister = () => {
    if (!slot) return;
    toggleRegistration();
  };

  const popular = useMemo(() => {
    const matchPref = (t) => prefExams.some((e) => {
      const text = `${t.exam || ''} ${t.title || ''}`.toUpperCase();
      if (e.id === 'rrb-alp') return text.includes('ALP');
      if (e.id.startsWith('rrb-ntpc')) return text.includes('NTPC');
      if (e.id === 'rrb-group-d') return text.includes('GROUP D');
      if (e.id === 'rrb-technician') return text.includes('TECHNICIAN');
      return false;
    });
    const ordered = hasPrefs
      ? [...FEATURED_HOME_TESTS.filter(matchPref), ...FEATURED_HOME_TESTS.filter((t) => !matchPref(t))]
      : FEATURED_HOME_TESTS;
    const free = ordered.filter((t) => t.isFreeDemo);
    const rest = ordered.filter((t) => !t.isFreeDemo);
    return [...free, ...rest].slice(0, 3);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [prefIds.join(',')]);

  const session = (savedSessions || []).find((s) => s?.testId && (s.kind || 'mock') === 'mock');
  const sessionAnswered = session ? Object.keys(session.answers || {}).length : 0;
  const sessionTotal = session?.testSnapshot?.totalQuestions
    || railwayTests.find((t) => t.id === session?.testId)?.totalQuestions || 0;
  const sessionPct = session && sessionTotal ? Math.min(100, Math.round((sessionAnswered / sessionTotal) * 100)) : 0;
  const sessionTitle = session?.testTitle || session?.testSnapshot?.title
    || railwayTests.find((t) => t.id === session?.testId)?.title || '';

  const features = [
    { icon: ClipboardList, title: 'Mock Tests', desc: '1,075+ CBT-1, CBT-2, Trades & Year-wise mocks matching official RRB difficulty.', bg: 'bg-[#EEF4FB] text-[#102A43]', onClick: () => openTab('mock-tests') },
    { icon: FileText, title: 'PYQ Bank', desc: '21,483+ shift-wise previous year questions with verified solutions.', bg: 'bg-[#E7F8EE] text-[#14532D]', onClick: () => openTab('pyq-explorer') },
    { icon: BookOpen, title: 'Smart Notes', desc: 'Crisp formula sheets, science capsules, and railway GK revision PDFs.', bg: 'bg-[#EEF4FB] text-[#102A43]', onClick: () => { onSetNotesHubMode?.('home'); onSetActiveTab?.('super-coaching'); } },
    { icon: BarChart3, title: 'Answer Key & Analysis', desc: 'Check Digialm response sheet score, shift rank, and expected cutoff.', bg: 'bg-[#FFF3EC] text-[#C24E0A]', onClick: () => openTab(exam.answerKey || 'tools/rrb-answer-key-calculator') },
  ];

  const continueCard = (
    <section aria-label="Continue learning" className={session ? 'bg-[#FFF7EF] rounded-2xl border-2 border-[#C24E0A] ring-2 ring-[#F3D9C8] shadow-[0_6px_22px_rgba(194,78,10,0.20)] p-5' : 'bg-white rounded-2xl border border-[#E3EAF2] shadow-[0_4px_18px_rgba(16,42,67,0.06)] p-5'}>
      <div className="flex items-center justify-between">
        <p className="text-[11px] font-bold tracking-[0.12em] text-[#33506E]">{session ? 'RESUME • LAST ATTEMPTED TEST' : 'CONTINUE LEARNING'}</p>
        {session && <span className="text-[13px] font-bold text-[#102A43] tabular-nums">{sessionPct}%</span>}
      </div>
      {session ? (
        <>
          <h3 className="mt-2 text-[16px] font-bold text-[#102A43] leading-snug line-clamp-1">{sessionTitle}</h3>
          <p className="mt-0.5 text-[12.5px] text-[#68707A] tabular-nums">{sessionAnswered} of {sessionTotal} questions completed</p>
          <div className="mt-3 h-2 rounded-full bg-[#E4E9EF] overflow-hidden" role="progressbar" aria-valuenow={sessionPct} aria-valuemin={0} aria-valuemax={100}>
            <div className="h-full rounded-full bg-[#C24E0A]" style={{ width: `${Math.max(3, sessionPct)}%` }} />
          </div>
          <button
            type="button"
            disabled={Boolean(loadingTestId)}
            onClick={() => onResumeTest?.(session.testId)}
            className={`mt-4 w-full min-h-[46px] rounded-lg ${ORANGE} text-white text-[15px] font-bold inline-flex items-center justify-center gap-2 cursor-pointer touch-manipulation disabled:opacity-60`}
          >
            Resume <Play className="w-4 h-4 fill-current" aria-hidden="true" />
          </button>
        </>
      ) : (
        <>
          <h3 className="mt-2 text-[16px] font-bold text-[#102A43] leading-snug">Start your first mock test</h3>
          <p className="mt-0.5 text-[12.5px] text-[#68707A]">Free, no login needed. Your progress will appear here.</p>
          <button
            type="button"
            onClick={() => openTab('mock-tests')}
            className={`mt-4 w-full min-h-[46px] rounded-lg ${ORANGE} text-white text-[15px] font-bold inline-flex items-center justify-center gap-2 cursor-pointer touch-manipulation`}
          >
            Start Practising <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </button>
        </>
      )}
    </section>
  );

  const dailyCards = (
    <div className="grid grid-cols-2 gap-3 sm:gap-4">
      <button type="button" onClick={() => openTab('daily-quiz')} className="text-left bg-white rounded-2xl border border-[#E3EAF2] shadow-[0_4px_18px_rgba(16,42,67,0.06)] p-4 sm:p-5 cursor-pointer touch-manipulation">
        <span className="inline-flex w-10 h-10 rounded-lg items-center justify-center bg-[#FDE8D7] text-[#B34A08]"><Zap className="w-5 h-5" aria-hidden="true" /></span>
        <span className="mt-2.5 block text-[15.5px] font-bold text-[#102A43]">Daily Quiz</span>
        <span className="mt-0.5 block text-[12.5px] text-[#68707A]">10 Qs · 5 Mins</span>
      </button>
      <button type="button" onClick={() => openTab('current-affairs')} className="text-left bg-white rounded-2xl border border-[#E3EAF2] shadow-[0_4px_18px_rgba(16,42,67,0.06)] p-4 sm:p-5 cursor-pointer touch-manipulation">
        <span className="inline-flex w-10 h-10 rounded-lg items-center justify-center bg-[#EEF4FB] text-[#102A43]"><Newspaper className="w-5 h-5" aria-hidden="true" /></span>
        <span className="mt-2.5 block text-[15.5px] font-bold text-[#102A43]">Current Affairs</span>
        <span className="mt-0.5 block text-[12.5px] text-[#68707A]">Daily current affairs brief</span>
      </button>
    </div>
  );

  const liveCountdown = slot ? Math.max(0, (slot.state === 'upcoming' ? slot.startsAtMs : slot.endsAtMs) - nowMs) : 0;

  return (
    <div className="bg-[#F6F8FC] text-[#1C2733]">
      <div className="max-w-[1240px] mx-auto px-4 sm:px-6 lg:px-8 pt-6 sm:pt-10 pb-10 sm:pb-14 flex flex-col gap-8 sm:gap-10">
        {session && (
          <section aria-label="Resume your last test" className="rounded-2xl border-2 border-[#C24E0A] ring-2 ring-[#F3D9C8] bg-[#FFF7EF] shadow-[0_6px_22px_rgba(194,78,10,0.20)] p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center gap-3">
            <div className="flex-1 min-w-0">
              <p className="text-[11px] font-black tracking-[0.12em] text-[#B34A08]">RESUME • LAST ATTEMPTED TEST</p>
              <h2 className="mt-1 text-[16px] sm:text-[18px] font-extrabold text-[#102A43] leading-snug line-clamp-2">{sessionTitle}</h2>
              <p className="text-[12.5px] text-[#5B6570] tabular-nums">{sessionAnswered} of {sessionTotal} questions completed • {sessionPct}%</p>
            </div>
            <button type="button" disabled={Boolean(loadingTestId)} onClick={() => onResumeTest?.(session.testId)} className={`min-h-[48px] px-6 rounded-lg ${ORANGE} text-white text-[15px] font-bold inline-flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60 shrink-0`}>
              Resume Test <Play className="w-4 h-4 fill-current" aria-hidden="true" />
            </button>
          </section>
        )}
        {/* Continue Reading: exact chapter/topic where the student left
            off (real reading progress only; hidden when none). */}
        <div className="empty:hidden">
          <ContinueReadingCard
            onContinue={() => {
              try { sessionStorage.setItem('rp_resume_reading_open', '1'); } catch {}
              onSetNotesHubMode?.('home');
              openTab('super-coaching');
            }}
          />
        </div>
        <section aria-label="Your study shortcuts" className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          {(() => {
            let last = null; let bookmarks = 0;
            try { last = JSON.parse(localStorage.getItem('railwayprep_last_section_v1') || 'null'); } catch {}
            try { bookmarks = Object.keys(JSON.parse(localStorage.getItem('railwayprep_bookmarks_v1') || '{}')).length; } catch {}
            const historyCount = Object.keys(attemptSummaries || {}).length;
            if (!session && !last?.tab && !historyCount && !bookmarks) return null;
            const tiles = [
              { title: 'Last Section', desc: last?.tab ? `Continue: ${String(last.tab).replace(/[-/]/g, ' ')}` : 'Your last visited section will appear here', badge: last?.tab ? 'RESUME' : null, onClick: () => last?.tab && onSetActiveTab?.(last.tab, last.search || '') },
              { title: 'Test History', desc: historyCount ? `${historyCount} completed ${historyCount === 1 ? 'test' : 'tests'} • scores & re-attempt` : 'Your completed tests will appear here', badge: historyCount ? String(historyCount) : null, onClick: () => openTab('mock-tests') },
              { title: 'Weak Topic Mock', desc: 'Direct mock built from your weak topics', badge: 'FREE', onClick: () => openTab('ai-personal-mock') },
              { title: 'Bookmarked Questions', desc: bookmarks ? `${bookmarks} saved for revision • practice in PYQs` : 'Bookmark questions inside any test', badge: bookmarks ? String(bookmarks) : null, onClick: () => openTab('pyq-explorer') },
            ];
            return tiles.map((t) => (
              <button key={t.title} type="button" onClick={t.onClick} className="text-left rounded-2xl bg-white border border-[#E3EAF2] shadow-[0_2px_10px_rgba(16,42,67,0.05)] p-4 cursor-pointer touch-manipulation min-w-0">
                <span className="flex items-center gap-1.5">
                  <span className="text-[14px] font-extrabold text-[#102A43] leading-snug">{t.title}</span>
                  {t.badge && <span className="shrink-0 rounded-full bg-[#FFF3EC] text-[#B34A08] text-[9px] font-black uppercase px-1.5 py-0.5">{t.badge}</span>}
                </span>
                <span className="mt-1 block text-[12px] leading-snug text-[#5B6570]">{t.desc}</span>
              </button>
            ));
          })()}
        </section>
        {/* Hero + snapshot */}
        <section className="grid grid-cols-1 lg:grid-cols-[1fr_1.08fr] gap-8 lg:gap-12 items-start">
          <div className="lg:pt-2">
            <span className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-white border border-[#E3EAF2] shadow-sm text-[12px] font-semibold text-[#33506E]">
              <span className="w-2 h-2 rounded-full bg-[#C24E0A]" aria-hidden="true" />
              {hasPrefs ? `Your Exams: ${prefLabels.join(' \u00b7 ')}` : 'Our Goal: Your RRB Selection'}
            </span>
            <h1 className="mt-4 text-[34px] sm:text-[42px] lg:text-[44px] font-extrabold text-[#102A43] leading-[1.14] tracking-tight">
              {prefHeadline}
            </h1>
            <p className="mt-3.5 text-[15px] sm:text-[16px] text-[#4A5A6A] leading-relaxed max-w-[520px]">
              Attempt free Hindi &amp; English mock tests built on the latest CBT pattern, complete with instant solutions and All-India rank analysis.
            </p>
            <div className="mt-6 flex flex-col sm:flex-row sm:flex-wrap gap-2.5 sm:gap-3">
              <button
                type="button"
                onClick={() => {
                  if (onNavigate) {
                    onNavigate(exam.testSearch
                      ? { tab: 'mock-tests', search: exam.testSearch, examId: exam.id }
                      : { tab: 'mock-tests', examId: exam.id });
                  } else openTab('mock-tests');
                }}
                className={`min-h-[50px] px-6 rounded-lg ${ORANGE} shadow-[0_6px_18px_rgba(194,78,10,0.28)] text-white text-[15px] font-bold inline-flex items-center justify-center gap-2 cursor-pointer touch-manipulation`}
              >
                Start Free Mock Tests <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => openTab('pyq-explorer')}
                className="inline-flex min-h-[50px] px-5 rounded-lg bg-white border border-[#B9C9DA] hover:border-[#1D6FB8] text-[#102A43] text-[14.5px] font-bold items-center justify-center gap-2 cursor-pointer touch-manipulation"
              >
                PYQ Bank (21,483+)
              </button>
              <button
                type="button"
                onClick={() => openTab(exam.answerKey || 'tools/rrb-answer-key-calculator')}
                className="inline-flex min-h-[50px] px-5 rounded-lg bg-white border border-[#B9C9DA] hover:border-[#C24E0A] text-[#102A43] text-[14.5px] font-bold items-center justify-center gap-2 cursor-pointer touch-manipulation"
              >
                Answer Key Checker
              </button>
            </div>
            <p className="mt-4 text-[13px] text-[#5B6570] tabular-nums text-center sm:text-left">
              <strong className="text-[#102A43]">1,075+ Mock Tests</strong>
              <span className="mx-1.5 text-[#B9C9DA]">·</span>
              <strong className="text-[#102A43]">21,483+ PYQs</strong>
              <span className="mx-1.5 text-[#B9C9DA]">·</span>
              Instant Answer Key Rank · No login needed
            </p>
          </div>
          <SnapshotCard
            attemptSummaries={attemptSummaries}
            studyStreak={studyStreak}
            slot={slot}
            nowMs={nowMs}
            onStartLive={startLive}
            onOpenLiveTests={() => openTab('live-tests')}
            loadingTestId={loadingTestId}
          />
        </section>

        {/* Professional rotating banner (Stitch design) */}
        <HomeBannerPro onOpenTab={openTab} onOpenPassPro={onOpenPassPro} />


        {hasPrefs && (
          <section aria-label="Your exams">
            <div className="flex items-end justify-between gap-3 mb-4">
              <div>
                <h2 className="text-[21px] sm:text-[23px] font-bold text-[#102A43] tracking-tight">Your Exams</h2>
                <p className="mt-0.5 text-[12.5px] text-[#68707A]">Your homepage is arranged around the exams you selected. Change them anytime from your account.</p>
              </div>
              <span className="shrink-0 px-2.5 py-1 rounded-full bg-[#EEF4FB] text-[11.5px] font-bold text-[#33506E]">{prefExams.length} selected</span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-3">
              {prefExams.map((e) => (
                <div key={e.id} className="bg-white rounded-2xl border-2 border-[#102A43]/15 shadow-[0_4px_18px_rgba(16,42,67,0.06)] p-4">
                  <p className="text-[10.5px] font-black uppercase tracking-[0.12em] text-[#C24E0A]">{e.board}</p>
                  <h3 className="mt-1 text-[16px] font-extrabold text-[#102A43]">{e.label}</h3>
                  <p className="text-[12.5px] text-[#68707A]">{e.sub}</p>
                  <div className="mt-3 flex flex-wrap gap-2">
                    {e.mockSearch ? (
                      <button type="button" onClick={() => onNavigate ? onNavigate({ tab: 'mock-tests', search: e.mockSearch }) : openTab('mock-tests')} className={`min-h-[40px] px-4 rounded-lg ${ORANGE} text-white text-[13px] font-bold cursor-pointer`}>Mock Tests</button>
                    ) : (
                      <button type="button" onClick={() => openTab('pyq-explorer')} className={`min-h-[40px] px-4 rounded-lg ${ORANGE} text-white text-[13px] font-bold cursor-pointer`}>PYQ Practice</button>
                    )}
                    <button type="button" onClick={() => openTab(e.checker)} className="min-h-[40px] px-4 rounded-lg bg-white border border-[#B9C9DA] text-[#102A43] text-[13px] font-bold cursor-pointer">Answer Key Checker</button>
                    <button type="button" onClick={() => { onSetNotesHubMode?.('home'); onSetActiveTab?.('super-coaching'); }} className="min-h-[40px] px-4 rounded-lg bg-white border border-[#B9C9DA] text-[#102A43] text-[13px] font-bold cursor-pointer">Smart Notes</button>
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Choose your railway exam */}
        <section aria-label="Choose your railway exam">
          <div className="flex items-end justify-between gap-3 mb-4">
            <h2 className="text-[21px] sm:text-[23px] font-bold text-[#102A43] tracking-tight">{hasPrefs ? 'All Railway Exams' : 'Choose Your Railway Exam'}</h2>
            <p className="text-[12px] text-[#68707A] shrink-0">6 Active RRB Categories</p>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-6 gap-3">
            {[...EXAM_CARDS].sort((a, b) => {
              const rank = (c) => { const i = prefIds.findIndex((id) => id === `rrb-${c.id}` || (c.id === 'ntpc' && id.startsWith('rrb-ntpc')) || (c.id === 'groupd' && id === 'rrb-group-d')); return i === -1 ? 99 : i; };
              return rank(a) - rank(b);
            }).map((card) => {
              const nav = NAV_EXAMS.find((e) => e.id === card.id);
              const active = exam.id === card.id;
              const count = HOME_EXAM_TEST_COUNTS[card.id];
              return (
                <button
                  key={card.id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => { onSelectGoal?.(nav?.goal); if (onOpenExam) onOpenExam(card.id); }}
                  className={`relative text-left rounded-xl px-4 py-3.5 min-h-[68px] cursor-pointer touch-manipulation transition-shadow ${active ? 'bg-[#102A43] text-white shadow-[0_8px_20px_rgba(16,42,67,0.28)]' : 'bg-white border border-[#E3EAF2] shadow-[0_2px_10px_rgba(16,42,67,0.05)] hover:shadow-[0_6px_18px_rgba(16,42,67,0.10)]'}`}
                >
                  <span className={`block text-[14.5px] font-bold leading-snug ${active ? 'text-white' : 'text-[#102A43]'}`}>{card.title}</span>
                  <span className={`mt-0.5 block text-[11.5px] leading-snug tabular-nums ${active ? 'text-white/75' : 'text-[#68707A]'}`}>
                    {count ? `${count.toLocaleString('en-IN')}+ Mock Tests` : 'PYQ practice sets'}
                  </span>
                  {active && (
                    <span className="absolute top-3 right-3 w-5 h-5 rounded-full border border-white/60 inline-flex items-center justify-center">
                      <Check className="w-3 h-3 text-white" aria-hidden="true" />
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </section>

        {/* Live card */}
        <section ref={ref} aria-label="All India Live Mock" className="relative overflow-hidden bg-white rounded-2xl border border-[#E3EAF2] shadow-[0_6px_24px_rgba(16,42,67,0.07)] p-5 sm:p-7">
          <div className="pointer-events-none absolute -right-10 -bottom-16 w-64 h-64 rounded-full bg-[#EEF4FB] sm:hidden" aria-hidden="true" />
          <div className="relative flex items-center gap-5">
            <div className="flex-1 min-w-0">
              <p className="flex flex-wrap items-center gap-2.5">
                <span className="px-2.5 py-1 rounded-full bg-[#B42318] text-white text-[10.5px] font-extrabold tracking-wide">● LIVE</span>
                <span className="hidden sm:inline text-[12px] font-semibold text-[#68707A]">
                  {slot?.state === 'upcoming' ? 'Registration Open — All-India Ranking' : 'All-India Ranking Window Open'}
                </span>
                {slot && slot.state !== 'closed' && (
                  <span className="sm:hidden ml-auto inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[#EEF4FB] text-[12.5px] font-bold text-[#102A43] tabular-nums">
                    <Clock className="w-3.5 h-3.5" aria-hidden="true" /> {formatCountdown(liveCountdown)}
                  </span>
                )}
              </p>
              <h2 className="mt-3 text-[22px] sm:text-[26px] font-extrabold text-[#102A43] tracking-tight leading-tight">
                {slot ? `All India Live Mock — ${(slot.label || 'RRB').replace(' All-India Live Mock', '')}` : 'All India Live Mock'}
              </h2>
              <p className="mt-1.5 text-[13.5px] text-[#5B6570] tabular-nums">
                {slot
                  ? `${slot.state === 'upcoming' ? 'Tomorrow' : 'Today'}, 9 AM – 9 PM · ${slot.baseTest?.totalQuestions || 100} Qs · ${slot.baseTest?.durationMinutes || 90} Mins${slot.state === 'live' ? ' · Bilingual (English & Hindi)' : ''}${slot.state === 'upcoming' && liveCounts?.registrations > 0 ? ` · ${liveCounts.registrations.toLocaleString('en-IN')} registered` : ''}`
                  : 'Loading today’s live test…'}
              </p>
              <div className="mt-4 flex flex-wrap items-center gap-3">
                {slot && slot.state !== 'closed' && (
                  <span className="hidden sm:inline-flex items-center gap-2 px-3.5 py-2.5 rounded-lg bg-[#EEF4FB] text-[13.5px] font-bold text-[#102A43] tabular-nums">
                    <Clock className="w-4 h-4" aria-hidden="true" /> {formatCountdown(liveCountdown)}
                    <span className="font-medium text-[#68707A]">{slot.state === 'upcoming' ? 'to start' : 'remaining'}</span>
                  </span>
                )}
                {slot?.state === 'upcoming' ? (
                  <button type="button" onClick={toggleRegister} disabled={registrationBusy} aria-pressed={registered} className={`min-h-[46px] px-6 rounded-lg ${ORANGE} text-white text-[14.5px] font-bold inline-flex items-center gap-2 cursor-pointer touch-manipulation disabled:opacity-60`}>
                    {registered ? 'Registered ✓' : 'Register / Remind Me'}
                  </button>
                ) : (
                  <button
                    type="button"
                    disabled={!slot || Boolean(loadingTestId)}
                    onClick={startLive}
                    className={`min-h-[46px] px-6 rounded-lg ${ORANGE} text-white text-[14.5px] font-bold inline-flex items-center gap-2 cursor-pointer touch-manipulation disabled:opacity-60`}
                  >
                    Start Now <Play className="w-4 h-4 fill-current" aria-hidden="true" />
                  </button>
                )}
              </div>
              {slot?.state === 'upcoming' && registered && (
                <p className="mt-2.5 text-[12.5px] text-[#5B6570]">
                  {registrationSource === 'server'
                    ? 'You are registered — saved to your account for any device. Reminder updates are shared on the RailwayPrep Telegram channel.'
                    : 'Registered on this device. Log in to keep your registration across devices; reminder updates are shared on the RailwayPrep Telegram channel.'}
                </p>
              )}
            </div>
            <TrainArt className="hidden md:block w-[210px] shrink-0 opacity-90" />
          </div>
        </section>

        {/* Feature cards */}
        <section aria-label="Everything you need">
          <h2 className="lg:hidden text-[21px] font-bold text-[#102A43] tracking-tight mb-4">Everything You Need</h2>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
            {features.map((f) => {
              const Icon = f.icon;
              return (
                <button
                  key={f.title}
                  type="button"
                  onClick={f.onClick}
                  className="text-left bg-white rounded-2xl border border-[#E3EAF2] shadow-[0_4px_18px_rgba(16,42,67,0.06)] p-4 sm:p-5 cursor-pointer hover:shadow-[0_8px_24px_rgba(16,42,67,0.10)] transition-shadow touch-manipulation"
                >
                  <span className={`inline-flex w-10 h-10 rounded-lg items-center justify-center ${f.bg}`}>
                    <Icon className="w-5 h-5" aria-hidden="true" />
                  </span>
                  <span className="mt-3 block text-[16px] font-bold text-[#102A43]">{f.title}</span>
                  <span className="mt-1 block text-[13px] text-[#5B6570] leading-relaxed">{f.desc}</span>
                </button>
              );
            })}
          </div>
        </section>

        {/* AI Personal Mock — one compact card below the feature cards */}
        <section aria-label="AI Personal Mock">
          <button
            type="button"
            onClick={() => openTab('ai-personal-mock')}
            className="w-full text-left bg-white rounded-2xl border border-[#E3EAF2] shadow-[0_4px_18px_rgba(16,42,67,0.06)] p-4 sm:p-5 flex items-center gap-4 cursor-pointer hover:shadow-[0_8px_24px_rgba(16,42,67,0.10)] transition-shadow touch-manipulation"
          >
            <span className="shrink-0 inline-flex w-11 h-11 rounded-lg items-center justify-center bg-[#F3EEFC] text-[#5B3FA8]">
              <Sparkles className="w-5 h-5" aria-hidden="true" />
            </span>
            <span className="flex-1 min-w-0">
              <span className="flex flex-wrap items-center gap-2">
                <span className="text-[16px] font-bold text-[#102A43]">AI Personal Mock</span>
                <span className="px-2 py-0.5 rounded-full bg-[#B9F5D3] text-[#14532D] text-[10.5px] font-extrabold tracking-wide">FREE</span>
              </span>
              <span className="mt-0.5 block text-[13px] text-[#5B6570] leading-relaxed">
                Built from your weak topics • Free
              </span>
            </span>
            <span className={`hidden sm:inline-flex shrink-0 min-h-[44px] px-5 rounded-lg ${ORANGE} text-white text-[14px] font-bold items-center justify-center gap-2`}>
              Build My Mock <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </span>
            <span className="sm:hidden shrink-0 w-9 h-9 rounded-lg bg-[#EEF4FB] inline-flex items-center justify-center">
              <ArrowRight className="w-4 h-4 text-[#102A43]" aria-hidden="true" />
            </span>
          </button>
        </section>

        {/* Popular + right column */}
        <section className="grid grid-cols-1 lg:grid-cols-[1.35fr_1fr] gap-4 sm:gap-5 items-start" aria-label="Popular mock tests">
          <div className="lg:bg-white lg:rounded-2xl lg:border lg:border-[#E3EAF2] lg:shadow-[0_4px_18px_rgba(16,42,67,0.06)] lg:p-6">
            <div className="flex items-end justify-between gap-3 mb-3 lg:mb-1">
              <div>
                <h2 className="text-[21px] sm:text-[23px] font-bold text-[#102A43] tracking-tight">Popular Mock Tests</h2>
                <p className="mt-0.5 text-[12.5px] text-[#68707A]">Start immediately without login</p>
              </div>
              <button type="button" onClick={() => openTab('mock-tests')} className="shrink-0 min-h-[44px] inline-flex items-center text-[13.5px] font-bold text-[#B34A08] hover:underline cursor-pointer touch-manipulation">
                View All
              </button>
            </div>
            <div className="space-y-3 lg:space-y-0">
              {popular.map((test, i) => {
                const isFree = test.isFreeDemo || getTestAccess?.(test) === 'open';
                const loading = loadingTestId === test.id;
                return (
                  <button
                    key={test.id}
                    type="button"
                    disabled={Boolean(loadingTestId)}
                    onClick={() => onStartMock?.(test)}
                    className={`w-full text-left bg-white rounded-2xl border border-[#E3EAF2] shadow-[0_4px_18px_rgba(16,42,67,0.06)] p-4 flex items-center gap-3 cursor-pointer touch-manipulation disabled:opacity-60 lg:rounded-none lg:border-0 lg:shadow-none lg:px-0 lg:py-4 ${i > 0 ? 'lg:border-t lg:border-[#EDF2F7]' : ''}`}
                  >
                    <span className="flex-1 min-w-0">
                      <span className="flex items-center gap-2">
                        {isFree && <span className="px-2 py-0.5 rounded-full bg-[#B9F5D3] text-[#14532D] text-[10.5px] font-extrabold tracking-wide">FREE</span>}
                        <span className="text-[11px] font-semibold tracking-wide text-[#68707A] uppercase truncate">{test.exam}</span>
                      </span>
                      <span className="mt-1.5 block text-[15.5px] font-bold text-[#102A43] leading-snug line-clamp-1">{test.title}</span>
                      <span className="mt-0.5 block text-[12.5px] text-[#68707A] tabular-nums">
                        {test.totalQuestions} Questions · {test.maxMarks} Marks · {test.durationMinutes} Mins{loading ? ' · Loading…' : ''}
                      </span>
                    </span>
                    <span className="shrink-0 w-9 h-9 rounded-lg bg-[#EEF4FB] inline-flex items-center justify-center">
                      <ArrowRight className="w-4 h-4 text-[#102A43]" aria-hidden="true" />
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="flex flex-col gap-4 sm:gap-5">
            {continueCard}
            {dailyCards}
          </div>
        </section>

        {/* Rank-change khabar: renders only when a saved check's rank
            actually moved; homepage stays exactly as approved otherwise. */}
        <RankChangeBanner compact onRecheck={() => (onNavigate ? onNavigate({ tab: 'tools/rrb-answer-key-calculator' }) : onSetActiveTab?.('tools/rrb-answer-key-calculator'))} />

        {/* Pass Pro banner */}
        <StreakCard studyStreak={studyStreak} user={user} onOpenAuth={onOpenAuth} onClaimed={onStreakClaimed} />

        <PassProBanner variant="large" onOpenPassPro={onOpenPassPro} />
      </div>
    </div>
  );
}
