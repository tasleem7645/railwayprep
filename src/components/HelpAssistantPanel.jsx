import React, { useEffect, useRef, useState } from 'react';
import { ArrowRight, ArrowUp, LifeBuoy, Sparkles } from 'lucide-react';
import { HELP_TOPICS, matchHelpTopic } from '../utils/helpBotKnowledge';
import { supabase } from '../lib/supabaseClient';
import { trackEvent } from '../utils/googleServices';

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
  const scrollRef = useRef(null);

  // Admin-editable Q&A: Admin Panel > Content CMS, kind "help_faq",
  // title = question, body text = answer. Published rows only.
  useEffect(() => {
    let alive = true;
    supabase
      .from('cms_content')
      .select('id,title,body')
      .eq('status', 'published')
      .eq('kind', 'help_faq')
      .order('updated_at', { ascending: false })
      .limit(50)
      .then(({ data }) => {
        if (!alive || !data?.length) return;
        setCmsTopics(
          data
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

  const answerWith = (topic, userText) => {
    setMessages((prev) => [
      ...prev,
      { role: 'user', text: userText },
      { role: 'bot', text: topic.answer, actions: topic.actions || [] },
    ]);
    trackEvent('help_bot_answer', { topic: topic.id });
  };

  const handleAsk = (raw) => {
    const text = String(raw ?? query).trim();
    if (!text) return;
    setQuery('');
    const topic = matchHelpTopic(text, cmsTopics);
    if (topic) {
      answerWith(topic, text);
    } else {
      setMessages((prev) => [
        ...prev,
        { role: 'user', text },
        {
          role: 'bot',
          text: 'I could not find an exact answer for that. For study doubts and detailed guidance, ask AI Saarthi. For payment or account problems, send a support ticket and we will reply in your account.',
          actions: [
            { label: 'Ask AI Saarthi', type: 'ai' },
            { label: 'Send a support ticket', type: 'support' },
          ],
        },
      ]);
      trackEvent('help_bot_fallback');
    }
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
      <div ref={scrollRef} className="flex-1 overflow-y-auto p-3.5 space-y-3 custom-scrollbar">
        <div>
          <p className="text-[11px] font-bold text-[#5B6B7C] mb-2">Quick help — tap a topic</p>
          <div className="flex flex-wrap gap-1.5">
            {HELP_TOPICS.map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => answerWith(t, t.label)}
                className="px-2.5 py-1.5 rounded-full bg-white hover:border-[#C24E0A] border border-[#C9DCEC] text-[11px] font-bold text-[#102A43] cursor-pointer"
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
                : 'mr-4 px-3.5 py-3 rounded-2xl rounded-bl-md bg-white border border-[#E3EAF2] shadow-sm text-[#102A43] text-[13px] leading-relaxed space-y-2'
            }
          >
            <div className="whitespace-pre-wrap break-words">{m.text}</div>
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
          <form onSubmit={submitSupport} className="mr-4 p-3.5 rounded-2xl bg-white border border-[#E3EAF2] shadow-sm space-y-2">
            <p className="text-[12px] font-extrabold text-[#102A43]">Support ticket</p>
            <input
              value={support.subject}
              onChange={(e) => setSupport((s) => ({ ...s, subject: e.target.value }))}
              placeholder="Subject (e.g. Pass not activated, UTR …)"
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
              <button type="button" onClick={() => setSupportOpen(false)} className="px-3.5 py-2 rounded-full bg-white border border-[#DCE6F0] text-[#33506E] font-bold text-[12px] cursor-pointer">
                Cancel
              </button>
            </div>
          </form>
        )}
      </div>

      <form
        onSubmit={(e) => { e.preventDefault(); handleAsk(); }}
        className="px-3 pt-2.5 pb-2 border-t border-[#E3EAF2] bg-white"
      >
        <div className="flex items-center gap-2">
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Type your question — English or Hinglish…"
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
          Instant answers, no limit. For study doubts, use the AI Saarthi tab.
        </p>
      </form>
    </div>
  );
}
