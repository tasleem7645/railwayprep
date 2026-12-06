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
} from 'lucide-react';
import { trackEvent } from '../utils/googleServices';
import {
  compressImageToBase64,
  invokeAiMentor,
  saveTrickToMistakeNotebook,
  speakAiText,
  stopAiSpeech,
} from '../utils/aiMentorHelper';

export default function PhotoDoubtSolverPanel({
  user = null,
  hasPassPro = false,
  onOpenAuth = null,
  onOpenPassPro = null,
}) {
  const [previewUrl, setPreviewUrl] = useState('');
  const [imageB64, setImageB64] = useState('');
  const [mimeType, setMimeType] = useState('image/jpeg');
  const [caption, setCaption] = useState('');
  const [lang, setLang] = useState('hi');
  const [loading, setLoading] = useState(false);
  const [answer, setAnswer] = useState('');
  const [modelUsed, setModelUsed] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [limitHit, setLimitHit] = useState(false);
  const [speaking, setSpeaking] = useState(false);
  const [savedNote, setSavedNote] = useState(false);

  useEffect(() => () => stopAiSpeech(), []);

  const handleFilePick = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setErrorMsg('');
    setAnswer('');
    setLimitHit(false);
    setSavedNote(false);
    try {
      const compressed = await compressImageToBase64(file, 1024, 0.8);
      setPreviewUrl(compressed.dataUrl);
      setImageB64(compressed.base64);
      setMimeType(compressed.mimeType);
    } catch (err) {
      setErrorMsg(err?.message || 'Could not process selected photo.');
    }
  };

  const handleSolvePhoto = async () => {
    setErrorMsg('');
    setLimitHit(false);
    setSavedNote(false);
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
      setModelUsed(data.model || 'gemini-flash');
      trackEvent('ai_photo_doubt_solved', { tier: data.tier || (hasPassPro ? 'vip' : 'free') });
    } catch (err) {
      if (err?.limitReached) setLimitHit(true);
      setErrorMsg(err?.message || 'Photo solve karne mein samasya aayi.');
    } finally {
      setLoading(false);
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
      question: caption.trim() || `Photo Doubt (${new Date().toLocaleDateString('en-IN')})`,
      topic: 'AI Photo Doubt',
      subject: 'Maths & Science Photo Doubt',
      lang,
      aiText: answer,
    });
    if (ok) setSavedNote(true);
  };

  return (
    <div className="rounded-3xl bg-slate-900/75 border border-indigo-500/30 p-5 sm:p-8 shadow-2xl space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-800">
        <div>
          <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-indigo-500/15 border border-indigo-400/35 text-indigo-300 text-[10px] font-black uppercase mb-1.5">
            <Sparkles className="w-3 h-3 text-amber-300" />
            <span>Multimodal AI Camera Tutor • Free &amp; Maha VIP</span>
          </div>
          <h2 className="text-xl sm:text-2xl font-black text-white flex items-center gap-2">
            <Camera className="w-6 h-6 text-teal-400" />
            <span>AI Photo / Book Screenshot Doubt Solver</span>
          </h2>
          <p className="text-xs text-slate-400 mt-1">
            YCT / Rukmini किताब, नोटबुक या PDF के किसी भी कठिन सवाल की फ़ोटो अपलोड करें — 5 सेकंड में स्टेप-बाय-स्टेप समाधान व CBT शॉर्ट ट्रिक पाएं।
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
          <label className="block p-6 rounded-2xl border-2 border-dashed border-indigo-400/40 hover:border-teal-400/70 bg-slate-950/70 text-center cursor-pointer transition-all">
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
                  className="max-h-60 mx-auto rounded-xl border border-slate-700 object-contain"
                />
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-slate-800 text-xs font-bold text-teal-300">
                  <Upload className="w-3.5 h-3.5" />
                  <span>Change / Crop Another Photo</span>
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

          <input
            type="text"
            value={caption}
            onChange={(e) => setCaption(e.target.value)}
            placeholder="Optional hint: e.g., Find x, or explain C9 method..."
            className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-teal-500"
          />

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
                  setPreviewUrl('');
                  setImageB64('');
                  setAnswer('');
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
            <div className="p-5 rounded-2xl bg-slate-950/90 border border-indigo-400/40 space-y-3 text-xs sm:text-sm text-slate-100">
              <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-slate-800">
                <span className="font-black text-indigo-300">✨ AI Step-by-Step Solution</span>
                {modelUsed && (
                  <span className="px-2 py-0.5 rounded-full bg-indigo-500/20 text-indigo-200 text-[10px] font-bold">
                    {modelUsed}
                  </span>
                )}
              </div>

              <div className="whitespace-pre-wrap leading-relaxed text-xs sm:text-sm">{answer}</div>

              <div className="pt-2 flex flex-wrap items-center justify-between gap-2 border-t border-slate-800/80">
                <button
                  type="button"
                  onClick={handleToggleAudio}
                  className="px-3 py-1.5 rounded-lg bg-slate-900 border border-slate-700 text-xs font-bold text-slate-200 inline-flex items-center gap-1.5 cursor-pointer"
                >
                  {speaking ? <Square className="w-3 h-3 fill-amber-300 text-amber-300" /> : <Volume2 className="w-3.5 h-3.5 text-teal-300" />}
                  <span>{speaking ? 'Stop Audio' : 'सुनें (Free Voice)'}</span>
                </button>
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
                  <span>{savedNote ? 'Saved to Mistake Notebook ✓' : 'Save to Mistake Notebook'}</span>
                </button>
              </div>
            </div>
          ) : (
            <div className="p-6 rounded-2xl bg-slate-950/60 border border-slate-800 space-y-3 text-xs text-slate-300">
              <div className="font-black text-white text-sm">कैसे काम करता है AI Camera Solver?</div>
              <ul className="space-y-1.5 text-slate-400">
                <li>1️⃣ किसी भी Maths, Reasoning, General Science या PYQ प्रश्न की साफ़ फ़ोटो खींचें।</li>
                <li>2️⃣ हमारा Gemini Vision मॉडल सवाल पढ़कर बेसिक विधि + 5-सेकंड शॉर्टकट बताएगा।</li>
                <li>3️⃣ चाहें तो जवाब को हिंदी ऑडियो में सुनें या गलती डायरी (Mistake Notebook) में सेव करें।</li>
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
