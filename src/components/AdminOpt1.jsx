import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ArrowRight, CalendarDays, CheckCircle2, ChevronRight, Clock3, Flame, Gift,
  HeartPulse, LifeBuoy, Mail, ShieldCheck, TicketPercent, Trophy, Users, Wallet,
} from 'lucide-react';
import { supabase } from '../lib/supabaseClient';
import { MONETIZATION_CONFIG } from '../config/monetizationConfig';

// Option 1 — Light Premium (navy / orange). Today screen + lead list +
// Live Test control + Backup & Health + Entitlements + Coupon control.
// Real data wherever a backend exists; honest empty/pending state where
// it does not. No invented numbers.

export const cardCls = 'rounded-2xl bg-white dark:bg-[#141822] border border-[#DFE3E8] dark:border-[#252B3B] shadow-xs';
const subCls = 'text-[12.5px] text-[#475569] dark:text-[#94A3B8]';
const titleCls = 'font-extrabold text-[#0B2A4A] dark:text-[#F8FAFC]';
const ghostCls = 'min-h-[38px] rounded-xl bg-white dark:bg-[#1C2230] border border-[#DFE3E8] dark:border-[#2A3347] px-3.5 py-1.5 text-[12.5px] font-bold text-[#111827] dark:text-[#E2E8F0] hover:border-[#EA580C] cursor-pointer disabled:opacity-50 transition-colors';
const inputCls = 'rounded-xl border border-[#DFE3E8] dark:border-[#2A3347] bg-white dark:bg-[#0B0E14] px-3 py-2 text-[13px] font-semibold text-[#111827] dark:text-[#F8FAFC] outline-none focus:border-[#EA580C]';

const IST = 'Asia/Kolkata';
export function istDateKey(d = new Date()) {
  return new Intl.DateTimeFormat('en-CA', { timeZone: IST, year: 'numeric', month: '2-digit', day: '2-digit' }).format(d);
}
function istDayStartMs() {
  return Date.parse(`${istDateKey()}T00:00:00+05:30`);
}
function fmtTime(ts) {
  if (!ts) return '—';
  return new Date(ts).toLocaleString('en-IN', { timeZone: IST, day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' });
}
function ago(ts) {
  if (!ts) return 'no activity recorded';
  const mins = Math.max(0, Math.round((Date.now() - new Date(ts).getTime()) / 60000));
  if (mins < 60) return `${mins} min ago`;
  if (mins < 1440) return `${Math.round(mins / 60)}h ago`;
  return `${Math.round(mins / 1440)}d ago`;
}
const initials = (p) => String(p?.full_name || p?.email || '?').trim().split(/\s+/).map((w) => w[0]).slice(0, 2).join('').toUpperCase() || '?';
const examOf = (p) => (Array.isArray(p?.exam_preferences) && p.exam_preferences[0]) || p?.target_exam || 'Exam not selected';

// Lead scoring from signals that actually exist today: abandoned checkout
// (payments), signup recency, wallet balance. Test/pricing-page signals
// are not in the loaded profile rows, so they are not claimed.
export function scoreLeads(profiles = [], payments = []) {
  const now = Date.now();
  const abandonedByUser = new Map();
  payments.forEach((pay) => {
    const settled = ['approved', 'verified'].includes(pay.status);
    if (settled) return;
    const key = pay.user_id || String(pay.user_email || '').toLowerCase();
    if (!key) return;
    const prev = abandonedByUser.get(key);
    if (!prev || new Date(pay.created_at) > new Date(prev.created_at)) abandonedByUser.set(key, pay);
  });
  return profiles
    .filter((p) => !p.is_pass_pro)
    .map((p) => {
      const abandoned = abandonedByUser.get(p.id) || abandonedByUser.get(String(p.email || '').toLowerCase());
      const abandonedDays = abandoned ? (now - new Date(abandoned.created_at).getTime()) / 86400000 : null;
      const joinedDays = p.created_at ? (now - new Date(p.created_at).getTime()) / 86400000 : 999;
      const wallet = Number(p.wallet_balance_inr || 0);
      let tier = 'COLD';
      let reason = 'Signed up, no checkout started yet';
      if (abandoned && abandonedDays <= 7) {
        tier = 'HOT';
        reason = `Checkout left incomplete ${ago(abandoned.created_at)}${wallet ? ` · wallet ₹${wallet}` : ''}`;
      } else if (abandoned) {
        tier = 'WARM';
        reason = `Checkout left incomplete ${ago(abandoned.created_at)}`;
      } else if (joinedDays <= 2) {
        tier = 'WARM';
        reason = `New signup ${ago(p.created_at)}${wallet ? ` · wallet ₹${wallet}` : ''}`;
      } else if (joinedDays <= 14 && wallet > 0) {
        tier = 'WARM';
        reason = `Wallet ₹${wallet} unused · joined ${ago(p.created_at)}`;
      } else if (joinedDays > 30) {
        reason = `Inactive since signup ${ago(p.created_at)}`;
      }
      return { profile: p, tier, reason, abandoned };
    })
    .sort((a, b) => ({ HOT: 0, WARM: 1, COLD: 2 }[a.tier] - { HOT: 0, WARM: 1, COLD: 2 }[b.tier])
      || new Date(b.profile.created_at || 0) - new Date(a.profile.created_at || 0));
}

const TIER_STYLE = {
  HOT: 'bg-[#EA580C] text-white rp-keep-white',
  WARM: 'bg-orange-100 dark:bg-[#2B1D14] text-[#C24E0A] dark:text-[#FDBA74]',
  COLD: 'bg-slate-100 dark:bg-[#1C2230] text-[#64748B] dark:text-[#94A3B8]',
};

function LeadRow({ lead, onOpen360 }) {
  const p = lead.profile;
  return (
    <button type="button" onClick={() => onOpen360?.(p.id, 'Back to Leads', p.full_name || p.email)}
      className="w-full flex items-center gap-3 px-4 py-3 text-left cursor-pointer hover:bg-[#F8FAFC] dark:hover:bg-[#1A202C] transition-colors">
      <span className="shrink-0 w-10 h-10 rounded-full bg-[#E3ECF7] dark:bg-[#1E2A3D] text-[#0B2A4A] dark:text-[#BFDBFE] text-[12px] font-black flex items-center justify-center">{initials(p)}</span>
      <span className="min-w-0 flex-1">
        <span className="flex flex-wrap items-center gap-1.5">
          <span className="truncate text-sm font-extrabold text-[#111827] dark:text-[#F8FAFC]">{p.full_name || p.email || 'Student'}</span>
          <span className="rounded-full bg-slate-100 dark:bg-[#1C2230] px-2 py-0.5 text-[10px] font-black uppercase text-[#475569] dark:text-[#CBD5E1]">{examOf(p)}</span>
          <span className={`rounded-full px-2 py-0.5 text-[10px] font-black uppercase ${TIER_STYLE[lead.tier]}`}>{lead.tier}</span>
        </span>
        <span className="block text-[12.5px] leading-snug text-[#475569] dark:text-[#94A3B8]">{lead.reason}</span>
      </span>
      <span className="hidden sm:inline shrink-0 text-[12px] font-extrabold text-[#0B2A4A] dark:text-[#93C5FD]">Student 360</span>
      <ChevronRight className="shrink-0 w-4 h-4 text-[#94A3B8]" aria-hidden="true" />
    </button>
  );
}

function useLiveAndEntitlement(refreshTick) {
  const [live, setLive] = useState({ loading: true });
  const [entitlements, setEntitlements] = useState({ loading: true, rows: [] });
  useEffect(() => {
    let cancelled = false;
    (async () => {
      const today = istDateKey();
      const suffix = today.replace(/-/g, '');
      const [attempts, prizes, ents] = await Promise.all([
        supabase.from('test_attempts').select('user_id,test_id,created_at').like('test_id', `live_daily_${suffix}%`).limit(1000),
        supabase.from('leaderboard_prize_credits').select('*').eq('prize_date', today),
        supabase.from('pass_duration_entitlements').select('*').order('created_at', { ascending: false }).limit(100),
      ]);
      if (cancelled) return;
      setLive({
        loading: false,
        attemptsError: attempts.error?.message || '',
        participants: attempts.error ? null : new Set((attempts.data || []).map((a) => a.user_id)).size,
        attemptRows: attempts.error ? null : (attempts.data || []).length,
        prizesError: prizes.error?.message || '',
        prizes: prizes.error ? null : (prizes.data || []),
      });
      setEntitlements({ loading: false, rows: ents.data || [], error: ents.error?.message || '' });
    })();
    return () => { cancelled = true; };
  }, [refreshTick]);
  return { live, entitlements };
}

function liveStateNow() {
  const parts = new Intl.DateTimeFormat('en-GB', { timeZone: IST, hour: '2-digit', minute: '2-digit', hour12: false }).formatToParts(new Date());
  const hour = Number(parts.find((x) => x.type === 'hour')?.value || 0);
  if (hour < 9) return { label: 'Opens 9:00 AM IST', tone: 'bg-blue-50 dark:bg-[#12233A] text-[#1D4ED8] dark:text-[#93C5FD]' };
  if (hour < 21) return { label: 'LIVE', tone: 'bg-emerald-50 dark:bg-[#0F2419] text-[#15803D] dark:text-[#4ADE80]' };
  return { label: 'Result out', tone: 'bg-orange-50 dark:bg-[#2B1D14] text-[#C24E0A] dark:text-[#FDBA74]' };
}

export function LiveControlCard({ live, onOpen }) {
  const state = liveStateNow();
  const prizeTotal = Array.isArray(live.prizes) ? live.prizes.reduce((s, r) => s + Number(r.wallet_amount_inr || 0), 0) : null;
  return (
    <section className={`${cardCls} p-4 sm:p-5 space-y-3`} aria-label="Live Test control">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className={`${titleCls} text-base inline-flex items-center gap-2`}><Trophy className="w-4.5 h-4.5 text-[#EA580C]" aria-hidden="true" />Live Test Control</h2>
        <span className={`rounded-full px-2.5 py-1 text-[10.5px] font-black uppercase ${state.tone}`}>{state.label}</span>
      </div>
      <div className="rounded-xl bg-[#F8FAFC] dark:bg-[#1A202C] border border-[#E5E7EB] dark:border-[#2A3244] p-3.5 space-y-1.5 text-[13px] text-[#334155] dark:text-[#CBD5E1]">
        <p className="font-extrabold text-[#111827] dark:text-[#F8FAFC] inline-flex items-center gap-1.5">
          <Clock3 className="w-4 h-4 text-[#EA580C]" aria-hidden="true" />
          Today&apos;s full Live Mock: 9:00 AM – 9:00 PM IST
        </p>
        <p>Attempted so far: <b>{live.loading ? '…' : live.participants == null ? 'could not load' : `${live.participants} student${live.participants === 1 ? '' : 's'}`}</b>
          {live.attemptRows != null && live.attemptRows !== live.participants ? ` (${live.attemptRows} attempts)` : ''}</p>
        <p>Result at 9:00 PM IST (sealed until then) · Prize: ₹100 wallet to Rank 1</p>
        <p>Auto-credit 9:05 PM IST: <b>{live.loading ? '…' : live.prizes == null ? 'could not load' : live.prizes.length ? `credited ₹${prizeTotal} to ${live.prizes.length} student${live.prizes.length === 1 ? '' : 's'}` : 'pending — no credit recorded for today yet'}</b></p>
        {(live.attemptsError || live.prizesError) && (
          <p className="text-[#BE123C] dark:text-[#FDA4AF] font-semibold">Live data note: {live.attemptsError || live.prizesError}</p>
        )}
      </div>
      <div className="flex flex-wrap gap-2">
        <button type="button" className="min-h-[40px] rounded-xl bg-[#EA580C] hover:bg-[#C24E0A] px-4 py-2 text-[13px] font-extrabold text-white rp-keep-white cursor-pointer" onClick={() => onOpen?.('leaderboard')}>
          View Leaderboard &amp; Prizes
        </button>
        <button type="button" className={ghostCls} onClick={() => onOpen?.('live')}>Live Students &amp; Revenue</button>
      </div>
    </section>
  );
}

export function BackupHealthCard({ onOpen, onSyncSheets, syncingSheets }) {
  return (
    <section className={`${cardCls} p-4 sm:p-5 space-y-3`} aria-label="Backup and health">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className={`${titleCls} text-base inline-flex items-center gap-2`}><HeartPulse className="w-4.5 h-4.5 text-[#EA580C]" aria-hidden="true" />Backup &amp; Health</h2>
        <button type="button" onClick={() => onOpen?.('report')} className="text-[12px] font-extrabold text-[#EA580C] cursor-pointer">Daily Report &amp; Backup →</button>
      </div>
      <ul className="space-y-2 text-[13px] text-[#334155] dark:text-[#CBD5E1]">
        <li className="flex gap-2"><CheckCircle2 className="w-4 h-4 mt-0.5 shrink-0 text-[#16A34A]" aria-hidden="true" />
          <span>Encrypted backup runs nightly at <b>2:30 AM IST</b> (GitHub Actions → Drive) with a Telegram success/fail alert.</span></li>
        <li className="flex gap-2"><ShieldCheck className="w-4 h-4 mt-0.5 shrink-0 text-[#16A34A]" aria-hidden="true" />
          <span>Google Sheet register refreshes with the same nightly job.</span></li>
        <li className="flex gap-2"><Clock3 className="w-4 h-4 mt-0.5 shrink-0 text-[#D97706]" aria-hidden="true" />
          <span>Last-run status is <b>not recorded in the admin panel yet</b> — the Telegram alert is the current proof. No status is guessed here.</span></li>
      </ul>
      <div className="flex flex-wrap gap-2">
        <button type="button" className={ghostCls} disabled={syncingSheets} onClick={onSyncSheets}>
          {syncingSheets ? 'Syncing Sheet…' : 'Sync Google Sheet Now'}
        </button>
        <button type="button" className={ghostCls} onClick={() => onOpen?.('ledger')}>Exports &amp; Sheet Sync</button>
      </div>
    </section>
  );
}

export function EntitlementList({ entitlements, profiles, onOpen360, compact = false }) {
  const byId = useMemo(() => Object.fromEntries((profiles || []).map((p) => [p.id, p])), [profiles]);
  const rows = entitlements.rows || [];
  const pending = rows.filter((r) => r.status === 'pending');
  const shown = compact ? pending.slice(0, 3) : rows;
  return (
    <section className={`${cardCls} p-4 sm:p-5 space-y-3`} aria-label="Entitlement pending">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className={`${titleCls} text-base`}>Entitlement Pending</h2>
        <span className="rounded-full bg-orange-50 dark:bg-[#2B1D14] px-2.5 py-1 text-[11px] font-black text-[#C24E0A] dark:text-[#FDBA74]">
          {entitlements.loading ? '…' : `${pending.length} pending`}
        </span>
      </div>
      <p className={subCls}>Extra Pass duration promised to a student, applied automatically when they pay. Pending means the promise is still waiting for payment.</p>
      {entitlements.loading && <p className={subCls}>Loading entitlements…</p>}
      {!entitlements.loading && entitlements.error && (
        <p className="rounded-xl border border-amber-200 dark:border-[#5C4518] bg-amber-50 dark:bg-[#241B0F] px-3.5 py-2.5 text-[12.5px] font-semibold text-[#92400E] dark:text-[#FCD34D]">
          Entitlement list could not be read from admin yet ({entitlements.error}). The promises still apply at payment; this screen needs an admin read policy on pass_duration_entitlements before it can list them.
        </p>
      )}
      {!entitlements.loading && !entitlements.error && shown.length === 0 && (
        <p className={subCls}>No {compact ? 'pending ' : ''}entitlements recorded. When an extra-duration promise is created, it will appear here.</p>
      )}
      <div className="divide-y divide-[#EEF2F6] dark:divide-[#252B3B]">
        {shown.map((r) => {
          const p = byId[r.user_id];
          return (
            <button key={r.id} type="button" disabled={!p}
              onClick={() => p && onOpen360?.(p.id, 'Back to Entitlements', p.full_name || p.email)}
              className="w-full flex items-center gap-3 py-3 text-left cursor-pointer disabled:cursor-default hover:bg-[#F8FAFC] dark:hover:bg-[#1A202C] rounded-lg px-1 transition-colors">
              <span className="shrink-0 w-9 h-9 rounded-full bg-[#E3ECF7] dark:bg-[#1E2A3D] text-[#0B2A4A] dark:text-[#BFDBFE] text-[11px] font-black flex items-center justify-center">{initials(p)}</span>
              <span className="min-w-0 flex-1">
                <span className="block truncate text-sm font-extrabold text-[#111827] dark:text-[#F8FAFC]">{p?.full_name || p?.email || 'Student'}</span>
                <span className="block truncate text-[12px] text-[#475569] dark:text-[#94A3B8]">
                  {r.duration_months} months promised · {r.reason} · {fmtTime(r.created_at)}
                  {r.status === 'consumed' && r.consumed_at ? ` · applied ${fmtTime(r.consumed_at)}` : ''}
                </span>
              </span>
              <span className={`shrink-0 rounded-full px-2.5 py-1 text-[10px] font-black uppercase ${r.status === 'pending' ? 'bg-orange-100 dark:bg-[#2B1D14] text-[#C24E0A] dark:text-[#FDBA74]' : r.status === 'consumed' ? 'bg-emerald-50 dark:bg-[#0F2419] text-[#15803D] dark:text-[#4ADE80]' : 'bg-slate-100 dark:bg-[#1C2230] text-[#64748B]'}`}>{r.status}</span>
              {p && <ChevronRight className="shrink-0 w-4 h-4 text-[#94A3B8]" aria-hidden="true" />}
            </button>
          );
        })}
      </div>
    </section>
  );
}

export function TodayScreen({ stats, pendingCounts, profiles, payments, batch1Counts, refreshTick, onOpen, onOpen360, onDrilldown, onSyncSheets, syncingSheets }) {
  const { live, entitlements } = useLiveAndEntitlement(refreshTick);
  const dayStart = istDayStartMs();
  const newToday = (profiles || []).filter((p) => p.created_at && new Date(p.created_at).getTime() >= dayStart);
  const earningsToday = (payments || [])
    .filter((p) => ['approved', 'verified'].includes(p.status) && new Date(p.created_at).getTime() >= dayStart)
    .reduce((s, p) => s + Number(p.amount || 0), 0);
  const paidToday = (payments || []).filter((p) => ['approved', 'verified'].includes(p.status) && new Date(p.created_at).getTime() >= dayStart).length;
  const openSupport = Number(pendingCounts?.support || 0);
  const leads = useMemo(() => scoreLeads(profiles, payments), [profiles, payments]);
  const hotLeads = leads.filter((l) => l.tier !== 'COLD').slice(0, 5);
  const dateLabel = new Date().toLocaleDateString('en-IN', { timeZone: IST, weekday: 'long', day: 'numeric', month: 'short', year: 'numeric' });

  const cards = [
    { label: 'New Signups Today', value: newToday.length, sub: `Total users ${stats?.users ?? (profiles || []).length}`, icon: Users, onClick: () => onDrilldown?.({ metric: 'total_users', backLabel: 'Today' }) },
    { label: 'Tests Attempted Today', value: stats?.tests_today ?? '—', sub: `${stats?.tests_attempted ?? '—'} all time`, icon: CalendarDays, onClick: () => onDrilldown?.({ metric: 'tests_attempted', backLabel: 'Today' }) },
    { label: "Today's Earnings", value: `₹${earningsToday.toLocaleString('en-IN')}`, sub: paidToday ? `${paidToday} paid transaction${paidToday === 1 ? '' : 's'} today` : 'No paid transaction today yet', icon: Wallet, onClick: () => onOpen?.('revenue') },
    { label: 'Paid PRO', value: stats?.pass_pro_users ?? '—', sub: 'Active Pass Pro students', icon: ShieldCheck, onClick: () => onOpen?.('users') },
    { label: 'Open Support', value: openSupport, sub: openSupport ? `${openSupport} waiting for reply` : 'Inbox clear', icon: LifeBuoy, onClick: () => onOpen?.('support') },
  ];

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-end justify-between gap-2">
        <div>
          <h2 className="font-display text-[26px] leading-tight font-black text-[#0B2A4A] dark:text-[#F8FAFC]">Today</h2>
          <p className={subCls}>{dateLabel} — everything that needs your decision today</p>
        </div>
        <span className="inline-flex items-center gap-1.5 rounded-full bg-orange-50 dark:bg-[#2B1D14] px-3 py-1.5 text-[11px] font-black uppercase text-[#C24E0A] dark:text-[#FDBA74]">
          <span className="w-2 h-2 rounded-full bg-[#EA580C]" aria-hidden="true" />Live Ops
        </span>
      </div>

      <section className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-5 gap-3" aria-label="Today summary">
        {cards.map(({ label, value, sub, icon: Icon, onClick }) => (
          <button key={label} type="button" onClick={onClick}
            className={`${cardCls} p-4 text-left cursor-pointer transition-colors hover:border-[#EA580C] ${label === 'Open Support' ? 'col-span-2 md:col-span-1' : ''}`}>
            <span className="flex items-start justify-between gap-2">
              <span className="text-[12px] font-bold text-[#334155] dark:text-[#CBD5E1]">{label}</span>
              <Icon className="w-4 h-4 shrink-0 text-[#EA580C]" aria-hidden="true" />
            </span>
            <span className="mt-2 block text-[26px] leading-none font-black text-[#0B2A4A] dark:text-[#F8FAFC] tabular-nums">{value}</span>
            <span className="mt-1.5 block text-[11.5px] font-semibold text-[#64748B] dark:text-[#94A3B8]">{sub}</span>
            <span className="mt-1 block text-[11px] font-extrabold text-[#EA580C]">Open →</span>
          </button>
        ))}
      </section>

      <div className="grid xl:grid-cols-[1.55fr_1fr] gap-4 items-start">
        <div className="space-y-4 min-w-0">
          <section className={`${cardCls} overflow-hidden`} aria-label="New signups and hot leads">
            <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-3.5 border-b border-[#EEF2F6] dark:border-[#252B3B]">
              <h3 className={`${titleCls} inline-flex items-center gap-2`}><Flame className="w-4.5 h-4.5 text-[#EA580C]" aria-hidden="true" />New Signups &amp; Hot Leads</h3>
              <button type="button" onClick={() => onOpen?.('leads')} className="text-[12px] font-extrabold text-[#EA580C] cursor-pointer">View all leads →</button>
            </div>
            {hotLeads.length ? (
              <div className="divide-y divide-[#EEF2F6] dark:divide-[#252B3B]">
                {hotLeads.map((lead) => <LeadRow key={lead.profile.id} lead={lead} onOpen360={onOpen360} />)}
              </div>
            ) : (
              <p className="px-4 py-5 text-sm text-[#64748B] dark:text-[#94A3B8]">
                No hot or warm leads right now. New signups and incomplete checkouts will appear here automatically.
              </p>
            )}
            <p className="px-4 py-3 text-[11.5px] text-[#64748B] dark:text-[#94A3B8] border-t border-[#EEF2F6] dark:border-[#252B3B]">
              HOT = checkout left incomplete in the last 7 days. Consent status is not collected yet, so no marketing mail is sent from this list.
            </p>
          </section>

          <LiveControlCard live={live} onOpen={onOpen} />
        </div>

        <div className="space-y-4 min-w-0">
          <section className={`${cardCls} p-4 sm:p-5 space-y-2.5`} aria-label="Needs attention summary">
            <h3 className={titleCls}>Needs Attention</h3>
            {[
              { label: `Support tickets waiting`, value: openSupport, view: 'support' },
              { label: 'Abandoned checkouts', value: Number(batch1Counts?.abandoned_checkouts || 0), view: 'retention' },
              { label: 'Follow-ups due', value: Number(batch1Counts?.followups_due || 0), view: 'retention' },
              { label: 'Pass expiring in 7 days', value: Number(batch1Counts?.expiry_7 || 0), view: 'retention' },
            ].map((row) => (
              <button key={row.label} type="button" onClick={() => onOpen?.(row.view)}
                className="w-full flex items-center justify-between gap-3 rounded-xl border border-[#EEF2F6] dark:border-[#252B3B] px-3.5 py-2.5 text-left cursor-pointer hover:border-[#EA580C] transition-colors">
                <span className="text-[13px] font-bold text-[#111827] dark:text-[#F8FAFC]">{row.label}</span>
                <span className="inline-flex items-center gap-1.5">
                  <span className={`rounded-full px-2.5 py-0.5 text-[11px] font-black tabular-nums ${row.value > 0 ? 'bg-[#EA580C] text-white rp-keep-white' : 'bg-slate-100 dark:bg-[#1C2230] text-[#64748B] dark:text-[#94A3B8]'}`}>{row.value}</span>
                  <span className="text-[12px] font-extrabold text-[#EA580C]">View</span>
                </span>
              </button>
            ))}
          </section>

          <EntitlementList entitlements={entitlements} profiles={profiles} onOpen360={onOpen360} compact />
          <BackupHealthCard onOpen={onOpen} onSyncSheets={onSyncSheets} syncingSheets={syncingSheets} />
        </div>
      </div>
    </div>
  );
}

export function LeadsScreen({ profiles, payments, onOpen360, onOpen }) {
  const [tier, setTier] = useState('all');
  const leads = useMemo(() => scoreLeads(profiles, payments), [profiles, payments]);
  const counts = useMemo(() => ({
    HOT: leads.filter((l) => l.tier === 'HOT').length,
    WARM: leads.filter((l) => l.tier === 'WARM').length,
    COLD: leads.filter((l) => l.tier === 'COLD').length,
  }), [leads]);
  const shown = tier === 'all' ? leads : leads.filter((l) => l.tier === tier);
  return (
    <div className="space-y-4">
      <div>
        <h2 className="font-display text-[26px] leading-tight font-black text-[#0B2A4A] dark:text-[#F8FAFC]">Leads</h2>
        <p className={subCls}>Free students ranked by buying signal — incomplete checkout first, then new signups. Paid students are customers, not leads.</p>
      </div>
      <div className="grid grid-cols-3 gap-3">
        {['HOT', 'WARM', 'COLD'].map((t) => (
          <button key={t} type="button" onClick={() => setTier(tier === t ? 'all' : t)}
            className={`${cardCls} p-4 text-left cursor-pointer hover:border-[#EA580C] transition-colors ${tier === t ? '!border-[#EA580C] ring-1 ring-[#EA580C]/40' : ''}`}>
            <span className={`rounded-full px-2.5 py-1 text-[10.5px] font-black uppercase ${TIER_STYLE[t]}`}>{t}</span>
            <span className="mt-2 block text-2xl font-black text-[#0B2A4A] dark:text-[#F8FAFC] tabular-nums">{counts[t]}</span>
            <span className="text-[11.5px] font-semibold text-[#64748B] dark:text-[#94A3B8]">
              {t === 'HOT' ? 'Checkout incomplete ≤7 days' : t === 'WARM' ? 'New / older checkout / wallet' : 'No recent buying signal'}
            </span>
          </button>
        ))}
      </div>
      <section className={`${cardCls} overflow-hidden`}>
        {shown.length ? (
          <div className="divide-y divide-[#EEF2F6] dark:divide-[#252B3B]">
            {shown.map((lead) => <LeadRow key={lead.profile.id} lead={lead} onOpen360={onOpen360} />)}
          </div>
        ) : (
          <p className="px-4 py-6 text-sm text-[#64748B] dark:text-[#94A3B8]">No {tier === 'all' ? '' : `${tier} `}leads right now.</p>
        )}
      </section>
      <div className={`${cardCls} p-4 flex flex-wrap items-center justify-between gap-3`}>
        <p className="text-[12.5px] text-[#475569] dark:text-[#94A3B8] max-w-xl">
          <Mail className="inline w-4 h-4 mr-1.5 text-[#EA580C]" aria-hidden="true" />
          Marketing consent is <b>not collected yet</b> (no consent checkbox live), so this list is read-only — no offer mail is sent from here.
          Abandoned-checkout reminders already run automatically (max 2) and appear in Email Log.
        </p>
        <button type="button" className={ghostCls} onClick={() => onOpen?.('emaillog')}>Open Email Log →</button>
      </div>
    </div>
  );
}

export function LiveControlScreen({ refreshTick, onOpen }) {
  const { live } = useLiveAndEntitlement(refreshTick);
  return (
    <div className="space-y-4">
      <div>
        <h2 className="font-display text-[26px] leading-tight font-black text-[#0B2A4A] dark:text-[#F8FAFC]">Live Test</h2>
        <p className={subCls}>Today&apos;s full Live Mock control room — attempts, sealed result and prize auto-credit.</p>
      </div>
      <LiveControlCard live={live} onOpen={onOpen} />
      <section className={`${cardCls} p-4 sm:p-5 space-y-2`}>
        <h3 className={titleCls}>Prize rule in force</h3>
        <p className={subCls}>
          Daily prize applies to the full Live Mock only (Subject Live is excluded). Rank and prize both use the first live attempt,
          there is no minimum-student rule, and Rank 1 receives ₹100 wallet by auto-credit at 9:05 PM IST with a double-credit guard.
          Results stay sealed for every student until 9:00 PM IST.
        </p>
        <button type="button" className={ghostCls} onClick={() => onOpen?.('leaderboard')}>Leaderboard &amp; Wallet Prizes →</button>
      </section>
    </div>
  );
}

export function BackupHealthScreen({ onOpen, onSyncSheets, syncingSheets }) {
  return (
    <div className="space-y-4">
      <div>
        <h2 className="font-display text-[26px] leading-tight font-black text-[#0B2A4A] dark:text-[#F8FAFC]">Backup &amp; Health</h2>
        <p className={subCls}>Nightly encrypted backup, Sheet register and where the proof lives today.</p>
      </div>
      <BackupHealthCard onOpen={onOpen} onSyncSheets={onSyncSheets} syncingSheets={syncingSheets} />
      <section className={`${cardCls} p-4 sm:p-5 space-y-2`}>
        <h3 className={titleCls}>What is not wired yet</h3>
        <p className={subCls}>
          The backup job does not write its result into the database, so this screen cannot show the last success time honestly.
          Wiring a small status record from the nightly job is the pending step; until then the Telegram alert after 2:30 AM IST is the source of truth.
        </p>
      </section>
    </div>
  );
}

export function EntitlementsScreen({ profiles, refreshTick, onOpen360 }) {
  const { entitlements } = useLiveAndEntitlement(refreshTick);
  return (
    <div className="space-y-4">
      <div>
        <h2 className="font-display text-[26px] leading-tight font-black text-[#0B2A4A] dark:text-[#F8FAFC]">Entitlements</h2>
        <p className={subCls}>Extra-duration promises and whether payment has applied them.</p>
      </div>
      <EntitlementList entitlements={entitlements} profiles={profiles} onOpen360={onOpen360} />
    </div>
  );
}

export function CouponControlScreen({ setMsg, onOpen }) {
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [drafts, setDrafts] = useState({});
  const [busyCode, setBusyCode] = useState('');
  const hardcoded = MONETIZATION_CONFIG?.payments?.coupons || [];

  const load = useCallback(async () => {
    setLoading(true);
    const { data, error: err } = await supabase.from('coupons').select('*').order('created_at', { ascending: false }).limit(200);
    if (err) setError(err.message);
    else { setRows(data || []); setError(''); }
    setLoading(false);
  }, []);
  useEffect(() => { load(); }, [load]);

  const save = async (row) => {
    const draft = drafts[row.code] || {};
    const patch = {};
    if (draft.expires !== undefined) {
      patch.expires_at = draft.expires ? new Date(`${draft.expires}T23:59:59+05:30`).toISOString() : null;
    }
    if (draft.maxUses !== undefined) {
      const n = draft.maxUses === '' ? null : Number(draft.maxUses);
      if (n !== null && (!Number.isFinite(n) || n <= 0)) { setMsg?.('Error: Max uses must be more than 0, or blank for unlimited.'); return; }
      patch.max_uses = n;
    }
    if (!Object.keys(patch).length) return;
    setBusyCode(row.code);
    const { error: err } = await supabase.from('coupons').update(patch).eq('code', row.code);
    setBusyCode('');
    if (err) setMsg?.(`Error: ${err.message}`);
    else { setMsg?.(`Coupon ${row.code} updated.`); setDrafts((d) => ({ ...d, [row.code]: {} })); load(); }
  };

  const toggle = async (row) => {
    setBusyCode(row.code);
    const { error: err } = await supabase.from('coupons').update({ active: !row.active }).eq('code', row.code);
    setBusyCode('');
    if (err) setMsg?.(`Error: ${err.message}`);
    else { setMsg?.(`Coupon ${row.code} ${row.active ? 'deactivated' : 'activated'}.`); load(); }
  };

  return (
    <div className="space-y-4">
      <div>
        <h2 className="font-display text-[26px] leading-tight font-black text-[#0B2A4A] dark:text-[#F8FAFC]">Coupon Control</h2>
        <p className={subCls}>Expiry, one-time use (max uses = 1), on/off and usage for database coupons — plus the checkout codes that are still hard-coded.</p>
      </div>

      <section className={`${cardCls} p-4 sm:p-5 space-y-3`} aria-label="Database coupons">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className={`${titleCls} inline-flex items-center gap-2`}><TicketPercent className="w-4.5 h-4.5 text-[#EA580C]" aria-hidden="true" />Database Coupons</h3>
          <button type="button" className={ghostCls} onClick={() => onOpen?.('coupons')}>Create Coupon →</button>
        </div>
        {loading && <p className={subCls}>Loading coupons…</p>}
        {error && <p className="text-sm font-semibold text-[#BE123C] dark:text-[#FDA4AF]">Coupons could not load: {error}</p>}
        {!loading && !error && rows.length === 0 && (
          <p className={subCls}>No database coupons created yet. Create one from Coupons &amp; Checkout Offers and control it here.</p>
        )}
        <div className="space-y-3">
          {rows.map((r) => {
            const draft = drafts[r.code] || {};
            const expired = r.expires_at && new Date(r.expires_at) < new Date();
            return (
              <div key={r.code} className="rounded-xl border border-[#EEF2F6] dark:border-[#252B3B] p-3.5 space-y-2.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="font-extrabold text-[#111827] dark:text-[#F8FAFC]">
                    {r.code} <span className="text-[12px] font-bold text-[#64748B] dark:text-[#94A3B8]">· {r.kind} · value {r.value} · used {r.used_count}{r.max_uses ? `/${r.max_uses}` : ''}</span>
                  </p>
                  <span className={`rounded-full px-2.5 py-1 text-[10px] font-black uppercase ${expired ? 'bg-rose-50 dark:bg-[#3A1616] text-[#BE123C] dark:text-[#FDA4AF]' : r.active ? 'bg-emerald-50 dark:bg-[#0F2419] text-[#15803D] dark:text-[#4ADE80]' : 'bg-slate-100 dark:bg-[#1C2230] text-[#64748B]'}`}>
                    {expired ? 'Expired' : r.active ? 'Active' : 'Off'}
                  </span>
                </div>
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-2 items-end">
                  <label className="block">
                    <span className="block text-[10.5px] font-black uppercase tracking-wider text-[#64748B] dark:text-[#94A3B8] mb-1">Expiry date</span>
                    <input type="date" className={`${inputCls} w-full`}
                      value={draft.expires !== undefined ? draft.expires : (r.expires_at ? istDateKey(new Date(r.expires_at)) : '')}
                      onChange={(e) => setDrafts((d) => ({ ...d, [r.code]: { ...d[r.code], expires: e.target.value } }))} />
                  </label>
                  <label className="block">
                    <span className="block text-[10.5px] font-black uppercase tracking-wider text-[#64748B] dark:text-[#94A3B8] mb-1">Max uses (1 = one-time)</span>
                    <input type="number" min="1" placeholder="Unlimited" className={`${inputCls} w-full`}
                      value={draft.maxUses !== undefined ? draft.maxUses : (r.max_uses ?? '')}
                      onChange={(e) => setDrafts((d) => ({ ...d, [r.code]: { ...d[r.code], maxUses: e.target.value } }))} />
                  </label>
                  <button type="button" className="min-h-[40px] rounded-xl bg-[#EA580C] hover:bg-[#C24E0A] px-4 py-2 text-[13px] font-extrabold text-white rp-keep-white cursor-pointer disabled:opacity-50"
                    disabled={busyCode === r.code} onClick={() => save(r)}>Save</button>
                  <button type="button" className={ghostCls} disabled={busyCode === r.code} onClick={() => toggle(r)}>
                    {r.active ? 'Deactivate' : 'Activate'}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
        <p className="text-[11.5px] text-[#64748B] dark:text-[#94A3B8]">
          Plan restriction (for example “only Maha Pack”) has no column in the coupons table yet, so it cannot be saved here honestly — that needs a schema + checkout change.
        </p>
      </section>

      <section className={`${cardCls} p-4 sm:p-5 space-y-3`} aria-label="Hard-coded checkout coupons">
        <h3 className={`${titleCls} inline-flex items-center gap-2`}><Gift className="w-4.5 h-4.5 text-[#EA580C]" aria-hidden="true" />Checkout Codes in Code (read-only)</h3>
        <p className={subCls}>
          These codes live in the site config, not the database — expiry and one-time use do not apply to them yet.
          Plan lock is enforced in checkout: MAHA20 works only on Maha Pack VIP, and the old NY49/NY50 codes were removed
          so the ₹40 Study Wallet is always used for the ₹49 offer.
        </p>
        <div className="flex flex-wrap gap-2">
          {hardcoded.map((c) => (
            <span key={c.code} className="rounded-xl border border-[#EEF2F6] dark:border-[#252B3B] px-3 py-2 text-[12.5px] font-bold text-[#111827] dark:text-[#F8FAFC]">
              {c.code} <span className="text-[#64748B] dark:text-[#94A3B8]">· ₹{c.discountInr} off{c.planKey === 'maha_pack_vip' ? ' · Maha Pack only' : ''}{c.active === false ? ' · off' : ''}</span>
            </span>
          ))}
        </div>
        <button type="button" className={ghostCls} onClick={() => onOpen?.('funnel')}>
          Coupon performance in Growth Funnel <ArrowRight className="inline w-3.5 h-3.5" aria-hidden="true" />
        </button>
      </section>
    </div>
  );
}

// Referral Credit setting + earned/redeemed/reversed list.
// Rule: friend pays Rs49+ for Pass Pro -> referrer earns one credit ->
// redeem for a 3-month Referral Pass at Rs0 (ads still show).
export function ReferralCreditScreen({ setMsg, onOpen360 }) {
  const [cfg, setCfg] = useState({ enabled: true, credit_inr: 40, min_friend_payment_inr: 49, pass_months: 3, refund_reversal: true });
  const [rows, setRows] = useState([]);
  const [names, setNames] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  const load = useCallback(async () => {
    setLoading(true); setError('');
    const [{ data: setting, error: e1 }, { data: credits, error: e2 }] = await Promise.all([
      supabase.from('site_settings').select('value').eq('key', 'referral_credit_config').maybeSingle(),
      supabase.from('referral_credits')
        .select('id, referrer_id, referred_user_id, credit_inr, pass_months, status, earned_at, redeemed_at')
        .order('earned_at', { ascending: false }).limit(100),
    ]);
    if (e1 || e2) setError((e1 || e2).message);
    if (setting?.value) setCfg((c) => ({ ...c, ...setting.value }));
    setRows(credits || []);
    const ids = [...new Set((credits || []).flatMap((r) => [r.referrer_id, r.referred_user_id]))];
    if (ids.length) {
      const { data: profs } = await supabase.from('profiles').select('id, full_name').in('id', ids);
      setNames(Object.fromEntries((profs || []).map((p) => [p.id, p.full_name || 'Student'])));
    }
    setLoading(false);
  }, []);
  useEffect(() => { load(); }, [load]);

  const save = async () => {
    setSaving(true);
    const { data, error: err } = await supabase.rpc('admin_update_referral_credit_config', { p_config: cfg });
    setSaving(false);
    if (err) setMsg?.(`Referral setting could not save: ${err.message}`);
    else { setCfg((c) => ({ ...c, ...data })); setMsg?.('Referral Credit setting saved. New referrals use the new values; earned credits do not change.'); }
  };
  const num = (k) => (e) => setCfg((c) => ({ ...c, [k]: Number(e.target.value) }));
  const counts = rows.reduce((a, r) => ({ ...a, [r.status]: (a[r.status] || 0) + 1 }), {});

  return (
    <section className="space-y-4">
      <div>
        <h2 className="font-display text-[26px] leading-tight font-black text-[#0B2A4A] dark:text-[#F8FAFC]">Referral Credit Setting</h2>
        <p className={subCls}>Friend buys Pass Pro at the minimum payment → referrer earns one credit → redeem for a free Referral Pass. No limit. Signup Bonus stays checkout discount only. Referral Pass shows ads.</p>
      </div>
      <div className={`${cardCls} p-4 sm:p-5 space-y-4`}>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <label className="space-y-1"><span className={subCls}>Credit amount (₹)</span>
            <input type="number" min="0" className={`${inputCls} w-full`} value={cfg.credit_inr} onChange={num('credit_inr')} /></label>
          <label className="space-y-1"><span className={subCls}>Friend minimum payment (₹)</span>
            <input type="number" min="1" className={`${inputCls} w-full`} value={cfg.min_friend_payment_inr} onChange={num('min_friend_payment_inr')} /></label>
          <label className="space-y-1"><span className={subCls}>Pass duration (months)</span>
            <input type="number" min="1" max="24" className={`${inputCls} w-full`} value={cfg.pass_months} onChange={num('pass_months')} /></label>
        </div>
        <div className="flex flex-wrap gap-4 text-[13px] font-bold text-[#111827] dark:text-[#E2E8F0]">
          <label className="inline-flex items-center gap-2 cursor-pointer">
            <input type="checkbox" checked={!!cfg.enabled} onChange={(e) => setCfg((c) => ({ ...c, enabled: e.target.checked }))} /> Referral credit on
          </label>
          <label className="inline-flex items-center gap-2 cursor-pointer">
            <input type="checkbox" checked={!!cfg.refund_reversal} onChange={(e) => setCfg((c) => ({ ...c, refund_reversal: e.target.checked }))} /> Reverse credit on full refund
          </label>
        </div>
        <button type="button" onClick={save} disabled={saving}
          className="min-h-[40px] rounded-xl bg-[#EA580C] hover:bg-[#C24E0A] disabled:opacity-50 px-4 py-2 text-[13px] font-black text-white rp-keep-white cursor-pointer">
          {saving ? 'Saving…' : 'Save Setting'}
        </button>
      </div>
      <div className={`${cardCls} p-4 sm:p-5 space-y-3`}>
        <h3 className={`${titleCls} inline-flex items-center gap-2`}><Gift className="w-4 h-4 text-[#EA580C]" aria-hidden="true" />
          Credits — Earned {counts.earned || 0} · Redeemed {counts.redeemed || 0} · Reversed {counts.reversed || 0}</h3>
        {loading && <p className={subCls}>Loading credits…</p>}
        {error && <p className="text-sm font-semibold text-[#BE123C] dark:text-[#FDA4AF]">Credits could not load: {error}</p>}
        {!loading && !error && rows.length === 0 && (
          <p className={subCls}>No referral credit earned yet. The first credit appears when a referred friend buys Pass Pro for ₹{cfg.min_friend_payment_inr} or more.</p>
        )}
        <ul className="divide-y divide-[#EEF2F6] dark:divide-[#252B3B]">
          {rows.map((r) => (
            <li key={r.id} className="py-2.5 flex flex-wrap items-center justify-between gap-2 text-[13px]">
              <span>
                <button type="button" className="font-bold text-[#1D6FB8] dark:text-[#60A5FA] cursor-pointer"
                  onClick={() => onOpen360?.(r.referrer_id, 'Referral Credit', names[r.referrer_id])}>
                  {names[r.referrer_id] || 'Student'}
                </button>
                <span className={subCls}> ← friend </span>
                <button type="button" className="font-bold text-[#1D6FB8] dark:text-[#60A5FA] cursor-pointer"
                  onClick={() => onOpen360?.(r.referred_user_id, 'Referral Credit', names[r.referred_user_id])}>
                  {names[r.referred_user_id] || 'Student'}
                </button>
                <span className={subCls}> · ₹{r.credit_inr} · {fmtTime(r.earned_at)}</span>
              </span>
              <span className="font-black uppercase text-[11px] text-[#EA580C]">{r.status}</span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
