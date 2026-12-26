import React, { useState, useEffect, useRef, useCallback, lazy, Suspense } from 'react';
import { Sparkles } from 'lucide-react';
import { trackEvent } from '../utils/googleServices';
import { lazyWithRetry } from '../utils/chunkRecovery';

const AiSaarthiDrawer = lazyWithRetry(() => import('./AiSaarthiDrawer'), lazy);

// v2: intentionally drops v1 positions, which could strand the pill behind
// the bottom nav/sidebar after switching between mobile and desktop widths.
const POS_STORAGE_KEY = 'railwayprep_saarthi_pos_v2';
const DRAG_THRESHOLD_PX = 5;
const KEY_STEP_PX = 20;

const preloadDrawer = () => {
  import('./AiSaarthiDrawer').catch(() => {});
};

/**
 * Lightweight floating AI Saarthi launcher that defers KaTeX and AI chat dependencies
 * until the user opens the chat drawer.
 */
export default function AiSaarthiWidget({ minimised = false, ...props }) {
  const [open, setOpen] = useState(false);
  const [pillPos, setPillPos] = useState(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(POS_STORAGE_KEY) || 'null');
      if (saved && Number.isFinite(saved.x) && Number.isFinite(saved.y)) {
        return { x: saved.x, y: saved.y };
      }
    } catch {}
    return null;
  });
  const [drawerPos, setDrawerPos] = useState(null);
  const [isDragging, setIsDragging] = useState(false);
  const [liveAnnouncement, setLiveAnnouncement] = useState('');

  const containerRef = useRef(null);
  const dragSessionRef = useRef(null);
  const suppressNextClickRef = useRef(false);
  const announceTimerRef = useRef(null);

  useEffect(() => () => clearTimeout(announceTimerRef.current), []);

  // When a test / Pass Pro / auth surface opens, collapse an open panel to
  // the icon-only launcher. Opening Saarthi *during* those surfaces (from
  // the icon) still works: this only fires on the minimised transition.
  const wasMinimisedRef = useRef(minimised);
  useEffect(() => {
    if (minimised && !wasMinimisedRef.current) setOpen(false);
    wasMinimisedRef.current = minimised;
  }, [minimised]);

  // While the drawer is open, cookie/PWA prompts fade out (see index.css).
  useEffect(() => {
    document.documentElement.classList.toggle('rp-ai-open', open);
    return () => document.documentElement.classList.remove('rp-ai-open');
  }, [open]);

  // Re-clamp a saved/dragged pill when cookie/PWA prompts appear or leave.
  const [stackTick, setStackTick] = useState(0);
  useEffect(() => {
    const onStackChange = () => setStackTick((t) => t + 1);
    window.addEventListener('railwayprep:floating-stack-change', onStackChange);
    return () => window.removeEventListener('railwayprep:floating-stack-change', onStackChange);
  }, []);

  const announcePosition = useCallback((x, y, elW, elH) => {
    if (typeof window === 'undefined') return;
    const midX = window.innerWidth / 2;
    const midY = window.innerHeight / 2;
    const vSide = y + elH / 2 < midY ? 'top' : 'bottom';
    const hSide = x + elW / 2 < midX ? 'left' : 'right';
    clearTimeout(announceTimerRef.current);
    setLiveAnnouncement(`AI Saarthi moved to ${vSide} ${hSide}`);
    announceTimerRef.current = setTimeout(() => setLiveAnnouncement(''), 1100);
  }, []);

  const clampToViewport = useCallback((x, y, elWidth, elHeight) => {
    if (typeof window === 'undefined') return { x, y };
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const padX = 8;
    const topSafe = 64;
    // Keep a dragged/saved pill clear of the whole floating stack
    // (bottom nav + cookie banner + PWA prompt, heights published as CSS vars).
    const rootStyle = getComputedStyle(document.documentElement);
    const cookieH = parseFloat(rootStyle.getPropertyValue('--rp-cookie-h')) || 0;
    const pwaH = parseFloat(rootStyle.getPropertyValue('--rp-pwa-h')) || 0;
    const stackTop = pwaH > 0
      ? 59 + 16 + 48 + 12 + cookieH + 12 + pwaH
      : cookieH > 0
        ? 59 + 16 + 48 + 12 + cookieH
        : 59;
    const bottomSafe = vw < 1024 ? stackTop + 8 : Math.max(16, cookieH + 24, pwaH + 24);
    const maxLeft = Math.max(padX, vw - elWidth - padX);
    const maxTop = Math.max(topSafe, vh - elHeight - bottomSafe);
    return {
      x: Math.round(Math.max(padX, Math.min(x, maxLeft))),
      y: Math.round(Math.max(topSafe, Math.min(y, maxTop))),
    };
  }, []);

  useEffect(() => {
    const syncBounds = () => {
      const el = containerRef.current;
      if (!el) return;
      const w = el.offsetWidth || (open ? 360 : 160);
      const h = el.offsetHeight || (open ? 420 : 48);
      if (!open && pillPos) {
        const clamped = clampToViewport(pillPos.x, pillPos.y, w, h);
        if (clamped.x !== pillPos.x || clamped.y !== pillPos.y) {
          setPillPos(clamped);
        }
      } else if (open) {
        if (drawerPos) {
          const clamped = clampToViewport(drawerPos.x, drawerPos.y, w, h);
          if (clamped.x !== drawerPos.x || clamped.y !== drawerPos.y) {
            setDrawerPos(clamped);
          }
        } else if (pillPos) {
          setDrawerPos(clampToViewport(pillPos.x - Math.max(0, w - 196), pillPos.y - Math.max(0, h - 56), w, h));
        }
      }
    };
    const raf = requestAnimationFrame(syncBounds);
    window.addEventListener('resize', syncBounds);
    window.addEventListener('orientationchange', syncBounds);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', syncBounds);
      window.removeEventListener('orientationchange', syncBounds);
    };
  }, [open, pillPos, drawerPos, clampToViewport, stackTick]);

  const startPointerDrag = useCallback((event, mode) => {
    if (event.button !== undefined && event.button !== 0) return;
    if (mode === 'drawer') {
      const btn = event.target?.closest?.('button, input, textarea, a');
      if (btn && btn !== event.currentTarget) return;
    }
    const el = containerRef.current;
    if (!el) return;

    const rect = el.getBoundingClientRect();
    try {
      event.currentTarget.setPointerCapture(event.pointerId);
    } catch {}

    dragSessionRef.current = {
      pointerId: event.pointerId,
      mode,
      startX: event.clientX,
      startY: event.clientY,
      offsetX: event.clientX - rect.left,
      offsetY: event.clientY - rect.top,
      elW: rect.width,
      elH: rect.height,
      moved: false,
    };
  }, []);

  const movePointerDrag = useCallback(
    (event) => {
      const sess = dragSessionRef.current;
      if (!sess || event.pointerId !== sess.pointerId) return;
      const dist = Math.hypot(event.clientX - sess.startX, event.clientY - sess.startY);
      if (!sess.moved) {
        if (dist < DRAG_THRESHOLD_PX) return;
        sess.moved = true;
        setIsDragging(true);
      }
      const next = clampToViewport(
        event.clientX - sess.offsetX,
        event.clientY - sess.offsetY,
        sess.elW,
        sess.elH
      );
      if (sess.mode === 'pill') {
        setPillPos(next);
      } else {
        setDrawerPos(next);
      }
    },
    [clampToViewport]
  );

  const endPointerDrag = useCallback(
    (event) => {
      const sess = dragSessionRef.current;
      if (!sess || (event?.pointerId !== undefined && event.pointerId !== sess.pointerId)) return;
      dragSessionRef.current = null;
      setIsDragging(false);

      if (sess.moved) {
        suppressNextClickRef.current = true;
        setTimeout(() => {
          suppressNextClickRef.current = false;
        }, 120);

        const el = containerRef.current;
        if (el) {
          const rect = el.getBoundingClientRect();
          const finalPos = clampToViewport(rect.left, rect.top, sess.elW, sess.elH);
          if (sess.mode === 'pill') {
            setPillPos(finalPos);
            try {
              localStorage.setItem(POS_STORAGE_KEY, JSON.stringify(finalPos));
            } catch {}
          } else {
            setDrawerPos(finalPos);
          }
          announcePosition(finalPos.x, finalPos.y, sess.elW, sess.elH);
        }
      }
    },
    [clampToViewport, announcePosition]
  );

  const handleDragKeyDown = useCallback(
    (event, mode) => {
      const deltas = {
        ArrowLeft: [-KEY_STEP_PX, 0],
        ArrowRight: [KEY_STEP_PX, 0],
        ArrowUp: [0, -KEY_STEP_PX],
        ArrowDown: [0, KEY_STEP_PX],
      }[event.key];
      if (!deltas) return;
      event.preventDefault();
      const el = containerRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const next = clampToViewport(rect.left + deltas[0], rect.top + deltas[1], rect.width, rect.height);
      if (mode === 'pill') {
        setPillPos(next);
        try {
          localStorage.setItem(POS_STORAGE_KEY, JSON.stringify(next));
        } catch {}
      } else {
        setDrawerPos(next);
      }
      announcePosition(next.x, next.y, rect.width, rect.height);
    },
    [clampToViewport, announcePosition]
  );

  const cycleCornerDock = useCallback(() => {
    const el = containerRef.current;
    if (!el || typeof window === 'undefined') return;
    const rect = el.getBoundingClientRect();
    const w = rect.width;
    const h = rect.height;
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const bottomDock = vw < 1024 ? 140 : 16;
    const corners = [
      clampToViewport(vw - w - 12, vh - h - bottomDock, w, h),
      clampToViewport(10, vh - h - bottomDock, w, h),
      clampToViewport(10, 68, w, h),
      clampToViewport(vw - w - 12, 68, w, h),
    ];
    const currentIdx = corners.findIndex(
      (c) => Math.abs(c.x - rect.left) < 40 && Math.abs(c.y - rect.top) < 40
    );
    const next = corners[(currentIdx + 1) % corners.length];
    setDrawerPos(next);
    const pillNext = clampToViewport(next.x + Math.max(0, w - 196), next.y + Math.max(0, h - 56), 196, 56);
    setPillPos(pillNext);
    try {
      localStorage.setItem(POS_STORAGE_KEY, JSON.stringify(pillNext));
    } catch {}
    announcePosition(next.x, next.y, w, h);
  }, [clampToViewport, announcePosition]);

  if (!open) {
    const pillStyle = pillPos
      ? { left: `${pillPos.x}px`, top: `${pillPos.y}px`, right: 'auto', bottom: 'auto' }
      : undefined;

    return (
      <>
        <div className="sr-only" aria-live="polite">
          {liveAnnouncement}
        </div>
        <button
          ref={containerRef}
          type="button"
          style={{
            ...pillStyle,
            backgroundImage: 'linear-gradient(135deg, #163A5F 0%, #102A43 55%, #0B1E33 100%)',
            touchAction: 'none',
            WebkitUserSelect: 'none',
            userSelect: 'none',
          }}
          onPointerEnter={preloadDrawer}
          onFocus={preloadDrawer}
          onPointerDown={(e) => startPointerDrag(e, 'pill')}
          onPointerMove={movePointerDrag}
          onPointerUp={endPointerDrag}
          onPointerCancel={endPointerDrag}
          onLostPointerCapture={endPointerDrag}
          onKeyDown={(e) => handleDragKeyDown(e, 'pill')}
          onClick={() => {
            if (suppressNextClickRef.current) return;
            if (pillPos && typeof window !== 'undefined') {
              const estW = Math.min(window.innerWidth - 24, 384);
              const estH = Math.min(Math.round(window.innerHeight * 0.72), 460);
              setDrawerPos(
                clampToViewport(
                  pillPos.x - Math.max(0, estW - 196),
                  pillPos.y - Math.max(0, estH - 56),
                  estW,
                  estH
                )
              );
            } else {
              setDrawerPos(null);
            }
            setOpen(true);
            trackEvent('ai_saarthi_open');
          }}
          title="Tap to open • Drag/Slide anywhere or use Arrow keys to move"
          aria-label="AI Saarthi 24×7 — Open RailwayPrep AI Mentor. Drag to slide anywhere or use arrow keys to reposition."
          className={`rp-ai-pill ${pillPos ? '' : 'rp-ai-pill-stack'} rp-navy-chrome rp-keep-white fixed bottom-[var(--rp-ai-bottom)] md:bottom-5 right-3 sm:right-4 z-[var(--rp-z-ai)] print:hidden rounded-full text-white border border-white/15 shadow-[0_10px_28px_rgba(11,30,51,0.45),0_2px_8px_rgba(11,30,51,0.35)] flex items-center select-none transition-all ${
            // Mobile: compact edge icon only, so it never covers card
            // buttons (Bug 23). Desktop keeps the full labelled pill.
            'w-[52px] h-[52px] justify-center md:w-auto md:h-auto md:min-h-[56px] md:pl-2 md:pr-4 md:py-2 md:gap-2.5'
          } ${
            isDragging ? 'cursor-grabbing ring-2 ring-[#F59E0B]/70 transition-none' : 'cursor-grab hover:shadow-[0_14px_34px_rgba(11,30,51,0.5),0_2px_8px_rgba(11,30,51,0.35)]'
          }`}
        >
          <span style={{ backgroundImage: 'linear-gradient(135deg, #2563EB, #1D4ED8)' }} className="relative flex w-10 h-10 shrink-0 items-center justify-center rounded-full shadow-[inset_0_1px_0_rgba(255,255,255,0.35)]">
            <Sparkles className="w-5 h-5 text-white" aria-hidden="true" />
            <span className="absolute -top-0.5 -right-0.5 flex h-2.5 w-2.5" aria-hidden="true">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
              <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-emerald-400 ring-2 ring-[#102A43]" />
            </span>
          </span>
          {!minimised && (
            <span className="hidden md:flex flex-col items-start leading-tight">
              <span className="rp-ai-pill-label flex items-center gap-1.5 text-[15px] font-extrabold tracking-tight">
                AI Saarthi
                <span style={{ color: '#FDE68A' }} className="rounded-full bg-white/15 px-1.5 py-px text-[10px] font-bold tracking-wide">24×7</span>
              </span>
              <span className="text-[11px] font-medium text-sky-100/85">Ask anything</span>
            </span>
          )}
        </button>
      </>
    );
  }

  return (
    <>
      <div className="sr-only" aria-live="polite">
        {liveAnnouncement}
      </div>
      <Suspense
        fallback={
          <div className="fixed bottom-[calc(var(--rp-ai-bottom)+64px)] md:bottom-[84px] right-3 sm:right-5 z-[var(--rp-z-ai)] print:hidden w-[calc(100vw-24px)] max-w-sm rounded-2xl bg-[#102A43] border border-white/15 shadow-[0_16px_40px_rgba(11,30,51,0.45)] p-4 flex items-center gap-3 text-[13px] font-semibold text-white">
            <span className="w-4 h-4 rounded-full border-2 border-amber-300 border-t-transparent animate-spin" />
            <span>Loading RailwayPrep AI Saarthi...</span>
          </div>
        }
      >
        <AiSaarthiDrawer
          {...props}
          onClose={() => setOpen(false)}
          containerRef={containerRef}
          drawerPos={drawerPos}
          isDragging={isDragging}
          startPointerDrag={startPointerDrag}
          movePointerDrag={movePointerDrag}
          endPointerDrag={endPointerDrag}
          handleDragKeyDown={handleDragKeyDown}
          cycleCornerDock={cycleCornerDock}
        />
      </Suspense>
    </>
  );
}
