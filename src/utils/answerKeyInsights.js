/**
 * Pure logic for the Answer Key Checker "Where Your Marks Went" and
 * "What-If Simulator" components. No React, no network, no storage —
 * every number is derived only from the parsed result / rank report
 * objects the checker already holds. Nothing here invents data:
 * when a field is absent the corresponding insight is omitted (null).
 *
 * Input shapes (verified against answerKeyParser.js buildSectionSummary,
 * AnswerKeyCheckerPanel.jsx and shiftRankService.js
 * fetchShiftRankAndPrediction):
 *
 * result (parseRrbAnswerKey output; manual-score results have
 * correct/wrong/unattempted === null and yield null here):
 *   totalQuestions, maxMarks, attempted, unattempted, correct, wrong,
 *   bonus, unknownKeyCount, positiveMarks, negativePenalty,
 *   positivePerCorrect, negativePerWrong (rounded to 4 dp by parser),
 *   rawScore (floored at 0), accuracy, weakestSection,
 *   sections: [{ name, total, attempted, unattempted, correct, wrong,
 *                bonus, accuracy, rawScore, maxMarks, isQualifying }],
 *   subjectBreakdown: null | [{ name, total, correct, wrong, bonus,
 *                unattempted, attempted, rawScore, accuracy }]
 *                (only when the sheet has a single section),
 *   meritSummary: null | { meritQuestions, maxMarks, rawScore, correct,
 *                wrong, bonus, unattempted, accuracy, qualifyingName,
 *                qualifyingScore, qualifyingMaxMarks, qualifyingPct,
 *                qualifyingPassed }   (ALP CBT-2 Part A vs Part B),
 *   questions: [{ qNo, id, section, snippet, fullQuestion, options,
 *                chosenOption, correctOption, rawStatus,
 *                status: 'correct'|'wrong'|'bonus'|'unattempted'|'unknown' }]
 *   Note: there is NO per-question topic or sure/guess field. Subject
 *   grouping for single-section sheets reuses the parser's own
 *   classifyBilingualQuestionSubject (keyword estimate, labelled as
 *   such in the UI). rawStatus ("Answered", "Marked for Review", ...)
 *   is the only confidence-adjacent signal and is reported verbatim
 *   as marked-for-review, never relabelled as "guessed".
 *
 * rankReport (fetchShiftRankAndPrediction output, may be null):
 *   threshold (estimated cutoff for the selected zone/category),
 *   normEst: { normalizedScore, boost },
 *   normCutoffEval / rawCutoffEval: { status, delta },
 *   allZoneBenchmarks: [{ code, name, cutoff, delta, status }],
 *   distribution: { counts: [5 band counts], userBand, isEstimated },
 *   shiftStats: { total_in_shift, overall_rank, percentile, shift_avg,
 *                 shift_topper, ... }
 *   Distribution bands are score ranges [0,30,45,60,75,100]% of
 *   maxMarks (see shiftRankService buildFallbackDistribution /
 *   computeDistributionBands). When isEstimated is true the counts are
 *   a calibrated curve, not live shift data, so no rank number is
 *   derived from them.
 */

import { evaluateCutoffStatus } from './cutoffCalculator.js';
import { classifyBilingualQuestionSubject } from './answerKeyParser.js';

export const DISTRIBUTION_BAND_EDGES = [0, 0.3, 0.45, 0.6, 0.75, 1];

const num = (v, fallback = 0) => {
  const n = Number(v);
  return Number.isFinite(n) ? n : fallback;
};

export const round2 = (v) => Number(num(v).toFixed(2));

const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));

/** Display helper: 62.67 -> "62.67", 62.5 -> "62.50", 62 -> "62". */
export function formatMarks(v) {
  const n = round2(v);
  return Number.isInteger(n) ? String(n) : n.toFixed(2);
}

/**
 * Marking scheme actually used for this result. The parser stores
 * negativePerWrong rounded to 4 dp (1/3 -> 0.3333) while scoring with
 * the exact fraction, so snap known RRB values back to exact fractions
 * to keep recomputed scores identical to the displayed score.
 */
export function getMarkingScheme(result) {
  const positivePerCorrect = num(result?.positivePerCorrect, 1) || 1;
  let negativePerWrong = num(result?.negativePerWrong, 1 / 3);
  const known = [0, 0.25, 1 / 3, 0.5, 1];
  const snapped = known.find((k) => Math.abs(k - negativePerWrong) < 0.001);
  if (snapped !== undefined) negativePerWrong = snapped;
  return { positivePerCorrect, negativePerWrong };
}

/**
 * Whether dropped/bonus marks are included in the displayed score.
 * The parser does not record its countBonus option, so infer it from
 * positiveMarks: (correct + bonus) * pos vs correct * pos.
 */
function inferBonusCounted(result, positivePerCorrect) {
  const bonus = num(result?.bonus);
  if (bonus <= 0) return true;
  const correct = num(result?.correct);
  const positiveMarks = num(result?.positiveMarks, NaN);
  if (!Number.isFinite(positiveMarks)) return true;
  const withBonus = (correct + bonus) * positivePerCorrect;
  const withoutBonus = correct * positivePerCorrect;
  return Math.abs(positiveMarks - withBonus) <= Math.abs(positiveMarks - withoutBonus);
}

/**
 * The score scope every insight/simulator number refers to. When a
 * meritSummary exists (ALP CBT-2), rank/cutoff are decided on the
 * merit sections only, so the qualifying section is excluded here too
 * and the UI must say so. Returns null for manual-score results and
 * anything without real correct/wrong counts.
 */
export function getScoreScope(result) {
  if (!result || result.format === 'manual_score') return null;
  if (result.correct == null || result.wrong == null) return null;

  const { positivePerCorrect: pos, negativePerWrong: neg } = getMarkingScheme(result);
  const bonusCounted = inferBonusCounted(result, pos);
  const merit = result.meritSummary || null;

  const correct = num(merit ? merit.correct : result.correct);
  const wrong = num(merit ? merit.wrong : result.wrong);
  const bonus = num(merit ? merit.bonus : result.bonus);
  const unattempted = num(merit ? merit.unattempted : result.unattempted);
  const totalQuestions = num(merit ? merit.meritQuestions : result.totalQuestions);
  const maxMarks = num(merit ? merit.maxMarks : result.maxMarks) || totalQuestions * pos;
  const rawScore = round2(merit ? merit.rawScore : result.rawScore);

  const qualifyingNames = (Array.isArray(result.sections) ? result.sections : [])
    .filter((s) => s?.isQualifying)
    .map((s) => s.name);

  // Attempted-but-unscored questions (answer key tag missing). The
  // overall count is on the result; in merit scope recount from the
  // question list so qualifying-section unknowns are not included.
  let unknown = num(result.unknownKeyCount);
  if (merit && Array.isArray(result.questions)) {
    unknown = result.questions.filter(
      (q) => q?.status === 'unknown' && !qualifyingNames.includes(q.section)
    ).length;
  }

  const bonusMarks = bonusCounted ? bonus * pos : 0;
  const positiveMarks = (correct + (bonusCounted ? bonus : 0)) * pos;
  const negativePenalty = wrong * neg;
  const unflooredScore = positiveMarks - negativePenalty;
  // Displayed rawScore can sit above max(0, unfloored): the parser
  // floors each section at 0 before summing the merit score. Keep the
  // offset so simulations stay continuous with the displayed score.
  const floorOffset = round2(rawScore - Math.max(0, unflooredScore));
  const evaluated = correct + wrong;

  return {
    scope: merit ? 'merit' : 'overall',
    qualifyingNames,
    qualifying: merit
      ? {
          name: merit.qualifyingName || qualifyingNames[0] || 'Qualifying section',
          score: num(merit.qualifyingScore),
          maxMarks: num(merit.qualifyingMaxMarks),
          pct: num(merit.qualifyingPct),
          passed: Boolean(merit.qualifyingPassed),
        }
      : null,
    correct,
    wrong,
    bonus,
    bonusCounted,
    bonusMarks: round2(bonusMarks),
    unattempted,
    unknown,
    attempted: correct + wrong + unknown,
    totalQuestions,
    maxMarks: round2(maxMarks),
    rawScore,
    unflooredScore: round2(unflooredScore),
    floorOffset,
    positiveMarks: round2(positiveMarks),
    negativePenalty: round2(negativePenalty),
    accuracy: evaluated > 0 ? Number(((correct / evaluated) * 100).toFixed(1)) : 0,
    positivePerCorrect: pos,
    negativePerWrong: neg,
  };
}

function groupStats(name, counts, pos, neg, bonusCounted) {
  const correct = num(counts.correct);
  const wrong = num(counts.wrong);
  const bonus = num(counts.bonus);
  const unattempted = num(counts.unattempted);
  const unknown = num(counts.unknown);
  const total = num(counts.total) || correct + wrong + bonus + unattempted + unknown;
  const evaluated = correct + wrong;
  return {
    name,
    total,
    correct,
    wrong,
    bonus,
    unattempted,
    unknown,
    accuracy: evaluated > 0 ? Number(((correct / evaluated) * 100).toFixed(1)) : null,
    negativeLoss: round2(wrong * neg),
    // Marks this group kept off the score: wrong answers cost the
    // positive mark plus the penalty; skipped/unknown cost the mark.
    marksLost: round2(
      wrong * (pos + neg) +
        unattempted * pos +
        unknown * pos +
        (bonusCounted ? 0 : bonus * pos)
    ),
    rawScore: round2(
      Math.max(0, (correct + (bonusCounted ? bonus : 0)) * pos - wrong * neg)
    ),
    maxMarks: round2(total * pos),
  };
}

/**
 * Wrong/lost marks by section or (single-section sheets) by estimated
 * subject. Returns { kind, groups } sorted by marks lost, worst first.
 * kind: 'section' (official sheet sections) | 'subject-estimate'
 * (parser keyword classification) | 'none'.
 */
export function buildGroupBreakdown(result, scope) {
  const pos = scope.positivePerCorrect;
  const neg = scope.negativePerWrong;
  const sections = (Array.isArray(result?.sections) ? result.sections : []).filter(
    (s) => s && !s.isQualifying
  );

  if (sections.length > 1) {
    return {
      kind: 'section',
      groups: sections
        .map((s) => groupStats(s.name || 'Section', s, pos, neg, scope.bonusCounted))
        .sort((a, b) => b.marksLost - a.marksLost || b.wrong - a.wrong),
    };
  }

  if (Array.isArray(result?.subjectBreakdown) && result.subjectBreakdown.length > 1) {
    // Parser folds unknown-key attempts into unattempted here.
    return {
      kind: 'subject-estimate',
      groups: result.subjectBreakdown
        .map((s) => groupStats(s.name || 'Subject', s, pos, neg, scope.bonusCounted))
        .sort((a, b) => b.marksLost - a.marksLost || b.wrong - a.wrong),
    };
  }

  const questions = (Array.isArray(result?.questions) ? result.questions : []).filter(
    (q) => q && !scope.qualifyingNames.includes(q.section)
  );
  if (questions.length > 0) {
    const bySubject = new Map();
    questions.forEach((q) => {
      const name = classifyBilingualQuestionSubject(
        q.fullQuestion || q.snippet || '',
        q.options || []
      );
      if (!bySubject.has(name)) {
        bySubject.set(name, { total: 0, correct: 0, wrong: 0, bonus: 0, unattempted: 0, unknown: 0 });
      }
      const g = bySubject.get(name);
      g.total += 1;
      if (q.status === 'correct') g.correct += 1;
      else if (q.status === 'wrong') g.wrong += 1;
      else if (q.status === 'bonus') g.bonus += 1;
      else if (q.status === 'unknown') g.unknown += 1;
      else g.unattempted += 1;
    });
    if (bySubject.size > 1) {
      return {
        kind: 'subject-estimate',
        groups: [...bySubject.entries()]
          .map(([name, counts]) => groupStats(name, counts, pos, neg, scope.bonusCounted))
          .sort((a, b) => b.marksLost - a.marksLost || b.wrong - a.wrong),
      };
    }
  }

  return { kind: 'none', groups: [] };
}

/**
 * Marked-for-review split from rawStatus, or null when the sheet
 * carries no status text. This is reported as-is; it is the closest
 * honest signal to "unsure" and is never presented as guess data.
 */
export function buildMarkedReviewBreakdown(result, scope) {
  const questions = (Array.isArray(result?.questions) ? result.questions : []).filter(
    (q) => q && !scope.qualifyingNames.includes(q.section)
  );
  const withStatus = questions.filter((q) => String(q.rawStatus || '').trim());
  if (withStatus.length === 0) return null;

  const marked = withStatus.filter((q) => /marked for review/i.test(q.rawStatus));
  if (marked.length === 0) return null;

  const tally = (list) => ({
    total: list.length,
    correct: list.filter((q) => q.status === 'correct').length,
    wrong: list.filter((q) => q.status === 'wrong').length,
    unattempted: list.filter((q) => q.status === 'unattempted').length,
    bonus: list.filter((q) => q.status === 'bonus').length,
    unknown: list.filter((q) => q.status === 'unknown').length,
  });

  const markedAttempted = marked.filter((q) => q.status === 'correct' || q.status === 'wrong');
  return {
    marked: tally(marked),
    markedAttempted: tally(markedAttempted),
    markedAttemptedAccuracy:
      markedAttempted.length > 0
        ? Number(
            (
              (markedAttempted.filter((q) => q.status === 'correct').length /
                markedAttempted.length) *
              100
            ).toFixed(1)
          )
        : null,
    markedNegativeLoss: round2(
      marked.filter((q) => q.status === 'wrong').length * scope.negativePerWrong
    ),
  };
}

/**
 * Full "Where Your Marks Went" model, or null when the result has no
 * question-level counts (manual score entry).
 *
 * Gap identity (exact, before the section-floor offset):
 *   maxMarks - rawScore = wrong*(pos+neg) + skipped*pos + unknown*pos
 *                         + (bonus not counted ? bonus*pos : 0) - floorOffset
 */
export function buildWhereMarksWent(result) {
  const scope = getScoreScope(result);
  if (!scope) return null;
  const pos = scope.positivePerCorrect;
  const neg = scope.negativePerWrong;

  const gapParts = [
    {
      key: 'wrong',
      label: 'Wrong answers',
      detail: `${scope.wrong} wrong × ${formatMarks(pos + neg)} marks each (${formatMarks(pos)} missed + ${formatMarks(neg)} penalty)`,
      marks: round2(scope.wrong * (pos + neg)),
    },
    {
      key: 'skipped',
      label: 'Skipped questions',
      detail: `${scope.unattempted} skipped × ${formatMarks(pos)} marks each`,
      marks: round2(scope.unattempted * pos),
    },
  ];
  if (scope.unknown > 0) {
    gapParts.push({
      key: 'unknown',
      label: 'Answer key not readable',
      detail: `${scope.unknown} attempted but not scored — the sheet had no readable correct-answer tag`,
      marks: round2(scope.unknown * pos),
    });
  }
  if (scope.bonus > 0 && !scope.bonusCounted) {
    gapParts.push({
      key: 'bonus-excluded',
      label: 'Dropped-question marks not counted',
      detail: `${scope.bonus} dropped × ${formatMarks(pos)} marks, excluded by the current marking setting`,
      marks: round2(scope.bonus * pos),
    });
  }
  const gapPartsTotal = round2(gapParts.reduce((sum, p) => sum + p.marks, 0));
  gapParts.forEach((p) => {
    p.sharePct = gapPartsTotal > 0 ? Number(((p.marks / gapPartsTotal) * 100).toFixed(1)) : 0;
  });

  const { kind: groupKind, groups } = buildGroupBreakdown(result, scope);
  const evaluated = scope.correct + scope.wrong;
  const perAttemptEV =
    evaluated > 0 ? (scope.accuracy / 100) * pos - (1 - scope.accuracy / 100) * neg : null;

  return {
    scope,
    equation: {
      positiveMarks: scope.positiveMarks,
      negativePenalty: scope.negativePenalty,
      rawScore: scope.rawScore,
      maxMarks: scope.maxMarks,
      accuracy: scope.accuracy,
      // Score if every wrong answer had simply been skipped.
      zeroGuessScore: round2(scope.positiveMarks + scope.floorOffset),
    },
    gap: {
      total: round2(scope.maxMarks - scope.rawScore),
      parts: gapParts,
      partsTotal: gapPartsTotal,
      floorOffset: scope.floorOffset,
    },
    groupKind,
    groups,
    topLossGroup: groups.length > 0 && groups[0].marksLost > 0 ? groups[0] : null,
    negative: {
      wrong: scope.wrong,
      perWrong: neg,
      totalLoss: scope.negativePenalty,
      // Attempting pays off in expectation above this confidence.
      guessBreakEvenPct: neg > 0 ? Number(((neg / (pos + neg)) * 100).toFixed(1)) : null,
    },
    skipped: {
      count: scope.unattempted,
      potentialMarks: round2(scope.unattempted * pos),
      perAttemptExpected:
        perAttemptEV == null ? null : Number(perAttemptEV.toFixed(2)),
      expectedAtCurrentAccuracy:
        perAttemptEV == null ? null : round2(perAttemptEV * scope.unattempted),
    },
    bonus: {
      count: scope.bonus,
      marks: round2(scope.bonus * pos),
      counted: scope.bonusCounted,
    },
    unknown: { count: scope.unknown },
    markedReview: buildMarkedReviewBreakdown(result, scope),
  };
}

/** Band index (0-4) for a score, matching shiftRankService bands. */
export function distributionBandIndex(score, maxMarks) {
  const pct = maxMarks > 0 ? (num(score) / maxMarks) * 100 : 0;
  if (pct < 30) return 0;
  if (pct < 45) return 1;
  if (pct < 60) return 2;
  if (pct < 75) return 3;
  return 4;
}

/**
 * Estimated share (0-1) of candidates scoring below `score`, from the
 * 5 distribution bands with linear interpolation inside the band.
 * Coarse by construction — callers must label it an estimate and only
 * use it with real (not estimated-curve) counts.
 */
export function estimateShareBelow(counts, score, maxMarks) {
  const clean = (Array.isArray(counts) ? counts : []).map((c) => Math.max(0, num(c)));
  const total = clean.reduce((a, b) => a + b, 0);
  if (total <= 0 || maxMarks <= 0) return null;
  const band = distributionBandIndex(score, maxMarks);
  const lo = DISTRIBUTION_BAND_EDGES[band] * maxMarks;
  const hi = DISTRIBUTION_BAND_EDGES[band + 1] * maxMarks;
  const within = hi > lo ? clamp((num(score) - lo) / (hi - lo), 0, 1) : 0;
  const below =
    clean.slice(0, band).reduce((a, b) => a + b, 0) + (clean[band] || 0) * within;
  return clamp(below / total, 0, 1);
}

/**
 * What-if simulation. Levers (all clamped to what the result allows;
 * wrongToSkipped + wrongToCorrect never exceeds the wrong count):
 *   wrongToSkipped    wrong answers left blank instead (saves penalty)
 *   wrongToCorrect    wrong answers answered correctly (gain pos+neg)
 *   skippedToCorrect  skipped questions answered correctly (gain pos)
 *
 * Score recomputation is exact under the result's marking scheme.
 * Normalised score keeps the current normalisation boost
 * (normalisedScore prop, else rankReport.normEst, else raw) and shifts
 * it by the raw delta — an approximation, labelled as an estimate.
 * Cutoff verdicts reuse evaluateCutoffStatus against rankReport
 * threshold / allZoneBenchmarks. A rank number is only estimated when
 * the distribution is real shift data anchored to the actual rank;
 * otherwise rankEstimate is null and the UI shows score/cutoff only.
 */
export function simulateWhatIf(
  result,
  rankReport = null,
  { wrongToSkipped = 0, wrongToCorrect = 0, skippedToCorrect = 0, normalisedScore = null } = {}
) {
  const scope = getScoreScope(result);
  if (!scope) return null;
  const pos = scope.positivePerCorrect;
  const neg = scope.negativePerWrong;

  const skip = clamp(Math.round(num(wrongToSkipped)), 0, scope.wrong);
  const fixWrong = clamp(Math.round(num(wrongToCorrect)), 0, scope.wrong - skip);
  const fixSkipped = clamp(Math.round(num(skippedToCorrect)), 0, scope.unattempted);

  const gains = {
    fromSkipping: round2(skip * neg),
    fromWrongToCorrect: round2(fixWrong * (pos + neg)),
    fromSkippedToCorrect: round2(fixSkipped * pos),
  };
  const delta = round2(gains.fromSkipping + gains.fromWrongToCorrect + gains.fromSkippedToCorrect);

  const projectedRaw = round2(
    clamp(scope.unflooredScore + delta + scope.floorOffset, 0, scope.maxMarks)
  );
  const projectedCounts = {
    correct: scope.correct + fixWrong + fixSkipped,
    wrong: scope.wrong - skip - fixWrong,
    unattempted: scope.unattempted + skip - fixSkipped,
  };
  const projectedEvaluated = projectedCounts.correct + projectedCounts.wrong;
  const projectedAccuracy =
    projectedEvaluated > 0
      ? Number(((projectedCounts.correct / projectedEvaluated) * 100).toFixed(1))
      : 0;

  const currentNormalised =
    normalisedScore != null && Number.isFinite(Number(normalisedScore))
      ? round2(normalisedScore)
      : rankReport?.normEst?.normalizedScore != null
        ? round2(rankReport.normEst.normalizedScore)
        : scope.rawScore;
  const normBoost = round2(currentNormalised - scope.rawScore);
  const projectedNormalised = round2(
    clamp(projectedRaw + normBoost, 0, scope.maxMarks)
  );

  // Cutoff verdict (estimated benchmark, same evaluator as the panel).
  let cutoff = null;
  const threshold =
    rankReport?.threshold != null && Number.isFinite(Number(rankReport.threshold))
      ? Number(rankReport.threshold)
      : null;
  if (threshold != null) {
    const current = evaluateCutoffStatus(currentNormalised, threshold, scope.maxMarks);
    const projected = evaluateCutoffStatus(projectedNormalised, threshold, scope.maxMarks);
    cutoff = {
      threshold: round2(threshold),
      current,
      projected,
      verdictChanged: current.status !== projected.status,
    };
  }

  // Zone verdicts across all RRB benchmarks in the rank report.
  let zones = null;
  const benchmarks = Array.isArray(rankReport?.allZoneBenchmarks)
    ? rankReport.allZoneBenchmarks.filter((z) => z && Number.isFinite(Number(z.cutoff)))
    : [];
  if (benchmarks.length > 0) {
    const statusAt = (score, z) =>
      evaluateCutoffStatus(score, Number(z.cutoff), scope.maxMarks).status;
    const safeNow = benchmarks.filter((z) => statusAt(currentNormalised, z) === 'safe');
    const safeProjected = benchmarks.filter(
      (z) => statusAt(projectedNormalised, z) === 'safe'
    );
    zones = {
      total: benchmarks.length,
      safeNow: safeNow.length,
      safeProjected: safeProjected.length,
      borderlineProjected: benchmarks.filter(
        (z) => statusAt(projectedNormalised, z) === 'borderline'
      ).length,
      newlySafe: safeProjected
        .filter((z) => statusAt(currentNormalised, z) !== 'safe')
        .map((z) => z.name || z.code),
    };
  }

  // Break-even: smallest single-lever change that reaches the cutoff.
  let breakEven = null;
  if (threshold != null) {
    const gap = round2(threshold - currentNormalised);
    const needed = (gainEach, available) => {
      if (gap <= 0) return 0;
      if (gainEach <= 0) return null;
      const n = Math.ceil(gap / gainEach - 1e-9);
      return n <= available ? n : null;
    };
    breakEven = {
      gapToThreshold: gap,
      alreadyAbove: gap <= 0,
      wrongToSkipNeeded: needed(neg, scope.wrong),
      wrongToCorrectNeeded: needed(pos + neg, scope.wrong),
      skippedToCorrectNeeded: needed(pos, scope.unattempted),
    };
  }

  // Rank estimate: only from real distribution counts, anchored to the
  // actual current rank so band coarseness affects only the change.
  let rankEstimate = null;
  const dist = rankReport?.distribution;
  const shiftStats = rankReport?.shiftStats;
  const totalInShift = num(shiftStats?.total_in_shift);
  const currentRank = num(shiftStats?.overall_rank, NaN);
  if (
    dist &&
    !dist.isEstimated &&
    Array.isArray(dist.counts) &&
    totalInShift >= 20 &&
    Number.isFinite(currentRank) &&
    currentRank > 0
  ) {
    const shareNow = estimateShareBelow(dist.counts, scope.rawScore, scope.maxMarks);
    const shareProjected = estimateShareBelow(dist.counts, projectedRaw, scope.maxMarks);
    if (shareNow != null && shareProjected != null) {
      const rankGain = Math.round(totalInShift * (shareProjected - shareNow));
      rankEstimate = {
        currentRank,
        totalInShift,
        projectedRank: clamp(currentRank - rankGain, 1, totalInShift),
        rankGain,
        currentPercentile:
          shiftStats?.percentile != null ? num(shiftStats.percentile) : null,
        projectedPercentile: Number((shareProjected * 100).toFixed(1)),
      };
    }
  }

  return {
    scope,
    inputs: { wrongToSkipped: skip, wrongToCorrect: fixWrong, skippedToCorrect: fixSkipped },
    limits: { wrong: scope.wrong, unattempted: scope.unattempted },
    gains,
    delta,
    base: {
      rawScore: scope.rawScore,
      normalisedScore: currentNormalised,
      accuracy: scope.accuracy,
      maxMarks: scope.maxMarks,
    },
    projected: {
      rawScore: projectedRaw,
      normalisedScore: projectedNormalised,
      accuracy: projectedAccuracy,
      counts: projectedCounts,
    },
    normBoost,
    cutoff,
    zones,
    breakEven,
    rankEstimate,
    distributionIsEstimated: Boolean(dist?.isEstimated),
    hasRankReport: Boolean(rankReport),
  };
}
