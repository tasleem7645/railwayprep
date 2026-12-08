import React, { useState } from 'react';
import {
  CheckCircle2,
  Play,
  ArrowRight,
  FileCheck2,
  Search,
  Trophy,
  BookOpen,
  Zap,
  RotateCcw,
} from 'lucide-react';

const TARGET_EXAMS = [
  { id: 'alp', title: 'RRB ALP 2026', sub: '11,127 Posts • CBT 1 & 2', tag: '100+ Free', emoji: '🚆', bg: 'bg-orange-50 text-orange-700 border-orange-200' },
  { id: 'ntpc', title: 'RRB NTPC', sub: 'Grad & 12th Level', tag: 'CEN 03/24', emoji: '🎯', bg: 'bg-blue-50 text-blue-700 border-blue-200' },
  { id: 'groupd', title: 'Group D / L-1', sub: '250+ Bilingual Mocks', tag: 'High Yield', emoji: '⚡', bg: 'bg-emerald-50 text-emerald-700 border-emerald-200' },
  { id: 'tech', title: 'Technician I/III', sub: 'CBT-1 + Trade Part B', tag: '2026 New', emoji: '🛠️', bg: 'bg-purple-50 text-purple-700 border-purple-200' },
  { id: 'je', title: 'RRB JE (Engg)', sub: '120+ Tech Tests', tag: 'CBT 1 & 2', emoji: '⚙️', bg: 'bg-cyan-50 text-cyan-700 border-cyan-200' },
  { id: 'rpf', title: 'RPF SI & Const.', sub: 'Daily Practice Sets', tag: 'PYQ + Mock', emoji: '🛡️', bg: 'bg-amber-50 text-amber-700 border-amber-200' },
];

const SAMPLE_QS = [
  {
    tag: 'RRB ALP Science • Physics',
    correct: 2,
    en: { q: 'Resistance = 20 Ω and current = 2.5 A. Find potential difference (V)?', opts: ['8 V', '22.5 V', '50 V', '40 V'], trick: 'Ohm’s Law: V = I × R = 2.5 × 20 = 50 V (2-sec mental math).' },
    hi: { q: 'यदि किसी चालक का प्रतिरोध 20 Ω और धारा 2.5 A है, तो विभवांतर (V) क्या होगा?', opts: ['8 V', '22.5 V', '50 V', '40 V'], trick: 'ओम का नियम (V = I × R): 2.5 × 20 = 50 V — सीधे 25 × 2 करें!' },
  },
  {
    tag: 'RRB NTPC Maths • Train',
    correct: 1,
    en: { q: 'A 150 m long train passes a pole in 10 sec. Speed in km/h?', opts: ['45 km/h', '54 km/h', '60 km/h', '72 km/h'], trick: 'Speed = 150/10 = 15 m/s. Multiply by 18/5 → 15 × 18/5 = 54 km/h.' },
    hi: { q: '150 मीटर लंबी ट्रेन एक खंभे को 10 सेकंड में पार करती है। चाल km/h में क्या है?', opts: ['45 km/h', '54 km/h', '60 km/h', '72 km/h'], trick: 'चाल = 150/10 = 15 m/s। km/h के लिए 18/5 से गुणा करें = 54 km/h।' },
  },
];

export default function HeroSection({
  onStartMock,
  onExploreNotes,
  onOpenPassPro,
  onOpenAnswerKey,
  onOpenParamedicalKey,
  onOpenTab,
  onOpenSearch,
  selectedLang = 'hi',
  publicStats = null,
}) {
  const [idx, setIdx] = useState(0);
  const [lang, setLang] = useState(selectedLang === 'en' ? 'en' : 'hi');
  const [picked, setPicked] = useState(null);

  const item = SAMPLE_QS[idx];
  const content = item[lang] || item.en;

  return (
    <section className="relative overflow-hidden bg-[#F8FAFC] pt-5 pb-9 sm:pt-8 sm:pb-12 border-b border-slate-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-center justify-center lg:justify-between gap-2.5 mb-5">
          {(onOpenParamedicalKey || onOpenAnswerKey) && (
            <button
              type="button"
              onClick={() => (onOpenParamedicalKey || onOpenAnswerKey)()}
              className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-white hover:bg-orange-50 border border-rose-200 text-xs font-bold text-slate-900 shadow-sm cursor-pointer"
            >
              <span className="px-2 py-0.5 rounded-full bg-rose-600 text-white text-[10px] font-extrabold">KEY OUT</span>
              <span>Paramedical 2026 Answer Key + ₹10 Gift</span>
              <ArrowRight className="w-3.5 h-3.5 text-orange-600" />
            </button>
          )}
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-800 text-[11px] font-bold">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
            <span>Live: {publicStats?.active_users ? `${publicStats.active_users}+` : '380+'} students practicing CBT mocks</span>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 lg:gap-10 items-start">
          <div className="lg:col-span-6 text-center lg:text-left">
            <h1 className="font-display text-[2rem] sm:text-[2.6rem] lg:text-[3rem] font-extrabold text-[#0F172A] leading-[1.12]">
              Crack Railway Exams 2026 on India&apos;s <span className="text-[#EA580C]">Smartest CBT Portal</span>
            </h1>
            <p className="mt-3 text-sm sm:text-[15px] text-slate-600 leading-relaxed max-w-xl mx-auto lg:mx-0">
              TCS iON pattern bilingual mock tests, instant Digialm answer key rank checks, and 26 NCERT science + 2-second maths visual notes.
            </p>

            <div className="mt-4 flex flex-wrap items-center justify-center lg:justify-start gap-2">
              <span className="px-3 py-1 rounded-full bg-white border border-slate-200 text-slate-800 text-xs font-bold">1,075+ Bilingual Mocks</span>
              <span className="px-3 py-1 rounded-full bg-white border border-slate-200 text-slate-800 text-xs font-bold">21,483+ Solved PYQs</span>
              {onOpenPassPro && (
                <button type="button" onClick={() => onOpenPassPro()} className="px-3 py-1 rounded-full bg-amber-50 border border-amber-300 text-amber-900 text-xs font-extrabold cursor-pointer">
                  Pass Pro @ ₹49/Yr →
                </button>
              )}
            </div>

            <div className="mt-5 flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-3">
              <button type="button" onClick={onStartMock} className="w-full sm:w-auto min-h-[48px] px-6 py-3 rounded-xl bg-[#EA580C] hover:bg-orange-700 text-white font-extrabold text-sm shadow-md flex items-center justify-center gap-2 cursor-pointer">
                <Play className="w-4 h-4 fill-white text-white" />
                <span>Start Free Shift-1 Mock</span>
                <span className="text-[10px] bg-white/20 px-2 py-0.5 rounded-full">NO LOGIN</span>
              </button>
              <button type="button" onClick={onExploreNotes} className="w-full sm:w-auto min-h-[48px] px-5 py-3 rounded-xl bg-white hover:bg-slate-50 border border-slate-300 text-[#0F172A] font-bold text-sm flex items-center justify-center gap-2 cursor-pointer">
                <BookOpen className="w-4 h-4 text-[#EA580C]" />
                <span>Smart Notes &amp; NCERT Labs</span>
              </button>
            </div>

            <div className="mt-3.5 flex flex-wrap items-center justify-center lg:justify-start gap-2">
              {onOpenAnswerKey && (
                <button type="button" onClick={onOpenAnswerKey} className="inline-flex items-center gap-1.5 min-h-[38px] px-3 py-1.5 rounded-xl bg-white border border-slate-200 text-slate-800 text-xs font-bold cursor-pointer">
                  <FileCheck2 className="w-3.5 h-3.5 text-emerald-600" />
                  <span>Digialm Answer Key Checker</span>
                </button>
              )}
              {onOpenSearch && (
                <button type="button" onClick={onOpenSearch} className="inline-flex items-center gap-1.5 min-h-[38px] px-3 py-1.5 rounded-xl bg-white border border-slate-200 text-slate-600 text-xs font-semibold cursor-pointer">
                  <Search className="w-3.5 h-3.5 text-slate-400" />
                  <span>Search Exams</span>
                </button>
              )}
            </div>

            <div className="mt-4 flex flex-wrap items-center justify-center lg:justify-start gap-x-4 gap-y-1 text-xs text-slate-600 font-semibold">
              <span className="flex items-center gap-1"><CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" /> Exact TCS iON UI</span>
              <span className="flex items-center gap-1"><CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" /> हिंदी + English</span>
              <span className="flex items-center gap-1"><CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" /> -0.33 Marking</span>
            </div>
          </div>

          <div className="lg:col-span-6">
            <div className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-5 shadow-md">
              <div className="flex items-center justify-between gap-2 pb-3 mb-3 border-b border-slate-100">
                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-orange-50 border border-orange-200 text-[#EA580C] text-[11px] font-extrabold">
                  <Zap className="w-3.5 h-3.5" /> TRY 1 LIVE CBT Q
                </span>
                <div className="flex items-center gap-1.5">
                  <button type="button" onClick={() => setLang((l) => (l === 'hi' ? 'en' : 'hi'))} className="px-2.5 py-1 rounded-lg bg-slate-100 border border-slate-200 text-[11px] font-bold text-slate-800 cursor-pointer">
                    {lang === 'hi' ? 'EN में देखें' : 'हिं में देखें'}
                  </button>
                  <button type="button" onClick={() => { setPicked(null); setIdx((i) => (i + 1) % SAMPLE_QS.length); }} className="p-1.5 rounded-lg bg-slate-100 border border-slate-200 text-slate-700 cursor-pointer" aria-label="Next Question">
                    <RotateCcw className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              <p className="text-xs sm:text-sm font-bold text-[#0F172A] leading-relaxed mb-3.5">Q{idx + 1}. {content.q}</p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {content.opts.map((opt, oIdx) => {
                  const isCorrect = oIdx === item.correct;
                  let cls = 'bg-slate-50 hover:bg-orange-50 border-slate-200 text-slate-800';
                  if (picked !== null) {
                    if (isCorrect) cls = 'bg-emerald-50 border-emerald-500 text-emerald-900 font-extrabold';
                    else if (picked === oIdx) cls = 'bg-rose-50 border-rose-500 text-rose-900 font-bold';
                    else cls = 'bg-slate-50 border-slate-200 text-slate-400';
                  }