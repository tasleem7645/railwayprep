import React, { useState, useEffect, useMemo } from 'react';
import {
  X, CheckCircle2, Trash2,
  RefreshCw, Check, Zap, Lightbulb
} from 'lucide-react';
import QuestionContentRenderer, { OptionContentRenderer, MathText, AiFormattedText } from './QuestionContentRenderer';
import MultiMethodSolutionBox from './MultiMethodSolutionBox';
import { getQuestionImage } from '../utils/pyqHelper';
import {
  MISTAKE_SUBJECT_FILTERS,
  normalizeMistakeCategory,
  buildMistakeReTest,
} from '../utils/mistakeTestBuilder';
import {
  isMistakeDue,
  formatMistakeSrsStatus,
  applyMistakeReviewOutcome,
  summarizeMistakeSrs,
} from '../utils/mistakeSpacedRepetition';
import { notifyStudyStateChanged } from '../utils/studySyncEvents';
import AiInlineActionCard from './AiInlineActionCard';
import { speakAiText, stopAiSpeech } from '../utils/aiMentorHelper';

export default function MistakeNotebookModal({
  onClose,
  onStartCustomTest,
  initialSubject = 'all',
  user = null,
  onOpenAuth = null,
  onOpenPassPro = null,
}) {
  const [mistakes, setMistakes] = useState([]);
  const [selectedSubject, setSelectedSubject] = useState(initialSubject || 'all');
  const [activeQuestion, setActiveQuestion] = useState(null);
  const [reattemptChoice, setReattemptChoice] = useState({});
  const [lang, setLang] = useState('hi');

  useEffect(() => {
    if (initialSubject) {
      setSelectedSubject(initialSubject);
    }
  }, [initialSubject]);

  useEffect(() => {
    try {
      const stored = localStorage.getItem('railwayprep_mistake_notebook');
      if (stored) {
        const parsed = JSON.parse(stored);
        setMistakes(Array.isArray(parsed) ? parsed : []);
      }
    } catch (e) {
      console.error(e);
    }
  }, []);

  const handleRemoveMistake = (id) => {
    const updated = mistakes.filter(m => m.id !== id);
    setMistakes(updated);
    try {
      localStorage.setItem('railwayprep_mistake_notebook', JSON.stringify(updated));
      notifyStudyStateChanged();
    } catch (e) {}
  };

  const handleClearAll = () => {
    if (window.confirm('Remove all saved mistakes from your diary?')) {
      setMistakes([]);
      try {
        localStorage.removeItem('railwayprep_mistake_notebook');
        notifyStudyStateChanged();
      } catch (e) {}
    }
  };

  const FILTER_LABELS = {
    all: 'All',
    science: 'Science',
    math: 'Maths',
    reasoning: 'Reasoning',
    ga: 'GA & Current Affairs',
    other: 'Trade',
  };
  const srsSummary = useMemo(() => summarizeMistakeSrs(mistakes), [mistakes]);
  const dueMistakes = useMemo(() => mistakes.filter((m) => isMistakeDue(m)), [mistakes]);

  const subjectCounts = useMemo(() => {
    const counts = {
      all: mistakes.length,
      due: srsSummary.dueCount,
      mastered: srsSummary.masteredCount,
      science: 0,
      math: 0,
      reasoning: 0,
      ga: 0,
      other: 0,
    };
    mistakes.forEach((m) => {
      const cat = normalizeMistakeCategory(m.subject);
      counts[cat] = (counts[cat] || 0) + 1;
    });
    return counts;
  }, [mistakes, srsSummary]);

  const filteredMistakes = mistakes.filter((m) => {
    if (selectedSubject === 'due') return isMistakeDue(m);
    if (selectedSubject === 'mastered') return Boolean(m.srsMastered);
    if (selectedSubject === 'all') return true;
    return normalizeMistakeCategory(m.subject) === selectedSubject;
  });

  const handleInlineReattempt = (q, optIdx) => {
    if (reattemptChoice[q.id] !== undefined) return;
    setReattemptChoice((prev) => ({ ...prev, [q.id]: optIdx }));
    const correctIdx = q.correctIndex ?? 0;
    const isCorrect = optIdx === correctIdx;
    setMistakes((prevList) => {
      const updated = prevList.map((item) =>
        item.id === q.id ? applyMistakeReviewOutcome(item, isCorrect) : item
      );
      try {
        localStorage.setItem('railwayprep_mistake_notebook', JSON.stringify(updated));
        notifyStudyStateChanged();
      } catch (e) {}
      return updated;
    });
  };

  const handleLaunchReTest = (limit = null, overrideList = null, filterTag = null) => {
    const pool = Array.isArray(overrideList) ? overrideList : filteredMistakes;
    if (!onStartCustomTest || pool.length === 0) return;
    const customQuiz = buildMistakeReTest(pool, filterTag || selectedSubject, limit);
    if (customQuiz) {
      if (filterTag === 'due') {
        customQuiz.title = `Due Revision Test (${customQuiz.questions.length} questions)`;
        customQuiz.subTitle = 'Spaced repetition (Day 1, 3, 7, 21) · +1 / -1/3 marking';
      }
      onStartCustomTest(customQuiz);
    }
  };

  const chipCls = (active) =>
    `px-3.5 py-2 rounded-full text-[13px] font-bold whitespace-nowrap shrink-0 cursor-pointer border transition-colors ${
      active
        ? 'bg-[#102A43] text-white border-[#102A43]'
        : 'bg-white dark:bg-[#141822] text-[#5B6B7C] dark:text-[#94A3B8] border-[#E3EAF2] dark:border-[#252B3B] hover:border-[#C9DCEC] dark:hover:border-[#334155] hover:text-[#102A43] dark:hover:text-[#F8FAFC]'
    }`;

  return (
    <div className="fixed inset-0 z-[70] flex items-center justify-center p-2 pb-[calc(0.5rem+env(safe-area-inset-bottom))] sm:p-4 bg-[#102A43]/45 backdrop-blur-sm overflow-y-auto overscroll-contain animate-fade-in">
      <div className="bg-[#F5F8FC] border border-[#DCE6F0] rounded-3xl w-full max-w-4xl shadow-2xl flex flex-col h-[calc(100dvh-1rem)] sm:h-auto sm:max-h-[calc(100dvh-2rem)] overflow-hidden">

        {/* Header */}
        <div className="px-4 sm:px-6 pt-4 sm:pt-5 pb-3 shrink-0">
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <h3 className="text-[22px] sm:text-2xl font-extrabold text-[#102A43] leading-tight">Mistake Diary</h3>
              <p className="text-[13px] text-[#5B6B7C] mt-0.5">
                Revise every wrong answer until it becomes a mark.
              </p>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <button
                onClick={() => setLang(lang === 'hi' ? 'en' : 'hi')}
                className="min-h-[40px] px-3 rounded-full bg-white dark:bg-[#141822] border border-[#E3EAF2] dark:border-[#252B3B] text-[#33506E] dark:text-[#CBD5E1] font-bold text-xs cursor-pointer"
              >
                {lang === 'hi' ? 'English' : 'हिंदी'}
              </button>
              <button
                onClick={onClose}
                aria-label="Close Mistake Diary"
                className="min-w-[40px] min-h-[40px] rounded-full bg-white dark:bg-[#141822] border border-[#E3EAF2] dark:border-[#252B3B] text-[#5B6B7C] dark:text-[#94A3B8] hover:text-[#102A43] dark:hover:text-[#F8FAFC] flex items-center justify-center cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
          </div>

          {/* Stats from real saved data */}
          <div className="mt-3.5 bg-white dark:bg-[#141822] rounded-2xl border border-[#E3EAF2] dark:border-[#252B3B] shadow-sm grid grid-cols-3 divide-x divide-[#EEF3F9] dark:divide-[#252B3B] py-3">
            <div className="text-center px-1">
              <div className="text-xl font-extrabold text-[#102A43]">{mistakes.length}</div>
              <div className="text-[11px] text-[#5B6B7C] mt-0.5">Mistakes saved</div>
            </div>
            <div className="text-center px-1">
              <div className="text-xl font-extrabold text-[#102A43]">{srsSummary.masteredCount}</div>
              <div className="text-[11px] text-[#5B6B7C] mt-0.5">Revised</div>
            </div>
            <div className="text-center px-1">
              <div className="text-xl font-extrabold text-[#102A43]">{mistakes.length - srsSummary.masteredCount}</div>
              <div className="text-[11px] text-[#5B6B7C] mt-0.5">Still to revise</div>
            </div>
          </div>
        </div>

        {/* Subject filter chips (horizontal scroll with edge fade) */}
        <div className="shrink-0 relative">
          <div className="px-4 sm:px-6 pb-3 flex items-center gap-2 overflow-x-auto custom-scrollbar [mask-image:linear-gradient(to_right,black_calc(100%-28px),transparent)]">
            <button onClick={() => setSelectedSubject('due')} className={chipCls(selectedSubject === 'due')}>
              Due today ({subjectCounts.due})
            </button>
            {MISTAKE_SUBJECT_FILTERS.filter(
              (f) => f.id === 'all' || (subjectCounts[f.id] || 0) > 0
            ).map((f) => (
              <button key={f.id} onClick={() => setSelectedSubject(f.id)} className={chipCls(selectedSubject === f.id)}>
                {FILTER_LABELS[f.id] || f.label} ({subjectCounts[f.id] || 0})
              </button>
            ))}
            {subjectCounts.mastered > 0 && (
              <button onClick={() => setSelectedSubject('mastered')} className={chipCls(selectedSubject === 'mastered')}>
                Revised ({subjectCounts.mastered})
              </button>
            )}
            {mistakes.length > 0 && (
              <button
                onClick={handleClearAll}
                className="ml-auto px-2 py-2 text-xs font-bold text-[#B3261E] flex items-center gap-1 cursor-pointer whitespace-nowrap shrink-0"
              >
                <Trash2 className="w-3.5 h-3.5" />
                Clear all
              </button>
            )}
          </div>
        </div>

        {/* Cards */}
        <div className="px-4 sm:px-6 pb-[calc(1rem+env(safe-area-inset-bottom))] overflow-y-auto overscroll-contain space-y-3.5 flex-1 min-h-0">
          {mistakes.length > 0 && (
            <div className="space-y-2.5">
              <AiInlineActionCard
                title="AI Mistake Pattern Check"
                subtitle="Looks at the subjects and topics in your diary and points out repeat error patterns."
                buttonLabel="Check my mistake pattern"
                accentClass="border-[#E3EAF2] dark:border-[#252B3B] bg-white dark:bg-[#141822]"
                variant="light"
                payloadBuilder={() => ({
                  mode: 'test_recovery',
                  testSummary: {
                    testTitle: 'Mistake Diary review',
                    totalSavedMistakes: mistakes.length,
                    dueToday: dueMistakes.length,
                    masteredCount: srsSummary.masteredCount,
                    subjectBreakdown: subjectCounts,
                    topSubjectsAndTopics: mistakes
                      .slice(0, 14)
                      .map((m) => `${m.subject || 'Subject'}: ${m.topic || 'Question'}${m.srsMastered ? ' (Revised)' : ''}`),
                  },
                })}
                lang={lang}
                user={user}
                onOpenAuth={onOpenAuth}
                onOpenPassPro={onOpenPassPro}
                compact
              />
              {dueMistakes.length > 0 && onStartCustomTest && (
                <div className="flex flex-wrap items-center justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => handleLaunchReTest(null, dueMistakes, 'due')}
                    className="px-3.5 py-2 rounded-full bg-[#FFF3EC] border border-[#F0D9C8] text-[#C24E0A] font-bold text-xs inline-flex items-center gap-1.5 cursor-pointer"
                  >
                    <Zap className="w-3.5 h-3.5" />
                    <span>Revise due questions ({dueMistakes.length})</span>
                  </button>
                </div>
              )}
            </div>
          )}

          {filteredMistakes.length === 0 ? (
            <div className="text-center py-12 px-4 bg-white dark:bg-[#141822] rounded-2xl border border-[#E3EAF2] dark:border-[#252B3B]">
              <CheckCircle2 className="w-11 h-11 text-[#1E7A46] mx-auto mb-3" />
              <h4 className="text-base font-extrabold text-[#102A43]">
                {mistakes.length === 0
                  ? 'No mistakes saved yet'
                  : selectedSubject === 'due'
                    ? 'Nothing due for revision today'
                    : 'No mistakes in this filter'}
              </h4>
              <p className="text-[13px] text-[#5B6B7C] mt-1 max-w-sm mx-auto leading-relaxed">
                {mistakes.length === 0
                  ? 'When you take a mock test, the questions you answer wrongly will be saved here automatically for revision.'
                  : selectedSubject === 'due'
                    ? 'Scheduled mistakes will come back on their next revision day (Day 1, 3, 7 and 21).'
                    : 'Try another subject filter to see your saved mistakes.'}
              </p>
            </div>
          ) : (
            filteredMistakes.map((q, idx) => {
              const qText =
                typeof q.question === 'object'
                  ? q.question?.[lang] || q.question?.hi || q.question?.en || ''
                  : String(q.question || '');
              const opts = Array.isArray(q.options)
                ? q.options.map((o) =>
                    typeof o === 'object' && o !== null ? o[lang] || o.en || o.hi || '' : String(o)
                  )
                : q.options?.[lang] || q.options?.hi || q.options?.en || [];
              const sol =
                typeof q.solution === 'object'
                  ? q.solution?.[lang] || q.solution?.hi || q.solution?.en || ''
                  : String(q.solution || '');
              const correctIdx = q.correctIndex ?? 0;
              const userAttempt = reattemptChoice[q.id];
              const srsInfo = formatMistakeSrsStatus(q);
              const revisedNow = userAttempt !== undefined && userAttempt === correctIdx;

              return (
                <article key={q.id || idx} className="p-4 sm:p-5 rounded-2xl bg-white dark:bg-[#141822] border border-[#E3EAF2] dark:border-[#252B3B] shadow-sm space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="px-2.5 py-1 rounded-full bg-[#EAF2FB] text-[#102A43] text-[11px] font-bold">
                      {q.subject || 'General'}{q.topic ? ` · ${q.topic}` : ''}
                    </span>
                    <span className="flex items-center gap-2">
                      <span title={srsInfo.detail} className="text-[11px] font-semibold text-[#5B6B7C]">
                        {srsInfo.label}
                      </span>
                      <button
                        onClick={() => handleRemoveMistake(q.id)}
                        aria-label="Remove this mistake"
                        className="text-[#5B6570] dark:text-[#94A3B8] hover:text-[#B3261E] flex items-center gap-1 cursor-pointer text-[11px] font-bold"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        Remove
                      </button>
                    </span>
                  </div>

                  <QuestionContentRenderer
                    text={qText}
                    image={getQuestionImage(q, lang)}
                    className="text-[15px] font-bold text-[#102A43] leading-relaxed"
                  />

                  {opts[q.userAnswerIndex] !== undefined && q.userAnswerIndex !== correctIdx && (
                    <p className="text-[13px] text-[#5B6B7C] px-1">
                      Your answer:{' '}
                      <span className="font-bold text-[#B3261E]">✕ <OptionContentRenderer value={opts[q.userAnswerIndex]} /></span>
                    </p>
                  )}
                  {opts[correctIdx] !== undefined && (
                    <p className="text-[13px] text-[#102A43] bg-[#E6F4EA] rounded-xl px-3 py-2.5">
                      Correct answer:{' '}
                      <span className="font-bold text-[#1E7A46]">✓ <OptionContentRenderer value={opts[correctIdx]} /></span>
                    </p>
                  )}

                  <div>
                    <p className="text-[11px] font-bold text-[#5B6B7C] mb-1.5">
                      Try again — answer correctly twice in a row to mark it revised
                    </p>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-[13px]">
                      {opts.map((opt, optIdx) => {
                        const isCorrect = optIdx === correctIdx;
                        const isUserPrevWrong = optIdx === q.userAnswerIndex;
                        const isUserReattempt = userAttempt === optIdx;
                        let cls = 'border-[#E3EAF2] dark:border-[#252B3B] bg-white dark:bg-[#141822] hover:border-[#C9DCEC] dark:hover:border-[#334155] text-[#243B53] dark:text-[#CBD5E1]';
                        if (userAttempt !== undefined) {
                          if (isCorrect) cls = 'border-[#1E7A46] bg-[#E6F4EA] text-[#1E7A46] font-bold';
                          else if (isUserReattempt) cls = 'border-[#E5B4B0] bg-[#FDF0EF] text-[#B3261E] font-bold';
                        } else if (isUserPrevWrong) {
                          cls = 'border-[#E5B4B0] bg-[#FDF0EF] text-[#B3261E]';
                        }
                        return (
                          <button
                            key={optIdx}
                            type="button"
                            onClick={() => handleInlineReattempt(q, optIdx)}
                            className={`p-3 rounded-xl border flex items-center gap-2 text-left cursor-pointer transition-colors ${cls}`}
                          >
                            <span className="w-5 h-5 rounded-full bg-[#EEF3F9] text-[10px] font-bold flex items-center justify-center text-[#33506E] shrink-0">
                              {String.fromCharCode(65 + optIdx)}
                            </span>
                            <span className="min-w-0"><OptionContentRenderer value={opt} /></span>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div className="text-[13px] text-[#33506E] leading-relaxed">
                    <span className="font-bold text-[#102A43]">Why: </span>
                    {typeof q.solution === 'object' && q.solution !== null ? (
                      <div className="mt-1.5">
                        <MultiMethodSolutionBox solution={q.solution} lang={lang} compact />
                      </div>
                    ) : (
                      <MathText text={sol || 'See the official answer key explanation for this question.'} />
                    )}
                    {q.aiTrickNote && (
                      <div className="mt-3 p-3 rounded-xl bg-[#F5F8FC] border border-[#E3EAF2] text-[13px] text-[#243B53] whitespace-pre-wrap leading-relaxed space-y-2">
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-[11px] font-extrabold text-[#102A43]">Saved AI shortcut note</span>
                          <button
                            type="button"
                            onClick={() => speakAiText(q.aiTrickNote, lang)}
                            onDoubleClick={() => stopAiSpeech()}
                            className="px-2 py-0.5 rounded-full bg-white dark:bg-[#141822] border border-[#E3EAF2] dark:border-[#252B3B] text-[11px] font-bold text-[#33506E] dark:text-[#CBD5E1] cursor-pointer"
                          >
                            Listen
                          </button>
                        </div>
                        <AiFormattedText text={q.aiTrickNote} />
                      </div>
                    )}
                  </div>

                  <div className="flex flex-wrap items-center gap-3 pt-0.5">
                    {onStartCustomTest && (
                      <button
                        type="button"
                        onClick={() => handleLaunchReTest(null, [q], normalizeMistakeCategory(q.subject))}
                        className="px-5 py-2.5 rounded-xl bg-[#C24E0A] hover:bg-[#B34A08] text-white font-bold text-[13px] cursor-pointer"
                      >
                        Revise this topic
                      </button>
                    )}
                    {revisedNow || q.srsMastered ? (
                      <span className="inline-flex items-center gap-1 text-[13px] font-bold text-[#1E7A46]">
                        <Check className="w-4 h-4" /> Revised
                      </span>
                    ) : (
                      <span className="text-[12px] text-[#5B6570] dark:text-[#94A3B8]">
                        Answer it correctly above to mark it revised.
                      </span>
                    )}
                  </div>
                </article>
              );
            })
          )}

          {mistakes.length > 0 && (
            <div className="flex gap-2.5 p-3.5 rounded-2xl bg-[#EAF2FB] text-[13px] text-[#243B53] leading-relaxed">
              <Lightbulb className="w-4.5 h-4.5 text-[#C24E0A] shrink-0 mt-0.5" />
              <p>
                Tip: Revising a mistake soon after the test, and again on its scheduled
                revision days, can help you remember the correct method.
              </p>
            </div>
          )}
        </div>

        {/* Footer actions */}
        <div className="px-4 sm:px-6 py-3 border-t border-[#E3EAF2] dark:border-[#252B3B] bg-white dark:bg-[#141822] flex flex-wrap items-center justify-between gap-2.5 shrink-0">
          <span className="hidden sm:inline text-xs text-[#5B6B7C]">
            Revision schedule: Day 1, 3, 7 and 21.
          </span>
          <div className="flex flex-wrap items-center gap-2">
            {dueMistakes.length > 0 && selectedSubject !== 'due' && onStartCustomTest && (
              <button
                type="button"
                onClick={() => handleLaunchReTest(null, dueMistakes, 'due')}
                className="px-3.5 py-2.5 rounded-xl bg-white dark:bg-[#141822] border border-[#E3EAF2] dark:border-[#252B3B] text-[#33506E] dark:text-[#CBD5E1] font-bold text-xs cursor-pointer inline-flex items-center gap-1.5"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                Revise due ({dueMistakes.length})
              </button>
            )}
            {filteredMistakes.length > 10 && onStartCustomTest && (
              <button
                type="button"
                onClick={() => handleLaunchReTest(10)}
                className="px-3.5 py-2.5 rounded-xl bg-white dark:bg-[#141822] border border-[#E3EAF2] dark:border-[#252B3B] text-[#33506E] dark:text-[#CBD5E1] font-bold text-xs cursor-pointer"
              >
                Quick 10 re-test
              </button>
            )}
            {filteredMistakes.length > 0 && onStartCustomTest && (
              <button
                type="button"
                onClick={() => handleLaunchReTest(null)}
                className="px-4 py-2.5 rounded-xl bg-[#C24E0A] hover:bg-[#B34A08] text-white font-bold text-xs cursor-pointer inline-flex items-center gap-1.5"
              >
                <Zap className="w-3.5 h-3.5" />
                {selectedSubject === 'due'
                  ? `Start due revision test (${filteredMistakes.length})`
                  : `Start re-test (${filteredMistakes.length})`}
              </button>
            )}
            <button
              onClick={onClose}
              className="px-4 py-2.5 rounded-xl bg-white dark:bg-[#141822] border border-[#E3EAF2] dark:border-[#252B3B] text-[#33506E] dark:text-[#CBD5E1] font-bold text-xs cursor-pointer"
            >
              Close
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
