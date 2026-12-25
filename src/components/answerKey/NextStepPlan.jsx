import React, { useMemo } from 'react';
import {
  ArrowRight,
  BookOpen,
  CalendarCheck2,
  CheckCircle2,
  Sparkles,
  Target,
  TrendingDown,
} from 'lucide-react';
import { trackEvent } from '../../analytics';

/**
 * Next-Step Plan — turns this paper's weak topics into a short, ordered
 * action plan with one-tap links to AI Personal Mock, Smart Notes and the
 * Daily Quiz.
 *
 * Props contract (all data already exists in AnswerKeyCheckerPanel):
 *   result            Parsed answer-key result (utils/answerKeyParser.js):
 *                     { wrong, unattempted, weakestSection,
 *                       positivePerCorrect, negativePerWrong,
 *                       sections: [{ name, total, correct, wrong, bonus,
 *                                    unattempted, accuracy, isQualifying }],
 *                       subjectBreakdown: same shape | null }
 *                     `subjectBreakdown` (Maths / Reasoning / General Science /
 *                     GA / Current Affairs / Professional Ability / Quant &
 *                     Reasoning Mix) is used when present — it exists when
 *                     Digialm lumps the paper into one section; otherwise the
 *                     paper's own sections are used. Qualifying Part B
 *                     sections are excluded: they are pass/fail, not merit.
 *   onNavigateRoute   Panel's route navigator (routeKey) => void. Links keep
 *                     real hrefs, so they also work without it (new tab,
 *                     SEO, middle-click) — same pattern as AnswerKeyFunnel.
 *   onStartWeakDrill  Optional. Panel's handleLaunchWeakDrill — launches a
 *                     15-question PYQ drill for result.weakestSection. When
 *                     passed, shown as an extra one-tap practice action.
 *
 * Routes used (verified in src/App.jsx / AnswerKeyFunnel):
 *   AI Personal Mock  /ai-personal-mock   (route key 'ai-personal-mock';
 *                     the view builds its mock from the student's tracked
 *                     weak topics — it takes no topic query parameter, so
 *                     none is invented here)
 *   Smart Notes       /notes/maths | /notes/reasoning | /notes/science |
 *                     /notes/general-awareness | /notes (fallback)
 *   Daily Quiz        /daily-quiz
 *
 * "Marks swing" per topic = wrong × (marks per correct + negative per
 * wrong): what those questions would have added if answered correctly
 * instead of wrongly, using this paper's own marking scheme. It is an
 * upper-bound illustration from this paper only, labelled as such.
 */

const NOTES_BY_TOPIC = [
  [/math|quant(?!.*reason)/i, { href: '/notes/maths', route: 'notes/maths', label: 'Maths Smart Notes' }],
  [/reason|intelligence/i, { href: '/notes/reasoning', route: 'notes/reasoning', label: 'Reasoning Smart Notes' }],
  [/science|physics|chemistry|biology/i, { href: '/notes/science', route: 'notes/science', label: 'Science Smart Notes' }],
  [/awareness|gk|current|general studies/i, { href: '/notes/general-awareness', route: 'notes/general-awareness', label: 'General Awareness Smart Notes' }],
];
const NOTES_FALLBACK = { href: '/notes', route: 'notes', label: 'Smart Notes' };

function notesForTopic(name) {
  // "Quant & Reasoning Mix" is the parser's mixed bucket — reasoning notes
  // are the closer fit, so check it before the maths pattern.
  if (/quant.*reason|reason.*quant/i.test(name)) {
    return { href: '/notes/reasoning', route: 'notes/reasoning', label: 'Reasoning Smart Notes' };
  }
  return NOTES_BY_TOPIC.find(([re]) => re.test(name))?.[1] || NOTES_FALLBACK;
}

export default function NextStepPlan({ result, onNavigateRoute = null, onStartWeakDrill = null }) {
  const weakTopics = useMemo(() => {
    if (!result) return [];
    const source =
      Array.isArray(result.subjectBreakdown) && result.subjectBreakdown.length > 0
        ? result.subjectBreakdown
        : Array.isArray(result.sections)
          ? result.sections.filter((s) => !s.isQualifying)
          : [];
    const pos = Number(result.positivePerCorrect) || 1;
    const neg = Number(result.negativePerWrong ?? 1 / 3);
    return source
      .filter((s) => s && (Number(s.wrong) > 0 || Number(s.unattempted) > 0))
      .map((s) => ({
        name: s.name,
        total: Number(s.total) || 0,
        correct: Number(s.correct) || 0,
        wrong: Number(s.wrong) || 0,
        unattempted: Number(s.unattempted) || 0,
        accuracy: Number.isFinite(Number(s.accuracy)) ? Number(s.accuracy) : null,
        marksSwing: Number((Number(s.wrong) * (pos + neg)).toFixed(2)),
        notes: notesForTopic(String(s.name || '')),
      }))
      .sort((a, b) => b.wrong - a.wrong || (a.accuracy ?? 100) - (b.accuracy ?? 100))
      .slice(0, 3);
  }, [result]);

  if (!result) return null;
  // Manual-score results have no section data — nothing honest to plan from.
  const hasBreakdown =
    (Array.isArray(result.subjectBreakdown) && result.subjectBreakdown.length > 0) ||
    (Array.isArray(result.sections) && result.sections.length > 0);
  if (!hasBreakdown) return null;

  const go = (route, action) => (e) => {
    trackEvent('answer_key_next_step_click', { action, route });
    if (onNavigateRoute && !e.metaKey && !e.ctrlKey) {
      e.preventDefault();
      onNavigateRoute(route);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const weakest = weakTopics[0] || null;
  const totalWrong = Number(result.wrong) || 0;

  return (
    <section
      aria-label="Your next-step plan"
      className="min-w-0 rounded-2xl border border-[#DFE3E8] dark:border-[#252B3B] bg-white dark:bg-[#141822] p-4 shadow-sm sm:p-5"
    >
      <h3 className="flex items-center gap-2 text-base font-bold text-[#102A43] sm:text-lg">
        <Target className="h-5 w-5 shrink-0 text-[#C24E0A]" aria-hidden="true" />
        Your Next-Step Plan
      </h3>
      <p className="mt-1 text-sm leading-relaxed text-[#5B6570]">
        {weakest
          ? `Based on this paper, ${weakest.name} cost you the most. Work through these steps in order — each one is a single tap.`
          : 'You did not lose marks to wrong or skipped questions in this paper. Keep the level up with the steps below.'}
      </p>

      {/* Weak topics from this paper */}
      {weakTopics.length > 0 ? (
        <ul className="mt-3 space-y-2">
          {weakTopics.map((topic, i) => (
            <li
              key={topic.name}
              className="rounded-lg border border-[#DFE3E8] bg-[#F7F9FB] px-3.5 py-3"
            >
              <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                <span className="flex items-center gap-1.5 text-sm font-bold text-[#102A43]">
                  <TrendingDown className="h-4 w-4 shrink-0 text-[#BE123C]" aria-hidden="true" />
                  {i + 1}. {topic.name}
                </span>
                {topic.accuracy !== null && (
                  <span className="rounded-full bg-white dark:bg-[#141822] px-2 py-0.5 text-[11px] font-bold text-[#5B6570] dark:text-[#94A3B8]">
                    {topic.accuracy}% accuracy
                  </span>
                )}
              </div>
              <p className="mt-1 text-[13px] leading-5 text-[#5B6570]">
                {topic.wrong > 0 && (
                  <>
                    <strong className="text-[#BE123C]">{topic.wrong} wrong</strong>
                    {topic.total > 0 && <> of {topic.total} questions</>}
                    {topic.marksSwing > 0 && (
                      <> — up to {topic.marksSwing} marks swing in this paper if these had been correct</>
                    )}
                    {'. '}
                  </>
                )}
                {topic.unattempted > 0 && (
                  <>
                    <strong className="text-[#C24E0A]">{topic.unattempted} skipped</strong>
                    {topic.wrong === 0 && topic.total > 0 && <> of {topic.total} questions</>}
                    {' — revise the basics so these become attemptable.'}
                  </>
                )}
              </p>
              <a
                href={topic.notes.href}
                onClick={go(topic.notes.route, 'notes')}
                className="mt-2 inline-flex min-h-[44px] items-center gap-1.5 rounded-lg border border-[#DFE3E8] dark:border-[#252B3B] bg-white dark:bg-[#141822] px-3.5 py-2 text-sm font-bold text-[#102A43] dark:text-[#F8FAFC] hover:bg-[#F7F9FB] dark:hover:bg-[#1B2230]"
              >
                <BookOpen className="h-4 w-4 text-[#1D6FB8]" aria-hidden="true" />
                Revise {topic.name} — {topic.notes.label}
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </a>
            </li>
          ))}
        </ul>
      ) : (
        <p className="mt-3 flex items-start gap-1.5 rounded-lg border border-[#DFE3E8] bg-[#ECFDF5] px-3.5 py-3 text-sm leading-relaxed text-[#102A43]">
          <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#1E7A46]" aria-hidden="true" />
          No weak topic stands out in this paper. The plan below keeps your accuracy
          and speed sharp for the next stage.
        </p>
      )}

      {/* Ordered one-tap actions */}
      <ol className="mt-4 space-y-2">
        <li>
          <a
            href="/ai-personal-mock"
            onClick={go('ai-personal-mock', 'ai_personal_mock')}
            className="flex min-h-[52px] items-center gap-3 rounded-lg bg-[#C24E0A] px-4 py-3 text-white hover:bg-[#B34A08]"
          >
            <Sparkles className="h-5 w-5 shrink-0" aria-hidden="true" />
            <span className="min-w-0 flex-1">
              <span className="block text-sm font-bold">
                Step 1 — Take an AI Personal Mock
              </span>
              <span className="block text-[13px] leading-5 opacity-90">
                A mock built around your weak topics
                {weakest ? `, starting with ${weakest.name}` : ''}, from official
                previous-year questions.
              </span>
            </span>
            <ArrowRight className="h-5 w-5 shrink-0" aria-hidden="true" />
          </a>
        </li>
        <li>
          <a
            href={weakest ? weakest.notes.href : '/notes'}
            onClick={go(weakest ? weakest.notes.route : 'notes', 'notes_step')}
            className="flex min-h-[52px] items-center gap-3 rounded-lg border border-[#DFE3E8] dark:border-[#252B3B] bg-white dark:bg-[#141822] px-4 py-3 text-[#102A43] dark:text-[#F8FAFC] hover:bg-[#F7F9FB] dark:hover:bg-[#1B2230]"
          >
            <BookOpen className="h-5 w-5 shrink-0 text-[#1D6FB8]" aria-hidden="true" />
            <span className="min-w-0 flex-1">
              <span className="block text-sm font-bold">
                Step 2 — Revise {weakest ? weakest.name : 'your subjects'} in Smart Notes
              </span>
              <span className="block text-[13px] leading-5 text-[#5B6570]">
                Short, exam-focused notes and tricks for exactly the topics this
                paper exposed.
              </span>
            </span>
            <ArrowRight className="h-5 w-5 shrink-0" aria-hidden="true" />
          </a>
        </li>
        <li>
          <a
            href="/daily-quiz"
            onClick={go('daily-quiz', 'daily_quiz')}
            className="flex min-h-[52px] items-center gap-3 rounded-lg border border-[#DFE3E8] dark:border-[#252B3B] bg-white dark:bg-[#141822] px-4 py-3 text-[#102A43] dark:text-[#F8FAFC] hover:bg-[#F7F9FB] dark:hover:bg-[#1B2230]"
          >
            <CalendarCheck2 className="h-5 w-5 shrink-0 text-[#1E7A46]" aria-hidden="true" />
            <span className="min-w-0 flex-1">
              <span className="block text-sm font-bold">
                Step 3 — Keep the streak with today&apos;s Daily Quiz
              </span>
              <span className="block text-[13px] leading-5 text-[#5B6570]">
                Ten fresh questions a day keeps speed and current affairs warm
                while you wait for the result.
              </span>
            </span>
            <ArrowRight className="h-5 w-5 shrink-0" aria-hidden="true" />
          </a>
        </li>
      </ol>

      {onStartWeakDrill && totalWrong > 0 && result.weakestSection && (
        <button
          type="button"
          onClick={() => {
            trackEvent('answer_key_next_step_click', { action: 'weak_drill' });
            onStartWeakDrill();
          }}
          className="mt-2 flex min-h-[52px] w-full cursor-pointer items-center gap-3 rounded-lg border border-[#F0C9A8] bg-[#FFF7F2] px-4 py-3 text-left text-[#102A43] hover:bg-[#FFEFE5]"
        >
          <Target className="h-5 w-5 shrink-0 text-[#C24E0A]" aria-hidden="true" />
          <span className="min-w-0 flex-1">
            <span className="block text-sm font-bold">
              Or drill {result.weakestSection} now — 15-question PYQ test
            </span>
            <span className="block text-[13px] leading-5 text-[#5B6570]">
              Official previous-year questions from your weakest section, in a
              timed CBT.
            </span>
          </span>
          <ArrowRight className="h-5 w-5 shrink-0" aria-hidden="true" />
        </button>
      )}

      <p className="mt-3 text-[13px] leading-5 text-[#5B6570]">
        This plan is based only on this one paper, so treat it as a starting point —
        your AI Personal Mock keeps refining it from every test you attempt.
      </p>
    </section>
  );
}
