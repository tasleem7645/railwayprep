import React, { useEffect, useMemo, useState } from 'react';
import { Minus, Plus, RotateCcw, SlidersHorizontal, Target, Trophy } from 'lucide-react';
import { formatMarks, simulateWhatIf } from '../../utils/answerKeyInsights';

/**
 * WhatIfSimulator — exact-marking "what if" score simulator for the
 * Answer Key Checker result screen.
 *
 * Props contract:
 *   result           (required) parseRrbAnswerKey output, as held by
 *                    AnswerKeyCheckerPanel. Manual-score results and
 *                    perfect/fully-attempted sheets render nothing.
 *   rankReport       (optional, default null) fetchShiftRankAndPrediction
 *                    output. Supplies the estimated cutoff threshold,
 *                    all-zone benchmarks, score distribution and shift
 *                    rank. Without it the simulator is score-only and
 *                    says so.
 *   normalisedScore  (optional, default null) the student's current
 *                    normalised estimate as displayed by the panel
 *                    (liveNormEst?.normalizedScore). Its boost over the
 *                    raw score is carried into projections. Falls back
 *                    to rankReport.normEst, then to the raw score.
 *   className        (optional) extra classes for the outer card.
 *
 * Integration (parent, inside the result column):
 *   <WhatIfSimulator
 *     result={result}
 *     rankReport={rankReport}
 *     normalisedScore={liveNormEst?.normalizedScore ?? null}
 *   />
 *
 * Levers: wrong answers skipped instead (saves the penalty), wrong
 * answers corrected (gains positive + penalty), skipped questions
 * answered correctly. Score arithmetic is exact under the result's
 * marking scheme (utils/answerKeyInsights.simulateWhatIf). Cutoff and
 * zone verdicts reuse the panel's evaluator against estimated
 * benchmarks; a projected rank is shown only when the distribution is
 * real shift data anchored to the student's actual rank — never from
 * the calibrated fallback curve.
 */

const VERDICT = {
  safe: { label: 'Above estimated cutoff', cls: 'bg-[#ECFDF5] border-[#BFDCCB] text-[#1E7A46]' },
  borderline: { label: 'Borderline — close to estimated cutoff', cls: 'bg-[#FFF3EA] border-[#F0C9A8] text-[#C24E0A]' },
  below: { label: 'Below estimated cutoff', cls: 'bg-[#FFF1F2] border-[#F5B8C4] text-[#BE123C]' },
};

function Lever({ label, hint, value, max, gainEach, gainTotal, onChange }) {
  if (max <= 0) return null;
  const set = (v) => onChange(Math.max(0, Math.min(max, Math.round(v) || 0)));
  return (
    <div className="space-y-1.5">
      <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1 text-xs">
        <span className="font-bold text-[#3D4A57] min-w-0">
          {label}
          <span className="block text-[11px] font-normal text-[#5B6570]">{hint}</span>
        </span>
        <span className="flex items-center gap-2 shrink-0">
          <span className="text-[11px] font-bold text-[#1E7A46]">
            {value > 0 ? `+${formatMarks(gainTotal)} marks` : `+${formatMarks(gainEach)} each`}
          </span>
          <span className="inline-flex items-center rounded-lg border border-[#DFE3E8] overflow-hidden">
            <button
              type="button"
              aria-label={`Decrease: ${label}`}
              onClick={() => set(value - 1)}
              disabled={value <= 0}
              className="px-2 py-1.5 text-[#102A43] hover:bg-[#EEF2F6] disabled:opacity-40 cursor-pointer"
            >
              <Minus className="w-3.5 h-3.5" />
            </button>
            <span className="min-w-8 text-center text-xs font-bold text-[#102A43]" aria-live="polite">
              {value}
            </span>
            <button
              type="button"
              aria-label={`Increase: ${label}`}
              onClick={() => set(value + 1)}
              disabled={value >= max}
              className="px-2 py-1.5 text-[#102A43] hover:bg-[#EEF2F6] disabled:opacity-40 cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
            </button>
          </span>
        </span>
      </div>
      <input
        type="range"
        min="0"
        max={max}
        step="1"
        value={value}
        aria-label={label}
        onChange={(e) => set(Number(e.target.value))}
        className="w-full accent-[#C24E0A] cursor-pointer"
      />
    </div>
  );
}

export default function WhatIfSimulator({
  result,
  rankReport = null,
  normalisedScore = null,
  className = '',
}) {
  const [wrongToSkipped, setWrongToSkipped] = useState(0);
  const [wrongToCorrect, setWrongToCorrect] = useState(0);
  const [skippedToCorrect, setSkippedToCorrect] = useState(0);

  // A new answer-key check starts from the student's real answers.
  useEffect(() => {
    setWrongToSkipped(0);
    setWrongToCorrect(0);
    setSkippedToCorrect(0);
  }, [result]);

  const sim = useMemo(
    () =>
      simulateWhatIf(result, rankReport, {
        wrongToSkipped,
        wrongToCorrect,
        skippedToCorrect,
        normalisedScore,
      }),
    [result, rankReport, wrongToSkipped, wrongToCorrect, skippedToCorrect, normalisedScore]
  );

  if (!sim) return null;
  const { scope, limits, gains, delta, base, projected, cutoff, zones, breakEven, rankEstimate } = sim;
  if (limits.wrong === 0 && limits.unattempted === 0) return null;

  const pos = scope.positivePerCorrect;
  const neg = scope.negativePerWrong;
  const touched = delta > 0;
  const verdict = cutoff ? VERDICT[cutoff.projected.status] : null;

  // Keep the two wrong-answer levers within the wrong count together.
  const changeSkip = (v) => {
    setWrongToSkipped(v);
    if (v + wrongToCorrect > limits.wrong) setWrongToCorrect(limits.wrong - v);
  };
  const changeFixWrong = (v) => {
    setWrongToCorrect(v);
    if (v + wrongToSkipped > limits.wrong) setWrongToSkipped(limits.wrong - v);
  };
  const reset = () => {
    setWrongToSkipped(0);
    setWrongToCorrect(0);
    setSkippedToCorrect(0);
  };

  const breakEvenOptions = breakEven && !breakEven.alreadyAbove
    ? [
        breakEven.wrongToCorrectNeeded != null &&
          `correcting ${breakEven.wrongToCorrectNeeded} wrong answer${breakEven.wrongToCorrectNeeded === 1 ? '' : 's'}`,
        breakEven.skippedToCorrectNeeded != null &&
          `answering ${breakEven.skippedToCorrectNeeded} skipped question${breakEven.skippedToCorrectNeeded === 1 ? '' : 's'} correctly`,
        breakEven.wrongToSkipNeeded != null &&
          `skipping ${breakEven.wrongToSkipNeeded} wrong answer${breakEven.wrongToSkipNeeded === 1 ? '' : 's'} instead of attempting ${breakEven.wrongToSkipNeeded === 1 ? 'it' : 'them'}`,
      ].filter(Boolean)
    : [];

  return (
    <section
      aria-label="What-if score simulator"
      className={`rounded-2xl shadow-sm bg-white dark:bg-[#141822] border border-[#DFE3E8] dark:border-[#252B3B] p-4 sm:p-6 min-w-0 space-y-4 ${className}`}
    >
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div className="min-w-0">
          <h3 className="text-sm sm:text-base font-black text-[#102A43] flex items-center gap-2">
            <SlidersHorizontal className="w-4 h-4 text-[#1D6FB8] shrink-0" />
            <span>What-If Simulator</span>
          </h3>
          <p className="text-[11px] text-[#5B6570] mt-0.5">
            Change a few answers and see the exact score
            {cutoff ? ', cutoff verdict and zone position' : ''} you would have had.
            {scope.scope === 'merit' ? ' Merit sections only.' : ''}
          </p>
        </div>
        {touched && (
          <button
            type="button"
            onClick={reset}
            className="px-2.5 py-1.5 rounded-lg bg-[#EEF5FC] border border-[#BFD9F2] text-[11px] font-bold text-[#1D6FB8] inline-flex items-center gap-1 shrink-0 cursor-pointer hover:brightness-105"
          >
            <RotateCcw className="w-3 h-3" />
            <span>Reset</span>
          </button>
        )}
      </div>

      <div className="space-y-3.5">
        <Lever
          label={`Wrong answers skipped instead (of ${limits.wrong} wrong)`}
          hint={`Each one saves the −${formatMarks(neg)} penalty`}
          value={sim.inputs.wrongToSkipped}
          max={limits.wrong}
          gainEach={neg}
          gainTotal={gains.fromSkipping}
          onChange={changeSkip}
        />
        <Lever
          label={`Wrong answers corrected (of ${limits.wrong} wrong)`}
          hint={`Each one gains +${formatMarks(pos)} and removes the −${formatMarks(neg)} penalty`}
          value={sim.inputs.wrongToCorrect}
          max={limits.wrong}
          gainEach={pos + neg}
          gainTotal={gains.fromWrongToCorrect}
          onChange={changeFixWrong}
        />
        <Lever
          label={`Skipped questions answered correctly (of ${limits.unattempted} skipped)`}
          hint={`Each one gains +${formatMarks(pos)} with no penalty risk`}
          value={sim.inputs.skippedToCorrect}
          max={limits.unattempted}
          gainEach={pos}
          gainTotal={gains.fromSkippedToCorrect}
          onChange={setSkippedToCorrect}
        />
      </div>

      {/* Projected outcome */}
      <div className="grid grid-cols-2 min-[420px]:grid-cols-4 gap-2.5 text-center">
        <div className="p-3 rounded-2xl bg-[#EEF5FC] border border-[#BFD9F2] min-w-0">
          <div className="text-[10px] font-bold uppercase tracking-wide text-[#5B6570]">
            Projected score
          </div>
          <div className="text-base sm:text-lg font-black text-[#102A43] leading-tight">
            {formatMarks(projected.rawScore)}
            <span className="text-[11px] font-bold text-[#5B6570]"> / {formatMarks(base.maxMarks)}</span>
          </div>
          <div className="text-[10px] font-bold text-[#1E7A46]">
            {touched ? `+${formatMarks(delta)} vs your ${formatMarks(base.rawScore)}` : `Your actual score`}
          </div>
        </div>
        <div className="p-3 rounded-2xl bg-white dark:bg-[#141822] border border-[#DFE3E8] dark:border-[#252B3B] min-w-0">
          <div className="text-[10px] font-bold uppercase tracking-wide text-[#5B6570]">
            Normalised (est.)
          </div>
          <div className="text-base sm:text-lg font-black text-[#1D6FB8] leading-tight">
            {formatMarks(projected.normalisedScore)}
          </div>
          <div className="text-[10px] text-[#5B6570]">
            {sim.normBoost !== 0
              ? `Current boost ${sim.normBoost > 0 ? '+' : ''}${formatMarks(sim.normBoost)} carried over`
              : 'No normalisation boost yet'}
          </div>
        </div>
        <div className="p-3 rounded-2xl bg-white dark:bg-[#141822] border border-[#DFE3E8] dark:border-[#252B3B] min-w-0">
          <div className="text-[10px] font-bold uppercase tracking-wide text-[#5B6570]">Accuracy</div>
          <div className="text-base sm:text-lg font-black text-[#C24E0A] leading-tight">
            {projected.accuracy}%
          </div>
          <div className="text-[10px] text-[#5B6570]">
            {projected.counts.correct} correct · {projected.counts.wrong} wrong ·{' '}
            {projected.counts.unattempted} skipped
          </div>
        </div>
        <div className="p-3 rounded-2xl bg-white dark:bg-[#141822] border border-[#DFE3E8] dark:border-[#252B3B] min-w-0">
          <div className="text-[10px] font-bold uppercase tracking-wide text-[#5B6570]">
            {zones ? 'Zones above cutoff' : 'Shift rank'}
          </div>
          {zones ? (
            <>
              <div className="text-base sm:text-lg font-black text-[#102A43] leading-tight">
                {zones.safeProjected} / {zones.total}
              </div>
              <div className="text-[10px] font-bold text-[#1E7A46]">
                {zones.safeProjected > zones.safeNow
                  ? `+${zones.safeProjected - zones.safeNow} more than now (${zones.safeNow})`
                  : `Same as now (${zones.safeNow})`}
              </div>
            </>
          ) : rankEstimate ? (
            <>
              <div className="text-base sm:text-lg font-black text-[#102A43] leading-tight">
                #{rankEstimate.projectedRank.toLocaleString('en-IN')}
              </div>
              <div className="text-[10px] text-[#5B6570]">
                of {rankEstimate.totalInShift.toLocaleString('en-IN')} in shift (est.)
              </div>
            </>
          ) : (
            <>
              <div className="text-base sm:text-lg font-black text-[#5B6570] leading-tight">—</div>
              <div className="text-[10px] text-[#5B6570]">Score-only simulation</div>
            </>
          )}
        </div>
      </div>

      {/* Cutoff verdict */}
      {cutoff && verdict && (
        <div className={`p-3 rounded-2xl border space-y-1 ${verdict.cls}`}>
          <div className="text-xs font-bold flex items-center gap-1.5">
            <Target className="w-3.5 h-3.5 shrink-0" />
            <span>
              {verdict.label}
              {cutoff.verdictChanged && touched
                ? ` — changed from “${VERDICT[cutoff.current.status].label.toLowerCase()}”`
                : ''}
            </span>
          </div>
          <p className="text-[11px] text-[#3D4A57] leading-snug">
            Projected normalised {formatMarks(projected.normalisedScore)} against an estimated
            cutoff of {formatMarks(cutoff.threshold)} for your zone and category (
            {cutoff.projected.delta >= 0 ? '+' : ''}
            {formatMarks(cutoff.projected.delta)} marks).
            {zones && zones.newlySafe.length > 0 && touched
              ? ` Newly above the estimated cutoff in: ${zones.newlySafe.slice(0, 4).join(', ')}${zones.newlySafe.length > 4 ? ` and ${zones.newlySafe.length - 4} more zones` : ''}.`
              : ''}
          </p>
        </div>
      )}

      {/* Break-even guidance */}
      {breakEven && !breakEven.alreadyAbove && (
        <p className="text-[11px] text-[#3D4A57] leading-snug">
          <strong className="text-[#102A43]">
            You need {formatMarks(breakEven.gapToThreshold)} more normalised marks
          </strong>{' '}
          to reach the estimated cutoff.
          {breakEvenOptions.length > 0
            ? ` Any one of these alone would do it: ${breakEvenOptions.join('; or ')}.`
            : ' No single change above reaches it on its own — combine the levers to see what it takes.'}
        </p>
      )}
      {breakEven?.alreadyAbove && (
        <p className="text-[11px] text-[#3D4A57] leading-snug">
          Your current normalised estimate is already{' '}
          <strong className="text-[#1E7A46]">
            {formatMarks(Math.abs(breakEven.gapToThreshold))} marks above
          </strong>{' '}
          the estimated cutoff for your zone and category. Use the levers to see how much margin
          extra accuracy would add.
        </p>
      )}

      {!cutoff && (
        <p className="text-[11px] font-semibold text-[#7A3E0A] bg-[#FFF7EF] border border-[#F0C9A8] rounded-xl px-3 py-2.5 leading-snug">
          Select your RRB zone above to see the cutoff verdict for your zone and category.
          Cutoff is decided zone-wise in RRB recruitment; All India rank is for comparison only.
        </p>
      )}

      {/* Rank estimate / honest fallback */}
      {rankEstimate ? (
        <p className="text-[11px] text-[#3D4A57] leading-snug flex items-start gap-1.5">
          <Trophy className="w-3.5 h-3.5 text-[#C24E0A] shrink-0 mt-px" />
          <span>
            Estimated shift rank moves from #{rankEstimate.currentRank.toLocaleString('en-IN')} to
            about #{rankEstimate.projectedRank.toLocaleString('en-IN')} of{' '}
            {rankEstimate.totalInShift.toLocaleString('en-IN')}
            {rankEstimate.rankGain > 0
              ? ` — roughly ${rankEstimate.rankGain.toLocaleString('en-IN')} places`
              : ''}
            . Estimated from the score distribution of students who checked this shift; your
            official rank is decided by RRB.
          </span>
        </p>
      ) : (
        <p className="text-[11px] text-[#5B6570] leading-snug">
          {!sim.hasRankReport
            ? 'Rank and cutoff comparison will appear once your shift rank is loaded. The score change above is exact under your marking scheme.'
            : sim.distributionIsEstimated
              ? 'A projected rank is not shown yet because this shift does not have enough checked students for a real score distribution.'
              : 'A projected rank needs more checked students in your shift.'}
        </p>
      )}
    </section>
  );
}
