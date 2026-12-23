import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { ChevronRight, Mail, MailCheck, MousePointerClick, RefreshCw, Search, TriangleAlert } from 'lucide-react';
import { supabase } from '../lib/supabaseClient';

const STATUS_STYLE = {
  sent: 'bg-slate-100 dark:bg-[#1C2230] text-[#475569] dark:text-[#CBD5E1]',
  delivered: 'bg-emerald-50 dark:bg-[#0F2419] text-[#15803D] dark:text-[#4ADE80]',
  opened: 'bg-blue-50 dark:bg-[#12233A] text-[#1D4ED8] dark:text-[#93C5FD]',
  clicked: 'bg-orange-50 dark:bg-[#2B1D14] text-[#C24E0A] dark:text-[#FDBA74]',
  bounced: 'bg-rose-50 dark:bg-[#3A1616] text-[#BE123C] dark:text-[#FDA4AF]',
  complained: 'bg-rose-100 dark:bg-[#3A1616] text-[#9F1239] dark:text-[#FDA4AF]',
};
const TYPES = ['all', 'offer', 'winner', 'activation', 'abandoned', 'welcome', 'otp', 'support', 'other', 'test'];
const STATUSES = ['all', 'sent', 'delivered', 'opened', 'clicked', 'bounced', 'complained'];
const cardCls = 'rounded-2xl bg-white dark:bg-[#141822] border border-[#DFE3E8] dark:border-[#252B3B] shadow-xs';
const inputCls = 'rounded-xl border border-[#DFE3E8] dark:border-[#2A3347] bg-white dark:bg-[#0B0E14] px-3 py-2 text-[13px] font-semibold text-[#111827] dark:text-[#F8FAFC] outline-none focus:border-[#EA580C]';

function fmt(ts) {
  if (!ts) return '—';
  return new Date(ts).toLocaleString('en-IN', { timeZone: 'Asia/Kolkata', day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' });
}
const initials = (name, email) => String(name || email || '?').trim().split(/\s+/).map((w) => w[0]).slice(0, 2).join('').toUpperCase() || '?';

export default function EmailLogPanel({ onOpen360 = null }) {
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [typeFilter, setTypeFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [query, setQuery] = useState('');
  const [selected, setSelected] = useState(null);

  const load = useCallback(async () => {
    setLoading(true);
    const { data, error: err } = await supabase
      .from('email_log')
      .select('*')
      .order('sent_at', { ascending: false })
      .limit(300);
    if (err) setError(err.message);
    else { setRows(data || []); setError(''); }
    setLoading(false);
  }, []);

  useEffect(() => { load(); }, [load]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return rows.filter((r) =>
      (typeFilter === 'all' || r.email_type === typeFilter) &&
      (statusFilter === 'all' ||
        (statusFilter === 'opened' ? Boolean(r.opened_at) :
         statusFilter === 'clicked' ? Boolean(r.clicked_at) :
         r.status === statusFilter)) &&
      (!q || `${r.recipient_name || ''} ${r.recipient_email || ''} ${r.subject || ''}`.toLowerCase().includes(q)));
  }, [rows, typeFilter, statusFilter, query]);

  const counts = useMemo(() => ({
    total: rows.length,
    opened: rows.filter((r) => r.opened_at).length,
    clicked: rows.filter((r) => r.clicked_at).length,
    bounced: rows.filter((r) => r.status === 'bounced' || r.status === 'complained').length,
  }), [rows]);
  const pct = (n) => (counts.total ? `${Math.round((n / counts.total) * 100)}%` : '—');

  const cards = [
    { label: 'Total Sent', value: counts.total, sub: 'Latest 300 mails', icon: Mail, filter: 'all' },
    { label: 'Opened', value: counts.opened, sub: pct(counts.opened), icon: MailCheck, filter: 'opened' },
    { label: 'Clicked', value: counts.clicked, sub: pct(counts.clicked), icon: MousePointerClick, filter: 'clicked' },
    { label: 'Bounced', value: counts.bounced, sub: pct(counts.bounced), icon: TriangleAlert, filter: 'bounced' },
  ];

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {cards.map(({ label, value, sub, icon: Icon, filter }) => (
          <button key={label} type="button" onClick={() => setStatusFilter(filter)}
            className={`${cardCls} p-4 text-left cursor-pointer transition-colors hover:border-[#EA580C] ${statusFilter === filter && filter !== 'all' ? '!border-[#EA580C] ring-1 ring-[#EA580C]/40' : ''}`}>
            <span className="flex items-center justify-between gap-2">
              <span className="text-[12px] font-bold text-[#475569] dark:text-[#94A3B8]">{label}</span>
              <span className="rounded-lg bg-orange-50 dark:bg-[#2B1D14] p-1.5 text-[#EA580C]"><Icon className="w-4 h-4" aria-hidden="true" /></span>
            </span>
            <span className="mt-1 flex items-baseline gap-2">
              <span className="text-2xl font-black text-[#0B2A4A] dark:text-[#F8FAFC] tabular-nums">{value}</span>
              <span className="text-[11px] font-bold text-[#64748B] dark:text-[#94A3B8]">{sub}</span>
            </span>
            <span className="mt-1 block text-[11px] font-bold text-[#EA580C]">Filter list →</span>
          </button>
        ))}
      </div>

      <div className={`${cardCls} p-3.5 flex flex-wrap items-center gap-2`}>
        <label className="relative flex-1 min-w-[180px] block">
          <Search className="w-4 h-4 text-[#64748B] absolute left-3 top-1/2 -translate-y-1/2" aria-hidden="true" />
          <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search student or subject"
            aria-label="Search email log" className={`${inputCls} w-full pl-9`} />
        </label>
        <select value={typeFilter} onChange={(e) => setTypeFilter(e.target.value)} aria-label="Email type filter" className={inputCls}>
          {TYPES.map((t) => <option key={t} value={t}>{t === 'all' ? 'All Types' : t}</option>)}
        </select>
        <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} aria-label="Email status filter" className={inputCls}>
          {STATUSES.map((s) => <option key={s} value={s}>{s === 'all' ? 'All Status' : s}</option>)}
        </select>
        <button type="button" onClick={load} className="min-h-[38px] rounded-xl border border-[#DFE3E8] dark:border-[#2A3347] bg-white dark:bg-[#1C2230] px-3.5 text-[13px] font-bold text-[#111827] dark:text-[#E2E8F0] cursor-pointer hover:border-[#EA580C]">
          <RefreshCw className="inline w-3.5 h-3.5 mr-1.5" aria-hidden="true" />Refresh
        </button>
      </div>

      {error && (
        <div className="rounded-2xl border border-rose-200 dark:border-[#7F1D1D] bg-rose-50 dark:bg-[#221214] px-4 py-3 text-sm font-semibold text-[#9F1239] dark:text-[#FDA4AF]">
          Email Log could not load: {error}. If this says permission denied, the email_log GRANT migration still needs to be applied on the live database.
        </div>
      )}
      {loading && <div className={`${cardCls} p-6 text-center text-sm text-[#64748B] dark:text-[#94A3B8]`}>Loading email log…</div>}
      {!loading && !error && filtered.length === 0 && (
        <div className={`${cardCls} p-6 text-center text-sm text-[#64748B] dark:text-[#94A3B8]`}>No emails match this filter yet.</div>
      )}

      {!loading && filtered.length > 0 && (
        <div className={`${cardCls} overflow-hidden`}>
          <div className="hidden sm:grid grid-cols-[1.2fr_1.6fr_auto_auto] gap-3 px-4 py-2.5 text-[10.5px] font-black uppercase tracking-wider text-[#64748B] dark:text-[#94A3B8] border-b border-[#DFE3E8] dark:border-[#252B3B]">
            <span>Student</span><span>Subject</span><span>Status</span><span>Time</span>
          </div>
          <div className="divide-y divide-[#EEF2F6] dark:divide-[#252B3B]">
            {filtered.map((r) => (
              <div key={r.id}>
                <button type="button" onClick={() => setSelected(selected?.id === r.id ? null : r)}
                  className="w-full text-left px-4 py-3 cursor-pointer hover:bg-[#F8FAFC] dark:hover:bg-[#1A202C] transition-colors">
                  <span className="flex items-center gap-3">
                    <span className="shrink-0 w-9 h-9 rounded-full bg-[#E3ECF7] dark:bg-[#1E2A3D] text-[#0B2A4A] dark:text-[#BFDBFE] text-[11px] font-black flex items-center justify-center">
                      {initials(r.recipient_name, r.recipient_email)}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-sm font-extrabold text-[#111827] dark:text-[#F8FAFC]">{r.recipient_name || r.recipient_email}</span>
                      <span className="block truncate text-[12.5px] text-[#475569] dark:text-[#94A3B8]">{r.subject || '(no subject)'} · <span className="uppercase font-bold">{r.email_type}</span></span>
                    </span>
                    <span className={`shrink-0 px-2.5 py-1 rounded-full text-[10px] font-black uppercase ${STATUS_STYLE[r.status] || STATUS_STYLE.sent}`}>{r.status}</span>
                    <span className="hidden sm:block shrink-0 text-[12px] font-semibold text-[#64748B] dark:text-[#94A3B8] tabular-nums">{fmt(r.sent_at)}</span>
                    <ChevronRight className="shrink-0 w-4 h-4 text-[#94A3B8]" aria-hidden="true" />
                  </span>
                  <span className="mt-1.5 flex flex-wrap gap-x-3 text-[11px] text-[#64748B] dark:text-[#94A3B8] pl-12">
                    <span>Sent: {fmt(r.sent_at)}</span>
                    {r.opened_at && <span className="text-[#1D4ED8] dark:text-[#93C5FD] font-bold">Opened: {fmt(r.opened_at)}</span>}
                    {r.clicked_at && <span className="text-[#C24E0A] dark:text-[#FDBA74] font-bold">Clicked: {fmt(r.clicked_at)}</span>}
                  </span>
                </button>
                {selected?.id === r.id && (
                  <div className="px-4 pb-4 pl-16 text-[12.5px] text-[#334155] dark:text-[#CBD5E1] space-y-1">
                    <p className="break-all">Email: <span className="font-bold">{r.recipient_email}</span></p>
                    <p>Delivered: {fmt(r.delivered_at)} · Opened: {fmt(r.opened_at)} · Clicked: {fmt(r.clicked_at)} · Bounced: {fmt(r.bounced_at)}</p>
                    {r.clicked_url && <p className="break-all">Clicked link: {r.clicked_url}</p>}
                    {onOpen360 && r.user_id && (
                      <button type="button" onClick={() => onOpen360(r.user_id, 'Back to Email Log', r.recipient_name || r.recipient_email)}
                        className="mt-1 text-[12px] font-extrabold text-[#EA580C] cursor-pointer">Open Student 360 →</button>
                    )}
                  </div>
                )}
              </div>
            ))}
          </div>
          <p className="px-4 py-3 text-[12px] font-semibold text-[#64748B] dark:text-[#94A3B8] border-t border-[#DFE3E8] dark:border-[#252B3B]">
            Showing {filtered.length} of {rows.length} emails
          </p>
        </div>
      )}
      <p className="text-[11.5px] text-[#64748B] dark:text-[#94A3B8]">
        Emails sent before tracking was switched on have no opened/clicked record — those show “—”, never a guessed status. Open tracking is indicative; a click is the reliable proof.
      </p>
    </div>
  );
}
