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
import DailyCrossPromoStrip from './DailyCrossPromoStrip';

const AnswerKeyCheckerPanel = lazyWithRetry(() => import('./AnswerKeyCheckerPanel'), lazy);

/**
 * Cutoff Predictor & Crowd Marks Workbench (Option 2 Flagship Paper Light + Cool Midnight Dark).
 * Combines Left Control/Zone Verdict + Right Histogram & Toppers with embedded Answer Key Checker,
 * Category Cutoff Matrix, and PDF/CSV exports with honest sample-size disclosures.
 */

const CARD = 'rounded-2xl border border-[#DFE3E8] dark:border-[#252B3B] bg-white dark:bg-[#141822] shadow-xs';
const LABEL = 'block text-[11px] font-black tracking-wider uppercase text-[#64748B] dark:text-[#94A3B8] mb-1.5';
const SELECT = 'w-full rounded-xl border border-[#DFE3E8] dark:border-[#2A3347] bg-[#FAF9F6] dark:bg-[#0B0E14] px-3 py-2.5 text-[14px] font-bold text-[#111827] dark:text-[#F8FAFC] outline-none focus:border-[#EA580C]';

const SPECIFIC_ZONES = RRB_ZONES.filter((z) => z.code !== 'ALL');
const isSpecificZone = (code) => SPECIFIC_ZONES.some((z) => z.code === code);
const ZONE_STORAGE_KEY = 'railwayprep_ak_zone';

function storedMyZone() {
  try {
    const z = localStorage.getItem(ZONE_STORAGE_KEY);
    return isSpecificZone(z) ? z : '';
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
  if (!buckets?.length) return <p className="text-[13.5px] text-[#64748B] dark:text-[#94A3B8]">No submitted scores in this slice yet.</p>;
  return (
    <div className="space-y-2" role="img" aria-label="Marks distribution chart">
      {buckets.map((b, i) => (
        <div key={b.label} className="flex items-center gap-2.5 text-[12.5px]">
          <span className={`w-14 shrink-0 text-right font-extrabold tabular-nums ${i === userBucket ? 'text-[#EA580C]' : 'text-[#64748B] dark:text-[#94A3B8]'}`}>{b.label}</span>
          <div className="flex-1 h-5 rounded-lg bg-[#FAF9F6] dark:bg-[#0B0E14] border border-[#DFE3E8] dark:border-[#252B3B] overflow-hidden">
            <div
              className={`h-full rounded-lg transition-all ${i === userBucket ? 'bg-[#EA580C]' : 'bg-[#334155] dark:bg-[#475569]'}`}
              style={{ width: `${Math.max(b.count > 0 ? 3 : 0, (Number(b.count || 0) / maxCount) * 100)}%` }}
            />
          </div>
          <span className="w-20 shrink-0 text-right font-extrabold text-[#111827] dark:text-[#F8FAFC] tabular-nums">
            {b.count} <span className="font-semibold text-[#64748B] dark:text-[#94A3B8]">({Number(b.share_pct || 0).toFixed(0)}%)</span>
          </span>
        </div>
      ))}
      {userBucket >= 0 && <p className="pt-1 text-[12px] font-extrabold text-[#EA580C]">Saffron bar = your marks bucket</p>}
    </div>
  );
}

function TopList({ title, rows }) {
  return (
    <section className={`${CARD} p-4 sm:p-5`}>
      <h3 className="flex items-center gap-2 text-[15px] font-black text-[#111827] dark:text-[#F8FAFC]">
        <Trophy className="w-4 h-4 text-[#EA580C]" aria-hidden="true" /> {title}
      </h3>
      {rows?.length ? (
        <ol className="mt-3 divide-y divide-[#DFE3E8] dark:divide-[#252B3B]">
          {rows.map((t) => (
            <li key={t.rank} className="flex items-center gap-2.5 py-2 text-[13px]">
              <span className="w-7 shrink-0 font-black text-[#EA580C] tabular-nums">#{t.rank}</span>
              <span className="flex-1 font-bold text-[#111827] dark:text-[#F8FAFC] truncate">{t.display_name || `Student #${t.rank}`}</span>
              <span className="text-[#64748B] dark:text-[#94A3B8] text-[11.5px] font-semibold">{t.category} · {t.zone_code}</span>
              <span className="font-black text-[#16A34A] dark:text-[#4ADE80] tabular-nums">{Number(t.raw_score).toFixed(2)}</span>
            </li>
          ))}
        </ol>
      ) : (
        <p className="mt-3 text-[13px] text-[#64748B] dark:text-[#94A3B8]">No submitted scores yet — check your answer key to be first.</p>
      )}
    </section>
  );
}

export default function CutoffPredictorView({ onNavigateTab, user = null, profile = null, hasPassPro = false, onOpenAuth = null, onOpenPassPro = null }) {
  const [init] = useState(initialParams);
  const [examPreset, setExamPreset] = useState(init.exam);
  const [viewZoneCode, setViewZoneCode] = useState(init.zone);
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
    setViewZoneCode(code);
    try { localStorage.setItem(ZONE_STORAGE_KEY, code); } catch { /* storage unavailable */ }
  };

  const handleCheckerResult = ({ examPreset: presetId, marks: score, zoneCode: z, category: c }) => {
    if (presetId && RANK_EXAM_PRESETS.some((p) => p.id === presetId)) setExamPreset(presetId);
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
  const marksRaw = marks === '' ? null : Number(marks);
  const marksError = marksRaw !== null && (!Number.isFinite(marksRaw) || marksRaw > preset.maxMarks || marksRaw < -preset.maxMarks)
    ? `Marks cannot be more than ${preset.maxMarks} for this exam. Please check the number you entered.`
    : '';
  const marksNum = marksError ? null : marksRaw;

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
  const pdfData = myZone ? personalSource : data;
  const downloadPdf = () => exportMarksAnalysisPdf({ examLabel: preset.label, zoneLabel: myZone ? myZoneLabel : zoneLabel, categoryLabel, marks: marksNum, range, data: pdfData, language: pdfLanguage });
  const downloadCsv = () => exportToppersCsv({ examLabel: preset.label, examPreset, zoneLabel, categoryLabel, data });

  return (
    <div className="min-h-screen bg-[#FAF9F6] dark:bg-[#0B0E14] text-[#111827] dark:text-[#F8FAFC] transition-colors">
      <div className="w-full max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-9 space-y-5">
        {/* Charcoal Masthead */}
        <section className="rp-keep-dark rounded-3xl border border-[#2A303E] bg-gradient-to-br from-[#181B22] via-[#1E232F] to-[#252936] p-6 sm:p-8 text-white shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[#EA580C] px-3 py-1 text-[11px] font-black uppercase tracking-wider text-white">
                <Target className="w-3.5 h-3.5" aria-hidden="true" />
                Cutoff Predictor Studio
              </span>
              <span className="px-2.5 py-1 rounded-full bg-white/10 border border-white/15 text-[#4ADE80] text-[11px] font-bold">
                Free · Crowd + Historical Model
              </span>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <PdfLanguageSelector value={pdfLanguage} onChange={setPdfLanguage} compact variant="dark" />
              <button type="button" disabled={!data} title={!data ? 'Available once student data loads' : 'Download toppers CSV'} onClick={downloadCsv}
                className="rounded-xl bg-white/10 hover:bg-white/20 border border-white/15 px-3 py-2 text-xs font-extrabold text-white inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-50">
                <FileSpreadsheet className="w-3.5 h-3.5 text-[#4ADE80]" /> CSV
              </button>
              <button type="button" disabled={!pdfData} title={!pdfData ? 'Available once student data loads' : 'Download analysis PDF'} onClick={downloadPdf}
                className="rounded-xl bg-[#EA580C] hover:bg-[#C24E0A] px-3.5 py-2 text-xs font-extrabold text-white inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-50">
                <Download className="w-3.5 h-3.5" /> PDF
              </button>
            </div>
          </div>

          <h1 className="mt-4 font-display text-[26px] sm:text-[36px] font-black tracking-tight text-white leading-[1.14]">
            Paste your answer-key link, see your RRB zone cutoff chance
          </h1>
          <p className="mt-2.5 text-[14.5px] sm:text-[15px] leading-relaxed text-slate-300 max-w-3xl">
            Paste your official Digialm response sheet URL or enter your marks manually to check zone-wise cutoff range from real student submissions — with sample size shown honestly (<strong className="text-white">not the official RRB cutoff</strong>).
          </p>

          <div className="mt-4 flex flex-wrap gap-2.5">
            <a href="#toppers" className="inline-flex items-center gap-1.5 rounded-xl bg-white/10 hover:bg-white/20 border border-white/15 px-4 py-2 text-[13px] font-extrabold text-white">
              <Trophy className="w-4 h-4 text-[#FBBF24]" aria-hidden="true" /> Toppers &amp; Distribution
            </a>
            <a href={`/shift-wise-marks-analysis?exam=${examPreset}`}
              onClick={(e) => { if (onNavigateTab) { e.preventDefault(); onNavigateTab('shift-wise-marks-analysis', { search: `?exam=${examPreset}` }); } }}
              className="inline-flex items-center gap-1.5 rounded-xl bg-white/10 hover:bg-white/20 border border-white/15 px-4 py-2 text-[13px] font-extrabold text-white">
              <BarChart3 className="w-4 h-4 text-[#38BDF8]" aria-hidden="true" /> Shift Normalization Analysis
            </a>
          </div>
        </section>

        {/* Option 2 38/62 Workbench: Controls + Marks Histogram */}
        <section id="toppers" className="grid grid-cols-1 lg:grid-cols-[0.85fr_1.15fr] gap-5 items-start scroll-mt-24">
          {/* Left Controls */}
          <div className={`${CARD} p-5 space-y-4`}>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="font-display text-lg font-black text-[#111827] dark:text-[#F8FAFC]">Parameter Control</h2>
              <div className="flex items-center gap-1.5">
                {fromAnswerKey && (
                  <span className="rounded-full bg-orange-50 dark:bg-orange-950/50 border border-orange-200 dark:border-orange-800/60 px-2 py-0.5 text-[10px] font-black text-[#EA580C]">
                    Answer Key Synced
                  </span>
                )}
                <span className="rounded-full bg-[#DCFCE7] dark:bg-emerald-950/60 border border-[#86EFAC] dark:border-emerald-700/60 px-2.5 py-0.5 text-[10.5px] font-black text-[#15803D] dark:text-[#4ADE80]">
                  {loading ? 'Loading…' : `${totalStudents} scores`}
                </span>
              </div>
            </div>

            <div>
              <label htmlFor="tp-exam" className={LABEL}>Exam</label>
              <select id="tp-exam" className={SELECT} value={examPreset} onChange={(e) => setExamPreset(e.target.value)}>
                {RANK_EXAM_PRESETS.map((p) => (<option key={p.id} value={p.id}>{p.label}</option>))}
              </select>
            </div>

            <div>
              <label htmlFor="tp-zone" className={LABEL}>Toppers &amp; Distribution View Zone</label>
              <select id="tp-zone" className={SELECT} value={viewZoneCode} onChange={(e) => setViewZoneCode(e.target.value)}>
                <option value="ALL">All Zones — All India view</option>
                {SPECIFIC_ZONES.map((z) => (
                  <option key={z.code} value={z.code}>{z.name} ({z.code})</option>
                ))}
              </select>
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

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 border-t border-[#DFE3E8] dark:border-[#252B3B]">
              <div>
                <label htmlFor="cp-my-zone" className={LABEL}>Your RRB Zone *</label>
                <select id="cp-my-zone" className={SELECT} value={myZone} onChange={(e) => chooseMyZone(e.target.value)} required>
                  <option value="" disabled>Select zone</option>
                  {SPECIFIC_ZONES.map((z) => (
                    <option key={z.code} value={z.code}>{z.name} ({z.code})</option>
                  ))}
                </select>
              </div>
              <div>
                <label htmlFor="cp-marks" className={LABEL}>Your Marks (/{preset.maxMarks})</label>
                <input
                  id="cp-marks"
                  type="number"
                  inputMode="decimal"
                  min={-preset.maxMarks}
                  max={preset.maxMarks}
                  step="0.01"
                  placeholder="e.g. 64.5"
                  className={SELECT}
                  value={marks}
                  aria-invalid={Boolean(marksError)}
                  aria-describedby={marksError ? 'cp-marks-error' : undefined}
                  onChange={(e) => setMarks(e.target.value)}
                />
                {marksError && (
                  <p id="cp-marks-error" role="alert" className="mt-1.5 text-[12px] font-bold text-[#B91C1C] dark:text-[#FCA5A5]">{marksError}</p>
                )}
              </div>
            </div>

            {error && <p className="text-[13px] font-bold text-[#B91C1C] dark:text-[#FCA5A5]">{error}</p>}

            {/* Zone Verdict Preview inside Left Workbench */}
            <div ref={verdictRef} className="rounded-xl border border-[#DFE3E8] dark:border-[#252B3B] bg-[#FAF9F6] dark:bg-[#0B0E14] p-4 space-y-2 scroll-mt-24" aria-live="polite">
              {!myZone ? (
                <>
                  <p className="text-[12.5px] font-extrabold text-[#111827] dark:text-[#F8FAFC] flex items-center gap-1.5">
                    <MapPin className="w-4 h-4 text-[#EA580C]" /> Pick your RRB zone for verdict
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {SPECIFIC_ZONES.slice(0, 8).map((z) => (
                      <button key={z.code} type="button" onClick={() => chooseMyZone(z.code)}
                        className="rounded-full border border-[#DFE3E8] dark:border-[#252B3B] bg-white dark:bg-[#141822] px-2.5 py-1 text-[11px] font-bold text-[#111827] dark:text-[#E2E8F0] hover:border-[#EA580C] cursor-pointer">
                        {z.name}
                      </button>
                    ))}
                  </div>
                </>
              ) : (
                <>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-[10.5px] font-black uppercase tracking-wider text-[#64748B] dark:text-[#94A3B8]">
                      Safe Range · {myZoneObj.name} ({categoryLabel})
                    </span>
                    {position && (
                      <span className={`px-2.5 py-0.5 rounded-full text-[11px] font-black ${
                        position.key === 'above'
                          ? 'bg-[#DCFCE7] dark:bg-emerald-950/60 text-[#15803D] dark:text-[#4ADE80]'
                          : position.key === 'borderline'
                          ? 'bg-amber-50 dark:bg-amber-950/50 text-[#B45309] dark:text-[#FBBF24]'
                          : 'bg-red-50 dark:bg-red-950/50 text-[#B91C1C] dark:text-[#FCA5A5]'
                      }`}>
                        {position.label}
                      </span>
                    )}
                  </div>
                  <div className="text-[28px] font-black text-[#111827] dark:text-[#F8FAFC] leading-none tabular-nums">
                    {range.low} – {range.high} <span className="text-[13px] font-bold text-[#64748B] dark:text-[#94A3B8]">/ {range.maxMarks}</span>
                  </div>
                  <p className="text-[11.5px] text-[#475569] dark:text-[#94A3B8] leading-relaxed">
                    {range.confidence === 'early'
                      ? `Early estimate only — ${range.sampleSize} student score${range.sampleSize === 1 ? '' : 's'} in this slice so far, so this range is based mainly on the historical benchmark (${range.benchmark}) and will become more accurate as more students check their scores.`
                      : `Estimate based on ${range.sampleSize} student scores (${totalStudents} total); it will sharpen as more scores come in.`} Not an official RRB cutoff.
                  </p>
                </>
              )}
            </div>
          </div>

          {/* Right Histogram & Toppers Showcase */}
          <div className="space-y-5">
            <section className={`${CARD} p-5 space-y-4`} aria-label="Marks distribution">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="flex items-center gap-2 font-display text-[17px] font-black text-[#111827] dark:text-[#F8FAFC]">
                  <BarChart3 className="w-5 h-5 text-[#EA580C]" aria-hidden="true" /> Marks Range Histogram
                </h2>
                <div className="flex flex-wrap gap-1.5" role="tablist" aria-label="Distribution slice">
                  {[['all_india', 'All India'], ['zone', viewZoneCode === 'ALL' ? 'Zone' : viewZoneCode], ['category', 'Category'], ['selected', 'Zone + Cat']].map(([key, label]) => (
                    <button key={key} type="button" role="tab" aria-selected={distTab === key} onClick={() => setDistTab(key)}
                      className={`px-3 py-1 rounded-full text-[11.5px] font-extrabold cursor-pointer transition-colors ${
                        distTab === key
                          ? 'bg-[#181B22] dark:bg-[#EA580C] text-white'
                          : 'bg-[#FAF9F6] dark:bg-[#0B0E14] border border-[#DFE3E8] dark:border-[#252B3B] text-[#475569] dark:text-[#CBD5E1]'
                      }`}>
                      {label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="overflow-x-auto">
                <div className="min-w-[300px]">
                  <DistributionChart buckets={distBuckets} marks={marksNum ?? ''} maxMarks={data?.max_marks || preset.maxMarks} />
                </div>
              </div>

              {data?.slices && (
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 pt-3 border-t border-[#DFE3E8] dark:border-[#252B3B] tabular-nums">
                  {[
                    ['All India', data.slices.all_india],
                    ...(myZone && personalSource?.slices ? [[myZoneObj.name, personalSource.slices.zone]] : []),
                    ['Category', data.slices.category],
                    ...(myZone && personalSource?.slices ? [['Zone + Cat', personalSource.slices.zone_category]] : []),
                  ].map(([label, s]) => (
                    <div key={label} className="rounded-xl border border-[#DFE3E8] dark:border-[#252B3B] bg-[#FAF9F6] dark:bg-[#0B0E14] p-2.5">
                      <p className="text-[10px] font-black uppercase text-[#64748B] dark:text-[#94A3B8] truncate">{label}</p>
                      <p className="text-[16px] font-black text-[#111827] dark:text-[#F8FAFC] mt-0.5">{s?.n ?? 0} <span className="text-[10.5px] font-bold text-[#64748B]">n</span></p>
                      <p className="text-[11px] text-[#475569] dark:text-[#94A3B8]">Avg {s?.avg ?? '—'}</p>
                    </div>
                  ))}
                </div>
              )}

              {(!data || !pdfData) && (
                <p className="pt-2 text-[12px] font-semibold text-[#64748B] dark:text-[#94A3B8]">PDF / CSV download will be available once the student data above has loaded.</p>
              )}
              <div className="flex flex-wrap gap-2 pt-2">
                <button type="button" disabled={!pdfData} title={!pdfData ? 'Available once student data loads' : 'Download analysis PDF'} onClick={downloadPdf}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-[#EA580C] hover:bg-[#C24E0A] px-4 py-2 text-[13px] font-extrabold text-white disabled:opacity-50 cursor-pointer">
                  <Download className="w-4 h-4" /> Analysis PDF
                </button>
                <button type="button" disabled={!data} title={!data ? 'Available once student data loads' : 'Download toppers CSV'} onClick={downloadCsv}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-[#DFE3E8] dark:border-[#252B3B] bg-[#FAF9F6] dark:bg-[#0B0E14] px-4 py-2 text-[13px] font-extrabold text-[#111827] dark:text-[#F8FAFC] disabled:opacity-50 cursor-pointer">
                  <FileSpreadsheet className="w-4 h-4 text-[#16A34A]" /> CSV
                </button>
                <a href={`https://wa.me/?text=${encodeURIComponent(`${shareText} ${shareUrl}`)}`} target="_blank" rel="noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-xl bg-[#16A34A] px-3.5 py-2 text-[13px] font-extrabold text-white">
                  <Share2 className="w-4 h-4" /> WhatsApp
                </a>
                <a href={`https://t.me/share/url?url=${encodeURIComponent(shareUrl)}&text=${encodeURIComponent(shareText)}`} target="_blank" rel="noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-xl bg-[#1D6FB8] px-3.5 py-2 text-[13px] font-extrabold text-white">
                  <Share2 className="w-4 h-4" /> Telegram
                </a>
                <button type="button" onClick={copyShare}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-[#DFE3E8] dark:border-[#252B3B] bg-[#FAF9F6] dark:bg-[#0B0E14] px-3.5 py-2 text-[13px] font-extrabold text-[#111827] dark:text-[#F8FAFC] cursor-pointer">
                  {copied ? <Check className="w-4 h-4 text-[#16A34A]" /> : <Share2 className="w-4 h-4" />}
                  {copied ? 'Copied' : 'Copy'}
                </button>
              </div>
            </section>
          </div>
        </section>

        {/* Top 10 Lists */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
          <TopList title="Top 10 — All India" rows={data?.top10_all_india} />
          <TopList title={viewZoneCode === 'ALL' ? 'Top 10 — Zone View' : `Top 10 — ${viewZone.name}`} rows={data?.top10_zone} />
          <TopList title={category === 'ALL' ? 'Top 10 — Category' : `Top 10 — ${category}`} rows={data?.top10_category} />
        </div>

        <CategoryCutoffTable
          examPreset={examPreset}
          examTitle={preset.label}
          zoneCode={myZone}
          category={category !== 'ALL' ? category : ''}
          score={marksNum}
          maxMarks={preset.maxMarks}
        />

        {/* Embedded Answer Key Checker */}
        <section aria-label="Paste your answer key link">
          <Suspense fallback={<div className={`${CARD} p-6 text-[14px] font-bold text-[#64748B] dark:text-[#94A3B8]`}>Loading answer key checker…</div>}>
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

        {/* Category + Zone Breakdown */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          <section className={`${CARD} p-5 sm:p-6 overflow-x-auto`}>
            <h2 className="flex items-center gap-2 font-display text-[17px] font-black text-[#111827] dark:text-[#F8FAFC]">
              <Users className="w-5 h-5 text-[#EA580C]" aria-hidden="true" /> Category Breakdown
            </h2>
            <table className="mt-3 w-full text-[13.5px] min-w-[340px]">
              <thead>
                <tr className="border-b border-[#DFE3E8] dark:border-[#252B3B] text-left text-[#64748B] dark:text-[#94A3B8] text-[11px] uppercase">
                  <th className="py-2 pr-2 font-black">Category</th>
                  <th className="py-2 px-2 font-black text-right">Students</th>
                  <th className="py-2 px-2 font-black text-right">Average</th>
                  <th className="py-2 pl-2 font-black text-right">Top</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#DFE3E8] dark:divide-[#252B3B]">
                {(data?.category_breakdown || []).map((c) => (
                  <tr key={c.category}>
                    <td className="py-2.5 pr-2 font-bold text-[#111827] dark:text-[#F8FAFC]">{c.label || c.category}</td>
                    <td className="py-2.5 px-2 text-right tabular-nums">{c.n}</td>
                    <td className="py-2.5 px-2 text-right tabular-nums">{c.avg ?? '—'}</td>
                    <td className="py-2.5 pl-2 text-right tabular-nums">{c.top ?? '—'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </section>

          <section className={`${CARD} p-5 sm:p-6 overflow-x-auto`}>
            <h2 className="flex items-center gap-2 font-display text-[17px] font-black text-[#111827] dark:text-[#F8FAFC]">
              <MapPin className="w-5 h-5 text-[#EA580C]" aria-hidden="true" /> Zone Breakdown
            </h2>
            {(data?.zone_breakdown || []).length ? (
              <table className="mt-3 w-full text-[13.5px] min-w-[300px]">
                <thead>
                  <tr className="border-b border-[#DFE3E8] dark:border-[#252B3B] text-left text-[#64748B] dark:text-[#94A3B8] text-[11px] uppercase">
                    <th className="py-2 pr-2 font-black">Zone</th>
                    <th className="py-2 px-2 font-black text-right">Students</th>
                    <th className="py-2 px-2 font-black text-right">Average</th>
                    <th className="py-2 pl-2 font-black text-right">Top</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#DFE3E8] dark:divide-[#252B3B]">
                  {data.zone_breakdown.map((z) => (
                    <tr key={z.zone_code}>
                      <td className="py-2.5 pr-2 font-bold text-[#111827] dark:text-[#F8FAFC]">
                        {RRB_ZONES.find((r) => r.code === z.zone_code)?.name || z.zone_code}
                      </td>
                      <td className="py-2.5 px-2 text-right tabular-nums">{z.n}</td>
                      <td className="py-2.5 px-2 text-right tabular-nums">{z.avg ?? '—'}</td>
                      <td className="py-2.5 pl-2 text-right tabular-nums">{z.top ?? '—'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            ) : (
              <p className="mt-3 text-[13.5px] text-[#64748B] dark:text-[#94A3B8]">No zone data submitted for this exam yet.</p>
            )}
          </section>
        </div>

        {/* Honesty Methodology */}
        <section className={`${CARD} p-5 sm:p-6`}>
          <h2 className="flex items-center gap-2 font-display text-[17px] font-black text-[#111827] dark:text-[#F8FAFC]">
            <Info className="w-5 h-5 text-[#EA580C]" aria-hidden="true" /> How this estimate works
          </h2>
          <ul className="mt-2.5 space-y-2 text-[13.5px] leading-relaxed text-[#475569] dark:text-[#94A3B8] list-disc pl-5">
            <li>Scores come anonymously from students using the Answer Key Checker (never names or emails).</li>
            <li>Blends submitted top-score percentiles with historical benchmarks — higher submission volume increases live weighting.</li>
            <li>Official RRB normalisation and vacancy counts decide final merit; confirm from your zone RRB notice.</li>
          </ul>
          <div className="mt-4 flex flex-wrap gap-2.5">
            <a href="/tools/rrb-answer-key-calculator" onClick={nav('tools/rrb-answer-key-calculator')}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#EA580C] hover:bg-[#C24E0A] px-4 py-2.5 text-[13px] font-extrabold text-white">
              Check my answer key <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </a>
            <a href="/mock-tests" onClick={nav('mock-tests')}
              className="inline-flex items-center gap-1.5 rounded-xl border border-[#DFE3E8] dark:border-[#252B3B] bg-[#FAF9F6] dark:bg-[#0B0E14] px-4 py-2.5 text-[13px] font-extrabold text-[#111827] dark:text-[#F8FAFC]">
              Practise mock tests
            </a>
          </div>
        </section>

        <DailyCrossPromoStrip onNavigateTab={onNavigateTab} />
      </div>
    </div>
  );
}
