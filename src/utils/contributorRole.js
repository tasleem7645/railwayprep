export const CONTRIBUTOR_ROLES = {
  community_moderator_candidate: {
    key: 'community_moderator_candidate',
    label: 'Community Moderator Candidate',
    shortLabel: 'Moderator Candidate',
    description: 'Admin-selected community helper who can pre-review shift questions and report duplicates.',
    badgeClass: 'bg-gradient-to-r from-[#581C87] via-[#7C3AED] to-[#C084FC] text-white border border-[#E9D5FF] shadow-[0_2px_12px_rgba(124,58,237,0.35)]',
    panelClass: 'border-[#A855F7] bg-gradient-to-br from-[#2E1065] via-[#581C87] to-[#7C3AED] text-white',
    accentClass: 'text-[#7C3AED]',
    trusted: true,
  },
  trusted_contributor: {
    key: 'trusted_contributor',
    label: 'Trusted Contributor',
    shortLabel: 'Trusted',
    description: 'Admin-trusted contributor who can pre-review pending shift questions and report duplicates.',
    badgeClass: 'bg-gradient-to-r from-[#0F766E] to-[#2DD4BF] text-white border border-[#99F6E4] shadow-[0_2px_12px_rgba(13,148,136,0.32)]',
    panelClass: 'border-[#2DD4BF] bg-gradient-to-br from-[#042F2E] via-[#115E59] to-[#0F766E] text-white',
    accentClass: 'text-[#0F766E]',
    trusted: true,
  },
  shift_hero: {
    key: 'shift_hero',
    label: 'Shift Hero',
    shortLabel: 'Shift Hero',
    description: 'Earned automatically with 25 approved exam-day shift questions.',
    badgeClass: 'bg-gradient-to-r from-[#7C4A03] via-[#B7791F] to-[#F6C453] text-[#2A1A00] border border-[#FFE08A] shadow-[0_2px_14px_rgba(217,164,65,0.5)]',
    panelClass: 'border-[#D9A441] bg-gradient-to-br from-[#2A1A00] via-[#6B4A08] to-[#B7791F] text-white',
    accentClass: 'text-[#B7791F]',
    trusted: false,
  },
  question_star: {
    key: 'question_star',
    label: 'Question Star',
    shortLabel: 'Question Star',
    description: 'Earned automatically with 10 approved exam-day shift questions.',
    badgeClass: 'bg-gradient-to-r from-[#1D4ED8] to-[#38BDF8] text-white border border-[#BAE6FD] shadow-[0_2px_12px_rgba(37,99,235,0.3)]',
    panelClass: 'border-[#38BDF8] bg-gradient-to-br from-[#172554] via-[#1E40AF] to-[#2563EB] text-white',
    accentClass: 'text-[#1D4ED8]',
    trusted: false,
  },
  contributor: {
    key: 'contributor',
    label: 'Contributor',
    shortLabel: 'Contributor',
    description: 'Earned automatically with the first approved exam-day shift question.',
    badgeClass: 'bg-gradient-to-r from-[#047857] to-[#34D399] text-white border border-[#A7F3D0] shadow-[0_2px_10px_rgba(16,185,129,0.28)]',
    panelClass: 'border-[#34D399] bg-gradient-to-br from-[#064E3B] via-[#065F46] to-[#059669] text-white',
    accentClass: 'text-[#047857]',
    trusted: false,
  },
  student: {
    key: 'student',
    label: 'Student',
    shortLabel: 'Student',
    description: 'Send an approved shift question to earn the Contributor role.',
    badgeClass: 'bg-[#EEF2F6] text-[#475569] border border-[#CBD5E1]',
    panelClass: 'border-[#CBD5E1] bg-gradient-to-br from-[#102A43] to-[#33506E] text-white',
    accentClass: 'text-[#64748B]',
    trusted: false,
  },
};

export const ROLE_LADDER = [
  { role: 'contributor', threshold: 1, label: 'Contributor', detail: '1 approved question' },
  { role: 'question_star', threshold: 10, label: 'Question Star', detail: '10 approved questions' },
  { role: 'shift_hero', threshold: 25, label: 'Shift Hero', detail: '25 approved questions' },
  { role: 'trusted_contributor', threshold: null, label: 'Trusted Contributor', detail: 'Admin granted • pre-review access' },
  { role: 'community_moderator_candidate', threshold: null, label: 'Community Moderator Candidate', detail: 'Admin granted • future moderator path' },
];

export function contributorRoleFromKey(key) {
  return CONTRIBUTOR_ROLES[String(key || '').trim().toLowerCase()] || CONTRIBUTOR_ROLES.student;
}

export function roleFromApprovedCount(count = 0) {
  const approved = Number(count) || 0;
  if (approved >= 25) return CONTRIBUTOR_ROLES.shift_hero;
  if (approved >= 10) return CONTRIBUTOR_ROLES.question_star;
  if (approved >= 1) return CONTRIBUTOR_ROLES.contributor;
  return CONTRIBUTOR_ROLES.student;
}
