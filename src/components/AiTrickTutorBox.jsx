import React, { useState, useEffect } from 'react';
import {
  Crown,
  LogIn,
  Loader2,
  Lightbulb,
  BookmarkPlus,
  Check,
  Zap,
  Layers,
  Target,
  Volume2,
  Square,
  Send,
  MessageCircleQuestion,
} from 'lucide-react';
import { trackEvent } from '../utils/googleServices';
import {
  invokeAiMentor,
  saveTrickToMistakeNotebook,
  speakAiText,
  stopAiSpeech,
} from '../utils/aiMentorHelper';
import { AiFormattedText } from './QuestionContentRenderer';
import AiFeedbackBar from './AiFeedbackBar';

const QUICK_FOLLOWUPS = [
  'Step 2 aur simple samjhao',
  'Option elimination trick batao',
  'Isi pattern ka 1 aur practice MCQ do',
];

export default function AiTrickTutorBox({
  question = '',
  options = [],
  correctOption = '',
  userWrongOption = '',
  questionImage = null,
  timeSpentSeconds = 0,
  idealSeconds = 0,
  paceLabel = '',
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
  const [followupInput, setFollowupInput] = useState('');
  const [followupLoading, setFollowupLoading] = useState(false);
  const [followupReplies, setFollowupReplies] = useState([]);
  const [errorMsg, setErrorMsg] = useState('');
  const [limitHit, setLimitHit] = useState(false);
  const [savedNote, setSavedNote] = useState(false);
  const [speaking, setSpeaking] = useState(false);

  useEffect(() => {
    setResponsesByMode({});
    setFollowupReplies([]);
    setFollowupInput('');
    setErrorMsg('');
    setLimitHit(false);
    setSavedNote(false);
    setSelectedMode('shortcut');
    setSpeaking(false);
    stopAiSpeech();
    return () => stopAiSpeech();
  }, [question, userWrongOption]);

  const activeEntry = responsesByMode[`${selectedMode}_${lang}`] || null;

  const handleAskTutor = async (modeOverride = selectedMode) => {
    setSelectedMode(modeOverride);
    setErrorMsg('');
    setLimitHit(false);
    setSavedNote(false);
    stopAiSpeech();
    setSpeaking(false);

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
      const data = await invokeAiMentor({
        question,
        options,
        correctOption,
        userWrongOption: modeOverride === 'why_wrong' ? userWrongOption : '',
        questionImage: questionImage || undefined,
        timeSpentSeconds: Number(timeSpentSeconds || 0) || undefined,
        idealSeconds: Number(idealSeconds || 0) || undefined,
        paceLabel: paceLabel || undefined,
        topic,
        lang,
        mode: modeOverride,
      });

      if (data?.configured === false) {
        const fallbackText = fallbackHint
          ? `💡 **Quick Hint (Built-in):**\n${fallbackHint}\n\n(Note: Live custom AI explanations ke liye admin Supabase Secrets mein Free GEMINI_API_KEY add karein.)`
          : 'ℹ️ Admin Supabase Secrets mein Free GEMINI_API_KEY set hote hi live AI Hindi shortcuts yahan load honge.';
        setResponsesByMode((prev) => ({
          ...prev,
          [cacheKeyLocal]: { text: fallbackText, cached: false, model: 'built-in', remainingFresh: null, cacheKey: '' },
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
          fuzzyCached: Boolean(data.fuzzy_cached),
          cacheKey: data.cacheKey || '',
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
      if (err?.limitReached) setLimitHit(true);
      setErrorMsg(err?.message || 'AI Tutor load karne mein problem aayi.');
    } finally {
      setLoading(false);
    }
  };

  const handleFollowup = async (overrideQ = null) => {
    const fq = String(overrideQ ?? followupInput).trim();
    if (!fq || followupLoading || !activeEntry?.text) return;
    if (!user) {
      if (onOpenAuth) onOpenAuth('✨ Follow-up doubt puchhne ke liye login karein!');
      return;
    }
    if (!overrideQ) setFollowupInput('');
    setErrorMsg('');
    setLimitHit(false);
    setFollowupLoading(true);
    try {
      const data = await invokeAiMentor({
        mode: 'followup',
        question,
        correctOption,
        topic,
        lang,
        previousExplanation: activeEntry.text,
        followupQuery: fq,
        history: followupReplies.slice(-3).flatMap((f) => [
          { role: 'user', text: f.q },
          { role: 'assistant', text: f.a },
        ]),
      });
      if (!data?.ok || !data?.explanation) {
        throw new Error(data?.error || 'Follow-up answer nahi mil paaya.');
      }
      setFollowupReplies((prev) => [...prev, { q: fq, a: data.explanation, model: data.model }]);
    } catch (err) {
      if (err?.limitReached) setLimitHit(true);
      setErrorMsg(err?.message || 'Follow-up error');
    } finally {
      setFollowupLoading(false);
    }
  };

  const handleToggleSpeech = () => {
    if (!activeEntry?.text) return;
    if (speaking) {
      stopAiSpeech();
      setSpeaking(false);
    } else {
      setSpeaking(true);
      speakAiText(activeEntry.text, lang, () => setSpeaking(false));
      trackEvent('ai_tutor_audio_listen', { topic, lang });
    }
  };

  const handleSaveToMistakeNotebook = () => {
    if (!activeEntry?.text || !question) return;
    const ok = saveTrickToMistakeNotebook({
      question,
      options,
      correctOption,
      topic,
      subject,
      questionId,
      lang,
      fallbackHint,
      image: questionImage || null,
      aiText: activeEntry.text,
    });
    if (ok) setSavedNote(true);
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
            Free: 2/day + Cached • <span className="text-amber-300">Pro 15/day • VIP 50/day</span>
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
        <div className="p-3.5 rounded-2xl bg-indigo-950/35 border border-indigo-400/40 text-xs text-slate-100 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-1.5 text-indigo-300 font-black">
              <Lightbulb className="w-3.5 h-3.5 text-amber-300" />
              <span>RailwayPrep AI Trick Tutor</span>
            </div>
            <div className="flex flex-wrap items-center gap-1.5 text-[10px] font-bold">
              {activeEntry.cached ? (
                <span className="px-2 py-0.5 rounded-full bg-emerald-500/20 border border-emerald-500/40 text-emerald-300">
                  {activeEntry.fuzzyCached ? '⚡ Smart Matched Cache' : '⚡ Instant Cached Bank'}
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

          <AiFormattedText text={activeEntry.text} />

          <div className="pt-1 flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={handleToggleSpeech}
                className={`px-3 py-1.5 rounded-lg text-[11px] font-bold inline-flex items-center gap-1.5 cursor-pointer transition-all border ${
                  speaking
                    ? 'bg-amber-500/20 border-amber-400 text-amber-200'
                    : 'bg-slate-900/90 hover:bg-slate-800 border-slate-700 text-slate-200'
                }`}
              >
                {speaking ? <Square className="w-3 h-3 fill-amber-200" /> : <Volume2 className="w-3.5 h-3.5 text-teal-300" />}
                <span>{speaking ? 'Stop Audio' : 'सुनें (AI Voice)'}</span>
              </button>
              <AiFeedbackBar cacheKey={activeEntry.cacheKey} />
            </div>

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

          {/* Follow-up Doubt Section */}
          <div className="pt-2.5 border-t border-indigo-400/20 space-y-2">
            {followupReplies.map((fr, idx) => (
              <div key={idx} className="p-2.5 rounded-xl bg-slate-950/80 border border-slate-800 space-y-1.5">
                <div className="text-[11px] font-bold text-teal-300 flex items-center gap-1">
                  <MessageCircleQuestion className="w-3.5 h-3.5 shrink-0" />
                  <span>{fr.q}</span>
                </div>
                <AiFormattedText text={fr.a} className="text-[11px] text-slate-200" />
              </div>
            ))}

            <div className="flex flex-wrap gap-1.5">
              {QUICK_FOLLOWUPS.map((qf) => (
                <button
                  key={qf}
                  type="button"
                  disabled={followupLoading}
                  onClick={() => handleFollowup(qf)}
                  className="px-2 py-0.5 rounded-full bg-slate-950/90 hover:bg-slate-800 border border-slate-700/80 text-[10px] text-slate-300 hover:text-teal-300 cursor-pointer disabled:opacity-50"
                >
                  + {qf}
                </button>
              ))}
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleFollowup();
              }}
              className="flex items-center gap-1.5"
            >
              <input
                type="text"
                value={followupInput}
                onChange={(e) => setFollowupInput(e.target.value)}
                placeholder="Is step par koi follow-up doubt puchhein..."
                className="flex-1 px-2.5 py-1.5 rounded-lg bg-slate-950 border border-slate-800 text-[11px] text-white placeholder-slate-500 focus:outline-none focus:border-teal-500"
              />
              <button
                type="submit"
                disabled={followupLoading || !followupInput.trim()}
                className="px-2.5 py-1.5 rounded-lg bg-indigo-500 hover:bg-indigo-400 text-white text-[11px] font-bold inline-flex items-center gap-1 disabled:opacity-50 cursor-pointer shrink-0"
              >
                {followupLoading ? <Loader2 className="w-3 h-3 animate-spin" /> : <Send className="w-3 h-3" />}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
