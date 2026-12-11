import React, { useState, useEffect } from 'react';
import {
  Camera,
  Upload,
  Sparkles,
  Loader2,
  Crown,
  LogIn,
  Volume2,
  Square,
  BookmarkPlus,
  Check,
  Globe,
  Trash2,
  RotateCw,
  Crop,
  Send,
  MessageCircleQuestion,
  Mic,
  MicOff,
  FlaskConical,
} from 'lucide-react';
import { trackEvent } from '../utils/googleServices';
import {
  compressImageToBase64,
  invokeAiMentor,
  isSpeechRecognitionSupported,
  requestTwinVerification,
  saveTrickToMistakeNotebook,
  speakAiText,
  startVoiceRecognition,
  stopAiSpeech,
  transformDataUrlToBase64,
} from '../utils/aiMentorHelper';
import { AiFormattedText } from './QuestionContentRenderer';
import AiFeedbackBar from './AiFeedbackBar';

export default function PhotoDoubtSolverPanel({
  user = null,
  hasPassPro = false,
  onOpenAuth = null,
  onOpenPassPro = null,
}) {
  const [sourceDataUrl, setSourceDataUrl] = useState('');
  const [previewUrl, setPreviewUrl] = useState('');
  const [imageB64, setImageB64] = useState('');
  const [mimeType, setMimeType] = useState('image/jpeg');
  const [rotationDeg, setRotationDeg] = useState(0);
  const [cropMode, setCropMode] = useState(false);
  const [cropBox, setCropBox] = useState({ top: 0, bottom: 0, left: 0, right: 0 });
  const [caption, setCaption] = useState('');
  const [lang, setLang] = useState('hi');
  const [loading, setLoading] = useState(false);
  const [answer, setAnswer] = useState('');
  const [structuredMcq, setStructuredMcq] = useState(null);
  const [cacheKey, setCacheKey] = useState('');
  const [modelUsed, setModelUsed] = useState('');
  const [remainingFresh, setRemainingFresh] = useState(null);
  const [errorMsg, setErrorMsg] = useState('');
  const [limitHit, setLimitHit] = useState(false);
  const [speaking, setSpeaking] = useState(false);
  const [savedNote, setSavedNote] = useState(false);
  const [followupInput, setFollowupInput] = useState('');
  const [followupLoading, setFollowupLoading] = useState(false);
  const [followupReplies, setFollowupReplies] = useState([]);
  const [listeningHint, setListeningHint] = useState(false);
  const [twinLoading, setTwinLoading] = useState(false);
  const [twinData, setTwinData] = useState(null);
  const [twinSelected, setTwinSelected] = useState(null);
  const stopHintVoiceRef = React.useRef(null);

  useEffect(() => () => {
    stopAiSpeech();
    stopHintVoiceRef.current?.();
  }, []);

  const applyTransform = async (baseUrl, nextRot, nextCrop) => {
    if (!baseUrl) return;
    const cropRect = {
      x: nextCrop.left / 100,
      y: nextCrop.top / 100,
      w: Math.max(0.15, (100 - nextCrop.left - nextCrop.right) / 100),
      h: Math.max(0.15, (100 - nextCrop.top - nextCrop.bottom) / 100),
    };
    const res = await transformDataUrlToBase64(baseUrl, {
      rotationDeg: nextRot,
      cropRect,
      maxWidth: 1024,
      quality: 0.85,
    });
    setPreviewUrl(res.dataUrl);
    setImageB64(res.base64);
    setMimeType(res.mimeType);
  };

  const handleFilePick = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setErrorMsg('');
    setAnswer('');
    setStructuredMcq(null);
    setCacheKey('');
    setFollowupReplies([]);
    setTwinData(null);
    setTwinSelected(null);
    setLimitHit(false);
    setSavedNote(false);
    setRotationDeg(0);
    setCropBox({ top: 0, bottom: 0, left: 0, right: 0 });
    setCropMode(false);
    try {
      const compressed = await compressImageToBase64(file, 1400, 0.88);
      setSourceDataUrl(compressed.dataUrl);
      setPreviewUrl(compressed.dataUrl);
      setImageB64(compressed.base64);
      setMimeType(compressed.mimeType);
    } catch (err) {
      setErrorMsg(err?.message || 'Could not process selected photo.');
    }
  };

  const handleRotate = async () => {
    if (!sourceDataUrl) return;
    const nextRot = (rotationDeg + 90) % 360;
    setRotationDeg(nextRot);
    await applyTransform(sourceDataUrl, nextRot, cropBox);
  };

  const handleCropChange = async (edge, val) => {
    const num = Math.max(0, Math.min(40, Number(val) || 0));
    const nextCrop = { ...cropBox, [edge]: num };
    setCropBox(nextCrop);
    if (sourceDataUrl) {
      await applyTransform(sourceDataUrl, rotationDeg, nextCrop);
    }
  };

  const handleSolvePhoto = async () => {
    setErrorMsg('');
    setLimitHit(false);
    setSavedNote(false);
    setFollowupReplies([]);
    stopAiSpeech();
    setSpeaking(false);

    if (!user) {
      if (onOpenAuth) onOpenAuth('📸 AI Camera Doubt Solver use karne ke liye free account login karein!');
      return;
    }
    if (!imageB64) {
      setErrorMsg('Pehle kisi Maths, Science ya PYQ question ki clear photo upload / capture karein.');
      return;
    }

    setLoading(true);
    try {
      const data = await invokeAiMentor({
        mode: 'photo_doubt',
        imageBase64: imageB64,
        imageMimeType: mimeType,
        question: caption,
        lang,
      });

      if (data?.configured === false) {
        setAnswer('ℹ️ Camera Photo Doubt Solver abhi setup pending hai — Supabase Secrets mein Free GEMINI_API_KEY add hote hi live kaam karega.');
        return;
      }
      if (!data?.ok || !data?.explanation) {
        throw new Error(data?.error || 'Could not read image clearly');
      }

      setAnswer(data.explanation);
      setStructuredMcq(data.structuredMcq || null);
      setCacheKey(data.cacheKey || '');
      setModelUsed(data.cached ? '⚡ Instant Cached' : data.model || 'gemini-flash');
      if (typeof data.remaining_fresh === 'number') {
        setRemainingFresh(data.remaining_fresh);
      }
      trackEvent('ai_photo_doubt_solved', {
        tier: data.tier || (hasPassPro ? 'vip' : 'free'),
        cached: Boolean(data.cached),
      });
    } catch (err) {
      if (err?.limitReached) setLimitHit(true);
      setErrorMsg(err?.message || 'Photo solve karne mein samasya aayi.');
    } finally {
      setLoading(false);
    }
  };

  const handleFollowup = async (e) => {
    e.preventDefault();
    const fq = followupInput.trim();
    if (!fq || followupLoading || !answer) return;
    if (!user) {
      if (onOpenAuth) onOpenAuth('✨ Follow-up puchhne ke liye login karein!');
      return;
    }
    setFollowupInput('');
    setErrorMsg('');
    setFollowupLoading(true);
    try {
      const data = await invokeAiMentor({
        mode: 'followup',
        question: structuredMcq?.question || caption || 'Uploaded Photo Question',
        topic: structuredMcq?.topic || 'AI Photo Doubt',
        lang,
        previousExplanation: answer,
        followupQuery: fq,
        history: followupReplies.slice(-3).flatMap((f) => [
          { role: 'user', text: f.q },
          { role: 'assistant', text: f.a },
        ]),
      });
      if (!data?.ok || !data?.explanation) {
        throw new Error(data?.error || 'Follow-up response nahi mil paaya.');
      }
      setFollowupReplies((prev) => [...prev, { q: fq, a: data.explanation }]);
    } catch (err) {
      if (err?.limitReached) setLimitHit(true);
      setErrorMsg(err?.message || 'Follow-up solve karne mein samasya aayi.');
    } finally {
      setFollowupLoading(false);
    }
  };

  const handleToggleAudio = () => {
    if (!answer) return;
    if (speaking) {
      stopAiSpeech();
      setSpeaking(false);
    } else {
      setSpeaking(true);
      speakAiText(answer, lang, () => setSpeaking(false));
    }
  };

  const handleSaveMistake = () => {
    if (!answer) return;
    const ok = saveTrickToMistakeNotebook({
      question:
        structuredMcq?.question ||
        caption.trim() ||
        `Photo Doubt (${new Date().toLocaleDateString('en-IN')})`,
      options: Array.isArray(structuredMcq?.options) ? structuredMcq.options : [],
      correctIndex:
        Number.isFinite(Number(structuredMcq?.correctIndex)) ? Number(structuredMcq.correctIndex) : 0,
      topic: structuredMcq?.topic || 'AI Photo Doubt',
      subject: structuredMcq?.subject || 'Maths & Science Photo Doubt',
      lang,
      aiText: answer,
    });
    if (ok) setSavedNote(true);
  };

  const handlePhotoTwinCheck = async () => {
    const qText = structuredMcq?.question || caption.trim() || answer.slice(0, 260);
    if (!qText || twinLoading) return;
    if (!user) {
      if (onOpenAuth) onOpenAuth('🧪 Twin Verification ke liye free login karein!');
      return;
    }
    setTwinLoading(true);
    setTwinSelected(null);
    setErrorMsg('');
    try {
      const correctOpt =
        Array.isArray(structuredMcq?.options) && Number.isFinite(Number(structuredMcq?.correctIndex))
          ? structuredMcq.options[structuredMcq.correctIndex] || ''
          : '';
      const res = await requestTwinVerification({
        question: qText,
        correctOption: correctOpt,
        topic: structuredMcq?.topic || 'Railway Doubt',
        lang,
      });
      if (!res?.ok || !res?.twinMcq) {
        throw new Error(res?.error || 'Could not generate 15-sec check');
      }
      setTwinData(res.twinMcq);
    } catch (err) {
      if (err?.limitReached) setLimitHit(true);
      setErrorMsg(err?.message || 'Twin check error');
    } finally {
      setTwinLoading(false);
    }
  };

  const handlePhotoTwinPick = (idx) => {
    if (twinSelected !== null || !twinData) return;
    setTwinSelected(idx);
    if (idx !== Number(twinData.correctIndex)) {
      saveTrickToMistakeNotebook({
        question: twinData.question,
        options: twinData.options || [],
        correctIndex: Number(twinData.correctIndex || 0),
        topic: structuredMcq?.topic || 'Photo Twin Check',
        subject: structuredMcq?.subject || 'Maths & Science Photo Doubt',
        lang,
        fallbackHint: twinData.quickWhy || '',
        aiText: twinData.quickWhy || answer,
      });
      setSavedNote(true);
    }
  };

  return (
    <div className="rounded-3xl bg-slate-900/75 border border-indigo-500/30 p-4 sm:p-8 shadow-2xl space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-800">
        <div>
          <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-indigo-500/15 border border-indigo-400/35 text-indigo-300 text-[10px] font-black uppercase mb-1.5">
            <Sparkles className="w-3 h-3 text-amber-300" />
            <span>Multimodal AI Camera Tutor • Auto-Zoom &amp; Python Verified</span>
          </div>
          <h2 className="text-xl sm:text-2xl font-black text-white flex items-center gap-2">
            <Camera className="w-6 h-6 text-teal-400" />
            <span>AI Photo / Book Screenshot Doubt Solver</span>
          </h2>
          <p className="text-xs text-slate-400 mt-1">
            YCT / Rukmini किताब, नोटबुक या PDF के किसी भी कठिन सवाल की फ़ोटो अपलोड, Rotate व Crop करें — 5 सेकंड में स्टेप-बाय-स्टेप समाधान व Playable MCQ पाएं।
          </p>
        </div>

        <button
          type="button"
          onClick={() => setLang((l) => (l === 'hi' ? 'en' : 'hi'))}
          className="px-3.5 py-2 rounded-xl bg-slate-950 border border-slate-700 text-xs font-black text-teal-300 inline-flex items-center gap-1.5 cursor-pointer self-start"
        >
          <Globe className="w-3.5 h-3.5" />
          <span>{lang === 'hi' ? 'Hinglish / हिंदी' : 'English'}</span>
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-5 space-y-4">
          <label className="block p-5 rounded-2xl border-2 border-dashed border-indigo-400/40 hover:border-teal-400/70 bg-slate-950/70 text-center cursor-pointer transition-all">
            <input
              type="file"
              accept="image/*"
              capture="environment"
              onChange={handleFilePick}
              className="hidden"
            />
            {previewUrl ? (
              <div className="space-y-3">
                <img
                  src={previewUrl}
                  alt="Uploaded doubt preview"
                  className="max-h-60 max-w-full w-auto mx-auto rounded-xl border border-slate-700 object-contain"
                />
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-slate-800 text-xs font-bold text-teal-300">
                  <Upload className="w-3.5 h-3.5" />
                  <span>Change Photo</span>
                </span>
              </div>
            ) : (
              <div className="space-y-2 py-4">
                <div className="w-12 h-12 rounded-2xl bg-indigo-500/15 border border-indigo-400/35 text-indigo-300 flex items-center justify-center mx-auto">
                  <Camera className="w-6 h-6" />
                </div>
                <div className="text-sm font-black text-white">Tap to Take Photo or Upload Screenshot</div>
                <p className="text-[11px] text-slate-400">
                  Auto-compresses on mobile for fast train/4G upload
                </p>
              </div>
            )}
          </label>

          {previewUrl && (
            <div className="p-3 rounded-2xl bg-slate-950/80 border border-slate-800 space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={handleRotate}
                  className="px-3 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-700 text-[11px] font-bold text-slate-200 inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <RotateCw className="w-3.5 h-3.5 text-teal-300" />
                  <span>Rotate 90°</span>
                </button>
                <button
                  type="button"
                  onClick={() => setCropMode((c) => !c)}
                  className={`px-3 py-1.5 rounded-lg border text-[11px] font-bold inline-flex items-center gap-1.5 cursor-pointer ${
                    cropMode
                      ? 'bg-indigo-500/25 border-indigo-400 text-indigo-200'
                      : 'bg-slate-900 hover:bg-slate-800 border-slate-700 text-slate-200'
                  }`}
                >
                  <Crop className="w-3.5 h-3.5 text-amber-300" />
                  <span>{cropMode ? 'Hide Trim' : 'Trim Margins'}</span>
                </button>
              </div>

              {cropMode && (
                <div className="grid grid-cols-2 gap-2 text-[10px] text-slate-400 pt-1">
                  {['top', 'bottom', 'left', 'right'].map((edge) => (
                    <label key={edge} className="space-y-0.5">
                      <div className="flex justify-between capitalize">
                        <span>Trim {edge}</span>
                        <span className="text-teal-300 font-bold">{cropBox[edge]}%</span>
                      </div>
                      <input
                        type="range"
                        min="0"
                        max="38"
                        value={cropBox[edge]}
                        onChange={(e) => handleCropChange(edge, e.target.value)}
                        className="w-full accent-teal-400 cursor-pointer"
                      />
                    </label>
                  ))}
                </div>
              )}
            </div>
          )}

          <div className="flex items-center gap-2">
            <input
              type="text"
              value={caption}
              onChange={(e) => setCaption(e.target.value)}
              placeholder={listeningHint ? 'Sun raha hoon... apna hint boliye' : 'Optional hint: e.g., Find x, or explain C9 method...'}
              className="flex-1 px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-teal-500"
            />
            {isSpeechRecognitionSupported() && (
              <button
                type="button"
                onClick={() => {
                  if (listeningHint) {
                    stopHintVoiceRef.current?.();
                    stopHintVoiceRef.current = null;
                    setListeningHint(false);
                    return;
                  }
                  setErrorMsg('');
                  setListeningHint(true);
                  stopHintVoiceRef.current = startVoiceRecognition({
                    lang,
                    onInterim: (t) => setCaption(t),
                    onFinal: (t) => setCaption(t),
                    onError: (msg) => setErrorMsg(msg),
                    onEnd: () => {
                      setListeningHint(false);
                      stopHintVoiceRef.current = null;
                    },
                  });
                }}
                title={listeningHint ? 'Stop Mic' : 'Speak hint with Mic'}
                className={`p-2.5 rounded-xl border cursor-pointer shrink-0 ${
                  listeningHint
                    ? 'bg-rose-500 border-rose-400 text-white animate-pulse'
                    : 'bg-slate-950 hover:bg-slate-800 border-slate-700 text-teal-300'
                }`}
              >
                {listeningHint ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
              </button>
            )}
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={loading}
              onClick={handleSolvePhoto}
              className="flex-1 py-3 rounded-xl bg-gradient-to-r from-indigo-500 via-purple-500 to-teal-500 hover:brightness-110 text-white font-black text-xs sm:text-sm inline-flex items-center justify-center gap-2 shadow-lg cursor-pointer disabled:opacity-60"
            >
              {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4 text-amber-300" />}
              <span>{loading ? 'Reading Image & Solving...' : 'Solve Photo Doubt Now'}</span>
            </button>
            {previewUrl && (
              <button
                type="button"
                onClick={() => {
                  setSourceDataUrl('');
                  setPreviewUrl('');
                  setImageB64('');
                  setAnswer('');
                  setStructuredMcq(null);
                  setFollowupReplies([]);
                }}
                aria-label="Clear photo"
                className="p-3 rounded-xl bg-slate-950 border border-slate-800 text-slate-400 hover:text-rose-300 cursor-pointer"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            )}
          </div>

          {!user && (
            <div className="p-3 rounded-xl bg-slate-950 border border-slate-800 text-[11px] text-slate-300 flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5">
                <LogIn className="w-3.5 h-3.5 text-teal-400" />
                <span>Login karke roz 2 Free AI doubts + Camera Solver payein.</span>
              </span>
              {onOpenAuth && (
                <button
                  type="button"
                  onClick={() => onOpenAuth('📸 AI Photo Doubt Solver ke liye 1-Click Login karein!')}
                  className="px-2.5 py-1 rounded-lg bg-teal-500 text-slate-950 font-black text-[11px] cursor-pointer shrink-0"
                >
                  Login
                </button>
              )}
            </div>
          )}
        </div>

        <div className="lg:col-span-7 space-y-3">
          {errorMsg && (
            <div className="p-4 rounded-2xl bg-amber-950/40 border border-amber-500/40 text-xs text-amber-200 space-y-2.5">
              <div>{errorMsg}</div>
              {limitHit && onOpenPassPro && (
                <button
                  type="button"
                  onClick={() => onOpenPassPro('paid', 'maha_pack_vip')}
                  className="px-4 py-2 rounded-xl bg-amber-400 text-slate-950 font-black text-xs inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <Crown className="w-3.5 h-3.5" />
                  <span>Unlock Maha Pack VIP ₹129 (MAHA20)</span>
                </button>
              )}
            </div>
          )}

          {answer ? (
            <div className="p-5 rounded-2xl bg-slate-950/90 border border-indigo-400/40 space-y-3.5 text-xs sm:text-sm text-slate-100">
              <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-slate-800">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-black text-indigo-300">✨ AI Step-by-Step Solution</span>
                  {structuredMcq?.subject && (
                    <span className="px-2 py-0.5 rounded-full bg-teal-500/15 border border-teal-500/35 text-teal-300 text-[10px] font-bold">
                      {structuredMcq.subject} • {structuredMcq.topic}
                    </span>
                  )}
                </div>
                <div className="flex items-center gap-2">
                  {modelUsed && (
                    <span className="px-2 py-0.5 rounded-full bg-indigo-500/20 text-indigo-200 text-[10px] font-bold">
                      {modelUsed}
                    </span>
                  )}
                  {remainingFresh !== null && (
                    <span className="text-[10px] text-slate-400 font-bold">
                      Fresh left: {remainingFresh}
                    </span>
                  )}
                </div>
              </div>

              <AiFormattedText text={answer} className="text-xs sm:text-sm" />

              <div className="pt-2 flex flex-wrap items-center justify-between gap-2 border-t border-slate-800/80">
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={handleToggleAudio}
                    className="px-3 py-1.5 rounded-lg bg-slate-900 border border-slate-700 text-xs font-bold text-slate-200 inline-flex items-center gap-1.5 cursor-pointer"
                  >
                    {speaking ? <Square className="w-3 h-3 fill-amber-300 text-amber-300" /> : <Volume2 className="w-3.5 h-3.5 text-teal-300" />}
                    <span>{speaking ? 'Stop Audio' : 'सुनें (AI Voice)'}</span>
                  </button>
                  <button
                    type="button"
                    disabled={twinLoading}
                    onClick={handlePhotoTwinCheck}
                    className="px-3 py-1.5 rounded-lg bg-teal-500/15 hover:bg-teal-500/25 border border-teal-400/40 text-xs font-bold text-teal-200 inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-60"
                  >
                    {twinLoading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <FlaskConical className="w-3.5 h-3.5" />}
                    <span>15s Twin Check</span>
                  </button>
                  <AiFeedbackBar cacheKey={cacheKey} />
                </div>

                <button
                  type="button"
                  onClick={handleSaveMistake}
                  className={`px-3 py-1.5 rounded-lg border text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer ${
                    savedNote
                      ? 'bg-emerald-500/20 border-emerald-500/40 text-emerald-300'
                      : 'bg-slate-900 border-indigo-400/35 text-indigo-200'
                  }`}
                >
                  {savedNote ? <Check className="w-3.5 h-3.5" /> : <BookmarkPlus className="w-3.5 h-3.5" />}
                  <span>
                    {savedNote
                      ? 'Saved as Playable Mistake ✓'
                      : structuredMcq?.options?.length
                      ? 'Save Extracted MCQ to Diary'
                      : 'Save to Mistake Notebook'}
                  </span>
                </button>
              </div>

              {/* 15-Sec Verification Check */}
              {twinData && (
                <div className="p-3.5 rounded-xl bg-slate-900/95 border border-teal-500/40 space-y-2">
                  <div className="flex items-center justify-between text-xs font-black text-teal-300">
                    <span>🧪 15-Sec Concept Check</span>
                    {twinSelected !== null && (
                      <span className={twinSelected === twinData.correctIndex ? 'text-emerald-300' : 'text-rose-300'}>
                        {twinSelected === twinData.correctIndex ? '✅ Concept Clear!' : '❌ Added to SM-2 Diary'}
                      </span>
                    )}
                  </div>
                  <AiFormattedText text={twinData.question} className="text-xs text-white" />
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                    {(twinData.options || []).map((opt, idx) => {
                      const isCorrect = idx === twinData.correctIndex;
                      const picked = twinSelected === idx;
                      const cls =
                        twinSelected === null
                          ? 'bg-slate-950 hover:bg-slate-800 border-slate-700 text-slate-200'
                          : isCorrect
                          ? 'bg-emerald-500/20 border-emerald-400 text-emerald-200 font-bold'
                          : picked
                          ? 'bg-rose-500/20 border-rose-400 text-rose-200'
                          : 'bg-slate-950/50 border-slate-800 text-slate-400';
                      return (
                        <button
                          key={idx}
                          type="button"
                          disabled={twinSelected !== null}
                          onClick={() => handlePhotoTwinPick(idx)}
                          className={`p-2 rounded-lg border text-left text-xs cursor-pointer transition-colors ${cls}`}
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

              {/* Follow-up Question on Solved Image */}
              <div className="pt-2.5 border-t border-slate-800/80 space-y-2">
                {followupReplies.map((fr, idx) => (
                  <div key={idx} className="p-3 rounded-xl bg-slate-900/90 border border-slate-800 space-y-1.5">
                    <div className="text-[11px] font-bold text-teal-300 flex items-center gap-1">
                      <MessageCircleQuestion className="w-3.5 h-3.5 shrink-0" />
                      <span>{fr.q}</span>
                    </div>
                    <AiFormattedText text={fr.a} className="text-xs text-slate-200" />
                  </div>
                ))}

                <form onSubmit={handleFollowup} className="flex items-center gap-2">
                  <input
                    type="text"
                    value={followupInput}
                    onChange={(e) => setFollowupInput(e.target.value)}
                    placeholder="Is solution par koi follow-up doubt puchhein (e.g., Step 2 kaise aaya?)"
                    className="flex-1 px-3 py-2 rounded-xl bg-slate-900 border border-slate-800 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-teal-500"
                  />
                  <button
                    type="submit"
                    disabled={followupLoading || !followupInput.trim()}
                    className="px-3 py-2 rounded-xl bg-indigo-500 hover:bg-indigo-400 text-white text-xs font-bold inline-flex items-center gap-1 disabled:opacity-50 cursor-pointer shrink-0"
                  >
                    {followupLoading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Send className="w-3.5 h-3.5" />}
                  </button>
                </form>
              </div>
            </div>
          ) : (
            <div className="p-6 rounded-2xl bg-slate-950/60 border border-slate-800 space-y-3 text-xs text-slate-300">
              <div className="font-black text-white text-sm">कैसे काम करता है AI Camera Solver 2.0?</div>
              <ul className="space-y-1.5 text-slate-400">
                <li>1️⃣ किसी भी Maths, Reasoning, General Science या PYQ प्रश्न की फ़ोटो अपलोड करें (चाहें तो Rotate / Crop करें)।</li>
                <li>2️⃣ हमारा Gemini Vision + Python Engine सवाल को Auto-Zoom व Verify करके सटीक स्टेप्स व 5-सेकंड शॉर्ट ट्रिक देगा।</li>
                <li>3️⃣ Subject/Options ऑटो-एक्सट्रैक्ट होकर आपकी Mistake Notebook में playable MCQ के रूप में सेव हो जाएंगे।</li>
              </ul>
              <div className="p-3 rounded-xl bg-teal-500/10 border border-teal-500/25 text-teal-300 text-[11px] font-semibold">
                💡 Telegram Tip: आप हमारे ग्रुप @RailwayPrepDiscuss में भी सीधे फ़ोटो + <code>/ask</code> भेज सकते हैं!
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
