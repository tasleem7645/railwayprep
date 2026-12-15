import React, { useState } from 'react';
import { Send, X } from 'lucide-react';
import { MONETIZATION_CONFIG } from '../config/monetizationConfig';

// Consistent, dismissible Telegram funnel CTA in Flagship Paper Light + Dark Mode.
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
  variant = 'light',
  title = null,
  subtitle = null,
  className = '',
}) {
  const [hidden, setHidden] = useState(() => isDismissed(placement));
  if (hidden) return null;

  const { community } = MONETIZATION_CONFIG;
  const hi = lang === 'hi';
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
      className={`relative flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#DFE3E8] dark:border-[#252B3B] bg-white dark:bg-[#141822] p-4 sm:p-5 text-[#111827] dark:text-[#F8FAFC] shadow-xs ${className}`}
    >
      <a
        href={community.telegramChannelUrl}
        target="_blank"
        rel="noopener noreferrer"
        data-telegram-placement={placement}
        className="min-w-0 flex-1 basis-[220px] pr-8 flex items-start gap-3"
      >
        <span className="flex w-10 h-10 shrink-0 items-center justify-center rounded-xl bg-sky-50 dark:bg-sky-950/50 border border-sky-200 dark:border-sky-800/60 text-[#0284C7] dark:text-[#38BDF8]" aria-hidden="true">
          <Send className="h-5 w-5" />
        </span>
        <span className="min-w-0">
          <p className="text-[15px] sm:text-[16px] font-extrabold leading-snug text-[#111827] dark:text-[#F8FAFC]">
            {title || (hi
              ? 'रोज़ का क्विज़ और GK कैप्सूल Telegram पर पाएँ'
              : 'Get the daily quiz & GK capsule on Telegram')}
          </p>
          <p className="mt-0.5 text-[13px] text-[#475569] dark:text-[#94A3B8]">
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
        className="inline-flex w-full sm:w-auto min-h-[44px] items-center justify-center gap-1.5 rounded-xl bg-[#181B22] dark:bg-[#EA580C] hover:bg-[#252936] dark:hover:bg-[#C24E0A] px-5 py-2.5 text-[13px] font-extrabold text-white rp-keep-white transition-colors"
      >
        <Send className="h-4 w-4" aria-hidden="true" />
        {hi ? 'Telegram जॉइन करें' : 'Join on Telegram'}
      </a>
      <button
        type="button"
        onClick={dismiss}
        aria-label={hi ? 'यह सुझाव बंद करें' : 'Dismiss this suggestion'}
        className="absolute right-1.5 top-1.5 min-w-[36px] min-h-[36px] flex items-center justify-center rounded-full cursor-pointer text-[#64748B] dark:text-[#94A3B8] hover:text-[#111827] dark:hover:text-white hover:bg-slate-100 dark:hover:bg-[#1E2433] transition-colors"
      >
        <X className="h-4 w-4" aria-hidden="true" />
      </button>
    </div>
  );
}
