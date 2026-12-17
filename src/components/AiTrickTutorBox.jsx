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
  FlaskConical,
  Sparkles,
  ThumbsUp,
  ThumbsDown,
} from 'lucide-react';
import { trackEvent } from '../utils/googleServices';
import {
  invokeAiMentor,
  requestNextExamVariant,
  requestTwinVerification,
  saveTrickToMistakeNotebook,
  speakAiText,
  stopAiSpeech,
  votePredictedQuestion,
} from '../utils/aiMentorHelper';
import { AiFormattedText } from './QuestionContentRenderer';
import AiFeedbackBar from './AiFeedbackBar';
import { MONETIZATION_CONFIG, resolvePassProCoupon } from '../config/monetizationConfig';

// Maha Pack offer price from the single pricing config (base price minus the
// MAHA20 coupon), so this label can never drift from the configured price.
const MAHA_OFFER_PRICE = resolvePassProCoupon(
  'MAHA20',
  MONETIZATION_CONFIG.payments.plans.maha_pack_vip.price,
).finalPrice;

const QUICK_FOLLOWUPS = [
  'Explain Step 2 in simpler terms.',
  'Show me the option-elimination shortcut.',
  'Give me one more practice MCQ based on the same pattern.',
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
  targetExam = 'all',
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
  const [twinLoading, setTwinLoading] = useState(false);
  const [twinData, setTwinData] = useState(null);
  const [twinSelected, setTwinSelected] = useState(null);
  const [variantLoading, setVariantLoading] = useState(false);
  const [variantData, setVariantData] = useState(null);
  const [variantSelected, setVariantSelected] = useState(null);
  const [variantVote, setVariantVote] = useState(0);
  const [errorMsg, setErrorMsg] = useState('');
  const [limitHit, setLimitHit] = useState(false);
  const [savedNote, setSavedNote] = useState(false);
  const [speaking, setSpeaking] = useState(false);

  useEffect(() => {
    setResponsesByMode({});
    setFollowupReplies([]);
    setFollowupInput('');
    setTwinData(null);
    setTwinSelected(null);
    setVariantData(null);
    setVariantSelected(null);
    setVariantVote(0);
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
      if (onOpenAuth) onOpenAuth('Please sign in with a free account to use the AI Trick Tutor.');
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
        questionUid: questionId || undefined,
        subject: subject || undefined,
        topic,
        lang,
        mode: modeOverride,
      });

      if (data?.configured === false) {
        const fallbackText = fallbackHint
          ? `**Quick Hint:**\n${fallbackHint}\n\n(This feature is being set up. Please try again shortly for a personalised AI explanation.)`
          : 'This feature is being set up. Please try again shortly.';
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
          personalNudge: data.personalNudge || '',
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
      setErrorMsg(err?.message || 'We could not load the AI Tutor. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleFollowup = async (overrideQ = null) => {
    const fq = String(overrideQ ?? followupInput).trim();
    if (!fq || followupLoading || !activeEntry?.text) return;
    if (!user) {
      if (onOpenAuth) onOpenAuth('Please sign in to ask a follow-up question.');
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
        throw new Error(data?.error || 'We could not obtain a follow-up answer. Please try again.');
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

  const handleTwinCheck = async () => {
    if (twinLoading) return;
    if (!user) {
      if (onOpenAuth) onOpenAuth('Please sign in with a free account to use the 15-second Twin Verification.');
      return;
    }
    setErrorMsg('');
    setLimitHit(false);
    setTwinLoading(true);
    setTwinSelected(null);
    try {
      const res = await requestTwinVerification({
        question,
        correctOption,
        topic,
        lang,
      });
      if (!res?.ok || !res?.twinMcq) {
        throw new Error(res?.error || 'Could not generate twin check');
      }
      setTwinData(res.twinMcq);
      trackEvent('ai_twin_check_generated', { topic });
    } catch (err) {
      if (err?.limitReached) setLimitHit(true);
      setErrorMsg(err?.message || 'Twin check error');
    } finally {
      setTwinLoading(false);
    }
  };

  const handleTwinPick = (idx) => {
    if (twinSelected !== null || !twinData) return;
    setTwinSelected(idx);
    if (idx !== Number(twinData.correctIndex)) {
      // Auto-add missed twin verification to SM-2 Mistake Notebook for Day-1 spaced repetition
      saveTrickToMistakeNotebook({
        question: twinData.question,
        options: twinData.options || [],
        correctIndex: Number(twinData.correctIndex || 0),
        topic,
        subject: subject || topic,
        lang,
        fallbackHint: twinData.quickWhy || '',
        aiText: twinData.quickWhy || activeEntry?.text || '',
      });
      setSavedNote(true);
    }
  };

  const handleGenerateNextVariant = async (forceFresh = false) => {
    if (variantLoading) return;
    if (!user) {
      if (onOpenAuth) onOpenAuth('Please sign in with a free account to solve the harder 2026 variant.');
      return;
    }
    setErrorMsg('');
    setLimitHit(false);
    setVariantLoading(true);
    setVariantSelected(null);
    setVariantVote(0);
    try {
      const res = await requestNextExamVariant({
        question,
        options,
        correctOption,
        subject: subject || 'General Science',
        topic,
        targetExam,
        questionUid: questionId || '',
        lang,
        forceFresh,
      });
      if (!res?.ok || !res?.variantQuestion) {
        throw new Error(res?.error || 'Could not build harder 2026 variant');
      }
      setVariantData(res.variantQuestion);
      trackEvent('ai_next_variant_generated', { topic, target_exam: targetExam });
    } catch (err) {
      if (err?.limitReached) setLimitHit(true);
      setErrorMsg(err?.message || 'Next variant error');
    } finally {
      setVariantLoading(false);
    }
  };

  const handleVoteVariant = async (v) => {
    if (!variantData?.predictedDbId) return;
    setVariantVote(v);
    await votePredictedQuestion(variantData.predictedDbId, v);
  };

  const modeTabs = [
    { id: 'shortcut', label: '5-Sec Trick', icon: Zap },
    { id: 'basic', label: 'Basic Step-by-Step', icon: Layers },
    ...(userWrongOption ? [{ id: 'why_wrong', label: 'Why My Choice Wrong?', icon: Target }] : []),
  ];

  return (
    <div className="rp-tool-a pt-2 space-y-2.5">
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
                <span>Maha VIP ₹{MAHA_OFFER_PRICE} (MAHA20)</span>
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
                  {activeEntry.fuzzyCached ? 'Smart matched (cached)' : 'Instant (cached)'}
                </span>
              ) : (
                <span className="px-2 py-0.5 rounded-full bg-indigo-500/20 border border-indigo-400/40 text-indigo-200">
                  {activeEntry.model}
                </span>
              )}
              {activeEntry.remainingFresh !== null && (
                <span className="text-slate-400">
                  Fresh left today: {activeEntry.remainingFresh}
                </span>
              )}
            </div>
          </div>

          {activeEntry.personalNudge && (
            <div className="p-2.5 rounded-xl bg-amber-500/15 border border-amber-400/40 text-[11px] font-semibold text-amber-200 leading-snug">
              {activeEntry.personalNudge}
            </div>
          )}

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
                <span>{speaking ? 'Stop Audio' : 'Listen'}</span>
              </button>
              <button
                type="button"
                disabled={twinLoading}
                onClick={handleTwinCheck}
                className="px-2.5 py-1.5 rounded-lg bg-teal-500/15 hover:bg-teal-500/25 border border-teal-400/40 text-teal-200 text-[11px] font-bold inline-flex items-center gap-1 cursor-pointer disabled:opacity-60"
                title="Test yourself with 1 changed-number verification MCQ"
              >
                {twinLoading ? <Loader2 className="w-3 h-3 animate-spin" /> : <FlaskConical className="w-3 h-3" />}
                <span>15s Twin Check</span>
              </button>
              <button
                type="button"
                disabled={variantLoading}
                onClick={() => handleGenerateNextVariant(false)}
                className="px-2.5 py-1.5 rounded-lg bg-amber-500/15 hover:bg-amber-500/25 border border-amber-400/40 text-amber-200 text-[11px] font-bold inline-flex items-center gap-1 cursor-pointer disabled:opacity-60"
                title="Practice an unseen tougher 2026/27 exam-pattern twist"
              >
                {variantLoading ? <Loader2 className="w-3 h-3 animate-spin" /> : <Sparkles className="w-3 h-3" />}
                <span>Harder 2026 Variant</span>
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

          {twinData && (
            <div className="p-3 rounded-xl bg-slate-950/90 border border-teal-500/40 space-y-2">
              <div className="text-[11px] font-black text-teal-300 flex items-center justify-between">
                <span>15-Second Concept Check (same trick, new numbers)</span>
                {twinSelected !== null && (
                  <span className={twinSelected === twinData.correctIndex ? 'text-emerald-300' : 'text-rose-300'}>
                    {twinSelected === twinData.correctIndex ? 'Correct — concept locked' : 'Incorrect — saved to your Mistake Diary'}
                  </span>
                )}
              </div>
              <AiFormattedText text={twinData.question} className="text-[11px] text-white" />
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                {(twinData.options || []).map((opt, idx) => {
                  const isCorrect = idx === twinData.correctIndex;
                  const picked = twinSelected === idx;
                  const cls =
                    twinSelected === null
                      ? 'bg-slate-900 hover:bg-slate-800 border-slate-700 text-slate-200'
                      : isCorrect
                      ? 'bg-emerald-500/20 border-emerald-400 text-emerald-200 font-bold'
                      : picked
                      ? 'bg-rose-500/20 border-rose-400 text-rose-200'
                      : 'bg-slate-900/50 border-slate-800 text-slate-500';
                  return (
                    <button
                      key={idx}
                      type="button"
                      disabled={twinSelected !== null}
                      onClick={() => handleTwinPick(idx)}
                      className={`p-2 rounded-lg border text-left text-[11px] cursor-pointer transition-colors ${cls}`}
                    >
                      <span className="font-black mr-1">{String.fromCharCode(65 + idx)})</span>
                      <span>{opt}</span>
                    </button>
                  );
                })}
              </div>
              {twinSelected !== null && twinData.quickWhy && (
                <div className="text-[11px] text-slate-300 pt-1 border-t border-slate-800">
                  <AiFormattedText text={twinData.quickWhy} />
                </div>
              )}
            </div>
          )}

          {variantData && (
            <div className="p-3.5 rounded-xl bg-slate-950/95 border border-amber-400/45 space-y-2.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-[11px] font-black text-amber-300">
                  Next-exam 2026/27 unseen variant ({variantData.difficulty || 'hard'})
                </span>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    disabled={variantLoading}
                    onClick={() => handleGenerateNextVariant(true)}
                    className="px-2 py-0.5 rounded bg-slate-900 hover:bg-slate-800 border border-slate-700 text-[10px] text-slate-300 font-bold cursor-pointer"
                  >
                    ↻ New Twist
                  </button>
                </div>
              </div>
              <AiFormattedText
                text={variantData.question?.[lang] || variantData.question?.en || variantData.question?.hi || ''}
                className="text-xs text-white"
              />
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                {(variantData.options?.[lang] || variantData.options?.en || variantData.options?.hi || []).map((opt, idx) => {
                  const isCorrect = idx === variantData.correctIndex;
                  const picked = variantSelected === idx;
                  const cls =
                    variantSelected === null
                      ? 'bg-slate-900 hover:bg-slate-800 border-slate-700 text-slate-200'
                      : isCorrect
                      ? 'bg-emerald-500/20 border-emerald-400 text-emerald-200 font-bold'
                      : picked
                      ? 'bg-rose-500/20 border-rose-400 text-rose-200'
                      : 'bg-slate-900/50 border-slate-800 text-slate-500';
                  return (
                    <button
                      key={idx}
                      type="button"
                      disabled={variantSelected !== null}
                      onClick={() => setVariantSelected(idx)}
                      className={`p-2 rounded-lg border text-left text-[11px] cursor-pointer transition-colors ${cls}`}
                    >
                      <span className="font-black mr-1">{String.fromCharCode(65 + idx)})</span>
                      <span>{opt}</span>
                    </button>
                  );
                })}
              </div>
              {variantSelected !== null && (
                <div className="space-y-2 pt-1.5 border-t border-slate-800">
                  <AiFormattedText
                    text={variantData.solution?.[lang] || variantData.solution?.en || variantData.solution?.hi || ''}
                    className="text-[11px] text-slate-200"
                  />
                  {variantData.predictedDbId && (
                    <div className="flex items-center justify-between text-[10px] text-slate-400">
                      <span>Added to RailwayPrep Unseen Mock Pool! Rate question quality:</span>
                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => handleVoteVariant(1)}
                          className={`px-2 py-0.5 rounded border cursor-pointer inline-flex items-center gap-1 ${
                            variantVote === 1 ? 'bg-emerald-500/25 border-emerald-400 text-emerald-200' : 'border-slate-700'
                          }`}
                        >
                          <ThumbsUp className="w-3 h-3" />
                          <span>Good Exam Level</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => handleVoteVariant(-1)}
                          className={`px-2 py-0.5 rounded border cursor-pointer inline-flex items-center gap-1 ${
                            variantVote === -1 ? 'bg-rose-500/25 border-rose-400 text-rose-200' : 'border-slate-700'
                          }`}
                        >
                          <ThumbsDown className="w-3 h-3" />
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
          )}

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
                placeholder="Ask a follow-up question about this step..."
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
