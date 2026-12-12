import React, { useState, useEffect, useMemo } from 'react';
import {
  X, User, Crown, LogOut, Trophy, Clock, CheckCircle2, XCircle,
  ShieldCheck, RefreshCw, Sparkles, Calendar, AlertCircle,
  Copy, Check, Share2, Send, Gift, Users, Flame, Flag, Trash2,
  BarChart3, Target, Cloud, TrendingUp, Eye, Zap, Download, Printer,
  Bell, WifiOff, AlertTriangle, Wallet, Bookmark, ChevronRight, Settings,
  NotebookPen, ClipboardList, ArrowLeftRight
} from 'lucide-react';
import { supabase, isUserAdmin } from '../lib/supabaseClient';
import { computeWalletCheckoutQuote, getEffectiveWalletBalance } from '../utils/studyWallet';
import { STREAK_BADGES, getStudyStreak } from '../utils/studyStreak';
import { RAILWAY_TESTS } from '../data/mockTestData';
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
import AiInlineActionCard from './AiInlineActionCard';
import { ServiceHub, ServiceBackBar } from './ServiceHub';
import StreakCard from './StreakCard';
import { ScoreGraph, FriendsPanel, PointsPassExtras, SettingsExtras } from './UserPanelExtras';
import PassDaysRemaining from './PassDaysRemaining';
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

const OFFICIAL_TEST_IDS = new Set(RAILWAY_TESTS.map((t) => t.id));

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
      <h4 className="text-[11px] font-black uppercase tracking-wider text-[#C24E0A]">{label}</h4>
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
              className={`rounded-2xl border p-3.5 shadow-sm text-left w-full min-w-0 cursor-pointer transition-colors disabled:opacity-60 ${selected ? 'bg-[#FFF7F0] border-[#C24E0A]' : 'bg-white border-[#DFE3E8] hover:border-[#BFD9F2] active:bg-[#F7F9FB]'}`}
            >
              <span className="flex items-start justify-between gap-2">
                <span className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full ${o.tint || 'bg-[#EEF5FC] text-[#1D6FB8]'}`}>
                  {Icon ? <Icon className="w-5 h-5" aria-hidden="true" /> : null}
                </span>
                {selected ? <span className="shrink-0 rounded-full bg-[#ECFDF5] text-[#1E7A46] text-[9px] font-black uppercase tracking-wide px-1.5 py-0.5">Selected</span> : o.badge ? <span className="shrink-0 rounded-full bg-[#ECFDF5] text-[#1E7A46] text-[9px] font-black uppercase tracking-wide px-1.5 py-0.5">{o.badge}</span> : null}
              </span>
              <span className="block mt-2.5 text-[14px] font-extrabold leading-snug text-[#102A43]">{o.title}</span>
              <span className="block mt-0.5 text-[12px] leading-snug text-[#5B6570]">{o.desc}</span>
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
  const [activeTab, setActiveTab] = useState('profile'); // 'profile' | 'analytics' | 'history' | 'admin'
  // Hub flow: the dashboard opens on grouped tiles; clicking a tile opens
  // exactly that section, and the back bar returns to the hub. `dashView`
  // is null on the hub; `activeTab` still drives the existing data loading.
  const [dashView, setDashView] = useState(null);
  // Nested depth: a profile-field tile opens its option tiles.
  const [nestedProfileField, setNestedProfileField] = useState(null);
  const bodyRef = React.useRef(null);
  const openSection = (key) => {
    setActiveTab(
      key === 'tests' ? 'history'
        : key === 'analytics' || key === 'mistake' || key === 'bookmarks' ? 'analytics'
        : key === 'admin' ? 'admin'
        : 'profile'
    );
    setNestedProfileField(null);
    setDashView(key);
    if (bodyRef.current) bodyRef.current.scrollTop = 0;
  };
  const backToHub = () => {
    setDashView(null);
    if (bodyRef.current) bodyRef.current.scrollTop = 0;
  };
  const inDash = (...keys) => keys.includes(dashView);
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
    if (typeof navigator === 'undefined' || !('serviceWorker' in navigator)) {
      setTravelPackStatus('unsupported');
      return;
    }
    try {
      setTravelPackStatus('caching');
      const reg = await navigator.serviceWorker.ready;
      const controller = navigator.serviceWorker.controller || reg?.active;
      if (!controller) {
        setTravelPackStatus('unsupported');
        return;
      }
      const loadedAssets =
        typeof performance !== 'undefined' && performance.getEntriesByType
          ? performance
              .getEntriesByType('resource')
              .map((entry) => {
                try {
                  const u = new URL(entry.name);
                  return u.origin === window.location.origin ? u.pathname : null;
                } catch {
                  return null;
                }
              })
              .filter(
                (p) =>
                  p &&
                  (p.startsWith('/assets/') ||
                    p.startsWith('/maths-notes/') ||
                    p.startsWith('/ncert-notes/'))
              )
          : [];
      const urls = Array.from(
        new Set([
          '/',
          '/daily-quiz/',
          '/tools/',
          '/guides/',
          '/pyq-explorer/',
          '/super-coaching/',
          '/live_notices_cache.json',
          '/manifest.webmanifest',
          '/icons/icon-192.png',
          '/hero-cbt-visual.webp',
          '/logo.webp',
          ...loadedAssets,
        ])
      ).slice(0, 40);
      controller.postMessage({ type: 'CACHE_TRAVEL_PACK', urls });
    } catch {
      setTravelPackStatus('unsupported');
    }
  };

  const handleEnableExamPush = async () => {
    if (typeof window === 'undefined' || !('Notification' in window)) {
      setPushPerm('unsupported');
      return;
    }
    try {
      const perm = await Notification.requestPermission();
      setPushPerm(perm);
      if (perm === 'granted' && 'serviceWorker' in navigator) {
        const reg = await navigator.serviceWorker.ready;
        if (reg && typeof reg.showNotification === 'function') {
          let dueCount = 0;
          try {
            const list = JSON.parse(localStorage.getItem('railwayprep_mistake_notebook') || '[]');
            const now = Date.now();
            dueCount = Array.isArray(list)
              ? list.filter((m) => m && !m.srsMastered && Number(m.srsNextReviewAt || 0) <= now).length
              : 0;
          } catch {}
          await reg.showNotification('RailwayPrep Exam & SM-2 Alerts Enabled ✓', {
            body:
              dueCount > 0
                ? `Get live updates from all 21 RRBs, plus ${dueCount} due mistakes ready for revision today.`
                : 'Get live official notices, answer keys and Daily Quiz updates from all 21 RRBs.',
            icon: '/icons/icon-192.png',
          });
        }
      }
    } catch {}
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
    if (activeTab === 'profile' && user?.id) {
      fetchMyReferrals();
      fetchMyLatestPayment();
      // Hub tiles and account stats show real test counts.
      fetchTestHistory();
    }
    if ((activeTab === 'history' || activeTab === 'analytics') && user?.id) {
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
        setAttempts(data);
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
      setAdminMsg(approve ? '✅ Pass Pro Approved & Activated for 1 Year!' : '❌ Payment Marked Rejected.');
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
    (attempts || []).forEach((a) => { if (a?.test_id && OFFICIAL_TEST_IDS.has(a.test_id)) doneTestIds.add(a.test_id); });
    Object.keys(loadAttemptSummaries()).forEach((id) => { if (OFFICIAL_TEST_IDS.has(id)) doneTestIds.add(id); });
    const readingMap = loadReadingProgressMap();
    const mathsNotes = chaptersReadingProgress('maths', MATHS_CHAPTER_CATALOG, readingMap);
    const scienceNotes = chaptersReadingProgress('ncert', NCERT_CHAPTER_CATALOG, readingMap);
    const pyqAttempts = Object.values(loadPyqProgress()?.attempts || {});
    const pyqCorrect = pyqAttempts.filter((a) => a?.isCorrect).length;
    return {
      testsDone: doneTestIds.size,
      testsTotal: RAILWAY_TESTS.length,
      testsPct: pctOf(doneTestIds.size, RAILWAY_TESTS.length),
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
    <div className="fixed inset-0 z-[70] bg-[#102A43]/60 backdrop-blur-sm flex items-center justify-center p-2 pb-[calc(0.5rem+env(safe-area-inset-bottom))] sm:p-4 overscroll-contain">
      <div className="max-w-3xl w-full h-[calc(100dvh-1rem)] sm:h-auto sm:max-h-[calc(100dvh-2rem)] bg-[#F4F7FA] border border-[#DFE3E8] rounded-2xl p-4 sm:p-7 shadow-xl relative flex flex-col overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between gap-2 pb-4 border-b border-[#DFE3E8] shrink-0">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-14 h-14 shrink-0 rounded-full bg-[#EEF5FC] text-[#102A43] font-extrabold flex items-center justify-center text-lg uppercase" aria-hidden="true">
              {initials}
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2 min-w-0">
                <h2 className="font-display text-xl font-extrabold text-[#102A43] truncate max-w-[170px] min-[420px]:max-w-[240px] sm:max-w-none">{displayName}</h2>
                <PassTypeBadge profile={hasPassPro ? { ...profile, plan_key: profile?.plan_key || myLatestPayment?.plan_key } : { pass_type: 'free' }} />
                <ContributorRoleBadge role={contributorPanel?.role} badge={contributorPanel?.badge} short />
                {isAdmin && (
                  <span className="px-2 py-0.5 rounded-full bg-[#EEF5FC] text-[#1D6FB8] border border-[#BFD9F2] text-[10px] font-black">
                    ADMIN
                  </span>
                )}
              </div>
              <div className="mt-1 flex flex-wrap items-center gap-2">
                <span className="px-2.5 py-0.5 rounded-full bg-[#102A43] text-white rp-keep-white text-[11px] font-bold">{examLabel}</span>
                <button type="button" onClick={() => openSection('analytics')} className="text-[13px] font-bold text-[#C24E0A] hover:underline cursor-pointer">Change exam</button>
              </div>
              <p className="text-xs text-[#5B6570] truncate max-w-[200px] min-[420px]:max-w-[280px] sm:max-w-none mt-0.5">{user?.email}</p>
            </div>
          </div>

          <button
            onClick={onClose}
            aria-label="Close dashboard"
            className="min-w-[40px] min-h-[40px] shrink-0 flex items-center justify-center rounded-xl text-[#3D4A57] hover:text-[#102A43] hover:bg-[#EEF2F6] transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Back bar: shown inside a section, returns to the dashboard hub */}
        {dashView && (
          <div className="py-3 border-b border-[#DFE3E8] shrink-0">
            <ServiceBackBar
              backLabel="Dashboard"
              title={{
                account: 'My Account',
                tests: 'My Tests',
                analytics: 'Weak Topic Radar',
                mistake: 'Mistake Diary',
                bookmarks: 'Bookmarks',
                streak: 'Study Streak',
                points: 'Points, Wallet & Referral',
                pass: 'Pass Pro & Transactions',
                settings: 'Settings',
                exams: 'My Exams',
                friends: 'Friends & Rank',
                revision: 'Revision Due',
                admin: 'Admin Panel & CMS',
              }[dashView] || 'Dashboard'}
              onBack={backToHub}
            />
          </div>
        )}

        {/* Body */}
        <div ref={bodyRef} className="flex-1 min-h-0 overflow-y-auto overscroll-contain py-4 pb-[calc(1rem+env(safe-area-inset-bottom))] space-y-4 custom-scrollbar">
          {/* Dashboard hub: grouped tiles, one section per tile */}
          {!dashView && (
            <div className="space-y-4">
              <ServiceHub
                title="Dashboard"
                subtitle="Your tests, streak, points and account — choose a section."
                ariaLabel="Dashboard sections"
                groups={[
                  {
                    label: 'Study',
                    tiles: [
                      { icon: Trophy, tint: 'bg-[#FFF3EA] text-[#C24E0A]', title: 'My Tests', desc: `${analyticsReport.summary.totalMocks} tests attempted · ${analyticsReport.summary.avgAccuracy}% accuracy`, onClick: () => openSection('tests') },
                      { icon: BarChart3, tint: 'bg-[#EEF5FC] text-[#1D6FB8]', title: 'Weak Topic Radar', desc: 'Weak topics and performance analytics', onClick: () => openSection('analytics') },
                      { icon: NotebookPen, tint: 'bg-[#FFF3EA] text-[#C24E0A]', title: 'Mistake Diary', desc: `Review ${analyticsReport.summary.activeMistakesCount} wrong ${analyticsReport.summary.activeMistakesCount === 1 ? 'question' : 'questions'}`, onClick: () => openSection('mistake') },
                      { icon: Bookmark, tint: 'bg-[#EEF5FC] text-[#33506E]', title: 'Bookmarks', desc: `${bookmarkCount} saved ${bookmarkCount === 1 ? 'question' : 'questions'}`, onClick: () => openSection('bookmarks') },
                      { icon: Target, tint: 'bg-[#FFF3EA] text-[#C24E0A]', title: 'My Exams', desc: examPrefs.length ? examPrefs.map((id) => examById(id)?.label).filter(Boolean).join(', ') : 'Choose your exams to personalise your homepage', badge: examPrefs.length ? String(examPrefs.length) : undefined, onClick: () => openSection('exams') },
                      { icon: RefreshCw, tint: 'bg-[#ECFDF5] text-[#1E7A46]', title: 'Revision Due', desc: overallProgress.revisionDue ? `${overallProgress.revisionDue} chapters due for revision` : 'No revision due — keep reading', badge: overallProgress.revisionDue ? String(overallProgress.revisionDue) : undefined, onClick: () => openSection('revision') },
                      { icon: ClipboardList, tint: 'bg-[#EEF5FC] text-[#1D6FB8]', title: 'Progress & Continue', desc: `${overallProgress.testsDone} tests done · continue where you left off`, onClick: () => openSection('account') },
                    ],
                  },
                  {
                    label: 'Friends',
                    tiles: [
                      { icon: Users, tint: 'bg-[#ECFDF5] text-[#1E7A46]', title: 'Friends Group Test', desc: 'Group wins, winner history and my rank', badge: 'FREE', onClick: () => openSection('friends') },
                      { icon: Trophy, tint: 'bg-[#FFF3EA] text-[#C24E0A]', title: 'My Rank', desc: 'Weekly All India leaderboard position', onClick: () => openSection('friends') },
                      { icon: Gift, tint: 'bg-[#EEF5FC] text-[#1D6FB8]', title: 'Referral & Points', desc: 'Invite friends, earn points and free PRO', onClick: () => openSection('points') },
                    ],
                  },
                  {
                    label: 'Points & Pass',
                    tiles: [
                      { icon: Flame, tint: 'bg-[#FFF3EA] text-[#C24E0A]', title: 'Study Streak', desc: `${streakInfo.activeStreak} ${streakInfo.activeStreak === 1 ? 'day' : 'days'} streak · badges and milestones`, onClick: () => openSection('streak') },
                      { icon: Wallet, tint: 'bg-[#ECFDF5] text-[#1E7A46]', title: 'Points & Referral', desc: `Wallet ₹${getEffectiveWalletBalance(profile, user)} · invite friends, earn free PRO`, onClick: () => openSection('points') },
                      { icon: Crown, tint: 'bg-[#FFF3EA] text-[#C24E0A]', title: 'Pass Pro', desc: hasPassPro ? 'Pass Pro active · receipts and validity' : '₹49/year · all tests and PYQs unlocked', badge: hasPassPro ? 'Active' : undefined, onClick: () => openSection('pass') },
                    ],
                  },
                  {
                    label: 'Settings',
                    tiles: [
                      { icon: User, tint: 'bg-[#EEF5FC] text-[#1D6FB8]', title: 'My Account', desc: 'Progress, continue learning and AI Personal Mock', onClick: () => openSection('account') },
                      { icon: Settings, tint: 'bg-[#EEF5FC] text-[#33506E]', title: 'Settings', desc: 'Leaderboard, alerts, offline pack and sync', onClick: () => openSection('settings') },
                      ...(isAdmin
                        ? [{ icon: ShieldCheck, tint: 'bg-[#FFF3EA] text-[#C24E0A]', title: 'Admin Panel & CMS', desc: 'All admin services — users, payments, content, notifications and reports', badge: 'ADMIN', highlight: true, onClick: () => { onClose?.(); if (onNavigateTab) onNavigateTab('admin'); else window.location.assign('/admin'); } }]
                        : []),
                    ],
                  },
                ]}
              />
              <button
                type="button"
                onClick={onLogout}
                className="w-full min-h-[52px] px-4 py-3 rounded-xl bg-white hover:bg-[#FFF1F2] text-[#BE123C] border border-[#BE123C] text-[15px] font-bold flex items-center justify-center gap-2 cursor-pointer"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span>Logout</span>
              </button>
            </div>
          )}

          {/* PROFILE TAB */}
          {dashView && activeTab === 'profile' && (
            <div className="space-y-4">
              {inDash('friends') && <FriendsPanel onNavigateTab={onNavigateTab} onClose={onClose} />}
              {inDash('revision') && (
                <div className="rounded-2xl bg-white border border-[#DFE3E8] shadow-sm p-4">
                  <div className="text-base font-extrabold text-[#102A43]">Revision Due</div>
                  <p className="text-[13px] text-[#5B6570] mt-1">{overallProgress.revisionDue ? `${overallProgress.revisionDue} chapters are due for revision. Open Smart Notes to revise them.` : 'No chapter is due for revision yet. Chapters appear here 7 days after you read them.'}</p>
                  <button type="button" onClick={() => { onClose?.(); onNavigateTab?.('notes'); }} className="mt-3 min-h-[44px] px-4 rounded-xl bg-[#C24E0A] text-white rp-keep-white text-sm font-bold cursor-pointer">Open Smart Notes</button>
                </div>
              )}
              {inDash('exams') && (
                <div className="p-4 sm:p-5 rounded-2xl bg-white border border-[#DFE3E8] shadow-sm" aria-label="My exam preferences">
                  <div className="text-[16px] font-extrabold text-[#102A43]">My Exams</div>
                  <p className="text-[13px] text-[#5B6570] mt-1 leading-relaxed">
                    Preparing for more than one exam? Select all of them. Your homepage, mock tests,
                    notes and answer key shortcuts are arranged around your selected exams, and
                    changes apply immediately.
                  </p>
                  <div className="mt-4">
                    <ExamPreferencePicker value={examPrefs} onChange={handleExamPrefsChange} />
                  </div>
                  {examPrefsNote && <p className="mt-3 text-[13px] font-bold text-[#14532D]" role="status">{examPrefsNote}</p>}
                </div>
              )}
              {inDash('pass') && (<>
              <div id="rp-dash-pass" className={`p-4 sm:p-5 rounded-2xl border shadow-sm scroll-mt-4 ${hasPassPro ? 'bg-white border-[#F0C9A8]' : 'bg-white border-[#DFE3E8]'}`}>
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div>
                    <div className="text-sm font-bold text-[#102A43] flex items-center gap-1.5"><Crown className="w-4 h-4 text-[#C24E0A]" /> Pass Pro</div>
                    <div className="text-lg font-black text-[#102A43] mt-1 flex items-center gap-2">
                      {hasPassPro ? (
                        <>
                          <Crown className="w-5 h-5 text-[#C24E0A] fill-[#C24E0A]" />
                          <span>
                            {resolvePassType({ ...profile, plan_key: profile?.plan_key || myLatestPayment?.plan_key }).label} active
                          </span>
                        </>
                      ) : (
                        <span>₹49<span className="text-sm font-semibold text-[#5B6570]">/year</span></span>
                      )}
                    </div>
                    <div className="text-[13px] text-[#5B6570] mt-1">1,075+ Mock Tests · 21,483+ PYQs</div>
                    {hasPassPro && profile && (
                      <div className="mt-3 max-w-md"><PassDaysRemaining profile={profile} onRenew={() => { onClose(); onOpenPassPro(); }} /></div>
                    )}
                  </div>

                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    {(profile?.pass_pro_plan === 'paid' || myLatestPayment) && (
                      <>
                        <button
                          type="button"
                          onClick={() => downloadPaymentReceiptPng({ payment: myLatestPayment, user, profile })}
                          className="px-3.5 py-2 rounded-xl bg-white hover:bg-[#EEF2F6] border border-[#F0C9A8] text-[#C24E0A] font-bold text-xs inline-flex items-center gap-1.5 cursor-pointer"
                        >
                          <Download className="w-3.5 h-3.5" />
                          <span>Receipt PNG</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => printPaymentReceiptPdf({ payment: myLatestPayment, user, profile })}
                          className="px-3.5 py-2 rounded-xl bg-white hover:bg-[#EEF2F6] border border-[#BFD9F2] text-[#1D6FB8] font-bold text-xs inline-flex items-center gap-1.5 cursor-pointer"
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
                        className="min-h-[48px] px-5 py-3 rounded-xl bg-[#C24E0A] hover:bg-[#A84308] text-white rp-keep-white font-bold text-sm shadow-sm cursor-pointer"
                      >
                        Get Pass Pro
                      </button>
                    )}
                  </div>
                </div>
              </div>

              </>)}
              {inDash('account') && (<>
              {/* Real study stats */}
              <div className="grid grid-cols-3 gap-2.5" aria-label="Your study statistics">
                <div className="rounded-2xl bg-white border border-[#DFE3E8] shadow-sm p-3.5 min-w-0">
                  <Flame className="w-5 h-5 text-[#C24E0A]" />
                  <div className="mt-2 text-lg font-extrabold text-[#102A43] tabular-nums">{streakInfo.activeStreak} {streakInfo.activeStreak === 1 ? 'Day' : 'Days'}</div>
                  <div className="text-xs text-[#5B6570]">Day Streak</div>
                </div>
                <div className="rounded-2xl bg-white border border-[#DFE3E8] shadow-sm p-3.5 min-w-0">
                  <ClipboardList className="w-5 h-5 text-[#33506E]" />
                  <div className="mt-2 text-lg font-extrabold text-[#102A43] tabular-nums">{analyticsReport.summary.totalMocks}</div>
                  <div className="text-xs text-[#5B6570]">Tests Attempted</div>
                </div>
                <div className="rounded-2xl bg-white border border-[#DFE3E8] shadow-sm p-3.5 min-w-0">
                  <CheckCircle2 className="w-5 h-5 text-[#1E7A46]" />
                  <div className="mt-2 text-lg font-extrabold text-[#102A43] tabular-nums">{analyticsReport.summary.avgAccuracy}%</div>
                  <div className="text-xs text-[#5B6570]">Accuracy</div>
                </div>
              </div>

              {/* Continue learning */}
              <div className="rounded-2xl bg-white border border-[#DFE3E8] shadow-sm p-4">
                <div className="flex items-center justify-between gap-2">
                  <div className="text-[13px] font-bold text-[#5B6570]">Continue Learning</div>
                  {latestAttempt && <div className="text-[13px] font-bold text-[#C24E0A] tabular-nums">{latestAttempt.accuracy}% accuracy</div>}
                </div>
                <div className="mt-1.5 flex items-center justify-between gap-3">
                  <div className="min-w-0 flex-1">
                    <div className="text-base font-bold text-[#102A43] truncate">{latestAttempt ? latestAttempt.test_title : 'Start your first mock test'}</div>
                    <div className="mt-2 h-2 rounded-full bg-[#EEF5FC] overflow-hidden" aria-hidden="true">
                      <div className="h-full rounded-full bg-[#C24E0A]" style={{ width: `${latestAttempt ? Math.min(100, Math.max(4, Number(latestAttempt.accuracy) || 0)) : 0}%` }} />
                    </div>
                    <div className="mt-1.5 text-xs text-[#5B6570]">{latestAttempt ? `Last attempted ${new Date(latestAttempt.created_at).toLocaleDateString('en-IN')}` : '1,075+ mock tests are ready when you are.'}</div>
                  </div>
                  <button
                    type="button"
                    onClick={() => (latestAttempt ? openSection('tests') : onClose())}
                    className="min-h-[44px] shrink-0 px-4 py-2.5 rounded-xl bg-[#C24E0A] hover:bg-[#A84308] text-white rp-keep-white text-sm font-bold cursor-pointer"
                  >
                    {latestAttempt ? 'Resume' : 'Browse Tests'}
                  </button>
                </div>
              </div>

              {/* AI Personal Mock entry point */}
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
                className="flex items-center gap-3.5 rounded-2xl bg-white border border-[#DFE3E8] shadow-sm p-4 hover:border-[#F0C9A8] transition-colors touch-manipulation"
              >
                <span className="shrink-0 flex h-11 w-11 items-center justify-center rounded-xl bg-[#F3EEFC]">
                  <Sparkles className="w-5 h-5 text-[#5B3FA8]" aria-hidden="true" />
                </span>
                <span className="flex-1 min-w-0">
                  <span className="flex flex-wrap items-center gap-2">
                    <span className="text-base font-bold text-[#102A43]">AI Personal Mock</span>
                    <span className="px-2 py-0.5 rounded-full bg-[#B9F5D3] text-[#14532D] text-[10.5px] font-extrabold tracking-wide">FREE</span>
                  </span>
                  <span className="mt-0.5 block text-[13px] text-[#5B6570] leading-relaxed">
                    Built from your weak topics • Free
                  </span>
                </span>
                <span className="hidden sm:inline-flex shrink-0 min-h-[44px] px-4 rounded-xl bg-[#C24E0A] hover:bg-[#A84308] text-white rp-keep-white text-sm font-bold items-center justify-center gap-1.5">
                  Build My Mock <ChevronRight className="w-4 h-4" aria-hidden="true" />
                </span>
                <ChevronRight className="sm:hidden shrink-0 w-5 h-5 text-[#9AA5B1]" aria-hidden="true" />
              </a>

              {/* Subject progress (real data only) */}
              <div className="rounded-2xl bg-white border border-[#DFE3E8] shadow-sm p-4 space-y-3">
                <div className="text-base font-bold text-[#102A43]">My Progress</div>
                <div className="space-y-3" aria-label="Overall progress">
                  <div>
                    <div className="flex items-center justify-between gap-2 text-sm">
                      <span className="font-medium text-[#243444]">Mock Tests Completed</span>
                      <span className="font-bold text-[#102A43] tabular-nums">{overallProgress.testsDone} of {overallProgress.testsTotal} • {overallProgress.testsPct}%</span>
                    </div>
                    <ProgressBar pct={overallProgress.testsPct} className="mt-1" />
                  </div>
                  <div>
                    <div className="flex items-center justify-between gap-2 text-sm">
                      <span className="font-medium text-[#243444]">Maths Notes</span>
                      <span className="font-bold text-[#102A43] tabular-nums">{overallProgress.mathsNotes?.label}</span>
                    </div>
                    <ProgressBar pct={overallProgress.mathsNotes?.pct || 0} className="mt-1" />
                  </div>
                  <div>
                    <div className="flex items-center justify-between gap-2 text-sm">
                      <span className="font-medium text-[#243444]">NCERT Science Notes</span>
                      <span className="font-bold text-[#102A43] tabular-nums">{overallProgress.scienceNotes?.label}</span>
                    </div>
                    <ProgressBar pct={overallProgress.scienceNotes?.pct || 0} className="mt-1" />
                  </div>
                  <div>
                    <div className="flex items-center justify-between gap-2 text-sm">
                      <span className="font-medium text-[#243444]">PYQ Accuracy</span>
                      <span className="font-bold text-[#102A43] tabular-nums">
                        {overallProgress.pyqAttempted > 0
                          ? `${overallProgress.pyqCorrect} of ${overallProgress.pyqAttempted} correct • ${overallProgress.pyqAccuracy}%`
                          : 'Not started yet'}
                      </span>
                    </div>
                    <ProgressBar pct={overallProgress.pyqAccuracy} className="mt-1" />
                  </div>
                  {overallProgress.revisionDue > 0 && (
                    <p className="text-[13px] font-bold text-[#B34700]">
                      {overallProgress.revisionDue} {overallProgress.revisionDue === 1 ? 'chapter is' : 'chapters are'} due for revision in Smart Notes.
                    </p>
                  )}
                </div>
                {analyticsReport.subjectStats.length > 0 ? (
                  analyticsReport.subjectStats.slice(0, 4).map((sub, i) => (
                    <div key={sub.subject}>
                      <div className="flex items-center justify-between gap-2 text-sm">
                        <span className="font-medium text-[#243444] truncate">{sub.subject}</span>
                        <span className="font-bold text-[#102A43] tabular-nums">{sub.total > 0 ? `${sub.accuracy}%` : '—'}</span>
                      </div>
                      <div className="mt-1 h-2 rounded-full bg-[#EEF5FC] overflow-hidden" aria-hidden="true">
                        <div className={`h-full rounded-full ${['bg-[#C24E0A]', 'bg-[#33506E]', 'bg-[#1D6FB8]', 'bg-[#A84308]'][i % 4]}`} style={{ width: `${sub.total > 0 ? Math.min(100, Math.max(4, sub.accuracy)) : 0}%` }} />
                      </div>
                    </div>
                  ))
                ) : (
                  <p className="text-[13px] leading-relaxed text-[#5B6570]">Attempt a mock test or practise PYQs and your subject-wise progress will appear here.</p>
                )}
              </div>

              {/* Mistake Diary + Bookmarks */}
              <div className="grid grid-cols-2 gap-2.5">
                <button type="button" onClick={() => openSection('mistake')} className="rounded-2xl bg-white border border-[#DFE3E8] shadow-sm p-4 text-left cursor-pointer hover:border-[#F0C9A8]">
                  <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#FFF3EA]"><NotebookPen className="w-5 h-5 text-[#C24E0A]" /></span>
                  <span className="mt-2.5 block text-base font-bold text-[#102A43]">Mistake Diary</span>
                  <span className="block text-[13px] text-[#5B6570]">Review {analyticsReport.summary.activeMistakesCount} wrong {analyticsReport.summary.activeMistakesCount === 1 ? 'question' : 'questions'}</span>
                </button>
                <button type="button" onClick={() => openSection('bookmarks')} className="rounded-2xl bg-white border border-[#DFE3E8] shadow-sm p-4 text-left cursor-pointer hover:border-[#BFD9F2]">
                  <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#EEF5FC]"><Bookmark className="w-5 h-5 text-[#33506E]" /></span>
                  <span className="mt-2.5 block text-base font-bold text-[#102A43]">Bookmarks</span>
                  <span className="block text-[13px] text-[#5B6570]">{bookmarkCount} saved {bookmarkCount === 1 ? 'question' : 'questions'}</span>
                </button>
              </div>

              </>)}
              {inDash('settings') && (<>
              <ServiceHub
                title="Settings"
                subtitle="Transactions, test history, leaderboard and alerts."
                ariaLabel="Account settings"
                groups={[
                  { label: 'Account', tiles: [
                    { icon: ArrowLeftRight, tint: 'bg-[#EEF5FC] text-[#1D6FB8]', title: 'My Transactions', desc: 'Pass Pro receipts and validity', onClick: () => openSection('pass') },
                    { icon: Trophy, tint: 'bg-[#FFF3EA] text-[#C24E0A]', title: 'Test History', desc: `${attempts.length} completed ${attempts.length === 1 ? 'test' : 'tests'}`, badge: String(attempts.length), onClick: () => openSection('tests') },
                  ]},
                  { label: 'Preferences', tiles: [
                    { icon: Settings, tint: 'bg-[#EEF5FC] text-[#33506E]', title: 'Leaderboard Settings', desc: 'Name visibility, zone, category and gender', onClick: () => scrollToSection('rp-dash-leaderboard') },
                    { icon: Bell, tint: 'bg-[#FFF3EA] text-[#C24E0A]', title: 'Exam Alerts', desc: 'Offline pack and exam notifications', onClick: () => scrollToSection('rp-dash-alerts') },
                  ]},
                ]}
              />

              <div id="rp-dash-leaderboard" className="p-4 rounded-2xl shadow-sm scroll-mt-4 bg-white border border-[#DFE3E8] flex items-center justify-between gap-3">
                <div>
                  <div className="text-sm font-bold text-[#102A43]">Show my name on the leaderboard</div>
                  <p className="text-xs text-[#5B6570] mt-0.5">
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
                    leaderboardVisible ? 'bg-[#C24E0A]' : 'bg-[#B9C4CE]'
                  }`}
                >
                  <span
                    className={`absolute top-1 w-5 h-5 rounded-full bg-white shadow transition-all ${
                      leaderboardVisible ? 'left-6' : 'left-1'
                    }`}
                  />
                </button>
              </div>

              <div className="p-4 rounded-2xl shadow-sm bg-white border border-[#DFE3E8]" aria-label="Leaderboard profile settings">
                <div className="text-sm font-bold text-[#102A43]">Your Zone, Category and Gender</div>
                <p className="text-xs text-[#5B6570] mt-0.5">
                  Used only for zone-wise and category-wise leaderboard rankings. Only your first name
                  and score are ever shown; gender is never displayed. Choose “Prefer not to say” to stay
                  out of a filtered ranking.
                </p>
                <div className="mt-3">
                  {(() => {
                    const fields = [
                      { field: 'rrb_zone', label: 'RRB Zone', icon: Trophy, tint: 'bg-[#EEF5FC] text-[#1D6FB8]', options: PROFILE_ZONE_OPTIONS },
                      { field: 'category', label: 'Category', icon: Users, tint: 'bg-[#F3EEFC] text-[#5B3FA8]', options: PROFILE_CATEGORY_OPTIONS },
                      { field: 'gender', label: 'Gender', icon: User, tint: 'bg-[#FFF3EA] text-[#C24E0A]', options: PROFILE_GENDER_OPTIONS },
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
                              { value: PREFER_NOT_TO_SAY, icon: Eye, tint: 'bg-[#EEF2F6] text-[#33506E]', title: 'Prefer not to say', desc: 'Stay out of this filtered ranking', disabled: Boolean(profileFieldsSaving) },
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
                  <p className="mt-2.5 text-xs font-semibold text-[#33506E]" role="status">{profileFieldsNote}</p>
                )}
              </div>

              </>)}
              {inDash('pass') && (<>
              <PointsPassExtras user={user} profile={profile} hasPassPro={hasPassPro} onRefreshProfile={onRefreshProfile} onOpenPassPro={onOpenPassPro} onClose={onClose} />
              {showExpiryWarning && (
                <div className="p-4 rounded-2xl bg-gradient-to-r from-[#FFF3EA] via-rose-500/10 to-white border border-[#F0C9A8] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="flex items-start gap-2.5 text-xs">
                    <AlertTriangle className="w-4 h-4 text-[#C24E0A] shrink-0 mt-0.5" />
                    <div>
                      <div className="font-black text-[#C24E0A]">
                        Pass Expiring in {daysUntilExpiry === 0 ? 'Less than 24h' : `${daysUntilExpiry} Day${daysUntilExpiry > 1 ? 's' : ''}`}!
                      </div>
                      <p className="text-[#3D4A57] mt-0.5">
                        Renew to keep your access and Mistake Diary uninterrupted with <span className="font-mono font-bold text-[#1E7A46]">RAIL10</span> (10% off).
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      onClose();
                      onOpenPassPro('paid', 'pass_pro_annual');
                    }}
                    className="px-4 py-2 rounded-xl bg-[#C24E0A] hover:bg-[#A84308] text-white rp-keep-white font-black text-xs shrink-0 cursor-pointer transition-all"
                  >
                    Renew with RAIL10
                  </button>
                </div>
              )}

              </>)}
              {inDash('points') && (<>
              <PointsPassExtras user={user} profile={profile} hasPassPro={hasPassPro} onRefreshProfile={onRefreshProfile} onOpenPassPro={onOpenPassPro} onClose={onClose} />
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
                <div className="p-4 rounded-2xl bg-white border border-[#DFE3E8]">
                  <div className="flex items-center justify-between text-[#5B6570]">
                    <span>Your Referral Code</span>
                    {!profile?.referral_code && onRefreshProfile && (
                      <button
                        onClick={onRefreshProfile}
                        title="Refresh Profile"
                        className="text-[#1D6FB8] hover:text-[#1D6FB8] cursor-pointer"
                      >
                        <RefreshCw className="w-3 h-3" />
                      </button>
                    )}
                  </div>
                  <div className="text-[#1D6FB8] font-mono font-black text-sm mt-1">
                    {profile?.referral_code || 'SYNC PENDING'}
                  </div>
                </div>
                <div className="p-4 rounded-2xl bg-white border border-[#DFE3E8]">
                  <div className="text-[#5B6570]">Verified Referrals</div>
                  <div className="text-[#C24E0A] font-black text-sm mt-1">
                    {profile?.referral_count || 0} / 4 Friends (+₹5/friend)
                  </div>
                </div>
                <div className="p-4 rounded-2xl bg-white border border-[#DFE3E8]">
                  <div className="text-[#5B6570]">Study Wallet Balance</div>
                  <div className="font-black text-[#1E7A46] text-sm mt-1 flex items-center gap-1.5 tabular-nums">
                    <Wallet className="w-3.5 h-3.5" />
                    <span>₹{getEffectiveWalletBalance(profile, user)}</span>
                  </div>
                  <div className="text-[10px] text-[#5B6570] mt-0.5">
                    {hasPassPro
                      ? 'Pass Pro active'
                      : `Pay ₹${computeWalletCheckoutQuote({
                          planKey: 'pass_pro_annual',
                          basePrice: 49,
                          walletBalance: getEffectiveWalletBalance(profile, user),
                          useWallet: true,
                        }).finalPayable} for 1-Yr Pass Pro`}
                  </div>
                </div>
              </div>

              </>)}
              {inDash('streak') && (<>
              <StreakCard studyStreak={streakInfo} user={user} />

              {/* Study Streak & Aspirant Milestone Badges */}
              <div className="p-4 sm:p-5 rounded-2xl bg-white border border-[#F0C9A8] space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <Flame className={`w-4 h-4 ${streakInfo.activeStreak > 0 ? 'text-[#C24E0A] fill-[#C24E0A]' : 'text-[#5B6570]'}`} />
                    <span className="text-xs font-black text-[#102A43] uppercase tracking-wide">Daily Study Streak & Badges</span>
                  </div>
                  <div className="flex items-center gap-3 text-[11px] font-bold flex-wrap">
                    <span className="text-[#C24E0A]">🔥 Current: {streakInfo.activeStreak}d</span>
                    <span className="text-[#5B6570]">Best: {streakInfo.bestStreak}d</span>
                    <span className="text-[#1D6FB8]">Sets: {streakInfo.totalSessions}</span>
                    {streakInfo.streakBonusActive ? (
                      <span className="px-2 py-0.5 rounded-full bg-[#ECFDF5] border border-[#A7E8C5] text-[#1E7A46] text-[10px] font-black">
                        7-Day Streak Milestone Earned
                      </span>
                    ) : (
                      <span className="text-[10px] text-[#C24E0A]/80 font-semibold">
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
                            ? 'bg-[#FFF3EA] border-[#F0C9A8] text-[#102A43] shadow-sm'
                            : 'bg-white border-[#DFE3E8] text-[#5B6570] opacity-65'
                        }`}
                      >
                        <div className="text-lg">{b.icon}</div>
                        <div className="text-[10px] font-black mt-0.5 truncate">{b.title}</div>
                        <div className="text-[9px] leading-tight mt-0.5">{earned ? 'Unlocked ✓' : b.desc}</div>
                      </div>
                    );
                  })}
                </div>
              </div>

              </>)}
              {inDash('settings') && (<>
              <SettingsExtras user={user} profile={profile} onRefreshProfile={onRefreshProfile} />
              {/* Offline Train Travel Mode + Official Exam Alert Push */}
              <div id="rp-dash-alerts" className="grid grid-cols-1 sm:grid-cols-2 gap-3 scroll-mt-4">
                <div className="p-4 rounded-2xl bg-white border border-[#DFE3E8] shadow-sm flex flex-col justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2 text-xs font-black text-[#1D6FB8]">
                      <WifiOff className="w-4 h-4 shrink-0" />
                      <span>Offline Train Travel Mode</span>
                    </div>
                    <p className="text-[11px] text-[#5B6570] mt-1 leading-relaxed">
                      Cache notes, the daily quiz and notices for low-network areas and train journeys.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={handleCacheTravelPack}
                    disabled={travelPackStatus === 'caching'}
                    className={`w-full py-2 px-3 rounded-xl font-bold text-xs flex items-center justify-center gap-1.5 cursor-pointer transition-all border ${
                      travelPackStatus === 'ready'
                        ? 'bg-[#ECFDF5] border-[#A7E8C5] text-[#1E7A46]'
                        : 'bg-[#EEF5FC] hover:bg-[#102A43]/25 border-[#BFD9F2] text-[#1D6FB8]'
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

                <div className="p-4 rounded-2xl bg-white border border-[#BFD9F2] flex flex-col justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2 text-xs font-black text-[#1D6FB8]">
                      <Bell className="w-4 h-4 shrink-0" />
                      <span>RRB Exam &amp; Answer Key Alerts</span>
                    </div>
                    <p className="text-[11px] text-[#5B6570] mt-1 leading-relaxed">
                      Get a browser notification as soon as official notices, admit cards and answer keys are released for all 21 RRBs.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={handleEnableExamPush}
                    className={`w-full py-2 px-3 rounded-xl font-bold text-xs flex items-center justify-center gap-1.5 cursor-pointer transition-all border ${
                      pushPerm === 'granted'
                        ? 'bg-[#ECFDF5] border-[#A7E8C5] text-[#1E7A46]'
                        : 'bg-[#EEF5FC] hover:bg-[#EEF5FC] border-[#BFD9F2] text-[#1D6FB8]'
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

              </>)}
              {inDash('points') && (<>
              {/* Direct Referral Link Generator & Share Section */}
              <div className="p-4 sm:p-5 rounded-2xl bg-white border border-[#BFD9F2] space-y-3">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="flex items-center gap-1.5 text-xs font-black text-[#1D6FB8] uppercase tracking-wide">
                      <Gift className="w-4 h-4 text-[#1D6FB8]" />
                      <span>Direct Referral Invite Link (Refer 4 Friends = 90 Days Free Pro)</span>
                    </div>
                    <p className="text-[11px] text-[#5B6570] mt-1">
                      Share this direct link with friends. When they sign up and verify through it, your count updates automatically.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={fetchMyReferrals}
                    title="Refresh Referrals"
                    className="p-1.5 rounded-lg bg-white border border-[#DFE3E8] text-[#5B6570] hover:text-[#102A43] cursor-pointer shrink-0"
                  >
                    <RefreshCw className={`w-3.5 h-3.5 ${loadingReferrals ? 'animate-spin' : ''}`} />
                  </button>
                </div>

                {profile?.referral_code ? (
                  <>
                    <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
                      <div className="flex-1 px-3 py-2.5 rounded-xl bg-white border border-[#DFE3E8] text-xs font-mono text-[#1D6FB8] truncate select-all">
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
                        className="px-4 py-2.5 rounded-xl bg-[#C24E0A] hover:bg-[#A84308] text-white rp-keep-white font-black text-xs flex items-center justify-center gap-1.5 cursor-pointer shrink-0 transition-all"
                      >
                        {copiedLink ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                        <span>{copiedLink ? 'Link Copied!' : 'Copy Invite Link'}</span>
                      </button>
                    </div>

                    <div className="grid grid-cols-2 gap-2">
                      <a
                        href={`https://wa.me/?text=${encodeURIComponent(`Practise 1,075+ free Railway ALP, NTPC and Group D mock tests in a real TCS iON CBT-style interface. Join using my invite link:\n${window.location.origin}/?ref=${profile.referral_code}`)}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        onClick={() => trackEvent('referral_share', { channel: 'whatsapp' })}
                        className="py-2.5 rounded-xl bg-[#ECFDF5] hover:bg-[#ECFDF5] text-[#1E7A46] border border-[#A7E8C5] font-bold text-xs flex items-center justify-center gap-1.5 transition-all"
                      >
                        <Share2 className="w-3.5 h-3.5" />
                        <span>Share on WhatsApp</span>
                      </a>
                      <a
                        href={`https://t.me/share/url?url=${encodeURIComponent(`${window.location.origin}/?ref=${profile.referral_code}`)}&text=${encodeURIComponent('🚂 Railway ALP / NTPC / Group D 1,075+ CBT Mock Tests Free Practice 👇')}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        onClick={() => trackEvent('referral_share', { channel: 'telegram' })}
                        className="py-2.5 rounded-xl bg-[#1D6FB8]/20 hover:bg-[#1D6FB8]/30 text-[#1D6FB8] border border-[#BFD9F2] font-bold text-xs flex items-center justify-center gap-1.5 transition-all"
                      >
                        <Send className="w-3.5 h-3.5" />
                        <span>Share on Telegram</span>
                      </a>
                    </div>

                    {referralsList.length > 0 && (
                      <div className="pt-2 border-t border-[#DFE3E8] space-y-1.5">
                        <div className="text-[11px] font-bold text-[#3D4A57] flex items-center gap-1.5">
                          <Users className="w-3.5 h-3.5 text-[#1D6FB8]" />
                          <span>Friends Joined via Your Link ({referralsList.length})</span>
                        </div>
                        <div className="max-h-28 overflow-y-auto space-y-1.5 pr-1">
                          {referralsList.map((r) => (
                            <div
                              key={r.id}
                              className="flex items-center justify-between px-3 py-1.5 rounded-lg bg-white border border-[#DFE3E8] text-[11px]"
                            >
                              <span className="text-[#3D4A57] font-mono">{maskEmail(r.referred_email)}</span>
                              <span
                                className={`px-2 py-0.5 rounded font-bold text-[10px] uppercase ${
                                  r.status === 'verified'
                                    ? 'bg-[#ECFDF5] text-[#1E7A46]'
                                    : 'bg-[#FFF3EA] text-[#C24E0A]'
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
                  <div className="text-xs text-[#5B6570]">
                    Your referral link is being generated. Tap the refresh icon above to reload.
                  </div>
                )}
              </div>

              </>)}
              {inDash('settings') && (<>
              {/* Multi-Device Cloud Study Sync Card */}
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
                  <div className="p-4 rounded-2xl bg-white border border-[#BFD9F2] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <Cloud className="w-4 h-4 text-[#1D6FB8]" />
                        <span className="text-xs font-black text-[#102A43] uppercase tracking-wide">
                          Multi-Device Cloud Study Sync
                        </span>
                        <span
                          className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                            syncStatus === 'syncing'
                              ? 'bg-[#FFF3EA] text-[#C24E0A]'
                              : syncStatus === 'error'
                              ? 'bg-[#FFF1F2] text-[#BE123C]'
                              : 'bg-[#ECFDF5] text-[#1E7A46]'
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
                      <p className="text-[11px] text-[#5B6570]">
                        Mistakes ({realMistakesCount}) · PYQs ({pyqSolvedCount} solved, {pyqSavedCount} saved) · Topics ({topicsCount}) · Streak ({streakInfo.activeStreak} days) sync automatically when you log in on any phone or laptop.
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={handleManualCloudSync}
                      disabled={syncingCloudNow}
                      className="px-3.5 py-2 rounded-xl bg-[#EEF5FC] hover:bg-[#1D6FB8]/25 text-[#1D6FB8] border border-[#BFD9F2] text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer shrink-0 disabled:opacity-60"
                    >
                      <RefreshCw className={`w-3.5 h-3.5 ${syncingCloudNow ? 'animate-spin' : ''}`} />
                      <span>{syncingCloudNow ? 'Syncing...' : 'Sync Now'}</span>
                    </button>
                  </div>
                );
              })()}

              {/* Telegram AI Bot Account Sync Card */}
              <div className="p-4 rounded-2xl bg-white border border-[#BFD9F2] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <Send className="w-4 h-4 text-[#1D6FB8]" />
                    <span className="text-xs font-black text-[#102A43] uppercase tracking-wide">
                      Telegram AI Bot Sync (@RailwayPrepOfficialBot)
                    </span>
                    {tgLink && (
                      <span className="px-2 py-0.5 rounded-full bg-[#ECFDF5] text-[#1E7A46] text-[10px] font-bold">
                        Linked ✓ {tgLink.tg_username ? `@${tgLink.tg_username}` : `ID ${tgLink.tg_user_id}`}
                      </span>
                    )}
                  </div>
                  <p className="text-[11px] text-[#5B6570]">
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
                      <span className="text-[10px] font-mono text-[#5B6570]">Code: {tgLinkCode}</span>
                    </div>
                  )}
                </div>

                {tgLink ? (
                  <button
                    type="button"
                    disabled={tgLinking}
                    onClick={handleUnlinkTelegram}
                    className="px-3.5 py-2 rounded-xl bg-[#EEF2F6] hover:bg-[#FFF1F2] border border-[#DFE3E8] text-[#3D4A57] hover:text-[#BE123C] text-xs font-bold shrink-0 cursor-pointer"
                  >
                    Unlink Bot
                  </button>
                ) : (
                  <button
                    type="button"
                    disabled={tgLinking}
                    onClick={handleGenerateTelegramLink}
                    className="px-3.5 py-2 rounded-xl bg-[#EEF5FC] hover:bg-[#DCECF9] border border-[#BFD9F2] text-[#1D6FB8] text-xs font-black shrink-0 cursor-pointer disabled:opacity-60"
                  >
                    {tgLinking ? 'Generating...' : tgLinkCode ? 'Regenerate Link' : 'Connect Telegram Bot'}
                  </button>
                )}
              </div>

              </>)}
              {inDash('account', 'settings') && (<>
              <div className="pt-1">
                <button
                  onClick={onLogout}
                  className="w-full min-h-[52px] px-4 py-3 rounded-xl bg-white hover:bg-[#FFF1F2] text-[#BE123C] border border-[#BE123C] text-[15px] font-bold flex items-center justify-center gap-2 cursor-pointer"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  <span>Logout</span>
                </button>
              </div>
              </>)}
            </div>
          )}

          {/* ANALYTICS & WEAK TOPIC RADAR TAB */}
          {dashView && activeTab === 'analytics' && (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h3 className="text-sm font-black text-[#102A43] flex items-center gap-2">
                    <Target className="w-4 h-4 text-[#1D6FB8]" />
                    <span>Smart Weak-Topic Radar & Performance Analytics</span>
                  </h3>
                  <p className="text-[11px] text-[#5B6570] mt-0.5">
                    Weak topics identified automatically from mock tests, PYQs and your Mistake Diary
                  </p>
                </div>
                <button
                  type="button"
                  onClick={fetchTestHistory}
                  className="px-3 py-1.5 rounded-lg bg-white border border-[#DFE3E8] text-[11px] font-bold text-[#3D4A57] hover:text-[#102A43] flex items-center gap-1.5 cursor-pointer"
                >
                  <RefreshCw className={`w-3 h-3 ${loadingHistory ? 'animate-spin' : ''}`} />
                  <span>Refresh Radar</span>
                </button>
              </div>

              {/* Top KPI Summary Cards */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                <div className="p-3.5 rounded-2xl bg-white border border-[#DFE3E8]">
                  <div className="text-[11px] text-[#5B6570] font-semibold">Mocks Attempted</div>
                  <div className="text-lg font-black text-[#102A43] mt-0.5">{analyticsReport.summary.totalMocks}</div>
                </div>
                <div className="p-3.5 rounded-2xl bg-white border border-[#DFE3E8]">
                  <div className="text-[11px] text-[#5B6570] font-semibold">Avg Accuracy</div>
                  <div className="text-lg font-black text-[#1D6FB8] mt-0.5">{analyticsReport.summary.avgAccuracy}%</div>
                </div>
                <div className="p-3.5 rounded-2xl bg-white border border-[#DFE3E8]">
                  <div className="text-[11px] text-[#5B6570] font-semibold">Best Mock Score</div>
                  <div className="text-lg font-black text-[#C24E0A] mt-0.5">{analyticsReport.summary.bestScoreText}</div>
                </div>
                <div className="p-3.5 rounded-2xl bg-white border border-[#DFE3E8]">
                  <div className="text-[11px] text-[#5B6570] font-semibold">PYQs / Mistakes</div>
                  <div className="text-lg font-black text-[#1D6FB8] mt-0.5">
                    {analyticsReport.summary.pyqsPracticed}{' '}
                    <span className="text-xs font-bold text-[#BE123C]">/ {analyticsReport.summary.activeMistakesCount} ✗</span>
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
                <div className="p-4 rounded-2xl bg-white border border-[#DFE3E8] space-y-3">
                  <div className="flex items-center justify-between">
                    <div className="text-xs font-black text-[#102A43] flex items-center gap-1.5">
                      <TrendingUp className="w-4 h-4 text-[#1E7A46]" />
                      <span>Recent Mock Tests Accuracy Trend</span>
                    </div>
                    <span className="text-[10px] text-[#5B6570]">Last {analyticsReport.recentTrend.length} attempts</span>
                  </div>
                  <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-2.5 items-end pt-1">
                    {analyticsReport.recentTrend.map((t) => {
                      const barColor =
                        t.accuracy >= 75 ? 'bg-[#1E7A46]' : t.accuracy >= 50 ? 'bg-[#C24E0A]' : 'bg-rose-500';
                      return (
                        <div key={t.id} className="p-2.5 rounded-xl bg-white border border-[#DFE3E8] space-y-1.5">
                          <div className="flex items-center justify-between text-[11px] font-black">
                            <span className="text-[#102A43]">{t.accuracy}%</span>
                            <span className="text-[10px] text-[#5B6570] font-semibold">{t.score}/{t.totalMarks}</span>
                          </div>
                          <div className="h-2 w-full rounded-full bg-[#EEF2F6] overflow-hidden">
                            <div
                              className={`h-full rounded-full ${barColor}`}
                              style={{ width: `${Math.max(8, Math.min(100, t.accuracy))}%` }}
                            />
                          </div>
                          <div className="text-[10px] text-[#5B6570] truncate" title={t.label}>{t.label}</div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Subject-Wise Mastery Breakdown */}
              {analyticsReport.subjectStats.length > 0 && (
                <div className="p-4 rounded-2xl bg-white border border-[#DFE3E8] space-y-3">
                  <div className="text-xs font-black text-[#102A43]">Subject-Wise Mastery Breakdown</div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {analyticsReport.subjectStats.map((s) => {
                      const badgeCls =
                        s.status === 'strong'
                          ? 'bg-[#ECFDF5] text-[#1E7A46] border-[#A7E8C5]'
                          : s.status === 'average'
                          ? 'bg-[#FFF3EA] text-[#C24E0A] border-[#F0C9A8]'
                          : 'bg-[#FFF1F2] text-[#BE123C] border-[#F5B8C4]';
                      const barCls =
                        s.status === 'strong'
                          ? 'bg-[#1E7A46]'
                          : s.status === 'average'
                          ? 'bg-[#C24E0A]'
                          : 'bg-rose-500';
                      return (
                        <div key={s.subject} className="p-3 rounded-xl bg-white border border-[#DFE3E8] space-y-2">
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-xs font-bold text-[#102A43] truncate">{s.subject}</span>
                            <span className={`px-2 py-0.5 rounded-full text-[10px] font-black border uppercase ${badgeCls}`}>
                              {s.total > 0 ? `${s.accuracy}% (${s.status})` : `${s.mistakeBacklog} Mistakes`}
                            </span>
                          </div>
                          <div className="h-2 w-full rounded-full bg-[#EEF2F6] overflow-hidden">
                            <div
                              className={`h-full rounded-full ${barCls}`}
                              style={{ width: `${s.total > 0 ? Math.max(8, s.accuracy) : 15}%` }}
                            />
                          </div>
                          <div className="flex items-center justify-between text-[10px] text-[#5B6570]">
                            <span>✓ {s.correct} Right • ✗ {s.wrong} Wrong</span>
                            {s.mistakeBacklog > 0 && (
                              <span className="text-[#BE123C] font-semibold">{s.mistakeBacklog} in diary</span>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Selection Readiness & 3-Gear Exam-Ready AI Mock Builder */}
              <div className="p-4 rounded-2xl bg-white border border-[#BFD9F2] space-y-3.5">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-[#DFE3E8]">
                  <div className="space-y-1">
                    <div className="text-xs sm:text-sm font-black text-[#102A43] flex items-center gap-2">
                      <Sparkles className="w-4 h-4 text-[#C24E0A]" />
                      <span>🧬 Selection Readiness &amp; 2026/27 Exam Pattern Simulator</span>
                    </div>
                    <p className="text-[11px] text-[#3D4A57] leading-relaxed">{readinessReport.diagnosis}</p>
                  </div>
                  <div className="px-3 py-2 rounded-xl bg-white border border-[#BFD9F2] text-center shrink-0">
                    <div className="text-[10px] font-bold text-[#5B6570] uppercase">Exam Readiness</div>
                    <div className="text-lg font-black text-[#1D6FB8]">{readinessReport.readinessPct}%</div>
                    <div className="text-[9px] font-bold text-[#C24E0A]">{readinessReport.gearLabel}</div>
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
                        tint: 'bg-[#EEF5FC] text-[#1D6FB8]',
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
                        tint: 'bg-[#FFF3EA] text-[#C24E0A]',
                        title: g.shortLabel,
                        desc: g.desc,
                        badge: readinessReport.recommendedGear === g.id ? 'AI Pick' : undefined,
                      }))}
                    />

                    <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                      <span className="text-[11px] text-[#5B6570]">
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
                          className="px-4 py-2 rounded-xl bg-[#C24E0A] text-white rp-keep-white font-black text-xs inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-60 shadow"
                        >
                          {launchingAdaptive ? <RefreshCw className="w-3.5 h-3.5 animate-spin" /> : <Zap className="w-3.5 h-3.5 fill-slate-950" />}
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
                          className="px-3 py-2 rounded-xl bg-[#EEF2F6] hover:bg-[#DCE5EE] border border-[#DFE3E8] text-[#243444] font-bold text-xs cursor-pointer disabled:opacity-60"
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
                <div className="p-4 rounded-2xl bg-white border border-[#F5B8C4] space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <AlertCircle className="w-4 h-4 text-[#BE123C]" />
                      <span className="text-xs font-black text-[#102A43] uppercase tracking-wide">
                        Priority Weak Topics ({analyticsReport.weakTopics.length}) — fix these first
                      </span>
                    </div>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {analyticsReport.weakTopics.map((w) => (
                      <div
                        key={`${w.subject}-${w.topic}`}
                        className="rounded-2xl bg-white border border-[#DFE3E8] shadow-sm p-3.5 flex flex-col justify-between gap-3 min-w-0"
                      >
                        <div className="min-w-0 space-y-1">
                          <span className="flex h-10 w-10 items-center justify-center rounded-full bg-[#FFF1F2] text-[#BE123C]"><AlertCircle className="w-5 h-5" aria-hidden="true" /></span>
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="px-2 py-0.5 rounded bg-[#FFF1F2] text-[#BE123C] text-[10px] font-bold">
                              {w.subject}
                            </span>
                            <span className="text-xs font-bold text-[#102A43] truncate">{w.topic}</span>
                          </div>
                          <div className="text-[11px] text-[#5B6570]">
                            Accuracy: <b className="text-[#BE123C]">{w.accuracy}%</b>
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
                              className="px-3.5 py-2 rounded-xl bg-[#C24E0A] hover:bg-[#A84308] text-white rp-keep-white text-[11px] font-black flex items-center justify-center gap-1.5 cursor-pointer shadow-md disabled:opacity-60"
                            >
                              {launchingWeakTopicKey === `${w.subject}::${w.topic}` ? (
                                <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                              ) : (
                                <Zap className="w-3.5 h-3.5 fill-slate-950" />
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
                              className="px-3 py-2 rounded-xl bg-[#EEF2F6] hover:bg-[#DCE5EE] text-[#1D6FB8] border border-[#BFD9F2] text-[11px] font-bold flex items-center justify-center gap-1.5 cursor-pointer"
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
                <div className="p-6 rounded-2xl bg-white border border-[#DFE3E8] text-center space-y-2">
                  <Target className="w-7 h-7 text-[#1D6FB8] mx-auto opacity-80" />
                  <div className="text-xs font-bold text-[#102A43]">Your weak-topic radar is getting ready</div>
                  <p className="text-[11px] text-[#5B6570] max-w-md mx-auto">
                    Attempt one mock test or 5–10 PYQs and your weak chapters and subject accuracy bars will appear here automatically.
                  </p>
                </div>
              )}

              {/* Strong Topics Badges */}
              {analyticsReport.strongTopics.length > 0 && (
                <div className="p-4 rounded-2xl bg-white border border-[#A7E8C5] space-y-2.5">
                  <div className="text-xs font-black text-[#1E7A46] flex items-center gap-1.5">
                    <CheckCircle2 className="w-4 h-4" />
                    <span>Strong Topics Mastery (75%+ Accuracy)</span>
                  </div>
                  <div className="grid grid-cols-2 gap-2.5">
                    {analyticsReport.strongTopics.map((st) => (
                      <div key={`${st.subject}-${st.topic}`} className="rounded-2xl bg-white border border-[#DFE3E8] shadow-sm p-3.5 min-w-0">
                        <span className="flex h-10 w-10 items-center justify-center rounded-full bg-[#ECFDF5] text-[#1E7A46]"><CheckCircle2 className="w-5 h-5" aria-hidden="true" /></span>
                        <span className="block mt-2.5 text-[14px] font-extrabold leading-snug text-[#102A43]">{st.topic}</span>
                        <span className="block mt-0.5 text-[12px] leading-snug text-[#5B6570]">{st.subject} · {st.accuracy}% accuracy</span>
                        <span className="inline-block mt-1.5 rounded-full bg-[#ECFDF5] text-[#1E7A46] text-[9px] font-black uppercase tracking-wide px-1.5 py-0.5">Strong</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* HISTORY TAB */}
          {dashView && activeTab === 'history' && (
            <div className="space-y-3">
              <ScoreGraph attempts={attempts} />
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-bold text-[#102A43]">Completed Mock Tests ({attempts.length})</h3>
                <button
                  onClick={fetchTestHistory}
                  className="p-1.5 rounded-lg bg-white border border-[#DFE3E8] text-[#5B6570] hover:text-[#102A43] cursor-pointer"
                >
                  <RefreshCw className={`w-3.5 h-3.5 ${loadingHistory ? 'animate-spin' : ''}`} />
                </button>
              </div>

              {loadingHistory ? (
                <div className="py-10 text-center text-xs text-[#5B6570]">Loading your test history...</div>
              ) : attempts.length === 0 ? (
                <div className="py-10 text-center rounded-2xl bg-white border border-[#DFE3E8] text-xs text-[#5B6570]">
                  You have not submitted a mock test yet. Attempt your first mock test to see it here.
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {attempts.map((a) => {
                    const isOfficialOrMega =
                      OFFICIAL_TEST_IDS.has(a.test_id) ||
                      String(a.test_id || '').startsWith('live_mega_');
                    const canReopen = Boolean(onReopenAttempt && isOfficialOrMega && a.answers_json);
                    const isOpeningThis = reopeningAttemptId === a.id;
                    return (
                      <div key={a.id} className="rounded-2xl bg-white border border-[#DFE3E8] shadow-sm p-3.5 flex flex-col justify-between gap-3 min-w-0">
                        <div className="min-w-0">
                          <span className="flex h-10 w-10 items-center justify-center rounded-full bg-[#FFF3EA] text-[#C24E0A]"><Trophy className="w-5 h-5" aria-hidden="true" /></span>
                          <div className="mt-2.5 text-[14px] font-extrabold leading-snug text-[#102A43]">{a.test_title}</div>
                          <div className="text-[11px] text-[#5B6570] mt-0.5">
                            {new Date(a.created_at).toLocaleString('en-IN')} • Accuracy: <b className="text-[#1D6FB8]">{a.accuracy}%</b>
                          </div>
                        </div>
                        <div className="flex flex-wrap items-center gap-2.5 text-xs shrink-0">
                          <div className="px-3 py-1 rounded-lg bg-[#ECFDF5] text-[#1E7A46] font-bold border border-[#A7E8C5]">
                            Score: {a.score} / {a.total_marks}
                          </div>
                          <div className="text-[11px] text-[#5B6570]">
                            ✓{a.correct_count} • ✗{a.wrong_count}
                          </div>
                          {canReopen && (
                            <button
                              type="button"
                              onClick={() => onReopenAttempt(a)}
                              disabled={Boolean(reopeningAttemptId)}
                              className="px-3 py-1.5 rounded-xl bg-[#EEF5FC] hover:bg-[#EEF5FC] text-[#1D6FB8] border border-[#BFD9F2] text-[11px] font-bold flex items-center gap-1.5 cursor-pointer disabled:opacity-60 transition-colors"
                            >
                              {isOpeningThis ? (
                                <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                              ) : (
                                <Eye className="w-3.5 h-3.5" />
                              )}
                              <span>{isOpeningThis ? 'Loading...' : 'View Solutions & Rank'}</span>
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

          {/* ADMIN TAB */}
          {dashView && activeTab === 'admin' && isAdmin && (
            <div className="space-y-4">
              {/* Admin Sub-Tabs: Payment Approvals vs Users CRM vs Question Error Queue */}
              <div className="space-y-3 pb-2 border-b border-[#DFE3E8]">
                <OptionTiles
                  label="Admin Panel"
                  ariaLabel="Admin sections"
                  value={adminSubTab}
                  onChange={setAdminSubTab}
                  options={[
                    { value: 'payments', icon: Wallet, tint: 'bg-[#ECFDF5] text-[#1E7A46]', title: 'UPI Approvals', desc: 'Payment requests to verify', badge: String(payments.filter((p) => p.status === 'pending').length) },
                    { value: 'users', icon: Users, tint: 'bg-[#EEF5FC] text-[#1D6FB8]', title: 'Users CRM', desc: 'Registered aspirants', badge: String(allProfiles.length) },
                    { value: 'reports', icon: Flag, tint: 'bg-[#FFF1F2] text-[#BE123C]', title: 'Question Error Queue', desc: 'Reported question errors', badge: `${questionReports.filter((r) => r.status === 'open').length} open` },
                  ]}
                />
                <button
                  type="button"
                  onClick={() => (adminSubTab === 'reports' ? fetchAdminReports() : fetchAdminPayments())}
                  className="min-h-[44px] px-4 rounded-xl bg-white border border-[#DFE3E8] text-[#3D4A57] text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <RefreshCw className={`w-4 h-4 ${(adminSubTab === 'reports' ? loadingReports : loadingPayments) ? 'animate-spin' : ''}`} />
                  Refresh
                </button>
              </div>

              {/* Income Proof Ledger & Google Sheets Sync Controls */}
              {(adminSubTab === 'payments' || adminSubTab === 'users') && (
                <div className="p-3.5 rounded-2xl bg-white border border-[#A7E8C5] space-y-3">
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs">
                    <div className="p-2.5 rounded-xl bg-white border border-[#DFE3E8]">
                      <div className="text-[10px] text-[#5B6570]">Settled Income</div>
                      <div className="font-black text-[#1E7A46] text-sm">
                        ₹{payments.filter((p) => p.status === 'approved').reduce((s, p) => s + Number(p.amount || 0), 0)}
                      </div>
                    </div>
                    <div className="p-2.5 rounded-xl bg-white border border-[#DFE3E8]">
                      <div className="text-[10px] text-[#5B6570]">Approved Txns</div>
                      <div className="font-black text-[#102A43] text-sm">
                        {payments.filter((p) => p.status === 'approved').length}
                      </div>
                    </div>
                    <div className="p-2.5 rounded-xl bg-white border border-[#DFE3E8]">
                      <div className="text-[10px] text-[#5B6570]">Registered Users</div>
                      <div className="font-black text-[#1D6FB8] text-sm">{allProfiles.length}</div>
                    </div>
                    <div className="p-2.5 rounded-xl bg-white border border-[#DFE3E8]">
                      <div className="text-[10px] text-[#5B6570]">VIP Paid Users</div>
                      <div className="font-black text-[#C24E0A] text-sm">
                        {allProfiles.filter((u) => u.pass_pro_plan === 'paid').length}
                      </div>
                    </div>
                  </div>
                  <div className="flex flex-wrap items-center gap-2 text-[11px]">
                    <button
                      type="button"
                      disabled={syncingSheets}
                      onClick={handleSyncToGoogleSheets}
                      className="px-3 py-1.5 rounded-xl bg-[#1E7A46] hover:bg-[#166534] text-white rp-keep-white font-black inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-60"
                    >
                      <RefreshCw className={`w-3.5 h-3.5 ${syncingSheets ? 'animate-spin' : ''}`} />
                      <span>{syncingSheets ? 'Syncing Sheet...' : 'Sync to Google Sheet'}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => exportIncomeProofCsv(payments, allProfiles)}
                      className="px-3 py-1.5 rounded-xl bg-white hover:bg-[#EEF2F6] border border-[#F0C9A8] text-[#C24E0A] font-bold inline-flex items-center gap-1.5 cursor-pointer"
                    >
                      <Download className="w-3.5 h-3.5" />
                      <span>Income Proof CSV</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => exportUsersCrmCsv(allProfiles)}
                      className="px-3 py-1.5 rounded-xl bg-white hover:bg-[#EEF2F6] border border-[#BFD9F2] text-[#1D6FB8] font-bold inline-flex items-center gap-1.5 cursor-pointer"
                    >
                      <Download className="w-3.5 h-3.5" />
                      <span>Users CRM CSV</span>
                    </button>
                    <button
                      type="button"
                      disabled={connectingBot}
                      onClick={handleActivateTelegramBot}
                      className="px-3 py-1.5 rounded-xl bg-[#EEF5FC] hover:bg-[#1D6FB8]/30 border border-[#BFD9F2] text-[#1D6FB8] font-black inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-60"
                    >
                      <Send className="w-3.5 h-3.5" />
                      <span>{connectingBot ? 'Activating Bot...' : 'Activate Telegram Bot'}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => printIncomeProofStatementPdf({ payments, profiles: allProfiles })}
                      className="px-3 py-1.5 rounded-xl bg-white hover:bg-[#EEF2F6] border border-[#DFE3E8] text-[#243444] font-bold inline-flex items-center gap-1.5 cursor-pointer"
                    >
                      <Printer className="w-3.5 h-3.5" />
                      <span>ITR / Bank Proof PDF</span>
                    </button>
                  </div>
                </div>
              )}

              {adminMsg && (
                <div className="p-3 rounded-xl bg-[#EEF5FC] border border-[#BFD9F2] text-[#1D6FB8] text-xs font-bold">
                  {adminMsg}
                </div>
              )}

              {adminSubTab === 'users' ? (
                <div className="space-y-2.5">
                  <div>
                    <h3 className="text-sm font-bold text-[#102A43]">Registered Aspirants CRM ({allProfiles.length})</h3>
                    <p className="text-[11px] text-[#5B6570]">
                      Sabhi registered students ki email, exam target, plan tier aur referral summary yahan dekhein ya Google Sheet mein sync karein.
                    </p>
                  </div>
                  {loadingPayments ? (
                    <div className="py-10 text-center text-xs text-[#5B6570]">Loading users CRM...</div>
                  ) : allProfiles.length === 0 ? (
                    <div className="py-10 text-center rounded-2xl bg-white border border-[#DFE3E8] text-xs text-[#5B6570]">
                      Abhi koi user record nahi mila.
                    </div>
                  ) : (
                    <div className="space-y-2">
                      {allProfiles.map((u) => (
                        <div key={u.id} className="p-3.5 rounded-2xl bg-white border border-[#DFE3E8] flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
                          <div className="space-y-0.5">
                            <div className="flex flex-wrap items-center gap-2">
                              <span className="font-bold text-[#102A43]">{u.full_name || 'Aspirant'}</span>
                              <span className="text-[#5B6570] font-mono text-[11px]">{u.email}</span>
                              <span className={`px-2 py-0.5 rounded text-[10px] font-black uppercase ${
                                u.pass_pro_plan === 'paid'
                                  ? 'bg-[#ECFDF5] text-[#1E7A46]'
                                  : u.is_pass_pro
                                  ? 'bg-[#EEF5FC] text-[#1D6FB8]'
                                  : 'bg-[#EEF2F6] text-[#5B6570]'
                              }`}>
                                {u.pass_pro_plan || 'free'}
                              </span>
                            </div>
                            <div className="text-[11px] text-[#5B6570]">
                              Exam: {u.target_exam || 'RRB ALP'} • Ref: <b className="font-mono text-[#1D6FB8]">{u.referral_code || '-'}</b> ({u.referral_count || 0} invites) • Joined: {formatIstDateTime(u.created_at)}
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
                    <h3 className="text-sm font-bold text-[#102A43]">UPI / Payment Requests</h3>
                    <p className="text-[11px] text-[#5B6570]">
                      Verify 12-digit UTR in your bank/UPI app and click Approve to unlock Pass Pro for that user.
                    </p>
                  </div>

                  {loadingPayments ? (
                    <div className="py-10 text-center text-xs text-[#5B6570]">Loading payment requests...</div>
                  ) : payments.length === 0 ? (
                    <div className="py-10 text-center rounded-2xl bg-white border border-[#DFE3E8] text-xs text-[#5B6570]">
                      No payment requests yet.
                    </div>
                  ) : (
                    <div className="space-y-2.5">
                      {payments.map((p) => (
                        <div key={p.id} className="p-4 rounded-2xl bg-white border border-[#DFE3E8] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                          <div className="space-y-1">
                            <div className="flex items-center gap-2">
                              <span className="text-xs font-bold text-[#102A43]">{p.user_email}</span>
                              <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase ${
                                p.status === 'approved'
                                  ? 'bg-[#ECFDF5] text-[#1E7A46]'
                                  : p.status === 'rejected'
                                  ? 'bg-[#FFF1F2] text-[#BE123C]'
                                  : 'bg-[#FFF3EA] text-[#C24E0A]'
                              }`}>
                                {p.status}
                              </span>
                            </div>
                            <div className="text-xs text-[#3D4A57] font-mono">
                              UTR/Ref: <b className="text-[#C24E0A]">{p.utr_or_payment_id}</b> • ₹{p.amount}
                            </div>
                            {p.notes && (
                              <div className="text-[10px] text-[#1D6FB8] font-bold">
                                {p.notes}
                              </div>
                            )}
                            <div className="text-[10px] text-[#5B6570]">
                              {new Date(p.created_at).toLocaleString('en-IN')}
                            </div>
                          </div>

                          {p.status === 'pending' && (
                            <div className="flex items-center gap-2 shrink-0">
                              <button
                                disabled={actionLoadingId === p.id}
                                onClick={() => handleVerifyPayment(p.id, true)}
                                className="px-3.5 py-2 rounded-xl bg-[#1E7A46] hover:bg-[#166534] text-white rp-keep-white font-black text-xs cursor-pointer disabled:opacity-50"
                              >
                                Approve ✓
                              </button>
                              <button
                                disabled={actionLoadingId === p.id}
                                onClick={() => handleVerifyPayment(p.id, false)}
                                className="px-3 py-2 rounded-xl bg-[#FFF1F2] hover:bg-[#FFE4E6] text-[#BE123C] border border-[#F5B8C4] font-bold text-xs cursor-pointer disabled:opacity-50"
                              >
                                Reject
                              </button>
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  )}
                </>
              ) : (
                <div className="space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <h3 className="text-sm font-bold text-[#102A43]">Reported Question Error Queue</h3>
                      <p className="text-[11px] text-[#5B6570]">
                        Verify answer-key, Hindi translation and diagram errors reported by students.
                      </p>
                    </div>
                  </div>
                  <OptionTiles
                    label="Report Filter"
                    ariaLabel="Question report filter"
                    value={reportFilter}
                    onChange={setReportFilter}
                    options={[
                      { value: 'open', icon: Flag, tint: 'bg-[#FFF1F2] text-[#BE123C]', title: 'Open Reports', desc: 'Waiting for verification', badge: String(questionReports.filter((r) => r.status === 'open').length) },
                      { value: 'all', icon: ClipboardList, tint: 'bg-[#EEF5FC] text-[#1D6FB8]', title: 'All Reports', desc: 'Open and resolved reports', badge: String(questionReports.length) },
                    ]}
                  />

                  {loadingReports ? (
                    <div className="py-10 text-center text-xs text-[#5B6570]">Loading question reports...</div>
                  ) : questionReports.filter((r) => reportFilter === 'all' || r.status === 'open').length === 0 ? (
                    <div className="py-10 text-center rounded-2xl bg-white border border-[#DFE3E8] text-xs text-[#5B6570]">
                      There are no {reportFilter === 'open' ? 'open ' : ''}question error reports. Everything is clear.
                    </div>
                  ) : (
                    <div className="space-y-2.5">
                      {questionReports
                        .filter((r) => reportFilter === 'all' || r.status === 'open')
                        .map((r) => (
                          <div
                            key={r.id}
                            className="p-4 rounded-2xl bg-white border border-[#DFE3E8] space-y-2.5"
                          >
                            <div className="flex flex-wrap items-center justify-between gap-2">
                              <div className="flex flex-wrap items-center gap-2">
                                <span className="px-2 py-0.5 rounded-md bg-[#FFF3EA] border border-[#F0C9A8] text-[#C24E0A] text-[10px] font-bold">
                                  {r.issue_type}
                                </span>
                                <span
                                  className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase ${
                                    r.status === 'resolved'
                                      ? 'bg-[#ECFDF5] text-[#1E7A46]'
                                      : r.status === 'dismissed'
                                      ? 'bg-[#EEF2F6] text-[#5B6570]'
                                      : 'bg-[#FFF1F2] text-[#BE123C]'
                                  }`}
                                >
                                  {r.status}
                                </span>
                                {r.question_no != null && (
                                  <span className="text-[11px] font-mono text-[#1D6FB8]">Q.{r.question_no}</span>
                                )}
                              </div>
                              <span className="text-[10px] text-[#5B6570] font-mono">
                                UID: {r.question_uid}
                              </span>
                            </div>

                            {r.shift_title && (
                              <div className="text-xs font-bold text-[#102A43]">{r.shift_title}</div>
                            )}

                            {r.question_preview && (
                              <p className="text-[11px] text-[#3D4A57] bg-white p-2.5 rounded-xl border border-[#DFE3E8] line-clamp-2">
                                {r.question_preview}
                              </p>
                            )}

                            {r.issue_note && (
                              <div className="text-xs text-[#C24E0A]/90 bg-[#FFF3EA] px-3 py-2 rounded-xl border border-[#F0C9A8]">
                                <strong className="text-[#C24E0A]">Note: </strong>
                                {r.issue_note}
                              </div>
                            )}

                            <div className="flex flex-wrap items-center justify-between gap-2 pt-1 text-[10px] text-[#5B6570]">
                              <span>
                                By: <b className="text-[#3D4A57]">{r.reporter_email || 'Guest'}</b> •{' '}
                                {new Date(r.created_at).toLocaleString('en-IN')}
                              </span>

                              <div className="flex items-center gap-1.5">
                                {r.status === 'open' ? (
                                  <>
                                    <button
                                      type="button"
                                      disabled={actionLoadingId === r.id}
                                      onClick={() => handleUpdateReportStatus(r.id, 'resolved')}
                                      className="px-2.5 py-1 rounded-lg bg-[#1E7A46] hover:bg-[#166534] text-white rp-keep-white font-black cursor-pointer disabled:opacity-50"
                                    >
                                      Resolve ✓
                                    </button>
                                    <button
                                      type="button"
                                      disabled={actionLoadingId === r.id}
                                      onClick={() => handleUpdateReportStatus(r.id, 'dismissed')}
                                      className="px-2.5 py-1 rounded-lg bg-[#EEF2F6] hover:bg-[#DCE5EE] text-[#3D4A57] font-bold cursor-pointer disabled:opacity-50"
                                    >
                                      Dismiss
                                    </button>
                                  </>
                                ) : (
                                  <button
                                    type="button"
                                    disabled={actionLoadingId === r.id}
                                    onClick={() => handleUpdateReportStatus(r.id, 'open')}
                                    className="px-2.5 py-1 rounded-lg bg-[#EEF2F6] hover:bg-[#DCE5EE] text-[#C24E0A] font-bold cursor-pointer disabled:opacity-50"
                                  >
                                    Reopen
                                  </button>
                                )}
                                <button
                                  type="button"
                                  disabled={actionLoadingId === r.id}
                                  onClick={() => handleDeleteReport(r.id)}
                                  className="p-1 rounded-lg bg-[#FFF1F2] hover:bg-[#FFE4E6] text-[#BE123C] border border-[#F5B8C4] cursor-pointer disabled:opacity-50"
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
