import React, { useState, useRef, useEffect } from 'react';
import {
  FileCheck2,
  Upload,
  Sparkles,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  Share2,
  Play,
  RotateCcw,
  Trophy,
  TrendingUp,
  Users,
  Copy,
  Check,
  Zap,
  ShieldCheck,
} from 'lucide-react';
import { parseRrbAnswerKey, SAMPLE_RRB_RESPONSE_HTML, buildShiftKey } from '../utils/answerKeyParser';
import { CUTOFF_CATEGORIES, RRB_ZONES, SHIFT_DIFFICULTY_LEVELS } from '../utils/cutoffCalculator';
import {
  RANK_EXAM_PRESETS,
  fetchShiftRankAndPrediction,
  buildRankCompareUrl,
  parseRankShareParams,
} from '../utils/shiftRankService';
import { trackEvent } from '../utils/googleServices';

const ZONES_LIST = RRB_ZONES;

export default function AnswerKeyCheckerPanel({ onStartMock }) {
  const [inputTab, setInputTab] = useState('html'); // 'html' | 'manual'
  const [rawInput, setRawInput] = useState('');
  const [fileName, setFileName] = useState('');
  const [markingMode, setMarkingMode] = useState('rrb_standard'); // 'rrb_standard' | 'no_negative'
  const [result, setResult] = useState(null);
  const [parseError, setParseError] = useState('');
  const [isSampleDemo, setIsSampleDemo] = useState(false);

  // Rank & Normalization Profile Controls
  const [examPreset, setExamPreset] = useState('ntpc-grad-2025');
  const [manualShiftLabel, setManualShiftLabel] = useState('16 Mar 2026 Shift 1');
  const [manualScoreInput, setManualScoreInput] = useState('68.67');
  const [category, setCategory] = useState('UR');
  const [zoneCode, setZoneCode] = useState('ALL');
  const [difficultyId, setDifficultyId] = useState('moderate');

  // Crowdsourced Shift Telemetry + Zone Cutoff Prediction State
  const [rankReport, setRankReport] = useState(null);
  const [rankLoading, setRankLoading] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);

  const fileRef = useRef(null);

  // Hydrate shared friend rank comparison links (?exam=...&shift=...&label=...)
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const shared = parseRankShareParams(window.location.search);
    if (!shared) return;
    if (shared.exam) setExamPreset(shared.exam);
    if (shared.label) setManualShiftLabel(shared.label);
    setInputTab('manual');
  }, []);

  const getMarkingValues = (mode) =>
    mode === 'no_negative'
      ? { positivePerCorrect: 1, negativePerWrong: 0 }
      : { positivePerCorrect: 1, negativePerWrong: 1 / 3 };

  const activePresetObj =
    RANK_EXAM_PRESETS.find((p) => p.id === examPreset) || RANK_EXAM_PRESETS[0];

  const computeManualResult = () => {
    const maxMarks = activePresetObj.maxMarks || 100;
    const parsedNum = Number.parseFloat(manualScoreInput);
    if (!Number.isFinite(parsedNum) || parsedNum < 0 || parsedNum > maxMarks) {
      setParseError(`कृपया 0 से ${maxMarks} के बीच मान्य स्कोर दर्ज करें।`);
      return;
    }
    setParseError('');
    setIsSampleDemo(false);
    const label = String(manualShiftLabel || '').trim() || 'Official Shift 1';
    const shiftKey = buildShiftKey(`${activePresetObj.exam} ${label}`);
    setResult({
      format: 'manual_score',
      examTitle: `${activePresetObj.exam} • ${label}`,
      shiftDate: '',
      shiftTime: label,
      shiftKey,
      examPreset: activePresetObj.id,
      totalQuestions: maxMarks,
      attempted: null,
      unattempted: null,
      correct: null,
      wrong: null,
      positiveMarks: Number(parsedNum.toFixed(2)),
      negativePenalty: 0,
      rawScore: Number(parsedNum.toFixed(2)),
      accuracy: Number(((parsedNum / maxMarks) * 100).toFixed(1)),
      sections: [],
      warnings: [],
    });
    trackEvent('answer_key_manual_rank', {
      exam_preset: activePresetObj.id,
      raw_score: Number(parsedNum.toFixed(2)),
    });
  };

  const evaluateInput = (text, mode = markingMode, sourceKind = 'manual') => {
    setParseError('');
    const trimmed = String(text || '').trim();
    if (!trimmed) {
      setResult(null);
      setParseError('कृपया पहले RRB Answer Key की .html फ़ाइल अपलोड करें या टेक्स्ट पेस्ट करें।');
      return;
    }
    const parsed = parseRrbAnswerKey(trimmed, getMarkingValues(mode));
    if (!parsed || parsed.totalQuestions === 0) {
      setResult(null);
      setParseError(
        'इस इनपुट में Digialm Answer Key पैटर्न (Question ID / Chosen Option / rightAns) नहीं मिला। कृपया Chrome से सेव की गई .html फ़ाइल चुनें या "Try Sample Shift" बटन आज़माएँ।'
      );
      return;
    }
    const sampleFlag = sourceKind === 'sample_demo';
    setIsSampleDemo(sampleFlag);
    if (parsed.examPreset) setExamPreset(parsed.examPreset);
    setResult(parsed);
    trackEvent('answer_key_parsed', {
      source_kind: sourceKind,
      format: parsed.format,
      total_questions: parsed.totalQuestions,
      raw_score: parsed.rawScore,
      accuracy: parsed.accuracy,
    });
  };

  // Refresh Rank & Zone Cutoff whenever result OR category/zone/difficulty updates
  useEffect(() => {
    if (!result) {
      setRankReport(null);
      return undefined;
    }
    let alive = true;
    setRankLoading(true);
    fetchShiftRankAndPrediction({
      shiftKey: result.shiftKey || buildShiftKey(result.examTitle),
      examTitle: result.examTitle,
      examPreset: result.examPreset || examPreset,
      category,
      zoneCode,
      rawScore: result.rawScore,
      maxMarks: result.totalQuestions || activePresetObj.maxMarks,
      accuracy: result.accuracy,
      isSampleDemo,
      difficultyId,
    })
      .then((rep) => {
        if (alive) setRankReport(rep);
      })
      .finally(() => {
        if (alive) setRankLoading(false);
      });
    return () => {
      alive = false;
    };
  }, [result, examPreset, category, zoneCode, difficultyId, isSampleDemo, activePresetObj.maxMarks]);

  const handleFileUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 15 * 1024 * 1024) {
      setParseError('फ़ाइल का आकार 15 MB से कम होना चाहिए।');
      return;
    }
    setFileName(file.name);
    const reader = new FileReader();
    reader.onload = () => {
      const content = String(reader.result || '');
      setRawInput(content);
      evaluateInput(content, markingMode, 'file_upload');
    };
    reader.readAsText(file);
  };

  const handleModeChange = (nextMode) => {
    setMarkingMode(nextMode);
    if (inputTab === 'html' && rawInput.trim()) {
      evaluateInput(rawInput, nextMode, isSampleDemo ? 'sample_demo' : 'marking_toggle');
    }
  };

  const handleLoadSample = () => {
    setInputTab('html');
    setFileName('RRB_ALP_Sample_Response_Sheet.html');
    setRawInput(SAMPLE_RRB_RESPONSE_HTML);
    evaluateInput(SAMPLE_RRB_RESPONSE_HTML, markingMode, 'sample_demo');
  };

  const handleReset = () => {
    setRawInput('');
    setFileName('');
    setResult(null);
    setRankReport(null);
    setIsSampleDemo(false);
    setParseError('');
    if (fileRef.current) fileRef.current.value = '';
  };

  const shareUrl = result
    ? buildRankCompareUrl({
        examPreset: result.examPreset || examPreset,
        shiftKey: result.shiftKey,
        examTitle: result.shiftTime || result.examTitle,
      })
    : 'https://railwayprep.com/tools/rrb-answer-key-calculator';

  const handleShareWhatsApp = () => {
    if (!result) return;
    trackEvent('tool_whatsapp_share', {
      tool_name: 'answer-key-rank',
      raw_score: result.rawScore,
    });
    const normScore = rankReport?.normEst?.normalizedScore ?? result.rawScore;
    const rankStr =
      rankReport?.shiftStats?.overall_rank && rankReport?.shiftStats?.total_in_shift > 0
        ? `🏆 Shift Rank: *#${rankReport.shiftStats.overall_rank} / ${rankReport.shiftStats.total_in_shift}* (${rankReport.shiftStats.percentile}%ile)\n`
        : '';
    const verdictStr =
      rankReport?.normCutoffEval?.status === 'safe'
        ? `✅ Safe Zone (${category} Cutoff Exceeded!)`
        : rankReport?.normCutoffEval?.status === 'borderline'
        ? `⚡ Borderline (${category} Target Zone)`
        : `📊 Target Benchmark Check`;

    const text = `🎯 *RRB Shift Rank & Normalized Score (RailwayPrep PRO)*\nExam: ${result.examTitle}\nRaw Score: *${result.rawScore}* / ${result.totalQuestions} (Norm Est: *${normScore}*)\n${rankStr}${verdictStr}\n\n👇 इसी Shift पर अपनी रैंक व पर्सेंटाइल चेक करो (URL या Score डालकर):\n${shareUrl}`;
    window.open(`https://api.whatsapp.com/send?text=${encodeURIComponent(text)}`, '_blank', 'noopener,noreferrer');
  };

  const handleCopyShareLink = async () => {
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 2200);
    } catch {
      // Ignore clipboard failures in restricted webviews
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
      {/* Left: Input & Rank Profile Settings */}
      <div className="lg:col-span-7 bg-slate-900/70 border border-slate-800 rounded-3xl p-6 sm:p-8 shadow-xl space-y-5">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h2 className="text-lg sm:text-xl font-black text-white flex items-center gap-2">
              <FileCheck2 className="w-5 h-5 text-teal-400" />
              <span>RRB Answer Key Score &amp; Live Shift Rank Checker</span>
            </h2>
            <p className="text-xs text-slate-400 mt-1">
              Digialm Answer Key से तुरंत स्कोर, शिफ्ट रैंक, परसेंटाइल, नॉर्मलाइज्ड मार्क्स और 21 RRB ज़ोन का संभावित कट-ऑफ चेक करें।
            </p>
          </div>
          <button
            type="button"
            onClick={handleLoadSample}
            className="px-3 py-1.5 rounded-xl bg-amber-500/15 hover:bg-amber-500/25 border border-amber-500/40 text-amber-300 text-xs font-extrabold flex items-center gap-1.5 cursor-pointer shrink-0"
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>Try Sample Shift</span>
          </button>
        </div>

        {/* Mode Switcher: Digialm .HTML Upload vs Quick Manual Score Rank */}
        <div className="grid grid-cols-2 gap-2 p-1.5 rounded-2xl bg-slate-950 border border-slate-800">
          <button
            type="button"
            onClick={() => {
              setInputTab('html');
              setParseError('');
            }}
            className={`py-2 px-3 rounded-xl text-xs font-black flex items-center justify-center gap-1.5 cursor-pointer transition-all ${
              inputTab === 'html'
                ? 'bg-teal-500 text-slate-950 shadow-md shadow-teal-950/50'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <Upload className="w-3.5 h-3.5" />
            <span>Upload Digialm .HTML</span>
          </button>
          <button
            type="button"
            onClick={() => {
              setInputTab('manual');
              setParseError('');
            }}
            className={`py-2 px-3 rounded-xl text-xs font-black flex items-center justify-center gap-1.5 cursor-pointer transition-all ${
              inputTab === 'manual'
                ? 'bg-cyan-500 text-slate-950 shadow-md shadow-cyan-950/50'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <Zap className="w-3.5 h-3.5" />
            <span>Manual Score Rank Check</span>
          </button>
        </div>

        {inputTab === 'html' ? (
          <>
            <div className="p-3.5 rounded-2xl bg-slate-950/90 border border-slate-800 text-xs text-slate-300 space-y-1">
              <div className="font-bold text-teal-300">📱 फोन से Answer Key कैसे चेक करें (100% प्राइवेट — बिना पासवर्ड/पर्सनल डेटा):</div>
              <p className="text-[11px] text-slate-400 leading-relaxed">
                1. Chrome में अपनी RRB Digialm Answer Key खोलें → ऊपर दाएँ <strong>⋮ → Download</strong> दबाकर <code>.html</code> फ़ाइल सेव करें।
                <br />
                2. नीचे <strong>Upload Answer Key .HTML</strong> दबाकर फ़ाइल चुनें (या HTML/टेक्स्ट पेस्ट करें)।
              </p>
            </div>

            {/* Negative Marking Toggle + File Picker */}
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-1.5 bg-slate-950 p-1 rounded-xl border border-slate-800 text-xs">
                <button
                  type="button"
                  onClick={() => handleModeChange('rrb_standard')}
                  className={`px-3 py-1.5 rounded-lg font-bold transition-all cursor-pointer ${
                    markingMode === 'rrb_standard' ? 'bg-teal-500 text-slate-950 font-black' : 'text-slate-400 hover:text-white'
                  }`}
                >
                  RRB (+1 / -0.33)
                </button>
                <button
                  type="button"
                  onClick={() => handleModeChange('no_negative')}
                  className={`px-3 py-1.5 rounded-lg font-bold transition-all cursor-pointer ${
                    markingMode === 'no_negative' ? 'bg-teal-500 text-slate-950 font-black' : 'text-slate-400 hover:text-white'
                  }`}
                >
                  No Negative
                </button>
              </div>

              <input
                ref={fileRef}
                type="file"
                accept=".html,.htm,.txt"
                onChange={handleFileUpload}
                className="hidden"
              />
              <button
                type="button"
                onClick={() => fileRef.current?.click()}
                className="px-4 py-2 rounded-xl bg-gradient-to-r from-teal-500 to-emerald-500 hover:brightness-105 text-slate-950 font-black text-xs flex items-center gap-2 cursor-pointer shadow-md shadow-teal-950/40"
              >
                <Upload className="w-4 h-4" />
                <span>{fileName ? 'Change .HTML File' : 'Upload Answer Key .HTML'}</span>
              </button>
            </div>

            {fileName && (
              <div className="text-[11px] text-emerald-400 font-semibold flex items-center justify-between bg-emerald-500/10 border border-emerald-500/25 px-3 py-2 rounded-xl">
                <span className="truncate">Loaded: {fileName}</span>
                <button type="button" onClick={handleReset} className="text-slate-300 hover:text-white inline-flex items-center gap-1 cursor-pointer ml-2 shrink-0">
                  <RotateCcw className="w-3 h-3" /> Reset
                </button>
              </div>
            )}

            <div>
              <label className="text-[11px] font-bold text-slate-400 block mb-1.5">
                या अपनी Response Sheet का HTML / कॉपी किया टेक्स्ट यहाँ पेस्ट करें:
              </label>
              <textarea
                rows={4}
                value={rawInput}
                onChange={(e) => setRawInput(e.target.value)}
                placeholder="Digialm Response Sheet HTML या कॉपी टेक्स्ट (Question ID / Chosen Option) यहाँ पेस्ट करें..."
                className="w-full rounded-2xl bg-slate-950 border border-slate-800 focus:border-teal-500 focus:outline-none p-3 text-xs font-mono text-slate-200"
              />
            </div>
          </>
        ) : (
          <div className="space-y-4 p-4 rounded-2xl bg-slate-950/80 border border-slate-800">
            <div>
              <label className="text-[11px] font-bold text-slate-400 block mb-1.5">
                Select Railway Exam Track
              </label>
              <select
                value={examPreset}
                onChange={(e) => setExamPreset(e.target.value)}
                className="w-full rounded-xl bg-slate-900 border border-slate-700 px-3 py-2.5 text-xs font-bold text-white focus:outline-none focus:border-teal-400"
              >
                {RANK_EXAM_PRESETS.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.label} (Max {p.maxMarks})
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="text-[11px] font-bold text-slate-400 block mb-1.5">
                  Exam Date &amp; Shift
                </label>
                <input
                  type="text"
                  value={manualShiftLabel}
                  onChange={(e) => setManualShiftLabel(e.target.value)}
                  placeholder="e.g. 16 Mar 2026 Shift 1"
                  className="w-full rounded-xl bg-slate-900 border border-slate-700 px-3 py-2 text-xs font-bold text-white focus:outline-none focus:border-teal-400"
                />
              </div>
              <div>
                <label className="text-[11px] font-bold text-slate-400 block mb-1.5">
                  Your Raw Marks (out of {activePresetObj.maxMarks})
                </label>
                <input
                  type="number"
                  step="0.33"
                  min="0"
                  max={activePresetObj.maxMarks}
                  value={manualScoreInput}
                  onChange={(e) => setManualScoreInput(e.target.value)}
                  className="w-full rounded-xl bg-slate-900 border border-slate-700 px-3 py-2 text-xs font-black text-teal-300 focus:outline-none focus:border-teal-400"
                />
              </div>
            </div>
          </div>
        )}

        {/* Rank & Zone Cutoff Profile Controls (Category + RRB Zone + Difficulty) */}
        <div className="p-4 rounded-2xl bg-slate-950/85 border border-slate-800/90 space-y-3">
          <div className="text-[11px] font-black uppercase text-cyan-300 tracking-wider flex items-center gap-1.5">
            <Trophy className="w-3.5 h-3.5" />
            <span>Rank, Normalization &amp; Zone Cutoff Settings</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="text-[10px] font-bold text-slate-400 block mb-1">Category</label>
              <div className="flex flex-wrap gap-1">
                {CUTOFF_CATEGORIES.map((c) => (
                  <button
                    key={c}
                    type="button"
                    onClick={() => setCategory(c)}
                    className={`px-2 py-1 rounded-lg text-[11px] font-black border cursor-pointer ${
                      category === c
                        ? 'bg-teal-500 text-slate-950 border-teal-400'
                        : 'bg-slate-900 text-slate-300 border-slate-800 hover:border-slate-700'
                    }`}
                  >
                    {c}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="text-[10px] font-bold text-slate-400 block mb-1">Target RRB Zone</label>
              <select
                value={zoneCode}
                onChange={(e) => setZoneCode(e.target.value)}
                className="w-full rounded-xl bg-slate-900 border border-slate-800 px-2.5 py-1.5 text-xs font-bold text-white focus:outline-none focus:border-teal-400"
              >
                {ZONES_LIST.map((z) => (
                  <option key={z.code} value={z.code}>
                    {z.code === 'ALL' ? 'All-India Avg' : `${z.name} (${z.competition})`}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="text-[10px] font-bold text-slate-400 block mb-1">Shift Hardness</label>
              <select
                value={difficultyId}
                onChange={(e) => setDifficultyId(e.target.value)}
                className="w-full rounded-xl bg-slate-900 border border-slate-800 px-2.5 py-1.5 text-xs font-bold text-white focus:outline-none focus:border-teal-400"
              >
                {SHIFT_DIFFICULTY_LEVELS.map((lvl) => (
                  <option key={lvl.id} value={lvl.id}>
                    {lvl.label} ({lvl.badge})
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {parseError && (
          <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 text-xs text-rose-300 flex items-start gap-2">
            <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
            <span>{parseError}</span>
          </div>
        )}

        <div className="flex flex-wrap gap-3">
          <button
            type="button"
            onClick={() =>
              inputTab === 'html'
                ? evaluateInput(rawInput, markingMode, 'manual_calculate')
                : computeManualResult()
            }
            className="px-5 py-3 rounded-xl bg-teal-500 hover:bg-teal-400 text-slate-950 font-black text-xs sm:text-sm cursor-pointer shadow-lg shadow-teal-950/40"
          >
            {inputTab === 'html' ? 'Calculate Score & Shift Rank →' : 'Check Live Shift Rank & Cutoff →'}
          </button>
          {inputTab === 'html' && rawInput && (
            <button
              type="button"
              onClick={handleReset}
              className="px-4 py-3 rounded-xl bg-slate-950 hover:bg-slate-800 border border-slate-800 text-slate-300 font-bold text-xs cursor-pointer"
            >
              Clear
            </button>
          )}
        </div>
      </div>

      {/* Right: Parsed Score, Live Shift Rank & Normalized Cutoff Report */}
      <div className="lg:col-span-5 bg-gradient-to-br from-slate-900 via-[#0C1322] to-slate-900 border border-teal-500/30 rounded-3xl p-6 sm:p-7 shadow-2xl space-y-5">
        {result ? (
          <>
            <div>
              <div className="text-[11px] font-bold text-teal-300 uppercase tracking-wider truncate">
                {result.examTitle}
              </div>
              <div className="flex items-baseline justify-between gap-2 mt-2">
                <div className="text-4xl sm:text-5xl font-black text-white">
                  {result.rawScore}{' '}
                  <span className="text-lg text-slate-500 font-semibold">/ {result.totalQuestions}</span>
                </div>
                {rankReport?.normEst && (
                  <div className="px-3 py-1.5 rounded-2xl bg-cyan-500/15 border border-cyan-400/40 text-right">
                    <div className="text-[10px] font-black uppercase text-cyan-300">Norm. Estimate</div>
                    <div className="text-base font-black text-white">
                      {rankReport.normEst.normalizedScore}{' '}
                      <span className="text-[11px] text-emerald-300">(+{rankReport.normEst.boost})</span>
                    </div>
                  </div>
                )}
              </div>

              {result.format !== 'manual_score' ? (
                <div className="text-xs text-slate-400 mt-1">
                  Positive: <span className="text-emerald-400 font-bold">+{result.positiveMarks}</span> • Negative:{' '}
                  <span className="text-rose-400 font-bold">-{result.negativePenalty}</span> • Accuracy:{' '}
                  <span className="text-amber-300 font-bold">{result.accuracy}%</span>
                </div>
              ) : (
                <div className="text-xs text-slate-400 mt-1">
                  Percentage Score: <span className="text-amber-300 font-bold">{result.accuracy}%</span> • Category:{' '}
                  <span className="text-teal-300 font-bold">{category}</span>
                </div>
              )}
            </div>

            {result.format !== 'manual_score' && (
              <div className="grid grid-cols-3 gap-2.5 text-center">
                <div className="p-3 rounded-2xl bg-slate-950/90 border border-emerald-500/25">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 mx-auto mb-1" />
                  <div className="text-base font-black text-emerald-300">{result.correct}</div>
                  <div className="text-[10px] text-slate-400">Right</div>
                </div>
                <div className="p-3 rounded-2xl bg-slate-950/90 border border-rose-500/25">
                  <XCircle className="w-4 h-4 text-rose-400 mx-auto mb-1" />
                  <div className="text-base font-black text-rose-300">{result.wrong}</div>
                  <div className="text-[10px] text-slate-400">Wrong</div>
                </div>
                <div className="p-3 rounded-2xl bg-slate-950/90 border border-slate-800">
                  <div className="text-xs font-bold text-slate-400 mb-1">--</div>
                  <div className="text-base font-black text-slate-200">{result.unattempted}</div>
                  <div className="text-[10px] text-slate-400">Skipped</div>
                </div>
              </div>
            )}

            {/* Live Crowdsourced Shift Rank & Percentile Box */}
            {rankReport && (
              <div className="p-4 rounded-2xl bg-slate-950/90 border border-teal-500/35 space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[11px] font-black uppercase text-teal-300 flex items-center gap-1.5">
                    <Users className="w-3.5 h-3.5" />
                    <span>Live Shift Rank &amp; Percentile</span>
                  </span>
                  <span className="px-2 py-0.5 rounded-md bg-slate-900 border border-slate-700 text-[10px] font-bold text-slate-300">
                    {rankLoading
                      ? 'Syncing...'
                      : rankReport.shiftStats?.total_in_shift > 0
                      ? `${rankReport.shiftStats.total_in_shift} Checked in Shift`
                      : 'Fresh Shift • Invite Shiftmates'}
                  </span>
                </div>

                {rankReport.shiftStats?.total_in_shift > 0 ? (
                  <>
                    <div className="grid grid-cols-3 gap-2 text-center">
                      <div className="p-2.5 rounded-xl bg-slate-900 border border-slate-800">
                        <div className="text-[10px] text-slate-400">Shift Rank</div>
                        <div className="text-sm font-black text-amber-300">
                          #{rankReport.shiftStats.overall_rank}{' '}
                          <span className="text-[10px] text-slate-500">/ {rankReport.shiftStats.total_in_shift}</span>
                        </div>
                      </div>
                      <div className="p-2.5 rounded-xl bg-slate-900 border border-slate-800">
                        <div className="text-[10px] text-slate-400">{category} Rank</div>
                        <div className="text-sm font-black text-cyan-300">
                          {rankReport.shiftStats.category_rank
                            ? `#${rankReport.shiftStats.category_rank} / ${rankReport.shiftStats.category_total}`
                            : '—'}
                        </div>
                      </div>
                      <div className="p-2.5 rounded-xl bg-slate-900 border border-slate-800">
                        <div className="text-[10px] text-slate-400">Percentile</div>
                        <div className="text-sm font-black text-emerald-300">
                          {rankReport.shiftStats.percentile}%
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center justify-between text-[11px] text-slate-400">
                      <span>Shift Avg: <strong className="text-slate-200">{rankReport.shiftStats.shift_avg}</strong></span>
                      <span>Topper: <strong className="text-amber-300">{rankReport.shiftStats.shift_topper}</strong></span>
                    </div>
                  </>
                ) : (
                  <p className="text-[11px] text-slate-400 leading-relaxed">
                    आप इस शिफ्ट में रैंक चेक करने वाले पहले अभ्यर्थी हैं! नीचे दिए <strong>WhatsApp Share</strong> बटन से अपने शिफ्ट ग्रुप में लिंक भेजें ताकि रियल शिफ्ट एवरेज और परसेंटाइल तुरंत अपडेट हो।
                  </p>
                )}

                {/* Zone & Category Qualification Verdict */}
                <div className="pt-2.5 border-t border-slate-800 flex items-center justify-between gap-2">
                  <div className="min-w-0">
                    <div className="text-[10px] text-slate-400 truncate">
                      {rankReport.cutoffBenchmark.zone.name} • {category} Safe Benchmark: <strong className="text-white">{rankReport.threshold}</strong>
                    </div>
                    <div className="text-xs font-black mt-0.5 flex items-center gap-1">
                      <ShieldCheck className="w-3.5 h-3.5 text-teal-400 shrink-0" />
                      {rankReport.normCutoffEval.status === 'safe' ? (
                        <span className="text-emerald-300">
                          Safe Zone (+{rankReport.normCutoffEval.delta} Above Cutoff After Norm.)
                        </span>
                      ) : rankReport.normCutoffEval.status === 'borderline' ? (
                        <span className="text-amber-300">
                          Borderline ({rankReport.normCutoffEval.delta} vs Cutoff — Boost Accuracy)
                        </span>
                      ) : (
                        <span className="text-rose-300">
                          {Math.abs(rankReport.normCutoffEval.delta)} Marks Behind ({rankReport.normEst.normalizedScore} Norm Est)
                        </span>
                      )}
                    </div>
                  </div>
                  <TrendingUp className="w-5 h-5 text-teal-400 shrink-0" />
                </div>
              </div>
            )}

            {result.warnings?.length > 0 && (
              <div className="p-3 rounded-xl bg-amber-500/10 border border-amber-500/30 text-[11px] text-amber-200 leading-relaxed">
                {result.warnings[0]}
              </div>
            )}

            {/* Section Breakdown */}
            {result.sections?.length > 0 && (
              <div className="space-y-2">
                <div className="text-xs font-extrabold text-slate-300 uppercase tracking-wider">Section Breakdown</div>
                <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
                  {result.sections.map((sec) => (
                    <div
                      key={sec.name}
                      className="p-3 rounded-xl bg-slate-950/90 border border-slate-800 flex items-center justify-between gap-2 text-xs"
                    >
                      <div className="min-w-0">
                        <div className="font-bold text-white truncate">{sec.name}</div>
                        <div className="text-[11px] text-slate-400">
                          {sec.correct}R / {sec.wrong}W / {sec.unattempted}S (of {sec.total})
                        </div>
                      </div>
                      <div className="font-black text-teal-300 shrink-0">{sec.rawScore}</div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div className="flex flex-col gap-2.5 pt-1">
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={handleShareWhatsApp}
                  className="flex-1 py-3 px-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-black text-xs flex items-center justify-center gap-2 cursor-pointer"
                >
                  <Share2 className="w-4 h-4" />
                  <span>Challenge Shiftmates on WhatsApp</span>
                </button>
                <button
                  type="button"
                  onClick={handleCopyShareLink}
                  className="px-3.5 py-3 rounded-xl bg-slate-950 hover:bg-slate-800 border border-slate-700 text-slate-200 font-bold text-xs inline-flex items-center gap-1.5 cursor-pointer shrink-0"
                >
                  {copiedLink ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
                  <span>{copiedLink ? 'Copied!' : 'Copy'}</span>
                </button>
              </div>

              <button
                type="button"
                onClick={() => onStartMock?.()}
                className="w-full py-3 rounded-xl bg-slate-950 hover:bg-slate-800 border border-slate-700 text-teal-300 font-bold text-xs flex items-center justify-center gap-2 cursor-pointer"
              >
                <Play className="w-3.5 h-3.5" />
                <span>Practice Weak Subjects in CBT Mock</span>
              </button>
            </div>
          </>
        ) : (
          <div className="py-10 text-center space-y-3">
            <FileCheck2 className="w-10 h-10 text-teal-400/70 mx-auto" />
            <div className="text-sm font-black text-white">Your Rank, Score &amp; Cutoff Report Appears Here</div>
            <p className="text-xs text-slate-400 leading-relaxed">
              अपनी Digialm <code>.html</code> फ़ाइल अपलोड करें, या डेमो देखने के लिए <strong>&ldquo;Try Sample Shift&rdquo;</strong> दबाएँ, या बिना फाइल के तुरंत <strong>Manual Score Rank Check</strong> करें।
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
