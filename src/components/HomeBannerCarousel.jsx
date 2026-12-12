import React, { useCallback, useEffect, useRef, useState } from 'react';
import { ArrowRight, Pause, Play } from 'lucide-react';

// Homepage rotating banner carousel (Stitch design): struggle-to-success
// journey, Answer Key Checker for every exam, All India Live Mock,
// AI Personal Mock / Toughest Questions attraction.
// Auto-rotates, swipeable, pause control, every slide clickable.
// Honest copy only: real counts, no invented participant numbers.
const ORANGE = 'bg-[#C24E0A] hover:bg-[#A84308]';

export default function HomeBannerCarousel({ onOpenTab, onStartFree }) {
  const slides = [
    {
      id: 'journey',
      badge: 'RRB & SSC EXAMS',
      badgeClass: 'bg-[#DCEBFA] text-[#102A43]',
      title: 'Your Selection Journey Starts Here',
      desc: 'Focused, exam-grade practice for RRB NTPC, ALP, Group D and SSC CGL, CHSL, GD — built for serious aspirants.',
      chips: ['1,075+ Mock Tests', '21,483+ PYQs', 'No login needed'],
      cta: 'Start Practising Free',
      action: () => onStartFree?.(),
    },
    {
      id: 'checker',
      badge: 'INSTANT SCORE & RANK',
      badgeClass: 'bg-[#DCEBFA] text-[#102A43]',
      title: 'Answer Key Checker for Every Exam',
      desc: 'Paste your official answer key link to get your score, shift rank and zone-wise cutoff estimate in seconds.',
      chips: ['RRB', 'SSC', 'UP Police', 'CTET', 'Banking', 'UPSC'],
      cta: 'Check My Score',
      action: () => onOpenTab?.('tools/rrb-answer-key-calculator'),
    },
    {
      id: 'live',
      badge: '● LIVE · DAILY 9 AM – 9 PM',
      badgeClass: 'bg-[#B42318] text-white',
      title: 'All India Live Mock',
      desc: 'Attempt the daily live test, see your All-India rank on the leaderboard and challenge your friends.',
      chips: ['Daily Live Test', 'Leaderboard', 'Friend Challenge'],
      cta: 'Join Live Test',
      action: () => onOpenTab?.('live-tests'),
    },
    {
      id: 'personal',
      badge: 'FREE · BUILT FOR YOU',
      badgeClass: 'bg-[#E7F8EE] text-[#14532D]',
      title: 'AI Personal Mock & Toughest Questions',
      desc: 'A mock built from your weak topics, plus the toughest questions from every shift with answers and PDF download.',
      chips: ['Weak-Topic Mock', 'Toughest 100/150/200', 'PDF Download'],
      cta: 'Build My Mock',
      action: () => onOpenTab?.('ai-personal-mock'),
    },
  ];

  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const touchX = useRef(null);
  const go = useCallback((i) => setIndex(((i % slides.length) + slides.length) % slides.length), [slides.length]);

  useEffect(() => {
    if (paused) return undefined;
    const t = setInterval(() => setIndex((i) => (i + 1) % slides.length), 5000);
    return () => clearInterval(t);
  }, [paused, slides.length]);

  const slide = slides[index];

  return (
    <section
      aria-label="Highlights"
      aria-roledescription="carousel"
      className="relative"
      onTouchStart={(e) => { touchX.current = e.touches[0].clientX; }}
      onTouchEnd={(e) => {
        if (touchX.current == null) return;
        const dx = e.changedTouches[0].clientX - touchX.current;
        if (Math.abs(dx) > 48) go(index + (dx < 0 ? 1 : -1));
        touchX.current = null;
      }}
    >
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-1.5" role="tablist" aria-label="Banner slides">
          {slides.map((s, i) => (
            <button
              key={s.id}
              type="button"
              role="tab"
              aria-selected={i === index}
              aria-label={`Slide ${i + 1}: ${s.title}`}
              onClick={() => go(i)}
              className={`h-2 rounded-full cursor-pointer touch-manipulation transition-all ${i === index ? 'w-7 bg-[#C24E0A]' : 'w-2 bg-[#B9C9DA]'}`}
            />
          ))}
        </div>
        <button
          type="button"
          onClick={() => setPaused((p) => !p)}
          aria-label={paused ? 'Play banner rotation' : 'Pause banner rotation'}
          className="inline-flex items-center gap-1.5 min-h-[36px] px-3.5 rounded-full bg-white border border-[#E3EAF2] text-[12.5px] font-semibold text-[#33506E] cursor-pointer touch-manipulation"
        >
          {paused ? <Play className="w-3.5 h-3.5" aria-hidden="true" /> : <Pause className="w-3.5 h-3.5" aria-hidden="true" />}
          {paused ? 'Play' : 'Pause'}
        </button>
      </div>

      <div key={slide.id} className="bg-white rounded-2xl border border-[#F0D9C8] shadow-[0_8px_28px_rgba(16,42,67,0.08)] p-5 sm:p-7">
        <span className={`inline-block px-3 py-1 rounded-full text-[10.5px] font-extrabold tracking-[0.08em] ${slide.badgeClass}`}>{slide.badge}</span>
        <h2 className="mt-3 text-[24px] sm:text-[30px] font-extrabold text-[#102A43] leading-tight tracking-tight">{slide.title}</h2>
        <p className="mt-2 text-[14.5px] sm:text-[15.5px] text-[#4A5A6A] leading-relaxed max-w-[640px]">{slide.desc}</p>
        <div className="mt-3.5 flex flex-wrap gap-2">
          {slide.chips.map((chip) => (
            <span key={chip} className="px-3 py-1.5 rounded-lg bg-[#EEF4FB] text-[12.5px] font-semibold text-[#102A43]">{chip}</span>
          ))}
        </div>
        <button
          type="button"
          onClick={slide.action}
          className={`mt-5 w-full sm:w-auto min-h-[50px] px-7 rounded-lg ${ORANGE} shadow-[0_6px_18px_rgba(194,78,10,0.25)] text-white text-[15px] font-bold inline-flex items-center justify-center gap-2 cursor-pointer touch-manipulation`}
        >
          {slide.cta} <ArrowRight className="w-4 h-4" aria-hidden="true" />
        </button>
      </div>
    </section>
  );
}
