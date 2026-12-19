import React, { useCallback, useEffect, useState } from 'react';
import { AlertTriangle, Ban, Crown, RefreshCw, ShieldAlert, TrendingUp, UserCheck, Users } from 'lucide-react';
import { supabase } from '../lib/supabaseClient';
import { formatIstDateTime } from '../utils/incomeLedgerExport';
import AdminBatch2Growth from './AdminBatch2';

export default function AdminGrowthFunnelView({
  setMsg,
  onInspectUser,
  onOpen360,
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
  const stages = [
    ['1. Total Signed-Up Students', f.signups || 0, '#181B22'],
    ['2. Saved Target Exam Goal', f.exam_selected || 0, '#1D6FB8'],
    ['3. Attempted >= 1 CBT Mock', f.attempted_test || 0, '#16A34A'],
    ['4. Earned Points / Streak', f.earned_points || 0, '#D97706'],
    ['5. Submitted UPI / Checkout', f.submitted_payment || 0, '#EA580C'],
    ['6. Approved Paid Pass Pro', f.approved_paid || 0, '#7C3AED'],
  ];

  const topRefs = Array.isArray(data?.top_referrers) ? data.top_referrers : [];
  const dupUtrs = Array.isArray(data?.repeated_utrs) ? data.repeated_utrs : [];
  const anomalies = Array.isArray(data?.speed_anomalies) ? data.speed_anomalies : [];
  const rejectedHeavy = Array.isArray(data?.rejected_heavy_users) ? data.rejected_heavy_users : [];

  return (
    <section className="space-y-4">
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <div className={cardCls}>
          <p className="text-[11px] font-black uppercase text-[#EA580C]">Signups (24h / 7d)</p>
          <p className="mt-1 text-2xl font-black text-[#1C2733] dark:text-[#F8FAFC]">{f.signups_24h ?? 0} <span className="text-sm font-bold text-[#5B6570]">/ {f.signups_7d ?? 0}</span></p>
        </div>
        <div className={cardCls}>
          <p className="text-[11px] font-black uppercase text-[#16A34A]">Activation Rate</p>
          <p className="mt-1 text-2xl font-black text-[#1C2733] dark:text-[#F8FAFC]">
            {f.signups ? `${Math.round(((f.attempted_test || 0) / f.signups) * 100)}%` : '0%'}
          </p>
          <p className="text-[11px] text-[#5B6570] dark:text-[#94A3B8]">Signups taking 1+ test</p>
        </div>
        <div className={cardCls}>
          <p className="text-[11px] font-black uppercase text-[#1D6FB8]">Paid Conversion</p>
          <p className="mt-1 text-2xl font-black text-[#1C2733] dark:text-[#F8FAFC]">
            {f.signups ? `${((f.approved_paid || 0) / f.signups * 100).toFixed(1)}%` : '0%'}
          </p>
          <p className="text-[11px] text-[#5B6570] dark:text-[#94A3B8]">{f.approved_paid ?? 0} paid / {f.signups ?? 0} users</p>
        </div>
        <div className={cardCls}>
          <p className="text-[11px] font-black uppercase text-[#DC2626]">Fraud Signals</p>
          <p className="mt-1 text-2xl font-black text-[#DC2626]">{dupUtrs.length + anomalies.length + rejectedHeavy.length}</p>
          <p className="text-[11px] text-[#5B6570] dark:text-[#94A3B8]">UTR duplicates + speed runs</p>
        </div>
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
          {stages.map(([label, val, hex]) => {
            const pct = Math.round((Number(val) / maxStage) * 100);
            return (
              <div key={label}>
                <div className="flex justify-between text-xs font-bold text-[#1C2733] dark:text-[#F8FAFC] mb-1">
                  <span>{label}</span>
                  <span>{val} ({pct}%)</span>
                </div>
                <div className="h-2.5 rounded-full bg-[#EEF2F6] dark:bg-[#1C2230]">
                  <div className="h-2.5 rounded-full transition-all" style={{ width: `${Math.max(4, pct)}%`, background: hex }} />
                </div>
              </div>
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
            <div key={u.user_id} className="rounded-xl border border-[#DFE3E8] dark:border-[#252B3B] p-2.5 text-xs flex flex-wrap justify-between gap-2">
              <div className="min-w-0">
                <p className="font-bold text-[#1C2733] dark:text-[#F8FAFC] truncate">{u.full_name || 'Student'} • <span className="text-[#EA580C]">{u.referral_count} invites</span></p>
                <p className="text-[#5B6570] dark:text-[#94A3B8] truncate">{u.email} • Wallet ₹{u.wallet_balance_inr ?? 0}</p>
              </div>
              <div className="flex gap-1.5">
                {onInspectUser && u.email && (
                  <button type="button" onClick={() => onInspectUser(u.email)} className="rounded-lg border border-[#DFE3E8] dark:border-[#2A3347] px-2.5 py-1 font-bold cursor-pointer">
                    <Users className="inline w-3 h-3 mr-1" />CRM
                  </button>
                )}
              </div>
            </div>
          ))}
          {!topRefs.length && <p className="text-xs text-[#5B6570] dark:text-[#94A3B8]">No referral invites recorded yet.</p>}
        </div>

        <div className={cardCls + ' space-y-3'}>
          <h3 className="font-extrabold text-[#1C2733] dark:text-[#F8FAFC] flex items-center gap-1.5">
            <ShieldAlert className="w-4 h-4 text-[#DC2626]" />Fraud &amp; Abuse Radar
          </h3>

          {dupUtrs.map((d) => (
            <div key={d.utr} className="rounded-xl border border-[#FECACA] dark:border-[#7F1D1D] bg-[#FFF5F4] dark:bg-[#221214] p-2.5 text-xs">
              <p className="font-black text-[#DC2626]"><AlertTriangle className="inline w-3.5 h-3.5 mr-1" />Repeated UTR: {d.utr} ({d.uses}x)</p>
              <p className="text-[#5B6570] dark:text-[#CBD5E1] mt-0.5 break-all">{(d.emails || []).join(', ')}</p>
            </div>
          ))}

          {anomalies.map((a) => (
            <div key={a.id} className="rounded-xl border border-[#FED7AA] dark:border-[#5C3218] bg-[#FFF7ED] dark:bg-[#1E1712] p-2.5 text-xs flex flex-wrap justify-between gap-2">
              <div className="min-w-0">
                <p className="font-bold text-[#EA580C]">Speed Anomaly: {a.accuracy}% in {a.time_taken_seconds}s</p>
                <p className="text-[#1C2733] dark:text-[#F8FAFC] font-semibold">{a.full_name || a.email} • {a.test_title || a.test_id}</p>
                <p className="text-[#5B6570] dark:text-[#94A3B8]">{formatIstDateTime(a.created_at)}</p>
              </div>
              {a.user_id && !a.is_excluded && (
                <button type="button" disabled={busyId === a.user_id} onClick={() => excludeUser(a.user_id, a.email)} className="rounded-lg bg-[#DC2626] hover:bg-[#B91C1C] text-white rp-keep-white px-2.5 py-1 font-bold cursor-pointer self-start">
                  <Ban className="inline w-3 h-3 mr-1" />Exclude LB
                </button>
              )}
            </div>
          ))}

          {rejectedHeavy.map((rj) => (
            <div key={rj.user_id} className="rounded-xl border border-[#DFE3E8] dark:border-[#252B3B] p-2.5 text-xs flex justify-between">
              <span className="font-bold text-[#1C2733] dark:text-[#F8FAFC]">{rj.user_email}</span>
              <span className="font-black text-[#DC2626]">{rj.rejected_count} rejected payments</span>
            </div>
          ))}

          {!dupUtrs.length && !anomalies.length && !rejectedHeavy.length && (
            <p className="text-xs font-semibold text-[#16A34A]">All clear — zero duplicate UTRs, payment spam, or suspicious speed-runs detected.</p>
          )}
        </div>
      </div>

      <AdminBatch2Growth setMsg={setMsg} onOpen360={onOpen360} cardCls={cardCls} ghostCls={ghostCls} />
    </section>
  );
}
