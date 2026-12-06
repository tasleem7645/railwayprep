import React, { useMemo, useState } from 'react';
import { Newspaper, CheckCircle2, XCircle, Send, Sparkles, ArrowRight } from 'lucide-react';
import { CURRENT_AFFAIRS_CAPSULES } from '../data/trafficToolsData';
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
}) {
  const [selectedTag, setSelectedTag] = useState('All');
  const [quizAnswers, setQuizAnswers] = useState({});

  const tags = ['All', ...CURRENT_AFFAIRS_CAPSULES.map((c) => c.tag)];
  const visibleCapsules = CURRENT_AFFAIRS_CAPSULES.filter((c) =>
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
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-500/10 border border-amber-500/30 text-amber-300 font-extrabold text-xs mb-3">
          <Sparkles className="w-3.5 h-3.5 text-amber-400" />
          <span>Synced with @RailwayPrep_Official Daily GK Capsules</span>
        </div>
        <h1 className="text-3xl sm:text-4xl font-black text-white tracking-tight">
          Railway Current Affairs &amp;{' '}
          <span className="bg-gradient-to-r from-amber-300 to-teal-400 bg-clip-text text-transparent">
            High-Yield GK Digest
          </span>
        </h1>
        <p className="text-xs sm:text-sm text-slate-400 mt-2">
          RRB NTPC, ALP, Group D व Technician के लिए रेल, विज्ञान, ISRO और संविधान के सबसे ज़रूरी रिवीज़न बुलेट्स + तुरंत 5 MCQ अभ्यास।
        </p>

        <div className="flex flex-wrap items-center justify-center gap-2 mt-5">
          {tags.map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => setSelectedTag(t)}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-bold cursor-pointer border transition-all ${
                selectedTag === t
                  ? 'bg-teal-500 text-slate-950 border-teal-400 font-black'
                  : 'bg-slate-900 border-slate-800 text-slate-300 hover:text-white'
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
            className="p-6 rounded-3xl bg-slate-900/80 border border-slate-800 shadow-xl space-y-4"
          >
            <div className="flex items-center justify-between gap-2">
              <span className="px-2.5 py-0.5 rounded-full bg-teal-500/15 border border-teal-500/30 text-teal-300 text-[10px] font-black uppercase">
                {cap.tag}
              </span>
              <span className="text-[11px] font-bold text-slate-400">{cap.dateLabel}</span>
            </div>
            <div>
              <h2 className="text-base sm:text-lg font-black text-white leading-snug">{cap.titleEn}</h2>
              <p className="text-xs text-amber-300/90 font-semibold mt-1">{cap.titleHi}</p>
            </div>
            <ul className="space-y-2.5 text-xs text-slate-300 leading-relaxed">
              {cap.points.map((pt, i) => (
                <li key={i} className="flex items-start gap-2 bg-slate-950/80 p-3 rounded-xl border border-slate-800/80">
                  <span className="text-teal-400 font-black">•</span>
                  <span>{pt}</span>
                </li>
              ))}
            </ul>
            <AiInlineActionCard
              title="🎯 AI Expected Exam Angle"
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
      <div className="rounded-3xl bg-slate-900/70 border border-teal-500/30 p-6 sm:p-8 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-lg sm:text-xl font-black text-white flex items-center gap-2">
              <Newspaper className="w-5 h-5 text-teal-400" />
              <span>Instant 5-Question Digest Practice</span>
            </h2>
            <p className="text-xs text-slate-400 mt-0.5">
              विकल्प चुनते ही सही उत्तर व व्याख्या तुरंत देखें:
            </p>
          </div>
          <button
            type="button"
            onClick={() => onOpenDailyQuiz?.()}
            className="px-4 py-2 rounded-xl bg-teal-500/15 hover:bg-teal-500/25 border border-teal-500/35 text-teal-300 text-xs font-extrabold cursor-pointer flex items-center gap-1"
          >
            Full Daily Quizzes <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="space-y-4">
          {quickMcqs.map((q, qIdx) => {
            const picked = quizAnswers[qIdx];
            const answered = picked !== undefined;
            return (
              <div key={q.id || qIdx} className="p-4 sm:p-5 rounded-2xl bg-slate-950/90 border border-slate-800 space-y-3">
                <div className="text-xs sm:text-sm font-bold text-white">
                  <span className="text-teal-400 mr-1.5">Q.{qIdx + 1}</span>
                  {q.question?.en || q.question?.hi}
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                  {(q.options?.en || []).map((opt, optIdx) => {
                    const isCorrect = optIdx === q.correctIndex;
                    const isPicked = picked === optIdx;
                    let cls = 'bg-slate-900 border-slate-800 text-slate-300 hover:border-teal-500/40';
                    if (answered) {
                      if (isCorrect) cls = 'bg-emerald-500/15 border-emerald-500 text-emerald-300 font-bold';
                      else if (isPicked) cls = 'bg-rose-500/15 border-rose-500 text-rose-300';
                    }
                    return (
                      <button
                        key={optIdx}
                        type="button"
                        onClick={() => handlePickMcq(qIdx, optIdx, q.correctIndex)}
                        className={`p-2.5 rounded-xl border text-left flex items-center justify-between gap-2 cursor-pointer transition-all ${cls}`}
                      >
                        <span>
                          {String.fromCharCode(65 + optIdx)}. {opt}
                        </span>
                        {answered && isCorrect && <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />}
                        {answered && isPicked && !isCorrect && <XCircle className="w-4 h-4 text-rose-400 shrink-0" />}
                      </button>
                    );
                  })}
                </div>
                {answered && q.solution?.hi && (
                  <div className="text-[11px] text-teal-300 bg-teal-500/10 border border-teal-500/25 p-2.5 rounded-xl">
                    💡 {q.solution.hi}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Telegram + Mock Footer CTA */}
      <div className="p-6 rounded-3xl bg-gradient-to-r from-sky-950/60 via-slate-900 to-teal-950/60 border border-sky-500/30 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h3 className="text-base font-black text-white">रोज़ सुबह Telegram पर सीधे GK कैप्सूल व क्विज़ पाएँ</h3>
          <p className="text-xs text-slate-400 mt-0.5">
            {community.telegramChannelName} व {community.telegramAlertsChannelName} से मुफ़्त जुड़ें।
          </p>
        </div>
        <div className="flex flex-wrap gap-2.5">
          <a
            href={community.telegramChannelUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="px-4 py-2.5 rounded-xl bg-sky-500 hover:bg-sky-400 text-white font-black text-xs inline-flex items-center gap-1.5"
          >
            <Send className="w-3.5 h-3.5" /> Join Study Channel
          </a>
          <button
            type="button"
            onClick={() => onStartMock?.()}
            className="px-4 py-2.5 rounded-xl bg-teal-500 hover:bg-teal-400 text-slate-950 font-black text-xs cursor-pointer"
          >
            Free CBT Mock →
          </button>
        </div>
      </div>
    </div>
  );
}
