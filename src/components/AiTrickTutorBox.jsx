import React, { useState } from 'react';
import { Sparkles, Crown, LogIn, Loader2, Lightbulb } from 'lucide-react';
import { supabase } from '../lib/supabaseClient';
import { trackEvent } from '../utils/googleServices';

export default function AiTrickTutorBox({
  question = '',
  options = [],
  correctOption = '',
  topic = 'Railway PYQ',
  lang = 'hi',
  fallbackHint = '',
  user = null,
  hasPassPro = false,
  onOpenAuth = null,
  onOpenPassPro = null,
}) {
  const [loading, setLoading] = useState(false);
  const [aiResponse, setAiResponse] = useState(null);
  const [errorMsg, setErrorMsg] = useState('');
  const [limitHit, setLimitHit] = useState(false);

  const handleAskTutor = async () => {
    setErrorMsg('');
    setLimitHit(false);
    if (!user) {
      if (onOpenAuth) onOpenAuth('✨ AI Hindi Trick Tutor use karne ke liye free account login karein!');
      return;
    }

    setLoading(true);
    try {
      const { data, error } = await supabase.functions.invoke('ai-tutor', {
        body: {
          question,
          options,
          correctOption,
          topic,
          lang,
        },
      });

      if (error) {
        let msg = error.message || 'AI Tutor service unavailable';
        try {
          if (error.context && typeof error.context.json === 'function') {
            const j = await error.context.json();
            if (j?.limit_reached) setLimitHit(true);
            if (j?.error) msg = j.error;
          }
        } catch {}
        throw new Error(msg);
      }

      if (data?.limit_reached) {
        setLimitHit(true);
        setErrorMsg(data.error || 'Daily free limit reached. Upgrade to Pass Pro!');
        return;
      }

      if (data?.configured === false) {
        setAiResponse(
          fallbackHint
            ? `💡 Quick Hint (Built-in):\n${fallbackHint}\n\n(Note: Live custom AI explanations ke liye admin Supabase Secrets mein GEMINI_API_KEY add karein.)`
            : 'ℹ️ Admin Supabase Secrets mein GEMINI_API_KEY set hote hi live AI Hindi shortcuts yahan load honge.'
        );
        return;
      }

      if (!data?.ok || !data?.explanation) {
        throw new Error(data?.error || 'Could not generate AI explanation');
      }

      setAiResponse(data.explanation);
      trackEvent('ai_tutor_used', { topic, tier: data.tier || (hasPassPro ? 'vip' : 'free') });
    } catch (err) {
      setErrorMsg(err?.message || 'AI Tutor load karne mein problem aayi.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="pt-2 space-y-2.5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <button
          type="button"
          disabled={loading}
          onClick={handleAskTutor}
          className="px-3.5 py-2 rounded-xl bg-gradient-to-r from-indigo-500/20 via-purple-500/20 to-teal-500/20 hover:brightness-115 border border-indigo-400/50 text-indigo-200 font-black text-xs inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-60 transition-all"
        >
          {loading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Sparkles className="w-3.5 h-3.5 text-amber-300" />}
          <span>{loading ? 'Generating 5-Sec Shortcut...' : 'Explain Short Trick in Easy Hindi (AI Tutor)'}</span>
        </button>

        {!hasPassPro && (
          <span className="text-[10px] font-bold text-slate-400">
            Free: 2/day • <span className="text-amber-300">VIP: Unlimited</span>
          </span>
        )}
      </div>

      {errorMsg && (
        <div className="p-3 rounded-xl bg-amber-950/40 border border-amber-500/40 text-xs text-amber-200 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <span>{errorMsg}</span>
          {limitHit && onOpenPassPro && (
            <button
              type="button"
              onClick={() => onOpenPassPro('paid')}
              className="px-3 py-1.5 rounded-lg bg-amber-400 text-slate-950 font-black text-[11px] inline-flex items-center gap-1 shrink-0 cursor-pointer"
            >
              <Crown className="w-3 h-3" />
              <span>Unlock Unlimited ₹49</span>
            </button>
          )}
        </div>
      )}

      {!user && (
        <div className="text-[10px] text-slate-400 flex items-center gap-1">
          <LogIn className="w-3 h-3 text-teal-400" />
          <span>2 free AI doubts daily after 10-second login.</span>
        </div>
      )}

      {aiResponse && (
        <div className="p-3.5 rounded-2xl bg-indigo-950/35 border border-indigo-400/40 text-xs text-slate-100 whitespace-pre-wrap leading-relaxed">
          <div className="flex items-center gap-1.5 text-indigo-300 font-black mb-1.5">
            <Lightbulb className="w-3.5 h-3.5 text-amber-300" />
            <span>RailwayPrep AI Trick Tutor</span>
          </div>
          {aiResponse}
        </div>
      )}
    </div>
  );
}
