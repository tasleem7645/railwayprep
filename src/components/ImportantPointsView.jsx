import React, { useEffect, useMemo, useState } from 'react';
import { Star, ArrowRight, Trash2, BookOpen } from 'lucide-react';
import { listImportantPoints, removeImportantPoint, cleanSnippet } from '../utils/importantPoints';
import { NCERT_CHAPTER_CATALOG } from '../data/ncert/ncertCatalog';
import { MATHS_CHAPTER_CATALOG } from '../data/maths/mathsCatalog';
import { notifyStudyStateChanged } from '../utils/studySyncEvents';
import { pickLocalized } from '../utils/ncertDataHelper';

/**
 * "मेरे Important Points" — every pinned/Imp block across chapters,
 * grouped by chapter, for last-night revision. Tap jumps to the exact
 * section; remove unpins everywhere (tombstone syncs for logged-in users).
 */
export default function ImportantPointsView({ lang = 'hi', onJump, onBrowseNotes }) {
  const isHi = lang === 'hi';
  const [items, setItems] = useState(() => listImportantPoints());
  const [resolved, setResolved] = useState({}); // id -> {title, snippet, chapterTitle, sectionTitle}

  // Legacy pins (before snapshots) carry no title — resolve from chapter data,
  // loading only the chapters that actually have pins.
  useEffect(() => {
    const legacy = items.filter((i) => i.legacy && !resolved[i.id]);
    if (!legacy.length) return undefined;
    let cancelled = false;
    (async () => {
      const byChapter = {};
      legacy.forEach((i) => {
        (byChapter[i.chapterId] = byChapter[i.chapterId] || []).push(i);
      });
      for (const [chapterId, group] of Object.entries(byChapter)) {
        const cat =
          NCERT_CHAPTER_CATALOG.find((c) => c.id === chapterId) ||
          MATHS_CHAPTER_CATALOG.find((c) => c.id === chapterId);
        if (!cat?.loader) continue;
        try {
          const mod = await cat.loader();
          const data =
            (mod && mod.sections ? mod : null) ||
            Object.values(mod || {}).find((v) => v && typeof v === 'object' && Array.isArray(v.sections));
          if (!data || cancelled) continue;
          const patch = {};
          group.forEach((item) => {
            const sec = (data.sections || []).find((s) => s.id === item.sectionId);
            const bIdx = Number(String(item.blockId).split('_').pop());
            const blk = sec?.blocks?.[bIdx];
            patch[item.id] = {
              title: pickLocalized(blk?.heading || blk?.title, lang) || pickLocalized(sec?.title, lang),
              snippet: cleanSnippet(
                pickLocalized(blk?.conceptStory || blk?.content || blk?.viralTrick, lang) ||
                  (Array.isArray(blk?.bullets) ? pickLocalized(blk.bullets[0], lang) : '')
              ),
              chapterTitle: cat.title?.[lang] || cat.title?.hi || cat.title?.en || '',
              sectionTitle: pickLocalized(sec?.title, lang),
            };
          });
          if (!cancelled) setResolved((prev) => ({ ...prev, ...patch }));
        } catch {}
      }
    })();
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [items]);

  const groups = useMemo(() => {
    const map = new Map();
    items.forEach((item) => {
      const r = resolved[item.id] || {};
      const cat =
        NCERT_CHAPTER_CATALOG.find((c) => c.id === item.chapterId) ||
        MATHS_CHAPTER_CATALOG.find((c) => c.id === item.chapterId);
      const chapterTitle =
        item.chapterTitle || r.chapterTitle || cat?.title?.[lang] || cat?.title?.hi || item.chapterId;
      const key = `${item.hub}:${item.chapterId}`;
      if (!map.has(key)) map.set(key, { key, chapterTitle, hub: item.hub, items: [] });
      map.get(key).items.push({ ...item, ...r, chapterTitle });
    });
    return [...map.values()];
  }, [items, resolved, lang]);

  const handleRemove = (item) => {
    removeImportantPoint(item);
    notifyStudyStateChanged();
    setItems(listImportantPoints());
  };

  if (!items.length) {
    return (
      <div className="rounded-2xl bg-white dark:bg-[#141822] border border-[#DFE3E8] dark:border-[#252B3B] p-6 sm:p-8 text-center space-y-3 shadow-sm">
        <span className="inline-flex items-center justify-center w-12 h-12 rounded-2xl bg-[#EA580C]/10 dark:bg-[#EA580C]/20 border border-[#EA580C]/30 text-[#EA580C] dark:text-[#FF8A3D]">
          <Star className="w-6 h-6" />
        </span>
        <h3 className="text-base sm:text-lg font-extrabold text-[#102A43] dark:text-[#F8FAFC]">
          {isHi ? 'अभी कोई Important Point नहीं है' : 'No important points yet'}
        </h3>
        <p className="text-xs sm:text-sm text-[#5B6570] dark:text-[#94A3B8] leading-relaxed max-w-md mx-auto">
          {isHi
            ? 'किसी भी अध्याय में पढ़ते समय जो point सबसे ज़रूरी लगे, उसके पास बने “Imp” बटन को दबाएँ। वह point यहाँ इकट्ठा हो जाएगा, ताकि परीक्षा से पहले एक ही जगह से सारा revision हो सके।'
            : 'While reading any chapter, tap the “Imp” button next to a point you must remember. It will collect here, so you can revise everything from one place before the exam.'}
        </p>
        {onBrowseNotes && (
          <button
            type="button"
            onClick={onBrowseNotes}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#EA580C] hover:bg-[#C24E0A] text-white rp-keep-white text-sm font-bold cursor-pointer min-h-[44px]"
          >
            <BookOpen className="w-4 h-4" />
            {isHi ? 'नोट्स पढ़ना शुरू करें' : 'Start reading notes'}
          </button>
        )}
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <p className="text-xs sm:text-sm text-[#5B6570] dark:text-[#94A3B8]">
        {isHi
          ? `कुल ${items.length} important point — किसी पर भी टैप करें, वही भाग अध्याय में खुल जाएगा।`
          : `${items.length} important points — tap any one to open that exact part of the chapter.`}
      </p>
      {groups.map((group) => (
        <div key={group.key} className="rounded-2xl bg-white dark:bg-[#141822] border border-[#EA580C]/30 dark:border-[#252B3B] p-4 sm:p-6 space-y-3 shadow-sm">
          <h3 className="text-sm sm:text-base font-extrabold text-[#EA580C] dark:text-[#FF8A3D] break-words flex items-center gap-2">
            <Star className="w-4 h-4 shrink-0 fill-current" />
            <span className="min-w-0">{group.chapterTitle}</span>
            <span className="text-[11px] font-bold text-[#5B6570] dark:text-[#94A3B8] shrink-0">({group.items.length})</span>
          </h3>
          <div className="space-y-2.5">
            {group.items.map((item) => (
              <div
                key={item.id}
                className="p-3.5 sm:p-4 rounded-2xl bg-[#F4F7FA] dark:bg-[#1B2230] border border-[#DFE3E8] dark:border-[#252B3B] flex items-start gap-3"
              >
                <button
                  type="button"
                  onClick={() => onJump?.(item)}
                  className="flex-1 min-w-0 text-left cursor-pointer"
                >
                  <span className="block text-sm sm:text-base font-bold text-[#102A43] dark:text-[#F8FAFC] break-words">
                    {item.title || (isHi ? 'महत्वपूर्ण point' : 'Important point')}
                  </span>
                  {item.sectionTitle && (
                    <span className="block text-[11px] font-bold text-[#102A43] dark:text-[#CBD5E1] mt-0.5 break-words">
                      {item.sectionTitle}
                    </span>
                  )}
                  {item.snippet && (
                    <span className="block text-xs sm:text-sm text-[#5B6570] dark:text-[#94A3B8] leading-relaxed mt-1 break-words">
                      {item.snippet}
                    </span>
                  )}
                  <span className="inline-flex items-center gap-1 text-xs font-bold text-[#EA580C] dark:text-[#FF8A3D] mt-2">
                    {isHi ? 'अध्याय में खोलें' : 'Open in chapter'}
                    <ArrowRight className="w-3.5 h-3.5" />
                  </span>
                </button>
                <button
                  type="button"
                  onClick={() => handleRemove(item)}
                  aria-label={isHi ? 'Important Points से हटाएँ' : 'Remove from important points'}
                  title={isHi ? 'हटाएँ' : 'Remove'}
                  className="shrink-0 inline-flex items-center justify-center w-10 h-10 rounded-xl bg-white dark:bg-[#141822] border border-[#DFE3E8] dark:border-[#252B3B] text-[#5B6570] dark:text-[#94A3B8] hover:text-[#BE123C] dark:hover:text-[#FB7185] hover:border-rose-400 cursor-pointer"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}
