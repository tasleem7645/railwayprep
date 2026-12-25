import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Pause, Play } from 'lucide-react';

// Rotating homepage banner images. The image data lives in a lazily loaded
// chunk (src/data/bannerImages.js) so the homepage bundle stays light; the
// banners appear once that chunk arrives and rotate every 5 seconds.
// Every banner is clickable and opens its feature.
const SLIDES = [
  { id: 'journey', key: 'BANNER_SELECTION_JOURNEY', label: 'Your Selection Journey Starts Here — RRB and SSC Mock Tests', alt: 'Your Selection Journey Starts Here — RRB + SSC Mock Tests, 8,300+ Tests, 21,483+ PYQs', tab: 'mock-tests' },
  { id: 'checker', key: 'BANNER_ANSWER_KEY', label: 'Check Your Answer Key, Know Your Rank — Free Answer Key Checker', alt: 'Check Your Answer Key, Know Your Rank — RRB, SSC, UP Police, Banking, UPSC', tab: 'tools/rrb-answer-key-calculator' },
  { id: 'passpro', key: 'BANNER_PASS_PRO', label: 'Pass Pro New Year offer — 1 Year + 6 Months FREE, Pay ₹49 only (was ₹350)', alt: 'Pass Pro — 1 Year + 6 Months Free, Pay ₹49 (Cut from ₹350). ₹40 Signup + free 3-month Pass per friend who buys', passPro: true },
  { id: 'live', key: 'BANNER_LIVE_TEST', label: 'All India Live Mock — Daily 9 AM to 9 PM', alt: 'All India Live Mock — Daily 9 AM – 9 PM, Real Rank', tab: 'live-tests' },
  { id: 'ai-mock', key: 'BANNER_AI_MOCK', label: 'AI Personal Mock — Made From Your Weak Topics', alt: 'AI Personal Mock — Made From Your Weak Topics', tab: 'ai-personal-mock' },
  { id: 'daily-quiz', key: 'BANNER_DAILY_QUIZ', label: 'Daily Quiz, Daily Streak — New Questions Every Day', alt: 'Daily Quiz, Daily Streak — New Questions Every Day', tab: 'daily-quiz' },
  { id: 'notes', key: 'BANNER_NOTES', label: 'Smart Notes, Easy Revision — Maths, Reasoning, Science', alt: 'Smart Notes, Easy Revision — Maths, Reasoning, Science', tab: 'notes' },
  { id: 'ssc', key: 'BANNER_SSC', label: 'SSC Exams Are Here — GD, MTS, CGL, CHSL, Delhi Police, Selection Post, Stenographer, JE Civil, Electrical & Mechanical and More', alt: 'SSC Exams Are Here — GD, MTS, CGL, CHSL, Delhi Police, Selection Post, Stenographer, JE Civil & Electrical + More', tab: 'tools/ssc-gd-answer-key-calculator' },
  { id: 'toughest', key: 'BANNER_TOUGHEST', label: 'Toughest Questions — Chapter-wise PDF Download', alt: 'Toughest Questions — Chapter-wise, PDF Download', tab: 'toughest-questions' },
  { id: 'friend', key: 'BANNER_FRIEND_CHALLENGE', label: 'Challenge Your Friend — Beat My Score and Rank', alt: 'Challenge Your Friend — Beat My Score & Rank', tab: 'tools/rrb-answer-key-calculator' },
];

export default function HomeBannerImages({ onOpenTab, onOpenPassPro }) {
  const [images, setImages] = useState(null);
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const touchX = useRef(null);

  useEffect(() => {
    let alive = true;
    const load = () => {
      import('../data/bannerImages')
        .then((mod) => { if (alive) setImages(mod); })
        .catch(() => {});
    };
    if ('requestIdleCallback' in window) {
      const id = window.requestIdleCallback(load, { timeout: 2500 });
      return () => { alive = false; window.cancelIdleCallback?.(id); };
    }
    const t = setTimeout(load, 600);
    return () => { alive = false; clearTimeout(t); };
  }, []);

  const go = useCallback(
    (i) => setIndex(((i % SLIDES.length) + SLIDES.length) % SLIDES.length),
    [],
  );

  useEffect(() => {
    if (paused || !images) return undefined;
    const t = setInterval(() => setIndex((i) => (i + 1) % SLIDES.length), 5000);
    return () => clearInterval(t);
  }, [paused, images]);

  if (!images) {
    return (
      <div
        aria-hidden="true"
        className="w-full rounded-2xl bg-[#102A43]/90 animate-pulse"
        style={{ aspectRatio: '8 / 3' }}
      />
    );
  }

  const slide = SLIDES[index];
  return (
    <section
      aria-label="Featured banners"
      aria-roledescription="carousel"
      onTouchStart={(e) => { touchX.current = e.touches[0].clientX; }}
      onTouchEnd={(e) => {
        if (touchX.current == null) return;
        const dx = e.changedTouches[0].clientX - touchX.current;
        if (Math.abs(dx) > 48) go(index + (dx < 0 ? 1 : -1));
        touchX.current = null;
      }}
    >
      <button
        type="button"
        onClick={() => (slide.passPro ? onOpenPassPro?.() : onOpenTab?.(slide.tab))}
        className="block w-full rounded-2xl overflow-hidden shadow-[0_10px_28px_rgba(16,42,67,0.22)] cursor-pointer touch-manipulation"
        aria-label={slide.label}
      >
        <img
          key={slide.id}
          src={images[slide.key]}
          alt={slide.alt}
          className="w-full h-auto block"
          width="800"
          height="300"
        />
      </button>
      <div className="mt-2.5 flex items-center justify-between">
        <div className="flex items-center gap-1.5" role="tablist" aria-label="Banner images">
          {SLIDES.map((s, i) => (
            <button
              key={s.id}
              type="button"
              role="tab"
              aria-selected={i === index}
              aria-label={`Banner ${i + 1}: ${s.label}`}
              onClick={() => go(i)}
              className={`h-2 rounded-full cursor-pointer touch-manipulation transition-all ${i === index ? 'w-6 bg-[#C24E0A]' : 'w-2 bg-[#B9C9DA]'}`}
            />
          ))}
        </div>
        <button
          type="button"
          onClick={() => setPaused((p) => !p)}
          aria-label={paused ? 'Play banner rotation' : 'Pause banner rotation'}
          className="inline-flex items-center gap-1.5 min-h-[36px] px-3.5 rounded-full bg-white dark:bg-[#141822] border border-[#E3EAF2] dark:border-[#252B3B] text-[12.5px] font-semibold text-[#33506E] dark:text-[#CBD5E1] cursor-pointer touch-manipulation"
        >
          {paused ? <Play className="w-3.5 h-3.5" aria-hidden="true" /> : <Pause className="w-3.5 h-3.5" aria-hidden="true" />}
          {paused ? 'Play' : 'Pause'}
        </button>
      </div>
    </section>
  );
}
