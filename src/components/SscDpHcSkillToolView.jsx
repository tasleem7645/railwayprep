import React, { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowLeft, Play, RotateCcw, Square, Volume2 } from 'lucide-react';
import { SSC_DP_HC_SKILL } from '../data/sscDpHcSkillSets';
import { SEO_PAGE, SEO_CARD, SEO_MUTED, SEO_HERO } from './SeoTemplateShell';

// Free Ministerial typing + AWO/TPO dictation practice. Original
// RailwayPrep passages, clearly labelled — not PYQ/official passages.
// Speeds are practice presets, not claimed official criteria.
export default function SscDpHcSkillToolView({ onBack }) {
  const typing = SSC_DP_HC_SKILL.ministerialTypingPractice;
  const dictation = SSC_DP_HC_SKILL.awoDictationPractice;
  const [mode, setMode] = useState('typing-en');
  const passages = mode === 'typing-en' ? typing.englishPassages : mode === 'typing-hi' ? typing.hindiPassages : dictation.passages;
  const [idx, setIdx] = useState(0);
  const passage = passages[Math.min(idx, passages.length - 1)] || passages[0];
  const [text, setText] = useState('');
  const [seconds, setSeconds] = useState(0);
  const [running, setRunning] = useState(false);
  const [showPassage, setShowPassage] = useState(false);
  const timer = useRef(null);

  useEffect(() => { setText(''); setSeconds(0); setRunning(false); setShowPassage(false); }, [mode, idx]);
  useEffect(() => {
    if (running) { timer.current = setInterval(() => setSeconds((s) => s + 1), 1000); }
    return () => clearInterval(timer.current);
  }, [running]);

  const stats = useMemo(() => {
    const typed = text.trim() ? text.trim().split(/\s+/).length : 0;
    const wpm = seconds > 0 ? Math.round((typed / seconds) * 60) : 0;
    const target = (passage?.text || '').trim().split(/\s+/);
    const got = text.trim() ? text.trim().split(/\s+/) : [];
    let correct = 0;
    got.forEach((w, i) => { if (w === target[i]) correct += 1; });
    const accuracy = got.length ? Math.round((correct / got.length) * 100) : 100;
    return { typed, wpm, accuracy };
  }, [text, seconds, passage]);

  const speak = () => {
    if (!('speechSynthesis' in window) || !passage) return;
    window.speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(passage.text);
    u.lang = /[\u0900-\u097F]/.test(passage.text) ? 'hi-IN' : 'en-IN';
    u.rate = 0.85;
    window.speechSynthesis.speak(u);
    setRunning(true);
  };
  const stopSpeak = () => { if ('speechSynthesis' in window) window.speechSynthesis.cancel(); };

  const tabs = [
    ['typing-en', `Ministerial Typing — English (${typing.englishPassages.length} passages, target ${typing.englishTargetWpm} wpm)`],
    ['typing-hi', `Ministerial Typing — Hindi Mangal (${typing.hindiPassages.length} passages, target ${typing.hindiTargetWpm} wpm)`],
    ['dictation', `AWO/TPO Dictation (${dictation.passages.length} passages)`],
  ];

  return (
    <div className={SEO_PAGE}>
      <div className="max-w-4xl mx-auto px-4 sm:px-6 py-7 sm:py-10">
        {onBack && (
          <button type="button" onClick={onBack} className="inline-flex items-center gap-1.5 text-[13.5px] font-bold text-[#C24E0A] dark:text-[#FB923C] hover:underline mb-4">
            <ArrowLeft className="w-4 h-4" /> SSC Delhi Police Head Constable
          </button>
        )}
        <section className={SEO_HERO}>
          <h1 className="font-display text-[26px] sm:text-[34px] font-black tracking-tight text-white leading-tight">SSC Delhi Police Head Constable Skill Practice — Typing + Dictation</h1>
          <p className="mt-3 text-[15px] text-slate-300 leading-relaxed">Free Ministerial English/Hindi typing and AWO/TPO dictation practice with timer, live WPM and accuracy. Passages are original RailwayPrep practice content — not previous-year or official passages. Speeds shown are practice presets; confirm official criteria in the current SSC notification. Hindi typing uses the Mangal layout.</p>
        </section>

        <div className="flex flex-wrap gap-2 mt-5" role="tablist" aria-label="Skill mode">
          {tabs.map(([key, label]) => (
            <button key={key} type="button" role="tab" aria-selected={mode === key} onClick={() => { setMode(key); setIdx(0); stopSpeak(); }}
              className={`px-3.5 py-2 rounded-full text-[13px] font-extrabold border ${mode === key ? 'bg-[#EA580C] text-white border-[#EA580C]' : 'bg-white dark:bg-[#151A28] border-[#DFE3E8] dark:border-[#252B3B]'}`}>{label}</button>
          ))}
        </div>

        <section className={`${SEO_CARD} mt-4 p-4 sm:p-6`}>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <label className="text-[13.5px] font-bold">Passage
              <select value={idx} onChange={(e) => setIdx(Number(e.target.value))} className="ml-2 px-2 py-1.5 rounded-lg border border-[#DFE3E8] dark:border-[#252B3B] bg-transparent">
                {passages.map((p, i) => <option key={p.id || i} value={i}>{p.title || `Passage ${i + 1}`}</option>)}
              </select>
            </label>
            <div className="flex gap-4 text-[13.5px] font-extrabold tabular-nums">
              <span>{Math.floor(seconds / 60)}:{String(seconds % 60).padStart(2, '0')}</span>
              <span>{stats.wpm} WPM</span>
              <span>{stats.accuracy}% accuracy</span>
              <span>{stats.typed} words</span>
            </div>
          </div>

          {mode === 'dictation' ? (
            <div className="mt-4">
              <p className={`text-[14px] leading-relaxed ${SEO_MUTED}`}>Listen to the dictation and type what you hear. Reveal the passage only after finishing to check errors.</p>
              <div className="flex flex-wrap gap-2 mt-3">
                <button type="button" onClick={speak} className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#EA580C] text-white text-[13.5px] font-extrabold"><Volume2 className="w-4 h-4" /> Play Dictation</button>
                <button type="button" onClick={stopSpeak} className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full border border-[#DFE3E8] dark:border-[#252B3B] text-[13.5px] font-extrabold"><Square className="w-4 h-4" /> Stop</button>
                <button type="button" onClick={() => setShowPassage((v) => !v)} className="px-4 py-2 rounded-full border border-[#DFE3E8] dark:border-[#252B3B] text-[13.5px] font-extrabold">{showPassage ? 'Hide Passage' : 'Reveal Passage'}</button>
              </div>
              {showPassage && <p className="mt-4 p-4 rounded-xl bg-[#F8FAFC] dark:bg-[#0F1420] text-[15px] leading-relaxed whitespace-pre-wrap">{passage?.text}</p>}
            </div>
          ) : (
            <p className="mt-4 p-4 rounded-xl bg-[#F8FAFC] dark:bg-[#0F1420] text-[15px] leading-relaxed whitespace-pre-wrap max-h-64 overflow-y-auto">{passage?.text}</p>
          )}

          <textarea value={text} onChange={(e) => { setText(e.target.value); if (!running && e.target.value) setRunning(true); }}
            placeholder={mode === 'typing-hi' ? 'यहाँ हिंदी (Mangal) में टाइप करें…' : 'Type here…'}
            className="mt-4 w-full min-h-44 p-4 rounded-xl border border-[#DFE3E8] dark:border-[#252B3B] bg-transparent text-[15px] leading-relaxed" />
          <div className="flex flex-wrap gap-2 mt-3">
            <button type="button" onClick={() => setRunning((v) => !v)} className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#EA580C] text-white text-[13.5px] font-extrabold"><Play className="w-4 h-4" /> {running ? 'Pause Timer' : 'Start Timer'}</button>
            <button type="button" onClick={() => { setText(''); setSeconds(0); setRunning(false); stopSpeak(); }} className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full border border-[#DFE3E8] dark:border-[#252B3B] text-[13.5px] font-extrabold"><RotateCcw className="w-4 h-4" /> Reset</button>
          </div>
          <p className={`mt-3 text-[12.5px] ${SEO_MUTED}`}>{SSC_DP_HC_SKILL.label}</p>
        </section>
      </div>
    </div>
  );
}
