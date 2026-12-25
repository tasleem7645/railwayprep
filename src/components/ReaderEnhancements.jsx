import React, { useEffect, useRef, useState } from 'react';
import { BookOpen, Minus, Plus, ChevronLeft, ChevronRight, CheckCircle2 } from 'lucide-react';
import {
  getReadingProgress,
  saveReadingProgress,
  loadReaderFontScale,
  saveReaderFontScale,
  isDesktopModeOnPhone,
  markChapterCompleted,
} from '../utils/readingProgress';
import { notifyStudyStateChanged } from '../utils/studySyncEvents';

/**
 * Shared notes-reader enhancements:
 * - readable font scale (A-/A+, persisted)
 * - desktop-mode-on-phone detection (adds .rp-desktop-mode for CSS scaling)
 * - resume reading: saves scroll + current section per chapter and
 *   restores it on return (unless the student starts scrolling first)
 *
 * Sections opt in with data-rp-section="<id>" data-rp-section-title="...".
 */
export function useReaderEnhancements({ rootRef, progressKey, hub, chapterId, title, lang }) {
  const [fontScale, setFontScale] = useState(loadReaderFontScale);
  const [desktopMode, setDesktopMode] = useState(isDesktopModeOnPhone);
  const [resumedSectionTitle, setResumedSectionTitle] = useState(null);
  const restoredRef = useRef(false);
  const metaRef = useRef({ progressKey, hub, chapterId, title, lang });
  metaRef.current = { progressKey, hub, chapterId, title, lang };

  useEffect(() => {
    const onResize = () => setDesktopMode(isDesktopModeOnPhone());
    window.addEventListener('resize', onResize);
    window.addEventListener('orientationchange', onResize);
    return () => {
      window.removeEventListener('resize', onResize);
      window.removeEventListener('orientationchange', onResize);
    };
  }, []);

  const changeFontScale = (delta) => {
    setFontScale((prev) => {
      const next = Math.min(1.4, Math.max(0.9, Math.round((prev + delta) * 100) / 100));
      saveReaderFontScale(next);
      return next;
    });
  };

  // Restore saved position once per chapter open.
  useEffect(() => {
    restoredRef.current = false;
    setResumedSectionTitle(null);
    // Deep jump (e.g. from Important Points) wins over resume position.
    let jumpSectionId = null;
    try {
      const raw = sessionStorage.getItem('rp_jump_section');
      if (raw) {
        const jump = JSON.parse(raw);
        if (jump && jump.key === progressKey && jump.sectionId) {
          jumpSectionId = jump.sectionId;
          sessionStorage.removeItem('rp_jump_section');
        }
      }
    } catch {}
    const saved = jumpSectionId
      ? { sectionId: jumpSectionId, sectionTitle: null, scrollY: 0 }
      : getReadingProgress(progressKey);
    if (!saved || !(saved.scrollY > 500 || saved.sectionId)) return undefined;

    let cancelled = false;
    const cancel = () => { cancelled = true; };
    window.addEventListener('wheel', cancel, { passive: true, once: true });
    window.addEventListener('touchmove', cancel, { passive: true, once: true });

    const timer = setTimeout(() => {
      if (cancelled || restoredRef.current) return;
      restoredRef.current = true;
      const root = rootRef?.current;
      const target = saved.sectionId
        ? root?.querySelector(`[data-rp-section="${CSS.escape(saved.sectionId)}"]`)
        : null;
      if (target) {
        target.scrollIntoView({ behavior: 'smooth', block: 'start' });
        target.classList.add('rp-resume-highlight');
        setTimeout(() => target.classList.remove('rp-resume-highlight'), 2600);
        setResumedSectionTitle(saved.sectionTitle || null);
      } else if (saved.scrollY > 500) {
        window.scrollTo({ top: saved.scrollY, behavior: 'smooth' });
        setResumedSectionTitle(saved.sectionTitle || null);
      }
    }, 650);

    return () => {
      clearTimeout(timer);
      window.removeEventListener('wheel', cancel);
      window.removeEventListener('touchmove', cancel);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [progressKey]);

  // Save position while reading (throttled) + flush on hide/unload.
  useEffect(() => {
    let lastSave = 0;
    let syncTimer = null;

    const persist = () => {
      const meta = metaRef.current;
      const root = rootRef?.current;
      if (!root) return;
      const scrollY = window.scrollY || 0;
      const doc = document.documentElement;
      const max = Math.max(1, doc.scrollHeight - window.innerHeight);
      let sectionId = null;
      let sectionTitle = null;
      root.querySelectorAll('[data-rp-section]').forEach((el) => {
        if (el.getBoundingClientRect().top <= 180) {
          sectionId = el.getAttribute('data-rp-section');
          sectionTitle = el.getAttribute('data-rp-section-title');
        }
      });
      saveReadingProgress({
        key: meta.progressKey,
        hub: meta.hub,
        chapterId: meta.chapterId,
        title: meta.title,
        lang: meta.lang,
        sectionId,
        sectionTitle,
        scrollY: Math.round(scrollY),
        progressPct: Math.min(100, Math.round((scrollY / max) * 100)),
        completed: scrollY / max >= 0.92,
      });
      // Debounced cloud sync for logged-in users (no-op for guests).
      if (syncTimer) clearTimeout(syncTimer);
      syncTimer = setTimeout(() => notifyStudyStateChanged(), 4000);
    };

    const onScroll = () => {
      const now = Date.now();
      if (now - lastSave < 900) return;
      lastSave = now;
      persist();
    };
    const onHide = () => { if (document.visibilityState === 'hidden') persist(); };

    window.addEventListener('scroll', onScroll, { passive: true });
    document.addEventListener('visibilitychange', onHide);
    window.addEventListener('pagehide', persist);
    return () => {
      persist();
      window.removeEventListener('scroll', onScroll);
      document.removeEventListener('visibilitychange', onHide);
      window.removeEventListener('pagehide', persist);
      if (syncTimer) clearTimeout(syncTimer);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [progressKey]);

  const markCompleted = () => {
    markChapterCompleted(progressKey);
    notifyStudyStateChanged();
  };

  return {
    markCompleted,
    fontScale,
    changeFontScale,
    desktopMode,
    resumedSectionTitle,
    readerClassName: `rp-reader${desktopMode ? ' rp-desktop-mode' : ''}`,
    readerStyle: { '--rp-read-scale': fontScale },
  };
}

export function FontSizeControl({ fontScale, onChange, lang = 'hi' }) {
  const btn =
 'inline-flex items-center justify-center w-9 h-9 rounded-full bg-[#EEF3F9] border border-[#D7E1EC] text-[#102A43] cursor-pointer touch-manipulation disabled:opacity-40';
  return (
    <div className="inline-flex items-center gap-1" role="group" aria-label={lang === 'hi' ? 'अक्षर आकार' : 'Font size'}>
      <button type="button" className={btn} disabled={fontScale <= 0.9} onClick={() => onChange(-0.1)}
        aria-label={lang === 'hi' ? 'अक्षर छोटे करें' : 'Decrease font size'} title="A-">
        <span className="text-[11px] font-extrabold flex items-center">A<Minus className="w-3 h-3" /></span>
      </button>
      <button type="button" className={btn} disabled={fontScale >= 1.4} onClick={() => onChange(0.1)}
        aria-label={lang === 'hi' ? 'अक्षर बड़े करें' : 'Increase font size'} title="A+">
        <span className="text-[13px] font-extrabold flex items-center">A<Plus className="w-3 h-3" /></span>
      </button>
    </div>
  );
}

export function ResumeReadingBanner({ sectionTitle, lang = 'hi' }) {
  if (!sectionTitle) return null;
  return (
    <div className="flex items-center gap-2.5 px-4 py-3 rounded-2xl bg-[#EEF3F9] border border-[#C9DCEC] text-sm font-bold text-[#102A43]">
      <BookOpen className="w-4 h-4 shrink-0" />
      <span>
        {lang === 'hi'
          ? `आप वहीं से जारी रख रहे हैं जहाँ छोड़ा था: ${sectionTitle}`
          : `Continuing where you left off: ${sectionTitle}`}
      </span>
    </div>
  );
}


/**
 * Topic navigation for chapter readers (Option A): sticky Select Topic
 * bar with real "Topic x of y" progress, topic chips, and a sticky
 * Previous / Next Topic bar. Selecting a topic scrolls to that section;
 * chapter content itself is unchanged and stays fully on the page.
 * topics: [{ id, label }] in chapter order.
 */
export function useTopicNav(topics = []) {
  const [activeIndex, setActiveIndex] = useState(0);
  const topicsKey = topics.map((t) => t.id).join('|');

  const scrollToTopic = (index) => {
    const topic = topics[index];
    if (!topic) return;
    setActiveIndex(index);
    const el = document.querySelector(`[data-rp-section="${CSS.escape(topic.id)}"]`);
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  // Keep "Topic x of y" honest while the student scrolls manually.
  useEffect(() => {
    if (!topics.length || typeof IntersectionObserver === 'undefined') return undefined;
    const seen = new Map();
    const obs = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => seen.set(e.target.getAttribute('data-rp-section'), e.isIntersecting));
        const firstVisible = topics.findIndex((t) => seen.get(t.id));
        if (firstVisible >= 0) setActiveIndex(firstVisible);
      },
      { rootMargin: '-160px 0px -55% 0px' }
    );
    topics.forEach((t) => {
      const el = document.querySelector(`[data-rp-section="${CSS.escape(t.id)}"]`);
      if (el) obs.observe(el);
    });
    return () => obs.disconnect();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [topicsKey]);

  return { activeIndex, scrollToTopic };
}

export function TopicNavBar({ topics = [], activeIndex = 0, onSelect, isDone = false, onToggleDone = null }) {
  if (!topics.length) return null;
  const total = topics.length;
  const current = Math.min(activeIndex + 1, total);
  return (
    <div className="sticky top-14 sm:top-16 z-20 -mx-2 px-2 sm:mx-0 sm:px-0 py-2 bg-[#F5F8FC]/95 backdrop-blur-md space-y-2">
      <div className="flex items-center gap-2">
        <label className="sr-only" htmlFor="rp-select-topic">Select Topic</label>
        <select
          id="rp-select-topic"
          aria-label="Select Topic"
          value={activeIndex}
          onChange={(e) => onSelect?.(Number(e.target.value))}
          className="flex-1 min-w-0 min-h-[48px] px-3.5 rounded-full bg-white dark:bg-[#141822] border border-[#D7E1EC] dark:border-[#252B3B] shadow-[0_1px_3px_rgba(16,42,67,0.07),0_4px_14px_rgba(16,42,67,0.04)] text-sm font-bold text-[#102A43] dark:text-[#F8FAFC] cursor-pointer touch-manipulation focus:outline-none focus:border-[#C24E0A] focus:ring-2 focus:ring-[#C24E0A]/20"
        >
          {topics.map((t, i) => (
            <option key={t.id} value={i}>{t.label}</option>
          ))}
        </select>
        <span className="shrink-0 text-[13px] font-bold text-[#5B6570] tabular-nums">
          Topic {current} of {total}
        </span>
        {onToggleDone && (
          <button
            type="button"
            onClick={onToggleDone}
            aria-pressed={isDone}
            className={`shrink-0 inline-flex items-center gap-1 min-h-[48px] px-2.5 sm:px-3 rounded-full border text-[12px] sm:text-[13px] whitespace-nowrap font-extrabold cursor-pointer touch-manipulation transition-colors ${
              isDone
                ? 'bg-[#1E7A46] border-[#1E7A46] text-white'
                : 'bg-white dark:bg-[#141822] border-[#D7E1EC] dark:border-[#252B3B] text-[#102A43] dark:text-[#F8FAFC] hover:border-[#1E7A46]'
            }`}
          >
            <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
            <span>{isDone ? 'Done' : 'Mark as Done'}</span>
          </button>
        )}
      </div>
      <div className="h-1.5 rounded-full bg-[#DCE8F5] overflow-hidden" aria-hidden="true">
        <div
          className="h-full rounded-full bg-[#C24E0A] transition-all"
          style={{ width: `${Math.round((current / total) * 100)}%` }}
        />
      </div>
      <div className="flex gap-1.5 overflow-x-auto no-scrollbar pb-0.5" role="tablist" aria-label="Chapter topics">
        {topics.map((t, i) => (
          <button
            key={t.id}
            type="button"
            role="tab"
            aria-selected={i === activeIndex}
            onClick={() => onSelect?.(i)}
            className={`shrink-0 min-h-[40px] px-3.5 rounded-full border text-[13px] font-bold whitespace-nowrap cursor-pointer touch-manipulation transition-colors ${
              i === activeIndex
                ? 'bg-[#C24E0A] border-[#C24E0A] text-white'
                : 'bg-white dark:bg-[#141822] border-[#D7E1EC] dark:border-[#252B3B] text-[#3D4A57] dark:text-[#CBD5E1] hover:border-[#C24E0A]'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>
    </div>
  );
}

export function TopicPrevNext({ topics = [], activeIndex = 0, onSelect }) {
  if (topics.length < 2) return null;
  const isFirst = activeIndex <= 0;
  const isLast = activeIndex >= topics.length - 1;
  return (
    <div className="fixed bottom-[calc(var(--rp-cookie-bottom)+var(--rp-cookie-h)+8px)] md:bottom-[84px] inset-x-4 sm:inset-x-6 lg:max-w-3xl lg:mx-auto z-30 flex gap-2 print:hidden rounded-2xl bg-white/95 backdrop-blur-md border border-[#E3EAF2] shadow-[0_1px_3px_rgba(16,42,67,0.07),0_4px_14px_rgba(16,42,67,0.04)] p-2">
      <button
        type="button"
        disabled={isFirst}
        onClick={() => onSelect?.(activeIndex - 1)}
        className="flex-1 min-h-[52px] px-3 rounded-[10px] border border-[#102A43] bg-white dark:bg-[#141822] text-[#102A43] dark:text-[#F8FAFC] text-sm font-extrabold inline-flex items-center justify-center gap-1 cursor-pointer touch-manipulation disabled:opacity-40 disabled:cursor-default"
      >
        <ChevronLeft className="w-4 h-4 shrink-0" aria-hidden="true" />
        <span className="truncate">Previous</span>
      </button>
      <button
        type="button"
        disabled={isLast}
        onClick={() => onSelect?.(activeIndex + 1)}
        className="flex-1 min-h-[52px] px-3 rounded-[10px] bg-[#C24E0A] hover:bg-[#A84308] text-white text-sm font-extrabold inline-flex items-center justify-center gap-1 cursor-pointer touch-manipulation disabled:opacity-40 disabled:cursor-default"
      >
        <span className="truncate">{isLast ? 'Last Topic' : 'Next Topic'}</span>
        <ChevronRight className="w-4 h-4 shrink-0" aria-hidden="true" />
      </button>
    </div>
  );
}
