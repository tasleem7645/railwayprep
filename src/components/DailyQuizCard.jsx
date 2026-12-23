import React from 'react';
import { Zap, Clock, Users, ArrowRight, Award, Flame, Newspaper } from 'lucide-react';
import { getCurrentAffairsEntries, formatEntryDate, entryAgeLabel } from '../data/currentAffairsData';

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
      <div className="rounded-2xl bg-white dark:bg-[#141822] border border-[#DFE3E8] dark:border-[#252B3B] p-5 sm:p-7 shadow-xs">
        <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6">
          <div className="max-w-2xl w-full">
            <div className="flex flex-wrap items-center gap-2 mb-3">
              <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-orange-50 dark:bg-orange-950/50 text-[#EA580C] dark:text-[#FB923C] border border-orange-200 dark:border-orange-800/70 text-[11px] font-black uppercase">
                <Zap className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Daily Free Practice Streak · {todayLabel}</span>
              </div>
              <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#FAF9F6] dark:bg-[#0B0E14] border border-[#DFE3E8] dark:border-[#252B3B] text-xs font-bold text-[#111827] dark:text-[#F8FAFC] tabular-nums">
                <Flame className={`w-3.5 h-3.5 ${activeStreak > 0 ? 'text-[#16A34A]' : 'text-[#64748B]'}`} aria-hidden="true" />
                <span>{activeStreak > 0 ? `${activeStreak} Day Streak • ${totalSessions} Tests Done` : 'No streak yet — start Day 1 today'}</span>
              </div>
            </div>

            <h3 className="font-display text-xl sm:text-3xl font-extrabold text-[#111827] dark:text-[#F8FAFC] tracking-tight">
              <button type="button" onClick={onStartMock} className="text-left cursor-pointer touch-manipulation hover:underline">
                Today&apos;s RRB ALP CBT-1 Daily Rapid Quiz
              </button>
            </h3>
            <p className="text-xs sm:text-sm text-[#475569] dark:text-[#94A3B8] mt-2 leading-relaxed">
              10 handpicked questions covering Science numericals, Arithmetic shortcuts, and Railway GK. Solve in 10 minutes to build your daily study streak, with instant solutions after you submit.
            </p>

            <div className="mt-4 p-3 rounded-xl bg-[#FAF9F6] dark:bg-[#0B0E14] border border-[#DFE3E8] dark:border-[#252B3B] max-w-md">
              <div className="flex flex-wrap items-center justify-between gap-x-2 gap-y-1 text-[11px] font-bold mb-1.5 tabular-nums">
                <span className="text-[#111827] dark:text-[#F8FAFC]">Weekly Consistency Goal (3 sessions)</span>
                <span className="text-[#64748B] dark:text-[#94A3B8]">{totalSessions} / {Math.max(3, totalSessions + 1)} Sessions</span>
              </div>
              <div className="h-2 rounded-full bg-[#E2E8F0] dark:bg-[#252B3B] overflow-hidden">
                <div
                  className="h-full bg-[#16A34A] rounded-full transition-all"
                  style={{ width: `${Math.max(12, weeklyGoalPct)}%` }}
                />
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-4 text-xs text-[#64748B] dark:text-[#94A3B8] mt-4 tabular-nums">
              <span className="flex items-center gap-1.5">
                <Clock className="w-4 h-4 text-[#EA580C]" aria-hidden="true" /> 10 Mins Duration
              </span>
              <span className="flex items-center gap-1.5">
                <Award className="w-4 h-4 text-[#EA580C]" aria-hidden="true" /> 10 Marks (+1, -0.33)
              </span>
              <span className="flex items-center gap-1.5">
                <Users className="w-4 h-4 text-[#EA580C]" aria-hidden="true" /> Hindi + English
              </span>
            </div>
          </div>

          <div className="shrink-0 w-full lg:w-auto">
            <button
              type="button"
              onClick={onStartMock}
              className="w-full lg:w-auto px-7 py-3.5 rounded-xl bg-[#EA580C] hover:bg-[#C24E0A] text-white font-extrabold text-sm flex items-center justify-center gap-2 cursor-pointer transition touch-manipulation"
            >
              <span>Attempt Daily Quiz Free</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>
        </div>

        {latestCapsule && (
          <div className="mt-6 pt-5 border-t border-[#ECEFF4] dark:border-[#232938]">
            <div className="flex flex-wrap items-center gap-2 mb-2">
              <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-[#FAF9F6] dark:bg-[#0B0E14] text-[#111827] dark:text-[#F8FAFC] border border-[#DFE3E8] dark:border-[#252B3B] text-[11px] font-black uppercase">
                <Newspaper className="w-3.5 h-3.5 text-[#EA580C]" aria-hidden="true" />
                {capsuleIsToday ? "Today's Current Affairs" : 'Latest Current Affairs'} · {formatEntryDate(latestCapsule)}{capsuleIsToday ? '' : ` (${entryAgeLabel(latestCapsule, 'en', todayIst)})`}
              </span>
            </div>
            <h4 className="font-display text-base sm:text-lg font-extrabold text-[#111827] dark:text-[#F8FAFC]">{latestCapsule.titleEn}</h4>
            <ul className="mt-2 space-y-1.5 text-xs sm:text-sm text-[#475569] dark:text-[#94A3B8] leading-relaxed list-disc pl-5">
              {latestCapsule.points.slice(0, 3).map((point) => (
                <li key={point}>{point}</li>
              ))}
            </ul>
            <a
              href="/current-affairs"
              onClick={(e) => {
                if (onOpenCurrentAffairs) {
                  e.preventDefault();
                  onOpenCurrentAffairs();
                }
              }}
              className="inline-flex items-center gap-1.5 mt-3 text-sm font-extrabold text-[#EA580C] hover:underline"
            >
              Read the full {formatEntryDate(latestCapsule)} capsule (English + हिन्दी) →
            </a>
          </div>
        )}
      </div>
    </div>
  );
}
