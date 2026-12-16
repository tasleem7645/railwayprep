import React, { useEffect, useState } from 'react';
import { CalendarDays, Crown } from 'lucide-react';
import { resolvePassType } from '../utils/passType';
import PassTypeBadge from './PassTypeBadge';

export function getPassDays(profile) {
  const expiryRaw = profile?.pass_pro_expires_at || profile?.paid_until;
  if (!expiryRaw) return null;
  const expiry = new Date(expiryRaw);
  if (Number.isNaN(expiry.getTime())) return null;
  const daysLeft = Math.max(0, Math.ceil((expiry.getTime() - Date.now()) / 86400000));
  const passType = resolvePassType(profile);
  let totalDays = passType.totalDays || 547;
  if (passType.key === 'points') totalDays = Math.max(7, Math.ceil(daysLeft / 7) * 7);
  if (passType.key === 'coupon') totalDays = Math.max(7, daysLeft);
  if (passType.key === 'admin_grant') totalDays = Math.max(547, daysLeft);
  const sourceLabel = passType.label;
  totalDays = Math.max(totalDays, daysLeft, 1);
  const usedDays = Math.max(0, totalDays - daysLeft);
  const remainingPct = Math.max(0, Math.min(100, (daysLeft / totalDays) * 100));
  const tone = daysLeft < 7 ? 'red' : daysLeft < 30 ? 'amber' : 'green';
  return { expiry, daysLeft, totalDays, usedDays, remainingPct, sourceLabel, passType, tone };
}

const TONES = {
  green: { bar: '#1E7A46', badge: 'bg-[#E7F8EE] text-[#14532D]', darkBadge: 'bg-[#14532D] text-white' },
  amber: { bar: '#D97706', badge: 'bg-[#FEF3C7] text-[#92400E]', darkBadge: 'bg-[#92400E] text-white' },
  red: { bar: '#B42318', badge: 'bg-[#FDECEC] text-[#B42318]', darkBadge: 'bg-[#B42318] text-white' },
};

export default function PassDaysRemaining({ profile: profileProp = null, fetchOwn = false, variant = 'light', onRenew, compact = false }) {
  const [fetched, setFetched] = useState(null);
  useEffect(() => {
    if (!fetchOwn || profileProp) return undefined;
    let live = true;
    (async () => {
      try {
        const { supabase } = await import('../lib/supabaseClient');
        const { data: { user } } = await supabase.auth.getUser();
        if (!user || !live) return;
        const [{ data }, { data: payment }] = await Promise.all([
          supabase.from('profiles')
            .select('id,is_pass_pro,pass_pro_plan,pass_source,pass_pro_expires_at,paid_until')
            .eq('id', user.id).maybeSingle(),
          supabase.from('pass_pro_payments').select('plan_key')
            .eq('user_id', user.id).in('status', ['approved', 'verified'])
            .order('created_at', { ascending: false }).limit(1).maybeSingle(),
        ]);
        if (live && data) setFetched({ ...data, plan_key: payment?.plan_key || null });
      } catch { /* guest / offline: banner stays in selling mode */ }
    })();
    return () => { live = false; };
  }, [fetchOwn, profileProp]);

  const [planKey, setPlanKey] = useState(null);
  useEffect(() => {
    if (!profileProp?.id || profileProp.plan_key || profileProp.pass_type) return undefined;
    let live = true;
    import('../lib/supabaseClient')
      .then(({ supabase }) =>
        supabase.from('pass_pro_payments').select('plan_key')
          .eq('user_id', profileProp.id).in('status', ['approved', 'verified'])
          .order('created_at', { ascending: false }).limit(1).maybeSingle()
      )
      .then(({ data }) => { if (live && data?.plan_key) setPlanKey(data.plan_key); })
      .catch(() => {});
    return () => { live = false; };
  }, [profileProp?.id, profileProp?.plan_key, profileProp?.pass_type]);

  const profile = profileProp ? { ...profileProp, plan_key: profileProp.plan_key || planKey } : fetched;
  const info = getPassDays(profile);
  if (!info || info.daysLeft <= 0) return null;
  const tone = TONES[info.tone];
  const dark = variant === 'dark';
  const expiryText = info.expiry.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });

  return (
    <div className={compact ? '' : dark ? 'rounded-xl bg-white/10 border border-white/15 p-3' : 'rounded-xl bg-[#FAF9F6] dark:bg-[#0B0E14] border border-[#DFE3E8] dark:border-[#252B3B] p-3.5'}
      aria-label={`Pass Pro ${info.daysLeft} days left of ${info.totalDays}, expires ${expiryText}`}>
      <div className="flex items-center justify-between gap-2">
        <span className={`inline-flex items-center gap-1.5 text-[12px] font-extrabold ${dark ? 'text-white' : 'text-[#111827] dark:text-[#F8FAFC]'}`}>
          <Crown className="w-4 h-4 text-[#F59E0B]" aria-hidden="true" />
          {info.daysLeft} {info.daysLeft === 1 ? 'day' : 'days'} left of {info.totalDays}
        </span>
        <PassTypeBadge passType={info.passType.key} />
      </div>
      <div className={`mt-2 h-2 rounded-full overflow-hidden ${dark ? 'bg-white/20' : 'bg-[#E4E9EF] dark:bg-[#1E293B]'}`} role="progressbar"
        aria-valuenow={info.daysLeft} aria-valuemin={0} aria-valuemax={info.totalDays}
        aria-label={`${info.usedDays} days used, ${info.daysLeft} days remaining`}>
        <div className="h-full rounded-full transition-all" style={{ width: `${Math.max(2, info.remainingPct)}%`, background: tone.bar }} />
      </div>
      <div className={`mt-1.5 flex flex-wrap items-center justify-between gap-x-3 gap-y-1 text-[11.5px] tabular-nums ${dark ? 'text-[#B9C9DA]' : 'text-[#64748B] dark:text-[#94A3B8]'}`}>
        <span>{info.usedDays} days used · {info.daysLeft} remaining</span>
        <span className="inline-flex items-center gap-1"><CalendarDays className="w-3.5 h-3.5" aria-hidden="true" /> Expires {expiryText}</span>
      </div>
      {info.daysLeft < 30 && (
        <p className={`mt-1.5 text-[11.5px] font-bold ${info.tone === 'red' ? (dark ? 'text-[#FCA5A5]' : 'text-[#B91C1C] dark:text-[#FCA5A5]') : (dark ? 'text-[#FCD34D]' : 'text-[#92400E] dark:text-[#FCD34D]')}`}>
          {info.daysLeft < 7 ? 'Your Pass Pro is ending soon. Renew now to avoid interruption.' : 'Your Pass Pro ends within a month. Renew early and keep studying without a break.'}
        </p>
      )}
      {onRenew && (
        <button type="button" onClick={onRenew}
          className="mt-2.5 w-full min-h-[40px] rounded-xl bg-[#EA580C] hover:bg-[#C24E0A] text-white text-[13px] font-bold cursor-pointer touch-manipulation transition-colors">
          Renew Pass Pro
        </button>
      )}
    </div>
  );
}
