import React, { useEffect, useMemo, useState } from 'react';
import { ClipboardCheck, CheckSquare, Square, RotateCcw, ArrowRight, Flame } from 'lucide-react';
import { SYLLABUS_TRACKER_EXAMS } from '../data/trafficToolsData';
import { NCERT_CHAPTER_CATALOG } from '../data/ncert/ncertCatalog';
import { trackEvent } from '../utils/googleServices';

const STORAGE_KEY = 'railwayprep_syllabus_tracker_v1';

export default function SyllabusTrackerPanel({ onStartMock }) {
  const [examId, setExamId] = useState('alp');
  const [doneMap, setDoneMap] = useState(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}');
      return saved && typeof saved === 'object' ? saved : {};
    } catch {
      return {};
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(doneMap));
    } catch {}
  }, [doneMap]);

  const activeExam = SYLLABUS_TRACKER_EXAMS.find((e) => e.id === examId) || SYLLABUS_TRACKER_EXAMS[0];

  const stats = useMemo(() => {
    let total = 0;
    let done = 0;
    for (const sec of activeExam.sections) {
      for (const tp of sec.topics) {
        total += 1;
        if (doneMap[`${activeExam.id}:${tp}`]) done += 1;
      }
    }
    const pct = total > 0 ? Math.round((done / total) * 100) : 0;
    return { total, done, pct };
  }, [activeExam, doneMap]);

  const topScienceHotspots = useMemo(
    () =>
      [...NCERT_CHAPTER_CATALOG]
        .sort((a, b) => (b.pyqHits || 0) - (a.pyqHits || 0))
        .slice(0, 6),
    []
  );

  const toggleTopic = (topic) => {
    const k = `${activeExam.id}:${topic}`;
    setDoneMap((prev) => {
      const next = { ...prev, [k]: !prev[k] };
      if (!prev[k]) {
        trackEvent('syllabus_topic_checked', { exam: activeExam.id, topic });
      }
      return next;
    });
  };

  return (
    <div className="rp-tool-a space-y-8">
      <div className="bg-slate-900/70 border border-slate-800 rounded-3xl p-4 sm:p-8 shadow-xl space-y-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <h2 className="text-lg sm:text-xl font-black text-white flex items-center gap-2">
              <ClipboardCheck className="w-5 h-5 text-teal-400" />
              <span>Interactive Chapter Weightage &amp; Syllabus Tracker</span>
            </h2>
            <p className="text-xs text-slate-400 mt-1">
              Choose your exam, see subject-wise marks weightage and tick off completed chapters. Your progress is saved on this device.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <div className="text-right">
              <div className="text-xs font-black text-emerald-300">
                {stats.done} / {stats.total} Done ({stats.pct}%)
              </div>
              <div className="w-36 h-2 rounded-full bg-slate-950 border border-slate-800 overflow-hidden mt-1">
                <div
                  className="h-full bg-gradient-to-r from-teal-400 to-emerald-400 transition-all"
                  style={{ width: `${stats.pct}%` }}
                />
              </div>
            </div>
            <button
              type="button"
              onClick={() => setDoneMap({})}
              className="p-2 rounded-xl bg-slate-950 hover:bg-slate-800 border border-slate-800 text-slate-400 cursor-pointer"
              title="Reset checklist"
            >
              <RotateCcw className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Exam Selector */}
        <div className="flex flex-wrap gap-2">
          {SYLLABUS_TRACKER_EXAMS.map((ex) => (
            <button
              key={ex.id}
              type="button"
              onClick={() => setExamId(ex.id)}
              className={`px-4 py-2 rounded-xl text-xs font-bold cursor-pointer border transition-all ${
                examId === ex.id
                  ? 'bg-teal-500 text-slate-950 border-teal-400 font-black'
                  : 'bg-slate-950 border-slate-800 text-slate-300 hover:text-white'
              }`}
            >
              {ex.name}
            </button>
          ))}
        </div>

        <div className="text-xs text-teal-300 font-semibold">{activeExam.subTitle}</div>

        {/* Sections Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {activeExam.sections.map((sec) => {
            const secDone = sec.topics.filter((t) => doneMap[`${activeExam.id}:${t}`]).length;
            return (
              <div key={sec.subject} className="p-5 rounded-2xl bg-slate-950/90 border border-slate-800 space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="text-sm font-black text-white">{sec.subject}</h3>
                  <span className="px-2.5 py-0.5 rounded-full bg-amber-500/15 border border-amber-500/35 text-amber-300 text-[10px] font-black">
                    ~{sec.weightPct}% Weightage
                  </span>
                </div>
                <div className="w-full h-1.5 bg-slate-900 rounded-full overflow-hidden">
                  <div className="h-full bg-amber-400/80" style={{ width: `${sec.weightPct}%` }} />
                </div>
                <div className="text-[10px] text-slate-400 font-bold">
                  Completed: {secDone} / {sec.topics.length} Topics
                </div>
                <ul className="space-y-2 pt-1">
                  {sec.topics.map((tp) => {
                    const checked = Boolean(doneMap[`${activeExam.id}:${tp}`]);
                    return (
                      <li key={tp}>
                        <button
                          type="button"
                          onClick={() => toggleTopic(tp)}
                          className={`w-full text-left p-2.5 rounded-xl border text-xs flex items-start gap-2.5 cursor-pointer transition-all ${
                            checked
                              ? 'bg-emerald-500/10 border-emerald-500/35 text-emerald-200 line-through opacity-85'
                              : 'bg-slate-900/70 border-slate-800 text-slate-200 hover:border-teal-500/40'
                          }`}
                        >
                          {checked ? (
                            <CheckSquare className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                          ) : (
                            <Square className="w-4 h-4 text-slate-400 shrink-0 mt-0.5" />
                          )}
                          <span>{tp}</span>
                        </button>
                      </li>
                    );
                  })}
                </ul>
              </div>
            );
          })}
        </div>
      </div>

      {/* Top High-Yield NCERT Science Chapters by Verified PYQ Hits */}
      <div className="bg-slate-900/70 border border-slate-800 rounded-3xl p-4 sm:p-8 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h3 className="text-base sm:text-lg font-black text-white flex items-center gap-2">
            <Flame className="w-5 h-5 text-amber-400" />
            <span>Highest-Weightage NCERT Science Chapters (Priority Order)</span>
          </h3>
          <button
            type="button"
            onClick={() => onStartMock?.()}
            className="px-4 py-2 rounded-xl bg-teal-500 hover:bg-teal-400 text-slate-950 font-black text-xs inline-flex items-center gap-1.5 cursor-pointer"
          >
            Attempt CBT Mock <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 text-xs">
          {topScienceHotspots.map((ch, idx) => (
            <div key={ch.id} className="p-4 rounded-2xl bg-slate-950/90 border border-slate-800 space-y-1">
              <div className="flex items-center justify-between text-[10px] font-black text-amber-300 uppercase">
                <span>Priority #{idx + 1} • {ch.subjectId}</span>
                <span>{ch.pyqHits} PYQ Hits</span>
              </div>
              <div className="font-bold text-white">{ch.title.en}</div>
              <div className="text-[11px] text-slate-400">{ch.title.hi}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
