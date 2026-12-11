import React, { useEffect, useRef, useState } from 'react';
import { BookOpen, Minus, Plus } from 'lucide-react';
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
    'inline-flex items-center justify-center w-8 h-8 rounded-lg bg-slate-900 border border-slate-700 text-slate-200 cursor-pointer disabled:opacity-40';
  return (
    <div className="inline-flex items-center gap-1" role="group" aria-label={lang === 'hi' ? 'अक्षर आकार' : 'Font size'}>
      <button type="button" className={btn} disabled={fontScale <= 0.9} onClick={() => onChange(-0.1)}
        aria-label={lang === 'hi' ? 'अक्षर छोटे करें' : 'Decrease font size'} title="A-">
        <span className="text-[11px] font-black flex items-center">A<Minus className="w-3 h-3" /></span>
      </button>
      <button type="button" className={btn} disabled={fontScale >= 1.4} onClick={() => onChange(0.1)}
        aria-label={lang === 'hi' ? 'अक्षर बड़े करें' : 'Increase font size'} title="A+">
        <span className="text-[13px] font-black flex items-center">A<Plus className="w-3 h-3" /></span>
      </button>
    </div>
  );
}

export function ResumeReadingBanner({ sectionTitle, lang = 'hi' }) {
  if (!sectionTitle) return null;
  return (
    <div className="flex items-center gap-2.5 px-4 py-3 rounded-2xl bg-teal-500/10 border border-teal-500/40 text-sm font-bold text-teal-200">
      <BookOpen className="w-4 h-4 shrink-0" />
      <span>
        {lang === 'hi'
          ? `आप वहीं से जारी रख रहे हैं जहाँ छोड़ा था: ${sectionTitle}`
          : `Continuing where you left off: ${sectionTitle}`}
      </span>
    </div>
  );
}
