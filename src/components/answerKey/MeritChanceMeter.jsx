import React, { useMemo } from 'react';
import { Gauge, Info, MapPin, Users } from 'lucide-react';

/**
 * Merit Chance Meter — an honest probability band (High / Borderline / Low
 * with a % range) for clearing the expected cutoff, built only from data
 * the checker already has.
 *
 * Props contract (all data already exists in AnswerKeyCheckerPanel):
 *   result           Parsed answer-key result:
 *                    { rawScore, maxMarks, totalQuestions,
 *                      meritSummary?: { rawScore, maxMarks } }
 *                    Merit score = meritSummary?.rawScore ?? rawScore
 *                    (same `activeMeritScore` the panel uses).
 *   rankReport       From fetchShiftRankAndPrediction (utils/shiftRankService):
 *                    { threshold,                       // expected cutoff estimate
 *                      normEst?: { normalizedScore },
 *                      normCutoffEval?: { status, delta },
 *                      cutoffBenchmark?: { zone: { code, name }, label, note,
 *                                          post?: { id, label, vacancies } },
 *                      shiftStats?: { percentile, total_in_shift, overall_rank },
 *                      multidimStats?: { exam_total } }
 *   category         'UR' | 'OBC' | 'EWS' | 'SC' | 'ST' (panel state).
 *   zoneCode         Selected RRB zone code, '' when not selected yet.
 *   normalisedScore  Optional live normalised estimate
 *                    (panel: liveNormEst?.normalizedScore). Falls back to
 *                    rankReport.normEst.normalizedScore, then raw merit score.
 *   rankLoading      Optional. True while the panel is fetching rankReport.
 *   vacancies        Optional. Pass ONLY a real, sourced vacancy count for
 *                    this exam/post. When omitted, the only vacancy figure
 *                    used is rankReport.cutoffBenchmark.post.vacancies —
 *                    the Paramedical post table in utils/cutoffCalculator.js
 *                    (PARAMEDICAL_POSTS), which is the only per-post vacancy
 *                    data wired into the cutoff benchmark. There is no
 *                    general per-exam/zone vacancy table in the cutoff
 *                    utils, so for other exams no vacancy number is shown
 *                    rather than inventing one.
 *   vacancyLabel     Optional label for `vacancies`, e.g. "NTPC Graduate posts".
 *
 * How the band is estimated (shown to the student in the card):
 *   1. Gap between the (normalised) score and the expected cutoff estimate,
 *      scaled by max marks — the main signal.
 *   2. Percentile among students who checked this shift here, when available
 *      — a smaller, secondary signal.
 *   3. Sample size behind that percentile — it only widens/narrows the %
 *      range (less data = wider, less confident range); it never inflates
 *      the chance itself.
 *   Vacancies are context only: the cutoff benchmark is already calibrated
 *   for shortlisting against vacancies (see cutoffCalculator ratio notes),
 *   so counting them again would double-count.
 *
 * This is an estimate from student-checked data, never an official RRB
 * figure or a guarantee of selection. The disclaimer is part of the card.
 */

const BANDS = {
  high: {
    label: 'High chance',
    chip: 'bg-[#ECFDF5] text-[#1E7A46]',
    bar: 'bg-[#1E7A46]',
    summary: 'Your score is comfortably above the expected cutoff estimate. Keep preparing for the next stage.',
  },
  borderline: {
    label: 'Borderline',
    chip: 'bg-[#FFF7F2] text-[#C24E0A]',
    bar: 'bg-[#C24E0A]',
    summary: 'Your score is close to the expected cutoff estimate. Normalisation and the final answer key can move this either way — prepare for the next stage, but keep a backup plan.',
  },
  low: {
    label: 'Low chance',
    chip: 'bg-[#FFF1F2] text-[#BE123C]',
    bar: 'bg-[#BE123C]',
    summary: 'Your score is below the expected cutoff estimate for this zone and category. Use the next-step plan to close the gap for the next attempt.',
  },
};

function logistic(x) {
  return 1 / (1 + Math.exp(-x));
}

function clamp(n, lo, hi) {
  return Math.min(hi, Math.max(lo, n));
}

function fmt(n, digits = 2) {
  const v = Number(n);
  if (!Number.isFinite(v)) return '—';
  return Number.isInteger(v) ? String(v) : v.toFixed(digits);
}

export default function MeritChanceMeter({
  result,
  rankReport,
  category = 'UR',
  zoneCode = '',
  normalisedScore = null,
  rankLoading = false,
  vacancies = null,
  vacancyLabel = '',
}) {
  const estimate = useMemo(() => {
    if (!result) return null;
    const rawScore = result.meritSummary?.rawScore ?? result.rawScore;
    const maxMarks = result.meritSummary?.maxMarks ?? result.maxMarks ?? result.totalQuestions;
    const score = normalisedScore ?? rankReport?.normEst?.normalizedScore ?? rawScore;
    const threshold = rankReport?.threshold;
    if (![rawScore, maxMarks, score].every((v) => Number.isFinite(Number(v)))) return null;
    if (!Number.isFinite(Number(threshold)) || Number(maxMarks) <= 0) {
      return { ready: false, rawScore: Number(rawScore), maxMarks: Number(maxMarks) };
    }

    const delta = Number(score) - Number(threshold);
    const deltaPctOfMax = (delta / Number(maxMarks)) * 100;

    // Main signal: score vs expected cutoff. ±3.2% of max marks ≈ 73%/27%.
    let centre = logistic(deltaPctOfMax / 3.2) * 100;

    // Secondary signal: percentile among students who checked this shift.
    // 80th percentile is neutral; weight is deliberately small because
    // checkers here are a self-selected sample, not all applicants.
    const percentile = rankReport?.shiftStats?.percentile;
    const hasPercentile = Number.isFinite(Number(percentile)) && percentile !== null;
    if (hasPercentile) {
      const percentileSignal = logistic((Number(percentile) - 80) / 10) * 100;
      centre = 0.7 * centre + 0.3 * percentileSignal;
    }

    // Never call it "high" below the cutoff estimate, or "low" above it.
    centre = delta < 0 ? Math.min(centre, 64) : Math.max(centre, 36);
    centre = clamp(centre, 3, 97);

    // Sample size sets confidence (range width), not the chance itself.
    const sample =
      Number(rankReport?.multidimStats?.exam_total) ||
      Number(rankReport?.shiftStats?.total_in_shift) ||
      0;
    let halfWidth = sample >= 500 ? 10 : sample >= 100 ? 14 : sample >= 30 ? 18 : 22;
    if (!hasPercentile) halfWidth += 4;
    const low = Math.round(clamp(centre - halfWidth, 1, 99));
    const high = Math.round(clamp(centre + halfWidth, 1, 99));

    const band = centre >= 65 ? 'high' : centre >= 35 ? 'borderline' : 'low';

    // Vacancy context: explicit prop first, else the Paramedical post table
    // already attached to the cutoff benchmark. Nothing else exists in the
    // cutoff utils, so nothing is shown for other exams.
    const post = rankReport?.cutoffBenchmark?.post;
    const vacancyCount =
      Number(vacancies) > 0
        ? Number(vacancies)
        : post && Number(post.vacancies) > 0
          ? Number(post.vacancies)
          : null;
    const vacancyText = vacancyCount
      ? vacancyLabel || (post && !vacancies ? post.label : 'posts in this recruitment')
      : '';

    return {
      ready: true,
      rawScore: Number(rawScore),
      maxMarks: Number(maxMarks),
      score: Number(score),
      isNormalised: Number(score) !== Number(rawScore),
      threshold: Number(threshold),
      delta,
      percentile: hasPercentile ? Number(percentile) : null,
      sample,
      centre: Math.round(centre),
      low,
      high,
      band,
      vacancyCount,
      vacancyText,
      zoneName: rankReport?.cutoffBenchmark?.zone?.name || '',
      benchmarkLabel: rankReport?.cutoffBenchmark?.label || '',
    };
  }, [result, rankReport, normalisedScore, vacancies, vacancyLabel]);

  if (!result || !estimate) return null;

  if (!estimate.ready) {
    return (
      <section
        aria-label="Merit chance"
        className="min-w-0 rounded-2xl border border-[#DFE3E8] dark:border-[#252B3B] bg-white dark:bg-[#141822] p-4 shadow-sm sm:p-5"
      >
        <h3 className="flex items-center gap-2 text-base font-bold text-[#102A43] sm:text-lg">
          <Gauge className="h-5 w-5 shrink-0 text-[#C24E0A]" aria-hidden="true" />
          Merit Chance Meter
        </h3>
        <p className="mt-1 flex items-start gap-1.5 text-sm leading-relaxed text-[#5B6570]">
          <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#1D6FB8]" aria-hidden="true" />
          {rankLoading
            ? 'Checking your score against the expected cutoff estimate…'
            : !zoneCode
              ? 'Select your RRB zone above to see your estimated chance. Cutoff is decided zone-wise in RRB recruitment, so no All India verdict is shown.'
              : 'The expected cutoff estimate for your zone and category is not available yet, so no chance estimate is shown rather than guessing one.'}
        </p>
      </section>
    );
  }

  const band = BANDS[estimate.band];
  const sampleText =
    estimate.sample > 0
      ? `${estimate.sample.toLocaleString('en-IN')} student${estimate.sample === 1 ? '' : 's'} checked here`
      : 'no shift sample yet';

  return (
    <section
      aria-label="Merit chance"
      className="min-w-0 rounded-2xl border border-[#DFE3E8] dark:border-[#252B3B] bg-white dark:bg-[#141822] p-4 shadow-sm sm:p-5"
    >
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div className="min-w-0">
          <h3 className="flex items-center gap-2 text-base font-bold text-[#102A43] sm:text-lg">
            <Gauge className="h-5 w-5 shrink-0 text-[#C24E0A]" aria-hidden="true" />
            Merit Chance Meter
          </h3>
          <p className="mt-1 text-sm text-[#5B6570]">
            Estimated chance of clearing the expected {category} cutoff
            {estimate.zoneName ? ` for RRB ${estimate.zoneName} (your zone)` : ''}. Cutoff is decided zone-wise in RRB recruitment; All India rank is for comparison only.
          </p>
        </div>
        <span className={`shrink-0 rounded-full px-3 py-1 text-sm font-bold ${band.chip}`}>
          {band.label} · {estimate.low}–{estimate.high}%
        </span>
      </div>

      {/* Meter: Low / Borderline / High zones, estimated range, centre marker */}
      <div
        className="relative mt-4 h-4 overflow-hidden rounded-full"
        role="img"
        aria-label={`${band.label}: estimated ${estimate.low} to ${estimate.high} percent chance of clearing the expected cutoff`}
      >
        <div className="absolute inset-y-0 left-0 w-[35%] bg-[#FFF1F2]" />
        <div className="absolute inset-y-0 left-[35%] w-[30%] bg-[#FFF7F2]" />
        <div className="absolute inset-y-0 left-[65%] w-[35%] bg-[#ECFDF5]" />
        <div
          className={`absolute inset-y-0 rounded-full opacity-70 ${band.bar}`}
          style={{ left: `${estimate.low}%`, width: `${Math.max(2, estimate.high - estimate.low)}%` }}
        />
        <div
          className="absolute inset-y-0 w-[3px] -translate-x-1/2 rounded bg-[#102A43]"
          style={{ left: `${estimate.centre}%` }}
        />
      </div>
      <div className="mt-1.5 flex justify-between text-[11px] font-bold text-[#5B6570]">
        <span>Low</span>
        <span>Borderline</span>
        <span>High</span>
      </div>

      <p className="mt-3 text-sm leading-relaxed text-[#102A43]">{band.summary}</p>

      {/* Inputs behind the estimate — nothing hidden */}
      <dl className="mt-3 grid grid-cols-1 gap-2 text-sm sm:grid-cols-3">
        <div className="rounded-lg border border-[#DFE3E8] bg-[#F7F9FB] px-3.5 py-2.5">
          <dt className="text-[11px] font-bold uppercase tracking-wide text-[#5B6570]">
            {estimate.isNormalised ? 'Normalised score (est.)' : 'Your score'} vs expected cutoff
          </dt>
          <dd className="mt-0.5 font-bold text-[#102A43]">
            {fmt(estimate.score)} / {fmt(estimate.maxMarks, 0)}
            <span className="font-semibold text-[#5B6570]"> vs {fmt(estimate.threshold)}</span>
          </dd>
          <dd className={`text-[13px] font-semibold ${estimate.delta >= 0 ? 'text-[#1E7A46]' : 'text-[#BE123C]'}`}>
            {estimate.delta >= 0 ? '+' : ''}
            {fmt(estimate.delta)} marks {estimate.delta >= 0 ? 'above' : 'below'} the estimate
          </dd>
        </div>
        <div className="rounded-lg border border-[#DFE3E8] bg-[#F7F9FB] px-3.5 py-2.5">
          <dt className="flex items-center gap-1 text-[11px] font-bold uppercase tracking-wide text-[#5B6570]">
            <Users className="h-3.5 w-3.5" aria-hidden="true" /> Shift percentile
          </dt>
          <dd className="mt-0.5 font-bold text-[#102A43]">
            {estimate.percentile !== null ? `${fmt(estimate.percentile, 1)}th percentile` : 'Not available yet'}
          </dd>
          <dd className="text-[13px] font-semibold text-[#5B6570]">Based on {sampleText}</dd>
        </div>
        <div className="rounded-lg border border-[#DFE3E8] bg-[#F7F9FB] px-3.5 py-2.5">
          <dt className="text-[11px] font-bold uppercase tracking-wide text-[#5B6570]">
            Estimate confidence
          </dt>
          <dd className="mt-0.5 font-bold text-[#102A43]">
            {estimate.sample >= 500
              ? 'Stronger sample'
              : estimate.sample >= 100
                ? 'Moderate sample'
                : estimate.sample >= 30
                  ? 'Small sample'
                  : 'Very small sample'}
          </dd>
          <dd className="text-[13px] font-semibold text-[#5B6570]">
            {estimate.sample < 100
              ? 'Range is wide because few students have checked so far'
              : 'Range narrows as more students check'}
          </dd>
        </div>
      </dl>

      {estimate.vacancyCount && (
        <p className="mt-3 text-[13px] leading-5 text-[#5B6570]">
          Vacancy context: this benchmark is calibrated for{' '}
          <strong className="text-[#102A43]">
            {estimate.vacancyCount.toLocaleString('en-IN')} posts
          </strong>{' '}
          ({estimate.vacancyText}). The expected cutoff already accounts for
          shortlisting against vacancies, so it is not counted twice in the meter.
        </p>
      )}

      <p className="mt-3 flex items-start gap-1.5 border-t border-[#DFE3E8] pt-3 text-[13px] leading-5 text-[#5B6570]">
        <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#1D6FB8]" aria-hidden="true" />
        <span>
          Honest estimate, not an official figure: this meter combines your score
          against our expected cutoff estimate
          {estimate.benchmarkLabel ? ` (${estimate.benchmarkLabel})` : ''} with your
          percentile among students who checked here. The official cutoff depends on
          normalisation, the final answer key, vacancies and all applicants — not only
          students on this site — so your actual result can differ.
        </span>
      </p>
    </section>
  );
}
