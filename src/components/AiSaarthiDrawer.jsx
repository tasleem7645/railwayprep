import React, { useState, useEffect, useRef, useMemo } from 'react';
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

const getWelcomeMsg = (lang) => ({
  role: 'assistant',
  text:
    lang === 'en'
      ? 'Hello, I am RailwayPrep AI Saarthi. 🚆 Ask me about a shortcut for any RRB ALP/NTPC/Group D question, the A-1 medical rules, document-verification dates, or a 15-question drill for your weak topics.'
      : 'नमस्ते! मैं RailwayPrep AI सारथी हूँ। 🚆 RRB ALP/NTPC/Group D के किसी प्रश्न की युक्ति, A-1 चिकित्सा नियम, दस्तावेज़ सत्यापन की तिथि या कमज़ोर विषयों के लिए 15-प्रश्न अभ्यास के बारे में पूछें।',
  routes: [
    { label: '📸 Photo Doubt Solver', route: 'tools/ai-photo-doubt-solver' },
    { label: '📄 Answer Key Predictor', route: 'tools/rrb-answer-key-calculator' },
  ],
  actions: [],
});

const BASE_QUICK_PROMPTS = [
  'What are the ALP A-1 eye test 6/6 and colour-vision rules?',
  'Create a 30-question 2026 hybrid mock test (new questions + PYQs) for me.',
  'Launch a 15-question mini test on my weak topics.',
  'Start a 100% unseen, difficult topper-level mock test.',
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
    return saved.length > 0 ? [getWelcomeMsg(lang), ...saved] : [getWelcomeMsg(lang)];
  });
  const [cloudMemSynced, setCloudMemSynced] = useState(false);
  const [quotaInfo, setQuotaInfo] = useState(null);
  const [errorMsg, setErrorMsg] = useState('');
  const [limitHit, setLimitHit] = useState(false);
  const [speakingIdx, setSpeakingIdx] = useState(null);
  const [listening, setListening] = useState(false);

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
          setMessages((prev) => (prev.length <= 1 ? [getWelcomeMsg(lang), ...mem.chatHistory] : prev));
        }
      });
    }
  }, [user, quotaInfo, cloudMemSynced, lang]);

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
      list[2] = `Give me a 15-question test and study tips for my weak topic "${telemetry.weakTopics[0].topic}".`;
    }
    if (String(activeTab || '').includes('cbat')) {
      list.unshift('How can I score T >= 42 in all five CBAT psychometric batteries?');
    } else if (String(activeTab || '').includes('answer-key')) {
      list.unshift('Explain the RRB normalisation process and the rules for challenging the answer key.');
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
      if (onOpenAuth) onOpenAuth('Please sign in with a free account to chat with AI Saarthi.');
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
          ? 'This feature is being set up. Please try again shortly.\n\nIn the meantime, you may use the RailwayPrep tools below:'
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
      setErrorMsg(err?.message || 'AI Saarthi is currently busy. Please try again shortly.');
    } finally {
      setLoading(false);
    }
  };

  const drawerStyle = drawerPos
    ? { left: `${drawerPos.x}px`, top: `${drawerPos.y}px`, right: 'auto', bottom: 'auto' }
    : undefined;

  const quotaSubtitle = quotaInfo
    ? `Fresh Left: ${quotaInfo.remaining_fresh}/${quotaInfo.fresh_limit} (${String(quotaInfo.tier || 'free').replace('_', ' ').toUpperCase()})`
    : 'Context-Aware Mentor • Free 2/day • VIP 50/day';

  return (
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
            className={`min-w-[36px] min-h-[36px] p-1.5 rounded-lg bg-slate-800/70 border border-slate-700/80 text-slate-300 hover:text-teal-300 flex items-center justify-center shrink-0 ${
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
                setMessages([getWelcomeMsg(lang)]);
                setErrorMsg('');
                clearSaarthiPersistentHistory();
              }}
              title="Clear conversation"
              aria-label="Clear conversation"
              className="min-w-[36px] min-h-[36px] p-1.5 rounded-xl bg-slate-800/80 text-slate-400 hover:text-amber-300 flex items-center justify-center cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
            </button>
          )}
          <button
            type="button"
            onClick={cycleCornerDock}
            title="Move to another corner"
            aria-label="Move AI Saarthi to next screen corner"
            className="min-w-[36px] min-h-[36px] p-1.5 rounded-xl bg-slate-800/80 text-slate-400 hover:text-teal-300 flex items-center justify-center cursor-pointer"
          >
            <Move className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={() => {
              stopAiSpeech();
              onClose();
            }}
            aria-label="Close AI Saarthi"
            className="min-w-[36px] min-h-[36px] p-1.5 rounded-xl bg-slate-800/80 text-slate-400 hover:text-white flex items-center justify-center cursor-pointer"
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
              className="px-2.5 py-1.5 rounded-full bg-slate-950 hover:bg-slate-800 border border-slate-700 text-[10px] text-slate-300 hover:text-teal-300 cursor-pointer text-left"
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
                <span>{lang === 'en' ? 'AI Saarthi is thinking...' : 'AI सारथी विचार कर रहा है...'}</span>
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
                      onClose();
                      onNavigateRoute(rt.route);
                    }}
                    className="px-2.5 py-1.5 rounded-lg bg-indigo-500/20 hover:bg-indigo-500/30 border border-indigo-400/40 text-indigo-200 font-bold text-[10px] inline-flex items-center gap-1 cursor-pointer"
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
                  onClose();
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
              onClose();
              onOpenAuth?.('Please sign in with a free account to use AI Saarthi.');
            }}
            className="w-full min-h-[40px] py-2 rounded-xl bg-teal-500 text-slate-950 font-black text-xs flex items-center justify-center gap-1.5 cursor-pointer"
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
              placeholder={listening ? (lang === 'en' ? 'Listening... please speak.' : 'सुन रहा हूँ... कृपया बोलिए।') : lang === 'en' ? 'Ask a question, follow-up or drill...' : 'प्रश्न, अनुवर्ती प्रश्न या अभ्यास पूछें...'}
              className="flex-1 min-h-[40px] px-3 py-2 rounded-xl bg-slate-900 border border-slate-800 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-teal-500"
            />
            {isSpeechRecognitionSupported() && (
              <button
                type="button"
                onClick={handleToggleVoiceInput}
                title={listening ? 'Stop Mic' : 'Speak in Hindi/English'}
                aria-label={listening ? 'Stop voice input' : 'Speak question with microphone'}
                className={`min-w-[40px] min-h-[40px] p-2.5 rounded-xl border cursor-pointer shrink-0 transition-colors flex items-center justify-center ${
                  listening
                    ? 'bg-rose-500 border-rose-400 text-white rp-keep-white animate-pulse'
                    : 'bg-slate-900 hover:bg-slate-800 border-slate-700 text-teal-300'
                }`}
              >
                {listening ? <MicOff className="w-3.5 h-3.5" /> : <Mic className="w-3.5 h-3.5" />}
              </button>
            )}
            <button
              type="submit"
              disabled={loading || !query.trim()}
              aria-label="Send message to AI Saarthi"
              className="min-w-[40px] min-h-[40px] p-2.5 rounded-xl bg-indigo-500 hover:bg-indigo-400 text-white rp-keep-white disabled:opacity-50 cursor-pointer shrink-0 flex items-center justify-center"
            >
              <Send className="w-3.5 h-3.5" />
            </button>
          </>
        )}
      </form>
    </div>
  );
}
