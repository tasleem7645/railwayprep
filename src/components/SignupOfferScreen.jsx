import React, { useEffect } from 'react';
import { PartyPopper } from 'lucide-react';

// Bottom-sheet congratulations step shown once, right after a first-time
// signup (email OTP verify / Google). Option 3 Bottom Sheet design chosen
// by the owner (23 Dec): opaque sheet over a dimmed page, receipt-style
// price breakdown. No countdown — urgency copy stays honest
// ("Limited-Time" badge only).
export default function SignupOfferScreen({ onClaim, onLater }) {
  // Back button = skip (Later), never trap the student on this sheet.
  useEffect(() => {
    const onPop = () => onLater?.();
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
  }, [onLater]);

  return (
    <div
      className="fixed inset-0 flex items-end justify-center"
      style={{ zIndex: 200, backgroundColor: 'rgba(16, 42, 67, 0.55)' }}
      role="dialog"
      aria-modal="true"
      aria-label="Congratulations, your welcome offer is unlocked"
      onClick={onLater}
    >
      <style>{`@keyframes rp-sheet-up{from{transform:translateY(100%)}to{transform:translateY(0)}}`}</style>
      <div
        className="max-h-[94dvh] w-full max-w-md overflow-y-auto rounded-t-[28px] bg-white px-6 pb-8 pt-3 shadow-2xl dark:bg-[#141822]"
        style={{ animation: 'rp-sheet-up 0.35s ease-out' }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mx-auto h-1.5 w-12 rounded-full bg-[#E7D8CF] dark:bg-[#334155]" />

        <div className="mt-5 flex flex-col items-center text-center">
          <span className="flex h-20 w-20 items-center justify-center rounded-full bg-[#FFEDD5] dark:bg-[#431407]">
            <PartyPopper className="h-9 w-9 text-[#EA580C] dark:text-[#FF8A3D]" />
          </span>
          <h1 className="mt-4 text-[32px] font-black leading-tight tracking-tight text-[#102A43] dark:text-[#F8FAFC]">
            Congratulations!
          </h1>
          <p className="mt-1.5 text-[16px] font-medium text-[#5B4A42] dark:text-[#94A3B8]">
            You unlocked a ₹40 Study Wallet
          </p>
          <span className="mt-4 inline-flex rounded-full bg-[#FFEDD5] px-4 py-1.5 text-[13px] font-bold text-[#9A3412] dark:bg-[#431407] dark:text-[#FDBA74]">
            Limited-Time Welcome Offer
          </span>
        </div>

        <div className="mt-6 rounded-2xl border border-[#E5D5CE] bg-[#F1F0FA] p-5 dark:border-[#252B3B] dark:bg-[#1B2030]">
          <div className="space-y-3.5 text-[16px]">
            <div className="flex items-center justify-between">
              <span className="font-medium text-[#102A43] dark:text-[#F8FAFC]">Pass Pro (18 months)</span>
              <span className="font-semibold tabular-nums text-[#102A43] dark:text-[#F8FAFC]">₹99</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="font-medium text-[#5B4A42] dark:text-[#CBD5E1]">Study Wallet</span>
              <span className="font-semibold tabular-nums text-[#059669] dark:text-[#34D399]">−₹40</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="font-medium text-[#5B4A42] dark:text-[#CBD5E1]">Welcome Gift</span>
              <span className="font-semibold tabular-nums text-[#059669] dark:text-[#34D399]">−₹10</span>
            </div>
          </div>
          <div className="mt-4 flex items-center justify-between border-t border-dashed border-[#D8C4B8] pt-4 dark:border-[#334155]">
            <span className="text-[18px] font-black text-[#102A43] dark:text-[#F8FAFC]">You pay</span>
            <span className="text-[28px] font-black tabular-nums text-[#102A43] dark:text-[#F8FAFC]">₹49</span>
          </div>
        </div>

        <button
          type="button"
          onClick={onClaim}
          className="mt-6 w-full cursor-pointer rounded-2xl bg-[#EA580C] py-4 text-[17px] font-black text-white shadow-sm transition-colors hover:bg-[#C24E0A]"
        >
          Claim Pass Pro — ₹49
        </button>
        <button
          type="button"
          onClick={onLater}
          className="mt-2 w-full cursor-pointer rounded-2xl py-3 text-[16px] font-bold text-[#5B4A42] transition-colors hover:text-[#102A43] dark:text-[#CBD5E1] dark:hover:text-white"
        >
          I will do it later
        </button>
        <p className="mt-1 text-center text-[14px] font-medium leading-relaxed text-[#7A6A62] dark:text-[#94A3B8]">
          One payment · No auto-debit · Offer saved on your dashboard
        </p>
      </div>
    </div>
  );
}
