import React, { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowLeft, Check, ChevronDown, ChevronLeft, ChevronRight, ListFilter, Search, X } from 'lucide-react';

// Topic navigation ease for long notes chapters (content unchanged):
// sticky selector dropdown, one topic open at a time, All Topics option,
// topic search, done ticks with progress, prev/next, chosen path + back.
const DONE_KEY = 'railwayprep_topic_done_v1';

function loadDone() {
  try {
    return JSON.parse(localStorage.getItem(DONE_KEY) || '{}');
  } catch {
    return {};
  }
}

export function useTopicNav(chapterId) {
  const [selectedTopic, setSelectedTopic] = useState('all');
  const [doneMap, setDoneMap] = useState(loadDone);
  useEffect(() => {
    setSelectedTopic('all');
  }, [chapterId]);
  const toggleTopicDone = (topicId) => {
    setDoneMap((prev) => {
      const cur = prev[chapterId] || {};
      const next = { ...prev, [chapterId]: { ...cur, [topicId]: !cur[topicId] } };
      try {
        localStorage.setItem(DONE_KEY, JSON.stringify(next));
      } catch {}
      return next;
    });
  };
  return {
    selectedTopic,
    setSelectedTopic,
    topicDone: doneMap[chapterId] || {},
    toggleTopicDone,
  };
}

export default function TopicNavBar({
  topics = [],
  selectedTopic,
  onSelectTopic,
  topicDone = {},
  onToggleTopicDone,
  chapterTitle = '',
  onBackToChapters,
}) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const rootRef = useRef(null);

  useEffect(() => {
    if (!open) return undefined;
    const onDoc = (e) => {
      if (rootRef.current && !rootRef.current.contains(e.target)) setOpen(false);
    };
    document.addEventListener('mousedown', onDoc);
    document.addEventListener('touchstart', onDoc);
    return () => {
      document.removeEventListener('mousedown', onDoc);
      document.removeEventListener('touchstart', onDoc);
    };
  }, [open]);

  const doneCount = topics.filter((t) => topicDone[t.id]).length;
  const selectedIndex = topics.findIndex((t) => t.id === selectedTopic);
  const selected = selectedIndex >= 0 ? topics[selectedIndex] : null;

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return topics;
    return topics.filter((t) =>
      `${t.number || ''} ${t.titleHi || ''} ${t.titleEn || ''}`.toLowerCase().includes(q)
    );
  }, [topics, query]);

  const choose = (id) => {
    onSelectTopic(id);
    setOpen(false);
    setQuery('');
    requestAnimationFrame(() => {
      document
        .querySelector('[data-topic-nav-anchor]')
        ?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  };

  const step = (dir) => {
    if (!topics.length) return;
    const next =
      selectedIndex < 0
        ? dir > 0
          ? 0
          : topics.length - 1
        : Math.min(topics.length - 1, Math.max(0, selectedIndex + dir));
    choose(topics[next].id);
  };

  if (!topics.length) return null;

  return (
    <div ref={rootRef} className="relative pt-2 mt-1 border-t border-slate-800/80">
      {/* Chosen path */}
      <div className="flex items-center gap-1 text-[11px] font-bold text-slate-400 mb-1.5 min-w-0">
        <button type="button" onClick={onBackToChapters} className="hover:text-teal-300 cursor-pointer shrink-0">
          Notes
        </button>
        <ChevronRight className="w-3 h-3 shrink-0" />
        <button
          type="button"
          onClick={() => choose('all')}
          className="hover:text-teal-300 cursor-pointer truncate max-w-[45%]"
        >
          {chapterTitle}
        </button>
        <ChevronRight className="w-3 h-3 shrink-0" />
        <span className="text-teal-300 truncate">
          {selected ? `${selected.number || ''} ${selected.titleEn || selected.titleHi}` : 'All Topics'}
        </span>
        <span className="ml-auto shrink-0 px-2 py-0.5 rounded-md bg-emerald-500/15 text-emerald-300 border border-emerald-500/30">
          ✓ {doneCount}/{topics.length} Topics
        </span>
      </div>

      <div className="flex items-stretch gap-1.5">
        <button
          type="button"
          onClick={() => step(-1)}
          disabled={selectedIndex === 0}
          aria-label="Previous topic"
          className="px-2.5 rounded-xl bg-slate-900 border border-slate-700 text-slate-200 disabled:opacity-35 cursor-pointer shrink-0"
        >
          <ChevronLeft className="w-4 h-4" />
        </button>

        <button
          type="button"
          onClick={() => setOpen((o) => !o)}
          aria-expanded={open}
          className="flex-1 min-w-0 flex items-center gap-2 px-3 py-2 rounded-xl bg-teal-500/15 border border-teal-500/40 text-left cursor-pointer"
        >
          <ListFilter className="w-4 h-4 text-teal-300 shrink-0" />
          <span className="flex-1 min-w-0">
            <span className="block text-[10px] font-black uppercase tracking-wide text-teal-300">
              Select Topic
            </span>
            <span className="block text-[13px] font-bold text-white truncate">
              {selected
                ? `${selected.number || ''} · ${selected.titleHi || ''}${selected.titleEn ? ` · ${selected.titleEn}` : ''}`
                : `All Topics (${topics.length})`}
            </span>
          </span>
          <ChevronDown className={`w-4 h-4 text-teal-300 shrink-0 transition-transform ${open ? 'rotate-180' : ''}`} />
        </button>

        <button
          type="button"
          onClick={() => step(1)}
          disabled={selectedIndex === topics.length - 1}
          aria-label="Next topic"
          className="px-2.5 rounded-xl bg-slate-900 border border-slate-700 text-slate-200 disabled:opacity-35 cursor-pointer shrink-0"
        >
          <ChevronRight className="w-4 h-4" />
        </button>
      </div>

      {selected && (
        <button
          type="button"
          onClick={() => choose('all')}
          className="mt-1.5 inline-flex items-center gap-1 text-[11px] font-bold text-slate-300 hover:text-teal-300 cursor-pointer"
        >
          <ArrowLeft className="w-3 h-3" /> Back to All Topics
        </button>
      )}

      {open && (
        <div className="absolute left-0 right-0 top-full mt-2 z-40 rounded-2xl bg-[#0B1220] border border-slate-700 shadow-2xl overflow-hidden">
          <div className="flex items-center gap-2 px-3 py-2.5 border-b border-slate-800">
            <Search className="w-4 h-4 text-slate-400 shrink-0" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search topic / टॉपिक खोजें"
              className="flex-1 min-w-0 bg-transparent outline-none text-sm text-white placeholder:text-slate-500"
            />
            {query && (
              <button type="button" onClick={() => setQuery('')} aria-label="Clear search" className="cursor-pointer">
                <X className="w-4 h-4 text-slate-400" />
              </button>
            )}
          </div>
          <div className="max-h-[55vh] overflow-y-auto py-1.5">
            <button
              type="button"
              onClick={() => choose('all')}
              className={`w-full flex items-center gap-2.5 px-3 py-2.5 text-left cursor-pointer ${
                selectedTopic === 'all' ? 'bg-teal-500/15' : 'hover:bg-slate-800/70'
              }`}
            >
              <span className="w-6 h-6 rounded-lg bg-teal-500 text-slate-950 text-[11px] font-black flex items-center justify-center shrink-0">
                All
              </span>
              <span className="flex-1 min-w-0">
                <span className="block text-sm font-bold text-white">All Topics</span>
                <span className="block text-[11px] text-slate-400">पूरा chapter एक साथ · {topics.length} topics</span>
              </span>
              {selectedTopic === 'all' && <Check className="w-4 h-4 text-teal-300 shrink-0" />}
            </button>

            {filtered.map((t) => {
              const isDone = Boolean(topicDone[t.id]);
              const isSel = selectedTopic === t.id;
              return (
                <div
                  key={t.id}
                  className={`flex items-center gap-2.5 px-3 py-2.5 ${isSel ? 'bg-teal-500/15' : 'hover:bg-slate-800/70'}`}
                >
                  <button
                    type="button"
                    onClick={() => onToggleTopicDone(t.id)}
                    aria-label={isDone ? 'Mark topic not done' : 'Mark topic done'}
                    className={`w-6 h-6 rounded-lg border flex items-center justify-center shrink-0 cursor-pointer ${
                      isDone
                        ? 'bg-emerald-500 border-emerald-400 text-slate-950'
                        : 'border-slate-600 text-transparent hover:border-emerald-400'
                    }`}
                  >
                    <Check className="w-3.5 h-3.5" />
                  </button>
                  <button type="button" onClick={() => choose(t.id)} className="flex-1 min-w-0 text-left cursor-pointer">
                    <span className="block text-sm font-bold text-white truncate">
                      {t.number ? `${t.number} · ` : ''}
                      {t.titleHi || t.titleEn}
                    </span>
                    {t.titleEn && t.titleHi && (
                      <span className="block text-[11px] text-slate-400 truncate">{t.titleEn}</span>
                    )}
                  </button>
                  {isSel && <Check className="w-4 h-4 text-teal-300 shrink-0" />}
                </div>
              );
            })}
            {!filtered.length && (
              <div className="px-3 py-4 text-sm text-slate-400 text-center">No topic found</div>
            )}
          </div>
          <div className="px-3 py-2 border-t border-slate-800">
            <div className="h-1.5 rounded-full bg-slate-800 overflow-hidden">
              <div
                className="h-full rounded-full bg-gradient-to-r from-teal-400 to-emerald-400 transition-all"
                style={{ width: `${topics.length ? (doneCount / topics.length) * 100 : 0}%` }}
              />
            </div>
            <div className="text-[11px] font-bold text-slate-400 mt-1">
              {doneCount} of {topics.length} topics done
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export function TopicBottomNav({ topics = [], selectedTopic, onSelectTopic }) {
  const idx = topics.findIndex((t) => t.id === selectedTopic);
  if (idx < 0) return null;
  const prev = topics[idx - 1];
  const next = topics[idx + 1];
  const go = (id) => {
    onSelectTopic(id);
    requestAnimationFrame(() => {
      document
        .querySelector('[data-topic-nav-anchor]')
        ?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  };
  return (
    <div className="flex gap-2">
      <button
        type="button"
        disabled={!prev}
        onClick={() => prev && go(prev.id)}
        className="flex-1 min-w-0 px-3 py-3 rounded-2xl bg-slate-900 border border-slate-700 text-left disabled:opacity-35 cursor-pointer"
      >
        <span className="block text-[10px] font-black uppercase text-slate-400">← Previous Topic</span>
        <span className="block text-sm font-bold text-white truncate">
          {prev ? `${prev.number || ''} ${prev.titleHi || prev.titleEn}` : '—'}
        </span>
      </button>
      <button
        type="button"
        onClick={() => go('all')}
        className="px-3 py-3 rounded-2xl bg-slate-900 border border-slate-700 text-sm font-bold text-teal-300 cursor-pointer shrink-0"
      >
        All Topics
      </button>
      <button
        type="button"
        disabled={!next}
        onClick={() => next && go(next.id)}
        className="flex-1 min-w-0 px-3 py-3 rounded-2xl bg-teal-500 border border-teal-300 text-right disabled:opacity-35 cursor-pointer"
      >
        <span className="block text-[10px] font-black uppercase text-slate-800">Next Topic →</span>
        <span className="block text-sm font-bold text-slate-950 truncate">
          {next ? `${next.number || ''} ${next.titleHi || next.titleEn}` : '—'}
        </span>
      </button>
    </div>
  );
}
