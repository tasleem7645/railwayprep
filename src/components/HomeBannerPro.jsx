import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  BookOpen,
  ClipboardCheck,
  Crown,
  Flame,
  GraduationCap,
  Pause,
  Play,
  Sparkles,
  Timer,
  TrainFront,
  Trophy,
  Users,
} from 'lucide-react';
import { supabase } from '../lib/supabaseClient';

// Professional homepage banner system (Stitch design, Option A light premium):
// one clean rotating banner — eyebrow, short headline, one supporting line,
// orange pill CTA and a calm icon panel. Crisp HTML/CSS text, no image
// collage, no clutter. Honest numbers only.
const SLIDES = [
  {
    id: 'journey',
    eyebrow: 'RRB & SSC Exam Prep',
    title: 'Your Selection Journey Starts Here',
    desc: '8,300+ Mock Tests & 21,483+ PYQs',
    cta: 'Start Free Test',
    icon: TrainFront,
    tab: 'mock-tests',
  },
  {
    id: 'passpro',
    eyebrow: 'Limited Offer · 1 Yr + 6M FREE',
    title: 'Pass Pro — Pay ₹49 Only (Was ₹350)',
    desc: '18 Months Unlimited · ₹40 Signup + free 3-month Pass per friend who buys (no limit)',
    cta: 'Claim ₹49 Offer',
    icon: Crown,
    passPro: true,
  },
  {
    id: 'checker',
    eyebrow: 'Instant Score & Rank',
    title: 'Know Your Score and Rank',
    desc: 'Free answer key checker for RRB and SSC',
    cta: 'Check Now',
    icon: ClipboardCheck,
    tab: 'tools/rrb-answer-key-calculator',
  },
  {
    id: 'live',
    eyebrow: 'Daily All-India Test',
    title: 'All India Live Mock',
    desc: 'Daily 9 AM to 9 PM, real leaderboard rank',
    cta: 'Join Live',
    icon: Timer,
    tab: 'live-tests',
  },
  {
    id: 'ai-mock',
    eyebrow: 'Built From Your Weak Topics',
    title: 'AI Personal Mock',
    desc: 'A practice test made only for your weak areas',
    cta: 'Build My Mock',
    icon: Sparkles,
    tab: 'ai-personal-mock',
  },
  {
    id: 'daily-quiz',
    eyebrow: 'New Questions Every Day',
    title: 'Daily Quiz, Daily Streak',
    desc: 'Fresh current affairs questions with explanations',
    cta: 'Play Today’s Quiz',
    icon: Flame,
    tab: 'daily-quiz',
  },
  {
    id: 'notes',
    eyebrow: 'Maths · Reasoning · Science',
    title: 'Smart Notes, Easy Revision',
    desc: 'Chapter-wise notes made for quick revision',
    cta: 'Read Notes',
    icon: BookOpen,
    tab: 'notes',
  },
  {
    id: 'ssc',
    eyebrow: 'SSC GD · MTS · CGL · CHSL',
    title: 'SSC Exams Are Here',
    desc: 'Answer key checker, cutoff and toppers for SSC',
    cta: 'Open SSC Checker',
    icon: GraduationCap,
    tab: 'tools/ssc-gd-answer-key-calculator',
  },
  {
    id: 'toughest',
    eyebrow: 'Chapter-wise PDF Download',
    title: 'Toughest Questions',
    desc: 'The most-missed questions from every shift',
    cta: 'Download PDF',
    icon: Trophy,
    tab: 'toughest-questions',
  },
  {
    id: 'friend',
    eyebrow: 'Beat My Score',
    title: 'Challenge Your Friend',
    desc: 'Share your score and rank, compare in one tap',
    cta: 'Send Challenge',
    icon: Users,
    tab: 'tools/rrb-answer-key-calculator',
  },
];

export default function HomeBannerPro({ onOpenTab, onOpenPassPro }) {
  const [adminSlide, setAdminSlide] = useState(null);
  const [announcement, setAnnouncement] = useState('');
  useEffect(() => {
    let alive = true;
    supabase.from('site_settings').select('key,value').in('key', ['home_banner', 'announcement'])
      .then(({ data }) => {
        if (!alive || !data) return;
        const map = Object.fromEntries(data.map((x) => [x.key, x.value]));
        if (map.home_banner?.active && map.home_banner?.title) {
          setAdminSlide({ id: 'admin', eyebrow: 'Announcement', title: map.home_banner.title, desc: map.announcement?.text || 'Latest update from RailwayPrep', cta: 'Open', icon: Sparkles, tab: 'mock-tests' });
        }
        if (map.announcement?.active) setAnnouncement(map.announcement.text || '');
      }).catch(() => {});
    return () => { alive = false; };
  }, []);
  const slides = adminSlide ? [adminSlide, ...SLIDES] : SLIDES;
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const touchX = useRef(null);

  const go = useCallback(
    (i) => setIndex(((i % slides.length) + slides.length) % slides.length),
    [],
  );

  useEffect(() => {
    if (paused) return undefined;
    const t = setInterval(() => setIndex((i) => (i + 1) % slides.length), 5000);
    return () => clearInterval(t);
  }, [paused, slides.length]);

  const slide = slides[Math.min(index, slides.length - 1)];
  const Icon = slide.icon;

  return (
    <section
      aria-label="Featured"
      aria-roledescription="carousel"
      onTouchStart={(e) => { touchX.current = e.touches[0].clientX; }}
      onTouchEnd={(e) => {
        if (touchX.current == null) return;
        const dx = e.changedTouches[0].clientX - touchX.current;
        if (Math.abs(dx) > 48) go(index + (dx < 0 ? 1 : -1));
        touchX.current = null;
      }}
    >
      {announcement ? <div className="mb-3 rounded-2xl bg-[#102A43] px-5 py-3 text-sm font-bold text-white">{announcement}</div> : null}
      <div className="rounded-2xl bg-white dark:bg-[#141822] border border-[#E3EAF2] dark:border-[#252B3B] shadow-[0_10px_30px_rgba(16,42,67,0.08)] px-5 py-5 sm:px-7 sm:py-6">
        <div key={slide.id} className="flex items-center gap-4 sm:gap-6">
          <div className="min-w-0 flex-1">
            <p className="text-[11px] sm:text-[12px] font-bold uppercase tracking-[0.14em] text-[#C24E0A]">
              {slide.eyebrow}
            </p>
            <h2 className="mt-1.5 text-[21px] leading-[1.2] sm:text-[27px] font-extrabold tracking-tight text-[#102A43]">
              {slide.title}
            </h2>
            <p className="mt-1.5 text-[13.5px] sm:text-[15px] leading-relaxed text-[#5B6570]">
              {slide.desc}
            </p>
            <button
              type="button"
              onClick={() => (slide.passPro ? onOpenPassPro?.() : onOpenTab?.(slide.tab))}
              className="mt-4 inline-flex items-center min-h-[44px] px-5 rounded-full bg-[#C24E0A] hover:bg-[#A84308] text-white text-[14px] font-bold cursor-pointer touch-manipulation transition-colors"
            >
              {slide.cta}
            </button>
          </div>
          <div
            aria-hidden="true"
            className="flex shrink-0 w-[76px] h-[76px] min-[420px]:w-[104px] min-[420px]:h-[104px] sm:w-[128px] sm:h-[128px] items-center justify-center rounded-2xl bg-[#EEF4FB]"
          >
            <Icon className="w-9 h-9 min-[420px]:w-12 min-[420px]:h-12 sm:w-14 sm:h-14 text-[#102A43]" strokeWidth={1.5} />
          </div>
        </div>
        <div className="mt-4 flex items-center justify-between">
          <div className="flex items-center gap-1.5" role="tablist" aria-label="Banners">
            {slides.map((s, i) => (
              <button
                key={s.id}
                type="button"
                role="tab"
                aria-selected={i === index}
                aria-label={`Banner ${i + 1}: ${s.title}`}
                onClick={() => go(i)}
                className={`h-2 rounded-full cursor-pointer touch-manipulation transition-all ${i === index ? 'w-6 bg-[#C24E0A]' : 'w-2 bg-[#D3E0EE]'}`}
              />
            ))}
          </div>
          <button
            type="button"
            onClick={() => setPaused((p) => !p)}
            aria-label={paused ? 'Play banner rotation' : 'Pause banner rotation'}
            className="inline-flex items-center gap-1.5 min-h-[36px] px-3.5 rounded-full bg-white dark:bg-[#141822] border border-[#E3EAF2] dark:border-[#252B3B] text-[12.5px] font-semibold text-[#33506E] dark:text-[#CBD5E1] cursor-pointer touch-manipulation"
          >
            {paused
              ? <Play className="w-3.5 h-3.5" aria-hidden="true" />
              : <Pause className="w-3.5 h-3.5" aria-hidden="true" />}
            {paused ? 'Play' : 'Pause'}
          </button>
        </div>
      </div>
    </section>
  );
}
