import React, { useMemo, useState } from 'react';
import { Bookmark, RotateCcw } from 'lucide-react';
import ProgressBar from './ProgressBar';
import { pctOf } from '../utils/progressSummary';
import {
  loadChapterPyqAnswers,
  saveChapterPyqAnswer,
  clearChapterPyqAnswers,
  isChapterPyqBookmarked,
  toggleChapterPyqBookmark,
  loadPyqProgress,
} from '../utils/pyqProgress';

/**
 * Persistent chapter-PYQ practice state for notes readers.
 * Answers and bookmarks are stored in the shared PYQ progress store
 * (device + account cloud sync), so leaving and returning to a chapter
 * keeps attempted/correct progress instead of resetting it.
 */
export function useChapterPyq(hub, chapterId, pyqBank = [], meta = {}) {
  const questionIds = useMemo(() => (pyqBank || []).map((q) => q.id), [pyqBank]);
  const [answers, setAnswers] = useState(() => loadChapterPyqAnswers(hub, chapterId, questionIds));
  const [bookmarks, setBookmarks] = useState(() => loadPyqProgress().bookmarks);

  const answer = (question, pickedOpt) => {
    setAnswers((prev) => ({ ...prev, [question.id]: pickedOpt }));
    saveChapterPyqAnswer(hub, chapterId, question, pickedOpt, meta);
  };

  const reset = () => {
    clearChapterPyqAnswers(hub, chapterId, questionIds);
    setAnswers({});
  };

  const toggleBookmark = (questionId) => {
    const next = toggleChapterPyqBookmark(hub, chapterId, questionId);
    setBookmarks(next.bookmarks);
  };

  const isBookmarked = (questionId) => isChapterPyqBookmarked(hub, chapterId, questionId, bookmarks);

  const stats = useMemo(() => {
    const lookup = new Map((pyqBank || []).map((q) => [String(q.id), q]));
    const entries = Object.entries(answers);
    const answered = entries.length;
    const correct = entries.filter(([qid, opt]) => lookup.get(String(qid))?.correctIndex === opt).length;
    const total = (pyqBank || []).length;
    const accuracy = answered ? Math.round((correct / answered) * 100) : 0;
    return {
      answered,
      correct,
      total,
      accuracy,
      pct: pctOf(answered, total),
      weak: answered >= 3 && accuracy < 60,
    };
  }, [answers, pyqBank]);

  return { answers, answer, reset, stats, toggleBookmark, isBookmarked };
}

export function ChapterPyqBookmarkButton({ bookmarked, onToggle, lang = 'en' }) {
  return (
    <button
      type="button"
      onClick={onToggle}
      aria-pressed={bookmarked}
      aria-label={bookmarked ? 'Remove bookmark' : 'Bookmark this question'}
      title={lang === 'hi' ? 'प्रश्न बुकमार्क करें' : 'Bookmark this question'}
      className={`inline-flex items-center justify-center w-9 h-9 rounded-full border cursor-pointer touch-manipulation ${
        bookmarked
          ? 'bg-[#FFF3EC] border-[#F5C6A8] text-[#C24E0A]'
          : 'bg-white dark:bg-[#141822] border-[#E3EAF2] dark:border-[#252B3B] text-[#5B6570] dark:text-[#94A3B8] hover:text-[#102A43] dark:hover:text-[#F8FAFC]'
      }`}
    >
      <Bookmark className={`w-4 h-4 ${bookmarked ? 'fill-[#C24E0A]' : ''}`} aria-hidden="true" />
    </button>
  );
}

/**
 * Chapter PYQ progress header: attempted/correct bar, weak-chapter
 * highlight, reset, and an honest empty state when a chapter has no
 * mapped PYQs yet.
 */
export function ChapterPyqProgressBar({ stats, onReset, lang = 'en' }) {
  const isHi = lang === 'hi';
  if (!stats.total) {
    return (
      <div className="p-4 rounded-2xl bg-[#F5F8FC] border border-[#E3EAF2] text-sm text-[#5B6570]">
        {isHi
          ? 'इस अध्याय के लिए अभी कोई सत्यापित रेलवे PYQ उपलब्ध नहीं है। प्रश्न जुड़ते ही यहाँ अभ्यास शुरू हो जाएगा।'
          : 'No verified railway PYQs are mapped to this chapter yet. Practice will appear here as soon as questions are added.'}
      </div>
    );
  }
  return (
    <div className="p-3.5 rounded-2xl bg-[#F5F8FC] border border-[#E3EAF2] space-y-2">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-[13px] font-extrabold text-[#102A43] tabular-nums">
          {isHi
            ? `${stats.total} में से ${stats.answered} PYQ हल किए • ${stats.correct} सही`
            : `${stats.answered} of ${stats.total} PYQs attempted • ${stats.correct} correct`}
          {stats.answered > 0 ? ` • ${stats.accuracy}%` : ''}
        </p>
        {stats.answered > 0 && onReset ? (
          <button
            type="button"
            onClick={onReset}
            className="inline-flex items-center gap-1 min-h-[36px] px-2 text-[13px] text-[#5B6570] hover:text-[#102A43] font-bold cursor-pointer touch-manipulation"
          >
            <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
            {isHi ? 'रीसेट' : 'Reset'}
          </button>
        ) : null}
      </div>
      <ProgressBar pct={stats.pct} label={stats.answered > 0 ? `${stats.pct}% of chapter PYQs attempted` : 'Not started yet • 0%'} />
      {stats.weak ? (
        <p className="text-[12.5px] font-bold text-[#B42318]">
          {isHi
            ? 'यह अध्याय कमज़ोर है — ऊपर के नोट्स दोबारा पढ़ें, फिर PYQ फिर से हल करें।'
            : 'Weak chapter — re-read the notes above, then attempt these PYQs again.'}
        </p>
      ) : null}
    </div>
  );
}
