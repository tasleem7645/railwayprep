// Pass type is visual identity only. It never changes score or rank:
// every leaderboard remains ordered strictly by performance.
export const PASS_TYPES = {
  maha_pack_vip: {
    key: 'maha_pack_vip', label: 'Maha Pack VIP', shortLabel: 'VIP', tierLabel: 'Golden Tier', totalDays: 365, vip: true, premium: true,
    badgeClass: 'bg-gradient-to-r from-[#7C4A03] via-[#B7791F] to-[#F6C453] text-[#2A1A00] border border-[#FFE08A] shadow-[0_2px_14px_rgba(217,164,65,0.55)]',
    rowClass: 'border-[#D9A441] bg-gradient-to-r from-[#FFF7D6] via-[#FFFBEB] to-white shadow-[0_8px_26px_rgba(217,164,65,0.28)]',
    avatarClass: 'bg-gradient-to-br from-[#8A5A00] via-[#D9A441] to-[#FFE08A] text-[#2A1A00] ring-2 ring-[#F6C453] shadow-[0_0_14px_rgba(217,164,65,0.55)]',
    legendClass: 'bg-[#FFFBEB] text-[#7C4A03] border-[#D9A441]',
    panelClass: 'border-[#D9A441] bg-gradient-to-br from-[#2A1A00] via-[#6B4A08] to-[#B7791F] text-white shadow-[0_10px_30px_rgba(217,164,65,0.35)]',
    accentClass: 'text-[#B7791F]', tintClass: 'bg-[#FFF3C4] text-[#7C4A03]',
  },
  pass_pro_annual: {
    key: 'pass_pro_annual', label: 'Pass Pro Annual', shortLabel: 'Pass Pro', tierLabel: 'Silver Tier', totalDays: 365, vip: true, premium: true,
    badgeClass: 'bg-gradient-to-r from-[#64748B] via-[#CBD5E1] to-[#F8FAFC] text-[#1E293B] border border-[#94A3B8] shadow-[0_2px_12px_rgba(100,116,139,0.35)]',
    rowClass: 'border-[#94A3B8] bg-gradient-to-r from-[#F1F5F9] via-white to-[#E2E8F0] shadow-[0_6px_22px_rgba(100,116,139,0.20)]',
    avatarClass: 'bg-gradient-to-br from-[#64748B] via-[#CBD5E1] to-white text-[#1E293B] ring-2 ring-[#94A3B8] shadow-[0_0_12px_rgba(148,163,184,0.45)]',
    legendClass: 'bg-[#F1F5F9] text-[#334155] border-[#94A3B8]',
    panelClass: 'border-[#94A3B8] bg-gradient-to-br from-[#334155] via-[#64748B] to-[#CBD5E1] text-white shadow-[0_10px_28px_rgba(100,116,139,0.32)]',
    accentClass: 'text-[#64748B]', tintClass: 'bg-[#E2E8F0] text-[#334155]',
  },
  points: {
    key: 'points', label: 'Points Pass', shortLabel: 'Points', tierLabel: 'Emerald Tier', totalDays: 7, vip: false, premium: true,
    badgeClass: 'bg-gradient-to-r from-[#047857] to-[#34D399] text-white border border-[#A7F3D0] shadow-[0_2px_10px_rgba(16,185,129,0.30)]',
    rowClass: 'border-[#34D399] bg-gradient-to-r from-[#ECFDF5] to-white shadow-[0_5px_18px_rgba(16,185,129,0.15)]',
    avatarClass: 'bg-gradient-to-br from-[#047857] to-[#6EE7B7] text-white ring-2 ring-[#34D399]',
    legendClass: 'bg-[#ECFDF5] text-[#065F46] border-[#6EE7B7]',
    panelClass: 'border-[#34D399] bg-gradient-to-br from-[#064E3B] to-[#059669] text-white',
    accentClass: 'text-[#047857]', tintClass: 'bg-[#D1FAE5] text-[#065F46]',
  },
  referral: {
    key: 'referral', label: 'Referral Pass', shortLabel: 'Referral', tierLabel: 'Blue Tier', totalDays: 90, vip: false, premium: true,
    badgeClass: 'bg-gradient-to-r from-[#1D4ED8] to-[#38BDF8] text-white border border-[#BAE6FD] shadow-[0_2px_10px_rgba(37,99,235,0.30)]',
    rowClass: 'border-[#60A5FA] bg-gradient-to-r from-[#EFF6FF] to-white shadow-[0_5px_18px_rgba(37,99,235,0.15)]',
    avatarClass: 'bg-gradient-to-br from-[#1D4ED8] to-[#7DD3FC] text-white ring-2 ring-[#38BDF8]',
    legendClass: 'bg-[#EFF6FF] text-[#1E40AF] border-[#93C5FD]',
    panelClass: 'border-[#38BDF8] bg-gradient-to-br from-[#172554] to-[#2563EB] text-white',
    accentClass: 'text-[#1D4ED8]', tintClass: 'bg-[#DBEAFE] text-[#1E40AF]',
  },
  coupon: {
    key: 'coupon', label: 'Coupon Pass', shortLabel: 'Coupon', tierLabel: 'Pink Tier', totalDays: 7, vip: false, premium: true,
    badgeClass: 'bg-gradient-to-r from-[#BE185D] to-[#F472B6] text-white border border-[#FBCFE8] shadow-[0_2px_10px_rgba(219,39,119,0.30)]',
    rowClass: 'border-[#F472B6] bg-gradient-to-r from-[#FDF2F8] to-white shadow-[0_5px_18px_rgba(219,39,119,0.15)]',
    avatarClass: 'bg-gradient-to-br from-[#BE185D] to-[#F9A8D4] text-white ring-2 ring-[#F472B6]',
    legendClass: 'bg-[#FDF2F8] text-[#9D174D] border-[#F9A8D4]',
    panelClass: 'border-[#F472B6] bg-gradient-to-br from-[#500724] to-[#DB2777] text-white',
    accentClass: 'text-[#BE185D]', tintClass: 'bg-[#FCE7F3] text-[#9D174D]',
  },
  admin_grant: {
    key: 'admin_grant', label: 'Admin Granted', shortLabel: 'Admin Granted', tierLabel: 'Purple Tier', totalDays: 365, vip: true, premium: true,
    badgeClass: 'bg-gradient-to-r from-[#581C87] via-[#7C3AED] to-[#C084FC] text-white border border-[#E9D5FF] shadow-[0_2px_12px_rgba(124,58,237,0.38)]',
    rowClass: 'border-[#A855F7] bg-gradient-to-r from-[#FAF5FF] to-white shadow-[0_6px_20px_rgba(124,58,237,0.18)]',
    avatarClass: 'bg-gradient-to-br from-[#581C87] to-[#C084FC] text-white ring-2 ring-[#A855F7] shadow-[0_0_12px_rgba(168,85,247,0.42)]',
    legendClass: 'bg-[#FAF5FF] text-[#581C87] border-[#D8B4FE]',
    panelClass: 'border-[#A855F7] bg-gradient-to-br from-[#2E1065] to-[#7C3AED] text-white',
    accentClass: 'text-[#7C3AED]', tintClass: 'bg-[#F3E8FF] text-[#581C87]',
  },
  free: {
    key: 'free', label: 'Free', shortLabel: 'Free', tierLabel: 'Grey Tier', totalDays: 0, vip: false, premium: false,
    badgeClass: 'bg-gradient-to-r from-[#E5E7EB] to-[#F9FAFB] text-[#374151] border border-[#9CA3AF]',
    rowClass: 'border-[#D1D5DB] bg-gradient-to-r from-[#F9FAFB] to-white',
    avatarClass: 'bg-gradient-to-br from-[#9CA3AF] to-[#E5E7EB] text-[#1F2937] ring-1 ring-[#9CA3AF]',
    legendClass: 'bg-[#F9FAFB] text-[#374151] border-[#D1D5DB]',
    panelClass: 'border-[#9CA3AF] bg-gradient-to-br from-[#374151] to-[#6B7280] text-white',
    accentClass: 'text-[#4B5563]', tintClass: 'bg-[#E5E7EB] text-[#374151]',
  },
};

const clean = (v) => String(v || '').trim().toLowerCase();

export function resolvePassType(input = {}) {
  if (!input) return PASS_TYPES.free;
  const direct = clean(input.pass_type || input.passType);
  if (direct === 'cbat_express_15d') return PASS_TYPES.pass_pro_annual;
  if (PASS_TYPES[direct]) return PASS_TYPES[direct];

  const expiry = input.pass_pro_expires_at || input.paid_until;
  if (expiry && new Date(expiry).getTime() <= Date.now()) return PASS_TYPES.free;

  const plan = clean(input.plan_key || input.latest_plan_key || input.pass_plan_key);
  if (plan === 'cbat_express_15d') return PASS_TYPES.pass_pro_annual;
  if (PASS_TYPES[plan]) return PASS_TYPES[plan];

  const source = clean(input.pass_source);
  const profilePlan = clean(input.pass_pro_plan);
  const combined = `${source} ${profilePlan}`;
  if (combined.includes('maha')) return PASS_TYPES.maha_pack_vip;
  if (combined.includes('cbat') || combined.includes('express')) return PASS_TYPES.pass_pro_annual; // legacy CBAT users now Pass Pro
  if (combined.includes('admin')) return PASS_TYPES.admin_grant;
  if (combined.includes('coupon')) return PASS_TYPES.coupon;
  if (combined.includes('point')) return PASS_TYPES.points;
  if (combined.includes('referral')) return PASS_TYPES.referral;
  if (combined.includes('paid') || combined.includes('annual')) return PASS_TYPES.pass_pro_annual;
  if (input.is_pass_pro) return PASS_TYPES.pass_pro_annual;
  return PASS_TYPES.free;
}

export function passTypeFromKey(key) {
  const k = clean(key);
  if (k === 'cbat_express_15d' || k === 'cbat' || k === 'express') return PASS_TYPES.pass_pro_annual;
  return PASS_TYPES[k] || PASS_TYPES.free;
}

/**
 * Single source of truth for Ad-Free privilege:
 *  - Only active paid users (`paid_until` in future, or legacy `pass_pro_plan === 'paid'`
 *    with active Pass Pro and no epoch revoke) OR users explicitly granted `paid_until`
 *    by Admin get Ad-Free experience.
 *  - `admin_grant` (default), `points`, `coupon`, `referral_trial` unlock tests/notes
 *    while STILL seeing ads unless Admin explicitly enables Ad-Free.
 */
export function isAdFreeUser(profile, hasPassPro = null) {
  if (!profile) return false;
  const activePro = hasPassPro !== null
    ? Boolean(hasPassPro)
    : Boolean(profile.is_pass_pro && (!profile.pass_pro_expires_at || new Date(profile.pass_pro_expires_at).getTime() > Date.now()));
  if (!activePro) return false;
  if (profile.paid_until) {
    return new Date(profile.paid_until).getTime() > Date.now();
  }
  const plan = clean(profile.pass_pro_plan);
  return plan === 'paid' || plan === 'maha_pack_vip';
}
