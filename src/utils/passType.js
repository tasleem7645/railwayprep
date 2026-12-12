// Pass type is visual identity only. It never changes score or rank:
// every leaderboard remains ordered strictly by performance.
export const PASS_TYPES = {
  maha_pack_vip: {
    key: 'maha_pack_vip', label: 'Maha Pack VIP', shortLabel: 'VIP', totalDays: 365, vip: true, premium: true,
    badgeClass: 'bg-[#4C1D95] text-white border border-[#F59E0B] shadow-[0_2px_10px_rgba(180,83,9,0.35)]',
    rowClass: 'border-[#B45309] bg-[#FFFBEB] shadow-[0_6px_22px_rgba(180,83,9,0.18)]',
    avatarClass: 'bg-[#4C1D95] text-white ring-2 ring-[#F59E0B]',
    legendClass: 'bg-[#FFFBEB] text-[#92400E] border-[#F59E0B]',
  },
  pass_pro_annual: {
    key: 'pass_pro_annual', label: 'Pass Pro Annual', shortLabel: 'Pass Pro', totalDays: 365, vip: true, premium: true,
    badgeClass: 'bg-[#C24E0A] text-white border border-[#FDBA74] shadow-[0_2px_10px_rgba(194,78,10,0.28)]',
    rowClass: 'border-[#E8A87C] bg-[#FFF7ED] shadow-[0_5px_18px_rgba(194,78,10,0.13)]',
    avatarClass: 'bg-[#C24E0A] text-white ring-2 ring-[#FDBA74]',
    legendClass: 'bg-[#FFF7ED] text-[#9A3412] border-[#FDBA74]',
  },
  cbat_express_15d: {
    key: 'cbat_express_15d', label: 'CBAT Express', shortLabel: 'CBAT Express', totalDays: 15, vip: true, premium: true,
    badgeClass: 'bg-[#0284C7] text-white border border-[#7DD3FC] shadow-[0_2px_10px_rgba(2,132,199,0.25)]',
    rowClass: 'border-[#7DD3FC] bg-[#F0F9FF] shadow-[0_5px_18px_rgba(2,132,199,0.12)]',
    avatarClass: 'bg-[#0284C7] text-white ring-2 ring-[#7DD3FC]',
    legendClass: 'bg-[#F0F9FF] text-[#075985] border-[#7DD3FC]',
  },
  points: {
    key: 'points', label: 'Points Pass', shortLabel: 'Points', totalDays: 7, vip: false, premium: true,
    badgeClass: 'bg-[#E7F8EE] text-[#14532D] border border-[#86EFAC]',
    rowClass: 'border-[#BBF7D0] bg-[#F0FDF4]',
    avatarClass: 'bg-[#DCFCE7] text-[#14532D] ring-1 ring-[#86EFAC]',
    legendClass: 'bg-[#F0FDF4] text-[#14532D] border-[#86EFAC]',
  },
  referral: {
    key: 'referral', label: 'Referral Pass', shortLabel: 'Referral', totalDays: 90, vip: false, premium: true,
    badgeClass: 'bg-[#CCFBF1] text-[#115E59] border border-[#5EEAD4]',
    rowClass: 'border-[#99F6E4] bg-[#F0FDFA]',
    avatarClass: 'bg-[#CCFBF1] text-[#115E59] ring-1 ring-[#5EEAD4]',
    legendClass: 'bg-[#F0FDFA] text-[#115E59] border-[#5EEAD4]',
  },
  coupon: {
    key: 'coupon', label: 'Coupon Pass', shortLabel: 'Coupon', totalDays: 7, vip: false, premium: true,
    badgeClass: 'bg-[#FCE7F3] text-[#9D174D] border border-[#F9A8D4]',
    rowClass: 'border-[#FBCFE8] bg-[#FDF2F8]',
    avatarClass: 'bg-[#FCE7F3] text-[#9D174D] ring-1 ring-[#F9A8D4]',
    legendClass: 'bg-[#FDF2F8] text-[#9D174D] border-[#F9A8D4]',
  },
  admin_grant: {
    key: 'admin_grant', label: 'Admin Granted', shortLabel: 'Admin Granted', totalDays: 365, vip: true, premium: true,
    badgeClass: 'bg-[#102A43] text-white border border-[#93C5FD] shadow-[0_2px_10px_rgba(16,42,67,0.25)]',
    rowClass: 'border-[#93C5FD] bg-[#EFF6FF] shadow-[0_5px_18px_rgba(16,42,67,0.12)]',
    avatarClass: 'bg-[#102A43] text-white ring-2 ring-[#93C5FD]',
    legendClass: 'bg-[#EFF6FF] text-[#102A43] border-[#93C5FD]',
  },
  free: {
    key: 'free', label: 'Free', shortLabel: 'Free', totalDays: 0, vip: false, premium: false,
    badgeClass: 'bg-[#EEF2F6] text-[#52606D] border border-[#D9E2EC]',
    rowClass: 'border-[#E3EAF2] bg-white',
    avatarClass: 'bg-[#EAF2FB] text-[#102A43]',
    legendClass: 'bg-[#F8FAFC] text-[#52606D] border-[#D9E2EC]',
  },
};

const clean = (v) => String(v || '').trim().toLowerCase();

export function resolvePassType(input = {}) {
  if (!input) return PASS_TYPES.free;
  const direct = clean(input.pass_type || input.passType);
  if (PASS_TYPES[direct]) return PASS_TYPES[direct];

  const expiry = input.pass_pro_expires_at || input.paid_until;
  if (expiry && new Date(expiry).getTime() <= Date.now()) return PASS_TYPES.free;

  const plan = clean(input.plan_key || input.latest_plan_key || input.pass_plan_key);
  if (PASS_TYPES[plan]) return PASS_TYPES[plan];

  const source = clean(input.pass_source);
  const profilePlan = clean(input.pass_pro_plan);
  const combined = `${source} ${profilePlan}`;
  if (combined.includes('maha')) return PASS_TYPES.maha_pack_vip;
  if (combined.includes('cbat') || combined.includes('express')) return PASS_TYPES.cbat_express_15d;
  if (combined.includes('admin')) return PASS_TYPES.admin_grant;
  if (combined.includes('coupon')) return PASS_TYPES.coupon;
  if (combined.includes('point')) return PASS_TYPES.points;
  if (combined.includes('referral')) return PASS_TYPES.referral;
  if (combined.includes('paid') || combined.includes('annual')) return PASS_TYPES.pass_pro_annual;
  if (input.is_pass_pro) return PASS_TYPES.pass_pro_annual;
  return PASS_TYPES.free;
}

export function passTypeFromKey(key) {
  return PASS_TYPES[clean(key)] || PASS_TYPES.free;
}
