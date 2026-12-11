import React, { useState, useEffect, useRef, useCallback, lazy, Suspense } from 'react';
import { Bot, GripVertical } from 'lucide-react';
import { trackEvent } from '../utils/googleServices';
import { lazyWithRetry } from '../utils/chunkRecovery';

const AiSaarthiDrawer = lazyWithRetry(() => import('./AiSaarthiDrawer'), lazy);

const POS_STORAGE_KEY = 'railwayprep_saarthi_pos_v1';
const DRAG_THRESHOLD_PX = 5;
const KEY_STEP_PX = 20;

const preloadDrawer = () => {
  import('./AiSaarthiDrawer').catch(() => {});
};

/**
 * Lightweight floating AI Saarthi launcher that defers KaTeX and AI chat dependencies
 * until the user opens the chat drawer.
 */
export default function AiSaarthiWidget(props) {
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

  // While the drawer is open, cookie/PWA prompts fade out (see index.css).
  useEffect(() => {
    document.documentElement.classList.toggle('rp-ai-open', open);
    return () => document.documentElement.classList.remove('rp-ai-open');
  }, [open]);

  // Re-clamp a saved/dragged pill when cookie/PWA prompts appear or leave.
  const [stackTick, setStackTick] = useState(0);
  // Side panel "Ask a Doubt" opens AI Saarthi through this event.
  useEffect(() => {
    const onOpenRequest = () => setOpen(true);
    window.addEventListener('railwayprep:open-ai-saarthi', onOpenRequest);
    return () => window.removeEventListener('railwayprep:open-ai-saarthi', onOpenRequest);
  }, []);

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
          setDrawerPos(clampToViewport(pillPos.x - Math.max(0, w - 165), pillPos.y - Math.max(0, h - 52), w, h));
        }
      }
    };
    const raf = requestAnimationFrame(syncBounds);
    window.addEventListener('resize', syncBounds);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', syncBounds);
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
    const pillNext = clampToViewport(next.x + Math.max(0, w - 165), next.y + Math.max(0, h - 52), 160, 48);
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
                  pillPos.x - Math.max(0, estW - 160),
                  pillPos.y - Math.max(0, estH - 48),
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
          className={`rp-ai-pill fixed bottom-[var(--rp-ai-bottom)] md:bottom-5 right-3 sm:right-4 z-[var(--rp-z-ai)] print:hidden min-h-[48px] pl-3.5 pr-3.5 sm:pl-3 sm:pr-4 py-2.5 rounded-full bg-[var(--rp-surface)] text-[var(--rp-text)] font-semibold text-[14px] shadow-[0_2px_8px_rgba(16,42,67,0.14)] border border-[var(--rp-border)] flex items-center gap-2 select-none ${
            isDragging ? 'cursor-grabbing ring-2 ring-[#F06414]/50 transition-none' : 'cursor-grab'
          }`}
        >
          <GripVertical className="hidden sm:block w-3.5 h-3.5 text-[#9AA5B1] shrink-0" />
          <Bot className="w-5 h-5 text-[#F06414] shrink-0" />
          <span className="rp-ai-pill-label">AI Saarthi</span>
          <span className="inline-block px-1.5 py-0.5 rounded-sm bg-[#FFF3EC] text-[#C24E0A] text-[10px] font-bold">24×7</span>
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
          <div className="fixed bottom-[var(--rp-ai-bottom)] md:bottom-5 right-3 sm:right-5 z-[var(--rp-z-ai)] print:hidden w-[calc(100vw-24px)] max-w-sm rounded-lg bg-[var(--rp-surface)] border border-[var(--rp-border)] shadow-[0_2px_8px_rgba(16,42,67,0.14)] p-4 flex items-center gap-3 text-[13px] font-semibold text-[var(--rp-text)]">
            <span className="w-4 h-4 rounded-full border-2 border-[#F06414] border-t-transparent animate-spin" />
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
