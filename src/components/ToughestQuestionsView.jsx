import React, { useEffect, useMemo, useState } from 'react';
import {
  Download, FileSpreadsheet, Flame, Info, Loader2, Play, Trophy, Users,
} from 'lucide-react';
import {
  TOUGHEST_EXAMS, TOUGHNESS_COUNTS, fetchServerToughest, fetchServerShifts,
  buildFallbackToughest, catalogShiftTests, groupToughest, difficultyBand,
  toughestCsv, downloadTextFile, downloadToughestPdf, buildToughestMockTest,
} from '../utils/toughestQuestions';
import PdfLanguageSelector from './PdfLanguageSelector';
import { getSavedPdfLanguage } from '../utils/bilingualPdf';

/**
 * Toughest Questions — toughest 100/150/200 questions from every shift,
 * chapter-wise and topic-wise, with % correct / % wrong / % skipped and
 * sample size per question. Downloadable PDF (answers + shift mentioned)
 * and CSV; toughest mock and shift-wise mocks. Design: Stitch Option A
 * light premium (screen 6825851756414f369ad830a739d6167a, 2026-12-12).
 * Honest early-data state: until enough answer-key checks build crowd
 * data, the PYQ shift bank is used and labelled; percentages are shown
 * only where real student attempts exist.
 */

const CARD = 'rounded-2xl border border-[#E3EAF2] bg-[#FFFFFF] shadow-[0_4px_18px_rgba(16,42,67,0.06)]';
const LABEL = 'block text-[12px] font-extrabold tracking-[0.08em] uppercase text-[#5B6570] mb-1.5';
const SELECT = 'w-full rounded-xl border border-[#C3CCD4] bg-[#FFFFFF] px-3 py-2.5 text-[15px] font-semibold text-[#102A43] outline-none focus:border-[#C24E0A]';
const BAND_STYLE = {
  tough: 'bg-[#FDECEC] text-[#B42318]',
  moderate: 'bg-[#FEF3C7] text-[#B45309]',
  easy: 'bg-[#E0F2F1] text-[#0F766E]',
  early: 'bg-[#EEF1F4] text-[#5B6570]',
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
    // catalog intentionally excluded: fallback reloads when exam/count/shift change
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
    : 'Early data: from official PYQ shift papers on RailwayPrep, ranked by student attempt data where available. Answer-key toughness data is building with every check.';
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
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-5">
      <header>
        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#FDECEC] text-[#B42318] text-[12px] font-extrabold">
          <Flame className="w-3.5 h-3.5" /> Toughest Questions
        </span>
        <h1 className="font-display text-2xl sm:text-4xl font-extrabold text-[#102A43] tracking-tight mt-2">
          Toughest Questions from Every Shift
        </h1>
        <p className="text-sm sm:text-[15px] text-[#5B6570] mt-1.5 max-w-3xl">
          The most difficult questions of the exam, chapter-wise and topic-wise, with the % of students
          who got each question correct. Download the PDF with answers, or attempt them as a timed mock.
        </p>
      </header>

      <section className={`${CARD} p-4 sm:p-5 space-y-4`}>
        <div className="grid sm:grid-cols-2 gap-4">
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
                <option key={s.shift_key} value={`srv:${s.shift_key}`}>{s.shift_label || s.shift_key} ({s.students} students checked)</option>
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
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-[13px] font-bold text-[#5B6570] mr-1">Questions:</span>
          {TOUGHNESS_COUNTS.map((n) => (
            <button
              key={n} type="button" onClick={() => setCount(n)}
              className={`px-4 py-1.5 rounded-full text-[14px] font-extrabold cursor-pointer ${count === n ? 'bg-[#102A43] text-white' : 'bg-[#EEF1F4] text-[#102A43]'}`}
            >
              {n}
            </button>
          ))}
          <span className="text-[12px] text-[#5B6570] ml-2">Free • No login needed</span>
        </div>
      </section>

      <PdfLanguageSelector value={pdfLanguage} onChange={setPdfLanguage} />
      <section className="grid sm:grid-cols-3 gap-3">
        <button
          type="button" disabled={!filtered.length}
          onClick={() => downloadToughestPdf({ examLabel: exam.label, examPreset, items: filtered, sourceNote, sourceNoteHi, language: pdfLanguage })}
          className="rounded-2xl bg-[#102A43] text-white p-4 text-left cursor-pointer disabled:opacity-50"
        >
          <Download className="w-5 h-5 mb-1.5" />
          <span className="block font-extrabold text-[15px]">Download PDF — {filtered.length} Questions</span>
          <span className="block text-[12px] text-[#C9DCEC]">With answers, shift and % correct — in {pdfLanguage === 'hi' ? 'हिंदी' : pdfLanguage === 'both' ? 'English + हिंदी' : 'English'}</span>
        </button>
        <button
          type="button" disabled={!filtered.length}
          onClick={() => downloadTextFile(toughestCsv(filtered, exam.label), `railwayprep-toughest-questions-${examPreset}.csv`)}
          className={`${CARD} p-4 text-left cursor-pointer disabled:opacity-50`}
        >
          <FileSpreadsheet className="w-5 h-5 mb-1.5 text-[#0F766E]" />
          <span className="block font-extrabold text-[15px] text-[#102A43]">Download CSV</span>
          <span className="block text-[12px] text-[#5B6570]">Chapter, topic, shift and % data for analysis</span>
        </button>
        <button
          type="button" disabled={!filtered.length}
          onClick={startMock}
          className="rounded-2xl bg-[#C24E0A] text-white p-4 text-left cursor-pointer disabled:opacity-50"
        >
          <Play className="w-5 h-5 mb-1.5" />
          <span className="block font-extrabold text-[15px]">Start Toughest Mock</span>
          <span className="block text-[12px] text-[#FFE3D3]">Timed CBT practice{topicFilter || chapterFilter ? ` — ${topicFilter || chapterFilter}` : ''}</span>
        </button>
      </section>

      <div className="flex items-start gap-2 text-[12.5px] text-[#5B6570] bg-[#F5F8FC] border border-[#E3EAF2] rounded-xl px-3.5 py-2.5">
        <Info className="w-4 h-4 shrink-0 mt-0.5" />
        <span>{sourceNote} {source === 'pyq-bank' && withData > 0 ? `${withData} of these questions already have real attempt data.` : ''} Percentages are never invented — where data is still building, “Early data” is shown.</span>
      </div>

      {source === 'loading' && (
        <div className={`${CARD} p-8 flex items-center justify-center gap-2 text-[#5B6570] font-semibold`}>
          <Loader2 className="w-5 h-5 animate-spin" /> Loading toughest questions…
        </div>
      )}
      {error && <div className={`${CARD} p-5 text-[#B42318] font-semibold`}>{error}</div>}
      {source === 'empty' && !error && (
        <div className={`${CARD} p-6 text-center space-y-2`}>
          <Trophy className="w-8 h-8 mx-auto text-[#C24E0A]" />
          <p className="font-extrabold text-[#102A43]">Toughest questions are building for this exam</p>
          <p className="text-sm text-[#5B6570]">As students check their answer keys, the toughest questions of every shift will appear here with real % correct data.</p>
          <button type="button" onClick={() => onNavigateTab && onNavigateTab('tools/rrb-answer-key-calculator')} className="text-[#C24E0A] font-extrabold text-sm cursor-pointer">
            Check your answer key →
          </button>
        </div>
      )}

      {groups.map((group) => (
        <section key={group.subject} className="space-y-3">
          <h2 className="font-display text-lg sm:text-xl font-extrabold text-[#102A43]">
            {group.subject} <span className="text-[#5B6570] text-sm font-bold">({group.count} questions)</span>
          </h2>
          {group.chapters.map((ch) => (
            <div key={ch.chapter} className="space-y-3">
              <h3 className="text-[15px] font-extrabold text-[#C24E0A]">Chapter: {ch.chapter} ({ch.count})</h3>
              {ch.topics.map((tp) => (
                <div key={tp.topic} className="space-y-3">
                  <h4 className="text-[13px] font-extrabold uppercase tracking-wide text-[#5B6570]">Topic: {tp.topic}</h4>
                  {tp.questions.map((it) => {
                    const band = difficultyBand(it);
                    const opts = it.optionsEn.length ? it.optionsEn : it.optionsHi;
                    const isRevealed = Boolean(revealed[it.rank]);
                    return (
                      <article key={`${it.shiftKey}-${it.rank}`} className={`${CARD} p-4 space-y-2.5`}>
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="px-2 py-0.5 rounded-md bg-[#102A43] text-white text-[12px] font-extrabold">#{it.rank}</span>
                          <span className={`px-2 py-0.5 rounded-md text-[12px] font-extrabold ${BAND_STYLE[band.key]}`}>
                            {it.toughnessPct == null ? 'Early data' : `${pct(it.pctCorrect)} students got it correct`}
                          </span>
                          <span className="text-[12px] font-bold text-[#5B6570]">{it.shiftLabel}</span>
                        </div>
                        <p className="text-[15px] font-semibold text-[#102A43] leading-relaxed">{it.questionEn || it.questionHi}</p>
                        {it.questionHi && it.questionEn && (
                          <p className="text-[14px] text-[#5B6570] leading-relaxed">{it.questionHi}</p>
                        )}
                        <ol className="space-y-1.5">
                          {opts.map((opt, i) => (
                            <li
                              key={i}
                              className={`rounded-lg border px-3 py-2 text-[14px] ${isRevealed && i === it.correctIndex ? 'border-[#0F766E] bg-[#E0F2F1] font-bold text-[#0F766E]' : 'border-[#E3EAF2] text-[#102A43]'}`}
                            >
                              {LETTERS[i]}. {opt}
                              {it.optionsHi[i] && it.optionsEn.length ? <span className="block text-[#5B6570] text-[13px]">{it.optionsHi[i]}</span> : null}
                            </li>
                          ))}
                        </ol>
                        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-[12.5px] font-bold text-[#5B6570]">
                          <span className="text-[#0F766E]">Correct {pct(it.pctCorrect)}</span>
                          <span className="text-[#B42318]">Wrong {pct(it.pctWrong)}</span>
                          <span>Skipped {pct(it.pctSkipped)}</span>
                          <span className="inline-flex items-center gap-1"><Users className="w-3.5 h-3.5" /> Sample: {it.sampleN} students</span>
                          <button
                            type="button"
                            onClick={() => setRevealed((r) => ({ ...r, [it.rank]: !r[it.rank] }))}
                            className="ml-auto text-[#C24E0A] font-extrabold cursor-pointer"
                          >
                            {isRevealed ? 'Hide Answer' : 'Show Answer'}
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
          className="w-full rounded-xl border border-[#C3CCD4] bg-white py-3 font-extrabold text-[#102A43] cursor-pointer"
        >
          Show more questions ({filtered.length - shown} remaining)
        </button>
      )}

      {shiftTests.length > 0 && (
        <section className="space-y-3">
          <h2 className="font-display text-lg sm:text-xl font-extrabold text-[#102A43]">Shift-wise Mocks</h2>
          <p className="text-sm text-[#5B6570]">Attempt the full paper of any single shift as a timed mock.</p>
          <div className="grid sm:grid-cols-2 gap-3">
            {shiftTests.slice(0, 24).map((t) => (
              <div key={t.id} className={`${CARD} p-4 flex items-center justify-between gap-3`}>
                <div>
                  <p className="font-extrabold text-[#102A43] text-[14.5px]">{t.shiftName || t.title}</p>
                  <p className="text-[12.5px] text-[#5B6570]">{t.totalQuestions || ''} questions • {t.durationMinutes || ''} mins</p>
                </div>
                <button
                  type="button" onClick={() => onStartShiftMock && onStartShiftMock(t)}
                  className="shrink-0 rounded-xl bg-[#102A43] text-white px-4 py-2 text-[13.5px] font-extrabold cursor-pointer"
                >
                  Start Mock
                </button>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
