import React, { useMemo, useState } from 'react';
import {
  Activity,
  Award,
  BarChart2,
  CheckCircle2,
  Compass,
  Flame,
  SlidersHorizontal,
  Sparkles,
  Zap,
  ArrowRight,
} from 'lucide-react';
import { estimateNormalizedScore, evaluateCutoffStatus } from '../utils/cutoffCalculator';

const NEXT_STAGE_GUIDES = {
  'ntpc-grad-2025': {
    badge: 'NTPC Graduate Pipeline',
    stages: [
      'CBT-1 is strictly Screening (15x vacancies shortlisted per Zone & Category).',
      'CBT-2 (120 Qs / 90 Mins) decides final merit (50 GA • 35 Maths • 35 Reasoning).',
      'Typist Posts: 30 WPM English OR 25 WPM Hindi (Mangal Inscript) with zero editing tools.',
      'Station Master / Traffic Asst: Mandatory Stage-3 CBAT (70% CBT-2 + 30% CBAT T-Score).',
    ],
    ctaLabel: 'Open CBAT Psycho Trainer',
    ctaRoute: 'tools/alp-cbat-psycho-test',
  },
  'ntpc-ug-2025': {
    badge: 'NTPC 12th Level (UG) Pipeline',
    stages: [
      'CBT-1 shortlists 15x candidates zone-wise for CBT-2 Mains.',
      'Junior Clerk / Accounts Clerk Posts require 30 WPM EN / 25 WPM HI Typing Skill Test.',
      'Trains Clerk & Commercial Ticket Clerk require C-2 / B-2 Medical & Document Verification.',
    ],
    ctaLabel: 'Explore NTPC PYQ Weightage',
    ctaRoute: 'tools/railway-pyq-weightage-repeated',
  },
  'alp-cbt1': {
    badge: 'RRB ALP Selection Roadmap',
    stages: [
      'CBT-1 (75 Qs) is qualifying only (15x vacancies proceed to CBT-2).',
      'CBT-2 Part A (100 Qs) carries 70% Merit weight; Part B Trade Test needs 35% mandatory.',
      'Stage-3 CBAT: Must score T-Score >= 42 in EVERY ONE of 5 Psycho Batteries (30% Merit).',
      'Medical A-1 Standard: 6/6 unaided vision without glasses + clear color vision.',
    ],
    ctaLabel: 'Launch 5-Battery CBAT Simulator',
    ctaRoute: 'tools/alp-cbat-psycho-test',
  },
  cbt2: {
    badge: 'ALP CBT-2 -> CBAT Merit Stage',
    stages: [
      'Ensure you cleared the mandatory 35% qualifying floor in CBT-2 Part B ITI Trade.',
      'CBT-2 Part ANormalized Marks contribute 70% + Stage-3 CBAT contributes 30% to final panel.',
      'Start daily 5-Battery CBAT speed drills (Memory, Depth, Concentration, Table & Clock).',
    ],
    ctaLabel: 'Practice CBAT Psycho Batteries',
    ctaRoute: 'tools/alp-cbat-psycho-test',
  },
  'groupd-2025': {
    badge: 'RRB Group D Level-1 Roadmap',
    stages: [
      'Single-Stage CBT score directly determines 3x shortlisting for Physical Efficiency Test (PET).',
      'Male PET: Lift & carry 35 kg for 100m in 2 mins + 1000m run in 4 min 15 sec (single chance).',
      'Female PET: Lift & carry 20 kg for 100m in 2 mins + 1000m run in 5 min 40 sec.',
      'DV Requires valid Central OBC-NCL / EWS / SC-ST certificate & B1/B2/C1 medical check.',
    ],
    ctaLabel: 'Practice High-Weightage Science',
    ctaRoute: 'tools/ncert-chapter-quiz',
  },
  'tech3-2024': {
    badge: 'RRB Technician Grade-III / JE Roadmap',
    stages: [
      'Single-Stage CBT (100 Qs / 90 Mins) directly drives zone-wise Document Verification panel.',
      'Science Weightage (~35–40%) is decisive — verify NCERT Class 9–10 concepts thoroughly.',
      'Keep ITI/NACT or Diploma certificates + OBC-NCL/EWS formats ready before DV round.',
    ],
    ctaLabel: 'Inspect 21 RRB Zone Cutoffs',
    ctaRoute: 'rrb',
  },
  'paramedical-2026': {
    badge: 'RRB Paramedical Categories (CEN 05/2026)',
    stages: [
      'Single-Stage CBT (100 Qs / 90 Mins: Professional Ability 70, GA 10, Arith & Reas 10, Science 10).',
      'Minimum Qualifying Marks: UR/EWS 40% • OBC(NCL)/SC 30% • ST 25% (+2% PwBD relaxation if shortage).',
      '1:1 Document Verification (DV) across Nursing Superintendent, Pharmacist, HMI, Lab Asst & Radiographer.',
      'Final Railway Hospital Medical Fitness check (B-1 / C-1 / C-2 post-specific standards).',
    ],
    ctaLabel: 'Check DV & OBC/EWS Crucial Dates',
    ctaRoute: 'tools/rrb-document-verification-checker',
  },
};

export default function AnswerKeyVisualAnalytics({
  result,
  rankReport,
  examPreset = 'ntpc-grad-2025',
  difficultyId = 'moderate',
  shiftComparison = null,
  onNavigateRoute = null,
}) {
  const activeMax = Number(result?.meritSummary?.maxMarks || result?.maxMarks || result?.totalQuestions || 100);
  const maxMarks = activeMax;
  const wrongCount = Number(result?.wrong || 0);
  const correctCount = Number(result?.correct || 0);
  const bonusCount = Number(result?.bonus || 0);
  const negPenalty = Number(result?.negativePenalty || 0);
  const negPerWrong = Number(result?.negativePerWrong ?? 1 / 3);
  const rawScore = Number(result?.meritSummary?.rawScore ?? result?.rawScore ?? 0);

  // 1. Interactive "What-If Wrong Guess Eliminator + Objection Bonus Gain" Simulator
  const [skipWrongPct, setSkipWrongPct] = useState(50);
  const [objectionBonusQs, setObjectionBonusQs] = useState(0);

  const whatIf = useMemo(() => {
    const skippedWrong = Math.round((wrongCount * skipWrongPct) / 100);
    const remainingWrong = Math.max(0, wrongCount - skippedWrong);
    const savedMarks = Number((skippedWrong * negPerWrong).toFixed(2));
    const bonusGainMarks = Number((Math.min(wrongCount, objectionBonusQs) * (1 + negPerWrong) + Math.max(0, objectionBonusQs - wrongCount) * 1).toFixed(2));
    const projectedRaw = Number(Math.min(maxMarks, rawScore + savedMarks + bonusGainMarks).toFixed(2));
    const evalAtt = correctCount + remainingWrong;
    const projectedAcc = evalAtt > 0 ? Number(((correctCount / evalAtt) * 100).toFixed(1)) : 0;
    const projectedNorm = estimateNormalizedScore(projectedRaw, maxMarks, difficultyId).normalizedScore;

    const currSafe = (rankReport?.allZoneBenchmarks || []).filter((z) => z.status === 'safe').length;
    const projSafe = (rankReport?.allZoneBenchmarks || []).filter(
      (z) => evaluateCutoffStatus(projectedNorm, z.cutoff, maxMarks).status === 'safe'
    ).length;

    return {
      skippedWrong,
      remainingWrong,
      savedMarks,
      bonusGainMarks,
      projectedRaw,
      projectedAcc,
      projectedNorm,
      currSafe,
      projSafe,
    };
  }, [wrongCount, skipWrongPct, objectionBonusQs, negPerWrong, maxMarks, rawScore, correctCount, difficultyId, rankReport]);

  // 2. Official RRB M_ij Normalization Formula Simulator (auto-seeded from live shift & global data)
  const seededShiftMean =
    rankReport?.shiftStats?.shift_avg != null
      ? Number(rankReport.shiftStats.shift_avg)
      : Number((maxMarks * 0.52).toFixed(1));
  const seededBaseMean =
    shiftComparison?.global_avg != null
      ? Number(shiftComparison.global_avg)
      : Number((maxMarks * 0.56).toFixed(1));
  const seededShiftTop =
    rankReport?.shiftStats?.shift_top_avg != null
      ? Number(rankReport.shiftStats.shift_top_avg)
      : Number((maxMarks * 0.78).toFixed(1));
  const seededGlobalTop =
    shiftComparison?.global_top != null
      ? Number(shiftComparison.global_top)
      : Number((maxMarks * 0.82).toFixed(1));

  const [shiftMean, setShiftMean] = useState(seededShiftMean);
  const [baseMean, setBaseMean] = useState(seededBaseMean);
  const [shiftTopAvg, setShiftTopAvg] = useState(seededShiftTop);
  const [globalTopAvg, setGlobalTopAvg] = useState(seededGlobalTop);

  React.useEffect(() => {
    setShiftMean(seededShiftMean);
  }, [seededShiftMean]);
  React.useEffect(() => {
    setBaseMean(seededBaseMean);
  }, [seededBaseMean]);
  React.useEffect(() => {
    setShiftTopAvg(seededShiftTop);
  }, [seededShiftTop]);
  React.useEffect(() => {
    setGlobalTopAvg(seededGlobalTop);
  }, [seededGlobalTop]);

  const officialNormScore = useMemo(() => {
    const Mgq = maxMarks * 0.3;
    const denom = Math.max(5, shiftTopAvg - shiftMean);
    const numer = Math.max(5, globalTopAvg - Mgq);
    const res = (numer / denom) * (rawScore - shiftMean) + baseMean;
    return Number(Math.max(0, Math.min(maxMarks, res)).toFixed(2));
  }, [maxMarks, shiftTopAvg, shiftMean, globalTopAvg, rawScore, baseMean]);

  const roadmap = NEXT_STAGE_GUIDES[examPreset] || NEXT_STAGE_GUIDES['ntpc-grad-2025'];

  // 3. Score Distribution Bands (dynamic marks ranges for any maxMarks)
  const distBands = useMemo(() => {
    const counts = rankReport?.distribution?.counts || [12, 26, 34, 20, 8];
    const sum = Math.max(1, counts.reduce((a, b) => a + Number(b || 0), 0));
    const userBand = rankReport?.distribution?.userBand ?? 2;
    const thresholds = [0, 0.3, 0.45, 0.6, 0.75, 1.0].map((r) =>
      Number((r * maxMarks).toFixed(maxMarks % 10 === 0 ? 0 : 1))
    );
    return counts.map((c, idx) => {
      const share = Math.round((Number(c || 0) / sum) * 100);
      return {
        label: `${thresholds[idx]}–${thresholds[idx + 1]}`,
        count: Number(c || 0),
        share,
        isUser: idx === userBand,
      };
    });
  }, [rankReport, maxMarks]);

  return (
    <div className="space-y-5">
      {/* 1. SECTIONAL EFFICIENCY SVG VISUALIZER (Only when parsed sections exist) */}
      {Array.isArray(result?.sections) && result.sections.length > 0 && (
        <div className="rounded-2xl sm:rounded-3xl bg-slate-900/80 border border-slate-800 p-4 sm:p-6 min-w-0 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="text-sm sm:text-base font-black text-white flex items-center gap-2">
              <BarChart2 className="w-4 h-4 text-teal-400" />
              <span>Section-Wise Accuracy &amp; Negative Bleed Telemetry</span>
            </h3>
            {negPenalty > 0 && (
              <span className="px-2.5 py-1 rounded-lg bg-rose-500/15 border border-rose-500/35 text-[11px] font-black text-rose-300">
                Negative Penalty Lost: -{negPenalty} marks
              </span>
            )}
          </div>

          <div className="space-y-3">
            {result.sections.map((sec) => {
              const bleed = Number((sec.wrong * negPerWrong).toFixed(2));
              const scorePct = sec.total > 0 ? Math.max(2, Math.min(100, Math.round((sec.rawScore / sec.total) * 100))) : 0;
              const barColor =
                sec.accuracy >= 78
                  ? 'from-emerald-500 to-teal-400'
                  : sec.accuracy >= 55
                  ? 'from-amber-500 to-yellow-400'
                  : 'from-rose-500 to-orange-400';

              return (
                <div key={sec.name} className="space-y-1.5">
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                    <span className="font-bold text-white">{sec.name}</span>
                    <div className="flex items-center gap-3 text-[11px]">
                      {bleed > 0 && (
                        <span className="text-rose-400 font-bold">-{bleed} neg</span>
                      )}
                      <span className="text-amber-300 font-bold">{sec.accuracy}% Acc</span>
                      <span className="text-teal-300 font-black">
                        {sec.rawScore} / {sec.total}
                      </span>
                    </div>
                  </div>
                  <div className="w-full h-2.5 rounded-full bg-slate-950 overflow-hidden border border-slate-800/80">
                    <div
                      className={`h-full rounded-full bg-gradient-to-r ${barColor} transition-all duration-300`}
                      style={{ width: `${scorePct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* 1B. SHIFT MARKS DISTRIBUTION HISTOGRAM */}
      {rankReport && (
        <div className="rounded-2xl sm:rounded-3xl bg-slate-900/80 border border-slate-800 p-4 sm:p-6 min-w-0 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="text-sm sm:text-base font-black text-white flex items-center gap-2">
                <Flame className="w-4 h-4 text-teal-400" />
                <span>Shift Score Distribution Curve (Score Brackets)</span>
              </h3>
              <p className="text-[11px] text-slate-400 mt-0.5">
                {rankReport.distribution?.isEstimated
                  ? 'Calibrated bell-curve benchmark for this exam level — live shift bars auto-populate as shiftmates check.'
                  : 'Real crowdsourced score brackets submitted by candidates in your exact shift.'}
              </p>
            </div>
            <span className="px-2.5 py-1 rounded-lg bg-teal-500/15 border border-teal-500/35 text-[10px] font-black text-teal-300">
              {rankReport.distribution?.isEstimated ? 'CALIBRATED CURVE' : 'LIVE SHIFT DATA'}
            </span>
          </div>

          <div className="grid grid-cols-5 gap-2 items-end h-36 pt-6 px-1">
            {distBands.map((b) => {
              const barH = Math.max(14, Math.min(100, b.share * 1.9));
              return (
                <div key={b.label} className="flex flex-col items-center justify-end h-full gap-1.5">
                  <div className="text-[10px] font-black text-slate-300">
                    {b.isUser && (
                      <span className="block mb-1 px-1.5 py-0.5 rounded bg-teal-500 text-slate-950 text-[9px] font-black">
                        YOU
                      </span>
                    )}
                    {b.share}%
                  </div>
                  <div className="w-full flex-1 flex items-end">
                    <div
                      style={{ height: `${barH}%` }}
                      className={`w-full rounded-t-xl transition-all ${
                        b.isUser
                          ? 'bg-gradient-to-t from-teal-500 to-emerald-300 shadow-lg shadow-teal-500/25 border border-teal-300/60'
                          : 'bg-slate-800 hover:bg-slate-700 border border-slate-700/60'
                      }`}
                    />
                  </div>
                  <div
                    className={`text-[10px] font-bold truncate max-w-full ${
                      b.isUser ? 'text-teal-300' : 'text-slate-400'
                    }`}
                  >
                    {b.label}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* 1C. MULTI-SHIFT DIFFICULTY & AVERAGE LEADERBOARD (When Exam Shifts Data Available) */}
      {shiftComparison?.shifts?.length > 0 && (
        <div className="rounded-2xl sm:rounded-3xl bg-slate-900/80 border border-slate-800 p-4 sm:p-6 min-w-0 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="text-sm sm:text-base font-black text-white flex items-center gap-2">
              <Award className="w-4 h-4 text-amber-400" />
              <span>All-Shifts Difficulty &amp; Average Leaderboard</span>
            </h3>
            {shiftComparison.global_avg !== null && (
              <span className="px-2.5 py-1 rounded-lg bg-slate-950 border border-slate-700 text-[10px] font-bold text-cyan-300">
                All-Shift Mean (M_gm): {shiftComparison.global_avg}
              </span>
            )}
          </div>
          <div className="overflow-x-auto max-w-full rounded-2xl border border-slate-800">
            <table className="w-full min-w-[580px] text-left text-xs">
              <thead className="bg-slate-950 text-slate-400 uppercase text-[10px] font-black">
                <tr>
                  <th className="px-3 py-2">Shift</th>
                  <th className="px-2 py-2 text-center">Checked</th>
                  <th className="px-2 py-2 text-center">Avg (M_iq)</th>
                  <th className="px-2 py-2 text-center">Topper</th>
                  <th className="px-3 py-2 text-right">Difficulty</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/80 bg-slate-950/60">
                {shiftComparison.shifts.slice(0, 8).map((sh) => {
                  const isCurrent = sh.shift_key === result?.shiftKey;
                  const gAvg = Number(shiftComparison.global_avg || sh.avg_score);
                  const diffLabel =
                    Number(sh.avg_score) <= gAvg - 2
                      ? { txt: 'Hard (+Gain)', cls: 'bg-rose-500/15 text-rose-300' }
                      : Number(sh.avg_score) >= gAvg + 2
                      ? { txt: 'Easy Shift', cls: 'bg-emerald-500/15 text-emerald-300' }
                      : { txt: 'Moderate', cls: 'bg-amber-500/15 text-amber-300' };
                  return (
                    <tr key={sh.shift_key} className={isCurrent ? 'bg-teal-500/10' : 'hover:bg-slate-800/30'}>
                      <td className="px-3 py-2 font-bold text-white max-w-[210px] truncate">
                        {isCurrent && <span className="text-teal-300 mr-1">★</span>}
                        {sh.exam_title || sh.shift_key}
                      </td>
                      <td className="px-2 py-2 text-center text-slate-300 font-bold">{sh.candidates}</td>
                      <td className="px-2 py-2 text-center text-cyan-300 font-black">{sh.avg_score}</td>
                      <td className="px-2 py-2 text-center text-amber-300 font-bold">{sh.topper_score}</td>
                      <td className="px-3 py-2 text-right">
                        <span className={`px-2 py-0.5 rounded text-[10px] font-black ${diffLabel.cls}`}>
                          {diffLabel.txt}
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* 2. WHAT-IF WRONG-GUESS ELIMINATOR SIMULATOR */}
      {wrongCount > 0 && (
        <div className="rounded-3xl bg-gradient-to-br from-slate-900 via-[#0E1629] to-indigo-950/35 border border-indigo-500/35 p-4 sm:p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="text-sm sm:text-base font-black text-white flex items-center gap-2">
                <SlidersHorizontal className="w-4 h-4 text-cyan-400" />
                <span>Negative-Marking &ldquo;What-If&rdquo; Score Potential Simulator</span>
              </h3>
              <p className="text-[11px] text-slate-400 mt-0.5">
                देखें कि यदि आप तुक्के (गलत उत्तर) कम लगाते, तो आपके कितने अंक और कौन-कौन से अतिरिक्त RRB ज़ोन क्लियर होते।
              </p>
            </div>
            <span className="px-2.5 py-1 rounded-lg bg-cyan-500/15 border border-cyan-500/35 text-xs font-black text-cyan-300">
              Without Any Wrong Penalty: {Number((correctCount + bonusCount).toFixed(2))} Marks
            </span>
          </div>

          <div className="space-y-3">
            <div className="space-y-1.5">
              <div className="flex items-center justify-between text-xs font-bold">
                <span className="text-slate-300">
                  Simulate Skipping Wrong Attempts: <strong className="text-teal-300">{skipWrongPct}%</strong> ({whatIf.skippedWrong} wrong skipped)
                </span>
                <span className="text-emerald-300 font-black">+{whatIf.savedMarks} Marks Saved</span>
              </div>
              <input
                type="range"
                min="0"
                max="100"
                step="10"
                value={skipWrongPct}
                onChange={(e) => setSkipWrongPct(Number(e.target.value))}
                className="w-full accent-teal-400 cursor-pointer"
              />
            </div>

            <div className="space-y-1.5 pt-2 border-t border-slate-800/70">
              <div className="flex items-center justify-between text-xs font-bold">
                <span className="text-slate-300">
                  Final Key Objection Bonus Gain: <strong className="text-amber-300">{objectionBonusQs} Disputed Qs</strong>
                </span>
                <span className="text-amber-300 font-black">+{whatIf.bonusGainMarks} Marks Boost</span>
              </div>
              <input
                type="range"
                min="0"
                max="5"
                step="1"
                value={objectionBonusQs}
                onChange={(e) => setObjectionBonusQs(Number(e.target.value))}
                className="w-full accent-amber-400 cursor-pointer"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 min-[420px]:grid-cols-3 gap-2.5 text-center text-xs">
            <div className="p-3 rounded-2xl bg-slate-950/90 border border-slate-800">
              <div className="text-[10px] text-slate-400">Projected Raw</div>
              <div className="text-base font-black text-white">{whatIf.projectedRaw}</div>
              <div className="text-[10px] text-emerald-400 font-bold">vs {rawScore} actual</div>
            </div>
            <div className="p-3 rounded-2xl bg-slate-950/90 border border-slate-800">
              <div className="text-[10px] text-slate-400">Projected Accuracy</div>
              <div className="text-base font-black text-amber-300">{whatIf.projectedAcc}%</div>
              <div className="text-[10px] text-slate-400">Only {whatIf.remainingWrong} wrong</div>
            </div>
            <div className="p-3 rounded-2xl bg-slate-950/90 border border-slate-800">
              <div className="text-[10px] text-slate-400">Safe RRBs (Norm.)</div>
              <div className="text-base font-black text-cyan-300">{whatIf.projSafe} / 21</div>
              <div className="text-[10px] text-emerald-400 font-bold">
                {whatIf.projSafe > whatIf.currSafe ? `+${whatIf.projSafe - whatIf.currSafe} extra zones!` : 'Current tier'}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 1B. SHIFT MARKS DISTRIBUTION HISTOGRAM */}
      {rankReport && (
        <div className="rounded-2xl sm:rounded-3xl bg-slate-900/80 border border-slate-800 p-4 sm:p-6 min-w-0 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="text-sm sm:text-base font-black text-white flex items-center gap-2">
                <Flame className="w-4 h-4 text-teal-400" />
                <span>Shift Score Distribution Curve (Score Brackets)</span>
              </h3>
              <p className="text-[11px] text-slate-400 mt-0.5">
                {rankReport.distribution?.isEstimated
                  ? 'Calibrated bell-curve benchmark for this exam level — live shift bars auto-populate as shiftmates check.'
                  : 'Real crowdsourced score brackets submitted by candidates in your exact shift.'}
              </p>
            </div>
            <span className="px-2.5 py-1 rounded-lg bg-teal-500/15 border border-teal-500/35 text-[10px] font-black text-teal-300">
              {rankReport.distribution?.isEstimated ? 'CALIBRATED CURVE' : 'LIVE SHIFT DATA'}
            </span>
          </div>

          <div className="grid grid-cols-5 gap-2 items-end h-36 pt-6 px-1">
            {distBands.map((b) => {
              const barH = Math.max(14, Math.min(100, b.share * 1.9));
              return (
                <div key={b.label} className="flex flex-col items-center justify-end h-full gap-1.5">
                  <div className="text-[10px] font-black text-slate-300">
                    {b.isUser && (
                      <span className="block mb-1 px-1.5 py-0.5 rounded bg-teal-500 text-slate-950 text-[9px] font-black">
                        YOU
                      </span>
                    )}
                    {b.share}%
                  </div>
                  <div className="w-full flex-1 flex items-end">
                    <div
                      style={{ height: `${barH}%` }}
                      className={`w-full rounded-t-xl transition-all ${
                        b.isUser
                          ? 'bg-gradient-to-t from-teal-500 to-emerald-300 shadow-lg shadow-teal-500/25 border border-teal-300/60'
                          : 'bg-slate-800 hover:bg-slate-700 border border-slate-700/60'
                      }`}
                    />
                  </div>
                  <div
                    className={`text-[10px] font-bold truncate max-w-full ${
                      b.isUser ? 'text-teal-300' : 'text-slate-400'
                    }`}
                  >
                    {b.label}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* 1C. MULTI-SHIFT DIFFICULTY & AVERAGE LEADERBOARD (When Exam Shifts Data Available) */}
      {shiftComparison?.shifts?.length > 0 && (
        <div className="rounded-2xl sm:rounded-3xl bg-slate-900/80 border border-slate-800 p-4 sm:p-6 min-w-0 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="text-sm sm:text-base font-black text-white flex items-center gap-2">
              <Award className="w-4 h-4 text-amber-400" />
              <span>All-Shifts Difficulty &amp; Average Leaderboard</span>
            </h3>
            {shiftComparison.global_avg !== null && (
              <span className="px-2.5 py-1 rounded-lg bg-slate-950 border border-slate-700 text-[10px] font-bold text-cyan-300">
                All-Shift Mean (M_gm): {shiftComparison.global_avg}
              </span>
            )}
          </div>
          <div className="overflow-x-auto max-w-full rounded-2xl border border-slate-800">
            <table className="w-full min-w-[580px] text-left text-xs">
              <thead className="bg-slate-950 text-slate-400 uppercase text-[10px] font-black">
                <tr>
                  <th className="px-3 py-2">Shift</th>
                  <th className="px-2 py-2 text-center">Checked</th>
                  <th className="px-2 py-2 text-center">Avg (M_iq)</th>
                  <th className="px-2 py-2 text-center">Topper</th>
                  <th className="px-3 py-2 text-right">Difficulty</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/80 bg-slate-950/60">
                {shiftComparison.shifts.slice(0, 8).map((sh) => {
                  const isCurrent = sh.shift_key === result?.shiftKey;
                  const gAvg = Number(shiftComparison.global_avg || sh.avg_score);
                  const diffLabel =
                    Number(sh.avg_score) <= gAvg - 2
                      ? { txt: 'Hard (+Gain)', cls: 'bg-rose-500/15 text-rose-300' }
                      : Number(sh.avg_score) >= gAvg + 2
                      ? { txt: 'Easy Shift', cls: 'bg-emerald-500/15 text-emerald-300' }
                      : { txt: 'Moderate', cls: 'bg-amber-500/15 text-amber-300' };
                  return (
                    <tr key={sh.shift_key} className={isCurrent ? 'bg-teal-500/10' : 'hover:bg-slate-800/30'}>
                      <td className="px-3 py-2 font-bold text-white max-w-[210px] truncate">
                        {isCurrent && <span className="text-teal-300 mr-1">★</span>}
                        {sh.exam_title || sh.shift_key}
                      </td>
                      <td className="px-2 py-2 text-center text-slate-300 font-bold">{sh.candidates}</td>
                      <td className="px-2 py-2 text-center text-cyan-300 font-black">{sh.avg_score}</td>
                      <td className="px-2 py-2 text-center text-amber-300 font-bold">{sh.topper_score}</td>
                      <td className="px-3 py-2 text-right">
                        <span className={`px-2 py-0.5 rounded text-[10px] font-black ${diffLabel.cls}`}>
                          {diffLabel.txt}
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* 3. OFFICIAL RRB MULTI-SHIFT NORMALIZATION FORMULA INSPECTOR */}
      <div className="rounded-2xl sm:rounded-3xl bg-slate-900/80 border border-slate-800 p-4 sm:p-6 min-w-0 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="text-sm sm:text-base font-black text-white flex items-center gap-2">
              <Activity className="w-4 h-4 text-amber-400" />
              <span>Interactive RRB Official Normalization Simulator (CEN Formula)</span>
            </h3>
            <p className="text-[11px] text-slate-400">
              अपने शिफ्ट एवरेज (M_iq) और टॉप 0.1% स्कोर के अनुसार देखें नॉर्मलाइज्ड अंक कैसे बदलते हैं।
            </p>
          </div>
          <div className="px-3.5 py-2 rounded-2xl bg-amber-500/15 border border-amber-500/40 text-right">
            <div className="text-[10px] font-black uppercase text-amber-300">Formula Output</div>
            <div className="text-lg font-black text-white">
              {officialNormScore}{' '}
              <span className={`text-xs ${officialNormScore >= rawScore ? 'text-emerald-300' : 'text-rose-300'}`}>
                ({officialNormScore >= rawScore ? '+' : ''}{(officialNormScore - rawScore).toFixed(2)})
              </span>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
          <div className="p-3 rounded-2xl bg-slate-950 border border-slate-800 space-y-1.5">
            <div className="flex justify-between font-bold text-slate-300">
              <span>Your Shift Average (M_iq)</span>
              <span className="text-teal-300">{shiftMean}</span>
            </div>
            <input
              type="range"
              min={Math.round(maxMarks * 0.25)}
              max={Math.round(maxMarks * 0.8)}
              step="0.5"
              value={shiftMean}
              onChange={(e) => setShiftMean(Number(e.target.value))}
              className="w-full accent-teal-400 cursor-pointer"
            />
          </div>
          <div className="p-3 rounded-2xl bg-slate-950 border border-slate-800 space-y-1.5">
            <div className="flex justify-between font-bold text-slate-300">
              <span>All-Shifts Mean Base (M_gm)</span>
              <span className="text-cyan-300">{baseMean}</span>
            </div>
            <input
              type="range"
              min={Math.round(maxMarks * 0.25)}
              max={Math.round(maxMarks * 0.8)}
              step="0.5"
              value={baseMean}
              onChange={(e) => setBaseMean(Number(e.target.value))}
              className="w-full accent-cyan-400 cursor-pointer"
            />
          </div>
        </div>
      </div>

      {/* 4. NEXT-STAGE EXAM SELECTION ROADMAP CARD */}
      <div className="rounded-3xl bg-gradient-to-r from-teal-950/50 via-slate-900 to-slate-900 border border-teal-500/35 p-4 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-2">
          <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-teal-500/15 border border-teal-500/30 text-[10px] font-black uppercase text-teal-300">
            <Compass className="w-3 h-3" />
            <span>Next-Stage Strategy • {roadmap.badge}</span>
          </div>
          <ul className="space-y-1 text-xs text-slate-300">
            {roadmap.stages.map((st) => (
              <li key={st} className="flex items-start gap-1.5">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0 mt-0.5" />
                <span>{st}</span>
              </li>
            ))}
          </ul>
        </div>

        {onNavigateRoute && (
          <button
            type="button"
            onClick={() => onNavigateRoute(roadmap.ctaRoute)}
            className="px-4 py-3 rounded-2xl bg-gradient-to-r from-teal-500 to-emerald-500 hover:brightness-105 text-slate-950 font-black text-xs inline-flex items-center gap-1.5 shrink-0 cursor-pointer shadow-lg shadow-teal-950/50 self-start sm:self-center"
          >
            <Zap className="w-4 h-4 fill-slate-950" />
            <span>{roadmap.ctaLabel}</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        )}
      </div>
    </div>
  );
}
