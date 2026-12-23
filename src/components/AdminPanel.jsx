import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle, ArrowLeft, ArrowRight, BarChart3, Bell, BookOpen, Bot, CalendarClock, CalendarDays,
  CheckCircle2, ClipboardList, Crown, Download, Eye, Flag, Gift, History, LayoutDashboard,
  Flame, HeartPulse, LifeBuoy, Mail, Megaphone, Menu, Plus, Printer, RefreshCw, Repeat, RotateCcw, Search, Send, Settings, TicketPercent, Trophy,
  ShieldCheck, SlidersHorizontal, Sparkles, TrendingUp, Users, Wallet, Wrench, X, XCircle,
} from 'lucide-react';
import { supabase, isUserAdmin } from '../lib/supabaseClient';
import AdminAddons from './AdminAddons';
import AdminCmsEditor from './AdminCmsEditor';
import AdminDrilldownPanel from './AdminDrilldownPanel';
import AdminStudent360Modal from './AdminStudent360Modal';
import AdminBatch1View, { Batch1AttentionStrip } from './AdminBatch1';
import AdminGrowthFunnelView from './AdminGrowthFunnelView';
import AdminRevenueLedger from './AdminRevenueLedger';
import AdminReturningUsersView from './AdminReturningUsersView';
import AdminOverridesView from './AdminOverridesView';
import ShiftQuestionAdmin from './ShiftQuestionAdmin';
import { AdminRoleManagementPanel } from './ContributorPanels';
import { exportIncomeProofCsv, exportUsersCrmCsv, printIncomeProofStatementPdf, formatIstDateTime } from '../utils/incomeLedgerExport';
import { isAdFreeUser } from '../utils/passType';
import AdminVerifiedBadge from './AdminVerifiedBadge';
import AbandonedLeadsPanel from './AbandonedLeadsPanel';
import EmailLogPanel from './EmailLogPanel';
import { TodayScreen, LeadsScreen, LiveControlScreen, BackupHealthScreen, EntitlementsScreen, CouponControlScreen, ReferralCreditScreen } from './AdminOpt1';
import { classifyPayment, countActionablePending, paymentFilterBucket, paymentReference, findDuplicateSuspectIds } from '../utils/paymentState';
import { useHistoryLayer } from '../utils/historyLayers';

const inputCls = 'w-full rounded-xl border border-[#DFE3E8] dark:border-[#2A3347] bg-white dark:bg-[#0B0E14] px-3.5 py-2.5 text-sm text-[#111827] dark:text-[#F8FAFC] placeholder:text-[#64748B] outline-none focus:border-[#EA580C]';
const btnCls = 'min-h-[42px] rounded-xl bg-[#EA580C] hover:bg-[#C24E0A] px-4 py-2 text-sm font-extrabold text-white rp-keep-white cursor-pointer disabled:opacity-50 transition-colors';
const ghostCls = 'min-h-[40px] rounded-xl bg-white dark:bg-[#1C2230] border border-[#DFE3E8] dark:border-[#2A3347] px-4 py-2 text-[13px] font-bold text-[#111827] dark:text-[#E2E8F0] hover:border-[#EA580C] cursor-pointer disabled:opacity-50 transition-colors';
const cardCls = 'rounded-2xl bg-white dark:bg-[#141822] border border-[#DFE3E8] dark:border-[#252B3B] p-4 sm:p-5 shadow-xs';

const CRM_PAGE_SIZE = 30;

const DRILL_TITLES = {
  total_users: 'Registered Students Directory',
  tests_attempted: 'All Recent Test Attempts',
  revenue_total: 'Approved Pass Pro Transactions',
  points_balance: 'Points Ledger Activity',
  exam_preferences: 'Students by Exam Preference',
  answer_key_entries: 'Answer Key Shift Submissions',
};

const ADMIN_DOMAINS = [
  {
    id: 'revenue',
    label: '1. Revenue & Ops',
    accent: 'text-[#EA580C] dark:text-[#FB923C]',
    items: [
      { key: 'payments', icon: Wallet, title: 'Payments', desc: 'Razorpay payments, activation pending, refunds', keywords: 'razorpay payment activation refund' },
      { key: 'revenue', icon: BarChart3, title: 'Revenue Ledger', desc: 'Daily, monthly, yearly & per-student revenue with fee and net', keywords: 'revenue ledger income daily monthly yearly fee settlement' },
      { key: 'live', icon: BarChart3, title: 'Live Students & Revenue', desc: '15-min live pulse & today earnings', keywords: 'live pulse active today revenue visits' },
      { key: 'ledger', icon: Download, title: 'Income & CRM Exports', desc: 'Google Sheet sync, CSV, ITR PDF & Bot setup', keywords: 'ledger csv itr pdf sheets backup' },
      { key: 'coupons', icon: Gift, title: 'Coupons & Checkout Offers', desc: 'Free pass days, points & discount % codes', keywords: 'coupon promo discount code' },
      { key: 'couponcontrol', icon: TicketPercent, title: 'Coupon Control', desc: 'Expiry, one-time use, on/off & usage', keywords: 'coupon control expiry one time max uses plan' },
      { key: 'referralcredit', icon: Gift, title: 'Referral Credit Setting', desc: 'Rs40 credit, friend Rs49+ payment, 3-month Pass, on/off', keywords: 'referral credit setting bonus friend payment' },
      { key: 'emaillog', icon: Mail, title: 'Email Log', desc: 'Sent, opened, clicked & bounced student emails', keywords: 'email log mail opened clicked bounced resend' },
    ],
  },
  {
    id: 'cms',
    label: '2. CMS 2.0 & Site',
    accent: 'text-[#16A34A] dark:text-[#4ADE80]',
    items: [
      { key: 'cms', icon: CalendarDays, title: 'CMS 2.0 Visual Builder', desc: 'Daily Quiz, Current Affairs, Notes & FAQs', keywords: 'cms quiz current affairs notes faq' },
      { key: 'settings', icon: Settings, title: 'Site Settings & Pricing', desc: 'Announcement strip, flash sale & maintenance', keywords: 'settings banner flash price maintenance' },
      { key: 'banners', icon: Megaphone, title: 'Banner Scheduler', desc: 'Timed promotional slides on Homepage', keywords: 'banner carousel homepage schedule' },
      { key: 'notify', icon: Bell, title: 'Send Bell Notification', desc: 'Push targeted in-app bell alerts by exam', keywords: 'bell notification alert push' },
    ],
  },
  {
    id: 'qbank',
    label: '3. Tests & QBank',
    accent: 'text-[#0284C7] dark:text-[#38BDF8]',
    items: [
      { key: 'qbank', icon: BookOpen, title: 'Question Bank Manager', desc: 'Search, add & edit QBank questions', keywords: 'qbank question bank chapter' },
      { key: 'overrides', icon: Wrench, title: 'Live Static Overrides', desc: 'Instant patch static shift/PYQ questions (0-deploy)', keywords: 'override patch static fix' },
      { key: 'builder', icon: Sparkles, title: 'Mock Test Builder', desc: 'Checkbox picker from QBank -> Live CBT Test', keywords: 'mock builder custom test' },
      { key: 'shiftquestions', icon: ClipboardList, title: 'Shift Questions Review', desc: 'Exam-day crowd questions, verify & reward', keywords: 'shift contributed questions verify' },
      { key: 'akdata', icon: BarChart3, title: 'Answer Key Data', desc: 'Anonymous exam entry aggregates', keywords: 'answer key digialm entries' },
    ],
  },
  {
    id: 'crm',
    label: '4. CRM & Rewards',
    accent: 'text-[#D97706] dark:text-[#FBBF24]',
    items: [
      { key: 'users', icon: Users, title: 'Users CRM (Paginated)', desc: 'Server search, Paid/Free filter, 30d/1y Pass Pro', keywords: 'users crm email pro ad free bulk' },
      { key: 'reports', icon: Flag, title: 'Question Error Queue', desc: 'Fix reported errors straight in QBank or Override', keywords: 'error report issue flag fix' },
      { key: 'contributions', icon: Sparkles, title: 'Student Contributions', desc: 'Award points & resolve submissions', keywords: 'contributions points feedback' },
      { key: 'roles', icon: ShieldCheck, title: 'Contributor Roles', desc: 'Grant Trusted & Moderator Candidate badges', keywords: 'roles trusted moderator' },
      { key: 'support', icon: Flag, title: 'Support Inbox', desc: 'Answer student support tickets', keywords: 'support tickets reply help' },
      { key: 'student', icon: Users, title: 'Student Profiles', desc: 'Deep-dive attempts, points & payments', keywords: 'student lookup profile' },
      { key: 'leaderboard', icon: Crown, title: 'Leaderboard & Wallet Prizes', desc: 'Daily/1-Yr cycles, ₹50/₹100 wallet payouts & exclusions', keywords: 'leaderboard prizes wallet rewards daily yearly' },
      { key: 'retention', icon: CalendarClock, title: 'Expiry, Checkouts & Follow-ups', desc: 'Pass expiry, inactive PRO, abandoned checkout, online now, top inviters', keywords: 'expiry inactive pro abandoned checkout followup online inviters retention' },
      { key: 'auditlog', icon: History, title: 'Admin Audit Log', desc: 'Every admin action: when, which student, what changed', keywords: 'audit log admin actions history who changed' },
      { key: 'leads', icon: Flame, title: 'Leads (Hot / Warm / Cold)', desc: 'Free students ranked by buying signal', keywords: 'lead hot warm cold garam convert' },
      { key: 'entitlements', icon: ShieldCheck, title: 'Entitlements', desc: 'Extra-duration promises pending / applied', keywords: 'entitlement promise extra duration pending' },
      { key: 'livetest', icon: Trophy, title: 'Live Test Control', desc: 'Today live mock, sealed result & prize credit', keywords: 'live test control prize result sealed' },
    ],
  },
  {
    id: 'growth',
    label: '5. Growth & AI Ops',
    accent: 'text-[#7C3AED] dark:text-violet-300',
    items: [
      { key: 'funnel', icon: TrendingUp, title: 'Growth Funnel & Fraud Guard', desc: 'Signup sources, referral & checkout funnel, coupons, revenue, fraud guard', keywords: 'funnel growth conversion fraud duplicate payment speed' },
      { key: 'returning', icon: Repeat, title: 'New vs Returning Users', desc: 'Guest vs registered new/returning, DAU/WAU/MAU, returning rate', keywords: 'returning new users dau wau mau retention visitor guest' },
      { key: 'telegram', icon: Send, title: 'Telegram Direct Publisher', desc: '1-click live channel post via Bot API + drafts', keywords: 'telegram channel bot broadcast' },
      { key: 'ai', icon: Bot, title: 'AI Tutor & Evolution', desc: 'Cache hits, feedback & verify predicted Qs', keywords: 'ai saarthi tutor predicted cache' },
      { key: 'report', icon: ClipboardList, title: 'Daily Report & Backup', desc: 'Audit log, JSON backup & stats snapshot', keywords: 'daily report backup audit log' },
      { key: 'backuphealth', icon: HeartPulse, title: 'Backup & Health', desc: 'Nightly backup schedule & status proof', keywords: 'backup health nightly sheet sync status' },
    ],
  },
];

const ALL_VIEW_ITEMS = ADMIN_DOMAINS.flatMap((d) => d.items.map((item) => ({ ...item, domainId: d.id, domainLabel: d.label })));
const VIEW_META = Object.fromEntries(ALL_VIEW_ITEMS.map((item) => [item.key, item]));

// Back navigation (23 Dec audit): admin used to be pure React state, so
// phone/gesture back left the whole panel. Every admin level now pushes
// one history entry with a snapshot in history.state and a shareable URL
// (/admin?view=users&user=<id>). Back = one step, forward = redo,
// refresh/deep-link reopens the same section.
export function parseAdminSnapshotFromUrl() {
  try {
    const sp = new URLSearchParams(window.location.search);
    const view = sp.get('view');
    const userId = sp.get('user');
    const drillMetric = sp.get('drill');
    return {
      view: view && VIEW_META[view] ? view : null,
      drill: drillMetric ? {
        metric: drillMetric,
        filter: sp.get('dfilter') || '',
        title: DRILL_TITLES[drillMetric] || drillMetric,
        backLabel: 'Admin Home',
        days: Number(sp.get('days') || 0),
        prev: null,
      } : null,
      user360: userId ? { stack: [{ id: userId, name: 'User' }], backLabel: 'Back' } : null,
      memberId: sp.get('member') || null,
    };
  } catch {
    return { view: null, drill: null, user360: null, memberId: null };
  }
}
export function adminSnapshotUrl(snap) {
  const sp = new URLSearchParams();
  if (snap.view) sp.set('view', snap.view);
  if (snap.drill?.metric) {
    sp.set('drill', snap.drill.metric);
    if (snap.drill.filter) sp.set('dfilter', snap.drill.filter);
    if (snap.drill.days) sp.set('days', String(snap.drill.days));
  }
  const topUser = snap.user360?.stack?.[snap.user360.stack.length - 1];
  if (topUser?.id) sp.set('user', topUser.id);
  if (snap.memberId) sp.set('member', snap.memberId);
  const q = sp.toString();
  return q ? `/admin?${q}` : '/admin';
}


// Option 1 pinned daily work: fixed order in the desktop rail and as the
// first mobile chip row. Today is the overview (view === null).
const PINNED_ITEMS = [
  { key: null, icon: LayoutDashboard, title: 'Today' },
  { key: 'users', icon: Users, title: 'Users' },
  { key: 'emaillog', icon: Mail, title: 'Email Log' },
  { key: 'payments', icon: Wallet, title: 'Payments' },
  { key: 'support', icon: LifeBuoy, title: 'Support' },
  { key: 'livetest', icon: Trophy, title: 'Live Test' },
];

function Stat({ label, value, sub, accent = 'text-[#EA580C]', onClick = null, hint = '' }) {
  const Tag = onClick ? 'button' : 'div';
  return (
    <Tag
      type={onClick ? 'button' : undefined}
      onClick={onClick || undefined}
      className={`${cardCls} text-left w-full ${onClick ? 'cursor-pointer transition-all hover:border-[#EA580C]' : ''}`}
    >
      <p className={`text-[11px] font-black uppercase tracking-wider ${accent}`}>{label}</p>
      <p className="mt-1 text-2xl font-black text-[#111827] dark:text-[#F8FAFC] tabular-nums">{value ?? '—'}</p>
      {sub ? <p className="text-[12px] text-[#475569] dark:text-[#94A3B8] mt-0.5">{sub}</p> : null}
      {onClick ? <p className="mt-1.5 text-[11px] font-bold text-[#EA580C] dark:text-[#FB923C]">{hint || 'Open full view →'}</p> : null}
    </Tag>
  );
}

function Bars({ data, empty, onBarClick = null, activeKey = '' }) {
  const entries = Object.entries(data || {}).sort((a, b) => b[1] - a[1]);
  if (!entries.length) return <p className="text-sm text-[#475569] dark:text-[#94A3B8]">{empty}</p>;
  const max = Math.max(...entries.map(([, v]) => Number(v) || 0), 1);
  return (
    <div className="space-y-2.5">
      {entries.map(([k, v]) => {
        const Row = onBarClick ? 'button' : 'div';
        const isSel = activeKey === k;
        return (
          <Row
            key={k}
            type={onBarClick ? 'button' : undefined}
            onClick={onBarClick ? () => onBarClick(k) : undefined}
            className={`w-full text-left block ${onBarClick ? 'cursor-pointer rounded-xl p-1.5 -mx-1.5 hover:bg-[#F8FAFC] dark:hover:bg-[#1A202C]' : ''} ${isSel ? 'ring-1 ring-[#EA580C] bg-orange-50/70 dark:bg-orange-950/30' : ''}`}
          >
            <div className="flex justify-between text-[13px] font-bold text-[#111827] dark:text-[#F8FAFC] mb-1">
              <span className="truncate">{k}{onBarClick ? ' →' : ''}</span>
              <span className="tabular-nums">{v}</span>
            </div>
            <div className="h-2 rounded-full bg-slate-200 dark:bg-[#252B3B] overflow-hidden">
              <div className="h-2 rounded-full bg-[#EA580C]" style={{ width: `${Math.max(4, (Number(v) / max) * 100)}%` }} />
            </div>
          </Row>
        );
      })}
    </div>
  );
}

export default function AdminPanel({ user: userProp = null, onNavigateTab = null }) {
  const [user, setUser] = useState(userProp);
  const [checked, setChecked] = useState(Boolean(userProp));
  const [view, setView] = useState(() => parseAdminSnapshotFromUrl().view);
  const [refreshTick, setRefreshTick] = useState(0);
  const [activeMobileDomain, setActiveMobileDomain] = useState('revenue');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  useEffect(() => {
    if (!mobileMenuOpen) return undefined;
    const onKey = (e) => { if (e.key === 'Escape') setMobileMenuOpen(false); };
    document.addEventListener('keydown', onKey);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => { document.removeEventListener('keydown', onKey); document.body.style.overflow = prevOverflow; };
  }, [mobileMenuOpen]);
  const [globalQuery, setGlobalQuery] = useState('');
  const [stats, setStats] = useState(null);
  const [pending, setPending] = useState(null);
  const [profiles, setProfiles] = useState([]);
  const [payments, setPayments] = useState([]);
  const [reports, setReports] = useState([]);
  const [cms, setCms] = useState([]);
  const [settings, setSettings] = useState({});
  const [msg, setMsg] = useState('');
  const [busy, setBusy] = useState('');
  const [cmsInitialKind, setCmsInitialKind] = useState('daily_quiz');
  const [announcement, setAnnouncement] = useState('');
  const [bannerTitle, setBannerTitle] = useState('');
  const [syncingSheets, setSyncingSheets] = useState(false);
  const [batch1Counts, setBatch1Counts] = useState(null);
  const [connectingBot, setConnectingBot] = useState(false);

  // Payments filter state
  const [payFilter, setPayFilter] = useState(() => { try { return new URLSearchParams(window.location.search).get('pf') || 'all'; } catch { return 'all'; } });
  const [payQuery, setPayQuery] = useState(() => { try { return new URLSearchParams(window.location.search).get('pq') || ''; } catch { return ''; } });

  // Paginated server-side Users CRM state
  const [crmQuery, setCrmQuery] = useState(() => { try { return new URLSearchParams(window.location.search).get('q') || ''; } catch { return ''; } });
  const [crmFilter, setCrmFilter] = useState(() => { try { return new URLSearchParams(window.location.search).get('f') || 'all'; } catch { return 'all'; } });
  const [crmPage, setCrmPage] = useState(() => { try { return Number(new URLSearchParams(window.location.search).get('page') || 0); } catch { return 0; } });
  const [crmRows, setCrmRows] = useState([]);
  const [crmTotal, setCrmTotal] = useState(0);
  const [crmLoading, setCrmLoading] = useState(false);
  const [crmInvitedFilter, setCrmInvitedFilter] = useState('all');
  const [crmActivityFilter, setCrmActivityFilter] = useState('all');
  const [crmSort, setCrmSort] = useState('newest');

  // Flexible Membership + 360 Student + Drilldown Sub-View + Bulk CRM state
  const [membershipModalUser, setMembershipModalUser] = useState(null);
  const [pendingMemberId, setPendingMemberId] = useState(() => parseAdminSnapshotFromUrl().memberId);
  const [membershipDraft, setMembershipDraft] = useState({});
  const [student360State, setStudent360State] = useState(() => parseAdminSnapshotFromUrl().user360);
  const [drilldownState, setDrilldownState] = useState(() => parseAdminSnapshotFromUrl().drill);
  const [selectedUserIds, setSelectedUserIds] = useState([]);
  const [bulkForm, setBulkForm] = useState({
    action: 'add_points',
    value: 50,
    plan: 'admin_grant',
    adFree: false,
    title: '',
    body: '',
    link: '',
  });
  const [rollbackConfirmId, setRollbackConfirmId] = useState(null);
  const [pricingForm, setPricingForm] = useState({
    active: false,
    passProPrice: '99',
    mahaPackPrice: '149',
    flashBadge: '1 YR + 6M FREE',
  });
  const [maintenanceForm, setMaintenanceForm] = useState({ enabled: false, message: '' });

  // Error Queue -> QBank / Live Overrides fix prefill bridge
  const [prefillQbank, setPrefillQbank] = useState(null);
  const [prefillOverride, setPrefillOverride] = useState(null);

  const admin = isUserAdmin(user);

  useEffect(() => {
    if (userProp) { setUser(userProp); setChecked(true); return; }
    supabase.auth.getUser().then(({ data }) => { setUser(data?.user || null); setChecked(true); }).catch(() => setChecked(true));
  }, [userProp]);

  const load = useCallback(async () => {
    if (!admin) return;
    const [s, pend, p, pay, r, c, set, b1] = await Promise.all([
      supabase.rpc('admin_dashboard_stats'),
      supabase.rpc('admin_pending_summary'),
      supabase.from('profiles').select('*').order('created_at', { ascending: false }).limit(500),
      supabase.from('pass_pro_payments').select('*').order('created_at', { ascending: false }).limit(500),
      supabase.from('question_reports').select('*').order('created_at', { ascending: false }).limit(200),
      supabase.from('cms_content').select('*').order('updated_at', { ascending: false }).limit(200),
      supabase.from('site_settings').select('*'),
      supabase.rpc('admin_batch1_overview'),
    ]);
    if (!b1.error) setBatch1Counts(b1.data);
    if (!s.error) setStats(s.data);
    if (!pend.error) setPending(pend.data);
    if (!p.error) setProfiles(p.data || []);
    if (!pay.error) setPayments(pay.data || []);
    if (!r.error) setReports(r.data || []);
    if (!c.error) setCms(c.data || []);
    if (!set.error) {
      const map = Object.fromEntries((set.data || []).map((x) => [x.key, x.value]));
      setSettings(map);
      setAnnouncement(map.announcement?.text || '');
      setBannerTitle(map.home_banner?.title || '');
      if (map.pricing_config) {
        setPricingForm({
          active: Boolean(map.pricing_config.active),
          passProPrice: String(map.pricing_config.passProPrice ?? '99'),
          mahaPackPrice: String(map.pricing_config.mahaPackPrice ?? '149'),
          flashBadge: map.pricing_config.flashBadge || '1 YR + 6M FREE',
        });
      }
      if (map.maintenance) {
        setMaintenanceForm({
          enabled: Boolean(map.maintenance.enabled),
          message: map.maintenance.message || '',
        });
      }
    }
    const firstErr = [s, pend, p, pay, r, c, set].find((x) => x.error);
    if (firstErr) setMsg(`Notice: ${firstErr.error.message}`);
  }, [admin]);

  useEffect(() => { load(); }, [load]);

  const loadCrmPage = useCallback(async () => {
    if (!admin || view !== 'users') return;
    setCrmLoading(true);
    try {
      const { data, error } = await supabase.rpc('admin_users_crm_v2', {
        p_search: crmQuery.trim(),
        p_pass_filter: crmFilter,
        p_invited_filter: crmInvitedFilter,
        p_activity_filter: crmActivityFilter,
        p_sort: crmSort,
        p_limit: CRM_PAGE_SIZE,
        p_offset: crmPage * CRM_PAGE_SIZE,
      });
      if (error) {
        // Fallback to the plain profiles query if the RPC is unavailable.
        const from = crmPage * CRM_PAGE_SIZE;
        const to = from + CRM_PAGE_SIZE - 1;
        let q = supabase.from('profiles').select('*', { count: 'exact' }).order('created_at', { ascending: false });
        const clean = crmQuery.trim().replace(/[,%()_\\]/g, '');
        if (clean) q = q.or(`full_name.ilike.%${clean}%,email.ilike.%${clean}%,phone.ilike.%${clean}%,referral_code.ilike.%${clean}%`);
        if (crmFilter === 'pro') q = q.eq('is_pass_pro', true);
        else if (crmFilter === 'paid') q = q.in('pass_pro_plan', ['paid', 'maha_pack_vip']);
        else if (crmFilter === 'free') q = q.eq('is_pass_pro', false);
        const fb = await q.range(from, to);
        if (fb.error) setMsg(`CRM Notice: ${fb.error.message}`);
        else { setCrmRows(fb.data || []); setCrmTotal(fb.count || 0); }
      } else {
        setCrmRows(data?.rows || []);
        setCrmTotal(data?.total || 0);
      }
    } finally {
      setCrmLoading(false);
    }
  }, [admin, view, crmPage, crmQuery, crmFilter, crmInvitedFilter, crmActivityFilter, crmSort]);

  useEffect(() => {
    const t = setTimeout(() => { loadCrmPage(); }, 220);
    return () => clearTimeout(t);
  }, [loadCrmPage]);

  const act = async (key, fn, ok) => {
    setBusy(key); setMsg('');
    try {
      await fn();
      setMsg(ok);
      await load();
      if (view === 'users') await loadCrmPage();
    } catch (e) {
      setMsg(`Error: ${e.message}`);
    } finally {
      setBusy('');
    }
  };

  const paymentIdCounts = useMemo(() => {
    const map = {};
    payments.forEach((p) => {
      const u = String(p.utr_or_payment_id || '').trim().toUpperCase();
      if (u) map[u] = (map[u] || 0) + 1;
    });
    return map;
  }, [payments]);

  // Only paid-but-not-activated Razorpay rows (real pay_ id) need admin
  // action. Abandoned checkouts must never inflate this count — see
  // utils/paymentState.js. Manual UPI/UTR verification was removed.
  const pendingPayCount = useMemo(() => countActionablePending(payments), [payments]);
  const incompletePayCount = useMemo(
    () => payments.filter((p) => paymentFilterBucket(p) === 'incomplete').length,
    [payments]
  );

  // Second approved payment for same user+plan within 7 days = likely
  // accidental double charge (student tapped Pay again in the UPI app).
  const duplicateSuspectIds = useMemo(() => findDuplicateSuspectIds(payments), [payments]);

  const filteredPayments = useMemo(() => {
    const q = payQuery.trim().toLowerCase();
    return payments.filter((p) => {
      if (payFilter === 'duplicates') {
        if (!duplicateSuspectIds.has(String(p.id))) return false;
      } else if (payFilter !== 'all' && paymentFilterBucket(p) !== payFilter) return false;
      if (!q) return true;
      return `${p.user_email || ''} ${p.utr_or_payment_id || ''} ${p.razorpay_order_id || ''} ${p.plan_key || ''}`.toLowerCase().includes(q);
    });
  }, [payments, payFilter, payQuery, duplicateSuspectIds]);

  const quickModuleMatches = useMemo(() => {
    const q = globalQuery.trim().toLowerCase();
    if (!q) return [];
    return ALL_VIEW_ITEMS.filter((item) =>
      `${item.title} ${item.desc} ${item.keywords} ${item.key}`.toLowerCase().includes(q)
    ).slice(0, 6);
  }, [globalQuery]);

  // Global student search (extends the existing module search): name,
  // email, mobile last-4 or Payment ID -> Student 360 / Payments directly.
  const studentMatches = useMemo(() => {
    const q = globalQuery.trim().toLowerCase();
    if (q.length < 2) return [];
    const digits = q.replace(/\D/g, '');
    const byProfile = profiles.filter((pr) => {
      const phoneDigits = String(pr.phone || '').replace(/\D/g, '');
      return String(pr.full_name || '').toLowerCase().includes(q)
        || String(pr.email || '').toLowerCase().includes(q)
        || (digits.length >= 4 && phoneDigits.endsWith(digits.slice(-4)));
    }).slice(0, 5).map((pr) => ({ kind: 'student', id: pr.id, name: pr.full_name || pr.email, detail: pr.email }));
    const byPayment = payments.filter((pay) =>
      String(pay.utr_or_payment_id || '').toLowerCase().includes(q)
      || String(pay.razorpay_order_id || '').toLowerCase().includes(q)
    ).slice(0, 3).map((pay) => ({
      kind: 'payment', id: pay.id, userId: pay.user_id,
      name: pay.user_email || 'Payment', detail: `${pay.utr_or_payment_id || pay.razorpay_order_id || ''} · ₹${pay.amount}`,
    }));
    return [...byProfile, ...byPayment];
  }, [globalQuery, profiles, payments]);


  // --- Admin history navigation core ---
  const adminDepthRef = useRef(0);
  const profilesRef = useRef([]);
  profilesRef.current = profiles;
  const currentAdminSnapshot = () => ({
    view,
    drill: drilldownState,
    user360: student360State,
    memberId: membershipModalUser?.id || pendingMemberId || null,
  });
  const applyAdminSnapshot = useCallback((snap) => {
    setView(snap.view || null);
    setDrilldownState(snap.drill || null);
    setStudent360State(snap.user360 || null);
    if (snap.memberId) {
      const found = profilesRef.current.find((x) => x.id === snap.memberId);
      if (found) { setMembershipModalUser(found); setPendingMemberId(null); }
      else { setMembershipModalUser(null); setPendingMemberId(snap.memberId); }
    } else {
      setMembershipModalUser(null);
      setPendingMemberId(null);
    }
    if (snap.view && VIEW_META[snap.view]?.domainId) setActiveMobileDomain(VIEW_META[snap.view].domainId);
    // Restore list filters carried in this entry's URL.
    try {
      const sp = new URLSearchParams(window.location.search);
      if (snap.view === 'users') {
        setCrmQuery(sp.get('q') || '');
        setCrmFilter(sp.get('f') || 'all');
        setCrmPage(Number(sp.get('page') || 0));
      }
      if (snap.view === 'payments') {
        setPayFilter(sp.get('pf') || 'all');
        setPayQuery(sp.get('pq') || '');
      }
    } catch {}
  }, []);
  const pushAdminSnapshot = (snap) => {
    adminDepthRef.current += 1;
    try {
      window.history.pushState(
        { tab: 'admin', rpAdmin: snap, rpAdminDepth: adminDepthRef.current },
        '',
        adminSnapshotUrl(snap)
      );
    } catch {}
    applyAdminSnapshot(snap);
    window.scrollTo({ top: 0 });
  };
  const adminBack = () => {
    if (adminDepthRef.current > 0) {
      window.history.back();
    } else {
      // Landed here by deep link: in-app back goes to the overview.
      const snap = { view: null, drill: null, user360: null, memberId: null };
      try { window.history.replaceState({ tab: 'admin', rpAdmin: snap, rpAdminDepth: 0 }, '', '/admin'); } catch {}
      applyAdminSnapshot(snap);
      window.scrollTo({ top: 0 });
    }
  };
  useEffect(() => {
    const onPop = (event) => {
      const path = window.location.pathname.replace(/\/+$/, '');
      const isAdmin = path === '/admin' || window.location.hash.replace(/^#\/?/, '') === 'admin';
      if (!isAdmin) return;
      adminDepthRef.current = Number(event.state?.rpAdminDepth || 0);
      applyAdminSnapshot(event.state?.rpAdmin || parseAdminSnapshotFromUrl());
    };
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
  }, [applyAdminSnapshot]);
  // Deep-linked membership: open once profiles arrive.
  useEffect(() => {
    if (!pendingMemberId || membershipModalUser) return;
    const found = profiles.find((x) => x.id === pendingMemberId);
    if (found) { setMembershipModalUser(found); setPendingMemberId(null); }
  }, [pendingMemberId, membershipModalUser, profiles]);
  // Mobile drawer is a history layer: back closes it first.
  useHistoryLayer(mobileMenuOpen, () => setMobileMenuOpen(false), () => setMobileMenuOpen(true));
  // List filters live in the current entry URL (replace, never push).
  useEffect(() => {
    if (view !== 'users' && view !== 'payments') return;
    try {
      const url = new URL(window.location.href);
      if (view === 'users') {
        if (crmQuery) url.searchParams.set('q', crmQuery); else url.searchParams.delete('q');
        if (crmFilter !== 'all') url.searchParams.set('f', crmFilter); else url.searchParams.delete('f');
        if (crmPage > 0) url.searchParams.set('page', String(crmPage)); else url.searchParams.delete('page');
      } else {
        if (payFilter !== 'all') url.searchParams.set('pf', payFilter); else url.searchParams.delete('pf');
        if (payQuery) url.searchParams.set('pq', payQuery); else url.searchParams.delete('pq');
      }
      window.history.replaceState(window.history.state, '', url);
    } catch {}
  }, [view, crmQuery, crmFilter, crmPage, payFilter, payQuery]);

  if (!checked) {
    return (
      <div className="min-h-screen bg-[#FAF9F6] dark:bg-[#0B0E14] px-4 py-12">
        <div className="mx-auto max-w-5xl text-sm font-semibold text-[#64748B] dark:text-[#94A3B8]">Loading admin panel…</div>
      </div>
    );
  }
  if (!admin) {
    return (
      <div className="min-h-screen bg-[#FAF9F6] dark:bg-[#0B0E14] px-4 py-12">
        <div className="mx-auto max-w-xl">
          <div className={cardCls + ' text-center space-y-3'}>
            <ShieldCheck className="mx-auto w-10 h-10 text-[#EA580C]" />
            <h1 className="text-xl font-black text-[#111827] dark:text-[#F8FAFC]">Admin Panel</h1>
            <p className="text-sm text-[#475569] dark:text-[#94A3B8]">This area is restricted to the RailwayPrep administrator. Please sign in with the admin account.</p>
            {onNavigateTab ? <button className={btnCls} onClick={() => window.open('/', '_blank', 'noopener')}>Go to Home</button> : null}
          </div>
        </div>
      </div>
    );
  }

  const open = (v) => {
    if (v === view && !drilldownState && !student360State && !membershipModalUser) return;
    pushAdminSnapshot({ view: v, drill: null, user360: null, memberId: null });
  };
  const openDrilldown = ({ metric, filter = '', title = '', backLabel = 'Admin Home', days = 0, prev = null }) => {
    const base = title || DRILL_TITLES[metric] || metric;
    pushAdminSnapshot({
      ...currentAdminSnapshot(),
      user360: null,
      memberId: null,
      drill: {
        metric,
        filter,
        title: title ? base : (filter ? `${base}: ${filter}` : base),
        backLabel,
        days,
        prev,
      },
    });
  };
  const open360 = (userId, backLabel = 'Back', name = '') => {
    if (!userId) return;
    pushAdminSnapshot({
      ...currentAdminSnapshot(),
      memberId: null,
      user360: { stack: [{ id: userId, name: name || 'User' }], backLabel },
    });
  };
  // From inside a 360 profile: open another user's profile on top of the
  // stack (inviter / invited / chain), or jump back to an earlier trail item.
  const open360Nested = (userId, name = '', trailIndex = null) => {
    if (!userId) return;
    const prev = student360State;
    if (!prev) { open360(userId, 'Users CRM', name); return; }
    if (trailIndex != null) {
      const stepsBack = prev.stack.length - 1 - trailIndex;
      if (stepsBack > 0 && adminDepthRef.current >= stepsBack) { window.history.go(-stepsBack); return; }
      pushAdminSnapshot({ ...currentAdminSnapshot(), user360: { ...prev, stack: prev.stack.slice(0, trailIndex + 1) } });
      return;
    }
    if (prev.stack[prev.stack.length - 1]?.id === userId) return;
    pushAdminSnapshot({
      ...currentAdminSnapshot(),
      user360: { ...prev, stack: [...prev.stack, { id: userId, name: name || 'User' }] },
    });
  };
  const jumpToCrmUser = (queryStr = '') => {
    setCrmQuery(queryStr || '');
    setCrmFilter('all');
    setCrmPage(0);
    // Never carry a bulk selection into a new search: the bulk panel must
    // only act on users visible in the current list.
    setSelectedUserIds([]);
    open('users');
  };
  const jumpToPaymentQuery = (queryStr = '') => {
    setPayQuery(queryStr || '');
    setPayFilter('all');
    open('payments');
  };
  const openMembershipCustom = (p) => {
    const plan = p.pass_pro_plan || (p.is_pass_pro ? 'admin_grant' : 'free');
    setMembershipDraft({
      plan: plan === 'free' ? 'admin_grant' : plan,
      days: 30,
      adFree: isAdFreeUser(p),
      note: '',
    });
    pushAdminSnapshot({ ...currentAdminSnapshot(), memberId: p.id });
  };
  const toggleSelectUser = (id) => {
    setSelectedUserIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };
  const toggleSelectAllVisible = () => {
    const visibleIds = crmRows.map((r) => r.id);
    const allSelected = visibleIds.length > 0 && visibleIds.every((id) => selectedUserIds.includes(id));
    setSelectedUserIds(allSelected ? [] : visibleIds);
  };

  // Queues show open items only — resolved/dismissed rows must not stay
  // actionable (badge counts open only, list must agree).
  const contributions = reports.filter((r) => String(r.issue_type || '').startsWith('Contribution:') && r.status === 'open');
  const openReports = reports.filter((r) => !String(r.issue_type || '').startsWith('Contribution:') && r.status === 'open');
  const rawPc = pending?.counts || {};
  // The pending-summary RPC historically counted every `pending` payment row,
  // including abandoned Razorpay checkouts. Override the payment count with
  // the actionable count computed from the loaded rows so the header,
  // overview queue and sidebar badge agree (migration fixes the RPC too).
  const pc = { ...rawPc, payment: pendingPayCount };
  const pendingTotal = Math.max(0, Number(pending?.total || 0) - Math.max(0, Number(rawPc.payment || 0) - pendingPayCount));
  const actionablePaymentIds = new Set(payments.filter((x) => classifyPayment(x).actionable).map((x) => String(x.id)));
  const pendingItems = (pending?.items || []).filter(
    (i) => i.kind !== 'payment' || actionablePaymentIds.has(String(i.ref))
  );
  const kindView = { payment: 'payments', report: 'reports', contribution: 'contributions', shift_question: 'shiftquestions', support: 'support', telegram: 'telegram', banner_expiring: 'banners', coupon_expiring: 'coupons' };
  const kindLabel = { payment: 'Payments', report: 'Question Reports', contribution: 'Contributions', shift_question: 'Shift Questions', support: 'Support Tickets', telegram: 'Telegram Queue', banner_expiring: 'Banners Expiring', coupon_expiring: 'Coupons Expiring' };
  const urgencyOf = (kind) => {
    const items = (pending?.items || []).filter((i) => i.kind === kind);
    if (items.some((i) => i.urgency === 'critical')) return 'critical';
    if (items.some((i) => i.urgency === 'urgent') || Number(pc[kind]) > 0) return 'urgent';
    return undefined;
  };
  const ageLabel = (item) => {
    const h = Number(item.age_hours || 0);
    if (item.kind.endsWith('_expiring')) return h >= -1 ? 'Expires within 1 hour' : `Expires in ${Math.abs(Math.round(h))}h`;
    if (h < 1) return 'Just now';
    if (h < 24) return `${Math.round(h)}h old`;
    return `${Math.floor(h / 24)}d ${Math.round(h % 24)}h old`;
  };

  const badgeForKey = (key) => {
    if (key === 'payments') return { text: pendingPayCount, urgent: pendingPayCount > 0, crit: pendingPayCount > 0 && urgencyOf('payment') === 'critical' };
    if (key === 'shiftquestions') return { text: pc.shift_question ?? 0, urgent: Number(pc.shift_question) > 0, crit: urgencyOf('shift_question') === 'critical' };
    if (key === 'reports') return { text: pc.report ?? stats?.open_reports ?? 0, urgent: Number(pc.report ?? stats?.open_reports) > 0, crit: urgencyOf('report') === 'critical' };
    if (key === 'contributions') return { text: pc.contribution ?? stats?.open_contributions ?? 0, urgent: Number(pc.contribution) > 0 };
    if (key === 'support') return Number(pc.support) > 0 ? { text: pc.support, urgent: true } : null;
    if (key === 'telegram') return Number(pc.telegram) > 0 ? { text: pc.telegram, urgent: true } : null;
    if (key === 'banners') return Number(pc.banner_expiring) > 0 ? { text: pc.banner_expiring, urgent: true } : null;
    if (key === 'coupons') return Number(pc.coupon_expiring) > 0 ? { text: pc.coupon_expiring, urgent: true } : null;
    if (key === 'retention') { const n = Number(batch1Counts?.followups_due || 0) + Number(batch1Counts?.paid_not_activated || 0) + Number(batch1Counts?.expiry_7 || 0); return n > 0 ? { text: n, urgent: true } : null; }
    if (key === 'users') return { text: crmTotal || profiles.length, urgent: false };
    if (key === 'cms') return { text: cms.length, urgent: false };
    return null;
  };

  const saveSetting = (key, value, okMsg) => act(key, async () => {
    const { error } = await supabase.from('site_settings').upsert({ key, value, updated_at: new Date().toISOString(), updated_by: user.id });
    if (error) throw error;
  }, okMsg || 'Settings saved. Students see the change on their next page load.');

  const fnError = async (error) => {
    try { const body = await error?.context?.json?.(); return body?.error || body?.message || error.message; }
    catch { return error?.message || 'Request failed'; }
  };
  const syncSheets = async () => {
    if (syncingSheets) return; setSyncingSheets(true); setMsg('');
    try {
      const { data, error } = await supabase.functions.invoke('sheets-sync', { body: { mode: 'full_sync' } });
      if (error) throw new Error(await fnError(error));
      if (data?.configured === false) setMsg('Google Sheet sync is not configured yet. Use Income Proof CSV or ITR / Bank Proof PDF in Ledger.');
      else if (data?.ok) setMsg(`Google Sheet synced (${data.sheet_response?.payments_synced ?? payments.length} payments + ${data.sheet_response?.users_synced ?? profiles.length} users).`);
      else setMsg(`Google Sheet sync notice: ${data?.error || 'Please check the sheet webhook setting.'}`);
    } catch (e) { setMsg(`Google Sheet sync failed: ${e.message}`); }
    finally { setSyncingSheets(false); }
  };
  const activateTelegramBot = async () => {
    if (connectingBot) return; setConnectingBot(true); setMsg('');
    try {
      const { data, error } = await supabase.functions.invoke('telegram-notify', { body: { mode: 'register_webhook' } });
      if (error) throw new Error(await fnError(error));
      if (data?.setup_needed) setMsg('Telegram admin bot setup is pending in server settings. Channel publisher remains active.');
      else if (data?.ok) setMsg(`Telegram Admin Bot @${data.bot_username || 'AdminBot'} activated. Send /pending or /stats in Telegram.`);
      else setMsg(`Telegram bot setup notice: ${data?.error || data?.telegram_response?.description || 'Please check server settings.'}`);
    } catch (e) { setMsg(`Telegram bot activation failed: ${e.message}`); }
    finally { setConnectingBot(false); }
  };

  const crmTotalPages = Math.max(1, Math.ceil(crmTotal / CRM_PAGE_SIZE));
  const subViewOpen = Boolean(student360State || membershipModalUser || drilldownState);
  const currentMobileGroup = ADMIN_DOMAINS.find((d) => d.id === activeMobileDomain) || ADMIN_DOMAINS[0];

  // One shared left-menu body: desktop rail (md+) and the mobile
  // slide-in drawer render the exact same pinned + domain sections.
  const renderAdminNav = (onSelect = null) => (
    <>
      <div className="space-y-1">
        <p className="px-2.5 text-[10.5px] font-black uppercase tracking-wider text-[#8FB3D9]">Pinned — Daily Work</p>
        <div className="space-y-0.5">
          {PINNED_ITEMS.map((item) => {
            const active = view === item.key && !subViewOpen;
            const badge = item.key ? badgeForKey(item.key) : null;
            const Icon = item.icon;
            return (
              <button
                key={item.title}
                type="button"
                onClick={() => { open(item.key); if (onSelect) onSelect(); }}
                className={`w-full flex items-center justify-between gap-2 px-3 py-2.5 md:py-2 rounded-xl text-[13px] md:text-[12.5px] font-bold cursor-pointer transition-colors ${
                  active ? 'bg-[#08203A] text-white rp-keep-white shadow-[inset_3px_0_0_#EA580C]' : 'text-[#C7D8EA] hover:bg-white/10 hover:text-white'
                }`}
              >
                <span className="inline-flex items-center gap-2 min-w-0">
                  <Icon className="w-4 h-4 md:w-3.5 md:h-3.5 shrink-0 text-[#FB923C]" aria-hidden="true" />
                  <span className="truncate">{item.title}</span>
                </span>
                {badge && Number(badge.text) > 0 && badge.urgent && (
                  <span className="px-1.5 py-0.5 rounded-full text-[10px] font-black shrink-0 tabular-nums bg-[#EA580C] text-white rp-keep-white">{badge.text}</span>
                )}
              </button>
            );
          })}
        </div>
      </div>
      {ADMIN_DOMAINS.map((domain) => (
        <div key={domain.id} className="space-y-1">
          <p className="px-2.5 text-[10.5px] font-black uppercase tracking-wider text-[#8FB3D9]">{domain.label}</p>
          <div className="space-y-0.5">
            {domain.items.map((item) => {
              const active = view === item.key && !subViewOpen;
              const badge = badgeForKey(item.key);
              const Icon = item.icon;
              return (
                <button
                  key={item.key}
                  type="button"
                  onClick={() => { open(item.key); if (onSelect) onSelect(); }}
                  className={`w-full flex items-center justify-between gap-2 px-3 py-2.5 md:py-2 rounded-xl text-[13px] md:text-[12.5px] font-bold cursor-pointer transition-colors ${
                    active ? 'bg-[#08203A] text-white rp-keep-white shadow-[inset_3px_0_0_#EA580C]' : 'text-[#C7D8EA] hover:bg-white/10 hover:text-white'
                  }`}
                >
                  <span className="inline-flex items-center gap-2 min-w-0">
                    <Icon className="w-4 h-4 md:w-3.5 md:h-3.5 shrink-0" aria-hidden="true" />
                    <span className="truncate">{item.title}</span>
                  </span>
                  {badge && Number(badge.text) > 0 && (
                    <span className={`px-1.5 py-0.5 rounded-full text-[10px] font-black shrink-0 tabular-nums ${
                      active ? 'bg-white/20 text-white rp-keep-white' : badge.crit ? 'bg-[#DC2626] text-white rp-keep-white' : badge.urgent ? 'bg-[#EA580C] text-white rp-keep-white' : 'bg-white/10 text-[#C7D8EA]'
                    }`}>{badge.text}</span>
                  )}
                </button>
              );
            })}
          </div>
        </div>
      ))}
    </>
  );

  // Settled = approved/verified, matching the server RPCs. Prefer the
  // whole-table RPC total over the loaded (latest 500) slice.
  const settledPayments = payments.filter((x) => ['approved', 'verified'].includes(x.status));
  const approvedRevenueInr = Number(stats?.sales_inr ?? settledPayments.reduce((sum, x) => sum + Number(x.amount || 0), 0));

  return (
    <main className="min-h-screen overflow-x-clip bg-[#FAF9F6] dark:bg-[#0B0E14] text-[#111827] dark:text-[#F8FAFC] pb-24 transition-colors">
      <div className="mx-auto w-full min-w-0 max-w-7xl px-4 sm:px-6 lg:px-8 py-5 sm:py-7 space-y-5">

        {/* Option 1 + 2 Flagship Charcoal Masthead with Global Quick Command Search */}
        <header className="rounded-3xl border border-[#DFE3E8] dark:border-[#252B3B] bg-white dark:bg-[#141822] p-5 sm:p-6 shadow-xs space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <p className="inline-flex items-center gap-1.5 rounded-full bg-[#0B2A4A] px-3 py-1 text-[11px] font-black uppercase tracking-wider text-white rp-keep-white">
                  RailwayPrep Admin Panel
                </p>
                {pendingTotal > 0 && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-rose-50 dark:bg-[#3A1616] border border-rose-200 dark:border-[#7F1D1D] px-2.5 py-0.5 text-[11px] font-bold text-[#BE123C] dark:text-[#FDA4AF]">
                    {pendingTotal} Pending Action{pendingTotal > 1 ? 's' : ''}
                  </span>
                )}
              </div>
              <h1 className="mt-2 font-display text-2xl sm:text-3xl font-black text-[#0B2A4A] dark:text-[#F8FAFC]">
                Admin Panel &amp; CMS 2.0
              </h1>
              <p className="text-sm text-[#475569] dark:text-[#94A3B8] mt-0.5">
                Today first: signups, hot leads, earnings, Live Test, email and support — then every control below.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2 shrink-0">
              <button
                type="button"
                className="min-h-[40px] rounded-xl bg-white dark:bg-[#1C2230] hover:border-[#EA580C] border border-[#DFE3E8] dark:border-[#2A3347] px-3.5 py-2 text-[13px] font-bold text-[#111827] dark:text-[#E2E8F0] cursor-pointer transition-colors"
                onClick={() => { load(); setRefreshTick((t) => t + 1); if (view === 'users') loadCrmPage(); }}
              >
                <RefreshCw className="inline w-4 h-4 mr-1.5" />Refresh All
              </button>
              <button
                type="button"
                disabled={syncingSheets}
                className="min-h-[40px] rounded-xl bg-white/10 hover:bg-white/20 border border-white/15 px-3.5 py-2 text-[13px] font-bold text-white rp-keep-white cursor-pointer transition-colors disabled:opacity-50"
                onClick={syncSheets}
              >
                <Download className="inline w-4 h-4 mr-1.5 text-[#16A34A]" />{syncingSheets ? 'Syncing…' : 'Sync Sheets'}
              </button>
              {onNavigateTab ? (
                <button
                  type="button"
                  className="min-h-[40px] rounded-xl bg-[#EA580C] hover:bg-[#C24E0A] px-4 py-2 text-[13px] font-extrabold text-white rp-keep-white cursor-pointer transition-colors"
                  onClick={() => onNavigateTab('home')}
                >
                  Preview Live Site
                </button>
              ) : null}
            </div>
          </div>

          {/* Global Command Search: Find Student in CRM, Check Payment ID in Payments, or Jump to a module */}
          <div className="flex flex-col md:flex-row md:items-center gap-2.5 pt-1">
            <label className="relative flex-1 block">
              <Search className="w-4 h-4 text-[#64748B] absolute left-3.5 top-1/2 -translate-y-1/2" aria-hidden="true" />
              <input
                type="text"
                value={globalQuery}
                onChange={(e) => setGlobalQuery(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && globalQuery.trim()) {
                    if (studentMatches.length && studentMatches[0].kind === 'student') { open360(studentMatches[0].id, 'Back to Today', studentMatches[0].name); setGlobalQuery(''); }
                    else if (/^pay_|^order_/i.test(globalQuery.trim())) jumpToPaymentQuery(globalQuery.trim());
                    else if (quickModuleMatches.length === 1) { open(quickModuleMatches[0].key); setGlobalQuery(''); }
                    else jumpToCrmUser(globalQuery.trim());
                  }
                }}
                placeholder="Search student by name, email, mobile last 4 or Payment ID…"
                aria-label="Global admin quick search"
                className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-[#F8FAFC] dark:bg-[#0B0E14] border border-[#DFE3E8] dark:border-[#2A3347] text-sm text-[#111827] dark:text-[#F8FAFC] placeholder:text-[#64748B] focus:outline-none focus:border-[#EA580C]"
              />
            </label>
            {globalQuery.trim() && (
              <div className="flex flex-wrap gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => jumpToCrmUser(globalQuery.trim())}
                  className="min-h-[40px] px-3.5 rounded-xl bg-[#EA580C] hover:bg-[#C24E0A] text-white rp-keep-white text-xs font-extrabold cursor-pointer"
                >
                  Find in CRM →
                </button>
                <button
                  type="button"
                  onClick={() => jumpToPaymentQuery(globalQuery.trim())}
                  className="min-h-[40px] px-3.5 rounded-xl bg-white dark:bg-[#1C2230] hover:border-[#EA580C] border border-[#DFE3E8] dark:border-[#2A3347] text-[#111827] dark:text-[#E2E8F0] text-xs font-bold cursor-pointer"
                >
                  Check Payment ID →
                </button>
              </div>
            )}
          </div>

          {studentMatches.length > 0 && (
            <div className="space-y-1.5 pt-1" aria-label="Student search results">
              <span className="text-[11px] font-black uppercase tracking-wider text-[#EA580C]">Students — tap to open Student 360</span>
              <div className="grid sm:grid-cols-2 gap-1.5">
                {studentMatches.map((m) => (
                  <button
                    key={`${m.kind}-${m.id}`}
                    type="button"
                    onClick={() => {
                      if (m.kind === 'student') open360(m.id, 'Back to Today', m.name);
                      else if (m.userId) open360(m.userId, 'Back to Today', m.name);
                      else jumpToPaymentQuery(globalQuery.trim());
                      setGlobalQuery('');
                    }}
                    className="flex items-center justify-between gap-2 rounded-xl border border-[#DFE3E8] dark:border-[#2A3347] bg-[#F8FAFC] dark:bg-[#1A202C] px-3 py-2 text-left cursor-pointer hover:border-[#EA580C] transition-colors"
                  >
                    <span className="min-w-0">
                      <span className="block truncate text-[13px] font-extrabold text-[#111827] dark:text-[#F8FAFC]">{m.name}</span>
                      <span className="block truncate text-[11.5px] text-[#64748B] dark:text-[#94A3B8]">{m.detail}</span>
                    </span>
                    <span className="shrink-0 text-[11px] font-extrabold text-[#EA580C]">{m.kind === 'payment' ? 'Payment · 360 →' : 'Student 360 →'}</span>
                  </button>
                ))}
              </div>
            </div>
          )}

          {quickModuleMatches.length > 0 && (
            <div className="flex flex-wrap items-center gap-1.5 pt-1">
              <span className="text-[11px] font-bold text-[#64748B] dark:text-[#94A3B8] mr-1">Jump to tool:</span>
              {quickModuleMatches.map((m) => (
                <button
                  key={m.key}
                  type="button"
                  onClick={() => { open(m.key); setGlobalQuery(''); }}
                  className="px-2.5 py-1 rounded-full bg-[#F8FAFC] dark:bg-[#1A202C] hover:border-[#EA580C] border border-[#DFE3E8] dark:border-[#2A3347] text-xs font-bold text-[#111827] dark:text-[#E2E8F0] cursor-pointer transition-colors"
                >
                  {m.title} →
                </button>
              ))}
            </div>
          )}
        </header>

        {msg ? (
          <div className="rounded-2xl border border-orange-200 dark:border-[#5C3218] bg-orange-50/80 dark:bg-[#2B1D14] px-4 py-3 text-sm font-bold text-[#111827] dark:text-[#FDBA74] flex items-center justify-between gap-3">
            <span>{msg}</span>
            <button type="button" onClick={() => setMsg('')} className="text-xs underline opacity-80 hover:opacity-100 cursor-pointer shrink-0">Dismiss</button>
          </div>
        ) : null}

        {/* Mobile Domain + Module Switcher (Zero Click-Wall on Phones) */}
        <div className="md:hidden space-y-2.5">
          <button
            type="button"
            onClick={() => setMobileMenuOpen(true)}
            aria-label="Open admin menu"
            aria-expanded={mobileMenuOpen}
            className="w-full min-h-[46px] rounded-xl bg-[#0B2A4A] text-white rp-keep-white px-4 py-2.5 text-sm font-extrabold inline-flex items-center gap-2.5 cursor-pointer shadow-sm active:bg-[#08203A]"
          >
            <Menu className="w-5 h-5 text-[#FB923C]" aria-hidden="true" />
            <span>Admin Menu</span>
            <span className="ml-auto text-[11px] font-bold text-[#8FB3D9] truncate">{view ? (VIEW_META[view]?.title || '') : 'Today'}</span>
          </button>
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 no-scrollbar" aria-label="Pinned daily work">
            {PINNED_ITEMS.map((item) => {
              const active = view === item.key && !subViewOpen;
              const badge = item.key ? badgeForKey(item.key) : null;
              const Icon = item.icon;
              return (
                <button
                  key={item.title}
                  type="button"
                  onClick={() => open(item.key)}
                  className={`px-3 py-2 rounded-xl text-xs font-extrabold border shrink-0 inline-flex items-center gap-1.5 cursor-pointer transition-colors ${
                    active
                      ? 'bg-[#0B2A4A] border-[#0B2A4A] text-white rp-keep-white'
                      : 'bg-white dark:bg-[#141822] border-[#DFE3E8] dark:border-[#252B3B] text-[#0B2A4A] dark:text-[#F8FAFC]'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5 text-[#EA580C]" aria-hidden="true" />
                  <span>{item.title}</span>
                  {badge && Number(badge.text) > 0 && badge.urgent && (
                    <span className="px-1.5 py-0.5 rounded-full text-[10px] font-black bg-[#EA580C] text-white rp-keep-white">{badge.text}</span>
                  )}
                </button>
              );
            })}
          </div>
          <div className="flex items-center gap-2 overflow-x-auto pb-1 no-scrollbar">
            <button
              type="button"
              onClick={() => open(null)}
              className={`px-3.5 py-2 rounded-xl text-xs font-extrabold border shrink-0 cursor-pointer transition-colors ${
                view === null && !subViewOpen
                  ? 'bg-[#EA580C] border-[#EA580C] text-white rp-keep-white'
                  : 'bg-white dark:bg-[#141822] border-[#DFE3E8] dark:border-[#252B3B] text-[#111827] dark:text-[#F8FAFC]'
              }`}
            >
              Overview
            </button>
            {ADMIN_DOMAINS.map((d) => {
              const isActive = d.id === activeMobileDomain;
              return (
                <button
                  key={d.id}
                  type="button"
                  onClick={() => {
                    setActiveMobileDomain(d.id);
                    if (view === null || VIEW_META[view]?.domainId !== d.id) {
                      open(d.items[0].key);
                    }
                  }}
                  className={`px-3.5 py-2 rounded-xl text-xs font-extrabold border shrink-0 cursor-pointer transition-colors ${
                    isActive && view !== null
                      ? 'bg-[#0B2A4A] border-[#0B2A4A] text-white rp-keep-white'
                      : 'bg-white dark:bg-[#141822] border-[#DFE3E8] dark:border-[#252B3B] text-[#111827] dark:text-[#F8FAFC]'
                  }`}
                >
                  {d.label}
                </button>
              );
            })}
          </div>
          {view !== null && (
            <div className="flex items-center gap-1.5 overflow-x-auto pb-1 no-scrollbar">
              {currentMobileGroup.items.map((item) => {
                const active = view === item.key && !subViewOpen;
                const badge = badgeForKey(item.key);
                return (
                  <button
                    key={item.key}
                    type="button"
                    onClick={() => open(item.key)}
                    className={`px-3 py-1.5 rounded-full text-xs font-bold border shrink-0 inline-flex items-center gap-1.5 cursor-pointer transition-colors ${
                      active
                        ? 'bg-[#EA580C] border-[#EA580C] text-white rp-keep-white'
                        : 'bg-white dark:bg-[#141822] border-[#DFE3E8] dark:border-[#252B3B] text-[#475569] dark:text-[#CBD5E1]'
                    }`}
                  >
                    <span>{item.title}</span>
                    {badge && Number(badge.text) > 0 && (
                      <span className={`px-1.5 py-0.5 rounded-full text-[10px] font-black ${badge.crit ? 'bg-[#DC2626] text-white rp-keep-white' : badge.urgent ? 'bg-orange-100 text-[#C24E0A]' : 'bg-slate-100 dark:bg-[#1E2433] text-[#475569] dark:text-slate-300'}`}>
                        {badge.text}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Mobile left slide-in menu (drawer) — same sections as desktop rail */}
        <div className={`md:hidden fixed inset-0 z-[120] ${mobileMenuOpen ? '' : 'pointer-events-none'}`} aria-hidden={!mobileMenuOpen}>
          <button
            type="button"
            aria-label="Close admin menu"
            onClick={() => setMobileMenuOpen(false)}
            className={`absolute inset-0 w-full h-full bg-[#0B2A4A]/60 backdrop-blur-[2px] cursor-pointer transition-opacity duration-300 ${mobileMenuOpen ? 'opacity-100' : 'opacity-0'}`}
          />
          <aside
            aria-label="Admin menu"
            className={`rp-keep-dark absolute left-0 top-0 h-full w-[84vw] max-w-[320px] bg-[#0B2A4A] text-white shadow-2xl flex flex-col transition-transform duration-300 ease-out ${mobileMenuOpen ? 'translate-x-0' : '-translate-x-full'}`}
          >
            <div className="flex items-center justify-between gap-3 px-4 pt-5 pb-3 border-b border-white/10 shrink-0">
              <div className="min-w-0">
                <p className="text-[10.5px] font-black uppercase tracking-wider text-[#8FB3D9]">RailwayPrep</p>
                <p className="text-base font-black text-white rp-keep-white truncate">Admin Menu</p>
              </div>
              <button
                type="button"
                aria-label="Close menu"
                onClick={() => setMobileMenuOpen(false)}
                className="w-10 h-10 shrink-0 rounded-xl bg-white/10 hover:bg-white/20 inline-flex items-center justify-center cursor-pointer"
              >
                <X className="w-5 h-5 text-white" aria-hidden="true" />
              </button>
            </div>
            <nav className="flex-1 overflow-y-auto p-3 space-y-4 pb-8">
              {renderAdminNav(() => setMobileMenuOpen(false))}
            </nav>
          </aside>
        </div>

        {/* Desktop Option 2 Sticky Left-Rail SaaS Workstation + Right Embedded Workspace */}
        <div className="flex flex-col md:flex-row gap-4 xl:gap-6 items-start">

          {/* Sticky Charcoal Left Sidebar (Desktop) */}
          <aside className="hidden md:block w-[224px] xl:w-[268px] shrink-0 sticky top-20" aria-label="Admin domains navigation">
            <nav className="rp-keep-dark rounded-2xl bg-[#0B2A4A] border border-[#12365E] p-3 text-white shadow-sm space-y-4 max-h-[calc(100vh-6rem)] overflow-y-auto">
              {renderAdminNav()}
            </nav>
          </aside>

          {/* Main Right Operations Panel */}
          <div className="flex-1 min-w-0 w-full space-y-5">

            {/* Active Sub-View Context Bar */}
            {(view || subViewOpen) && (
              <div className={`${cardCls} !py-3.5 flex flex-wrap items-center justify-between gap-3`}>
                <div className="min-w-0">
                  <p className="text-[10.5px] font-black uppercase tracking-wider text-[#EA580C] dark:text-[#FB923C]">
                    {student360State
                      ? 'User 360° Profile'
                      : membershipModalUser
                      ? 'Flexible Membership & Ad-Free Override'
                      : drilldownState
                      ? 'Live Drilldown Inspector'
                      : VIEW_META[view]?.domainLabel || 'Admin Module'}
                  </p>
                  <h2 className="text-base sm:text-lg font-black text-[#111827] dark:text-[#F8FAFC] truncate">
                    {student360State
                      ? 'Referrals, Activity, Payments, Login & Device'
                      : membershipModalUser
                      ? `${membershipModalUser.full_name || 'Student'} (${membershipModalUser.email || ''})`
                      : drilldownState
                      ? drilldownState.title
                      : VIEW_META[view]?.title}
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={adminBack}
                  className={ghostCls + ' !min-h-[36px] !py-1.5 !px-3.5 !text-xs inline-flex items-center gap-1.5 shrink-0'}
                >
                  <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
                  {student360State
                    ? (student360State.stack.length > 1
                      ? `Back to ${student360State.stack[student360State.stack.length - 2].name}`
                      : student360State.backLabel)
                    : membershipModalUser
                    ? 'Back to Users CRM'
                    : drilldownState
                    ? (drilldownState.prev ? `Back to ${drilldownState.prev.title}` : drilldownState.backLabel)
                    : 'Admin Overview'}
                </button>
              </div>
            )}

            {/* Option 1 Executive Overview Landing */}
            {!view && !subViewOpen && (
              <>
                <TodayScreen
                  stats={stats}
                  pendingCounts={pc}
                  profiles={profiles}
                  payments={payments}
                  batch1Counts={batch1Counts}
                  refreshTick={refreshTick}
                  onOpen={open}
                  onOpen360={(uid, backLbl, name) => open360(uid, backLbl || 'Back to Today', name)}
                  onDrilldown={openDrilldown}
                  onSyncSheets={syncSheets}
                  syncingSheets={syncingSheets}
                />

                {pending && (
                  pendingTotal > 0 ? (
                    <section
                      aria-label="Pending work needing attention"
                      className={`rounded-2xl border-2 p-4 sm:p-5 shadow-xs ${
                        Number(pending.critical) > 0
                          ? 'border-[#DC2626] bg-rose-50/70 dark:bg-[#221214] ring-2 ring-rose-200 dark:ring-[#7F1D1D]'
                          : 'border-[#EA580C] bg-orange-50/70 dark:bg-[#1E1712] ring-2 ring-orange-200 dark:ring-[#5C3218]'
                      }`}
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <h2 className={`font-display text-lg font-black ${Number(pending.critical) > 0 ? 'text-[#BE123C] dark:text-[#F87171]' : 'text-[#C24E0A] dark:text-[#FDBA74]'}`}>
                          Needs Attention — {pendingTotal} pending
                        </h2>
                        <span className="text-[12px] font-extrabold text-[#475569] dark:text-[#94A3B8]">
                          {Number(pending.critical) > 0 ? `${pending.critical} critical • ` : ''}
                          {Number(pending.urgent) > 0 ? `${pending.urgent} urgent • ` : ''}oldest first
                        </span>
                      </div>
                      <div className="mt-3 flex flex-wrap gap-2">
                        {Object.entries(pc).filter(([, n]) => Number(n) > 0).map(([kind, n]) => (
                          <button
                            key={kind}
                            type="button"
                            onClick={() => open(kindView[kind])}
                            className={`min-h-[38px] rounded-xl px-3.5 py-1.5 text-[12px] font-extrabold text-white rp-keep-white cursor-pointer ${
                              urgencyOf(kind) === 'critical' ? 'bg-[#DC2626] animate-pulse' : 'bg-[#EA580C] hover:bg-[#C24E0A]'
                            }`}
                          >
                            {kindLabel[kind]}: {n}
                          </button>
                        ))}
                      </div>
                      <div className="mt-3 space-y-2">
                        {pendingItems.slice(0, 5).map((item) => (
                          <button
                            key={`${item.kind}-${item.ref}`}
                            type="button"
                            onClick={() => open(kindView[item.kind])}
                            className="flex w-full items-center justify-between gap-3 rounded-xl bg-white dark:bg-[#141822] border border-[#DFE3E8] dark:border-[#252B3B] px-3.5 py-2.5 text-left cursor-pointer hover:border-[#EA580C] transition-colors"
                          >
                            <span className="min-w-0">
                              <span className="block truncate text-sm font-extrabold text-[#111827] dark:text-[#F8FAFC]">{item.title}</span>
                              {item.detail ? <span className="block truncate text-[12px] text-[#475569] dark:text-[#94A3B8]">{item.detail}</span> : null}
                            </span>
                            <span
                              className={`shrink-0 rounded-full px-2.5 py-1 text-[10px] font-black uppercase ${
                                item.urgency === 'critical'
                                  ? 'bg-[#DC2626] text-white rp-keep-white'
                                  : item.urgency === 'urgent'
                                  ? 'bg-[#EA580C] text-white rp-keep-white'
                                  : 'bg-[#F8FAFC] dark:bg-[#1C2230] text-[#475569] dark:text-[#CBD5E1]'
                              }`}
                            >
                              {ageLabel(item)}
                            </span>
                          </button>
                        ))}
                      </div>
                    </section>
                  ) : (
                    <section className="rounded-2xl border border-emerald-200 dark:border-[#1E4631] bg-emerald-50/70 dark:bg-[#0F2419] px-4 py-3 text-sm font-extrabold text-[#15803D] dark:text-[#4ADE80]">
                      All clear — no pending payments, reports, support tickets or queued posts.
                    </section>
                  )
                )}

                <Batch1AttentionStrip counts={batch1Counts} onOpen={() => open('retention')} />

                <section className="grid grid-cols-2 lg:grid-cols-4 gap-3">
                  <Stat
                    label="Total Users"
                    value={stats?.users}
                    sub={`${stats?.pass_pro_users ?? '—'} active Pass Pro${stats?.pending_otp_users != null ? ` • ${stats.pending_otp_users} pending OTP` : ''}`}
                    onClick={() => openDrilldown({ metric: 'total_users', backLabel: 'Admin Home' })}
                  />
                  <Stat
                    label="Tests Attempted"
                    value={stats?.tests_attempted}
                    sub={`${stats?.tests_today ?? '—'} today`}
                    accent="text-[#16A34A] dark:text-[#4ADE80]"
                    onClick={() => openDrilldown({ metric: 'tests_attempted', backLabel: 'Admin Home' })}
                  />
                  <Stat
                    label="Pass Pro Sales"
                    value={stats ? `₹${Number(stats.sales_inr || 0).toLocaleString('en-IN')}` : null}
                    sub={`${pendingPayCount} payment${pendingPayCount === 1 ? '' : 's'} need action`}
                    accent="text-[#0284C7] dark:text-[#38BDF8]"
                    onClick={() => openDrilldown({ metric: 'revenue_total', backLabel: 'Admin Home' })}
                  />
                  <Stat
                    label="Points Balance"
                    value={stats?.points_balance_total}
                    sub={`${stats?.points_issued ?? '—'} points issued`}
                    accent="text-[#7C3AED] dark:text-violet-300"
                    onClick={() => openDrilldown({ metric: 'points_balance', backLabel: 'Admin Home' })}
                  />
                </section>

                <section className="grid md:grid-cols-2 gap-4">
                  <div className={cardCls}>
                    <h2 className="font-extrabold text-[#111827] dark:text-[#F8FAFC] mb-1">Exam Preferences</h2>
                    <p className="text-[11.5px] text-[#475569] dark:text-[#94A3B8] mb-3">Tap any exam bar to open students targeting it.</p>
                    <Bars
                      data={stats?.exam_preferences}
                      empty="No exam preferences saved yet."
                      onBarClick={(k) => openDrilldown({ metric: 'exam_preferences', filter: k, backLabel: 'Admin Home' })}
                    />
                  </div>
                  <div className={cardCls}>
                    <h2 className="font-extrabold text-[#111827] dark:text-[#F8FAFC] mb-1">Answer Key Entries by Exam</h2>
                    <p className="text-[11.5px] text-[#475569] dark:text-[#94A3B8] mb-3">Tap any exam bar to open exact shift entries.</p>
                    <Bars
                      data={stats?.answer_key_by_exam}
                      empty="No answer-key entries yet."
                      onBarClick={(k) => openDrilldown({ metric: 'answer_key_entries', filter: k, backLabel: 'Admin Home' })}
                    />
                  </div>
                </section>

                {/* 5-Domain Quick Access Cards */}
                <section aria-label="Control domains" className="space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h2 className="font-display text-base sm:text-lg font-black text-[#111827] dark:text-[#F8FAFC]">
                      Control Domains (All {ALL_VIEW_ITEMS.length} Live Tools)
                    </h2>
                    <span className="text-xs font-semibold text-[#64748B] dark:text-[#94A3B8]">
                      Click any tool directly — zero nested menus
                    </span>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
                    {ADMIN_DOMAINS.map((domain) => (
                      <div key={domain.id} className={`${cardCls} space-y-3`}>
                        <p className={`text-xs font-black uppercase tracking-wider ${domain.accent}`}>
                          {domain.label}
                        </p>
                        <div className="space-y-1.5">
                          {domain.items.map((item) => {
                            const Icon = item.icon;
                            const badge = badgeForKey(item.key);
                            return (
                              <button
                                key={item.key}
                                type="button"
                                onClick={() => {
                                  if (item.key === 'cms') setCmsInitialKind('daily_quiz');
                                  if (item.key === 'qbank') setPrefillQbank(null);
                                  if (item.key === 'overrides') setPrefillOverride(null);
                                  open(item.key);
                                }}
                                className="w-full flex items-center justify-between gap-2.5 p-2.5 rounded-xl bg-[#F8FAFC] dark:bg-[#1A202C] border border-[#E5E7EB] dark:border-[#2A3244] hover:border-[#EA580C] text-left cursor-pointer transition-colors"
                              >
                                <span className="inline-flex items-center gap-2.5 min-w-0">
                                  <Icon className="w-4 h-4 text-[#EA580C] shrink-0" aria-hidden="true" />
                                  <span className="min-w-0">
                                    <span className="block text-[13px] font-bold text-[#111827] dark:text-[#F8FAFC] truncate">{item.title}</span>
                                    <span className="block text-[11px] text-[#64748B] dark:text-[#94A3B8] truncate">{item.desc}</span>
                                  </span>
                                </span>
                                <span className="inline-flex items-center gap-1.5 shrink-0">
                                  {badge && Number(badge.text) > 0 && (
                                    <span className={`px-2 py-0.5 rounded-full text-[10px] font-black ${badge.crit ? 'bg-[#DC2626] text-white rp-keep-white' : badge.urgent ? 'bg-[#EA580C] text-white rp-keep-white' : 'bg-white dark:bg-[#141822] text-[#475569] dark:text-slate-300 border border-[#DFE3E8] dark:border-[#252B3B]'}`}>
                                      {badge.text}
                                    </span>
                                  )}
                                  <ArrowRight className="w-3.5 h-3.5 text-[#64748B]" aria-hidden="true" />
                                </span>
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    ))}
                  </div>
                </section>
              </>
            )}

            {!subViewOpen && view === 'emaillog' && (
              <section className="space-y-4">
                <div>
                  <h2 className="font-display text-[26px] leading-tight font-black text-[#0B2A4A] dark:text-[#F8FAFC]">Email Log</h2>
                  <p className="text-[12.5px] text-[#475569] dark:text-[#94A3B8]">Every email sent to students · Opens and clicks tracked after the Resend webhook is switched on</p>
                </div>
                <EmailLogPanel onOpen360={(uid, backLbl, name) => open360(uid, backLbl, name)} />
              </section>
            )}
            {!subViewOpen && view === 'leads' && (
              <LeadsScreen profiles={profiles} payments={payments} onOpen={open} onOpen360={(uid, backLbl, name) => open360(uid, backLbl, name)} />
            )}
            {!subViewOpen && view === 'livetest' && (
              <LiveControlScreen refreshTick={refreshTick} onOpen={open} />
            )}
            {!subViewOpen && view === 'backuphealth' && (
              <BackupHealthScreen onOpen={open} onSyncSheets={syncSheets} syncingSheets={syncingSheets} />
            )}
            {!subViewOpen && view === 'entitlements' && (
              <EntitlementsScreen profiles={profiles} refreshTick={refreshTick} onOpen360={(uid, backLbl, name) => open360(uid, backLbl, name)} />
            )}
            {!subViewOpen && view === 'couponcontrol' && (
              <CouponControlScreen setMsg={setMsg} onOpen={open} />
            )}
            {!subViewOpen && view === 'referralcredit' && (
              <ReferralCreditScreen setMsg={setMsg} onOpen360={(uid, backLbl, name) => open360(uid, backLbl, name)} />
            )}

            {/* CMS 2.0 Visual Builder */}
            {!subViewOpen && view === 'cms' && (
              <AdminCmsEditor
                cms={cms}
                user={user}
                busy={busy}
                act={act}
                initialKind={cmsInitialKind}
                inputCls={inputCls}
                btnCls={btnCls}
                ghostCls={ghostCls}
                cardCls={cardCls}
              />
            )}

            {/* Paginated Users CRM + Bulk Operations (Option 3) */}
            {!subViewOpen && view === 'users' && (
              <section className="space-y-3">
                <div className={cardCls + ' space-y-3'}>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p className="text-[11px] font-black uppercase tracking-wider text-[#EA580C] dark:text-[#FB923C]">
                      Showing {crmRows.length} of {crmTotal} users (Page {crmPage + 1}/{crmTotalPages})
                    </p>
                    <div className="flex flex-wrap gap-1.5">
                      {[
                        ['all', 'All Users'],
                        ['pro', 'Pass Pro Active'],
                        ['paid', 'Paid (Ad-Free)'],
                        ['nonpaid_pro', 'Granted/Promo (With Ads)'],
                        ['referral_pro', 'Referral PRO'],
                        ['free', 'Free Plan'],
                      ].map(([k, lbl]) => (
                        <button
                          key={k}
                          className={crmFilter === k ? btnCls + ' !min-h-[34px] !py-1 !px-3 !text-xs' : ghostCls + ' !min-h-[34px] !py-1 !px-3 !text-xs'}
                          onClick={() => { setCrmFilter(k); setCrmPage(0); setSelectedUserIds([]); }}
                        >
                          {lbl}
                        </button>
                      ))}
                    </div>
                  </div>
                  <label className="relative block">
                    <Search className="absolute left-3.5 top-3 w-4 h-4 text-[#64748B]" />
                    <input className={inputCls + ' pl-10'} placeholder="Search by name, email, phone or referral code..." value={crmQuery} onChange={(e) => { setCrmQuery(e.target.value); setCrmPage(0); setSelectedUserIds([]); }} />
                  </label>
                  <div className="grid grid-cols-2 lg:grid-cols-4 gap-2">
                    <select aria-label="Invite filter" className={inputCls + ' !py-2 !text-xs'} value={crmInvitedFilter} onChange={(e) => { setCrmInvitedFilter(e.target.value); setCrmPage(0); setSelectedUserIds([]); }}>
                      <option value="all">Invited: All</option>
                      <option value="invited">Joined via invite</option>
                      <option value="organic">Joined directly</option>
                      <option value="inviter">Has invited others</option>
                    </select>
                    <select aria-label="Activity filter" className={inputCls + ' !py-2 !text-xs'} value={crmActivityFilter} onChange={(e) => { setCrmActivityFilter(e.target.value); setCrmPage(0); setSelectedUserIds([]); }}>
                      <option value="all">Activity: All</option>
                      <option value="active7">Active in last 7 days</option>
                      <option value="inactive30">Inactive 30+ days</option>
                    </select>
                    <select aria-label="Sort users" className={inputCls + ' !py-2 !text-xs'} value={crmSort} onChange={(e) => { setCrmSort(e.target.value); setCrmPage(0); }}>
                      <option value="newest">Sort: Newest first</option>
                      <option value="invites">Sort: Most invites</option>
                      <option value="tests">Sort: Most tests</option>
                      <option value="last_active">Sort: Recently active</option>
                    </select>
                    <p className="text-[11px] font-bold text-[#64748B] dark:text-[#94A3B8] self-center">Tap any user card to open the full 360° profile.</p>
                  </div>
                  <div className="flex flex-wrap items-center justify-between gap-2 pt-1 text-xs">
                    <button type="button" className={ghostCls + ' !min-h-[32px] !py-1 !px-3 !text-xs'} onClick={toggleSelectAllVisible} disabled={!crmRows.length}>
                      {crmRows.length > 0 && crmRows.every((r) => selectedUserIds.includes(r.id)) ? 'Deselect Page' : `Select All Visible (${crmRows.length})`}
                    </button>
                    {selectedUserIds.length > 0 && (
                      <div className="flex items-center gap-2">
                        <span className="font-black text-[#EA580C]">{selectedUserIds.length} user(s) selected</span>
                        <button type="button" className="text-[11px] font-bold text-[#64748B] underline cursor-pointer" onClick={() => setSelectedUserIds([])}>Clear</button>
                      </div>
                    )}
                  </div>
                </div>

                {selectedUserIds.length > 0 && (
                  <div className="rounded-2xl border-2 border-[#EA580C] bg-orange-50/70 dark:bg-[#1E1712] p-4 shadow-xs space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <p className="text-xs font-black uppercase tracking-wider text-[#EA580C]">
                        Bulk Operation — {selectedUserIds.length} Selected Student{selectedUserIds.length > 1 ? 's' : ''}
                      </p>
                      <button type="button" className="text-xs font-bold text-[#64748B] hover:text-[#111827] dark:hover:text-white cursor-pointer" onClick={() => setSelectedUserIds([])}>Close</button>
                    </div>
                    <div className="grid sm:grid-cols-3 gap-2">
                      <select className={inputCls} value={bulkForm.action} onChange={(e) => setBulkForm((s) => ({ ...s, action: e.target.value }))}>
                        <option value="add_points">Add / Deduct Points</option>
                        <option value="grant_pass">Grant Pass Pro (Batch)</option>
                        <option value="revoke_pass">Revoke Pass Pro (Batch)</option>
                        <option value="notify">Send Targeted Bell Notification</option>
                      </select>
                      {bulkForm.action === 'add_points' && (
                        <input type="number" className={inputCls} placeholder="Points delta (e.g. 50)" value={bulkForm.value} onChange={(e) => setBulkForm((s) => ({ ...s, value: Number(e.target.value) }))} />
                      )}
                      {bulkForm.action === 'grant_pass' && (
                        <>
                          <input type="number" className={inputCls} placeholder="Days (e.g. 30)" value={bulkForm.value} onChange={(e) => setBulkForm((s) => ({ ...s, value: Number(e.target.value) }))} />
                          <select className={inputCls} value={bulkForm.plan} onChange={(e) => setBulkForm((s) => ({ ...s, plan: e.target.value, adFree: e.target.value === 'paid' || e.target.value === 'maha_pack_vip' }))}>
                            <option value="admin_grant">Admin Grant (With Ads Default)</option>
                            <option value="paid">Paid Pass Pro (Ad-Free Default)</option>
                            <option value="coupon">Coupon Pass</option>
                          </select>
                        </>
                      )}
                      {bulkForm.action === 'notify' && (
                        <>
                          <input className={inputCls} placeholder="Notification title *" value={bulkForm.title} onChange={(e) => setBulkForm((s) => ({ ...s, title: e.target.value }))} />
                          <input className={inputCls} placeholder="Optional link (e.g. /mock-tests)" value={bulkForm.link} onChange={(e) => setBulkForm((s) => ({ ...s, link: e.target.value }))} />
                        </>
                      )}
                    </div>
                    {bulkForm.action === 'notify' && (
                      <textarea rows={2} className={inputCls} placeholder="Notification message body..." value={bulkForm.body} onChange={(e) => setBulkForm((s) => ({ ...s, body: e.target.value }))} />
                    )}
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      {bulkForm.action === 'grant_pass' ? (
                        <label className="flex items-center gap-2 text-xs font-bold text-[#111827] dark:text-[#F8FAFC] cursor-pointer">
                          <input type="checkbox" className="accent-[#EA580C] w-4 h-4" checked={Boolean(bulkForm.adFree)} onChange={(e) => setBulkForm((s) => ({ ...s, adFree: e.target.checked }))} />
                          Ad-Free Override for batch
                        </label>
                      ) : <span />}
                      <button
                        type="button"
                        className={btnCls + ' !min-h-[38px] !py-1.5 !text-xs'}
                        disabled={busy === 'bulk-action'}
                        onClick={() => act('bulk-action', async () => {
                          const { data, error } = await supabase.rpc('admin_bulk_action', {
                            p_user_ids: selectedUserIds,
                            p_action: bulkForm.action,
                            p_value: Number(bulkForm.value || 0),
                            p_plan: bulkForm.plan || 'admin_grant',
                            p_ad_free: Boolean(bulkForm.adFree),
                            p_title: bulkForm.title || '',
                            p_body: bulkForm.body || '',
                            p_link: bulkForm.link || null,
                          });
                          if (error) throw error;
                          setSelectedUserIds([]);
                          return data;
                        }, `Bulk action (${bulkForm.action}) applied to ${selectedUserIds.length} user(s).`)}
                      >
                        Apply to {selectedUserIds.length} Selected
                      </button>
                    </div>
                  </div>
                )}

                {crmLoading && <div className={cardCls}><p className="text-sm text-[#475569] dark:text-[#94A3B8]">Querying directory…</p></div>}

                {!crmLoading && crmRows.map((p) => {
                  const adFree = isAdFreeUser(p);
                  const isSelected = selectedUserIds.includes(p.id);
                  return (
                    <div key={p.id} role="button" tabIndex={0} aria-label={`Open 360 profile of ${p.full_name || p.email}`}
                      onClick={() => open360(p.id, 'Users CRM', p.full_name || p.email)}
                      onKeyDown={(e) => { if (e.key === 'Enter') open360(p.id, 'Users CRM', p.full_name || p.email); }}
                      className={`${cardCls} space-y-3 cursor-pointer hover:border-[#EA580C] transition-colors ${isSelected ? '!border-[#EA580C] ring-1 ring-[#EA580C]/40' : ''}`}>
                      <div className="flex flex-wrap justify-between gap-3">
                        <div className="min-w-0 flex items-start gap-2.5">
                          <input
                            type="checkbox"
                            aria-label={`Select ${p.full_name || p.email}`}
                            className="mt-1 w-4 h-4 accent-[#EA580C] shrink-0 cursor-pointer"
                            checked={isSelected}
                            onClick={(e) => e.stopPropagation()}
                            onChange={() => toggleSelectUser(p.id)}
                          />
                          <div className="min-w-0">
                            <div className="flex flex-wrap items-center gap-2">
                              <h3 className="font-extrabold text-[#111827] dark:text-[#F8FAFC] truncate">{p.full_name || 'Student'}</h3>
                              <span className={`rounded-full px-2.5 py-0.5 text-[10px] font-black uppercase ${p.is_pass_pro ? 'bg-[#181B22] text-white rp-keep-white' : 'bg-[#F8FAFC] dark:bg-[#1C2230] text-[#475569] dark:text-[#94A3B8] border border-[#DFE3E8] dark:border-[#252B3B]'}`}>
                                {p.pass_pro_plan || (p.is_pass_pro ? 'Pass Pro' : 'Free')}
                              </span>
                              <span className={`rounded-full px-2.5 py-0.5 text-[10px] font-black uppercase ${adFree ? 'bg-emerald-50 dark:bg-[#0F2419] text-[#15803D] dark:text-[#4ADE80]' : 'bg-orange-50 dark:bg-[#2B1D14] text-[#C24E0A] dark:text-[#FDBA74]'}`}>
                                {adFree ? 'Ad-Free ✓' : 'Ads Shown'}
                              </span>
                              <AdminVerifiedBadge row={p} />
                            </div>
                            <p className="text-[13px] text-[#475569] dark:text-[#94A3B8] break-all mt-0.5">{p.email}</p>
                            <p className="text-[12px] text-[#64748B] dark:text-[#94A3B8] mt-1">
                              Exams: {(p.exam_preferences || []).join(', ') || p.target_exam || 'Not selected'}
                              {p.is_pass_pro && p.pass_pro_expires_at ? ` • Expiry: ${new Date(p.pass_pro_expires_at).toLocaleDateString('en-IN')}` : ''}
                              {p.paid_until && new Date(p.paid_until) > new Date() ? ` • Ad-Free until ${new Date(p.paid_until).toLocaleDateString('en-IN')}` : ''}
                              {' '}• Ref: {p.referral_code || '-'} ({p.referral_count || 0} invites) • Joined: {formatIstDateTime(p.created_at)}
                              {p.attempts_count != null ? ` • ${p.attempts_count} tests` : ''}
                              {p.last_seen ? ` • Last active: ${formatIstDateTime(p.last_seen)}` : ''}
                              {p.inviter_name || p.inviter_email ? ` • Invited by: ${p.inviter_name || p.inviter_email}` : ''}
                            </p>
                          </div>
                        </div>
                        <div className="flex flex-wrap gap-2 items-start" onClick={(e) => e.stopPropagation()}>
                          <button className={ghostCls + ' !min-h-[36px] !py-1.5 !px-3 !text-xs'} disabled={busy === p.id} onClick={() => act(p.id, async () => { const { error } = await supabase.rpc('admin_set_membership', { p_user_id: p.id, p_days: 30, p_plan: 'admin_grant', p_ad_free: false, p_note: 'quick_30d_ads' }); if (error) throw error; }, 'Granted 30d Admin Pass (With Ads).')}>+30d (Ads)</button>
                          <button className={ghostCls + ' !min-h-[36px] !py-1.5 !px-3 !text-xs'} disabled={busy === p.id} onClick={() => act(p.id, async () => { const { error } = await supabase.rpc('admin_set_membership', { p_user_id: p.id, p_days: 365, p_plan: 'admin_grant', p_ad_free: false, p_note: 'quick_1yr_ads' }); if (error) throw error; }, 'Granted 1Yr Admin Pass (With Ads).')}>+1Yr (Ads)</button>
                          <button
                            className={adFree ? ghostCls + ' !min-h-[36px] !py-1.5 !px-3 !text-xs' : btnCls + ' !min-h-[36px] !py-1.5 !px-3 !text-xs'}
                            disabled={busy === p.id}
                            onClick={() => {
                              const isFreeUser = !p.is_pass_pro || !p.pass_pro_plan || p.pass_pro_plan === 'free';
                              if (!adFree && isFreeUser) {
                                // Server grants 365 days when enabling ad-free on a
                                // free account — never do that silently from a
                                // toggle labelled only "Enable Ad-Free".
                                setMsg('This student is on Free plan. Enabling Ad-Free would also grant 365 days Pass Pro. Use Custom Plan to grant days explicitly, or +30d/+1Yr buttons.');
                                return;
                              }
                              act(p.id, async () => {
                                const { error } = await supabase.rpc('admin_set_membership', { p_user_id: p.id, p_days: 0, p_plan: p.pass_pro_plan, p_ad_free: !adFree, p_note: 'toggle_ad_free' });
                                if (error) throw error;
                              }, adFree ? 'Ads enabled for this user.' : 'Ad-Free enabled for this user.');
                            }}
                          >
                            {adFree ? 'Set Ads ON' : 'Enable Ad-Free'}
                          </button>
                          <button className={ghostCls + ' !min-h-[36px] !py-1.5 !px-3 !text-xs'} onClick={() => openMembershipCustom(p)}>
                            <SlidersHorizontal className="inline w-3.5 h-3.5 mr-1" />Custom Plan
                          </button>
                          <button className={ghostCls + ' !min-h-[36px] !py-1.5 !px-3 !text-xs'} onClick={() => open360(p.id, 'Users CRM', p.full_name || p.email)}>
                            <Eye className="inline w-3.5 h-3.5 mr-1" />360° View
                          </button>
                          <button className={ghostCls + ' !min-h-[36px] !py-1.5 !px-3 !text-xs'} disabled={busy === p.id} onClick={() => act(p.id, async () => { const { error } = await supabase.rpc('admin_adjust_points', { p_user_id: p.id, p_delta: 100, p_reason: 'admin_bonus' }); if (error) throw error; }, '100 points added.')}>+100 Pts</button>
                          <button className={ghostCls + ' !min-h-[36px] !py-1.5 !px-3 !text-xs !text-[#DC2626] dark:!text-[#FDA4AF]'} disabled={busy === p.id} onClick={() => act(p.id, async () => { const { error } = await supabase.rpc('admin_set_membership', { p_user_id: p.id, p_days: -3650, p_plan: 'free', p_ad_free: false, p_note: 'revoke' }); if (error) throw error; }, 'Pass Pro revoked.')}>Revoke</button>
                        </div>
                      </div>
                    </div>
                  );
                })}

                {!crmLoading && !crmRows.length && (
                  <div className={cardCls}><p className="text-sm text-[#475569] dark:text-[#94A3B8]">No users match this filter.</p></div>
                )}

                <div className="flex items-center justify-between gap-3 pt-1">
                  <button className={ghostCls} disabled={crmPage === 0 || crmLoading} onClick={() => { setCrmPage((p) => Math.max(0, p - 1)); setSelectedUserIds([]); }}>Prev Page</button>
                  <span className="text-xs font-bold text-[#475569] dark:text-[#94A3B8]">Page {crmPage + 1} of {crmTotalPages}</span>
                  <button className={ghostCls} disabled={crmPage + 1 >= crmTotalPages || crmLoading} onClick={() => { setCrmPage((p) => p + 1); setSelectedUserIds([]); }}>Next Page</button>
                </div>
              </section>
            )}

            {/* Payments: Razorpay auto-activates; only paid-but-not-activated rows need action */}
            {!subViewOpen && view === 'payments' && (
              <section className="space-y-4">
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                  <Stat label="Activation Pending" value={pendingPayCount} sub="Paid on Razorpay, Pass not active yet" accent="text-[#EA580C]" onClick={() => setPayFilter('pending')} hint="View activation pending →" />
                  <Stat label="Approved Sales" value={`₹${approvedRevenueInr.toLocaleString('en-IN')}`} sub={`${settledPayments.length} paid transactions${payments.length >= 500 ? ' (latest 500 loaded)' : ''}`} accent="text-[#16A34A] dark:text-[#4ADE80]" onClick={() => open('revenue')} hint="Open Revenue Ledger →" />
                  <Stat label="Live Telemetry" value="15m Pulse" sub="Active students & today earnings" accent="text-[#0284C7] dark:text-[#38BDF8]" onClick={() => open('live')} hint="Open Live Pulse →" />
                  <Stat label="Possible Duplicate Charges" value={duplicateSuspectIds.size} sub={duplicateSuspectIds.size ? 'Second approved payment within 7 days — refund check needed' : 'No double-charge suspects'} accent={duplicateSuspectIds.size ? 'text-[#DC2626] dark:text-[#F87171]' : 'text-[#16A34A] dark:text-[#4ADE80]'} onClick={() => setPayFilter('duplicates')} hint="View duplicates →" />
                </div>

                <div className={cardCls + ' space-y-3'}>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap gap-1.5">
                      {[
                        ['all', `All (${payments.length})`],
                        ['pending', `Action Needed (${pendingPayCount})`],
                        ['approved', 'Approved'],
                        ['incomplete', `Incomplete (${incompletePayCount})`],
                        ['rejected', 'Rejected'],
                        ['duplicates', `Duplicates (${duplicateSuspectIds.size})`],
                      ].map(([k, lbl]) => (
                        <button
                          key={k}
                          className={payFilter === k ? btnCls + ' !min-h-[34px] !py-1 !px-3 !text-xs' : ghostCls + ' !min-h-[34px] !py-1 !px-3 !text-xs'}
                          onClick={() => setPayFilter(k)}
                        >
                          {lbl}
                        </button>
                      ))}
                    </div>
                    <div className="flex flex-wrap gap-2">
                      <button className={ghostCls + ' !min-h-[34px] !py-1 !px-3 !text-xs'} onClick={() => exportIncomeProofCsv(payments, profiles)}>
                        <Download className="inline w-3.5 h-3.5 mr-1" />Export CSV
                      </button>
                    </div>
                  </div>
                  <label className="relative block">
                    <Search className="w-4 h-4 text-[#64748B] absolute left-3.5 top-1/2 -translate-y-1/2" aria-hidden="true" />
                    <input
                      type="text"
                      value={payQuery}
                      onChange={(e) => setPayQuery(e.target.value)}
                      placeholder="Filter payments by email, Payment ID, Order ID, or plan..."
                      aria-label="Filter payments"
                      className={inputCls + ' pl-10'}
                    />
                  </label>
                </div>

                <AbandonedLeadsPanel cardCls={cardCls} ghostCls={ghostCls} act={act} />

                {filteredPayments.map((p) => {
                  const paymentIdKey = String(p.utr_or_payment_id || '').trim().toUpperCase();
                  const dupCount = paymentIdKey && !paymentIdKey.startsWith('ORDER_') ? (paymentIdCounts[paymentIdKey] || 0) : 0;
                  const payState = classifyPayment(p);
                  const payRef = paymentReference(p);
                  return (
                    <div key={p.id} className={cardCls}>
                      <div className="flex flex-wrap justify-between gap-3">
                        <div>
                          <div className="flex flex-wrap items-center gap-2">
                            <h3 className="font-extrabold text-[#111827] dark:text-[#F8FAFC]">₹{p.amount} • {p.plan_key || 'Pass Pro'}</h3>
                            {duplicateSuspectIds.has(String(p.id)) && (
                              <span className="inline-flex items-center gap-1 rounded-full bg-rose-600 px-2 py-0.5 text-[10px] font-black uppercase text-white">
                                <AlertTriangle className="w-3 h-3" />Possible Duplicate — Refund Check
                              </span>
                            )}
                            {dupCount > 1 && (
                              <span className="inline-flex items-center gap-1 rounded-full bg-rose-50 dark:bg-[#3A1616] px-2 py-0.5 text-[10px] font-black uppercase text-[#DC2626] dark:text-[#F87171]">
                                <AlertTriangle className="w-3 h-3" />Duplicate Payment ID ({dupCount}x)
                              </span>
                            )}
                          </div>
                          <p className="text-[13px] text-[#475569] dark:text-[#94A3B8] break-all mt-0.5">
                            {p.user_email} • {payRef.label}: <span className="font-mono">{payRef.value}</span>
                            {p.payment_method ? ` • ${p.payment_method === 'razorpay' ? 'Razorpay' : p.payment_method}` : ''}
                          </p>
                          <p className={`text-[12px] font-bold uppercase mt-0.5 ${payState.actionable ? 'text-[#EA580C]' : payState.kind === 'approved' ? 'text-[#16A34A] dark:text-[#4ADE80]' : 'text-[#64748B] dark:text-[#94A3B8]'}`}>{payState.label} • {new Date(p.created_at).toLocaleString('en-IN')}</p>
                          {(payState.kind === 'incomplete_checkout' || payState.kind === 'checkout_in_progress' || payState.kind === 'expired') && (
                            <p className="text-[12px] text-[#64748B] dark:text-[#94A3B8] mt-0.5">Checkout was not completed — no payment was received, so no action is needed. The student can pay again anytime.</p>
                          )}
                          {payState.kind === 'failed' && (
                            <p className="text-[12px] text-[#64748B] dark:text-[#94A3B8] mt-0.5">Payment failed at Razorpay — no action needed. Any deducted amount is auto-refunded by the bank.</p>
                          )}
                          {duplicateSuspectIds.has(String(p.id)) && (
                            <p className="text-[12px] font-bold text-[#DC2626] dark:text-[#F87171] mt-0.5">This student already had an approved payment for the same plan within 7 days. If this was not a deliberate renewal, refund this payment from Razorpay and mark it refunded here.</p>
                          )}
                          {payState.kind === 'pending_activation' && (
                            <p className="text-[12px] text-[#64748B] dark:text-[#94A3B8] mt-0.5">Payment received but Pass is not active yet. Activate Pass now, or it will auto-activate via webhook.</p>
                          )}
                        </div>
                        {payState.actionable && (
                          <div className="flex gap-2">
                            <button className={btnCls} disabled={busy === p.id} onClick={() => act(p.id, async () => { const { error } = await supabase.rpc('admin_verify_payment', { p_payment_id: p.id, p_approve: true }); if (error) throw error; }, 'Payment approved and Pass Pro activated.')}><CheckCircle2 className="inline w-4 h-4 mr-1" />Activate Pass</button>
                          </div>
                        )}
                        {p.status === 'approved' && (
                          <div className="flex flex-wrap items-center gap-2 self-start">
                            {rollbackConfirmId === p.id ? (
                              <>
                                <button
                                  className="min-h-[36px] rounded-xl bg-[#DC2626] hover:bg-[#B91C1C] px-3 py-1.5 text-xs font-extrabold text-white rp-keep-white cursor-pointer"
                                  disabled={busy === p.id}
                                  onClick={() => act(p.id, async () => {
                                    const { error } = await supabase.rpc('admin_rollback_payment', { p_payment_id: p.id, p_revoke_pro: true, p_status: 'refunded' });
                                    if (error) throw error;
                                    setRollbackConfirmId(null);
                                  }, 'Payment marked refunded & Pass Pro revoked.')}
                                >
                                  Confirm Refund &amp; Revoke
                                </button>
                                <button className={ghostCls + ' !min-h-[36px] !py-1 !px-3 !text-xs'} onClick={() => setRollbackConfirmId(null)}>Cancel</button>
                              </>
                            ) : (
                              <button
                                className={ghostCls + ' !min-h-[36px] !py-1.5 !px-3 !text-xs !text-[#DC2626] dark:!text-[#FDA4AF]'}
                                onClick={() => setRollbackConfirmId(p.id)}
                              >
                                <RotateCcw className="inline w-3.5 h-3.5 mr-1" />Refund / Rollback
                              </button>
                            )}
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })}
                {!filteredPayments.length && <div className={cardCls}><p className="text-sm text-[#475569] dark:text-[#94A3B8]">No payments match this filter.</p></div>}
              </section>
            )}

            {!subViewOpen && view === 'revenue' && (
              <AdminRevenueLedger
                payments={payments}
                profiles={profiles}
                cardCls={cardCls}
                ghostCls={ghostCls}
                onOpen360={(uid, name = '') => open360(uid, 'Back to Revenue Ledger', name)}
                onOpenPayments={() => open('payments')}
              />
            )}

            {/* Question Error Queue & Contributions */}
            {!subViewOpen && (view === 'reports' || view === 'contributions') && (
              <section className="space-y-3">
                {(view === 'reports' ? openReports : contributions).map((r) => (
                  <div key={r.id} className={cardCls}>
                    <p className="text-[11px] font-black uppercase text-[#EA580C]">{r.issue_type} • {r.status}</p>
                    <h3 className="font-extrabold text-[#111827] dark:text-[#F8FAFC] mt-0.5">{r.question_preview || r.shift_title || 'Report'}</h3>
                    <p className="text-[13px] text-[#475569] dark:text-[#94A3B8] whitespace-pre-wrap mt-1">{r.issue_note || ''}</p>
                    <p className="text-[12px] text-[#64748B] dark:text-[#94A3B8] mt-1">{r.reporter_email || 'Guest'} • {new Date(r.created_at).toLocaleString('en-IN')}</p>
                    <div className="flex flex-wrap gap-2 mt-3">
                      {view === 'reports' && (
                        <>
                          <button
                            className={btnCls + ' !min-h-[38px] !py-1.5 !text-xs'}
                            onClick={() => {
                              setPrefillQbank({
                                // Preview may be truncated and the note is the
                                // student's complaint, not an explanation —
                                // do not silently save either as content.
                                question: r.question_preview || r.shift_title || '',
                                source_ref: r.question_uid || r.id || '',
                                explanation: '',
                                exam: r.exam || 'RRB',
                              });
                              open('qbank');
                            }}
                          >
                            <Wrench className="inline w-3.5 h-3.5 mr-1" />Add Corrected Copy to QBank →
                          </button>
                          <button
                            className={ghostCls + ' !min-h-[38px] !py-1.5 !text-xs'}
                            onClick={() => {
                              setPrefillOverride({
                                // Canonical UID the reader matches: testId::qNo
                                // (reports store testId_qId, which never matched).
                                question_uid: r.test_id && r.question_no ? `${r.test_id}::${r.question_no}` : (r.question_uid || ''),
                                test_id: r.test_id || '',
                                question_no: r.question_no ?? '',
                                question_en: r.question_preview || r.shift_title || '',
                                explanation_en: '',
                              });
                              open('overrides');
                            }}
                          >
                            Live Static Override →
                          </button>
                        </>
                      )}
                      {view === 'contributions' && r.reporter_id && [10, 20, 30].map((pts) => (
                        <button key={pts} className={ghostCls} onClick={() => act(r.id + pts, async () => { const { error } = await supabase.rpc('award_contribution_points', { p_report_id: r.id, p_points: pts }); if (error) throw error; }, `${pts} points awarded.`)}>Award {pts}</button>
                      ))}
                      <button className={ghostCls} onClick={() => act(r.id, async () => { const { error } = await supabase.from('question_reports').update({ status: 'resolved', resolved_at: new Date().toISOString() }).eq('id', r.id); if (error) throw error; }, 'Marked resolved.')}>Resolve</button>
                      <button className={ghostCls} onClick={() => act(r.id, async () => { const { error } = await supabase.from('question_reports').update({ status: 'dismissed', resolved_at: new Date().toISOString() }).eq('id', r.id); if (error) throw error; }, 'Dismissed.')}>Dismiss</button>
                    </div>
                  </div>
                ))}
                {!(view === 'reports' ? openReports : contributions).length && <div className={cardCls}><p className="text-sm text-[#475569] dark:text-[#94A3B8]">Nothing here yet.</p></div>}
              </section>
            )}

            {/* Answer Key Data */}
            {!subViewOpen && view === 'akdata' && (
              <section className="space-y-4">
                <div className="grid md:grid-cols-2 gap-4">
                  <div className={cardCls}>
                    <h2 className="font-extrabold text-[#111827] dark:text-[#F8FAFC] mb-1">Entries by Exam</h2>
                    <p className="text-[11px] text-[#475569] dark:text-[#94A3B8] mb-3">Tap any exam bar to open individual entries.</p>
                    <Bars
                      data={stats?.answer_key_by_exam}
                      empty="No entries yet."
                      onBarClick={(k) => openDrilldown({ metric: 'answer_key_entries', filter: k, backLabel: 'Answer Key Data' })}
                    />
                  </div>
                  <Stat
                    label="Total Answer Key Entries"
                    value={stats?.answer_key_entries}
                    sub="Aggregate + anonymous shift score logs"
                    onClick={() => openDrilldown({ metric: 'answer_key_entries', filter: '', backLabel: 'Answer Key Data' })}
                  />
                </div>
              </section>
            )}

            {/* Site Settings, Dynamic Pricing & Maintenance Strip */}
            {!subViewOpen && view === 'settings' && (
              <section className="grid lg:grid-cols-2 gap-4 items-start">
                <div className={cardCls + ' space-y-3'}>
                  <h2 className="font-extrabold text-[#111827] dark:text-[#F8FAFC]">Site Announcement Strip</h2>
                  <textarea className={inputCls} rows={3} placeholder="Announcement text shown at top of Homepage" value={announcement} onChange={(e) => setAnnouncement(e.target.value)} />
                  <button className={btnCls} onClick={() => saveSetting('announcement', { text: announcement, active: Boolean(announcement.trim()) })}>Save Announcement</button>
                </div>
                <div className={cardCls + ' space-y-3'}>
                  <h2 className="font-extrabold text-[#111827] dark:text-[#F8FAFC]">Homepage Offer Headline</h2>
                  <input className={inputCls} placeholder="Banner headline" value={bannerTitle} onChange={(e) => setBannerTitle(e.target.value)} />
                  <button className={btnCls} onClick={() => saveSetting('home_banner', { title: bannerTitle, active: Boolean(bannerTitle.trim()) })}>Save Banner</button>
                  <p className="text-[12px] text-[#475569] dark:text-[#94A3B8]">Shown in the Homepage notice board rotation (Pass Pro offer headlines are already covered by the built-in offer board and will not repeat).</p>
                </div>
                <div className={cardCls + ' space-y-3'}>
                  <h2 className="font-extrabold text-[#111827] dark:text-[#F8FAFC]">Display Price Override &amp; Flash Sale Badge</h2>
                  <p className="text-[12px] text-[#B45309] dark:text-[#FBBF24] font-bold">Display only: this changes the price shown on pricing/checkout screens. The actual Razorpay charge stays base ₹99 / pay ₹49 (Maha Pack ₹149) until server pricing is changed — keep display at 99 / 149 unless you are running a matching offer.</p>
                  <label className="flex items-center gap-2 text-xs font-bold text-[#111827] dark:text-[#F8FAFC] cursor-pointer">
                    <input type="checkbox" className="accent-[#EA580C] w-4 h-4" checked={Boolean(pricingForm.active)} onChange={(e) => setPricingForm((s) => ({ ...s, active: e.target.checked }))} />
                    Enable Live Price Override in Checkout Modal
                  </label>
                  <div className="grid sm:grid-cols-3 gap-2">
                    <input type="number" className={inputCls} placeholder="Pass Pro ₹" value={pricingForm.passProPrice} onChange={(e) => setPricingForm((s) => ({ ...s, passProPrice: e.target.value }))} />
                    <input type="number" className={inputCls} placeholder="Maha Pack ₹" value={pricingForm.mahaPackPrice} onChange={(e) => setPricingForm((s) => ({ ...s, mahaPackPrice: e.target.value }))} />
                    <input className={inputCls} placeholder="Badge (FLASH SALE)" value={pricingForm.flashBadge} onChange={(e) => setPricingForm((s) => ({ ...s, flashBadge: e.target.value }))} />
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <button
                      className={btnCls}
                      onClick={() => {
                        const pass = Number(pricingForm.passProPrice);
                        const maha = Number(pricingForm.mahaPackPrice);
                        if (!Number.isFinite(pass) || pass < 19 || pass > 999) { setMsg('Error: Pass Pro display price must be between ₹19 and ₹999 (below ₹19 is ignored by the site).'); return; }
                        if (!Number.isFinite(maha) || maha < 49 || maha > 1999) { setMsg('Error: Maha Pack display price must be between ₹49 and ₹1,999 (below ₹49 is ignored by the site).'); return; }
                        saveSetting('pricing_config', {
                          active: Boolean(pricingForm.active),
                          passProPrice: pass,
                          mahaPackPrice: maha,
                          flashBadge: pricingForm.flashBadge.trim() || '1 YR + 6M FREE',
                        }, 'Display pricing saved. Actual Razorpay charge is unchanged (base ₹99 / pay ₹49).');
                      }}
                    >
                      Save Dynamic Pricing
                    </button>
                    <button
                      className={ghostCls}
                      onClick={() => {
                        setPricingForm((s) => ({ ...s, active: false }));
                        saveSetting('pricing_config', {
                          active: false,
                          passProPrice: Number(pricingForm.passProPrice) || 99,
                          mahaPackPrice: Number(pricingForm.mahaPackPrice) || 149,
                          flashBadge: pricingForm.flashBadge.trim() || '1 YR + 6M FREE',
                        });
                      }}
                    >
                      Disable Sale
                    </button>
                  </div>
                </div>
                <div className={cardCls + ' space-y-3'}>
                  <h2 className="font-extrabold text-[#111827] dark:text-[#F8FAFC]">Sitewide Maintenance / Emergency Notice</h2>
                  <label className="flex items-center gap-2 text-xs font-bold text-[#111827] dark:text-[#F8FAFC] cursor-pointer">
                    <input type="checkbox" className="accent-[#EA580C] w-4 h-4" checked={Boolean(maintenanceForm.enabled)} onChange={(e) => setMaintenanceForm((s) => ({ ...s, enabled: e.target.checked }))} />
                    Show Live Saffron Strip Across Entire Portal
                  </label>
                  <textarea rows={2} className={inputCls} placeholder="e.g. Server maintenance tonight 11:30 PM - 11:45 PM IST." value={maintenanceForm.message} onChange={(e) => setMaintenanceForm((s) => ({ ...s, message: e.target.value }))} />
                  <button className={btnCls} onClick={() => saveSetting('maintenance', { enabled: Boolean(maintenanceForm.enabled), message: maintenanceForm.message.trim() })}>
                    Save Maintenance Notice
                  </button>
                </div>
              </section>
            )}

            {/* Ledger & ITR Exports */}
            {!subViewOpen && view === 'ledger' && (
              <section className="space-y-4">
                <section className="grid grid-cols-2 lg:grid-cols-4 gap-3">
                  <Stat label="Settled Income" value={`₹${approvedRevenueInr.toLocaleString('en-IN')}`} />
                  <Stat label="Approved Transactions" value={settledPayments.length} sub={payments.length >= 500 ? 'latest 500 payments loaded' : undefined} accent="text-[#16A34A] dark:text-[#4ADE80]" />
                  <Stat label="Registered Users" value={stats?.users ?? profiles.length} accent="text-[#0284C7] dark:text-[#38BDF8]" />
                  <Stat label="Paid Users" value={profiles.filter((x) => x.pass_pro_plan === 'paid').length} sub={profiles.length >= 500 ? 'in latest 500 loaded' : undefined} accent="text-[#7C3AED] dark:text-violet-300" />
                </section>
                <div className={cardCls + ' space-y-3'}>
                  <h2 className="font-extrabold text-[#111827] dark:text-[#F8FAFC]">Income Proof &amp; Users CRM Exports</h2>
                  <p className="text-sm text-[#475569] dark:text-[#94A3B8]">Sync ledger to Google Sheet, or download income proof, users CRM CSV, and ITR / bank statement PDF. CSV/PDF exports cover the latest 500 payments and 500 users loaded in admin; settled income above is the full server total.</p>
                  <div className="flex flex-wrap gap-2">
                    <button className={btnCls} disabled={syncingSheets} onClick={syncSheets}><RefreshCw className={`inline w-4 h-4 mr-1 ${syncingSheets ? 'animate-spin' : ''}`} />{syncingSheets ? 'Syncing Sheet…' : 'Sync to Google Sheet'}</button>
                    <button className={ghostCls} onClick={() => exportIncomeProofCsv(payments, profiles)}><Download className="inline w-4 h-4 mr-1" />Income Proof CSV</button>
                    <button className={ghostCls} onClick={() => exportUsersCrmCsv(profiles)}><Download className="inline w-4 h-4 mr-1" />Users CRM CSV</button>
                    <button className={ghostCls} disabled={connectingBot} onClick={activateTelegramBot}><Send className="inline w-4 h-4 mr-1" />{connectingBot ? 'Activating Bot…' : 'Activate Telegram Bot'}</button>
                    <button className={ghostCls} onClick={() => { if (!printIncomeProofStatementPdf({ payments, profiles })) setMsg('Error: Browser blocked the PDF popup. Allow popups for this site and try again.'); }}><Printer className="inline w-4 h-4 mr-1" />ITR / Bank Proof PDF</button>
                  </div>
                </div>
              </section>
            )}

            {!subViewOpen && view === 'shiftquestions' && <ShiftQuestionAdmin setMsg={setMsg} />}
            {!subViewOpen && view === 'roles' && <AdminRoleManagementPanel setMsg={setMsg} />}
            {!subViewOpen && view === 'overrides' && (
              <AdminOverridesView
                user={user}
                prefill={prefillOverride}
                onClearPrefill={() => setPrefillOverride(null)}
                setMsg={setMsg}
                inputCls={inputCls}
                btnCls={btnCls}
                ghostCls={ghostCls}
                cardCls={cardCls}
              />
            )}
            {!subViewOpen && view === 'funnel' && (
              <AdminGrowthFunnelView
                setMsg={setMsg}
                onInspectUser={jumpToCrmUser}
                onOpen360={(uid, backLbl = 'Growth Funnel', name = '') => open360(uid, backLbl, name)}
                onOpenDrilldown={(cfg) => openDrilldown({ ...cfg, backLabel: cfg?.backLabel || 'Back to Growth Funnel' })}
                cardCls={cardCls}
                btnCls={btnCls}
                ghostCls={ghostCls}
              />
            )}
            {!subViewOpen && view === 'returning' && (
              <AdminReturningUsersView
                key={`returning-${refreshTick}`}
                setMsg={setMsg}
                cardCls={cardCls}
                btnCls={btnCls}
                ghostCls={ghostCls}
              />
            )}
            {!subViewOpen && (view === 'retention' || view === 'auditlog') && (
              <AdminBatch1View
                key={`${view}-${refreshTick}`}
                view={view}
                setMsg={setMsg}
                onOpen360={(uid, name) => open360(uid, view === 'auditlog' ? 'Back to Audit Log' : 'Back to Expiry & Follow-ups', name)}
              />
            )}

            {!subViewOpen && ['notify', 'telegram', 'qbank', 'live', 'builder', 'banners', 'coupons', 'student', 'support', 'leaderboard', 'report', 'ai'].includes(view) && (
              <AdminAddons
                key={`${view}-${refreshTick}`}
                view={view}
                user={user}
                profiles={profiles}
                reports={reports}
                stats={stats}
                setMsg={setMsg}
                prefillQbank={prefillQbank}
                onClearPrefill={() => setPrefillQbank(null)}
                onInspectUser={jumpToCrmUser}
                onOpen360={(uid, backLbl = 'Student Profiles') => open360(uid, backLbl)}
                onOpenDrilldown={(cfg) => openDrilldown({ ...cfg, backLabel: cfg?.backLabel || 'Back' })}
              />
            )}

            {/* Full-Screen Sub-Views (Zero Popups, Preserves All Drilldown / 360 / Flexible Membership Rules) */}
            {student360State && (
              <AdminStudent360Modal
                userId={student360State.stack[student360State.stack.length - 1].id}
                trail={student360State.stack}
                onOpenUser={open360Nested}
              />
            )}

            {!student360State && membershipModalUser && (
              <section aria-label="Flexible Membership & Ad-Free Override" className="rounded-2xl bg-white dark:bg-[#141822] border border-[#DFE3E8] dark:border-[#252B3B] shadow-xs overflow-hidden">
                <div className="rp-keep-dark bg-gradient-to-r from-[#181B22] to-[#252936] px-5 py-4 text-white">
                  <p className="text-[10px] font-black uppercase tracking-wider text-[#FDBA74]">Flexible Membership &amp; Ad-Free Override</p>
                  <h3 className="text-lg font-black truncate text-white">{membershipModalUser.full_name || 'Student'}</h3>
                  <p className="text-xs text-slate-300 truncate">{membershipModalUser.email}</p>
                </div>
                <div className="p-4 sm:p-5 space-y-4">
                  <div className="space-y-3">
                    <div>
                      <label className="block text-[11px] font-black uppercase tracking-wider text-[#EA580C] mb-1">Plan Type</label>
                      <select
                        className={inputCls}
                        value={membershipDraft.plan || 'admin_grant'}
                        onChange={(e) => {
                          const nextPlan = e.target.value;
                          setMembershipDraft((s) => ({
                            ...s,
                            plan: nextPlan,
                            adFree: nextPlan === 'paid' || nextPlan === 'maha_pack_vip',
                          }));
                        }}
                      >
                        <option value="admin_grant">Admin Grant (With Ads Default)</option>
                        <option value="paid">Paid Pass Pro (Ad-Free Default)</option>
                        <option value="maha_pack_vip">Maha Pack VIP (Ad-Free Default)</option>
                        <option value="coupon">Coupon Pass (With Ads Default)</option>
                        <option value="points">Points Pass (With Ads Default)</option>
                        <option value="referral_trial">Referral Trial (With Ads Default)</option>
                        <option value="free">Free (No Pass Pro)</option>
                      </select>
                    </div>
                    <div className="grid sm:grid-cols-2 gap-3">
                      <div>
                        <label className="block text-[11px] font-black uppercase tracking-wider text-[#475569] dark:text-[#94A3B8] mb-1">Validity Days</label>
                        <input
                          type="number"
                          className={inputCls}
                          placeholder="Days (0 = keep current)"
                          value={membershipDraft.days ?? 30}
                          onChange={(e) => setMembershipDraft((s) => ({ ...s, days: Number(e.target.value) }))}
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] font-black uppercase tracking-wider text-[#475569] dark:text-[#94A3B8] mb-1">Admin Note (Optional)</label>
                        <input
                          className={inputCls}
                          placeholder="Reason / note"
                          value={membershipDraft.note || ''}
                          onChange={(e) => setMembershipDraft((s) => ({ ...s, note: e.target.value }))}
                        />
                      </div>
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {[0, 7, 30, 90, 365].map((d) => (
                        <button key={d} type="button" className="rounded-lg bg-[#F8FAFC] dark:bg-[#0B0E14] border border-[#DFE3E8] dark:border-[#2A3347] px-3 py-1.5 text-xs font-bold cursor-pointer hover:border-[#EA580C]" onClick={() => setMembershipDraft((s) => ({ ...s, days: d }))}>
                          {d === 0 ? 'Keep Expiry' : `${d}d`}
                        </button>
                      ))}
                    </div>
                    <label className="flex items-center gap-2 rounded-xl border border-orange-200 dark:border-[#5C3218] bg-orange-50/70 dark:bg-[#1E1712] p-3 text-xs font-bold text-[#111827] dark:text-[#F8FAFC] cursor-pointer">
                      <input
                        type="checkbox"
                        className="accent-[#EA580C] w-4 h-4"
                        checked={Boolean(membershipDraft.adFree)}
                        onChange={(e) => setMembershipDraft((s) => ({ ...s, adFree: e.target.checked }))}
                      />
                      Ad-Free Experience (Hide All Ads for this user)
                    </label>
                  </div>
                  <div className="flex justify-end gap-2 pt-1">
                    <button type="button" className={ghostCls} onClick={adminBack}>Cancel</button>
                    <button
                      type="button"
                      className={btnCls}
                      disabled={busy === `custom-${membershipModalUser.id}`}
                      onClick={() => act(`custom-${membershipModalUser.id}`, async () => {
                        const { error } = await supabase.rpc('admin_set_membership', {
                          p_user_id: membershipModalUser.id,
                          p_days: Number(membershipDraft.days || 0),
                          p_plan: membershipDraft.plan || 'admin_grant',
                          p_ad_free: Boolean(membershipDraft.adFree),
                          p_note: membershipDraft.note || 'custom_admin',
                        });
                        if (error) throw error;
                        adminBack();
                      }, `Updated membership (${membershipDraft.plan}, ${membershipDraft.adFree ? 'Ad-Free' : 'With Ads'}).`)}
                    >
                      Apply Membership
                    </button>
                  </div>
                </div>
              </section>
            )}

            {!student360State && !membershipModalUser && drilldownState && (
              <AdminDrilldownPanel
                metric={drilldownState.metric}
                filter={drilldownState.filter}
                initialDays={drilldownState.days || 0}
                onClose={adminBack}
                onOpenDrilldown={(cfg) => openDrilldown({ ...cfg, backLabel: drilldownState.backLabel, prev: drilldownState })}
                onOpen360={(uid, name = '') => open360(uid, `Back to ${drilldownState.title}`, name)}
                onInspectUser={(email) => {
                  setDrilldownState(null);
                  jumpToCrmUser(email);
                }}
              />
            )}

          </div>
        </div>
      </div>
    </main>
  );
}
