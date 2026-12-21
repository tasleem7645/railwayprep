import React, { useCallback, useEffect, useState } from 'react';
import { supabase } from '../lib/supabaseClient';

// Abandoned Pass Pro checkout leads + auto follow-up status (admin only).
// Data comes from admin_abandoned_checkout_leads (migration
// 20261221_abandoned_checkout_followup). Before that migration is applied
// the RPC does not exist and this panel honestly says so instead of
// showing fake rows.

const STATUS_LABEL = {
  open: 'Follow-up running',
  converted: 'Converted — Pass active',
  stopped: 'Stopped',
  excluded: 'Excluded (test account)',
  done: 'Both messages sent',
};

function fmtDateTime(v) {
  if (!v) return '—';
  return new Date(v).toLocaleString('en-IN', {
    day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit',
  });
}

export default function AbandonedLeadsPanel({ cardCls, ghostCls, act }) {
  const [leads, setLeads] = useState(null);
  const [unavailable, setUnavailable] = useState(false);

  const loadLeads = useCallback(async () => {
    const { data, error } = await supabase.rpc('admin_abandoned_checkout_leads', { p_limit: 100 });
    if (error) {
      setUnavailable(true);
      setLeads([]);
      return;
    }
    setUnavailable(false);
    setLeads(Array.isArray(data) ? data : []);
  }, []);

  useEffect(() => { loadLeads(); }, [loadLeads]);

  const toggleExcluded = (lead) => act(
    `lead-exclude-${lead.lead_id}`,
    async () => {
      const { error } = await supabase.rpc('admin_set_followup_excluded', {
        p_user_id: lead.user_id,
        p_excluded: !lead.followup_excluded,
      });
      if (error) throw error;
      await loadLeads();
    },
    lead.followup_excluded
      ? 'Follow-up messages enabled for this account again.'
      : 'This account will never receive follow-up messages.',
  );

  return (
    <div className={cardCls + ' space-y-3'}>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h3 className="font-extrabold text-[#111827] dark:text-[#F8FAFC]">Abandoned Checkout Leads</h3>
          <p className="text-[12px] text-[#64748B] dark:text-[#94A3B8]">
            Auto follow-up: first message ~3 hours after checkout, second after 3 days. Maximum 2 messages per student.
          </p>
        </div>
        <span className="text-xs font-black text-[#EA580C]">
          {leads ? `${leads.filter((l) => l.status === 'open').length} open` : ''}
        </span>
      </div>

      {leads && !unavailable && leads.length > 0 && (() => {
        // Owner reporting: today's scene at a glance (IST), computed from
        // the same leads list — no extra query.
        const istDay = (v) => (v
          ? new Date(v).toLocaleDateString('en-CA', { timeZone: 'Asia/Kolkata' })
          : '');
        const today = istDay(new Date().toISOString());
        const tiles = [
          ['Aaj payment adhoora chhoda', leads.filter((l) => istDay(l.checkout_at) === today).length],
          ['Aaj reminder gaye',
            leads.filter((l) => istDay(l.first_sent_at) === today).length
            + leads.filter((l) => istDay(l.second_sent_at) === today).length],
          ['Aaj sale hui', leads.filter((l) => istDay(l.converted_at) === today).length],
          ['Follow-up chal raha hai', leads.filter((l) => l.status === 'open').length],
        ];
        return (
          <div className="grid grid-cols-4 gap-2">
            {tiles.map(([label, value]) => (
              <div key={label} className="rounded-xl bg-[#FFF7ED] dark:bg-[#1E293B] px-2 py-2 text-center">
                <p className="text-lg font-black text-[#111827] dark:text-[#F8FAFC]">{value}</p>
                <p className="text-[10px] font-bold text-[#64748B] dark:text-[#94A3B8]">{label}</p>
              </div>
            ))}
          </div>
        );
      })()}

      {leads === null && (
        <p className="text-[13px] text-[#64748B] dark:text-[#94A3B8]">Loading leads…</p>
      )}
      {unavailable && (
        <p className="text-[13px] font-bold text-[#92400E] dark:text-[#FCD34D]">
          Lead tracking is not collecting yet — it starts after this batch goes live.
        </p>
      )}
      {leads && !unavailable && leads.length === 0 && (
        <p className="text-[13px] text-[#64748B] dark:text-[#94A3B8]">
          No abandoned checkouts in the last 14 days. New incomplete checkouts will appear here automatically.
        </p>
      )}

      {(leads || []).map((l) => (
        <div key={l.lead_id} className="rounded-xl border border-[#E5E7EB] dark:border-[#263244] p-3 space-y-1">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="font-extrabold text-[#111827] dark:text-[#F8FAFC]">
              {l.full_name || 'Student'} <span className="font-bold text-[#64748B] dark:text-[#94A3B8]">• ₹{l.amount}</span>
            </p>
            <span className={`rounded-full px-2 py-0.5 text-[10px] font-black uppercase ${
              l.status === 'converted'
                ? 'bg-[#DCFCE7] text-[#15803D]'
                : l.status === 'open'
                  ? 'bg-[#FFF7ED] text-[#EA580C]'
                  : 'bg-[#F1F5F9] text-[#64748B]'
            }`}>
              {STATUS_LABEL[l.status] || l.status}
            </span>
          </div>
          <p className="text-[13px] text-[#475569] dark:text-[#94A3B8] break-all">
            {l.email || '—'}{l.target_exam ? ` • ${l.target_exam}` : ''}
          </p>
          <p className="text-[12px] text-[#64748B] dark:text-[#94A3B8]">
            Checkout: {fmtDateTime(l.checkout_at)} • Payment: {l.payment_status}
            {l.failure_reason ? ` • Failure: ${l.failure_reason}` : ''}
          </p>
          <p className="text-[12px] font-bold text-[#475569] dark:text-[#CBD5E1]">
            Message 1: {l.first_sent_at ? `sent ${fmtDateTime(l.first_sent_at)}` : 'not sent yet'}
            {' • '}Message 2: {l.second_sent_at ? `sent ${fmtDateTime(l.second_sent_at)}` : 'not sent yet'}
            {l.notification_read_at ? ' • Notification read' : ''}
            {l.contacted_support ? ' • Contacted support — auto messages stopped' : ''}
            {l.stopped_reason && l.status !== 'converted' ? ` • ${l.stopped_reason}` : ''}
          </p>
          <button
            type="button"
            className={ghostCls + ' !min-h-[32px] !py-1 !px-3 !text-xs'}
            onClick={() => toggleExcluded(l)}
          >
            {l.followup_excluded ? 'Enable follow-up for this account' : 'Never message — test account'}
          </button>
        </div>
      ))}
    </div>
  );
}
