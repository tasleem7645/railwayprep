import React, { useState, useEffect, useMemo } from 'react';
import {
  X, User, Crown, LogOut, Trophy, Clock, CheckCircle2, XCircle,
  ShieldCheck, RefreshCw, Sparkles, Calendar, AlertCircle,
  Copy, Check, Share2, Send, Gift, Users, Flame, Flag, Trash2,
  BarChart3, Target, Cloud, TrendingUp, Eye, Zap, Download, Printer,
  Bell, WifiOff, AlertTriangle, Wallet
} from 'lucide-react';
import { supabase, isUserAdmin } from '../lib/supabaseClient';
import { computeWalletCheckoutQuote, getEffectiveWalletBalance } from '../utils/studyWallet';
import { STREAK_BADGES, getStudyStreak } from '../utils/studyStreak';
import { RAILWAY_TESTS } from '../data/mockTestData';
import { analyzeWeakTopics, readTopicStats } from '../utils/topicPerformance';
import { loadPyqProgress } from '../utils/pyqProgress';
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
  onRefreshProfile
}) {
  const streakInfo = studyStreak || getStudyStreak();
  const isAdmin = isUserAdmin(user);
  const [activeTab, setActiveTab] = useState('profile'); // 'profile' | 'analytics' | 'history' | 'admin'
  const [attempts, setAttempts] = useState([]);
  const [loadingHistory, setLoadingHistory] = useState(false);
  const [syncingCloudNow, setSyncingCloudNow] = useState(false);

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
          await reg.showNotification('RailwayPrep examination and revision alerts enabled', {
            body:
              dueCount > 0
                ? `You will receive notices from all 21 RRBs. ${dueCount} saved mistake${dueCount === 1 ? ' is' : 's are'} due for revision today.`
                : 'You will receive official notices from all 21 RRBs, answer-key updates and daily quiz updates.',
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
            setAdminMsg(`Admin data notice: ${detail}`);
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
        setAdminMsg('The GSHEETS_WEBHOOK_URL secret is not set in Supabase yet. In the meantime, download the CSV export or ITR statement PDF below.');
      } else if (data?.ok) {
        const sr = data.sheet_response || {};
        setAdminMsg(`Google Sheet synchronised: ${sr.payments_synced ?? payments.length} payments and ${sr.users_synced ?? allProfiles.length} users updated.`);
      } else {
        setAdminMsg(`Google Sheet synchronisation error: ${data?.error || 'Please check the GSHEETS_WEBHOOK_URL secret.'}`);
      }
    } catch (err) {
      setAdminMsg(`Google Sheet synchronisation failed: ${err.message}`);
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
        setAdminMsg('Add TELEGRAM_ADMIN_BOT_TOKEN (the new private admin bot token) and TELEGRAM_ADMIN_CHAT_ID to Supabase Secrets, then try again.');
      } else if (data?.ok) {
        setAdminMsg(`Telegram admin bot @${data.bot_username || 'AdminBot'} webhook activated. Send /pending or /stats in Telegram.`);
      } else {
        setAdminMsg(`Bot webhook setup error: ${data?.error || data?.telegram_response?.description || 'Please check the configured secrets.'}`);
      }
    } catch (err) {
      setAdminMsg(`Bot webhook setup failed: ${err.message}`);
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
      setAdminMsg(approve ? 'Pass Pro approved and activated for one year.' : 'Payment marked as rejected.');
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
          ? 'Question report marked as resolved.'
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
      setAdminMsg('Report deleted from the queue.');
    } catch (err) {
      setAdminMsg(`Delete Error: ${err.message}`);
    } finally {
      setActionLoadingId(null);
    }
  };

  const displayName = profile?.full_name || user?.user_metadata?.full_name || user?.email?.split('@')[0] || 'Aspirant';

  return (
    <div className="fixed inset-0 z-50 bg-black/85 backdrop-blur-md flex items-center justify-center p-3 sm:p-4">
      <div className="max-w-3xl w-full max-h-[90vh] bg-[#090D1A] border border-slate-800 rounded-2xl p-5 sm:p-7 shadow-2xl relative flex flex-col overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between pb-4 border-b border-slate-800">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-teal-500 text-slate-950 font-extrabold flex items-center justify-center text-base uppercase">
              {displayName.charAt(0)}
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="font-display text-base sm:text-lg font-bold text-white">{displayName}</h2>
                {hasPassPro && (
                  <span className="px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-300 border border-amber-500/40 text-[10px] font-black flex items-center gap-1">
                    <Crown className="w-3 h-3 fill-amber-300" /> PASS PRO
                  </span>
                )}
                {isAdmin && (
                  <span className="px-2 py-0.5 rounded-full bg-teal-500/20 text-teal-300 border border-teal-500/40 text-[10px] font-black">
                    ADMIN
                  </span>
                )}
              </div>
              <p className="text-xs text-slate-400">{user?.email}</p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-2 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Navigation Tabs */}
        <div className="flex items-center gap-2 py-3 border-b border-slate-800/80 overflow-x-auto no-scrollbar shrink-0">
          <button
            onClick={() => setActiveTab('profile')}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 cursor-pointer whitespace-nowrap ${
              activeTab === 'profile' ? 'bg-teal-500 text-slate-950' : 'bg-slate-900 text-slate-400 hover:text-white border border-slate-800'
            }`}
          >
            <User className="w-3.5 h-3.5" />
            <span>My Account</span>
          </button>
          <button
            onClick={() => setActiveTab('analytics')}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 cursor-pointer whitespace-nowrap ${
              activeTab === 'analytics'
                ? 'bg-teal-500 text-slate-950 shadow-sm'
                : 'bg-slate-900 text-slate-300 border border-slate-800 hover:text-white'
            }`}
          >
            <BarChart3 className="w-3.5 h-3.5" />
            <span>Weak-Topic Analysis</span>
          </button>
          <button
            onClick={() => setActiveTab('history')}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 cursor-pointer whitespace-nowrap ${
              activeTab === 'history' ? 'bg-teal-500 text-slate-950' : 'bg-slate-900 text-slate-400 hover:text-white border border-slate-800'
            }`}
          >
            <Trophy className="w-3.5 h-3.5" />
            <span>Test History</span>
          </button>
          {isAdmin && (
            <button
              onClick={() => setActiveTab('admin')}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 cursor-pointer whitespace-nowrap ${
                activeTab === 'admin' ? 'bg-amber-500 text-slate-950' : 'bg-amber-500/10 text-amber-300 border border-amber-500/30 hover:bg-amber-500/20'
              }`}
            >
              <ShieldCheck className="w-3.5 h-3.5" />
              <span>Admin Queue</span>
              {questionReports.filter((r) => r.status === 'open').length > 0 && (
                <span className="px-1.5 py-0.5 rounded-full bg-rose-500 text-white rp-keep-white text-[10px] font-black leading-none">
                  {questionReports.filter((r) => r.status === 'open').length}
                </span>
              )}
            </button>
          )}
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto py-4 space-y-4 custom-scrollbar">
          {/* PROFILE TAB */}
          {activeTab === 'profile' && (
            <div className="space-y-4">
              <div className={`p-5 rounded-2xl border ${hasPassPro ? 'bg-gradient-to-r from-amber-950/40 via-slate-900 to-emerald-950/30 border-amber-500/40' : 'bg-slate-900/70 border-slate-800'}`}>
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div>
                    <div className="text-xs font-bold text-slate-400 uppercase tracking-wider">Membership Status</div>
                    <div className="text-lg font-black text-white mt-1 flex items-center gap-2">
                      {hasPassPro ? (
                        <>
                          <Crown className="w-5 h-5 text-amber-400 fill-amber-400" />
                          <span>
                            {profile?.pass_pro_plan === 'paid'
                              ? 'Ad-Free Pass Pro Active (1 Year)'
                              : 'Referral Pass Pro Active (90 Days)'}
                          </span>
                        </>
                      ) : (
                        <span>Free Plan (Shifts 1–3 Available)</span>
                      )}
                    </div>
                    {hasPassPro && profile?.pass_pro_expires_at && (
                      <div className="text-xs text-emerald-400 mt-1 flex items-center gap-1.5">
                        <Calendar className="w-3.5 h-3.5" />
                        <span>Valid until: {new Date(profile.pass_pro_expires_at).toLocaleDateString('en-IN')}</span>
                      </div>
                    )}
                  </div>

                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    {(profile?.pass_pro_plan === 'paid' || myLatestPayment) && (
                      <>
                        <button
                          type="button"
                          onClick={() => downloadPaymentReceiptPng({ payment: myLatestPayment, user, profile })}
                          className="px-3.5 py-2 rounded-xl bg-slate-950 hover:bg-slate-800 border border-amber-500/40 text-amber-300 font-bold text-xs inline-flex items-center gap-1.5 cursor-pointer"
                        >
                          <Download className="w-3.5 h-3.5" />
                          <span>Receipt PNG</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => printPaymentReceiptPdf({ payment: myLatestPayment, user, profile })}
                          className="px-3.5 py-2 rounded-xl bg-slate-950 hover:bg-slate-800 border border-teal-500/40 text-teal-300 font-bold text-xs inline-flex items-center gap-1.5 cursor-pointer"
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
                        className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-amber-500 to-yellow-500 text-slate-950 font-black text-xs shadow-lg cursor-pointer"
                      >
                        Upgrade to Pass Pro (₹49)
                      </button>
                    )}
                  </div>
                </div>
              </div>

              {showExpiryWarning && (
                <div className="p-4 rounded-2xl bg-gradient-to-r from-amber-500/15 via-rose-500/10 to-slate-900 border border-amber-500/40 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="flex items-start gap-2.5 text-xs">
                    <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                    <div>
                      <div className="font-black text-amber-300">
                        Your pass expires in {daysUntilExpiry === 0 ? 'less than 24 hours' : `${daysUntilExpiry} day${daysUntilExpiry > 1 ? 's' : ''}`}.
                      </div>
                      <p className="text-slate-300 mt-0.5">
                        Renew with <span className="font-mono font-bold text-emerald-300">RAIL10</span> for 10% off to maintain uninterrupted access and keep your Mistake Notebook.
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      onClose();
                      onOpenPassPro('paid', 'pass_pro_annual');
                    }}
                    className="px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-black text-xs shrink-0 cursor-pointer transition-all"
                  >
                    Renew with RAIL10
                  </button>
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
                <div className="p-4 rounded-2xl bg-slate-900/60 border border-slate-800">
                  <div className="flex items-center justify-between text-slate-400">
                    <span>Your Referral Code</span>
                    {!profile?.referral_code && onRefreshProfile && (
                      <button
                        onClick={onRefreshProfile}
                        title="Refresh Profile"
                        className="text-teal-400 hover:text-teal-300 cursor-pointer"
                      >
                        <RefreshCw className="w-3 h-3" />
                      </button>
                    )}
                  </div>
                  <div className="text-teal-300 font-mono font-black text-sm mt-1">
                    {profile?.referral_code || 'Synchronisation pending'}
                  </div>
                </div>
                <div className="p-4 rounded-2xl bg-slate-900/60 border border-slate-800">
                  <div className="text-slate-400">Verified Referrals</div>
                  <div className="text-amber-300 font-black text-sm mt-1">
                    {profile?.referral_count || 0} of 4 referrals (₹5 per verified referral)
                  </div>
                </div>
                <div className="p-4 rounded-2xl bg-slate-900/60 border border-slate-800">
                  <div className="text-slate-400">Study Wallet Balance</div>
                  <div className="font-black text-emerald-300 text-sm mt-1 flex items-center gap-1.5 tabular-nums">
                    <Wallet className="w-3.5 h-3.5" />
                    <span>₹{getEffectiveWalletBalance(profile, user)}</span>
                  </div>
                  <div className="text-[10px] text-slate-400 mt-0.5">
                    {hasPassPro
                      ? 'Pass Pro active'
                      : `Pay ₹${computeWalletCheckoutQuote({
                          planKey: 'pass_pro_annual',
                          basePrice: 49,
                          walletBalance: getEffectiveWalletBalance(profile, user),
                          useWallet: true,
                        }).finalPayable} for one-year Pass Pro`}
                  </div>
                </div>
              </div>

              {/* Study Streak & Aspirant Milestone Badges */}
              <div className="p-4 sm:p-5 rounded-2xl bg-slate-900/70 border border-amber-500/25 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <Flame className={`w-4 h-4 ${streakInfo.activeStreak > 0 ? 'text-amber-400 fill-amber-400' : 'text-slate-400'}`} />
                    <span className="text-xs font-black text-white uppercase tracking-wide">Daily Study Streak & Badges</span>
                  </div>
                  <div className="flex items-center gap-3 text-[11px] font-bold flex-wrap">
                    <span className="text-amber-300">Current streak: {streakInfo.activeStreak} days</span>
                    <span className="text-slate-400">Best: {streakInfo.bestStreak} days</span>
                    <span className="text-teal-300">Sessions: {streakInfo.totalSessions}</span>
                    {streakInfo.streakBonusActive ? (
                      <span className="px-2 py-0.5 rounded-full bg-emerald-500/20 border border-emerald-500/40 text-emerald-300 text-[10px] font-black">
                        48-hour streak bonus Pass Pro active
                      </span>
                    ) : (
                      <span className="text-[10px] text-amber-300/80 font-semibold">
                        (7-day streak earns 48 hours of free Pass Pro)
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
                            ? 'bg-amber-500/15 border-amber-500/40 text-white shadow-sm'
                            : 'bg-slate-950/60 border-slate-800/80 text-slate-500 opacity-65'
                        }`}
                      >
                        <div className="text-lg">{b.icon}</div>
                        <div className="text-[10px] font-black mt-0.5 truncate">{b.title}</div>
                        <div className="text-[9px] leading-tight mt-0.5">{earned ? 'Unlocked' : b.desc}</div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Offline Train Travel Mode + Official Exam Alert Push */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="p-4 rounded-2xl bg-slate-900/70 border border-cyan-500/25 flex flex-col justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2 text-xs font-black text-cyan-300">
                      <WifiOff className="w-4 h-4 shrink-0" />
                      <span>Offline Access for Travel</span>
                    </div>
                    <p className="text-[11px] text-slate-400 mt-1 leading-relaxed">
                      Save notes, the daily quiz and notices for offline use during travel or when network coverage is limited.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={handleCacheTravelPack}
                    disabled={travelPackStatus === 'caching'}
                    className={`w-full py-2 px-3 rounded-xl font-bold text-xs flex items-center justify-center gap-1.5 cursor-pointer transition-all border ${
                      travelPackStatus === 'ready'
                        ? 'bg-emerald-500/20 border-emerald-500/40 text-emerald-300'
                        : 'bg-cyan-500/15 hover:bg-cyan-500/25 border-cyan-500/35 text-cyan-200'
                    }`}
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>
                      {travelPackStatus === 'caching'
                        ? 'Saving offline content...'
                        : travelPackStatus === 'ready'
                        ? `Offline content ready (${travelPackCount} files)`
                        : travelPackStatus === 'unsupported'
                        ? 'Offline caching requires the secure (HTTPS) version of the site'
                        : 'Save Content for Offline Use'}
                    </span>
                  </button>
                </div>

                <div className="p-4 rounded-2xl bg-slate-900/70 border border-indigo-500/25 flex flex-col justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2 text-xs font-black text-indigo-300">
                      <Bell className="w-4 h-4 shrink-0" />
                      <span>RRB Exam &amp; Answer Key Alerts</span>
                    </div>
                    <p className="text-[11px] text-slate-400 mt-1 leading-relaxed">
                      Receive a browser notification when official notices, admit cards or answer keys are released by any of the 21 RRBs.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={handleEnableExamPush}
                    className={`w-full py-2 px-3 rounded-xl font-bold text-xs flex items-center justify-center gap-1.5 cursor-pointer transition-all border ${
                      pushPerm === 'granted'
                        ? 'bg-emerald-500/20 border-emerald-500/40 text-emerald-300'
                        : 'bg-indigo-500/15 hover:bg-indigo-500/25 border-indigo-500/35 text-indigo-200'
                    }`}
                  >
                    <Bell className="w-3.5 h-3.5" />
                    <span>
                      {pushPerm === 'granted'
                        ? 'Examination alerts enabled'
                        : pushPerm === 'denied'
                        ? 'Notifications blocked in browser settings'
                        : pushPerm === 'unsupported'
                        ? 'Notifications are not supported in this browser'
                        : 'Enable Examination Alerts'}
                    </span>
                  </button>
                </div>
              </div>

              {/* Direct Referral Link Generator & Share Section */}
              <div className="p-4 sm:p-5 rounded-2xl bg-gradient-to-br from-teal-950/40 via-slate-900 to-emerald-950/30 border border-teal-500/30 space-y-3">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="flex items-center gap-1.5 text-xs font-black text-teal-300 uppercase tracking-wide">
                      <Gift className="w-4 h-4 text-teal-400" />
                      <span>Referral Invite Link (4 Verified Referrals Earn 90 Days of Free Pass Pro)</span>
                    </div>
                    <p className="text-[11px] text-slate-400 mt-1">
                      Share this link with friends. A referral is counted automatically once they sign up and verify their account.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={fetchMyReferrals}
                    title="Refresh Referrals"
                    className="p-1.5 rounded-lg bg-slate-900 border border-slate-800 text-slate-400 hover:text-white cursor-pointer shrink-0"
                  >
                    <RefreshCw className={`w-3.5 h-3.5 ${loadingReferrals ? 'animate-spin' : ''}`} />
                  </button>
                </div>

                {profile?.referral_code ? (
                  <>
                    <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
                      <div className="flex-1 px-3 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-xs font-mono text-teal-300 truncate select-all">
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
                        className="px-4 py-2.5 rounded-xl bg-teal-500 hover:bg-teal-400 text-slate-950 font-black text-xs flex items-center justify-center gap-1.5 cursor-pointer shrink-0 transition-all"
                      >
                        {copiedLink ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                        <span>{copiedLink ? 'Link copied' : 'Copy Invite Link'}</span>
                      </button>
                    </div>

                    <div className="grid grid-cols-2 gap-2">
                      <a
                        href={`https://wa.me/?text=${encodeURIComponent(`Join RailwayPrep using my invite link to practise 1,075+ mock tests for Railway ALP, NTPC and Group D in a CBT-style interface free of charge:
${window.location.origin}/?ref=${profile.referral_code}`)}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        onClick={() => trackEvent('referral_share', { channel: 'whatsapp' })}
                        className="py-2.5 rounded-xl bg-emerald-600/20 hover:bg-emerald-600/30 text-emerald-300 border border-emerald-500/40 font-bold text-xs flex items-center justify-center gap-1.5 transition-all"
                      >
                        <Share2 className="w-3.5 h-3.5" />
                        <span>Share on WhatsApp</span>
                      </a>
                      <a
                        href={`https://t.me/share/url?url=${encodeURIComponent(`${window.location.origin}/?ref=${profile.referral_code}`)}&text=${encodeURIComponent('Practise 1,075+ CBT mock tests for Railway ALP, NTPC and Group D free of charge on RailwayPrep.')}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        onClick={() => trackEvent('referral_share', { channel: 'telegram' })}
                        className="py-2.5 rounded-xl bg-sky-600/20 hover:bg-sky-600/30 text-sky-300 border border-sky-500/40 font-bold text-xs flex items-center justify-center gap-1.5 transition-all"
                      >
                        <Send className="w-3.5 h-3.5" />
                        <span>Share on Telegram</span>
                      </a>
                    </div>

                    {referralsList.length > 0 && (
                      <div className="pt-2 border-t border-slate-800/80 space-y-1.5">
                        <div className="text-[11px] font-bold text-slate-300 flex items-center gap-1.5">
                          <Users className="w-3.5 h-3.5 text-teal-400" />
                          <span>Referrals Through Your Link ({referralsList.length})</span>
                        </div>
                        <div className="max-h-28 overflow-y-auto space-y-1.5 pr-1">
                          {referralsList.map((r) => (
                            <div
                              key={r.id}
                              className="flex items-center justify-between px-3 py-1.5 rounded-lg bg-slate-950/70 border border-slate-800 text-[11px]"
                            >
                              <span className="text-slate-300 font-mono">{maskEmail(r.referred_email)}</span>
                              <span
                                className={`px-2 py-0.5 rounded font-bold text-[10px] uppercase ${
                                  r.status === 'verified'
                                    ? 'bg-emerald-500/20 text-emerald-300'
                                    : 'bg-amber-500/20 text-amber-300'
                                }`}
                              >
                                {r.status === 'verified' ? 'Verified' : 'Verification pending'}
                              </span>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </>
                ) : (
                  <div className="text-xs text-slate-400">
                    Your referral link is being generated. Please use the refresh icon above to reload it.
                  </div>
                )}
              </div>

              {/* Cloud Synchronisation Across Devices Card */}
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
                  <div className="p-4 rounded-2xl bg-slate-900/70 border border-sky-500/30 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <Cloud className="w-4 h-4 text-sky-400" />
                        <span className="text-xs font-black text-white uppercase tracking-wide">
                          Cloud Synchronisation Across Devices
                        </span>
                        <span
                          className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                            syncStatus === 'syncing'
                              ? 'bg-amber-500/20 text-amber-300'
                              : syncStatus === 'error'
                              ? 'bg-rose-500/20 text-rose-300'
                              : 'bg-emerald-500/20 text-emerald-300'
                          }`}
                        >
                          {syncStatus === 'syncing'
                            ? 'Syncing...'
                            : syncStatus === 'error'
                            ? 'Offline or pending'
                            : syncedTimeText
                            ? `Synchronised at ${syncedTimeText}`
                            : 'Cloud Ready'}
                        </span>
                      </div>
                      <p className="text-[11px] text-slate-400">
                        Mistakes ({realMistakesCount}), PYQs ({pyqSolvedCount} completed, {pyqSavedCount} saved), topics ({topicsCount}) and your {streakInfo.activeStreak}-day streak synchronise automatically when you log in on any phone or computer.
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={handleManualCloudSync}
                      disabled={syncingCloudNow}
                      className="px-3.5 py-2 rounded-xl bg-sky-500/15 hover:bg-sky-500/25 text-sky-300 border border-sky-500/35 text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer shrink-0 disabled:opacity-60"
                    >
                      <RefreshCw className={`w-3.5 h-3.5 ${syncingCloudNow ? 'animate-spin' : ''}`} />
                      <span>{syncingCloudNow ? 'Synchronising...' : 'Synchronise Now'}</span>
                    </button>
                  </div>
                );
              })()}

              {/* Telegram AI Bot Account Sync Card */}
              <div className="p-4 rounded-2xl bg-slate-900/70 border border-indigo-500/30 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <Send className="w-4 h-4 text-sky-400" />
                    <span className="text-xs font-black text-white uppercase tracking-wide">
                      Telegram AI Bot (@RailwayPrepOfficialBot)
                    </span>
                    {tgLink && (
                      <span className="px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 text-[10px] font-bold">
                        Linked: {tgLink.tg_username ? `@${tgLink.tg_username}` : `ID ${tgLink.tg_user_id}`}
                      </span>
                    )}
                  </div>
                  <p className="text-[11px] text-slate-400">
                    After linking, your website Pass Pro or Premium Pack AI allowance (15–50 responses per day) will also be available in the Telegram bot, and questions asked there can be saved to your Mistake Notebook.
                  </p>
                  {tgLinkCode && !tgLink && (
                    <div className="pt-1 flex flex-wrap items-center gap-2">
                      <a
                        href={`https://t.me/RailwayPrepOfficialBot?start=link_${tgLinkCode}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="px-3 py-1.5 rounded-xl bg-sky-500 hover:bg-sky-400 text-slate-950 font-black text-xs inline-flex items-center gap-1.5"
                      >
                        <Send className="w-3.5 h-3.5" />
                        <span>Open Telegram and Select Start (valid for 15 minutes)</span>
                      </a>
                      <span className="text-[10px] font-mono text-slate-400">Code: {tgLinkCode}</span>
                    </div>
                  )}
                </div>

                {tgLink ? (
                  <button
                    type="button"
                    disabled={tgLinking}
                    onClick={handleUnlinkTelegram}
                    className="px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-rose-950/70 border border-slate-700 text-slate-300 hover:text-rose-300 text-xs font-bold shrink-0 cursor-pointer"
                  >
                    Unlink Telegram Bot
                  </button>
                ) : (
                  <button
                    type="button"
                    disabled={tgLinking}
                    onClick={handleGenerateTelegramLink}
                    className="px-3.5 py-2 rounded-xl bg-indigo-500/20 hover:bg-indigo-500/30 border border-indigo-400/40 text-indigo-200 text-xs font-black shrink-0 cursor-pointer disabled:opacity-60"
                  >
                    {tgLinking ? 'Generating link...' : tgLinkCode ? 'Generate a New Link' : 'Connect Telegram Bot'}
                  </button>
                )}
              </div>

              <div className="pt-3 border-t border-slate-800 flex justify-end">
                <button
                  onClick={onLogout}
                  className="px-4 py-2 rounded-xl bg-rose-950/60 hover:bg-rose-900/60 text-rose-300 border border-rose-500/30 text-xs font-bold flex items-center gap-2 cursor-pointer"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  <span>Log Out</span>
                </button>
              </div>
            </div>
          )}

          {/* ANALYTICS & WEAK TOPIC RADAR TAB */}
          {activeTab === 'analytics' && (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h3 className="text-sm font-black text-white flex items-center gap-2">
                    <Target className="w-4 h-4 text-teal-400" />
                    <span>Weak-Topic Analysis and Performance</span>
                  </h3>
                  <p className="text-[11px] text-slate-400 mt-0.5">
                    Weak topics identified automatically from mock tests, the PYQ Explorer and your Mistake Notebook
                  </p>
                </div>
                <button
                  type="button"
                  onClick={fetchTestHistory}
                  className="px-3 py-1.5 rounded-lg bg-slate-900 border border-slate-800 text-[11px] font-bold text-slate-300 hover:text-white flex items-center gap-1.5 cursor-pointer"
                >
                  <RefreshCw className={`w-3 h-3 ${loadingHistory ? 'animate-spin' : ''}`} />
                  <span>Refresh Analysis</span>
                </button>
              </div>

              {/* Top KPI Summary Cards */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                <div className="p-3.5 rounded-2xl bg-slate-900/70 border border-slate-800">
                  <div className="text-[11px] text-slate-400 font-semibold">Mock Tests Attempted</div>
                  <div className="text-lg font-black text-white mt-0.5">{analyticsReport.summary.totalMocks}</div>
                </div>
                <div className="p-3.5 rounded-2xl bg-slate-900/70 border border-slate-800">
                  <div className="text-[11px] text-slate-400 font-semibold">Average Accuracy</div>
                  <div className="text-lg font-black text-teal-300 mt-0.5">{analyticsReport.summary.avgAccuracy}%</div>
                </div>
                <div className="p-3.5 rounded-2xl bg-slate-900/70 border border-slate-800">
                  <div className="text-[11px] text-slate-400 font-semibold">Best Mock Score</div>
                  <div className="text-lg font-black text-amber-300 mt-0.5">{analyticsReport.summary.bestScoreText}</div>
                </div>
                <div className="p-3.5 rounded-2xl bg-slate-900/70 border border-slate-800">
                  <div className="text-[11px] text-slate-400 font-semibold">PYQs / Mistakes</div>
                  <div className="text-lg font-black text-sky-300 mt-0.5">
                    {analyticsReport.summary.pyqsPracticed}{' '}
                    <span className="text-xs font-bold text-rose-300">/ {analyticsReport.summary.activeMistakesCount} ✗</span>
                  </div>
                </div>
              </div>

              <AiInlineActionCard
                title="Today's 25-Minute Study Plan (AI)"
                subtitle="A daily target based on your weak topics, Mistake Notebook and study streak."
                buttonLabel="Generate Today's 25-Minute Plan"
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
                <div className="p-4 rounded-2xl bg-slate-900/70 border border-slate-800 space-y-3">
                  <div className="flex items-center justify-between">
                    <div className="text-xs font-black text-white flex items-center gap-1.5">
                      <TrendingUp className="w-4 h-4 text-emerald-400" />
                      <span>Recent Mock-Test Accuracy</span>
                    </div>
                    <span className="text-[10px] text-slate-400">Last {analyticsReport.recentTrend.length} attempts</span>
                  </div>
                  <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-2.5 items-end pt-1">
                    {analyticsReport.recentTrend.map((t) => {
                      const barColor =
                        t.accuracy >= 75 ? 'bg-emerald-500' : t.accuracy >= 50 ? 'bg-amber-500' : 'bg-rose-500';
                      return (
                        <div key={t.id} className="p-2.5 rounded-xl bg-slate-950/70 border border-slate-800/80 space-y-1.5">
                          <div className="flex items-center justify-between text-[11px] font-black">
                            <span className="text-white">{t.accuracy}%</span>
                            <span className="text-[10px] text-slate-400 font-semibold">{t.score}/{t.totalMarks}</span>
                          </div>
                          <div className="h-2 w-full rounded-full bg-slate-800 overflow-hidden">
                            <div
                              className={`h-full rounded-full ${barColor}`}
                              style={{ width: `${Math.max(8, Math.min(100, t.accuracy))}%` }}
                            />
                          </div>
                          <div className="text-[10px] text-slate-400 truncate" title={t.label}>{t.label}</div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Subject-wise Performance */}
              {analyticsReport.subjectStats.length > 0 && (
                <div className="p-4 rounded-2xl bg-slate-900/70 border border-slate-800 space-y-3">
                  <div className="text-xs font-black text-white">Subject-wise Performance</div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {analyticsReport.subjectStats.map((s) => {
                      const badgeCls =
                        s.status === 'strong'
                          ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30'
                          : s.status === 'average'
                          ? 'bg-amber-500/20 text-amber-300 border-amber-500/30'
                          : 'bg-rose-500/20 text-rose-300 border-rose-500/30';
                      const barCls =
                        s.status === 'strong'
                          ? 'bg-emerald-500'
                          : s.status === 'average'
                          ? 'bg-amber-500'
                          : 'bg-rose-500';
                      return (
                        <div key={s.subject} className="p-3 rounded-xl bg-slate-950/70 border border-slate-800/80 space-y-2">
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-xs font-bold text-white truncate">{s.subject}</span>
                            <span className={`px-2 py-0.5 rounded-full text-[10px] font-black border uppercase ${badgeCls}`}>
                              {s.total > 0 ? `${s.accuracy}% (${s.status})` : `${s.mistakeBacklog} saved mistakes`}
                            </span>
                          </div>
                          <div className="h-2 w-full rounded-full bg-slate-800 overflow-hidden">
                            <div
                              className={`h-full rounded-full ${barCls}`}
                              style={{ width: `${s.total > 0 ? Math.max(8, s.accuracy) : 15}%` }}
                            />
                          </div>
                          <div className="flex items-center justify-between text-[10px] text-slate-400">
                            <span>✓ {s.correct} correct • ✗ {s.wrong} incorrect</span>
                            {s.mistakeBacklog > 0 && (
                              <span className="text-rose-300 font-semibold">{s.mistakeBacklog} in Mistake Notebook</span>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Selection Readiness & 3-Gear Exam-Ready AI Mock Builder */}
              <div className="p-4 rounded-2xl bg-gradient-to-br from-indigo-950/65 via-slate-900 to-teal-950/45 border border-indigo-400/40 space-y-3.5">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-slate-800/80">
                  <div className="space-y-1">
                    <div className="text-xs sm:text-sm font-black text-white flex items-center gap-2">
                      <Sparkles className="w-4 h-4 text-amber-300" />
                      <span>Examination Readiness and 2026/27 Pattern Practice</span>
                    </div>
                    <p className="text-[11px] text-slate-300 leading-relaxed">{readinessReport.diagnosis}</p>
                  </div>
                  <div className="px-3 py-2 rounded-xl bg-slate-950/90 border border-teal-500/40 text-center shrink-0">
                    <div className="text-[10px] font-bold text-slate-400 uppercase">Exam Readiness</div>
                    <div className="text-lg font-black text-teal-300">{readinessReport.readinessPct}%</div>
                    <div className="text-[9px] font-bold text-amber-300">{readinessReport.gearLabel}</div>
                  </div>
                </div>

                {onLaunchAdaptiveMock && (
                  <div className="space-y-3">
                    <div className="space-y-1.5">
                      <div className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                        1. Target Examination
                      </div>
                      <div className="flex flex-wrap gap-1.5">
                        {EXAM_TRACK_OPTIONS.map((ex) => (
                          <button
                            key={ex.id}
                            type="button"
                            onClick={() => handleSelectTargetExam(ex.id)}
                            className={`px-2.5 py-1 rounded-lg text-[11px] font-bold border cursor-pointer transition-colors ${
                              adaptiveExam === ex.id
                                ? 'bg-teal-500 text-slate-950 border-teal-300'
                                : 'bg-slate-950/80 hover:bg-slate-800 text-slate-300 border-slate-700'
                            }`}
                          >
                            {ex.label}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div className="space-y-1.5">
                      <div className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                        2. Difficulty and Question Mix (PYQs and New-Pattern Questions)
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                        {GEAR_LEVEL_OPTIONS.map((g) => {
                          const active = adaptiveGear === g.id;
                          const isRec = readinessReport.recommendedGear === g.id;
                          return (
                            <button
                              key={g.id}
                              type="button"
                              onClick={() => {
                                gearTouchedRef.current = true;
                                setAdaptiveGear(g.id);
                              }}
                              className={`p-2.5 rounded-xl border text-left cursor-pointer transition-all ${
                                active
                                  ? 'bg-indigo-500/25 border-indigo-400 text-white shadow'
                                  : 'bg-slate-950/75 hover:bg-slate-900 border-slate-800 text-slate-300'
                              }`}
                            >
                              <div className="flex items-center justify-between gap-1 text-[11px] font-black">
                                <span>{g.shortLabel}</span>
                                {isRec && (
                                  <span className="px-1.5 py-0.5 rounded bg-emerald-500/20 text-emerald-300 text-[9px]">
                                    Recommended
                                  </span>
                                )}
                              </div>
                              <div className="text-[10px] text-slate-400 mt-0.5">{g.desc}</div>
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                      <span className="text-[11px] text-slate-400">
                        {adaptiveGear === 'topper'
                          ? 'New 2026/27 multi-concept questions at a higher difficulty level'
                          : adaptiveGear === 'hybrid'
                          ? '60% weak-topic and speed-focused PYQs, 40% new-pattern questions'
                          : 'PYQs focused on weak topics and time-consuming questions for your target examination'}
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
                          className="px-4 py-2 rounded-xl bg-gradient-to-r from-indigo-500 to-teal-400 text-slate-950 font-black text-xs inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-60 shadow"
                        >
                          {launchingAdaptive ? <RefreshCw className="w-3.5 h-3.5 animate-spin" /> : <Zap className="w-3.5 h-3.5 fill-slate-950" />}
                          <span>{launchingAdaptive ? 'Preparing test...' : 'Start 30-Question Test'}</span>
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
                          className="px-3 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-600 text-slate-200 font-bold text-xs cursor-pointer disabled:opacity-60"
                        >
                          50-Question Test
                        </button>
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {/* Actionable Weak Topics Radar */}
              {analyticsReport.weakTopics.length > 0 ? (
                <div className="p-4 rounded-2xl bg-gradient-to-br from-rose-950/30 via-slate-900 to-slate-900 border border-rose-500/30 space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <AlertCircle className="w-4 h-4 text-rose-400" />
                      <span className="text-xs font-black text-white uppercase tracking-wide">
                        Priority Weak Topics ({analyticsReport.weakTopics.length})
                      </span>
                    </div>
                  </div>
                  <div className="space-y-2">
                    {analyticsReport.weakTopics.map((w) => (
                      <div
                        key={`${w.subject}-${w.topic}`}
                        className="p-3 rounded-xl bg-slate-950/75 border border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                      >
                        <div className="min-w-0 space-y-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="px-2 py-0.5 rounded bg-rose-500/20 text-rose-300 text-[10px] font-bold">
                              {w.subject}
                            </span>
                            <span className="text-xs font-bold text-white truncate">{w.topic}</span>
                          </div>
                          <div className="text-[11px] text-slate-400">
                            Accuracy: <b className="text-rose-300">{w.accuracy}%</b>
                            {w.total > 0 && ` (${w.correct}/${w.total} correct)`}
                            {w.mistakeCount > 0 && ` • ${w.mistakeCount} saved mistakes`}
                          </div>
                        </div>
                        <div className="flex flex-wrap items-center gap-2 shrink-0">
                          {onLaunchWeakMiniMock && (
                            <button
                              type="button"
                              onClick={() => onLaunchWeakMiniMock(w)}
                              disabled={Boolean(launchingWeakTopicKey)}
                              className="px-3.5 py-2 rounded-xl bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-400 hover:to-orange-400 text-slate-950 text-[11px] font-black flex items-center justify-center gap-1.5 cursor-pointer shadow-md disabled:opacity-60"
                            >
                              {launchingWeakTopicKey === `${w.subject}::${w.topic}` ? (
                                <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                              ) : (
                                <Zap className="w-3.5 h-3.5 fill-slate-950" />
                              )}
                              <span>
                                {launchingWeakTopicKey === `${w.subject}::${w.topic}`
                                  ? 'Preparing 15 questions...'
                                  : '15-Question Practice Test'}
                              </span>
                            </button>
                          )}
                          {onLaunchWeakTopicDrill && (
                            <button
                              type="button"
                              onClick={() => onLaunchWeakTopicDrill(w)}
                              className="px-3 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-teal-300 border border-teal-500/35 text-[11px] font-bold flex items-center justify-center gap-1.5 cursor-pointer"
                            >
                              <Eye className="w-3.5 h-3.5" />
                              <span>Review Mistakes and PYQs</span>
                            </button>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              ) : (
                <div className="p-6 rounded-2xl bg-slate-900/50 border border-slate-800 text-center space-y-2">
                  <Target className="w-7 h-7 text-teal-400 mx-auto opacity-80" />
                  <div className="text-xs font-bold text-white">Weak-Topic Analysis Is Being Prepared</div>
                  <p className="text-[11px] text-slate-400 max-w-md mx-auto">
                    After you complete one mock test or 5–10 PYQs, your weaker chapters and subject-wise accuracy will appear here automatically.
                  </p>
                </div>
              )}

              {/* Strong Topics Badges */}
              {analyticsReport.strongTopics.length > 0 && (
                <div className="p-4 rounded-2xl bg-slate-900/70 border border-emerald-500/25 space-y-2.5">
                  <div className="text-xs font-black text-emerald-300 flex items-center gap-1.5">
                    <CheckCircle2 className="w-4 h-4" />
                    <span>Strong Topics (75% or Higher Accuracy)</span>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {analyticsReport.strongTopics.map((st) => (
                      <div
                        key={`${st.subject}-${st.topic}`}
                        className="px-3 py-1.5 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-[11px] text-emerald-200 font-bold"
                      >
                        {st.topic} <span className="text-emerald-400 ml-1">({st.accuracy}%)</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* HISTORY TAB */}
          {activeTab === 'history' && (
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-bold text-white">Completed Mock Tests ({attempts.length})</h3>
                <button
                  onClick={fetchTestHistory}
                  className="p-1.5 rounded-lg bg-slate-900 border border-slate-800 text-slate-400 hover:text-white cursor-pointer"
                >
                  <RefreshCw className={`w-3.5 h-3.5 ${loadingHistory ? 'animate-spin' : ''}`} />
                </button>
              </div>

              {loadingHistory ? (
                <div className="py-10 text-center text-xs text-slate-400">Loading your test history...</div>
              ) : attempts.length === 0 ? (
                <div className="py-10 text-center rounded-2xl bg-slate-900/40 border border-slate-800 text-xs text-slate-400">
                  You have not submitted a mock test yet. Complete your first mock test to see it here.
                </div>
              ) : (
                <div className="space-y-2.5">
                  {attempts.map((a) => {
                    const isOfficialOrMega =
                      OFFICIAL_TEST_IDS.has(a.test_id) ||
                      String(a.test_id || '').startsWith('live_mega_');
                    const canReopen = Boolean(onReopenAttempt && isOfficialOrMega && a.answers_json);
                    const isOpeningThis = reopeningAttemptId === a.id;
                    return (
                      <div key={a.id} className="p-4 rounded-2xl bg-slate-900/70 border border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                        <div className="min-w-0">
                          <div className="text-xs font-bold text-white truncate">{a.test_title}</div>
                          <div className="text-[11px] text-slate-400 mt-0.5">
                            {new Date(a.created_at).toLocaleString('en-IN')} • Accuracy: <b className="text-teal-300">{a.accuracy}%</b>
                          </div>
                        </div>
                        <div className="flex flex-wrap items-center gap-2.5 text-xs shrink-0">
                          <div className="px-3 py-1 rounded-lg bg-emerald-500/15 text-emerald-300 font-bold border border-emerald-500/30">
                            Score: {a.score} / {a.total_marks}
                          </div>
                          <div className="text-[11px] text-slate-400">
                            ✓{a.correct_count} • ✗{a.wrong_count}
                          </div>
                          {canReopen && (
                            <button
                              type="button"
                              onClick={() => onReopenAttempt(a)}
                              disabled={Boolean(reopeningAttemptId)}
                              className="px-3 py-1.5 rounded-xl bg-teal-500/15 hover:bg-teal-500/25 text-teal-300 border border-teal-500/35 text-[11px] font-bold flex items-center gap-1.5 cursor-pointer disabled:opacity-60 transition-colors"
                            >
                              {isOpeningThis ? (
                                <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                              ) : (
                                <Eye className="w-3.5 h-3.5" />
                              )}
                              <span>{isOpeningThis ? 'Loading...' : 'View Solutions and Rank'}</span>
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
          {activeTab === 'admin' && isAdmin && (
            <div className="space-y-4">
              {/* Admin Sub-Tabs: Payment Approvals vs Users CRM vs Question Error Queue */}
              <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-slate-800/80">
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setAdminSubTab('payments')}
                    className={`px-3 py-1.5 rounded-xl text-xs font-bold cursor-pointer transition-colors ${
                      adminSubTab === 'payments'
                        ? 'bg-amber-500 text-slate-950'
                        : 'bg-slate-900 border border-slate-800 text-slate-300 hover:text-white'
                    }`}
                  >
                    UPI Approvals ({payments.filter((p) => p.status === 'pending').length})
                  </button>
                  <button
                    type="button"
                    onClick={() => setAdminSubTab('users')}
                    className={`px-3 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 cursor-pointer transition-colors ${
                      adminSubTab === 'users'
                        ? 'bg-teal-500 text-slate-950'
                        : 'bg-slate-900 border border-slate-800 text-slate-300 hover:text-white'
                    }`}
                  >
                    <Users className="w-3.5 h-3.5" />
                    <span>Registered Users ({allProfiles.length})</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setAdminSubTab('reports')}
                    className={`px-3 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 cursor-pointer transition-colors ${
                      adminSubTab === 'reports'
                        ? 'bg-rose-500 text-white rp-keep-white'
                        : 'bg-slate-900 border border-slate-800 text-slate-300 hover:text-white'
                    }`}
                  >
                    <Flag className="w-3.5 h-3.5" />
                    <span>
                      Question Reports ({questionReports.filter((r) => r.status === 'open').length} open)
                    </span>
                  </button>
                </div>
                <button
                  type="button"
                  onClick={() => (adminSubTab === 'reports' ? fetchAdminReports() : fetchAdminPayments())}
                  className="p-2 rounded-lg bg-slate-900 border border-slate-800 text-slate-300 hover:text-white cursor-pointer"
                >
                  <RefreshCw
                    className={`w-4 h-4 ${
                      adminSubTab === 'reports'
                        ? loadingReports
                          ? 'animate-spin'
                          : ''
                        : loadingPayments
                        ? 'animate-spin'
                        : ''
                    }`}
                  />
                </button>
              </div>

              {/* Income Proof Ledger & Google Sheets Sync Controls */}
              {(adminSubTab === 'payments' || adminSubTab === 'users') && (
                <div className="p-3.5 rounded-2xl bg-slate-900/80 border border-emerald-500/30 space-y-3">
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs">
                    <div className="p-2.5 rounded-xl bg-slate-950 border border-slate-800">
                      <div className="text-[10px] text-slate-400">Settled Income</div>
                      <div className="font-black text-emerald-400 text-sm">
                        ₹{payments.filter((p) => p.status === 'approved').reduce((s, p) => s + Number(p.amount || 0), 0)}
                      </div>
                    </div>
                    <div className="p-2.5 rounded-xl bg-slate-950 border border-slate-800">
                      <div className="text-[10px] text-slate-400">Approved Transactions</div>
                      <div className="font-black text-white text-sm">
                        {payments.filter((p) => p.status === 'approved').length}
                      </div>
                    </div>
                    <div className="p-2.5 rounded-xl bg-slate-950 border border-slate-800">
                      <div className="text-[10px] text-slate-400">Registered Users</div>
                      <div className="font-black text-teal-300 text-sm">{allProfiles.length}</div>
                    </div>
                    <div className="p-2.5 rounded-xl bg-slate-950 border border-slate-800">
                      <div className="text-[10px] text-slate-400">Paid Pass Pro Users</div>
                      <div className="font-black text-amber-300 text-sm">
                        {allProfiles.filter((u) => u.pass_pro_plan === 'paid').length}
                      </div>
                    </div>
                  </div>
                  <div className="flex flex-wrap items-center gap-2 text-[11px]">
                    <button
                      type="button"
                      disabled={syncingSheets}
                      onClick={handleSyncToGoogleSheets}
                      className="px-3 py-1.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-black inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-60"
                    >
                      <RefreshCw className={`w-3.5 h-3.5 ${syncingSheets ? 'animate-spin' : ''}`} />
                      <span>{syncingSheets ? 'Synchronising...' : 'Synchronise with Google Sheet'}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => exportIncomeProofCsv(payments, allProfiles)}
                      className="px-3 py-1.5 rounded-xl bg-slate-950 hover:bg-slate-800 border border-amber-500/40 text-amber-300 font-bold inline-flex items-center gap-1.5 cursor-pointer"
                    >
                      <Download className="w-3.5 h-3.5" />
                      <span>Income Proof CSV</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => exportUsersCrmCsv(allProfiles)}
                      className="px-3 py-1.5 rounded-xl bg-slate-950 hover:bg-slate-800 border border-teal-500/40 text-teal-300 font-bold inline-flex items-center gap-1.5 cursor-pointer"
                    >
                      <Download className="w-3.5 h-3.5" />
                      <span>Registered Users CSV</span>
                    </button>
                    <button
                      type="button"
                      disabled={connectingBot}
                      onClick={handleActivateTelegramBot}
                      className="px-3 py-1.5 rounded-xl bg-sky-500/20 hover:bg-sky-500/30 border border-sky-400/50 text-sky-300 font-black inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-60"
                    >
                      <Send className="w-3.5 h-3.5" />
                      <span>{connectingBot ? 'Activating bot...' : 'Activate Telegram Bot'}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => printIncomeProofStatementPdf({ payments, profiles: allProfiles })}
                      className="px-3 py-1.5 rounded-xl bg-slate-950 hover:bg-slate-800 border border-slate-700 text-slate-200 font-bold inline-flex items-center gap-1.5 cursor-pointer"
                    >
                      <Printer className="w-3.5 h-3.5" />
                      <span>ITR / Bank Proof PDF</span>
                    </button>
                  </div>
                </div>
              )}

              {adminMsg && (
                <div className="p-3 rounded-xl bg-teal-950/60 border border-teal-500/40 text-teal-300 text-xs font-bold">
                  {adminMsg}
                </div>
              )}

              {adminSubTab === 'users' ? (
                <div className="space-y-2.5">
                  <div>
                    <h3 className="text-sm font-bold text-white">Registered Aspirants ({allProfiles.length})</h3>
                    <p className="text-[11px] text-slate-400">
                      View each registered student’s email address, target examination, plan and referral summary here, or synchronise the data with Google Sheets.
                    </p>
                  </div>
                  {loadingPayments ? (
                    <div className="py-10 text-center text-xs text-slate-400">Loading registered users...</div>
                  ) : allProfiles.length === 0 ? (
                    <div className="py-10 text-center rounded-2xl bg-slate-900/40 border border-slate-800 text-xs text-slate-400">
                      No user records found.
                    </div>
                  ) : (
                    <div className="space-y-2">
                      {allProfiles.map((u) => (
                        <div key={u.id} className="p-3.5 rounded-2xl bg-slate-900/70 border border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
                          <div className="space-y-0.5">
                            <div className="flex flex-wrap items-center gap-2">
                              <span className="font-bold text-white">{u.full_name || 'Aspirant'}</span>
                              <span className="text-slate-400 font-mono text-[11px]">{u.email}</span>
                              <span className={`px-2 py-0.5 rounded text-[10px] font-black uppercase ${
                                u.pass_pro_plan === 'paid'
                                  ? 'bg-emerald-500/20 text-emerald-300'
                                  : u.is_pass_pro
                                  ? 'bg-teal-500/20 text-teal-300'
                                  : 'bg-slate-800 text-slate-400'
                              }`}>
                                {u.pass_pro_plan || 'free'}
                              </span>
                            </div>
                            <div className="text-[11px] text-slate-400">
                              Examination: {u.target_exam || 'RRB ALP'} • Referral code: <b className="font-mono text-teal-300">{u.referral_code || '-'}</b> ({u.referral_count || 0} referrals) • Joined: {formatIstDateTime(u.created_at)}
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
                    <h3 className="text-sm font-bold text-white">UPI / Payment Requests</h3>
                    <p className="text-[11px] text-slate-400">
                      Verify the 12-digit UTR in your bank or UPI app, then select Approve to activate Pass Pro for that user.
                    </p>
                  </div>

                  {loadingPayments ? (
                    <div className="py-10 text-center text-xs text-slate-400">Loading payment requests...</div>
                  ) : payments.length === 0 ? (
                    <div className="py-10 text-center rounded-2xl bg-slate-900/40 border border-slate-800 text-xs text-slate-400">
                      No payment requests yet.
                    </div>
                  ) : (
                    <div className="space-y-2.5">
                      {payments.map((p) => (
                        <div key={p.id} className="p-4 rounded-2xl bg-slate-900/70 border border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                          <div className="space-y-1">
                            <div className="flex items-center gap-2">
                              <span className="text-xs font-bold text-white">{p.user_email}</span>
                              <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase ${
                                p.status === 'approved'
                                  ? 'bg-emerald-500/20 text-emerald-300'
                                  : p.status === 'rejected'
                                  ? 'bg-rose-500/20 text-rose-300'
                                  : 'bg-amber-500/20 text-amber-300'
                              }`}>
                                {p.status}
                              </span>
                            </div>
                            <div className="text-xs text-slate-300 font-mono">
                              UTR/Ref: <b className="text-amber-300">{p.utr_or_payment_id}</b> • ₹{p.amount}
                            </div>
                            {p.notes && (
                              <div className="text-[10px] text-teal-300 font-bold">
                                {p.notes}
                              </div>
                            )}
                            <div className="text-[10px] text-slate-500">
                              {new Date(p.created_at).toLocaleString('en-IN')}
                            </div>
                          </div>

                          {p.status === 'pending' && (
                            <div className="flex items-center gap-2 shrink-0">
                              <button
                                disabled={actionLoadingId === p.id}
                                onClick={() => handleVerifyPayment(p.id, true)}
                                className="px-3.5 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-black text-xs cursor-pointer disabled:opacity-50"
                              >
                                Approve
                              </button>
                              <button
                                disabled={actionLoadingId === p.id}
                                onClick={() => handleVerifyPayment(p.id, false)}
                                className="px-3 py-2 rounded-xl bg-rose-950/60 hover:bg-rose-900/80 text-rose-300 border border-rose-500/30 font-bold text-xs cursor-pointer disabled:opacity-50"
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
                      <h3 className="text-sm font-bold text-white">Reported Question Errors</h3>
                      <p className="text-[11px] text-slate-400">
                        Review reported answer-key, Hindi translation and diagram errors.
                      </p>
                    </div>
                    <div className="flex items-center gap-1.5">
                      {[
                        { id: 'open', label: `Open (${questionReports.filter((r) => r.status === 'open').length})` },
                        { id: 'all', label: `All (${questionReports.length})` },
                      ].map((f) => (
                        <button
                          key={f.id}
                          type="button"
                          onClick={() => setReportFilter(f.id)}
                          className={`px-2.5 py-1 rounded-lg text-[11px] font-bold cursor-pointer ${
                            reportFilter === f.id
                              ? 'bg-teal-500 text-slate-950'
                              : 'bg-slate-900 border border-slate-800 text-slate-400 hover:text-white'
                          }`}
                        >
                          {f.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  {loadingReports ? (
                    <div className="py-10 text-center text-xs text-slate-400">Loading question reports...</div>
                  ) : questionReports.filter((r) => reportFilter === 'all' || r.status === 'open').length === 0 ? (
                    <div className="py-10 text-center rounded-2xl bg-slate-900/40 border border-slate-800 text-xs text-slate-400">
                      There are no {reportFilter === 'open' ? 'open ' : ''}question error reports.
                    </div>
                  ) : (
                    <div className="space-y-2.5">
                      {questionReports
                        .filter((r) => reportFilter === 'all' || r.status === 'open')
                        .map((r) => (
                          <div
                            key={r.id}
                            className="p-4 rounded-2xl bg-slate-900/75 border border-slate-800 space-y-2.5"
                          >
                            <div className="flex flex-wrap items-center justify-between gap-2">
                              <div className="flex flex-wrap items-center gap-2">
                                <span className="px-2 py-0.5 rounded-md bg-amber-500/15 border border-amber-500/35 text-amber-300 text-[10px] font-bold">
                                  {r.issue_type}
                                </span>
                                <span
                                  className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase ${
                                    r.status === 'resolved'
                                      ? 'bg-emerald-500/20 text-emerald-300'
                                      : r.status === 'dismissed'
                                      ? 'bg-slate-800 text-slate-400'
                                      : 'bg-rose-500/20 text-rose-300'
                                  }`}
                                >
                                  {r.status}
                                </span>
                                {r.question_no != null && (
                                  <span className="text-[11px] font-mono text-teal-300">Q.{r.question_no}</span>
                                )}
                              </div>
                              <span className="text-[10px] text-slate-500 font-mono">
                                UID: {r.question_uid}
                              </span>
                            </div>

                            {r.shift_title && (
                              <div className="text-xs font-bold text-white">{r.shift_title}</div>
                            )}

                            {r.question_preview && (
                              <p className="text-[11px] text-slate-300 bg-slate-950/70 p-2.5 rounded-xl border border-slate-800/80 line-clamp-2">
                                {r.question_preview}
                              </p>
                            )}

                            {r.issue_note && (
                              <div className="text-xs text-amber-200/90 bg-amber-950/25 px-3 py-2 rounded-xl border border-amber-500/20">
                                <strong className="text-amber-300">Note: </strong>
                                {r.issue_note}
                              </div>
                            )}

                            <div className="flex flex-wrap items-center justify-between gap-2 pt-1 text-[10px] text-slate-400">
                              <span>
                                By: <b className="text-slate-300">{r.reporter_email || 'Guest'}</b> •{' '}
                                {new Date(r.created_at).toLocaleString('en-IN')}
                              </span>

                              <div className="flex items-center gap-1.5">
                                {r.status === 'open' ? (
                                  <>
                                    <button
                                      type="button"
                                      disabled={actionLoadingId === r.id}
                                      onClick={() => handleUpdateReportStatus(r.id, 'resolved')}
                                      className="px-2.5 py-1 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-black cursor-pointer disabled:opacity-50"
                                    >
                                      Resolve
                                    </button>
                                    <button
                                      type="button"
                                      disabled={actionLoadingId === r.id}
                                      onClick={() => handleUpdateReportStatus(r.id, 'dismissed')}
                                      className="px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 font-bold cursor-pointer disabled:opacity-50"
                                    >
                                      Dismiss
                                    </button>
                                  </>
                                ) : (
                                  <button
                                    type="button"
                                    disabled={actionLoadingId === r.id}
                                    onClick={() => handleUpdateReportStatus(r.id, 'open')}
                                    className="px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-amber-300 font-bold cursor-pointer disabled:opacity-50"
                                  >
                                    Reopen
                                  </button>
                                )}
                                <button
                                  type="button"
                                  disabled={actionLoadingId === r.id}
                                  onClick={() => handleDeleteReport(r.id)}
                                  className="p-1 rounded-lg bg-rose-950/60 hover:bg-rose-900/80 text-rose-300 border border-rose-500/30 cursor-pointer disabled:opacity-50"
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
