import React, { useState } from 'react';
import { BookOpen, CheckCircle2, XCircle, RotateCcw, ArrowRight, Sparkles, Globe } from 'lucide-react';
import { NCERT_CHAPTER_CATALOG } from '../data/ncert/ncertCatalog';
import { trackEvent } from '../utils/googleServices';

export default function NcertChapterQuizPanel({ onStartMock }) {
  const [classFilter, setClassFilter] = useState('all'); // 'all' | 'class9' | 'class10'
  const [subjectFilter, setSubjectFilter] = useState('all'); // 'all' | 'biology' | 'physics' | 'chemistry'
  const [activeChapter, setActiveChapter] = useState(null);
  const [questions, setQuestions] = useState([]);
  const [loading, setLoading] = useState(false);
  const [qIdx, setQIdx] = useState(0);
  const [answers, setAnswers] = useState({});
  const [lang, setLang] = useState('hi');

  const chapters = NCERT_CHAPTER_CATALOG.filter((ch) => {
    if (classFilter !== 'all' && ch.classId !== classFilter) return false;
    if (subjectFilter !== 'all' && ch.subjectId !== subjectFilter) return false;
    return true;
  });

  const handleOpenChapterQuiz = async (ch) => {
    setLoading(true);
    setActiveChapter(ch);
    setQIdx(0);
    setAnswers({});
    try {
      const mod = await ch.loader();
      const chObj = mod.pyqBank ? mod : Object.values(mod)[0];
      const bank = Array.isArray(chObj?.pyqBank) ? chObj.pyqBank : [];
      setQuestions(bank.slice(0, 10));
      trackEvent('ncert_chapter_quiz_start', { chapter_id: ch.id, count: Math.min(10, bank.length) });
    } catch {
      setQuestions([]);
    } finally {
      setLoading(false);
    }
  };

  const currentQ = questions[qIdx];
  const picked = currentQ ? answers[qIdx] : undefined;
  const isAnswered = picked !== undefined;
  const correctCount = questions.reduce(
    (sum, q, idx) => (answers[idx] === q.correctIndex ? sum + 1 : sum),
    0
  );
  const answeredCount = Object.keys(answers).length;

  const handleSelectOption = (optIdx) => {
    if (!currentQ || isAnswered) return;
    setAnswers((prev) => {
      const next = { ...prev, [qIdx]: optIdx };
      if (Object.keys(next).length === questions.length) {
        const finalCorrect = questions.reduce(
          (sum, q, i) => (next[i] === q.correctIndex ? sum + 1 : sum),
          0
        );
        trackEvent('ncert_chapter_quiz_complete', {
          chapter_id: activeChapter?.id,
          correct: finalCorrect,
          total: questions.length,
        });
      }
      return next;
    });
  };

  if (activeChapter) {
    const qText = currentQ
      ? lang === 'hi'
        ? currentQ.question?.hi || currentQ.question?.en
        : currentQ.question?.en || currentQ.question?.hi
      : '';
    const opts = currentQ
      ? lang === 'hi'
        ? currentQ.options?.hi || currentQ.options?.en || []
        : currentQ.options?.en || currentQ.options?.hi || []
      : [];
    const solText = currentQ
      ? lang === 'hi'
        ? currentQ.solution?.hi || currentQ.solution?.en
        : currentQ.solution?.en || currentQ.solution?.hi
      : '';

    return (
      <div className="max-w-3xl mx-auto bg-slate-900/80 border border-teal-500/35 rounded-3xl p-6 sm:p-8 shadow-2xl space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-800">
          <div>
            <button
              type="button"
              onClick={() => setActiveChapter(null)}
              className="text-xs font-bold text-teal-300 hover:underline cursor-pointer mb-1 block"
            >
              ← All 26 NCERT Chapters
            </button>
            <h3 className="text-base sm:text-lg font-black text-white">{activeChapter.title.en}</h3>
            <p className="text-xs text-slate-400">{activeChapter.title.hi}</p>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setLang((l) => (l === 'hi' ? 'en' : 'hi'))}
              className="px-3 py-1.5 rounded-xl bg-slate-950 border border-slate-700 text-xs font-bold text-slate-300 inline-flex items-center gap-1 cursor-pointer"
            >
              <Globe className="w-3.5 h-3.5 text-teal-400" />
              <span>{lang === 'hi' ? 'Hindi' : 'English'}</span>
            </button>
            <span className="px-3 py-1.5 rounded-xl bg-emerald-500/15 border border-emerald-500/35 text-emerald-300 text-xs font-black">
              Score: {correctCount} / {answeredCount}
            </span>
          </div>
        </div>

        {loading ? (
          <div className="py-16 text-center text-xs text-slate-400">Loading Verified RRB PYQs...</div>
        ) : currentQ ? (
          <>
            <div className="flex items-center justify-between text-xs text-slate-400 font-bold">
              <span>Question {qIdx + 1} of {questions.length}</span>
              {currentQ.examTag && <span className="text-amber-300">{currentQ.examTag}</span>}
            </div>

            <div className="text-sm sm:text-base font-bold text-white leading-relaxed">{qText}</div>

            <div className="space-y-2.5 text-xs sm:text-sm">
              {opts.map((opt, idx) => {
                const isOptCorrect = idx === currentQ.correctIndex;
                const isPicked = picked === idx;
                let cls = 'bg-slate-950 border-slate-800 text-slate-200 hover:border-teal-400';
                if (isAnswered) {
                  if (isOptCorrect) cls = 'bg-emerald-500/15 border-emerald-500 text-emerald-300 font-bold';
                  else if (isPicked) cls = 'bg-rose-500/15 border-rose-500 text-rose-300';
                }
                return (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => handleSelectOption(idx)}
                    className={`w-full p-3.5 rounded-xl border text-left flex items-center justify-between gap-2 cursor-pointer transition-all ${cls}`}
                  >
                    <span>
                      <strong className="mr-2">{String.fromCharCode(65 + idx)}.</strong>
                      {opt}
                    </span>
                    {isAnswered && isOptCorrect && <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />}
                    {isAnswered && isPicked && !isOptCorrect && <XCircle className="w-4 h-4 text-rose-400 shrink-0" />}
                  </button>
                );
              })}
            </div>

            {isAnswered && solText && (
              <div className="p-3.5 rounded-2xl bg-slate-950 border border-teal-500/30 text-xs text-teal-200">
                {solText}
              </div>
            )}

            <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-slate-800">
              <div className="flex gap-2">
                <button
                  type="button"
                  disabled={qIdx === 0}
                  onClick={() => setQIdx((p) => Math.max(0, p - 1))}
                  className="px-4 py-2 rounded-xl bg-slate-950 disabled:opacity-40 border border-slate-800 text-xs font-bold text-slate-200 cursor-pointer"
                >
                  ← Prev
                </button>
                <button
                  type="button"
                  disabled={qIdx >= questions.length - 1}
                  onClick={() => setQIdx((p) => Math.min(questions.length - 1, p + 1))}
                  className="px-4 py-2 rounded-xl bg-teal-500 disabled:opacity-40 text-slate-950 text-xs font-black cursor-pointer"
                >
                  Next →
                </button>
              </div>
              <button
                type="button"
                onClick={() => {
                  setQIdx(0);
                  setAnswers({});
                }}
                className="px-3.5 py-2 rounded-xl bg-slate-950 border border-slate-800 text-xs font-bold text-slate-300 inline-flex items-center gap-1 cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" /> Restart Chapter
              </button>
            </div>
          </>
        ) : (
          <div className="py-10 text-center text-xs text-slate-400">Questions for this chapter are not available right now.</div>
        )}
      </div>
    );
  }

  return (
    <div className="rp-tool-a bg-slate-900/70 border border-slate-800 rounded-3xl p-6 sm:p-8 shadow-xl space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h2 className="text-lg sm:text-xl font-black text-white flex items-center gap-2">
            <BookOpen className="w-5 h-5 text-teal-400" />
            <span>NCERT Class 9 &amp; 10 Interactive Chapter PYQ Quizzer (26 Chapters)</span>
          </h2>
          <p className="text-xs text-slate-400 mt-1">
            Practise 10 verified railway PYQs linked to each NCERT chapter (624+ Science questions, completely free).
          </p>
        </div>

        <button
          type="button"
          onClick={() => onStartMock?.()}
          className="px-4 py-2 rounded-xl bg-teal-500 hover:bg-teal-400 text-slate-950 font-black text-xs inline-flex items-center gap-1.5 cursor-pointer"
        >
          Full Science Mocks <ArrowRight className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap gap-2 text-xs">
        {[
          { id: 'all', label: 'Class 9 & 10' },
          { id: 'class9', label: 'Class 9th' },
          { id: 'class10', label: 'Class 10th' },
        ].map((c) => (
          <button
            key={c.id}
            type="button"
            onClick={() => setClassFilter(c.id)}
            className={`px-3.5 py-1.5 rounded-xl font-bold cursor-pointer border ${
              classFilter === c.id ? 'bg-teal-500 text-slate-950 border-teal-400 font-black' : 'bg-slate-950 border-slate-800 text-slate-300'
            }`}
          >
            {c.label}
          </button>
        ))}

        <div className="w-px bg-slate-800 mx-1 hidden sm:block" />

        {['all', 'physics', 'chemistry', 'biology'].map((s) => (
          <button
            key={s}
            type="button"
            onClick={() => setSubjectFilter(s)}
            className={`px-3.5 py-1.5 rounded-xl font-bold capitalize cursor-pointer border ${
              subjectFilter === s ? 'bg-amber-400 text-slate-950 border-amber-300 font-black' : 'bg-slate-950 border-slate-800 text-slate-300'
            }`}
          >
            {s}
          </button>
        ))}
      </div>

      {/* Chapters Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
        {chapters.map((ch) => (
          <button
            key={ch.id}
            type="button"
            onClick={() => handleOpenChapterQuiz(ch)}
            className="p-4 rounded-2xl bg-slate-950/90 hover:bg-slate-900 border border-slate-800 hover:border-teal-500/45 text-left transition-all cursor-pointer flex flex-col justify-between gap-2"
          >
            <div>
              <div className="flex items-center justify-between text-[10px] font-black uppercase text-teal-300">
                <span>{ch.classId === 'class9' ? 'Class 9' : 'Class 10'} • {ch.subjectId}</span>
                <span className="text-amber-300 inline-flex items-center gap-1">
                  <Sparkles className="w-3 h-3" /> {ch.pyqHits} Hits
                </span>
              </div>
              <div className="font-bold text-xs sm:text-sm text-white mt-1 line-clamp-2">{ch.title.en}</div>
              <div className="text-[11px] text-slate-400 mt-0.5 line-clamp-1">{ch.title.hi}</div>
            </div>
            <div className="text-[11px] font-black text-[#B34A08] pt-1">
              Start 10-Q Chapter Drill →
            </div>
          </button>
        ))}
      </div>
    </div>
  );
}
