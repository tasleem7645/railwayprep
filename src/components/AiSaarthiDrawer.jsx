import React, { useState, useEffect, useRef, useMemo } from 'react';
import {
  X,
  ArrowUp,
  Sparkles,
  Loader2,
  ArrowRight,
  LogIn,
  Volume2,
  Square,
  Move,
  RotateCcw,
  Target,
  Mic,
  MicOff,
  Copy,
  Check,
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

const DEFAULT_WELCOME_MSG = {
  role: 'assistant',
  text: 'Hello! I am AI Saarthi, your RailwayPrep study tutor. Ask me for a shortcut, a concept explanation, or a practice drill for RRB ALP, NTPC or Group D.',
  routes: [
    { label: 'Photo Doubt Solver', route: 'tools/ai-photo-doubt-solver' },
    { label: 'Answer Key Checker', route: 'tools/rrb-answer-key-calculator' },
  ],
  actions: [],
};

const BASE_QUICK_PROMPTS = [
  'Explain the SI unit of force',
  'NTPC exam pattern in short',
  'Trick for train speed questions',
  'Make a 7-day revision plan',
];

export default function AiSaarthiDrawer({
  user = null,
  lang = 'hi',
  activeTab = 'home',
  onOpenAuth = null,
  onOpenPassPro = null,
  onNavigateRoute = null,
  onLaunchWeakMiniMock = null,
  onLaunchAdaptiveMock = null,
  onOpenMistakes = null,
  onClose,
  containerRef,
  drawerPos,
  isDragging,
  startPointerDrag,
  movePointerDrag,
  endPointerDrag,
  handleDragKeyDown,
  cycleCornerDock,
}) {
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
  const [listening, setListening] = useState(false);
  const [copiedIdx, setCopiedIdx] = useState(null);

  const chatScrollRef = useRef(null);
  const stopVoiceRef = useRef(null);

  useEffect(() => () => {
    stopAiSpeech();
    stopVoiceRef.current?.();
  }, []);

  useEffect(() => {
    if (user && !quotaInfo) {
      fetchAiQuota().then((q) => {
        if (q) setQuotaInfo(q);
      });
    }
    if (user && !cloudMemSynced) {
      setCloudMemSynced(true);
      syncSaarthiMemoryFromCloud().then((mem) => {
        if (mem?.chatHistory?.length > 0) {
          setMessages((prev) => (prev.length <= 1 ? [DEFAULT_WELCOME_MSG, ...mem.chatHistory] : prev));
        }
      });
    }
  }, [user, quotaInfo, cloudMemSynced]);

  useEffect(() => {
    const toPersist = messages.slice(1);
    if (toPersist.length > 0 && !toPersist.some((m) => m.streaming)) {
      saveSaarthiLocalHistory(toPersist);
    }
  }, [messages]);

  useEffect(() => {
    if (chatScrollRef.current) {
      chatScrollRef.current.scrollTop = chatScrollRef.current.scrollHeight;
    }
  }, [messages, loading]);

  const quickPrompts = useMemo(() => {
    const telemetry = getSaarthiTelemetryContext({ activeTab });
    const list = [...BASE_QUICK_PROMPTS];
    if (telemetry?.weakTopics?.[0]?.topic) {
      list[2] = `Practice drill on my weak topic: ${telemetry.weakTopics[0].topic}`;
    }
    if (String(activeTab || '').includes('cbat')) {
      list.unshift('How do I score T-score 42 or more in CBAT?');
    } else if (String(activeTab || '').includes('answer-key')) {
      list.unshift('Explain RRB normalisation and objection rules');
    }
    return list.slice(0, 4);
  }, [activeTab]);

  const handleActionClick = (action) => {
    if (!action) return;
    if (action.type === 'launch_adaptive_mock' && onLaunchAdaptiveMock) {
      onClose();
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
      onClose();
      onLaunchWeakMiniMock(action.weakItem);
      trackEvent('ai_saarthi_action_drill', { topic: action.weakItem.topic });
    } else if (action.type === 'open_mistake_cbt' && onOpenMistakes) {
      onClose();
      onOpenMistakes(action.filter || 'due');
    } else if (action.type === 'navigate' && action.route && onNavigateRoute) {
      onClose();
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
      if (onOpenAuth) onOpenAuth('Log in with a free account to chat with AI Saarthi.');
      return;
    }

    const historyTurns = messages
      .slice(1)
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
          ? `${data?.message || 'AI setup is pending.'}\n\nMeanwhile, try these RailwayPrep tools:`
          : data?.explanation || 'Please try again.';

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
      setErrorMsg(err?.message || 'AI Saarthi is busy right now. Please try again in a little while.');
    } finally {
      setLoading(false);
    }
  };

  const drawerStyle = drawerPos
    ? { left: `${drawerPos.x}px`, top: `${drawerPos.y}px`, right: 'auto', bottom: 'auto' }
    : undefined;

  const quotaPill = quotaInfo
    ? `${quotaInfo.remaining_fresh} of ${quotaInfo.fresh_limit} left today`
    : '2 free / day';

  return (
    <div
      ref={containerRef}
      style={drawerStyle}
      className={`fixed bottom-[calc(var(--rp-ai-bottom,80px)+52px)] md:bottom-[76px] right-3 sm:right-5 z-[var(--rp-z-ai,41)] print:hidden w-[calc(100vw-24px)] max-w-sm rounded-3xl bg-[#F5F8FC] border border-[#DCE6F0] shadow-2xl overflow-hidden flex flex-col max-h-[calc(100dvh-160px)] ${
        isDragging ? 'ring-2 ring-[#C24E0A]/60' : 'animate-fade-in'
      }`}
    >
      {/* Header */}
      <div className="px-3.5 py-3 bg-white border-b border-[#E3EAF2] flex items-center gap-2.5">
        <button
          type="button"
          style={{ touchAction: 'none', WebkitUserSelect: 'none', userSelect: 'none' }}
          onPointerDown={(e) => startPointerDrag(e, 'drawer')}
          onPointerMove={movePointerDrag}
          onPointerUp={endPointerDrag}
          onPointerCancel={endPointerDrag}
          onLostPointerCapture={endPointerDrag}
          onKeyDown={(e) => handleDragKeyDown(e, 'drawer')}
          aria-label="Drag AI Saarthi panel. Use arrow keys to move."
          title="Drag to move AI Saarthi"
          className={`w-10 h-10 rounded-full bg-[#102A43] text-white flex items-center justify-center shrink-0 ${
            isDragging ? 'cursor-grabbing' : 'cursor-grab'
          }`}
        >
          <Sparkles className="w-4.5 h-4.5" />
        </button>
        <div className="min-w-0 flex-1">
          <div className="text-[15px] font-extrabold text-[#102A43] leading-tight truncate">AI Saarthi</div>
          <div className="text-[11px] text-[#5B6B7C] leading-tight truncate">Your AI study tutor</div>
        </div>
        <span className="px-2.5 py-1 rounded-full bg-[#EAF2FB] text-[#102A43] text-[11px] font-bold whitespace-nowrap shrink-0">
          {quotaPill}
        </span>
        <button
          type="button"
          onClick={() => {
            stopAiSpeech();
            onClose();
          }}
          aria-label="Close AI Saarthi"
          className="min-w-[36px] min-h-[36px] rounded-full text-[#5B6B7C] hover:bg-[#EEF3F9] hover:text-[#102A43] flex items-center justify-center cursor-pointer shrink-0"
        >
          <X className="w-4.5 h-4.5" />
        </button>
      </div>

      {/* Daily limit strip + panel utilities */}
      <div className="px-3.5 py-1.5 bg-[#EAF2FB] flex items-center justify-between gap-2">
        <p className="text-[11px] text-[#33506E] truncate">
          Free: 2 questions/day · Pass Pro: 15/day
        </p>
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
              className="min-w-[28px] min-h-[28px] rounded-lg text-[#5B6B7C] hover:bg-white hover:text-[#C24E0A] flex items-center justify-center cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
            </button>
          )}
          <button
            type="button"
            onClick={cycleCornerDock}
            title="Move to another corner"
            aria-label="Move AI Saarthi to next screen corner"
            className="min-w-[28px] min-h-[28px] rounded-lg text-[#5B6B7C] hover:bg-white hover:text-[#102A43] flex items-center justify-center cursor-pointer"
          >
            <Move className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      <div ref={chatScrollRef} className="flex-1 overflow-y-auto p-3.5 space-y-3 custom-scrollbar">
        <div>
          <p className="text-[11px] font-bold text-[#5B6B7C] mb-2">Try asking</p>
          <div className="grid grid-cols-2 gap-1.5">
            {quickPrompts.map((qp) => (
              <button
                key={qp}
                type="button"
                onClick={() => handleSend(qp)}
                className="px-2.5 py-2 rounded-2xl bg-white hover:border-[#C24E0A] border border-[#C9DCEC] text-[11px] leading-snug text-[#102A43] cursor-pointer text-left"
              >
                {qp}
              </button>
            ))}
          </div>
        </div>

        {messages.map((m, idx) => (
          <div
            key={m.id || idx}
            className={
              m.role === 'user'
                ? 'ml-10 px-3.5 py-2.5 rounded-2xl rounded-br-md bg-[#102A43] text-white text-[13px] leading-relaxed whitespace-pre-wrap break-words'
                : 'mr-4 px-3.5 py-3 rounded-2xl rounded-bl-md bg-white border border-[#E3EAF2] shadow-sm text-[#102A43] text-[13px] leading-relaxed space-y-2'
            }
          >
            {m.role === 'user' ? (
              <div>{m.text}</div>
            ) : m.text ? (
              <AiFormattedText text={m.text} />
            ) : (
              <div className="flex items-center gap-2 text-[#33506E] text-xs font-bold">
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
                <span>AI Saarthi is thinking…</span>
              </div>
            )}

            {m.role === 'assistant' && m.actions?.length > 0 && (
              <div className="flex flex-wrap gap-1.5 pt-1">
                {m.actions.map((act, aIdx) => (
                  <button
                    key={`${act.type}_${aIdx}`}
                    type="button"
                    onClick={() => handleActionClick(act)}
                    className="px-2.5 py-1.5 rounded-full bg-[#C24E0A] hover:bg-[#B34A08] text-white font-bold text-[11px] inline-flex items-center gap-1 cursor-pointer"
                  >
                    <Target className="w-3 h-3" />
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
                      onClose();
                      onNavigateRoute(rt.route);
                    }}
                    className="px-2.5 py-1.5 rounded-full bg-white hover:border-[#C24E0A] border border-[#C9DCEC] text-[#C24E0A] font-bold text-[11px] inline-flex items-center gap-1 cursor-pointer"
                  >
                    <span>{rt.label}</span>
                    <ArrowRight className="w-3 h-3" />
                  </button>
                ))}
              </div>
            )}

            {m.role === 'assistant' && idx > 0 && !m.streaming && m.text && (
              <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                <div className="flex items-center gap-3">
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
                    className="text-[11px] font-bold text-[#5B6B7C] hover:text-[#C24E0A] inline-flex items-center gap-1 cursor-pointer"
                  >
                    {speakingIdx === idx ? (
                      <Square className="w-2.5 h-2.5 fill-[#C24E0A] text-[#C24E0A]" />
                    ) : (
                      <Volume2 className="w-3.5 h-3.5" />
                    )}
                    <span>{speakingIdx === idx ? 'Stop' : 'Listen'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={async () => {
                      try {
                        await navigator.clipboard.writeText(m.text);
                        setCopiedIdx(idx);
                        setTimeout(() => setCopiedIdx(null), 1600);
                      } catch {}
                    }}
                    className="text-[11px] font-bold text-[#5B6B7C] hover:text-[#C24E0A] inline-flex items-center gap-1 cursor-pointer"
                  >
                    {copiedIdx === idx ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                    <span>{copiedIdx === idx ? 'Copied' : 'Copy'}</span>
                  </button>
                </div>
                <AiFeedbackBar cacheKey={m.cacheKey} />
              </div>
            )}
          </div>
        ))}

        {errorMsg && (
          <div className="p-3 rounded-2xl bg-[#FFF3EC] border border-[#F0D9C8] text-[12px] text-[#7A3A12] space-y-2">
            <div>{errorMsg}</div>
            {limitHit && onOpenPassPro && (
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onOpenPassPro('paid', 'maha_pack_vip');
                }}
                className="px-3 py-1.5 rounded-full bg-[#C24E0A] hover:bg-[#B34A08] text-white font-bold text-[11px] inline-flex items-center gap-1 cursor-pointer"
              >
                <span>View upgrade plans</span>
                <ArrowRight className="w-3 h-3" />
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
        className="px-3 pt-2.5 pb-2 border-t border-[#E3EAF2] bg-white"
      >
        {!user ? (
          <button
            type="button"
            onClick={() => {
              onClose();
              onOpenAuth?.('Log in with a free account to chat with AI Saarthi.');
            }}
            className="w-full min-h-[44px] py-2.5 rounded-full bg-[#C24E0A] hover:bg-[#B34A08] text-white font-bold text-[13px] flex items-center justify-center gap-1.5 cursor-pointer"
          >
            <LogIn className="w-4 h-4" />
            <span>Log in free to chat with AI Saarthi</span>
          </button>
        ) : (
          <div className="flex items-center gap-2">
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={listening ? 'Listening… please speak' : 'Ask your doubt…'}
              className="flex-1 min-w-0 min-h-[44px] px-4 py-2.5 rounded-full bg-[#F5F8FC] border border-[#DCE6F0] text-[13px] text-[#102A43] placeholder-[#8CA0B5] focus:outline-none focus:border-[#C24E0A]"
            />
            {isSpeechRecognitionSupported() && (
              <button
                type="button"
                onClick={handleToggleVoiceInput}
                title={listening ? 'Stop microphone' : 'Speak in Hindi or English'}
                aria-label={listening ? 'Stop voice input' : 'Speak question with microphone'}
                className={`min-w-[44px] min-h-[44px] rounded-full border cursor-pointer shrink-0 flex items-center justify-center ${
                  listening
                    ? 'bg-[#B3261E] border-[#B3261E] text-white animate-pulse'
                    : 'bg-white hover:bg-[#EEF3F9] border-[#DCE6F0] text-[#33506E]'
                }`}
              >
                {listening ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
              </button>
            )}
            <button
              type="submit"
              disabled={loading || !query.trim()}
              aria-label="Send message to AI Saarthi"
              className="min-w-[44px] min-h-[44px] rounded-full bg-[#C24E0A] hover:bg-[#B34A08] text-white disabled:opacity-40 cursor-pointer shrink-0 flex items-center justify-center"
            >
              <ArrowUp className="w-4.5 h-4.5" />
            </button>
          </div>
        )}
        <p className="text-center text-[10px] text-[#5B6B7C] mt-1.5">
          AI answers can make mistakes. Verify important facts.
        </p>
      </form>
    </div>
  );
}
