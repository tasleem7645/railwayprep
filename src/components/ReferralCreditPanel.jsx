import React, { useCallback, useEffect, useState } from 'react';
import { Gift, RefreshCw } from 'lucide-react';
import { supabase } from '../lib/supabaseClient';

// Referral Credit: friend buys Pass Pro for Rs49+ -> referrer earns one
// Rs40 credit -> redeem for a 3-month Referral Pass at Rs0 extra.
// Signup Bonus stays a checkout discount only and cannot buy a Pass.
// Referral Pass shows ads; only a paid Pass is ad-free.
export default function ReferralCreditPanel({ user, profile, onRefreshProfile }) {
  const [credits, setCredits] = useState(null);
  const [config, setConfig] = useState({ credit_inr: 40, min_friend_payment_inr: 49, pass_months: 3, enabled: true });
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState('');

  const load = useCallback(async () => {
    if (!user?.id) return;
    const [{ data: rows }, { data: setting }] = await Promise.all([
      supabase.from('referral_credits')
        .select('id, credit_inr, pass_months, status, earned_at, redeemed_at')
        .eq('referrer_id', user.id)
        .order('earned_at', { ascending: false })
        .limit(50),
      supabase.from('site_settings').select('value').eq('key', 'referral_credit_config').maybeSingle(),
    ]);
    setCredits(rows || []);
    if (setting?.value) setConfig((c) => ({ ...c, ...setting.value }));
  }, [user?.id]);

  useEffect(() => { load(); }, [load]);

  const earned = (credits || []).filter((c) => c.status === 'earned');
  const redeem = async () => {
    setBusy(true); setMsg('');
    const { data, error } = await supabase.rpc('redeem_referral_credit');
    setBusy(false);
    if (error || !data?.redeemed) {
      setMsg('No referral credit available yet. A credit is added when your friend buys Pass Pro.');
    } else {
      setMsg(`Referral Pass activated for ${data.pass_months} months at ₹0 extra.`);
      await load();
      onRefreshProfile?.();
    }
  };

  return (
    <div className="p-4 sm:p-5 rounded-2xl bg-white dark:bg-[#141822] border border-[#FED7AA] dark:border-[#252B3B] space-y-3">
      <div className="flex items-start justify-between gap-2">
        <div>
          <div className="flex items-center gap-1.5 text-xs font-black text-[#EA580C] uppercase tracking-wide">
            <Gift className="w-4 h-4" />
            <span>Referral Credit — Free {config.pass_months}-Month Pass</span>
          </div>
          <p className="text-[11px] text-[#5B6570] dark:text-[#94A3B8] mt-1">
            When your friend buys Pass Pro for ₹{config.min_friend_payment_inr} or more, you earn one
            ₹{config.credit_inr} referral credit. Redeem one credit for a {config.pass_months}-month
            Referral Pass at ₹0 extra. No limit — credits keep adding up.
            Your ₹40 Signup Bonus is a checkout discount only; it cannot buy a Pass.
            Referral Pass shows ads; only a paid Pass is ad-free.
          </p>
        </div>
        <button type="button" onClick={load} title="Refresh referral credits"
          className="p-1.5 rounded-lg bg-[#F4F7FA] dark:bg-[#1B2230] border border-[#DFE3E8] dark:border-[#252B3B] cursor-pointer shrink-0">
          <RefreshCw className="w-3.5 h-3.5" />
        </button>
      </div>
      <div className="flex flex-wrap items-center gap-3">
        <div className="text-sm font-black text-[#0B2A4A] dark:text-[#F8FAFC]">
          {credits === null ? 'Loading credits…' : `${earned.length} credit${earned.length === 1 ? '' : 's'} available`}
        </div>
        <button type="button" onClick={redeem} disabled={busy || earned.length === 0}
          className="px-4 py-2.5 rounded-xl bg-[#EA580C] hover:bg-[#C24E0A] disabled:opacity-50 text-white rp-keep-white font-black text-xs cursor-pointer transition-all">
          {busy ? 'Activating…' : `Redeem ${config.pass_months}-Month Pass — ₹0`}
        </button>
      </div>
      {msg && <p className="text-[11px] font-bold text-[#16A34A] dark:text-[#4ADE80]">{msg}</p>}
      {credits && credits.length > 0 && (
        <ul className="text-[11px] text-[#5B6570] dark:text-[#94A3B8] space-y-1">
          {credits.slice(0, 5).map((c) => (
            <li key={c.id} className="flex justify-between gap-2">
              <span>₹{c.credit_inr} credit · {new Date(c.earned_at).toLocaleDateString('en-IN', { timeZone: 'Asia/Kolkata', day: '2-digit', month: 'short', year: 'numeric' })}</span>
              <span className="font-bold uppercase">{c.status}</span>
            </li>
          ))}
        </ul>
      )}
      {profile?.pass_pro_plan === 'referral_trial' && (
        <p className="text-[11px] font-bold text-[#1D6FB8] dark:text-[#60A5FA]">Your Referral Pass is active.</p>
      )}
    </div>
  );
}
