import React, { useEffect, useState } from 'react';
import { Bell, BellRing, CheckCircle2, Clock, Play, Trophy, Users, Zap } from 'lucide-react';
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
  onViewLeaderboard,
  loadingTestId = null,
  compact = false,
  showDate = false,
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
      <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#B42318] text-white text-[10px] font-bold uppercase tracking-wider">
        <span className="relative flex h-2 w-2">
          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-white opacity-75" />
          <span className="relative inline-flex rounded-full h-2 w-2 bg-white" />
        </span>
        Live Now
      </span>
    ) : state === 'upcoming' ? (
      <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-[#102A43] text-white text-[10px] font-bold uppercase tracking-wider">
        <Clock className="w-3 h-3" /> Upcoming
      </span>
    ) : (
      <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-[#EFF5FB] border border-[#E3EAF2] text-[#5B6570] text-[10px] font-bold uppercase tracking-wider">
        Closed
      </span>
    );

  return (
    <article
      className={`relative overflow-hidden rounded-2xl border bg-white dark:bg-[#141822] ${
        state === 'live'
          ? 'border-[#EA580C]/60 shadow-sm'
          : 'border-[#DFE3E8] dark:border-[#252B3B] shadow-xs'
      } ${compact ? 'p-5' : 'p-5 sm:p-7'}`}
    >
      <div className="flex flex-wrap items-center gap-2">
        {stateBadge}
        <span className="text-[11px] font-bold uppercase tracking-wider text-[#EA580C] dark:text-[#FB923C]">{slot.label}</span>
        <span className="text-[11px] font-bold text-[#16A34A] dark:text-[#22C55E] bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-200 dark:border-emerald-800/60 px-2.5 py-0.5 rounded-full">
          FREE · No login needed
        </span>
      </div>

      <h3 className={`mt-3 font-extrabold tracking-tight text-[#102A43] dark:text-[#F8FAFC] leading-snug break-words ${compact ? 'text-[17px]' : 'text-xl sm:text-2xl'}`}>
        {test.title}
      </h3>
      <p className="mt-1.5 text-[13.5px] leading-relaxed text-[#475569] dark:text-[#94A3B8]">
        {showDate ? `${formatLiveDate(slot.dateKey)} · ` : ''}
        {test.totalQuestions} questions · {test.durationMinutes} minutes · {test.maxMarks} marks · Hindi + English
        {test.sectionSummary ? ` · ${test.sectionSummary}` : ''}
      </p>

      <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 text-[12.5px] text-[#5B6570]">
        <span className="inline-flex items-center gap-1.5">
          <Clock className="w-3.5 h-3.5 text-[#102A43]" aria-hidden="true" />
          Live window: <strong className="text-[#102A43]">{formatLiveWindow()} IST</strong>
        </span>
        {state !== 'closed' && (
          <span className="inline-flex items-center gap-2 px-3.5 py-2 rounded-[10px] bg-[#EFF5FB] tabular-nums">
            <Clock className="w-4 h-4 text-[#102A43]" aria-hidden="true" />
            <strong className="text-[#102A43] text-[14px]">{formatCountdown(countdownMs)}</strong>
            <span className="text-[#5B6570]">{state === 'live' ? 'remaining' : 'to start'}</span>
          </span>
        )}
        {state !== 'upcoming' &&
          (participants && participants > 0 ? (
            <span className="inline-flex items-center gap-1.5 tabular-nums">
              <Users className="w-3.5 h-3.5 text-[#102A43]" aria-hidden="true" />
              {participants.toLocaleString('en-IN')} student{participants === 1 ? '' : 's'} attempted
            </span>
          ) : (
            <span className="inline-flex items-center gap-1.5">
              <Users className="w-3.5 h-3.5 text-[#102A43]" aria-hidden="true" />
              Be among the first to attempt
            </span>
          ))}
        {state === 'upcoming' && registrations != null && registrations > 0 && (
          <span className="inline-flex items-center gap-1.5 tabular-nums">
            <Users className="w-3.5 h-3.5 text-[#102A43]" aria-hidden="true" />
            {registrations.toLocaleString('en-IN')} student{registrations === 1 ? '' : 's'} registered
          </span>
        )}
        {localAttempt && (
          <span className="inline-flex items-center gap-1.5 font-bold text-[#102A43]">
            <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
            Your live score: {localAttempt.score}
          </span>
        )}
      </div>

      <div className="mt-5 flex flex-wrap items-center gap-2.5">
        {state === 'live' && !localAttempt && (
          <button
            type="button"
            onClick={startLive}
            disabled={isLoading}
            className="flex-1 sm:flex-none justify-center min-h-[48px] px-6 py-3 rounded-lg bg-[#EA580C] hover:bg-[#C24E0A] disabled:opacity-60 text-white font-bold text-sm cursor-pointer flex items-center gap-1.5 touch-manipulation"
          >
            <Zap className="w-4 h-4" aria-hidden="true" />
            {isLoading ? 'Loading…' : 'Start Live Test Now'}
          </button>
        )}
        {state === 'live' && localAttempt && (
          <>
            <button
              type="button"
              onClick={() => onViewLeaderboard?.(slot)}
              className="flex-1 sm:flex-none justify-center min-h-[52px] px-6 py-3 rounded-[10px] bg-[#102A43] hover:bg-[#1B3A5C] text-white font-bold text-sm cursor-pointer flex items-center gap-1.5 touch-manipulation"
            >
              <Trophy className="w-4 h-4" aria-hidden="true" />
              View Live Leaderboard
            </button>
            <button
              type="button"
              onClick={startPractice}
              disabled={isLoading}
              className="flex-1 sm:flex-none justify-center min-h-[52px] px-5 py-3 rounded-[10px] bg-white hover:bg-[#EFF5FB] border border-[#D7E2EE] text-[#102A43] font-bold text-[13px] cursor-pointer flex items-center gap-1.5 touch-manipulation"
            >
              <Play className="w-4 h-4" aria-hidden="true" />
              Practice Again
            </button>
          </>
        )}
        {state === 'upcoming' && (
          <>
            <button
              type="button"
              onClick={handleRegister}
              disabled={registrationBusy}
              aria-pressed={registered}
              className={`flex-1 sm:flex-none justify-center min-h-[52px] px-6 py-3 rounded-[10px] font-bold text-sm cursor-pointer flex items-center gap-1.5 touch-manipulation ${
                registered
                  ? 'bg-[#EFF5FB] border border-[#102A43] text-[#102A43]'
                  : 'bg-[#C24E0A] hover:bg-[#A84308] text-white'
              }`}
            >
              {registered ? <BellRing className="w-4 h-4" aria-hidden="true" /> : <Bell className="w-4 h-4" aria-hidden="true" />}
              {registered ? 'Registered ✓ — starts 9:00 AM' : 'Register / Remind Me'}
            </button>
            <a
              href={MONETIZATION_CONFIG.community.telegramChannelUrl}
              target="_blank"
              rel="noopener noreferrer"
              data-telegram-placement="live-test-register"
              className="flex-1 sm:flex-none justify-center min-h-[52px] px-5 py-3 rounded-[10px] bg-white hover:bg-[#EFF5FB] border border-[#D7E2EE] text-[#102A43] font-bold text-[13px] cursor-pointer flex items-center gap-1.5 touch-manipulation"
            >
              Get reminder on Telegram
            </a>
          </>
        )}
        {state === 'closed' && (
          <>
            <button
              type="button"
              onClick={() => setShowToppers((v) => !v)}
              aria-expanded={showToppers}
              className="flex-1 sm:flex-none justify-center min-h-[52px] px-5 py-3 rounded-[10px] bg-[#102A43] hover:bg-[#1B3A5C] text-white font-bold text-[13px] cursor-pointer flex items-center gap-1.5 touch-manipulation"
            >
              <Trophy className="w-4 h-4" aria-hidden="true" />
              View Leaderboard
            </button>
            <button
              type="button"
              onClick={startPractice}
              disabled={isLoading}
              className="flex-1 sm:flex-none justify-center min-h-[52px] px-5 py-3 rounded-[10px] bg-white hover:bg-[#EFF5FB] border border-[#D7E2EE] text-[#102A43] font-bold text-[13px] cursor-pointer flex items-center gap-1.5 touch-manipulation"
            >
              <Play className="w-4 h-4" aria-hidden="true" />
              Attempt as Practice
            </button>
          </>
        )}
      </div>

      {state === 'upcoming' && registered && (
        <p className="mt-2 text-[12px] text-[#5B6570]">
          {registrationSource === 'server'
            ? 'You are registered. Your registration is saved to your account, so it is available on any device. Join the Telegram channel above for a reminder before the window opens.'
            : 'Registration saved on this device. Log in to keep it across devices, and join the Telegram channel above for a reminder before the window opens.'}
        </p>
      )}
      {state === 'closed' && (
        <p className="mt-2 text-[12px] text-[#5B6570]">
          The live leaderboard for this day is closed. Practice attempts are recorded separately and do not change it.
        </p>
      )}

      {showToppers && state === 'closed' && (
        <div className="mt-4 pt-4 border-t border-[#E3EAF2]">
          {toppers.length === 0 ? (
            <p className="text-[13px] text-[#5B6570]">
              No recorded attempts on this live test yet — the leaderboard will appear here once students submit during a live window.
            </p>
          ) : (
            <ol className="space-y-1.5">
              {toppers.slice(0, 10).map((t) => (
                <li
                  key={t.rank}
                  className={`flex items-center justify-between gap-2 px-3.5 py-2.5 rounded-2xl text-[13px] ${
                    Number(t.rank) === 1
                      ? 'border-2 border-[#C24E0A] bg-[#FFF9F4]'
                      : 'border border-[#E3EAF2] bg-white'
                  }`}
                >
                  <span className="min-w-0 flex items-center gap-2.5">
                    <strong className="w-5 shrink-0 text-center text-[#5B6B7C] tabular-nums">{t.rank}</strong>
                    <span
                      className={`flex w-8 h-8 shrink-0 items-center justify-center rounded-full text-[11px] font-extrabold ${
                        Number(t.rank) === 1 ? 'bg-[#C24E0A] text-white' : 'bg-[#EAF2FB] text-[#102A43]'
                      }`}
                      aria-hidden="true"
                    >
                      {String(t.display_name || 'S').trim().split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0]).join('').toUpperCase() || 'S'}
                    </span>
                    <span className="font-bold text-[#102A43] truncate">{t.display_name}</span>
                    {t.is_me && (
                      <span className="px-1.5 py-0.5 rounded bg-[#C24E0A] text-white text-[10px] font-bold uppercase shrink-0">You</span>
                    )}
                  </span>
                  <strong className={`tabular-nums shrink-0 ${Number(t.rank) === 1 ? 'text-[#C24E0A]' : 'text-[#102A43]'}`}>
                    {t.score}/{t.total_marks}
                  </strong>
                </li>
              ))}
            </ol>
          )}
          {stats?.avg_score != null && participants > 0 && (
            <p className="mt-2 text-[12px] text-[#5B6570] tabular-nums">
              Average score {stats.avg_score} · Top score {stats.top_score} · {participants.toLocaleString('en-IN')} recorded attempts
            </p>
          )}
        </div>
      )}
    </article>
  );
}
