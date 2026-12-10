import React, { useMemo, useState } from 'react';
import { Newspaper, CheckCircle2, XCircle, Send, Sparkles, ArrowRight } from 'lucide-react';
import { getCurrentAffairsEntries, formatEntryDate } from '../data/currentAffairsData';
import { DAILY_QUIZZES } from '../data/dailyQuizzesData';
import { MONETIZATION_CONFIG } from '../config/monetizationConfig';
import { trackEvent } from '../utils/googleServices';
import AiInlineActionCard from './AiInlineActionCard';

export default function DailyAffairsView({
  user = null,
  onOpenAuth = null,
  onOpenPassPro = null,
  onOpenDailyQuiz,
  onStartMock,
  onNavigateTab = null,
  lang = 'en',
}) {
  const hi = lang === 'hi';
  const entries = getCurrentAffairsEntries();
  const todayIso = new Date().toLocaleDateString('en-CA', { timeZone: 'Asia/Kolkata' });
  const hasTodayEntry = entries.some((e) => e.date === todayIso);
  const todayLabel = new Date().toLocaleDateString(hi ? 'hi-IN' : 'en-IN', {
    day: 'numeric', month: 'long', year: 'numeric', timeZone: 'Asia/Kolkata',
  });
  const nav = (e, route) => {
    if (!onNavigateTab) return;
    e.preventDefault();
    onNavigateTab(route);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };
  const [selectedTag, setSelectedTag] = useState('All');
  const [quizAnswers, setQuizAnswers] = useState({});

  const tags = ['All', ...new Set(entries.map((c) => c.tag))];
  const visibleCapsules = entries.filter((c) =>
    selectedTag === 'All' ? true : c.tag === selectedTag
  );

  // Extract 5 bilingual practice MCQs cleanly from verified DAILY_QUIZZES static bank
  const quickMcqs = useMemo(() => {
    const out = [];
    for (const qz of DAILY_QUIZZES) {
      for (const item of qz.questions || []) {
        out.push({ quizTitle: qz.title, ...item });
        if (out.length >= 5) return out;
      }
    }
    return out;
  }, []);

  const handlePickMcq = (qIdx, optIdx, correctIdx) => {
    if (quizAnswers[qIdx] !== undefined) return;
    setQuizAnswers((prev) => ({ ...prev, [qIdx]: optIdx }));
    trackEvent('current_affairs_quiz_answer', {
      question_index: qIdx,
      is_correct: optIdx === correctIdx,
    });
  };

  const { community } = MONETIZATION_CONFIG;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-10">
      {/* Hero Header */}
      <div className="text-center max-w-3xl mx-auto">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-md bg-[var(--rp-surface-elevated)] border border-[var(--rp-border)] text-[var(--rp-text)] font-bold text-xs mb-3">
          <Sparkles className="w-3.5 h-3.5 text-[var(--rp-amber)]" />
          <span>{hi ? '@RailwayPrep_Official GK कैप्सूल' : '@RailwayPrep_Official GK Capsules'}</span>
        </div>
        <p className="text-[13px] mb-2">
          {hi ? (
            <><strong>हिंदी</strong> | <a href="/current-affairs" onClick={(e) => nav(e, 'current-affairs')} className="text-[var(--rp-link)] hover:underline">English</a></>
          ) : (
            <><strong>English</strong> | <a href="/hi/current-affairs" onClick={(e) => nav(e, 'hi/current-affairs')} className="text-[var(--rp-link)] hover:underline">हिंदी</a></>
          )}
        </p>
        <h1 className="font-display text-3xl sm:text-4xl font-extrabold text-[var(--rp-text)] tracking-tight">
          {hi ? `रेलवे करंट अफेयर्स — ${todayLabel}` : `Railway Current Affairs — ${todayLabel}`}
        </h1>
        <p className="text-xs sm:text-sm text-[var(--rp-text-muted)] mt-2">
          {hi
            ? 'RRB NTPC, ALP, Group D व Technician के लिए रेल, विज्ञान, ISRO और संविधान के सबसे ज़रूरी रिवीज़न बुलेट्स + तुरंत 5 MCQ अभ्यास।'
            : 'High-yield GK revision bullets on railways, science, ISRO and the Constitution for RRB NTPC, ALP, Group D & Technician, plus instant 5-MCQ practice.'}
        </p>
        {!hasTodayEntry && (
          <p className="text-xs sm:text-sm mt-3 inline-block px-3 py-2 rounded-lg border border-[#F0C9A8] bg-[#FFF7EF] text-[#7A3E0A]">
            {hi
              ? 'आज का नया कैप्सूल अभी जोड़ा नहीं गया है — नीचे हाई-यील्ड रिवीज़न कैप्सूल हैं जो RRB पेपरों में बार-बार आते हैं। रोज़ के अपडेट Telegram चैनल पर मिलते हैं।'
              : "Today's new capsule has not been added yet — below are the high-yield revision capsules that repeat in RRB papers. Daily updates are posted on our Telegram channel."}
          </p>
        )}
        <div className="flex flex-wrap items-center justify-center gap-x-5 gap-y-2 mt-4 text-sm font-semibold">
          <a href="/daily-quiz" onClick={(e) => nav(e, 'daily-quiz')} className="text-[var(--rp-link)] hover:underline">{hi ? 'डेली क्विज़' : 'Daily quiz'}</a>
          <a href="/mock-tests" onClick={(e) => nav(e, 'mock-tests')} className="text-[var(--rp-link)] hover:underline">{hi ? 'मुफ़्त मॉक टेस्ट' : 'Free mock tests'}</a>
          <a href="/pyq/indian-polity" onClick={(e) => nav(e, 'pyq/indian-polity')} className="text-[var(--rp-link)] hover:underline">{hi ? 'राजव्यवस्था PYQ' : 'Indian Polity PYQs'}</a>
          <a href="/pyq/awards-sports-books" onClick={(e) => nav(e, 'pyq/awards-sports-books')} className="text-[var(--rp-link)] hover:underline">{hi ? 'पुरस्कार-खेल PYQ' : 'Awards & Sports PYQs'}</a>
        </div>

        <div className="flex flex-wrap items-center justify-center gap-2 mt-5">
          {tags.map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => setSelectedTag(t)}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-bold cursor-pointer border transition-all ${
                selectedTag === t
                  ? 'bg-[#102A43] text-white border-[#102A43] font-black'
                  : 'bg-[var(--rp-surface)] border-[var(--rp-border)] text-[var(--rp-text)] hover:text-[var(--rp-text)]'
              }`}
            >
              {t}
            </button>
          ))}
        </div>
      </div>

      {/* Capsules Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {visibleCapsules.map((cap) => (
          <article
            key={cap.id}
            className="p-6 rounded-lg bg-[var(--rp-surface)] border border-[var(--rp-border)] space-y-4"
          >
            <div className="flex items-center justify-between gap-2">
              <span className="px-2.5 py-0.5 rounded-md bg-[var(--rp-surface-elevated)] border border-[var(--rp-border)] text-[var(--rp-link)] text-[10px] font-black uppercase">
                {cap.tag}
              </span>
              <span className="text-[11px] font-bold text-[var(--rp-text-muted)]">{cap.date ? formatEntryDate(cap, lang) : (hi ? `रिवीज़न कैप्सूल · ${cap.dateLabel}` : `Revision capsule · ${cap.dateLabel}`)}</span>
            </div>
            <div>
              <h2 className="text-base sm:text-lg font-black text-[var(--rp-text)] leading-snug">{hi ? cap.titleHi : cap.titleEn}</h2>
              <p className="text-xs text-[var(--rp-text-muted)] font-semibold mt-1">{hi ? cap.titleEn : cap.titleHi}</p>
            </div>
            <ul className="space-y-2.5 text-xs text-[var(--rp-text)] leading-relaxed">
              {(hi && cap.pointsHi?.length ? cap.pointsHi : cap.points).map((pt, i) => (
                <li key={i} className="flex items-start gap-2 bg-[var(--rp-surface-elevated)] p-3 rounded-lg border border-[var(--rp-border)]">
                  <span className="text-[var(--rp-text-muted)] font-black">•</span>
                  <span>{pt}</span>
                </li>
              ))}
            </ul>
            <AiInlineActionCard
              title="AI Expected Exam Angle"
              buttonLabel="Expected 1-Mark MCQ"
              payloadBuilder={() => ({
                mode: 'concept_help',
                topic: `Current Affairs: ${cap.tag}`,
                conceptTitle: cap.titleEn,
                conceptSnippet: (cap.points || []).join(' | '),
              })}
              user={user}
              onOpenAuth={onOpenAuth}
              onOpenPassPro={onOpenPassPro}
              compact
            />
          </article>
        ))}
      </div>

      {/* Quick 5 MCQ Practice */}
      <div className="rounded-lg bg-[var(--rp-surface)] border border-[var(--rp-border)] p-6 sm:p-8 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-lg sm:text-xl font-black text-[var(--rp-text)] flex items-center gap-2">
              <Newspaper className="w-5 h-5 text-[var(--rp-link)]" />
              <span>Instant 5-Question Digest Practice</span>
            </h2>
            <p className="text-xs text-[var(--rp-text-muted)] mt-0.5">
              विकल्प चुनते ही सही उत्तर व व्याख्या तुरंत देखें:
            </p>
          </div>
          <button
            type="button"
            onClick={() => onOpenDailyQuiz?.()}
            className="px-4 py-2 rounded-lg bg-[var(--rp-surface-elevated)] hover:bg-[var(--rp-canvas)] border border-[var(--rp-border)] text-[var(--rp-link)] text-xs font-extrabold cursor-pointer flex items-center gap-1"
          >
            Full Daily Quizzes <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="space-y-4">
          {quickMcqs.map((q, qIdx) => {
            const picked = quizAnswers[qIdx];
            const answered = picked !== undefined;
            return (
              <div key={q.id || qIdx} className="p-4 sm:p-5 rounded-lg bg-[var(--rp-surface-elevated)] border border-[var(--rp-border)] space-y-3">
                <div className="text-xs sm:text-sm font-bold text-[var(--rp-text)]">
                  <span className="text-[var(--rp-link)] mr-1.5">Q.{qIdx + 1}</span>
                  {q.question?.en || q.question?.hi}
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                  {(q.options?.en || []).map((opt, optIdx) => {
                    const isCorrect = optIdx === q.correctIndex;
                    const isPicked = picked === optIdx;
                    let cls = 'bg-[var(--rp-surface)] border-[var(--rp-border)] text-[var(--rp-text)] hover:border-[var(--rp-link)]';
                    if (answered) {
                      if (isCorrect) cls = 'bg-emerald-500/15 border-[#1E7A46] text-[#1E7A46] font-bold';
                      else if (isPicked) cls = 'bg-rose-500/15 border-[#B42318] text-[#B42318]';
                    }
                    return (
                      <button
                        key={optIdx}
                        type="button"
                        onClick={() => handlePickMcq(qIdx, optIdx, q.correctIndex)}
                        className={`p-2.5 rounded-lg border text-left flex items-center justify-between gap-2 cursor-pointer transition-all ${cls}`}
                      >
                        <span>
                          {String.fromCharCode(65 + optIdx)}. {opt}
                        </span>
                        {answered && isCorrect && <CheckCircle2 className="w-4 h-4 text-[#1E7A46] shrink-0" />}
                        {answered && isPicked && !isCorrect && <XCircle className="w-4 h-4 text-[#B42318] shrink-0" />}
                      </button>
                    );
                  })}
                </div>
                {answered && q.solution?.hi && (
                  <div className="text-[11px] text-[var(--rp-text)] bg-[var(--rp-surface-elevated)] border border-[var(--rp-border)] p-2.5 rounded-lg">
                    {q.solution.hi}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Telegram + Mock Footer CTA */}
      <div className="p-6 rounded-lg bg-[var(--rp-surface)] border border-[var(--rp-border)] flex flex-wrap items-center justify-between gap-4">
        <div>
          <h3 className="text-base font-black text-[var(--rp-text)]">रोज़ सुबह Telegram पर सीधे GK कैप्सूल व क्विज़ पाएँ</h3>
          <p className="text-xs text-[var(--rp-text-muted)] mt-0.5">
            {community.telegramChannelName} व {community.telegramAlertsChannelName} से मुफ़्त जुड़ें।
          </p>
        </div>
        <div className="flex flex-wrap gap-2.5">
          <a
            href={community.telegramChannelUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="px-4 py-2.5 rounded-lg bg-[#102A43] hover:bg-[#0D2238] text-white font-black text-xs inline-flex items-center gap-1.5"
          >
            <Send className="w-3.5 h-3.5" /> Join Study Channel
          </a>
          <button
            type="button"
            onClick={() => onStartMock?.()}
            className="px-4 py-2.5 rounded-lg bg-[#F06414] hover:bg-[#D3540E] text-white font-black text-xs cursor-pointer"
          >
            Free CBT Mock →
          </button>
        </div>
      </div>
    </div>
  );
}
