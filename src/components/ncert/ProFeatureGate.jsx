import React from 'react';
import { Crown, Lock } from 'lucide-react';

/**
 * Reusable Pass Pro Feature Gate for premium interactive labs, HD visuals,
 * live PYQ CBT drills & printable PDF sheets while keeping NCERT text free to read.
 * Option A light premium shell: white card, navy headings, burnt-orange CTA.
 */
export default function ProFeatureGate({
  hasPassPro = false,
  onOpenPassPro,
  lang = 'hi',
  featureTitle,
  featureSubtitle,
  children,
}) {
  if (hasPassPro) {
    return <>{children}</>;
  }

  return (
    <div className="relative rounded-2xl border border-[#F5C6A8] bg-white overflow-hidden my-3 shadow-[0_1px_3px_rgba(16,42,67,0.07),0_4px_14px_rgba(16,42,67,0.04)]">
      {/* Blurred Teaser Preview of the Interactive Component */}
      <div className="pointer-events-none select-none blur-[6px] opacity-40 max-h-72 overflow-hidden" aria-hidden="true">
        {children}
      </div>

      {/* Crisp Pro Unlock Overlay */}
      <div className="absolute inset-0 bg-white/85 backdrop-blur-[2px] flex flex-col items-center justify-center p-5 text-center">
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#FFF3EC] border border-[#F5C6A8] text-[#B34700] text-[11px] font-extrabold uppercase tracking-wider mb-2.5">
          <Lock className="w-3.5 h-3.5" aria-hidden="true" />
          <span>Pass Pro Exclusive</span>
        </div>

        <h4 className="text-base sm:text-lg font-extrabold text-[#102A43] max-w-md">
          {featureTitle?.[lang] || featureTitle?.en || (lang === 'hi' ? 'प्रीमियम इंटरैक्टिव लैब अनलॉक करें' : 'Unlock Interactive Pro Studio')}
        </h4>

        <p className="text-xs sm:text-sm text-[#5B6570] max-w-md mt-1.5 leading-relaxed">
          {featureSubtitle?.[lang] ||
            featureSubtitle?.en ||
            (lang === 'hi'
              ? 'सभी एनिमेटेड SVG सिम्युलेटर, HD चित्र, अध्याय PYQ CBT टेस्ट और प्रिंट PDF अनलॉक करें।'
              : 'Unlock animated SVG simulators, HD visuals, live chapter RRB PYQ CBT drills & printable PDF.')}
        </p>

        <button
          type="button"
          onClick={onOpenPassPro}
          className="mt-4 inline-flex items-center gap-2 min-h-[48px] px-5 py-2.5 rounded-[10px] bg-[#C24E0A] hover:bg-[#A84308] text-white font-extrabold text-sm cursor-pointer touch-manipulation transition-colors"
        >
          <Crown className="w-4 h-4" aria-hidden="true" />
          <span>Unlock with Pass Pro — Pay ₹49 (₹99 base · 1 Yr + 6M Free)</span>
        </button>
      </div>
    </div>
  );
}
