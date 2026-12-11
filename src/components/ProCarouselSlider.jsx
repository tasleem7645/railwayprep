import React, { useCallback, useEffect, useId, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, Pause, Play } from 'lucide-react';

/**
 * Accessible Scroll-Snap Carousel & Multi-Slide Banner Component.
 * - Uses native CSS scroll-snap (`rp-carousel-track`) for crisp mobile swipe & low bundle size.
 * - Includes Previous/Next buttons, active slide pill markers (`aria-current="true"`),
 *   keyboard Left/Right navigation, polite aria-live announcements, and optional auto-play
 *   with a WCAG 2.2.2 Pause/Play control.
 */
export default function ProCarouselSlider({
  items = [],
  renderItem,
  ariaLabel = 'Featured carousel',
  variant = 'cards', // 'hero' | 'cards'
  autoPlayMs = 0,
  showDots = true,
  showArrows = true,
  gapClass = 'gap-4',
  slideClassName = '',
  className = '',
}) {
  const trackRef = useRef(null);
  const [activeIndex, setActiveIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [liveStatus, setLiveStatus] = useState('');
  const [canScrollPrev, setCanScrollPrev] = useState(false);
  const [canScrollNext, setCanScrollNext] = useState(items.length > 1);
  const settleTimerRef = useRef(null);
  const lastAnnouncedRef = useRef(0);
  const regionId = useId();

  const total = items.length;

  const getSlideElements = useCallback(() => {
    const track = trackRef.current;
    if (!track) return [];
    return Array.from(track.children).filter((el) => el.dataset?.slideIndex !== undefined);
  }, []);

  const computeNearestSlideIndex = useCallback(() => {
    const track = trackRef.current;
    const slides = getSlideElements();
    if (!track || slides.length === 0) return 0;

    if (variant === 'hero') {
      const w = track.clientWidth || 1;
      return Math.max(0, Math.min(slides.length - 1, Math.round(track.scrollLeft / w)));
    }

    const trackLeft = track.scrollLeft;
    let bestIdx = 0;
    let bestDist = Infinity;
    for (let i = 0; i < slides.length; i++) {
      const dist = Math.abs(slides[i].offsetLeft - trackLeft);
      if (dist < bestDist) {
        bestDist = dist;
        bestIdx = i;
      }
    }
    return bestIdx;
  }, [getSlideElements, variant]);

  const updateEdgeFlags = useCallback(() => {
    const track = trackRef.current;
    if (!track) return;
    const maxScroll = Math.max(0, track.scrollWidth - track.clientWidth);
    setCanScrollPrev(track.scrollLeft > 8);
    setCanScrollNext(track.scrollLeft < maxScroll - 8);
  }, []);

  const scrollToSlide = useCallback(
    (index) => {
      const track = trackRef.current;
      const slides = getSlideElements();
      if (!track || slides.length === 0) return;

      const clamped = ((index % slides.length) + slides.length) % slides.length;
      setActiveIndex(clamped);

      const targetSlide = slides[clamped];
      if (!targetSlide) return;

      const targetLeft =
        variant === 'hero'
          ? clamped * track.clientWidth
          : Math.max(0, targetSlide.offsetLeft - parseFloat(getComputedStyle(track).paddingLeft || '0'));

      track.scrollTo({ left: targetLeft });
    },
    [getSlideElements, variant]
  );

  const handleStep = useCallback(
    (delta) => {
      if (total <= 1) return;
      if (variant === 'hero') {
        scrollToSlide((activeIndex + delta + total) % total);
        return;
      }
      const track = trackRef.current;
      if (!track) return;
      const stepPx = Math.max(260, Math.round(track.clientWidth * 0.72));
      const maxScroll = Math.max(0, track.scrollWidth - track.clientWidth);
      if (delta > 0 && track.scrollLeft >= maxScroll - 12) {
        track.scrollTo({ left: 0 });
      } else if (delta < 0 && track.scrollLeft <= 12) {
        track.scrollTo({ left: maxScroll });
      } else {
        track.scrollBy({ left: delta * stepPx });
      }
    },
    [activeIndex, scrollToSlide, total, variant]
  );

  useEffect(() => {
    const track = trackRef.current;
    if (!track) return undefined;

    let rafId = 0;

    const handleSettled = () => {
      const idx = computeNearestSlideIndex();
      setActiveIndex(idx);
      updateEdgeFlags();
      if (idx !== lastAnnouncedRef.current) {
        lastAnnouncedRef.current = idx;
        setLiveStatus(`Slide ${idx + 1} of ${total}`);
      }
    };

    const onScroll = () => {
      if (!rafId) {
        rafId = requestAnimationFrame(() => {
          rafId = 0;
          const idx = computeNearestSlideIndex();
          setActiveIndex(idx);
          updateEdgeFlags();
        });
      }
      if (!('onscrollend' in window)) {
        clearTimeout(settleTimerRef.current);
        settleTimerRef.current = setTimeout(handleSettled, 130);
      }
    };

    const onScrollEnd = () => handleSettled();

    updateEdgeFlags();
    track.addEventListener('scroll', onScroll, { passive: true });
    if ('onscrollend' in window) {
      track.addEventListener('scrollend', onScrollEnd, { passive: true });
    }
    window.addEventListener('resize', updateEdgeFlags);

    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      clearTimeout(settleTimerRef.current);
      track.removeEventListener('scroll', onScroll);
      if ('onscrollend' in window) {
        track.removeEventListener('scrollend', onScrollEnd);
      }
      window.removeEventListener('resize', updateEdgeFlags);
    };
  }, [computeNearestSlideIndex, total, updateEdgeFlags]);

  // Respect prefers-reduced-motion for auto-play & expose explicit Pause button
  useEffect(() => {
    if (!autoPlayMs || autoPlayMs < 1500 || total <= 1 || isPaused) return undefined;
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches;
    if (prefersReduced) return undefined;

    const id = setInterval(() => {
      scrollToSlide((activeIndex + 1) % total);
    }, autoPlayMs);
    return () => clearInterval(id);
  }, [activeIndex, autoPlayMs, isPaused, scrollToSlide, total]);

  const handleKeyDown = (e) => {
    if (e.key === 'ArrowRight') {
      e.preventDefault();
      handleStep(1);
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      handleStep(-1);
    }
  };

  if (total === 0) return null;

  return (
    <section
      id={regionId}
      aria-roledescription="carousel"
      aria-label={ariaLabel}
      className={`relative group/carousel ${className}`}
      onMouseEnter={() => autoPlayMs > 0 && setIsPaused(true)}
      onMouseLeave={() => autoPlayMs > 0 && setIsPaused(false)}
    >
      {/* Controls positioned cleanly before track in DOM order */}
      {showArrows && total > 1 && (
        <div
          className={
            variant === 'hero'
              ? 'pointer-events-none absolute inset-x-3 top-1/2 -translate-y-1/2 z-20 flex items-center justify-between'
              : 'pointer-events-none hidden md:flex absolute inset-y-0 -inset-x-3 z-20 items-center justify-between'
          }
        >
          <button
            type="button"
            onClick={() => handleStep(-1)}
            aria-label="Previous slide"
            className={`rp-press pointer-events-auto w-10 h-10 rounded-full flex items-center justify-center border transition-all cursor-pointer touch-manipulation focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-400 ${
              variant === 'hero'
                ? 'rp-keep-dark bg-slate-950/80 hover:bg-slate-900 text-white rp-keep-white border-white/25 backdrop-blur-md shadow-lg opacity-95 sm:opacity-0 sm:group-hover/carousel:opacity-100 focus-visible:opacity-100'
                : `bg-slate-900/95 hover:bg-teal-500 text-slate-200 hover:text-slate-950 border-slate-700 shadow-xl ${
                    canScrollPrev ? 'opacity-100' : 'opacity-60 hover:opacity-100'
                  }`
            }`}
          >
            <ChevronLeft className="w-4 h-4" />
          </button>

          <button
            type="button"
            onClick={() => handleStep(1)}
            aria-label="Next slide"
            className={`rp-press pointer-events-auto w-10 h-10 rounded-full flex items-center justify-center border transition-all cursor-pointer touch-manipulation focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-400 ${
              variant === 'hero'
                ? 'rp-keep-dark bg-slate-950/80 hover:bg-slate-900 text-white rp-keep-white border-white/25 backdrop-blur-md shadow-lg opacity-95 sm:opacity-0 sm:group-hover/carousel:opacity-100 focus-visible:opacity-100'
                : `bg-slate-900/95 hover:bg-teal-500 text-slate-200 hover:text-slate-950 border-slate-700 shadow-xl ${
                    canScrollNext ? 'opacity-100' : 'opacity-60 hover:opacity-100'
                  }`
            }`}
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Scroll-Snap Track */}
      <div
        ref={trackRef}
        tabIndex={0}
        role="group"
        aria-label="Slides"
        onKeyDown={handleKeyDown}
        className={`rp-carousel-track focus-visible:outline-2 focus-visible:outline-teal-400 rounded-2xl ${
          variant === 'hero' ? 'gap-0' : `rp-carousel-fade ${gapClass} pb-2`
        }`}
      >
        {items.map((item, idx) => (
          <div
            key={item?.id || item?.key || idx}
            data-slide-index={idx}
            role="group"
            aria-roledescription="slide"
            aria-label={`${idx + 1} of ${total}`}
            className={
              variant === 'hero'
                ? `flex-[0_0_100%] w-full snap-center ${slideClassName}`
                : `snap-start ${slideClassName}`
            }
          >
            {renderItem(item, idx, idx === activeIndex)}
          </div>
        ))}
      </div>

      {/* Screen-Reader Polite Status Region */}
      <p className="sr-only" role="status" aria-live="polite">
        {liveStatus}
      </p>

      {/* Bottom Dots + Auto-Play Pause/Resume Control */}
      {(showDots || autoPlayMs > 0) && total > 1 && (
        <div className="mt-2.5 flex flex-wrap items-center justify-center gap-1 sm:gap-2 max-w-full overflow-x-auto no-scrollbar">
          {autoPlayMs > 0 && (
            <button
              type="button"
              onClick={() => setIsPaused((p) => !p)}
              aria-label={isPaused ? 'Resume slideshow' : 'Pause slideshow'}
              className="rp-press w-9 h-9 rounded-full bg-slate-900/80 hover:bg-slate-800 border border-slate-700/80 text-slate-300 flex items-center justify-center cursor-pointer touch-manipulation focus-visible:outline-2 focus-visible:outline-teal-400"
              title={isPaused ? 'Resume slides' : 'Pause slides'}
            >
              {isPaused ? <Play className="w-3 h-3 fill-current" /> : <Pause className="w-3 h-3" />}
            </button>
          )}

          {showDots && (
            <nav aria-label="Choose a slide" className="flex items-center gap-1">
              {items.map((item, idx) => {
                const active = idx === activeIndex;
                return (
                  <button
                    key={item?.id || item?.key || idx}
                    type="button"
                    onClick={() => scrollToSlide(idx)}
                    aria-label={`Go to slide ${idx + 1} of ${total}`}
                    aria-current={active ? 'true' : undefined}
                    className="min-w-[28px] min-h-[40px] p-1.5 sm:p-2 cursor-pointer touch-manipulation focus-visible:outline-2 focus-visible:outline-teal-400 rounded-full flex items-center justify-center"
                  >
                    <span
                      className={`block h-1.5 rounded-full transition-all duration-300 ${
                        active
                          ? 'w-6 bg-teal-400 shadow-[0_0_8px_rgba(20,184,166,0.55)]'
                          : 'w-1.5 bg-slate-600 hover:bg-slate-400'
                      }`}
                    />
                  </button>
                );
              })}
            </nav>
          )}

          {variant === 'cards' && total > 1 && (
            <span className="text-[10px] font-mono text-slate-400 ml-1 hidden sm:inline">
              {activeIndex + 1}/{total}
            </span>
          )}
        </div>
      )}
    </section>
  );
}
