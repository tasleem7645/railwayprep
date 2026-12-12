import React, { Suspense, lazy, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowRight,
  BarChart3,
  Download,
  Info,
  Loader2,
  MapPin,
  Target,
  Trophy,
  Users,
  Share2,
  FileSpreadsheet,
  Check,
} from 'lucide-react';
import { CUTOFF_CATEGORIES, RRB_ZONES } from '../utils/cutoffCalculator';
import { lazyWithRetry } from '../utils/chunkRecovery';

const AnswerKeyCheckerPanel = lazyWithRetry(() => import('./AnswerKeyCheckerPanel'), lazy);
import { RANK_EXAM_PRESETS } from '../utils/shiftRankService';
import {
  fetchCutoffPredictor,
  estimateCutoffRange,
  cutoffPosition,
  exportMarksAnalysisPdf,
  exportToppersCsv,
} from '../utils/cutoffPredictor';
import CategoryCutoffTable from './answerKey/CategoryCutoffTable';
import PdfLanguageSelector from './PdfLanguageSelector';
import { getSavedPdfLanguage } from '../utils/bilingualPdf';

/**
 * Cutoff Predictor — estimated cutoff range from real answer-key scores
 * students submitted on RailwayPrep, blended with the historical benchmark.
 * Sample size is always shown; small samples are labelled early estimates.
 * Never presented as the official RRB cutoff.
 */

const CARD = 'rounded-2xl border border-[#E3EAF2] bg-[#FFFFFF] shadow-[0_4px_18px_rgba(16,42,67,0.06)]';
const LABEL = 'block text-[12px] font-extrabold tracking-[0.08em] uppercase text-[#5B6570] mb-1.5';
const SELECT =
  'w-full rounded-xl border border-[#C3CCD4] bg-[#FFFFFF] px-3 py-2.5 text-[15px] font-semibold text-[#102A43] outline-none focus:border-[#C24E0A]';

// "All India" is only a toppers/distribution VIEW. A student's own zone is
// always one specific RRB zone — never ALL.
const SPECIFIC_ZONES = RRB_ZONES.filter((z) => z.code !== 'ALL');
const isSpecificZone = (code) => SPECIFIC_ZONES.some((z) => z.code === code);
// Shared with the Answer Key Checker so the student's zone is remembered.
const ZONE_STORAGE_KEY = 'railwayprep_ak_zone';

function storedMyZone() {
  try {
    const z = localStorage.getItem(ZONE_STORAGE_KEY);
    return isSpecificZone(z) ? z : ''; // a stored ALL is not a student's zone
  } catch {
    return '';
  }
}

function initialParams() {
  const fallback = { exam: 'ntpc-grad-2025', zone: 'ALL', myZone: '', category: 'ALL', marks: '' };
  if (typeof window === 'undefined') return fallback;
  try {
    const sp = new URLSearchParams(window.location.search || '');
    const urlZone = sp.get('zone');
    const myZone = isSpecificZone(urlZone) ? urlZone : storedMyZone();
    return {
      exam: RANK_EXAM_PRESETS.some((p) => p.id === sp.get('exam')) ? sp.get('exam') : fallback.exam,
      // Toppers/distribution view zone: ALL is a valid view. Defaults to the
      // student's own zone when one is already known.
      zone: urlZone === 'ALL' || isSpecificZone(urlZone) ? urlZone : myZone || 'ALL',
      myZone,
      category: sp.get('category') || 'ALL',
      marks: sp.get('marks') || '',
    };
  } catch {
    return fallback;
  }
}

function DistributionChart({ buckets, marks, maxMarks }) {
  const maxCount = Math.max(1, ...(buckets || []).map((b) => Number(b.count || 0)));
  const userBucket = useMemo(() => {
    if (marks === '' || !Number.isFinite(Number(marks))) return -1;
    const m = Number(marks);
    return (buckets || []).findIndex(
      (b) => (b.bucket_min === null && m < 0) || (m >= Number(b.bucket_min) && m < Number(b.bucket_max)) ||
        (Number(b.bucket_max) === Number(maxMarks) && m === Number(maxMarks))
    );
  }, [buckets, marks, maxMarks]);
  if (!buckets?.length) return <p className="text-[14px] text-[#5B6570]">No submitted scores in this slice yet.</p>;
  return (
    <div className="space-y-1.5" role="img" aria-label="Marks distribution chart">
      {buckets.map((b, i) => (
        <div key={b.label} className="flex items-center gap-2 text-[12.5px]">
          <span className="w-14 shrink-0 text-right font-semibold text-[#5B6570] tabular-nums">{b.label}</span>
          <div className="flex-1 h-5 rounded-md bg-[#EEF3F8] overflow-hidden">
            <div
              className={`h-full rounded-md ${i === userBucket ? 'bg-[#C24E0A]' : 'bg-[#33506E]'}`}
              style={{ width: `${Math.max(b.count > 0 ? 3 : 0, (Number(b.count || 0) / maxCount) * 100)}%` }}
            />
          </div>
          <span className="w-16 shrink-0 font-bold text-[#102A43] tabular-nums">
            {b.count} <span className="font-semibold text-[#5B6570]">({Number(b.share_pct || 0).toFixed(1)}%)</span>
          </span>
        </div>
      ))}
      {userBucket >= 0 && <p className="pt-1 text-[12.5px] font-semibold text-[#B34A08]">Orange bar = your marks range</p>}
    </div>
  );
}

function TopList({ title, rows }) {
  return (
    <section className={`${CARD} p-4 sm:p-5`}>
      <h3 className="flex items-center gap-2 text-[16px] font-extrabold text-[#102A43]">
        <Trophy className="w-4.5 h-4.5 text-[#C24E0A]" aria-hidden="true" /> {title}
      </h3>
      {rows?.length ? (
        <ol className="mt-3 divide-y divide-[#EEF1F4]">
          {rows.map((t) => (
            <li key={t.rank} className="flex items-center gap-3 py-2 text-[14px]">
              <span className="w-7 shrink-0 font-extrabold text-[#B34A08] tabular-nums">#{t.rank}</span>
              <span className="flex-1 font-semibold text-[#102A43] truncate">{t.display_name || `Student #${t.rank}`}</span>
              <span className="text-[#5B6570] text-[12.5px]">{t.category} · {t.zone_code}</span>
              <span className="font-extrabold text-[#102A43] tabular-nums">{Number(t.raw_score).toFixed(2)}</span>
            </li>
          ))}
        </ol>
      ) : (
        <p className="mt-3 text-[14px] text-[#5B6570]">No submitted scores yet — check your answer key to be the first.</p>
      )}
    </section>
  );
}

export default function CutoffPredictorView({ onNavigateTab, user = null, profile = null, hasPassPro = false, onOpenAuth = null, onOpenPassPro = null }) {
  const [init] = useState(initialParams);
  const [examPreset, setExamPreset] = useState(init.exam);
  // View zone for toppers/distribution (ALL = All India view, allowed).
  const [viewZoneCode, setViewZoneCode] = useState(init.zone);
  // The student's own RRB zone for personal rank/cutoff ('' = not chosen yet).
  const [myZone, setMyZone] = useState(init.myZone);
  const [personalData, setPersonalData] = useState(null);
  const [category, setCategory] = useState(init.category);
  const [marks, setMarks] = useState(init.marks);
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [distTab, setDistTab] = useState('all_india');
  const [fromAnswerKey, setFromAnswerKey] = useState(false);
  const verdictRef = useRef(null);
  const scrolledForRef = useRef('');

  const chooseMyZone = (code) => {
    if (!isSpecificZone(code)) return;
    setMyZone(code);
    setViewZoneCode(code); // keep the toppers zone view in sync with their zone
    try { localStorage.setItem(ZONE_STORAGE_KEY, code); } catch { /* storage unavailable */ }
  };

  const handleCheckerResult = ({ examPreset: presetId, marks: score, zoneCode: z, category: c }) => {
    if (presetId && RANK_EXAM_PRESETS.some((p) => p.id === presetId)) setExamPreset(presetId);
    // Only a specific zone can become the student's zone — never ALL.
    if (isSpecificZone(z)) chooseMyZone(z);
    else if (myZone) { try { localStorage.setItem(ZONE_STORAGE_KEY, myZone); } catch { /* ignore */ } }
    if (c) setCategory(c);
    if (score !== null && score !== undefined && Number.isFinite(Number(score))) {
      setMarks(String(score));
      setFromAnswerKey(true);
      const key = `${presetId}|${score}`;
      if (scrolledForRef.current !== key) {
        scrolledForRef.current = key;
        setTimeout(() => verdictRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 600);
      }
    }
  };

  const preset = RANK_EXAM_PRESETS.find((p) => p.id === examPreset) || RANK_EXAM_PRESETS[0];
  const viewZone = RRB_ZONES.find((z) => z.code === viewZoneCode) || RRB_ZONES[0];
  const myZoneObj = SPECIFIC_ZONES.find((z) => z.code === myZone) || null;
  const marksNum = marks === '' ? null : Number(marks);

  useEffect(() => {
    let alive = true;
    setLoading(true);
    setError('');
    const t = setTimeout(() => {
      fetchCutoffPredictor({ examPreset, zoneCode: viewZoneCode, category, marks: marksNum })
        .then((d) => { if (alive) setData(d); })
        .catch(() => { if (alive) setError('Live student data could not be loaded right now. Please retry in a minute.'); })
        .finally(() => { if (alive) setLoading(false); });
    }, 250);
    return () => { alive = false; clearTimeout(t); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [examPreset, viewZoneCode, category, marks]);

  // Personal prediction always uses the student's own zone. When they browse
  // a different toppers view zone, fetch their zone's slice separately so the
  // verdict never silently becomes the view zone's (or All India's) cutoff.
  useEffect(() => {
    if (!myZone || myZone === viewZoneCode) { setPersonalData(null); return undefined; }
    let alive = true;
    const t = setTimeout(() => {
      fetchCutoffPredictor({ examPreset, zoneCode: myZone, category, marks: marksNum })
        .then((d) => { if (alive) setPersonalData(d); })
        .catch(() => { if (alive) setPersonalData(null); });
    }, 250);
    return () => { alive = false; clearTimeout(t); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [examPreset, myZone, viewZoneCode, category, marks]);

  const personalSource = myZone ? (myZone === viewZoneCode ? data : personalData) : null;
  const slice = useMemo(() => {
    if (!personalSource?.slices) return null;
    return category !== 'ALL' ? personalSource.slices.zone_category : personalSource.slices.zone;
  }, [personalSource, category]);

  const range = useMemo(
    () => (myZone ? estimateCutoffRange({ examPreset, zoneCode: myZone, category, slice }) : null),
    [examPreset, myZone, category, slice]
  );
  const position = range ? cutoffPosition(marksNum, range) : null;
  const totalStudents = Number(data?.slices?.all_india?.n || 0);
  const distBuckets = data?.distributions?.[distTab] || [];

  const nav = (tab) => (e) => {
    if (onNavigateTab) { e.preventDefault(); onNavigateTab(tab); }
  };
  const [copied, setCopied] = useState(false);
  const [pdfLanguage, setPdfLanguage] = useState(getSavedPdfLanguage);
  const zoneLabel = viewZoneCode === 'ALL' ? 'All India (view)' : `${viewZone.name} (${viewZone.code})`;
  const myZoneLabel = myZoneObj ? `${myZoneObj.name} (${myZoneObj.code})` : '';
  const categoryLabel = category === 'ALL' ? 'All categories' : category;
  const shareUrl = typeof window !== 'undefined'
    ? `${window.location.origin}/cutoff-predictor?exam=${examPreset}&zone=${viewZoneCode}&category=${category}#toppers`
    : 'https://railwayprep.com/cutoff-predictor#toppers';
  const topScore = data?.top10_all_india?.[0]?.raw_score;
  const shareText = `${preset.label} — All India toppers and marks distribution (${totalStudents} student scores on RailwayPrep${topScore != null ? `, top score ${Number(topScore).toFixed(2)}` : ''}). See zone/category toppers and download the full analysis:`;
  const copyShare = async () => {
    try { await navigator.clipboard.writeText(`${shareText} ${shareUrl}`); setCopied(true); setTimeout(() => setCopied(false), 2000); } catch { /* clipboard unavailable */ }
  };
  // PDF carries the personal range only when a zone is chosen (range is null
  // otherwise, so no All-India figure is presented as the student's cutoff).
  const pdfData = myZone ? personalSource : data;
  const downloadPdf = () => exportMarksAnalysisPdf({ examLabel: preset.label, zoneLabel: myZone ? myZoneLabel : zoneLabel, categoryLabel, marks: marksNum, range, data: pdfData, language: pdfLanguage });
  const downloadCsv = () => exportToppersCsv({ examLabel: preset.label, examPreset, zoneLabel, categoryLabel, data });

  return (
    <div className="w-full max-w-5xl mx-auto px-4 sm:px-6 py-8 sm:py-12">
      <section className={`${CARD} p-6 sm:p-8`}>
        <p className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full border border-[#E3EAF2] text-[12px] font-bold text-[#102A43]">
          <Target className="w-3.5 h-3.5 text-[#C24E0A]" aria-hidden="true" />
          Cutoff Predictor
          <span className="text-[#5B6570] font-semibold">Free · Based on real student scores</span>
        </p>
        <h1 className="mt-4 text-[28px] sm:text-[36px] font-extrabold tracking-tight text-[#102A43] leading-[1.15]">
          Paste your answer-key link, see your cutoff chance
        </h1>
        <p className="mt-3 text-[15px] sm:text-base leading-relaxed text-[#3D4A57] max-w-3xl">
          Paste your official response-sheet link below — your score is calculated automatically and
          your estimated cutoff range for your own RRB zone appears right here, from scores students have actually submitted
          on RailwayPrep, with the sample size shown honestly. This is an estimate,{' '}
          <strong>not the official RRB cutoff</strong>.
        </p>
        <div className="mt-4 flex flex-wrap gap-2.5">
          <a href="#toppers" className="inline-flex items-center gap-1.5 rounded-xl bg-[#102A43] px-4 py-2.5 text-[14px] font-extrabold text-white">
            <Trophy className="w-4 h-4" aria-hidden="true" /> View toppers &amp; marks distribution — no link needed
          </a>
          <a href={`/shift-wise-marks-analysis?exam=${examPreset}`}
            onClick={(e) => { if (onNavigateTab) { e.preventDefault(); onNavigateTab('shift-wise-marks-analysis', { search: `?exam=${examPreset}` }); } }}
            className="inline-flex items-center gap-1.5 rounded-xl border border-[#C3CCD4] bg-[#FFFFFF] px-4 py-2.5 text-[14px] font-extrabold text-[#102A43]">
            <BarChart3 className="w-4 h-4 text-[#C24E0A]" aria-hidden="true" /> Shift-wise Analysis — easy or tough shift?
          </a>
        </div>
      </section>

      {/* Public toppers + distribution — visible directly, no link/marks needed */}
      <section id="toppers" className={`${CARD} mt-5 p-5 sm:p-6 scroll-mt-24`} aria-label="Toppers and marks distribution">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h2 className="flex items-center gap-2 text-[20px] font-extrabold text-[#102A43]">
              <Trophy className="w-5 h-5 text-[#C24E0A]" aria-hidden="true" /> Toppers &amp; Marks Distribution
            </h2>
            <p className="mt-1 text-[13.5px] text-[#5B6570]">
              Directly from answer-key scores students submitted — no link or login needed.
              {loading ? ' Loading…' : ` Based on ${totalStudents} student score(s) for this exam.`}
              {totalStudents > 0 && totalStudents < 30 ? ' Early data — figures will sharpen as more students submit.' : ''}
            </p>
          </div>
          <span className="px-3 py-1.5 rounded-full bg-[#E7F8EE] text-[#14532D] text-[12px] font-extrabold">FREE · No login</span>
        </div>

        <div className="mt-5 grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label htmlFor="tp-exam" className={LABEL}>Exam</label>
            <select id="tp-exam" className={SELECT} value={examPreset} onChange={(e) => setExamPreset(e.target.value)}>
              {RANK_EXAM_PRESETS.map((p) => (<option key={p.id} value={p.id}>{p.label}</option>))}
            </select>
          </div>
          <div>
            <label htmlFor="tp-zone" className={LABEL}>Zone view — toppers &amp; distribution</label>
            <select id="tp-zone" className={SELECT} value={viewZoneCode} onChange={(e) => setViewZoneCode(e.target.value)}>
              <option value="ALL">All Zones — All India view</option>
              {SPECIFIC_ZONES.map((z) => (
                <option key={z.code} value={z.code}>{z.name} ({z.code})</option>
              ))}
            </select>
            <p className="mt-1.5 text-[12.5px] text-[#5B6570]">View only. Your own rank &amp; cutoff use your RRB zone, selected below.</p>
          </div>
          <div>
            <label htmlFor="tp-cat" className={LABEL}>Category</label>
            <select id="tp-cat" className={SELECT} value={category} onChange={(e) => setCategory(e.target.value)}>
              <option value="ALL">All Categories</option>
              {CUTOFF_CATEGORIES.map((c) => (
                <option key={c} value={c}>{c === 'UR' ? 'General (UR)' : c}</option>
              ))}
            </select>
          </div>
        </div>

        {error && <p className="mt-3 text-[13.5px] font-semibold text-[#B42318]">{error}</p>}

        <div className="mt-5 grid grid-cols-1 lg:grid-cols-3 gap-5">
          <TopList title="Top 10 — All India (comparison only)" rows={data?.top10_all_india} />
          <TopList title={viewZoneCode === 'ALL' ? 'Top 10 — Zone (pick a zone in Zone view)' : `Top 10 — ${viewZone.name}`} rows={data?.top10_zone} />
          <TopList title={category === 'ALL' ? 'Top 10 — Category (select above)' : `Top 10 — ${category}`} rows={data?.top10_category} />
        </div>

        <h3 className="mt-6 flex items-center gap-2 text-[17px] font-extrabold text-[#102A43]">
          <BarChart3 className="w-5 h-5 text-[#C24E0A]" aria-hidden="true" /> Marks range distribution
        </h3>
        <div className="mt-3 flex flex-wrap gap-2" role="tablist" aria-label="Distribution slice">
          {[['all_india', 'All India (reference)'], ['zone', viewZoneCode === 'ALL' ? 'Zone view' : `Zone (${viewZoneCode})`], ['category', 'Category'], ['selected', 'Zone + Category']].map(([key, label]) => (
            <button key={key} type="button" role="tab" aria-selected={distTab === key} onClick={() => setDistTab(key)}
              className={`px-3.5 py-2 rounded-full text-[13px] font-bold border ${distTab === key ? 'bg-[#102A43] text-white border-[#102A43]' : 'bg-[#FFFFFF] text-[#33506E] border-[#C3CCD4]'}`}>
              {label}
            </button>
          ))}
        </div>
        <div className="mt-4 overflow-x-auto">
          <div className="min-w-[320px]">
            <DistributionChart buckets={distBuckets} marks={marks} maxMarks={data?.max_marks || preset.maxMarks} />
          </div>
        </div>

        <div className="mt-6">
          <PdfLanguageSelector value={pdfLanguage} onChange={setPdfLanguage} />
        </div>
        <div className="mt-4 flex flex-wrap gap-2.5">
          <button type="button" disabled={!pdfData} onClick={downloadPdf}
            className="inline-flex items-center gap-2 rounded-xl bg-[#C24E0A] px-4 py-2.5 text-[14px] font-extrabold text-white hover:bg-[#B34A08] disabled:opacity-50">
            <Download className="w-4 h-4" aria-hidden="true" /> Download PDF
          </button>
          <button type="button" disabled={!data} onClick={downloadCsv}
            className="inline-flex items-center gap-2 rounded-xl border border-[#C3CCD4] px-4 py-2.5 text-[14px] font-extrabold text-[#102A43] disabled:opacity-50">
            <FileSpreadsheet className="w-4 h-4" aria-hidden="true" /> Download CSV
          </button>
          <a href={`https://wa.me/?text=${encodeURIComponent(`${shareText} ${shareUrl}`)}`} target="_blank" rel="noreferrer"
            className="inline-flex items-center gap-2 rounded-xl bg-[#128C4B] px-4 py-2.5 text-[14px] font-extrabold text-white">
            <Share2 className="w-4 h-4" aria-hidden="true" /> WhatsApp
          </a>
          <a href={`https://t.me/share/url?url=${encodeURIComponent(shareUrl)}&text=${encodeURIComponent(shareText)}`} target="_blank" rel="noreferrer"
            className="inline-flex items-center gap-2 rounded-xl bg-[#1D6FB8] px-4 py-2.5 text-[14px] font-extrabold text-white">
            <Share2 className="w-4 h-4" aria-hidden="true" /> Telegram
          </a>
          <button type="button" onClick={copyShare}
            className="inline-flex items-center gap-2 rounded-xl border border-[#C3CCD4] px-4 py-2.5 text-[14px] font-extrabold text-[#102A43]">
            {copied ? <Check className="w-4 h-4" aria-hidden="true" /> : <Share2 className="w-4 h-4" aria-hidden="true" />}
            {copied ? 'Copied' : 'Copy link'}
          </button>
        </div>
        <p className="mt-2 text-[12.5px] text-[#5B6570]">PDF and CSV include distribution, toppers and breakdowns — useful for teachers, bloggers and cutoff analysis.</p>
        <a href={`/shift-wise-marks-analysis?exam=${examPreset}`}
          onClick={(e) => { if (onNavigateTab) { e.preventDefault(); onNavigateTab('shift-wise-marks-analysis', { search: `?exam=${examPreset}` }); } }}
          className="mt-3 inline-flex items-center gap-2 rounded-xl bg-[#102A43] px-4 py-2.5 text-[14px] font-extrabold text-white">
          <Download className="w-4 h-4" aria-hidden="true" /> Shift-wise Report PDF — All Shifts
        </a>
      </section>

      {/* Category-wise expected cutoff — public, no link needed */}
      <div className="mt-5">
        <CategoryCutoffTable
          examPreset={examPreset}
          examTitle={preset.label}
          zoneCode={myZone}
          category={category !== 'ALL' ? category : ''}
          score={marksNum}
          maxMarks={preset.maxMarks}
        />
      </div>

      {/* Primary flow: paste answer-key link (same 1-action checker) */}
      <section className="mt-5" aria-label="Paste your answer key link">
        <Suspense fallback={<div className={`${CARD} p-6 text-[14px] font-semibold text-[#5B6570]`}>Loading answer key checker…</div>}>
          <AnswerKeyCheckerPanel
            embeddedInPredictor
            onResultChange={handleCheckerResult}
            onNavigateRoute={(route) => {
              const [tab, search] = String(route || '').split('?');
              onNavigateTab?.(tab, search ? { search: `?${search}` } : {});
            }}
            user={user}
            profile={profile}
            hasPassPro={hasPassPro}
            onOpenAuth={onOpenAuth}
            onOpenPassPro={onOpenPassPro}
          />
        </Suspense>
      </section>

      {/* Secondary: manual marks entry */}
      <section className={`${CARD} mt-5 p-6 sm:p-8`}>
        <h2 className="text-[20px] font-extrabold text-[#102A43]">
          {fromAnswerKey ? 'Your cutoff prediction' : 'No link? Enter marks manually'}
        </h2>
        <p className="mt-1.5 text-[14px] text-[#5B6570]">
          {fromAnswerKey
            ? 'Your score is filled in from your answer key. Confirm your own RRB zone below — your cutoff is decided zone-wise.'
            : 'Type your marks and select your own RRB zone — the same prediction, without the link. All India above is only a toppers view, never your zone.'}
        </p>

        <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 gap-4 max-w-2xl">
          <div>
            <label htmlFor="cp-my-zone" className={LABEL}>Your RRB Zone *</label>
            <select id="cp-my-zone" className={SELECT} value={myZone} onChange={(e) => chooseMyZone(e.target.value)} required>
              <option value="" disabled>Select your RRB zone</option>
              {SPECIFIC_ZONES.map((z) => (
                <option key={z.code} value={z.code}>{z.name} ({z.code})</option>
              ))}
            </select>
            <p className="mt-1.5 text-[12.5px] text-[#5B6570]">Cutoff and merit are zone-wise, so one specific zone is required. Remembered on this device.</p>
          </div>
          <div>
            <label htmlFor="cp-marks" className={LABEL}>Your Marks (of {preset.maxMarks})</label>
            <input
              id="cp-marks"
              type="number"
              inputMode="decimal"
              min={-preset.maxMarks}
              max={preset.maxMarks}
              step="0.01"
              placeholder="e.g. 62.5"
              className={SELECT}
              value={marks}
              onChange={(e) => setMarks(e.target.value)}
            />
            <p className="mt-1.5 text-[12.5px] text-[#5B6570]">Exam and category are selected in the Toppers section above.</p>
          </div>
        </div>
        <p className="mt-3 text-[13px] text-[#5B6570]">
          Do not know your exact marks?{' '}
          <a href="/tools/rrb-answer-key-calculator" onClick={nav('tools/rrb-answer-key-calculator')} className="font-bold text-[#1D6FB8] hover:underline">
            Check your answer key first
          </a>{' '}
          — your score is added to this data automatically.
        </p>
      </section>

      {/* Verdict */}
      <section ref={verdictRef} className={`${CARD} mt-5 p-6 sm:p-8 scroll-mt-24`} aria-live="polite">
        {!myZone ? (
          <div>
            <h2 className="flex items-center gap-2 text-[20px] font-extrabold text-[#102A43]">
              <MapPin className="w-5 h-5 text-[#C24E0A]" aria-hidden="true" />
              Select your RRB zone to see zone rank &amp; cutoff
            </h2>
            <p className="mt-1.5 text-[14px] leading-relaxed text-[#5B6570]">
              RRB cutoff and merit are decided zone-wise, so your prediction needs your own zone.
              Cutoff is decided zone-wise in RRB recruitment; All India rank above is for comparison only and is not your zone cutoff.
              Tap your zone{marksNum !== null ? ' and your verdict appears here' : ''}:
            </p>
            <div className="mt-4 flex flex-wrap gap-2">
              {SPECIFIC_ZONES.map((z) => (
                <button key={z.code} type="button" onClick={() => chooseMyZone(z.code)}
                  className="rounded-full border border-[#C3CCD4] bg-[#FFFFFF] px-3.5 py-2 text-[13px] font-bold text-[#102A43] hover:border-[#C24E0A] hover:text-[#B34A08]">
                  {z.name} <span className="font-semibold text-[#5B6570]">({z.code})</span>
                </button>
              ))}
            </div>
          </div>
        ) : (
        <>
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <p className="text-[12px] font-extrabold tracking-[0.1em] uppercase text-[#5B6570]">
              Estimated cutoff range · Your zone: {myZoneObj.name} ({myZoneObj.code}) · {category === 'ALL' ? 'All categories' : category}
            </p>
            <p className="mt-1 text-[34px] sm:text-[42px] font-extrabold text-[#102A43] leading-none tabular-nums">
              {range.low} – {range.high}
              <span className="text-[16px] font-bold text-[#5B6570]"> / {range.maxMarks} marks</span>
            </p>
          </div>
          {position && (
            <span className={`px-3.5 py-2 rounded-full text-[13px] font-extrabold ${
              position.key === 'above' ? 'bg-[#E7F8EE] text-[#14532D]'
                : position.key === 'borderline' ? 'bg-[#FFF7E0] text-[#8A5A00]'
                : 'bg-[#FDECEC] text-[#B42318]'
            }`}>
              {position.label}
            </span>
          )}
        </div>

        <div className="mt-4 flex items-start gap-2 rounded-xl bg-[#F5F8FC] border border-[#E3EAF2] p-3.5 text-[13.5px] leading-relaxed text-[#3D4A57]">
          <Info className="w-4 h-4 mt-0.5 shrink-0 text-[#33506E]" aria-hidden="true" />
          <p>
            {range.confidence === 'early' ? (
              <><strong>Early estimate</strong> — based on {range.sampleSize} student score(s) in this slice
              ({totalStudents} for this exam overall), blended with the historical benchmark of {range.benchmark} marks.
              The range is kept wide until more students submit. </>
            ) : range.confidence === 'moderate' ? (
              <>Based on {range.sampleSize} student scores in this slice ({totalStudents} for this exam),
              blended {range.dataWeightPct}% towards real submitted data over the historical benchmark ({range.benchmark}). </>
            ) : (
              <>Based on {range.sampleSize} student scores in this slice ({totalStudents} for this exam).
              Real submitted data now drives this estimate. </>
            )}
            Estimate based on RailwayPrep student data, not the official RRB cutoff.
          </p>
        </div>
        </>
        )}

        {loading && (
          <p className="mt-3 inline-flex items-center gap-2 text-[13.5px] font-semibold text-[#5B6570]">
            <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" /> Loading live student data…
          </p>
        )}
        {error && <p className="mt-3 text-[13.5px] font-semibold text-[#B42318]">{error}</p>}

        {data?.slices && (
          <div className="mt-5 grid grid-cols-2 lg:grid-cols-4 gap-3">
            {[
              ['All India (view)', data.slices.all_india],
              ...(myZone && personalSource?.slices ? [[`Your zone — ${myZoneObj.name}`, personalSource.slices.zone]] : []),
              ['Your category', data.slices.category],
              ...(myZone && personalSource?.slices ? [['Your zone + category', personalSource.slices.zone_category]] : []),
            ].map(([label, s]) => (
              <div key={label} className="rounded-xl border border-[#E3EAF2] bg-[#F5F8FC] p-3.5">
                <p className="text-[11.5px] font-extrabold tracking-wide uppercase text-[#5B6570]">{label}</p>
                <p className="mt-1 text-[20px] font-extrabold text-[#102A43] tabular-nums">
                  {s?.n ?? 0} <span className="text-[12px] font-bold text-[#5B6570]">students</span>
                </p>
                <p className="text-[12.5px] text-[#3D4A57] tabular-nums">
                  Avg {s?.avg ?? '—'} · Median {s?.median ?? '—'}
                  {marksNum !== null && s?.user_percentile != null && (
                    <> · You are above {Number(s.user_percentile).toFixed(0)}%</>
                  )}
                </p>
              </div>
            ))}
          </div>
        )}

        <button
          type="button"
          disabled={!pdfData}
          onClick={downloadPdf}
          className="mt-5 inline-flex items-center gap-2 rounded-xl bg-[#C24E0A] px-5 py-3 text-[15px] font-extrabold text-white hover:bg-[#B34A08] disabled:opacity-50"
        >
          <Download className="w-4.5 h-4.5" aria-hidden="true" />
          Download Marks Analysis PDF
        </button>
        <p className="mt-2 text-[12.5px] text-[#5B6570]">
          Distribution, top 10 and category breakdown — useful for teachers, bloggers and cutoff analysis.
        </p>
      </section>

      {/* Category + zone breakdown */}
      <div className="mt-5 grid grid-cols-1 lg:grid-cols-2 gap-5">
        <section className={`${CARD} p-5 sm:p-6 overflow-x-auto`}>
          <h2 className="flex items-center gap-2 text-[17px] font-extrabold text-[#102A43]">
            <Users className="w-5 h-5 text-[#C24E0A]" aria-hidden="true" /> Category breakdown
          </h2>
          <table className="mt-3 w-full text-[14px] min-w-[340px]">
            <thead>
              <tr className="border-b border-[#DFE3E8] text-left text-[#5B6570]">
                <th className="py-2 pr-2 font-bold">Category</th>
                <th className="py-2 px-2 font-bold text-right">Students</th>
                <th className="py-2 px-2 font-bold text-right">Average</th>
                <th className="py-2 pl-2 font-bold text-right">Top</th>
              </tr>
            </thead>
            <tbody>
              {(data?.category_breakdown || []).map((c) => (
                <tr key={c.category} className="border-b border-[#EEF1F4] last:border-0">
                  <td className="py-2 pr-2 font-semibold text-[#102A43]">{c.label || c.category}</td>
                  <td className="py-2 px-2 text-right tabular-nums">{c.n}</td>
                  <td className="py-2 px-2 text-right tabular-nums">{c.avg ?? '—'}</td>
                  <td className="py-2 pl-2 text-right tabular-nums">{c.top ?? '—'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>

        <section className={`${CARD} p-5 sm:p-6 overflow-x-auto`}>
          <h2 className="flex items-center gap-2 text-[17px] font-extrabold text-[#102A43]">
            <MapPin className="w-5 h-5 text-[#C24E0A]" aria-hidden="true" /> Zone breakdown
          </h2>
          {(data?.zone_breakdown || []).length ? (
            <table className="mt-3 w-full text-[14px] min-w-[300px]">
              <thead>
                <tr className="border-b border-[#DFE3E8] text-left text-[#5B6570]">
                  <th className="py-2 pr-2 font-bold">Zone</th>
                  <th className="py-2 px-2 font-bold text-right">Students</th>
                  <th className="py-2 px-2 font-bold text-right">Average</th>
                  <th className="py-2 pl-2 font-bold text-right">Top</th>
                </tr>
              </thead>
              <tbody>
                {data.zone_breakdown.map((z) => (
                  <tr key={z.zone_code} className="border-b border-[#EEF1F4] last:border-0">
                    <td className="py-2 pr-2 font-semibold text-[#102A43]">
                      {RRB_ZONES.find((r) => r.code === z.zone_code)?.name || z.zone_code}
                    </td>
                    <td className="py-2 px-2 text-right tabular-nums">{z.n}</td>
                    <td className="py-2 px-2 text-right tabular-nums">{z.avg ?? '—'}</td>
                    <td className="py-2 pl-2 text-right tabular-nums">{z.top ?? '—'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          ) : (
            <p className="mt-3 text-[14px] text-[#5B6570]">No zone data submitted for this exam yet.</p>
          )}
        </section>
      </div>

      <section className={`${CARD} mt-5 p-5 sm:p-6`}>
        <h2 className="text-[17px] font-extrabold text-[#102A43]">How this estimate works</h2>
        <ul className="mt-2.5 space-y-2 text-[14.5px] leading-relaxed text-[#3D4A57] list-disc pl-5">
          <li>Scores come from students who checked their response sheet in the Answer Key Checker. Only aggregates are shown — no names or emails.</li>
          <li>The range blends the top-score percentiles of submitted data with the historical safe-score benchmark for your exam, zone and category. More submissions = more weight to real data.</li>
          <li>Normalisation, vacancy count and the official merit list can move the real cutoff outside this range. Always confirm from your zone RRB result notice.</li>
        </ul>
        <div className="mt-4 flex flex-wrap gap-3">
          <a href="/tools/rrb-answer-key-calculator" onClick={nav('tools/rrb-answer-key-calculator')}
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#102A43] px-4 py-2.5 text-[14px] font-extrabold text-white">
            Check my answer key <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </a>
          <a href="/mock-tests" onClick={nav('mock-tests')}
            className="inline-flex items-center gap-1.5 rounded-xl border border-[#C3CCD4] px-4 py-2.5 text-[14px] font-extrabold text-[#102A43]">
            Practise mock tests
          </a>
        </div>
      </section>
    </div>
  );
}
