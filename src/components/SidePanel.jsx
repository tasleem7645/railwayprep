import React, { useEffect, useMemo, useState } from 'react';
import {
  Home, ClipboardList, FileText, BookOpen, Radio, Zap, Trophy, PenLine,
  KeyRound, Wrench, HelpCircle, Newspaper, Megaphone, Gift, Moon,
  Languages, Crown, Headset, Settings, ArrowLeftRight, X, Flag, Flame,
  CalendarDays, BarChart3, FileDown, Medal, Sparkles, Target, Users, ShieldCheck, Send, Smartphone } from 'lucide-react';
import { PYQ_COUNT_LABEL, TEST_COUNT_LABEL } from '../constants';
import {
  createLiveTestPayload, formatCountdown, getLiveTestSchedule,
} from '../utils/liveTestSchedule';
import { useLiveRegistration } from './useLiveRegistration';
import { useLiveCatalog } from './useLiveCatalog';
import { getStoredTheme, setTheme, THEME_EVENT } from '../utils/theme';
import { isUserAdmin } from '../lib/supabaseClient';
import PassDaysRemaining from './PassDaysRemaining';
import PassTypeBadge from './PassTypeBadge';
import ContributorRoleBadge, { useMyContributorPanel } from './ContributorRoleBadge';
import { resolvePassType } from '../utils/passType';
import {
  checkForLatestAppVersion, getInstalledAppVersion, isAndroidApp,
  startAppUpdateFromPanel,
} from '../utils/appUpdateCheck';


/**
 * Side panel Design A (Stitch, user-approved) with Design B touches:
 * progress ring mini-card + soft coloured icon chips. Compact list rows,
 * every feature from the old panel kept, Option A light premium colours.
 * Hamburger opens this panel on all pages. Dark toggle applies the
 * site-wide dark theme (whole website) and persists the choice.
 */
/**
 * Register / Remind button for one live slot. Logged-in students register on
 * the server (available on any device); guests register on this device.
 */
function LiveRegisterButton({ slot, enabled, className, registeredClassName, label, registeredLabel, showCount = false, countClassName = '' }) {
  const { registered, counts, busy, toggle } = useLiveRegistration(
    slot?.liveTestId,
    { dateKey: slot?.dateKey, label: slot?.label },
    { enabled }
  );
  return (
    <>
      {showCount && counts?.registrations > 0 && (
        <span className={countClassName}>
          {counts.registrations.toLocaleString('en-IN')} registered
        </span>
      )}
      <button
        type="button"
        onClick={toggle}
        disabled={busy}
        aria-pressed={registered}
        className={registered && registeredClassName ? registeredClassName : className}
      >
        {registered ? registeredLabel : label}
      </button>
    </>
  );
}

export default function SidePanel({
  variant = 'drawer',
  open = true,
  onClose,
  activeTab = 'home',
  user = null,
  profile = null,
  hasPassPro = false,
  selectedLang = 'en',
  setSelectedLang,
  onNavigate,
  onOpenAuth,
  onOpenDashboard,
  onOpenPassPro,
  onOpenMistakes,
  attemptSummaries = {},
  studyStreak = null,
  savedSessions = [],
  railwayTests = [],
  onResumeTest,
  onStartMock,
  loadingTestId = null,
}) {
  const [dark, setDark] = useState(() => getStoredTheme() === 'dark');
  useEffect(() => {
    const onTheme = (e) => setDark(e.detail?.theme === 'dark');
    window.addEventListener(THEME_EVENT, onTheme);
    return () => window.removeEventListener(THEME_EVENT, onTheme);
  }, []);
  const isDesktop = variant === 'desktop';
  const [nowMs, setNowMs] = useState(() => Date.now());
  // Installed Android app version, shown at the panel foot so the exact
  // version on the phone is always visible (support screenshots). The
  // native bridge can appear a moment after load, so re-read briefly.
  const [appVersion, setAppVersion] = useState(() => getInstalledAppVersion());
  useEffect(() => {
    if (!isAndroidApp()) return undefined;
    const read = () => setAppVersion(getInstalledAppVersion());
    read();
    const timers = [2000, 5000].map((d) => setTimeout(read, d));
    return () => timers.forEach(clearTimeout);
  }, [open]);

  // "Check for Latest Version" (app only, panel foot): idle | checking |
  // latest | available | error, with the versions the check found.
  const [versionCheck, setVersionCheck] = useState({ status: 'idle' });
  const checkLatestVersion = async () => {
    setVersionCheck({ status: 'checking' });
    const result = await checkForLatestAppVersion();
    setAppVersion(getInstalledAppVersion());
    if (result?.status === 'latest') {
      setVersionCheck({ status: 'latest', installed: result.installed });
    } else if (result?.status === 'available') {
      setVersionCheck({
        status: 'available', installed: result.installed, latest: result.latest,
      });
    } else {
      setVersionCheck({ status: 'error' });
    }
  };

  useEffect(() => {
    if (isDesktop || !open) return undefined;
    setNowMs(Date.now());
    const t = setInterval(() => setNowMs(Date.now()), 30000);
    const onKey = (e) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      clearInterval(t);
      window.removeEventListener('keydown', onKey);
      document.body.style.overflow = prev;
    };
  }, [open, onClose, isDesktop]);

  const toggleDark = () => setTheme(dark ? 'light' : 'dark');

  const closePanel = () => { if (!isDesktop) onClose(); };
  const startPanelUpdate = () => {
    closePanel();
    startAppUpdateFromPanel();
  };
  const go = (action) => { closePanel(); onNavigate?.(action); };
  const run = (fn) => { closePanel(); fn?.(); };
  const askDoubt = () => {
    closePanel();
    window.dispatchEvent(new CustomEvent('railwayprep:open-ai-saarthi'));
  };
  const openAccount = () => run(user ? onOpenDashboard : onOpenAuth);

  /* ---------- real data: progress / resume / live schedule ---------- */
  const attempts = useMemo(
    () => Object.values(attemptSummaries || {}).filter(Boolean)
      .sort((a, b) => (b.timestamp || 0) - (a.timestamp || 0)),
    [attemptSummaries]
  );
  const real = attempts.length > 0;
  const latest = real ? attempts[0] : null;
  const avgAccuracy = real
    ? Math.round(attempts.reduce((s, a) => s + (a.accuracy || 0), 0) / attempts.length)
    : 76;
  const streak = real || studyStreak?.currentStreak ? studyStreak?.currentStreak || 0 : 12;
  const bars = real
    ? attempts.slice(0, 5).reverse()
      .map((a) => Math.max(10, Math.min(100, ((a.score || 0) / (a.totalMarks || 100)) * 100)))
    : [38, 48, 44, 72, 88];
  const latestPct = real ? Math.round(((latest.score || 0) / (latest.totalMarks || 100)) * 100) : 0;
  const subjects = real
    ? [
        { label: 'Accuracy', value: Math.round(latest.accuracy || 0), color: '#1E7A46' },
        { label: 'Correct answers', value: Math.round(((latest.correctCount || 0) / Math.max(1, (latest.correctCount || 0) + (latest.wrongCount || 0))) * 100), color: '#102A43' },
        { label: 'Score', value: latestPct, color: '#C24E0A' },
        { label: 'Target progress', value: Math.min(100, Math.round((latestPct / 80) * 100)), color: '#33506E' },
      ]
    : [
        { label: 'Mathematics', value: 78, color: '#C24E0A' },
        { label: 'Reasoning', value: 84, color: '#1E7A46' },
        { label: 'General Science', value: 68, color: '#102A43' },
        { label: 'General Awareness', value: 72, color: '#33506E' },
      ];

  const session = (savedSessions || []).find((s) => s?.testId && (s.kind || 'mock') === 'mock');
  const sessionAnswered = session ? Object.keys(session.answers || {}).length : 0;
  const sessionTotal = session?.testSnapshot?.totalQuestions
    || railwayTests.find((t) => t.id === session?.testId)?.totalQuestions || 0;
  const sessionPct = session && sessionTotal
    ? Math.min(100, Math.round((sessionAnswered / sessionTotal) * 100)) : 0;
  const sessionTitle = session?.testTitle || session?.testSnapshot?.title
    || railwayTests.find((t) => t.id === session?.testId)?.title || '';

  const { tests: catalog, catalogReady } = useLiveCatalog(railwayTests, { eager: open });
  const schedule = useMemo(
    () => (catalogReady ? getLiveTestSchedule(catalog, nowMs, 2) : null),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [catalog, catalogReady, Math.floor(nowMs / 60000)]
  );
  const liveSlot = schedule?.today?.full
    ? (schedule.today.state === 'closed' ? schedule.upcoming[0]?.full : schedule.today.full)
    : null;
  const upcoming = [];
  if (schedule?.upcoming?.[0]?.full) {
    upcoming.push({ slot: schedule.upcoming[0].full, when: 'Tomorrow' });
  }
  const subjectSlot = schedule?.today?.state === 'closed'
    ? schedule?.upcoming?.[0]?.subject : schedule?.today?.subject;
  if (subjectSlot) {
    upcoming.push({
      slot: subjectSlot,
      when: schedule?.today?.state === 'closed' ? 'Tomorrow' : 'Today',
    });
  }
  const badges = [
    { icon: Medal, label: 'Top 100', earned: real && attempts.some((a) => a.rank && a.rank <= 100), color: 'text-[#C24E0A] bg-[#FFF3EC]' },
    { icon: Flame, label: '7-Day Streak', earned: (studyStreak?.currentStreak || 0) >= 7, color: 'text-[#1E7A46] bg-[#E7F8EE]' },
    { icon: Sparkles, label: 'Accuracy Star', earned: real && avgAccuracy >= 80, color: 'text-[#102A43] bg-[#EEF4FB]' },
  ];
  const anyBadge = badges.some((b) => b.earned);

  const displayName = profile?.full_name || user?.email?.split('@')[0] || '';
  const contributorPanel = useMyContributorPanel(user?.id || profile?.id);
  const initials = (displayName || 'RP').split(/\s+/).slice(0, 2)
    .map((w) => w.charAt(0).toUpperCase()).join('');

  /* ---------- theme tokens ---------- */
  const t = dark
    ? {
        panel: 'bg-[#0E1626] text-slate-100 rp-keep-dark',
        card: 'bg-[#16223A] border-[#26324A]',
        rowText: 'text-slate-100',
        muted: 'text-slate-400',
        label: 'text-slate-300',
        divider: 'divide-[#26324A]',
        chip: 'bg-[#1E2C47] text-slate-300',
        barTrack: 'bg-[#26324A]',
        selected: 'bg-[#3A2412]',
      }
    : {
        panel: 'bg-[#F5F8FC] text-[#1C2733]',
        card: 'bg-white border-[#E3EAF2] shadow-[0_2px_10px_rgba(16,42,67,0.05)]',
        rowText: 'text-[#1C2733]',
        muted: 'text-[#68707A]',
        label: 'text-[#102A43]',
        divider: 'divide-[#EEF2F7]',
        chip: 'bg-[#EEF4FB] text-[#33506E]',
        barTrack: 'bg-[#E4E9EF]',
        selected: 'bg-[#FFF3EC]',
      };

  const isActive = (tab) => activeTab === tab || String(activeTab).startsWith(`${tab}/`);

  const Row = ({ icon: Icon, label, chip, right, onClick, tab }) => (
    <button
      type="button"
      onClick={onClick}
      aria-current={tab && isActive(tab) ? 'page' : undefined}
      className={`w-full min-h-[46px] flex items-center gap-3 px-3.5 py-2 text-left cursor-pointer transition-colors ${
        tab && isActive(tab) ? t.selected : dark ? 'hover:bg-[#1A2947]' : 'hover:bg-[#F2F7FC]'
      }`}
    >
      <span className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${chip}`}>
        <Icon className="w-[18px] h-[18px]" aria-hidden="true" />
      </span>
      <span className={`text-[14.5px] font-semibold leading-snug ${t.rowText}`}>{label}</span>
      {right}
    </button>
  );
  const countPill = (text) => (
    <span className={`ml-auto text-[11.5px] font-bold whitespace-nowrap px-2 py-0.5 rounded-full ${t.chip}`}>{text}</span>
  );
  const SectionLabel = ({ children }) => (
    <p className={`px-1 pt-4 pb-1.5 text-[11px] font-extrabold uppercase tracking-[0.14em] ${t.label}`}>{children}</p>
  );
  const SampleTag = () => (
    <span className={`text-[10.5px] font-semibold px-2 py-0.5 rounded-full ${t.chip}`}>Sample preview</span>
  );

  const ringR = 26;
  const ringC = 2 * Math.PI * ringR;

  const panelContent = (
    <>
        <div className="flex-1 overflow-y-auto overscroll-contain px-3.5 pt-3.5 pb-4">
          {/* Profile header */}
          <div className="relative rounded-2xl bg-[#0A2340] text-white rp-keep-dark px-4 pt-4 pb-4">
            {!isDesktop && (<button
              type="button"
              onClick={onClose}
              aria-label="Close side panel"
              className="absolute right-3 top-3 w-8 h-8 rounded-full bg-white/10 flex items-center justify-center cursor-pointer hover:bg-white/20"
            >
              <X className="w-4 h-4" aria-hidden="true" />
            </button>)}
            <div className="flex items-center gap-3 pr-9">
              <div className="relative shrink-0">
                <div className="w-12 h-12 rounded-full bg-[#33506E] border border-white/25 flex items-center justify-center text-[15px] font-extrabold">
                  {user ? initials : 'RP'}
                </div>
                {hasPassPro && resolvePassType(profile).vip && (
                  <span className="absolute -bottom-1.5 left-1/2 -translate-x-1/2 bg-gradient-to-r from-[#92400E] to-[#F59E0B] text-white text-[9px] font-extrabold px-1.5 py-px rounded-full shadow">VIP</span>
                )}
              </div>
              <div className="min-w-0">
                <p className="text-[16px] font-extrabold leading-tight truncate text-white">
                  {user ? displayName : 'Guest Student'}
                </p>
                <div className="mt-1 flex flex-wrap items-center gap-1.5">
                  <PassTypeBadge profile={hasPassPro ? profile : { pass_type: 'free' }} /><ContributorRoleBadge role={contributorPanel?.role} badge={contributorPanel?.badge} short />
                  <span className="text-[11px] font-bold text-[#B9C9DA]">{hasPassPro ? 'Member' : 'Account'}</span>
                </div>
                <p className="text-[12px] text-[#B9C9DA] leading-snug mt-1">Goal: Your RRB Selection</p>
              </div>
            </div>
            {!user && (
              <button
                type="button"
                onClick={() => run(onOpenAuth)}
                className="mt-3.5 w-full min-h-[44px] rounded-xl bg-[#C24E0A] hover:bg-[#B34A08] text-white text-[14.5px] font-bold cursor-pointer touch-manipulation"
              >
                Login / Start Free
              </button>
            )}
            {hasPassPro && profile && (
              <div className="mt-3"><PassDaysRemaining profile={profile} variant="dark" /></div>
            )}
            <div className="mt-2.5 flex items-center justify-between text-[12px]">
              <span className="text-[#B9C9DA]">Free mock - no card needed</span>
              <button
                type="button"
                onClick={openAccount}
                className="font-bold text-[#FFB27A] hover:underline cursor-pointer"
              >
                User Settings
              </button>
            </div>
          </div>

          {/* Goal strip */}
          <div className={`mt-3 rounded-full border px-4 py-2.5 flex items-center justify-center gap-2 ${t.card}`}>
            <Flag className="w-4 h-4 text-[#C24E0A]" aria-hidden="true" />
            <span className={`text-[13.5px] font-bold ${t.label}`}>Our Goal: Your RRB Selection</span>
          </div>

          {/* Resume / Continue */}
          <section aria-label="Continue your test" className={`mt-3 rounded-2xl p-4 ${session ? 'border-2 border-[#C24E0A] ring-2 ring-[#F3D9C8] bg-[#FFF7EF]' : `border ${t.card}`}`}>
            <div className="flex items-center justify-between gap-2">
              <p className="text-[10.5px] font-extrabold tracking-[0.12em] text-[#C24E0A]">{session ? 'RESUME • LAST ATTEMPTED TEST' : 'CONTINUE YOUR TEST'}</p>
              {!session && <SampleTag />}
            </div>
            <h3 className={`mt-1.5 text-[15px] font-bold leading-snug ${t.label}`}>
              {session ? sessionTitle : 'RRB NTPC Full Mock - 60 of 100 questions'}
            </h3>
            {session && (
              <p className={`mt-0.5 text-[12px] tabular-nums ${t.muted}`}>
                {sessionAnswered} of {sessionTotal} questions
              </p>
            )}
            <div className={`mt-2.5 h-2 rounded-full overflow-hidden ${t.barTrack}`} role="progressbar"
              aria-valuenow={session ? sessionPct : 60} aria-valuemin={0} aria-valuemax={100}>
              <div className="h-full rounded-full bg-[#C24E0A]" style={{ width: `${Math.max(3, session ? sessionPct : 60)}%` }} />
            </div>
            <div className="mt-2 flex items-center justify-between">
              <span className={`text-[12.5px] tabular-nums ${t.muted}`}>{session ? sessionPct : 60}% completed</span>
              <button
                type="button"
                disabled={Boolean(loadingTestId)}
                onClick={() => (session ? run(() => onResumeTest?.(session.testId)) : go({ tab: 'mock-tests', search: '' }))}
                className="min-h-[38px] px-4 rounded-lg bg-[#C24E0A] hover:bg-[#B34A08] text-white text-[13.5px] font-bold cursor-pointer touch-manipulation disabled:opacity-60"
              >
                {session ? 'Resume' : 'Start Free Mock'}
              </button>
            </div>
          </section>

          {/* Live test */}
          <section aria-label="Live test" className={`mt-3 rounded-2xl border p-4 ${t.card}`}>
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#B42318] text-white text-[10.5px] font-extrabold tracking-wide">
                ● LIVE
              </span>
              <span className={`text-[12px] tabular-nums ${t.muted}`}>
                {liveSlot
                  ? liveSlot.state === 'live'
                    ? `Ends in ${formatCountdown(liveSlot.endsAtMs - nowMs)}`
                    : `Starts in ${formatCountdown(liveSlot.startsAtMs - nowMs)}`
                  : 'Today 9 AM - 9 PM'}
              </span>
            </div>
            <h3 className={`mt-2 text-[15px] font-bold leading-snug ${t.label}`}>
              {liveSlot ? `All India Live Mock - ${(liveSlot.label || 'RRB').replace(' All-India Live Mock', '')}` : 'All India Live Mock'}
            </h3>
            <p className={`mt-0.5 text-[12px] ${t.muted}`}>9 AM - 9 PM IST · All-India ranking</p>
            {liveSlot?.state === 'live' ? (
              <button
                type="button"
                disabled={Boolean(loadingTestId)}
                onClick={() => run(() => onStartMock?.(createLiveTestPayload(liveSlot)))}
                className="mt-3 w-full min-h-[44px] rounded-xl bg-[#102A43] hover:bg-[#0A2340] text-white text-[14.5px] font-bold cursor-pointer touch-manipulation disabled:opacity-60"
              >
                Start Now
              </button>
            ) : liveSlot ? (
              <LiveRegisterButton
                slot={liveSlot}
                enabled={isDesktop || open}
                label="Register / Remind Me"
                registeredLabel="Registered - Tap to Cancel"
                className="mt-3 w-full min-h-[44px] rounded-xl bg-[#102A43] hover:bg-[#0A2340] text-white text-[14.5px] font-bold cursor-pointer touch-manipulation disabled:opacity-60"
              />
            ) : (
              <button
                type="button"
                onClick={() => go({ tab: 'live-tests', search: '' })}
                className="mt-3 w-full min-h-[44px] rounded-xl bg-[#102A43] hover:bg-[#0A2340] text-white text-[14.5px] font-bold cursor-pointer touch-manipulation"
              >
                Register / Remind Me
              </button>
            )}
          </section>

          {/* Study */}
          <SectionLabel>Study</SectionLabel>
          <nav aria-label="Study" className={`rounded-2xl border overflow-hidden divide-y ${t.card} ${t.divider}`}>
            <Row icon={Home} label="Home" tab="home" chip="bg-[#FFF3EC] text-[#C24E0A]"
              onClick={() => go({ tab: 'home', search: '' })} />
            <Row icon={ClipboardList} label="Mock Tests" tab="mock-tests" chip="bg-[#EEF4FB] text-[#102A43]"
              right={countPill(`${TEST_COUNT_LABEL} tests`)}
              onClick={() => go({ tab: 'mock-tests', search: '' })} />
            <Row icon={Sparkles} label="AI Personal Mock" tab="ai-personal-mock" chip="bg-[#F3EEFC] text-[#5B3FA8]"
              right={<span className="ml-auto text-[10.5px] font-extrabold px-2 py-0.5 rounded-full bg-[#B9F5D3] text-[#14532D]">FREE</span>}
              onClick={() => go({ tab: 'ai-personal-mock', search: '' })} />
            <Row icon={FileText} label="PYQs" tab="pyq-explorer" chip="bg-[#EEF4FB] text-[#33506E]"
              right={countPill(`${PYQ_COUNT_LABEL} questions`)}
              onClick={() => go({ tab: 'pyq-explorer', search: '' })} />
            <Row icon={BookOpen} label="Smart Notes" tab="super-coaching" chip="bg-[#E7F8EE] text-[#14532D]"
              onClick={() => go({ tab: 'super-coaching', hubMode: 'home' })} />
            <Row icon={Radio} label="Live Tests" tab="live-tests" chip="bg-[#FDECEC] text-[#B42318]"
              right={<span className="ml-auto text-[10.5px] font-extrabold px-2 py-0.5 rounded-full bg-[#B42318] text-white">LIVE</span>}
              onClick={() => go({ tab: 'live-tests', search: '' })} />
            <Row icon={Users} label="Friends Group Test" tab="group-test" chip="bg-[#E7F8EE] text-[#1E7A46]"
              right={<span className="ml-auto text-[10.5px] font-extrabold px-2 py-0.5 rounded-full bg-[#B9F5D3] text-[#14532D]">FREE</span>}
              onClick={() => go({ tab: 'group-test', search: '' })} />
            <Row icon={Send} label="Shift Questions & Expected Test" tab="shift-questions" chip="bg-[#FFF3EC] text-[#C24E0A]"
              right={<span className="ml-auto text-[10.5px] font-extrabold px-2 py-0.5 rounded-full bg-[#C24E0A] text-white">EARN</span>}
              onClick={() => go({ tab: 'shift-questions', search: '' })} />
            <Row icon={Zap} label="Daily Quiz" tab="daily-quiz" chip="bg-[#E7F8EE] text-[#1E7A46]"
              right={<span className="ml-auto text-[11.5px] font-bold px-2 py-0.5 rounded-full bg-[#E7F8EE] text-[#14532D]">Today</span>}
              onClick={() => go({ tab: 'daily-quiz', search: '' })} />
            <Row icon={Trophy} label="Leaderboard" tab="leaderboard" chip="bg-[#FFF7E0] text-[#8A5A00]"
              onClick={() => go({ tab: 'leaderboard', search: '' })} />
            <Row icon={PenLine} label="Mistake Diary" chip="bg-[#F3EEFC] text-[#5B3FA8]"
              onClick={() => run(onOpenMistakes)} />
            <Row icon={KeyRound} label="Answer Key Checker" tab="tools/rrb-answer-key-calculator" chip="bg-[#EEF4FB] text-[#102A43]"
              onClick={() => go({ tab: 'tools/rrb-answer-key-calculator', search: '' })} />
            <Row icon={Target} label="Cutoff Predictor" tab="cutoff-predictor" chip="bg-[#FFF3EC] text-[#C24E0A]"
              right={<span className="ml-auto text-[10.5px] font-extrabold px-2 py-0.5 rounded-full bg-[#B9F5D3] text-[#14532D]">FREE</span>}
              onClick={() => go({ tab: 'cutoff-predictor', search: '' })} />
            <Row icon={BarChart3} label="Shift-wise Analysis" tab="shift-wise-marks-analysis" chip="bg-[#E0F2F1] text-[#0F766E]"
              right={<span className="ml-auto text-[10.5px] font-extrabold px-2 py-0.5 rounded-full bg-[#B9F5D3] text-[#14532D]">FREE</span>}
              onClick={() => go({ tab: 'shift-wise-marks-analysis', search: '' })} />
            <Row icon={Flame} label="Toughest Questions" tab="toughest-questions" chip="bg-[#FDECEC] text-[#B42318]"
              right={<span className="ml-auto text-[10.5px] font-extrabold px-2 py-0.5 rounded-full bg-[#B9F5D3] text-[#14532D]">FREE</span>}
              onClick={() => go({ tab: 'toughest-questions', search: '' })} />
            <Row icon={Wrench} label="Free Tools" tab="tools" chip="bg-[#EEF4FB] text-[#33506E]"
              onClick={() => go({ tab: 'tools', search: '' })} />
          </nav>

          {/* My Progress */}
          <section aria-label="My progress" className={`mt-3 rounded-2xl border p-4 ${t.card}`}>
            <div className="flex items-center justify-between gap-2">
              <p className={`text-[11px] font-extrabold tracking-[0.14em] ${t.label}`}>MY PROGRESS</p>
              {!real && <SampleTag />}
            </div>
            <div className="mt-3 flex items-center gap-4">
              {/* Progress ring (Design B touch) */}
              <div className="relative w-[68px] h-[68px] shrink-0" role="img"
                aria-label={`Accuracy ${avgAccuracy} percent`}>
                <svg viewBox="0 0 68 68" className="w-full h-full -rotate-90" aria-hidden="true">
                  <circle cx="34" cy="34" r={ringR} fill="none" strokeWidth="7"
                    className={dark ? 'stroke-[#26324A]' : 'stroke-[#E4E9EF]'} />
                  <circle cx="34" cy="34" r={ringR} fill="none" strokeWidth="7" strokeLinecap="round"
                    stroke="#C24E0A" strokeDasharray={ringC}
                    strokeDashoffset={ringC - (Math.min(100, avgAccuracy) / 100) * ringC} />
                </svg>
                <div className="absolute inset-0 flex flex-col items-center justify-center">
                  <span className={`text-[16px] font-extrabold leading-none tabular-nums ${t.label}`}>{avgAccuracy}%</span>
                  <span className={`text-[9px] font-semibold ${t.muted}`}>Accuracy</span>
                </div>
              </div>
              <div className="flex-1 grid grid-cols-2 gap-2 text-center">
                <div className={`rounded-xl px-2 py-2.5 ${dark ? 'bg-[#1A2947]' : 'bg-[#F2F6FA]'}`}>
                  <p className="text-[17px] font-extrabold text-[#C24E0A] leading-none tabular-nums">{streak}</p>
                  <p className={`mt-1 text-[10.5px] font-semibold ${t.muted}`}>Day Streak</p>
                </div>
                <div className={`rounded-xl px-2 py-2.5 ${dark ? 'bg-[#1A2947]' : 'bg-[#F2F6FA]'}`}>
                  <p className={`text-[17px] font-extrabold leading-none tabular-nums ${t.label}`}>{real ? attempts.length : 48}</p>
                  <p className={`mt-1 text-[10.5px] font-semibold ${t.muted}`}>Tests Attempted</p>
                </div>
              </div>
            </div>
            <p className={`mt-3.5 text-[11px] font-semibold ${t.muted}`}>Last {bars.length} Mocks Score Trend</p>
            <div className="mt-1.5 flex items-end gap-1.5 h-9" aria-hidden="true">
              {bars.map((h, i) => (
                <div key={i} className={`flex-1 rounded-t ${i === bars.length - 1 ? 'bg-[#C24E0A]' : i === bars.length - 2 ? 'bg-[#102A43]' : dark ? 'bg-[#33475C]' : 'bg-[#C9D6E2]'}`}
                  style={{ height: `${Math.max(18, h)}%` }} />
              ))}
            </div>
            <div className="mt-3 space-y-2.5">
              {subjects.map((s) => (
                <div key={s.label}>
                  <div className="flex justify-between text-[12px]">
                    <span className={`font-medium ${t.rowText}`}>{s.label}</span>
                    <span className={`font-bold tabular-nums ${t.label}`}>{s.value}%</span>
                  </div>
                  <div className={`mt-1 h-[5px] rounded-full overflow-hidden ${t.barTrack}`}>
                    <div className="h-full rounded-full" style={{ width: `${Math.min(100, s.value)}%`, background: s.color }} />
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* Upcoming tests */}
          <section aria-label="Upcoming tests" className={`mt-3 rounded-2xl border p-4 ${t.card}`}>
            <p className={`text-[11px] font-extrabold tracking-[0.14em] ${t.label}`}>UPCOMING TESTS</p>
            {upcoming.length ? (
              <div className={`mt-1 divide-y ${t.divider}`}>
                {upcoming.map(({ slot, when }) => (
                  <div key={slot.liveTestId} className="flex items-center gap-2 py-2.5">
                    <p className={`flex-1 min-w-0 text-[13.5px] font-semibold leading-snug ${t.rowText}`}>
                      {slot.label} - {when}
                    </p>
                    <LiveRegisterButton
                      slot={slot}
                      enabled={isDesktop || open}
                      label="Remind Me"
                      registeredLabel="Registered"
                      showCount
                      countClassName={`shrink-0 text-[11px] tabular-nums ${t.muted}`}
                      className={`shrink-0 min-h-[36px] px-3 rounded-full border text-[12px] font-bold cursor-pointer touch-manipulation disabled:opacity-60 ${dark ? 'border-[#33475C] text-slate-200' : 'border-[#C9D6E2] text-[#102A43]'}`}
                      registeredClassName="shrink-0 min-h-[36px] px-3 rounded-full border text-[12px] font-bold cursor-pointer touch-manipulation disabled:opacity-60 bg-[#E7F8EE] border-[#BFE6CC] text-[#14532D]"
                    />
                  </div>
                ))}
              </div>
            ) : (
              <button
                type="button"
                onClick={() => go({ tab: 'live-tests', search: '' })}
                className={`mt-2 text-[13.5px] font-semibold cursor-pointer ${t.rowText}`}
              >
                Daily All-India Live Mock, 9 AM - 9 PM IST. View schedule
              </button>
            )}
          </section>

          {/* Quick Access */}
          <SectionLabel>Quick Access</SectionLabel>
          <div className="grid grid-cols-2 gap-2.5">
            {[
              { icon: BookOpen, label: 'Syllabus', chip: 'bg-[#FFF3EC] text-[#C24E0A]', action: { tab: 'syllabus', search: '' } },
              { icon: BarChart3, label: 'Cutoff', chip: 'bg-[#EEF4FB] text-[#102A43]', action: { tab: 'tools/rrb-cutoff-competition-archive', search: '' } },
              { icon: CalendarDays, label: 'Study Plan', chip: 'bg-[#E7F8EE] text-[#14532D]', action: { tab: 'study-plan/rrb-ntpc', search: '' } },
              { icon: FileDown, label: 'Free PDFs', chip: 'bg-[#FDECEC] text-[#B42318]', action: { tab: 'free-pdfs', search: '' } },
            ].map((q) => (
              <button
                key={q.label}
                type="button"
                onClick={() => go(q.action)}
                className={`min-h-[52px] rounded-xl border flex items-center gap-2.5 px-3.5 cursor-pointer touch-manipulation ${t.card}`}
              >
                <span className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${q.chip}`}>
                  <q.icon className="w-[18px] h-[18px]" aria-hidden="true" />
                </span>
                <span className={`text-[14px] font-bold ${t.rowText}`}>{q.label}</span>
              </button>
            ))}
          </div>

          {/* Rank Badges */}
          <section aria-label="Rank badges" className={`mt-3 rounded-2xl border p-4 ${t.card}`}>
            <div className="flex items-center justify-between gap-2">
              <p className={`text-[11px] font-extrabold tracking-[0.14em] ${t.label}`}>RANK BADGES</p>
              {!anyBadge && <SampleTag />}
            </div>
            <div className="mt-3 grid grid-cols-3 gap-2.5">
              {badges.map((b) => (
                <div key={b.label}
                  className={`rounded-xl px-2 py-3 flex flex-col items-center gap-1.5 text-center ${dark ? 'bg-[#1A2947]' : 'bg-[#F2F6FA]'} ${anyBadge && !b.earned ? 'opacity-45' : ''}`}>
                  <span className={`w-8 h-8 rounded-full flex items-center justify-center ${b.color}`}>
                    <b.icon className="w-[18px] h-[18px]" aria-hidden="true" />
                  </span>
                  <span className={`text-[11.5px] font-bold leading-tight ${t.rowText}`}>{b.label}</span>
                </div>
              ))}
            </div>
          </section>

          {/* More */}
          <SectionLabel>More</SectionLabel>
          <nav aria-label="More" className={`rounded-2xl border overflow-hidden divide-y ${t.card} ${t.divider}`}>
            {isUserAdmin(user) && (
              <Row icon={ShieldCheck} label="Admin Panel & CMS" tab="admin" chip="bg-[#FFF3EC] text-[#C24E0A]"
                right={<span className="ml-auto text-[10.5px] font-extrabold px-2 py-0.5 rounded-full bg-[#FFF3EC] text-[#B34A08]">ADMIN</span>}
                onClick={() => go({ tab: 'admin', search: '' })} />
            )}
            <div className="flex items-center gap-3 px-3.5 py-2 min-h-[46px]">
              <span className="w-8 h-8 rounded-lg bg-[#EEF4FB] text-[#33506E] flex items-center justify-center shrink-0">
                <HelpCircle className="w-[18px] h-[18px]" aria-hidden="true" />
              </span>
              <span className={`text-[14.5px] font-semibold ${t.rowText}`}>Doubts</span>
              <button
                type="button"
                onClick={askDoubt}
                className="ml-auto min-h-[38px] px-3.5 rounded-full bg-[#102A43] hover:bg-[#0A2340] text-white text-[12.5px] font-bold cursor-pointer touch-manipulation whitespace-nowrap"
              >
                Ask a Doubt
              </button>
            </div>
            <Row icon={Newspaper} label="Daily Current Affairs" tab="current-affairs" chip="bg-[#EEF4FB] text-[#33506E]"
              onClick={() => go({ tab: selectedLang === 'hi' ? 'hi/current-affairs' : 'current-affairs', search: '' })} />
            <Row icon={Megaphone} label="Vacancy, Admit Card and Result" tab="tools/rrb-admit-card-links" chip="bg-[#FFF3EC] text-[#C24E0A]"
              onClick={() => go({ tab: 'tools/rrb-admit-card-links', search: '' })} />
            <Row icon={Gift} label="Refer and Earn Points" chip="bg-[#FFF3EC] text-[#C24E0A]"
              right={<span className="ml-auto text-[11.5px] font-extrabold px-2 py-0.5 rounded-full bg-[#FFF3EC] text-[#B34A08] whitespace-nowrap">Start Earning!</span>}
              onClick={() => run(() => onOpenPassPro?.('referral'))} />
            <div className="flex items-center gap-3 px-3.5 py-2 min-h-[46px]">
              <span className="w-8 h-8 rounded-lg bg-[#EEF4FB] text-[#33506E] flex items-center justify-center shrink-0">
                <Languages className="w-[18px] h-[18px]" aria-hidden="true" />
              </span>
              <span className={`text-[14.5px] font-semibold ${t.rowText}`}>Language</span>
              <span className={`ml-auto inline-flex rounded-full p-0.5 ${dark ? 'bg-[#1A2947]' : 'bg-[#EEF2F7]'}`} role="group" aria-label="Study content language">
                {['en', 'hi'].map((lang) => (
                  <button
                    key={lang}
                    type="button"
                    aria-pressed={selectedLang === lang}
                    onClick={() => setSelectedLang?.(lang)}
                    className={`min-w-[40px] min-h-[34px] px-2.5 rounded-full text-[12.5px] font-extrabold cursor-pointer touch-manipulation ${
                      selectedLang === lang ? 'bg-[#102A43] text-white' : t.muted
                    }`}
                  >
                    {lang.toUpperCase()}
                  </button>
                ))}
              </span>
            </div>
            <div className="flex items-center gap-3 px-3.5 py-2 min-h-[46px]">
              <span className="w-8 h-8 rounded-lg bg-[#EEF4FB] text-[#33506E] flex items-center justify-center shrink-0">
                <Moon className="w-[18px] h-[18px]" aria-hidden="true" />
              </span>
              <span className={`text-[14.5px] font-semibold ${t.rowText}`}>Dark Theme</span>
              <button
                type="button"
                role="switch"
                aria-checked={dark}
                aria-label="Dark theme for whole website"
                onClick={toggleDark}
                className={`ml-auto relative w-[48px] h-[28px] rounded-full transition-colors cursor-pointer shrink-0 ${dark ? 'bg-[#1D6FB8]' : 'bg-[#CBD8EC]'}`}
              >
                <span className={`absolute top-[3px] w-[22px] h-[22px] rounded-full bg-white shadow transition-all ${dark ? 'left-[23px]' : 'left-[3px]'}`} />
              </button>
            </div>
            <Row icon={Crown} label="Promo - Pass Pro ₹49/year" tab="pricing" chip="bg-[#FFF7E0] text-[#8A5A00]"
              onClick={() => go({ tab: 'pricing', search: '' })} />
            {!isAndroidApp() && (
              <Row icon={Smartphone} label="Download Android App" chip="bg-[#E7F8EE] text-[#14532D]"
                right={<span className="ml-auto text-[11.5px] font-extrabold px-2 py-0.5 rounded-full bg-[#E7F8EE] text-[#14532D] whitespace-nowrap">FREE</span>}
                onClick={() => { window.location.href = '/app'; }} />
            )}
            <Row icon={Headset} label="Support" tab="contact-us" chip="bg-[#EEF4FB] text-[#33506E]"
              onClick={() => go({ tab: 'contact-us', search: '' })} />
            <Row icon={Settings} label="Settings" chip="bg-[#EEF4FB] text-[#33506E]"
              onClick={openAccount} />
            <Row icon={ArrowLeftRight} label="Transactions" chip="bg-[#EEF4FB] text-[#33506E]"
              onClick={() => (user ? run(onOpenDashboard) : go({ tab: 'pricing', search: '' }))} />
          </nav>

          {/* Footer counts + journey */}
          <p className={`mt-4 text-center text-[13px] font-bold ${t.label}`}>
            {TEST_COUNT_LABEL} Mock Tests, {PYQ_COUNT_LABEL} PYQs
          </p>
          <p className={`mt-0.5 text-center text-[12px] ${t.muted}`}>
            Struggle → Practice → Improve → <span className="text-[#C24E0A] font-bold">Success</span>
          </p>
          {appVersion && (
            <p className={`mt-1.5 text-center text-[12px] font-semibold ${t.muted}`}>
              App version {appVersion}
            </p>
          )}

          {/* App only: manual update check at the panel foot. The
              profile header above already shows Pass Pro, so there is
              no second Pass Pro banner here. */}
          {isAndroidApp() && (
            <div className="mt-3 pb-1 text-center">
              <button
                type="button"
                onClick={checkLatestVersion}
                disabled={versionCheck.status === 'checking'}
                className={`inline-flex min-h-[40px] items-center gap-2 rounded-full px-4 text-[13px] font-extrabold cursor-pointer touch-manipulation disabled:opacity-60 ${dark ? 'bg-[#1A2947] text-[#C9D8E8]' : 'bg-[#EEF4FB] text-[#102A43]'}`}
              >
                <Smartphone className="w-4 h-4" aria-hidden="true" />
                {versionCheck.status === 'checking'
                  ? 'Checking for updates…'
                  : 'Check for Latest Version'}
              </button>
              {versionCheck.status === 'latest' && (
                <p className="mt-2 text-[12.5px] font-semibold text-[#14532D]" role="status">
                  You are already on the latest version
                  {versionCheck.installed ? ` (v${versionCheck.installed})` : ''}.
                </p>
              )}
              {versionCheck.status === 'available' && (
                <>
                  <p className={`mt-2 text-[12.5px] font-semibold ${t.muted}`} role="status">
                    Update available: v{versionCheck.latest}
                    {versionCheck.installed ? ` (you are on v${versionCheck.installed})` : ''}.
                  </p>
                  <button
                    type="button"
                    onClick={startPanelUpdate}
                    className="mt-2 min-h-[44px] w-full rounded-xl bg-[#C24E0A] hover:bg-[#B34A08] text-white text-[14.5px] font-bold cursor-pointer touch-manipulation"
                  >
                    Update Now
                  </button>
                </>
              )}
              {versionCheck.status === 'error' && (
                <p className={`mt-2 text-[12.5px] font-semibold ${t.muted}`} role="status">
                  Could not check right now. Please check your connection and try again.
                </p>
              )}
            </div>
          )}
        </div>
    </>
  );

  if (isDesktop) {
    return (
      <aside
        aria-label="RailwayPrep menu"
        className={`rp-desktop-sidebar hidden lg:flex sticky top-0 h-screen w-[300px] shrink-0 flex-col border-r border-[#E3EAF2] print:hidden ${t.panel}`}
      >
        {panelContent}
      </aside>
    );
  }

  return (
    <div
      className={`fixed inset-0 z-[var(--rp-z-drawer)] print:hidden lg:hidden ${open ? '' : 'pointer-events-none'}`}
      aria-hidden={!open}
    >
      <button
        type="button"
        aria-label="Close side panel"
        onClick={onClose}
        tabIndex={open ? 0 : -1}
        className={`absolute inset-0 bg-[#041024]/55 transition-opacity duration-300 cursor-pointer ${open ? 'opacity-100' : 'opacity-0'}`}
      />
      <aside
        role="dialog"
        aria-modal="true"
        aria-label="RailwayPrep menu"
        className={`rp-app-drawer absolute left-0 top-0 bottom-0 w-[88vw] max-w-[350px] sm:max-w-[400px] flex flex-col shadow-[20px_0_50px_rgba(0,0,0,0.3)] transition-transform duration-300 ${t.panel} ${open ? 'translate-x-0' : '-translate-x-full'}`}
      >
        {panelContent}
      </aside>
    </div>
  );
}
