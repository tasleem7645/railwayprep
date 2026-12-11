import React, { useState, useEffect, useMemo } from 'react';
import {
  X, Bookmark, CheckCircle2, AlertCircle, Trash2,
  RefreshCw, BookOpen, ChevronRight, Sparkles, Filter, Check, Zap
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
      } else {
        // Provide sample high-yield common railway pitfalls if completely fresh
        const initialSample = [
          {
            id: 'sample_1',
            shiftQuestionNo: 2,
            subject: 'General Science',
            topic: 'Acids, Bases & Salts',
            question: {
              hi: 'वाशिंग सोडा (Washing Soda) को इसकी विरचन प्रक्रिया में प्राप्‍त करने के लिए किस यौगिक को जल के साथ उपचारित (treated) किया जाता है?',
              en: 'Which compound is treated with water to obtain washing soda in its preparation process?'
            },
            options: {
              hi: [
                'सोडियम कार्बोनेट को जल के साथ पुनःक्रिस्टलीकरण किया जाता है',
                'सोडियम बाइकार्बोनेट को जल के साथ उपचारित किया जाता है',
                'सोडियम हाइड्रॉक्साइड को जल के साथ उपचारित किया जाता है',
                'सोडियम क्लोराइड को जल के साथ उपचारित किया जाता है'
              ],
              en: [
                'Sodium carbonate is recrystallized with water',
                'Sodium bicarbonate is treated with water',
                'Sodium hydroxide is treated with water',
                'Sodium chloride is treated with water'
              ]
            },
            userAnswerIndex: 1,
            correctIndex: 0,
            solution: {
              hi: 'वाशिंग सोडा (Na₂CO₃·10H₂O) प्राप्त करने के लिए निर्जल सोडियम कार्बोनेट (Soda Ash) का जल में पुनःक्रिस्टलीकरण (Recrystallization) किया जाता है।',
              en: 'Recrystallization of sodium carbonate gives washing soda: Na₂CO₃ + 10H₂O → Na₂CO₃·10H₂O'
            }
          },
          {
            id: 'sample_2',
            shiftQuestionNo: 8,
            subject: 'Mathematics',
            topic: 'Speed, Time & Distance',
            question: {
              hi: '180 मीटर लंबी एक रेलगाड़ी 54 km/h की चाल से चल रही है। यह एक बिजली के खंभे को कितने सेकंड में पार करेगी?',
              en: 'A train 180 m long is moving at a speed of 54 km/h. In how many seconds will it cross an electric pole?'
            },
            options: {
              hi: ['10 सेकंड', '12 सेकंड', '15 सेकंड', '18 सेकंड'],
              en: ['10 seconds', '12 seconds', '15 seconds', '18 seconds']
            },
            userAnswerIndex: 0,
            correctIndex: 1,
            solution: {
              hi: 'चाल = 54 × (5/18) = 15 m/s। समय = दूरी / चाल = 180 / 15 = 12 सेकंड।',
              en: 'Speed = 54 × (5/18) = 15 m/s. Time = Distance / Speed = 180 / 15 = 12 seconds.'
            }
          }
        ];
        setMistakes(initialSample);
        localStorage.setItem('railwayprep_mistake_notebook', JSON.stringify(initialSample));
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
    if (window.confirm('क्या आप सचमुच सभी सेव किए गए सवाल हटाना चाहते हैं?')) {
      setMistakes([]);
      try {
        localStorage.removeItem('railwayprep_mistake_notebook');
        notifyStudyStateChanged();
      } catch (e) {}
    }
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
        customQuiz.title = `SM-2 Due Revision CBT (${customQuiz.questions.length} Qs)`;
        customQuiz.subTitle = 'Spaced Repetition Queue (Day 1 → 3 → 7 → 21) • +1 / -1/3 Negative Marking';
      }
      onStartCustomTest(customQuiz);
    }
  };

  return (
    <div className="fixed inset-0 z-[70] flex items-center justify-center p-2 pb-[calc(0.5rem+env(safe-area-inset-bottom))] sm:p-4 bg-slate-950/80 backdrop-blur-md overflow-y-auto overscroll-contain animate-fade-in font-['Plus_Jakarta_Sans',sans-serif]">
      <div className="bg-slate-900 border border-slate-800 rounded-2xl sm:rounded-3xl w-full max-w-4xl shadow-2xl flex flex-col h-[calc(100dvh-1rem)] sm:h-auto sm:max-h-[calc(100dvh-2rem)] overflow-hidden">
        
        {/* Modal Header */}
        <div className="p-4 sm:p-6 border-b border-slate-800 flex flex-wrap items-center justify-between gap-3 bg-slate-950/60 shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-rose-500/10 border border-rose-500/30 text-rose-400 flex items-center justify-center shadow-lg shrink-0">
              <Bookmark className="w-5 h-5 fill-rose-500/20" />
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h3 className="text-lg font-black text-white">Smart Mistake Notebook (गलती डायरी)</h3>
                <span className="text-[10px] font-extrabold px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-300 border border-amber-500/35">
                  Due Today: {srsSummary.dueCount}
                </span>
                {srsSummary.masteredCount > 0 && (
                  <span className="text-[10px] font-extrabold px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/35">
                    Mastered ✓: {srsSummary.masteredCount}
                  </span>
                )}
              </div>
              <p className="text-xs text-slate-400 mt-0.5">
                Spaced Repetition Revision (Day 1 → 3 → 7 → 21): लगातार 2 बार सही हल करते ही सवाल Mastered ✓ हो जाएगा
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setLang(lang === 'hi' ? 'en' : 'hi')}
              className="px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-teal-300 font-bold text-xs border border-slate-700 cursor-pointer"
            >
              {lang === 'hi' ? 'English' : 'हिंदी'}
            </button>
            <button
              onClick={onClose}
              className="min-w-[40px] min-h-[40px] rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white flex items-center justify-center cursor-pointer transition-colors shrink-0"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Filter Bar + Spaced Repetition Queue Filters */}
        <div className="px-4 sm:px-6 py-3 border-b border-slate-800/80 shrink-0 bg-slate-900/90 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap gap-2">
            <button
              onClick={() => setSelectedSubject('due')}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 ${
                selectedSubject === 'due'
                  ? 'bg-gradient-to-r from-amber-500 to-orange-500 text-slate-950 font-black'
                  : 'bg-amber-500/10 border border-amber-500/35 text-amber-300 hover:bg-amber-500/20'
              }`}
            >
              <RefreshCw className="w-3 h-3" />
              <span>Due Today ({subjectCounts.due})</span>
            </button>
            {MISTAKE_SUBJECT_FILTERS.filter(
              (f) => f.id === 'all' || (subjectCounts[f.id] || 0) > 0
            ).map((f) => (
              <button
                key={f.id}
                onClick={() => setSelectedSubject(f.id)}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                  selectedSubject === f.id
                    ? 'bg-teal-500 text-slate-950 font-black'
                    : 'bg-slate-950 border border-slate-800 text-slate-400 hover:text-white'
                }`}
              >
                {f.label} ({subjectCounts[f.id] || 0})
              </button>
            ))}
            {subjectCounts.mastered > 0 && (
              <button
                onClick={() => setSelectedSubject('mastered')}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                  selectedSubject === 'mastered'
                    ? 'bg-emerald-500 text-slate-950 font-black'
                    : 'bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 hover:bg-emerald-500/20'
                }`}
              >
                ✓ Mastered ({subjectCounts.mastered})
              </button>
            )}
          </div>

          {mistakes.length > 0 && (
            <button
              onClick={handleClearAll}
              className="text-xs text-rose-400 hover:text-rose-300 flex items-center gap-1 cursor-pointer font-medium"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>Clear All</span>
            </button>
          )}
        </div>

        {/* Question Cards List */}
        <div className="p-4 pb-[calc(1rem+env(safe-area-inset-bottom))] sm:p-6 overflow-y-auto overscroll-contain space-y-6 flex-1 min-h-0">
          {mistakes.length > 0 && (
            <div className="space-y-2.5">
              <AiInlineActionCard
                title="🧠 AI Mistake Pattern Diagnosis"
                subtitle="Aapki galti diary ke topics dekhkar recurring silly errors aur fix bataayega"
                buttonLabel="Spot My Mistake Pattern"
                payloadBuilder={() => ({
                  mode: 'test_recovery',
                  testSummary: {
                    testTitle: 'Mistake Notebook SRS Audit',
                    totalSavedMistakes: mistakes.length,
                    dueToday: dueMistakes.length,
                    masteredCount: srsSummary.masteredCount,
                    subjectBreakdown: subjectCounts,
                    topSubjectsAndTopics: mistakes
                      .slice(0, 14)
                      .map((m) => `${m.subject || 'Subject'}: ${m.topic || 'Question'}${m.srsMastered ? ' (Mastered)' : ''}`),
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
                    className="px-3.5 py-1.5 rounded-xl bg-gradient-to-r from-amber-500/20 to-orange-500/20 hover:brightness-115 border border-amber-400/45 text-amber-200 font-black text-xs inline-flex items-center gap-1.5 cursor-pointer"
                  >
                    <Zap className="w-3.5 h-3.5 text-amber-300" />
                    <span>Launch Due Mistakes CBT ({dueMistakes.length} Qs)</span>
                  </button>
                </div>
              )}
            </div>
          )}
          {filteredMistakes.length === 0 ? (
            <div className="text-center py-12">
              <CheckCircle2 className="w-12 h-12 text-emerald-400 mx-auto mb-3 opacity-60" />
              <h4 className="text-base font-bold text-white">
                {selectedSubject === 'due'
                  ? 'आज का Spaced Revision Queue पूरा हो गया! 🎉'
                  : 'कोई गलत सवाल नहीं बचा!'}
              </h4>
              <p className="text-xs text-slate-400 mt-1 max-w-sm mx-auto">
                {selectedSubject === 'due'
                  ? 'Abhi koi due question bacha nahi hai — scheduled mistakes apne agle interval (Day 1/3/7/21) par wapas aayengi.'
                  : 'जब भी आप कोई नया मॉक टेस्ट देंगे, जो सवाल गलत होंगे वे अपने-आप यहाँ अभ्यास के लिए जुड़ जाएंगे।'}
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
              const srsBadgeCls =
                srsInfo.badgeType === 'mastered'
                  ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/35'
                  : srsInfo.badgeType === 'scheduled'
                  ? 'bg-sky-500/15 text-sky-300 border-sky-500/35'
                  : 'bg-amber-500/15 text-amber-300 border-amber-500/35';

              return (
                <div key={q.id || idx} className="p-5 rounded-2xl bg-slate-950/70 border border-slate-800 space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-extrabold px-2.5 py-0.5 rounded-full bg-slate-800 text-slate-300">
                        Q.{idx + 1}
                      </span>
                      <span className="font-bold text-teal-400">{q.subject}</span>
                      {q.topic && <span className="text-slate-400">• {q.topic}</span>}
                      <span
                        title={srsInfo.detail}
                        className={`px-2 py-0.5 rounded-full border text-[10px] font-bold ${srsBadgeCls}`}
                      >
                        {srsInfo.label}
                      </span>
                    </div>

                    <button
                      onClick={() => handleRemoveMistake(q.id)}
                      className="text-slate-400 hover:text-rose-400 flex items-center gap-1 cursor-pointer text-[11px]"
                    >
                      <Trash2 className="w-3 h-3" />
                      <span>Remove</span>
                    </button>
                  </div>

                  <QuestionContentRenderer
                    text={qText}
                    image={getQuestionImage(q, lang)}
                    className="text-sm font-semibold text-white leading-relaxed"
                  />

                  {/* Options with Re-attempt selection & SRS recording */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs">
                    {opts.map((opt, optIdx) => {
                      const isCorrect = optIdx === correctIdx;
                      const isUserPrevWrong = optIdx === q.userAnswerIndex;
                      const isUserReattempt = userAttempt === optIdx;

                      let borderClass = 'border-slate-800 bg-slate-900/60 hover:border-slate-700';
                      if (userAttempt !== undefined) {
                        if (isCorrect) borderClass = 'border-emerald-500 bg-emerald-500/10 text-emerald-300 font-bold';
                        else if (isUserReattempt) borderClass = 'border-rose-500 bg-rose-500/10 text-rose-300 font-bold';
                      } else {
                        if (isCorrect) borderClass = 'border-emerald-500/40 bg-emerald-500/5 text-emerald-300';
                        else if (isUserPrevWrong) borderClass = 'border-rose-500/40 bg-rose-500/5 text-rose-300';
                      }

                      return (
                        <div
                          key={optIdx}
                          onClick={() => handleInlineReattempt(q, optIdx)}
                          className={`p-3 rounded-xl border flex items-center justify-between cursor-pointer transition-all ${borderClass}`}
                        >
                          <div className="flex items-center gap-2">
                            <span className="w-5 h-5 rounded-full bg-slate-800 text-[10px] font-bold flex items-center justify-center text-slate-300">
                              {String.fromCharCode(65 + optIdx)}
                            </span>
                            <OptionContentRenderer value={opt} />
                          </div>

                          {isCorrect && (
                            <span className="text-[10px] font-bold text-emerald-400 bg-emerald-500/20 px-2 py-0.5 rounded-full">
                              Correct Ans
                            </span>
                          )}
                          {!isCorrect && isUserPrevWrong && userAttempt === undefined && (
                            <span className="text-[10px] font-bold text-rose-400 bg-rose-500/20 px-2 py-0.5 rounded-full">
                              Your Mistake
                            </span>
                          )}
                        </div>
                      );
                    })}
                  </div>

                  {/* Detailed Solution Box */}
                  <div className="p-3.5 rounded-xl bg-slate-900 border border-slate-800 text-xs">
                    <span className="font-bold text-amber-300 block mb-2">💡 सही समाधान व व्याख्या (Explanation):</span>
                    {typeof q.solution === 'object' && q.solution !== null ? (
                      <MultiMethodSolutionBox solution={q.solution} lang={lang} compact />
                    ) : (
                      <div className="text-slate-300 leading-relaxed">
                        <MathText text={sol || 'Official Railway Answer Key solution.'} />
                      </div>
                    )}
                    {q.aiTrickNote && (
                      <div className="mt-3 p-3 rounded-xl bg-indigo-950/40 border border-indigo-400/35 text-xs text-slate-200 whitespace-pre-wrap leading-relaxed space-y-2">
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-[11px] font-black text-indigo-300">
                            ✨ Saved AI 5-Sec Shortcut Note
                          </span>
                          <button
                            type="button"
                            onClick={() => speakAiText(q.aiTrickNote, lang)}
                            onDoubleClick={() => stopAiSpeech()}
                            className="px-2 py-0.5 rounded bg-slate-900 border border-slate-700 text-[10px] font-bold text-teal-300 cursor-pointer"
                          >
                            🔊 सुनें
                          </button>
                        </div>
                        <AiFormattedText text={q.aiTrickNote} />
                      </div>
                    )}
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Modal Footer with Spaced Repetition Due CBT & Filtered Re-Test Actions */}
        <div className="p-4 border-t border-slate-800 bg-slate-950 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
          <span className="text-slate-400">
            SM-2 Tip: <b>Due Today</b> सवालों का Re-Test देने से याददाश्त 3x मज़बूत होती है।
          </span>
          <div className="flex flex-wrap items-center gap-2 shrink-0">
            {dueMistakes.length > 0 && selectedSubject !== 'due' && onStartCustomTest && (
              <button
                type="button"
                onClick={() => handleLaunchReTest(null, dueMistakes, 'due')}
                className="px-3.5 py-2.5 rounded-xl bg-amber-500/20 hover:bg-amber-500/30 border border-amber-500/45 text-amber-300 font-black text-xs cursor-pointer flex items-center gap-1.5"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                <span>Revise Due Queue ({dueMistakes.length} Qs)</span>
              </button>
            )}
            {filteredMistakes.length > 10 && onStartCustomTest && (
              <button
                type="button"
                onClick={() => handleLaunchReTest(10)}
                className="px-3.5 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-200 font-bold text-xs cursor-pointer"
              >
                Quick 10 Re-Test
              </button>
            )}
            {filteredMistakes.length > 0 && onStartCustomTest && (
              <button
                type="button"
                onClick={() => handleLaunchReTest(null)}
                className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-400 hover:to-orange-400 text-slate-950 font-black text-xs cursor-pointer shadow-lg shadow-amber-950/50 flex items-center gap-1.5"
              >
                <Zap className="w-3.5 h-3.5 fill-slate-950" />
                <span>
                  {selectedSubject === 'due'
                    ? `Start Due Revision CBT (${filteredMistakes.length} Qs)`
                    : `Start CBT Re-Test (${filteredMistakes.length} Qs)`}
                </span>
              </button>
            )}
            <button
              onClick={onClose}
              className="px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 font-bold text-xs cursor-pointer"
            >
              Close
            </button>
          </div>
        </div>

      </div>
    </div>
  );
}
