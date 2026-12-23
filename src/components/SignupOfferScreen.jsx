import React, { useEffect } from 'react';
import { Check, CheckCircle2, ShieldCheck, Tag, Wallet } from 'lucide-react';

// Full-screen congratulations step shown once, right after a first-time
// signup (email OTP verify / Google). Option 1 Light Premium design with
// the Option 3 receipt breakdown. No countdown — the offer is a standing
// welcome offer, urgency copy stays honest ("Limited-Time" badge only).
export default function SignupOfferScreen({ onClaim, onLater }) {
  // Back button = skip (Later), never trap the student on this screen.
  useEffect(() => {
    const onPop = () => onLater?.();
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
  }, [onLater]);

  return (
    <div
      className="fixed inset-0 overflow-y-auto"
      style={{ zIndex: 200, backgroundColor: '#F5F8FC' }}
      role="dialog"
      aria-modal="true"
      aria-label="Congratulations, your welcome offer is unlocked"
    >
      <div className="mx-auto flex min-h-full w-full max-w-md flex-col px-5 py-10">
        <div className="flex flex-col items-center text-center">
          <span className="flex h-20 w-20 items-center justify-center rounded-full bg-[#D1FAE5] dark:bg-[#064E3B]">
            <span className="flex h-14 w-14 items-center justify-center rounded-full bg-[#059669] text-white">
              <Check className="h-8 w-8" strokeWidth={3} />
            </span>
          </span>
          <h1 className="mt-5 text-3xl font-black tracking-tight text-[#102A43] dark:text-[#F8FAFC]">
            Congratulations!
          </h1>
          <p className="mt-1.5 text-[15px] font-medium text-[#5B6570] dark:text-[#94A3B8]">
            Your free account is ready
          </p>
        </div>

        <div className="mt-7 flex items-center gap-3.5 rounded-2xl border border-[#DFE3E8] bg-white p-4 shadow-sm dark:border-[#252B3B] dark:bg-[#141822]">
          <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-[#FFEDD5] dark:bg-[#431407]">
            <Wallet className="h-6 w-6 text-[#C24E0A] dark:text-[#FF8A3D]" />
          </span>
          <div className="min-w-0 flex-1">
            <div className="text-[15px] font-extrabold text-[#102A43] dark:text-[#F8FAFC]">
              ₹40 Study Wallet Unlocked
            </div>
            <div className="text-[13px] font-medium text-[#5B6570] dark:text-[#94A3B8]">
              Ready to use on your first pass
            </div>
          </div>
          <div className="text-xl font-black text-[#059669] dark:text-[#34D399]">₹40</div>
        </div>

        <div className="mt-4 rounded-2xl border border-[#DFE3E8] bg-white p-5 shadow-sm dark:border-[#252B3B] dark:bg-[#141822]">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#FFEDD5] px-3 py-1.5 text-[12px] font-extrabold text-[#9A3412] dark:bg-[#431407] dark:text-[#FDBA74]">
            <Tag className="h-3.5 w-3.5" />
            Limited-Time Welcome Offer
          </span>
          <h2 className="mt-3.5 text-xl font-black text-[#102A43] dark:text-[#F8FAFC]">
            Pass Pro — 18 Months
          </h2>
          <div className="mt-1 flex items-baseline gap-2.5">
            <span className="text-4xl font-black text-[#102A43] dark:text-[#F8FAFC]">₹49</span>
            <span className="text-lg font-bold text-[#5B6570] line-through dark:text-[#94A3B8]">₹99</span>
          </div>

          <div className="mt-4 space-y-2.5 border-t border-[#EDF1F5] pt-4 text-[14px] font-semibold text-[#243444] dark:border-[#252B3B] dark:text-[#E2E8F0]">
            <div className="flex items-center justify-between">
              <span>Pass Pro price</span>
              <span className="tabular-nums">₹99</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-2">
                <CheckCircle2 className="h-4.5 w-4.5 text-[#059669] dark:text-[#34D399]" />
                ₹40 Study Wallet applied
              </span>
              <span className="tabular-nums text-[#059669] dark:text-[#34D399]">− ₹40</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-2">
                <CheckCircle2 className="h-4.5 w-4.5 text-[#059669] dark:text-[#34D399]" />
                ₹10 Welcome Gift applied
              </span>
              <span className="tabular-nums text-[#059669] dark:text-[#34D399]">− ₹10</span>
            </div>
            <div className="flex items-center justify-between border-t border-[#EDF1F5] pt-2.5 text-[15px] font-black text-[#102A43] dark:border-[#252B3B] dark:text-[#F8FAFC]">
              <span>You pay</span>
              <span className="tabular-nums">₹49</span>
            </div>
          </div>

          <div className="mt-4 flex items-center gap-2 border-t border-[#EDF1F5] pt-4 text-[13px] font-semibold text-[#3D4A57] dark:border-[#252B3B] dark:text-[#CBD5E1]">
            <ShieldCheck className="h-4.5 w-4.5 shrink-0 text-[#059669] dark:text-[#34D399]" />
            One payment · No auto-debit
          </div>
        </div>

        <div className="mt-auto pt-8">
          <button
            type="button"
            onClick={onClaim}
            className="w-full cursor-pointer rounded-2xl bg-[#EA580C] py-4 text-[16px] font-black text-white shadow-sm transition-colors hover:bg-[#C24E0A]"
          >
            Claim Pass Pro for ₹49
          </button>
          <button
            type="button"
            onClick={onLater}
            className="mt-2 w-full cursor-pointer rounded-2xl py-3 text-[15px] font-bold text-[#3D4A57] transition-colors hover:text-[#102A43] dark:text-[#CBD5E1] dark:hover:text-white"
          >
            I will do it later
          </button>
          <p className="pb-2 text-center text-[13px] font-medium text-[#5B6570] dark:text-[#94A3B8]">
            This offer stays on your dashboard if you skip now.
          </p>
        </div>
      </div>
    </div>
  );
}
