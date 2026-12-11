import React, { useEffect, useRef, useState } from 'react';
import { Award, Zap, ArrowRight, BookOpen, LayoutGrid } from 'lucide-react';

/**
 * Chapter-end next-step card: removes the dead end after reading.
 * Reaching it marks the chapter completed (via onReachedEnd, once).
 */
export default function ChapterNextSteps({
  lang = 'hi',
  chapterTitle = '',
  pyqCount = 0,
  onStartPyq = null,
  nextChapterTitle = '',
  onNextChapter = null,
  relatedTitle = '',
  onRelated = null,
  onBackToHub = null,
  onReachedEnd = null,
}) {
  const isHi = lang === 'hi';
  const ref = useRef(null);
  const firedRef = useRef(false);
  const [reached, setReached] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el || typeof IntersectionObserver === 'undefined') return undefined;
    const obs = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting) && !firedRef.current) {
          firedRef.current = true;
          setReached(true);
          onReachedEnd?.();
          obs.disconnect();
        }
      },
      { threshold: 0.35 }
    );
    obs.observe(el);
    return () => obs.disconnect();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const btn =
    'w-full text-left p-4 rounded-2xl border cursor-pointer transition-colors flex items-start gap-3 min-h-[44px]';

  return (
    <div
      ref={ref}
      className="rounded-3xl bg-slate-900/70 border border-emerald-500/40 p-5 sm:p-7 space-y-4"
    >
      <div className="flex items-start gap-3">
        <span className="inline-flex items-center justify-center w-11 h-11 rounded-2xl bg-emerald-500 text-slate-950 shrink-0">
          <Award className="w-6 h-6" />
        </span>
        <div className="min-w-0">
          <h2 className="text-base sm:text-xl font-black text-white">
            {isHi ? 'बधाई हो! अध्याय पूरा हो गया' : 'Well done! Chapter completed'}
          </h2>
          <p className="text-xs sm:text-sm text-slate-300 mt-0.5 break-words">
            {chapterTitle
              ? isHi
                ? `“${chapterTitle}” पढ़ना पूर्ण चिह्नित कर दिया गया है। अब अभ्यास से इसे पक्का करें।`
                : `“${chapterTitle}” is marked as completed. Now lock it in with practice.`
              : isHi
              ? 'अब अभ्यास से इसे पक्का करें।'
              : 'Now lock it in with practice.'}
            {reached && (
              <span className="text-emerald-300 font-bold">
                {' '}
                {isHi ? '✓ पूर्ण' : '✓ Completed'}
              </span>
            )}
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {pyqCount > 0 && onStartPyq && (
          <button
            type="button"
            onClick={onStartPyq}
            className={`${btn} bg-[#F06414] hover:bg-[#D3540E] border-[#F06414] text-white sm:col-span-2`}
          >
            <Zap className="w-5 h-5 shrink-0 mt-0.5" />
            <span className="min-w-0">
              <span className="block text-sm sm:text-base font-black">
                {isHi
                  ? `अब इस अध्याय के ${pyqCount} रेलवे PYQ का टेस्ट दें`
                  : `Now take the ${pyqCount}-question chapter PYQ test`}
              </span>
              <span className="block text-xs opacity-90 mt-0.5">
                {isHi
                  ? 'पढ़ा हुआ तुरंत जाँचें — यही सबसे तेज़ revision है।'
                  : 'Test what you just read — the fastest revision there is.'}
              </span>
            </span>
          </button>
        )}

        {nextChapterTitle && onNextChapter && (
          <button
            type="button"
            onClick={onNextChapter}
            className={`${btn} bg-slate-950/60 hover:bg-slate-900 border-slate-700 text-slate-100`}
          >
            <ArrowRight className="w-5 h-5 shrink-0 mt-0.5 text-teal-300" />
            <span className="min-w-0">
              <span className="block text-[11px] font-black uppercase tracking-wide text-teal-300">
                {isHi ? 'अगला अध्याय' : 'Next chapter'}
              </span>
              <span className="block text-sm font-bold break-words">{nextChapterTitle}</span>
            </span>
          </button>
        )}

        {relatedTitle && onRelated && (
          <button
            type="button"
            onClick={onRelated}
            className={`${btn} bg-slate-950/60 hover:bg-slate-900 border-slate-700 text-slate-100`}
          >
            <BookOpen className="w-5 h-5 shrink-0 mt-0.5 text-amber-300" />
            <span className="min-w-0">
              <span className="block text-[11px] font-black uppercase tracking-wide text-amber-300">
                {isHi ? 'संबंधित नोट्स' : 'Related notes'}
              </span>
              <span className="block text-sm font-bold break-words">{relatedTitle}</span>
            </span>
          </button>
        )}

        {onBackToHub && (
          <button
            type="button"
            onClick={onBackToHub}
            className={`${btn} bg-slate-950/60 hover:bg-slate-900 border-slate-700 text-slate-100`}
          >
            <LayoutGrid className="w-5 h-5 shrink-0 mt-0.5 text-slate-300" />
            <span className="min-w-0">
              <span className="block text-sm font-bold">
                {isHi ? 'सभी अध्यायों पर वापस जाएँ' : 'Back to all chapters'}
              </span>
              <span className="block text-xs text-slate-400 mt-0.5">
                {isHi ? 'अपनी प्रगति देखें और अगला विषय चुनें।' : 'See your progress and pick the next topic.'}
              </span>
            </span>
          </button>
        )}
      </div>
    </div>
  );
}
