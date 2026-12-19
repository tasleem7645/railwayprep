import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { ArrowLeft, Eye, RefreshCw, Search, UserCheck } from 'lucide-react';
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
}) {
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState('');
  const [search, setSearch] = useState('');

  const load = useCallback(async () => {
    if (!metric) return;
    setLoading(true);
    setErr('');
    try {
      const { data, error } = await supabase.rpc('admin_metric_drilldown', {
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
  }, [metric, filter]);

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
