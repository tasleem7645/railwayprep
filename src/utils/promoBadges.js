/**
 * Shared semantic badge classifier & styling for RailwayPrep PRO.
 * Maps promotional tags (🔥 HOT, ⚡ TRENDING, ✨ NEW, 🎁 PRIZES, 🎯 FREE)
 * consistently across Paper Light, Cool Midnight Dark Mode, and Charcoal SidePanel surfaces.
 */

export function getBadgeTone(badge = '') {
  const b = String(badge || '').toUpperCase();
  if (!b) return 'neutral';
  if (b.includes('HOT') || b.includes('LIVE') || b.includes('🔥')) return 'hot';
  if (b.includes('TREND') || b.includes('⚡')) return 'trending';
  if (b.includes('NEW') || b.includes('✨')) return 'new';
  if (b.includes('PRIZE') || b.includes('₹') || b.includes('GIFT') || b.includes('🎁')) return 'prize';
  if (b.includes('FREE') || b.includes('🎯')) return 'free';
  return 'neutral';
}

export function getDarkRailBadgeClass(badge = '') {
  switch (getBadgeTone(badge)) {
    case 'hot':
      return 'bg-[#DC2626] text-white rp-keep-white';
    case 'trending':
      return 'bg-[#0284C7]/25 text-[#7DD3FC] border border-[#38BDF8]/30';
    case 'new':
      return 'bg-[#EA580C]/25 text-[#FDBA74] border border-[#FB923C]/30';
    case 'prize':
      return 'bg-[#16A34A]/25 text-[#4ADE80] border border-[#4ADE80]/30';
    case 'free':
      return 'bg-[#16A34A]/20 text-[#4ADE80]';
    default:
      return 'bg-[#2B3140] text-slate-300';
  }
}

export function getLightCardBadgeClass(badge = '') {
  switch (getBadgeTone(badge)) {
    case 'hot':
      return 'bg-red-50 text-red-700 border border-red-200 dark:bg-red-950/50 dark:text-red-300 dark:border-red-800/60';
    case 'trending':
      return 'bg-sky-50 text-[#0284C7] border border-sky-200 dark:bg-sky-950/50 dark:text-[#38BDF8] dark:border-sky-800/60';
    case 'new':
      return 'bg-orange-50 text-[#C24E0A] border border-orange-200 dark:bg-orange-950/50 dark:text-[#FB923C] dark:border-orange-800/60';
    case 'prize':
      return 'bg-emerald-50 text-[#15803D] border border-emerald-200 dark:bg-emerald-950/50 dark:text-[#4ADE80] dark:border-emerald-800/60';
    case 'free':
      return 'bg-[#DCFCE7] text-[#15803D] border border-[#86EFAC] dark:bg-emerald-950/60 dark:text-[#4ADE80] dark:border-emerald-700/60';
    default:
      return 'bg-slate-100 text-slate-700 border border-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:border-slate-700';
  }
}
