import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowRight,
  BarChart3,
  Brain,
  CheckCircle2,
  Clock,
  Layers,
  Loader2,
  LogIn,
  Play,
  ShieldCheck,
  Sparkles,
  Target,
  TrendingUp,
} from 'lucide-react';
import { getPersonalMockProfile, PERSONAL_MOCK_SIZES } from '../utils/personalMockBuilder';

/**
 * AI Personal Mock setup page.
 * Smart selection from the student's own topic performance (mock stats, PYQ
 * attempts, mistake notebook). No history yet -> balanced Diagnostic Mock.
 * Free for everyone, no login needed; login only syncs progress.
 */

const SIZE_META = {
  10: { label: 'Quick', minutes: 10 },
  25: { label: 'Standard', minutes: 23 },
  50: { label: 'Deep', minutes: 45 },
};

function plannedFocus(profile, size) {
  const weakTopics = profile?.weakTopics || [];
  const subjectStats = (profile?.subjectStats || []).filter((s) => Number(s.total || 0) > 0);
  const subjects = [...new Set([...subjectStats.map((s) => s.subject), ...weakTopics.map((w) => w.subject)])];
  if (subjects.length === 0) return [];

  const weighted = subjects.map((subject) => {
    const stat = subjectStats.find((s) => s.subject === subject);
    const weakWeight = weakTopics
      .filter((w) => w.subject === subject)
      .reduce((sum, w) => sum + Math.max(0, 100 - Number(w.accuracy || 0)) / 40, 0);
    const subjectWeight = stat ? Math.max(0, 75 - Number(stat.accuracy || 0)) / 50 : 0;
    return { subject, weight: 1 + weakWeight + subjectWeight, accuracy: stat ? Number(stat.accuracy || 0) : null };
  });

  const totalWeight = weighted.reduce((sum, w) => sum + w.weight, 0) || 1;
  const rows = weighted
    .map((w) => ({ ...w, count: Math.max(1, Math.round((w.weight / totalWeight) * size)) }))
    .sort((a, b) => b.count - a.count);
  // Nudge rounding so the preview adds up to the chosen size.
  let diff = size - rows.reduce((sum, r) => sum + r.count, 0);
  for (let i = 0; diff !== 0 && rows.length > 0; i = (i + 1) % rows.length) {
    if (diff > 0) {
      rows[i].count += 1;
      diff -= 1;
    } else if (rows[i].count > 1) {
      rows[i].count -= 1;
      diff += 1;
    } else if (rows.every((r) => r.count <= 1)) {
      break;
    }
  }
  return rows;
}

export default function AiPersonalMockView({
  user = null,
  profile: profileProp = null,
  onStartPersonalMock,
  launching = false,
  onOpenAuth,
  onNavigateTab,
}) {
  const [profile, setProfile] = useState(profileProp);
  const [size, setSize] = useState(25);

  useEffect(() => {
    // Always read fresh on-device history on mount; the prop is only an
    // initial value so the page never shows stale weak topics.
    try {
      setProfile(getPersonalMockProfile());
    } catch {
      if (!profileProp) setProfile(null);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const isDiagnostic = !profile || profile.mode !== 'personal';
  const weakTopics = profile?.weakTopics || [];
  const focusRows = useMemo(
    () => (isDiagnostic ? [] : plannedFocus(profile, size)),
    [isDiagnostic, profile, size]
  );
  const maxFocusCount = Math.max(1, ...focusRows.map((r) => r.count));

  const handleStart = () => {
    if (launching || typeof onStartPersonalMock !== 'function') return;
    onStartPersonalMock(size);
  };

  return (
    <div className="w-full max-w-5xl mx-auto px-4 sm:px-6 py-8 sm:py-12">
      {/* Hero */}
      <section className="rounded-2xl border border-[#E3EAF2] bg-[#FFFFFF] shadow-[0_4px_18px_rgba(16,42,67,0.06)] p-6 sm:p-8">
        <p className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#FFFFFF] border border-[#E3EAF2] text-[12px] font-bold text-[#102A43]">
          <Sparkles className="w-3.5 h-3.5 text-[#C24E0A]" aria-hidden="true" />
          {isDiagnostic ? 'Diagnostic Mock' : 'AI Personal Mock'}
          <span className="text-[#5B6570] font-semibold">Free for everyone</span>
        </p>
        <h1 className="mt-4 text-[28px] sm:text-[36px] font-extrabold tracking-tight text-[#102A43] leading-[1.15]">
          {isDiagnostic
            ? 'Start with a balanced diagnostic, then every mock targets your weak topics'
            : 'A mock built around your weak topics, not a fixed paper'}
        </h1>
        <p className="mt-3.5 text-[15px] sm:text-base leading-relaxed text-[#3D4A57] max-w-3xl">
          {isDiagnostic ? (
            <>
              We do not have enough of your attempt history yet, so this first mock is balanced across
              Mathematics, Reasoning, General Awareness and General Science. Your result shows exactly
              where you stand — and your next mock will automatically focus on the topics you found hardest.
            </>
          ) : (
            <>
              Questions are smartly selected from official previous-year papers based on your own topic
              accuracy, mistake notebook and PYQ practice. Weak chapters come first, questions you have
              not seen before are preferred, and no single chapter dominates the paper.
            </>
          )}
        </p>
        <ul className="mt-5 flex flex-wrap gap-x-5 gap-y-2 text-[13px] font-semibold text-[#3D4A57]">
          <li className="inline-flex items-center gap-1.5">
            <CheckCircle2 className="w-4 h-4 text-[#C24E0A]" aria-hidden="true" /> No login needed to start
          </li>
          <li className="inline-flex items-center gap-1.5">
            <ShieldCheck className="w-4 h-4 text-[#C24E0A]" aria-hidden="true" /> Official PYQs only, +1 / −1/3 marking
          </li>
          <li className="inline-flex items-center gap-1.5">
            <Clock className="w-4 h-4 text-[#C24E0A]" aria-hidden="true" /> Full CBT timer and instant analysis
          </li>
        </ul>
      </section>

      {/* Weak topics / diagnostic explanation */}
      <section
        aria-label={isDiagnostic ? 'How the diagnostic works' : 'Your weak topics'}
        className="mt-5 rounded-2xl border border-[#E3EAF2] bg-[#FFFFFF] shadow-[0_4px_18px_rgba(16,42,67,0.06)] p-6 sm:p-8"
      >
        <h2 className="text-lg sm:text-xl font-extrabold tracking-tight text-[#102A43] flex items-center gap-2.5">
          <span className="w-9 h-9 rounded-[10px] bg-[#EFF5FB] flex items-center justify-center shrink-0">
            <Target className="w-5 h-5 text-[#102A43]" aria-hidden="true" />
          </span>
          {isDiagnostic ? 'Why a diagnostic first?' : 'Topics this mock will target'}
        </h2>

        {isDiagnostic ? (
          <p className="mt-3 text-[14px] sm:text-[15px] leading-relaxed text-[#3D4A57]">
            Personalisation needs real data, not guesses. Attempt this balanced mock — or any mock test or
            PYQ set on RailwayPrep — and your per-topic accuracy is recorded on this device. From then on,
            this page shows your weakest chapters and builds each mock around them.
            {profile && Number(profile.totalAnswered || 0) > 0
              ? ` You have answered ${profile.totalAnswered} question${profile.totalAnswered === 1 ? '' : 's'} so far; a few more will unlock full personalisation.`
              : ''}
          </p>
        ) : weakTopics.length > 0 ? (
          <>
            <p className="mt-3 text-[14px] sm:text-[15px] leading-relaxed text-[#3D4A57]">
              Based on {profile.totalAnswered} questions you have answered
              {profile.mistakeCount > 0
                ? ` and ${profile.mistakeCount} entr${profile.mistakeCount === 1 ? 'y' : 'ies'} in your mistake notebook`
                : ''}
              , these chapters need the most work right now:
            </p>
            <ul className="mt-4 flex flex-wrap gap-2.5">
              {weakTopics.map((weak) => (
                <li
                  key={`${weak.subject}::${weak.topic}`}
                  className="inline-flex items-center gap-2 rounded-full border border-[#E3EAF2] bg-[#FFF4EC] px-3.5 py-2 text-[13px] font-semibold text-[#102A43]"
                >
                  {weak.topic}
                  <span className="text-[#5B6570] font-medium">{weak.subject}</span>
                  <span className="rounded-full bg-[#FFFFFF] border border-[#E3EAF2] px-2 py-0.5 text-[12px] font-bold text-[#C24E0A]">
                    {weak.accuracy}% accuracy
                  </span>
                </li>
              ))}
            </ul>
          </>
        ) : (
          <p className="mt-3 text-[14px] sm:text-[15px] leading-relaxed text-[#3D4A57]">
            Good news — no chapter is currently below the weak-topic threshold in your{' '}
            {profile.totalAnswered} answered questions. This mock will lean toward your lowest-accuracy
            subjects and unseen questions to keep your preparation sharp.
          </p>
        )}

        {/* Subject mix preview */}
        {!isDiagnostic && focusRows.length > 0 && (
          <div className="mt-6">
            <h3 className="text-[14px] font-extrabold text-[#102A43] flex items-center gap-2">
              <BarChart3 className="w-4 h-4 text-[#C24E0A]" aria-hidden="true" />
              Planned focus for a {size}-question mock
            </h3>
            <ul className="mt-3 space-y-2.5">
              {focusRows.map((row) => (
                <li key={row.subject} className="flex items-center gap-3 text-[13px]">
                  <span className="w-36 sm:w-44 shrink-0 font-semibold text-[#102A43] truncate">{row.subject}</span>
                  <span className="flex-1 h-2.5 rounded-full bg-[#EFF5FB] overflow-hidden" aria-hidden="true">
                    <span
                      className="block h-full rounded-full bg-[#C24E0A]"
                      style={{ width: `${Math.round((row.count / maxFocusCount) * 100)}%` }}
                    />
                  </span>
                  <span className="w-24 shrink-0 text-right font-semibold text-[#3D4A57]">
                    ~{row.count} Qs{row.accuracy !== null ? ` · ${row.accuracy}%` : ''}
                  </span>
                </li>
              ))}
            </ul>
            <p className="mt-2.5 text-[12px] leading-relaxed text-[#5B6570]">
              Approximate mix — the final paper also depends on which unseen questions are available in the
              shifts open to you. Percentages show your current subject accuracy.
            </p>
          </div>
        )}
      </section>

      {/* Size selector + start */}
      <section
        aria-label="Choose mock size"
        className="mt-5 rounded-2xl border border-[#E3EAF2] bg-[#FFFFFF] shadow-[0_4px_18px_rgba(16,42,67,0.06)] p-6 sm:p-8"
      >
        <h2 className="text-lg sm:text-xl font-extrabold tracking-tight text-[#102A43] flex items-center gap-2.5">
          <span className="w-9 h-9 rounded-[10px] bg-[#EFF5FB] flex items-center justify-center shrink-0">
            <Layers className="w-5 h-5 text-[#102A43]" aria-hidden="true" />
          </span>
          Choose your mock size
        </h2>

        <div className="mt-5 grid grid-cols-3 gap-3" role="radiogroup" aria-label="Number of questions">
          {PERSONAL_MOCK_SIZES.map((option) => {
            const selected = size === option;
            return (
              <button
                key={option}
                type="button"
                role="radio"
                aria-checked={selected}
                disabled={launching}
                onClick={() => setSize(option)}
                className={`rounded-2xl border px-3 py-4 text-center transition-colors disabled:opacity-60 ${
                  selected
                    ? 'border-[#C24E0A] bg-[#FFF4EC]'
                    : 'border-[#E3EAF2] bg-[#FFFFFF] hover:border-[#C24E0A]'
                }`}
              >
                <span className="block text-[22px] sm:text-[26px] font-extrabold leading-none text-[#102A43]">
                  {option}
                </span>
                <span className="mt-1 block text-[12px] sm:text-[13px] font-bold text-[#102A43]">
                  {SIZE_META[option].label} · {option} Qs
                </span>
                <span className="mt-0.5 block text-[12px] font-medium text-[#5B6570]">
                  {SIZE_META[option].minutes} minutes
                </span>
              </button>
            );
          })}
        </div>

        <button
          type="button"
          onClick={handleStart}
          disabled={launching}
          className="mt-6 w-full inline-flex items-center justify-center gap-2.5 rounded-2xl bg-[#C24E0A] px-6 py-4 text-[16px] font-extrabold text-white shadow-[0_6px_18px_rgba(194,78,10,0.28)] transition-opacity disabled:opacity-70"
        >
          {launching ? (
            <>
              <Loader2 className="w-5 h-5 animate-spin" aria-hidden="true" />
              Preparing your {isDiagnostic ? 'diagnostic' : 'personal'} mock…
            </>
          ) : (
            <>
              <Play className="w-5 h-5" aria-hidden="true" />
              Start {isDiagnostic ? 'Diagnostic' : 'AI Personal'} Mock — {size} Questions
              <ArrowRight className="w-5 h-5" aria-hidden="true" />
            </>
          )}
        </button>
        <p className="mt-3 text-center text-[13px] leading-relaxed text-[#5B6570]">
          Bilingual (Hindi + English) CBT interface with the official +1 / −1/3 marking scheme.
        </p>

        {!user && typeof onOpenAuth === 'function' && (
          <div className="mt-5 flex flex-col sm:flex-row sm:items-center gap-3 rounded-2xl border border-[#E3EAF2] bg-[#EFF5FB] px-5 py-4">
            <p className="flex-1 text-[13px] sm:text-[14px] leading-relaxed text-[#3D4A57]">
              <strong className="text-[#102A43]">No login needed.</strong> Your weak topics are tracked on
              this device. Log in only if you want your progress synced across devices.
            </p>
            <button
              type="button"
              onClick={onOpenAuth}
              className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl border border-[#E3EAF2] bg-[#FFFFFF] px-4 py-2.5 text-[13px] font-extrabold text-[#102A43]"
            >
              <LogIn className="w-4 h-4 text-[#C24E0A]" aria-hidden="true" />
              Log in to sync
            </button>
          </div>
        )}
        {user && (
          <p className="mt-5 inline-flex items-center gap-2 text-[13px] font-semibold text-[#3D4A57]">
            <CheckCircle2 className="w-4 h-4 text-[#C24E0A]" aria-hidden="true" />
            You are logged in — your progress syncs across devices.
          </p>
        )}
      </section>

      {/* How it works */}
      <section
        aria-label="How it works"
        className="mt-5 rounded-2xl border border-[#E3EAF2] bg-[#FFFFFF] shadow-[0_4px_18px_rgba(16,42,67,0.06)] p-6 sm:p-8"
      >
        <h2 className="text-lg sm:text-xl font-extrabold tracking-tight text-[#102A43]">How it works</h2>
        <ol className="mt-5 grid grid-cols-1 sm:grid-cols-3 gap-5">
          <li>
            <span className="w-9 h-9 rounded-[10px] bg-[#EFF5FB] flex items-center justify-center">
              <Brain className="w-5 h-5 text-[#102A43]" aria-hidden="true" />
            </span>
            <h3 className="mt-3 text-[15px] font-extrabold text-[#102A43]">1. We read your performance</h3>
            <p className="mt-1.5 text-[13px] sm:text-[14px] leading-relaxed text-[#3D4A57]">
              Topic accuracy from your mocks, PYQ practice and mistake notebook shows exactly which
              chapters are pulling your score down.
            </p>
          </li>
          <li>
            <span className="w-9 h-9 rounded-[10px] bg-[#EFF5FB] flex items-center justify-center">
              <Target className="w-5 h-5 text-[#102A43]" aria-hidden="true" />
            </span>
            <h3 className="mt-3 text-[15px] font-extrabold text-[#102A43]">2. Smart selection builds your paper</h3>
            <p className="mt-1.5 text-[13px] sm:text-[14px] leading-relaxed text-[#3D4A57]">
              Weak chapters get the highest weight, unseen questions are preferred, and each chapter is
              capped so the mock stays balanced like a real shift.
            </p>
          </li>
          <li>
            <span className="w-9 h-9 rounded-[10px] bg-[#EFF5FB] flex items-center justify-center">
              <TrendingUp className="w-5 h-5 text-[#102A43]" aria-hidden="true" />
            </span>
            <h3 className="mt-3 text-[15px] font-extrabold text-[#102A43]">3. See improvement, repeat</h3>
            <p className="mt-1.5 text-[13px] sm:text-[14px] leading-relaxed text-[#3D4A57]">
              Your result compares each weak topic before and after this mock. Every attempt updates your
              profile, so the next mock adapts again.
            </p>
          </li>
        </ol>

        {typeof onNavigateTab === 'function' && (
          <div className="mt-6 flex flex-wrap gap-3">
            <button
              type="button"
              onClick={() => onNavigateTab('mock-tests')}
              className="inline-flex items-center gap-2 rounded-xl border border-[#E3EAF2] bg-[#FFFFFF] px-4 py-2.5 text-[13px] font-extrabold text-[#102A43]"
            >
              Browse full mock tests
              <ArrowRight className="w-4 h-4 text-[#C24E0A]" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => onNavigateTab('pyq-explorer')}
              className="inline-flex items-center gap-2 rounded-xl border border-[#E3EAF2] bg-[#FFFFFF] px-4 py-2.5 text-[13px] font-extrabold text-[#102A43]"
            >
              Practise PYQs by chapter
              <ArrowRight className="w-4 h-4 text-[#C24E0A]" aria-hidden="true" />
            </button>
          </div>
        )}
      </section>
    </div>
  );
}
