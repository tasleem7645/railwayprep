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
  Train,
  Award,
  Layers,
  Wrench,
  ShieldCheck,
  Cpu,
} from 'lucide-react';

const TARGET_EXAM_CARDS = [
  {
    id: 'alp',
    title: 'RRB ALP 2026',
    subtitle: '11,127 Posts • CBT-1 & 2',
    badge: '100+ Free Mocks',
    badgeColor: 'bg-orange-100 text-orange-700 border-orange-200',
    icon: Train,
    iconBg: 'bg-orange-50 text-orange-600',
  },
  {
    id: 'ntpc',
    title: 'RRB NTPC',
    subtitle: 'Grad & 12th Level',
    badge: 'CEN 03/2024',
    badgeColor: 'bg-blue-100 text-blue-700 border-blue-200',
    icon: Award,
    iconBg: 'bg-blue-50 text-blue-600',
  },
  {
    id: 'groupd',
    title: 'Group D / Level 1',
    subtitle: '250+ Bilingual Mocks',
    badge: 'High Yield',
    badgeColor: 'bg-emerald-100 text-emerald-700 border-emerald-200',
    icon: Layers,
    iconBg: 'bg-emerald-50 text-emerald-600',
  },
  {
    id: 'tech',
    title: 'Technician Gr I/III',
    subtitle: 'CBT-1 + Trade Part B',
    badge: 'Updated 2026',
    badgeColor: 'bg-purple-100 text-purple-700 border-purple-200',
    icon: Wrench,
    iconBg: 'bg-purple-50 text-purple-600',
  },
  {
    id: 'je',
    title: 'RRB JE (Engg)',
    subtitle: '120+ Technical Tests',
    badge: 'CBT-1 & 2',
    badgeColor: 'bg-cyan-100 text-cyan-700 border-cyan-200',
    icon: Cpu,
    iconBg: 'bg-cyan-50 text-cyan-600',
  },
  {
    id: 'rpf',
    title: 'RPF SI & Constable',
    subtitle: 'Daily Practice Sets',
    badge: 'PYQ + Mock',
    badgeColor: 'bg-amber-100 text-amber-700 border-amber-200',
    icon: ShieldCheck,
    iconBg: 'bg-amber-50 text-amber-600',
  },
];

const HERO_SAMPLE_QUESTIONS = [
  {
    id: 'q-sci',
    tag: 'RRB ALP Science • Physics',
    en: {
      q: 'If the resistance of a conductor is 20 Ω and current flowing is 2.5 A, what is the potential difference across its ends?',
      options: ['8 V', '22.5 V', '50 V', '40 V'],
      trick: 'Ohm’s Law shortcut: V = I × R = 2.5 × 20 = 50 V (2-second mental math).',
    },
    hi: {
      q: 'यदि किसी चालक का प्रतिरोध 20 Ω है और उसमें 2.5 A की धारा प्रवाहित होती है, तो उसके सिरों पर विभवांतर क्या होगा?',
      options: ['8 V', '22.5 V', '50 V', '40 V'],
      trick: 'ओम का नियम (V = I × R): 2.5 × 20 = 50 V — सीधे दशमलव हटाकर 25 × 2 करें!',
    },
    correctIndex: 2,
  },
  {
    id: 'q-math',
    tag: 'RRB NTPC Maths • Train Speed',
    en: {
      q: 'A 150 m long train passes a pole in 10 seconds. What is its speed in km/h?',
      options: ['45 km/h', '54 km/h', '60 km/h', '72 km/h'],
      trick: 'Speed = 150/10 = 15 m/s. Convert m/s → km/h by × 18/5: 15 × (18/5) = 54 km/h.',
    },
    hi: {
      q: '150 मीटर लंबी एक ट्रेन एक खंभे को 10 सेकंड में पार करती है। ट्रेन की चाल km/h में क्या है?',
      options: ['45 km/h', '54 km/h', '60 km/h', '72 km/h'],
      trick: 'चाल = 150/10 = 15 m/s। km/h के लिए 18/5 से गुणा करें: 15 × (18/5) = 54 km/h।',
    },
    correctIndex: 1,
  },
  {
    id: 'q-gk',
    tag: 'RRB Group D • Railway GK',
    en: {
      q: 'Where is the headquarters of South Central Railway (SCR) zone located?',
      options: ['Chennai', 'Secunderabad', 'Bilaspur', 'Hubballi'],
      trick: 'SCR HQ = Secunderabad | SR = Chennai | SECR = Bilaspur | SWR = Hubballi.',
    },
    hi: {
      q: 'दक्षिण मध्य रेलवे (SCR) ज़ोन का मुख्यालय कहाँ स्थित है?',
      options: ['चेन्नई', 'सिकंदराबाद', 'बिलासपुर', 'हुबली'],
      trick: 'SCR = सिकंदराबाद | SR = चेन्नई | SECR = बिलासपुर | SWR = हुबली।',
    },
    correctIndex: 1,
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
  const [sampleIdx, setSampleIdx] = useState(0);
  const [sampleLang, setSampleLang] = useState(selectedLang === 'en' ? 'en' : 'hi');
  const [pickedOption, setPickedOption] = useState(null);

  const activeSample = HERO_SAMPLE_QUESTIONS[sampleIdx];
  const sampleText = activeSample[sampleLang] || activeSample.en;

  return (
    <section
      aria-label="RailwayPrep PRO Hero Overview"
      className="relative overflow-hidden bg-[#F8FAFC] pt-5 pb-9 sm:pt-8 sm:pb-12 border-b border-slate-200"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 left-1/2 -translate-x-1/2 w-[900px] h-[300px] rounded-full bg-gradient-to-r from-orange-500/10 via-blue-500/8 to-emerald-500/10 blur-3xl"
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative">
        <div className="flex flex-wrap items-center justify-center lg:justify-between gap-2.5 mb-5">
          <div className="flex flex-wrap items-center justify-center gap-2">
            {(onOpenParamedicalKey || onOpenAnswerKey) && (
              <a
                href="/tools/rrb-paramedical-answer-key-calculator"
                onClick={(e) => {
                  if (!e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey) {
                    e.preventDefault();
                    (onOpenParamedicalKey || onOpenAnswerKey)();
                  }
                }}
                className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-white hover:bg-orange-50 border border-rose-200 hover:border-orange-300 text-xs font-bold text-slate-900 shadow-xs transition-all group"
              >
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-rose-600 text-white text-[10px] font-extrabold uppercase tracking-wider">
                  <span className="w-1.5 h-1.5 rounded-full bg-white animate-pulse" />
                  KEY OUT
                </span>
                <span className="text-[11px] sm:text-xs font-bold text-slate-800 group-hover:text-orange-600">
                  Paramedical 2026 Answer Key + ₹10 Gift
                </span>
                <ArrowRight className="w-3.5 h-3.5 text-orange-600 group-hover:translate-x-0.5 transition-transform" />
              </a>
            )}
          </div>

          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-800 text-[11px] font-bold">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
            <span>
              Live: {publicStats?.active_users ? `${publicStats.active_users}+` : '380+'} aspirants practicing CBT mocks right now
            </span>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 lg:gap-10 items-start">
          <div className="lg:col-span-6 text-center lg:text-left">
            <h1 className="font-display text-[2rem] sm:text-[2.65rem] lg:text-[3.1rem] font-extrabold text-[#0F172A] tracking-[-0.025em] leading-[1.1]">
              Crack Railway Exams 2026 on India&apos;s{' '}
              <span className="text-[#EA580C]">Smartest CBT Portal</span>
            </h1>

            <p className="mt-3 text-sm sm:text-[15px] text-slate-600 leading-relaxed max-w-xl mx-auto lg:mx-0">
              TCS iON pattern bilingual mock tests, instant Digialm answer key rank checks, and 26 NCERT science + 2-second maths visual notes.
            </p>

            <div className="mt-4 flex flex-wrap items-center justify-center lg:justify-start gap-2">
              <span className="px-3 py-1 rounded-full bg-white border border-slate-200 text-slate-800 text-xs font-bold shadow-2xs">
                1,075+ Bilingual Mocks
              </span>
              <span className="px-3 py-1 rounded-full bg-white border border-slate-200 text-slate-800 text-xs font-bold shadow-2xs">
                21,483+ Solved PYQs
              </span>
              {onOpenPassPro && (
                <button
                  type="button"
                  onClick={() => onOpenPassPro()}
                  className="px-3 py-1 rounded-full bg-amber-50 hover:bg-amber-100 border border-amber-300 text-amber-900 text-xs font-extrabold cursor-pointer transition-colors"
                >
                  Pass Pro @ ₹49/Yr →
                </button>
              )}
            </div>

            <div className="mt-5 flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-3">
              <button
                type="button"
                onClick={onStartMock}
                className="w-full sm:w-auto min-h-[48px] px-6 py-3 rounded-xl bg-[#EA580C] hover:bg-orange-700 text-white font-extrabold text-sm sm:text-[15px] shadow-md shadow-orange-600/20 flex items-center justify-center gap-2 cursor-pointer transition-all"
              >
                <Play className="w-4 h-4 fill-white text-white shrink-0" />
                <span>Start Free Shift-1 Mock</span>
                <span className="text-[10px] bg-white/20 text-white font-black px-2 py-0.5 rounded-full">
                  NO LOGIN
                </span>
              </button>

              <button
                type="button"
                onClick={onExploreNotes}
                className="w-full sm:w-auto min-h-[48px] px-5 py-3 rounded-xl bg-white hover:bg-slate-50 border border-slate-300 hover:border-[#0F172A] text-[#0F172A] font-bold text-sm sm:text-[15px] flex items-center justify-center gap-2 cursor-pointer transition-all"
              >
                <BookOpen className="w-4 h-4 text-[#EA580C] shrink-0" />
                <span>Smart Notes &amp; NCERT Labs</span>
                <ArrowRight className="w-4 h-4 text-slate-400 shrink-0" />
              </button>
            </div>

            <div className="mt-3.5 flex flex-wrap items-center justify-center lg:justify-start gap-2">
              {onOpenAnswerKey && (
                <a
                  href="/tools/rrb-answer-key-calculator"
                  onClick={(e) => {
                    if (!e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey) {
