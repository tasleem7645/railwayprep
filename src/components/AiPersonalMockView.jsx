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
import DailyCrossPromoStrip from './DailyCrossPromoStrip';

/**
 * AI Personal Mock setup page in Flagship Option 3 Studio layout (Paper Light +
 * Cool Midnight Dark Mode). Smartly weights official PYQs from topic accuracy
 * or builds a balanced diagnostic mock with zero login required.
 */

const SIZE_META = {
  10: { label: 'Quick', minutes: 10, desc: 'Rapid accuracy pulse' },
  25: { label: 'Standard', minutes: 23, desc: 'Recommended · Balanced CBT' },
  50: { label: 'Deep', minutes: 45, desc: 'Full-stamina weakness drill' },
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
    <div className="min-h-screen bg-[#FAF9F6] dark:bg-[#0B0E14] text-[#111827] dark:text-[#F8FAFC] transition-colors">
      <div className="w-full max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-9 space-y-6">
        {/* Charcoal Hero Masthead */}
        <section className="rp-keep-dark rounded-3xl border border-[#2A303E] bg-gradient-to-br from-[#181B22] via-[#1E232F] to-[#252936] p-6 sm:p-8 text-white shadow-sm">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#EA580C] px-3 py-1 text-[11px] font-black uppercase tracking-wider text-white">
              <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
              {isDiagnostic ? 'Diagnostic Engine' : 'Adaptive Weakness Engine'}
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 border border-white/15 px-3 py-1 text-[11px] font-bold text-[#4ADE80]">
              Free · Zero Login Required
            </span>
          </div>

          <h1 className="mt-4 font-display text-[26px] sm:text-[36px] font-black tracking-tight text-white leading-[1.14]">
            {isDiagnostic
              ? 'Start with a balanced diagnostic, then every mock targets your weak topics'
              : 'A custom CBT paper built around your weak topics'}
          </h1>
          <p className="mt-3 text-[14.5px] sm:text-[15.5px] leading-relaxed text-slate-300 max-w-3xl">
            {isDiagnostic ? (
              <>
                We do not have enough of your attempt history yet, so this first mock balances
                Mathematics, Reasoning, General Awareness and General Science. Your result maps your baseline
                so the next paper automatically boosts weak chapters.
              </>
            ) : (
              <>
                Questions are curated dynamically from official previous-year shifts using your topic
                accuracy, mistake notebook and unseen chapters — keeping section ratios balanced like real RRB CBTs.
              </>
            )}
          </p>

          <ul className="mt-5 flex flex-wrap gap-3 text-[12.5px] font-bold text-slate-200">
            <li className="inline-flex items-center gap-1.5 rounded-xl bg-white/5 border border-white/10 px-3 py-1.5">
              <CheckCircle2 className="w-4 h-4 text-[#4ADE80]" aria-hidden="true" /> Free with signup
            </li>
            <li className="inline-flex items-center gap-1.5 rounded-xl bg-white/5 border border-white/10 px-3 py-1.5">
              <ShieldCheck className="w-4 h-4 text-[#EA580C]" aria-hidden="true" /> Official PYQs · +1 / −1/3 marking
            </li>
            <li className="inline-flex items-center gap-1.5 rounded-xl bg-white/5 border border-white/10 px-3 py-1.5">
              <Clock className="w-4 h-4 text-[#38BDF8]" aria-hidden="true" /> Full CBT timer &amp; bilingual toggle
            </li>
          </ul>
        </section>

        {/* Option 3 62/38 Studio Workbench */}
        <div className="grid grid-cols-1 lg:grid-cols-[1.45fr_1fr] gap-5 items-start">
          {/* Left Column: Targeted Weakness Allocation + How It Works */}
          <div className="space-y-5">
            <section
              aria-label={isDiagnostic ? 'How the diagnostic works' : 'Your weak topics'}
              className="rounded-2xl border border-[#DFE3E8] dark:border-[#252B3B] bg-white dark:bg-[#141822] p-5 sm:p-6 shadow-xs"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="font-display text-lg sm:text-xl font-black text-[#111827] dark:text-[#F8FAFC] flex items-center gap-2">
                  <Target className="w-5 h-5 text-[#EA580C]" aria-hidden="true" />
                  {isDiagnostic ? 'Why start with a diagnostic?' : `Targeted Weakness Allocation (${size} Qs)`}
                </h2>
                <span className="rounded-full bg-[#DCFCE7] dark:bg-emerald-950/60 border border-[#86EFAC] dark:border-emerald-700/60 px-2.5 py-0.5 text-[10.5px] font-black text-[#15803D] dark:text-[#4ADE80]">
                  {isDiagnostic ? 'Balanced Baseline' : 'AI Weighted'}
                </span>
              </div>

              {isDiagnostic ? (
                <p className="mt-3 text-[14px] leading-relaxed text-[#475569] dark:text-[#94A3B8]">
                  Personalisation relies on real scores, not guesses. Attempt this balanced mock — or any CBT test / PYQ
                  chapter on RailwayPrep — and your per-topic accuracy is stored on this device. From then on,
                  weakest chapters automatically receive higher weightage here.
                  {profile && Number(profile.totalAnswered || 0) > 0
                    ? ` You have answered ${profile.totalAnswered} question${profile.totalAnswered === 1 ? '' : 's'} so far; a few more will unlock full personalisation.`
                    : ''}
                </p>
              ) : weakTopics.length > 0 ? (
                <>
                  <p className="mt-2.5 text-[13.5px] leading-relaxed text-[#475569] dark:text-[#94A3B8]">
                    Based on <strong className="text-[#111827] dark:text-white">{profile.totalAnswered}</strong> answered questions
                    {profile.mistakeCount > 0
                      ? ` and ${profile.mistakeCount} entr${profile.mistakeCount === 1 ? 'y' : 'ies'} in your mistake notebook`
                      : ''}
                    , these chapters need priority focus:
                  </p>
                  <ul className="mt-3.5 flex flex-wrap gap-2">
                    {weakTopics.map((weak) => (
                      <li
                        key={`${weak.subject}::${weak.topic}`}
                        className="inline-flex items-center gap-2 rounded-full border border-orange-200 dark:border-orange-800/60 bg-orange-50/70 dark:bg-orange-950/30 px-3 py-1.5 text-[12.5px] font-bold text-[#111827] dark:text-[#F8FAFC]"
                      >
                        <span>{weak.topic}</span>
                        <span className="text-[#64748B] dark:text-[#94A3B8] text-[11px]">{weak.subject}</span>
                        <span className="rounded-full bg-white dark:bg-[#141822] border border-[#DFE3E8] dark:border-[#252B3B] px-2 py-0.5 text-[11px] font-black text-[#C24E0A] dark:text-[#FB923C]">
                          {weak.accuracy}%
                        </span>
                      </li>
                    ))}
                  </ul>
                </>
              ) : (
                <p className="mt-3 text-[14px] leading-relaxed text-[#475569] dark:text-[#94A3B8]">
                  Strong accuracy! No chapter is below your weak-topic threshold across {profile.totalAnswered} answered questions. This paper leans toward your lowest-scoring subjects and unseen shift questions.
                </p>
              )}

              {!isDiagnostic && focusRows.length > 0 && (
                <div className="mt-5 pt-4 border-t border-[#DFE3E8] dark:border-[#252B3B]">
                  <h3 className="text-[13px] font-black uppercase tracking-wider text-[#64748B] dark:text-[#94A3B8] flex items-center gap-2">
                    <BarChart3 className="w-4 h-4 text-[#EA580C]" aria-hidden="true" />
                    Subject Breakdown Preview ({size} Qs)
                  </h3>
                  <ul className="mt-3 space-y-3">
                    {focusRows.map((row) => {
                      const highAcc = row.accuracy !== null && row.accuracy >= 70;
                      return (
                        <li key={row.subject} className="space-y-1 text-[13px]">
                          <div className="flex items-center justify-between gap-2">
                            <span className="font-bold text-[#111827] dark:text-[#F8FAFC] truncate">{row.subject}</span>
                            <span className="font-extrabold tabular-nums text-[#475569] dark:text-[#94A3B8]">
                              ~{row.count} Qs
                              {row.accuracy !== null && (
                                <span className={`ml-1.5 ${highAcc ? 'text-[#16A34A] dark:text-[#4ADE80]' : 'text-[#EA580C]'}`}>
                                  · {row.accuracy}% accuracy
                                </span>
                              )}
                            </span>
                          </div>
                          <div className="h-2.5 rounded-full bg-[#FAF9F6] dark:bg-[#0B0E14] border border-[#DFE3E8] dark:border-[#252B3B] overflow-hidden">
                            <div
                              className={`h-full rounded-full ${highAcc ? 'bg-[#16A34A]' : 'bg-[#EA580C]'}`}
                              style={{ width: `${Math.round((row.count / maxFocusCount) * 100)}%` }}
                            />
                          </div>
                        </li>
                      );
                    })}
                  </ul>
                  <p className="mt-3 text-[11.5px] leading-relaxed text-[#64748B] dark:text-[#94A3B8]">
                    Approximate mix — final questions prioritize unseen shifts in open tests.
                  </p>
                </div>
              )}
            </section>

            {/* 3-Step Adaptive Loop */}
            <section
              aria-label="How it works"
              className="rounded-2xl border border-[#DFE3E8] dark:border-[#252B3B] bg-white dark:bg-[#141822] p-5 sm:p-6 shadow-xs"
            >
              <h2 className="font-display text-lg font-black text-[#111827] dark:text-[#F8FAFC]">How Adaptive Building Works</h2>
              <ol className="mt-4 grid grid-cols-1 sm:grid-cols-3 gap-4">
                {[
                  {
                    icon: Brain,
                    title: '1. Read Performance',
                    desc: 'Uses accuracy from mocks, PYQ practice & your mistake notebook.',
                  },
                  {
                    icon: Target,
                    title: '2. Prioritize Weaknesses',
                    desc: 'Boosts struggling chapters while capping any single subject.',
                  },
                  {
                    icon: TrendingUp,
                    title: '3. Track Before/After',
                    desc: 'Updates topic readiness right after submission for your next paper.',
                  },
                ].map((step) => (
                  <li key={step.title} className="rounded-xl bg-[#FAF9F6] dark:bg-[#0B0E14] border border-[#DFE3E8] dark:border-[#252B3B] p-4">
                    <span className="w-8 h-8 rounded-lg bg-orange-50 dark:bg-orange-950/50 border border-orange-200 dark:border-orange-800/60 flex items-center justify-center text-[#EA580C]">
                      <step.icon className="w-4 h-4" aria-hidden="true" />
                    </span>
                    <h3 className="mt-2.5 text-[14px] font-extrabold text-[#111827] dark:text-[#F8FAFC]">{step.title}</h3>
                    <p className="mt-1 text-[12.5px] leading-relaxed text-[#475569] dark:text-[#94A3B8]">{step.desc}</p>
                  </li>
                ))}
              </ol>

              {typeof onNavigateTab === 'function' && (
                <div className="mt-5 flex flex-wrap gap-2.5">
                  <button
                    type="button"
                    onClick={() => onNavigateTab('toughest-questions')}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-[#DFE3E8] dark:border-[#252B3B] bg-[#FAF9F6] dark:bg-[#0B0E14] hover:border-[#EA580C] px-4 py-2.5 text-[13px] font-extrabold text-[#111827] dark:text-[#F8FAFC] cursor-pointer transition-colors"
                  >
                    Toughest Shift Questions <ArrowRight className="w-4 h-4 text-[#EA580C]" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onNavigateTab('tools')}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-[#DFE3E8] dark:border-[#252B3B] bg-[#FAF9F6] dark:bg-[#0B0E14] hover:border-[#EA580C] px-4 py-2.5 text-[13px] font-extrabold text-[#111827] dark:text-[#F8FAFC] cursor-pointer transition-colors"
                  >
                    All 23 Aspirant Tools <ArrowRight className="w-4 h-4 text-[#EA580C]" />
                  </button>
                </div>
              )}
            </section>
          </div>

          {/* Right Sticky Column: Quick Mock Length Launcher (Option 3 Studio) */}
          <aside className="lg:sticky lg:top-20 space-y-4">
            <section
              aria-label="Configure your adaptive mock"
              className="rounded-2xl border border-[#DFE3E8] dark:border-[#252B3B] bg-white dark:bg-[#141822] p-5 sm:p-6 shadow-xs space-y-4"
            >
              <div>
                <h2 className="font-display text-lg font-black text-[#111827] dark:text-[#F8FAFC] flex items-center gap-2">
                  <Layers className="w-5 h-5 text-[#EA580C]" aria-hidden="true" />
                  Configure Adaptive Mock
                </h2>
                <p className="text-xs text-[#64748B] dark:text-[#94A3B8] mt-1">
                  Pick test length and launch straight into bilingual TCS CBT mode.
                </p>
              </div>

              <div className="space-y-2.5" role="radiogroup" aria-label="Number of questions">
                {PERSONAL_MOCK_SIZES.map((option) => {
                  const selected = size === option;
                  const meta = SIZE_META[option];
                  return (
                    <button
                      key={option}
                      type="button"
                      role="radio"
                      aria-checked={selected}
                      disabled={launching}
                      onClick={() => setSize(option)}
                      className={`w-full rounded-xl border p-3.5 text-left flex items-center justify-between gap-3 cursor-pointer transition-all disabled:opacity-60 ${
                        selected
                          ? 'border-2 border-[#EA580C] bg-orange-50/70 dark:bg-orange-950/25'
                          : 'border-[#DFE3E8] dark:border-[#252B3B] bg-[#FAF9F6] dark:bg-[#0B0E14] hover:border-[#EA580C]/60'
                      }`}
                    >
                      <div>
                        <div className="text-[14px] font-extrabold text-[#111827] dark:text-[#F8FAFC]">
                          {meta.label} · {option} Questions
                        </div>
                        <div className="text-[11.5px] font-semibold text-[#64748B] dark:text-[#94A3B8]">
                          {meta.desc} · {meta.minutes} mins
                        </div>
                      </div>
                      <span
                        className={`w-5 h-5 rounded-full border-2 flex items-center justify-center shrink-0 ${
                          selected
                            ? 'border-[#EA580C] bg-[#EA580C]'
                            : 'border-[#CBD5E1] dark:border-[#334155]'
                        }`}
                      >
                        {selected && <span className="w-2 h-2 rounded-full bg-white" />}
                      </span>
                    </button>
                  );
                })}
              </div>

              <button
                type="button"
                onClick={handleStart}
                disabled={launching}
                className="w-full min-h-[50px] inline-flex items-center justify-center gap-2 rounded-xl bg-[#EA580C] hover:bg-[#C24E0A] px-5 py-3 text-[15px] font-extrabold text-white cursor-pointer transition-colors disabled:opacity-70 shadow-xs"
              >
                {launching ? (
                  <>
                    <Loader2 className="w-5 h-5 animate-spin" aria-hidden="true" />
                    Building {size}-Q Paper…
                  </>
                ) : (
                  <>
                    <Play className="w-4 h-4" aria-hidden="true" />
                    Start {isDiagnostic ? 'Diagnostic' : 'Adaptive'} Mock ({size} Qs)
                    <ArrowRight className="w-4 h-4" aria-hidden="true" />
                  </>
                )}
              </button>

              <p className="text-center text-[11.5px] text-[#64748B] dark:text-[#94A3B8]">
                Hindi + English toggle inside CBT · +1 / −1/3 official marking.
              </p>

              {!user && typeof onOpenAuth === 'function' ? (
                <div className="rounded-xl border border-[#DFE3E8] dark:border-[#252B3B] bg-[#FAF9F6] dark:bg-[#0B0E14] p-3.5 space-y-2.5">
                  <p className="text-[12px] leading-relaxed text-[#475569] dark:text-[#94A3B8]">
                    <strong className="text-[#111827] dark:text-white">Free with a free account.</strong> Sign up once and your weak topics stay synced across devices.
                  </p>
                  <button
                    type="button"
                    onClick={onOpenAuth}
                    className="w-full inline-flex items-center justify-center gap-2 rounded-xl border border-[#DFE3E8] dark:border-[#252B3B] bg-white dark:bg-[#141822] hover:border-[#EA580C] px-4 py-2 text-[12.5px] font-extrabold text-[#111827] dark:text-[#F8FAFC] cursor-pointer transition-colors"
                  >
                    <LogIn className="w-4 h-4 text-[#EA580C]" aria-hidden="true" />
                    Sign in to Sync Progress
                  </button>
                </div>
              ) : user ? (
                <p className="inline-flex items-center gap-2 text-[12px] font-bold text-[#16A34A] dark:text-[#4ADE80]">
                  <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
                  Logged in — weak-topic telemetry syncs across devices.
                </p>
              ) : null}
            </section>
          </aside>
        </div>

        <DailyCrossPromoStrip onNavigateTab={onNavigateTab} />
      </div>
    </div>
  );
}
