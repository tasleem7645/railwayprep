import React, { useEffect, useMemo, useState } from 'react';
import {
  Download, FileSpreadsheet, Flame, Info, Loader2, Play, Trophy, Users, ArrowRight,
} from 'lucide-react';
import {
  TOUGHEST_EXAMS, TOUGHNESS_COUNTS, fetchServerToughest, fetchServerShifts,
  buildFallbackToughest, catalogShiftTests, groupToughest, difficultyBand,
  toughestCsv, downloadTextFile, downloadToughestPdf, buildToughestMockTest,
} from '../utils/toughestQuestions';
import PdfLanguageSelector from './PdfLanguageSelector';
import { getSavedPdfLanguage } from '../utils/bilingualPdf';
import DailyCrossPromoStrip from './DailyCrossPromoStrip';

/**
 * Toughest Questions Studio (Option 3 Flagship Paper Light + Cool Midnight Dark Mode).
 * Displays toughest 100/150/200 shift PYQs chapter-wise & topic-wise with honest crowd
 * attempt stats, bilingual PDF/CSV exports, and 1-click Timed CBT launcher.
 */

const CARD = 'rounded-2xl border border-[#DFE3E8] dark:border-[#252B3B] bg-white dark:bg-[#141822] shadow-xs';
const LABEL = 'block text-[11px] font-black tracking-wider uppercase text-[#64748B] dark:text-[#94A3B8] mb-1.5';
const SELECT = 'w-full rounded-xl border border-[#DFE3E8] dark:border-[#2A3347] bg-[#FAF9F6] dark:bg-[#0B0E14] px-3 py-2.5 text-[14px] font-bold text-[#111827] dark:text-[#F8FAFC] outline-none focus:border-[#EA580C]';

const BAND_STYLE = {
  tough: 'bg-red-50 dark:bg-red-950/50 text-[#B91C1C] dark:text-[#FCA5A5] border border-red-200 dark:border-red-800/60',
  moderate: 'bg-amber-50 dark:bg-amber-950/50 text-[#B45309] dark:text-[#FBBF24] border border-amber-200 dark:border-amber-800/60',
  easy: 'bg-[#DCFCE7] dark:bg-emerald-950/50 text-[#15803D] dark:text-[#4ADE80] border border-[#86EFAC] dark:border-emerald-700/60',
  early: 'bg-[#FAF9F6] dark:bg-[#0B0E14] text-[#64748B] dark:text-[#94A3B8] border border-[#DFE3E8] dark:border-[#252B3B]',
};
const LETTERS = ['A', 'B', 'C', 'D', 'E'];
const pct = (v) => (v == null ? '—' : `${Number(v).toFixed(1)}%`);

function initialExam() {
  if (typeof window === 'undefined') return 'alp-cbt1';
  try {
    const sp = new URLSearchParams(window.location.search || '');
    return TOUGHEST_EXAMS.some((p) => p.id === sp.get('exam')) ? sp.get('exam') : 'alp-cbt1';
  } catch {
    return 'alp-cbt1';
  }
}

export default function ToughestQuestionsView({ railwayTests = [], ensureCatalog, onStartCustomMock, onStartShiftMock, onNavigateTab }) {
  const [examPreset, setExamPreset] = useState(initialExam);
  const [count, setCount] = useState(100);
  const [shiftFilter, setShiftFilter] = useState('');
  const [chapterFilter, setChapterFilter] = useState('');
  const [topicFilter, setTopicFilter] = useState('');
  const [items, setItems] = useState([]);
  const [source, setSource] = useState('loading');
  const [serverShifts, setServerShifts] = useState([]);
  const [catalog, setCatalog] = useState(railwayTests);
  const [catalogReady, setCatalogReady] = useState(false);
  const [revealed, setRevealed] = useState({});
  const [shown, setShown] = useState(30);
  const [error, setError] = useState('');
  const [pdfLanguage, setPdfLanguage] = useState(getSavedPdfLanguage);

  const exam = TOUGHEST_EXAMS.find((p) => p.id === examPreset) || TOUGHEST_EXAMS[0];
  const shiftTests = useMemo(() => catalogShiftTests(catalog, examPreset), [catalog, examPreset]);

  useEffect(() => {
    let alive = true;
    if (ensureCatalog) {
      ensureCatalog().then((tests) => { if (alive && Array.isArray(tests)) { setCatalog(tests); setCatalogReady(true); } }).catch(() => { if (alive) setCatalogReady(true); });
    }
    return () => { alive = false; };
  }, [ensureCatalog]);

  useEffect(() => { setShiftFilter(''); setChapterFilter(''); setTopicFilter(''); }, [examPreset]);

  useEffect(() => {
    let alive = true;
    setSource('loading');
    setError('');
    (async () => {
      try {
        const [shifts, serverItems] = await Promise.all([
          fetchServerShifts(examPreset),
          fetchServerToughest(examPreset, shiftFilter.startsWith('srv:') ? shiftFilter.slice(4) : '', count),
        ]);
        if (!alive) return;
        setServerShifts(shifts);
        const useServer = shiftFilter.startsWith('srv:') ? serverItems.length > 0 : serverItems.length >= 20;
        if (useServer) {
          setItems(serverItems);
          setSource('answer-key');
          return;
        }
        const fb = await buildFallbackToughest({
          railwayTests: catalog,
          examPreset,
          shiftTestId: shiftFilter.startsWith('cat:') ? shiftFilter.slice(4) : '',
          limit: count,
        });
        if (!alive) return;
        setItems(fb.items);
        setSource(fb.items.length ? 'pyq-bank' : 'empty');
      } catch {
        if (alive) { setError('Questions could not be loaded. Please try again.'); setSource('empty'); }
      }
    })();
    return () => { alive = false; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [examPreset, count, shiftFilter, catalogReady]);

  const chapters = useMemo(() => [...new Set(items.map((i) => i.chapter).filter(Boolean))].sort(), [items]);
  const topics = useMemo(
    () => [...new Set(items.filter((i) => !chapterFilter || i.chapter === chapterFilter).map((i) => i.topic).filter(Boolean))].sort(),
    [items, chapterFilter],
  );
  const filtered = useMemo(
    () => items.filter((i) => (!chapterFilter || i.chapter === chapterFilter) && (!topicFilter || i.topic === topicFilter)),
    [items, chapterFilter, topicFilter],
  );
  const groups = useMemo(() => groupToughest(filtered.slice(0, shown)), [filtered, shown]);
  const withData = items.filter((i) => i.toughnessPct != null).length;
  const sourceNote = source === 'answer-key'
    ? 'Ranked by real answer-key data submitted by students on RailwayPrep.'
    : 'Early data: from official PYQ shift papers on RailwayPrep, ranked by student attempt data where available. Answer-key toughness data builds with every check.';
  const sourceNoteHi = source === 'answer-key'
    ? 'RailwayPrep पर छात्रों द्वारा जमा वास्तविक उत्तर-कुंजी डेटा के आधार पर क्रमबद्ध।'
    : 'प्रारंभिक डेटा: RailwayPrep पर उपलब्ध आधिकारिक PYQ शिफ्ट पेपरों से, जहाँ उपलब्ध हो वहाँ छात्र प्रयास डेटा के आधार पर क्रमबद्ध। हर जाँच के साथ उत्तर-कुंजी डेटा बढ़ रहा है।';

  const startMock = () => {
    if (!filtered.length || !onStartCustomMock) return;
    onStartCustomMock(buildToughestMockTest({
      items: filtered,
      examLabel: exam.label,
      filterLabel: topicFilter || chapterFilter || '',
    }));
  };

  return (
    <div className="min-h-screen bg-[#FAF9F6] dark:bg-[#0B0E14] text-[#111827] dark:text-[#F8FAFC] transition-colors">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-9 space-y-5">
        {/* Charcoal Masthead */}
        <header className="rp-keep-dark rounded-3xl border border-[#2A303E] bg-gradient-to-br from-[#181B22] via-[#1E232F] to-[#252936] p-6 sm:p-8 text-white shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#EA580C] text-white text-[11px] font-black uppercase tracking-wider">
                <Flame className="w-3.5 h-3.5" aria-hidden="true" /> Toughest Shift Questions
              </span>
              <span className="px-2.5 py-1 rounded-full bg-white/10 border border-white/15 text-[11px] font-bold text-[#4ADE80]">
                Free · No Login Needed
              </span>
            </div>
            <PdfLanguageSelector value={pdfLanguage} onChange={setPdfLanguage} compact variant="dark" />
          </div>

          <h1 className="mt-4 font-display text-2xl sm:text-[36px] font-black text-white tracking-tight leading-[1.14]">
            Toughest Questions from Every Shift
          </h1>
          <p className="mt-2.5 text-[14px] sm:text-[15px] text-slate-300 max-w-3xl leading-relaxed">
            Hardest railway questions filtered by exam, shift, chapter &amp; topic — with real % correct, % wrong, and % skipped. Download bilingual PDF/CSV or attempt directly as a timed CBT mock.
          </p>
        </header>

        {/* Controls + Export Strip */}
        <section className={`${CARD} p-5 space-y-4`}>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
            <div>
              <label className={LABEL} htmlFor="tq-exam">Select Exam</label>
              <select id="tq-exam" className={SELECT} value={examPreset} onChange={(e) => setExamPreset(e.target.value)}>
                {TOUGHEST_EXAMS.map((p) => <option key={p.id} value={p.id}>{p.label}</option>)}
              </select>
            </div>
            <div>
              <label className={LABEL} htmlFor="tq-shift">Shift</label>
              <select id="tq-shift" className={SELECT} value={shiftFilter} onChange={(e) => setShiftFilter(e.target.value)}>
                <option value="">All Shifts</option>
                {serverShifts.map((s) => (
                  <option key={s.shift_key} value={`srv:${s.shift_key}`}>{s.shift_label || s.shift_key} ({s.students} checked)</option>
                ))}
                {shiftTests.map((t) => (
                  <option key={t.id} value={`cat:${t.id}`}>{t.shiftName || t.title}</option>
                ))}
              </select>
            </div>
            <div>
              <label className={LABEL} htmlFor="tq-chapter">Chapter</label>
              <select id="tq-chapter" className={SELECT} value={chapterFilter} onChange={(e) => { setChapterFilter(e.target.value); setTopicFilter(''); }}>
                <option value="">All Chapters</option>
                {chapters.map((c) => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>
            <div>
              <label className={LABEL} htmlFor="tq-topic">Topic</label>
              <select id="tq-topic" className={SELECT} value={topicFilter} onChange={(e) => setTopicFilter(e.target.value)}>
                <option value="">All Topics</option>
                {topics.map((t) => <option key={t} value={t}>{t}</option>)}
              </select>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-[#DFE3E8] dark:border-[#252B3B]">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-[12px] font-black uppercase tracking-wider text-[#64748B] dark:text-[#94A3B8] mr-1">Bank Size:</span>
              {TOUGHNESS_COUNTS.map((n) => (
                <button
                  key={n} type="button" onClick={() => setCount(n)}
                  className={`px-3.5 py-1.5 rounded-full text-[13px] font-extrabold cursor-pointer transition-colors ${
                    count === n
                      ? 'bg-[#181B22] dark:bg-[#EA580C] text-white'
                      : 'bg-[#FAF9F6] dark:bg-[#0B0E14] border border-[#DFE3E8] dark:border-[#252B3B] text-[#475569] dark:text-[#CBD5E1] hover:border-[#EA580C]'
                  }`}
                >
                  Top {n}
                </button>
              ))}
            </div>
            <div className="flex flex-wrap gap-2">
              <button
                type="button" disabled={!filtered.length}
                onClick={() => downloadToughestPdf({ examLabel: exam.label, examPreset, items: filtered, sourceNote, sourceNoteHi, language: pdfLanguage })}
                className="min-h-[42px] rounded-xl bg-[#181B22] hover:bg-[#252936] dark:bg-[#1C2230] dark:border dark:border-[#334155] text-white px-4 py-2 text-xs font-extrabold inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
              >
                <Download className="w-4 h-4" /> PDF ({filtered.length} Qs)
              </button>
              <button
                type="button" disabled={!filtered.length}
                onClick={() => downloadTextFile(toughestCsv(filtered, exam.label), `railwayprep-toughest-questions-${examPreset}.csv`)}
                className="min-h-[42px] rounded-xl bg-[#FAF9F6] dark:bg-[#0B0E14] border border-[#DFE3E8] dark:border-[#252B3B] hover:border-[#16A34A] text-[#111827] dark:text-[#F8FAFC] px-4 py-2 text-xs font-extrabold inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
              >
                <FileSpreadsheet className="w-4 h-4 text-[#16A34A] dark:text-[#4ADE80]" /> Export CSV
              </button>
              <button
                type="button" disabled={!filtered.length}
                onClick={startMock}
                className="min-h-[42px] rounded-xl bg-[#EA580C] hover:bg-[#C24E0A] text-white px-5 py-2 text-xs font-extrabold inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-50 transition-colors"
              >
                <Play className="w-4 h-4" /> Start Toughest CBT Mock
              </button>
            </div>
          </div>
        </section>

        <div className="flex items-start gap-2 text-[12.5px] text-[#475569] dark:text-[#94A3B8] bg-white dark:bg-[#141822] border border-[#DFE3E8] dark:border-[#252B3B] rounded-xl px-4 py-3">
          <Info className="w-4 h-4 shrink-0 mt-0.5 text-[#EA580C]" />
          <span>{sourceNote} {source === 'pyq-bank' && withData > 0 ? `${withData} of these questions already have real attempt data.` : ''} Percentages are never invented — where data is still building, “Early data” is shown.</span>
        </div>

        {source === 'loading' && (
          <div className={`${CARD} p-8 flex items-center justify-center gap-2 text-[#64748B] dark:text-[#94A3B8] font-bold`}>
            <Loader2 className="w-5 h-5 animate-spin text-[#EA580C]" /> Loading toughest questions…
          </div>
        )}
        {error && <div className={`${CARD} p-5 text-[#B91C1C] dark:text-[#FCA5A5] font-bold`}>{error}</div>}
        {source === 'empty' && !error && (
          <div className={`${CARD} p-6 text-center space-y-2`}>
            <Trophy className="w-8 h-8 mx-auto text-[#EA580C]" />
            <p className="font-extrabold text-[#111827] dark:text-[#F8FAFC]">Toughest questions are building for this exam</p>
            <p className="text-sm text-[#64748B] dark:text-[#94A3B8]">As students check answer keys, toughest shift items will appear here with real % correct data.</p>
            <button type="button" onClick={() => onNavigateTab && onNavigateTab('tools/rrb-answer-key-calculator')} className="text-[#EA580C] font-extrabold text-sm cursor-pointer inline-flex items-center gap-1">
              Check your answer key <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        )}

        {groups.map((group) => (
          <section key={group.subject} className="space-y-3">
            <h2 className="font-display text-lg sm:text-xl font-black text-[#111827] dark:text-[#F8FAFC]">
              {group.subject} <span className="text-[#64748B] dark:text-[#94A3B8] text-sm font-bold">({group.count} questions)</span>
            </h2>
            {group.chapters.map((ch) => (
              <div key={ch.chapter} className="space-y-3">
                <h3 className="text-[14.5px] font-extrabold text-[#EA580C]">Chapter: {ch.chapter} ({ch.count})</h3>
                {ch.topics.map((tp) => (
                  <div key={tp.topic} className="space-y-3">
                    <h4 className="text-[12px] font-black uppercase tracking-wider text-[#64748B] dark:text-[#94A3B8]">Topic: {tp.topic}</h4>
                    {tp.questions.map((it) => {
                      const band = difficultyBand(it);
                      const opts = it.optionsEn.length ? it.optionsEn : it.optionsHi;
                      const isRevealed = Boolean(revealed[it.rank]);
                      return (
                        <article key={`${it.shiftKey}-${it.rank}`} className={`${CARD} p-4 sm:p-5 space-y-3`}>
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="px-2.5 py-0.5 rounded-lg bg-[#181B22] text-white text-[11.5px] font-black tabular-nums">#{it.rank}</span>
                            <span className={`px-2.5 py-0.5 rounded-full text-[11.5px] font-extrabold ${BAND_STYLE[band.key]}`}>
                              {it.toughnessPct == null ? 'Early data' : `${pct(it.pctCorrect)} got it correct`}
                            </span>
                            <span className="text-[12px] font-bold text-[#64748B] dark:text-[#94A3B8]">{it.shiftLabel}</span>
                          </div>
                          <p className="text-[15px] font-bold text-[#111827] dark:text-[#F8FAFC] leading-relaxed">{it.questionEn || it.questionHi}</p>
                          {it.questionHi && it.questionEn && (
                            <p className="text-[14px] text-[#475569] dark:text-[#94A3B8] leading-relaxed">{it.questionHi}</p>
                          )}
                          <ol className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                            {opts.map((opt, i) => (
                              <li
                                key={i}
                                className={`rounded-xl border px-3 py-2.5 text-[13.5px] ${
                                  isRevealed && i === it.correctIndex
                                    ? 'border-[#16A34A] bg-[#DCFCE7] dark:bg-emerald-950/50 font-extrabold text-[#15803D] dark:text-[#4ADE80]'
                                    : 'border-[#DFE3E8] dark:border-[#252B3B] bg-[#FAF9F6] dark:bg-[#0B0E14] text-[#111827] dark:text-[#E2E8F0]'
                                }`}
                              >
                                <span className="font-black mr-1.5">{LETTERS[i]}.</span>
                                {opt}
                                {it.optionsHi[i] && it.optionsEn.length ? <span className="block text-[#64748B] dark:text-[#94A3B8] text-[12.5px] mt-0.5">{it.optionsHi[i]}</span> : null}
                              </li>
                            ))}
                          </ol>
                          <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 pt-2 border-t border-[#DFE3E8] dark:border-[#252B3B] text-[12px] font-bold text-[#64748B] dark:text-[#94A3B8]">
                            <span className="text-[#16A34A] dark:text-[#4ADE80]">Correct {pct(it.pctCorrect)}</span>
                            <span className="text-[#B91C1C] dark:text-[#FCA5A5]">Wrong {pct(it.pctWrong)}</span>
                            <span>Skipped {pct(it.pctSkipped)}</span>
                            <span className="inline-flex items-center gap-1"><Users className="w-3.5 h-3.5" /> Sample: {it.sampleN}</span>
                            <button
                              type="button"
                              onClick={() => setRevealed((r) => ({ ...r, [it.rank]: !r[it.rank] }))}
                              className="ml-auto rounded-lg bg-[#FAF9F6] dark:bg-[#0B0E14] border border-[#DFE3E8] dark:border-[#252B3B] hover:border-[#EA580C] px-3 py-1 text-[#EA580C] font-extrabold cursor-pointer transition-colors"
                            >
                              {isRevealed ? 'Hide Answer' : 'Reveal Answer'}
                            </button>
                          </div>
                        </article>
                      );
                    })}
                  </div>
                ))}
              </div>
            ))}
          </section>
        ))}

        {filtered.length > shown && (
          <button
            type="button" onClick={() => setShown((s) => s + 30)}
            className="w-full rounded-xl border border-[#DFE3E8] dark:border-[#252B3B] bg-white dark:bg-[#141822] hover:border-[#EA580C] py-3.5 font-extrabold text-sm text-[#111827] dark:text-[#F8FAFC] cursor-pointer transition-colors"
          >
            Show more questions ({filtered.length - shown} remaining)
          </button>
        )}

        {shiftTests.length > 0 && (
          <section className="space-y-3 pt-2">
            <h2 className="font-display text-lg sm:text-xl font-black text-[#111827] dark:text-[#F8FAFC]">Shift-wise Mocks</h2>
            <p className="text-sm text-[#64748B] dark:text-[#94A3B8]">Attempt the full paper of any single shift as a timed mock.</p>
            <div className="grid sm:grid-cols-2 gap-3">
              {shiftTests.slice(0, 24).map((t) => (
                <div key={t.id} className={`${CARD} p-4 flex items-center justify-between gap-3`}>
                  <div className="min-w-0">
                    <p className="font-extrabold text-[#111827] dark:text-[#F8FAFC] text-[14px] truncate">{t.shiftName || t.title}</p>
                    <p className="text-[12px] text-[#64748B] dark:text-[#94A3B8]">{t.totalQuestions || ''} questions • {t.durationMinutes || ''} mins</p>
                  </div>
                  <button
                    type="button" onClick={() => onStartShiftMock && onStartShiftMock(t)}
                    className="shrink-0 rounded-xl bg-[#EA580C] hover:bg-[#C24E0A] text-white px-4 py-2 text-[13px] font-extrabold cursor-pointer transition-colors"
                  >
                    Start Mock
                  </button>
                </div>
              ))}
            </div>
          </section>
        )}

        <DailyCrossPromoStrip onNavigateTab={onNavigateTab} />
      </div>
    </div>
  );
}
