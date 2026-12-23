import React, { useEffect, useState } from 'react';
import { Award, Bell, BellRing, CheckCircle2, Clock, Lock, Play, ShieldCheck, Trophy, Users, Zap } from 'lucide-react';
import {
  createLiveTestPayload,
  formatCountdown,
  formatLiveDate,
  formatLiveWindow,
  getLiveAttemptLocal,
} from '../utils/liveTestSchedule';
import { useLiveRegistration } from './useLiveRegistration';
import { MONETIZATION_CONFIG } from '../config/monetizationConfig';
import { trackEvent } from '../utils/googleServices';

/**
 * One live-test slot card (today's full mock, subject test, an upcoming day
 * or yesterday's closed test). Participants/winners come only from the real
 * per-test leaderboard RPC — when there is no data yet we say so plainly
 * instead of inventing counts.
 */
export default function LiveTestCard({
  slot,
  nowMs,
  onStartMock,
  onViewClosedResult = null,
  onViewLeaderboard,
  loadingTestId = null,
  compact = false,
  showDate = false,
  rewardPill = '',
  user = null,
}) {
  const {
    registered,
    source: registrationSource,
    counts,
    busy: registrationBusy,
    toggle: toggleRegistration,
  } = useLiveRegistration(slot?.liveTestId, { dateKey: slot?.dateKey, label: slot?.label });
  const [stats, setStats] = useState(null);
  const [showToppers, setShowToppers] = useState(false);

  const liveTestId = slot?.liveTestId;
  const state = slot?.state;

  // Real participants / toppers for live and closed slots.
  useEffect(() => {
    if (!liveTestId || state === 'upcoming') return undefined;
    let cancelled = false;
    (async () => {
      try {
        const { supabase } = await import('../lib/supabaseClient');
        const { data } = await supabase.rpc('get_shift_leaderboard', {
          p_test_id: liveTestId,
          p_user_score: null,
        });
        if (!cancelled && data) setStats(data);
      } catch {}
    })();
    return () => {
      cancelled = true;
    };
  }, [liveTestId, state]);

  if (!slot?.baseTest) return null;
  const test = slot.baseTest;
  const localAttempt = getLiveAttemptLocal(liveTestId);
  const participants =
    stats?.total_participants != null
      ? Number(stats.total_participants)
      : counts?.attempts != null
        ? counts.attempts
        : null;
  const registrations = counts?.registrations != null ? counts.registrations : null;
  const toppers = Array.isArray(stats?.toppers) ? stats.toppers : [];
  const countdownMs =
    state === 'upcoming'
      ? Math.max(0, slot.startsAtMs - nowMs)
      : state === 'live'
        ? Math.max(0, slot.endsAtMs - nowMs)
        : 0;
  const isLoading = loadingTestId === liveTestId || loadingTestId === test.id;

  const handleRegister = async () => {
    if (!registered) {
      trackEvent('live_test_register', { live_test_id: liveTestId, date: slot.dateKey });
    }
    await toggleRegistration();
  };

  const startLive = () => {
    trackEvent('live_test_start', { live_test_id: liveTestId, state });
    onStartMock?.(createLiveTestPayload(slot));
  };
  const startPractice = () => {
    trackEvent('live_test_practice_start', { live_test_id: liveTestId, state });
    onStartMock?.(createLiveTestPayload(slot, { practice: true }));
  };

  const stateBadge =
    state === 'live' ? (
      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-800/70 text-[#15803D] dark:text-[#4ADE80] text-[10px] font-black uppercase tracking-wider">
        <span className="relative flex h-2 w-2">
          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#16A34A] opacity-75" />
          <span className="relative inline-flex rounded-full h-2 w-2 bg-[#16A34A]" />
        </span>
        Live Now
      </span>
    ) : state === 'upcoming' ? (
      <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#181B22] dark:bg-[#252B3B] text-white text-[10px] font-black uppercase tracking-wider">
        <Clock className="w-3 h-3" /> Upcoming
      </span>
    ) : (
      <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#F1F5F9] dark:bg-[#1C2230] border border-[#DFE3E8] dark:border-[#2E3648] text-[#5B6570] dark:text-[#94A3B8] text-[10px] font-black uppercase tracking-wider">
        Closed
      </span>
    );

  return (
    <article
      className={`relative overflow-hidden rounded-2xl border bg-white dark:bg-[#141822] ${
        state === 'live'
          ? 'border-[#EA580C]/55 shadow-sm'
          : 'border-[#DFE3E8] dark:border-[#252B3B] shadow-xs'
      } ${compact ? 'p-4 sm:p-5' : 'p-5 sm:p-6'}`}
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2">
          {stateBadge}
          <span className="text-[11px] font-black uppercase tracking-wider text-[#EA580C] dark:text-[#FB923C]">
            {slot.label}
          </span>
          <span className="text-[11px] font-bold text-[#15803D] dark:text-[#4ADE80] bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-200 dark:border-emerald-800/60 px-2.5 py-0.5 rounded-full">
            FREE · Free with signup
          </span>
        </div>

        {rewardPill && state !== 'closed' && (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-amber-50 dark:bg-amber-950/50 border border-amber-200 dark:border-amber-800/70 text-[#B45309] dark:text-[#FBBF24] text-[11px] font-extrabold">
            <Award className="w-3 h-3 shrink-0" aria-hidden="true" />
            {rewardPill}
          </span>
        )}
      </div>

      <h3 className={`mt-3 font-extrabold tracking-tight text-[#111827] dark:text-[#F8FAFC] leading-snug break-words ${compact ? 'text-[16px] sm:text-[17px]' : 'text-lg sm:text-xl'}`}>
        {test.title}
      </h3>
      <p className="mt-1 text-[13px] leading-relaxed text-[#475569] dark:text-[#94A3B8]">
        {showDate ? `${formatLiveDate(slot.dateKey)} · ` : ''}
        {slot.mixedShiftCount > 1
          ? `Anti-Cheat Mixed from ${slot.mixedShiftCount} Official Shifts · `
          : 'Official TCS Bilingual Pattern · '}
        {test.sectionSummary ? test.sectionSummary : 'Scorecard & Paper unlock after live window closes'}
      </p>

      {!compact ? (
        <div className="mt-4 grid grid-cols-2 sm:grid-cols-4 gap-2.5">
          <div className="rounded-xl border border-[#E5E7EB] dark:border-[#252B3B] bg-[#FAF9F6] dark:bg-[#0B0E14] px-3 py-2">
            <span className="block text-[10px] font-bold uppercase tracking-wider text-[#64748B] dark:text-[#94A3B8]">Questions</span>
            <span className="text-[14px] font-black text-[#111827] dark:text-[#F8FAFC] tabular-nums">{test.totalQuestions} Qs</span>
          </div>
          <div className="rounded-xl border border-[#E5E7EB] dark:border-[#252B3B] bg-[#FAF9F6] dark:bg-[#0B0E14] px-3 py-2">
            <span className="block text-[10px] font-bold uppercase tracking-wider text-[#64748B] dark:text-[#94A3B8]">Duration</span>
            <span className="text-[14px] font-black text-[#111827] dark:text-[#F8FAFC] tabular-nums">{test.durationMinutes} Mins</span>
          </div>
          <div className="rounded-xl border border-[#E5E7EB] dark:border-[#252B3B] bg-[#FAF9F6] dark:bg-[#0B0E14] px-3 py-2">
            <span className="block text-[10px] font-bold uppercase tracking-wider text-[#64748B] dark:text-[#94A3B8]">Max Marks</span>
            <span className="text-[14px] font-black text-[#111827] dark:text-[#F8FAFC] tabular-nums">{test.maxMarks} (-1/3rd)</span>
          </div>
          <div className="rounded-xl border border-[#E5E7EB] dark:border-[#252B3B] bg-[#FAF9F6] dark:bg-[#0B0E14] px-3 py-2">
            <span className="block text-[10px] font-bold uppercase tracking-wider text-[#64748B] dark:text-[#94A3B8]">
              {state === 'upcoming' ? 'Window (IST)' : 'Aspirants'}
            </span>
            <span className="text-[14px] font-black text-[#16A34A] dark:text-[#4ADE80] tabular-nums">
              {state === 'upcoming'
                ? '9 AM – 9 PM'
                : participants && participants > 0
                  ? `${participants.toLocaleString('en-IN')} Live`
                  : 'Open Now'}
            </span>
          </div>
        </div>
      ) : null}

      <div className="mt-3.5 flex flex-wrap items-center gap-x-4 gap-y-2 text-[12.5px] text-[#475569] dark:text-[#94A3B8]">
        <span className="inline-flex items-center gap-1.5">
          <Clock className="w-3.5 h-3.5 text-[#111827] dark:text-[#E2E8F0]" aria-hidden="true" />
          Live window: <strong className="text-[#111827] dark:text-[#F8FAFC]">{formatLiveWindow()} IST</strong>
        </span>
        {state !== 'closed' && (
          <span className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-[#F8FAFC] dark:bg-[#0B0E14] border border-[#DFE3E8] dark:border-[#252B3B] tabular-nums">
            <Clock className="w-3.5 h-3.5 text-[#EA580C] dark:text-[#FB923C]" aria-hidden="true" />
            <strong className="text-[#111827] dark:text-[#F8FAFC] text-[13px]">{formatCountdown(countdownMs)}</strong>
            <span className="text-[#64748B] dark:text-[#94A3B8] text-[11.5px]">{state === 'live' ? 'remaining' : 'to start'}</span>
          </span>
        )}
        {state === 'upcoming' && registrations != null && registrations > 0 && (
          <span className="inline-flex items-center gap-1.5 tabular-nums">
            <Users className="w-3.5 h-3.5 text-[#111827] dark:text-[#E2E8F0]" aria-hidden="true" />
            {registrations.toLocaleString('en-IN')} registered
          </span>
        )}
        {!user && !localAttempt && (
          <span className="inline-flex items-center gap-1 font-bold text-[#1D6FB8] dark:text-[#60A5FA]">
            <Lock className="w-3.5 h-3.5" aria-hidden="true" />
            Free Login Required
          </span>
        )}
        {localAttempt && state === 'live' && (
          <span className="inline-flex items-center gap-1.5 font-bold text-[#EA580C] dark:text-[#FB923C]">
            <Lock className="w-3.5 h-3.5" aria-hidden="true" />
            Attempt Sealed · Scorecard &amp; Paper unlock at 9:00 PM IST
          </span>
        )}
        {localAttempt && state === 'closed' && (
          <span className="inline-flex items-center gap-1.5 font-bold text-[#16A34A] dark:text-[#4ADE80]">
            <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
            Your live score: {localAttempt.score}
          </span>
        )}
      </div>

      <div className="mt-4 pt-3.5 border-t border-[#ECEFF4] dark:border-[#232938] flex flex-wrap items-center gap-2.5">
        {state === 'live' && !localAttempt && (
          <button
            type="button"
            onClick={startLive}
            disabled={isLoading}
            className="flex-1 sm:flex-none justify-center min-h-[44px] px-5 py-2.5 rounded-xl bg-[#EA580C] hover:bg-[#C24E0A] disabled:opacity-60 text-white font-bold text-sm cursor-pointer flex items-center gap-1.5 transition touch-manipulation"
          >
            {user ? <Zap className="w-4 h-4" aria-hidden="true" /> : <Lock className="w-4 h-4" aria-hidden="true" />}
            {isLoading ? 'Loading…' : user ? 'Start Live Test Now' : 'Login Free to Start Live Test'}
          </button>
        )}
        {state === 'live' && localAttempt && (
          <div className="w-full rounded-xl bg-[#FFF7EF] dark:bg-[#1B1612] border border-[#F3C9A8] dark:border-[#EA580C]/40 px-3.5 py-2.5 flex flex-wrap items-center justify-between gap-2 text-xs">
            <span className="inline-flex items-center gap-1.5 font-bold text-[#102A43] dark:text-[#F8FAFC]">
              <ShieldCheck className="w-4 h-4 text-[#16A34A]" aria-hidden="true" />
              Submitted cleanly · Ranks, Solutions &amp; 9 PM Mystery Gift unlock at 9:00 PM IST
            </span>
            <span className="font-black text-[#EA580C] tabular-nums">
              {formatCountdown(countdownMs)} left
            </span>
          </div>
        )}
        {state === 'upcoming' && (
          <>
            <button
              type="button"
              onClick={handleRegister}
              disabled={registrationBusy}
              aria-pressed={registered}
              className={`flex-1 sm:flex-none justify-center min-h-[44px] px-5 py-2.5 rounded-xl font-bold text-sm cursor-pointer flex items-center gap-1.5 transition touch-manipulation ${
                registered
                  ? 'bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-300 dark:border-emerald-700 text-[#15803D] dark:text-[#4ADE80]'
                  : 'bg-[#EA580C] hover:bg-[#C24E0A] text-white'
              }`}
            >
              {registered ? <BellRing className="w-4 h-4" aria-hidden="true" /> : <Bell className="w-4 h-4" aria-hidden="true" />}
              {registered ? 'Registered ✓ — Starts 9:00 AM' : 'Notify Me Free'}
            </button>
            <a
              href={MONETIZATION_CONFIG.community.telegramChannelUrl}
              target="_blank"
              rel="noopener noreferrer"
              data-telegram-placement="live-test-register"
              className="flex-1 sm:flex-none justify-center min-h-[44px] px-4 py-2.5 rounded-xl bg-white dark:bg-[#1C2230] hover:bg-[#F8FAFC] dark:hover:bg-[#252B3B] border border-[#DFE3E8] dark:border-[#2E3648] text-[#111827] dark:text-[#F8FAFC] font-bold text-[13px] cursor-pointer flex items-center gap-1.5 transition touch-manipulation"
            >
              Telegram Reminder
            </a>
          </>
        )}
        {state === 'closed' && (
          <>
            {localAttempt && onViewClosedResult && (
              <button
                type="button"
                onClick={() => onViewClosedResult(createLiveTestPayload(slot), localAttempt)}
                disabled={isLoading}
                className="flex-1 sm:flex-none justify-center min-h-[44px] px-5 py-2.5 rounded-xl bg-[#EA580C] hover:bg-[#C24E0A] disabled:opacity-60 text-white font-bold text-[13px] cursor-pointer flex items-center gap-1.5 transition touch-manipulation"
              >
                <Award className="w-4 h-4" aria-hidden="true" />
                Open Scorecard, Gift &amp; Paper
              </button>
            )}
            <button
              type="button"
              onClick={() => setShowToppers((v) => !v)}
              aria-expanded={showToppers}
              className="flex-1 sm:flex-none justify-center min-h-[44px] px-5 py-2.5 rounded-xl bg-[#181B22] dark:bg-[#252B3B] hover:opacity-90 text-white font-bold text-[13px] cursor-pointer flex items-center gap-1.5 transition touch-manipulation"
            >
              <Trophy className="w-4 h-4 text-[#FBBF24]" aria-hidden="true" />
              {showToppers ? 'Hide Toppers' : 'View Toppers'}
            </button>
            <button
              type="button"
              onClick={startPractice}
              disabled={isLoading}
              className="flex-1 sm:flex-none justify-center min-h-[44px] px-4 py-2.5 rounded-xl bg-white dark:bg-[#1C2230] hover:bg-[#F8FAFC] dark:hover:bg-[#252B3B] border border-[#DFE3E8] dark:border-[#2E3648] text-[#111827] dark:text-[#F8FAFC] font-bold text-[13px] cursor-pointer flex items-center gap-1.5 transition touch-manipulation"
            >
              {user ? <Play className="w-4 h-4" aria-hidden="true" /> : <Lock className="w-4 h-4" aria-hidden="true" />}
              {user ? 'Attempt as Practice' : 'Login Free to Practice'}
            </button>
          </>
        )}
      </div>

      {state === 'upcoming' && registered && (
        <p className="mt-2.5 text-[12px] text-[#475569] dark:text-[#94A3B8]">
          {registrationSource === 'server'
            ? 'Registered on your account — synced across all devices.'
            : 'Saved on this device. Sign in to sync across devices.'}
        </p>
      )}
      {state === 'closed' && (
        <p className="mt-2.5 text-[12px] text-[#64748B] dark:text-[#94A3B8]">
          Live window ended. Practice attempts remain free &amp; do not modify declared live ranks.
        </p>
      )}

      {showToppers && state === 'closed' && (
        <div className="mt-4 pt-4 border-t border-[#DFE3E8] dark:border-[#252B3B]">
          {toppers.length === 0 ? (
            <p className="text-[13px] text-[#475569] dark:text-[#94A3B8]">
              No recorded in-window attempts for this closed slot yet — join today&rsquo;s live window to appear on the board!
            </p>
          ) : (
            <ol className="space-y-1.5">
              {toppers.slice(0, 10).map((t) => (
                <li
                  key={t.rank}
                  className={`flex items-center justify-between gap-2 px-3.5 py-2.5 rounded-xl text-[13px] ${
                    Number(t.rank) === 1
                      ? 'border-2 border-[#EA580C]/70 bg-orange-50/60 dark:bg-orange-950/30'
                      : 'border border-[#DFE3E8] dark:border-[#252B3B] bg-[#FAF9F6] dark:bg-[#0B0E14]'
                  }`}
                >
                  <span className="min-w-0 flex items-center gap-2.5">
                    <strong className="w-5 shrink-0 text-center text-[#64748B] dark:text-[#94A3B8] tabular-nums">{t.rank}</strong>
                    <span
                      className={`flex w-8 h-8 shrink-0 items-center justify-center rounded-full text-[11px] font-extrabold ${
                        Number(t.rank) === 1
                          ? 'bg-[#EA580C] text-white'
                          : 'bg-[#E2E8F0] dark:bg-[#252B3B] text-[#111827] dark:text-[#F8FAFC]'
                      }`}
                      aria-hidden="true"
                    >
                      {String(t.display_name || 'S').trim().split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0]).join('').toUpperCase() || 'S'}
                    </span>
                    <span className="font-bold text-[#111827] dark:text-[#F8FAFC] truncate">{t.display_name}</span>
                    {t.is_me && (
                      <span className="px-1.5 py-0.5 rounded bg-[#EA580C] text-white text-[10px] font-bold uppercase shrink-0">You</span>
                    )}
                  </span>
                  <strong className={`tabular-nums shrink-0 ${Number(t.rank) === 1 ? 'text-[#EA580C] dark:text-[#FB923C]' : 'text-[#111827] dark:text-[#F8FAFC]'}`}>
                    {t.score}/{t.total_marks}
                  </strong>
                </li>
              ))}
            </ol>
          )}
          {stats?.avg_score != null && participants > 0 && (
            <p className="mt-2 text-[12px] text-[#64748B] dark:text-[#94A3B8] tabular-nums">
              Average score {stats.avg_score} · Top score {stats.top_score} · {participants.toLocaleString('en-IN')} attempts
            </p>
          )}
        </div>
      )}
    </article>
  );
}
