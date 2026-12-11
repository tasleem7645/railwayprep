import React, { useState, useEffect } from 'react';
import { X, Swords, CheckCircle2, XCircle, Share2, Play, ArrowRight, Globe, Repeat } from 'lucide-react';
import {
  buildChallengeUrl,
  formatChallengeTime,
  resolveChallengePayload,
  resolveChallengePayloadAsync,
} from '../utils/challengeLinkHelper';
import { MathText } from './QuestionContentRenderer';
import { trackEvent } from '../utils/googleServices';

export default function ChallengeQuestionModal({
  challengeParam,
  onClose,
  onStartMock,
  onStartChallengeTest,
  onOpenDailyQuiz,
  onOpenRepeatedPyqs,
}) {
  const [activeParam, setActiveParam] = useState(challengeParam);
  const [resolved, setResolved] = useState(() => {
    const sync = resolveChallengePayload(challengeParam);
    return sync && !sync.isAsync ? sync : null;
  });
  const [loading, setLoading] = useState(() => {
    const sync = resolveChallengePayload(challengeParam);
    return Boolean(sync && sync.isAsync);
  });
  const [selectedIdx, setSelectedIdx] = useState(null);
  const [lang, setLang] = useState('hi');

  useEffect(() => {
    let alive = true;
    const sync = resolveChallengePayload(activeParam);
    if (!sync) {
      setResolved(null);
      setLoading(false);
      return undefined;
    }
    if (!sync.isAsync) {
      setResolved(sync);
      setLoading(false);
      return undefined;
    }
    setLoading(true);
    resolveChallengePayloadAsync(activeParam)
      .then((res) => {
        if (alive) setResolved(res);
      })
      .finally(() => {
        if (alive) setLoading(false);
      });
    return () => {
      alive = false;
    };
  }, [activeParam]);

  if (!loading && !resolved) return null;

  if (loading || !resolved) {
    return (
      <div className="fixed inset-0 z-[70] bg-black/90 backdrop-blur-md flex items-center justify-center p-4">
        <div className="max-w-md w-full bg-[#090D1A] border border-amber-500/45 rounded-3xl p-6 text-center text-xs text-slate-300 font-bold">
          Loading challenge question...
        </div>
      </div>
    );
  }

  if (resolved.isCbtChallenge && resolved.cbtChallenge) {
    const ch = resolved.cbtChallenge;
    const challengerTime = formatChallengeTime(ch.timeTakenSeconds);
    return (
      <div className="fixed inset-0 z-[70] bg-[#102A43]/60 flex items-center justify-center p-4 overflow-y-auto">
        <div className="max-w-md w-full bg-white border border-[#F0C9A8] border-t-[6px] border-t-[#C24E0A] rounded-lg p-5 sm:p-6 shadow-[0_2px_8px_rgba(16,42,67,0.10)] space-y-4 relative my-auto">
          <button
            type="button"
            onClick={onClose}
            aria-label="Close challenge"
            className="absolute top-3 right-3 min-h-[44px] min-w-[44px] p-2 rounded-md text-[#5B6570] hover:text-[#102A43] hover:bg-[#F6F8F9] cursor-pointer flex items-center justify-center"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>

          <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-md bg-[#FFF3E8] border border-[#F3C9A8] text-[#B34A08] text-[10px] font-bold uppercase tracking-wider">
            <Swords className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Friend Challenge</span>
          </div>

          <div className="space-y-1.5 pr-8">
            <h3 className="text-xl font-bold text-[#102A43] leading-snug">
              {ch.challengerName} scored {ch.score}/{ch.maxMarks}. Can you beat it?
            </h3>
            <p className="text-[13px] leading-relaxed text-[#3D4A57]">
              Attempt the same test — <strong className="text-[#102A43]">{ch.testTitle}</strong> — free,
              in Hindi + English, with no login needed to start. Your result will be compared with{' '}
              {ch.challengerName}&apos;s score.
            </p>
          </div>

          <div className={`grid gap-3 ${challengerTime ? 'grid-cols-3' : 'grid-cols-2'}`}>
            <div className="p-3.5 rounded-lg bg-[#FFF7EF] border border-[#F0C9A8] text-center">
              <div className="text-[10px] text-[#68707A] uppercase font-semibold tracking-wide">Target Score</div>
              <div className="text-[22px] font-bold text-[#102A43] mt-0.5 tabular-nums">
                {ch.score} <span className="text-xs font-normal text-[#68707A]">/ {ch.maxMarks}</span>
              </div>
            </div>
            <div className="p-3.5 rounded-lg bg-[#F6F8F9] border border-[#DFE3E8] text-center">
              <div className="text-[10px] text-[#68707A] uppercase font-semibold tracking-wide">Accuracy</div>
              <div className="text-[22px] font-bold text-[#1E7A46] mt-0.5 tabular-nums">{ch.accuracy}%</div>
            </div>
            {challengerTime && (
              <div className="p-3.5 rounded-lg bg-[#F6F8F9] border border-[#DFE3E8] text-center">
                <div className="text-[10px] text-[#68707A] uppercase font-semibold tracking-wide">Time Taken</div>
                <div className="text-[22px] font-bold text-[#102A43] mt-0.5 tabular-nums">{challengerTime}</div>
              </div>
            )}
          </div>

          <div className="flex flex-col gap-2 pt-1">
            <button
              type="button"
              onClick={() => {
                onClose();
                if (onStartChallengeTest) {
                  onStartChallengeTest(ch.testId, ch);
                } else {
                  onStartMock?.();
                }
              }}
              className="w-full min-h-[52px] py-3 rounded-md bg-[#C24E0A] hover:bg-[#B34A08] text-white font-bold text-sm inline-flex items-center justify-center gap-2 cursor-pointer touch-manipulation"
            >
              <Play className="w-4 h-4 fill-white" aria-hidden="true" />
              <span>Accept Challenge — Start the Same Test</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              className="w-full min-h-[48px] py-2.5 rounded-md bg-white hover:bg-[#F6F8F9] border border-[#C3CCD4] text-[#102A43] font-bold text-[13px] cursor-pointer touch-manipulation"
            >
              Maybe Later
            </button>
          </div>
          <p className="text-[11.5px] text-[#68707A]">
            The target score is shared by your friend for a friendly comparison; it is not a verified rank.
          </p>
        </div>
      </div>
    );
  }

  const { quiz, qIndex, question, isRepeatedPyq } = resolved;
  const options =
    lang === 'hi'
      ? question.options?.hi || question.options?.en || []
      : question.options?.en || question.options?.hi || [];
  const qText =
    lang === 'hi'
      ? question.question?.hi || question.question?.en
      : question.question?.en || question.question?.hi;
  const solText =
    lang === 'hi'
      ? question.solution?.hi || question.solution?.en
      : question.solution?.en || question.solution?.hi;
  const correctIdx =
    lang === 'hi' && typeof question.correctIndexHi === 'number'
      ? question.correctIndexHi
      : question.correctIndex;
  const isAnswered = selectedIdx !== null;
  const isCorrect = selectedIdx === correctIdx;

  const handlePick = (idx) => {
    if (isAnswered) return;
    setSelectedIdx(idx);
    trackEvent('challenge_answered', {
      quiz_id: quiz.id,
      q_index: qIndex,
      is_correct: idx === correctIdx,
    });
  };

  const handleNextChallenge = () => {
    setSelectedIdx(null);
    setActiveParam({
      quizId: quiz.id,
      qIndex: (qIndex + 1) % (quiz.questions?.length || 1),
    });
  };

  const handleShareWhatsApp = () => {
    const url = buildChallengeUrl(quiz.id, qIndex);
    trackEvent('challenge_share', { quiz_id: quiz.id, q_index: qIndex, channel: 'whatsapp_modal' });
    const header = isRepeatedPyq
      ? `*Railway Repeated PYQ Challenge (asked in ${question.repeatCount} shifts)*`
      : '*RailwayPrep MCQ Challenge*';
    const msg = `${header}
Can you answer this railway examination question correctly?

"${String(qText).slice(0, 120)}..."

Answer here:
${url}`;
    window.open(`https://api.whatsapp.com/send?text=${encodeURIComponent(msg)}`, '_blank', 'noopener,noreferrer');
  };

  return (
    <div className="fixed inset-0 z-[70] bg-black/90 backdrop-blur-md flex items-center justify-center p-3 sm:p-4 overflow-y-auto">
      <div className="max-w-lg w-full bg-[#090D1A] border border-amber-500/45 rounded-3xl p-5 sm:p-6 shadow-2xl space-y-4 relative my-auto">
        <button
          type="button"
          onClick={onClose}
          aria-label="Close challenge modal"
          className="absolute top-4 right-4 p-2 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800 cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="flex flex-wrap items-center justify-between gap-2 pr-9">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-500/15 border border-amber-500/35 text-amber-300 text-[11px] font-black uppercase">
            {isRepeatedPyq ? <Repeat className="w-3.5 h-3.5" /> : <Swords className="w-3.5 h-3.5" />}
            <span>
              {isRepeatedPyq ? `Repeated PYQ (${question.repeatCount} shifts)` : `Challenge Question • ${quiz.subject}`}
            </span>
          </div>
          <button
            type="button"
            onClick={() => setLang((l) => (l === 'hi' ? 'en' : 'hi'))}
            className="px-2.5 py-1 rounded-lg bg-slate-900 border border-slate-700 text-[11px] font-bold text-slate-300 inline-flex items-center gap-1 cursor-pointer"
          >
            <Globe className="w-3 h-3 text-teal-400" />
            <span>{lang === 'hi' ? 'हिन्दी' : 'English'}</span>
          </button>
        </div>

        {isRepeatedPyq && Array.isArray(question.examBadges) && question.examBadges.length > 0 && (
          <div className="flex flex-wrap items-center gap-1.5">
            {question.examBadges.map((ex) => (
              <span
                key={ex}
                className="px-2 py-0.5 rounded-md bg-teal-500/10 border border-teal-500/30 text-teal-300 text-[10px] font-bold"
              >
                {ex}
              </span>
            ))}
          </div>
        )}

        <h3 className="text-sm sm:text-base font-bold text-white leading-relaxed whitespace-pre-line">
          <MathText text={qText} />
        </h3>

        <div className="space-y-2 text-xs">
          {options.map((opt, idx) => {
            const isOptCorrect = idx === correctIdx;
            const isPicked = selectedIdx === idx;
            let cls = 'bg-slate-950 border-slate-800 text-slate-200 hover:border-teal-400';
            if (isAnswered) {
              if (isOptCorrect) cls = 'bg-emerald-500/15 border-emerald-500 text-emerald-300 font-bold';
              else if (isPicked) cls = 'bg-rose-500/15 border-rose-500 text-rose-300';
            }
            return (
              <button
                key={idx}
                type="button"
                onClick={() => handlePick(idx)}
                className={`w-full p-3 rounded-xl border text-left flex items-center justify-between gap-2 cursor-pointer transition-all ${cls}`}
              >
                <span className="min-w-0">
                  <strong className="mr-2">{String.fromCharCode(65 + idx)}.</strong>
                  <MathText text={opt} />
                </span>
                {isAnswered && isOptCorrect && <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />}
                {isAnswered && isPicked && !isOptCorrect && <XCircle className="w-4 h-4 text-rose-400 shrink-0" />}
              </button>
            );
          })}
        </div>

        {isAnswered && (
          <div
            className={`p-3.5 rounded-2xl border text-xs space-y-1.5 ${
              isCorrect ? 'bg-emerald-500/10 border-emerald-500/35 text-emerald-200' : 'bg-rose-500/10 border-rose-500/35 text-rose-200'
            }`}
          >
            <div className="font-black">
              {isCorrect ? (lang === 'hi' ? 'सही उत्तर (+1.00)' : 'Correct answer (+1.00)') : lang === 'hi' ? 'गलत उत्तर (−0.33)' : 'Incorrect answer (−0.33)'}
            </div>
            {solText && (
              <div className="text-slate-200 leading-relaxed">
                <MathText text={solText} />
              </div>
            )}
          </div>
        )}

        <div className="flex flex-wrap gap-2 pt-1">
          <button
            type="button"
            onClick={handleShareWhatsApp}
            className="flex-1 py-2.5 px-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-black text-xs inline-flex items-center justify-center gap-1.5 cursor-pointer"
          >
            <Share2 className="w-3.5 h-3.5" />
            <span>Share Challenge</span>
          </button>
          <button
            type="button"
            onClick={handleNextChallenge}
            className="py-2.5 px-3 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-700 text-teal-300 font-bold text-xs inline-flex items-center gap-1 cursor-pointer"
          >
            Next Question <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="grid grid-cols-2 gap-2 pt-2 border-t border-slate-800">
          <button
            type="button"
            onClick={() => {
              onClose();
              if (isRepeatedPyq && onOpenRepeatedPyqs) onOpenRepeatedPyqs();
              else onOpenDailyQuiz?.();
            }}
            className="py-2.5 rounded-xl bg-slate-950 hover:bg-slate-900 border border-slate-800 text-slate-200 font-bold text-xs cursor-pointer"
          >
            {isRepeatedPyq ? 'View All 120 Repeated Questions' : 'More Daily Quizzes'}
          </button>
          <button
            type="button"
            onClick={() => {
              onClose();
              onStartMock?.();
            }}
            className="py-2.5 rounded-xl bg-gradient-to-r from-teal-500 to-emerald-500 text-slate-950 font-black text-xs inline-flex items-center justify-center gap-1 cursor-pointer"
          >
            <Play className="w-3.5 h-3.5 fill-slate-950" /> Free CBT Mock Tests
          </button>
        </div>
      </div>
    </div>
  );
}
