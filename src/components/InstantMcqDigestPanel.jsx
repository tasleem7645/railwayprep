import React, { useState } from 'react';
import { ArrowRight, CheckCircle2, Globe, Zap, XCircle } from 'lucide-react';
import { trackEvent } from '../utils/googleServices';

/**
 * Shared Interactive 5-MCQ Digest Practice block (Option 3 style: instant
 * Emerald/Crimson answer check + Bilingual EN/HI explanation reveal).
 */
export default function InstantMcqDigestPanel({
  questions = [],
  lang = 'en',
  onStartFullQuiz = null,
  fullQuizLabel = null,
}) {
  const [answers, setAnswers] = useState({});
  const [viewLang, setViewLang] = useState(lang);
  const hi = viewLang === 'hi';

  const pickedCount = Object.keys(answers).length;
  const correctCount = questions.reduce(
    (sum, q, idx) => (answers[idx] === q.correctIndex ? sum + 1 : sum),
    0
  );

  const handlePick = (qIdx, optIdx, correctIdx) => {
    if (answers[qIdx] !== undefined) return;
    setAnswers((prev) => ({ ...prev, [qIdx]: optIdx }));
    trackEvent('current_affairs_quiz_answer', {
      question_index: qIdx,
      is_correct: optIdx === correctIdx,
    });
  };

  return (
    <section
      aria-label={hi ? 'तुरंत 5-प्रश्न अभ्यास' : 'Instant 5-Question Digest Practice'}
      className="rounded-2xl bg-white dark:bg-[#141822] border border-[#DFE3E8] dark:border-[#252B3B] shadow-xs p-5 sm:p-6 space-y-5"
    >
      <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-[#ECEFF4] dark:border-[#232938]">
        <div>
          <span className="inline-flex items-center gap-1.5 text-[10.5px] font-black uppercase tracking-wider text-[#EA580C]">
            <Zap className="w-3.5 h-3.5" aria-hidden="true" />
            {hi ? 'तुरंत 5-प्रश्न अभ्यास' : 'Morning Sprint · Instant 5-MCQ Digest'}
          </span>
          <h2 className="mt-1 text-lg sm:text-xl font-extrabold text-[#111827] dark:text-[#F8FAFC]">
            {hi ? 'विकल्प चुनते ही तुरंत सही उत्तर व हल देखें' : 'Pick Any Option for Instant Answer & Bilingual Explanation'}
          </h2>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {pickedCount > 0 && (
            <span className="px-2.5 py-1 rounded-full bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-800/70 text-[#15803D] dark:text-[#4ADE80] text-xs font-extrabold tabular-nums">
              {correctCount}/{pickedCount} {hi ? 'सही' : 'Correct'}
            </span>
          )}
          <button
            type="button"
            onClick={() => setViewLang((v) => (v === 'hi' ? 'en' : 'hi'))}
            className="min-h-[36px] px-3 py-1 rounded-xl bg-[#FAF9F6] dark:bg-[#0B0E14] border border-[#DFE3E8] dark:border-[#2E3648] text-xs font-bold text-[#111827] dark:text-[#F8FAFC] inline-flex items-center gap-1.5 cursor-pointer"
          >
            <Globe className="w-3.5 h-3.5 text-[#EA580C]" aria-hidden="true" />
            <span>{hi ? 'English' : 'हिन्दी'}</span>
          </button>
          {onStartFullQuiz && (
            <button
              type="button"
              onClick={onStartFullQuiz}
              className="min-h-[38px] px-4 py-1.5 rounded-xl bg-[#EA580C] hover:bg-[#C24E0A] text-white text-xs font-extrabold inline-flex items-center gap-1.5 cursor-pointer transition"
            >
              <span>{fullQuizLabel || (hi ? 'पूरा 10Q डेली क्विज़ दें' : 'Start Full 10Q Quiz')}</span>
              <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
          )}
        </div>
      </div>

      {questions.length === 0 ? (
        <p className="text-sm text-[#64748B] dark:text-[#94A3B8]">
          {hi ? 'अभ्यास प्रश्न लोड नहीं हो सके।' : 'No digest questions available right now.'}
        </p>
      ) : (
        <div className="space-y-4">
          {questions.map((q, qIdx) => {
            const picked = answers[qIdx];
            const answered = picked !== undefined;
            const stem = hi ? (q.question?.hi || q.question?.en) : (q.question?.en || q.question?.hi);
            const opts = (hi ? q.options?.hi : q.options?.en) || q.options?.en || [];
            const solText = hi ? (q.solution?.hi || q.solution?.en) : (q.solution?.en || q.solution?.hi);

            return (
              <div
                key={q.id || qIdx}
                className="min-w-0 p-4 rounded-2xl bg-[#FAF9F6] dark:bg-[#0B0E14] border border-[#DFE3E8] dark:border-[#252B3B] space-y-3"
              >
                <div className="flex items-start justify-between gap-2 text-sm font-bold text-[#111827] dark:text-[#F8FAFC] leading-relaxed break-words">
                  <div>
                    <span className="text-[#EA580C] font-black mr-1.5">Q.{qIdx + 1}</span>
                    <span>{stem}</span>
                  </div>
                  {answered && (
                    <span
                      className={`shrink-0 px-2 py-0.5 rounded-full text-[10.5px] font-black uppercase border ${
                        picked === q.correctIndex
                          ? 'bg-emerald-50 dark:bg-emerald-950/60 border-emerald-200 dark:border-emerald-800 text-[#15803D] dark:text-[#4ADE80]'
                          : 'bg-red-50 dark:bg-red-950/50 border-red-200 dark:border-red-800 text-[#B91C1C] dark:text-[#FCA5A5]'
                      }`}
                    >
                      {picked === q.correctIndex ? 'Correct +1.0' : 'Wrong -0.33'}
                    </span>
                  )}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {opts.map((opt, optIdx) => {
                    const isCorrect = optIdx === q.correctIndex;
                    const isPicked = picked === optIdx;
                    let cls =
                      'bg-white dark:bg-[#141822] border-[#DFE3E8] dark:border-[#252B3B] text-[#111827] dark:text-[#E2E8F0] hover:border-[#EA580C]';
                    if (answered) {
                      if (isCorrect) {
                        cls =
                          'bg-emerald-50 dark:bg-emerald-950/60 border-[#16A34A] text-[#15803D] dark:text-[#4ADE80] font-bold';
                      } else if (isPicked) {
                        cls =
                          'bg-red-50 dark:bg-red-950/50 border-[#DC2626] text-[#B91C1C] dark:text-[#FCA5A5]';
                      }
                    }

                    return (
                      <button
                        key={optIdx}
                        type="button"
                        onClick={() => handlePick(qIdx, optIdx, q.correctIndex)}
                        className={`min-h-[44px] p-3 rounded-xl border text-left text-[13px] flex items-center justify-between gap-2 cursor-pointer transition ${cls}`}
                      >
                        <span className="min-w-0 break-words">
                          <strong className="mr-1.5">{String.fromCharCode(65 + optIdx)}.</strong>
                          {opt}
                        </span>
                        {answered && isCorrect && (
                          <CheckCircle2 className="w-4 h-4 text-[#16A34A] shrink-0" aria-hidden="true" />
                        )}
                        {answered && isPicked && !isCorrect && (
                          <XCircle className="w-4 h-4 text-[#DC2626] shrink-0" aria-hidden="true" />
                        )}
                      </button>
                    );
                  })}
                </div>

                {answered && solText && (
                  <div className="text-[12.5px] leading-relaxed text-[#15803D] dark:text-[#86EFAC] bg-emerald-50/70 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800/60 p-3 rounded-xl break-words">
                    <strong className="block text-[11px] uppercase tracking-wider mb-0.5">
                      {hi ? 'व्याख्या / समाधान' : 'Instant Explanation'}
                    </strong>
                    {solText}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}
