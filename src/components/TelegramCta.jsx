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
  variant = 'light', // 'light' | 'dark' (inside dark modals)
  title = null,
  subtitle = null,
  className = '',
}) {
  const [hidden, setHidden] = useState(() => isDismissed(placement));
  if (hidden) return null;

  const { community } = MONETIZATION_CONFIG;
  const hi = lang === 'hi';
  const dark = variant === 'dark';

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
      className={`relative flex flex-wrap items-center justify-between gap-3 rounded-lg border p-4 ${
        dark
          ? 'bg-slate-900 border-slate-700 text-slate-100'
          : 'bg-[#EAF2F8] border-[#1D6FB8]/40 text-[#1C2733] shadow-[0_2px_10px_rgba(29,111,184,0.10)]'
      } ${className}`}
    >
      <a href={community.telegramChannelUrl} target="_blank" rel="noopener noreferrer" data-telegram-placement={placement} className="min-w-0 flex-1 basis-[220px] pr-8 block">
        <p className="text-[15px] font-bold leading-snug">
          {title || (hi
            ? 'रोज़ का क्विज़ और GK कैप्सूल Telegram पर पाएँ'
            : 'Get the daily quiz & GK capsule on Telegram')}
        </p>
        <p className={`mt-0.5 text-[13px] ${dark ? 'text-slate-400' : 'text-[#68707A]'}`}>
          {subtitle || (hi
            ? `${community.telegramChannelName} से मुफ़्त जुड़ें — रोज़ अभ्यास की याद भी मिलेगी।`
            : `Join ${community.telegramChannelName} free — a daily practice reminder, no spam.`)}
        </p>
      </a>
      <a
        href={community.telegramChannelUrl}
        target="_blank"
        rel="noopener noreferrer"
        data-telegram-placement={placement}
        className="inline-flex w-full sm:w-auto min-h-[44px] items-center justify-center gap-1.5 rounded-md bg-[#102A43] px-4 py-2.5 text-[13px] font-bold text-white hover:bg-[#0D2238]"
      >
        <Send className="h-4 w-4" aria-hidden="true" />
        {hi ? 'Telegram जॉइन करें' : 'Join on Telegram'}
      </a>
      <button
        type="button"
        onClick={dismiss}
        aria-label={hi ? 'यह सुझाव बंद करें' : 'Dismiss this suggestion'}
        className={`absolute right-1.5 top-1.5 min-w-[36px] min-h-[36px] flex items-center justify-center rounded cursor-pointer ${
          dark ? 'text-slate-400 hover:text-white' : 'text-[#68707A] hover:text-[#1C2733]'
        }`}
      >
        <X className="h-4 w-4" aria-hidden="true" />
      </button>
    </div>
  );
}
