import React, { useMemo, useState } from 'react';
import { ArrowRight, CheckCircle2, Play, ShieldCheck, Sparkles, XCircle } from 'lucide-react';
import { getInlineMiniPyqs } from '../data/inlineMiniPyqs';
import { trackEvent } from '../analytics';

/**
 * Compact 3-question interactive PYQ check embedded directly inside SEO landing
 * pages (RRB Zone pages, Exam-Info pages, Exam Landing & NTPC Post pages) to
 * engage organic quick-search visitors before they bounce.
 */
export default function InlineMiniPyqQuiz({
  examKey = 'ntpc',
  examLabel = 'Railway CBT',
  contextTag = 'landing',
  user = null,
  onStartMock = null,
  onOpenAuth = null,
}) {
  const questions = useMemo(() => getInlineMiniPyqs(examKey), [examKey]);
  const [lang, setLang] = useState('en');
  const [idx, setIdx] = useState(0);
  const [picked, setPicked] = useState({});

  const answeredCount = Object.keys(picked).length;
  const correctCount = questions.filter((q) => picked[q.id] === q.correctIndex).length;
  const allDone = answeredCount === questions.length;
  const current = questions[idx] || questions[0];
  const currentChoice = picked[current.id];
  const hasAnsweredCurrent = currentChoice !== undefined;

  const handlePick = (optIdx) => {
    // Login wall: attempting any quiz needs a free account; reading the
    // page stays public.
    if (!user) {
      onOpenAuth?.('Create your free account to attempt this quiz. Your ₹40 Study Wallet is ready.');
      return;
    }
    if (hasAnsweredCurrent) return;
    const isCorrect = optIdx === current.correctIndex;
    const nextPicked = { ...picked, [current.id]: optIdx };
    setPicked(nextPicked);
    trackEvent('inline_mini_quiz_answer', {
      context: contextTag,
      exam_key: examKey,
      q_id: current.id,
      correct: isCorrect,
    });
    if (Object.keys(nextPicked).length === questions.length) {
      const totalRight = questions.filter((q) => nextPicked[q.id] === q.correctIndex).length;
      trackEvent('inline_mini_quiz_complete', {
        context: contextTag,
        exam_key: examKey,
        score: totalRight,
        total: questions.length,
      });
    }
  };

  const resetQuiz = () => {
    setPicked({});
    setIdx(0);
  };

  return (
    <section
      aria-label={`${examLabel} 30-second PYQ check`}
      className="mt-6 rounded-2xl border border-[#DFE3E8] dark:border-[#252B3B] border-l-4 border-l-[#EA580C] bg-white dark:bg-[#141822] p-4 sm:p-6 shadow-xs"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#181B22] text-white rp-keep-white text-[11px] font-extrabold uppercase tracking-wide">
            <Sparkles className="w-3 h-3 text-[#FDBA74]" aria-hidden="true" />
            30-Sec Prep Check
          </span>
          <span className="text-[12px] font-bold text-[#C24E0A] dark:text-[#FB923C]">{current.tag}</span>
        </div>

        <div className="flex items-center gap-2">
          <span className="text-[12px] font-bold text-[#475569] dark:text-[#94A3B8] tabular-nums">
            Q {idx + 1}/{questions.length} · Score {correctCount}/{answeredCount || 0}
          </span>
          <button
            type="button"
            onClick={() => setLang((l) => (l === 'en' ? 'hi' : 'en'))}
            className="min-h-[32px] px-2.5 rounded-lg bg-[#F8FAFC] dark:bg-[#1A202C] border border-[#DFE3E8] dark:border-[#252B3B] text-[11.5px] font-extrabold text-[#111827] dark:text-[#F8FAFC] hover:border-[#EA580C] cursor-pointer transition-colors"
          >
            {lang === 'en' ? 'हिंदी' : 'EN'}
          </button>
        </div>
      </div>

      <h3 className="mt-3 text-[15.5px] sm:text-[16.5px] font-extrabold text-[#111827] dark:text-[#F8FAFC] leading-snug">
        {current.q[lang]}
      </h3>

      <div className="mt-3.5 grid grid-cols-1 sm:grid-cols-2 gap-2.5">
        {current.options[lang].map((opt, optIdx) => {
          const isSelected = currentChoice === optIdx;
          const isCorrectOpt = optIdx === current.correctIndex;
          let cls =
            'bg-[#F8FAFC] dark:bg-[#1A202C] border-[#DFE3E8] dark:border-[#2A3244] text-[#111827] dark:text-[#F8FAFC] hover:border-[#EA580C] hover:bg-orange-50/50 dark:hover:bg-orange-950/20';
          if (hasAnsweredCurrent) {
            if (isCorrectOpt) {
              cls = 'bg-emerald-50 dark:bg-emerald-950/50 border-[#16A34A] dark:border-emerald-700 text-[#15803D] dark:text-[#4ADE80] font-bold';
            } else if (isSelected) {
              cls = 'bg-rose-50 dark:bg-rose-950/50 border-[#DC2626] dark:border-rose-700 text-[#BE123C] dark:text-[#FDA4AF] font-semibold';
            } else {
              cls = 'bg-white/70 dark:bg-[#141822]/70 border-[#E5E7EB] dark:border-[#252B3B] text-[#64748B] dark:text-[#94A3B8]';
            }
          }
          return (
            <button
              key={opt}
              type="button"
              disabled={hasAnsweredCurrent}
              onClick={() => handlePick(optIdx)}
              className={`min-h-[44px] px-3.5 py-2.5 rounded-xl border text-left text-[13.5px] flex items-center justify-between gap-2 transition-colors ${
                hasAnsweredCurrent ? 'cursor-default' : 'cursor-pointer'
              } ${cls}`}
            >
              <span className="flex items-center gap-2.5 min-w-0">
                <span className="w-6 h-6 rounded-md bg-white dark:bg-[#141822] border border-[#DFE3E8] dark:border-[#2A3244] text-[11px] font-extrabold text-[#111827] dark:text-[#F8FAFC] inline-flex items-center justify-center shrink-0">
                  {String.fromCharCode(65 + optIdx)}
                </span>
                <span className="break-words">{opt}</span>
              </span>
              {hasAnsweredCurrent && isCorrectOpt && (
                <CheckCircle2 className="w-4 h-4 text-[#16A34A] dark:text-[#4ADE80] shrink-0" aria-hidden="true" />
              )}
              {hasAnsweredCurrent && isSelected && !isCorrectOpt && (
                <XCircle className="w-4 h-4 text-[#DC2626] dark:text-[#FDA4AF] shrink-0" aria-hidden="true" />
              )}
            </button>
          );
        })}
      </div>

      {hasAnsweredCurrent && (
        <div className="mt-3 p-3.5 rounded-xl bg-[#F8FAFC] dark:bg-[#1A202C] border border-[#DFE3E8] dark:border-[#2A3244] flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 text-[13px]">
          <p className="text-[#475569] dark:text-[#CBD5E1] leading-snug">
            <strong className="text-[#111827] dark:text-[#F8FAFC]">
              {currentChoice === current.correctIndex ? 'Correct! ' : 'Explanation: '}
            </strong>
            {current.explain[lang]}
          </p>
          {idx < questions.length - 1 ? (
            <button
              type="button"
              onClick={() => setIdx((i) => i + 1)}
              className="min-h-[38px] px-4 rounded-lg bg-[#181B22] dark:bg-[#EA580C] hover:bg-[#252936] dark:hover:bg-[#C24E0A] text-white rp-keep-white text-xs font-extrabold inline-flex items-center justify-center gap-1 shrink-0 cursor-pointer transition-colors"
            >
              Next Q <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
          ) : null}
        </div>
      )}

      {allDone && (
        <div className="mt-3 p-3.5 rounded-xl bg-orange-50/70 dark:bg-orange-950/30 border border-orange-200 dark:border-orange-800/60 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <p className="text-[14px] font-extrabold text-[#111827] dark:text-[#F8FAFC]">
              Result: {correctCount}/{questions.length} Correct in {examLabel} PYQ Check!
            </p>
            <p className="text-[12.5px] text-[#475569] dark:text-[#94A3B8]">
              {user
                ? 'Continue with a full timed bilingual CBT mock test.'
                : 'Sign in free with Google to save your score, track All-India rank & unlock Shifts 2–3.'}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2 shrink-0">
            {onStartMock && (
              <button
                type="button"
                onClick={onStartMock}
                className="min-h-[40px] px-3.5 rounded-lg bg-[#C24E0A] hover:bg-[#A84308] text-white rp-keep-white text-xs font-extrabold inline-flex items-center gap-1.5 cursor-pointer transition-colors"
              >
                <Play className="w-3.5 h-3.5" aria-hidden="true" />
                Full Mock Test
              </button>
            )}
            {!user && onOpenAuth && (
              <button
                type="button"
                onClick={() =>
                  onOpenAuth(
                    `You scored ${correctCount}/${questions.length}! Log in free with Google to save your progress & unlock Shifts 2–3.`
                  )
                }
                className="min-h-[40px] px-3.5 rounded-lg bg-[#181B22] hover:bg-[#252936] text-white rp-keep-white text-xs font-extrabold inline-flex items-center gap-1.5 cursor-pointer transition-colors"
              >
                <ShieldCheck className="w-3.5 h-3.5 text-[#FDBA74]" aria-hidden="true" />
                Save Free
              </button>
            )}
            <button
              type="button"
              onClick={resetQuiz}
              className="min-h-[40px] px-3 rounded-lg bg-white dark:bg-[#141822] border border-[#DFE3E8] dark:border-[#252B3B] text-[#111827] dark:text-[#F8FAFC] text-xs font-bold cursor-pointer hover:border-[#EA580C] transition-colors"
            >
              Retry
            </button>
          </div>
        </div>
      )}
    </section>
  );
}
