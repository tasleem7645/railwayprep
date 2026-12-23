/**
 * Advanced result analysis: guess analysis, likely error reasons and
 * what-if scenarios. Pure functions over data the attempt actually
 * recorded (answers, Sure/Guess confidence marks, per-question time).
 * Nothing here invents data: categories are labelled "likely" and
 * scenarios that depend on unknowable outcomes are either omitted or
 * clearly flagged as estimates.
 */

import { exactNegativeMarks } from './testScoring.js';

const round2 = (n) => Math.round(n * 100) / 100;

function idealSeconds(question = {}) {
  const sec = String(question.section || question.subject || '').toLowerCase();
  if (
    sec.includes('math') ||
    sec.includes('quant') ||
    sec.includes('arith') ||
    sec.includes('reason') ||
    sec.includes('intel')
  ) {
    return 54;
  }
  return 36;
}

function emptyBucket() {
  return { attempted: 0, correct: 0, wrong: 0, accuracy: null, netMarks: 0 };
}

export function computeAdvancedResultAnalysis({
  questions = [],
  answers = {},
  confidence = {},
  questionTimes = {},
  positiveMarks = 1,
  negativeMarks = 1 / 3,
} = {}) {
  const qs = Array.isArray(questions) ? questions : [];
  const pos = Number(positiveMarks) > 0 ? Number(positiveMarks) : 1;
  const neg = Number(negativeMarks) >= 0 ? exactNegativeMarks(negativeMarks) : 1 / 3;
  const total = qs.length;

  const sure = emptyBucket();
  const guess = emptyBucket();
  let unmarkedAttempted = 0;
  let correctCount = 0;
  let wrongCount = 0;
  let skippedCount = 0;

  // Wrong count per topic, for the repeated-topic concept-gap signal.
  const topicWrong = {};
  qs.forEach((q) => {
    const ans = answers[q.id];
    if (ans !== undefined && ans !== q.correctIndex) {
      const key = `${q.section || q.subject || ''}::${q.topic || q.chapter || ''}`;
      topicWrong[key] = (topicWrong[key] || 0) + 1;
    }
  });

  const categories = {
    concept_gap: {
      id: 'concept_gap',
      label: 'Likely concept gap',
      description:
        'Wrong after spending real time, or wrong again in the same topic. Revise these chapters first.',
      items: [],
    },
    slip: {
      id: 'slip',
      label: 'Possible calculation / reading slip',
      description:
        'Answered very fast and wrong. Slowing down for a final check can recover these marks.',
      items: [],
    },
    guess_wrong: {
      id: 'guess_wrong',
      label: 'Guesses that went wrong',
      description:
        'Questions you marked as Guess that turned out wrong, so negative marking applied.',
      items: [],
    },
    skipped_time_pressure: {
      id: 'skipped_time_pressure',
      label: 'Likely skipped under time pressure',
      description:
        'Unattempted questions clustered near the end of the paper, where time usually runs out.',
      items: [],
    },
    other: {
      id: 'other',
      label: 'Other marks lost',
      description: 'Wrong or skipped questions the recorded data cannot explain confidently.',
      items: [],
    },
  };

  const lateStartIndex = Math.floor(total * 0.75);
  let lateSkips = 0;
  qs.forEach((q, idx) => {
    if (answers[q.id] === undefined && idx >= lateStartIndex) lateSkips += 1;
  });
  // Only claim time pressure when skips genuinely cluster at the end.
  const claimTimePressureSkips = lateSkips >= 2;

  qs.forEach((q, idx) => {
    const ans = answers[q.id];
    const conf = confidence?.[q.id];
    const seconds = Math.max(0, Math.round(Number(questionTimes?.[q.id] || 0)));
    const item = {
      id: q.id,
      qNo: idx + 1,
      seconds,
      section: q.section || q.subject || '',
      topic: q.topic || q.chapter || '',
      confidence: conf === 'guess' || conf === 'sure' ? conf : null,
    };

    if (ans === undefined) {
      skippedCount += 1;
      if (claimTimePressureSkips && idx >= lateStartIndex) {
        categories.skipped_time_pressure.items.push(item);
      } else {
        categories.other.items.push(item);
      }
      return;
    }

    const isCorrect = ans === q.correctIndex;
    if (isCorrect) correctCount += 1;
    else wrongCount += 1;

    if (conf === 'sure' || conf === 'guess') {
      const bucket = conf === 'sure' ? sure : guess;
      bucket.attempted += 1;
      if (isCorrect) bucket.correct += 1;
      else bucket.wrong += 1;
    } else {
      unmarkedAttempted += 1;
    }

    if (isCorrect) return;

    const topicKey = `${q.section || q.subject || ''}::${q.topic || q.chapter || ''}`;
    if (conf === 'guess') {
      categories.guess_wrong.items.push(item);
    } else if (seconds > 0 && seconds <= 12) {
      categories.slip.items.push(item);
    } else if (
      seconds >= Math.round(idealSeconds(q) * 1.15) ||
      (q.topic || q.chapter ? topicWrong[topicKey] >= 2 : false)
    ) {
      categories.concept_gap.items.push(item);
    } else {
      categories.other.items.push(item);
    }
  });

  [sure, guess].forEach((bucket) => {
    bucket.accuracy =
      bucket.attempted > 0 ? Math.round((bucket.correct / bucket.attempted) * 100) : null;
    bucket.netMarks = round2(bucket.correct * pos - bucket.wrong * neg);
  });

  const actualScore = round2(correctCount * pos - wrongCount * neg);
  const hasConfidenceData = sure.attempted + guess.attempted > 0;
  // Accuracy a guess must beat for guessing to pay off under this scheme.
  const guessBreakEvenPct = Math.round((neg / (pos + neg)) * 100);

  let advice = null;
  if (guess.attempted > 0) {
    if (guess.netMarks > 0) {
      advice = `Guessing helped you in this test: your ${guess.attempted} marked guess${guess.attempted === 1 ? '' : 'es'} added ${guess.netMarks} net marks. Keep guessing only where you can eliminate options.`;
    } else if (guess.netMarks < 0) {
      advice = `Guessing hurt you in this test: your ${guess.attempted} marked guess${guess.attempted === 1 ? '' : 'es'} cost ${Math.abs(guess.netMarks)} net marks. With -${neg} negative marking, a guess needs better than ${guessBreakEvenPct}% accuracy to pay off.`;
    } else {
      advice = `Your marked guesses broke even in this test. With -${neg} negative marking, a guess needs better than ${guessBreakEvenPct}% accuracy to pay off.`;
    }
  } else if (hasConfidenceData) {
    advice =
      'You marked answers as Sure but took no marked guesses. Marking guesses next time will show whether guessing helps or hurts your score.';
  }

  const errorReasons = Object.values(categories)
    .filter((c) => c.items.length > 0)
    .map((c) => {
      // Marks at stake versus answering correctly: a wrong answer loses
      // the positive mark and pays the penalty; a skip only misses the mark.
      const marksAtStake = c.items.reduce((sum, item) => {
        const wasAttempted = answers[item.id] !== undefined;
        return sum + (wasAttempted ? pos + neg : pos);
      }, 0);
      return { ...c, count: c.items.length, marksAtStake: round2(marksAtStake) };
    })
    .sort((a, b) => b.marksAtStake - a.marksAtStake);

  const slipWrongCount = categories.slip.items.length;
  const whatIf = [];

  if (guess.attempted > 0) {
    const score = round2(actualScore - guess.netMarks);
    whatIf.push({
      id: 'skip_guesses',
      label: 'If you had skipped all marked guesses',
      score,
      delta: round2(score - actualScore),
      estimate: false,
      note: 'Exact, from your marked guesses and the marking scheme.',
    });
  }

  if (slipWrongCount > 0) {
    const score = round2(actualScore + slipWrongCount * neg);
    whatIf.push({
      id: 'skip_slips',
      label: 'If likely slip answers had been skipped',
      score,
      delta: round2(score - actualScore),
      estimate: false,
      note: 'Hindsight check: skipping those very fast wrong answers would have saved the negative marks.',
    });
  }

  if (skippedCount > 0 && guess.attempted >= 3) {
    const guessAccuracy = guess.correct / guess.attempted;
    const expectedGain = skippedCount * (guessAccuracy * pos - (1 - guessAccuracy) * neg);
    const score = round2(actualScore + expectedGain);
    whatIf.push({
      id: 'attempt_skipped',
      label: 'If skipped questions were attempted at your guess accuracy',
      score,
      delta: round2(score - actualScore),
      estimate: true,
      note: `Estimate only: assumes the ${skippedCount} skipped questions would have matched your ${guess.accuracy}% guess accuracy. Real outcomes vary.`,
    });
  }

  return {
    actualScore,
    correctCount,
    wrongCount,
    skippedCount,
    positiveMarks: pos,
    negativeMarks: neg,
    guessAnalysis: {
      hasConfidenceData,
      sure,
      guess,
      unmarkedAttempted,
      guessBreakEvenPct,
      advice,
    },
    errorReasons,
    whatIf,
  };
}
