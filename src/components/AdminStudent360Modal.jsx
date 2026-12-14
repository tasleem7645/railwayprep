import React, { useEffect, useState } from 'react';
import {
  Activity, AlertCircle, Award, BookmarkCheck, Clock, Crown, RefreshCw, ShieldAlert, Wallet, X,
} from 'lucide-react';
import { supabase } from '../lib/supabaseClient';
import { formatIstDateTime } from '../utils/incomeLedgerExport';
import { isAdFreeUser, resolvePassType } from '../utils/passType';

export default function AdminStudent360Modal({ userId, onClose }) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState('');
  const [tab, setTab] = useState('attempts'); // 'attempts' | 'ledger' | 'payments' | 'activity'

  const load = async () => {
    if (!userId) return;
    setLoading(true);
    setErr('');
    try {
      const { data: res, error } = await supabase.rpc('admin_student_360', { p_user_id: userId });
      if (error) throw error;
      setData(res);
    } catch (e) {
      setErr(e?.message || 'Could not load 360 diagnostic profile.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, [userId]);

  if (!userId) return null;
  const p = data?.profile || {};
  const passInfo = resolvePassType(p);
  const adFree = isAdFreeUser(p);
  const st = data?.study_state || {};
  const pres = data?.presence || null;

  return (
    <div className="fixed inset-0 z-[70] bg-black/70 backdrop-blur-xs flex items-center justify-center p-3 sm:p-5 overflow-y-auto">
      <div className="w-full max-w-3xl rounded-2xl bg-white dark:bg-[#141822] border border-[#DFE3E8] dark:border-[#252B3B] shadow-2xl overflow-hidden my-auto max-h-[92vh] flex flex-col">
        <div className="rp-keep-dark bg-gradient-to-r from-[#181B22] to-[#252936] px-5 py-4 text-white flex items-center justify-between gap-3">
          <div className="min-w-0">
            <p className="text-[10px] font-black uppercase tracking-wider text-[#FDBA74]">Admin 360° Diagnostic • View As Student</p>
            <h2 className="text-lg font-black truncate">{p.full_name || 'Student Profile'}</h2>
            <p className="text-xs text-[#CBD5E1] truncate">{p.email}</p>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <button type="button" onClick={load} disabled={loading} className="rounded-lg bg-white/10 hover:bg-white/20 p-2 cursor-pointer" title="Refresh">
              <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
            </button>
            <button type="button" onClick={onClose} aria-label="Close 360 profile" className="rounded-lg bg-white/10 hover:bg-white/20 p-2 cursor-pointer">
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div className="p-4 sm:p-5 overflow-y-auto space-y-4">
          {loading && <p className="text-sm font-semibold text-[#5B6570] dark:text-[#94A3B8]">Loading 360° diagnostics…</p>}
          {err && <p className="text-sm font-bold text-[#DC2626]">{err}</p>}

          {!loading && data && (
            <>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                <div className="rounded-xl border border-[#DFE3E8] dark:border-[#252B3B] bg-[#F8FAFC] dark:bg-[#0B0E14] p-3">
                  <p className="text-[10px] font-black uppercase text-[#EA580C]">Membership Tier</p>
                  <p className="mt-0.5 text-sm font-black text-[#1C2733] dark:text-[#F8FAFC] flex items-center gap-1">
                    <Crown className="w-3.5 h-3.5 text-[#EA580C]" />{passInfo.label}
                  </p>
                  <p className="text-[11px] font-bold mt-0.5 text-[#16A34A]">{adFree ? 'Ad-Free ✓' : 'Ads Shown'}</p>
                </div>
                <div className="rounded-xl border border-[#DFE3E8] dark:border-[#252B3B] bg-[#F8FAFC] dark:bg-[#0B0E14] p-3">
                  <p className="text-[10px] font-black uppercase text-[#1D6FB8]">Wallet &amp; Points</p>
                  <p className="mt-0.5 text-sm font-black text-[#1C2733] dark:text-[#F8FAFC] flex items-center gap-1">
                    <Wallet className="w-3.5 h-3.5 text-[#1D6FB8]" />₹{Number(p.wallet_balance_inr || 0)}
                  </p>
                  <p className="text-[11px] text-[#5B6570] dark:text-[#94A3B8]">{data.points ?? 0} Points</p>
                </div>
                <div className="rounded-xl border border-[#DFE3E8] dark:border-[#252B3B] bg-[#F8FAFC] dark:bg-[#0B0E14] p-3">
                  <p className="text-[10px] font-black uppercase text-[#16A34A]">Study &amp; Streaks</p>
                  <p className="mt-0.5 text-sm font-black text-[#1C2733] dark:text-[#F8FAFC] flex items-center gap-1">
                    <Award className="w-3.5 h-3.5 text-[#16A34A]" />{data.attempts ?? 0} Mocks
                  </p>
                  <p className="text-[11px] text-[#5B6570] dark:text-[#94A3B8]">{st.streak_days || 0}d streak • {st.mistakes_count || 0} mistakes</p>
                </div>
                <div className="rounded-xl border border-[#DFE3E8] dark:border-[#252B3B] bg-[#F8FAFC] dark:bg-[#0B0E14] p-3">
                  <p className="text-[10px] font-black uppercase text-[#7C3AED]">Presence &amp; Locks</p>
                  <p className="mt-0.5 text-sm font-black text-[#1C2733] dark:text-[#F8FAFC] flex items-center gap-1 truncate">
                    <Activity className="w-3.5 h-3.5 text-[#7C3AED]" />{pres?.page || '/'}
                  </p>
                  <p className="text-[11px] text-[#5B6570] dark:text-[#94A3B8]">
                    {data.is_leaderboard_excluded ? 'Excluded from LB' : 'Leaderboard Active'}
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap gap-1.5 border-b border-[#DFE3E8] dark:border-[#252B3B] pb-2">
                {[
                  ['attempts', `Attempts (${(data.recent_attempts || []).length})`],
                  ['ledger', `Points & Wallet`],
                  ['payments', `Payments & Refs (${(data.referrals || []).length})`],
                  ['activity', `Saved Tests & Support (${(data.saved_sessions || []).length})`],
                ].map(([k, lbl]) => (
                  <button
                    key={k}
                    type="button"
                    onClick={() => setTab(k)}
                    className={`rounded-xl px-3 py-1.5 text-xs font-bold cursor-pointer ${tab === k ? 'bg-[#EA580C] text-white' : 'bg-[#F1F5F9] dark:bg-[#1C2230] text-[#1C2733] dark:text-[#CBD5E1]'}`}
                  >
                    {lbl}
                  </button>
                ))}
              </div>

              {tab === 'attempts' && (
                <div className="space-y-2 max-h-64 overflow-y-auto pr-1">
                  {(data.recent_attempts || []).map((a, i) => (
                    <div key={a.id || i} className="rounded-xl border border-[#DFE3E8] dark:border-[#252B3B] px-3 py-2 text-xs flex flex-wrap justify-between gap-2">
                      <div>
                        <p className="font-bold text-[#1C2733] dark:text-[#F8FAFC]">{a.test_title || a.test_id}</p>
                        <p className="text-[#5B6570] dark:text-[#94A3B8]">{formatIstDateTime(a.created_at)}</p>
                      </div>
                      <div className="text-right font-bold">
                        <span className="text-[#16A34A]">{a.score}/{a.total_marks}</span>
                        <span className="block text-[#EA580C]">{a.accuracy ?? 0}% acc</span>
                      </div>
                    </div>
                  ))}
                  {!(data.recent_attempts || []).length && <p className="text-xs text-[#5B6570] dark:text-[#94A3B8]">No mock attempts recorded yet.</p>}
                </div>
              )}

              {tab === 'ledger' && (
                <div className="grid sm:grid-cols-2 gap-3 max-h-64 overflow-y-auto pr-1">
                  <div className="space-y-1.5">
                    <p className="text-[11px] font-black uppercase text-[#EA580C]">Points Ledger</p>
                    {(data.recent_points || []).map((pt, i) => (
                      <div key={i} className="rounded-lg border border-[#DFE3E8] dark:border-[#252B3B] px-2.5 py-1.5 text-xs flex justify-between">
                        <span className="text-[#5B6570] dark:text-[#94A3B8]">{pt.reason}</span>
                        <b className={pt.delta >= 0 ? 'text-[#16A34A]' : 'text-[#DC2626]'}>{pt.delta >= 0 ? `+${pt.delta}` : pt.delta}</b>
                      </div>
                    ))}
                    {!(data.recent_points || []).length && <p className="text-xs text-[#5B6570]">No points history.</p>}
                  </div>
                  <div className="space-y-1.5">
                    <p className="text-[11px] font-black uppercase text-[#1D6FB8]">Wallet Ledger (₹)</p>
                    {(data.recent_wallet || []).map((w, i) => (
                      <div key={i} className="rounded-lg border border-[#DFE3E8] dark:border-[#252B3B] px-2.5 py-1.5 text-xs flex justify-between">
                        <span className="text-[#5B6570] dark:text-[#94A3B8] truncate">{w.description || w.kind}</span>
                        <b className="text-[#16A34A]">₹{w.amount_inr}</b>
                      </div>
                    ))}
                    {!(data.recent_wallet || []).length && <p className="text-xs text-[#5B6570]">No wallet transactions.</p>}
                  </div>
                </div>
              )}

              {tab === 'payments' && (
                <div className="grid sm:grid-cols-2 gap-3 max-h-64 overflow-y-auto pr-1">
                  <div className="space-y-1.5">
                    <p className="text-[11px] font-black uppercase text-[#EA580C]">Payments</p>
                    {(data.payments || []).map((pay, i) => (
                      <div key={pay.id || i} className="rounded-lg border border-[#DFE3E8] dark:border-[#252B3B] px-2.5 py-2 text-xs">
                        <p className="font-bold text-[#1C2733] dark:text-[#F8FAFC]">₹{pay.amount} • {pay.plan_key} • <span className="uppercase text-[#EA580C]">{pay.status}</span></p>
                        <p className="text-[#5B6570] dark:text-[#94A3B8] font-mono text-[11px]">{pay.utr_or_payment_id}</p>
                      </div>
                    ))}
                    {!(data.payments || []).length && <p className="text-xs text-[#5B6570]">No payment history.</p>}
                  </div>
                  <div className="space-y-1.5">
                    <p className="text-[11px] font-black uppercase text-[#16A34A]">Referrals ({p.referral_count || 0})</p>
                    {(data.referrals || []).map((rf, i) => (
                      <div key={i} className="rounded-lg border border-[#DFE3E8] dark:border-[#252B3B] px-2.5 py-1.5 text-xs flex justify-between">
                        <span className="truncate text-[#1C2733] dark:text-[#E2E8F0]">{rf.referred_email || 'Friend'}</span>
                        <b className="uppercase text-[#16A34A]">{rf.status}</b>
                      </div>
                    ))}
                    {!(data.referrals || []).length && <p className="text-xs text-[#5B6570]">No referrals yet.</p>}
                  </div>
                </div>
              )}

              {tab === 'activity' && (
                <div className="space-y-2 max-h-64 overflow-y-auto pr-1">
                  <p className="text-[11px] font-black uppercase text-[#EA580C] flex items-center gap-1">
                    <BookmarkCheck className="w-3.5 h-3.5" />Incomplete Cloud Tests ({(data.saved_sessions || []).length})
                  </p>
                  {(data.saved_sessions || []).map((ss, i) => (
                    <div key={i} className="rounded-lg border border-[#DFE3E8] dark:border-[#252B3B] px-3 py-1.5 text-xs flex justify-between">
                      <span className="font-bold text-[#1C2733] dark:text-[#F8FAFC]">{ss.test_title}</span>
                      <span className="text-[#5B6570] dark:text-[#94A3B8]"><Clock className="inline w-3 h-3 mr-1" />{formatIstDateTime(ss.updated_at)}</span>
                    </div>
                  ))}
                  {!(data.saved_sessions || []).length && <p className="text-xs text-[#5B6570]">No paused tests.</p>}
                  <p className="text-[11px] font-black uppercase text-[#7C3AED] pt-2 flex items-center gap-1">
                    <AlertCircle className="w-3.5 h-3.5" />Support Tickets ({(data.tickets || []).length})
                  </p>
                  {(data.tickets || []).map((tk) => (
                    <div key={tk.id} className="rounded-lg border border-[#DFE3E8] dark:border-[#252B3B] px-3 py-1.5 text-xs flex justify-between">
                      <span className="font-bold text-[#1C2733] dark:text-[#F8FAFC]">{tk.subject}</span>
                      <span className="uppercase font-bold text-[#EA580C]">{tk.status}</span>
                    </div>
                  ))}
                  {pres?.last_seen && (
                    <p className="text-[11px] text-[#5B6570] dark:text-[#94A3B8] pt-1">
                      <ShieldAlert className="inline w-3.5 h-3.5 mr-1 text-[#16A34A]" />Last active: {formatIstDateTime(pres.last_seen)} on <span className="font-mono">{pres.page || '/'}</span>
                    </p>
                  )}
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
