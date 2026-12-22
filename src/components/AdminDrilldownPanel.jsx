import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { ArrowLeft, ChevronRight, Eye, RefreshCw, Search, UserCheck } from 'lucide-react';
import { supabase } from '../lib/supabaseClient';
import { formatIstDateTime } from '../utils/incomeLedgerExport';
import { isAdFreeUser } from '../utils/passType';
import { classifyPayment, paymentReference } from '../utils/paymentState';
import AdminVerifiedBadge, { emailVerifiedOf } from './AdminVerifiedBadge';

const METRIC_META = {
  live_students_15m: { title: 'Live Students (Last 15 Mins)', empty: 'No signed-in students active in the last 15 minutes.' },
  active_today: { title: 'Active Students Today', empty: 'No signed-in student heartbeats recorded today yet.' },
  site_visits_today: { title: 'All Site Visits Today (Cookieless)', empty: 'No cookieless site visits recorded today yet.' },
  site_visits_15m: { title: 'Live All-Browser Traffic (Last 15 Mins)', empty: 'No page visits recorded in the last 15 minutes.' },
  tests_attempted: { title: 'All Recent Test Attempts', empty: 'No test attempts found yet.' },
  tests_today: { title: 'Tests Attempted Today (IST)', empty: 'No tests submitted today yet.' },
  total_users: { title: 'Registered Students Directory', empty: 'No registered users found.' },
  new_users_today: { title: 'New Signups Today (IST)', empty: 'No new registrations today yet.' },
  pass_pro_users: { title: 'Active Pass Pro Members', empty: 'No active Pass Pro members yet.' },
  revenue_today: { title: 'Approved Sales Today (IST)', empty: 'No approved revenue today yet.' },
  revenue_total: { title: 'Approved Pass Pro Transactions', empty: 'No approved payments recorded yet.' },
  pending_payments: { title: 'Payments Needing Action', empty: 'No payments need action. Incomplete checkouts are not shown here.' },
  points_balance: { title: 'Points Ledger Activity', empty: 'No points transactions yet.' },
  points_issued: { title: 'Points Issued History', empty: 'No points awarded yet.' },
  open_support: { title: 'Open Support Tickets', empty: 'No open support tickets.' },
  queued_telegram: { title: 'Queued Telegram Posts', empty: 'No queued Telegram posts.' },
  answer_key_entries: { title: 'Answer Key Shift Submissions', empty: 'No answer-key entries match this filter.' },
  exam_preferences: { title: 'Students by Exam Preference', empty: 'No students saved this exam preference yet.' },
  // Growth Funnel clickable drill-down (2026-12-18)
  growth_signups: { title: 'New Signups', empty: 'No signups in this period yet.' },
  growth_activation: { title: 'Activated Students (1+ Test)', empty: 'No student has taken a test in this period yet.' },
  growth_paid: { title: 'Paid Pass Pro Students', empty: 'No paid students in this period yet.' },
  growth_fraud: { title: 'Fraud Signals', empty: 'All clear — no fraud signals detected.' },
  growth_fraud_utr: { title: 'Payments With This Payment ID', empty: 'No payments with this ID.' },
  growth_stage_goal: { title: 'Saved Target Exam Goal', empty: 'No student has saved a target exam goal in this period yet.' },
  growth_stage_attempted: { title: 'Attempted 1+ CBT Mock', empty: 'No student has attempted a mock in this period yet.' },
  growth_stage_points: { title: 'Earned Points / Streak', empty: 'No student earned points in this period yet.' },
  growth_stage_checkout: { title: 'Submitted Checkout', empty: 'No student submitted a checkout in this period yet.' },
  growth_stage_paid: { title: 'Approved Paid Pass Pro', empty: 'No approved paid students in this period yet.' },
  growth_source: { title: 'Signups From Source', empty: 'No signups from this source in this period yet.' },
  growth_ref_clicks: { title: 'Referral Link Clicks', empty: 'No referral link clicks in this period yet. Clicks are counted once per visitor per day; visitor identity is not stored.' },
  growth_ref_signups: { title: 'Signed Up Via Invite', empty: 'No invite signups in this period yet.' },
  growth_ref_test: { title: 'Invited Students Who Took First Test', empty: 'No invited student has taken a test yet.' },
  growth_ref_pro: { title: 'Invited Students Who Became PRO', empty: 'No invited student has become PRO yet.' },
  growth_co_pricing: { title: 'Saw Pricing / Pass Pro Page', empty: 'No logged-in student viewed pricing in this period yet.' },
  growth_co_pay: { title: 'Tapped Pay (Checkout Started)', empty: 'No student tapped Pay in this period yet.' },
  growth_co_orders: { title: 'Orders Created', empty: 'No orders created in this period yet.' },
  growth_co_success: { title: 'Successful Payments', empty: 'No successful payments in this period yet.' },
  growth_co_abandoned: { title: 'Abandoned / Failed Orders', empty: 'No abandoned or failed orders in this period.' },
  growth_co_pending: { title: 'Pending Orders', empty: 'No pending orders in this period.' },
  growth_rev_today: { title: 'Revenue Today (IST) — Payments', empty: 'No approved payments today yet.' },
  growth_rev_7d: { title: 'Revenue Last 7 Days — Payments', empty: 'No approved payments in the last 7 days.' },
  growth_rev_30d: { title: 'Revenue Last 30 Days — Payments', empty: 'No approved payments in the last 30 days.' },
  growth_rev_month: { title: 'Revenue This Month (IST) — Payments', empty: 'No approved payments this month yet.' },
  growth_rev_range: { title: 'Revenue In Selected Period — Payments', empty: 'No approved payments in this period.' },
  growth_rev_aov: { title: 'Orders Behind Average Order Value', empty: 'No approved orders in this period.' },
  growth_rev_refunds: { title: 'Refunded Orders', empty: 'No refunds in this period.' },
  growth_expiring: { title: 'PRO Passes Expiring In Next 30 Days', empty: 'No PRO pass expires in the next 30 days.' },
  growth_coupons: { title: 'All Coupons', empty: 'No coupons created yet — create one from Coupons & Checkout Offers.' },
  growth_coupon: { title: 'Coupon Redeemers', empty: 'Nobody redeemed this coupon in this period yet.' },
  growth_campaigns: { title: 'All Campaigns', empty: 'No campaigns sent in this period yet.' },
  growth_campaign: { title: 'Campaign Deliveries', empty: 'No deliveries recorded for this campaign yet.' },
};

function timeAgoLabel(iso) {
  if (!iso) return '—';
  const sec = Math.max(0, Math.floor((Date.now() - new Date(iso).getTime()) / 1000));
  if (sec < 60) return `${sec}s ago`;
  if (sec < 3600) return `${Math.floor(sec / 60)}m ago`;
  if (sec < 86400) return `${Math.floor(sec / 3600)}h ago`;
  return `${Math.floor(sec / 86400)}d ago`;
}

function durationLabel(secs) {
  const s = Number(secs || 0);
  if (!s) return '—';
  const mins = Math.floor(s / 60);
  const rem = s % 60;
  return mins > 0 ? `${mins}m ${rem}s` : `${rem}s`;
}

export default function AdminDrilldownPanel({
  metric,
  filter = '',
  title: titleOverride = '',
  onClose = null,
  showBackInHeader = false,
  onInspectUser = null,
  onOpen360 = null,
  initialDays = 0,
  onOpenDrilldown = null,
}) {
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState('');
  const [search, setSearch] = useState('');
  const isGrowth = String(metric || '').startsWith('growth_');
  const [days, setDays] = useState(initialDays || 0);
  useEffect(() => { setDays(initialDays || 0); }, [metric, filter, initialDays]);

  const load = useCallback(async () => {
    if (!metric) return;
    setLoading(true);
    setErr('');
    try {
      const { data, error } = isGrowth
        ? await supabase.rpc('admin_growth_drilldown', {
            p_metric: metric,
            p_filter: filter || null,
            p_days: days,
          })
        : await supabase.rpc('admin_metric_drilldown', {
            p_metric: metric,
            p_filter: filter || null,
          });
      if (error) throw error;
      setRows(Array.isArray(data?.rows) ? data.rows : []);
    } catch (e) {
      setErr(e?.message || 'Failed to load details');
      setRows([]);
    } finally {
      setLoading(false);
    }
  }, [metric, filter, isGrowth, days]);

  useEffect(() => {
    setSearch('');
    load();
  }, [load]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return rows;
    return rows.filter((r) => JSON.stringify(r).toLowerCase().includes(q));
  }, [rows, search]);

  if (!metric) return null;
  const meta = METRIC_META[metric] || { title: metric, empty: 'No records found.' };
  const heading = titleOverride || (filter ? `${meta.title}: ${filter}` : meta.title);

  return (
    <section
      aria-label={heading}
      className="rounded-2xl bg-white dark:bg-[#141822] border border-[#DFE3E8] dark:border-[#252B3B] shadow-sm overflow-hidden"
    >
      <div className="rp-keep-dark bg-gradient-to-r from-[#181B22] to-[#252936] px-5 py-4 text-white flex flex-wrap items-center justify-between gap-3">
        <div className="min-w-0">
          <p className="text-[10px] font-black uppercase tracking-wider text-[#FDBA74]">
            Live Drill-Down Records • {filtered.length} {filtered.length === 1 ? 'record' : 'records'}
          </p>
          <h3 className="font-black text-base sm:text-lg truncate text-white">
            {heading}
          </h3>
          {(metric === 'new_users_today' || metric === 'total_users') &&
            rows.some((r) => emailVerifiedOf(r) !== null) && (
              <p className="text-[11px] font-bold text-[#FDE68A] mt-0.5">
                {rows.filter((r) => emailVerifiedOf(r) === true).length} verified •{' '}
                {rows.filter((r) => emailVerifiedOf(r) === false).length} pending OTP
              </p>
            )}
        </div>
        <div className="flex items-center gap-2 shrink-0">
          {showBackInHeader && onClose && (
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg bg-white/10 hover:bg-white/20 px-3 py-1.5 text-xs font-bold text-white cursor-pointer inline-flex items-center gap-1"
            >
              <ArrowLeft className="w-3.5 h-3.5" />Back
            </button>
          )}
          <button
            type="button"
            onClick={load}
            disabled={loading}
            title="Refresh records"
            className="rounded-lg bg-white/10 hover:bg-white/20 px-3 py-1.5 text-xs font-bold text-white cursor-pointer disabled:opacity-50 inline-flex items-center gap-1.5"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />Refresh
          </button>
        </div>
      </div>

      <div className="p-4 sm:p-5 space-y-3">
        <label className="relative block">
          <Search className="absolute left-3 top-2.5 w-4 h-4 text-[#7A8794]" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search inside these records (name, email, test, page, Payment ID)..."
            className="w-full rounded-xl border border-[#DFE3E8] dark:border-[#2A3347] bg-[#F8FAFC] dark:bg-[#0B0E14] pl-9 pr-3 py-2 text-xs text-[#1C2733] dark:text-[#F8FAFC] outline-none focus:border-[#EA580C]"
          />
        </label>

        {isGrowth && (
          <div className="flex flex-wrap items-center gap-1.5" aria-label="Drill-down date filter">
            {[{ d: 7, l: '7 days' }, { d: 30, l: '30 days' }, { d: 90, l: '90 days' }, { d: 0, l: 'All time' }].map((r) => (
              <button
                key={r.d}
                type="button"
                onClick={() => setDays(r.d)}
                className={`rounded-full px-3 py-1.5 text-xs font-extrabold cursor-pointer border transition-colors ${
                  days === r.d
                    ? 'bg-[#7C3AED] text-white rp-keep-white border-[#7C3AED]'
                    : 'bg-white dark:bg-[#1C2230] text-[#1C2733] dark:text-[#E2E8F0] border-[#DFE3E8] dark:border-[#2A3347] hover:border-[#7C3AED]'
                }`}
              >
                {r.l}
              </button>
            ))}
            <span className="text-[11px] text-[#5B6570] dark:text-[#94A3B8]">Tap a student row to open the full 360° profile.</span>
          </div>
        )}

        {err && <p className="text-xs font-bold text-[#DC2626]">{err}</p>}
        {loading && <p className="text-xs font-semibold text-[#5B6570] dark:text-[#94A3B8]">Loading detailed records…</p>}

        {!loading && !filtered.length && (
          <p className="text-sm text-[#5B6570] dark:text-[#94A3B8] py-2">{meta.empty}</p>
        )}

        {!loading && filtered.length > 0 && (
          <div className="space-y-2">
          {filtered.map((r, idx) => {
            if (metric === 'live_students_15m' || metric === 'active_today') {
              const adFree = isAdFreeUser(r);
              return (
                <div key={`${r.user_id}-${idx}`} className="rounded-xl border border-[#DFE3E8] dark:border-[#252B3B] bg-[#F8FAFC] dark:bg-[#0B0E14] p-3 flex flex-wrap items-center justify-between gap-2">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="font-extrabold text-sm text-[#1C2733] dark:text-[#F8FAFC]">{r.full_name || 'Student'}</span>
                      <span className="rounded-full bg-[#181B22] text-white px-2 py-0.5 text-[10px] font-bold">{r.pass_pro_plan || 'free'}</span>
                      <span className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${adFree ? 'bg-[#DCFCE7] dark:bg-[#0F2419] text-[#15803D] dark:text-[#4ADE80]' : 'bg-[#FFF7ED] dark:bg-[#2B1D14] text-[#EA580C] dark:text-[#FDBA74]'}`}>
                        {adFree ? 'Ad-Free ✓' : 'Ads On'}
                      </span>
                      <AdminVerifiedBadge row={r} />
                    </div>
                    <p className="text-xs text-[#5B6570] dark:text-[#94A3B8] break-all mt-0.5">{r.email || r.user_id}</p>
                    <p className="text-[11px] font-semibold text-[#33506E] dark:text-[#CBD5E1] mt-1">
                      Page: <span className="font-mono text-[#EA580C]">{r.page || '/'}</span> • Last seen: <b>{timeAgoLabel(r.last_seen)}</b> ({formatIstDateTime(r.last_seen)})
                      {r.tests_today !== undefined ? ` • Tests today: ${r.tests_today}` : ''}
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center gap-1.5 shrink-0">
                    {onOpen360 && r.user_id && (
                      <button
                        type="button"
                        onClick={() => onOpen360(r.user_id)}
                        className="rounded-lg border border-[#DFE3E8] dark:border-[#2A3347] bg-white dark:bg-[#141822] px-2.5 py-1.5 text-[11px] font-bold text-[#1C2733] dark:text-[#E2E8F0] hover:border-[#EA580C] cursor-pointer"
                      >
                        <Eye className="inline w-3.5 h-3.5 mr-1" />360°
                      </button>
                    )}
                    {onInspectUser && r.email && (
                      <button
                        type="button"
                        onClick={() => { onClose?.(); onInspectUser(r.email); }}
                        className="rounded-lg border border-[#DFE3E8] dark:border-[#2A3347] bg-white dark:bg-[#141822] px-2.5 py-1.5 text-[11px] font-bold text-[#1C2733] dark:text-[#E2E8F0] hover:border-[#EA580C] cursor-pointer"
                      >
                        <UserCheck className="inline w-3.5 h-3.5 mr-1" />CRM →
                      </button>
                    )}
                  </div>
                </div>
              );
            }

            if (metric === 'site_visits_today' || metric === 'site_visits_15m') {
              return (
                <div key={`${r.page}-${idx}`} className="rounded-xl border border-[#DFE3E8] dark:border-[#252B3B] bg-[#F8FAFC] dark:bg-[#0B0E14] p-3 flex flex-wrap items-center justify-between gap-2">
                  <div className="min-w-0">
                    <p className="font-mono font-extrabold text-sm text-[#EA580C] break-all">{r.page || '/'}</p>
                    <p className="text-xs text-[#33506E] dark:text-[#CBD5E1] mt-1">
                      Visits: <b>{r.visits ?? 0}</b> • Views: <b>{r.pageviews ?? 0}</b> • Last hit: <b>{timeAgoLabel(r.last_hit_at)}</b> ({formatIstDateTime(r.last_hit_at)})
                    </p>
                  </div>
                  <div className="flex flex-wrap gap-1.5 text-[10px] font-bold">
                    <span className="rounded-full bg-[#DCFCE7] dark:bg-[#0F2419] text-[#15803D] dark:text-[#4ADE80] px-2 py-0.5">
                      Accepted: {r.consent_granted ?? 0}
                    </span>
                    <span className="rounded-full bg-[#E0F2FE] dark:bg-[#0C2D48] text-[#0369A1] dark:text-[#38BDF8] px-2 py-0.5">
                      Default: {r.consent_default ?? 0}
                    </span>
                    <span className="rounded-full bg-[#FEF2F2] dark:bg-[#3B1219] text-[#DC2626] dark:text-[#F87171] px-2 py-0.5">
                      Rejected: {r.consent_rejected ?? 0}
                    </span>
                  </div>
                </div>
              );
            }

            if (metric === 'tests_attempted' || metric === 'tests_today') {
              return (
                <div key={`${r.id}-${idx}`} className="rounded-xl border border-[#DFE3E8] dark:border-[#252B3B] bg-[#F8FAFC] dark:bg-[#0B0E14] p-3 flex flex-wrap items-center justify-between gap-2">
                  <div className="min-w-0">
                    <p className="text-[11px] font-black uppercase text-[#EA580C]">
                      {r.test_title || r.test_id}
                    </p>
                    <p className="text-sm font-bold text-[#1C2733] dark:text-[#F8FAFC] mt-0.5">
                      {r.full_name || 'Student'} <span className="font-normal text-xs text-[#5B6570] dark:text-[#94A3B8]">({r.email || r.user_id})</span>
                    </p>
                    <p className="text-xs text-[#33506E] dark:text-[#CBD5E1] mt-0.5">
                      Score: <b>{r.score}/{r.total_marks}</b> • Accuracy: <b>{r.accuracy ?? 0}%</b> • Time: {durationLabel(r.time_taken_seconds)} • {formatIstDateTime(r.created_at)}
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center gap-1.5 shrink-0">
                    {onOpen360 && r.user_id && (
                      <button type="button" onClick={() => onOpen360(r.user_id)} className="rounded-lg border border-[#DFE3E8] dark:border-[#2A3347] bg-white dark:bg-[#141822] px-2.5 py-1.5 text-[11px] font-bold text-[#1C2733] dark:text-[#E2E8F0] hover:border-[#EA580C] cursor-pointer">
                        <Eye className="inline w-3.5 h-3.5 mr-1" />360°
                      </button>
                    )}
                    {onInspectUser && r.email && (
                      <button type="button" onClick={() => { onClose?.(); onInspectUser(r.email); }} className="rounded-lg border border-[#DFE3E8] dark:border-[#2A3347] bg-white dark:bg-[#141822] px-2.5 py-1.5 text-[11px] font-bold text-[#1C2733] dark:text-[#E2E8F0] hover:border-[#EA580C] cursor-pointer">
                        CRM →
                      </button>
                    )}
                  </div>
                </div>
              );
            }

            if (metric === 'total_users' || metric === 'new_users_today' || metric === 'pass_pro_users' || metric === 'exam_preferences') {
              const adFree = isAdFreeUser(r);
              return (
                <div key={`${r.user_id}-${idx}`} className="rounded-xl border border-[#DFE3E8] dark:border-[#252B3B] bg-[#F8FAFC] dark:bg-[#0B0E14] p-3 flex flex-wrap items-center justify-between gap-2">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="font-extrabold text-sm text-[#1C2733] dark:text-[#F8FAFC]">{r.full_name || 'Student'}</span>
                      <span className="rounded-full bg-[#181B22] text-white px-2 py-0.5 text-[10px] font-bold">{r.pass_pro_plan || 'free'}</span>
                      <span className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${adFree ? 'bg-[#DCFCE7] dark:bg-[#0F2419] text-[#15803D] dark:text-[#4ADE80]' : 'bg-[#FFF7ED] dark:bg-[#2B1D14] text-[#EA580C] dark:text-[#FDBA74]'}`}>
                        {adFree ? 'Ad-Free ✓' : 'Ads On'}
                      </span>
                      <AdminVerifiedBadge row={r} />
                    </div>
                    <p className="text-xs text-[#5B6570] dark:text-[#94A3B8] break-all">{r.email}</p>
                    <p className="text-[11px] text-[#33506E] dark:text-[#CBD5E1] mt-0.5">
                      Exams: {(r.exam_preferences || []).join(', ') || r.target_exam || 'Not set'} • Joined: {formatIstDateTime(r.created_at)}
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center gap-1.5 shrink-0">
                    {onOpen360 && r.user_id && (
                      <button type="button" onClick={() => onOpen360(r.user_id)} className="rounded-lg border border-[#DFE3E8] dark:border-[#2A3347] bg-white dark:bg-[#141822] px-2.5 py-1.5 text-[11px] font-bold text-[#1C2733] dark:text-[#E2E8F0] hover:border-[#EA580C] cursor-pointer">
                        <Eye className="inline w-3.5 h-3.5 mr-1" />360°
                      </button>
                    )}
                    {onInspectUser && r.email && (
                      <button type="button" onClick={() => { onClose?.(); onInspectUser(r.email); }} className="rounded-lg bg-[#EA580C] text-white px-2.5 py-1.5 text-[11px] font-extrabold cursor-pointer">
                        Manage →
                      </button>
                    )}
                  </div>
                </div>
              );
            }

            if (metric === 'revenue_today' || metric === 'revenue_total' || metric === 'pending_payments') {
              return (
                <div key={`${r.id}-${idx}`} className="rounded-xl border border-[#DFE3E8] dark:border-[#252B3B] bg-[#F8FAFC] dark:bg-[#0B0E14] p-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="font-extrabold text-sm text-[#1C2733] dark:text-[#F8FAFC]">₹{r.amount} • {r.plan_key || 'Pass Pro'}</span>
                    <span className="rounded-full bg-[#DCFCE7] dark:bg-[#0F2419] px-2 py-0.5 text-[10px] font-black uppercase text-[#15803D] dark:text-[#4ADE80]">{classifyPayment(r).label}</span>
                  </div>
                  <p className="text-xs text-[#5B6570] dark:text-[#94A3B8] break-all mt-0.5">
                    {r.user_email} • {r.payment_method === 'razorpay' ? 'Razorpay' : (r.payment_method || 'Manual')} • {paymentReference(r).label}: <span className="font-mono">{paymentReference(r).value}</span>
                  </p>
                  <p className="text-[11px] text-[#64748B] dark:text-[#94A3B8] mt-0.5">{formatIstDateTime(r.created_at)}</p>
                </div>
              );
            }

            if (metric === 'points_balance' || metric === 'points_issued') {
              const pos = Number(r.delta || 0) >= 0;
              return (
                <div key={`${r.id}-${idx}`} className="rounded-xl border border-[#DFE3E8] dark:border-[#252B3B] bg-[#F8FAFC] dark:bg-[#0B0E14] p-3 flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <p className="text-sm font-bold text-[#1C2733] dark:text-[#F8FAFC]">{r.full_name || r.email || r.user_id}</p>
                    <p className="text-xs text-[#5B6570] dark:text-[#94A3B8]">{r.reason} {r.ref_id ? `• ${r.ref_id}` : ''} • {formatIstDateTime(r.created_at)}</p>
                  </div>
                  <span className={`font-black text-sm ${pos ? 'text-[#16A34A]' : 'text-[#DC2626]'}`}>
                    {pos ? `+${r.delta}` : r.delta} pts
                  </span>
                </div>
              );
            }

            if (metric === 'answer_key_entries') {
              return (
                <div key={`${r.id}-${idx}`} className="rounded-xl border border-[#DFE3E8] dark:border-[#252B3B] bg-[#F8FAFC] dark:bg-[#0B0E14] p-3">
                  <p className="text-[11px] font-black uppercase text-[#EA580C]">
                    {r.exam_preset} • {r.zone_code || 'All Zones'} • {r.category || 'UR'}
                  </p>
                  <p className="text-xs font-bold text-[#1C2733] dark:text-[#F8FAFC] mt-0.5">
                    Raw: {r.raw_score}/{r.max_marks} • Norm: {r.norm_score ?? '—'} • Acc: {r.accuracy ?? '—'}%
                  </p>
                  <p className="text-[11px] text-[#64748B] dark:text-[#94A3B8] mt-0.5">{r.shift_key} • {formatIstDateTime(r.created_at)}</p>
                </div>
              );
            }

            if (isGrowth) {
              const clickable = Boolean((r.user_id && onOpen360) || (r.action_metric && onOpenDrilldown));
              const RowTag = clickable ? 'button' : 'div';
              return (
                <RowTag
                  key={`${r.kind || 'row'}-${r.user_id || r.title || idx}-${idx}`}
                  type={clickable ? 'button' : undefined}
                  onClick={clickable ? () => {
                    if (r.action_metric && onOpenDrilldown) {
                      onOpenDrilldown({ metric: r.action_metric, filter: r.action_filter || '', title: r.title || '', days });
                    } else if (r.user_id && onOpen360) {
                      onOpen360(r.user_id, r.full_name || '');
                    }
                  } : undefined}
                  className={`w-full text-left rounded-xl border border-[#DFE3E8] dark:border-[#252B3B] bg-[#F8FAFC] dark:bg-[#0B0E14] p-3 flex items-center justify-between gap-2 min-w-0 ${
                    clickable ? 'cursor-pointer hover:border-[#7C3AED] hover:bg-[#F5F0FF] dark:hover:bg-[#1E1830] active:scale-[0.995] transition-all' : ''
                  }`}
                >
                  <span className="min-w-0">
                    <span className="flex flex-wrap items-center gap-1.5">
                      <span className="font-extrabold text-sm text-[#1C2733] dark:text-[#F8FAFC] break-words">{r.title || r.full_name || 'Record'}</span>
                      {r.badge ? (
                        <span className="rounded-full bg-[#181B22] dark:bg-[#252B3B] text-white px-2 py-0.5 text-[10px] font-bold">{r.badge}</span>
                      ) : null}
                    </span>
                    {r.subtitle ? <span className="block text-xs text-[#5B6570] dark:text-[#94A3B8] break-all mt-0.5">{r.subtitle}</span> : null}
                    {r.detail ? <span className="block text-[11px] font-semibold text-[#33506E] dark:text-[#CBD5E1] mt-0.5 break-words">{r.detail}</span> : null}
                  </span>
                  {clickable ? <ChevronRight className="w-4 h-4 shrink-0 text-[#7C3AED] dark:text-violet-300" aria-hidden="true" /> : null}
                </RowTag>
              );
            }

            return (
              <div key={r.id || idx} className="rounded-xl border border-[#DFE3E8] dark:border-[#252B3B] bg-[#F8FAFC] dark:bg-[#0B0E14] p-3 text-xs text-[#1C2733] dark:text-[#E2E8F0]">
                <p className="font-bold">{r.subject || r.channel || r.status || 'Record'}</p>
                <p className="text-[#5B6570] dark:text-[#94A3B8] mt-0.5 whitespace-pre-wrap">{r.message || r.email || JSON.stringify(r)}</p>
                {r.created_at && <p className="text-[11px] text-[#64748B] mt-0.5">{formatIstDateTime(r.created_at)}</p>}
              </div>
            );
          })}
          </div>
        )}
      </div>
    </section>
  );
}
