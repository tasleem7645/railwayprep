import React, { useEffect, useRef, useState } from 'react';
import { ArrowRight, ArrowUp, LifeBuoy, Mic, Sparkles, Square, Volume2, VolumeX } from 'lucide-react';
import { HELP_TOPICS, matchHelpTopic } from '../utils/helpBotKnowledge';
import {
  detectQuestionLang,
  isVoiceInputSupported,
  isVoiceOutputSupported,
  speakHelpText,
  startHelpListening,
  stopHelpSpeech,
} from '../utils/helpVoice';
import { supabase } from '../lib/supabaseClient';
import { trackEvent } from '../utils/googleServices';
import { filterLiveCmsRows } from '../utils/cmsPublish';

const FALLBACK_TEXT =
  'I could not find an exact answer for that. For study doubts and detailed guidance, ask AI Saarthi. For payment or account problems, send a support ticket and we will reply in your account.';
const FALLBACK_HI =
  'Iska exact jawab mujhe nahi mila. Padhai ke doubt aur detail guidance ke liye AI Saarthi se puchiye. Payment ya account ki samasya ho to support ticket bhejiye, jawab aapke account mein milega.';

// Animated robot avatar: idle bob, listening pulse rings, speaking mouth bars.
function RobotAvatar({ state }) {
  const listening = state === 'listening';
  const speaking = state === 'speaking';
  return (
    <div className="relative w-14 h-14 shrink-0" aria-hidden="true">
      <style>{`
        @keyframes rp-bot-bob { 0%,100% { transform: translateY(0); } 50% { transform: translateY(-2.5px); } }
        @keyframes rp-bot-ring { 0% { transform: scale(.72); opacity:.75; } 100% { transform: scale(1.28); opacity:0; } }
        @keyframes rp-bot-mouth { 0%,100% { transform: scaleY(.35); } 50% { transform: scaleY(1); } }
        @keyframes rp-bot-blink { 0%,92%,100% { transform: scaleY(1); } 95% { transform: scaleY(.12); } }
        @keyframes rp-bot-ear { 0%,100% { opacity:.45; } 50% { opacity:1; } }
        .rp-bot { animation: rp-bot-bob 2.6s ease-in-out infinite; transform-origin: 50% 60%; }
        .rp-bot-ring { animation: rp-bot-ring 1.25s ease-out infinite; transform-origin: 50% 50%; }
        .rp-bot-mouthbar { animation: rp-bot-mouth .42s ease-in-out infinite; transform-origin: 50% 50%; }
        .rp-bot-eye { animation: rp-bot-blink 3.8s ease-in-out infinite; transform-origin: 50% 50%; }
        .rp-bot-ear { animation: rp-bot-ear .8s ease-in-out infinite; }
        @media (prefers-reduced-motion: reduce) {
          .rp-bot,.rp-bot-ring,.rp-bot-mouthbar,.rp-bot-eye,.rp-bot-ear { animation: none; }
        }
      `}</style>
      {listening && (
        <>
          <span className="rp-bot-ring absolute inset-0 rounded-full border-2 border-[#C24E0A]" />
          <span className="rp-bot-ring absolute inset-0 rounded-full border-2 border-[#F06414]" style={{ animationDelay: '.45s' }} />
        </>
      )}
      <svg viewBox="0 0 64 64" className="rp-bot relative w-14 h-14 drop-shadow-md">
        <line x1="32" y1="6" x2="32" y2="14" stroke="#102A43" strokeWidth="3" strokeLinecap="round" />
        <circle cx="32" cy="5" r="3.4" fill={listening ? '#C24E0A' : speaking ? '#0F766E' : '#F06414'} className={listening || speaking ? 'rp-bot-ear' : undefined} />
        <rect x="4" y="26" width="6" height="14" rx="3" fill={listening ? '#C24E0A' : '#33506E'} className={listening ? 'rp-bot-ear' : undefined} />
        <rect x="54" y="26" width="6" height="14" rx="3" fill={listening ? '#C24E0A' : '#33506E'} className={listening ? 'rp-bot-ear' : undefined} />
        <rect x="10" y="14" width="44" height="38" rx="13" fill="#102A43" />
        <rect x="15" y="19" width="34" height="28" rx="10" fill="#EAF3FC" />
        <circle cx="25" cy="30" r="3.6" fill="#102A43" className="rp-bot-eye" />
        <circle cx="39" cy="30" r="3.6" fill="#102A43" className="rp-bot-eye" />
        <circle cx="26.2" cy="28.8" r="1.2" fill="#fff" />
        <circle cx="40.2" cy="28.8" r="1.2" fill="#fff" />
        <circle cx="19.5" cy="37" r="2.6" fill="#F6B48A" opacity=".85" />
        <circle cx="44.5" cy="37" r="2.6" fill="#F6B48A" opacity=".85" />
        {speaking ? (
          <g fill="#C24E0A">
            {[24, 28.5, 33, 37.5].map((x, i) => (
              <rect key={x} x={x} y="38.5" width="3" height="7" rx="1.5" className="rp-bot-mouthbar" style={{ animationDelay: `${i * 0.11}s` }} />
            ))}
          </g>
        ) : listening ? (
          <circle cx="32" cy="42" r="3" fill="none" stroke="#C24E0A" strokeWidth="2.4" />
        ) : (
          <path d="M25 40.5 Q32 46 39 40.5" fill="none" stroke="#C24E0A" strokeWidth="2.6" strokeLinecap="round" />
        )}
      </svg>
    </div>
  );
}

const WELCOME = {
  role: 'bot',
  text: 'Hello! I am the RailwayPrep Help Assistant. Tap a topic below or type your question in English or Hinglish — answers are instant and unlimited.',
};

// Normal rule-based chatbot (no AI): quick buttons + keyword matching.
// Falls back to AI Saarthi tab / support ticket when nothing matches.
export default function HelpAssistantPanel({ user, onNavigateRoute, onOpenAuth, onOpenPassPro, onClose, onSwitchToAi }) {
  const [messages, setMessages] = useState([WELCOME]);
  const [query, setQuery] = useState('');
  const [cmsTopics, setCmsTopics] = useState([]);
  const [supportOpen, setSupportOpen] = useState(false);
  const [support, setSupport] = useState({ subject: '', message: '' });
  const [supportState, setSupportState] = useState('');
  const [voiceState, setVoiceState] = useState('idle'); // idle | listening | speaking
  const [voiceReplies, setVoiceReplies] = useState(true);
  const [voiceNotice, setVoiceNotice] = useState('');
  const [speakingIdx, setSpeakingIdx] = useState(-1);
  const scrollRef = useRef(null);
  const stopListeningRef = useRef(null);
  const voiceInputOk = isVoiceInputSupported();
  const voiceOutputOk = isVoiceOutputSupported();

  // Admin-editable Q&A: Admin Panel > Content CMS, kind "help_faq",
  // title = question, body text = answer. Published rows only.
  useEffect(() => {
    let alive = true;
    supabase
      .from('cms_content')
      .select('id,title,body,publish_date')
      .eq('status', 'published')
      .eq('kind', 'help_faq')
      .order('updated_at', { ascending: false })
      .limit(50)
      .then(({ data }) => {
        if (!alive || !data?.length) return;
        const liveRows = filterLiveCmsRows(data);
        setCmsTopics(
          liveRows
            .map((r) => ({
              id: `cms-${r.id}`,
              label: r.title,
              keywords: String(r.title || '').toLowerCase().split(/\s+/).filter((w) => w.length > 3),
              answer: typeof r.body?.text === 'string' ? r.body.text : '',
              actions: [],
            }))
            .filter((t) => t.answer)
        );
      })
      .catch(() => {});
    return () => { alive = false; };
  }, []);

  useEffect(() => {
    if (scrollRef.current) scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
  }, [messages, supportOpen]);

  // Stop mic + speech when the panel closes/unmounts.
  useEffect(() => () => {
    stopListeningRef.current?.();
    stopHelpSpeech();
  }, []);

  const speakAnswer = (spokenText, lang, idx) => {
    if (!voiceOutputOk) return;
    setSpeakingIdx(idx);
    speakHelpText(spokenText, lang, {
      onStart: () => setVoiceState('speaking'),
      onEnd: () => {
        setVoiceState((s) => (s === 'speaking' ? 'idle' : s));
        setSpeakingIdx(-1);
      },
    });
  };

  const stopSpeaking = () => {
    stopHelpSpeech();
    setVoiceState('idle');
    setSpeakingIdx(-1);
  };

  const answerWith = (topic, userText, { byVoice = false } = {}) => {
    const lang = detectQuestionLang(userText);
    const spoken = lang === 'hi' && topic.answerHi ? topic.answerHi : topic.answer;
    setMessages((prev) => {
      const next = [
        ...prev,
        { role: 'user', text: userText, byVoice },
        { role: 'bot', text: topic.answer, spoken, lang, actions: topic.actions || [] },
      ];
      if (byVoice && voiceReplies) {
        // Speak after the message renders.
        setTimeout(() => speakAnswer(spoken, lang, next.length - 1), 60);
      }
      return next;
    });
    trackEvent('help_bot_answer', { topic: topic.id, voice: byVoice ? 'yes' : 'no' });
  };

  const handleAsk = (raw, { byVoice = false } = {}) => {
    const text = String(raw ?? query).trim();
    if (!text) return;
    setQuery('');
    const topic = matchHelpTopic(text, cmsTopics);
    if (topic) {
      answerWith(topic, text, { byVoice });
    } else {
      const lang = detectQuestionLang(text);
      const spoken = lang === 'hi' ? FALLBACK_HI : FALLBACK_TEXT;
      setMessages((prev) => {
        const next = [
          ...prev,
          { role: 'user', text, byVoice },
          {
            role: 'bot',
            text: FALLBACK_TEXT,
            spoken,
            lang,
            actions: [
              { label: 'Ask AI Saarthi', type: 'ai' },
              { label: 'Send a support ticket', type: 'support' },
            ],
          },
        ];
        if (byVoice && voiceReplies) {
          setTimeout(() => speakAnswer(spoken, lang, next.length - 1), 60);
        }
        return next;
      });
      trackEvent('help_bot_fallback');
    }
  };

  const toggleListening = () => {
    if (voiceState === 'listening') {
      stopListeningRef.current?.();
      stopListeningRef.current = null;
      setVoiceState('idle');
      return;
    }
    stopSpeaking();
    setVoiceNotice('');
    if (!voiceInputOk) {
      setVoiceNotice('Voice input is not supported in this browser. Please type your question — Chrome works best for voice.');
      return;
    }
    setVoiceState('listening');
    trackEvent('help_bot_voice_start');
    stopListeningRef.current = startHelpListening({
      onInterim: (t) => setQuery(t),
      onFinal: (t) => {
        setQuery('');
        handleAsk(t, { byVoice: true });
      },
      onError: (kind) => {
        setVoiceState('idle');
        setVoiceNotice(
          kind === 'denied'
            ? 'Mic permission was denied. Allow microphone access in your browser settings, or type your question below.'
            : kind === 'unsupported'
              ? 'Voice input is not supported in this browser. Please type your question — Chrome works best for voice.'
              : 'I could not hear that clearly. Tap the mic and try again, or type your question.'
        );
      },
      onEnd: () => {
        stopListeningRef.current = null;
        setVoiceState((s) => (s === 'listening' ? 'idle' : s));
      },
    });
  };

  const handleAction = (action) => {
    if (action.type === 'ai') return onSwitchToAi?.();
    if (action.type === 'support') return setSupportOpen(true);
    if (action.type === 'auth') { onClose?.(); return onOpenAuth?.('Log in with a free account to continue.'); }
    if (action.type === 'pass') { onClose?.(); return onOpenPassPro?.('paid', 'pass_pro_annual'); }
    if (action.route && onNavigateRoute) { onClose?.(); onNavigateRoute(action.route); }
  };

  const submitSupport = async (e) => {
    e.preventDefault();
    if (!user) { onClose?.(); onOpenAuth?.('Log in to send a support ticket.'); return; }
    if (!support.subject.trim() || !support.message.trim()) return;
    setSupportState('sending');
    const { error } = await supabase.from('support_tickets').insert({
      user_id: user.id, email: user.email,
      subject: support.subject.trim(), message: support.message.trim(),
    });
    if (error) { setSupportState('error'); return; }
    setSupportState('sent');
    setSupport({ subject: '', message: '' });
    setMessages((prev) => [...prev, { role: 'bot', text: 'Your support ticket has been sent. The reply will appear in your account panel.' }]);
    setSupportOpen(false);
  };

  return (
    <div className="flex flex-col flex-1 min-h-0">
      <div className="px-3.5 pt-3">
        <div className="flex items-center gap-3 px-3 py-2.5 rounded-2xl bg-gradient-to-r from-[#181B22] to-[#252936] text-white rp-keep-dark rp-keep-white shadow-sm">
          <RobotAvatar state={voiceState} />
          <div className="min-w-0 flex-1">
            <p className="text-[13px] font-extrabold leading-tight">Help Robot</p>
            <p className="text-[11px] leading-snug text-[#C9DCEC]" aria-live="polite">
              {voiceState === 'listening'
                ? 'Listening… speak now, Hindi or English.'
                : voiceState === 'speaking'
                  ? 'Speaking your answer…'
                  : voiceInputOk
                    ? 'Tap the mic and ask by voice — I will answer by voice too.'
                    : 'Voice input needs Chrome. Typing works everywhere.'}
            </p>
          </div>
          {voiceOutputOk && (
            <button
              type="button"
              onClick={() => {
                if (voiceReplies) stopSpeaking();
                setVoiceReplies((v) => !v);
              }}
              aria-label={voiceReplies ? 'Turn voice answers off' : 'Turn voice answers on'}
              title={voiceReplies ? 'Voice answers: on' : 'Voice answers: off'}
              className="min-w-[40px] min-h-[40px] rounded-full bg-white/15 hover:bg-white/25 text-white cursor-pointer shrink-0 flex items-center justify-center"
            >
              {voiceReplies ? <Volume2 className="w-4.5 h-4.5" /> : <VolumeX className="w-4.5 h-4.5" />}
            </button>
          )}
        </div>

      </div>
      <div ref={scrollRef} className="flex-1 overflow-y-auto p-3.5 space-y-3 custom-scrollbar">
        <div>
          <p className="text-[11px] font-bold text-[#5B6B7C] mb-2">Quick help — tap a topic</p>
          <div className="flex flex-wrap gap-1.5">
            {HELP_TOPICS.map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => answerWith(t, t.label)}
                className="px-2.5 py-1.5 rounded-full bg-white dark:bg-[#141822] hover:border-[#C24E0A] border border-[#C9DCEC] dark:border-[#252B3B] text-[11px] font-bold text-[#102A43] dark:text-[#F8FAFC] cursor-pointer"
              >
                {t.label}
              </button>
            ))}
          </div>
        </div>

        {messages.map((m, idx) => (
          <div
            key={idx}
            className={
              m.role === 'user'
                ? 'ml-10 px-3.5 py-2.5 rounded-2xl rounded-br-md bg-[#102A43] text-white text-[13px] leading-relaxed whitespace-pre-wrap break-words'
                : 'mr-4 px-3.5 py-3 rounded-2xl rounded-bl-md bg-white dark:bg-[#141822] border border-[#E3EAF2] dark:border-[#252B3B] shadow-sm text-[#102A43] dark:text-[#F8FAFC] text-[13px] leading-relaxed space-y-2'
            }
          >
            <div className="whitespace-pre-wrap break-words">{m.text}</div>
            {m.role === 'bot' && voiceOutputOk && (
              <div className="flex items-center gap-1.5">
                {speakingIdx === idx ? (
                  <button
                    type="button"
                    onClick={stopSpeaking}
                    className="px-2.5 py-1.5 rounded-full bg-[#B42318] text-white font-bold text-[11px] inline-flex items-center gap-1 cursor-pointer"
                  >
                    <Square className="w-3 h-3" /> Stop voice
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => speakAnswer(m.spoken || m.text, m.lang || detectQuestionLang(m.text), idx)}
                    className="px-2.5 py-1.5 rounded-full bg-[#EAF3FC] hover:bg-[#DCECF9] text-[#102A43] font-bold text-[11px] inline-flex items-center gap-1 cursor-pointer"
                  >
                    <Volume2 className="w-3 h-3" /> Listen
                  </button>
                )}
              </div>
            )}
            {m.role === 'bot' && m.actions?.length > 0 && (
              <div className="flex flex-wrap gap-1.5 pt-0.5">
                {m.actions.map((a, i) => (
                  <button
                    key={i}
                    type="button"
                    onClick={() => handleAction(a)}
                    className="px-2.5 py-1.5 rounded-full bg-[#C24E0A] hover:bg-[#B34A08] text-white font-bold text-[11px] inline-flex items-center gap-1 cursor-pointer"
                  >
                    {a.type === 'ai' ? <Sparkles className="w-3 h-3" /> : a.type === 'support' ? <LifeBuoy className="w-3 h-3" /> : null}
                    <span>{a.label}</span>
                    <ArrowRight className="w-3 h-3" />
                  </button>
                ))}
              </div>
            )}
          </div>
        ))}

        {supportOpen && (
          <form onSubmit={submitSupport} className="mr-4 p-3.5 rounded-2xl bg-white dark:bg-[#141822] border border-[#E3EAF2] dark:border-[#252B3B] shadow-sm space-y-2">
            <p className="text-[12px] font-extrabold text-[#102A43]">Support ticket</p>
            <input
              value={support.subject}
              onChange={(e) => setSupport((s) => ({ ...s, subject: e.target.value }))}
              placeholder="Subject (e.g. Pass not activated, Payment ID …)"
              className="w-full px-3 py-2 rounded-xl bg-[#F5F8FC] border border-[#DCE6F0] text-[13px] text-[#102A43] focus:outline-none focus:border-[#C24E0A]"
            />
            <textarea
              value={support.message}
              onChange={(e) => setSupport((s) => ({ ...s, message: e.target.value }))}
              placeholder="Describe your problem"
              rows={3}
              className="w-full px-3 py-2 rounded-xl bg-[#F5F8FC] border border-[#DCE6F0] text-[13px] text-[#102A43] focus:outline-none focus:border-[#C24E0A]"
            />
            {supportState === 'error' && <p className="text-[11px] font-bold text-[#B42318]">Could not send. Please try again.</p>}
            <div className="flex gap-2">
              <button type="submit" disabled={supportState === 'sending'} className="px-3.5 py-2 rounded-full bg-[#C24E0A] hover:bg-[#B34A08] text-white font-bold text-[12px] disabled:opacity-50 cursor-pointer">
                {supportState === 'sending' ? 'Sending…' : 'Send ticket'}
              </button>
              <button type="button" onClick={() => setSupportOpen(false)} className="px-3.5 py-2 rounded-full bg-white dark:bg-[#141822] border border-[#DCE6F0] dark:border-[#252B3B] text-[#33506E] dark:text-[#CBD5E1] font-bold text-[12px] cursor-pointer">
                Cancel
              </button>
            </div>
          </form>
        )}
      </div>

      <form
        onSubmit={(e) => { e.preventDefault(); handleAsk(); }}
        className="px-3 pt-2.5 pb-2 border-t border-[#E3EAF2] dark:border-[#252B3B] bg-white dark:bg-[#141822]"
      >
        {voiceNotice && (
          <p className="mb-2 px-3 py-2 rounded-xl bg-[#FFF4E8] border border-[#F6D9BC] text-[11.5px] font-semibold text-[#8A4A12]" role="status">
            {voiceNotice}
          </p>
        )}
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={toggleListening}
            aria-label={voiceState === 'listening' ? 'Stop listening' : 'Ask by voice'}
            title={voiceInputOk ? 'Ask by voice — Hindi or English' : 'Voice input needs Chrome'}
            className={
              voiceState === 'listening'
                ? 'min-w-[44px] min-h-[44px] rounded-full bg-[#B42318] text-white cursor-pointer shrink-0 flex items-center justify-center animate-pulse'
                : 'min-w-[44px] min-h-[44px] rounded-full bg-[#181B22] hover:bg-[#EA580C] dark:bg-[#EA580C] dark:hover:bg-[#C24E0A] text-white rp-keep-white cursor-pointer shrink-0 flex items-center justify-center'
            }
          >
            {voiceState === 'listening' ? <Square className="w-4.5 h-4.5" /> : <Mic className="w-4.5 h-4.5" />}
          </button>
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={voiceState === 'listening' ? 'Listening…' : 'Type or tap mic — English or Hinglish…'}
            className="flex-1 min-w-0 min-h-[44px] px-4 py-2.5 rounded-full bg-[#F5F8FC] border border-[#DCE6F0] text-[13px] text-[#102A43] placeholder-[#8CA0B5] focus:outline-none focus:border-[#C24E0A]"
          />
          <button
            type="submit"
            disabled={!query.trim()}
            aria-label="Ask Help Assistant"
            className="min-w-[44px] min-h-[44px] rounded-full bg-[#C24E0A] hover:bg-[#B34A08] text-white disabled:opacity-40 cursor-pointer shrink-0 flex items-center justify-center"
          >
            <ArrowUp className="w-4.5 h-4.5" />
          </button>
        </div>
        <p className="text-center text-[10px] text-[#5B6B7C] mt-1.5">
          Instant answers, no limit. Voice works best in Chrome. For study doubts, use the AI Saarthi tab.
        </p>
      </form>
    </div>
  );
}
