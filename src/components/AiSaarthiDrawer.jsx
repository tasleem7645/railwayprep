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
  MapPin,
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
import {
  EXAM_CATALOG,
  EXAM_PREFERENCES_EVENT,
  examById,
  loadExamPreferences,
} from '../utils/examPreferences';
import AiFeedbackBar from './AiFeedbackBar';
import HelpAssistantPanel from './HelpAssistantPanel';
import { LifeBuoy } from 'lucide-react';

const DEFAULT_WELCOME_MSG = {
  role: 'assistant',
  text: 'Hello! I am AI Saarthi, your RailwayPrep study tutor. Ask me for a shortcut, a concept explanation, or a practice drill for RRB ALP, NTPC or Group D.',
  routes: [
    { label: 'Photo Doubt Solver', route: 'tools/ai-photo-doubt-solver' },
    { label: 'Answer Key Checker', route: 'tools/rrb-answer-key-calculator' },
  ],
  actions: [],
};

// Exam landing routes -> display label (checker routes resolve via catalog).
const EXAM_LANDING_LABELS = {
  'rrb-alp': 'RRB ALP',
  'rrb-ntpc': 'RRB NTPC',
  'rrb-group-d': 'RRB Group D',
  'rrb-technician': 'RRB Technician',
  'rrb-je': 'RRB JE',
  'rrb-rpf': 'RPF SI & Constable',
};

/**
 * Page-aware Saarthi context: where the student is, which exam to
 * personalise for (the page's exam first, else their first chosen exam),
 * and suggestion chips that match the page. Recomputed whenever the
 * route or exam preferences change.
 */
function buildPageContext(activeTab, examLabels) {
  const tab = String(activeTab || 'home');
  const firstExam = examLabels[0] || 'RRB ALP';
  const checkerExam = EXAM_CATALOG.find((e) => e.checker === tab);
  const landingExam = EXAM_LANDING_LABELS[tab];

  if (tab.includes('answer-key') || tab.includes('checker') || tab === 'shift-wise-marks-analysis' || tab === 'cutoff-predictor') {
    const exam = checkerExam?.label || firstExam;
    const checkerLabel =
      tab === 'shift-wise-marks-analysis'
        ? 'Shift-Wise Analysis'
        : tab === 'cutoff-predictor'
          ? 'Cutoff Predictor'
          : 'Answer Key Checker';
    return {
      pageLabel: checkerLabel,
      exam,
      prompts: [
        `What rank can I expect in ${exam} with my score?`,
        'How does normalisation change my marks?',
        'What does the zone-wise cutoff mean for selection?',
        `How do I raise an objection in the ${exam} answer key?`,
      ],
    };
  }
  if (landingExam) {
    return {
      pageLabel: `${landingExam} exam page`,
      exam: landingExam,
      prompts: [
        `${landingExam} syllabus in short, subject-wise`,
        `${landingExam} exam pattern, marking and negative marking`,
        `What is a safe score / expected cutoff for ${landingExam}?`,
        `Make a preparation plan for ${landingExam}`,
      ],
    };
  }
  if (tab === 'notes' || tab.startsWith('notes/') || tab === 'super-coaching' || tab === 'syllabus') {
    return {
      pageLabel: tab === 'super-coaching' ? 'Super Coaching' : tab === 'syllabus' ? 'Syllabus' : 'Smart Notes',
      exam: firstExam,
      prompts: [
        'Explain this chapter in simple words with examples',
        `Make a 7-day revision plan for ${firstExam}`,
        'Give me PYQ-style practice questions from this topic',
        'What are the most important formulas to revise?',
      ],
    };
  }
  if (tab === 'pyq-explorer') {
    return {
      pageLabel: 'PYQ Explorer',
      exam: firstExam,
      prompts: [
        `Which chapters repeat most in ${firstExam} PYQs?`,
        'How should I practise previous-year papers in CBT mode?',
        'Time management strategy for solving PYQ shifts',
        'Trick for train speed and time-work questions',
      ],
    };
  }
  if (tab === 'mock-tests' || tab === 'ai-personal-mock' || tab === 'toughest-questions' || tab === 'challenge') {
    const mockLabel =
      tab === 'ai-personal-mock'
        ? 'AI Personal Mock'
        : tab === 'toughest-questions'
          ? 'Toughest Questions'
          : tab === 'challenge'
            ? 'Challenge Mode'
            : 'Mock Tests';
    return {
      pageLabel: mockLabel,
      exam: firstExam,
      prompts: [
        `How do I find and fix my weak topics for ${firstExam}?`,
        'How can I improve my mock test score?',
        'Time management strategy for the CBT exam',
        'Trick for train speed and time-work questions',
      ],
    };
  }
  if (tab === 'pricing') {
    return {
      pageLabel: 'Pass Pro pricing',
      exam: firstExam,
      prompts: [
        'What benefits do I get with Pass Pro?',
        'How do I redeem points for Pass Pro days?',
        'Is Pass Pro worth it for my preparation?',
        `Make a study plan for ${firstExam} with Pass Pro`,
      ],
    };
  }
  if (tab.includes('daily-quiz') || tab.includes('current-affairs')) {
    return {
      pageLabel: tab.includes('current-affairs') ? 'Current Affairs' : 'Daily Quiz',
      exam: firstExam,
      prompts: [
        "Explain today's current affairs in short",
        `Ask me 5 GK questions for ${firstExam}`,
        'Important static GK topics for railway exams',
        'How do I remember current affairs for the exam?',
      ],
    };
  }
  if (tab === 'live-tests') {
    return {
      pageLabel: 'Live Tests',
      exam: firstExam,
      prompts: [
        'How do live test ranks and leaderboards work?',
        `How should I prepare before a ${firstExam} live test?`,
        'How do I analyse my live test result?',
        'Time management strategy for the CBT exam',
      ],
    };
  }
  if (tab === 'group-test') {
    return {
      pageLabel: 'Group Test',
      exam: firstExam,
      prompts: [
        'How does the group test / friend challenge work?',
        `Challenge plan: beat my friend in ${firstExam} mocks`,
        'How can I improve my mock test score?',
        'Trick for percentage and ratio questions',
      ],
    };
  }
  if (tab === 'tools' || tab.startsWith('tools/')) {
    return {
      pageLabel: 'Student Tools',
      exam: firstExam,
      prompts: [
        'Which RailwayPrep tool should I use for my doubt?',
        'How do I check my answer key score and rank?',
        `Am I eligible for ${firstExam}? Explain the criteria`,
        'Explain the SI unit of force with an example',
      ],
    };
  }
  if (tab === 'leaderboard') {
    return {
      pageLabel: 'Leaderboard',
      exam: firstExam,
      prompts: [
        'How is the leaderboard rank calculated?',
        `What score do toppers get in ${firstExam} mocks?`,
        'How can I improve my mock test score?',
        'Make a 7-day revision plan',
      ],
    };
  }
  return {
    pageLabel: 'Home',
    exam: firstExam,
    prompts: [
      `Make a preparation plan for ${firstExam}`,
      `${firstExam} exam pattern in short`,
      'Trick for train speed questions',
      'Make a 7-day revision plan',
    ],
  };
}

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
  const [examIds, setExamIds] = useState(() => loadExamPreferences());
  const [panelTab, setPanelTab] = useState('help');

  useEffect(() => {
    const onPrefs = (e) => {
      const ids = e?.detail?.examIds;
      setExamIds(Array.isArray(ids) ? ids : loadExamPreferences());
    };
    window.addEventListener(EXAM_PREFERENCES_EVENT, onPrefs);
    return () => window.removeEventListener(EXAM_PREFERENCES_EVENT, onPrefs);
  }, []);

  const examLabels = useMemo(
    () => examIds.map((id) => examById(id)?.label).filter(Boolean),
    [examIds]
  );
  const pageContext = useMemo(
    () => buildPageContext(activeTab, examLabels),
    [activeTab, examLabels]
  );
  const welcomeText = useMemo(() => {
    const preparing = examLabels.length
      ? ` You are preparing for ${examLabels.join(', ')}.`
      : '';
    return `Hello! I am AI Saarthi, your RailwayPrep study tutor. I can see you are on the ${pageContext.pageLabel} page.${preparing} Ask me anything — a doubt, a shortcut, a revision plan or your expected rank.`;
  }, [pageContext, examLabels]);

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
    const list = [...pageContext.prompts];
    if (String(activeTab || '').includes('cbat')) {
      list[0] = 'How do I score T-score 42 or more in CBAT?';
    }
    const telemetry = getSaarthiTelemetryContext({ activeTab });
    if (telemetry?.weakTopics?.[0]?.topic && pageContext.pageLabel !== 'Pass Pro pricing') {
      list[3] = `Practice drill on my weak topic: ${telemetry.weakTopics[0].topic}`;
    }
    return list.slice(0, 4);
  }, [activeTab, pageContext]);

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
      const appContext = {
        ...getSaarthiTelemetryContext({ activeTab }),
        page: activeTab,
        pageLabel: pageContext.pageLabel,
        examPreferences: examLabels,
        context: `The student is currently on the ${pageContext.pageLabel} page of RailwayPrep${
          examLabels.length ? ` and is preparing for ${examLabels.join(', ')}` : ''
        }. Tailor the answer to this page and exam where relevant.`,
      };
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
    ? `${quotaInfo.remaining_fresh}/${quotaInfo.fresh_limit} left today`
    : '2 free/day';

  return (
    <div
      ref={containerRef}
      style={drawerStyle}
      className={`fixed bottom-[calc(var(--rp-ai-bottom,80px)+64px)] md:bottom-[84px] right-3 sm:right-5 z-[var(--rp-z-ai,60)] print:hidden w-[calc(100vw-24px)] max-w-sm rounded-3xl bg-[#F5F8FC] dark:bg-[#0B0E14] border border-[#DCE6F0] dark:border-[#252B3B] shadow-[0_24px_56px_rgba(11,30,51,0.38)] overflow-hidden flex flex-col max-h-[calc(100dvh-172px)] ${
        isDragging ? 'ring-2 ring-[#F59E0B]/70' : 'animate-fade-in'
      }`}
    >
      {/* Header — navy gradient (Stitch Option A), drag handle is the avatar */}
      <div style={{ backgroundImage: 'linear-gradient(135deg, #163A5F 0%, #102A43 55%, #0B1E33 100%)' }} className="rp-navy-chrome rp-keep-white px-3.5 py-3 text-white flex items-center gap-2.5">
        <button
          type="button"
          style={{ backgroundImage: 'linear-gradient(135deg, #F97316, #C24E0A)', touchAction: 'none', WebkitUserSelect: 'none', userSelect: 'none' }}
          onPointerDown={(e) => startPointerDrag(e, 'drawer')}
          onPointerMove={movePointerDrag}
          onPointerUp={endPointerDrag}
          onPointerCancel={endPointerDrag}
          onLostPointerCapture={endPointerDrag}
          onKeyDown={(e) => handleDragKeyDown(e, 'drawer')}
          aria-label="Drag AI Saarthi panel. Use arrow keys to move."
          title="Drag to move AI Saarthi"
          className={`relative w-11 h-11 rounded-full text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.35)] flex items-center justify-center shrink-0 ${
            isDragging ? 'cursor-grabbing' : 'cursor-grab'
          }`}
        >
          <Sparkles className="w-5 h-5" />
          <span className="absolute -top-0.5 -right-0.5 flex h-2.5 w-2.5" aria-hidden="true">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
            <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-emerald-400 ring-2 ring-[#102A43]" />
          </span>
        </button>
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-1.5 text-[15px] font-extrabold leading-tight truncate">
            {panelTab === 'help' ? 'Help & Support' : 'AI Saarthi'}
            <span style={{ color: '#FDE68A' }} className="rounded-full bg-white/15 px-1.5 py-px text-[10px] font-bold tracking-wide">Instant answers 24×7</span>
          </div>
          <div className="text-[11px] text-sky-100/85 leading-tight truncate">
            {panelTab === 'help' ? 'Online · Instant answers, no limit' : 'Online · Ask anything'}
          </div>
        </div>
        {panelTab === 'ai' && (
          <span className="px-2.5 py-1 rounded-full bg-white/12 border border-white/15 text-white text-[11px] font-bold whitespace-nowrap shrink-0">
            {quotaPill}
          </span>
        )}
        <button
          type="button"
          onClick={() => {
            stopAiSpeech();
            onClose();
          }}
          aria-label="Close AI Saarthi"
          className="min-w-[36px] min-h-[36px] rounded-full text-sky-100 hover:bg-white/12 hover:text-white flex items-center justify-center cursor-pointer shrink-0"
        >
          <X className="w-4.5 h-4.5" />
        </button>
      </div>

      {/* Context banner: current page + chosen exams */}
      <div className="px-3.5 py-2 bg-[#EAF2FB] dark:bg-[#141822] border-b border-[#DCE6F0] dark:border-[#252B3B] flex items-center gap-1.5">
        <MapPin className="w-3.5 h-3.5 text-[#C24E0A] dark:text-[#FB923C] shrink-0" aria-hidden="true" />
        <p className="text-[11.5px] font-semibold text-[#33506E] dark:text-[#94A3B8] leading-snug truncate">
          You are on <span className="text-[#102A43] dark:text-[#F8FAFC] font-bold">{pageContext.pageLabel}</span>
          {examLabels.length > 0 ? (
            <>
              {' '}· Preparing for{' '}
              <span className="text-[#102A43] dark:text-[#F8FAFC] font-bold">{examLabels.join(', ')}</span>
            </>
          ) : (
            <> · Answers are tailored to this page</>
          )}
        </p>
      </div>


      {/* Help (rule-based, unlimited) / AI Saarthi tabs */}
      <div className="px-3.5 pt-2.5 bg-white dark:bg-[#141822] flex gap-1.5" role="tablist" aria-label="Help or AI Saarthi">
        <button type="button" role="tab" aria-selected={panelTab === 'help'} onClick={() => setPanelTab('help')}
          className={`flex-1 min-h-[38px] rounded-full text-[12px] font-extrabold inline-flex items-center justify-center gap-1.5 cursor-pointer border ${panelTab === 'help' ? 'bg-[#102A43] dark:bg-[#EA580C] text-white rp-keep-white border-[#102A43] dark:border-[#EA580C]' : 'bg-white dark:bg-[#1B2230] text-[#33506E] dark:text-[#CBD5E1] border-[#DCE6F0] dark:border-[#252B3B]'}`}>
          <LifeBuoy className="w-3.5 h-3.5" /> Help & Support · No limit
        </button>
        <button type="button" role="tab" aria-selected={panelTab === 'ai'} onClick={() => setPanelTab('ai')}
          className={`flex-1 min-h-[38px] rounded-full text-[12px] font-extrabold inline-flex items-center justify-center gap-1.5 cursor-pointer border ${panelTab === 'ai' ? 'bg-[#102A43] dark:bg-[#EA580C] text-white rp-keep-white border-[#102A43] dark:border-[#EA580C]' : 'bg-white dark:bg-[#1B2230] text-[#33506E] dark:text-[#CBD5E1] border-[#DCE6F0] dark:border-[#252B3B]'}`}>
          <Sparkles className="w-3.5 h-3.5" /> AI Saarthi
        </button>
      </div>
      {panelTab === 'help' ? (
        <HelpAssistantPanel user={user} onNavigateRoute={onNavigateRoute} onOpenAuth={onOpenAuth}
          onOpenPassPro={onOpenPassPro} onClose={onClose} onSwitchToAi={() => setPanelTab('ai')} />
      ) : (
      <>
      {/* Daily limit strip + panel utilities */}
      <div className="px-3.5 py-1.5 bg-white dark:bg-[#141822] border-b border-[#E3EAF2] dark:border-[#252B3B] flex items-center justify-between gap-2">
        <p className="text-[11px] text-[#33506E] dark:text-[#94A3B8] truncate">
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
              className="min-w-[28px] min-h-[28px] rounded-lg text-[#5B6B7C] dark:text-[#94A3B8] hover:bg-white dark:hover:bg-[#1B2230] hover:text-[#C24E0A] dark:hover:text-[#FB923C] flex items-center justify-center cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
            </button>
          )}
          <button
            type="button"
            onClick={cycleCornerDock}
            title="Move to another corner"
            aria-label="Move AI Saarthi to next screen corner"
            className="min-w-[28px] min-h-[28px] rounded-lg text-[#5B6B7C] dark:text-[#94A3B8] hover:bg-white dark:hover:bg-[#1B2230] hover:text-[#102A43] dark:hover:text-[#F8FAFC] flex items-center justify-center cursor-pointer"
          >
            <Move className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      <div ref={chatScrollRef} className="flex-1 overflow-y-auto p-3.5 space-y-3 custom-scrollbar">
        <div>
          <p className="text-[11px] font-bold text-[#5B6B7C] dark:text-[#94A3B8] mb-2">Suggested for this page</p>
          <div className="grid grid-cols-2 gap-1.5">
            {quickPrompts.map((qp) => (
              <button
                key={qp}
                type="button"
                onClick={() => handleSend(qp)}
                className="px-2.5 py-2 rounded-2xl bg-white dark:bg-[#141822] hover:border-[#C24E0A] border border-[#C9DCEC] dark:border-[#252B3B] text-[11px] leading-snug text-[#102A43] dark:text-[#E2E8F0] cursor-pointer text-left"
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
                ? 'ml-10 px-3.5 py-2.5 rounded-2xl rounded-br-md bg-[#102A43] dark:bg-[#EA580C] text-white rp-keep-white text-[13px] leading-relaxed whitespace-pre-wrap break-words'
                : 'mr-4 px-3.5 py-3 rounded-2xl rounded-bl-md bg-white dark:bg-[#141822] border border-[#E3EAF2] dark:border-[#252B3B] shadow-sm text-[#102A43] dark:text-[#F8FAFC] text-[13px] leading-relaxed space-y-2'
            }
          >
            {m.role === 'user' ? (
              <div>{m.text}</div>
            ) : idx === 0 ? (
              <AiFormattedText text={welcomeText} />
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
                    className="px-2.5 py-1.5 rounded-full bg-white dark:bg-[#1B2230] hover:border-[#C24E0A] border border-[#C9DCEC] dark:border-[#252B3B] text-[#C24E0A] dark:text-[#FB923C] font-bold text-[11px] inline-flex items-center gap-1 cursor-pointer"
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
          <div className="p-3 rounded-2xl bg-[#FFF3EC] dark:bg-[#EA580C]/15 border border-[#F0D9C8] dark:border-[#EA580C]/40 text-[12px] text-[#7A3A12] dark:text-[#FDBA74] space-y-2">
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
        className="px-3 pt-2.5 pb-2 border-t border-[#E3EAF2] dark:border-[#252B3B] bg-white dark:bg-[#141822]"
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
              placeholder={listening ? 'Listening… please speak' : 'Ask anything — doubts, plans, shortcuts…'}
              className="flex-1 min-w-0 min-h-[44px] px-4 py-2.5 rounded-full bg-[#F5F8FC] dark:bg-[#0B0E14] border border-[#DCE6F0] dark:border-[#2E3648] text-[13px] text-[#102A43] dark:text-[#F8FAFC] placeholder-[#8CA0B5] dark:placeholder-[#94A3B8] focus:outline-none focus:border-[#C24E0A]"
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
                    : 'bg-white dark:bg-[#1B2230] hover:bg-[#EEF3F9] dark:hover:bg-[#252B3B] border-[#DCE6F0] dark:border-[#2E3648] text-[#33506E] dark:text-[#CBD5E1]'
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
        <p className="text-center text-[10px] text-[#5B6B7C] dark:text-[#94A3B8] mt-1.5">
          AI answers can make mistakes. Verify important facts.
        </p>
      </form>
      </>
      )}
    </div>
  );
}
