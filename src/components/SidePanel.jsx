import React, { useEffect, useMemo, useState } from 'react';
import {
  Home,
  ClipboardList,
  FileText,
  BookOpen,
  Radio,
  Zap,
  Trophy,
  PenLine,
  KeyRound,
  Wrench,
  HelpCircle,
  Newspaper,
  Megaphone,
  Gift,
  Moon,
  Languages,
  Crown,
  Settings,
  X,
  Flame,
  BarChart3,
  FileDown,
  Target,
  Users,
  ShieldCheck,
  Smartphone,
  MapPin,
  TrendingUp,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  Menu,
  LogOut,
  Send,
} from 'lucide-react';
import { MONETIZATION_CONFIG } from '../config/monetizationConfig';
import { FacebookIcon, YoutubeIcon } from './SocialIcons';
import { PYQ_COUNT_LABEL, TEST_COUNT_LABEL } from '../constants';
import { getStoredTheme, setTheme, THEME_EVENT } from '../utils/theme';
import { isUserAdmin } from '../lib/supabaseConfig';
import { getDarkRailBadgeClass } from '../utils/promoBadges';
import { examById, prefIdToBoard, prefIdToMockExamKey } from '../utils/examPreferences';
import PassDaysRemaining from './PassDaysRemaining';
import PassTypeBadge from './PassTypeBadge';
import ContributorRoleBadge, { useMyContributorPanel } from './ContributorRoleBadge';
import {
  checkForLatestAppVersion,
  getInstalledAppVersion,
  isAndroidApp,
  startAppUpdateFromPanel,
} from '../utils/appUpdateCheck';

/**
 * Unified Deep Slate-Charcoal Sidebar (`#181B22` in Light Mode / `#12151C` in Dark Mode):
 * Renders as a sticky docked sidebar on Desktop (`w-[252px]`) and slide-over
 * drawer on mobile, matching our locked Stitch Master Design System.
 */
export default function SidePanel({
  variant = 'drawer',
  open = true,
  onClose,
  onOpenDesktop,
  activeTab = 'home',
  examPreferences = [],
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
  loadingTestId = null,
  canInstallApp = false,
  onInstallApp = null,
  onLogout = null,
}) {
  const [dark, setDark] = useState(() => getStoredTheme() === 'dark');
  const [showMoreNav, setShowMoreNav] = useState(false);
  const [showRrbGroup, setShowRrbGroup] = useState(() => /^rrb/.test(String(activeTab || '')));
  const [showSscGroup, setShowSscGroup] = useState(() => /^ssc/.test(String(activeTab || '')));
  // Oliveboard-clean collapsible icon rail on desktop (defaults to compact icon rail for calm workspace density!)
  const [railCompact, setRailCompact] = useState(() => {
    if (typeof window === 'undefined') return false;
    try {
      const saved = window.localStorage.getItem('rp_sidebar_compact');
      return saved === null ? true : saved === '1';
    } catch {
      return true;
    }
  });
  const toggleRailCompact = () => {
    setRailCompact((prev) => {
      const next = !prev;
      try {
        window.localStorage.setItem('rp_sidebar_compact', next ? '1' : '0');
      } catch {}
      return next;
    });
  };

  useEffect(() => {
    const t = String(activeTab || '');
    if (/^rrb/.test(t)) setShowRrbGroup(true);
    if (/^ssc/.test(t)) setShowSscGroup(true);
  }, [activeTab]);

  const pinnedItems = useMemo(() => {
    if (!Array.isArray(examPreferences) || !examPreferences.length) return [];
    const seen = new Set();
    return examPreferences
      .map((prefId) => {
        const meta = examById(prefId);
        if (!meta) return null;
        const mockKey = prefIdToMockExamKey(prefId);
        const key = mockKey || meta.landing || prefId;
        if (seen.has(key)) return null;
        seen.add(key);
        return {
          key,
          label: meta.label,
          board: prefIdToBoard(prefId),
          action: mockKey
            ? { tab: 'mock-tests', search: `?exam=${mockKey}` }
            : { tab: meta.landing || meta.checker, search: '' },
          tab: mockKey ? 'mock-tests' : meta.landing,
        };
      })
      .filter(Boolean);
  }, [examPreferences]);

  useEffect(() => {
    const onTheme = (e) => setDark(e.detail?.theme === 'dark');
    window.addEventListener(THEME_EVENT, onTheme);
    return () => window.removeEventListener(THEME_EVENT, onTheme);
  }, []);

  const isDesktop = variant === 'desktop';
  const [appVersion, setAppVersion] = useState(() => getInstalledAppVersion());

  useEffect(() => {
    if (!isAndroidApp()) return undefined;
    const read = () => setAppVersion(getInstalledAppVersion());
    read();
    const timers = [2000, 5000].map((d) => setTimeout(read, d));
    return () => timers.forEach(clearTimeout);
  }, [open]);

  const [versionCheck, setVersionCheck] = useState({ status: 'idle' });
  const [offlinePack, setOfflinePack] = useState({ status: 'idle', count: 0 });
  const [isOnline, setIsOnline] = useState(() => (typeof navigator === 'undefined' ? true : navigator.onLine !== false));

  useEffect(() => {
    const onOnline = () => setIsOnline(true);
    const onOffline = () => setIsOnline(false);
    window.addEventListener('online', onOnline);
    window.addEventListener('offline', onOffline);
    return () => {
      window.removeEventListener('online', onOnline);
      window.removeEventListener('offline', onOffline);
    };
  }, []);

  const handleWarmOffline = async () => {
    setOfflinePack({ status: 'saving', count: 0 });
    try {
      const { warmOfflineAppPack } = await import('../utils/nativeAppBridge');
      const res = await warmOfflineAppPack();
      setOfflinePack({
        status: res?.ok ? 'ready' : 'error',
        count: Number(res?.cachedCount || 0),
      });
    } catch {
      setOfflinePack({ status: 'error', count: 0 });
    }
  };
  const checkLatestVersion = async () => {
    setVersionCheck({ status: 'checking' });
    const result = await checkForLatestAppVersion();
    setAppVersion(getInstalledAppVersion());
    if (result?.status === 'latest') {
      setVersionCheck({ status: 'latest', installed: result.installed });
    } else if (result?.status === 'available') {
      setVersionCheck({ status: 'available', installed: result.installed, latest: result.latest });
    } else {
      setVersionCheck({ status: 'error' });
    }
  };

  useEffect(() => {
    if (isDesktop || !open) return undefined;
    const onKey = (e) => {
      if (e.key === 'Escape') onClose?.();
    };
    window.addEventListener('keydown', onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', onKey);
      document.body.style.overflow = prev;
    };
  }, [open, onClose, isDesktop]);

  const toggleDark = () => setTheme(dark ? 'light' : 'dark');
  const closePanel = () => {
    if (!isDesktop) onClose?.();
  };
  const startPanelUpdate = () => {
    closePanel();
    startAppUpdateFromPanel();
  };
  const go = (action) => {
    closePanel();
    onNavigate?.(action);
  };
  const run = (fn) => {
    closePanel();
    fn?.();
  };
  const openAccount = () => run(user ? onOpenDashboard : onOpenAuth);

  // Real progress metrics for the top streak/readiness widget
  const attempts = useMemo(
    () =>
      Object.values(attemptSummaries || {})
        .filter(Boolean)
        .sort((a, b) => (b.timestamp || 0) - (a.timestamp || 0)),
    [attemptSummaries]
  );
  const realAttempts = attempts.length > 0;
  const avgAccuracy = realAttempts
    ? Math.round(attempts.reduce((s, a) => s + (a.accuracy || 0), 0) / attempts.length)
    : 0;
  const streak = studyStreak?.currentStreak || 0;
  const completedBarPct = realAttempts ? Math.min(100, Math.max(8, avgAccuracy)) : 0;

  const session = (savedSessions || []).find((s) => s?.testId && (s.kind || 'mock') === 'mock');
  const sessionTitle =
    session?.testTitle ||
    session?.testSnapshot?.title ||
    railwayTests.find((t) => t.id === session?.testId)?.title ||
    '';

  const displayName = profile?.full_name || user?.email?.split('@')[0] || '';
  const contributorPanel = useMyContributorPanel(user?.id || profile?.id);

  const isActive = (tab) => {
    if (!tab) return false;
    return activeTab === tab || String(activeTab).startsWith(`${tab}/`);
  };

  const isCompactRail = isDesktop && railCompact;

  const NavItem = ({ icon: Icon, label, tab, badge, dot, onClick, compact = false }) => {
    const active = isActive(tab);
    return (
      <button
        type="button"
        onClick={onClick}
        aria-current={active ? 'page' : undefined}
        title={label}
        className={`w-full flex items-center gap-2 px-2.5 rounded-xl text-left font-semibold transition-colors cursor-pointer touch-manipulation ${
          compact ? 'min-h-[34px] py-1 text-[12.5px]' : 'min-h-[36px] py-1.5 text-[13px]'
        } ${
          active
            ? 'bg-white text-[#0C2340] shadow-sm dark:bg-[#2563EB] dark:text-white'
            : 'text-slate-200 hover:bg-white/10 hover:text-white'
        }`}
      >
        <Icon
          className={`w-[16px] h-[16px] shrink-0 ${active ? 'text-[#2563EB] dark:text-white' : 'text-sky-200/80 dark:text-slate-400'}`}
          aria-hidden="true"
        />
        <span className="flex-1 min-w-0 whitespace-nowrap truncate">{label}</span>
        {dot && <span className="w-1.5 h-1.5 rounded-full bg-[#EF4444] shrink-0" aria-hidden="true" />}
        {badge && (
          <span
            className={`shrink-0 rounded-full px-1.5 py-0.5 text-[10px] leading-none font-bold tracking-tight tabular-nums whitespace-nowrap ${
              active ? 'bg-[#EFF6FF] text-[#1D4ED8] dark:bg-white/20 dark:text-white' : getDarkRailBadgeClass(badge)
            }`}
          >
            {badge}
          </span>
        )}
      </button>
    );
  };

  // Oliveboard-style slim icon-only vertical rail body (desktop compact mode)
  const compactRailItems = [
    { icon: Home, label: 'Home', tab: 'home', onClick: () => go({ tab: 'home', search: '' }) },
    { icon: ClipboardList, label: 'Tests', tab: 'mock-tests', onClick: () => go({ tab: 'mock-tests', search: '' }) },
    { icon: FileText, label: 'PYQs', tab: 'pyq-explorer', onClick: () => go({ tab: 'pyq-explorer', search: '' }) },
    { icon: KeyRound, label: 'Key Rank', tab: 'tools/rrb-answer-key-calculator', onClick: () => go({ tab: 'tools/rrb-answer-key-calculator', search: '' }) },
    { icon: Radio, label: 'Live', tab: 'live-tests', dot: true, onClick: () => go({ tab: 'live-tests', search: '' }) },
    { icon: BookOpen, label: 'Notes', tab: 'super-coaching', onClick: () => go({ tab: 'super-coaching', hubMode: 'home' }) },
    { icon: Zap, label: 'Quiz', tab: 'daily-quiz', onClick: () => go({ tab: 'daily-quiz', search: '' }) },
    { icon: Trophy, label: 'Ranks', tab: 'leaderboard', onClick: () => go({ tab: 'leaderboard', search: '' }) },
    { icon: FileDown, label: 'PDFs', tab: 'free-pdfs', onClick: () => go({ tab: 'free-pdfs', search: '' }) },
    { icon: Wrench, label: 'Tools', tab: 'tools', onClick: () => go({ tab: 'tools', search: '' }) },
  ];

  const compactRailBody = (
    <div className="flex flex-col h-full bg-[#0C2340] dark:bg-[#09090B] text-slate-100 rp-keep-dark border-r border-[#17365A] dark:border-[#27272A] items-center py-3 px-1.5 gap-2">
      <button
        type="button"
        onClick={() => go({ tab: 'home', search: '' })}
        title="RailwayPrep Home"
        aria-label="RailwayPrep Home"
        className="w-10 h-10 rounded-xl overflow-hidden shadow-sm cursor-pointer shrink-0"
      >
        <img src="/logo.webp" alt="" aria-hidden="true" width="40" height="40" className="w-10 h-10 object-cover" />
      </button>

      <button
        type="button"
        onClick={toggleRailCompact}
        aria-label="Expand sidebar"
        title="Expand sidebar"
        className="w-9 h-7 rounded-lg bg-white/10 hover:bg-white/20 text-sky-100 flex items-center justify-center cursor-pointer transition-colors shrink-0"
      >
        <ChevronRight className="w-4 h-4" aria-hidden="true" />
      </button>

      <nav aria-label="Compact workspace navigation" className="flex-1 w-full overflow-y-auto overscroll-contain flex flex-col items-center gap-1 py-1">
        {compactRailItems.map(({ icon: Icon, label, tab, dot, onClick }) => {
          const active = isActive(tab);
          return (
            <button
              key={tab}
              type="button"
              onClick={onClick}
              title={label}
              aria-label={label}
              aria-current={active ? 'page' : undefined}
              className={`relative w-full py-2 px-1 rounded-xl flex flex-col items-center justify-center gap-1 transition-colors cursor-pointer ${
                active
                  ? 'bg-white text-[#0C2340] shadow-sm dark:bg-[#2563EB] dark:text-white'
                  : 'text-sky-100/85 hover:bg-white/10 hover:text-white'
              }`}
            >
              {dot && !active && (
                <span className="absolute top-1.5 right-2.5 w-1.5 h-1.5 rounded-full bg-[#EF4444]" aria-hidden="true" />
              )}
              <Icon className={`w-[18px] h-[18px] shrink-0 ${active ? 'text-[#2563EB] dark:text-white' : ''}`} aria-hidden="true" />
              <span className="text-[10px] font-semibold leading-none tracking-tight truncate max-w-full">
                {label}
              </span>
            </button>
          );
        })}
      </nav>

      <div className="w-full pt-2 border-t border-white/10 flex flex-col items-center gap-1.5 shrink-0">
        {!hasPassPro && (
          <button
            type="button"
            onClick={() => run(() => onOpenPassPro?.(null))}
            title="Upgrade Pass Pro — ₹49"
            aria-label="Upgrade Pass Pro — ₹49"
            className="w-full py-2 rounded-xl bg-[#F59E0B] hover:bg-[#D97706] text-[#0F172A] flex flex-col items-center justify-center gap-0.5 cursor-pointer transition-colors"
          >
            <Crown className="w-4 h-4" aria-hidden="true" />
            <span className="text-[10px] font-bold leading-none">₹49</span>
          </button>
        )}
        <button
          type="button"
          onClick={openAccount}
          title={user ? 'Dashboard & Settings' : 'Account & Settings'}
          aria-label={user ? 'Dashboard & Settings' : 'Account & Settings'}
          className="w-full py-1.5 rounded-xl text-sky-100/85 hover:bg-white/10 hover:text-white flex flex-col items-center justify-center gap-1 cursor-pointer transition-colors"
        >
          <Settings className="w-[17px] h-[17px]" aria-hidden="true" />
          <span className="text-[10px] font-medium leading-none">{user ? 'Profile' : 'Login'}</span>
        </button>
        {user && onLogout && (
          <button
            type="button"
            onClick={() => run(onLogout)}
            title="Logout"
            aria-label="Logout"
            className="w-full py-1.5 rounded-xl text-red-200 hover:bg-red-500/20 hover:text-white flex flex-col items-center justify-center gap-1 cursor-pointer transition-colors"
          >
            <LogOut className="w-[17px] h-[17px]" aria-hidden="true" />
            <span className="text-[10px] font-medium leading-none">Logout</span>
          </button>
        )}
      </div>
    </div>
  );

  const panelBody = (
    <div className="flex flex-col h-full bg-[#0C2340] dark:bg-[#09090B] text-slate-100 rp-keep-dark border-r border-[#17365A] dark:border-[#27272A]">
      {/* Brand Row */}
      <div className="px-3.5 pt-3 pb-2 flex items-center justify-between gap-2 shrink-0">
        <button
          type="button"
          onClick={() => go({ tab: 'home', search: '' })}
          className="flex items-center gap-2.5 text-left cursor-pointer"
        >
          <img
            src="/logo.webp"
            alt=""
            aria-hidden="true"
            width="32"
            height="32"
            className="w-8 h-8 rounded-lg object-cover shadow-sm"
          />
          <div>
            <p className="font-display text-[15.5px] font-extrabold tracking-tight text-white leading-none">
              RailwayPrep <span className="text-[#FCD34D]">PRO</span>
            </p>
            <p className="text-[10.5px] font-medium text-sky-200/80 dark:text-slate-400 mt-0.5 truncate max-w-[140px]">
              {user ? displayName : 'RRB Selection Suite'}
            </p>
          </div>
        </button>
        {isDesktop ? (
          <button
            type="button"
            onClick={toggleRailCompact}
            aria-label="Collapse to icon rail"
            title="Collapse to icon rail"
            className="w-8 h-8 rounded-lg bg-white/10 text-sky-100 hover:bg-white/20 hover:text-white flex items-center justify-center cursor-pointer transition-colors"
          >
            <ChevronLeft className="w-4 h-4" aria-hidden="true" />
          </button>
        ) : (
          <button
            type="button"
            onClick={onClose}
            aria-label="Close side panel"
            className="w-8 h-8 rounded-lg bg-white/10 text-sky-100 hover:text-white flex items-center justify-center cursor-pointer"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        )}
      </div>

      {/* Top Streak & Readiness Progress Box */}
      <div className="px-3 pb-2 shrink-0">
        <div className="rounded-xl bg-white/[0.06] dark:bg-[#18181B] border border-white/10 p-2.5 space-y-1.5">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 min-w-0">
              <span className="w-7 h-7 rounded-lg bg-[#2563EB]/25 text-[#60A5FA] inline-flex items-center justify-center shrink-0">
                <Flame className="w-4 h-4" aria-hidden="true" />
              </span>
              <div className="min-w-0">
                <p className="text-[12px] font-extrabold text-white leading-tight truncate">
                  {streak > 0 ? `${streak}-Day Streak` : 'Start Study Streak'}
                </p>
                <p className="text-[10.5px] text-sky-200/80 dark:text-slate-400 truncate tabular-nums">
                  {realAttempts ? `${attempts.length} Mocks · ${avgAccuracy}% Acc` : 'No tests attempted yet'}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={openAccount}
              className="text-[10.5px] font-bold text-[#FCD34D] hover:underline cursor-pointer shrink-0"
            >
              {user ? 'Profile' : 'Free Login'}
            </button>
          </div>

          <div className="h-1.5 rounded-full bg-black/30 overflow-hidden" role="progressbar" aria-valuenow={completedBarPct} aria-valuemin={0} aria-valuemax={100}>
            <div
              className="h-full rounded-full transition-all duration-300 bg-[#10B981]"
              style={{ width: `${Math.max(realAttempts ? 8 : 0, completedBarPct)}%` }}
            />
          </div>

          {session && (
            <button
              type="button"
              disabled={Boolean(loadingTestId)}
              onClick={() => run(() => onResumeTest?.(session.testId))}
              className="w-full py-1.5 px-2.5 rounded-lg bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-[11px] font-bold flex items-center justify-between gap-2 cursor-pointer rp-keep-white"
            >
              <span className="truncate">{sessionTitle}</span>
              <span className="shrink-0 uppercase tracking-wide">Resume</span>
            </button>
          )}
        </div>
      </div>

      {/* Scrollable Navigation Links */}
      <div className="flex-1 overflow-y-auto overscroll-contain px-3 space-y-1 pb-3">
        <nav aria-label="Main workspace navigation" className="space-y-0.5">
          {pinnedItems.length > 0 && (
            <div className="mb-2 pb-2 border-b border-white/10 space-y-0.5">
              <p className="px-3 pt-1 pb-1 text-[10px] font-bold uppercase tracking-wider text-[#FCD34D]">
                My Target Exams ({pinnedItems.length})
              </p>
              {pinnedItems.map((pi) => (
                <NavItem
                  key={pi.key}
                  icon={Target}
                  label={pi.label}
                  badge={pi.board === 'ssc' ? 'SSC' : pi.board === 'railway' ? 'RRB' : null}
                  onClick={() => go(pi.action)}
                />
              ))}
            </div>
          )}

          <p className="px-3 pt-1 pb-1 text-[10px] font-bold uppercase tracking-wider text-slate-400">
            Workspace
          </p>
          <NavItem icon={Home} label="Dashboard" tab="home" onClick={() => go({ tab: 'home', search: '' })} />
          <NavItem
            icon={ClipboardList}
            label="Mock Tests"
            tab="mock-tests"
            badge={`${TEST_COUNT_LABEL}`}
            onClick={() => go({ tab: 'mock-tests', search: '' })}
          />
          <NavItem
            icon={FileText}
            label="PYQ Bank"
            tab="pyq-explorer"
            badge={`${PYQ_COUNT_LABEL}`}
            onClick={() => go({ tab: 'pyq-explorer', search: '' })}
          />
          <NavItem
            icon={KeyRound}
            label="Answer Key Checker"
            tab="tools/rrb-answer-key-calculator"
            badge="⚡ TRENDING"
            onClick={() => go({ tab: 'tools/rrb-answer-key-calculator', search: '' })}
          />
          <NavItem
            icon={Radio}
            label="Live Contest"
            tab="live-tests"
            badge="🔥 HOT"
            dot
            onClick={() => go({ tab: 'live-tests', search: '' })}
          />
          <NavItem
            icon={BookOpen}
            label="Study Notes"
            tab="super-coaching"
            badge="✨ NEW"
            onClick={() => go({ tab: 'super-coaching', hubMode: 'home' })}
          />
          <NavItem
            icon={Zap}
            label="Daily Quiz"
            tab="daily-quiz"
            onClick={() => go({ tab: 'daily-quiz', search: '' })}
          />
          <NavItem
            icon={FileDown}
            label="Free PDFs"
            tab="free-pdfs"
            badge="FREE"
            onClick={() => go({ tab: 'free-pdfs', search: '' })}
          />
          <NavItem
            icon={TrendingUp}
            label="My Progress"
            tab="ai-personal-mock"
            onClick={() => (user ? run(onOpenDashboard) : go({ tab: 'ai-personal-mock', search: '' }))}
          />
          <NavItem
            icon={Wrench}
            label="All Tools"
            tab="tools"
            onClick={() => go({ tab: 'tools', search: '' })}
          />

          {/* Collapsible Exam Directories: Railway & SSC stay strictly separate and calm */}
          <div className="pt-2 mt-1 border-t border-white/10">
            <button
              type="button"
              onClick={() => setShowRrbGroup((v) => !v)}
              aria-expanded={showRrbGroup}
              className="w-full px-3 py-1.5 flex items-center justify-between text-[11px] font-bold uppercase tracking-wider text-slate-300 hover:text-white cursor-pointer"
            >
              <span>Railway Exams (7)</span>
              {showRrbGroup ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
            </button>
            {showRrbGroup && (
              <div className="mt-0.5 space-y-0.5 pl-0.5">
                <NavItem icon={ClipboardList} label="RRB NTPC" tab="rrb-ntpc" onClick={() => go({ tab: 'mock-tests', search: '?exam=ntpc-grad' })} />
                <NavItem icon={ClipboardList} label="RRB ALP" tab="rrb-alp" onClick={() => go({ tab: 'mock-tests', search: '?exam=alp' })} />
                <NavItem icon={ClipboardList} label="RRB Group D" tab="rrb-group-d" onClick={() => go({ tab: 'mock-tests', search: '?exam=groupd' })} />
                <NavItem icon={ClipboardList} label="RRB Technician" tab="rrb-technician" onClick={() => go({ tab: 'mock-tests', search: '?exam=tech3' })} />
                <NavItem icon={ClipboardList} label="RRB JE" tab="rrb-je" onClick={() => go({ tab: 'mock-tests', search: '?exam=je' })} />
                <NavItem icon={ShieldCheck} label="RPF Constable & SI" tab="rrb-rpf" onClick={() => go({ tab: 'mock-tests', search: '?exam=rpf' })} />
                <NavItem icon={MapPin} label="21 RRB Zones" tab="rrb" onClick={() => go({ tab: 'rrb', search: '' })} />
              </div>
            )}
          </div>

          <div className="pt-1">
            <button
              type="button"
              onClick={() => setShowSscGroup((v) => !v)}
              aria-expanded={showSscGroup}
              className="w-full px-3 py-1.5 flex items-center justify-between text-[11px] font-bold uppercase tracking-wider text-slate-300 hover:text-white cursor-pointer"
            >
              <span>SSC Exams (13)</span>
              {showSscGroup ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
            </button>
            {showSscGroup && (
              <div className="mt-0.5 space-y-0.5 pl-0.5">
                <NavItem icon={ShieldCheck} label="SSC GD Constable" tab="ssc-gd" onClick={() => go({ tab: 'ssc-gd', search: '' })} />
                <NavItem icon={ShieldCheck} label="SSC MTS & Havaldar" tab="ssc-mts" onClick={() => go({ tab: 'ssc-mts', search: '' })} />
                <NavItem icon={ShieldCheck} label="SSC CGL Tier-I" tab="ssc-cgl-tier-1" onClick={() => go({ tab: 'ssc-cgl-tier-1', search: '' })} />
                <NavItem icon={ShieldCheck} label="SSC CGL Tier-II" tab="ssc-cgl-tier-2" onClick={() => go({ tab: 'ssc-cgl-tier-2', search: '' })} />
                <NavItem icon={ShieldCheck} label="SSC CHSL (Tier-I + II)" tab="ssc-chsl" onClick={() => go({ tab: 'ssc-chsl', search: '' })} />
                <NavItem icon={ShieldCheck} label="Delhi Police Constable" tab="ssc-delhi-police-constable" onClick={() => go({ tab: 'ssc-delhi-police-constable', search: '' })} />
                <NavItem icon={ShieldCheck} label="SSC Selection Post" tab="ssc-selection-post" onClick={() => go({ tab: 'ssc-selection-post', search: '' })} />
                <NavItem icon={ShieldCheck} label="SSC Stenographer" tab="ssc-stenographer" onClick={() => go({ tab: 'ssc-stenographer', search: '' })} />
                <NavItem icon={ShieldCheck} label="SSC JE (CE/EE/ME)" tab="ssc-je" onClick={() => go({ tab: 'ssc-je', search: '' })} />
                <NavItem icon={ShieldCheck} label="SSC SI DP & CAPF" tab="ssc-si-delhi-police-capf" onClick={() => go({ tab: 'ssc-si-delhi-police-capf', search: '' })} />
                <NavItem icon={ShieldCheck} label="SSC JHT Translators" tab="ssc-jht" onClick={() => go({ tab: 'ssc-jht', search: '' })} />
                <NavItem icon={ShieldCheck} label="Delhi Police HC" tab="ssc-delhi-police-head-constable" onClick={() => go({ tab: 'ssc-delhi-police-head-constable', search: '' })} />
                <NavItem icon={ShieldCheck} label="Delhi Police Driver" tab="ssc-delhi-police-driver" onClick={() => go({ tab: 'ssc-delhi-police-driver', search: '' })} />
              </div>
            )}
          </div>
        </nav>

        {/* Expandable More Practice & Account Controls */}
        <div className="pt-2">
          <button
            type="button"
            onClick={() => setShowMoreNav((v) => !v)}
            className="w-full px-3 py-1.5 flex items-center justify-between text-[11px] font-bold uppercase tracking-wider text-slate-400 hover:text-white cursor-pointer"
          >
            <span>More Tools &amp; Preferences</span>
            {showMoreNav ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
          </button>

          {showMoreNav && (
            <div className="mt-1 space-y-1 pl-0.5">
              <NavItem
                icon={Newspaper}
                label="Current Affairs"
                tab="current-affairs"
                badge="⚡ TRENDING"
                onClick={() => go({ tab: selectedLang === 'hi' ? 'hi/current-affairs' : 'current-affairs', search: '' })}
              />
              <NavItem
                icon={Target}
                label="Cutoff Predictor"
                tab="cutoff-predictor"
                onClick={() => go({ tab: 'cutoff-predictor', search: '' })}
              />
              <NavItem
                icon={BarChart3}
                label="Shift-wise Analysis"
                tab="shift-wise-marks-analysis"
                onClick={() => go({ tab: 'shift-wise-marks-analysis', search: '' })}
              />
              <NavItem
                icon={Users}
                label="Friends Group Test"
                tab="group-test"
                badge="✨ NEW"
                onClick={() => go({ tab: 'group-test', search: '' })}
              />
              <NavItem
                icon={Trophy}
                label="Leaderboard"
                tab="leaderboard"
                badge="🎁 PRIZES"
                onClick={() => go({ tab: 'leaderboard', search: '' })}
              />
              <NavItem
                icon={PenLine}
                label="Mistake Diary"
                onClick={() => run(onOpenMistakes)}
              />
              <NavItem
                icon={Megaphone}
                label="Admit Card Links"
                tab="tools/rrb-admit-card-links"
                onClick={() => go({ tab: 'tools/rrb-admit-card-links', search: '' })}
              />
              <NavItem
                icon={Gift}
                label="Refer & Earn"
                onClick={() => run(() => onOpenPassPro?.('referral'))}
              />
              {isUserAdmin(user) && (
                <NavItem
                  icon={ShieldCheck}
                  label="Admin Panel"
                  tab="admin"
                  onClick={() => go({ tab: 'admin', search: '' })}
                />
              )}

              {/* Language & Theme quick row */}
              <div className="mt-2 rounded-xl bg-white/[0.06] dark:bg-[#18181B] border border-white/10 p-2.5 space-y-2">
                <div className="flex items-center justify-between text-xs text-slate-200">
                  <span className="inline-flex items-center gap-1.5 font-semibold">
                    <Languages className="w-3.5 h-3.5 text-sky-200/80" /> Language
                  </span>
                  <div className="inline-flex rounded-lg bg-black/30 p-0.5">
                    {['en', 'hi'].map((l) => (
                      <button
                        key={l}
                        type="button"
                        onClick={() => setSelectedLang?.(l)}
                        className={`px-2 py-0.5 rounded text-[11px] font-bold cursor-pointer ${
                          selectedLang === l ? 'bg-[#2563EB] text-white' : 'text-slate-300'
                        }`}
                      >
                        {l.toUpperCase()}
                      </button>
                    ))}
                  </div>
                </div>
                <div className="flex items-center justify-between text-xs text-slate-200">
                  <span className="inline-flex items-center gap-1.5 font-semibold">
                    <Moon className="w-3.5 h-3.5 text-sky-200/80" /> Dark Theme
                  </span>
                  <button
                    type="button"
                    role="switch"
                    aria-checked={dark}
                    aria-label="Dark theme for whole website"
                    onClick={toggleDark}
                    className={`relative w-10 h-5 rounded-full transition-colors cursor-pointer ${
                      dark ? 'bg-[#2563EB]' : 'bg-[#334155]'
                    }`}
                  >
                    <span
                      className={`absolute top-0.5 w-4 h-4 rounded-full bg-white transition-all ${
                        dark ? 'left-[22px]' : 'left-[2px]'
                      }`}
                    />
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Bottom Pass Pro Slate-Navy Card & Support Footer */}
      <div className="px-2.5 pb-2.5 pt-1.5 border-t border-white/10 space-y-1.5 shrink-0">
        {hasPassPro && profile ? (
          <div className="rounded-xl bg-white/[0.06] dark:bg-[#18181B] border border-white/10 p-2.5 space-y-1">
            <div className="flex items-center justify-between gap-1.5">
              <PassTypeBadge profile={profile} />
              <ContributorRoleBadge role={contributorPanel?.role} badge={contributorPanel?.badge} short />
            </div>
            <PassDaysRemaining profile={profile} variant="dark" />
          </div>
        ) : (
          <div className="rounded-xl bg-white/[0.06] dark:bg-[#18181B] border border-white/15 p-2.5 space-y-1.5">
            <div className="flex items-center justify-between gap-1">
              <span className="px-1.5 py-0.5 rounded bg-[#F59E0B] text-[#0F172A] text-[10px] font-bold tracking-wide">
                PRO
              </span>
              <span className="text-[10.5px] font-semibold text-sky-100/90 dark:text-slate-300 tabular-nums">
                <span className="line-through opacity-60 mr-1">₹99</span>₹49 · 18M
              </span>
            </div>
            <p className="text-[11.5px] font-bold text-white leading-tight truncate">
              {TEST_COUNT_LABEL} Mocks &amp; {PYQ_COUNT_LABEL} PYQs
            </p>
            <button
              type="button"
              onClick={() => run(() => onOpenPassPro?.(null))}
              className="w-full min-h-[32px] rounded-lg bg-[#F59E0B] hover:bg-[#D97706] text-[#0F172A] text-[11.5px] font-bold cursor-pointer transition-colors"
            >
              Upgrade to Pass Pro
            </button>
          </div>
        )}

        <div className="space-y-0.5">
          <NavItem compact icon={Settings} label={user ? 'Dashboard & Settings' : 'Account & Settings'} onClick={openAccount} />
          <NavItem compact icon={HelpCircle} label="Help & Support" tab="support" onClick={() => go({ tab: 'support', search: '' })} />
          <div className="flex items-center justify-between gap-2 px-2 pt-1 pb-0.5">
            <span className="text-[10px] font-bold uppercase tracking-wide text-slate-400">Follow us</span>
            <div className="flex items-center gap-1.5">
            {[
              { label: 'RailwayPrep on Telegram', href: MONETIZATION_CONFIG.community?.telegramChannelUrl, Icon: Send, bg: 'bg-[#229ED9] hover:bg-[#1B8AC2]' },
              { label: 'RailwayPrep on YouTube', href: MONETIZATION_CONFIG.community?.youtubeChannelUrl, Icon: YoutubeIcon, bg: 'bg-[#FF0000] hover:bg-[#D90000]' },
              { label: 'RailwayPrep on Facebook', href: MONETIZATION_CONFIG.community?.facebookPageUrl, Icon: FacebookIcon, bg: 'bg-[#1877F2] hover:bg-[#1466D6]' },
            ].filter((s) => s.href).map(({ label, href, Icon, bg }) => (
              <a
                key={label}
                href={href}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={label}
                title={label}
                className={`inline-flex items-center justify-center w-8 h-8 rounded-lg ${bg} text-white transition-colors rp-keep-white`}
              >
                <Icon className="w-3.5 h-3.5 text-white" aria-hidden="true" />
              </a>
            ))}
            </div>
          </div>
          {!isAndroidApp() && (
            <NavItem
              compact
              icon={Smartphone}
              label="Install Web App (PWA)"
              badge="FREE"
              onClick={() => {
                if (canInstallApp && onInstallApp) {
                  run(() => onInstallApp());
                } else {
                  window.location.href = '/app';
                }
              }}
            />
          )}
        </div>

        {isAndroidApp() && (
          <div className="pt-2 space-y-1.5 text-center border-t border-white/10 mt-1">
            <div className="flex items-center justify-between text-[11px] px-1">
              <span className="text-slate-300 font-semibold">{appVersion ? `App v${appVersion}` : 'Android App'}</span>
              <span className={`font-bold ${isOnline ? 'text-[#34D399]' : 'text-[#FCD34D]'}`}>
                {isOnline ? '● Online Sync' : '● Offline Mode'}
              </span>
            </div>
            <button
              type="button"
              onClick={handleWarmOffline}
              disabled={offlinePack.status === 'saving'}
              className="w-full min-h-[34px] rounded-lg bg-white/10 hover:bg-white/15 border border-white/10 text-slate-100 text-xs font-bold cursor-pointer disabled:opacity-60 transition-colors"
            >
              {offlinePack.status === 'saving'
                ? 'Saving Offline Pack…'
                : offlinePack.status === 'ready'
                  ? `Offline Pack Ready (${offlinePack.count} files ✓)`
                  : 'Save Offline Study Pack'}
            </button>
            <button
              type="button"
              onClick={checkLatestVersion}
              disabled={versionCheck.status === 'checking'}
              className="w-full min-h-[34px] rounded-lg bg-white/10 hover:bg-white/15 text-slate-100 text-xs font-bold cursor-pointer disabled:opacity-60 transition-colors"
            >
              {versionCheck.status === 'checking'
                ? 'Checking updates…'
                : versionCheck.status === 'latest'
                  ? 'Latest Version Installed ✓'
                  : 'Check for App Update'}
            </button>
            {versionCheck.status === 'available' && (
              <button
                type="button"
                onClick={startPanelUpdate}
                className="w-full min-h-[34px] rounded-lg bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-xs font-bold cursor-pointer"
              >
                Update Now (v{versionCheck.latest})
              </button>
            )}
          </div>
        )}
        {user && onLogout && (
          <button
            type="button"
            onClick={() => run(onLogout)}
            className="w-full min-h-[40px] mt-1 rounded-xl border border-[#EF4444]/50 bg-[#EF4444]/10 hover:bg-[#EF4444]/20 text-[#FCA5A5] hover:text-white text-[13.5px] font-bold flex items-center justify-center gap-2 cursor-pointer touch-manipulation transition-colors"
          >
            <LogOut className="w-4 h-4" aria-hidden="true" />
            <span>Logout</span>
          </button>
        )}
      </div>
    </div>
  );

  if (isDesktop) {
    // Closed: render nothing. The header hamburger is the one menu
    // entry point (no vertical edge tab over the content).
    if (!open) return null;

    return (
      <aside
        aria-label="RailwayPrep menu"
        className={`rp-desktop-sidebar hidden lg:flex sticky top-0 h-screen shrink-0 flex-col print:hidden transition-[width] duration-200 ${
          isCompactRail ? 'w-[76px]' : 'w-[264px]'
        }`}
      >
        {isCompactRail ? compactRailBody : panelBody}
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
        className={`absolute inset-0 bg-[#041024]/60 transition-opacity duration-300 cursor-pointer ${
          open ? 'opacity-100' : 'opacity-0'
        }`}
      />
      <aside
        role="dialog"
        aria-modal="true"
        aria-label="RailwayPrep menu"
        className={`rp-app-drawer absolute left-0 top-0 bottom-0 w-[88vw] max-w-[324px] flex flex-col shadow-[20px_0_50px_rgba(0,0,0,0.4)] transition-transform duration-300 ${
          open ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        {panelBody}
      </aside>
    </div>
  );
}
