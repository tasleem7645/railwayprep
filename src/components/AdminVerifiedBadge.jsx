import React from 'react';

// OTP verification state for admin user cards. The backend sends
// email_verified (auth.users.email_confirmed_at is not null — Google
// sign-ins are confirmed too). Until that migration is applied the field
// is absent and no badge is shown, so nothing breaks on the old backend.
export function emailVerifiedOf(row) {
  if (!row) return null;
  if (typeof row.email_verified === 'boolean') return row.email_verified;
  if ('email_confirmed_at' in row) return Boolean(row.email_confirmed_at);
  return null;
}

export default function AdminVerifiedBadge({ row, className = '' }) {
  const verified = emailVerifiedOf(row);
  if (verified === null) return null;
  return verified ? (
    <span
      className={`rounded-full bg-[#DCFCE7] dark:bg-[#0F2419] text-[#15803D] dark:text-[#4ADE80] px-2 py-0.5 text-[10px] font-bold ${className}`}
      title="Email OTP verified"
    >
      Verified ✓
    </span>
  ) : (
    <span
      className={`rounded-full bg-[#FEF3C7] dark:bg-[#2B2110] text-[#B45309] dark:text-[#FBBF24] border border-[#FDE68A] dark:border-[#92400E]/50 px-2 py-0.5 text-[10px] font-bold ${className}`}
      title="Signed up but has not verified the email OTP yet — not a confirmed user"
    >
      ⏳ Pending OTP
    </span>
  );
}
