import React from 'react';
import { Coins, Crown, Gift, ShieldCheck, Sparkles, Ticket, UserRound, Zap } from 'lucide-react';
import { PASS_TYPES, passTypeFromKey, resolvePassType } from '../utils/passType';

const ICONS = {
  maha_pack_vip: Crown,
  pass_pro_annual: Crown,
  points: Coins,
  referral: Gift,
  coupon: Ticket,
  admin_grant: ShieldCheck,
  free: UserRound,
};

export default function PassTypeBadge({ profile = null, passType = null, short = false, className = '', showFree = true }) {
  const type = passType ? passTypeFromKey(passType) : resolvePassType(profile || {});
  if (!showFree && type.key === 'free') return null;
  const Icon = ICONS[type.key] || Sparkles;
  return (
    <span
      className={`inline-flex max-w-full shrink-0 items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide ${type.badgeClass} ${className}`}
      title={`${type.label} · ${type.tierLabel}${type.vip ? ' — VIP treatment, rank by score only' : ''}`}
      aria-label={`Pass type: ${type.label}, ${type.tierLabel}`}
    >
      <Icon className="h-3 w-3 shrink-0" aria-hidden="true" />
      <span className="truncate">{short ? type.shortLabel : type.label}</span>
      {type.key === 'maha_pack_vip' && <Sparkles className="h-3 w-3 shrink-0" aria-hidden="true" />}
    </span>
  );
}

export function PassTypeLegend({ compact = false }) {
  const items = Object.values(PASS_TYPES);
  return (
    <section aria-label="Pass type legend" className="rounded-2xl border border-[#E3EAF2] dark:border-[#252B3B] bg-white dark:bg-[#141822] px-4 py-3.5 shadow-[0_2px_10px_rgba(16,42,67,0.04)]">
      <p className="text-[12px] font-black uppercase tracking-wide text-[#102A43]">Pass Type Legend</p>
      <div className="mt-2 flex flex-wrap gap-1.5">
        {items.map((type) => <span key={type.key} className={`inline-flex items-center gap-1.5 rounded-full border px-1.5 py-1 ${type.legendClass}`}><PassTypeBadge passType={type.key} short={compact} /><span className="pr-1 text-[10px] font-extrabold">{type.tierLabel}</span></span>)}
      </div>
      <p className="mt-2 text-[12px] leading-relaxed text-[#5B6B7C]">
        VIP badges and highlighted rows are visual recognition only. Rank is decided strictly by score — no pass gives a rank boost.
      </p>
    </section>
  );
}
