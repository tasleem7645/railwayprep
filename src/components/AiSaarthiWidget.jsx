import React, { useState, useEffect } from 'react';
import {
  Bot,
  X,
  Send,
  Sparkles,
  Loader2,
  ArrowRight,
  LogIn,
  Crown,
  Volume2,
  Square,
} from 'lucide-react';
import { trackEvent } from '../utils/googleServices';
import { invokeAiMentor, speakAiText, stopAiSpeech } from '../utils/aiMentorHelper';

const QUICK_PROMPTS = [
  'ALP A-1 Eye Test 6/6 & color rule kya hai?',
  'OBC-NCL / EWS DV crucial date kab ki chahiye?',
  'Maths % / Profit-Loss C9 shortcut trick sikhao',
  'Mera Digialm Answer Key normalized rank check karna hai',
];

export default function AiSaarthiWidget({
  user = null,
  lang = 'hi',
  onOpenAuth = null,
  onOpenPassPro = null,
  onNavigateRoute = null,
}) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(false);
  const [messages, setMessages] = useState([
    {
      role: 'assistant',
      text: 'नमस्ते! मैं RailwayPrep AI सारथी हूँ। 🚆 RRB ALP/NTPC/Group D के किसी सवाल की trick, A-1 Medical नियम, DV date या तैयारी प्लान पूछें!',
      routes: [
        { label: '📸 Photo Doubt Solver', route: 'tools/ai-photo-doubt-solver' },
        { label: '📄 Answer Key Predictor', route: 'tools/rrb-answer-key-calculator' },
      ],
    },
  ]);
  const [errorMsg, setErrorMsg] = useState('');
  const [limitHit, setLimitHit] = useState(false);
  const [speakingIdx, setSpeakingIdx] = useState(null);

  useEffect(() => () => stopAiSpeech(), []);

  const handleSend = async (overrideText = null) => {
    const q = String(overrideText ?? query).trim();
    if (!q || loading) return;
    setErrorMsg('');
    setLimitHit(false);
    stopAiSpeech();
    setSpeakingIdx(null);

    if (!user) {
      if (onOpenAuth) onOpenAuth('🤖 AI Saarthi se instant baat karne ke liye free account login karein!');
      return;
    }

    if (!overrideText) setQuery('');
    setMessages((prev) => [...prev, { role: 'user', text: q }]);
    setLoading(true);

    try {
      const data = await invokeAiMentor({
        mode: 'saarthi_chat',
        query: q,
        lang,
      });

      const replyText =
        data?.configured === false
          ? `${data?.message || 'AI key setup pending.'}\n\nMeanwhile neeche diye direct RailwayPrep tools check karein:`
          : data?.explanation || 'Kripya dubara try karein.';

      setMessages((prev) => [
        ...prev,
        {
          role: 'assistant',
          text: replyText,
          routes: Array.isArray(data?.suggestedRoutes) ? data.suggestedRoutes : [],
          model: data?.model,
        },
      ]);
      trackEvent('ai_saarthi_message', { q_len: q.length });
    } catch (err) {
      if (err?.limitReached) setLimitHit(true);
      setErrorMsg(err?.message || 'AI Saarthi busy hai, thodi der baad try karein.');
    } finally {
      setLoading(false);
    }
  };

  if (!open) {
    return (
      <button
        type="button"
        onClick={() => {
          setOpen(true);
          trackEvent('ai_saarthi_open');
        }}
        aria-label="Open RailwayPrep AI Saarthi Mentor"
        className="fixed bottom-20 lg:bottom-5 right-4 z-40 px-4 py-2.5 rounded-full bg-gradient-to-r from-indigo-600 via-purple-600 to-teal-500 text-white font-black text-xs shadow-2xl shadow-indigo-950/80 border border-indigo-300/40 flex items-center gap-2 hover:scale-105 active:scale-95 transition-all cursor-pointer"
      >
        <Bot className="w-4 h-4 text-amber-300" />
        <span>AI Saarthi</span>
        <span className="px-1.5 py-0.5 rounded-full bg-white/15 text-[9px] font-black">24×7</span>
      </button>
    );
  }

  return (
    <div className="fixed bottom-20 lg:bottom-5 right-3 sm:right-5 z-40 w-[calc(100vw-24px)] max-w-sm rounded-3xl bg-slate-900 border border-indigo-400/45 shadow-2xl overflow-hidden flex flex-col max-h-[75vh] animate-fade-in">
      <div className="px-4 py-3 bg-gradient-to-r from-indigo-950 via-slate-900 to-teal-950 border-b border-slate-800 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-xl bg-indigo-500/20 border border-indigo-400/40 flex items-center justify-center">
            <Bot className="w-4 h-4 text-teal-300" />
          </div>
          <div>
            <div className="text-xs font-black text-white flex items-center gap-1.5">
              <span>RailwayPrep AI Saarthi</span>
              <Sparkles className="w-3 h-3 text-amber-300" />
            </div>
            <div className="text-[10px] text-slate-400">Free 2/day • Maha VIP 50/day Mentor</div>
          </div>
        </div>
        <button
          type="button"
          onClick={() => {
            stopAiSpeech();
            setOpen(false);
          }}
          className="p-1.5 rounded-xl bg-slate-800/80 text-slate-400 hover:text-white cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      <div className="flex-1 overflow-y-auto p-3.5 space-y-3 custom-scrollbar text-xs">
        <div className="flex flex-wrap gap-1.5">
          {QUICK_PROMPTS.map((qp) => (
            <button
              key={qp}
              type="button"
              onClick={() => handleSend(qp)}
              className="px-2.5 py-1 rounded-full bg-slate-950 hover:bg-slate-800 border border-slate-700 text-[10px] text-slate-300 hover:text-teal-300 cursor-pointer text-left"
            >
              {qp}
            </button>
          ))}
        </div>

        {messages.map((m, idx) => (
          <div
            key={idx}
            className={`p-3 rounded-2xl leading-relaxed whitespace-pre-wrap ${
              m.role === 'user'
                ? 'ml-6 bg-teal-500/15 border border-teal-500/35 text-teal-100'
                : 'mr-3 bg-slate-950/90 border border-slate-800 text-slate-200 space-y-2'
            }`}
          >
            <div>{m.text}</div>

            {m.role === 'assistant' && m.routes?.length > 0 && onNavigateRoute && (
              <div className="flex flex-wrap gap-1.5 pt-1">
                {m.routes.map((rt) => (
                  <button
                    key={rt.route}
                    type="button"
                    onClick={() => {
                      setOpen(false);
                      onNavigateRoute(rt.route);
                    }}
                    className="px-2.5 py-1 rounded-lg bg-indigo-500/20 hover:bg-indigo-500/30 border border-indigo-400/40 text-indigo-200 font-bold text-[10px] inline-flex items-center gap-1 cursor-pointer"
                  >
                    <span>{rt.label}</span>
                    <ArrowRight className="w-3 h-3" />
                  </button>
                ))}
              </div>
            )}

            {m.role === 'assistant' && idx > 0 && (
              <button
                type="button"
                onClick={() => {
                  if (speakingIdx === idx) {
                    stopAiSpeech();
                    setSpeakingIdx(null);
                  } else {
                    setSpeakingIdx(idx);
                    speakAiText(m.text, lang, () => setSpeakingIdx(null));
                  }
                }}
                className="text-[10px] font-bold text-slate-400 hover:text-teal-300 inline-flex items-center gap-1 cursor-pointer"
              >
                {speakingIdx === idx ? <Square className="w-2.5 h-2.5 fill-amber-300 text-amber-300" /> : <Volume2 className="w-3 h-3" />}
                <span>{speakingIdx === idx ? 'Stop' : 'Listen'}</span>
              </button>
            )}
          </div>
        ))}

        {loading && (
          <div className="flex items-center gap-2 text-indigo-300 text-xs font-bold p-2">
            <Loader2 className="w-3.5 h-3.5 animate-spin" />
            <span>AI Saarthi soch raha hai...</span>
          </div>
        )}

        {errorMsg && (
          <div className="p-2.5 rounded-xl bg-amber-950/40 border border-amber-500/35 text-[11px] text-amber-200 space-y-1.5">
            <div>{errorMsg}</div>
            {limitHit && onOpenPassPro && (
              <button
                type="button"
                onClick={() => {
                  setOpen(false);
                  onOpenPassPro('paid', 'maha_pack_vip');
                }}
                className="px-3 py-1 rounded-lg bg-amber-400 text-slate-950 font-black text-[10px] inline-flex items-center gap-1 cursor-pointer"
              >
                <Crown className="w-3 h-3" />
                <span>Maha VIP ₹129 (MAHA20)</span>
              </button>
            )}
          </div>
        )}
      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          handleSend();
        }}
        className="p-2.5 border-t border-slate-800 bg-slate-950 flex items-center gap-2"
      >
        {!user ? (
          <button
            type="button"
            onClick={() => {
              setOpen(false);
              onOpenAuth?.('🤖 AI Saarthi use karne ke liye free account login karein!');
            }}
            className="w-full py-2 rounded-xl bg-teal-500 text-slate-950 font-black text-xs flex items-center justify-center gap-1.5 cursor-pointer"
          >
            <LogIn className="w-3.5 h-3.5" />
            <span>Free Login to Chat with AI Saarthi</span>
          </button>
        ) : (
          <>
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Sawal / Shortcut / Medical rule puchhein..."
              className="flex-1 px-3 py-2 rounded-xl bg-slate-900 border border-slate-800 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-teal-500"
            />
            <button
              type="submit"
              disabled={loading || !query.trim()}
              className="p-2.5 rounded-xl bg-indigo-500 hover:bg-indigo-400 text-white disabled:opacity-50 cursor-pointer shrink-0"
            >
              <Send className="w-3.5 h-3.5" />
            </button>
          </>
        )}
      </form>
    </div>
  );
}
