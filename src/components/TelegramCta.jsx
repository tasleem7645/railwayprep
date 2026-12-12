import React, { useState } from 'react';
import { Send, X } from 'lucide-react';
import { MONETIZATION_CONFIG } from '../config/monetizationConfig';

// Consistent, dismissible Telegram funnel CTA.
// - Channel link comes from the single config constant; no member counts,
//   no fake claims. t.me channel links don't support UTM/start params
//   (those are bot-only), so the URL is used as-is; clicks are already
//   tracked centrally as GA `telegram_click` (see src/analytics.js).
// - Dismissal is remembered per placement for 14 days so it never nags.
const DISMISS_DAYS = 14;

function isDismissed(placement) {
  try {
    const until = Number(localStorage.getItem(`railwayprep_tg_cta_dismissed_${placement}`) || 0);
    return until > Date.now();
  } catch {
    return false;
  }
}

export default function TelegramCta({
  placement = 'generic',
  lang = 'en',
  variant = 'light', // legacy prop; Option A is light-only, all variants render the light card
  title = null,
  subtitle = null,
  className = '',
}) {
  const [hidden, setHidden] = useState(() => isDismissed(placement));
  if (hidden) return null;

  const { community } = MONETIZATION_CONFIG;
  const hi = lang === 'hi';
  // Site is light-only (Option A); the legacy 'dark' variant renders the same light card.
  void variant;

  const dismiss = () => {
    try {
      localStorage.setItem(
        `railwayprep_tg_cta_dismissed_${placement}`,
        String(Date.now() + DISMISS_DAYS * 86_400_000)
      );
    } catch {}
    setHidden(true);
  };

  return (
    <div
      className={`relative flex flex-wrap items-center justify-between gap-3 rounded-3xl border border-[#E3EAF2] bg-white p-4 sm:p-5 text-[#1C2733] shadow-[0_2px_10px_rgba(16,42,67,0.04)] ${className}`}
    >
      <a href={community.telegramChannelUrl} target="_blank" rel="noopener noreferrer" data-telegram-placement={placement} className="min-w-0 flex-1 basis-[220px] pr-8 flex items-start gap-3">
        <span className="flex w-10 h-10 shrink-0 items-center justify-center rounded-full bg-[#EAF2FB] text-[#1D6FB8]" aria-hidden="true">
          <Send className="h-5 w-5" />
        </span>
        <span className="min-w-0">
        <p className="text-[15px] sm:text-[16px] font-extrabold leading-snug text-[#102A43]">
          {title || (hi
            ? 'रोज़ का क्विज़ और GK कैप्सूल Telegram पर पाएँ'
            : 'Get the daily quiz & GK capsule on Telegram')}
        </p>
        <p className="mt-0.5 text-[13px] text-[#5B6B7C]">
          {subtitle || (hi
            ? `${community.telegramChannelName} से मुफ़्त जुड़ें — रोज़ अभ्यास की याद भी मिलेगी।`
            : `Join ${community.telegramChannelName} free — a daily practice reminder, no spam.`)}
        </p>
        </span>
      </a>
      <a
        href={community.telegramChannelUrl}
        target="_blank"
        rel="noopener noreferrer"
        data-telegram-placement={placement}
        className="inline-flex w-full sm:w-auto min-h-[44px] items-center justify-center gap-1.5 rounded-full bg-[#102A43] px-5 py-2.5 text-[13px] font-extrabold text-white hover:bg-[#0D2238] transition-colors"
      >
        <Send className="h-4 w-4" aria-hidden="true" />
        {hi ? 'Telegram जॉइन करें' : 'Join on Telegram'}
      </a>
      <button
        type="button"
        onClick={dismiss}
        aria-label={hi ? 'यह सुझाव बंद करें' : 'Dismiss this suggestion'}
        className="absolute right-1.5 top-1.5 min-w-[36px] min-h-[36px] flex items-center justify-center rounded-full cursor-pointer text-[#5B6B7C] hover:text-[#102A43] hover:bg-[#F7F9FB] transition-colors"
      >
        <X className="h-4 w-4" aria-hidden="true" />
      </button>
    </div>
  );
}
