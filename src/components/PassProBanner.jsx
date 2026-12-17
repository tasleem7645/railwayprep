import React, { useEffect, useState } from 'react';
import { ArrowRight, Award, CheckCircle2 } from 'lucide-react';
import PassDaysRemaining, { getPassDays } from './PassDaysRemaining';
import PassTypeBadge from './PassTypeBadge';

// Pass Pro selling banners (Stitch variants): large navy (homepage),
// light value banner (result page), compact strip (mock tests page).
// Honest selling only: real price, real counts, no fake countdown,
// no fake strikethrough discount, no competitor comparison.
// Ad-free is for paid Pass Pro only.
const BENEFITS = [
  'All 3,110+ Mock Tests unlocked',
  '21,483+ PYQs with solutions',
  'Zero ads with paid Pass Pro',
  'Detailed weak-topic analysis',
];

export default function PassProBanner({ variant = 'large', onOpenPassPro, hide = false, profile: profileProp = null }) {
  const [fetchedProfile, setFetchedProfile] = useState(null);
  useEffect(() => {
    if (profileProp || hide) return undefined;
    let live = true;
    (async () => {
      try {
        const { supabase } = await import('../lib/supabaseClient');
        const { data: { user } } = await supabase.auth.getUser();
        if (!user || !live) return;
        const [{ data }, { data: payment }] = await Promise.all([
          supabase.from('profiles').select('id,is_pass_pro,pass_pro_plan,pass_source,pass_pro_expires_at,paid_until').eq('id', user.id).maybeSingle(),
          supabase.from('pass_pro_payments').select('plan_key').eq('user_id', user.id).in('status', ['approved', 'verified']).order('created_at', { ascending: false }).limit(1).maybeSingle(),
        ]);
        if (live && data) setFetchedProfile({ ...data, plan_key: payment?.plan_key || null });
      } catch { /* guest: selling banner */ }
    })();
    return () => { live = false; };
  }, [profileProp, hide]);
  if (hide) return null;
  const open = () => onOpenPassPro?.('paid', 'pass_pro_annual');
  const profile = profileProp || fetchedProfile;
  const passInfo = getPassDays(profile);
  if (passInfo && passInfo.daysLeft > 0) {
    const darkBanner = variant === 'large';
    return (
      <section aria-label="Pass Pro days remaining" className={darkBanner
        ? `relative overflow-hidden rounded-2xl border p-6 sm:p-9 ${passInfo.passType.panelClass}`
        : `rounded-2xl border bg-white p-5 sm:p-6 ${passInfo.passType.rowClass}`}>
        <div className="flex flex-wrap items-center gap-2.5">
          <h2 className={`text-[22px] sm:text-[26px] font-extrabold leading-tight ${darkBanner ? 'text-white' : 'text-[#102A43]'}`} style={darkBanner ? { color: '#FFFFFF' } : undefined}>
            Your {passInfo.passType.label} is active
          </h2>
          <PassTypeBadge passType={passInfo.passType.key} />
        </div>
        <p className={`mt-1.5 text-[13.5px] ${darkBanner ? 'text-white/80' : 'text-[#5B6570]'}`}>
          {passInfo.passType.tierLabel} · {passInfo.daysLeft} of {passInfo.totalDays} days remaining — keep your preparation going.
        </p>
        <div className="mt-4 max-w-xl">
          <PassDaysRemaining profile={profile} variant={darkBanner ? 'dark' : 'light'} onRenew={open} />
        </div>
      </section>
    );
  }

  if (variant === 'compact') {
    return (
      <section aria-label="Pass Pro" className="rp-keep-dark flex flex-wrap sm:flex-nowrap items-center gap-3 rounded-2xl border border-[#2A303E] bg-gradient-to-r from-[#181B22] to-[#252936] text-white p-4">
        <span className="shrink-0 inline-flex w-11 h-11 rounded-xl items-center justify-center bg-[#EA580C]/20 border border-[#EA580C]/40 text-[#FB923C]">
          <Award className="w-5 h-5" aria-hidden="true" />
        </span>
        <p className="flex-1 min-w-0 text-[14.5px] font-bold text-white leading-snug">
          1 Yr + 6M FREE · Pass Pro <span className="text-slate-400 line-through font-semibold">₹350</span> <span className="whitespace-nowrap text-[#FB923C]">₹99 base → Pay ₹49</span>
          <span className="block text-[12px] font-medium text-slate-300">18 Months (547 days) unlimited access · ₹40 wallet + ₹10 gift applied. No auto-debit.</span>
        </p>
        <button type="button" onClick={open} className="shrink-0 min-h-[42px] px-5 rounded-lg bg-[#EA580C] hover:bg-[#C24E0A] text-white text-[13.5px] font-bold cursor-pointer touch-manipulation">
          Unlock Pass Pro
        </button>
      </section>
    );
  }

  if (variant === 'light') {
    return (
      <section aria-label="Pass Pro" className="rounded-2xl border border-[#DFE3E8] dark:border-[#252B3B] bg-white dark:bg-[#141822] shadow-xs p-5 sm:p-6">
        <span className="inline-block px-3 py-1 rounded-full bg-[#EA580C] text-white text-[11px] font-extrabold tracking-wide">1 Yr + 6M FREE · ₹350 → ₹99 base → Pay ₹49</span>
        <h2 className="mt-3 text-[22px] sm:text-[24px] font-extrabold text-[#102A43] dark:text-[#F8FAFC] leading-tight">18 Months Unlimited Access + ₹40 Signup Bonus</h2>
        <div className="mt-3.5 flex flex-wrap gap-2">
          {['3,110+ Mock Tests', '21,483+ PYQs', 'Zero Ads (Paid)', 'Weak-Topic Analysis'].map((chip) => (
            <span key={chip} className="px-3 py-1.5 rounded-lg bg-[#F5F8FC] dark:bg-[#0B0E14] border border-[#DFE3E8] dark:border-[#252B3B] text-[12.5px] font-semibold text-[#102A43] dark:text-slate-200">{chip}</span>
          ))}
        </div>
        <button type="button" onClick={open} className="mt-4 w-full sm:w-auto min-h-[48px] px-7 rounded-lg bg-[#EA580C] hover:bg-[#C24E0A] text-white text-[14.5px] font-bold inline-flex items-center justify-center gap-2 cursor-pointer touch-manipulation">
          Unlock Pass Pro <ArrowRight className="w-4 h-4" aria-hidden="true" />
        </button>
        <p className="mt-2.5 text-[12px] text-[#475569] dark:text-[#94A3B8]">One-time payment for 18 months (547 days): ₹99 base − ₹40 signup/study wallet − ₹10 auto gift = pay ₹49. No auto-debit.</p>
      </section>
    );
  }

  return (
    <section aria-label="Pass Pro" className="rp-keep-dark relative overflow-hidden rounded-2xl bg-gradient-to-r from-[#181B22] to-[#252936] border border-[#2A303E] shadow-sm p-6 sm:p-9">
      <Award className="lg:hidden absolute top-5 right-5 w-8 h-8 text-[#FB923C]" aria-hidden="true" />
      <div className="lg:flex lg:items-center lg:gap-10">
        <div className="flex-1 min-w-0">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#C24E0A] text-white text-[10.5px] font-extrabold tracking-[0.08em]">
            <Award className="w-3.5 h-3.5" aria-hidden="true" /> PASS PRO — 1 YR + 6M FREE · ₹350 → ₹99 BASE → PAY ₹49
          </span>
          <h2 className="mt-3.5 text-[26px] sm:text-[30px] font-extrabold leading-tight" style={{ color: '#FFFFFF' }}>
            18 Months of Complete Preparation + ₹40 Bonus
          </h2>
          <ul className="mt-3.5 grid sm:grid-cols-2 gap-x-6 gap-y-2 text-[14.5px] text-white/90">
            {BENEFITS.map((b) => (
              <li key={b} className="flex items-start gap-2.5">
                <CheckCircle2 className="w-5 h-5 shrink-0 text-[#2EE59D]" aria-hidden="true" /> {b}
              </li>
            ))}
          </ul>
          <p className="mt-3.5 text-[12.5px] text-white/70">Limited New Year Offer: 18 Months (547 Days) · ₹40 wallet + ₹10 gift applied to ₹99 base = pay ₹49. No auto-debit.</p>
        </div>
        <button type="button" onClick={open} className="mt-6 lg:mt-0 w-full lg:w-auto shrink-0 min-h-[52px] px-8 rounded-lg bg-white text-[#102A43] text-[15.5px] font-bold inline-flex items-center justify-center gap-2 cursor-pointer hover:bg-[#FFF3EC] transition-colors touch-manipulation">
          Unlock Pass Pro <ArrowRight className="w-4 h-4" aria-hidden="true" />
        </button>
      </div>
    </section>
  );
}
