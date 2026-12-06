import React, { useState, useEffect } from 'react';
import {
  Sparkles,
  Crown,
  LogIn,
  Loader2,
  Lightbulb,
  BookmarkPlus,
  Check,
  Zap,
  Layers,
  Target,
} from 'lucide-react';
import { supabase } from '../lib/supabaseClient';
import { trackEvent } from '../utils/googleServices';
import { notifyStudyStateChanged } from '../utils/studySyncEvents';

const MISTAKE_STORAGE_KEY = 'railwayprep_mistake_notebook';

function hashQuestionFallback(str) {
  let h = 0;
  for (let i = 0; i < str.length; i += 1) {
    h = (Math.imul(31, h) + str.charCodeAt(i)) | 0;
  }
  return `ai_${Math.abs(h).toString(36)}`;
}

export default function AiTrickTutorBox({
  question = '',
  options = [],
  correctOption = '',
  userWrongOption = '',
  questionId = '',
  subject = '',
  topic = 'Railway PYQ',
  lang = 'hi',
  fallbackHint = '',
  user = null,
  hasPassPro = false,
  onOpenAuth = null,
  onOpenPassPro = null,
}) {
  const [selectedMode, setSelectedMode] = useState('shortcut');
  const [loading, setLoading] = useState(false);
  const [responsesByMode, setResponsesByMode] = useState({});
  const [errorMsg, setErrorMsg] = useState('');
  const [limitHit, setLimitHit] = useState(false);
  const [savedNote, setSavedNote] = useState(false);

  // Reset local transient state cleanly when navigating to a different question
  useEffect(() => {
    setResponsesByMode({});
    setErrorMsg('');
    setLimitHit(false);
    setSavedNote(false);
    setSelectedMode('shortcut');
  }, [question, userWrongOption]);

  const activeEntry = responsesByMode[`${selectedMode}_${lang}`] || null;

  const handleAskTutor = async (modeOverride = selectedMode) => {
    setSelectedMode(modeOverride);
    setErrorMsg('');
    setLimitHit(false);
    setSavedNote(false);

    if (!user) {
      if (onOpenAuth) onOpenAuth('✨ AI Hindi Trick Tutor use karne ke liye free account login karein!');
      return;
    }

    const cacheKeyLocal = `${modeOverride}_${lang}`;
    if (responsesByMode[cacheKeyLocal]) {
      return;
    }

    setLoading(true);
    try {
      const { data, error } = await supabase.functions.invoke('ai-tutor', {
        body: {
          question,
          options,
          correctOption,
          userWrongOption: modeOverride === 'why_wrong' ? userWrongOption : '',
          topic,
          lang,
          mode: modeOverride,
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
        setErrorMsg(data.error || 'Daily free limit reached. Upgrade to Maha Pack VIP!');
        return;
      }

      if (data?.configured === false) {
        const fallbackText = fallbackHint
          ? `💡 Quick Hint (Built-in):\n${fallbackHint}\n\n(Note: Live custom AI explanations ke liye admin Supabase Secrets mein Free GEMINI_API_KEY add karein.)`
          : 'ℹ️ Admin Supabase Secrets mein Free GEMINI_API_KEY set hote hi live AI Hindi shortcuts yahan load honge.';
        setResponsesByMode((prev) => ({
          ...prev,
          [cacheKeyLocal]: { text: fallbackText, cached: false, model: 'built-in', remainingFresh: null },
        }));
        return;
      }

      if (!data?.ok || !data?.explanation) {
        throw new Error(data?.error || 'Could not generate AI explanation');
      }

      setResponsesByMode((prev) => ({
        ...prev,
        [cacheKeyLocal]: {
          text: data.explanation,
          cached: Boolean(data.cached),
          model: data.model || 'gemini-flash',
          provider: data.provider || 'gemini',
          remainingFresh: typeof data.remaining_fresh === 'number' ? data.remaining_fresh : null,
        },
      }));
      trackEvent('ai_tutor_used', {
        topic,
        mode: modeOverride,
        cached: Boolean(data.cached),
        tier: data.tier || (hasPassPro ? 'vip' : 'free'),
      });
    } catch (err) {
      setErrorMsg(err?.message || 'AI Tutor load karne mein problem aayi.');
    } finally {
      setLoading(false);
    }
  };

  const handleSaveToMistakeNotebook = () => {
    if (!activeEntry?.text || !question) return;
    try {
      const parsed = JSON.parse(localStorage.getItem(MISTAKE_STORAGE_KEY) || '[]');
      const list = Array.isArray(parsed) ? parsed : [];
      const targetId = questionId || hashQuestionFallback(question);
      const normQ = question.trim().toLowerCase().slice(0, 120);

      const idx = list.findIndex((item) => {
        if (item?.id === targetId) return true;
        const iq =
          typeof item?.question === 'object'
            ? item.question?.[lang] || item.question?.en || item.question?.hi || ''
            : String(item?.question || '');
        return iq.trim().toLowerCase().slice(0, 120) === normQ;
      });

      if (idx >= 0) {
        list[idx] = { ...list[idx], aiTrickNote: activeEntry.text };
      } else {
        const correctIdx = Math.max(0, options.findIndex((o) => String(o) === String(correctOption)));
        list.push({
          id: targetId,
          subject: subject || topic.split('•')[0]?.trim() || 'Railway Exam',
          topic,
          question,
          options,
          correctIndex: correctIdx,
          solution: fallbackHint || activeEntry.text,
          aiTrickNote: activeEntry.text,
        });
      }

      localStorage.setItem(MISTAKE_STORAGE_KEY, JSON.stringify(list));
      notifyStudyStateChanged();
      setSavedNote(true);
      trackEvent('ai_trick_saved_to_notebook', { topic });
    } catch {}
  };

  const modeTabs = [
    { id: 'shortcut', label: '5-Sec Trick', icon: Zap },
    { id: 'basic', label: 'Basic Step-by-Step', icon: Layers },
    ...(userWrongOption ? [{ id: 'why_wrong', label: 'Why My Choice Wrong?', icon: Target }] : []),
  ];

  return (
    <div className="pt-2 space-y-2.5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-1.5">
          {modeTabs.map((tab) => {
            const Icon = tab.icon;
            const isSelected = selectedMode === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                disabled={loading}
                onClick={() => handleAskTutor(tab.id)}
                className={`px-3 py-1.5 rounded-xl font-black text-[11px] inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-60 transition-all border ${
                  isSelected && activeEntry
                    ? 'bg-indigo-500 text-white border-indigo-300 shadow-sm'
                    : tab.id === 'shortcut'
                    ? 'bg-gradient-to-r from-indigo-500/20 via-purple-500/20 to-teal-500/20 hover:brightness-115 border-indigo-400/50 text-indigo-200'
                    : 'bg-slate-900/90 hover:bg-slate-800 border-slate-700 text-slate-300'
                }`}
              >
                {loading && selectedMode === tab.id ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                ) : (
                  <Icon className={`w-3.5 h-3.5 ${tab.id === 'shortcut' ? 'text-amber-300' : 'text-teal-300'}`} />
                )}
                <span>
                  {loading && selectedMode === tab.id
                    ? 'Solving...'
                    : tab.id === 'shortcut' && !activeEntry
                    ? 'Explain 5-Sec Trick (AI Tutor)'
                    : tab.label}
                </span>
              </button>
            );
          })}
        </div>

        {!hasPassPro && (
          <span className="text-[10px] font-bold text-slate-400">
            Free: 2/day + Cached • <span className="text-amber-300">VIP: Unlimited</span>
          </span>
        )}
      </div>

      {errorMsg && (
        <div className="p-3 rounded-xl bg-amber-950/40 border border-amber-500/40 text-xs text-amber-200 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <span>{errorMsg}</span>
          {limitHit && onOpenPassPro && (
            <div className="flex flex-wrap items-center gap-1.5 shrink-0">
              <button
                type="button"
                onClick={() => onOpenPassPro('paid', 'maha_pack_vip')}
                className="px-3 py-1.5 rounded-lg bg-gradient-to-r from-amber-400 to-yellow-400 text-slate-950 font-black text-[11px] inline-flex items-center gap-1 cursor-pointer shadow"
              >
                <Crown className="w-3 h-3" />
                <span>Maha VIP ₹129 (MAHA20)</span>
              </button>
              <button
                type="button"
                onClick={() => onOpenPassPro('paid', 'pass_pro_annual')}
                className="px-2.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-600 text-slate-200 font-bold text-[11px] cursor-pointer"
              >
                Pass Pro ₹39
              </button>
            </div>
          )}
        </div>
      )}

      {!user && (
        <div className="text-[10px] text-slate-400 flex items-center gap-1">
          <LogIn className="w-3 h-3 text-teal-400" />
          <span>2 free fresh AI doubts + cached tricks daily after 10-second login.</span>
        </div>
      )}

      {activeEntry && (
        <div className="p-3.5 rounded-2xl bg-indigo-950/35 border border-indigo-400/40 text-xs text-slate-100 space-y-2.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-1.5 text-indigo-300 font-black">
              <Lightbulb className="w-3.5 h-3.5 text-amber-300" />
              <span>RailwayPrep AI Trick Tutor</span>
            </div>
            <div className="flex flex-wrap items-center gap-1.5 text-[10px] font-bold">
              {activeEntry.cached ? (
                <span className="px-2 py-0.5 rounded-full bg-emerald-500/20 border border-emerald-500/40 text-emerald-300">
                  ⚡ Instant Cached Bank
                </span>
              ) : (
                <span className="px-2 py-0.5 rounded-full bg-indigo-500/20 border border-indigo-400/40 text-indigo-200">
                  ✨ {activeEntry.model}
                </span>
              )}
              {activeEntry.remainingFresh !== null && (
                <span className="text-slate-400">
                  Fresh left today: {activeEntry.remainingFresh}
                </span>
              )}
            </div>
          </div>

          <div className="whitespace-pre-wrap leading-relaxed">{activeEntry.text}</div>

          <div className="pt-1 flex justify-end">
            <button
              type="button"
              onClick={handleSaveToMistakeNotebook}
              className={`px-3 py-1.5 rounded-lg text-[11px] font-bold inline-flex items-center gap-1.5 cursor-pointer transition-all border ${
                savedNote
                  ? 'bg-emerald-500/20 border-emerald-500/40 text-emerald-300'
                  : 'bg-slate-900/90 hover:bg-slate-800 border-indigo-400/35 text-indigo-200'
              }`}
            >
              {savedNote ? <Check className="w-3.5 h-3.5" /> : <BookmarkPlus className="w-3.5 h-3.5" />}
              <span>{savedNote ? 'Saved to Mistake Notebook ✓' : 'Save Trick to Mistake Notebook'}</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
