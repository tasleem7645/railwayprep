import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle, BarChart3, Bell, BookOpen, Bot, CalendarDays, CheckCircle2, ClipboardList, Crown,
  Download, Eye, Flag, Gift, Megaphone, Printer, RefreshCw, Search, Send, Settings, ShieldCheck,
  SlidersHorizontal, Sparkles, Users, Wallet, Wrench, XCircle,
} from 'lucide-react';
import { supabase, isUserAdmin } from '../lib/supabaseClient';
import { ServiceHub, ServiceBackBar } from './ServiceHub';
import AdminAddons from './AdminAddons';
import AdminCmsEditor from './AdminCmsEditor';
import AdminDrilldownPanel from './AdminDrilldownPanel';
import ShiftQuestionAdmin from './ShiftQuestionAdmin';
import { AdminRoleManagementPanel } from './ContributorPanels';
import { exportIncomeProofCsv, exportUsersCrmCsv, printIncomeProofStatementPdf, formatIstDateTime } from '../utils/incomeLedgerExport';
import { isAdFreeUser } from '../utils/passType';

const inputCls = 'w-full rounded-xl border border-[#DFE3E8] dark:border-[#2A3347] bg-white dark:bg-[#0B0E14] px-3.5 py-2.5 text-sm text-[#1C2733] dark:text-[#F8FAFC] outline-none focus:border-[#EA580C]';
const btnCls = 'min-h-[42px] rounded-xl bg-[#EA580C] hover:bg-[#C24E0A] px-4 py-2 text-sm font-extrabold text-white cursor-pointer disabled:opacity-50 transition-colors';
const ghostCls = 'min-h-[40px] rounded-xl bg-white dark:bg-[#1C2230] border border-[#DFE3E8] dark:border-[#2A3347] px-4 py-2 text-[13px] font-bold text-[#1C2733] dark:text-[#E2E8F0] hover:border-[#EA580C] cursor-pointer disabled:opacity-50 transition-colors';
const cardCls = 'rounded-2xl bg-white dark:bg-[#141822] border border-[#DFE3E8] dark:border-[#252B3B] p-4 shadow-sm';

const CRM_PAGE_SIZE = 30;

function Stat({ label, value, sub, accent = 'text-[#EA580C]', onClick = null, active = false, hint = '' }) {
  const Tag = onClick ? 'button' : 'div';
  return (
    <Tag
      type={onClick ? 'button' : undefined}
      onClick={onClick || undefined}
      className={`${cardCls} text-left w-full ${onClick ? 'cursor-pointer transition-all hover:border-[#EA580C]' : ''} ${active ? 'border-2 !border-[#EA580C] ring-2 ring-[#EA580C]/20' : ''}`}
    >
      <p className={`text-[11px] font-black uppercase tracking-wider ${accent}`}>{label}</p>
      <p className="mt-1 text-2xl font-black text-[#1C2733] dark:text-[#F8FAFC]">{value ?? '—'}</p>
      {sub ? <p className="text-[12px] text-[#5B6570] dark:text-[#94A3B8]">{sub}</p> : null}
      {onClick ? <p className="mt-1 text-[11px] font-bold text-[#EA580C]">{active ? 'Viewing details below ↓' : (hint || 'Tap for details →')}</p> : null}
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

  // Flexible Membership Customizer + User Inspector state
  const [membershipOpenId, setMembershipOpenId] = useState(null);
  const [membershipDraft, setMembershipDraft] = useState({});
  const [inspectedUser, setInspectedUser] = useState(null);

  // Dashboard & AK Data clickable drill-down state
  const [homeDrilldown, setHomeDrilldown] = useState(null);
  const [akDrilldownFilter, setAkDrilldownFilter] = useState(null);

  // Error Queue -> QBank fix prefill bridge
  const [prefillQbank, setPrefillQbank] = useState(null);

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

  const open = (v) => { setView(v); window.scrollTo({ top: 0 }); };
  const jumpToCrmUser = (queryStr = '') => {
    setCrmQuery(queryStr || '');
    setCrmFilter('all');
    setCrmPage(0);
    open('users');
  };
  const openMembershipCustom = (p) => {
    if (membershipOpenId === p.id) {
      setMembershipOpenId(null);
      return;
    }
    const plan = p.pass_pro_plan || (p.is_pass_pro ? 'admin_grant' : 'free');
    setMembershipDraft({
      plan: plan === 'free' ? 'admin_grant' : plan,
      days: 30,
      adFree: isAdFreeUser(p),
      note: '',
    });
    setMembershipOpenId(p.id);
  };
  const inspectCrmStudent = (userId) => act(`inspect-${userId}`, async () => {
    const { data, error } = await supabase.rpc('admin_student_profile', { p_user_id: userId });
    if (error) throw error;
    setInspectedUser(data);
  }, 'Loaded complete student profile.');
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

        {!view && pending && (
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

        {!view && (
          <>
            <section className="grid grid-cols-2 lg:grid-cols-4 gap-3">
              <Stat
                label="Total Users"
                value={stats?.users}
                sub={`${stats?.pass_pro_users ?? '—'} active Pass Pro`}
                active={homeDrilldown?.metric === 'total_users'}
                onClick={() => setHomeDrilldown((prev) => (prev?.metric === 'total_users' ? null : { metric: 'total_users' }))}
              />
              <Stat
                label="Tests Attempted"
                value={stats?.tests_attempted}
                sub={`${stats?.tests_today ?? '—'} today`}
                accent="text-[#16A34A]"
                active={homeDrilldown?.metric === 'tests_attempted'}
                onClick={() => setHomeDrilldown((prev) => (prev?.metric === 'tests_attempted' ? null : { metric: 'tests_attempted' }))}
              />
              <Stat
                label="Pass Pro Sales"
                value={stats ? `₹${Number(stats.sales_inr || 0).toLocaleString('en-IN')}` : null}
                sub={`${stats?.pending_payments ?? '—'} payments pending`}
                accent="text-[#1D6FB8]"
                active={homeDrilldown?.metric === 'revenue_total'}
                onClick={() => setHomeDrilldown((prev) => (prev?.metric === 'revenue_total' ? null : { metric: 'revenue_total' }))}
              />
              <Stat
                label="Points Balance"
                value={stats?.points_balance_total}
                sub={`${stats?.points_issued ?? '—'} points issued`}
                accent="text-[#7C3AED]"
                active={homeDrilldown?.metric === 'points_balance'}
                onClick={() => setHomeDrilldown((prev) => (prev?.metric === 'points_balance' ? null : { metric: 'points_balance' }))}
              />
            </section>
            {homeDrilldown && (
              <AdminDrilldownPanel
                metric={homeDrilldown.metric}
                filter={homeDrilldown.filter}
                onClose={() => setHomeDrilldown(null)}
                onInspectUser={jumpToCrmUser}
              />
            )}
            <section className="grid md:grid-cols-2 gap-3">
              <div className={cardCls}>
                <h2 className="font-extrabold text-[#1C2733] dark:text-[#F8FAFC] mb-1">Exam Preferences</h2>
                <p className="text-[11px] text-[#5B6570] dark:text-[#94A3B8] mb-3">Tap any exam bar to view students targeting it.</p>
                <Bars
                  data={stats?.exam_preferences}
                  empty="No exam preferences saved yet."
                  activeKey={homeDrilldown?.metric === 'exam_preferences' ? homeDrilldown.filter : ''}
                  onBarClick={(k) => setHomeDrilldown({ metric: 'exam_preferences', filter: k })}
                />
              </div>
              <div className={cardCls}>
                <h2 className="font-extrabold text-[#1C2733] dark:text-[#F8FAFC] mb-1">Answer Key Entries by Exam</h2>
                <p className="text-[11px] text-[#5B6570] dark:text-[#94A3B8] mb-3">Tap any exam bar to inspect exact shift entries.</p>
                <Bars
                  data={stats?.answer_key_by_exam}
                  empty="No answer-key entries yet."
                  activeKey={homeDrilldown?.metric === 'answer_key_entries' ? homeDrilldown.filter : ''}
                  onBarClick={(k) => setHomeDrilldown({ metric: 'answer_key_entries', filter: k })}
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
                  { icon: Crown, title: 'Leaderboard Control', desc: 'Exclude or restore student accounts', onClick: () => open('leaderboard') },
                ]},
                { label: '5. Growth, Telegram & AI Tutor', color: 'text-[#7C3AED]', tiles: [
                  { icon: Send, title: 'Telegram Direct Publisher', desc: '1-click live channel post via Bot API + drafts', badge: Number(pc.telegram) > 0 ? `${pc.telegram} queued` : 'BOT', urgency: urgencyOf('telegram'), onClick: () => open('telegram') },
                  { icon: Bot, title: 'AI Tutor & Evolution', desc: 'Cache hits, feedback & verify predicted Qs', badge: 'LIVE AI', onClick: () => open('ai') },
                  { icon: ClipboardList, title: 'Daily Report & Backup', desc: 'Audit log, JSON backup & stats snapshot', onClick: () => open('report') },
                ]},
              ]}
            />
          </>
        )}

        {view && (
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

        {view === 'cms' && (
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

        {view === 'users' && (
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
                      onClick={() => { setCrmFilter(k); setCrmPage(0); }}>
                      {lbl}
                    </button>
                  ))}
                </div>
              </div>
              <label className="relative block">
                <Search className="absolute left-3.5 top-3 w-4 h-4 text-[#7A8794]" />
                <input className={inputCls + ' pl-10'} placeholder="Server search across all users by name, email or referral code..." value={crmQuery} onChange={(e) => { setCrmQuery(e.target.value); setCrmPage(0); }} />
              </label>
            </div>

            {crmLoading && <div className={cardCls}><p className="text-sm text-[#5B6570] dark:text-[#94A3B8]">Querying directory…</p></div>}

            {!crmLoading && crmRows.map((p) => {
              const adFree = isAdFreeUser(p);
              const isCustomOpen = membershipOpenId === p.id;
              return (
                <div key={p.id} className={cardCls + ' space-y-3'}>
                  <div className="flex flex-wrap justify-between gap-3">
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
                      <button className={ghostCls + ' !min-h-[36px] !py-1.5 !px-3 !text-xs'} onClick={() => inspectCrmStudent(p.id)}>
                        <Eye className="inline w-3.5 h-3.5 mr-1" />Details
                      </button>
                      <button className={ghostCls + ' !min-h-[36px] !py-1.5 !px-3 !text-xs'} disabled={busy === p.id} onClick={() => act(p.id, async () => { const { error } = await supabase.rpc('admin_adjust_points', { p_user_id: p.id, p_delta: 100, p_reason: 'admin_bonus' }); if (error) throw error; }, '100 points added.')}>+100 Pts</button>
                      <button className={ghostCls + ' !min-h-[36px] !py-1.5 !px-3 !text-xs text-[#DC2626]'} disabled={busy === p.id} onClick={() => act(p.id, async () => { const { error } = await supabase.rpc('admin_set_membership', { p_user_id: p.id, p_days: -3650, p_plan: 'free', p_ad_free: false, p_note: 'revoke' }); if (error) throw error; }, 'Pass Pro revoked.')}>Revoke</button>
                    </div>
                  </div>

                  {isCustomOpen && (
                    <div className="rounded-xl border border-[#FED7AA] dark:border-[#5C3218] bg-[#FFF7ED] dark:bg-[#1E1712] p-3 space-y-2.5">
                      <p className="text-[11px] font-black uppercase tracking-wider text-[#EA580C]">Flexible Membership &amp; Ad-Free Override</p>
                      <div className="grid sm:grid-cols-3 gap-2">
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
                        <input
                          type="number"
                          className={inputCls}
                          placeholder="Days (0 = keep current)"
                          value={membershipDraft.days ?? 30}
                          onChange={(e) => setMembershipDraft((s) => ({ ...s, days: Number(e.target.value) }))}
                        />
                        <input
                          className={inputCls}
                          placeholder="Reason / note (optional)"
                          value={membershipDraft.note || ''}
                          onChange={(e) => setMembershipDraft((s) => ({ ...s, note: e.target.value }))}
                        />
                      </div>
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <label className="flex items-center gap-2 text-xs font-bold text-[#1C2733] dark:text-[#F8FAFC] cursor-pointer">
                          <input
                            type="checkbox"
                            className="accent-[#EA580C] w-4 h-4"
                            checked={Boolean(membershipDraft.adFree)}
                            onChange={(e) => setMembershipDraft((s) => ({ ...s, adFree: e.target.checked }))}
                          />
                          Ad-Free Experience (Hide All Ads for this user)
                        </label>
                        <div className="flex flex-wrap gap-1.5">
                          {[0, 7, 30, 90, 365].map((d) => (
                            <button key={d} type="button" className="rounded-lg bg-white dark:bg-[#141822] border border-[#DFE3E8] dark:border-[#2A3347] px-2.5 py-1 text-[11px] font-bold cursor-pointer" onClick={() => setMembershipDraft((s) => ({ ...s, days: d }))}>
                              {d === 0 ? 'Keep Expiry' : `${d}d`}
                            </button>
                          ))}
                          <button
                            type="button"
                            className={btnCls + ' !min-h-[34px] !py-1 !px-3.5 !text-xs'}
                            disabled={busy === `custom-${p.id}`}
                            onClick={() => act(`custom-${p.id}`, async () => {
                              const { error } = await supabase.rpc('admin_set_membership', {
                                p_user_id: p.id,
                                p_days: Number(membershipDraft.days || 0),
                                p_plan: membershipDraft.plan || 'admin_grant',
                                p_ad_free: Boolean(membershipDraft.adFree),
                                p_note: membershipDraft.note || 'custom_admin',
                              });
                              if (error) throw error;
                              setMembershipOpenId(null);
                            }, `Updated membership (${membershipDraft.plan}, ${membershipDraft.adFree ? 'Ad-Free' : 'With Ads'}).`)}
                          >
                            Apply Membership
                          </button>
                        </div>
                      </div>
                    </div>
                  )}

                  {inspectedUser?.profile?.id === p.id && (
                    <div className="rounded-xl border border-[#DFE3E8] dark:border-[#252B3B] bg-[#F8FAFC] dark:bg-[#0B0E14] p-3 text-xs text-[#33475C] dark:text-[#CBD5E1] space-y-1">
                      <p><b>Attempts:</b> {inspectedUser.attempts} • <b>Points Balance:</b> {inspectedUser.points} • <b>Active Pro:</b> {inspectedUser.profile.is_pass_pro ? 'Yes' : 'No'}</p>
                      {(inspectedUser.recent_attempts || []).map((a, i) => (
                        <p key={i}>• {a.test_id} — <b>{a.score}/{a.total_marks}</b> ({a.accuracy}%) • {formatIstDateTime(a.created_at)}</p>
                      ))}
                      {(inspectedUser.payments || []).map((pay, i) => (
                        <p key={`p${i}`}>• Payment ₹{pay.amount} • {pay.status} • {pay.plan_key} • {formatIstDateTime(pay.created_at)}</p>
                      ))}
                    </div>
                  )}
                </div>
              );
            })}

            {!crmLoading && !crmRows.length && (
              <div className={cardCls}><p className="text-sm text-[#5B6570] dark:text-[#94A3B8]">No users match this filter.</p></div>
            )}

            <div className="flex items-center justify-between gap-3 pt-1">
              <button className={ghostCls} disabled={crmPage === 0 || crmLoading} onClick={() => setCrmPage((p) => Math.max(0, p - 1))}>Prev Page</button>
              <span className="text-xs font-bold text-[#5B6570] dark:text-[#94A3B8]">Page {crmPage + 1} of {crmTotalPages}</span>
              <button className={ghostCls} disabled={crmPage + 1 >= crmTotalPages || crmLoading} onClick={() => setCrmPage((p) => p + 1)}>Next Page</button>
            </div>
          </section>
        )}

        {view === 'payments' && (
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
              <button className={ghostCls + ' !min-h-[34px] !py-1 !px-3 !text-xs'} onClick={() => exportIncomeProofCsv(payments, profiles)}>
                <Download className="inline w-3.5 h-3.5 mr-1" />Export CSV
              </button>
            </div>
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
                  </div>
                </div>
              );
            })}
            {!filteredPayments.length && <div className={cardCls}><p className="text-sm text-[#5B6570] dark:text-[#94A3B8]">No payments match this filter.</p></div>}
          </section>
        )}

        {(view === 'reports' || view === 'contributions') && (
          <section className="space-y-3">
            {(view === 'reports' ? openReports : contributions).map((r) => (
              <div key={r.id} className={cardCls}>
                <p className="text-[11px] font-black uppercase text-[#EA580C]">{r.issue_type} • {r.status}</p>
                <h3 className="font-extrabold text-[#1C2733] dark:text-[#F8FAFC] mt-0.5">{r.question_preview || r.shift_title || 'Report'}</h3>
                <p className="text-[13px] text-[#5B6570] dark:text-[#94A3B8] whitespace-pre-wrap mt-1">{r.issue_note || ''}</p>
                <p className="text-[12px] text-[#64748B] dark:text-[#94A3B8] mt-1">{r.reporter_email || 'Guest'} • {new Date(r.created_at).toLocaleString('en-IN')}</p>
                <div className="flex flex-wrap gap-2 mt-3">
                  {view === 'reports' && (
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

        {view === 'akdata' && (
          <section className="space-y-4">
            <div className="grid md:grid-cols-2 gap-3">
              <div className={cardCls}>
                <h2 className="font-extrabold text-[#1C2733] dark:text-[#F8FAFC] mb-1">Entries by Exam</h2>
                <p className="text-[11px] text-[#5B6570] dark:text-[#94A3B8] mb-3">Tap any exam bar to view individual entries.</p>
                <Bars
                  data={stats?.answer_key_by_exam}
                  empty="No entries yet."
                  activeKey={akDrilldownFilter ?? ''}
                  onBarClick={(k) => setAkDrilldownFilter(k)}
                />
              </div>
              <Stat
                label="Total Answer Key Entries"
                value={stats?.answer_key_entries}
                sub="Aggregate + anonymous shift score logs"
                active={akDrilldownFilter === ''}
                onClick={() => setAkDrilldownFilter('')}
              />
            </div>
            {akDrilldownFilter !== null && (
              <AdminDrilldownPanel
                metric="answer_key_entries"
                filter={akDrilldownFilter}
                onClose={() => setAkDrilldownFilter(null)}
              />
            )}
          </section>
        )}

        {view === 'settings' && (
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
          </section>
        )}

        {view === 'ledger' && (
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

        {view === 'shiftquestions' && <ShiftQuestionAdmin setMsg={setMsg} />}
        {view === 'roles' && <AdminRoleManagementPanel setMsg={setMsg} />}
        {['notify', 'telegram', 'qbank', 'live', 'builder', 'banners', 'coupons', 'student', 'support', 'leaderboard', 'report', 'ai'].includes(view) && (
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
          />
        )}
      </div>
    </main>
  );
}
