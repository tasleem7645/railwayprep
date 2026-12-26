import React from 'react';
import {
  Award,
  BookOpenCheck,
  Briefcase,
  Building2,
  CarFront,
  Compass,
  FileBadge2,
  GraduationCap,
  HardHat,
  Keyboard,
  Languages,
  Landmark,
  Shield,
  ShieldAlert,
  ShieldCheck,
  TrainFront,
  Users,
  Wrench,
} from 'lucide-react';

/**
 * Shared Oliveboard-style circular emblem mapping for Railway (RRB) & SSC tracks.
 * Calm tinted halos + crisp monochrome Lucide vector marks keep both the Homepage
 * Exam Explorer and /mock-tests catalog visually airy and 100% consistent.
 */
const EMBLEM_META = {
  // Railway (RRB) — crisp sky/royal-blue halo
  alp: { Icon: TrainFront, halo: 'bg-[#EFF6FF] dark:bg-[#2563EB]/15', ink: 'text-[#2563EB] dark:text-[#60A5FA]', board: 'railway' },
  'ntpc-grad': { Icon: GraduationCap, halo: 'bg-[#EFF6FF] dark:bg-[#2563EB]/15', ink: 'text-[#1D4ED8] dark:text-[#60A5FA]', board: 'railway' },
  'ntpc-ug': { Icon: BookOpenCheck, halo: 'bg-[#EFF6FF] dark:bg-[#2563EB]/15', ink: 'text-[#2563EB] dark:text-[#60A5FA]', board: 'railway' },
  groupd: { Icon: Users, halo: 'bg-[#ECFEFF] dark:bg-cyan-500/15', ink: 'text-[#0E7490] dark:text-cyan-300', board: 'railway' },
  tech3: { Icon: Wrench, halo: 'bg-[#EFF6FF] dark:bg-[#2563EB]/15', ink: 'text-[#1D4ED8] dark:text-[#60A5FA]', board: 'railway' },
  technician: { Icon: Wrench, halo: 'bg-[#EFF6FF] dark:bg-[#2563EB]/15', ink: 'text-[#1D4ED8] dark:text-[#60A5FA]', board: 'railway' },
  je: { Icon: HardHat, halo: 'bg-[#EFF6FF] dark:bg-[#2563EB]/15', ink: 'text-[#0369A1] dark:text-sky-300', board: 'railway' },
  rpf: { Icon: ShieldCheck, halo: 'bg-[#ECFDF5] dark:bg-[#10B981]/15', ink: 'text-[#047857] dark:text-[#34D399]', board: 'railway' },

  // SSC — calm slate/indigo halo so boards remain effortlessly distinguishable
  'ssc-gd': { Icon: Shield, halo: 'bg-[#EEF2FF] dark:bg-indigo-500/15', ink: 'text-[#3730A3] dark:text-indigo-300', board: 'ssc' },
  'ssc-mts': { Icon: Briefcase, halo: 'bg-[#F1F5F9] dark:bg-[#27272A]', ink: 'text-[#334155] dark:text-[#D4D4D8]', board: 'ssc' },
  'ssc-cgl': { Icon: Landmark, halo: 'bg-[#EEF2FF] dark:bg-indigo-500/15', ink: 'text-[#3730A3] dark:text-indigo-300', board: 'ssc' },
  'ssc-chsl': { Icon: FileBadge2, halo: 'bg-[#F1F5F9] dark:bg-[#27272A]', ink: 'text-[#1E40AF] dark:text-blue-300', board: 'ssc' },
  'ssc-dp-constable': { Icon: ShieldAlert, halo: 'bg-[#F1F5F9] dark:bg-[#27272A]', ink: 'text-[#334155] dark:text-[#D4D4D8]', board: 'ssc' },
  'ssc-selection-post': { Icon: Compass, halo: 'bg-[#EEF2FF] dark:bg-indigo-500/15', ink: 'text-[#3730A3] dark:text-indigo-300', board: 'ssc' },
  'ssc-stenographer': { Icon: Keyboard, halo: 'bg-[#F1F5F9] dark:bg-[#27272A]', ink: 'text-[#334155] dark:text-[#D4D4D8]', board: 'ssc' },
  'ssc-je': { Icon: HardHat, halo: 'bg-[#EEF2FF] dark:bg-indigo-500/15', ink: 'text-[#1E40AF] dark:text-blue-300', board: 'ssc' },
  'ssc-si-dp-capf': { Icon: Award, halo: 'bg-[#EEF2FF] dark:bg-indigo-500/15', ink: 'text-[#3730A3] dark:text-indigo-300', board: 'ssc' },
  'ssc-jht': { Icon: Languages, halo: 'bg-[#F1F5F9] dark:bg-[#27272A]', ink: 'text-[#334155] dark:text-[#D4D4D8]', board: 'ssc' },
  'ssc-dp-head-constable': { Icon: Building2, halo: 'bg-[#F1F5F9] dark:bg-[#27272A]', ink: 'text-[#1E40AF] dark:text-blue-300', board: 'ssc' },
  'ssc-dp-driver': { Icon: CarFront, halo: 'bg-[#F1F5F9] dark:bg-[#27272A]', ink: 'text-[#334155] dark:text-[#D4D4D8]', board: 'ssc' },
};

const DEFAULT_META = {
  Icon: TrainFront,
  halo: 'bg-[#EFF6FF] dark:bg-[#2563EB]/15',
  ink: 'text-[#2563EB] dark:text-[#60A5FA]',
  board: 'railway',
};

const SIZE_MAP = {
  sm: { ring: 'w-10 h-10', icon: 'w-[18px] h-[18px]' },
  md: { ring: 'w-12 h-12', icon: 'w-5 h-5' },
  lg: { ring: 'w-14 h-14 sm:w-[60px] sm:h-[60px]', icon: 'w-6 h-6 sm:w-[26px] sm:h-[26px]' },
};

export function getExamEmblemMeta(examKey) {
  return EMBLEM_META[examKey] || DEFAULT_META;
}

export default function ExamEmblem({ examKey, size = 'md', active = false, className = '' }) {
  const { Icon, halo, ink } = getExamEmblemMeta(examKey);
  const sz = SIZE_MAP[size] || SIZE_MAP.md;

  return (
    <span
      className={`${sz.ring} rounded-full inline-flex items-center justify-center shrink-0 transition-transform duration-200 ${halo} ${
        active ? 'ring-2 ring-[#2563EB] ring-offset-2 ring-offset-white dark:ring-offset-[#18181B]' : 'border border-black/[0.04] dark:border-white/[0.06]'
      } ${className}`}
      aria-hidden="true"
    >
      <Icon className={`${sz.icon} ${ink}`} strokeWidth={1.9} />
    </span>
  );
}
