import React from 'react';
import { ArrowRight, Gift, Sparkles } from 'lucide-react';

/**
 * High-converting welcome banner shown when a student lands via ?ref=CODE.
 * Matches Paper Light + Cool Midnight Dark Mode and highlights ₹40 Welcome Bonus +
 * 1 Year + 6 Months FREE Pass Pro (₹350 -> ₹99 base -> pay ₹49 after ₹40 wallet + ₹10 gift).
 */
export default function ReferralWelcomeBanner({ refCode, onClaimSignup }) {
  if (!refCode) return null;

  return (
    <div
      role="region"
      aria-label="Friend Invite Bonus"
      className="print:hidden bg-[#ECFDF5] dark:bg-[#0F2419] border-b border-[#86EFAC] dark:border-[#1E4631] px-4 py-2.5"
    >
      <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-2.5 text-xs">
        <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2 text-center sm:text-left">
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-[#16A34A] text-white font-mono font-black text-[10.5px]">
            <Gift className="w-3 h-3" aria-hidden="true" />
            INVITE: {refCode}
          </span>
          <span className="font-bold text-[#111827] dark:text-[#F8FAFC]">
            Friend Invite Applied! Claim{' '}
            <span className="text-[#15803D] dark:text-[#4ADE80] font-black">₹40 Signup Bonus</span>
            {' '}+{' '}
            <span className="inline-flex items-center gap-1 font-extrabold text-[#C24E0A] dark:text-[#FF9E5E]">
              <Sparkles className="w-3 h-3" aria-hidden="true" />
              1 Yr + 6M Free Pass Pro — Pay ₹49 (₹99 base, was ₹350)
            </span>
          </span>
        </div>

        <button
          type="button"
          onClick={() =>
            onClaimSignup?.(
              `Invite code ${refCode} applied — create your free account to claim your ₹40 Study Wallet bonus.`
            )
          }
          className="px-3.5 py-1.5 rounded-lg bg-[#EA580C] hover:bg-[#C24E0A] text-white rp-keep-white font-black text-xs inline-flex items-center gap-1.5 shrink-0 cursor-pointer transition-colors"
        >
          <span>Claim ₹40 Bonus &amp; Signup</span>
          <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}
