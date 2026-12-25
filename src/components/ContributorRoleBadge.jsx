import React, { useEffect, useState } from 'react';
import { Award, BadgeCheck, ShieldCheck, Sparkles, Star, UserRound } from 'lucide-react';
import { CONTRIBUTOR_ROLES, contributorRoleFromKey } from '../utils/contributorRole';

const ICONS = {
  community_moderator_candidate: ShieldCheck,
  trusted_contributor: BadgeCheck,
  shift_hero: Award,
  question_star: Star,
  contributor: Sparkles,
  student: UserRound,
};

export default function ContributorRoleBadge({
  role = null,
  badge = null,
  short = false,
  showStudent = false,
  className = '',
}) {
  const type = contributorRoleFromKey(role);
  if (!showStudent && type.key === 'student') return null;
  const Icon = ICONS[type.key] || Award;
  const label = short ? type.shortLabel : type.label;
  return (
    <span
      className={`inline-flex max-w-full shrink-0 items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide ${type.badgeClass} ${className}`}
      title={`${type.label}${badge && badge !== type.label ? ` • ${badge}` : ''} — ${type.description}`}
      aria-label={`Community role: ${type.label}${badge ? `, badge ${badge}` : ''}`}
    >
      <Icon className="h-3 w-3 shrink-0" aria-hidden="true" />
      <span className="truncate">{label}</span>
    </span>
  );
}

export function ContributorRoleLegend({ compact = false }) {
  const roles = Object.values(CONTRIBUTOR_ROLES).filter((role) => role.key !== 'student');
  return (
    <section aria-label="Contributor role legend" className="rounded-2xl border border-[#E3EAF2] dark:border-[#252B3B] bg-white dark:bg-[#141822] px-4 py-3.5 shadow-[0_2px_10px_rgba(16,42,67,0.04)]">
      <p className="text-[12px] font-black uppercase tracking-wide text-[#102A43]">Contributor Roles & Badges</p>
      <div className="mt-2 flex flex-wrap gap-1.5">
        {roles.map((role) => (
          <ContributorRoleBadge key={role.key} role={role.key} short={compact} />
        ))}
      </div>
      <p className="mt-2 text-[12px] leading-relaxed text-[#5B6B7C]">
        Roles are persistent recognition for helping students. They never change score or rank.
        Trusted roles can pre-review questions, but final approval and rewards remain with admin.
      </p>
    </section>
  );
}

const panelCache = new Map();

export function useMyContributorPanel(userId) {
  const [panel, setPanel] = useState(() => (userId ? panelCache.get(userId) || null : null));

  useEffect(() => {
    if (!userId) {
      setPanel(null);
      return undefined;
    }
    if (panelCache.has(userId)) {
      setPanel(panelCache.get(userId));
      return undefined;
    }
    let cancelled = false;
    import('../lib/supabaseClient')
      .then(({ supabase }) => supabase.rpc('get_my_contributor_panel'))
      .then(({ data, error }) => {
        if (cancelled || error || !data) return;
        panelCache.set(userId, data);
        setPanel(data);
      })
      .catch(() => {});
    return () => { cancelled = true; };
  }, [userId]);

  return panel;
}
