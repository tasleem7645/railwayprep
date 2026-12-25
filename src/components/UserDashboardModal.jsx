import React, { useState, useEffect, useMemo } from 'react';
import {
  X, User, Crown, LogOut, Trophy, Clock, CheckCircle2, XCircle,
  ShieldCheck, RefreshCw, Sparkles, Calendar, AlertCircle,
  Copy, Check, Share2, Send, Gift, Users, Flame, Flag, Trash2,
  BarChart3, Target, Cloud, TrendingUp, Eye, Zap, Download, Printer,
  Bell, WifiOff, AlertTriangle, Wallet, Bookmark, ChevronRight, Settings,
  NotebookPen, ClipboardList, ArrowLeftRight, Moon, Sun, KeyRound, Mail
} from 'lucide-react';
import { getStoredTheme, setTheme, THEME_EVENT } from '../utils/theme';
import { supabase, isUserAdmin } from '../lib/supabaseClient';
import { classifyPayment, countActionablePending, paymentReference } from '../utils/paymentState';
import { computeWalletCheckoutQuote, getEffectiveWalletBalance } from '../utils/studyWallet';
import { STREAK_BADGES, getStudyStreak } from '../utils/studyStreak';
import { FEATURED_HOME_TESTS, HOME_CATALOG_COUNTS, loadFullRailwayTests } from '../data/featuredHomeTests';
import { getLiveLockState } from '../utils/liveMixedPaper';
import { analyzeWeakTopics, readTopicStats } from '../utils/topicPerformance';
import { loadPyqProgress } from '../utils/pyqProgress';
import ProgressBar from './ProgressBar';
import { pctOf, chaptersReadingProgress, revisionDueChapters } from '../utils/progressSummary';
import { loadReadingProgressMap } from '../utils/readingProgress';
import { loadAttemptSummaries } from '../utils/testAttemptTracker';
import { MATHS_CHAPTER_CATALOG } from '../data/maths/mathsCatalog';
import { NCERT_CHAPTER_CATALOG } from '../data/ncert/ncertCatalog';
import { pushStudyStateToCloud, getLocalCloudPayload } from '../utils/cloudStudySync';
import { readAllSpeedProfiles } from '../utils/speedAnalytics';
import {
  EXAM_TRACK_OPTIONS,
  GEAR_LEVEL_OPTIONS,
  computeExamReadinessScore,
  normalizeExamKey,
} from '../utils/questionTelemetry';
import { downloadPaymentReceiptPng, printPaymentReceiptPdf } from '../utils/paymentReceiptGenerator';
import { enableExamPushAlerts } from '../utils/webPushHelper';
import AiInlineActionCard from './AiInlineActionCard';
import { ServiceHub, ServiceBackBar } from './ServiceHub';
import StreakCard from './StreakCard';
import { ScoreGraph, FriendsPanel, PointsPassExtras, SettingsExtras } from './UserPanelExtras';
import PassDaysRemaining from './PassDaysRemaining';
import EmailLogPanel from './EmailLogPanel';
import ReferralCreditPanel from './ReferralCreditPanel';
import PassTypeBadge from './PassTypeBadge';
import ContributorRoleBadge, { useMyContributorPanel } from './ContributorRoleBadge';
import { resolvePassType } from '../utils/passType';
import ExamPreferencePicker from './ExamPreferencePicker';
import { loadExamPreferences, saveExamPreferences, sanitizeExamPreferences, examById } from '../utils/examPreferences';
import {
  PROFILE_ZONE_OPTIONS,
  PROFILE_CATEGORY_OPTIONS,
  PROFILE_GENDER_OPTIONS,
  PREFER_NOT_TO_SAY,
} from '../utils/profileLeaderboardOptions';
import { trackEvent } from '../analytics';
import {
  exportIncomeProofCsv,
  exportUsersCrmCsv,
  printIncomeProofStatementPdf,
  formatIstDateTime,
} from '../utils/incomeLedgerExport';

const maskEmail = (email) => {
  if (!email || !email.includes('@')) return 'aspirant@***';
  const [name, domain] = email.split('@');
  const visible = name.slice(0, 2);
  return `${visible}${'*'.repeat(Math.max(2, Math.min(4, name.length - 2)))}@${domain}`;
};

/**
 * Nested checker-style selectable tiles for dashboard selectors:
 * grouped tiles (icon, title, one line, badge); the selected tile
 * carries a check badge. Selection stays one tap, as before.
 */
function OptionTiles({ label, options, value, onChange, ariaLabel }) {
  return (
    <div className="space-y-2.5">
      <h4 className="text-[11px] font-black uppercase tracking-wider text-[#C24E0A] dark:text-[#FB923C]">{label}</h4>
      <div className="grid grid-cols-2 gap-2.5" role="group" aria-label={ariaLabel || label}>
        {options.map((o) => {
          const Icon = o.icon;
          const selected = value === o.value;
          return (
            <button
              key={o.value}
              type="button"
              aria-pressed={selected}
              disabled={o.disabled}
              onClick={() => onChange(o.value)}
              className={`rounded-2xl border p-3.5 shadow-xs text-left w-full min-w-0 cursor-pointer transition-colors disabled:opacity-60 ${
                selected
                  ? 'bg-[#FFF7F0] dark:bg-[#1B2230] border-[#EA580C]'
                  : 'bg-white dark:bg-[#141822] border-[#DFE3E8] dark:border-[#252B3B] hover:border-[#EA580C]/50 active:bg-[#F7F9FB] dark:active:bg-[#1A202E]'
              }`}
            >
              <span className="flex items-start justify-between gap-2">
                <span className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${o.tint || 'bg-[#EEF5FC] dark:bg-[#1B2230] text-[#1D6FB8] dark:text-[#38BDF8]'}`}>
                  {Icon ? <Icon className="w-5 h-5" aria-hidden="true" /> : null}
                </span>
                {selected ? (
                  <span className="shrink-0 rounded-full bg-[#ECFDF5] dark:bg-emerald-950/60 text-[#16A34A] dark:text-emerald-300 text-[10px] font-black uppercase tracking-wide px-1.5 py-0.5">Selected</span>
                ) : o.badge ? (
                  <span className="shrink-0 rounded-full bg-[#ECFDF5] dark:bg-emerald-950/60 text-[#16A34A] dark:text-emerald-300 text-[10px] font-black uppercase tracking-wide px-1.5 py-0.5">{o.badge}</span>
                ) : null}
              </span>
              <span className="block mt-2.5 text-[14px] font-extrabold leading-snug text-[#102A43] dark:text-[#F8FAFC]">{o.title}</span>
              <span className="block mt-0.5 text-[12px] leading-snug text-[#5B6570] dark:text-slate-400">{o.desc}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}

export default function UserDashboardModal({
  user,
  profile,
  hasPassPro,
  studyStreak = null,
  cloudSyncState = null,
  onCloudSyncUpdated,
  onReopenAttempt,
  reopeningAttemptId = null,
  onLaunchWeakTopicDrill,
  onLaunchWeakMiniMock,
  onLaunchAdaptiveMock,
  launchingWeakTopicKey = null,
  launchingAdaptive = false,
  onClose,
  onLogout,
  onOpenPassPro,
  onRefreshProfile,
  onNavigateTab = null
}) {
  const streakInfo = studyStreak || getStudyStreak();
  const contributorPanel = useMyContributorPanel(user?.id || profile?.id);
  const isAdmin = isUserAdmin(user);
  const [activeTab, setActiveTab] = useState(() => {
    try {
      const t = new URLSearchParams(window.location.search).get('tab');
      return ['overview', 'analytics', 'history', 'wallet', 'settings', 'admin'].includes(t) ? t : 'overview';
    } catch { return 'overview'; }
  }); // 'overview' | 'analytics' | 'history' | 'wallet' | 'settings' | 'admin'
  // Tab in the URL (replace, never push) so refresh/deep-link reopen the
  // same tab without filling back history with tab presses.
  useEffect(() => {
    try {
      const url = new URL(window.location.href);
      if (activeTab === 'overview') url.searchParams.delete('tab');
      else url.searchParams.set('tab', activeTab);
      window.history.replaceState(window.history.state, '', url);
    } catch {}
  }, [activeTab]);
  const [nestedProfileField, setNestedProfileField] = useState(null);
  const [dashDark, setDashDark] = useState(() => getStoredTheme() === 'dark');
  const bodyRef = React.useRef(null);
  useEffect(() => {
    const onTheme = (e) => setDashDark((e?.detail?.theme || getStoredTheme()) === 'dark');
    window.addEventListener(THEME_EVENT, onTheme);
    return () => window.removeEventListener(THEME_EVENT, onTheme);
  }, []);
  const toggleDashTheme = () => {
    const next = dashDark ? 'light' : 'dark';
    setTheme(next);
    setDashDark(next === 'dark');
  };
  const openSection = (key) => {
    setActiveTab(
      key === 'tests' || key === 'history' ? 'history'
        : key === 'analytics' || key === 'mistake' || key === 'bookmarks' ? 'analytics'
        : key === 'pass' || key === 'points' || key === 'streak' || key === 'friends' || key === 'wallet' ? 'wallet'
        : key === 'settings' || key === 'exams' ? 'settings'
        : key === 'admin' ? 'admin'
        : 'overview'
    );
    setNestedProfileField(null);
    if (bodyRef.current) bodyRef.current.scrollTop = 0;
  };
  const openChangePassword = () => {
    openSection('settings');
    window.setTimeout(() => {
      document.getElementById('change-password-card')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 120);
  };
  const [attempts, setAttempts] = useState([]);
  const [loadingHistory, setLoadingHistory] = useState(false);
  const [syncingCloudNow, setSyncingCloudNow] = useState(false);
  // Leaderboard is automatic for everyone; this is only an opt-out.
  const [leaderboardVisible, setLeaderboardVisible] = useState(profile?.leaderboard_opt_in !== false);
  const [leaderboardSaving, setLeaderboardSaving] = useState(false);

  useEffect(() => {
    setLeaderboardVisible(profile?.leaderboard_opt_in !== false);
  }, [profile?.leaderboard_opt_in]);

  // Zone / category / gender for zone-wise and category-wise leaderboards.
  // Stored on the student's own profile row; 'prefer_not_to_say' (or unset)
  // keeps the student out of filtered rankings. Gender is never displayed.
  const [profileFields, setProfileFields] = useState({
    rrb_zone: profile?.rrb_zone || '',
    category: profile?.category || '',
    gender: profile?.gender || '',
  });
  const [profileFieldsSaving, setProfileFieldsSaving] = useState('');
  const [examPrefs, setExamPrefs] = useState(() => sanitizeExamPreferences(profile?.exam_preferences).length ? sanitizeExamPreferences(profile?.exam_preferences) : loadExamPreferences());
  const [examPrefsNote, setExamPrefsNote] = useState('');
  useEffect(() => {
    const fromProfile = sanitizeExamPreferences(profile?.exam_preferences);
    if (fromProfile.length) setExamPrefs(fromProfile);
  }, [profile?.exam_preferences]);
  const handleExamPrefsChange = async (next) => {
    const clean = sanitizeExamPreferences(next);
    setExamPrefs(clean);
    saveExamPreferences(clean); // homepage updates immediately via event
    setExamPrefsNote('Saved. Your homepage has been updated.');
    if (user?.id) {
      const { error } = await supabase.from('profiles').update({ exam_preferences: clean }).eq('id', user.id);
      if (error) setExamPrefsNote('Saved on this device. Account sync will retry on next login.');
      else if (onRefreshProfile) onRefreshProfile();
    }
  };
  const [profileFieldsNote, setProfileFieldsNote] = useState('');

  useEffect(() => {
    setProfileFields({
      rrb_zone: profile?.rrb_zone || '',
      category: profile?.category || '',
      gender: profile?.gender || '',
    });
  }, [profile?.rrb_zone, profile?.category, profile?.gender]);

  const handleProfileFieldChange = async (field, value) => {
    if (!user?.id || profileFieldsSaving) return;
    const previous = profileFields[field];
    setProfileFields((prev) => ({ ...prev, [field]: value }));
    setProfileFieldsSaving(field);
    setProfileFieldsNote('');
    const { error } = await supabase
      .from('profiles')
      .update({ [field]: value || null })
      .eq('id', user.id);
    if (error) {
      setProfileFields((prev) => ({ ...prev, [field]: previous }));
      setProfileFieldsNote('Could not save. Please try again.');
    } else {
      setProfileFieldsNote('Saved.');
      if (onRefreshProfile) onRefreshProfile();
    }
    setProfileFieldsSaving('');
  };

  const handleToggleLeaderboard = async () => {
    if (!user?.id || leaderboardSaving) return;
    const next = !leaderboardVisible;
    setLeaderboardSaving(true);
    setLeaderboardVisible(next);
    const { error } = await supabase
      .from('profiles')
      .update({ leaderboard_opt_in: next })
      .eq('id', user.id);
    if (error) {
      setLeaderboardVisible(!next);
    } else if (onRefreshProfile) {
      onRefreshProfile();
    }
    setLeaderboardSaving(false);
  };

  const analyticsReport = useMemo(() => {
    let mistakes = [];
    try {
      const parsed = JSON.parse(localStorage.getItem('railwayprep_mistake_notebook') || '[]');
      mistakes = Array.isArray(parsed) ? parsed : [];
    } catch (e) {}
    return analyzeWeakTopics({
      topicStats: readTopicStats(),
      mistakes,
      pyqProgress: loadPyqProgress(),
      testAttempts: attempts,
    });
  }, [attempts, activeTab, cloudSyncState?.syncedAt]);

  const [adaptiveExam, setAdaptiveExam] = useState(() => {
    try {
      const saved = localStorage.getItem('railwayprep_target_exam');
      if (saved) return normalizeExamKey(saved);
    } catch {}
    return normalizeExamKey(profile?.target_exam || 'all');
  });
  const [adaptiveGear, setAdaptiveGear] = useState('hybrid');
  const gearTouchedRef = React.useRef(false);

  const readinessReport = useMemo(() => {
    let mistakes = [];
    try {
      const parsed = JSON.parse(localStorage.getItem('railwayprep_mistake_notebook') || '[]');
      mistakes = Array.isArray(parsed) ? parsed : [];
    } catch {}
    return computeExamReadinessScore({
      testAttempts: attempts,
      weakTopicsReport: analyticsReport,
      speedProfiles: readAllSpeedProfiles(),
      mistakes,
      pyqProgress: loadPyqProgress(),
      targetExam: adaptiveExam,
    });
  }, [attempts, analyticsReport, adaptiveExam, activeTab]);

  useEffect(() => {
    if (!gearTouchedRef.current && readinessReport?.recommendedGear) {
      setAdaptiveGear(readinessReport.recommendedGear);
    }
  }, [readinessReport?.recommendedGear]);

  const handleSelectTargetExam = (examKey) => {
    setAdaptiveExam(examKey);
    try {
      localStorage.setItem('railwayprep_target_exam', examKey);
    } catch {}
  };

  // Referral link & friends list state
  const [copiedLink, setCopiedLink] = useState(false);
  const [referralsList, setReferralsList] = useState([]);
  const [loadingReferrals, setLoadingReferrals] = useState(false);
  const [myLatestPayment, setMyLatestPayment] = useState(null);
  const [travelPackStatus, setTravelPackStatus] = useState('idle'); // 'idle' | 'caching' | 'ready' | 'unsupported'
  const [travelPackCount, setTravelPackCount] = useState(0);
  const [pushPerm, setPushPerm] = useState(() =>
    typeof window !== 'undefined' && 'Notification' in window ? Notification.permission : 'unsupported'
  );
  const [tgLink, setTgLink] = useState(null);
  const [tgLinkCode, setTgLinkCode] = useState('');
  const [tgLinking, setTgLinking] = useState(false);
  const [catalogTests, setCatalogTests] = useState(FEATURED_HOME_TESTS);

  useEffect(() => {
    let active = true;
    loadFullRailwayTests()
      .then((list) => {
        if (active && Array.isArray(list) && list.length > 0) {
          setCatalogTests(list);
        }
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  const officialTestIds = useMemo(
    () => new Set(catalogTests.map((t) => t.id)),
    [catalogTests]
  );

  useEffect(() => {
    if (!user?.id) return undefined;
    let active = true;
    (async () => {
      try {
        const { data } = await supabase
          .from('telegram_account_links')
          .select('tg_user_id, tg_username, linked_at')
          .eq('user_id', user.id)
          .maybeSingle();
        if (active && data?.tg_user_id) setTgLink(data);
      } catch {}
    })();
    return () => {
      active = false;
    };
  }, [user?.id]);

  const handleGenerateTelegramLink = async () => {
    if (!user?.id || tgLinking) return;
    setTgLinking(true);
    try {
      const code = Math.random().toString(36).slice(2, 8).toUpperCase() + Date.now().toString(36).slice(-2).toUpperCase();
      const expiresAt = new Date(Date.now() + 15 * 60 * 1000).toISOString();
      const { error } = await supabase.from('telegram_link_codes').insert({
        code,
        user_id: user.id,
        expires_at: expiresAt,
      });
      if (!error) {
        setTgLinkCode(code);
      }
    } catch {}
    setTgLinking(false);
  };

  const handleUnlinkTelegram = async () => {
    if (!user?.id || tgLinking) return;
    setTgLinking(true);
    try {
      await supabase.from('telegram_account_links').delete().eq('user_id', user.id);
      setTgLink(null);
      setTgLinkCode('');
    } catch {}
    setTgLinking(false);
  };

  const expiresAtMs = profile?.pass_pro_expires_at ? new Date(profile.pass_pro_expires_at).getTime() : 0;
  const daysUntilExpiry = expiresAtMs > 0 ? Math.ceil((expiresAtMs - Date.now()) / (24 * 60 * 60 * 1000)) : null;
  const showExpiryWarning = Boolean(
    hasPassPro && daysUntilExpiry !== null && daysUntilExpiry <= 7 && daysUntilExpiry >= 0
  );

  useEffect(() => {
    if (typeof navigator === 'undefined' || !('serviceWorker' in navigator)) return undefined;
    const onSwMsg = (event) => {
      if (event?.data?.type === 'TRAVEL_PACK_READY') {
        setTravelPackCount(Number(event.data.cachedCount || 0));
        setTravelPackStatus('ready');
      }
    };
    navigator.serviceWorker.addEventListener('message', onSwMsg);
    return () => navigator.serviceWorker.removeEventListener('message', onSwMsg);
  }, []);

  const handleCacheTravelPack = async () => {
    try {
      setTravelPackStatus('caching');
      const { warmOfflineAppPack } = await import('../utils/nativeAppBridge');
      const res = await warmOfflineAppPack();
      if (res?.ok) {
        setTravelPackCount(Number(res.cachedCount || 0));
        setTravelPackStatus('ready');
      } else {
        setTravelPackStatus('unsupported');
      }
    } catch {
      setTravelPackStatus('unsupported');
    }
  };

  const handleEnableExamPush = async () => {
    let dueCount = 0;
    try {
      const list = JSON.parse(localStorage.getItem('railwayprep_mistake_notebook') || '[]');
      const now = Date.now();
      dueCount = Array.isArray(list)
        ? list.filter((m) => m && !m.srsMastered && Number(m.srsNextReviewAt || 0) <= now).length
        : 0;
    } catch {}
    const res = await enableExamPushAlerts({
      examGoal: profile?.target_exam || '',
      userId: user?.id || null,
      dueCount,
    });
    setPushPerm(res.permission || 'unsupported');
  };

  // Admin state
  const [adminSubTab, setAdminSubTab] = useState('payments'); // 'payments' | 'users' | 'reports'
  const [payments, setPayments] = useState([]);
  const [allProfiles, setAllProfiles] = useState([]);
  const [loadingPayments, setLoadingPayments] = useState(false);
  const [syncingSheets, setSyncingSheets] = useState(false);
  const [connectingBot, setConnectingBot] = useState(false);
  const [questionReports, setQuestionReports] = useState([]);
  const [loadingReports, setLoadingReports] = useState(false);
  const [reportFilter, setReportFilter] = useState('open'); // 'open' | 'all'
  const [actionLoadingId, setActionLoadingId] = useState(null);
  const [adminMsg, setAdminMsg] = useState('');

  useEffect(() => {
    if ((activeTab === 'overview' || activeTab === 'wallet' || activeTab === 'settings') && user?.id) {
      fetchMyReferrals();
      fetchMyLatestPayment();
    }
    if ((activeTab === 'overview' || activeTab === 'history' || activeTab === 'analytics') && user?.id) {
      fetchTestHistory();
    }
    if (activeTab === 'admin' && isAdmin) {
      fetchAdminPayments();
      fetchAdminReports();
    }
  }, [activeTab, user?.id, isAdmin]);

  const fetchMyLatestPayment = async () => {
    if (!user?.id) return;
    try {
      const { data } = await supabase
        .from('pass_pro_payments')
        .select('*')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false })
        .limit(1);
      if (data && data.length > 0) setMyLatestPayment(data[0]);
    } catch {}
  };

  const handleManualCloudSync = async () => {
    if (!user?.id || syncingCloudNow) return;
    setSyncingCloudNow(true);
    try {
      const ok = await pushStudyStateToCloud(user.id);
      if (onCloudSyncUpdated) {
        onCloudSyncUpdated({ status: ok ? 'synced' : 'error', syncedAt: ok ? Date.now() : cloudSyncState?.syncedAt || null });
      }
    } finally {
      setSyncingCloudNow(false);
    }
  };

  const fetchMyReferrals = async () => {
    setLoadingReferrals(true);
    try {
      const { data, error } = await supabase
        .from('referrals')
        .select('id, referred_email, status, created_at, verified_at')
        .eq('referrer_id', user.id)
        .order('created_at', { ascending: false })
        .limit(20);
      if (!error && data) {
        setReferralsList(data);
      }
    } catch (e) {
      console.warn('Error fetching referrals:', e);
    } finally {
      setLoadingReferrals(false);
    }
  };

  const fetchTestHistory = async () => {
    setLoadingHistory(true);
    try {
      const { data, error } = await supabase
        .from('test_attempts')
        .select('*')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false })
        .limit(30);
      if (!error && data) {
        // Sealed live rows are hidden by RLS until result time; merge the
        // score-free receipts so history still shows Result Awaiting.
        let merged = data;
        try {
          const { data: sealed } = await supabase.rpc('get_my_sealed_live_attempts');
          if (Array.isArray(sealed) && sealed.length > 0) {
            const known = new Set(data.map((r) => r.id));
            merged = [
              ...sealed
                .filter((r) => !known.has(r.id))
                .map((r) => ({ ...r, answers_json: null, score: null, accuracy: null })),
              ...data,
            ].sort((x, y) => new Date(y.created_at) - new Date(x.created_at));
          }
        } catch {}
        setAttempts(merged);
      }
    } catch (e) {
      console.warn('Error fetching history:', e);
    } finally {
      setLoadingHistory(false);
    }
  };

  const extractFnError = async (err) => {
    let msg = err?.message || 'Unknown error';
    try {
      const ctx = err?.context;
      if (ctx && typeof ctx.json === 'function') {
        const body = await ctx.json();
        if (body?.error) {
          msg = `${body.stage ? `[${body.stage}] ` : ''}${body.error}`;
        }
      }
    } catch {}
    return msg;
  };

  const fetchAdminPayments = async () => {
    setLoadingPayments(true);
    try {
      const [{ data: payData, error: payErr }, { data: profData, error: profErr }] = await Promise.all([
        supabase.from('pass_pro_payments').select('*').order('created_at', { ascending: false }).limit(500),
        supabase.from('profiles').select('*').order('created_at', { ascending: false }).limit(500),
      ]);
      if (!payErr && payData) setPayments(payData);
      if (!profErr && profData) setAllProfiles(profData);

      // Fallback via admin_get_ledger_snapshot RPC / sheets-sync if client RLS blocked profiles/payments
      if (payErr || profErr || !profData || profData.length === 0) {
        let resolvedFromRpc = false;
        try {
          const { data: rpcSnap, error: rpcErr } = await supabase.rpc('admin_get_ledger_snapshot');
          if (!rpcErr && rpcSnap) {
            if (Array.isArray(rpcSnap.payments)) setPayments(rpcSnap.payments);
            if (Array.isArray(rpcSnap.profiles)) setAllProfiles(rpcSnap.profiles);
            resolvedFromRpc = true;
          }
        } catch {}

        if (!resolvedFromRpc) {
          const { data: snapData, error: snapErr } = await supabase.functions.invoke('sheets-sync', {
            body: { mode: 'admin_snapshot' },
          });
          if (!snapErr && snapData?.ok) {
            if (Array.isArray(snapData.payments)) setPayments(snapData.payments);
            if (Array.isArray(snapData.profiles)) setAllProfiles(snapData.profiles);
          } else if (profErr || payErr) {
            const detail = snapErr ? await extractFnError(snapErr) : (profErr?.message || payErr?.message);
            setAdminMsg(`ℹ️ Admin fetch notice: ${detail}`);
          }
        }
      }
    } catch (e) {
      console.warn('Error fetching admin payments:', e);
    } finally {
      setLoadingPayments(false);
    }
  };

  const handleSyncToGoogleSheets = async () => {
    if (syncingSheets) return;
    setSyncingSheets(true);
    setAdminMsg('');
    try {
      const { data, error } = await supabase.functions.invoke('sheets-sync', {
        body: { mode: 'full_sync' },
      });
      if (error) {
        const detail = await extractFnError(error);
        throw new Error(detail);
      }
      if (data?.configured === false) {
        setAdminMsg('The GSHEETS_WEBHOOK_URL secret is not set in Supabase yet. Until then, download the Export CSV or ITR Statement PDF below in one click.');
      } else if (data?.ok) {
        const sr = data.sheet_response || {};
        setAdminMsg(`✅ Google Sheet synced! (${sr.payments_synced ?? payments.length} payments + ${sr.users_synced ?? allProfiles.length} users updated)`);
      } else {
        setAdminMsg(`⚠️ Google Sheet sync error: ${data?.error || 'Check GSHEETS_WEBHOOK_URL secret'}`);
      }
    } catch (err) {
      setAdminMsg(`⚠️ Google Sheet sync failed (${err.message}).`);
    } finally {
      setSyncingSheets(false);
    }
  };

  const handleActivateTelegramBot = async () => {
    if (connectingBot) return;
    setConnectingBot(true);
    setAdminMsg('');
    try {
      const { data, error } = await supabase.functions.invoke('telegram-notify', {
        body: { mode: 'register_webhook' },
      });
      if (error) {
        const detail = await extractFnError(error);
        throw new Error(detail);
      }
      if (data?.setup_needed === 'TELEGRAM_ADMIN_BOT_TOKEN') {
        setAdminMsg('Add TELEGRAM_ADMIN_BOT_TOKEN (the new private Admin Bot token) and TELEGRAM_ADMIN_CHAT_ID in Supabase Secrets, then try again.');
      } else if (data?.ok) {
        setAdminMsg(`Telegram Admin Bot @${data.bot_username || 'AdminBot'} webhook activated. Send /pending or /stats in Telegram.`);
      } else {
        setAdminMsg(`⚠️ Bot webhook setup error: ${data?.error || data?.telegram_response?.description || 'Check secrets'}`);
      }
    } catch (err) {
      setAdminMsg(`⚠️ Bot webhook setup failed (${err.message}).`);
    } finally {
      setConnectingBot(false);
    }
  };

  const handleVerifyPayment = async (paymentId, approve) => {
    setActionLoadingId(paymentId);
    setAdminMsg('');
    try {
      const { error } = await supabase.rpc('admin_verify_payment', {
        p_payment_id: paymentId,
        p_approve: approve,
      });
      if (error) throw error;
      setAdminMsg(approve ? '✅ Pass Pro Approved & Activated for 18 Months!' : '❌ Payment Marked Rejected.');
      // Non-blocking sync of approved/rejected row to Google Sheets Ledger + Email Receipt
      supabase.functions
        .invoke('sheets-sync', {
          body: { mode: 'payment', payment_id: paymentId, send_receipt_email: Boolean(approve) },
        })
        .catch(() => {});
      await fetchAdminPayments();
      if (onRefreshProfile) onRefreshProfile();
    } catch (err) {
      setAdminMsg(`Error: ${err.message}`);
    } finally {
      setActionLoadingId(null);
    }
  };

  const fetchAdminReports = async () => {
    setLoadingReports(true);
    try {
      const { data, error } = await supabase
        .from('question_reports')
        .select('*')
        .order('created_at', { ascending: false })
        .limit(80);
      if (!error && data) {
        setQuestionReports(data);
      }
    } catch (e) {
      console.warn('Error fetching question reports:', e);
    } finally {
      setLoadingReports(false);
    }
  };

  const handleUpdateReportStatus = async (reportId, nextStatus) => {
    setActionLoadingId(reportId);
    setAdminMsg('');
    try {
      const { error } = await supabase
        .from('question_reports')
        .update({
          status: nextStatus,
          resolved_at: nextStatus === 'open' ? null : new Date().toISOString(),
        })
        .eq('id', reportId);
      if (error) throw error;
      setAdminMsg(
        nextStatus === 'resolved'
          ? '✅ Question report marked Resolved.'
          : nextStatus === 'dismissed'
          ? 'Report dismissed.'
          : 'Report reopened.'
      );
      await fetchAdminReports();
    } catch (err) {
      setAdminMsg(`Report Error: ${err.message}`);
    } finally {
      setActionLoadingId(null);
    }
  };

  const handleDeleteReport = async (reportId) => {
    setActionLoadingId(reportId);
    setAdminMsg('');
    try {
      const { error } = await supabase.from('question_reports').delete().eq('id', reportId);
      if (error) throw error;
      setQuestionReports((prev) => prev.filter((r) => r.id !== reportId));
      setAdminMsg('🗑️ Report deleted from queue.');
    } catch (err) {
      setAdminMsg(`Delete Error: ${err.message}`);
    } finally {
      setActionLoadingId(null);
    }
  };

  const displayName = profile?.full_name || user?.user_metadata?.full_name || user?.email?.split('@')[0] || 'Aspirant';
  const initials = displayName.split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w.charAt(0)).join('').toUpperCase() || 'A';
  const examLabel = EXAM_TRACK_OPTIONS.find((e) => e.id === adaptiveExam)?.label || 'All RRB Mix';
  const latestAttempt = attempts[0] || null;
  const bookmarkCount = (() => { try { return Object.keys(loadPyqProgress()?.bookmarks || {}).length; } catch { return 0; } })();
  // Overall progress (real data only): tests completed across account +
  // this device, notes chapters read, PYQ accuracy, revision due.
  const overallProgress = (() => {
    const doneTestIds = new Set();
    (attempts || []).forEach((a) => { if (a?.test_id && officialTestIds.has(a.test_id)) doneTestIds.add(a.test_id); });
    Object.keys(loadAttemptSummaries()).forEach((id) => { if (officialTestIds.has(id)) doneTestIds.add(id); });
    const readingMap = loadReadingProgressMap();
    const mathsNotes = chaptersReadingProgress('maths', MATHS_CHAPTER_CATALOG, readingMap);
    const scienceNotes = chaptersReadingProgress('ncert', NCERT_CHAPTER_CATALOG, readingMap);
    const pyqAttempts = Object.values(loadPyqProgress()?.attempts || {});
    const pyqCorrect = pyqAttempts.filter((a) => a?.isCorrect).length;
    const totalOfficialTests =
      catalogTests.length > FEATURED_HOME_TESTS.length
        ? catalogTests.length
        : HOME_CATALOG_COUNTS.total;
    return {
      testsDone: doneTestIds.size,
      testsTotal: totalOfficialTests,
      testsPct: pctOf(doneTestIds.size, totalOfficialTests),
      mathsNotes,
      scienceNotes,
      pyqAttempted: pyqAttempts.length,
      pyqCorrect,
      pyqAccuracy: pyqAttempts.length ? Math.round((pyqCorrect / pyqAttempts.length) * 100) : 0,
      revisionDue: revisionDueChapters(readingMap, Date.now(), 99).length,
    };
  })();
  const scrollToSection = (id) => document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });

  return (
    <div className="fixed inset-0 z-[70] bg-[#0B0E14]/70 backdrop-blur-sm flex items-center justify-center p-2 pb-[calc(0.5rem+env(safe-area-inset-bottom))] sm:p-4 overscroll-contain">
      <div className="max-w-6xl w-full h-[calc(100dvh-1rem)] sm:h-[92vh] sm:max-h-[920px] bg-[#FAF9F6] dark:bg-[#0B0E14] border border-[#DFE3E8] dark:border-[#252B3B] rounded-2xl shadow-2xl relative flex flex-col overflow-hidden">
        {/* Flagship Charcoal Cockpit Header */}
        <div className="bg-[#181B22] border-b border-white/10 px-4 sm:px-6 py-4 text-white rp-keep-dark shrink-0">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
            <div className="flex items-center gap-3.5 min-w-0">
              <div
                className="w-12 h-12 sm:w-14 sm:h-14 shrink-0 rounded-2xl bg-[#EA580C]/20 border border-[#EA580C]/40 text-[#FF8A3D] font-black flex items-center justify-center text-lg uppercase"
                aria-hidden="true"
              >
                {initials}
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2 min-w-0">
                  <h2 className="font-display text-lg sm:text-xl font-extrabold text-white truncate max-w-[180px] sm:max-w-xs">
                    {displayName}
                  </h2>
                  <PassTypeBadge profile={hasPassPro ? { ...profile, plan_key: profile?.plan_key || myLatestPayment?.plan_key } : { pass_type: 'free' }} />
                  <ContributorRoleBadge role={contributorPanel?.role} badge={contributorPanel?.badge} short />
                  {isAdmin && (
                    <span className="px-2 py-0.5 rounded-full bg-[#38BDF8]/15 text-[#38BDF8] border border-[#38BDF8]/30 text-[10px] font-black uppercase tracking-wide">
                      ADMIN
                    </span>
                  )}
                </div>
                <div className="mt-1 flex flex-wrap items-center gap-2">
                  <span className="px-2.5 py-0.5 rounded-full bg-white/10 border border-white/15 text-white text-[11px] font-bold">
                    {examLabel}
                  </span>
                  <button
                    type="button"
                    onClick={() => openSection('analytics')}
                    className="text-xs font-bold text-[#FF8A3D] hover:underline cursor-pointer"
                  >
                    Change exam
                  </button>
                  <span className="hidden sm:inline text-white/30">•</span>
                  <span className="text-xs text-white/65 truncate max-w-[200px] sm:max-w-[260px]">
                    {user?.email}
                  </span>
                </div>
              </div>
            </div>

            <div className="flex items-center justify-between md:justify-end gap-2 shrink-0">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => openSection('wallet')}
                  className="px-2.5 py-1.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-xs font-bold text-white flex items-center gap-1.5 cursor-pointer"
                  title="Study Streak"
                >
                  <Flame className="w-3.5 h-3.5 text-[#FF8A3D]" />
                  <span className="tabular-nums">{streakInfo.activeStreak}d</span>
                </button>
                <button
                  type="button"
                  onClick={() => openSection('wallet')}
                  className="px-2.5 py-1.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-xs font-bold text-white flex items-center gap-1.5 cursor-pointer"
                  title="Study Wallet"
                >
                  <Wallet className="w-3.5 h-3.5 text-[#4ADE80]" />
                  <span className="tabular-nums">₹{getEffectiveWalletBalance(profile, user) ?? '—'}</span>
                </button>
              </div>

              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={toggleDashTheme}
                  aria-label={dashDark ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
                  className="min-h-[38px] px-3 py-1.5 rounded-xl bg-white/10 hover:bg-white/15 border border-white/15 text-xs font-bold text-white inline-flex items-center gap-1.5 cursor-pointer transition-colors"
                >
                  {dashDark ? <Sun className="w-4 h-4 text-[#FACC15]" /> : <Moon className="w-4 h-4 text-[#93C5FD]" />}
                  <span className="hidden sm:inline">{dashDark ? 'Light' : 'Dark'}</span>
                </button>
                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Close dashboard"
                  className="min-w-[38px] min-h-[38px] flex items-center justify-center rounded-xl bg-white/5 hover:bg-white/15 border border-white/10 text-white/80 hover:text-white transition-colors cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* 6 Clean Workspace Tabs */}
        <div
          className="bg-white dark:bg-[#141822] border-b border-[#DFE3E8] dark:border-[#252B3B] px-3 sm:px-6 py-2.5 flex items-center gap-1.5 overflow-x-auto no-scrollbar shrink-0"
          role="tablist"
          aria-label="Dashboard sections"
        >
          {[
            { id: 'overview', label: 'Overview & Progress', icon: BarChart3 },
            { id: 'analytics', label: 'Weak Topics & AI Radar', icon: Target },
            { id: 'history', label: `Test History (${attempts.length})`, icon: Trophy },
            { id: 'wallet', label: 'Friends, Wallet & Pass', icon: Wallet },
            { id: 'settings', label: 'Exams & Settings', icon: Settings },
            ...(isAdmin
              ? [{
                  id: 'admin',
                  label: 'Admin',
                  icon: ShieldCheck,
                  badge: countActionablePending(payments) + questionReports.filter((r) => r.status === 'open').length,
                }]
              : []),
          ].map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => openSection(tab.id)}
                className={`shrink-0 px-3.5 py-2 rounded-xl text-xs font-extrabold inline-flex items-center gap-1.5 transition-all cursor-pointer ${
                  active
                    ? 'bg-[#181B22] text-white rp-keep-white dark:bg-[#EA580C] dark:text-white shadow-sm'
                    : 'text-[#3D4A57] dark:text-[#94A3B8] hover:bg-[#F4F7FA] dark:hover:bg-[#1B2230] hover:text-[#102A43] dark:hover:text-[#F8FAFC]'
                }`}
              >
                <Icon className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                <span>{tab.label}</span>
                {tab.badge > 0 && (
                  <span className="px-1.5 py-0.5 rounded-full bg-rose-500 text-white rp-keep-white text-[10px] font-black leading-none">
                    {tab.badge}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {/* Scrollable Workspace Body */}
        <div
          ref={bodyRef}
          className="flex-1 min-h-0 overflow-y-auto overscroll-contain p-3.5 sm:p-6 pb-[calc(1.25rem+env(safe-area-inset-bottom))] space-y-4 custom-scrollbar"
        >
          {/* OVERVIEW & PROGRESS TAB (Option 1 + Option 5 Bento Cockpit) */}
          {activeTab === 'overview' && (
            <div className="space-y-4">
              {/* Change Password — visible immediately, no tab hunting.
                  Logout stays at the very bottom of the profile, like standard websites. */}
              <button
                type="button"
                onClick={openChangePassword}
                className="w-full min-h-[50px] px-4 py-3 rounded-xl bg-white dark:bg-[#141822] hover:border-[#EA580C]/60 text-[#102A43] dark:text-[#F8FAFC] border border-[#DFE3E8] dark:border-[#252B3B] text-sm font-extrabold flex items-center justify-center gap-2 cursor-pointer transition-colors"
              >
                <KeyRound className="w-4 h-4 text-[#EA580C] shrink-0" />
                <span>Change Password</span>
              </button>
              {!hasPassPro && (
                <div className="p-4 rounded-2xl bg-gradient-to-r from-[#FFF7ED] to-white dark:from-[#431407]/60 dark:to-[#141822] border border-[#EA580C]/30 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="text-xs">
                    <div className="font-black text-[#9A3412] dark:text-[#FDBA74] text-sm">Welcome Offer — Pass Pro for ₹49</div>
                    <p className="text-[#3D4A57] dark:text-[#CBD5E1] mt-0.5">
                      ₹99 − ₹40 Study Wallet − ₹10 Welcome Gift = <span className="font-black">₹49 for 18 months</span>. One payment, no auto-debit.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => { onClose(); onOpenPassPro('paid', 'pass_pro_annual'); }}
                    className="px-4 py-2.5 rounded-xl bg-[#EA580C] hover:bg-[#C24E0A] text-white rp-keep-white font-black text-xs shrink-0 cursor-pointer transition-all"
                  >
                    Claim for ₹49
                  </button>
                </div>
              )}
              {showExpiryWarning && (
                <div className="p-4 rounded-2xl bg-gradient-to-r from-[#EA580C]/10 via-rose-500/10 to-white dark:from-[#EA580C]/20 dark:via-rose-500/10 dark:to-[#141822] border border-[#EA580C]/30 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="flex items-start gap-2.5 text-xs">
                    <AlertTriangle className="w-4 h-4 text-[#EA580C] shrink-0 mt-0.5" />
                    <div>
                      <div className="font-black text-[#C24E0A] dark:text-[#FF8A3D]">
                        Pass Expiring in {daysUntilExpiry === 0 ? 'Less than 24h' : `${daysUntilExpiry} Day${daysUntilExpiry > 1 ? 's' : ''}`}!
                      </div>
                      <p className="text-[#3D4A57] dark:text-[#CBD5E1] mt-0.5">
                        Renew to keep your access and Mistake Diary uninterrupted with{' '}
                        <span className="font-mono font-bold text-[#16A34A] dark:text-[#4ADE80]">RAIL10</span> (10% off).
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      onClose();
                      onOpenPassPro('paid', 'pass_pro_annual');
                    }}
                    className="px-4 py-2 rounded-xl bg-[#EA580C] hover:bg-[#C24E0A] text-white rp-keep-white font-black text-xs shrink-0 cursor-pointer transition-all"
                  >
                    Renew with RAIL10
                  </button>
                </div>
              )}

              {/* 4-KPI Executive Summary Strip */}
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-3" aria-label="Your study statistics">
                <div className="rounded-2xl bg-white dark:bg-[#141822] border border-[#DFE3E8] dark:border-[#252B3B] shadow-sm p-3.5 sm:p-4 min-w-0">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-bold uppercase tracking-wider text-[#5B6570] dark:text-[#94A3B8]">Day Streak</span>
                    <span className="w-8 h-8 rounded-xl bg-[#EA580C]/10 dark:bg-[#EA580C]/20 flex items-center justify-center">
                      <Flame className="w-4 h-4 text-[#EA580C]" />
                    </span>
                  </div>
                  <div className="mt-2 text-xl sm:text-2xl font-black text-[#102A43] dark:text-[#F8FAFC] tabular-nums">
                    {streakInfo.activeStreak} {streakInfo.activeStreak === 1 ? 'Day' : 'Days'}
                  </div>
                  <div className="text-[11px] text-[#5B6570] dark:text-[#94A3B8] mt-0.5">Best: {streakInfo.bestStreak}d • {streakInfo.totalSessions} sets</div>
                </div>

                <div className="rounded-2xl bg-white dark:bg-[#141822] border border-[#DFE3E8] dark:border-[#252B3B] shadow-sm p-3.5 sm:p-4 min-w-0">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-bold uppercase tracking-wider text-[#5B6570] dark:text-[#94A3B8]">Tests Attempted</span>
                    <span className="w-8 h-8 rounded-xl bg-[#EEF5FC] dark:bg-[#1D6FB8]/20 flex items-center justify-center">
                      <ClipboardList className="w-4 h-4 text-[#1D6FB8] dark:text-[#60A5FA]" />
                    </span>
                  </div>
                  <div className="mt-2 text-xl sm:text-2xl font-black text-[#102A43] dark:text-[#F8FAFC] tabular-nums">
                    {analyticsReport.summary.totalMocks}
                  </div>
                  <div className="text-[11px] text-[#5B6570] dark:text-[#94A3B8] mt-0.5">
                    {overallProgress.testsDone} of {overallProgress.testsTotal} catalog
                  </div>
                </div>

                <div className="rounded-2xl bg-white dark:bg-[#141822] border border-[#DFE3E8] dark:border-[#252B3B] shadow-sm p-3.5 sm:p-4 min-w-0">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-bold uppercase tracking-wider text-[#5B6570] dark:text-[#94A3B8]">Avg Accuracy</span>
                    <span className="w-8 h-8 rounded-xl bg-[#ECFDF5] dark:bg-[#16A34A]/20 flex items-center justify-center">
                      <CheckCircle2 className="w-4 h-4 text-[#16A34A] dark:text-[#4ADE80]" />
                    </span>
                  </div>
                  <div className="mt-2 text-xl sm:text-2xl font-black text-[#16A34A] dark:text-[#4ADE80] tabular-nums">
                    {analyticsReport.summary.avgAccuracy}%
                  </div>
                  <div className="text-[11px] text-[#5B6570] dark:text-[#94A3B8] mt-0.5">
                    PYQ Accuracy: {overallProgress.pyqAttempted > 0 ? `${overallProgress.pyqAccuracy}%` : '—'}
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => openSection('analytics')}
                  className="rounded-2xl bg-white dark:bg-[#141822] border border-[#DFE3E8] dark:border-[#252B3B] hover:border-[#EA580C]/50 shadow-sm p-3.5 sm:p-4 min-w-0 text-left cursor-pointer transition-colors"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-bold uppercase tracking-wider text-[#5B6570] dark:text-[#94A3B8]">Readiness</span>
                    <span className="w-8 h-8 rounded-xl bg-[#EA580C]/10 dark:bg-[#EA580C]/20 flex items-center justify-center">
                      <Sparkles className="w-4 h-4 text-[#EA580C]" />
                    </span>
                  </div>
                  <div className="mt-2 text-xl sm:text-2xl font-black text-[#EA580C] dark:text-[#FF8A3D] tabular-nums">
                    {readinessReport.readinessPct}%
                  </div>
                  <div className="text-[11px] font-bold text-[#3D4A57] dark:text-[#CBD5E1] mt-0.5 truncate">
                    {readinessReport.gearLabel} →
                  </div>
                </button>
              </div>

              {/* Option 1 Asymmetric 60/40 Bento: Preparation & Subject Progress + Streak & Score Graph */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
                <div className="lg:col-span-7 space-y-4">
                  {/* Overall Preparation & Subject Mastery Card */}
                  <div className="rounded-2xl bg-white dark:bg-[#141822] border border-[#DFE3E8] dark:border-[#252B3B] shadow-sm p-4 sm:p-5 space-y-4">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <h3 className="text-base font-extrabold text-[#102A43] dark:text-[#F8FAFC]">
                          My Preparation Progress
                        </h3>
                        <p className="text-xs text-[#5B6570] dark:text-[#94A3B8]">
                          Live completion across CBT mocks, Smart Notes, PYQs and subjects
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => openSection('analytics')}
                        className="text-xs font-extrabold text-[#C24E0A] dark:text-[#FB923C] hover:underline cursor-pointer"
                      >
                        Full AI Radar →
                      </button>
                    </div>

                    <div className="space-y-3" aria-label="Overall progress">
                      <div>
                        <div className="flex items-center justify-between gap-2 text-xs sm:text-sm">
                          <span className="font-semibold text-[#243444] dark:text-[#E2E8F0]">Mock Tests Completed</span>
                          <span className="font-bold text-[#102A43] dark:text-[#F8FAFC] tabular-nums">
                            {overallProgress.testsDone} of {overallProgress.testsTotal} • {overallProgress.testsPct}%
                          </span>
                        </div>
                        <ProgressBar pct={overallProgress.testsPct} tone="green" className="mt-1.5" />
                      </div>

                      <div>
                        <div className="flex items-center justify-between gap-2 text-xs sm:text-sm">
                          <span className="font-semibold text-[#243444] dark:text-[#E2E8F0]">Maths Notes</span>
                          <span className="font-bold text-[#102A43] dark:text-[#F8FAFC] tabular-nums">{overallProgress.mathsNotes?.label}</span>
                        </div>
                        <ProgressBar pct={overallProgress.mathsNotes?.pct || 0} tone="green" className="mt-1.5" />
                      </div>

                      <div>
                        <div className="flex items-center justify-between gap-2 text-xs sm:text-sm">
                          <span className="font-semibold text-[#243444] dark:text-[#E2E8F0]">NCERT Science Notes</span>
                          <span className="font-bold text-[#102A43] dark:text-[#F8FAFC] tabular-nums">{overallProgress.scienceNotes?.label}</span>
                        </div>
                        <ProgressBar pct={overallProgress.scienceNotes?.pct || 0} tone="green" className="mt-1.5" />
                      </div>

                      <div>
                        <div className="flex items-center justify-between gap-2 text-xs sm:text-sm">
                          <span className="font-semibold text-[#243444] dark:text-[#E2E8F0]">PYQ Accuracy</span>
                          <span className="font-bold text-[#102A43] dark:text-[#F8FAFC] tabular-nums">
                            {overallProgress.pyqAttempted > 0
                              ? `${overallProgress.pyqCorrect} of ${overallProgress.pyqAttempted} correct • ${overallProgress.pyqAccuracy}%`
                              : 'Not started yet'}
                          </span>
                        </div>
                        <ProgressBar pct={overallProgress.pyqAccuracy} tone="green" className="mt-1.5" />
                      </div>
                    </div>

                    {overallProgress.revisionDue > 0 && (
                      <div className="p-3 rounded-xl bg-[#EA580C]/10 dark:bg-[#EA580C]/15 border border-[#EA580C]/25 flex items-center justify-between gap-2">
                        <p className="text-xs font-bold text-[#C24E0A] dark:text-[#FF8A3D]">
                          {overallProgress.revisionDue} {overallProgress.revisionDue === 1 ? 'chapter is' : 'chapters are'} due for Smart Notes revision.
                        </p>
                        <button
                          type="button"
                          onClick={() => { onClose?.(); onNavigateTab?.('notes'); }}
                          className="shrink-0 px-3 py-1.5 rounded-lg bg-[#EA580C] text-white rp-keep-white text-[11px] font-black cursor-pointer"
                        >
                          Revise Notes
                        </button>
                      </div>
                    )}

                    {/* Subject Mastery Bars */}
                    <div className="pt-2 border-t border-[#DFE3E8] dark:border-[#252B3B] space-y-2.5">
                      <div className="text-[11px] font-black uppercase tracking-wider text-[#5B6570] dark:text-[#94A3B8]">
                        Subject Mastery Breakdown
                      </div>
                      {analyticsReport.subjectStats.length > 0 ? (
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                          {analyticsReport.subjectStats.slice(0, 4).map((sub) => {
                            const barCls =
                              sub.accuracy >= 70
                                ? 'bg-[#16A34A] dark:bg-[#22C55E]'
                                : sub.accuracy >= 45
                                ? 'bg-[#EA580C]'
                                : 'bg-rose-500';
                            return (
                              <div key={sub.subject} className="p-2.5 rounded-xl bg-[#F4F7FA] dark:bg-[#1B2230] border border-[#DFE3E8] dark:border-[#252B3B]">
                                <div className="flex items-center justify-between gap-2 text-xs">
                                  <span className="font-bold text-[#102A43] dark:text-[#F8FAFC] truncate">{sub.subject}</span>
                                  <span className="font-extrabold text-[#102A43] dark:text-[#F8FAFC] tabular-nums">
                                    {sub.total > 0 ? `${sub.accuracy}%` : '—'}
                                  </span>
                                </div>
                                <div className="mt-1.5 h-2 rounded-full bg-[#DCE5EE] dark:bg-[#0B0E14] overflow-hidden" aria-hidden="true">
                                  <div
                                    className={`h-full rounded-full ${barCls}`}
                                    style={{ width: `${sub.total > 0 ? Math.min(100, Math.max(4, sub.accuracy)) : 0}%` }}
                                  />
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      ) : (
                        <p className="text-xs leading-relaxed text-[#5B6570] dark:text-[#94A3B8]">
                          Attempt a mock test or practise PYQs and your subject-wise progress will appear here.
                        </p>
                      )}
                    </div>
                  </div>

                  {/* Continue Learning Bar */}
                  <div className="rounded-2xl bg-white dark:bg-[#141822] border border-[#DFE3E8] dark:border-[#252B3B] shadow-sm p-4">
                    <div className="flex items-center justify-between gap-2">
                      <div className="text-xs font-extrabold uppercase tracking-wider text-[#5B6570] dark:text-[#94A3B8]">Continue Learning</div>
                      {latestAttempt && (
                        <div className="text-xs font-extrabold text-[#16A34A] dark:text-[#4ADE80] tabular-nums">
                          {latestAttempt.accuracy}% accuracy
                        </div>
                      )}
                    </div>
                    <div className="mt-1.5 flex items-center justify-between gap-3">
                      <div className="min-w-0 flex-1">
                        <div className="text-sm sm:text-base font-extrabold text-[#102A43] dark:text-[#F8FAFC] truncate">
                          {latestAttempt ? latestAttempt.test_title : 'Start your first mock test'}
                        </div>
                        <div className="mt-2 h-2 rounded-full bg-[#EEF5FC] dark:bg-[#0B0E14] overflow-hidden" aria-hidden="true">
                          <div
                            className="h-full rounded-full bg-[#16A34A] dark:bg-[#22C55E]"
                            style={{ width: `${latestAttempt ? Math.min(100, Math.max(4, Number(latestAttempt.accuracy) || 0)) : 0}%` }}
                          />
                        </div>
                        <div className="mt-1.5 text-xs text-[#5B6570] dark:text-[#94A3B8]">
                          {latestAttempt
                            ? `Last attempted ${new Date(latestAttempt.created_at).toLocaleDateString('en-IN')}`
                            : '8,300+ mock tests are ready when you are.'}
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => (latestAttempt ? openSection('tests') : onClose())}
                        className="min-h-[42px] shrink-0 px-4 py-2 rounded-xl bg-[#EA580C] hover:bg-[#C24E0A] text-white rp-keep-white text-xs sm:text-sm font-black cursor-pointer transition-colors"
                      >
                        {latestAttempt ? 'Review Test' : 'Browse Tests'}
                      </button>
                    </div>
                  </div>
                </div>

                {/* Right Rail: StreakCard + ScoreGraph */}
                <div className="lg:col-span-5 space-y-4">
                  <StreakCard studyStreak={streakInfo} user={user} />
                  <ScoreGraph attempts={attempts} />
                </div>
              </div>

              {/* Option 5 3-Card Focus Bento */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
                {/* 1. Priority Weak Topics */}
                <div className="rounded-2xl bg-white dark:bg-[#141822] border border-[#DFE3E8] dark:border-[#252B3B] shadow-sm p-4 flex flex-col justify-between gap-3">
                  <div className="space-y-2.5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-sm font-extrabold text-[#102A43] dark:text-[#F8FAFC] flex items-center gap-1.5">
                        <AlertCircle className="w-4 h-4 text-[#BE123C] dark:text-[#FB7185]" />
                        Priority Weak Topics
                      </span>
                      <span className="px-2 py-0.5 rounded-full bg-[#FFF1F2] dark:bg-rose-500/15 text-[#BE123C] dark:text-[#FB7185] text-[10px] font-black">
                        {analyticsReport.weakTopics.length}
                      </span>
                    </div>
                    {analyticsReport.weakTopics.length > 0 ? (
                      <div className="space-y-2">
                        {analyticsReport.weakTopics.slice(0, 2).map((w) => (
                          <div key={`${w.subject}-${w.topic}`} className="p-2.5 rounded-xl bg-[#F4F7FA] dark:bg-[#1B2230] border border-[#DFE3E8] dark:border-[#252B3B] flex items-center justify-between gap-2">
                            <div className="min-w-0">
                              <div className="text-xs font-bold text-[#102A43] dark:text-[#F8FAFC] truncate">{w.topic}</div>
                              <div className="text-[11px] text-[#5B6570] dark:text-[#94A3B8]">{w.subject} • <b className="text-[#BE123C] dark:text-[#FB7185]">{w.accuracy}%</b></div>
                            </div>
                            {onLaunchWeakMiniMock && (
                              <button
                                type="button"
                                onClick={() => onLaunchWeakMiniMock(w)}
                                disabled={Boolean(launchingWeakTopicKey)}
                                className="shrink-0 px-2.5 py-1.5 rounded-lg bg-[#EA580C] text-white rp-keep-white text-[10px] font-black cursor-pointer disabled:opacity-60"
                              >
                                15-Q CBT
                              </button>
                            )}
                          </div>
                        ))}
                      </div>
                    ) : (
                      <p className="text-xs text-[#5B6570] dark:text-[#94A3B8] leading-relaxed">
                        Attempt one mock or 5–10 PYQs to detect weak topics automatically.
                      </p>
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={() => openSection('analytics')}
                    className="w-full py-2 rounded-xl bg-[#F4F7FA] dark:bg-[#1B2230] hover:bg-[#EEF2F6] dark:hover:bg-[#252B3B] text-[#102A43] dark:text-[#F8FAFC] text-xs font-extrabold cursor-pointer transition-colors"
                  >
                    Open Weak Topics &amp; Radar →
                  </button>
                </div>

                {/* 2. Mistake Diary & Saved Bookmarks */}
                <div className="rounded-2xl bg-white dark:bg-[#141822] border border-[#DFE3E8] dark:border-[#252B3B] shadow-sm p-4 flex flex-col justify-between gap-3">
                  <div className="space-y-3">
                    <div className="flex items-center gap-2 text-sm font-extrabold text-[#102A43] dark:text-[#F8FAFC]">
                      <NotebookPen className="w-4 h-4 text-[#EA580C]" />
                      <span>Mistake Diary &amp; Bookmarks</span>
                    </div>
                    <div className="grid grid-cols-2 gap-2.5">
                      <button
                        type="button"
                        onClick={() => openSection('mistake')}
                        className="p-3 rounded-xl bg-[#F4F7FA] dark:bg-[#1B2230] border border-[#DFE3E8] dark:border-[#252B3B] text-left hover:border-[#EA580C]/40 cursor-pointer"
                      >
                        <div className="text-lg font-black text-[#EA580C] dark:text-[#FF8A3D] tabular-nums">
                          {analyticsReport.summary.activeMistakesCount}
                        </div>
                        <div className="text-[11px] font-bold text-[#102A43] dark:text-[#F8FAFC]">Mistake Diary</div>
                      </button>
                      <button
                        type="button"
                        onClick={() => openSection('bookmarks')}
                        className="p-3 rounded-xl bg-[#F4F7FA] dark:bg-[#1B2230] border border-[#DFE3E8] dark:border-[#252B3B] text-left hover:border-[#1D6FB8]/40 cursor-pointer"
                      >
                        <div className="text-lg font-black text-[#1D6FB8] dark:text-[#60A5FA] tabular-nums">
                          {bookmarkCount}
                        </div>
                        <div className="text-[11px] font-bold text-[#102A43] dark:text-[#F8FAFC]">Saved PYQs</div>
                      </button>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => openSection('mistake')}
                    className="w-full py-2 rounded-xl bg-[#F4F7FA] dark:bg-[#1B2230] hover:bg-[#EEF2F6] dark:hover:bg-[#252B3B] text-[#102A43] dark:text-[#F8FAFC] text-xs font-extrabold cursor-pointer transition-colors"
                  >
                    Revise Wrong Questions →
                  </button>
                </div>

                {/* 3. Friends Rank & Study Wallet */}
                <div className="rounded-2xl bg-white dark:bg-[#141822] border border-[#DFE3E8] dark:border-[#252B3B] shadow-sm p-4 flex flex-col justify-between gap-3">
                  <div className="space-y-2.5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-sm font-extrabold text-[#102A43] dark:text-[#F8FAFC] flex items-center gap-1.5">
                        <Crown className="w-4 h-4 text-[#EA580C]" />
                        Wallet, Friends &amp; Pass
                      </span>
                      <span
                        className={`px-2 py-0.5 rounded-full text-[10px] font-black uppercase ${
                          hasPassPro
                            ? 'bg-[#ECFDF5] dark:bg-[#16A34A]/20 text-[#16A34A] dark:text-[#4ADE80]'
                            : 'bg-[#EA580C]/10 text-[#EA580C]'
                        }`}
                      >
                        {hasPassPro ? 'PRO ACTIVE' : 'Pay ₹49 · 18M'}
                      </span>
                    </div>
                    <div className="p-3 rounded-xl bg-[#F4F7FA] dark:bg-[#1B2230] border border-[#DFE3E8] dark:border-[#252B3B] flex items-center justify-between text-xs">
                      <div>
                        <div className="text-[11px] text-[#5B6570] dark:text-[#94A3B8]">Wallet Balance</div>
                        <div className="text-base font-black text-[#16A34A] dark:text-[#4ADE80] tabular-nums">
                          ₹{getEffectiveWalletBalance(profile, user) ?? '—'}
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="text-[11px] text-[#5B6570] dark:text-[#94A3B8]">Referrals</div>
                        <div className="text-sm font-black text-[#102A43] dark:text-[#F8FAFC] tabular-nums">
                          {profile?.referral_count || 0} Friends
                        </div>
                      </div>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => openSection('wallet')}
                    className="w-full py-2 rounded-xl bg-[#F4F7FA] dark:bg-[#1B2230] hover:bg-[#EEF2F6] dark:hover:bg-[#252B3B] text-[#102A43] dark:text-[#F8FAFC] text-xs font-extrabold cursor-pointer transition-colors"
                  >
                    Manage Pass &amp; Friends →
                  </button>
                </div>
              </div>

              {/* Flagship Charcoal AI Personal Mock Builder CTA */}
              <div className="rounded-2xl bg-[#181B22] rp-keep-dark p-4 sm:p-5 border border-white/10 text-white flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="flex items-start sm:items-center gap-3.5 min-w-0">
                  <span className="shrink-0 flex h-11 w-11 items-center justify-center rounded-xl bg-[#EA580C]/20 border border-[#EA580C]/40">
                    <Sparkles className="w-5 h-5 text-[#FF8A3D]" aria-hidden="true" />
                  </span>
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-base font-extrabold text-white">AI Personal Mock Builder</span>
                      <span className="px-2 py-0.5 rounded-full bg-[#16A34A] text-white rp-keep-white text-[10px] font-black tracking-wide">FREE</span>
                    </div>
                    <p className="text-xs text-white/75 mt-0.5 leading-relaxed">
                      Custom TCS-pattern mock test automatically generated from your weak chapters and saved mistakes.
                    </p>
                  </div>
                </div>
                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => openSection('settings')}
                    className="min-h-[42px] px-3.5 rounded-xl bg-white/10 hover:bg-white/15 border border-white/15 text-xs font-bold text-white cursor-pointer"
                  >
                    Exam Preferences
                  </button>
                  <a
                    href="/ai-personal-mock"
                    onClick={(e) => {
                      if (onNavigateTab && !e.metaKey && !e.ctrlKey) {
                        e.preventDefault();
                        onClose();
                        onNavigateTab('ai-personal-mock');
                        window.scrollTo({ top: 0, behavior: 'smooth' });
                      }
                    }}
                    className="min-h-[42px] px-4 rounded-xl bg-[#EA580C] hover:bg-[#C24E0A] text-white rp-keep-white text-xs sm:text-sm font-black inline-flex items-center justify-center gap-1.5"
                  >
                    <span>Build My Mock</span>
                    <ChevronRight className="w-4 h-4" aria-hidden="true" />
                  </a>
                </div>
              </div>

              {/* Logout — last item at the bottom of the profile, like standard websites */}
              <div className="pt-1">
                <button
                  type="button"
                  onClick={onLogout}
                  className="w-full min-h-[50px] px-4 py-3 rounded-xl bg-white dark:bg-[#141822] hover:bg-[#FFF1F2] dark:hover:bg-rose-500/15 text-[#BE123C] dark:text-[#FB7185] border border-[#BE123C]/50 text-sm font-extrabold flex items-center justify-center gap-2 cursor-pointer transition-colors"
                >
                  <LogOut className="w-4 h-4" />
                  <span>Logout</span>
                </button>
              </div>
            </div>
          )}

          {/* ANALYTICS & WEAK TOPIC RADAR TAB (Option 2 + Option 4) */}
          {activeTab === 'analytics' && (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h3 className="text-sm sm:text-base font-black text-[#102A43] dark:text-[#F8FAFC] flex items-center gap-2">
                    <Target className="w-4 h-4 text-[#1D6FB8] dark:text-[#60A5FA]" />
                    <span>Smart Weak-Topic Radar &amp; Performance Analytics</span>
                  </h3>
                  <p className="text-[11px] text-[#5B6570] dark:text-[#94A3B8] mt-0.5">
                    Weak topics identified automatically from mock tests, PYQs and your Mistake Diary
                  </p>
                </div>
                <button
                  type="button"
                  onClick={fetchTestHistory}
                  className="px-3 py-1.5 rounded-xl bg-white dark:bg-[#141822] border border-[#DFE3E8] dark:border-[#252B3B] text-[11px] font-bold text-[#3D4A57] dark:text-[#E2E8F0] hover:text-[#102A43] dark:hover:text-white flex items-center gap-1.5 cursor-pointer"
                >
                  <RefreshCw className={`w-3 h-3 ${loadingHistory ? 'animate-spin' : ''}`} />
                  <span>Refresh Radar</span>
                </button>
              </div>

              {/* Top KPI Summary Cards */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                <div className="p-3.5 rounded-2xl bg-white dark:bg-[#141822] border border-[#DFE3E8] dark:border-[#252B3B]">
                  <div className="text-[11px] text-[#5B6570] dark:text-[#94A3B8] font-semibold">Mocks Attempted</div>
                  <div className="text-lg font-black text-[#102A43] dark:text-[#F8FAFC] mt-0.5">{analyticsReport.summary.totalMocks}</div>
                </div>
                <div className="p-3.5 rounded-2xl bg-white dark:bg-[#141822] border border-[#DFE3E8] dark:border-[#252B3B]">
                  <div className="text-[11px] text-[#5B6570] dark:text-[#94A3B8] font-semibold">Avg Accuracy</div>
                  <div className="text-lg font-black text-[#16A34A] dark:text-[#4ADE80] mt-0.5">{analyticsReport.summary.avgAccuracy}%</div>
                </div>
                <div className="p-3.5 rounded-2xl bg-white dark:bg-[#141822] border border-[#DFE3E8] dark:border-[#252B3B]">
                  <div className="text-[11px] text-[#5B6570] dark:text-[#94A3B8] font-semibold">Best Mock Score</div>
                  <div className="text-lg font-black text-[#EA580C] dark:text-[#FF8A3D] mt-0.5">{analyticsReport.summary.bestScoreText}</div>
                </div>
                <div className="p-3.5 rounded-2xl bg-white dark:bg-[#141822] border border-[#DFE3E8] dark:border-[#252B3B]">
                  <div className="text-[11px] text-[#5B6570] dark:text-[#94A3B8] font-semibold">PYQs / Mistakes</div>
                  <div className="text-lg font-black text-[#1D6FB8] dark:text-[#60A5FA] mt-0.5">
                    {analyticsReport.summary.pyqsPracticed}{' '}
                    <span className="text-xs font-bold text-[#BE123C] dark:text-[#FB7185]">/ {analyticsReport.summary.activeMistakesCount} ✗</span>
                  </div>
                </div>
              </div>

              <AiInlineActionCard
                title="🎯 Today's 25-Min Smart Study Plan (AI)"
                subtitle="A daily target based on your weak topics, Mistake Diary and streak"
                buttonLabel="Get Today's 25-Min Target"
                cacheStorageKey={`rp_daily_ai_plan_${user?.id || 'u'}_${new Date().toISOString().slice(0, 10)}`}
                cacheTtlMs={18 * 60 * 60 * 1000}
                payloadBuilder={() => ({
                  mode: 'daily_plan',
                  dashboardSummary: {
                    activeStreak: streakInfo.activeStreak,
                    totalMocks: analyticsReport.summary.totalMocks,
                    avgAccuracy: analyticsReport.summary.avgAccuracy,
                    activeMistakes: analyticsReport.summary.activeMistakesCount,
                    weakTopics: analyticsReport.weakTopics?.slice(0, 5)?.map((t) => `${t.topic} (${t.accuracy}%)`) || [],
                  },
                })}
                user={user}
                onOpenAuth={onRefreshProfile}
                onOpenPassPro={(tab, pk) => {
                  onClose();
                  onOpenPassPro(tab, pk);
                }}
                allowWhatsApp
                compact
              />

              {/* Last 6 Mock Tests Accuracy Trend */}
              {analyticsReport.recentTrend.length > 0 && (
                <div className="p-4 rounded-2xl bg-white dark:bg-[#141822] border border-[#DFE3E8] dark:border-[#252B3B] space-y-3">
                  <div className="flex items-center justify-between">
                    <div className="text-xs font-black text-[#102A43] dark:text-[#F8FAFC] flex items-center gap-1.5">
                      <TrendingUp className="w-4 h-4 text-[#16A34A] dark:text-[#4ADE80]" />
                      <span>Recent Mock Tests Accuracy Trend</span>
                    </div>
                    <span className="text-[10px] text-[#5B6570] dark:text-[#94A3B8]">Last {analyticsReport.recentTrend.length} attempts</span>
                  </div>
                  <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-2.5 items-end pt-1">
                    {analyticsReport.recentTrend.map((t) => {
                      const barColor =
                        t.accuracy >= 75 ? 'bg-[#16A34A] dark:bg-[#22C55E]' : t.accuracy >= 50 ? 'bg-[#EA580C]' : 'bg-rose-500';
                      return (
                        <div key={t.id} className="p-2.5 rounded-xl bg-[#F4F7FA] dark:bg-[#1B2230] border border-[#DFE3E8] dark:border-[#252B3B] space-y-1.5">
                          <div className="flex items-center justify-between text-[11px] font-black">
                            <span className="text-[#102A43] dark:text-[#F8FAFC]">{t.accuracy}%</span>
                            <span className="text-[10px] text-[#5B6570] dark:text-[#94A3B8] font-semibold">{t.score}/{t.totalMarks}</span>
                          </div>
                          <div className="h-2 w-full rounded-full bg-[#DCE5EE] dark:bg-[#0B0E14] overflow-hidden">
                            <div
                              className={`h-full rounded-full ${barColor}`}
                              style={{ width: `${Math.max(8, Math.min(100, t.accuracy))}%` }}
                            />
                          </div>
                          <div className="text-[10px] text-[#5B6570] dark:text-[#94A3B8] truncate" title={t.label}>{t.label}</div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Subject-Wise Mastery Breakdown */}
              {analyticsReport.subjectStats.length > 0 && (
                <div className="p-4 rounded-2xl bg-white dark:bg-[#141822] border border-[#DFE3E8] dark:border-[#252B3B] space-y-3">
                  <div className="text-xs font-black text-[#102A43] dark:text-[#F8FAFC]">Subject-Wise Mastery Breakdown</div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {analyticsReport.subjectStats.map((s) => {
                      const badgeCls =
                        s.status === 'strong'
                          ? 'bg-[#ECFDF5] dark:bg-[#16A34A]/20 text-[#16A34A] dark:text-[#4ADE80] border-[#16A34A]/30'
                          : s.status === 'average'
                          ? 'bg-[#EA580C]/10 dark:bg-[#EA580C]/20 text-[#C24E0A] dark:text-[#FF8A3D] border-[#EA580C]/30'
                          : 'bg-[#FFF1F2] dark:bg-rose-500/15 text-[#BE123C] dark:text-[#FB7185] border-rose-500/30';
                      const barCls =
                        s.status === 'strong'
                          ? 'bg-[#16A34A] dark:bg-[#22C55E]'
                          : s.status === 'average'
                          ? 'bg-[#EA580C]'
                          : 'bg-rose-500';
                      return (
                        <div key={s.subject} className="p-3 rounded-xl bg-[#F4F7FA] dark:bg-[#1B2230] border border-[#DFE3E8] dark:border-[#252B3B] space-y-2">
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-xs font-bold text-[#102A43] dark:text-[#F8FAFC] truncate">{s.subject}</span>
                            <span className={`px-2 py-0.5 rounded-full text-[10px] font-black border uppercase ${badgeCls}`}>
                              {s.total > 0 ? `${s.accuracy}% (${s.status})` : `${s.mistakeBacklog} Mistakes`}
                            </span>
                          </div>
                          <div className="h-2 w-full rounded-full bg-[#DCE5EE] dark:bg-[#0B0E14] overflow-hidden">
                            <div
                              className={`h-full rounded-full ${barCls}`}
                              style={{ width: `${s.total > 0 ? Math.max(8, s.accuracy) : 15}%` }}
                            />
                          </div>
                          <div className="flex items-center justify-between text-[10px] text-[#5B6570] dark:text-[#94A3B8]">
                            <span>✓ {s.correct} Right • ✗ {s.wrong} Wrong</span>
                            {s.mistakeBacklog > 0 && (
                              <span className="text-[#BE123C] dark:text-[#FB7185] font-semibold">{s.mistakeBacklog} in diary</span>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Selection Readiness & 3-Gear Exam-Ready AI Mock Builder */}
              <div className="p-4 sm:p-5 rounded-2xl bg-white dark:bg-[#141822] border border-[#BFD9F2] dark:border-[#252B3B] space-y-3.5">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-[#DFE3E8] dark:border-[#252B3B]">
                  <div className="space-y-1">
                    <div className="text-xs sm:text-sm font-black text-[#102A43] dark:text-[#F8FAFC] flex items-center gap-2">
                      <Sparkles className="w-4 h-4 text-[#EA580C]" />
                      <span>🧬 Selection Readiness &amp; 2026/27 Exam Pattern Simulator</span>
                    </div>
                    <p className="text-[11px] text-[#3D4A57] dark:text-[#CBD5E1] leading-relaxed">{readinessReport.diagnosis}</p>
                  </div>
                  <div className="px-3.5 py-2 rounded-xl bg-[#F4F7FA] dark:bg-[#1B2230] border border-[#BFD9F2] dark:border-[#252B3B] text-center shrink-0">
                    <div className="text-[10px] font-bold text-[#5B6570] dark:text-[#94A3B8] uppercase">Exam Readiness</div>
                    <div className="text-lg font-black text-[#1D6FB8] dark:text-[#60A5FA]">{readinessReport.readinessPct}%</div>
                    <div className="text-[10px] font-bold text-[#C24E0A] dark:text-[#FF8A3D]">{readinessReport.gearLabel}</div>
                  </div>
                </div>

                {onLaunchAdaptiveMock && (
                  <div className="space-y-3">
                    <OptionTiles
                      label="1. Target Exam Track"
                      ariaLabel="Target exam track"
                      value={adaptiveExam}
                      onChange={handleSelectTargetExam}
                      options={EXAM_TRACK_OPTIONS.map((ex) => ({
                        value: ex.id,
                        icon: Target,
                        tint: 'bg-[#EEF5FC] dark:bg-[#1D6FB8]/20 text-[#1D6FB8] dark:text-[#60A5FA]',
                        title: ex.label,
                        desc: 'Adaptive mock target exam',
                      }))}
                    />

                    <OptionTiles
                      label="2. Difficulty & New-Question Mix"
                      ariaLabel="Difficulty and new-question mix"
                      value={adaptiveGear}
                      onChange={(id) => { gearTouchedRef.current = true; setAdaptiveGear(id); }}
                      options={GEAR_LEVEL_OPTIONS.map((g) => ({
                        value: g.id,
                        icon: Zap,
                        tint: 'bg-[#EA580C]/10 dark:bg-[#EA580C]/20 text-[#EA580C] dark:text-[#FF8A3D]',
                        title: g.shortLabel,
                        desc: g.desc,
                        badge: readinessReport.recommendedGear === g.id ? 'AI Pick' : undefined,
                      }))}
                    />

                    <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                      <span className="text-[11px] text-[#5B6570] dark:text-[#94A3B8]">
                        {adaptiveGear === 'topper'
                          ? '🚀 100% Unseen 2026/27 Multi-Concept & Tough Level'
                          : adaptiveGear === 'hybrid'
                          ? '⚡ 60% Weak/Speed PYQs + 40% Unseen New-Pattern Qs'
                          : '📚 100% Target-Exam Weak & Speed-Trap PYQs'}
                      </span>
                      <div className="flex flex-wrap items-center gap-2 shrink-0">
                        <button
                          type="button"
                          disabled={launchingAdaptive}
                          onClick={() =>
                            onLaunchAdaptiveMock({
                              maxQuestions: 30,
                              targetExam: adaptiveExam,
                              gear: adaptiveGear,
                            })
                          }
                          className="px-4 py-2 rounded-xl bg-[#EA580C] hover:bg-[#C24E0A] text-white rp-keep-white font-black text-xs inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-60 shadow"
                        >
                          {launchingAdaptive ? <RefreshCw className="w-3.5 h-3.5 animate-spin" /> : <Zap className="w-3.5 h-3.5 fill-current" />}
                          <span>{launchingAdaptive ? 'Building CBT...' : 'Launch 30-Q CBT'}</span>
                        </button>
                        <button
                          type="button"
                          disabled={launchingAdaptive}
                          onClick={() =>
                            onLaunchAdaptiveMock({
                              maxQuestions: 50,
                              targetExam: adaptiveExam,
                              gear: adaptiveGear,
                            })
                          }
                          className="px-3 py-2 rounded-xl bg-[#F4F7FA] dark:bg-[#1B2230] hover:bg-[#DCE5EE] dark:hover:bg-[#252B3B] border border-[#DFE3E8] dark:border-[#252B3B] text-[#243444] dark:text-[#F8FAFC] font-bold text-xs cursor-pointer disabled:opacity-60"
                        >
                          50-Q Full
                        </button>
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {/* Actionable Weak Topics Radar */}
              {analyticsReport.weakTopics.length > 0 ? (
                <div className="p-4 rounded-2xl bg-white dark:bg-[#141822] border border-rose-200 dark:border-rose-500/30 space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <AlertCircle className="w-4 h-4 text-[#BE123C] dark:text-[#FB7185]" />
                      <span className="text-xs font-black text-[#102A43] dark:text-[#F8FAFC] uppercase tracking-wide">
                        Priority Weak Topics ({analyticsReport.weakTopics.length}) — fix these first
                      </span>
                    </div>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {analyticsReport.weakTopics.map((w) => (
                      <div
                        key={`${w.subject}-${w.topic}`}
                        className="rounded-2xl bg-[#F4F7FA] dark:bg-[#1B2230] border border-[#DFE3E8] dark:border-[#252B3B] p-3.5 flex flex-col justify-between gap-3 min-w-0"
                      >
                        <div className="min-w-0 space-y-1.5">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="px-2 py-0.5 rounded bg-[#FFF1F2] dark:bg-rose-500/15 text-[#BE123C] dark:text-[#FB7185] text-[10px] font-bold">
                              {w.subject}
                            </span>
                            <span className="text-xs font-bold text-[#102A43] dark:text-[#F8FAFC] truncate">{w.topic}</span>
                          </div>
                          <div className="text-[11px] text-[#5B6570] dark:text-[#94A3B8]">
                            Accuracy: <b className="text-[#BE123C] dark:text-[#FB7185]">{w.accuracy}%</b>
                            {w.total > 0 && ` (${w.correct}/${w.total} right)`}
                            {w.mistakeCount > 0 && ` • ${w.mistakeCount} saved mistakes`}
                          </div>
                        </div>
                        <div className="flex flex-wrap items-center gap-2 shrink-0">
                          {onLaunchWeakMiniMock && (
                            <button
                              type="button"
                              onClick={() => onLaunchWeakMiniMock(w)}
                              disabled={Boolean(launchingWeakTopicKey)}
                              className="px-3.5 py-2 rounded-xl bg-[#EA580C] hover:bg-[#C24E0A] text-white rp-keep-white text-[11px] font-black flex items-center justify-center gap-1.5 cursor-pointer shadow-md disabled:opacity-60"
                            >
                              {launchingWeakTopicKey === `${w.subject}::${w.topic}` ? (
                                <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                              ) : (
                                <Zap className="w-3.5 h-3.5 fill-current" />
                              )}
                              <span>
                                {launchingWeakTopicKey === `${w.subject}::${w.topic}`
                                  ? 'Preparing 15 Qs...'
                                  : '15-Q Mini CBT'}
                              </span>
                            </button>
                          )}
                          {onLaunchWeakTopicDrill && (
                            <button
                              type="button"
                              onClick={() => onLaunchWeakTopicDrill(w)}
                              className="px-3 py-2 rounded-xl bg-white dark:bg-[#141822] hover:bg-[#EEF2F6] dark:hover:bg-[#252B3B] text-[#1D6FB8] dark:text-[#60A5FA] border border-[#BFD9F2] dark:border-[#252B3B] text-[11px] font-bold flex items-center justify-center gap-1.5 cursor-pointer"
                            >
                              <Eye className="w-3.5 h-3.5" />
                              <span>Mistakes / PYQ</span>
                            </button>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              ) : (
                <div className="p-6 rounded-2xl bg-white dark:bg-[#141822] border border-[#DFE3E8] dark:border-[#252B3B] text-center space-y-2">
                  <Target className="w-7 h-7 text-[#1D6FB8] dark:text-[#60A5FA] mx-auto opacity-80" />
                  <div className="text-xs font-bold text-[#102A43] dark:text-[#F8FAFC]">Your weak-topic radar is getting ready</div>
                  <p className="text-[11px] text-[#5B6570] dark:text-[#94A3B8] max-w-md mx-auto">
                    Attempt one mock test or 5–10 PYQs and your weak chapters and subject accuracy bars will appear here automatically.
                  </p>
                </div>
              )}

              {/* Strong Topics Badges */}
              {analyticsReport.strongTopics.length > 0 && (
                <div className="p-4 rounded-2xl bg-white dark:bg-[#141822] border border-[#16A34A]/30 space-y-2.5">
                  <div className="text-xs font-black text-[#16A34A] dark:text-[#4ADE80] flex items-center gap-1.5">
                    <CheckCircle2 className="w-4 h-4" />
                    <span>Strong Topics Mastery (75%+ Accuracy)</span>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
                    {analyticsReport.strongTopics.map((st) => (
                      <div key={`${st.subject}-${st.topic}`} className="rounded-2xl bg-[#F4F7FA] dark:bg-[#1B2230] border border-[#DFE3E8] dark:border-[#252B3B] p-3.5 min-w-0">
                        <span className="flex h-9 w-9 items-center justify-center rounded-full bg-[#ECFDF5] dark:bg-[#16A34A]/20 text-[#16A34A] dark:text-[#4ADE80]">
                          <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
                        </span>
                        <span className="block mt-2 text-sm font-extrabold leading-snug text-[#102A43] dark:text-[#F8FAFC]">{st.topic}</span>
                        <span className="block mt-0.5 text-xs leading-snug text-[#5B6570] dark:text-[#94A3B8]">{st.subject} · {st.accuracy}% accuracy</span>
                        <span className="inline-block mt-1.5 rounded-full bg-[#ECFDF5] dark:bg-[#16A34A]/20 text-[#16A34A] dark:text-[#4ADE80] text-[10px] font-black uppercase tracking-wide px-2 py-0.5">Strong</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* TEST HISTORY TAB */}
          {activeTab === 'history' && (
            <div className="space-y-4">
              <ScoreGraph attempts={attempts} />
              <div className="flex items-center justify-between">
                <h3 className="text-sm sm:text-base font-extrabold text-[#102A43] dark:text-[#F8FAFC]">
                  Completed Mock Tests ({attempts.length})
                </h3>
                <button
                  type="button"
                  onClick={fetchTestHistory}
                  className="px-3 py-1.5 rounded-xl bg-white dark:bg-[#141822] border border-[#DFE3E8] dark:border-[#252B3B] text-[#5B6570] dark:text-[#94A3B8] hover:text-[#102A43] dark:hover:text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <RefreshCw className={`w-3.5 h-3.5 ${loadingHistory ? 'animate-spin' : ''}`} />
                  <span>Refresh</span>
                </button>
              </div>

              {loadingHistory ? (
                <div className="py-10 text-center text-xs text-[#5B6570] dark:text-[#94A3B8]">Loading your test history...</div>
              ) : attempts.length === 0 ? (
                <div className="py-10 text-center rounded-2xl bg-white dark:bg-[#141822] border border-[#DFE3E8] dark:border-[#252B3B] text-xs text-[#5B6570] dark:text-[#94A3B8]">
                  You have not submitted a mock test yet. Attempt your first mock test to see it here.
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {attempts.map((a) => {
                    const tId = String(a.test_id || '');
                    const isOfficialOrLive =
                      officialTestIds.has(a.test_id) || tId.startsWith('live_');
                    const lockInfo = getLiveLockState(a);
                    const canReopen = Boolean(
                      onReopenAttempt && isOfficialOrLive && (a.answers_json || lockInfo.locked)
                    );
                    const isOpeningThis = reopeningAttemptId === a.id;
                    return (
                      <div key={a.id} className="rounded-2xl bg-white dark:bg-[#141822] border border-[#DFE3E8] dark:border-[#252B3B] shadow-sm p-4 flex flex-col justify-between gap-3 min-w-0">
                        <div className="min-w-0">
                          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#EA580C]/10 dark:bg-[#EA580C]/20 text-[#EA580C]">
                            <Trophy className="w-5 h-5" aria-hidden="true" />
                          </span>
                          <div className="mt-2.5 text-sm font-extrabold leading-snug text-[#102A43] dark:text-[#F8FAFC]">{a.test_title}</div>
                          <div className="text-[11px] text-[#5B6570] dark:text-[#94A3B8] mt-0.5">
                            {new Date(a.created_at).toLocaleString('en-IN')}
                            {lockInfo.locked ? (
                              <> • <b className="text-[#EA580C]">Unlocks {lockInfo.unlockLabel}</b></>
                            ) : (
                              <> • Accuracy: <b className="text-[#1D6FB8] dark:text-[#60A5FA]">{a.accuracy}%</b></>
                            )}
                          </div>
                        </div>
                        <div className="flex flex-wrap items-center gap-2.5 text-xs shrink-0">
                          {lockInfo.locked ? (
                            <div className="px-3 py-1 rounded-lg bg-[#FFF7EF] dark:bg-[#231912] text-[#EA580C] dark:text-[#FB923C] font-bold border border-[#F3C9A8] dark:border-[#EA580C]/40">
                              Result Sealed Until {lockInfo.unlockLabel}
                            </div>
                          ) : (
                            <>
                              <div className="px-3 py-1 rounded-lg bg-[#ECFDF5] dark:bg-[#16A34A]/20 text-[#16A34A] dark:text-[#4ADE80] font-bold border border-[#16A34A]/25">
                                Score: {a.score} / {a.total_marks}
                              </div>
                              <div className="text-[11px] text-[#5B6570] dark:text-[#94A3B8]">
                                ✓{a.correct_count} • ✗{a.wrong_count}
                              </div>
                            </>
                          )}
                          {canReopen && (
                            <button
                              type="button"
                              onClick={() => onReopenAttempt(a)}
                              disabled={Boolean(reopeningAttemptId)}
                              className="px-3 py-1.5 rounded-xl bg-[#EEF5FC] dark:bg-[#1D6FB8]/20 hover:bg-[#DCECF9] dark:hover:bg-[#1D6FB8]/30 text-[#1D6FB8] dark:text-[#60A5FA] border border-[#BFD9F2] dark:border-[#1D6FB8]/30 text-[11px] font-bold flex items-center gap-1.5 cursor-pointer disabled:opacity-60 transition-colors"
                            >
                              {isOpeningThis ? (
                                <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                              ) : (
                                <Eye className="w-3.5 h-3.5" />
                              )}
                              <span>
                                {isOpeningThis
                                  ? 'Loading...'
                                  : lockInfo.locked
                                    ? 'View Sealed Receipt'
                                    : tId.startsWith('live_')
                                      ? 'Scorecard, Gift & Certificate'
                                      : 'View Solutions & Rank'}
                              </span>
                            </button>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {/* FRIENDS, WALLET & PASS PRO TAB */}
          {activeTab === 'wallet' && (
            <div className="space-y-4">
              {/* Pass Pro Card */}
              <div id="rp-dash-pass" className={`p-4 sm:p-5 rounded-2xl border shadow-sm scroll-mt-4 bg-white dark:bg-[#141822] ${hasPassPro ? 'border-[#EA580C]/40' : 'border-[#DFE3E8] dark:border-[#252B3B]'}`}>
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div>
                    <div className="text-sm font-bold text-[#102A43] dark:text-[#F8FAFC] flex items-center gap-1.5">
                      <Crown className="w-4 h-4 text-[#EA580C]" /> Pass Pro
                    </div>
                    <div className="text-lg font-black text-[#102A43] dark:text-[#F8FAFC] mt-1 flex items-center gap-2">
                      {hasPassPro ? (
                        <>
                          <Crown className="w-5 h-5 text-[#EA580C] fill-[#EA580C]" />
                          <span>
                            {resolvePassType({ ...profile, plan_key: profile?.plan_key || myLatestPayment?.plan_key }).label} active
                          </span>
                        </>
                      ) : (
                        <span className="flex items-baseline gap-1.5">
                          <span>Pay ₹49</span>
                          <span className="text-xs text-[#94A3B8] line-through">₹350</span>
                          <span className="text-sm font-semibold text-[#5B6570] dark:text-[#94A3B8]">/ 18 Months (1 Yr + 6M Free)</span>
                        </span>
                      )}
                    </div>
                    <div className="text-[13px] text-[#5B6570] dark:text-[#94A3B8] mt-1">8,300+ Mock Tests · 21,483+ PYQs · Ad-Free PDF Notes</div>
                    {hasPassPro && profile && (
                      <div className="mt-3 max-w-md">
                        <PassDaysRemaining profile={profile} onRenew={() => { onClose(); onOpenPassPro(); }} />
                      </div>
                    )}
                  </div>

                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    {(profile?.pass_pro_plan === 'paid' || myLatestPayment) && (
                      <>
                        <button
                          type="button"
                          onClick={() => downloadPaymentReceiptPng({ payment: myLatestPayment, user, profile })}
                          className="px-3.5 py-2 rounded-xl bg-[#F4F7FA] dark:bg-[#1B2230] hover:bg-[#EEF2F6] dark:hover:bg-[#252B3B] border border-[#DFE3E8] dark:border-[#252B3B] text-[#C24E0A] dark:text-[#FF8A3D] font-bold text-xs inline-flex items-center gap-1.5 cursor-pointer"
                        >
                          <Download className="w-3.5 h-3.5" />
                          <span>Receipt PNG</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => printPaymentReceiptPdf({ payment: myLatestPayment, user, profile })}
                          className="px-3.5 py-2 rounded-xl bg-[#F4F7FA] dark:bg-[#1B2230] hover:bg-[#EEF2F6] dark:hover:bg-[#252B3B] border border-[#BFD9F2] dark:border-[#252B3B] text-[#1D6FB8] dark:text-[#60A5FA] font-bold text-xs inline-flex items-center gap-1.5 cursor-pointer"
                        >
                          <Printer className="w-3.5 h-3.5" />
                          <span>PDF Receipt</span>
                        </button>
                      </>
                    )}
                    {!hasPassPro && (
                      <button
                        type="button"
                        onClick={() => { onClose(); onOpenPassPro(); }}
                        className="min-h-[46px] px-5 py-2.5 rounded-xl bg-[#EA580C] hover:bg-[#C24E0A] text-white rp-keep-white font-black text-sm shadow-sm cursor-pointer"
                      >
                        Get Pass Pro
                      </button>
                    )}
                  </div>
                </div>
              </div>

              {showExpiryWarning && (
                <div className="p-4 rounded-2xl bg-gradient-to-r from-[#EA580C]/10 via-rose-500/10 to-white dark:from-[#EA580C]/20 dark:via-rose-500/10 dark:to-[#141822] border border-[#EA580C]/30 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="flex items-start gap-2.5 text-xs">
                    <AlertTriangle className="w-4 h-4 text-[#EA580C] shrink-0 mt-0.5" />
                    <div>
                      <div className="font-black text-[#C24E0A] dark:text-[#FF8A3D]">
                        Pass Expiring in {daysUntilExpiry === 0 ? 'Less than 24h' : `${daysUntilExpiry} Day${daysUntilExpiry > 1 ? 's' : ''}`}!
                      </div>
                      <p className="text-[#3D4A57] dark:text-[#CBD5E1] mt-0.5">
                        Renew to keep your access and Mistake Diary uninterrupted with <span className="font-mono font-bold text-[#16A34A] dark:text-[#4ADE80]">RAIL10</span> (10% off).
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      onClose();
                      onOpenPassPro('paid', 'pass_pro_annual');
                    }}
                    className="px-4 py-2 rounded-xl bg-[#EA580C] hover:bg-[#C24E0A] text-white rp-keep-white font-black text-xs shrink-0 cursor-pointer transition-all"
                  >
                    Renew with RAIL10
                  </button>
                </div>
              )}

              <PointsPassExtras user={user} profile={profile} hasPassPro={hasPassPro} onRefreshProfile={onRefreshProfile} onOpenPassPro={onOpenPassPro} onClose={onClose} />

              {/* 3-Card Referral & Wallet Summary */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
                <div className="p-4 rounded-2xl bg-white dark:bg-[#141822] border border-[#DFE3E8] dark:border-[#252B3B]">
                  <div className="flex items-center justify-between text-[#5B6570] dark:text-[#94A3B8]">
                    <span>Your Referral Code</span>
                    {!profile?.referral_code && onRefreshProfile && (
                      <button
                        type="button"
                        onClick={onRefreshProfile}
                        title="Refresh Profile"
                        className="text-[#1D6FB8] dark:text-[#60A5FA] cursor-pointer"
                      >
                        <RefreshCw className="w-3 h-3" />
                      </button>
                    )}
                  </div>
                  <div className="text-[#1D6FB8] dark:text-[#60A5FA] font-mono font-black text-sm mt-1">
                    {profile?.referral_code || 'SYNC PENDING'}
                  </div>
                </div>
                <div className="p-4 rounded-2xl bg-white dark:bg-[#141822] border border-[#DFE3E8] dark:border-[#252B3B]">
                  <div className="text-[#5B6570] dark:text-[#94A3B8]">Verified Referrals</div>
                  <div className="text-[#C24E0A] dark:text-[#FF8A3D] font-black text-sm mt-1">
                    {profile?.referral_count || 0} Friends referred
                  </div>
                </div>
                <div className="p-4 rounded-2xl bg-white dark:bg-[#141822] border border-[#DFE3E8] dark:border-[#252B3B]">
                  <div className="text-[#5B6570] dark:text-[#94A3B8]">Study Wallet Balance</div>
                  <div className="font-black text-[#16A34A] dark:text-[#4ADE80] text-sm mt-1 flex items-center gap-1.5 tabular-nums">
                    <Wallet className="w-3.5 h-3.5" />
                    <span>₹{getEffectiveWalletBalance(profile, user) ?? '—'}</span>
                  </div>
                  <div className="text-[10px] text-[#5B6570] dark:text-[#94A3B8] mt-0.5">
                    {hasPassPro
                      ? 'Pass Pro active'
                      : 'Applies automatically at Pass Pro checkout'}
                  </div>
                </div>
              </div>

              <ReferralCreditPanel user={user} profile={profile} onRefreshProfile={onRefreshProfile} />

              {/* Direct Referral Link Generator */}
              <div className="p-4 sm:p-5 rounded-2xl bg-white dark:bg-[#141822] border border-[#BFD9F2] dark:border-[#252B3B] space-y-3">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="flex items-center gap-1.5 text-xs font-black text-[#1D6FB8] dark:text-[#60A5FA] uppercase tracking-wide">
                      <Gift className="w-4 h-4" />
                      <span>Direct Referral Invite Link — Friend Buys Pass, You Get a Free 3-Month Pass</span>
                    </div>
                    <p className="text-[11px] text-[#5B6570] dark:text-[#94A3B8] mt-1">
                      Share this direct link with friends. When a friend buys Pass Pro for ₹49 or more, you earn a ₹40 referral credit for a free 3-month Pass. No limit.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={fetchMyReferrals}
                    title="Refresh Referrals"
                    className="p-1.5 rounded-lg bg-[#F4F7FA] dark:bg-[#1B2230] border border-[#DFE3E8] dark:border-[#252B3B] text-[#5B6570] dark:text-[#94A3B8] hover:text-[#102A43] dark:hover:text-white cursor-pointer shrink-0"
                  >
                    <RefreshCw className={`w-3.5 h-3.5 ${loadingReferrals ? 'animate-spin' : ''}`} />
                  </button>
                </div>

                {profile?.referral_code ? (
                  <>
                    <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
                      <div className="flex-1 px-3 py-2.5 rounded-xl bg-[#F4F7FA] dark:bg-[#0B0E14] border border-[#DFE3E8] dark:border-[#252B3B] text-xs font-mono text-[#1D6FB8] dark:text-[#60A5FA] truncate select-all">
                        {`${window.location.origin}/?ref=${profile.referral_code}`}
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          trackEvent('referral_share', { channel: 'copy' });
                          const url = `${window.location.origin}/?ref=${profile.referral_code}`;
                          navigator.clipboard?.writeText(url);
                          setCopiedLink(true);
                          setTimeout(() => setCopiedLink(false), 2500);
                        }}
                        className="px-4 py-2.5 rounded-xl bg-[#EA580C] hover:bg-[#C24E0A] text-white rp-keep-white font-black text-xs flex items-center justify-center gap-1.5 cursor-pointer shrink-0 transition-all"
                      >
                        {copiedLink ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                        <span>{copiedLink ? 'Link Copied!' : 'Copy Invite Link'}</span>
                      </button>
                    </div>

                    <div className="grid grid-cols-2 gap-2">
                      <a
                        href={`https://wa.me/?text=${encodeURIComponent(`Practise 8,300+ free Railway ALP, NTPC and Group D mock tests in a real TCS iON CBT-style interface. Join using my invite link:\n${window.location.origin}/?ref=${profile.referral_code}`)}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        onClick={() => trackEvent('referral_share', { channel: 'whatsapp' })}
                        className="py-2.5 rounded-xl bg-[#ECFDF5] dark:bg-[#16A34A]/15 text-[#16A34A] dark:text-[#4ADE80] border border-[#16A34A]/25 font-bold text-xs flex items-center justify-center gap-1.5 transition-all"
                      >
                        <Share2 className="w-3.5 h-3.5" />
                        <span>Share on WhatsApp</span>
                      </a>
                      <a
                        href={`https://t.me/share/url?url=${encodeURIComponent(`${window.location.origin}/?ref=${profile.referral_code}`)}&text=${encodeURIComponent('🚂 Railway ALP / NTPC / Group D 8,300+ CBT Mock Tests Free Practice 👇')}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        onClick={() => trackEvent('referral_share', { channel: 'telegram' })}
                        className="py-2.5 rounded-xl bg-[#EEF5FC] dark:bg-[#1D6FB8]/20 text-[#1D6FB8] dark:text-[#60A5FA] border border-[#BFD9F2] dark:border-[#1D6FB8]/30 font-bold text-xs flex items-center justify-center gap-1.5 transition-all"
                      >
                        <Send className="w-3.5 h-3.5" />
                        <span>Share on Telegram</span>
                      </a>
                    </div>

                    {referralsList.length > 0 && (
                      <div className="pt-2 border-t border-[#DFE3E8] dark:border-[#252B3B] space-y-1.5">
                        <div className="text-[11px] font-bold text-[#3D4A57] dark:text-[#CBD5E1] flex items-center gap-1.5">
                          <Users className="w-3.5 h-3.5 text-[#1D6FB8] dark:text-[#60A5FA]" />
                          <span>Friends Joined via Your Link ({referralsList.length})</span>
                        </div>
                        <div className="max-h-28 overflow-y-auto space-y-1.5 pr-1">
                          {referralsList.map((r) => (
                            <div
                              key={r.id}
                              className="flex items-center justify-between px-3 py-1.5 rounded-lg bg-[#F4F7FA] dark:bg-[#1B2230] border border-[#DFE3E8] dark:border-[#252B3B] text-[11px]"
                            >
                              <span className="text-[#3D4A57] dark:text-[#E2E8F0] font-mono">{maskEmail(r.referred_email)}</span>
                              <span
                                className={`px-2 py-0.5 rounded font-bold text-[10px] uppercase ${
                                  r.status === 'verified'
                                    ? 'bg-[#ECFDF5] dark:bg-[#16A34A]/20 text-[#16A34A] dark:text-[#4ADE80]'
                                    : 'bg-[#EA580C]/10 dark:bg-[#EA580C]/20 text-[#EA580C] dark:text-[#FF8A3D]'
                                }`}
                              >
                                {r.status === 'verified' ? 'Verified ✓' : 'Pending Verify'}
                              </span>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </>
                ) : (
                  <div className="text-xs text-[#5B6570] dark:text-[#94A3B8]">
                    Your referral link is being generated. Tap the refresh icon above to reload.
                  </div>
                )}
              </div>

              <FriendsPanel onNavigateTab={onNavigateTab} onClose={onClose} />

              <StreakCard studyStreak={streakInfo} user={user} />

              {/* Aspirant Milestone Badges */}
              <div className="p-4 sm:p-5 rounded-2xl bg-white dark:bg-[#141822] border border-[#DFE3E8] dark:border-[#252B3B] space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <Flame className={`w-4 h-4 ${streakInfo.activeStreak > 0 ? 'text-[#EA580C] fill-[#EA580C]' : 'text-[#5B6570] dark:text-[#94A3B8]'}`} />
                    <span className="text-xs font-black text-[#102A43] dark:text-[#F8FAFC] uppercase tracking-wide">Daily Study Streak &amp; Badges</span>
                  </div>
                  <div className="flex items-center gap-3 text-[11px] font-bold flex-wrap">
                    <span className="text-[#EA580C] dark:text-[#FF8A3D]">🔥 Current: {streakInfo.activeStreak}d</span>
                    <span className="text-[#5B6570] dark:text-[#94A3B8]">Best: {streakInfo.bestStreak}d</span>
                    <span className="text-[#1D6FB8] dark:text-[#60A5FA]">Sets: {streakInfo.totalSessions}</span>
                    {streakInfo.streakBonusActive ? (
                      <span className="px-2 py-0.5 rounded-full bg-[#ECFDF5] dark:bg-[#16A34A]/20 border border-[#16A34A]/25 text-[#16A34A] dark:text-[#4ADE80] text-[10px] font-black">
                        7-Day Streak Milestone Earned
                      </span>
                    ) : (
                      <span className="text-[10px] text-[#5B6570] dark:text-[#94A3B8] font-semibold">
                        (7-day streak = 20 points, 30-day = 100 points)
                      </span>
                    )}
                  </div>
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
                  {STREAK_BADGES.map((b) => {
                    const earned = streakInfo.unlockedBadges?.includes(b.id);
                    return (
                      <div
                        key={b.id}
                        title={b.desc}
                        className={`p-2.5 rounded-xl border text-center transition-all ${
                          earned
                            ? 'bg-[#EA580C]/10 dark:bg-[#EA580C]/20 border-[#EA580C]/35 text-[#102A43] dark:text-[#F8FAFC] shadow-sm'
                            : 'bg-[#F4F7FA] dark:bg-[#1B2230] border-[#DFE3E8] dark:border-[#252B3B] text-[#5B6570] dark:text-[#94A3B8] opacity-65'
                        }`}
                      >
                        <div className="text-lg">{b.icon}</div>
                        <div className="text-[10px] font-black mt-0.5 truncate">{b.title}</div>
                        <div className="text-[10px] leading-tight mt-0.5">{earned ? 'Unlocked ✓' : b.desc}</div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {/* EXAMS & SETTINGS TAB */}
          {activeTab === 'settings' && (
            <div className="space-y-4">
              {/* My Exam Preferences */}
              <div className="p-4 sm:p-5 rounded-2xl bg-white dark:bg-[#141822] border border-[#DFE3E8] dark:border-[#252B3B] shadow-sm" aria-label="My exam preferences">
                <div className="text-base font-extrabold text-[#102A43] dark:text-[#F8FAFC]">My Exams</div>
                <p className="text-xs sm:text-[13px] text-[#5B6570] dark:text-[#94A3B8] mt-1 leading-relaxed">
                  Preparing for more than one exam? Select all of them. Your homepage, mock tests,
                  notes and answer key shortcuts are arranged around your selected exams, and
                  changes apply immediately.
                </p>
                <div className="mt-4">
                  <ExamPreferencePicker value={examPrefs} onChange={handleExamPrefsChange} />
                </div>
                {examPrefsNote && (
                  <p className="mt-3 text-xs font-bold text-[#16A34A] dark:text-[#4ADE80]" role="status">
                    {examPrefsNote}
                  </p>
                )}
              </div>

              {/* Multi-Device Cloud Study Sync */}
              {(() => {
                const payload = getLocalCloudPayload();
                const realMistakesCount = (payload.mistakes_json || []).filter(
                  (m) => m && !String(m.id || '').startsWith('sample_')
                ).length;
                const pyqSolvedCount = Object.keys(payload.pyq_progress_json?.attempts || {}).length;
                const pyqSavedCount = Object.keys(payload.pyq_progress_json?.bookmarks || {}).length;
                const topicsCount = Object.keys(payload.streak_json?.topicStats || {}).length;
                const syncStatus = cloudSyncState?.status || 'ready';
                const syncedTimeText = cloudSyncState?.syncedAt
                  ? new Date(cloudSyncState.syncedAt).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })
                  : null;

                return (
                  <div className="p-4 rounded-2xl bg-white dark:bg-[#141822] border border-[#BFD9F2] dark:border-[#252B3B] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <Cloud className="w-4 h-4 text-[#1D6FB8] dark:text-[#60A5FA]" />
                        <span className="text-xs font-black text-[#102A43] dark:text-[#F8FAFC] uppercase tracking-wide">
                          Multi-Device Cloud Study Sync
                        </span>
                        <span
                          className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                            syncStatus === 'syncing'
                              ? 'bg-[#EA580C]/10 text-[#EA580C]'
                              : syncStatus === 'error'
                              ? 'bg-[#FFF1F2] dark:bg-rose-500/15 text-[#BE123C] dark:text-[#FB7185]'
                              : 'bg-[#ECFDF5] dark:bg-[#16A34A]/20 text-[#16A34A] dark:text-[#4ADE80]'
                          }`}
                        >
                          {syncStatus === 'syncing'
                            ? 'Syncing...'
                            : syncStatus === 'error'
                            ? 'Offline / Pending'
                            : syncedTimeText
                            ? `Synced ✓ ${syncedTimeText}`
                            : 'Cloud Ready'}
                        </span>
                      </div>
                      <p className="text-[11px] text-[#5B6570] dark:text-[#94A3B8]">
                        Mistakes ({realMistakesCount}) · PYQs ({pyqSolvedCount} solved, {pyqSavedCount} saved) · Topics ({topicsCount}) · Streak ({streakInfo.activeStreak} days) sync automatically across devices.
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={handleManualCloudSync}
                      disabled={syncingCloudNow}
                      className="px-3.5 py-2 rounded-xl bg-[#EEF5FC] dark:bg-[#1D6FB8]/20 hover:bg-[#DCECF9] dark:hover:bg-[#1D6FB8]/30 text-[#1D6FB8] dark:text-[#60A5FA] border border-[#BFD9F2] dark:border-[#1D6FB8]/30 text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer shrink-0 disabled:opacity-60"
                    >
                      <RefreshCw className={`w-3.5 h-3.5 ${syncingCloudNow ? 'animate-spin' : ''}`} />
                      <span>{syncingCloudNow ? 'Syncing...' : 'Sync Now'}</span>
                    </button>
                  </div>
                );
              })()}

              {/* Telegram AI Bot Account Sync Card */}
              <div className="p-4 rounded-2xl bg-white dark:bg-[#141822] border border-[#BFD9F2] dark:border-[#252B3B] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <Send className="w-4 h-4 text-[#1D6FB8] dark:text-[#60A5FA]" />
                    <span className="text-xs font-black text-[#102A43] dark:text-[#F8FAFC] uppercase tracking-wide">
                      Telegram AI Bot Sync (@RailwayPrepOfficialBot)
                    </span>
                    {tgLink && (
                      <span className="px-2 py-0.5 rounded-full bg-[#ECFDF5] dark:bg-[#16A34A]/20 text-[#16A34A] dark:text-[#4ADE80] text-[10px] font-bold">
                        Linked ✓ {tgLink.tg_username ? `@${tgLink.tg_username}` : `ID ${tgLink.tg_user_id}`}
                      </span>
                    )}
                  </div>
                  <p className="text-[11px] text-[#5B6570] dark:text-[#94A3B8]">
                    Link your account to use your Pass Pro AI quota on the Telegram bot and save Telegram doubts to your Mistake Diary in one tap.
                  </p>
                  {tgLinkCode && !tgLink && (
                    <div className="pt-1 flex flex-wrap items-center gap-2">
                      <a
                        href={`https://t.me/RailwayPrepOfficialBot?start=link_${tgLinkCode}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="px-3 py-1.5 rounded-xl bg-[#1D6FB8] hover:bg-[#155A94] text-white rp-keep-white font-black text-xs inline-flex items-center gap-1.5"
                      >
                        <Send className="w-3.5 h-3.5" />
                        <span>Open Telegram &amp; Tap Start (15m valid)</span>
                      </a>
                      <span className="text-[10px] font-mono text-[#5B6570] dark:text-[#94A3B8]">Code: {tgLinkCode}</span>
                    </div>
                  )}
                </div>

                {tgLink ? (
                  <button
                    type="button"
                    disabled={tgLinking}
                    onClick={handleUnlinkTelegram}
                    className="px-3.5 py-2 rounded-xl bg-[#F4F7FA] dark:bg-[#1B2230] hover:bg-[#FFF1F2] dark:hover:bg-rose-500/15 border border-[#DFE3E8] dark:border-[#252B3B] text-[#3D4A57] dark:text-[#CBD5E1] hover:text-[#BE123C] text-xs font-bold shrink-0 cursor-pointer"
                  >
                    Unlink Bot
                  </button>
                ) : (
                  <button
                    type="button"
                    disabled={tgLinking}
                    onClick={handleGenerateTelegramLink}
                    className="px-3.5 py-2 rounded-xl bg-[#EEF5FC] dark:bg-[#1D6FB8]/20 hover:bg-[#DCECF9] dark:hover:bg-[#1D6FB8]/30 border border-[#BFD9F2] dark:border-[#1D6FB8]/30 text-[#1D6FB8] dark:text-[#60A5FA] text-xs font-black shrink-0 cursor-pointer disabled:opacity-60"
                  >
                    {tgLinking ? 'Generating...' : tgLinkCode ? 'Regenerate Link' : 'Connect Telegram Bot'}
                  </button>
                )}
              </div>

              {/* Leaderboard Visibility */}
              <div id="rp-dash-leaderboard" className="p-4 rounded-2xl shadow-sm scroll-mt-4 bg-white dark:bg-[#141822] border border-[#DFE3E8] dark:border-[#252B3B] flex items-center justify-between gap-3">
                <div>
                  <div className="text-sm font-bold text-[#102A43] dark:text-[#F8FAFC]">Show my name on the leaderboard</div>
                  <p className="text-xs text-[#5B6570] dark:text-[#94A3B8] mt-0.5">
                    Every student is included automatically with first name and score only. Turn this off to hide your name.
                  </p>
                </div>
                <button
                  type="button"
                  role="switch"
                  aria-checked={leaderboardVisible}
                  aria-label="Show my name on the leaderboard"
                  disabled={leaderboardSaving}
                  onClick={handleToggleLeaderboard}
                  className={`relative shrink-0 w-12 h-7 rounded-full transition-colors cursor-pointer disabled:opacity-60 ${
                    leaderboardVisible ? 'bg-[#EA580C]' : 'bg-[#B9C4CE] dark:bg-[#252B3B]'
                  }`}
                >
                  <span
                    className={`absolute top-1 w-5 h-5 rounded-full bg-white shadow transition-all ${
                      leaderboardVisible ? 'left-6' : 'left-1'
                    }`}
                  />
                </button>
              </div>

              {/* Zone, Category & Gender */}
              <div className="p-4 rounded-2xl shadow-sm bg-white dark:bg-[#141822] border border-[#DFE3E8] dark:border-[#252B3B]" aria-label="Leaderboard profile settings">
                <div className="text-sm font-bold text-[#102A43] dark:text-[#F8FAFC]">Your Zone, Category and Gender</div>
                <p className="text-xs text-[#5B6570] dark:text-[#94A3B8] mt-0.5">
                  Used only for zone-wise and category-wise leaderboard rankings. Only your first name
                  and score are ever shown; gender is never displayed.
                </p>
                <div className="mt-3">
                  {(() => {
                    const fields = [
                      { field: 'rrb_zone', label: 'RRB Zone', icon: Trophy, tint: 'bg-[#EEF5FC] dark:bg-[#1D6FB8]/20 text-[#1D6FB8] dark:text-[#60A5FA]', options: PROFILE_ZONE_OPTIONS },
                      { field: 'category', label: 'Category', icon: Users, tint: 'bg-[#F3EEFC] dark:bg-purple-500/20 text-[#5B3FA8] dark:text-purple-300', options: PROFILE_CATEGORY_OPTIONS },
                      { field: 'gender', label: 'Gender', icon: User, tint: 'bg-[#EA580C]/10 dark:bg-[#EA580C]/20 text-[#EA580C] dark:text-[#FF8A3D]', options: PROFILE_GENDER_OPTIONS },
                    ];
                    const active = fields.find((f) => f.field === nestedProfileField);
                    if (active) {
                      return (
                        <div className="space-y-4">
                          <ServiceBackBar backLabel="All Fields" title={active.label} onBack={() => setNestedProfileField(null)} />
                          <OptionTiles
                            label={`Select ${active.label}`}
                            ariaLabel={`Select ${active.label}`}
                            value={profileFields[active.field]}
                            onChange={(value) => { handleProfileFieldChange(active.field, value); setNestedProfileField(null); }}
                            options={[
                              ...active.options.map((o) => ({ value: o.value, icon: active.icon, tint: active.tint, title: o.label, desc: `${active.label} for leaderboard rankings`, disabled: Boolean(profileFieldsSaving) })),
                              { value: PREFER_NOT_TO_SAY, icon: Eye, tint: 'bg-[#EEF2F6] dark:bg-[#1B2230] text-[#33506E] dark:text-[#94A3B8]', title: 'Prefer not to say', desc: 'Stay out of this filtered ranking', disabled: Boolean(profileFieldsSaving) },
                            ]}
                          />
                        </div>
                      );
                    }
                    return (
                      <ServiceHub
                        title="Your Details"
                        subtitle="Choose a field to update it. Changes save immediately."
                        ariaLabel="Leaderboard profile fields"
                        groups={[{ label: 'Profile Fields', tiles: fields.map((f) => ({
                          icon: f.icon,
                          tint: f.tint,
                          title: f.label,
                          desc: profileFields[f.field] === PREFER_NOT_TO_SAY
                            ? 'Prefer not to say'
                            : f.options.find((o) => o.value === profileFields[f.field])?.label || 'Not set yet',
                          badge: profileFields[f.field] ? 'Set' : undefined,
                          onClick: () => setNestedProfileField(f.field),
                        })) }]}
                      />
                    );
                  })()}
                </div>
                {profileFieldsNote && (
                  <p className="mt-2.5 text-xs font-semibold text-[#16A34A] dark:text-[#4ADE80]" role="status">{profileFieldsNote}</p>
                )}
              </div>

              <SettingsExtras user={user} profile={profile} onRefreshProfile={onRefreshProfile} />

              {/* Offline Train Travel Mode + Official Exam Alert Push */}
              <div id="rp-dash-alerts" className="grid grid-cols-1 sm:grid-cols-2 gap-3 scroll-mt-4">
                <div className="p-4 rounded-2xl bg-white dark:bg-[#141822] border border-[#DFE3E8] dark:border-[#252B3B] shadow-sm flex flex-col justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2 text-xs font-black text-[#1D6FB8] dark:text-[#60A5FA]">
                      <WifiOff className="w-4 h-4 shrink-0" />
                      <span>Offline Train Travel Mode</span>
                    </div>
                    <p className="text-[11px] text-[#5B6570] dark:text-[#94A3B8] mt-1 leading-relaxed">
                      Cache notes, the daily quiz and notices for low-network areas and train journeys.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={handleCacheTravelPack}
                    disabled={travelPackStatus === 'caching'}
                    className={`w-full py-2 px-3 rounded-xl font-bold text-xs flex items-center justify-center gap-1.5 cursor-pointer transition-all border ${
                      travelPackStatus === 'ready'
                        ? 'bg-[#ECFDF5] dark:bg-[#16A34A]/20 border-[#16A34A]/25 text-[#16A34A] dark:text-[#4ADE80]'
                        : 'bg-[#EEF5FC] dark:bg-[#1D6FB8]/20 hover:bg-[#DCECF9] dark:hover:bg-[#1D6FB8]/30 border-[#BFD9F2] dark:border-[#1D6FB8]/30 text-[#1D6FB8] dark:text-[#60A5FA]'
                    }`}
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>
                      {travelPackStatus === 'caching'
                        ? 'Caching Offline Pack...'
                        : travelPackStatus === 'ready'
                        ? `Offline Pack Ready (${travelPackCount} files ✓)`
                        : travelPackStatus === 'unsupported'
                        ? 'Offline cache needs the secure (HTTPS) build'
                        : 'Save Offline Travel Pack'}
                    </span>
                  </button>
                </div>

                <div className="p-4 rounded-2xl bg-white dark:bg-[#141822] border border-[#BFD9F2] dark:border-[#252B3B] flex flex-col justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2 text-xs font-black text-[#1D6FB8] dark:text-[#60A5FA]">
                      <Bell className="w-4 h-4 shrink-0" />
                      <span>RRB Exam &amp; Answer Key Alerts</span>
                    </div>
                    <p className="text-[11px] text-[#5B6570] dark:text-[#94A3B8] mt-1 leading-relaxed">
                      Get a browser notification as soon as official notices, admit cards and answer keys are released for all 21 RRBs.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={handleEnableExamPush}
                    className={`w-full py-2 px-3 rounded-xl font-bold text-xs flex items-center justify-center gap-1.5 cursor-pointer transition-all border ${
                      pushPerm === 'granted'
                        ? 'bg-[#ECFDF5] dark:bg-[#16A34A]/20 border-[#16A34A]/25 text-[#16A34A] dark:text-[#4ADE80]'
                        : 'bg-[#EEF5FC] dark:bg-[#1D6FB8]/20 hover:bg-[#DCECF9] dark:hover:bg-[#1D6FB8]/30 border-[#BFD9F2] dark:border-[#1D6FB8]/30 text-[#1D6FB8] dark:text-[#60A5FA]'
                    }`}
                  >
                    <Bell className="w-3.5 h-3.5" />
                    <span>
                      {pushPerm === 'granted'
                        ? 'Exam Alerts Enabled ✓'
                        : pushPerm === 'denied'
                        ? 'Blocked in Browser Settings'
                        : pushPerm === 'unsupported'
                        ? 'Alerts Unsupported on This Browser'
                        : 'Enable Exam Alert Notifications'}
                    </span>
                  </button>
                </div>
              </div>

              <div className="pt-1">
                <button
                  type="button"
                  onClick={onLogout}
                  className="w-full min-h-[50px] px-4 py-3 rounded-xl bg-white dark:bg-[#141822] hover:bg-[#FFF1F2] dark:hover:bg-rose-500/15 text-[#BE123C] dark:text-[#FB7185] border border-[#BE123C]/50 text-sm font-extrabold flex items-center justify-center gap-2 cursor-pointer transition-colors"
                >
                  <LogOut className="w-4 h-4" />
                  <span>Logout</span>
                </button>
              </div>
            </div>
          )}

          {/* ADMIN TAB */}
          {activeTab === 'admin' && isAdmin && (
            <div className="space-y-4">
              {/* Quick Full Admin Portal Link + Sub-tabs */}
              <div className="space-y-3 pb-3 border-b border-[#DFE3E8] dark:border-[#252B3B]">
                <div className="p-4 rounded-2xl bg-[#181B22] rp-keep-dark text-white flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <div className="text-sm font-extrabold flex items-center gap-2">
                      <ShieldCheck className="w-4 h-4 text-[#FF8A3D]" />
                      <span>Admin Panel &amp; CMS Suite</span>
                    </div>
                    <p className="text-xs text-white/70 mt-0.5">
                      Open the full /admin command center for Live Drilldown, Pass Pro Ad-Free Access controls, and Content CMS.
                    </p>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => (adminSubTab === 'reports' ? fetchAdminReports() : fetchAdminPayments())}
                      className="min-h-[40px] px-3.5 rounded-xl bg-white/10 hover:bg-white/15 border border-white/15 text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
                    >
                      <RefreshCw className={`w-3.5 h-3.5 ${(adminSubTab === 'reports' ? loadingReports : loadingPayments) ? 'animate-spin' : ''}`} />
                      <span>Refresh</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        onClose?.();
                        if (onNavigateTab) onNavigateTab('admin');
                        else window.location.assign('/admin');
                      }}
                      className="min-h-[40px] px-4 rounded-xl bg-[#EA580C] hover:bg-[#C24E0A] text-white rp-keep-white text-xs font-black inline-flex items-center gap-1.5 cursor-pointer"
                    >
                      <span>Open Full Admin</span>
                      <ChevronRight className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                <OptionTiles
                  label="Admin Panel"
                  ariaLabel="Admin sections"
                  value={adminSubTab}
                  onChange={setAdminSubTab}
                  options={[
                    { value: 'payments', icon: Wallet, tint: 'bg-[#ECFDF5] dark:bg-[#16A34A]/20 text-[#16A34A] dark:text-[#4ADE80]', title: 'Payments & Approvals', desc: 'Razorpay · activation pending', badge: String(countActionablePending(payments)) },
                    { value: 'users', icon: Users, tint: 'bg-[#EEF5FC] dark:bg-[#1D6FB8]/20 text-[#1D6FB8] dark:text-[#60A5FA]', title: 'Users CRM', desc: 'Registered aspirants', badge: String(allProfiles.length) },
                    { value: 'reports', icon: Flag, tint: 'bg-[#FFF1F2] dark:bg-rose-500/15 text-[#BE123C] dark:text-[#FB7185]', title: 'Question Error Queue', desc: 'Reported question errors', badge: `${questionReports.filter((r) => r.status === 'open').length} open` },
                    { value: 'emails', icon: Mail, tint: 'bg-[#FFF7ED] dark:bg-[#EA580C]/20 text-[#EA580C] dark:text-[#FF8A3D]', title: 'Email Log', desc: 'Sent · opened · clicked · bounced', badge: 'New' },
                  ]}
                />
              </div>

              {/* Income Proof Ledger & Google Sheets Sync Controls */}
              {(adminSubTab === 'payments' || adminSubTab === 'users') && (
                <div className="p-3.5 sm:p-4 rounded-2xl bg-white dark:bg-[#141822] border border-[#16A34A]/30 space-y-3">
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs">
                    <div className="p-2.5 rounded-xl bg-[#F4F7FA] dark:bg-[#1B2230] border border-[#DFE3E8] dark:border-[#252B3B]">
                      <div className="text-[10px] text-[#5B6570] dark:text-[#94A3B8]">Settled Income</div>
                      <div className="font-black text-[#16A34A] dark:text-[#4ADE80] text-sm">
                        ₹{payments.filter((p) => p.status === 'approved').reduce((s, p) => s + Number(p.amount || 0), 0)}
                      </div>
                    </div>
                    <div className="p-2.5 rounded-xl bg-[#F4F7FA] dark:bg-[#1B2230] border border-[#DFE3E8] dark:border-[#252B3B]">
                      <div className="text-[10px] text-[#5B6570] dark:text-[#94A3B8]">Approved Txns</div>
                      <div className="font-black text-[#102A43] dark:text-[#F8FAFC] text-sm">
                        {payments.filter((p) => p.status === 'approved').length}
                      </div>
                    </div>
                    <div className="p-2.5 rounded-xl bg-[#F4F7FA] dark:bg-[#1B2230] border border-[#DFE3E8] dark:border-[#252B3B]">
                      <div className="text-[10px] text-[#5B6570] dark:text-[#94A3B8]">Registered Users</div>
                      <div className="font-black text-[#1D6FB8] dark:text-[#60A5FA] text-sm">{allProfiles.length}</div>
                    </div>
                    <div className="p-2.5 rounded-xl bg-[#F4F7FA] dark:bg-[#1B2230] border border-[#DFE3E8] dark:border-[#252B3B]">
                      <div className="text-[10px] text-[#5B6570] dark:text-[#94A3B8]">VIP Paid Users</div>
                      <div className="font-black text-[#C24E0A] dark:text-[#FF8A3D] text-sm">
                        {allProfiles.filter((u) => u.pass_pro_plan === 'paid').length}
                      </div>
                    </div>
                  </div>
                  <div className="flex flex-wrap items-center gap-2 text-[11px]">
                    <button
                      type="button"
                      disabled={syncingSheets}
                      onClick={handleSyncToGoogleSheets}
                      className="px-3 py-1.5 rounded-xl bg-[#16A34A] hover:bg-[#15803D] text-white rp-keep-white font-black inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-60"
                    >
                      <RefreshCw className={`w-3.5 h-3.5 ${syncingSheets ? 'animate-spin' : ''}`} />
                      <span>{syncingSheets ? 'Syncing Sheet...' : 'Sync to Google Sheet'}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => exportIncomeProofCsv(payments, allProfiles)}
                      className="px-3 py-1.5 rounded-xl bg-[#F4F7FA] dark:bg-[#1B2230] hover:bg-[#EEF2F6] dark:hover:bg-[#252B3B] border border-[#EA580C]/35 text-[#EA580C] dark:text-[#FF8A3D] font-bold inline-flex items-center gap-1.5 cursor-pointer"
                    >
                      <Download className="w-3.5 h-3.5" />
                      <span>Income Proof CSV</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => exportUsersCrmCsv(allProfiles)}
                      className="px-3 py-1.5 rounded-xl bg-[#F4F7FA] dark:bg-[#1B2230] hover:bg-[#EEF2F6] dark:hover:bg-[#252B3B] border border-[#BFD9F2] dark:border-[#1D6FB8]/30 text-[#1D6FB8] dark:text-[#60A5FA] font-bold inline-flex items-center gap-1.5 cursor-pointer"
                    >
                      <Download className="w-3.5 h-3.5" />
                      <span>Users CRM CSV</span>
                    </button>
                    <button
                      type="button"
                      disabled={connectingBot}
                      onClick={handleActivateTelegramBot}
                      className="px-3 py-1.5 rounded-xl bg-[#EEF5FC] dark:bg-[#1D6FB8]/20 hover:bg-[#DCECF9] dark:hover:bg-[#1D6FB8]/30 border border-[#BFD9F2] dark:border-[#1D6FB8]/30 text-[#1D6FB8] dark:text-[#60A5FA] font-black inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-60"
                    >
                      <Send className="w-3.5 h-3.5" />
                      <span>{connectingBot ? 'Activating Bot...' : 'Activate Telegram Bot'}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => printIncomeProofStatementPdf({ payments, profiles: allProfiles })}
                      className="px-3 py-1.5 rounded-xl bg-[#F4F7FA] dark:bg-[#1B2230] hover:bg-[#EEF2F6] dark:hover:bg-[#252B3B] border border-[#DFE3E8] dark:border-[#252B3B] text-[#243444] dark:text-[#F8FAFC] font-bold inline-flex items-center gap-1.5 cursor-pointer"
                    >
                      <Printer className="w-3.5 h-3.5" />
                      <span>ITR / Bank Proof PDF</span>
                    </button>
                  </div>
                </div>
              )}

              {adminMsg && (
                <div className="p-3 rounded-xl bg-[#EEF5FC] dark:bg-[#1D6FB8]/20 border border-[#BFD9F2] dark:border-[#1D6FB8]/30 text-[#1D6FB8] dark:text-[#60A5FA] text-xs font-bold">
                  {adminMsg}
                </div>
              )}

              {adminSubTab === 'emails' ? (
                <div className="space-y-3">
                  <div>
                    <h3 className="text-sm font-bold text-[#102A43] dark:text-[#F8FAFC]">Email Log</h3>
                    <p className="text-[11px] text-[#5B6570] dark:text-[#94A3B8]">
                      Every email sent to students, with opened / clicked / bounced tracking once the Resend webhook is on.
                    </p>
                  </div>
                  <EmailLogPanel />
                </div>
              ) : adminSubTab === 'users' ? (
                <div className="space-y-2.5">
                  <div>
                    <h3 className="text-sm font-bold text-[#102A43] dark:text-[#F8FAFC]">Registered Aspirants CRM ({allProfiles.length})</h3>
                    <p className="text-[11px] text-[#5B6570] dark:text-[#94A3B8]">
                      Sabhi registered students ki email, exam target, plan tier aur referral summary yahan dekhein ya Google Sheet mein sync karein.
                    </p>
                  </div>
                  {loadingPayments ? (
                    <div className="py-10 text-center text-xs text-[#5B6570] dark:text-[#94A3B8]">Loading users CRM...</div>
                  ) : allProfiles.length === 0 ? (
                    <div className="py-10 text-center rounded-2xl bg-white dark:bg-[#141822] border border-[#DFE3E8] dark:border-[#252B3B] text-xs text-[#5B6570] dark:text-[#94A3B8]">
                      Abhi koi user record nahi mila.
                    </div>
                  ) : (
                    <div className="space-y-2">
                      {allProfiles.map((u) => (
                        <div key={u.id} className="p-3.5 rounded-2xl bg-white dark:bg-[#141822] border border-[#DFE3E8] dark:border-[#252B3B] flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
                          <div className="space-y-0.5">
                            <div className="flex flex-wrap items-center gap-2">
                              <span className="font-bold text-[#102A43] dark:text-[#F8FAFC]">{u.full_name || 'Aspirant'}</span>
                              <span className="text-[#5B6570] dark:text-[#94A3B8] font-mono text-[11px]">{u.email}</span>
                              <span className={`px-2 py-0.5 rounded text-[10px] font-black uppercase ${
                                u.pass_pro_plan === 'paid'
                                  ? 'bg-[#ECFDF5] dark:bg-[#16A34A]/20 text-[#16A34A] dark:text-[#4ADE80]'
                                  : u.is_pass_pro
                                  ? 'bg-[#EEF5FC] dark:bg-[#1D6FB8]/20 text-[#1D6FB8] dark:text-[#60A5FA]'
                                  : 'bg-[#F4F7FA] dark:bg-[#1B2230] text-[#5B6570] dark:text-[#94A3B8]'
                              }`}>
                                {u.pass_pro_plan || 'free'}
                              </span>
                            </div>
                            <div className="text-[11px] text-[#5B6570] dark:text-[#94A3B8]">
                              Exam: {u.target_exam || 'RRB ALP'} • Ref: <b className="font-mono text-[#1D6FB8] dark:text-[#60A5FA]">{u.referral_code || '-'}</b> ({u.referral_count || 0} invites) • Joined: {formatIstDateTime(u.created_at)}
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              ) : adminSubTab === 'payments' ? (
                <>
                  <div>
                    <h3 className="text-sm font-bold text-[#102A43] dark:text-[#F8FAFC]">Payments &amp; Approvals</h3>
                    <p className="text-[11px] text-[#5B6570] dark:text-[#94A3B8]">
                      Razorpay payments activate automatically. Only a paid payment whose activation is pending needs action (Activate Pass). Incomplete checkouts need no action.
                    </p>
                  </div>

                  {loadingPayments ? (
                    <div className="py-10 text-center text-xs text-[#5B6570] dark:text-[#94A3B8]">Loading payment requests...</div>
                  ) : payments.length === 0 ? (
                    <div className="py-10 text-center rounded-2xl bg-white dark:bg-[#141822] border border-[#DFE3E8] dark:border-[#252B3B] text-xs text-[#5B6570] dark:text-[#94A3B8]">
                      No payment requests yet.
                    </div>
                  ) : (
                    <div className="space-y-2.5">
                      {payments.map((p) => {
                        const payState = classifyPayment(p);
                        const payRef = paymentReference(p);
                        return (
                        <div key={p.id} className="p-4 rounded-2xl bg-white dark:bg-[#141822] border border-[#DFE3E8] dark:border-[#252B3B] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                          <div className="space-y-1">
                            <div className="flex items-center gap-2">
                              <span className="text-xs font-bold text-[#102A43] dark:text-[#F8FAFC]">{p.user_email}</span>
                              <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase ${
                                p.status === 'approved'
                                  ? 'bg-[#ECFDF5] dark:bg-[#16A34A]/20 text-[#16A34A] dark:text-[#4ADE80]'
                                  : p.status === 'rejected'
                                  ? 'bg-[#FFF1F2] dark:bg-rose-500/15 text-[#BE123C] dark:text-[#FB7185]'
                                  : 'bg-[#EA580C]/10 dark:bg-[#EA580C]/20 text-[#EA580C] dark:text-[#FF8A3D]'
                              }`}>
                                {payState.label}
                              </span>
                            </div>
                            <div className="text-xs text-[#3D4A57] dark:text-[#CBD5E1] font-mono">
                              {payRef.label}: <b className="text-[#EA580C] dark:text-[#FF8A3D]">{payRef.value}</b> • ₹{p.amount}
                            </div>
                            {p.notes && (
                              <div className="text-[10px] text-[#1D6FB8] dark:text-[#60A5FA] font-bold">
                                {p.notes}
                              </div>
                            )}
                            <div className="text-[10px] text-[#5B6570] dark:text-[#94A3B8]">
                              {new Date(p.created_at).toLocaleString('en-IN')}
                            </div>
                          </div>

                          {payState.actionable && (
                            <div className="flex items-center gap-2 shrink-0">
                              <button
                                type="button"
                                disabled={actionLoadingId === p.id}
                                onClick={() => handleVerifyPayment(p.id, true)}
                                className="px-3.5 py-2 rounded-xl bg-[#16A34A] hover:bg-[#15803D] text-white rp-keep-white font-black text-xs cursor-pointer disabled:opacity-50"
                              >
                                Activate Pass
                              </button>
                            </div>
                          )}
                        </div>
                        );
                      })}
                    </div>
                  )}
                </>
              ) : (
                <div className="space-y-3">
                  <div>
                    <h3 className="text-sm font-bold text-[#102A43] dark:text-[#F8FAFC]">Reported Question Error Queue</h3>
                    <p className="text-[11px] text-[#5B6570] dark:text-[#94A3B8]">
                      Verify answer-key, Hindi translation and diagram errors reported by students.
                    </p>
                  </div>
                  <OptionTiles
                    label="Report Filter"
                    ariaLabel="Question report filter"
                    value={reportFilter}
                    onChange={setReportFilter}
                    options={[
                      { value: 'open', icon: Flag, tint: 'bg-[#FFF1F2] dark:bg-rose-500/15 text-[#BE123C] dark:text-[#FB7185]', title: 'Open Reports', desc: 'Waiting for verification', badge: String(questionReports.filter((r) => r.status === 'open').length) },
                      { value: 'all', icon: ClipboardList, tint: 'bg-[#EEF5FC] dark:bg-[#1D6FB8]/20 text-[#1D6FB8] dark:text-[#60A5FA]', title: 'All Reports', desc: 'Open and resolved reports', badge: String(questionReports.length) },
                    ]}
                  />

                  {loadingReports ? (
                    <div className="py-10 text-center text-xs text-[#5B6570] dark:text-[#94A3B8]">Loading question reports...</div>
                  ) : questionReports.filter((r) => reportFilter === 'all' || r.status === 'open').length === 0 ? (
                    <div className="py-10 text-center rounded-2xl bg-white dark:bg-[#141822] border border-[#DFE3E8] dark:border-[#252B3B] text-xs text-[#5B6570] dark:text-[#94A3B8]">
                      There are no {reportFilter === 'open' ? 'open ' : ''}question error reports. Everything is clear.
                    </div>
                  ) : (
                    <div className="space-y-2.5">
                      {questionReports
                        .filter((r) => reportFilter === 'all' || r.status === 'open')
                        .map((r) => (
                          <div
                            key={r.id}
                            className="p-4 rounded-2xl bg-white dark:bg-[#141822] border border-[#DFE3E8] dark:border-[#252B3B] space-y-2.5"
                          >
                            <div className="flex flex-wrap items-center justify-between gap-2">
                              <div className="flex flex-wrap items-center gap-2">
                                <span className="px-2 py-0.5 rounded-md bg-[#EA580C]/10 dark:bg-[#EA580C]/20 border border-[#EA580C]/30 text-[#C24E0A] dark:text-[#FF8A3D] text-[10px] font-bold">
                                  {r.issue_type}
                                </span>
                                <span
                                  className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase ${
                                    r.status === 'resolved'
                                      ? 'bg-[#ECFDF5] dark:bg-[#16A34A]/20 text-[#16A34A] dark:text-[#4ADE80]'
                                      : r.status === 'dismissed'
                                      ? 'bg-[#F4F7FA] dark:bg-[#1B2230] text-[#5B6570] dark:text-[#94A3B8]'
                                      : 'bg-[#FFF1F2] dark:bg-rose-500/15 text-[#BE123C] dark:text-[#FB7185]'
                                  }`}
                                >
                                  {r.status}
                                </span>
                                {r.question_no != null && (
                                  <span className="text-[11px] font-mono text-[#1D6FB8] dark:text-[#60A5FA]">Q.{r.question_no}</span>
                                )}
                              </div>
                              <span className="text-[10px] text-[#5B6570] dark:text-[#94A3B8] font-mono">
                                UID: {r.question_uid}
                              </span>
                            </div>

                            {r.shift_title && (
                              <div className="text-xs font-bold text-[#102A43] dark:text-[#F8FAFC]">{r.shift_title}</div>
                            )}

                            {r.question_preview && (
                              <p className="text-[11px] text-[#3D4A57] dark:text-[#CBD5E1] bg-[#F4F7FA] dark:bg-[#1B2230] p-2.5 rounded-xl border border-[#DFE3E8] dark:border-[#252B3B] line-clamp-2">
                                {r.question_preview}
                              </p>
                            )}

                            {r.issue_note && (
                              <div className="text-xs text-[#C24E0A] dark:text-[#FF8A3D] bg-[#EA580C]/10 dark:bg-[#EA580C]/15 px-3 py-2 rounded-xl border border-[#EA580C]/25">
                                <strong>Note: </strong>
                                {r.issue_note}
                              </div>
                            )}

                            <div className="flex flex-wrap items-center justify-between gap-2 pt-1 text-[10px] text-[#5B6570] dark:text-[#94A3B8]">
                              <span>
                                By: <b className="text-[#3D4A57] dark:text-[#E2E8F0]">{r.reporter_email || 'Guest'}</b> •{' '}
                                {new Date(r.created_at).toLocaleString('en-IN')}
                              </span>

                              <div className="flex items-center gap-1.5">
                                {r.status === 'open' ? (
                                  <>
                                    <button
                                      type="button"
                                      disabled={actionLoadingId === r.id}
                                      onClick={() => handleUpdateReportStatus(r.id, 'resolved')}
                                      className="px-2.5 py-1 rounded-lg bg-[#16A34A] hover:bg-[#15803D] text-white rp-keep-white font-black cursor-pointer disabled:opacity-50"
                                    >
                                      Resolve ✓
                                    </button>
                                    <button
                                      type="button"
                                      disabled={actionLoadingId === r.id}
                                      onClick={() => handleUpdateReportStatus(r.id, 'dismissed')}
                                      className="px-2.5 py-1 rounded-lg bg-[#F4F7FA] dark:bg-[#1B2230] hover:bg-[#DCE5EE] dark:hover:bg-[#252B3B] text-[#3D4A57] dark:text-[#CBD5E1] font-bold cursor-pointer disabled:opacity-50"
                                    >
                                      Dismiss
                                    </button>
                                  </>
                                ) : (
                                  <button
                                    type="button"
                                    disabled={actionLoadingId === r.id}
                                    onClick={() => handleUpdateReportStatus(r.id, 'open')}
                                    className="px-2.5 py-1 rounded-lg bg-[#F4F7FA] dark:bg-[#1B2230] hover:bg-[#DCE5EE] dark:hover:bg-[#252B3B] text-[#EA580C] dark:text-[#FF8A3D] font-bold cursor-pointer disabled:opacity-50"
                                  >
                                    Reopen
                                  </button>
                                )}
                                <button
                                  type="button"
                                  disabled={actionLoadingId === r.id}
                                  onClick={() => handleDeleteReport(r.id)}
                                  className="p-1 rounded-lg bg-[#FFF1F2] dark:bg-rose-500/15 hover:bg-[#FFE4E6] text-[#BE123C] dark:text-[#FB7185] border border-rose-500/30 cursor-pointer disabled:opacity-50"
                                  title="Delete Report"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              </div>
                            </div>
                          </div>
                        ))}
                    </div>
                  )}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
