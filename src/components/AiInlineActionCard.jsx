import React, { useState, useEffect } from 'react';
import {
  Sparkles,
  Loader2,
  Crown,
  Volume2,
  Square,
  Share2,
  LogIn,
} from 'lucide-react';
import { invokeAiMentor, speakAiText, stopAiSpeech } from '../utils/aiMentorHelper';
import { AiFormattedText } from './QuestionContentRenderer';
import AiFeedbackBar from './AiFeedbackBar';
import { MONETIZATION_CONFIG, resolvePassProCoupon } from '../config/monetizationConfig';

// Maha Pack offer price from the single pricing config (base price minus the
// MAHA20 coupon), so this label can never drift from the configured price.
const MAHA_OFFER_PRICE = resolvePassProCoupon(
  'MAHA20',
  MONETIZATION_CONFIG.payments.plans.maha_pack_vip.price,
).finalPrice;

export default function AiInlineActionCard({
  title,
  subtitle = '',
  buttonLabel = 'Generate with AI',
  payloadBuilder,
  cacheStorageKey = '',
  cacheTtlMs = 0,
  lang = 'hi',
  user = null,
  onOpenAuth = null,
  onOpenPassPro = null,
  allowWhatsApp = false,
  compact = false,
  accentClass = 'border-indigo-500/35 bg-indigo-950/20',
  variant = 'dark',
}) {
  const light = variant === 'light';
  const adaptive = variant === 'adaptive';
  const readCachedEntry = () => {
    if (!cacheStorageKey || !cacheTtlMs) return null;
    try {
      const raw = JSON.parse(localStorage.getItem(cacheStorageKey) || 'null');
      if (raw?.text && raw?.ts && Date.now() - raw.ts < cacheTtlMs) {
        return raw;
      }
    } catch {}
    return null;
  };

  const initialCache = readCachedEntry();
  const [loading, setLoading] = useState(false);
  const [resultText, setResultText] = useState(initialCache?.text || '');
  const [cacheKey, setCacheKey] = useState(initialCache?.cacheKey || '');
  const [modelTag, setModelTag] = useState(initialCache?.modelTag || '');
  const [remainingFresh, setRemainingFresh] = useState(null);
  const [errorMsg, setErrorMsg] = useState('');
  const [limitHit, setLimitHit] = useState(false);
  const [speaking, setSpeaking] = useState(false);

  useEffect(() => () => stopAiSpeech(), []);

  const handleTrigger = async () => {
    setErrorMsg('');
    setLimitHit(false);
    stopAiSpeech();
    setSpeaking(false);

    if (!user) {
      if (onOpenAuth) onOpenAuth(`Please log in free to view: ${title}`);
      return;
    }

    setLoading(true);
    try {
      const payload = typeof payloadBuilder === 'function' ? payloadBuilder() : payloadBuilder;
      const data = await invokeAiMentor({ ...payload, lang });

      if (data?.configured === false) {
        setResultText(data?.message || 'AI guidance is not configured yet. Please try again later.');
        return;
      }
      if (!data?.ok || !data?.explanation) {
        throw new Error(data?.error || 'The AI response could not be generated.');
      }

      const nextTag = data.cached ? 'Cached response' : `✨ ${data.model || 'AI'}`;
      setResultText(data.explanation);
      setCacheKey(data.cacheKey || '');
      setModelTag(nextTag);
      if (typeof data.remaining_fresh === 'number') {
        setRemainingFresh(data.remaining_fresh);
      }

      if (cacheStorageKey && cacheTtlMs) {
        try {
          localStorage.setItem(
            cacheStorageKey,
            JSON.stringify({
              ts: Date.now(),
              text: data.explanation,
              cacheKey: data.cacheKey || '',
              modelTag: nextTag,
            })
          );
        } catch {}
      }
    } catch (err) {
      if (err?.limitReached) setLimitHit(true);
      setErrorMsg(err?.message || 'The AI response could not be loaded. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className={`rounded-2xl border ${compact ? 'p-3.5' : 'p-4 sm:p-5'} space-y-3 ${adaptive ? 'border-[#DFE3E8] dark:border-[#252B3B] bg-[#FAF9F6] dark:bg-[#0B0E14]' : accentClass}`}>
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
        <div className="min-w-0">
          <div className={`text-xs sm:text-sm font-black flex items-center gap-1.5 flex-wrap ${adaptive ? 'text-[#111827] dark:text-[#F8FAFC]' : light ? 'text-[#102A43]' : 'text-white'}`}>
            <Sparkles className={`w-4 h-4 shrink-0 ${adaptive ? 'text-[#EA580C]' : light ? 'text-[#C24E0A]' : 'text-amber-300'}`} />
            <span>{title}</span>
            {modelTag && (
              <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold border ${adaptive ? 'bg-orange-50 dark:bg-orange-950/50 border-orange-200 dark:border-orange-800 text-[#EA580C] dark:text-[#FB923C]' : 'bg-indigo-500/20 border-indigo-400/35 text-indigo-200'}`}>
                {modelTag}
              </span>
            )}
            {remainingFresh !== null && (
              <span className="text-[10px] font-semibold text-[#64748B] dark:text-slate-400">
                • New responses remaining: {remainingFresh}
              </span>
            )}
          </div>
          {subtitle && <p className={`text-[11px] mt-0.5 ${adaptive ? 'text-[#64748B] dark:text-[#94A3B8]' : light ? 'text-[#5B6B7C]' : 'text-slate-400'}`}>{subtitle}</p>}
        </div>

        <button
          type="button"
          disabled={loading}
          onClick={handleTrigger}
          className={`px-3.5 py-2 rounded-xl font-black text-xs inline-flex items-center justify-center gap-1.5 cursor-pointer shrink-0 disabled:opacity-60 transition ${adaptive ? 'bg-white dark:bg-[#141822] hover:border-[#EA580C] border border-[#DFE3E8] dark:border-[#2E3648] text-[#111827] dark:text-[#F8FAFC]' : light ? 'bg-[#C24E0A] hover:bg-[#B34A08] text-white' : 'bg-gradient-to-r from-indigo-500/25 via-purple-500/25 to-teal-500/25 hover:brightness-115 border border-indigo-400/45 text-indigo-100'}`}
        >
          {loading ? (
            <Loader2 className="w-3.5 h-3.5 animate-spin" />
          ) : !user ? (
            <LogIn className={`w-3.5 h-3.5 ${adaptive ? 'text-[#EA580C]' : light ? '' : 'text-teal-300'}`} />
          ) : (
            <Sparkles className={`w-3.5 h-3.5 ${adaptive ? 'text-[#EA580C]' : light ? '' : 'text-amber-300'}`} />
          )}
          <span>{loading ? 'Analysing...' : resultText ? 'Regenerate AI Response' : buttonLabel}</span>
        </button>
      </div>

      {errorMsg && (
        <div className={`p-3 rounded-xl border text-xs flex flex-col sm:flex-row sm:items-center justify-between gap-2 ${adaptive ? 'bg-orange-50 dark:bg-orange-950/40 border-orange-200 dark:border-orange-800/60 text-[#9A3412] dark:text-[#FDBA74]' : light ? 'bg-[#FFF3EC] border-[#F0D9C8] text-[#7A3A12]' : 'bg-amber-950/40 border-amber-500/40 text-amber-200'}`}>
          <span>{errorMsg}</span>
          {limitHit && onOpenPassPro && (
            <button
              type="button"
              onClick={() => onOpenPassPro('paid', 'maha_pack_vip')}
              className="px-3 py-1.5 rounded-lg bg-amber-400 text-slate-950 font-black text-[11px] inline-flex items-center gap-1 shrink-0 cursor-pointer"
            >
              <Crown className="w-3 h-3" />
              <span>Premium Pack ₹{MAHA_OFFER_PRICE} (MAHA20)</span>
            </button>
          )}
        </div>
      )}

      {resultText && (
        <div className={`p-3.5 rounded-xl border space-y-2.5 text-xs ${adaptive ? 'bg-white dark:bg-[#141822] border-[#DFE3E8] dark:border-[#252B3B] text-[#111827] dark:text-[#E2E8F0]' : light ? 'bg-[#F5F8FC] border-[#E3EAF2] text-[#102A43]' : 'bg-slate-950/85 border-slate-800 text-slate-200'}`}>
          <AiFormattedText text={resultText} />

          <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-800/80">
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  if (speaking) {
                    stopAiSpeech();
                    setSpeaking(false);
                  } else {
                    setSpeaking(true);
                    speakAiText(resultText, lang, () => setSpeaking(false));
                  }
                }}
                className="px-2.5 py-1 rounded-lg bg-slate-900 border border-slate-700 text-[11px] font-bold text-slate-200 inline-flex items-center gap-1.5 cursor-pointer"
              >
                {speaking ? (
                  <Square className="w-3 h-3 fill-amber-300 text-amber-300" />
                ) : (
                  <Volume2 className="w-3.5 h-3.5 text-teal-300" />
                )}
                <span>{speaking ? (lang === 'hi' ? 'ऑडियो रोकें' : 'Stop Audio') : lang === 'hi' ? 'सुनें' : 'Listen (AI Voice)'}</span>
              </button>
              <AiFeedbackBar cacheKey={cacheKey} />
            </div>

            {allowWhatsApp && (
              <a
                href={`https://wa.me/?text=${encodeURIComponent(`My RailwayPrep AI study report:\n${resultText.slice(0, 600)}\n\nPractise free: https://railwayprep.com`)}`}
                target="_blank"
                rel="noopener noreferrer"
                className="px-2.5 py-1 rounded-lg bg-emerald-500/15 border border-emerald-500/35 text-[11px] font-bold text-emerald-300 inline-flex items-center gap-1"
              >
                <Share2 className="w-3 h-3" />
                <span>Share on WhatsApp</span>
              </a>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
