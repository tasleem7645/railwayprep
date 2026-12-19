import React, { useEffect, useMemo, useState } from 'react';
import {
  Activity, AlertTriangle, Award, Bell, BookmarkCheck, ChevronRight, Clock, Crown,
  Download, History, LogIn, MonitorSmartphone, Printer, RefreshCw, Route, Send, ShieldAlert,
  TicketCheck, UserCheck, Users, Wallet,
} from 'lucide-react';
import { supabase } from '../lib/supabaseClient';
import { formatIstDateTime } from '../utils/incomeLedgerExport';
import { isAdFreeUser, resolvePassType } from '../utils/passType';
import { AdminNotesCard, exportUser360Csv, printUser360 } from './AdminBatch1';
import AdminVerifiedBadge from './AdminVerifiedBadge';

const card = 'rounded-2xl border border-[#DFE3E8] dark:border-[#252B3B] bg-[#F8FAFC] dark:bg-[#0B0E14] p-3.5';
const rowCls = 'rounded-xl border border-[#DFE3E8] dark:border-[#252B3B] px-3 py-2 text-xs';
const label = 'text-[10px] font-black uppercase tracking-wider';
const mainText = 'text-[#1C2733] dark:text-[#F8FAFC]';
const subText = 'text-[#5B6570] dark:text-[#94A3B8]';
const ghostBtn = 'min-h-[36px] rounded-xl bg-white dark:bg-[#1C2230] border border-[#DFE3E8] dark:border-[#2A3347] px-3 py-1.5 text-xs font-bold text-[#111827] dark:text-[#E2E8F0] hover:border-[#EA580C] cursor-pointer disabled:opacity-50';
const primaryBtn = 'min-h-[36px] rounded-xl bg-[#EA580C] hover:bg-[#C24E0A] px-3 py-1.5 text-xs font-extrabold text-white rp-keep-white cursor-pointer disabled:opacity-50';
const inputCls = 'w-full rounded-xl border border-[#DFE3E8] dark:border-[#2A3347] bg-white dark:bg-[#0B0E14] px-3 py-2 text-sm text-[#111827] dark:text-[#F8FAFC] outline-none focus:border-[#EA580C]';

function Avatar({ name, size = 'w-11 h-11 text-base' }) {
  const initials = String(name || 'S').trim().split(/\s+/).slice(0, 2).map((w) => w[0]).join('').toUpperCase();
  return (
    <span className={`${size} shrink-0 rounded-full bg-[#EA580C] text-white rp-keep-white font-black flex items-center justify-center`}>
      {initials || 'S'}
    </span>
  );
}

function PassBadge({ user }) {
  const info = resolvePassType(user || {});
  const pro = Boolean(user?.is_pass_pro);
  return (
    <span className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[10px] font-black uppercase ${pro ? 'bg-[#181B22] text-white rp-keep-white' : 'bg-white dark:bg-[#1C2230] text-[#475569] dark:text-[#94A3B8] border border-[#DFE3E8] dark:border-[#252B3B]'}`}>
      {pro && <Crown className="w-3 h-3 text-[#FDBA74]" />}{info.label}
    </span>
  );
}

function UserMiniCard({ user, note, onOpenUser }) {
  if (!user) return null;
  return (
    <button
      type="button"
      onClick={() => onOpenUser?.(user.id, user.full_name || user.email)}
      className="w-full text-left rounded-xl border border-[#DFE3E8] dark:border-[#252B3B] bg-white dark:bg-[#141822] px-3 py-2.5 flex items-center gap-3 cursor-pointer hover:border-[#EA580C] transition-colors"
    >
      <Avatar name={user.full_name || user.email} size="w-9 h-9 text-xs" />
      <span className="min-w-0 flex-1">
        <span className={`flex flex-wrap items-center gap-1.5 font-extrabold text-[13px] ${mainText}`}>
          <span className="truncate">{user.full_name || 'Student'}</span>
          <PassBadge user={user} />
        </span>
        <span className={`block truncate text-[11px] ${subText}`}>{user.email}</span>
        {note && <span className={`block text-[11px] ${subText}`}>{note}</span>}
      </span>
      <ChevronRight className="w-4 h-4 shrink-0 text-[#EA580C]" />
    </button>
  );
}

const TIMELINE_FILTERS = [
  ['all', 'All'], ['test', 'Tests'], ['payment', 'Payments'], ['points', 'Points'],
  ['wallet', 'Wallet'], ['referral', 'Referrals'], ['ticket', 'Support'],
  ['report', 'Reports'], ['login', 'Login'], ['group', 'Group'], ['coupon', 'Coupons'],
];

export default function AdminStudent360Modal({ userId, onOpenUser = null, trail = [] }) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState('');
  const [tab, setTab] = useState('overview');
  const [timelineFilter, setTimelineFilter] = useState('all');
  const [busy, setBusy] = useState('');
  const [actionMsg, setActionMsg] = useState('');
  const [notifyTitle, setNotifyTitle] = useState('');
  const [notifyBody, setNotifyBody] = useState('');
  const [pointsDelta, setPointsDelta] = useState(100);

  const load = async () => {
    if (!userId) return;
    setLoading(true);
    setErr('');
    try {
      const { data: res, error } = await supabase.rpc('admin_user_360_v2', { p_user_id: userId });
      if (error) throw error;
      setData(res);
    } catch (e) {
      setErr(e?.message || 'Could not load the user profile.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { setTab('overview'); setActionMsg(''); load(); }, [userId]);

  const act = async (key, fn, ok) => {
    setBusy(key);
    setActionMsg('');
    try {
      await fn();
      setActionMsg(ok);
      await load();
    } catch (e) {
      setActionMsg(`Error: ${e.message}`);
    } finally {
      setBusy('');
    }
  };

  const timeline = useMemo(() => {
    const all = data?.timeline || [];
    if (timelineFilter === 'all') return all;
    if (timelineFilter === 'referral') return all.filter((t) => t.kind.startsWith('referral'));
    return all.filter((t) => t.kind === timelineFilter);
  }, [data, timelineFilter]);

  if (!userId) return null;
  const p = data?.profile || {};
  const passInfo = resolvePassType(p);
  const adFree = isAdFreeUser(p);
  const st = data?.study_state || {};
  const pres = data?.presence || null;
  const ref = data?.referral_stats || {};
  const att = data?.attempt_stats || {};
  const push = data?.push_status || {};
  const device = data?.latest_device || null;
  const flags = data?.flags || [];

  const tabs = [
    ['overview', 'Overview & Referrals'],
    ['timeline', `Activity Timeline (${(data?.timeline || []).length})`],
    ['tests', `Tests & Performance (${att.attempts ?? 0})`],
    ['money', 'Payments, Points & Wallet'],
    ['support', `Support & Reports (${(data?.tickets || []).length + (data?.reports || []).length})`],
    ['login', `Login & Device (${(data?.login_history || []).length})`],
    ['journey', `Page Journey (${(data?.page_journey || []).length})`],
  ];

  return (
    <section aria-label="Admin User 360 Profile" className="rounded-2xl bg-white dark:bg-[#141822] border border-[#DFE3E8] dark:border-[#252B3B] shadow-sm overflow-hidden">
      <div className="rp-keep-dark bg-gradient-to-r from-[#181B22] to-[#252936] px-4 sm:px-5 py-4 text-white">
        {trail.length > 1 && (
          <nav aria-label="Profile trail" className="flex flex-wrap items-center gap-1 text-[11px] font-bold text-[#CBD5E1] mb-2">
            {trail.map((t, i) => (
              <span key={`${t.id}-${i}`} className="inline-flex items-center gap-1 min-w-0">
                {i > 0 && <ChevronRight className="w-3 h-3 shrink-0" />}
                {i === trail.length - 1 ? (
                  <span className="text-[#FDBA74] truncate max-w-[140px]">{t.name}</span>
                ) : (
                  <button type="button" className="underline underline-offset-2 cursor-pointer truncate max-w-[140px]" onClick={() => onOpenUser?.(t.id, t.name, i)}>
                    {t.name}
                  </button>
                )}
              </span>
            ))}
          </nav>
        )}
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="flex items-start gap-3 min-w-0">
            <Avatar name={p.full_name || p.email} />
            <div className="min-w-0">
              <p className="text-[10px] font-black uppercase tracking-wider text-[#FDBA74]">User 360° Profile</p>
              <h2 className="text-lg sm:text-xl font-black truncate">{p.full_name || 'Student Profile'}</h2>
              <p className="text-xs text-[#CBD5E1] break-all">{p.email}{p.phone ? ` • ${p.phone}` : ''}</p>
              <p className="text-[11px] text-[#94A3B8] mt-0.5">
                Joined {p.created_at ? formatIstDateTime(p.created_at) : '—'}
                {pres?.last_seen ? ` • Last active ${formatIstDateTime(pres.last_seen)}` : ''}
                {data?.auth?.last_sign_in_at ? ` • Last sign-in ${formatIstDateTime(data.auth.last_sign_in_at)}` : ''}
              </p>
            </div>
          </div>
          <div className="flex flex-wrap gap-1.5 shrink-0">
            <button type="button" disabled={!data} onClick={async () => { try { await exportUser360Csv(data); setActionMsg('User 360 CSV report downloaded.'); } catch (e) { setActionMsg(`Error: ${e.message}`); } }} className="rounded-lg bg-white/10 hover:bg-white/20 px-3 py-1.5 text-xs font-bold text-white cursor-pointer inline-flex items-center gap-1.5 disabled:opacity-50">
              <Download className="w-3.5 h-3.5" />Export CSV
            </button>
            <button type="button" disabled={!data} onClick={() => { if (!printUser360(data)) setActionMsg('Error: Browser blocked the print popup. Allow popups for this site and try again.'); }} className="rounded-lg bg-white/10 hover:bg-white/20 px-3 py-1.5 text-xs font-bold text-white cursor-pointer inline-flex items-center gap-1.5 disabled:opacity-50">
              <Printer className="w-3.5 h-3.5" />Print Report
            </button>
            <button type="button" onClick={load} disabled={loading} className="rounded-lg bg-white/10 hover:bg-white/20 px-3 py-1.5 text-xs font-bold text-white cursor-pointer inline-flex items-center gap-1.5">
              <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />Refresh
            </button>
          </div>
        </div>
        <div className="flex flex-wrap gap-1.5 mt-3">
          <PassBadge user={p} />
          {data?.auth && <AdminVerifiedBadge row={data.auth} />}
          <span className="rounded-full bg-white/10 px-2.5 py-0.5 text-[10px] font-black uppercase">{adFree ? 'Ad-Free' : 'Ads Shown'}</span>
          {p.pass_pro_expires_at && (
            <span className="rounded-full bg-white/10 px-2.5 py-0.5 text-[10px] font-black uppercase">
              Pass till {new Date(p.pass_pro_expires_at).toLocaleDateString('en-IN')}
            </span>
          )}
          {p.referral_code && <span className="rounded-full bg-white/10 px-2.5 py-0.5 text-[10px] font-black uppercase">Ref code: {p.referral_code}</span>}
          {p.rrb_zone && <span className="rounded-full bg-white/10 px-2.5 py-0.5 text-[10px] font-black uppercase">{p.rrb_zone}</span>}
          {p.category && <span className="rounded-full bg-white/10 px-2.5 py-0.5 text-[10px] font-black uppercase">{p.category}</span>}
          {(p.exam_preferences?.length ? p.exam_preferences : (p.target_exam ? [p.target_exam] : [])).map((e) => (
            <span key={e} className="rounded-full bg-white/10 px-2.5 py-0.5 text-[10px] font-black uppercase">{e}</span>
          ))}
        </div>
      </div>

      <div className="p-4 sm:p-5 space-y-4">
        {loading && <p className={`text-sm font-semibold ${subText}`}>Loading full user profile…</p>}
        {err && <p className="text-sm font-bold text-[#DC2626]">{err}</p>}

        {!loading && data && (
          <>
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5">
              <div className={card}>
                <p className={`${label} text-[#EA580C]`}>Membership</p>
                <p className={`mt-0.5 text-sm font-black ${mainText} flex items-center gap-1`}><Crown className="w-3.5 h-3.5 text-[#EA580C]" />{passInfo.label}</p>
                <p className={`text-[11px] ${subText}`}>{p.pass_source ? `Source: ${p.pass_source}` : (adFree ? 'Ad-Free' : 'Ads shown')}</p>
              </div>
              <div className={card}>
                <p className={`${label} text-[#1D6FB8]`}>Wallet & Points</p>
                <p className={`mt-0.5 text-sm font-black ${mainText} flex items-center gap-1`}><Wallet className="w-3.5 h-3.5 text-[#1D6FB8]" />₹{Number(p.wallet_balance_inr || 0)}</p>
                <p className={`text-[11px] ${subText}`}>{data.points ?? 0} points</p>
              </div>
              <div className={card}>
                <p className={`${label} text-[#16A34A]`}>Tests & Streak</p>
                <p className={`mt-0.5 text-sm font-black ${mainText} flex items-center gap-1`}><Award className="w-3.5 h-3.5 text-[#16A34A]" />{att.attempts ?? 0} tests</p>
                <p className={`text-[11px] ${subText}`}>{att.avg_accuracy != null ? `${att.avg_accuracy}% avg accuracy • ` : ''}{st.streak_days || 0}d streak</p>
              </div>
              <div className={card}>
                <p className={`${label} text-[#7C3AED]`}>Referrals</p>
                <p className={`mt-0.5 text-sm font-black ${mainText} flex items-center gap-1`}><Users className="w-3.5 h-3.5 text-[#7C3AED]" />{ref.total_invites ?? 0} invited</p>
                <p className={`text-[11px] ${subText}`}>{ref.pro_invites ?? 0} became PRO • {ref.active_invites ?? 0} active (7d)</p>
              </div>
            </div>

            {flags.length > 0 && (
              <div className="rounded-2xl border border-[#F59E0B] bg-amber-50 dark:bg-[#241A08] p-3.5 space-y-1">
                <p className="text-[11px] font-black uppercase tracking-wider text-[#B45309] dark:text-[#FBBF24] flex items-center gap-1.5">
                  <ShieldAlert className="w-4 h-4" />Needs attention (from stored data)
                </p>
                {flags.map((f) => <p key={f} className="text-xs font-semibold text-[#92400E] dark:text-[#FDE68A]">• {f}</p>)}
              </div>
            )}

            <div className="flex gap-1.5 overflow-x-auto sm:flex-wrap sm:overflow-x-visible pb-2 border-b border-[#DFE3E8] dark:border-[#252B3B] -mx-1 px-1">
              {tabs.map(([k, lbl]) => (
                <button
                  key={k}
                  type="button"
                  onClick={() => setTab(k)}
                  className={`shrink-0 rounded-xl px-3 py-1.5 text-xs font-bold cursor-pointer ${tab === k ? 'bg-[#EA580C] text-white rp-keep-white' : 'bg-[#F1F5F9] dark:bg-[#1C2230] text-[#1C2733] dark:text-[#CBD5E1]'}`}
                >
                  {lbl}
                </button>
              ))}
            </div>

            {tab === 'overview' && (
              <div className="space-y-4">
                <AdminNotesCard userId={p.id} />
                <div className="grid md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <p className={`${label} text-[#EA580C] flex items-center gap-1`}><UserCheck className="w-3.5 h-3.5" />Invited by</p>
                    {data.inviter ? (
                      <UserMiniCard
                        user={data.inviter}
                        note={`${data.inviter.referral_count || 0} total invites • tap to open profile`}
                        onOpenUser={onOpenUser}
                      />
                    ) : (
                      <p className={`text-xs ${subText}`}>Joined directly (no inviter recorded).</p>
                    )}
                    {(data.inviter_chain || []).length > 1 && (
                      <div className="space-y-1.5 pt-1">
                        <p className={`${label} ${subText}`}>Invite chain (upwards)</p>
                        <div className="flex flex-wrap items-center gap-1 text-xs font-bold">
                          {[...data.inviter_chain].reverse().map((c, i, arr) => (
                            <span key={c.id} className="inline-flex items-center gap-1">
                              <button type="button" onClick={() => onOpenUser?.(c.id, c.full_name || c.email)} className="rounded-full bg-orange-50 dark:bg-[#2B1D14] text-[#C24E0A] dark:text-[#FDBA74] px-2.5 py-1 cursor-pointer hover:underline">
                                {c.full_name || c.email}
                              </button>
                              {i < arr.length - 1 && <ChevronRight className="w-3.5 h-3.5 text-[#EA580C]" />}
                            </span>
                          ))}
                          <ChevronRight className="w-3.5 h-3.5 text-[#EA580C]" />
                          <span className={`rounded-full bg-[#181B22] text-white rp-keep-white px-2.5 py-1`}>{p.full_name || 'This user'}</span>
                        </div>
                      </div>
                    )}
                    <div className={`${card} space-y-1`}>
                      <p className={`${label} text-[#7C3AED]`}>Referral earnings</p>
                      <p className={`text-xs ${mainText}`}>Points from referrals: <b>{ref.referral_points ?? 0}</b></p>
                      <p className={`text-xs ${mainText}`}>Wallet from referrals: <b>₹{Number(ref.referral_wallet_inr || 0)}</b></p>
                      <p className={`text-xs ${subText}`}>Own referral code: <b>{p.referral_code || '—'}</b></p>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <p className={`${label} text-[#16A34A] flex items-center gap-1`}><Users className="w-3.5 h-3.5" />Invited users ({(data.invited_users || []).length})</p>
                    {(data.invited_users || []).map((u) => (
                      <UserMiniCard
                        key={u.id}
                        user={u}
                        note={`Joined ${formatIstDateTime(u.created_at)} • ${u.attempts ?? 0} tests • ${u.referral_count || 0} invites${u.referral_status ? ` • ${u.referral_status}` : ''}`}
                        onOpenUser={onOpenUser}
                      />
                    ))}
                    {!(data.invited_users || []).length && (
                      <p className={`text-xs ${subText}`}>This user has not invited anyone yet. When someone joins with their referral code, they will appear here and every profile stays one tap away.</p>
                    )}
                  </div>
                </div>

                <div className={`${card} space-y-3`}>
                  <p className={`${label} text-[#EA580C]`}>Admin actions for this user</p>
                  <div className="flex flex-wrap gap-2">
                    <button type="button" className={ghostBtn} disabled={busy === 'grant30'} onClick={() => act('grant30', async () => {
                      const { error } = await supabase.rpc('admin_set_membership', { p_user_id: p.id, p_days: 30, p_plan: 'admin_grant', p_ad_free: false, p_note: 'user360_grant_30d' });
                      if (error) throw error;
                    }, 'Granted 30 days Admin Pass (with ads).')}>Grant 30d Pass</button>
                    <button type="button" className={ghostBtn} disabled={busy === 'grant365'} onClick={() => act('grant365', async () => {
                      const { error } = await supabase.rpc('admin_set_membership', { p_user_id: p.id, p_days: 365, p_plan: 'admin_grant', p_ad_free: false, p_note: 'user360_grant_1yr' });
                      if (error) throw error;
                    }, 'Granted 1 year Admin Pass (with ads).')}>Grant 1Yr Pass</button>
                    <span className="inline-flex items-center gap-1.5">
                      <input type="number" className={`${inputCls} !w-24 !py-1.5`} value={pointsDelta} onChange={(e) => setPointsDelta(Number(e.target.value))} aria-label="Points delta" />
                      <button type="button" className={ghostBtn} disabled={busy === 'points'} onClick={() => act('points', async () => {
                        const { error } = await supabase.rpc('admin_adjust_points', { p_user_id: p.id, p_delta: Number(pointsDelta || 0), p_reason: 'admin_bonus' });
                        if (error) throw error;
                      }, `${pointsDelta} points adjusted.`)}>Add Points</button>
                    </span>
                  </div>
                  <div className="grid sm:grid-cols-2 gap-2">
                    <input className={inputCls} placeholder="Notification title for this user" value={notifyTitle} onChange={(e) => setNotifyTitle(e.target.value)} />
                    <input className={inputCls} placeholder="Notification message" value={notifyBody} onChange={(e) => setNotifyBody(e.target.value)} />
                  </div>
                  <button type="button" className={primaryBtn} disabled={busy === 'notify' || !notifyTitle.trim()} onClick={() => act('notify', async () => {
                    const { error } = await supabase.rpc('admin_bulk_action', {
                      p_user_ids: [p.id], p_action: 'notify', p_value: 0, p_plan: 'admin_grant',
                      p_ad_free: false, p_title: notifyTitle.trim(), p_body: notifyBody.trim(), p_link: null,
                    });
                    if (error) throw error;
                    setNotifyTitle(''); setNotifyBody('');
                  }, 'Notification sent to this user.')}><Send className="inline w-3.5 h-3.5 mr-1" />Send Notification</button>
                  {actionMsg && <p className="text-xs font-bold text-[#16A34A]">{actionMsg}</p>}
                  {(data.admin_actions || []).length > 0 && (
                    <div className="pt-1 space-y-1">
                      <p className={`${label} ${subText}`}>Past admin actions on this user</p>
                      {data.admin_actions.map((a, i) => (
                        <p key={i} className={`text-[11px] ${subText}`}>{formatIstDateTime(a.created_at)} • {a.action}</p>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            )}

            {tab === 'timeline' && (
              <div className="space-y-3">
                <div className="flex gap-1.5 overflow-x-auto pb-1 -mx-1 px-1">
                  {TIMELINE_FILTERS.map(([k, lbl]) => (
                    <button key={k} type="button" onClick={() => setTimelineFilter(k)}
                      className={`shrink-0 rounded-full px-3 py-1 text-[11px] font-bold cursor-pointer ${timelineFilter === k ? 'bg-[#181B22] text-white rp-keep-white' : 'bg-[#F1F5F9] dark:bg-[#1C2230] text-[#475569] dark:text-[#CBD5E1]'}`}>
                      {lbl}
                    </button>
                  ))}
                </div>
                <div className="space-y-0">
                  {timeline.map((t, i) => (
                    <div key={i} className="flex gap-3">
                      <div className="flex flex-col items-center">
                        <span className="mt-1.5 w-2.5 h-2.5 rounded-full bg-[#EA580C] shrink-0" />
                        {i < timeline.length - 1 && <span className="w-px flex-1 bg-[#DFE3E8] dark:bg-[#252B3B]" />}
                      </div>
                      <div className="pb-3.5 min-w-0">
                        <p className={`text-[13px] font-bold ${mainText} break-words`}>{t.title}</p>
                        {t.detail && <p className={`text-[11px] ${subText} break-words`}>{t.detail}</p>}
                        <p className={`text-[11px] ${subText}`}>{formatIstDateTime(t.at)} • {t.kind.replace('_', ' ')}</p>
                      </div>
                    </div>
                  ))}
                  {!timeline.length && <p className={`text-xs ${subText}`}>No activity of this type recorded yet.</p>}
                </div>
              </div>
            )}

            {tab === 'tests' && (
              <div className="space-y-3">
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                  {[
                    ['Total tests', att.attempts ?? 0],
                    ['Avg accuracy', att.avg_accuracy != null ? `${att.avg_accuracy}%` : '—'],
                    ['Avg score', att.avg_score_pct != null ? `${att.avg_score_pct}%` : '—'],
                    ['Best score', att.best_score_pct != null ? `${att.best_score_pct}%` : '—'],
                    ['Different tests', att.distinct_tests ?? 0],
                    ['Time in tests', att.total_time_seconds ? `${Math.round(att.total_time_seconds / 60)} min` : '—'],
                    ['Streak', `${st.streak_days || 0} days`],
                    ['Mistakes saved', st.mistakes_count ?? 0],
                  ].map(([k, v]) => (
                    <div key={k} className={card}>
                      <p className={`${label} ${subText}`}>{k}</p>
                      <p className={`text-base font-black ${mainText}`}>{v}</p>
                    </div>
                  ))}
                </div>
                {(data.recent_attempts || []).map((a) => (
                  <div key={a.id} className={`${rowCls} flex flex-wrap justify-between gap-2`}>
                    <div className="min-w-0">
                      <p className={`font-bold ${mainText} break-words`}>{a.test_title || a.test_id}</p>
                      <p className={subText}>{formatIstDateTime(a.created_at)} • ✓{a.correct_count ?? 0} ✗{a.wrong_count ?? 0} skipped {a.unattempted_count ?? 0}</p>
                    </div>
                    <div className="text-right font-bold shrink-0">
                      <span className="text-[#16A34A]">{a.score}/{a.total_marks}</span>
                      <span className="block text-[#EA580C]">{a.accuracy ?? 0}% accuracy</span>
                    </div>
                  </div>
                ))}
                {!(data.recent_attempts || []).length && <p className={`text-xs ${subText}`}>No test attempts recorded yet.</p>}
                {(data.group_tests || []).length > 0 && (
                  <>
                    <p className={`${label} text-[#7C3AED] pt-1`}>Group tests</p>
                    {data.group_tests.map((g, i) => (
                      <div key={i} className={`${rowCls} flex flex-wrap justify-between gap-2`}>
                        <span className={`font-bold ${mainText}`}>{g.room_title || g.room_exam || 'Group test'}{g.is_host ? ' (host)' : ''}</span>
                        <span className={subText}>{g.submitted_at ? `Score ${g.score} • ${g.accuracy}%` : 'Not submitted'} • {formatIstDateTime(g.joined_at)}</span>
                      </div>
                    ))}
                  </>
                )}
                {(data.saved_sessions || []).length > 0 && (
                  <>
                    <p className={`${label} text-[#EA580C] pt-1 flex items-center gap-1`}><BookmarkCheck className="w-3.5 h-3.5" />Paused / incomplete tests</p>
                    {data.saved_sessions.map((s, i) => (
                      <div key={i} className={`${rowCls} flex flex-wrap justify-between gap-2`}>
                        <span className={`font-bold ${mainText}`}>{s.test_title}</span>
                        <span className={subText}><Clock className="inline w-3 h-3 mr-1" />{formatIstDateTime(s.updated_at)}</span>
                      </div>
                    ))}
                  </>
                )}
                {(data.ai_usage || []).length > 0 && (
                  <>
                    <p className={`${label} text-[#1D6FB8] pt-1`}>AI Saarthi usage (recent days)</p>
                    {data.ai_usage.map((u, i) => (
                      <div key={i} className={`${rowCls} flex flex-wrap justify-between gap-2`}>
                        <span className={`font-bold ${mainText}`}>{u.usage_date}</span>
                        <span className={subText}>{u.fresh_calls} questions • {u.cache_hits} cached • {u.tts_calls || 0} voice</span>
                      </div>
                    ))}
                  </>
                )}
              </div>
            )}

            {tab === 'money' && (
              <div className="grid md:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <p className={`${label} text-[#EA580C]`}>Payments & Pass history</p>
                  {(data.payments || []).map((pay) => (
                    <div key={pay.id} className={rowCls}>
                      <p className={`font-bold ${mainText}`}>₹{pay.amount} • {pay.plan_key} • <span className="uppercase text-[#EA580C]">{pay.status}</span></p>
                      <p className={`${subText} break-all`}>{formatIstDateTime(pay.created_at)}{pay.payment_method ? ` • ${pay.payment_method}` : ''}{pay.wallet_used_inr ? ` • wallet used ₹${pay.wallet_used_inr}` : ''}</p>
                      {pay.utr_or_payment_id && <p className={`${subText} font-mono text-[11px] break-all`}>{pay.utr_or_payment_id}</p>}
                    </div>
                  ))}
                  {!(data.payments || []).length && <p className={`text-xs ${subText}`}>No payments yet.</p>}
                  {(data.coupons || []).length > 0 && (
                    <>
                      <p className={`${label} text-[#16A34A] pt-2 flex items-center gap-1`}><TicketCheck className="w-3.5 h-3.5" />Coupons redeemed</p>
                      {data.coupons.map((c, i) => (
                        <div key={i} className={`${rowCls} flex justify-between gap-2`}>
                          <b className={mainText}>{c.code}</b><span className={subText}>{formatIstDateTime(c.redeemed_at)}</span>
                        </div>
                      ))}
                    </>
                  )}
                </div>
                <div className="space-y-1.5">
                  <p className={`${label} text-[#16A34A]`}>Points ledger (balance {data.points ?? 0})</p>
                  {(data.recent_points || []).map((pt, i) => (
                    <div key={i} className={`${rowCls} flex justify-between gap-2`}>
                      <span className={`${subText} break-words`}>{pt.reason} • {formatIstDateTime(pt.created_at)}</span>
                      <b className={pt.delta >= 0 ? 'text-[#16A34A]' : 'text-[#DC2626]'}>{pt.delta >= 0 ? `+${pt.delta}` : pt.delta}</b>
                    </div>
                  ))}
                  {!(data.recent_points || []).length && <p className={`text-xs ${subText}`}>No points history.</p>}
                  <p className={`${label} text-[#1D6FB8] pt-2`}>Wallet ledger (balance ₹{Number(p.wallet_balance_inr || 0)})</p>
                  {(data.recent_wallet || []).map((w, i) => (
                    <div key={i} className={`${rowCls} flex justify-between gap-2`}>
                      <span className={`${subText} break-words`}>{w.description || w.kind} • {formatIstDateTime(w.created_at)}</span>
                      <b className={Number(w.amount_inr) >= 0 ? 'text-[#16A34A]' : 'text-[#DC2626]'}>₹{w.amount_inr}</b>
                    </div>
                  ))}
                  {!(data.recent_wallet || []).length && <p className={`text-xs ${subText}`}>No wallet transactions.</p>}
                </div>
              </div>
            )}

            {tab === 'support' && (
              <div className="grid md:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <p className={`${label} text-[#7C3AED]`}>Support tickets</p>
                  {(data.tickets || []).map((t) => (
                    <div key={t.id} className={rowCls}>
                      <p className={`font-bold ${mainText} break-words`}>{t.ticket_no ? `#${t.ticket_no} ` : ''}{t.subject}</p>
                      <p className={subText}>{t.category || 'General'} • <span className="uppercase font-bold text-[#EA580C]">{t.status}</span> • {formatIstDateTime(t.created_at)}</p>
                    </div>
                  ))}
                  {!(data.tickets || []).length && <p className={`text-xs ${subText}`}>No support tickets.</p>}
                  <p className={`${label} text-[#1D6FB8] pt-2 flex items-center gap-1`}><Bell className="w-3.5 h-3.5" />Notifications received</p>
                  {(data.notifications || []).map((n, i) => (
                    <div key={i} className={rowCls}>
                      <p className={`font-bold ${mainText} break-words`}>{n.title}</p>
                      <p className={subText}>{formatIstDateTime(n.created_at)} • {n.read_at ? 'Read' : 'Unread'}</p>
                    </div>
                  ))}
                  {!(data.notifications || []).length && <p className={`text-xs ${subText}`}>No notifications yet.</p>}
                </div>
                <div className="space-y-1.5">
                  <p className={`${label} text-[#EA580C]`}>Question reports & contributions</p>
                  {(data.reports || []).map((r) => (
                    <div key={r.id} className={rowCls}>
                      <p className={`font-bold ${mainText} break-words`}>{r.issue_type}</p>
                      {r.issue_note && <p className={`${subText} break-words`}>{r.issue_note}</p>}
                      <p className={subText}><span className="uppercase font-bold text-[#EA580C]">{r.status}</span> • {formatIstDateTime(r.created_at)}</p>
                    </div>
                  ))}
                  {!(data.reports || []).length && <p className={`text-xs ${subText}`}>No reports or contributions yet.</p>}
                </div>
              </div>
            )}

            {tab === 'login' && (
              <div className="space-y-3">
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5">
                  <div className={card}>
                    <p className={`${label} text-[#EA580C] flex items-center gap-1`}><LogIn className="w-3.5 h-3.5" />Last sign-in</p>
                    <p className={`text-[13px] font-black ${mainText}`}>{data.auth?.last_sign_in_at ? formatIstDateTime(data.auth.last_sign_in_at) : '—'}</p>
                    <p className={`text-[11px] ${subText}`}>Method: {data.auth?.provider || 'email'}</p>
                  </div>
                  <div className={card}>
                    <p className={`${label} text-[#16A34A] flex items-center gap-1`}><Activity className="w-3.5 h-3.5" />Last active</p>
                    <p className={`text-[13px] font-black ${mainText}`}>{pres?.last_seen ? formatIstDateTime(pres.last_seen) : '—'}</p>
                    <p className={`text-[11px] ${subText} break-all`}>{pres?.page || ''}</p>
                  </div>
                  <div className={card}>
                    <p className={`${label} text-[#1D6FB8] flex items-center gap-1`}><MonitorSmartphone className="w-3.5 h-3.5" />Latest device</p>
                    <p className={`text-[13px] font-black ${mainText}`}>{device ? [device.device_model, device.os].filter(Boolean).join(' • ') || device.device_type || '—' : 'Not recorded yet'}</p>
                    <p className={`text-[11px] ${subText}`}>{device ? [device.browser, device.platform === 'android_app' ? 'Android app' : 'Web', device.app_version ? `v${device.app_version}` : '', device.screen_size, device.language].filter(Boolean).join(' • ') : 'Starts after this feature goes live'}</p>
                  </div>
                  <div className={card}>
                    <p className={`${label} text-[#7C3AED] flex items-center gap-1`}><Bell className="w-3.5 h-3.5" />Push notifications</p>
                    <p className={`text-[13px] font-black ${mainText}`}>
                      {push.last_permission === 'granted' ? 'Allowed' : push.last_permission === 'denied' ? 'Blocked' : push.last_permission ? 'Not asked yet' : 'Unknown yet'}
                    </p>
                    <p className={`text-[11px] ${subText}`}>Web: {push.web_subscriptions ?? 0} • Android: {push.android_tokens ?? 0} device(s)</p>
                  </div>
                </div>
                {(push.deliveries || []).length > 0 && (
                  <div className="space-y-1.5">
                    <p className={`${label} ${subText}`}>Recent push deliveries</p>
                    {push.deliveries.map((d, i) => (
                      <div key={i} className={`${rowCls} flex flex-wrap justify-between gap-2`}>
                        <span className={`font-bold ${mainText}`}>{d.channel} • {d.category}</span>
                        <span className={subText}>{d.status}{d.clicked_at ? ' • clicked' : ''} • {formatIstDateTime(d.created_at)}</span>
                      </div>
                    ))}
                  </div>
                )}
                <p className={`${label} text-[#EA580C] flex items-center gap-1`}><History className="w-3.5 h-3.5" />Login history</p>
                {(data.login_history || []).map((e, i) => (
                  <div key={i} className={`${rowCls} flex flex-wrap justify-between gap-2`}>
                    <div className="min-w-0">
                      <p className={`font-bold ${mainText} capitalize`}>{e.event_type.replace('_', ' ')}{e.method ? ` • ${e.method}` : ''}</p>
                      <p className={`${subText} break-words`}>
                        {[e.platform === 'android_app' ? 'Android app' : 'Web', e.device_model, e.os, e.browser, e.app_version ? `app v${e.app_version}` : ''].filter(Boolean).join(' • ')}
                      </p>
                    </div>
                    <span className={`${subText} shrink-0`}>{formatIstDateTime(e.created_at)}</span>
                  </div>
                ))}
                {!(data.login_history || []).length && (
                  <p className={`text-xs ${subText}`}>
                    Detailed login history starts recording after this feature goes live. The last sign-in time above comes from the existing account record.
                  </p>
                )}
              </div>
            )}

            {tab === 'journey' && (
              <div className="space-y-3">
                {(data.top_pages || []).length > 0 && (
                  <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2.5">
                    {data.top_pages.map((t) => (
                      <div key={t.page} className={card}>
                        <p className={`${label} text-[#EA580C] break-all`}>{t.page}</p>
                        <p className={`text-base font-black ${mainText}`}>{t.views} views</p>
                        <p className={`text-[11px] ${subText}`}>Last {formatIstDateTime(t.last_viewed_at)}</p>
                      </div>
                    ))}
                  </div>
                )}
                <p className={`${label} text-[#EA580C] flex items-center gap-1`}><Route className="w-3.5 h-3.5" />Recent pages visited</p>
                {(data.page_journey || []).map((j, i) => (
                  <div key={i} className={`${rowCls} flex flex-wrap justify-between gap-2`}>
                    <span className={`font-mono font-bold ${mainText} break-all`}>{j.page}</span>
                    <span className={subText}>{formatIstDateTime(j.created_at)}</span>
                  </div>
                ))}
                {!(data.page_journey || []).length && (
                  <p className={`text-xs ${subText}`}>
                    Page journey starts recording after this feature goes live (page names only, kept for 90 days).
                  </p>
                )}
                {flags.length === 0 && (
                  <p className={`text-[11px] ${subText} flex items-center gap-1`}><AlertTriangle className="w-3.5 h-3.5" />No attention flags for this user.</p>
                )}
              </div>
            )}
          </>
        )}
      </div>
    </section>
  );
}
