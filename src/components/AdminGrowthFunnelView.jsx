import React, { useCallback, useEffect, useState } from 'react';
import { AlertTriangle, Ban, ChevronRight, Crown, RefreshCw, ShieldAlert, TrendingUp, UserCheck, Users } from 'lucide-react';
import { supabase } from '../lib/supabaseClient';
import { formatIstDateTime } from '../utils/incomeLedgerExport';
import AdminBatch2Growth from './AdminBatch2';

export default function AdminGrowthFunnelView({
  setMsg,
  onInspectUser,
  onOpen360,
  onOpenDrilldown,
  cardCls,
  btnCls,
  ghostCls,
}) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState('');

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const { data: res, error } = await supabase.rpc('admin_growth_funnel');
      if (error) throw error;
      setData(res);
    } catch (e) {
      setMsg?.(`Funnel Notice: ${e.message}`);
    } finally {
      setLoading(false);
    }
  }, [setMsg]);

  useEffect(() => { load(); }, [load]);

  const excludeUser = async (userId, email) => {
    if (!userId) return;
    setBusyId(userId);
    try {
      const { error } = await supabase.from('leaderboard_exclusions').upsert({ user_id: userId, reason: 'fraud_guard' });
      if (error) throw error;
      setMsg?.(`Excluded ${email || userId} from leaderboards.`);
      load();
    } catch (e) {
      setMsg?.(`Error: ${e.message}`);
    } finally {
      setBusyId('');
    }
  };

  const f = data?.funnel || {};
  const maxStage = Math.max(Number(f.signups || 1), 1);
  const drill = (metric, title, days = 0, filter = '') =>
    onOpenDrilldown?.({ metric, filter, title, days, backLabel: 'Back to Growth Funnel' });
  const stages = [
    ['1. Total Signed-Up Students', f.signups || 0, '#181B22', 'growth_signups', 'Total Signed-Up Students'],
    ['2. Saved Target Exam Goal', f.exam_selected || 0, '#1D6FB8', 'growth_stage_goal', 'Saved Target Exam Goal'],
    ['3. Attempted >= 1 CBT Mock', f.attempted_test || 0, '#16A34A', 'growth_stage_attempted', 'Attempted 1+ CBT Mock'],
    ['4. Earned Points / Streak', f.earned_points || 0, '#D97706', 'growth_stage_points', 'Earned Points / Streak'],
    ['5. Submitted Checkout', f.submitted_payment || 0, '#EA580C', 'growth_stage_checkout', 'Submitted Checkout'],
    ['6. Approved Paid Pass Pro', f.approved_paid || 0, '#7C3AED', 'growth_stage_paid', 'Approved Paid Pass Pro'],
  ];

  const topRefs = Array.isArray(data?.top_referrers) ? data.top_referrers : [];
  const dupPaymentRefs = Array.isArray(data?.repeated_utrs) ? data.repeated_utrs : [];
  const anomalies = Array.isArray(data?.speed_anomalies) ? data.speed_anomalies : [];
  const rejectedHeavy = Array.isArray(data?.rejected_heavy_users) ? data.rejected_heavy_users : [];

  return (
    <section className="space-y-4">
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {[
          {
            label: 'Signups (24h / 7d)', labelCls: 'text-[#EA580C]',
            value: <>{f.signups_24h ?? 0} <span className="text-sm font-bold text-[#5B6570]">/ {f.signups_7d ?? 0}</span></>,
            sub: 'Tap to view new students',
            onClick: () => drill('growth_signups', 'New Signups (Last 7 Days)', 7),
          },
          {
            label: 'Activation Rate', labelCls: 'text-[#16A34A]',
            value: f.signups ? `${Math.round(((f.attempted_test || 0) / f.signups) * 100)}%` : '0%',
            sub: 'Signups taking 1+ test',
            onClick: () => drill('growth_activation', 'Activated Students (1+ Test)'),
          },
          {
            label: 'Paid Conversion', labelCls: 'text-[#1D6FB8]',
            value: f.signups ? `${((f.approved_paid || 0) / f.signups * 100).toFixed(1)}%` : '0%',
            sub: `${f.approved_paid ?? 0} paid / ${f.signups ?? 0} users`,
            onClick: () => drill('growth_paid', 'Paid Pass Pro Students'),
          },
          {
            label: 'Fraud Signals', labelCls: 'text-[#DC2626]',
            value: <span className="text-[#DC2626]">{dupPaymentRefs.length + anomalies.length + rejectedHeavy.length}</span>,
            sub: 'Duplicate payment refs + speed runs',
            onClick: () => drill('growth_fraud', 'Fraud Signals'),
          },
        ].map((c) => (
          <button
            key={c.label}
            type="button"
            onClick={c.onClick}
            title={`View ${c.label}`}
            className={cardCls + ' text-left w-full min-w-0 cursor-pointer hover:border-[#EA580C] hover:shadow-md active:scale-[0.99] transition-all'}
          >
            <span className={`flex items-center justify-between gap-1 text-[11px] font-black uppercase ${c.labelCls}`}>
              <span className="truncate">{c.label}</span>
              <ChevronRight className="w-4 h-4 shrink-0 opacity-70" aria-hidden="true" />
            </span>
            <span className="block mt-1 text-2xl font-black text-[#1C2733] dark:text-[#F8FAFC]">{c.value}</span>
            <span className="block text-[11px] text-[#5B6570] dark:text-[#94A3B8]">{c.sub}</span>
          </button>
        ))}
      </div>

      {f.otp_verified_7d != null && (
        <div className={cardCls + ' space-y-2'}>
          <h2 className="font-extrabold text-[#1C2733] dark:text-[#F8FAFC] flex items-center gap-1.5">
            <UserCheck className="w-4 h-4 text-[#EA580C]" />Signup → OTP Verify
          </h2>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5 text-center">
            <div className="rounded-xl border border-[#DFE3E8] dark:border-[#252B3B] p-3">
              <p className="text-[11px] font-black uppercase text-[#64748B] dark:text-[#94A3B8]">Last 24 hours</p>
              <p className="mt-1 text-lg font-black text-[#1C2733] dark:text-[#F8FAFC]">{f.otp_verified_24h ?? 0} verified</p>
              <p className="text-[11px] font-bold text-[#B45309] dark:text-[#FBBF24]">⏳ {f.otp_pending_24h ?? 0} pending OTP</p>
            </div>
            <div className="rounded-xl border border-[#DFE3E8] dark:border-[#252B3B] p-3">
              <p className="text-[11px] font-black uppercase text-[#64748B] dark:text-[#94A3B8]">Last 7 days</p>
              <p className="mt-1 text-lg font-black text-[#1C2733] dark:text-[#F8FAFC]">{f.otp_verified_7d ?? 0} verified</p>
              <p className="text-[11px] font-bold text-[#B45309] dark:text-[#FBBF24]">⏳ {f.otp_pending_7d ?? 0} pending OTP</p>
            </div>
            <div className="rounded-xl border border-[#DFE3E8] dark:border-[#252B3B] p-3">
              <p className="text-[11px] font-black uppercase text-[#64748B] dark:text-[#94A3B8]">Pending OTP (total)</p>
              <p className="mt-1 text-lg font-black text-[#B45309] dark:text-[#FBBF24]">{f.otp_pending_total ?? 0}</p>
              <p className="text-[11px] text-[#64748B] dark:text-[#94A3B8]">Stopped at OTP step</p>
            </div>
            <div className="rounded-xl border border-[#DFE3E8] dark:border-[#252B3B] p-3">
              <p className="text-[11px] font-black uppercase text-[#64748B] dark:text-[#94A3B8]">Reminders sent</p>
              <p className="mt-1 text-lg font-black text-[#1C2733] dark:text-[#F8FAFC]">{f.otp_reminders_sent ?? 0}</p>
              <p className="text-[11px] text-[#64748B] dark:text-[#94A3B8]">One email after ~24h</p>
            </div>
          </div>
        </div>
      )}

      <div className={cardCls + ' space-y-3'}>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-extrabold text-[#1C2733] dark:text-[#F8FAFC] flex items-center gap-1.5">
            <TrendingUp className="w-4 h-4 text-[#EA580C]" />Signup-to-Paid Conversion Funnel
          </h2>
          <button type="button" className={ghostCls + ' !min-h-[34px] !py-1 !px-3 !text-xs'} onClick={load} disabled={loading}>
            <RefreshCw className={`inline w-3.5 h-3.5 mr-1 ${loading ? 'animate-spin' : ''}`} />Refresh Funnel
          </button>
        </div>
        <div className="space-y-2.5">
          {stages.map(([label, val, hex, metric, title]) => {
            const pct = Math.round((Number(val) / maxStage) * 100);
            return (
              <button
                key={label}
                type="button"
                onClick={() => drill(metric, title)}
                title={`View students: ${title}`}
                className="block w-full text-left rounded-xl px-2 py-1.5 -mx-2 cursor-pointer hover:bg-[#FFF4EC] dark:hover:bg-[#1E1712] active:scale-[0.995] transition-all"
              >
                <span className="flex justify-between gap-2 text-xs font-bold text-[#1C2733] dark:text-[#F8FAFC] mb-1">
                  <span className="inline-flex items-center gap-1 min-w-0"><span className="truncate">{label}</span><ChevronRight className="w-3.5 h-3.5 shrink-0 text-[#EA580C]" aria-hidden="true" /></span>
                  <span className="tabular-nums shrink-0">{val} ({pct}%)</span>
                </span>
                <span className="block h-2.5 rounded-full bg-[#EEF2F6] dark:bg-[#1C2230]">
                  <span className="block h-2.5 rounded-full transition-all" style={{ width: `${Math.max(4, pct)}%`, background: hex }} />
                </span>
              </button>
            );
          })}
        </div>
      </div>

      <div className="grid lg:grid-cols-2 gap-4 items-start">
        <div className={cardCls + ' space-y-2.5'}>
          <h3 className="font-extrabold text-[#1C2733] dark:text-[#F8FAFC] flex items-center gap-1.5">
            <Crown className="w-4 h-4 text-[#EA580C]" />Top Referrers Leaderboard
          </h3>
          {topRefs.map((u) => (
            <button
              key={u.user_id}
              type="button"
              onClick={() => (onOpen360 ? onOpen360(u.user_id, 'Back to Growth Funnel', u.full_name || '') : onInspectUser?.(u.email))}
              title="Open 360 profile"
              className="w-full text-left rounded-xl border border-[#DFE3E8] dark:border-[#252B3B] p-2.5 text-xs flex flex-wrap justify-between gap-2 cursor-pointer hover:border-[#EA580C] hover:bg-[#FFF4EC] dark:hover:bg-[#1E1712] active:scale-[0.995] transition-all"
            >
              <span className="min-w-0">
                <span className="block font-bold text-[#1C2733] dark:text-[#F8FAFC] truncate">{u.full_name || 'Student'} • <span className="text-[#EA580C]">{u.referral_count} invites</span></span>
                <span className="block text-[#5B6570] dark:text-[#94A3B8] truncate">{u.email} • Wallet ₹{u.wallet_balance_inr ?? 0}</span>
              </span>
              <span className="rounded-lg border border-[#DFE3E8] dark:border-[#2A3347] px-2.5 py-1 font-bold inline-flex items-center gap-1 self-start">
                <Users className="w-3 h-3" aria-hidden="true" />360°<ChevronRight className="w-3.5 h-3.5 text-[#EA580C]" aria-hidden="true" />
              </span>
            </button>
          ))}
          {!topRefs.length && (
            <button type="button" onClick={() => drill('growth_ref_signups', 'Signed Up Via Invite')}
              className="block w-full text-left text-xs text-[#5B6570] dark:text-[#94A3B8] rounded-lg px-1.5 py-1 -mx-1.5 cursor-pointer hover:bg-[#FFF4EC] dark:hover:bg-[#1E1712] transition-colors">
              No referral invites recorded yet.
              <span className="font-bold text-[#EA580C]"> View invite signups →</span>
            </button>
          )}
        </div>

        <div className={cardCls + ' space-y-3'}>
          <button
            type="button"
            onClick={() => drill('growth_fraud', 'Fraud Signals')}
            title="View all fraud signals"
            className="w-full text-left font-extrabold text-[#1C2733] dark:text-[#F8FAFC] flex items-center justify-between gap-1.5 rounded-lg px-1.5 py-1 -mx-1.5 cursor-pointer hover:bg-[#FFF5F4] dark:hover:bg-[#221214] transition-colors"
          >
            <span className="inline-flex items-center gap-1.5"><ShieldAlert className="w-4 h-4 text-[#DC2626]" />Fraud &amp; Abuse Radar</span>
            <ChevronRight className="w-4 h-4 text-[#DC2626]" aria-hidden="true" />
          </button>

          {dupPaymentRefs.map((d) => (
            <button
              key={d.utr}
              type="button"
              onClick={() => drill('growth_fraud_utr', `Payments: ${d.utr}`, 0, d.utr)}
              title="View payments with this ID"
              className="block w-full text-left rounded-xl border border-[#FECACA] dark:border-[#7F1D1D] bg-[#FFF5F4] dark:bg-[#221214] p-2.5 text-xs cursor-pointer hover:border-[#DC2626] active:scale-[0.995] transition-all"
            >
              <span className="block font-black text-[#DC2626]"><AlertTriangle className="inline w-3.5 h-3.5 mr-1" />Repeated Payment ID: {d.utr} ({d.uses}x)<ChevronRight className="inline w-3.5 h-3.5 ml-1" aria-hidden="true" /></span>
              <span className="block text-[#5B6570] dark:text-[#CBD5E1] mt-0.5 break-all">{(d.emails || []).join(', ')}</span>
            </button>
          ))}

          {anomalies.map((a) => (
            <div key={a.id} className="rounded-xl border border-[#FED7AA] dark:border-[#5C3218] bg-[#FFF7ED] dark:bg-[#1E1712] p-2.5 text-xs flex flex-wrap justify-between gap-2">
              <button
                type="button"
                onClick={() => a.user_id && onOpen360?.(a.user_id, 'Back to Growth Funnel', a.full_name || '')}
                title="Open 360 profile"
                className="min-w-0 text-left cursor-pointer rounded-lg px-1 -mx-1 hover:bg-white/60 dark:hover:bg-white/5 transition-colors"
              >
                <span className="block font-bold text-[#EA580C]">Speed Anomaly: {a.accuracy}% in {a.time_taken_seconds}s<ChevronRight className="inline w-3.5 h-3.5 ml-1" aria-hidden="true" /></span>
                <span className="block text-[#1C2733] dark:text-[#F8FAFC] font-semibold break-words">{a.full_name || a.email} • {a.test_title || a.test_id}</span>
                <span className="block text-[#5B6570] dark:text-[#94A3B8]">{formatIstDateTime(a.created_at)}</span>
              </button>
              {a.user_id && !a.is_excluded && (
                <button type="button" disabled={busyId === a.user_id} onClick={() => excludeUser(a.user_id, a.email)} className="rounded-lg bg-[#DC2626] hover:bg-[#B91C1C] text-white rp-keep-white px-2.5 py-1 font-bold cursor-pointer self-start">
                  <Ban className="inline w-3 h-3 mr-1" />Exclude LB
                </button>
              )}
            </div>
          ))}

          {rejectedHeavy.map((rj) => (
            <button
              key={rj.user_id}
              type="button"
              onClick={() => rj.user_id && onOpen360?.(rj.user_id, 'Back to Growth Funnel', '')}
              title="Open 360 profile"
              className="w-full text-left rounded-xl border border-[#DFE3E8] dark:border-[#252B3B] p-2.5 text-xs flex justify-between gap-2 cursor-pointer hover:border-[#DC2626] hover:bg-[#FFF5F4] dark:hover:bg-[#221214] active:scale-[0.995] transition-all"
            >
              <span className="font-bold text-[#1C2733] dark:text-[#F8FAFC] break-all">{rj.user_email}</span>
              <span className="font-black text-[#DC2626] shrink-0 inline-flex items-center gap-1">{rj.rejected_count} rejected payments<ChevronRight className="w-3.5 h-3.5" aria-hidden="true" /></span>
            </button>
          ))}

          {!dupPaymentRefs.length && !anomalies.length && !rejectedHeavy.length && (
            <button type="button" onClick={() => drill('growth_fraud', 'Fraud Signals')}
              className="block w-full text-left text-xs font-semibold text-[#16A34A] rounded-lg px-1.5 py-1 -mx-1.5 cursor-pointer hover:bg-[#F0FDF4] dark:hover:bg-[#0F2419] transition-colors">
              All clear — zero duplicate payment IDs, payment spam, or suspicious speed-runs detected.
              <span className="font-bold"> View fraud list →</span>
            </button>
          )}
        </div>
      </div>

      <AdminBatch2Growth setMsg={setMsg} onOpen360={onOpen360} onOpenDrilldown={onOpenDrilldown} cardCls={cardCls} ghostCls={ghostCls} />
    </section>
  );
}
