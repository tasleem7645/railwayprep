import React from 'react';
import { Zap, Clock, Users, ArrowRight, Award, Flame, Newspaper } from 'lucide-react';
import { getCurrentAffairsEntries, formatEntryDate } from '../data/currentAffairsData';

export default function DailyQuizCard({ onStartMock, onOpenCurrentAffairs, studyStreak = null }) {
  const todayIst = new Date().toLocaleDateString('en-CA', { timeZone: 'Asia/Kolkata' });
  const todayLabel = new Date().toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'Asia/Kolkata' });
  const latestCapsule = getCurrentAffairsEntries().find((e) => e.date) || null;
  const capsuleIsToday = latestCapsule?.date === todayIst;
  const activeStreak = studyStreak?.activeStreak || 0;
  const totalSessions = studyStreak?.totalSessions || 0;
  const weeklyGoalPct = Math.min(100, Math.round(((totalSessions % 3) / 3) * 100) || (activeStreak > 0 ? 33 : 0));

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-8 sm:pb-10">
      <div className="rp-card-editorial rounded-lg bg-[var(--rp-surface)] border border-[var(--rp-border)] p-4 sm:p-8 relative overflow-hidden">
        {/* Subtle top-right ambient accent */}
        <div className="hidden" />

        <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6 relative z-10">
          <div className="max-w-2xl w-full">
            <div className="flex flex-wrap items-center gap-2 mb-3">
              <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-[var(--rp-surface-elevated)] text-[#102A43] border border-[var(--rp-border)] text-xs font-bold uppercase">
                <Zap className="w-3.5 h-3.5" />
                <span>Daily Free Practice Streak · {todayLabel}</span>
              </div>
              <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-[var(--rp-canvas)] border border-[var(--rp-border)] text-xs font-semibold text-[var(--rp-text)] tabular-nums">
                <Flame className={`w-3.5 h-3.5 ${activeStreak > 0 ? 'text-[#1E7A46]' : 'text-[var(--rp-text-muted)]'}`} />
                <span>{activeStreak > 0 ? `${activeStreak} Day Streak \u2022 ${totalSessions} Tests Done` : 'No streak yet \u2014 take today\u2019s quiz to start Day 1'}</span>
              </div>
            </div>

            <h3 className="font-display text-xl sm:text-3xl font-extrabold text-[var(--rp-text)] tracking-tight">
              <button type="button" onClick={onStartMock} className="text-left cursor-pointer touch-manipulation hover:underline">
                Today&apos;s RRB ALP CBT-1 Daily Rapid Quiz
              </button>
            </h3>
            <p className="text-xs sm:text-sm text-[var(--rp-text-muted)] mt-2 leading-relaxed">
              10 handpicked questions covering Science numericals, Arithmetic shortcuts, and Railway GK. Solve in 10 minutes to build your daily study streak, with instant solutions after you submit.
            </p>

            {/* Compact Consistency Progress Bar */}
            <div className="mt-4 p-3 rounded-lg bg-[var(--rp-canvas)] border border-[var(--rp-border)] max-w-md">
              <div className="flex flex-wrap items-center justify-between gap-x-2 gap-y-1 text-[11px] font-semibold mb-1.5 tabular-nums">
                <span className="text-[#102A43]">Weekly Consistency Goal (3 sessions)</span>
                <span className="text-[var(--rp-text-muted)]">{totalSessions} / {Math.max(3, totalSessions + 1)} Sessions</span>
              </div>
              <div className="h-2 rounded-md bg-[var(--rp-border)] overflow-hidden">
                <div
                  className="h-full bg-[#102A43] rounded-md transition-all"
                  style={{ width: `${Math.max(12, weeklyGoalPct)}%` }}
                />
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-4 text-xs text-[var(--rp-text-muted)] mt-4 tabular-nums">
              <span className="flex items-center gap-1.5">
                <Clock className="w-4 h-4 text-[#102A43]" /> 10 Mins Duration
              </span>
              <span className="flex items-center gap-1.5">
                <Award className="w-4 h-4 text-[#102A43]" /> 10 Marks (+1, -0.33)
              </span>
              <span className="flex items-center gap-1.5">
                <Users className="w-4 h-4 text-[#102A43]" /> Hindi + English
              </span>
            </div>
          </div>

          <div className="shrink-0 w-full lg:w-auto">
            <button
              type="button"
              onClick={onStartMock}
              className="rp-cta-primary w-full lg:w-auto px-8 py-3.5 sm:py-4 rounded-md bg-[#F06414] hover:opacity-90 text-white font-bold text-sm flex items-center justify-center gap-2 cursor-pointer touch-manipulation"
            >
              <span>Attempt Daily Quiz Free</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>

        {latestCapsule && (
          <div className="mt-6 pt-5 border-t border-[var(--rp-border)] relative z-10">
            <div className="flex flex-wrap items-center gap-2 mb-2">
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-[var(--rp-surface-elevated)] text-[#102A43] border border-[var(--rp-border)] text-xs font-bold uppercase">
                <Newspaper className="w-3.5 h-3.5" />
                {capsuleIsToday ? "Today's Current Affairs" : 'Latest Current Affairs'} · {formatEntryDate(latestCapsule)}
              </span>
            </div>
            <h4 className="font-display text-base sm:text-lg font-bold text-[var(--rp-text)]">{latestCapsule.titleEn}</h4>
            <ul className="mt-2 space-y-1.5 text-xs sm:text-sm text-[var(--rp-text-muted)] leading-relaxed list-disc pl-5">
              {latestCapsule.points.slice(0, 3).map((point) => (
                <li key={point}>{point}</li>
              ))}
            </ul>
            <a
              href="/current-affairs"
              onClick={(e) => { if (onOpenCurrentAffairs) { e.preventDefault(); onOpenCurrentAffairs(); } }}
              className="inline-flex items-center gap-1.5 mt-3 text-sm font-bold text-[#F06414] hover:underline"
            >
              Read the full {formatEntryDate(latestCapsule)} capsule (English + हिन्दी)
              <ArrowRight className="w-4 h-4" />
            </a>
          </div>
        )}
      </div>
    </div>
  );
}
