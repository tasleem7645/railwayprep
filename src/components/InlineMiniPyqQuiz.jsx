import React, { useMemo, useState } from 'react';
import { ArrowRight, CheckCircle2, Play, ShieldCheck, Sparkles, XCircle } from 'lucide-react';
import { getInlineMiniPyqs } from '../data/inlineMiniPyqs';
import { trackEvent } from '../analytics';

/**
 * Compact 3-question interactive PYQ check embedded directly inside SEO landing
 * pages (RRB Zone pages, Exam-Info pages, NTPC Post pages) to engage organic
 * quick-search visitors before they bounce.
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
      className="mt-6 rounded-2xl border border-l-[6px] border-[#C7DCEC] border-l-[#1D6FB8] bg-[#F7FAFE] p-4 sm:p-5 shadow-[0_1px_3px_rgba(16,42,67,0.06)]"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-[#102A43] text-white text-[11px] font-extrabold uppercase tracking-wide">
            <Sparkles className="w-3 h-3 text-[#FDBA74]" aria-hidden="true" />
            30-Sec Prep Check
          </span>
          <span className="text-[12px] font-bold text-[#1D6FB8]">{current.tag}</span>
        </div>

        <div className="flex items-center gap-2">
          <span className="text-[12px] font-bold text-[#5B6570] tabular-nums">
            Q {idx + 1}/{questions.length} · Score {correctCount}/{answeredCount || 0}
          </span>
          <button
            type="button"
            onClick={() => setLang((l) => (l === 'en' ? 'hi' : 'en'))}
            className="min-h-[30px] px-2.5 rounded-lg bg-white border border-[#C3CCD4] text-[11.5px] font-extrabold text-[#102A43] hover:border-[#102A43] cursor-pointer"
          >
            {lang === 'en' ? 'हिंदी' : 'EN'}
          </button>
        </div>
      </div>

      <h3 className="mt-2.5 text-[15.5px] sm:text-[16.5px] font-extrabold text-[#102A43] leading-snug">
        {current.q[lang]}
      </h3>

      <div className="mt-3 grid grid-cols-1 sm:grid-cols-2 gap-2">
        {current.options[lang].map((opt, optIdx) => {
          const isSelected = currentChoice === optIdx;
          const isCorrectOpt = optIdx === current.correctIndex;
          let cls =
            'bg-white border-[#D5DEE7] text-[#1C2733] hover:border-[#1D6FB8] hover:bg-[#F0F7FF]';
          if (hasAnsweredCurrent) {
            if (isCorrectOpt) {
              cls = 'bg-[#E6F4EA] border-[#1E7A46] text-[#14532D] font-bold';
            } else if (isSelected) {
              cls = 'bg-[#FDECEC] border-[#B42318] text-[#7A271A] font-semibold';
            } else {
              cls = 'bg-white/70 border-[#E5E9F0] text-[#68707A]';
            }
          }
          return (
            <button
              key={opt}
              type="button"
              disabled={hasAnsweredCurrent}
              onClick={() => handlePick(optIdx)}
              className={`min-h-[44px] px-3.5 py-2 rounded-xl border text-left text-[13.5px] flex items-center justify-between gap-2 transition-colors ${
                hasAnsweredCurrent ? 'cursor-default' : 'cursor-pointer'
              } ${cls}`}
            >
              <span className="flex items-center gap-2 min-w-0">
                <span className="w-6 h-6 rounded-md bg-[#F1F5F9] border border-[#D5DEE7] text-[11px] font-extrabold text-[#102A43] inline-flex items-center justify-center shrink-0">
                  {String.fromCharCode(65 + optIdx)}
                </span>
                <span className="break-words">{opt}</span>
              </span>
              {hasAnsweredCurrent && isCorrectOpt && (
                <CheckCircle2 className="w-4 h-4 text-[#1E7A46] shrink-0" aria-hidden="true" />
              )}
              {hasAnsweredCurrent && isSelected && !isCorrectOpt && (
                <XCircle className="w-4 h-4 text-[#B42318] shrink-0" aria-hidden="true" />
              )}
            </button>
          );
        })}
      </div>

      {hasAnsweredCurrent && (
        <div className="mt-3 p-3 rounded-xl bg-white border border-[#DFE3E8] flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 text-[13px]">
          <p className="text-[#24425E] leading-snug">
            <strong className="text-[#102A43]">
              {currentChoice === current.correctIndex ? 'Correct! ' : 'Explanation: '}
            </strong>
            {current.explain[lang]}
          </p>
          {idx < questions.length - 1 ? (
            <button
              type="button"
              onClick={() => setIdx((i) => i + 1)}
              className="min-h-[38px] px-4 rounded-lg bg-[#102A43] hover:bg-[#1B3A5C] text-white text-xs font-extrabold inline-flex items-center justify-center gap-1 shrink-0 cursor-pointer"
            >
              Next Q <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
          ) : null}
        </div>
      )}

      {allDone && (
        <div className="mt-3 p-3.5 rounded-xl bg-[#FFF3EC] border border-[#F0C9A8] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <p className="text-[14px] font-extrabold text-[#102A43]">
              Result: {correctCount}/{questions.length} Correct in {examLabel} PYQ Check!
            </p>
            <p className="text-[12.5px] text-[#5B6570]">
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
                className="min-h-[40px] px-3.5 rounded-lg bg-[#C24E0A] hover:bg-[#B34A08] text-white text-xs font-extrabold inline-flex items-center gap-1.5 cursor-pointer"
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
                className="min-h-[40px] px-3.5 rounded-lg bg-[#102A43] hover:bg-[#1B3A5C] text-white text-xs font-extrabold inline-flex items-center gap-1.5 cursor-pointer"
              >
                <ShieldCheck className="w-3.5 h-3.5 text-[#FDBA74]" aria-hidden="true" />
                Save Free
              </button>
            )}
            <button
              type="button"
              onClick={resetQuiz}
              className="min-h-[40px] px-3 rounded-lg bg-white border border-[#C3CCD4] text-[#102A43] text-xs font-bold cursor-pointer"
            >
              Retry
            </button>
          </div>
        </div>
      )}
    </section>
  );
}
