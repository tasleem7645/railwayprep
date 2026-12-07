import React, { useState, useEffect, useRef, useCallback, useMemo } from 'react';
import {
  Bot,
  X,
  Send,
  Sparkles,
  Loader2,
  ArrowRight,
  LogIn,
  Crown,
  Volume2,
  Square,
  GripVertical,
  Move,
  RotateCcw,
  Target,
  Mic,
  MicOff,
} from 'lucide-react';
import { trackEvent } from '../utils/googleServices';
import {
  clearSaarthiPersistentHistory,
  fetchAiQuota,
  getSaarthiTelemetryContext,
  invokeAiMentorStream,
  isSpeechRecognitionSupported,
  loadSaarthiLocalHistory,
  saveSaarthiLocalHistory,
  speakAiText,
  startVoiceRecognition,
  stopAiSpeech,
  syncSaarthiMemoryFromCloud,
} from '../utils/aiMentorHelper';
import { AiFormattedText } from './QuestionContentRenderer';
import AiFeedbackBar from './AiFeedbackBar';

const POS_STORAGE_KEY = 'railwayprep_saarthi_pos_v1';
const DRAG_THRESHOLD_PX = 5;
const KEY_STEP_PX = 20;

const DEFAULT_WELCOME_MSG = {
  role: 'assistant',
  text: 'नमस्ते! मैं RailwayPrep AI सारथी हूँ। 🚆 RRB ALP/NTPC/Group D के किसी सवाल की trick, A-1 Medical नियम, DV date या Weak-Topic 15-Q drill पूछें!',
  routes: [
    { label: '📸 Photo Doubt Solver', route: 'tools/ai-photo-doubt-solver' },
    { label: '📄 Answer Key Predictor', route: 'tools/rrb-answer-key-calculator' },
  ],
  actions: [],
};

const BASE_QUICK_PROMPTS = [
  'ALP A-1 Eye Test 6/6 & color rule kya hai?',
  'Mere liye 30-Q 2026 Hybrid Mock (New+PYQ) banao',
  'Mere weak topic par 15-Q mini test launch karo',
  '100% Unseen Tough Topper Mock chalao',
];

export default function AiSaarthiWidget({
  user = null,
  lang = 'hi',
  activeTab = 'home',
  onOpenAuth = null,
  onOpenPassPro = null,
  onNavigateRoute = null,
  onLaunchWeakMiniMock = null,
  onLaunchAdaptiveMock = null,
  onOpenMistakes = null,
}) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(false);
  const [messages, setMessages] = useState(() => {
    const saved = loadSaarthiLocalHistory();
    return saved.length > 0 ? [DEFAULT_WELCOME_MSG, ...saved] : [DEFAULT_WELCOME_MSG];
  });
  const [cloudMemSynced, setCloudMemSynced] = useState(false);
  const [quotaInfo, setQuotaInfo] = useState(null);
  const [errorMsg, setErrorMsg] = useState('');
  const [limitHit, setLimitHit] = useState(false);
  const [speakingIdx, setSpeakingIdx] = useState(null);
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
  const [listening, setListening] = useState(false);

  const containerRef = useRef(null);
  const chatScrollRef = useRef(null);
  const dragSessionRef = useRef(null);
  const suppressNextClickRef = useRef(false);
  const announceTimerRef = useRef(null);
  const stopVoiceRef = useRef(null);

  useEffect(() => () => {
    stopAiSpeech();
    stopVoiceRef.current?.();
  }, []);
  useEffect(() => () => clearTimeout(announceTimerRef.current), []);

  useEffect(() => {
    if (open && user && !quotaInfo) {
      fetchAiQuota().then((q) => {
        if (q) setQuotaInfo(q);
      });
    }
    if (open && user && !cloudMemSynced) {
      setCloudMemSynced(true);
      syncSaarthiMemoryFromCloud().then((mem) => {
        if (mem?.chatHistory?.length > 0) {
          setMessages((prev) => (prev.length <= 1 ? [DEFAULT_WELCOME_MSG, ...mem.chatHistory] : prev));
        }
      });
    }
  }, [open, user, quotaInfo, cloudMemSynced]);

  useEffect(() => {
    const toPersist = messages.slice(1);
    if (toPersist.length > 0 && !toPersist.some((m) => m.streaming)) {
      saveSaarthiLocalHistory(toPersist);
    }
  }, [messages]);

  useEffect(() => {
    if (open && chatScrollRef.current) {
      chatScrollRef.current.scrollTop = chatScrollRef.current.scrollHeight;
    }
  }, [open, messages, loading]);

  const quickPrompts = useMemo(() => {
    const telemetry = getSaarthiTelemetryContext({ activeTab });
    const list = [...BASE_QUICK_PROMPTS];
    if (telemetry?.weakTopics?.[0]?.topic) {
      list[2] = `Mere weak topic "${telemetry.weakTopics[0].topic}" par 15-Q test aur tip do`;
    }
    if (String(activeTab || '').includes('cbat')) {
      list.unshift('CBAT Psycho 5 batteries mein T >= 42 kaise layein?');
    } else if (String(activeTab || '').includes('answer-key')) {
      list.unshift('RRB Normalization aur objection challenge rule samjhao');
    }
    return list.slice(0, 4);
  }, [activeTab, open]);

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
    const bottomSafe = vw < 1024 ? 76 : 16;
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
      const w = el.offsetWidth || (open ? 360 : 145);
      const h = el.offsetHeight || (open ? 420 : 42);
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
          setDrawerPos(clampToViewport(pillPos.x - Math.max(0, w - 150), pillPos.y - Math.max(0, h - 46), w, h));
        }
      }
    };
    const raf = requestAnimationFrame(syncBounds);
    window.addEventListener('resize', syncBounds);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', syncBounds);
    };
  }, [open, pillPos, drawerPos, clampToViewport]);

  const startPointerDrag = useCallback((event, mode) => {
    if (event.button !== undefined && event.button !== 0) return;
    if (mode === 'drawer') {
      const btn = event.target?.closest?.('button, input, textarea, a');
      if (btn && btn !== event.currentTarget) return;
    }
    const el = containerRef.current;
    if (!el) return;

    const rect = el.getBoundingClientRect();
    const handleEl = event.currentTarget;
    try {
      handleEl.setPointerCapture(event.pointerId);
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
    const corners = [
      clampToViewport(vw - w - 12, vh - h - (vw < 1024 ? 76 : 16), w, h),
      clampToViewport(10, vh - h - (vw < 1024 ? 76 : 16), w, h),
      clampToViewport(10, 68, w, h),
      clampToViewport(vw - w - 12, 68, w, h),
    ];
    const currentIdx = corners.findIndex(
      (c) => Math.abs(c.x - rect.left) < 40 && Math.abs(c.y - rect.top) < 40
    );
    const next = corners[(currentIdx + 1) % corners.length];
    setDrawerPos(next);
    const pillNext = clampToViewport(next.x + Math.max(0, w - 150), next.y + Math.max(0, h - 46), 145, 42);
    setPillPos(pillNext);
    try {
      localStorage.setItem(POS_STORAGE_KEY, JSON.stringify(pillNext));
    } catch {}
    announcePosition(next.x, next.y, w, h);
  }, [clampToViewport, announcePosition]);

  const handleActionClick = (action) => {
    if (!action) return;
    if (action.type === 'launch_adaptive_mock' && onLaunchAdaptiveMock) {
      setOpen(false);
      onLaunchAdaptiveMock({
        maxQuestions: action.maxQuestions || 30,
        gear: action.gear || 'hybrid',
        targetExam: action.targetExam,
      });
      trackEvent('ai_saarthi_adaptive_mock', {
        max_q: action.maxQuestions || 30,
        gear: action.gear || 'hybrid',
      });
    } else if (action.type === 'launch_weak_drill' && action.weakItem && onLaunchWeakMiniMock) {
      setOpen(false);
      onLaunchWeakMiniMock(action.weakItem);
      trackEvent('ai_saarthi_action_drill', { topic: action.weakItem.topic });
    } else if (action.type === 'open_mistake_cbt' && onOpenMistakes) {
      setOpen(false);
      onOpenMistakes(action.filter || 'due');
    } else if (action.type === 'navigate' && action.route && onNavigateRoute) {
      setOpen(false);
      onNavigateRoute(action.route);
    }
  };

  const handleToggleVoiceInput = () => {
    if (listening) {
      stopVoiceRef.current?.();
      stopVoiceRef.current = null;
      setListening(false);
      return;
    }
    setErrorMsg('');
    setListening(true);
    stopVoiceRef.current = startVoiceRecognition({
      lang,
      onInterim: (txt) => setQuery(txt),
      onFinal: (txt) => setQuery(txt),
      onError: (msg) => setErrorMsg(msg),
      onEnd: () => {
        setListening(false);
        stopVoiceRef.current = null;
      },
    });
  };

  const handleSend = async (overrideText = null) => {
    const q = String(overrideText ?? query).trim();
    if (!q || loading) return;
    setErrorMsg('');
    setLimitHit(false);
    stopAiSpeech();
    setSpeakingIdx(null);

    if (!user) {
      if (onOpenAuth) onOpenAuth('🤖 AI Saarthi se instant baat karne ke liye free account login karein!');
      return;
    }

    const historyTurns = messages
      .slice(1) // skip static greeting
      .slice(-8)
      .map((m) => ({ role: m.role === 'assistant' ? 'assistant' : 'user', text: m.text }));

    if (!overrideText) setQuery('');
    const streamMsgId = `s_${Date.now()}`;
    setMessages((prev) => [
      ...prev,
      { role: 'user', text: q },
      { id: streamMsgId, role: 'assistant', text: '', routes: [], actions: [], streaming: true },
    ]);
    setLoading(true);

    try {
      const appContext = getSaarthiTelemetryContext({ activeTab });
      const data = await invokeAiMentorStream(
        {
          mode: 'saarthi_chat',
          query: q,
          lang,
          history: historyTurns,
          appContext,
        },
        {
          onDelta: (_delta, visibleText) => {
            setMessages((prev) =>
              prev.map((m) => (m.id === streamMsgId ? { ...m, text: visibleText } : m))
            );
          },
        }
      );

      const replyText =
        data?.configured === false
          ? `${data?.message || 'AI key setup pending.'}\n\nMeanwhile neeche diye direct RailwayPrep tools check karein:`
          : data?.explanation || 'Kripya dubara try karein.';

      setMessages((prev) =>
        prev.map((m) =>
          m.id === streamMsgId
            ? {
                role: 'assistant',
                text: replyText,
                routes: Array.isArray(data?.suggestedRoutes) ? data.suggestedRoutes : [],
                actions: Array.isArray(data?.suggestedActions) ? data.suggestedActions : [],
                cacheKey: data?.cacheKey || '',
                model: data?.model,
                streaming: false,
              }
            : m
        )
      );

      if (typeof data?.remaining_fresh === 'number') {
        setQuotaInfo((prev) => ({
          ...(prev || {}),
          tier: data.tier || prev?.tier,
          fresh_limit: data.fresh_limit ?? prev?.fresh_limit,
          remaining_fresh: data.remaining_fresh,
        }));
      }
      trackEvent('ai_saarthi_message', { q_len: q.length, turns: historyTurns.length + 1 });
    } catch (err) {
      setMessages((prev) => prev.filter((m) => m.id !== streamMsgId || m.text.length > 0));
      if (err?.limitReached) setLimitHit(true);
      setErrorMsg(err?.message || 'AI Saarthi busy hai, thodi der baad try karein.');
    } finally {
      setLoading(false);
    }
  };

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
                  pillPos.x - Math.max(0, estW - 145),
                  pillPos.y - Math.max(0, estH - 44),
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
          aria-label="Open RailwayPrep AI Saarthi Mentor. Drag to slide anywhere or use arrow keys to reposition."
          className={`fixed bottom-20 lg:bottom-5 right-4 z-40 print:hidden pl-2.5 pr-3.5 py-2.5 rounded-full bg-gradient-to-r from-indigo-600 via-purple-600 to-teal-500 text-white font-black text-xs shadow-2xl shadow-indigo-950/80 border border-indigo-300/40 flex items-center gap-1.5 select-none ${
            isDragging
              ? 'scale-105 cursor-grabbing ring-2 ring-teal-300/70 transition-none'
              : 'hover:scale-105 active:scale-95 cursor-grab transition-transform'
          }`}
        >
          <GripVertical className="w-3.5 h-3.5 text-white/75 shrink-0" />
          <Bot className="w-4 h-4 text-amber-300 shrink-0" />
          <span>AI Saarthi</span>
          <span className="px-1.5 py-0.5 rounded-full bg-white/15 text-[9px] font-black">24×7</span>
        </button>
      </>
    );
  }

  const drawerStyle = drawerPos
    ? { left: `${drawerPos.x}px`, top: `${drawerPos.y}px`, right: 'auto', bottom: 'auto' }
    : undefined;

  const quotaSubtitle = quotaInfo
    ? `Fresh Left: ${quotaInfo.remaining_fresh}/${quotaInfo.fresh_limit} (${String(quotaInfo.tier || 'free').replace('_', ' ').toUpperCase()})`
    : 'Context-Aware Mentor • Free 2/day • VIP 50/day';

  return (
    <>
      <div className="sr-only" aria-live="polite">
        {liveAnnouncement}
      </div>
      <div
        ref={containerRef}
        style={drawerStyle}
        className={`fixed bottom-20 lg:bottom-5 right-3 sm:right-5 z-40 print:hidden w-[calc(100vw-24px)] max-w-sm rounded-3xl bg-slate-900 border border-indigo-400/45 shadow-2xl overflow-hidden flex flex-col max-h-[75vh] ${
          isDragging ? 'ring-2 ring-teal-400/70' : 'animate-fade-in'
        }`}
      >
        <div className="px-3.5 py-2.5 bg-gradient-to-r from-indigo-950 via-slate-900 to-teal-950 border-b border-slate-800 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0">
            <button
              type="button"
              style={{
                touchAction: 'none',
                WebkitUserSelect: 'none',
                userSelect: 'none',
              }}
              onPointerDown={(e) => startPointerDrag(e, 'drawer')}
              onPointerMove={movePointerDrag}
              onPointerUp={endPointerDrag}
              onPointerCancel={endPointerDrag}
              onLostPointerCapture={endPointerDrag}
              onKeyDown={(e) => handleDragKeyDown(e, 'drawer')}
              aria-label="Drag AI Saarthi panel handle. Use arrow keys to move."
              title="Drag to move AI Saarthi • Arrow keys to nudge"
              className={`p-1.5 rounded-lg bg-slate-800/70 border border-slate-700/80 text-slate-300 hover:text-teal-300 shrink-0 ${
                isDragging ? 'cursor-grabbing text-teal-300' : 'cursor-grab'
              }`}
            >
              <GripVertical className="w-3.5 h-3.5" />
            </button>
            <div className="w-8 h-8 rounded-xl bg-indigo-500/20 border border-indigo-400/40 flex items-center justify-center shrink-0">
              <Bot className="w-4 h-4 text-teal-300" />
            </div>
            <div className="min-w-0">
              <div className="text-xs font-black text-white flex items-center gap-1.5 truncate">
                <span>RailwayPrep AI Saarthi</span>
                <Sparkles className="w-3 h-3 text-amber-300 shrink-0" />
              </div>
              <div className="text-[10px] text-slate-400 truncate">{quotaSubtitle}</div>
            </div>
          </div>
          <div className="flex items-center gap-1 shrink-0">
            {messages.length > 1 && (
              <button
                type="button"
                onClick={() => {
                  stopAiSpeech();
                  setSpeakingIdx(null);
                  setMessages([DEFAULT_WELCOME_MSG]);
                  setErrorMsg('');
                  clearSaarthiPersistentHistory();
                }}
                title="Clear conversation"
                aria-label="Clear conversation"
                className="p-1.5 rounded-xl bg-slate-800/80 text-slate-400 hover:text-amber-300 cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
              </button>
            )}
            <button
              type="button"
              onClick={cycleCornerDock}
              title="Move to another corner"
              aria-label="Move AI Saarthi to next screen corner"
              className="p-1.5 rounded-xl bg-slate-800/80 text-slate-400 hover:text-teal-300 cursor-pointer"
            >
              <Move className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={() => {
                stopAiSpeech();
                setOpen(false);
              }}
              aria-label="Close AI Saarthi"
              className="p-1.5 rounded-xl bg-slate-800/80 text-slate-400 hover:text-white cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div ref={chatScrollRef} className="flex-1 overflow-y-auto p-3.5 space-y-3 custom-scrollbar text-xs">
          <div className="flex flex-wrap gap-1.5">
            {quickPrompts.map((qp) => (
              <button
                key={qp}
                type="button"
                onClick={() => handleSend(qp)}
                className="px-2.5 py-1 rounded-full bg-slate-950 hover:bg-slate-800 border border-slate-700 text-[10px] text-slate-300 hover:text-teal-300 cursor-pointer text-left"
              >
                {qp}
              </button>
            ))}
          </div>

          {messages.map((m, idx) => (
            <div
              key={m.id || idx}
              className={`p-3 rounded-2xl leading-relaxed ${
                m.role === 'user'
                  ? 'ml-6 bg-teal-500/15 border border-teal-500/35 text-teal-100 whitespace-pre-wrap'
                  : 'mr-3 bg-slate-950/90 border border-slate-800 text-slate-200 space-y-2'
              }`}
            >
              {m.role === 'user' ? (
                <div>{m.text}</div>
              ) : m.text ? (
                <AiFormattedText text={m.text} />
              ) : (
                <div className="flex items-center gap-2 text-indigo-300 text-xs font-bold">
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  <span>AI Saarthi soch raha hai...</span>
                </div>
              )}

              {m.role === 'assistant' && m.actions?.length > 0 && (
                <div className="flex flex-wrap gap-1.5 pt-1">
                  {m.actions.map((act, aIdx) => (
                    <button
                      key={`${act.type}_${aIdx}`}
                      type="button"
                      onClick={() => handleActionClick(act)}
                      className="px-2.5 py-1.5 rounded-xl bg-gradient-to-r from-teal-500/25 to-emerald-500/25 hover:brightness-115 border border-teal-400/45 text-teal-200 font-black text-[10px] inline-flex items-center gap-1 cursor-pointer"
                    >
                      <Target className="w-3 h-3 text-amber-300" />
                      <span>{act.label}</span>
                      <ArrowRight className="w-3 h-3" />
                    </button>
                  ))}
                </div>
              )}

              {m.role === 'assistant' && m.routes?.length > 0 && onNavigateRoute && (
                <div className="flex flex-wrap gap-1.5 pt-0.5">
                  {m.routes.map((rt) => (
                    <button
                      key={rt.route}
                      type="button"
                      onClick={() => {
                        setOpen(false);
                        onNavigateRoute(rt.route);
                      }}
                      className="px-2.5 py-1 rounded-lg bg-indigo-500/20 hover:bg-indigo-500/30 border border-indigo-400/40 text-indigo-200 font-bold text-[10px] inline-flex items-center gap-1 cursor-pointer"
                    >
                      <span>{rt.label}</span>
                      <ArrowRight className="w-3 h-3" />
                    </button>
                  ))}
                </div>
              )}

              {m.role === 'assistant' && idx > 0 && !m.streaming && m.text && (
                <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => {
                      if (speakingIdx === idx) {
                        stopAiSpeech();
                        setSpeakingIdx(null);
                      } else {
                        setSpeakingIdx(idx);
                        speakAiText(m.text, lang, () => setSpeakingIdx(null));
                      }
                    }}
                    className="text-[10px] font-bold text-slate-400 hover:text-teal-300 inline-flex items-center gap-1 cursor-pointer"
                  >
                    {speakingIdx === idx ? (
                      <Square className="w-2.5 h-2.5 fill-amber-300 text-amber-300" />
                    ) : (
                      <Volume2 className="w-3 h-3" />
                    )}
                    <span>{speakingIdx === idx ? 'Stop' : 'Listen'}</span>
                  </button>
                  <AiFeedbackBar cacheKey={m.cacheKey} />
                </div>
              )}
            </div>
          ))}

          {errorMsg && (
            <div className="p-2.5 rounded-xl bg-amber-950/40 border border-amber-500/35 text-[11px] text-amber-200 space-y-1.5">
              <div>{errorMsg}</div>
              {limitHit && onOpenPassPro && (
                <button
                  type="button"
                  onClick={() => {
                    setOpen(false);
                    onOpenPassPro('paid', 'maha_pack_vip');
                  }}
                  className="px-3 py-1 rounded-lg bg-amber-400 text-slate-950 font-black text-[10px] inline-flex items-center gap-1 cursor-pointer"
                >
                  <Crown className="w-3 h-3" />
                  <span>Maha VIP ₹129 (MAHA20)</span>
                </button>
              )}
            </div>
          )}
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleSend();
          }}
          className="p-2.5 border-t border-slate-800 bg-slate-950 flex items-center gap-2"
        >
          {!user ? (
            <button
              type="button"
              onClick={() => {
                setOpen(false);
                onOpenAuth?.('🤖 AI Saarthi use karne ke liye free account login karein!');
              }}
              className="w-full py-2 rounded-xl bg-teal-500 text-slate-950 font-black text-xs flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <LogIn className="w-3.5 h-3.5" />
              <span>Free Login to Chat with AI Saarthi</span>
            </button>
          ) : (
            <>
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={listening ? 'Sun raha hoon... boliye!' : 'Sawal / Follow-up / Drill puchhein...'}
                className="flex-1 px-3 py-2 rounded-xl bg-slate-900 border border-slate-800 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-teal-500"
              />
              {isSpeechRecognitionSupported() && (
                <button
                  type="button"
                  onClick={handleToggleVoiceInput}
                  title={listening ? 'Stop Mic' : 'Speak in Hindi/English'}
                  aria-label={listening ? 'Stop voice input' : 'Speak question with microphone'}
                  className={`p-2.5 rounded-xl border cursor-pointer shrink-0 transition-colors ${
                    listening
                      ? 'bg-rose-500 border-rose-400 text-white animate-pulse'
                      : 'bg-slate-900 hover:bg-slate-800 border-slate-700 text-teal-300'
                  }`}
                >
                  {listening ? <MicOff className="w-3.5 h-3.5" /> : <Mic className="w-3.5 h-3.5" />}
                </button>
              )}
              <button
                type="submit"
                disabled={loading || !query.trim()}
                className="p-2.5 rounded-xl bg-indigo-500 hover:bg-indigo-400 text-white disabled:opacity-50 cursor-pointer shrink-0"
              >
                <Send className="w-3.5 h-3.5" />
              </button>
            </>
          )}
        </form>
      </div>
    </>
  );
}
