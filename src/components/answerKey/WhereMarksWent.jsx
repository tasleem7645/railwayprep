import React, { useMemo } from 'react';
import {
  AlertTriangle,
  BarChart3,
  Bookmark,
  CheckCircle2,
  ShieldCheck,
  TrendingDown,
  XCircle,
} from 'lucide-react';
import { buildWhereMarksWent, formatMarks } from '../../utils/answerKeyInsights';

/**
 * WhereMarksWent — "Where Your Marks Went" breakdown for the Answer
 * Key Checker result screen.
 *
 * Props contract:
 *   result     (required) parseRrbAnswerKey output object, exactly as
 *              held by AnswerKeyCheckerPanel state. Manual-score
 *              results (correct/wrong === null) render nothing.
 *   className  (optional) extra classes for the outer card.
 *
 * Integration (parent, inside the result column):
 *   <WhereMarksWent result={result} />
 *
 * All figures come from utils/answerKeyInsights.buildWhereMarksWent —
 * exact marking-scheme arithmetic on the student's own counts. When a
 * meritSummary exists (ALP CBT-2) the breakdown covers the merit
 * sections only and says so; the qualifying section is summarised in
 * one line. Subject bars for single-section sheets use the parser's
 * keyword subject estimate and are labelled as estimated.
 */

const GAP_COLORS = {
  wrong: 'bg-[#BE123C]',
  skipped: 'bg-[#C24E0A]',
  unknown: 'bg-[#5B6570]',
  'bonus-excluded': 'bg-[#1D6FB8]',
};

function StatTile({ label, value, sub, valueClass = 'text-[#102A43]' }) {
  return (
    <div className="p-3 rounded-2xl bg-white dark:bg-[#141822] border border-[#DFE3E8] dark:border-[#252B3B] min-w-0">
      <div className="text-[10px] font-bold uppercase tracking-wide text-[#5B6570]">{label}</div>
      <div className={`text-base sm:text-lg font-black leading-tight ${valueClass}`}>{value}</div>
      {sub ? <div className="text-[10px] text-[#5B6570] leading-snug">{sub}</div> : null}
    </div>
  );
}

export default function WhereMarksWent({ result, className = '' }) {
  const data = useMemo(() => buildWhereMarksWent(result), [result]);
  if (!data) return null;

  const { scope, equation, gap, groups, groupKind, topLossGroup, negative, skipped, bonus, unknown, markedReview } =
    data;
  const maxGroupLoss = groups.reduce((m, g) => Math.max(m, g.marksLost), 0);

  return (
    <section
      aria-label="Where your marks went"
      className={`rounded-2xl shadow-sm bg-white dark:bg-[#141822] border border-[#DFE3E8] dark:border-[#252B3B] p-4 sm:p-6 min-w-0 space-y-4 ${className}`}
    >
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div className="min-w-0">
          <h3 className="text-sm sm:text-base font-black text-[#102A43] flex items-center gap-2">
            <TrendingDown className="w-4 h-4 text-[#BE123C] shrink-0" />
            <span>Where Your Marks Went</span>
          </h3>
          <p className="text-[11px] text-[#5B6570] mt-0.5">
            {scope.scope === 'merit'
              ? 'Merit sections only — this is the score your rank and cutoff are based on.'
              : 'An exact account of the gap between your score and full marks.'}
          </p>
        </div>
        <span className="px-2.5 py-1 rounded-lg bg-[#EEF5FC] border border-[#BFD9F2] text-[11px] font-bold text-[#1D6FB8] shrink-0">
          {formatMarks(equation.rawScore)} / {formatMarks(equation.maxMarks)} marks
        </span>
      </div>

      {/* Score equation */}
      <div className="grid grid-cols-2 min-[420px]:grid-cols-4 gap-2.5 text-center">
        <StatTile
          label="Marks earned"
          value={`+${formatMarks(equation.positiveMarks)}`}
          sub={`${scope.correct} correct${bonus.count > 0 && bonus.counted ? ` + ${bonus.count} dropped` : ''}`}
          valueClass="text-[#1E7A46]"
        />
        <StatTile
          label="Negative marking"
          value={`−${formatMarks(equation.negativePenalty)}`}
          sub={`${scope.wrong} wrong × ${formatMarks(negative.perWrong)}`}
          valueClass="text-[#BE123C]"
        />
        <StatTile
          label="Skipped"
          value={String(scope.unattempted)}
          sub={`${formatMarks(skipped.potentialMarks)} marks not attempted`}
          valueClass="text-[#C24E0A]"
        />
        <StatTile
          label="Accuracy"
          value={`${equation.accuracy}%`}
          sub={`Without wrong answers: ${formatMarks(equation.zeroGuessScore)}`}
        />
      </div>

      {/* Gap decomposition */}
      {gap.partsTotal > 0 && (
        <div className="space-y-2">
          <div className="flex flex-wrap items-baseline justify-between gap-1 text-xs">
            <span className="font-bold text-[#102A43]">
              The {formatMarks(gap.total)}-mark gap to full marks
            </span>
            <span className="text-[11px] text-[#5B6570]">Every mark accounted for</span>
          </div>
          <div
            className="flex w-full h-3.5 rounded-full overflow-hidden border border-[#DFE3E8] bg-[#EEF2F6]"
            role="img"
            aria-label={gap.parts
              .map((p) => `${p.label}: ${formatMarks(p.marks)} marks (${p.sharePct}%)`)
              .join('; ')}
          >
            {gap.parts
              .filter((p) => p.marks > 0)
              .map((p) => (
                <div
                  key={p.key}
                  className={`h-full ${GAP_COLORS[p.key] || 'bg-[#5B6570]'}`}
                  style={{ width: `${p.sharePct}%` }}
                />
              ))}
          </div>
          <ul className="space-y-1">
            {gap.parts.map((p) => (
              <li key={p.key} className="flex items-start gap-2 text-[11px] leading-snug">
                <span
                  className={`mt-1 w-2.5 h-2.5 rounded-sm shrink-0 ${GAP_COLORS[p.key] || 'bg-[#5B6570]'}`}
                  aria-hidden="true"
                />
                <span className="text-[#3D4A57]">
                  <strong className="text-[#102A43]">
                    {p.label} — {formatMarks(p.marks)} marks ({p.sharePct}%)
                  </strong>
                  <span className="block text-[#5B6570]">{p.detail}</span>
                </span>
              </li>
            ))}
          </ul>
          {gap.floorOffset > 0 && (
            <p className="text-[11px] text-[#5B6570]">
              Section scores are floored at zero before adding up, which returns{' '}
              {formatMarks(gap.floorOffset)} marks in your displayed total.
            </p>
          )}
        </div>
      )}

      {/* Section / subject bars */}
      {groups.length > 0 && (
        <div className="space-y-3 pt-1">
          <h4 className="text-xs font-bold text-[#102A43] flex items-center gap-2">
            <BarChart3 className="w-4 h-4 text-[#1D6FB8]" />
            <span>
              {groupKind === 'section'
                ? 'Marks lost by section'
                : 'Marks lost by subject (estimated from question text)'}
            </span>
          </h4>
          <div className="space-y-3">
            {groups.map((g) => (
              <div key={g.name} className="space-y-1.5">
                <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-0.5 text-xs">
                  <span className="font-bold text-[#102A43] min-w-0 break-words">{g.name}</span>
                  <span className="flex flex-wrap items-center gap-x-3 text-[11px]">
                    <span className="text-[#1E7A46] font-bold">{g.correct} correct</span>
                    <span className="text-[#BE123C] font-bold">
                      {g.wrong} wrong{g.negativeLoss > 0 ? ` (−${formatMarks(g.negativeLoss)})` : ''}
                    </span>
                    <span className="text-[#C24E0A] font-bold">{g.unattempted} skipped</span>
                    {g.accuracy != null && (
                      <span className="text-[#5B6570] font-bold">{g.accuracy}% accuracy</span>
                    )}
                  </span>
                </div>
                <div className="w-full h-2.5 rounded-full bg-[#EEF2F6] overflow-hidden border border-[#DFE3E8]">
                  <div
                    className="h-full rounded-full bg-[#BE123C] transition-all duration-300"
                    style={{
                      width: `${maxGroupLoss > 0 ? Math.max(2, (g.marksLost / maxGroupLoss) * 100) : 0}%`,
                    }}
                  />
                </div>
                <div className="text-[11px] text-[#5B6570]">
                  {formatMarks(g.marksLost)} marks lost here · scored {formatMarks(g.rawScore)} /{' '}
                  {formatMarks(g.maxMarks)}
                </div>
              </div>
            ))}
          </div>
          {topLossGroup && groups.length > 1 && (
            <p className="text-[11px] text-[#3D4A57] leading-snug">
              <strong className="text-[#102A43]">{topLossGroup.name}</strong> cost you the most —{' '}
              {formatMarks(topLossGroup.marksLost)} marks. Improving accuracy there moves your
              score faster than anywhere else.
            </p>
          )}
        </div>
      )}

      {/* Negative marking + skipped insight cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
        <div className="p-3 rounded-2xl bg-[#FFF1F2] border border-[#F5B8C4] space-y-1">
          <div className="text-xs font-bold text-[#BE123C] flex items-center gap-1.5">
            <XCircle className="w-3.5 h-3.5" />
            <span>Negative marking cost: {formatMarks(negative.totalLoss)} marks</span>
          </div>
          <p className="text-[11px] text-[#3D4A57] leading-snug">
            {negative.wrong === 0
              ? 'No wrong answers, so no penalty was deducted.'
              : `Skipping all ${negative.wrong} wrong answers would have scored ${formatMarks(equation.zeroGuessScore)} instead of ${formatMarks(equation.rawScore)}.`}
            {negative.guessBreakEvenPct != null && (
              <>
                {' '}
                With −{formatMarks(negative.perWrong)} per wrong answer, attempting pays off on
                average only when you are more than {negative.guessBreakEvenPct}% sure.
              </>
            )}
          </p>
        </div>

        <div className="p-3 rounded-2xl bg-[#FFF3EA] border border-[#F0C9A8] space-y-1">
          <div className="text-xs font-bold text-[#C24E0A] flex items-center gap-1.5">
            <CheckCircle2 className="w-3.5 h-3.5" />
            <span>
              {skipped.count} skipped · {formatMarks(skipped.potentialMarks)} marks untouched
            </span>
          </div>
          <p className="text-[11px] text-[#3D4A57] leading-snug">
            {skipped.count === 0
              ? 'You attempted every question in this section of the paper.'
              : skipped.expectedAtCurrentAccuracy != null
                ? `At your current ${equation.accuracy}% accuracy, attempting all of them would be worth about ${skipped.expectedAtCurrentAccuracy >= 0 ? '+' : ''}${formatMarks(skipped.expectedAtCurrentAccuracy)} marks on average (${formatMarks(skipped.perAttemptExpected)} per question) — an average, not a promise for any single question.`
                : 'Each skipped question was worth full marks with no penalty risk.'}
          </p>
        </div>
      </div>

      {/* Dropped / bonus clarity */}
      {bonus.count > 0 && (
        <div className="p-3 rounded-2xl bg-[#EEF5FC] border border-[#BFD9F2] space-y-1">
          <div className="text-xs font-bold text-[#1D6FB8] flex items-center gap-1.5">
            <ShieldCheck className="w-3.5 h-3.5" />
            <span>
              {bonus.count} dropped question{bonus.count === 1 ? '' : 's'} ·{' '}
              {formatMarks(bonus.marks)} marks
            </span>
          </div>
          <p className="text-[11px] text-[#3D4A57] leading-snug">
            {bonus.counted
              ? `Full marks for ${bonus.count === 1 ? 'this question are' : 'these questions are'} already included in your ${formatMarks(equation.rawScore)}, whether or not you attempted ${bonus.count === 1 ? 'it' : 'them'}. No negative marking applies to dropped questions.`
              : `These marks are not included in your score under the current marking setting. Counting them would take you to ${formatMarks(equation.rawScore + bonus.marks)}.`}
          </p>
        </div>
      )}

      {/* Marked-for-review split (only when the sheet carries status) */}
      {markedReview && (
        <div className="p-3 rounded-2xl bg-white dark:bg-[#141822] border border-[#DFE3E8] dark:border-[#252B3B] space-y-1">
          <div className="text-xs font-bold text-[#102A43] flex items-center gap-1.5">
            <Bookmark className="w-3.5 h-3.5 text-[#C24E0A]" />
            <span>Questions you marked for review: {markedReview.marked.total}</span>
          </div>
          <p className="text-[11px] text-[#3D4A57] leading-snug">
            Of the {markedReview.markedAttempted.total} you attempted after marking,{' '}
            {markedReview.markedAttempted.correct} were correct and{' '}
            {markedReview.markedAttempted.wrong} were wrong
            {markedReview.markedAttemptedAccuracy != null
              ? ` (${markedReview.markedAttemptedAccuracy}% accuracy, versus ${equation.accuracy}% overall)`
              : ''}
            .
            {markedReview.markedNegativeLoss > 0 &&
              ` The wrong ones cost ${formatMarks(markedReview.markedNegativeLoss)} marks in negative marking.`}
            {markedReview.marked.unattempted > 0 &&
              ` ${markedReview.marked.unattempted} marked question${markedReview.marked.unattempted === 1 ? ' was' : 's were'} left unattempted.`}
          </p>
        </div>
      )}

      {/* Qualifying section + unreadable-key honesty notes */}
      {scope.qualifying && (
        <p className="text-[11px] text-[#5B6570] leading-snug">
          {scope.qualifying.name} (qualifying, not counted above):{' '}
          <strong className={scope.qualifying.passed ? 'text-[#1E7A46]' : 'text-[#BE123C]'}>
            {formatMarks(scope.qualifying.score)} / {formatMarks(scope.qualifying.maxMarks)} (
            {scope.qualifying.pct}% · {scope.qualifying.passed ? 'qualified' : 'below the 35% qualifying mark'})
          </strong>
          .
        </p>
      )}
      {unknown.count > 0 && (
        <p className="text-[11px] text-[#BE123C] leading-snug flex items-start gap-1.5">
          <AlertTriangle className="w-3.5 h-3.5 shrink-0 mt-px" />
          <span>
            {unknown.count} attempted question{unknown.count === 1 ? '' : 's'} could not be scored
            because the correct-answer tag was not readable in your sheet, so this breakdown may
            understate your marks.
          </span>
        </p>
      )}
    </section>
  );
}
