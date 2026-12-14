import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle, BarChart3, Bell, BookOpen, Bot, CalendarDays, CheckCircle2, ClipboardList, Crown,
  Download, Eye, Flag, Gift, Megaphone, Plus, Printer, RefreshCw, RotateCcw, Search, Send, Settings,
  ShieldCheck, SlidersHorizontal, Sparkles, TrendingUp, Users, Wallet, Wrench, XCircle,
} from 'lucide-react';
import { supabase, isUserAdmin } from '../lib/supabaseClient';
import { ServiceHub, ServiceBackBar } from './ServiceHub';
import AdminAddons from './AdminAddons';
import AdminCmsEditor from './AdminCmsEditor';
import AdminDrilldownPanel from './AdminDrilldownPanel';
import AdminStudent360Modal from './AdminStudent360Modal';
import AdminGrowthFunnelView from './AdminGrowthFunnelView';
import AdminOverridesView from './AdminOverridesView';
import ShiftQuestionAdmin from './ShiftQuestionAdmin';
import { AdminRoleManagementPanel } from './ContributorPanels';
import { exportIncomeProofCsv, exportUsersCrmCsv, printIncomeProofStatementPdf, formatIstDateTime } from '../utils/incomeLedgerExport';
import { isAdFreeUser } from '../utils/passType';

const inputCls = 'w-full rounded-xl border border-[#DFE3E8] dark:border-[#2A3347] bg-white dark:bg-[#0B0E14] px-3.5 py-2.5 text-sm text-[#1C2733] dark:text-[#F8FAFC] outline-none focus:border-[#EA580C]';
const btnCls = 'min-h-[42px] rounded-xl bg-[#EA580C] hover:bg-[#C24E0A] px-4 py-2 text-sm font-extrabold text-white cursor-pointer disabled:opacity-50 transition-colors';
const ghostCls = 'min-h-[40px] rounded-xl bg-white dark:bg-[#1C2230] border border-[#DFE3E8] dark:border-[#2A3347] px-4 py-2 text-[13px] font-bold text-[#1C2733] dark:text-[#E2E8F0] hover:border-[#EA580C] cursor-pointer disabled:opacity-50 transition-colors';
const cardCls = 'rounded-2xl bg-white dark:bg-[#141822] border border-[#DFE3E8] dark:border-[#252B3B] p-4 shadow-sm';

const CRM_PAGE_SIZE = 30;

const DRILL_TITLES = {
  total_users: 'Registered Students Directory',
  tests_attempted: 'All Recent Test Attempts',
  revenue_total: 'Approved Pass Pro Transactions',
  points_balance: 'Points Ledger Activity',
  exam_preferences: 'Students by Exam Preference',
  answer_key_entries: 'Answer Key Shift Submissions',
};

function Stat({ label, value, sub, accent = 'text-[#EA580C]', onClick = null, hint = '' }) {
  const Tag = onClick ? 'button' : 'div';
  return (
    <Tag
      type={onClick ? 'button' : undefined}
      onClick={onClick || undefined}
      className={`${cardCls} text-left w-full ${onClick ? 'cursor-pointer transition-all hover:border-[#EA580C]' : ''}`}
    >
      <p className={`text-[11px] font-black uppercase tracking-wider ${accent}`}>{label}</p>
      <p className="mt-1 text-2xl font-black text-[#1C2733] dark:text-[#F8FAFC]">{value ?? '—'}</p>
      {sub ? <p className="text-[12px] text-[#5B6570] dark:text-[#94A3B8]">{sub}</p> : null}
      {onClick ? <p className="mt-1 text-[11px] font-bold text-[#EA580C]">{hint || 'Open full view →'}</p> : null}
    </Tag>
  );
}

function Bars({ data, empty, onBarClick = null, activeKey = '' }) {
  const entries = Object.entries(data || {}).sort((a, b) => b[1] - a[1]);
  if (!entries.length) return <p className="text-sm text-[#5B6570] dark:text-[#94A3B8]">{empty}</p>;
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
            className={`w-full text-left block ${onBarClick ? 'cursor-pointer rounded-lg p-1 -mx-1 hover:bg-[#F8FAFC] dark:hover:bg-[#1C2230]' : ''} ${isSel ? 'ring-1 ring-[#EA580C] bg-[#FFF7ED] dark:bg-[#2B1D14]' : ''}`}
          >
            <div className="flex justify-between text-[13px] font-bold text-[#1C2733] dark:text-[#F8FAFC] mb-1">
              <span className="truncate">{k}{onBarClick ? ' →' : ''}</span>
              <span>{v}</span>
            </div>
            <div className="h-2 rounded-full bg-[#EEF2F6] dark:bg-[#1C2230]">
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
  const [view, setView] = useState(null);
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
  const [connectingBot, setConnectingBot] = useState(false);

  // Payments filter state
  const [payFilter, setPayFilter] = useState('all');

  // Paginated server-side Users CRM state
  const [crmQuery, setCrmQuery] = useState('');
  const [crmFilter, setCrmFilter] = useState('all'); // 'all' | 'pro' | 'paid' | 'nonpaid_pro' | 'free'
  const [crmPage, setCrmPage] = useState(0);
  const [crmRows, setCrmRows] = useState([]);
  const [crmTotal, setCrmTotal] = useState(0);
  const [crmLoading, setCrmLoading] = useState(false);

  // Flexible Membership View + 360 Student View + Drilldown Sub-View + Bulk CRM + Manual Payment state
  const [membershipModalUser, setMembershipModalUser] = useState(null);
  const [membershipDraft, setMembershipDraft] = useState({});
  const [student360State, setStudent360State] = useState(null);
  const [drilldownState, setDrilldownState] = useState(null);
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
  const [manualPayOpen, setManualPayOpen] = useState(false);
  const [manualPay, setManualPay] = useState({
    email: '',
    amount: 49,
    planKey: 'pass_pro_annual',
    method: 'manual_upi',
    utr: '',
    days: 365,
    adFree: true,
    note: '',
  });
  const [rollbackConfirmId, setRollbackConfirmId] = useState(null);
  const [pricingForm, setPricingForm] = useState({
    active: false,
    passProPrice: '49',
    mahaPackPrice: '149',
    flashBadge: 'FLASH SALE',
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
    const [s, pend, p, pay, r, c, set] = await Promise.all([
      supabase.rpc('admin_dashboard_stats'),
      supabase.rpc('admin_pending_summary'),
      supabase.from('profiles').select('*').order('created_at', { ascending: false }).limit(500),
      supabase.from('pass_pro_payments').select('*').order('created_at', { ascending: false }).limit(500),
      supabase.from('question_reports').select('*').order('created_at', { ascending: false }).limit(200),
      supabase.from('cms_content').select('*').order('updated_at', { ascending: false }).limit(200),
      supabase.from('site_settings').select('*'),
    ]);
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
          passProPrice: String(map.pricing_config.passProPrice ?? '49'),
          mahaPackPrice: String(map.pricing_config.mahaPackPrice ?? '149'),
          flashBadge: map.pricing_config.flashBadge || 'FLASH SALE',
        });
      }
      if (map.maintenance) {
        setMaintenanceForm({
          enabled: Boolean(map.maintenance.enabled),
          message: map.maintenance.message || '',
        });
      }
    }
    const firstErr = [s, p, pay, r, c, set].find((x) => x.error);
    if (firstErr) setMsg(`Notice: ${firstErr.error.message}`);
  }, [admin]);

  useEffect(() => { load(); }, [load]);

  const loadCrmPage = useCallback(async () => {
    if (!admin || view !== 'users') return;
    setCrmLoading(true);
    try {
      const from = crmPage * CRM_PAGE_SIZE;
      const to = from + CRM_PAGE_SIZE - 1;
      let q = supabase.from('profiles').select('*', { count: 'exact' }).order('created_at', { ascending: false });
      const clean = crmQuery.trim().replace(/[,%()]/g, '');
      if (clean) {
        q = q.or(`full_name.ilike.%${clean}%,email.ilike.%${clean}%,referral_code.ilike.%${clean}%`);
      }
      if (crmFilter === 'pro') q = q.eq('is_pass_pro', true);
      else if (crmFilter === 'paid') q = q.eq('pass_pro_plan', 'paid');
      else if (crmFilter === 'nonpaid_pro') q = q.eq('is_pass_pro', true).not('pass_pro_plan', 'in', '("paid","maha_pack_vip")');
      else if (crmFilter === 'free') q = q.eq('is_pass_pro', false);

      const { data, count, error } = await q.range(from, to);
      if (error) setMsg(`CRM Notice: ${error.message}`);
      else {
        setCrmRows(data || []);
        setCrmTotal(count || 0);
      }
    } finally {
      setCrmLoading(false);
    }
  }, [admin, view, crmPage, crmQuery, crmFilter]);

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

  const utrCounts = useMemo(() => {
    const map = {};
    payments.forEach((p) => {
      const u = String(p.utr_or_payment_id || '').trim().toUpperCase();
      if (u) map[u] = (map[u] || 0) + 1;
    });
    return map;
  }, [payments]);

  const filteredPayments = useMemo(() => (
    payFilter === 'all' ? payments : payments.filter((p) => p.status === payFilter)
  ), [payments, payFilter]);

  const pendingPayCount = useMemo(
    () => payments.filter((p) => p.status === 'pending').length,
    [payments]
  );

  if (!checked) return <div className="mx-auto max-w-5xl px-4 py-10 text-sm text-[#5B6570] dark:text-[#94A3B8]">Loading admin panel…</div>;
  if (!admin) {
    return (
      <div className="mx-auto max-w-xl px-4 py-12">
        <div className={cardCls + ' text-center space-y-3'}>
          <ShieldCheck className="mx-auto w-10 h-10 text-[#EA580C]" />
          <h1 className="text-xl font-black text-[#1C2733] dark:text-[#F8FAFC]">Admin Panel</h1>
          <p className="text-sm text-[#5B6570] dark:text-[#94A3B8]">This area is restricted to the RailwayPrep administrator. Please sign in with the admin account.</p>
          {onNavigateTab ? <button className={btnCls} onClick={() => onNavigateTab('home')}>Go to Home</button> : null}
        </div>
      </div>
    );
  }

  const open = (v) => {
    setDrilldownState(null);
    setMembershipModalUser(null);
    setStudent360State(null);
    setView(v);
    window.scrollTo({ top: 0 });
  };
  const openDrilldown = ({ metric, filter = '', title = '', backLabel = 'Admin Home' }) => {
    const base = title || DRILL_TITLES[metric] || metric;
    setDrilldownState({
      metric,
      filter,
      title: filter ? `${base}: ${filter}` : base,
      backLabel,
    });
    window.scrollTo({ top: 0 });
  };
  const open360 = (userId, backLabel = 'Back') => {
    if (!userId) return;
    setStudent360State({ userId, backLabel });
    window.scrollTo({ top: 0 });
  };
  const jumpToCrmUser = (queryStr = '') => {
    setCrmQuery(queryStr || '');
    setCrmFilter('all');
    setCrmPage(0);
    open('users');
  };
  const openMembershipCustom = (p) => {
    const plan = p.pass_pro_plan || (p.is_pass_pro ? 'admin_grant' : 'free');
    setMembershipDraft({
      plan: plan === 'free' ? 'admin_grant' : plan,
      days: 30,
      adFree: isAdFreeUser(p),
      note: '',
    });
    setMembershipModalUser(p);
    window.scrollTo({ top: 0 });
  };
  const toggleSelectUser = (id) => {
    setSelectedUserIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };
  const toggleSelectAllVisible = () => {
    const visibleIds = crmRows.map((r) => r.id);
    const allSelected = visibleIds.length > 0 && visibleIds.every((id) => selectedUserIds.includes(id));
    setSelectedUserIds(allSelected ? [] : visibleIds);
  };
  const contributions = reports.filter((r) => String(r.issue_type || '').startsWith('Contribution:'));
  const openReports = reports.filter((r) => !String(r.issue_type || '').startsWith('Contribution:'));
  const pc = pending?.counts || {};
  const kindView = { payment: 'payments', report: 'reports', contribution: 'contributions', shift_question: 'shiftquestions', support: 'support', telegram: 'telegram', banner_expiring: 'banners', coupon_expiring: 'coupons' };
  const kindLabel = { payment: 'UPI Payments', report: 'Question Reports', contribution: 'Contributions', shift_question: 'Shift Questions', support: 'Support Tickets', telegram: 'Telegram Queue', banner_expiring: 'Banners Expiring', coupon_expiring: 'Coupons Expiring' };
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

  const saveSetting = (key, value) => act(key, async () => {
    const { error } = await supabase.from('site_settings').upsert({ key, value, updated_at: new Date().toISOString(), updated_by: user.id });
    if (error) throw error;
  }, 'Settings saved and live on Homepage.');

  const fnError = async (error) => {
    try { const body = await error?.context?.json?.(); return body?.error || body?.message || error.message; }
    catch { return error?.message || 'Request failed'; }
  };
  const syncSheets = async () => {
    if (syncingSheets) return; setSyncingSheets(true); setMsg('');
    try {
      const { data, error } = await supabase.functions.invoke('sheets-sync', { body: { mode: 'full_sync' } });
      if (error) throw new Error(await fnError(error));
      if (data?.configured === false) setMsg('Google Sheet sync is not configured yet. Use Income Proof CSV or ITR / Bank Proof PDF below.');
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

  return (
    <main className="bg-[#F5F8FC] dark:bg-[#0B0E14] min-h-[75vh] pb-24">
      <div className="mx-auto w-full max-w-6xl px-4 py-6 space-y-5">
        <header className="rp-keep-dark rounded-2xl border border-[#2A303E] bg-gradient-to-r from-[#181B22] to-[#252936] p-5 text-white shadow-sm flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="inline-flex items-center gap-1.5 rounded-full bg-[#EA580C]/20 border border-[#EA580C]/40 px-2.5 py-0.5 text-[11px] font-black uppercase tracking-wider text-[#FDBA74]">
              RailwayPrep Control Centre v2.0
            </p>
            <h1 className="mt-1.5 font-display text-2xl sm:text-3xl font-black text-white">Admin Panel &amp; CMS 2.0</h1>
            <p className="text-sm text-[#CBD5E1]">Direct live control over quizzes, offers, Pass Pro payments, Telegram broadcasts, and AI tutor.</p>
          </div>
          <div className="flex flex-wrap gap-2">
            <button className="min-h-[40px] rounded-xl bg-white/10 hover:bg-white/20 border border-white/15 px-4 py-2 text-[13px] font-bold text-white cursor-pointer transition-colors" onClick={() => { load(); if (view === 'users') loadCrmPage(); }}>
              <RefreshCw className="inline w-4 h-4 mr-1" />Refresh All
            </button>
            {onNavigateTab ? (
              <button className="min-h-[40px] rounded-xl bg-[#EA580C] hover:bg-[#C24E0A] px-4 py-2 text-[13px] font-extrabold text-white cursor-pointer transition-colors" onClick={() => onNavigateTab('home')}>
                Preview Live Site
              </button>
            ) : null}
          </div>
        </header>

        {msg ? (
          <div className="rounded-2xl border border-[#FED7AA] dark:border-[#5C3218] bg-[#FFF7ED] dark:bg-[#2B1D14] px-4 py-3 text-sm font-bold text-[#1C2733] dark:text-[#FDBA74]">
            {msg}
          </div>
        ) : null}

        {!view && !subViewOpen && pending && (
          Number(pending.total) > 0 ? (
            <section aria-label="Pending work needing attention" className={`rounded-2xl border-2 p-4 shadow-sm ${Number(pending.critical) > 0 ? 'border-[#DC2626] bg-[#FFF5F4] dark:bg-[#221214] ring-2 ring-[#FECACA] dark:ring-[#7F1D1D]' : 'border-[#EA580C] bg-[#FFF7ED] dark:bg-[#1E1712] ring-2 ring-[#FED7AA] dark:ring-[#5C3218]'}`}>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className={`font-display text-lg font-black ${Number(pending.critical) > 0 ? 'text-[#B91C1C] dark:text-[#F87171]' : 'text-[#C24E0A] dark:text-[#FDBA74]'}`}>
                  Needs Attention — {pending.total} pending
                </h2>
                <span className="text-[12px] font-extrabold text-[#5B6570] dark:text-[#94A3B8]">
                  {Number(pending.critical) > 0 ? `${pending.critical} critical • ` : ''}{Number(pending.urgent) > 0 ? `${pending.urgent} urgent • ` : ''}oldest first
                </span>
              </div>
              <div className="mt-3 flex flex-wrap gap-2">
                {Object.entries(pc).filter(([, n]) => Number(n) > 0).map(([kind, n]) => (
                  <button key={kind} onClick={() => open(kindView[kind])}
                    className={`min-h-[38px] rounded-xl px-3 py-1.5 text-[12px] font-extrabold text-white cursor-pointer ${urgencyOf(kind) === 'critical' ? 'bg-[#DC2626] animate-pulse' : 'bg-[#EA580C]'}`}>
                    {kindLabel[kind]}: {n}
                  </button>
                ))}
              </div>
              <div className="mt-3 space-y-2">
                {(pending.items || []).slice(0, 5).map((item) => (
                  <button key={`${item.kind}-${item.ref}`} onClick={() => open(kindView[item.kind])}
                    className="flex w-full items-center justify-between gap-3 rounded-xl bg-white dark:bg-[#141822] border border-[#DFE3E8] dark:border-[#252B3B] px-3.5 py-2.5 text-left cursor-pointer hover:border-[#EA580C] transition-colors">
                    <span className="min-w-0">
                      <span className="block truncate text-sm font-extrabold text-[#1C2733] dark:text-[#F8FAFC]">{item.title}</span>
                      {item.detail ? <span className="block truncate text-[12px] text-[#5B6570] dark:text-[#94A3B8]">{item.detail}</span> : null}
                    </span>
                    <span className={`shrink-0 rounded-full px-2.5 py-1 text-[10px] font-black uppercase ${item.urgency === 'critical' ? 'bg-[#DC2626] text-white' : item.urgency === 'urgent' ? 'bg-[#EA580C] text-white' : 'bg-[#EEF2F6] dark:bg-[#1C2230] text-[#33506E] dark:text-[#CBD5E1]'}`}>
                      {ageLabel(item)}
                    </span>
                  </button>
                ))}
              </div>
            </section>
          ) : (
            <section className="rounded-2xl border border-[#86EFAC] dark:border-[#1E4631] bg-[#ECFDF5] dark:bg-[#0F2419] px-4 py-3 text-sm font-extrabold text-[#15803D] dark:text-[#4ADE80]">
              All clear — no pending payments, reports, support tickets or queued posts.
            </section>
          )
        )}

        {!view && !subViewOpen && (
          <>
            <section className="grid grid-cols-2 lg:grid-cols-4 gap-3">
              <Stat
                label="Total Users"
                value={stats?.users}
                sub={`${stats?.pass_pro_users ?? '—'} active Pass Pro`}
                onClick={() => openDrilldown({ metric: 'total_users', backLabel: 'Admin Home' })}
              />
              <Stat
                label="Tests Attempted"
                value={stats?.tests_attempted}
                sub={`${stats?.tests_today ?? '—'} today`}
                accent="text-[#16A34A]"
                onClick={() => openDrilldown({ metric: 'tests_attempted', backLabel: 'Admin Home' })}
              />
              <Stat
                label="Pass Pro Sales"
                value={stats ? `₹${Number(stats.sales_inr || 0).toLocaleString('en-IN')}` : null}
                sub={`${stats?.pending_payments ?? '—'} payments pending`}
                accent="text-[#1D6FB8]"
                onClick={() => openDrilldown({ metric: 'revenue_total', backLabel: 'Admin Home' })}
              />
              <Stat
                label="Points Balance"
                value={stats?.points_balance_total}
                sub={`${stats?.points_issued ?? '—'} points issued`}
                accent="text-[#7C3AED]"
                onClick={() => openDrilldown({ metric: 'points_balance', backLabel: 'Admin Home' })}
              />
            </section>
            <section className="grid md:grid-cols-2 gap-3">
              <div className={cardCls}>
                <h2 className="font-extrabold text-[#1C2733] dark:text-[#F8FAFC] mb-1">Exam Preferences</h2>
                <p className="text-[11px] text-[#5B6570] dark:text-[#94A3B8] mb-3">Tap any exam bar to open students targeting it.</p>
                <Bars
                  data={stats?.exam_preferences}
                  empty="No exam preferences saved yet."
                  onBarClick={(k) => openDrilldown({ metric: 'exam_preferences', filter: k, backLabel: 'Admin Home' })}
                />
              </div>
              <div className={cardCls}>
                <h2 className="font-extrabold text-[#1C2733] dark:text-[#F8FAFC] mb-1">Answer Key Entries by Exam</h2>
                <p className="text-[11px] text-[#5B6570] dark:text-[#94A3B8] mb-3">Tap any exam bar to open exact shift entries.</p>
                <Bars
                  data={stats?.answer_key_by_exam}
                  empty="No answer-key entries yet."
                  onBarClick={(k) => openDrilldown({ metric: 'answer_key_entries', filter: k, backLabel: 'Admin Home' })}
                />
              </div>
            </section>
            <ServiceHub
              title="Control Workspace (5 Domains)"
              subtitle="Grouped by operations — every editor & publisher connects live to student routes."
              groups={[
                { label: '1. Overview & Revenue', color: 'text-[#EA580C]', tiles: [
                  { icon: Wallet, title: 'UPI Approvals', desc: 'Filter, check duplicate UTR, approve Pass Pro', badge: `${pc.payment ?? pendingPayCount} pending`, urgency: urgencyOf('payment'), highlight: Number(pc.payment) > 0, onClick: () => open('payments') },
                  { icon: BarChart3, title: 'Live Students & Revenue', desc: '15-min live pulse & today earnings', onClick: () => open('live') },
                  { icon: Download, title: 'Income & CRM Exports', desc: 'Google Sheet sync, CSV, ITR PDF & Bot setup', onClick: () => open('ledger') },
                  { icon: Gift, title: 'Coupons & Checkout Offers', desc: 'Free pass days, points & discount % codes', badge: Number(pc.coupon_expiring) > 0 ? `${pc.coupon_expiring} expiring` : undefined, urgency: urgencyOf('coupon_expiring'), onClick: () => open('coupons') },
                ]},
                { label: '2. CMS 2.0 & Site Control', color: 'text-[#16A34A]', tiles: [
                  { icon: CalendarDays, title: 'CMS 2.0 Visual Builder', desc: 'Daily Quiz, Current Affairs, Notes & FAQs', badge: `${cms.length} items`, onClick: () => { setCmsInitialKind('daily_quiz'); open('cms'); } },
                  { icon: Settings, title: 'Site Settings & Banner', desc: 'Live top announcement & homepage hero banner', onClick: () => open('settings') },
                  { icon: Megaphone, title: 'Banner Scheduler', desc: 'Timed promotional slides on Homepage', badge: Number(pc.banner_expiring) > 0 ? `${pc.banner_expiring} expiring` : undefined, urgency: urgencyOf('banner_expiring'), onClick: () => open('banners') },
                  { icon: Bell, title: 'Send Bell Notification', desc: 'Push targeted in-app bell alerts by exam', onClick: () => open('notify') },
                ]},
                { label: '3. Tests, PYQs & Question Bank', color: 'text-[#1D6FB8]', tiles: [
                  { icon: BookOpen, title: 'Question Bank Manager', desc: 'Search, override & chapter counts', onClick: () => { setPrefillQbank(null); open('qbank'); } },
                  { icon: Wrench, title: 'Live Question Overrides', desc: 'Instant patch static shift/PYQ questions (0-deploy)', badge: 'PATCH', onClick: () => { setPrefillOverride(null); open('overrides'); } },
                  { icon: Sparkles, title: 'Mock Test Builder', desc: 'Checkbox picker from QBank -> Live CBT Test', onClick: () => open('builder') },
                  { icon: ClipboardList, title: 'Shift Questions Review', desc: 'Exam-day crowd questions, verify & reward', badge: `${pc.shift_question ?? 0} pending`, urgency: urgencyOf('shift_question'), highlight: Number(pc.shift_question) > 0, onClick: () => open('shiftquestions') },
                  { icon: BarChart3, title: 'Answer Key Data', desc: 'Anonymous exam entry aggregates', badge: `${stats?.answer_key_entries ?? 0}`, onClick: () => open('akdata') },
                ]},
                { label: '4. Users, Moderation & Support', color: 'text-[#B45309]', tiles: [
                  { icon: Users, title: 'Users CRM (Paginated)', desc: 'Server search, Paid/Free filter, 30d/1y Pass Pro', badge: `${crmTotal || profiles.length}`, onClick: () => open('users') },
                  { icon: Flag, title: 'Question Error Queue', desc: 'Fix reported errors straight in QBank', badge: `${pc.report ?? stats?.open_reports ?? 0} open`, urgency: urgencyOf('report'), onClick: () => open('reports') },
                  { icon: Sparkles, title: 'Student Contributions', desc: 'Award points & resolve submissions', badge: `${pc.contribution ?? stats?.open_contributions ?? 0} open`, urgency: urgencyOf('contribution'), onClick: () => open('contributions') },
                  { icon: ShieldCheck, title: 'Contributor Roles', desc: 'Grant Trusted & Moderator Candidate badges', badge: 'ROLES', onClick: () => open('roles') },
                  { icon: Flag, title: 'Support Inbox', desc: 'Answer student support tickets', badge: Number(pc.support) > 0 ? `${pc.support} open` : undefined, urgency: urgencyOf('support'), onClick: () => open('support') },
                  { icon: Users, title: 'Student Profiles', desc: 'Deep-dive attempts, points & payments', onClick: () => open('student') },
                  { icon: Crown, title: 'Leaderboard & Wallet Prizes', desc: 'Daily/1-Yr cycles, ₹50/₹100 wallet payouts & exclusions', badge: 'REWARDS', onClick: () => open('leaderboard') },
                ]},
                { label: '5. Growth, Telegram & AI Tutor', color: 'text-[#7C3AED]', tiles: [
                  { icon: TrendingUp, title: 'Growth Funnel & Fraud Guard', desc: 'Conversion funnel, top referrers & UTR/speed abuse', badge: 'FUNNEL', onClick: () => open('funnel') },
                  { icon: Send, title: 'Telegram Direct Publisher', desc: '1-click live channel post via Bot API + drafts', badge: Number(pc.telegram) > 0 ? `${pc.telegram} queued` : 'BOT', urgency: urgencyOf('telegram'), onClick: () => open('telegram') },
                  { icon: Bot, title: 'AI Tutor & Evolution', desc: 'Cache hits, feedback & verify predicted Qs', badge: 'LIVE AI', onClick: () => open('ai') },
                  { icon: ClipboardList, title: 'Daily Report & Backup', desc: 'Audit log, JSON backup & stats snapshot', onClick: () => open('report') },
                ]},
              ]}
            />
          </>
        )}

        {view && !subViewOpen && (
          <ServiceBackBar
            title={{
              cms: 'CMS 2.0 Visual Builder',
              users: 'Users CRM (Paginated)',
              payments: 'UPI Approvals',
              ledger: 'Income & CRM Exports',
              reports: 'Question Error Queue',
              contributions: 'Contributions',
              shiftquestions: 'Shift Questions Review',
              roles: 'Contributor Roles & Future Moderators',
              akdata: 'Answer Key Data',
              settings: 'Site Settings',
              notify: 'Send Bell Notification',
              telegram: 'Telegram Direct Publisher',
              qbank: 'Question Bank Manager',
              overrides: 'Live Static Question Overrides',
              funnel: 'Growth Funnel & Fraud Guard',
              live: 'Live Students & Revenue',
              builder: 'Mock Test Builder',
              banners: 'Banner Scheduler',
              coupons: 'Coupons & Checkout Offers',
              student: 'Student Profiles',
              support: 'Support Inbox',
              leaderboard: 'Leaderboard Control',
              report: 'Daily Report & Backup',
              ai: 'AI Tutor & Evolution Monitor',
            }[view]}
            onBack={() => setView(null)}
            backLabel="Admin Home"
          />
        )}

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

        {!subViewOpen && view === 'users' && (
          <section className="space-y-3">
            <div className={cardCls + ' space-y-3'}>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="text-[11px] font-black uppercase tracking-wider text-[#EA580C]">
                  Showing {crmRows.length} of {crmTotal} users (Page {crmPage + 1}/{crmTotalPages})
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {[
                    ['all', 'All Users'],
                    ['pro', 'Pass Pro Active'],
                    ['paid', 'Paid (Ad-Free)'],
                    ['nonpaid_pro', 'Granted/Promo (With Ads)'],
                    ['free', 'Free Plan'],
                  ].map(([k, lbl]) => (
                    <button key={k} className={crmFilter === k ? btnCls + ' !min-h-[34px] !py-1 !px-3 !text-xs' : ghostCls + ' !min-h-[34px] !py-1 !px-3 !text-xs'}
                      onClick={() => { setCrmFilter(k); setCrmPage(0); setSelectedUserIds([]); }}>
                      {lbl}
                    </button>
                  ))}
                </div>
              </div>
              <label className="relative block">
                <Search className="absolute left-3.5 top-3 w-4 h-4 text-[#7A8794]" />
                <input className={inputCls + ' pl-10'} placeholder="Server search across all users by name, email or referral code..." value={crmQuery} onChange={(e) => { setCrmQuery(e.target.value); setCrmPage(0); setSelectedUserIds([]); }} />
              </label>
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
              <div className="rounded-2xl border-2 border-[#EA580C] bg-[#FFF7ED] dark:bg-[#1E1712] p-4 shadow-sm space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="text-xs font-black uppercase tracking-wider text-[#EA580C]">
                    Bulk Operation — {selectedUserIds.length} Selected Student{selectedUserIds.length > 1 ? 's' : ''}
                  </p>
                  <button type="button" className="text-xs font-bold text-[#64748B] hover:text-[#1C2733] dark:hover:text-white cursor-pointer" onClick={() => setSelectedUserIds([])}>Close</button>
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
                    <label className="flex items-center gap-2 text-xs font-bold text-[#1C2733] dark:text-[#F8FAFC] cursor-pointer">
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

            {crmLoading && <div className={cardCls}><p className="text-sm text-[#5B6570] dark:text-[#94A3B8]">Querying directory…</p></div>}

            {!crmLoading && crmRows.map((p) => {
              const adFree = isAdFreeUser(p);
              const isSelected = selectedUserIds.includes(p.id);
              return (
                <div key={p.id} className={`${cardCls} space-y-3 ${isSelected ? '!border-[#EA580C] ring-1 ring-[#EA580C]/40' : ''}`}>
                  <div className="flex flex-wrap justify-between gap-3">
                    <div className="min-w-0 flex items-start gap-2.5">
                      <input
                        type="checkbox"
                        aria-label={`Select ${p.full_name || p.email}`}
                        className="mt-1 w-4 h-4 accent-[#EA580C] shrink-0 cursor-pointer"
                        checked={isSelected}
                        onChange={() => toggleSelectUser(p.id)}
                      />
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <h3 className="font-extrabold text-[#1C2733] dark:text-[#F8FAFC] truncate">{p.full_name || 'Student'}</h3>
                        <span className={`rounded-full px-2.5 py-0.5 text-[10px] font-black uppercase ${p.is_pass_pro ? 'bg-[#181B22] text-white' : 'bg-[#EEF2F6] dark:bg-[#1C2230] text-[#5B6570] dark:text-[#94A3B8]'}`}>
                          {p.pass_pro_plan || (p.is_pass_pro ? 'Pass Pro' : 'Free')}
                        </span>
                        <span className={`rounded-full px-2.5 py-0.5 text-[10px] font-black uppercase ${adFree ? 'bg-[#DCFCE7] dark:bg-[#0F2419] text-[#15803D] dark:text-[#4ADE80]' : 'bg-[#FFF7ED] dark:bg-[#2B1D14] text-[#EA580C] dark:text-[#FDBA74]'}`}>
                          {adFree ? 'Ad-Free ✓' : 'Ads Shown'}
                        </span>
                      </div>
                      <p className="text-[13px] text-[#5B6570] dark:text-[#94A3B8] break-all mt-0.5">{p.email}</p>
                        <p className="text-[12px] text-[#5B6570] dark:text-[#94A3B8] mt-1">
                          Exams: {(p.exam_preferences || []).join(', ') || p.target_exam || 'Not selected'}
                          {p.is_pass_pro && p.pass_pro_expires_at ? ` • Expiry: ${new Date(p.pass_pro_expires_at).toLocaleDateString('en-IN')}` : ''}
                          {p.paid_until && new Date(p.paid_until) > new Date() ? ` • Ad-Free until ${new Date(p.paid_until).toLocaleDateString('en-IN')}` : ''}
                          {' '}• Ref: {p.referral_code || '-'} ({p.referral_count || 0} invites) • Joined: {formatIstDateTime(p.created_at)}
                        </p>
                      </div>
                    </div>
                    <div className="flex flex-wrap gap-2 items-start">
                      <button className={ghostCls + ' !min-h-[36px] !py-1.5 !px-3 !text-xs'} disabled={busy === p.id} onClick={() => act(p.id, async () => { const { error } = await supabase.rpc('admin_set_membership', { p_user_id: p.id, p_days: 30, p_plan: 'admin_grant', p_ad_free: false, p_note: 'quick_30d_ads' }); if (error) throw error; }, 'Granted 30d Admin Pass (With Ads).')}>+30d (Ads)</button>
                      <button className={ghostCls + ' !min-h-[36px] !py-1.5 !px-3 !text-xs'} disabled={busy === p.id} onClick={() => act(p.id, async () => { const { error } = await supabase.rpc('admin_set_membership', { p_user_id: p.id, p_days: 365, p_plan: 'admin_grant', p_ad_free: false, p_note: 'quick_1yr_ads' }); if (error) throw error; }, 'Granted 1Yr Admin Pass (With Ads).')}>+1Yr (Ads)</button>
                      <button className={adFree ? ghostCls + ' !min-h-[36px] !py-1.5 !px-3 !text-xs' : btnCls + ' !min-h-[36px] !py-1.5 !px-3 !text-xs'} disabled={busy === p.id} onClick={() => act(p.id, async () => {
                        const targetPlan = !p.pass_pro_plan || p.pass_pro_plan === 'free' ? 'admin_grant' : p.pass_pro_plan;
                        const { error } = await supabase.rpc('admin_set_membership', { p_user_id: p.id, p_days: 0, p_plan: targetPlan, p_ad_free: !adFree, p_note: 'toggle_ad_free' });
                        if (error) throw error;
                      }, adFree ? 'Ads enabled for this user.' : 'Ad-Free enabled for this user.')}>
                        {adFree ? 'Set Ads ON' : 'Enable Ad-Free'}
                      </button>
                      <button className={ghostCls + ' !min-h-[36px] !py-1.5 !px-3 !text-xs'} onClick={() => openMembershipCustom(p)}>
                        <SlidersHorizontal className="inline w-3.5 h-3.5 mr-1" />Custom Plan
                      </button>
                      <button className={ghostCls + ' !min-h-[36px] !py-1.5 !px-3 !text-xs'} onClick={() => open360(p.id, 'Users CRM')}>
                        <Eye className="inline w-3.5 h-3.5 mr-1" />360° View
                      </button>
                      <button className={ghostCls + ' !min-h-[36px] !py-1.5 !px-3 !text-xs'} disabled={busy === p.id} onClick={() => act(p.id, async () => { const { error } = await supabase.rpc('admin_adjust_points', { p_user_id: p.id, p_delta: 100, p_reason: 'admin_bonus' }); if (error) throw error; }, '100 points added.')}>+100 Pts</button>
                      <button className={ghostCls + ' !min-h-[36px] !py-1.5 !px-3 !text-xs text-[#DC2626]'} disabled={busy === p.id} onClick={() => act(p.id, async () => { const { error } = await supabase.rpc('admin_set_membership', { p_user_id: p.id, p_days: -3650, p_plan: 'free', p_ad_free: false, p_note: 'revoke' }); if (error) throw error; }, 'Pass Pro revoked.')}>Revoke</button>
                    </div>
                  </div>
                </div>
              );
            })}

            {!crmLoading && !crmRows.length && (
              <div className={cardCls}><p className="text-sm text-[#5B6570] dark:text-[#94A3B8]">No users match this filter.</p></div>
            )}

            <div className="flex items-center justify-between gap-3 pt-1">
              <button className={ghostCls} disabled={crmPage === 0 || crmLoading} onClick={() => { setCrmPage((p) => Math.max(0, p - 1)); setSelectedUserIds([]); }}>Prev Page</button>
              <span className="text-xs font-bold text-[#5B6570] dark:text-[#94A3B8]">Page {crmPage + 1} of {crmTotalPages}</span>
              <button className={ghostCls} disabled={crmPage + 1 >= crmTotalPages || crmLoading} onClick={() => { setCrmPage((p) => p + 1); setSelectedUserIds([]); }}>Next Page</button>
            </div>
          </section>
        )}

        {!subViewOpen && view === 'payments' && (
          <section className="space-y-3">
            <div className={cardCls + ' flex flex-wrap items-center justify-between gap-2'}>
              <div className="flex flex-wrap gap-1.5">
                {[
                  ['all', `All (${payments.length})`],
                  ['pending', `Pending (${pendingPayCount})`],
                  ['approved', 'Approved'],
                  ['rejected', 'Rejected'],
                ].map(([k, lbl]) => (
                  <button key={k} className={payFilter === k ? btnCls + ' !min-h-[34px] !py-1 !px-3 !text-xs' : ghostCls + ' !min-h-[34px] !py-1 !px-3 !text-xs'}
                    onClick={() => setPayFilter(k)}>
                    {lbl}
                  </button>
                ))}
              </div>
              <div className="flex flex-wrap gap-2">
                <button className={btnCls + ' !min-h-[34px] !py-1 !px-3 !text-xs'} onClick={() => setManualPayOpen((s) => !s)}>
                  <Plus className="inline w-3.5 h-3.5 mr-1" />Manual Paid Entry
                </button>
                <button className={ghostCls + ' !min-h-[34px] !py-1 !px-3 !text-xs'} onClick={() => exportIncomeProofCsv(payments, profiles)}>
                  <Download className="inline w-3.5 h-3.5 mr-1" />Export CSV
                </button>
              </div>
            </div>
            {manualPayOpen && (
              <div className={cardCls + ' border-[#EA580C] space-y-3'}>
                <p className="text-xs font-black uppercase tracking-wider text-[#EA580C]">Add Direct / Manual Paid Transaction (Auto-Activates Ad-Free Pass Pro)</p>
                <div className="grid sm:grid-cols-3 gap-2">
                  <input className={inputCls} placeholder="Student registered email *" value={manualPay.email} onChange={(e) => setManualPay((s) => ({ ...s, email: e.target.value }))} />
                  <input type="number" className={inputCls} placeholder="Amount INR (e.g. 49)" value={manualPay.amount} onChange={(e) => setManualPay((s) => ({ ...s, amount: Number(e.target.value) }))} />
                  <select className={inputCls} value={manualPay.planKey} onChange={(e) => setManualPay((s) => ({ ...s, planKey: e.target.value }))}>
                    <option value="pass_pro_annual">Pass Pro Annual</option>
                    <option value="maha_pack_vip">Maha Pack VIP</option>
                  </select>
                  <select className={inputCls} value={manualPay.method} onChange={(e) => setManualPay((s) => ({ ...s, method: e.target.value }))}>
                    <option value="manual_upi">Direct UPI</option>
                    <option value="cash">Cash / Offline</option>
                    <option value="paytm">Paytm / PhonePe</option>
                    <option value="bank_transfer">Bank IMPS / NEFT</option>
                  </select>
                  <input className={inputCls} placeholder="UTR / Ref ID (optional)" value={manualPay.utr} onChange={(e) => setManualPay((s) => ({ ...s, utr: e.target.value }))} />
                  <input type="number" className={inputCls} placeholder="Days (365)" value={manualPay.days} onChange={(e) => setManualPay((s) => ({ ...s, days: Number(e.target.value) }))} />
                </div>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <label className="flex items-center gap-2 text-xs font-bold text-[#1C2733] dark:text-[#F8FAFC] cursor-pointer">
                    <input type="checkbox" className="accent-[#EA580C] w-4 h-4" checked={Boolean(manualPay.adFree)} onChange={(e) => setManualPay((s) => ({ ...s, adFree: e.target.checked }))} />
                    Ad-Free Paid Membership
                  </label>
                  <div className="flex gap-2">
                    <button type="button" className={ghostCls + ' !min-h-[36px] !py-1 !px-3 !text-xs'} onClick={() => setManualPayOpen(false)}>Cancel</button>
                    <button
                      type="button"
                      className={btnCls + ' !min-h-[36px] !py-1 !px-4 !text-xs'}
                      disabled={busy === 'manual-pay' || !manualPay.email.trim()}
                      onClick={() => act('manual-pay', async () => {
                        const { error } = await supabase.rpc('admin_manual_payment', {
                          p_email: manualPay.email.trim(),
                          p_amount: Number(manualPay.amount || 49),
                          p_plan_key: manualPay.planKey,
                          p_method: manualPay.method,
                          p_utr: manualPay.utr.trim(),
                          p_days: Number(manualPay.days || 365),
                          p_ad_free: Boolean(manualPay.adFree),
                          p_note: manualPay.note.trim() || 'Manual payment recorded by admin',
                        });
                        if (error) throw error;
                        setManualPayOpen(false);
                        setManualPay({ email: '', amount: 49, planKey: 'pass_pro_annual', method: 'manual_upi', utr: '', days: 365, adFree: true, note: '' });
                      }, 'Manual payment recorded & Pass Pro activated!')}
                    >
                      Save &amp; Activate
                    </button>
                  </div>
                </div>
              </div>
            )}
            {filteredPayments.map((p) => {
              const utrKey = String(p.utr_or_payment_id || '').trim().toUpperCase();
              const dupCount = utrKey ? (utrCounts[utrKey] || 0) : 0;
              return (
                <div key={p.id} className={cardCls}>
                  <div className="flex flex-wrap justify-between gap-3">
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="font-extrabold text-[#1C2733] dark:text-[#F8FAFC]">₹{p.amount} • {p.plan_key || 'Pass Pro'}</h3>
                        {dupCount > 1 && (
                          <span className="inline-flex items-center gap-1 rounded-full bg-[#FEE2E2] dark:bg-[#3A1616] px-2 py-0.5 text-[10px] font-black uppercase text-[#DC2626] dark:text-[#F87171]">
                            <AlertTriangle className="w-3 h-3" />Duplicate UTR ({dupCount}x)
                          </span>
                        )}
                      </div>
                      <p className="text-[13px] text-[#5B6570] dark:text-[#94A3B8] break-all mt-0.5">{p.user_email} • UTR: <span className="font-mono">{p.utr_or_payment_id}</span></p>
                      <p className="text-[12px] font-bold uppercase text-[#EA580C] mt-0.5">{p.status} • {new Date(p.created_at).toLocaleString('en-IN')}</p>
                    </div>
                    {p.status === 'pending' && (
                      <div className="flex gap-2">
                        <button className={btnCls} disabled={busy === p.id} onClick={() => act(p.id, async () => { const { error } = await supabase.rpc('admin_verify_payment', { p_payment_id: p.id, p_approve: true }); if (error) throw error; }, 'Payment approved and Pass Pro activated.')}><CheckCircle2 className="inline w-4 h-4 mr-1" />Approve</button>
                        <button className={ghostCls} disabled={busy === p.id} onClick={() => act(p.id, async () => { const { error } = await supabase.rpc('admin_verify_payment', { p_payment_id: p.id, p_approve: false }); if (error) throw error; }, 'Payment rejected.')}><XCircle className="inline w-4 h-4 mr-1" />Reject</button>
                      </div>
                    )}
                    {p.status === 'approved' && (
                      <div className="flex flex-wrap items-center gap-2 self-start">
                        {rollbackConfirmId === p.id ? (
                          <>
                            <button
                              className="min-h-[36px] rounded-xl bg-[#DC2626] hover:bg-[#B91C1C] px-3 py-1.5 text-xs font-extrabold text-white cursor-pointer"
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
                            className={ghostCls + ' !min-h-[36px] !py-1.5 !px-3 !text-xs text-[#DC2626]'}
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
            {!filteredPayments.length && <div className={cardCls}><p className="text-sm text-[#5B6570] dark:text-[#94A3B8]">No payments match this filter.</p></div>}
          </section>
        )}

        {!subViewOpen && (view === 'reports' || view === 'contributions') && (
          <section className="space-y-3">
            {(view === 'reports' ? openReports : contributions).map((r) => (
              <div key={r.id} className={cardCls}>
                <p className="text-[11px] font-black uppercase text-[#EA580C]">{r.issue_type} • {r.status}</p>
                <h3 className="font-extrabold text-[#1C2733] dark:text-[#F8FAFC] mt-0.5">{r.question_preview || r.shift_title || 'Report'}</h3>
                <p className="text-[13px] text-[#5B6570] dark:text-[#94A3B8] whitespace-pre-wrap mt-1">{r.issue_note || ''}</p>
                <p className="text-[12px] text-[#64748B] dark:text-[#94A3B8] mt-1">{r.reporter_email || 'Guest'} • {new Date(r.created_at).toLocaleString('en-IN')}</p>
                <div className="flex flex-wrap gap-2 mt-3">
                  {view === 'reports' && (
                    <>
                      <button className={btnCls + ' !min-h-[38px] !py-1.5 !text-xs'} onClick={() => {
                        setPrefillQbank({
                          question: r.question_preview || r.shift_title || '',
                          source_ref: r.question_uid || r.id || '',
                          explanation: r.issue_note || '',
                          exam: r.exam || 'RRB',
                        });
                        open('qbank');
                      }}>
                        <Wrench className="inline w-3.5 h-3.5 mr-1" />Fix / Override in QBank →
                      </button>
                      <button className={ghostCls + ' !min-h-[38px] !py-1.5 !text-xs'} onClick={() => {
                        setPrefillOverride({
                          question_uid: r.question_uid || '',
                          question_en: r.question_preview || r.shift_title || '',
                          explanation_en: r.issue_note || '',
                        });
                        open('overrides');
                      }}>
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
            {!(view === 'reports' ? openReports : contributions).length && <div className={cardCls}><p className="text-sm text-[#5B6570] dark:text-[#94A3B8]">Nothing here yet.</p></div>}
          </section>
        )}

        {!subViewOpen && view === 'akdata' && (
          <section className="space-y-4">
            <div className="grid md:grid-cols-2 gap-3">
              <div className={cardCls}>
                <h2 className="font-extrabold text-[#1C2733] dark:text-[#F8FAFC] mb-1">Entries by Exam</h2>
                <p className="text-[11px] text-[#5B6570] dark:text-[#94A3B8] mb-3">Tap any exam bar to open individual entries.</p>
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

        {!subViewOpen && view === 'settings' && (
          <section className="grid lg:grid-cols-2 gap-4 items-start">
            <div className={cardCls + ' space-y-3'}>
              <h2 className="font-extrabold text-[#1C2733] dark:text-[#F8FAFC]">Site Announcement Strip</h2>
              <textarea className={inputCls} rows={3} placeholder="Announcement text shown at top of Homepage" value={announcement} onChange={(e) => setAnnouncement(e.target.value)} />
              <button className={btnCls} onClick={() => saveSetting('announcement', { text: announcement, active: Boolean(announcement.trim()) })}>Save Announcement</button>
            </div>
            <div className={cardCls + ' space-y-3'}>
              <h2 className="font-extrabold text-[#1C2733] dark:text-[#F8FAFC]">Homepage Offer Headline</h2>
              <input className={inputCls} placeholder="Banner headline" value={bannerTitle} onChange={(e) => setBannerTitle(e.target.value)} />
              <button className={btnCls} onClick={() => saveSetting('home_banner', { title: bannerTitle, active: Boolean(bannerTitle.trim()) })}>Save Banner</button>
              <p className="text-[12px] text-[#5B6570] dark:text-[#94A3B8]">Live-wired to Homepage carousel &amp; announcement strip via database site_settings.</p>
            </div>
            <div className={cardCls + ' space-y-3'}>
              <h2 className="font-extrabold text-[#1C2733] dark:text-[#F8FAFC]">Dynamic Pass Pro Pricing &amp; Flash Sale</h2>
              <label className="flex items-center gap-2 text-xs font-bold text-[#1C2733] dark:text-[#F8FAFC] cursor-pointer">
                <input type="checkbox" className="accent-[#EA580C] w-4 h-4" checked={Boolean(pricingForm.active)} onChange={(e) => setPricingForm((s) => ({ ...s, active: e.target.checked }))} />
                Enable Live Price Override in Checkout Modal
              </label>
              <div className="grid sm:grid-cols-3 gap-2">
                <input type="number" className={inputCls} placeholder="Pass Pro ₹" value={pricingForm.passProPrice} onChange={(e) => setPricingForm((s) => ({ ...s, passProPrice: e.target.value }))} />
                <input type="number" className={inputCls} placeholder="Maha Pack ₹" value={pricingForm.mahaPackPrice} onChange={(e) => setPricingForm((s) => ({ ...s, mahaPackPrice: e.target.value }))} />
                <input className={inputCls} placeholder="Badge (FLASH SALE)" value={pricingForm.flashBadge} onChange={(e) => setPricingForm((s) => ({ ...s, flashBadge: e.target.value }))} />
              </div>
              <div className="flex flex-wrap gap-2">
                <button className={btnCls} onClick={() => saveSetting('pricing_config', {
                  active: Boolean(pricingForm.active),
                  passProPrice: Number(pricingForm.passProPrice) || 49,
                  mahaPackPrice: Number(pricingForm.mahaPackPrice) || 149,
                  flashBadge: pricingForm.flashBadge.trim() || 'FLASH SALE',
                })}>
                  Save Dynamic Pricing
                </button>
                <button className={ghostCls} onClick={() => {
                  setPricingForm((s) => ({ ...s, active: false }));
                  saveSetting('pricing_config', {
                    active: false,
                    passProPrice: Number(pricingForm.passProPrice) || 49,
                    mahaPackPrice: Number(pricingForm.mahaPackPrice) || 149,
                    flashBadge: pricingForm.flashBadge.trim() || 'FLASH SALE',
                  });
                }}>
                  Disable Sale
                </button>
              </div>
            </div>
            <div className={cardCls + ' space-y-3'}>
              <h2 className="font-extrabold text-[#1C2733] dark:text-[#F8FAFC]">Sitewide Maintenance / Emergency Notice</h2>
              <label className="flex items-center gap-2 text-xs font-bold text-[#1C2733] dark:text-[#F8FAFC] cursor-pointer">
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

        {!subViewOpen && view === 'ledger' && (
          <section className="space-y-4">
            <section className="grid grid-cols-2 lg:grid-cols-4 gap-3">
              <Stat label="Settled Income" value={`₹${payments.filter((x) => x.status === 'approved').reduce((sum, x) => sum + Number(x.amount || 0), 0).toLocaleString('en-IN')}`} />
              <Stat label="Approved Transactions" value={payments.filter((x) => x.status === 'approved').length} accent="text-[#16A34A]" />
              <Stat label="Registered Users" value={profiles.length} accent="text-[#1D6FB8]" />
              <Stat label="Paid Users" value={profiles.filter((x) => x.pass_pro_plan === 'paid').length} accent="text-[#7C3AED]" />
            </section>
            <div className={cardCls + ' space-y-3'}>
              <h2 className="font-extrabold text-[#1C2733] dark:text-[#F8FAFC]">Income Proof &amp; Users CRM Exports</h2>
              <p className="text-sm text-[#5B6570] dark:text-[#94A3B8]">Sync ledger to Google Sheet, or download income proof, users CRM CSV, and ITR / bank statement PDF.</p>
              <div className="flex flex-wrap gap-2">
                <button className={btnCls} disabled={syncingSheets} onClick={syncSheets}><RefreshCw className={`inline w-4 h-4 mr-1 ${syncingSheets ? 'animate-spin' : ''}`} />{syncingSheets ? 'Syncing Sheet…' : 'Sync to Google Sheet'}</button>
                <button className={ghostCls} onClick={() => exportIncomeProofCsv(payments, profiles)}><Download className="inline w-4 h-4 mr-1" />Income Proof CSV</button>
                <button className={ghostCls} onClick={() => exportUsersCrmCsv(profiles)}><Download className="inline w-4 h-4 mr-1" />Users CRM CSV</button>
                <button className={ghostCls} disabled={connectingBot} onClick={activateTelegramBot}><Send className="inline w-4 h-4 mr-1" />{connectingBot ? 'Activating Bot…' : 'Activate Telegram Bot'}</button>
                <button className={ghostCls} onClick={() => printIncomeProofStatementPdf({ payments, profiles })}><Printer className="inline w-4 h-4 mr-1" />ITR / Bank Proof PDF</button>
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
            cardCls={cardCls}
            btnCls={btnCls}
            ghostCls={ghostCls}
          />
        )}
        {!subViewOpen && ['notify', 'telegram', 'qbank', 'live', 'builder', 'banners', 'coupons', 'student', 'support', 'leaderboard', 'report', 'ai'].includes(view) && (
          <AdminAddons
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

        {student360State && (
          <section className="space-y-4">
            <ServiceBackBar
              title="Student 360° Diagnostic"
              backLabel={student360State.backLabel}
              onBack={() => { setStudent360State(null); window.scrollTo({ top: 0 }); }}
            />
            <AdminStudent360Modal userId={student360State.userId} />
          </section>
        )}

        {!student360State && membershipModalUser && (
          <section aria-label="Flexible Membership & Ad-Free Override" className="space-y-4">
            <ServiceBackBar
              title="Flexible Membership & Ad-Free Override"
              backLabel="Users CRM"
              onBack={() => { setMembershipModalUser(null); window.scrollTo({ top: 0 }); }}
            />
            <div className="rounded-2xl bg-white dark:bg-[#141822] border border-[#DFE3E8] dark:border-[#252B3B] shadow-sm overflow-hidden">
              <div className="rp-keep-dark bg-gradient-to-r from-[#181B22] to-[#252936] px-5 py-4 text-white">
                <p className="text-[10px] font-black uppercase tracking-wider text-[#FDBA74]">Flexible Membership &amp; Ad-Free Override</p>
                <h3 className="text-lg font-black truncate text-white">{membershipModalUser.full_name || 'Student'}</h3>
                <p className="text-xs text-[#CBD5E1] truncate">{membershipModalUser.email}</p>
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
                      <label className="block text-[11px] font-black uppercase tracking-wider text-[#5B6570] dark:text-[#94A3B8] mb-1">Validity Days</label>
                      <input
                        type="number"
                        className={inputCls}
                        placeholder="Days (0 = keep current)"
                        value={membershipDraft.days ?? 30}
                        onChange={(e) => setMembershipDraft((s) => ({ ...s, days: Number(e.target.value) }))}
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-black uppercase tracking-wider text-[#5B6570] dark:text-[#94A3B8] mb-1">Admin Note (Optional)</label>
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
                  <label className="flex items-center gap-2 rounded-xl border border-[#FED7AA] dark:border-[#5C3218] bg-[#FFF7ED] dark:bg-[#1E1712] p-3 text-xs font-bold text-[#1C2733] dark:text-[#F8FAFC] cursor-pointer">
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
                  <button type="button" className={ghostCls} onClick={() => setMembershipModalUser(null)}>Cancel</button>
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
                      setMembershipModalUser(null);
                    }, `Updated membership (${membershipDraft.plan}, ${membershipDraft.adFree ? 'Ad-Free' : 'With Ads'}).`)}
                  >
                    Apply Membership
                  </button>
                </div>
              </div>
            </div>
          </section>
        )}

        {!student360State && !membershipModalUser && drilldownState && (
          <section className="space-y-4">
            <ServiceBackBar
              title={drilldownState.title}
              backLabel={drilldownState.backLabel}
              onBack={() => { setDrilldownState(null); window.scrollTo({ top: 0 }); }}
            />
            <AdminDrilldownPanel
              metric={drilldownState.metric}
              filter={drilldownState.filter}
              onClose={() => setDrilldownState(null)}
              onOpen360={(uid) => open360(uid, drilldownState.title)}
              onInspectUser={(email) => {
                setDrilldownState(null);
                jumpToCrmUser(email);
              }}
            />
          </section>
        )}
      </div>
    </main>
  );
}
