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
      className="rounded-2xl bg-white dark:bg-[#141822] border border-[#BFDCCB] dark:border-[#252B3B] p-5 sm:p-7 space-y-4"
    >
      <div className="flex items-start gap-3">
        <span className="inline-flex items-center justify-center w-11 h-11 rounded-2xl bg-[#1E7A46] text-white shrink-0">
          <Award className="w-6 h-6" />
        </span>
        <div className="min-w-0">
          <h2 className="text-base sm:text-xl font-extrabold text-[#102A43]">
            {isHi ? 'बधाई हो! अध्याय पूरा हो गया' : 'Well done! Chapter completed'}
          </h2>
          <p className="text-xs sm:text-sm text-[#5B6570] mt-0.5 break-words">
            {chapterTitle
              ? isHi
                ? `“${chapterTitle}” पढ़ना पूर्ण चिह्नित कर दिया गया है। अब अभ्यास से इसे पक्का करें।`
                : `“${chapterTitle}” is marked as completed. Now lock it in with practice.`
              : isHi
              ? 'अब अभ्यास से इसे पक्का करें।'
              : 'Now lock it in with practice.'}
            {reached && (
              <span className="text-[#1E7A46] font-bold">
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
            className={`${btn} bg-[#C24E0A] hover:bg-[#A84308] border-[#C24E0A] text-white sm:col-span-2`}
          >
            <Zap className="w-5 h-5 shrink-0 mt-0.5" />
            <span className="min-w-0">
              <span className="block text-sm sm:text-base font-extrabold">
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
            className={`${btn} bg-[#F5F8FC] hover:bg-[#F5F8FC] border-[#E3EAF2] text-[#243B53]`}
          >
            <ArrowRight className="w-5 h-5 shrink-0 mt-0.5 text-[#102A43]" />
            <span className="min-w-0">
              <span className="block text-[11px] font-extrabold uppercase tracking-wide text-[#102A43]">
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
            className={`${btn} bg-[#F5F8FC] hover:bg-[#F5F8FC] border-[#E3EAF2] text-[#243B53]`}
          >
            <BookOpen className="w-5 h-5 shrink-0 mt-0.5 text-[#B34700]" />
            <span className="min-w-0">
              <span className="block text-[11px] font-extrabold uppercase tracking-wide text-[#B34700]">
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
            className={`${btn} bg-[#F5F8FC] hover:bg-[#F5F8FC] border-[#E3EAF2] text-[#243B53]`}
          >
            <LayoutGrid className="w-5 h-5 shrink-0 mt-0.5 text-[#5B6570]" />
            <span className="min-w-0">
              <span className="block text-sm font-bold">
                {isHi ? 'सभी अध्यायों पर वापस जाएँ' : 'Back to all chapters'}
              </span>
              <span className="block text-xs text-[#5B6570] mt-0.5">
                {isHi ? 'अपनी प्रगति देखें और अगला विषय चुनें।' : 'See your progress and pick the next topic.'}
              </span>
            </span>
          </button>
        )}
      </div>
    </div>
  );
}
