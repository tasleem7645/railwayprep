import React, { useEffect, useMemo, useState } from 'react';
import { supabase } from '../lib/supabaseClient';

const STATUS_STYLE = {
  sent: 'bg-slate-700 text-slate-100',
  delivered: 'bg-sky-600 text-white',
  opened: 'bg-teal-600 text-white',
  clicked: 'bg-emerald-600 text-white',
  bounced: 'bg-rose-600 text-white',
  complained: 'bg-rose-800 text-white',
};
const TYPES = ['all', 'offer', 'winner', 'activation', 'abandoned', 'otp', 'test'];
const STATUSES = ['all', 'sent', 'delivered', 'opened', 'clicked', 'bounced'];

function fmt(ts) {
  if (!ts) return '—';
  return new Date(ts).toLocaleString('en-IN', { timeZone: 'Asia/Kolkata', day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' });
}

export default function EmailLogPanel() {
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [typeFilter, setTypeFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [selected, setSelected] = useState(null);

  const load = async () => {
    setLoading(true);
    const { data, error: err } = await supabase
      .from('email_log')
      .select('*')
      .order('sent_at', { ascending: false })
      .limit(300);
    if (err) setError(err.message);
    else { setRows(data || []); setError(''); }
    setLoading(false);
  };

  useEffect(() => { load(); }, []);

  const filtered = useMemo(() => rows.filter((r) =>
    (typeFilter === 'all' || r.email_type === typeFilter) &&
    (statusFilter === 'all' || r.status === statusFilter)), [rows, typeFilter, statusFilter]);

  const counts = useMemo(() => ({
    total: rows.length,
    opened: rows.filter((r) => r.opened_at).length,
    clicked: rows.filter((r) => r.clicked_at).length,
    bounced: rows.filter((r) => r.status === 'bounced').length,
  }), [rows]);

  return (
    <div className="space-y-3">
      <div className="grid grid-cols-4 gap-2 text-xs">
        {[['Total Mails', counts.total], ['Opened', counts.opened], ['Clicked', counts.clicked], ['Bounced', counts.bounced]].map(([label, value]) => (
          <div key={label} className="p-2.5 rounded-xl bg-slate-950 border border-slate-800">
            <div className="text-[10px] text-slate-400">{label}</div>
            <div className="font-black text-white text-sm">{value}</div>
          </div>
        ))}
      </div>

      <div className="flex flex-wrap gap-2">
        <select value={typeFilter} onChange={(e) => setTypeFilter(e.target.value)} className="px-2.5 py-1.5 rounded-xl bg-slate-900 border border-slate-800 text-slate-200 text-xs font-bold">
          {TYPES.map((t) => <option key={t} value={t}>{t === 'all' ? 'All Types' : t}</option>)}
        </select>
        <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className="px-2.5 py-1.5 rounded-xl bg-slate-900 border border-slate-800 text-slate-200 text-xs font-bold">
          {STATUSES.map((s) => <option key={s} value={s}>{s === 'all' ? 'All Status' : s}</option>)}
        </select>
        <button type="button" onClick={load} className="px-3 py-1.5 rounded-xl bg-slate-900 border border-slate-800 text-slate-200 text-xs font-bold cursor-pointer">Refresh</button>
      </div>

      {error && <div className="p-3 rounded-xl bg-rose-950/60 border border-rose-800 text-rose-200 text-xs">Email log load nahi hua: {error}</div>}
      {loading && <div className="p-4 text-center text-slate-400 text-xs">Loading email log…</div>}
      {!loading && !error && filtered.length === 0 && (
        <div className="p-4 text-center text-slate-400 text-xs">Is filter me koi mail nahi hai.</div>
      )}

      <div className="space-y-2">
        {filtered.map((r) => (
          <button key={r.id} type="button" onClick={() => setSelected(selected?.id === r.id ? null : r)}
            className="w-full text-left p-3 rounded-2xl bg-slate-900/80 border border-slate-800 hover:border-slate-600 cursor-pointer">
            <div className="flex items-center justify-between gap-2">
              <div className="min-w-0">
                <div className="font-bold text-white text-xs truncate">{r.recipient_name || r.recipient_email}</div>
                <div className="text-[11px] text-slate-400 truncate">{r.subject || '(no subject)'}</div>
              </div>
              <span className={`shrink-0 px-2 py-0.5 rounded-full text-[10px] font-black uppercase ${STATUS_STYLE[r.status] || STATUS_STYLE.sent}`}>{r.status}</span>
            </div>
            <div className="mt-1.5 flex flex-wrap gap-x-3 gap-y-0.5 text-[10px] text-slate-500">
              <span className="uppercase font-bold">{r.email_type}</span>
              <span>Sent: {fmt(r.sent_at)}</span>
              {r.opened_at && <span className="text-teal-400">Opened: {fmt(r.opened_at)}</span>}
              {r.clicked_at && <span className="text-emerald-400">Clicked: {fmt(r.clicked_at)}</span>}
            </div>
            {selected?.id === r.id && (
              <div className="mt-2 pt-2 border-t border-slate-800 text-[11px] text-slate-300 space-y-1">
                <div>Email: {r.recipient_email}</div>
                <div>Delivered: {fmt(r.delivered_at)}</div>
                <div>Opened: {fmt(r.opened_at)}</div>
                <div>Clicked: {fmt(r.clicked_at)}{r.clicked_url ? ` — ${r.clicked_url}` : ''}</div>
                <div>Bounced: {fmt(r.bounced_at)}</div>
              </div>
            )}
          </button>
        ))}
      </div>
      <p className="text-[10px] text-slate-500">Purane mail (22–23 Dec) ka opened/clicked record nahi hai — tracking live hone ke baad ke mail se shuru hoga.</p>
    </div>
  );
}
