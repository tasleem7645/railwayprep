import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Info, RefreshCw, Repeat, UserPlus, Users } from 'lucide-react';
import { supabase } from '../lib/supabaseClient';
import { VISITOR_BACKEND_ENABLED } from '../utils/visitorIdentity';

// New vs Returning users, split Guest vs Registered, for Today / 7d / 28d.
//
// Identity model (IP address is NOT identity — it changes with network and
// is shared by many students):
// - Guest: first-party anonymous visitor ID stored only after analytics
//   consent. Consent-denied guests cannot be identified across visits.
// - Registered: account UUID (login/activity), exact across devices.
//
// Backend state: guest history needs the additive visitor tables/RPCs
// (supabase/migrations/20261218_returning_user_tracking.sql), which require
// owner approval before being applied to production. Until then
// (VISITOR_BACKEND_ENABLED off) this view shows registered metrics derived
// read-only from the existing admin CRM RPC and an honest guest empty state.
// No numbers are fabricated.

const WINDOWS = [
  { key: 'today', label: 'Today', days: 1 },
  { key: 'd7', label: '7 days', days: 7 },
  { key: 'd28', label: '28 days', days: 28 },
];

function istTodayStart() {
  const now = new Date();
  const ist = new Date(now.getTime() + (5.5 * 60 + now.getTimezoneOffset()) * 60000);
  ist.setHours(0, 0, 0, 0);
  return new Date(ist.getTime() - (5.5 * 60 + now.getTimezoneOffset()) * 60000);
}

function windowStart(days) {
  if (days === 1) return istTodayStart();
  return new Date(Date.now() - days * 24 * 60 * 60 * 1000);
}

// Registered fallback from existing CRM rows (created_at + last_seen).
// last_seen is the latest presence only, so historical windows undercount:
// a student active 5 days ago and again today appears in "today", not in a
// past-only slice. Exact daily history starts with the backend migration.
function registeredFromCrm(rows) {
  const out = {};
  for (const w of WINDOWS) {
    const start = windowStart(w.days).getTime();
    let newUsers = 0;
    let returning = 0;
    for (const r of rows) {
      const created = r.created_at ? new Date(r.created_at).getTime() : null;
      const lastSeen = r.last_seen ? new Date(r.last_seen).getTime() : null;
      if (created !== null && created >= start) newUsers += 1;
      else if (lastSeen !== null && lastSeen >= start) returning += 1;
    }
    out[w.key] = { new: newUsers, returning, active: newUsers + returning };
  }
  return out;
}

function StatBox({ label, value, sub }) {
  return (
    <div className="rounded-xl border border-[#DFE3E8] dark:border-[#252B3B] bg-[#F8FAFC] dark:bg-[#0B0E14] p-3 min-w-0">
      <p className="text-[11px] font-black uppercase tracking-wider text-[#EA580C] dark:text-[#FB923C]">{label}</p>
      <p className="mt-1 text-2xl font-black text-[#111827] dark:text-[#F8FAFC] tabular-nums">{value ?? '—'}</p>
      {sub ? <p className="text-[12px] text-[#475569] dark:text-[#94A3B8] mt-0.5">{sub}</p> : null}
    </div>
  );
}

export default function AdminReturningUsersView({ cardCls, btnCls, ghostCls, setMsg }) {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [exact, setExact] = useState(null); // admin_returning_users payload
  const [crmRows, setCrmRows] = useState([]);
  const [crmTotal, setCrmTotal] = useState(0);

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      if (VISITOR_BACKEND_ENABLED) {
        const { data, error: rpcError } = await supabase.rpc('admin_returning_users');
        if (!rpcError && data) {
          setExact(data);
          setLoading(false);
          return;
        }
        // Fall through to the read-only registered view; never fake guest data.
      }
      const { data, error: crmError } = await supabase.rpc('admin_users_crm_v2', {
        p_search: '',
        p_pass_filter: 'all',
        p_invited_filter: 'all',
        p_activity_filter: 'all',
        p_sort: 'newest',
        p_limit: 100,
        p_offset: 0,
      });
      if (crmError) throw crmError;
      setCrmRows(Array.isArray(data?.rows) ? data.rows : []);
      setCrmTotal(Number(data?.total || 0));
    } catch (e) {
      setError(e?.message || 'Could not load returning-user data.');
      if (setMsg) setMsg('Returning users data load nahi hua. Refresh karke dekho.');
    } finally {
      setLoading(false);
    }
  }, [setMsg]);

  useEffect(() => { load(); }, [load]);

  const registered = useMemo(() => {
    if (exact?.registered) return exact.registered;
    return registeredFromCrm(crmRows);
  }, [exact, crmRows]);

  const guest = exact?.guest || null;
  const dau = registered.today?.active ?? null;
  const wau = registered.d7?.active ?? null;
  const mau = registered.d28?.active ?? null;
  const returningRate28 = mau > 0
    ? Math.round(((registered.d28?.returning || 0) / mau) * 100)
    : null;

  return (
    <section aria-label="New vs Returning Users" className="space-y-4">
      <div className={cardCls + ' space-y-3'}>
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="min-w-0">
            <h2 className="font-extrabold text-[#111827] dark:text-[#F8FAFC] flex items-center gap-2">
              <Repeat className="w-5 h-5 text-[#EA580C]" aria-hidden="true" />
              New vs Returning Users
            </h2>
            <p className="text-sm text-[#475569] dark:text-[#94A3B8] mt-1">
              Guest students are recognised by a consent-based anonymous visitor ID in their
              browser; registered students by their account. IP address is never used as
              identity — it changes with network and is shared by many students.
            </p>
          </div>
          <button type="button" className={ghostCls} onClick={load} disabled={loading}>
            <RefreshCw className={`inline w-4 h-4 mr-1 ${loading ? 'animate-spin' : ''}`} />
            Refresh
          </button>
        </div>

        {!exact && (
          <div className="rounded-xl border border-[#FED7AA] dark:border-[#EA580C]/40 bg-[#FFF7ED] dark:bg-[#2E180B] p-3 text-[13px] text-[#9A3412] dark:text-[#FDBA74] flex gap-2">
            <Info className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
            <p>
              <strong>Guest history is not collecting yet.</strong> The anonymous visitor ID is
              already created in the browser after analytics consent and GA4 receives the
              account ID on login, but storing guest first-seen/last-seen history needs the
              additive backend migration, which is pending owner approval. Registered numbers
              below are real, derived from existing account activity. Consent-denied guests
              cannot be identified across visits, by design.
            </p>
          </div>
        )}

        {error && (
          <p className="text-sm font-bold text-[#DC2626] dark:text-[#F87171]">{error}</p>
        )}

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          <StatBox label="Daily Active Users (DAU)" value={loading ? '…' : dau} sub="Registered, active today (IST)" />
          <StatBox label="Weekly Active Users (WAU)" value={loading ? '…' : wau} sub="Registered, active in 7 days" />
          <StatBox label="Monthly Active Users (MAU)" value={loading ? '…' : mau} sub="Registered, active in 28 days" />
          <StatBox
            label="Returning rate (28d)"
            value={loading ? '…' : returningRate28 === null ? '—' : `${returningRate28}%`}
            sub="Registered, of active students"
          />
        </div>
        {!exact && crmTotal > crmRows.length && (
          <p className="text-[12px] text-[#475569] dark:text-[#94A3B8]">
            Showing the latest {crmRows.length} of {crmTotal} registered students; exact counts
            for all students start with the backend migration.
          </p>
        )}
      </div>

      <div className={cardCls + ' space-y-3 overflow-x-clip'}>
        <h3 className="font-extrabold text-[#111827] dark:text-[#F8FAFC] flex items-center gap-2">
          <Users className="w-5 h-5 text-[#EA580C]" aria-hidden="true" />
          New vs Returning by period
        </h3>
        <div className="overflow-x-auto">
          <table className="w-full text-[11px] sm:text-sm">
            <thead>
              <tr className="text-left text-[11px] uppercase tracking-wider text-[#64748B] dark:text-[#94A3B8]">
                <th className="py-2 pr-2 sm:pr-3 font-black">Period</th>
                <th className="py-2 pr-2 sm:pr-3 font-black">Guest new</th>
                <th className="py-2 pr-2 sm:pr-3 font-black">Guest returning</th>
                <th className="py-2 pr-2 sm:pr-3 font-black">Reg. new</th>
                <th className="py-2 font-black">Reg. returning</th>
              </tr>
            </thead>
            <tbody className="text-[#111827] dark:text-[#E2E8F0]">
              {WINDOWS.map((w) => (
                <tr key={w.key} className="border-t border-[#DFE3E8] dark:border-[#252B3B]">
                  <td className="py-2.5 pr-2 sm:pr-3 font-bold">{w.label}</td>
                  <td className="py-2.5 pr-2 sm:pr-3 tabular-nums">{guest ? (guest[w.key]?.new ?? 0) : '—'}</td>
                  <td className="py-2.5 pr-2 sm:pr-3 tabular-nums">{guest ? (guest[w.key]?.returning ?? 0) : '—'}</td>
                  <td className="py-2.5 pr-2 sm:pr-3 tabular-nums font-bold">{loading ? '…' : (registered[w.key]?.new ?? 0)}</td>
                  <td className="py-2.5 tabular-nums font-bold">{loading ? '…' : (registered[w.key]?.returning ?? 0)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="text-[12px] text-[#475569] dark:text-[#94A3B8] flex gap-1.5">
          <UserPlus className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span>
            “New” means first seen inside the period; “returning” means first seen before the
            period and active again inside it. A guest who later logs in is linked to the
            account, so the same student is not counted twice. Clearing browser storage or
            using a new browser/device looks like a new guest; login fixes that.
            {!exact && ' Registered windows use latest activity, so older windows can undercount until daily history collection starts.'}
          </span>
        </p>
      </div>
    </section>
  );
}
