import React, { useEffect, useState } from 'react';
import { Bell, BellRing, CheckCircle2, Clock, Play, Trophy, Users, Zap } from 'lucide-react';
import {
  createLiveTestPayload,
  formatCountdown,
  formatLiveDate,
  formatLiveWindow,
  getLiveAttemptLocal,
  isRegisteredForLive,
  registerForLive,
  unregisterForLive,
} from '../utils/liveTestSchedule';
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
  const [registered, setRegistered] = useState(() => isRegisteredForLive(slot?.liveTestId));
  const [stats, setStats] = useState(null);
  const [showToppers, setShowToppers] = useState(false);

  const liveTestId = slot?.liveTestId;
  const state = slot?.state;

  useEffect(() => {
    setRegistered(isRegisteredForLive(liveTestId));
  }, [liveTestId]);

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
  const participants = stats?.total_participants != null ? Number(stats.total_participants) : null;
  const toppers = Array.isArray(stats?.toppers) ? stats.toppers : [];
  const countdownMs =
    state === 'upcoming'
      ? Math.max(0, slot.startsAtMs - nowMs)
      : state === 'live'
        ? Math.max(0, slot.endsAtMs - nowMs)
        : 0;
  const isLoading = loadingTestId === liveTestId || loadingTestId === test.id;

  const handleRegister = async () => {
    if (registered) {
      unregisterForLive(liveTestId);
      setRegistered(false);
      return;
    }
    registerForLive(liveTestId, { dateKey: slot.dateKey, label: slot.label });
    setRegistered(true);
    trackEvent('live_test_register', { live_test_id: liveTestId, date: slot.dateKey });
    // Optional browser notification permission — only on explicit tap.
    try {
      if ('Notification' in window && Notification.permission === 'default') {
        await Notification.requestPermission();
      }
    } catch {}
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
      <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-md bg-[#B42318] text-white text-[10px] font-bold uppercase tracking-wider">
        <span className="relative flex h-2 w-2">
          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-white opacity-75" />
          <span className="relative inline-flex rounded-full h-2 w-2 bg-white" />
        </span>
        Live Now
      </span>
    ) : state === 'upcoming' ? (
      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-md bg-[#102A43] text-white text-[10px] font-bold uppercase tracking-wider">
        <Clock className="w-3 h-3" /> Upcoming
      </span>
    ) : (
      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-md bg-[#EEF2F6] border border-[#DFE3E8] text-[#5B6570] text-[10px] font-bold uppercase tracking-wider">
        Closed
      </span>
    );

  return (
    <article
      className={`relative overflow-hidden rounded-3xl border bg-white shadow-[0_8px_28px_rgba(16,42,67,0.08)] ${
        state === 'live' ? 'border-[#F0C9A8] border-l-[#B42318] bg-[#FFF7EF]' : 'border-[#DFE3E8] border-l-[#C24E0A]'
      } ${compact ? 'p-4' : 'p-4 sm:p-5'}`}
    >
      <div className="flex flex-wrap items-center gap-2">
        {stateBadge}
        <span className="text-[11px] font-bold uppercase tracking-wider text-[#B34A08]">{slot.label}</span>
        <span className="text-[11px] font-semibold text-[#1E7A46] bg-[#E7F3EC] border border-[#BFDCCB] px-2 py-0.5 rounded-md">
          FREE · No login needed
        </span>
      </div>

      <h3 className={`mt-2 font-bold text-[#102A43] leading-snug break-words ${compact ? 'text-[16px]' : 'text-lg sm:text-xl'}`}>
        {test.title}
      </h3>
      <p className="mt-1 text-[13px] leading-relaxed text-[#3D4A57]">
        {showDate ? `${formatLiveDate(slot.dateKey)} · ` : ''}
        {test.totalQuestions} questions · {test.durationMinutes} minutes · {test.maxMarks} marks · Hindi + English
        {test.sectionSummary ? ` · ${test.sectionSummary}` : ''}
      </p>

      <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-[12.5px] text-[#5B6570]">
        <span className="inline-flex items-center gap-1.5">
          <Clock className="w-3.5 h-3.5 text-[#102A43]" aria-hidden="true" />
          Live window: <strong className="text-[#102A43]">{formatLiveWindow()} IST</strong>
        </span>
        {state !== 'closed' && (
          <span className="inline-flex items-center gap-1.5 tabular-nums">
            {state === 'live' ? 'Closes in' : 'Starts in'}{' '}
            <strong className="text-[#B42318] font-mono">{formatCountdown(countdownMs)}</strong>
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
        {localAttempt && (
          <span className="inline-flex items-center gap-1.5 font-semibold text-[#1E7A46]">
            <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
            Your live score: {localAttempt.score}
          </span>
        )}
      </div>

      <div className="mt-4 flex flex-wrap items-center gap-2">
        {state === 'live' && !localAttempt && (
          <button
            type="button"
            onClick={startLive}
            disabled={isLoading}
            className="flex-1 sm:flex-none justify-center min-h-[48px] px-5 py-2.5 rounded-md bg-[#C24E0A] hover:bg-[#B34A08] disabled:opacity-60 text-white font-bold text-sm cursor-pointer flex items-center gap-1.5 touch-manipulation"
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
              className="flex-1 sm:flex-none justify-center min-h-[48px] px-5 py-2.5 rounded-md bg-[#1E7A46] hover:opacity-90 text-white font-bold text-sm cursor-pointer flex items-center gap-1.5 touch-manipulation"
            >
              <Trophy className="w-4 h-4" aria-hidden="true" />
              View Live Leaderboard
            </button>
            <button
              type="button"
              onClick={startPractice}
              disabled={isLoading}
              className="flex-1 sm:flex-none justify-center min-h-[48px] px-4 py-2.5 rounded-md bg-white hover:bg-[#FFF3EC] border border-[#C3CCD4] text-[#102A43] font-bold text-[13px] cursor-pointer flex items-center gap-1.5 touch-manipulation"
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
              aria-pressed={registered}
              className={`flex-1 sm:flex-none justify-center min-h-[48px] px-5 py-2.5 rounded-md font-bold text-sm cursor-pointer flex items-center gap-1.5 touch-manipulation ${
                registered
                  ? 'bg-[#E7F3EC] border border-[#1E7A46] text-[#1E7A46]'
                  : 'bg-[#C24E0A] hover:bg-[#B34A08] text-white'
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
              className="flex-1 sm:flex-none justify-center min-h-[48px] px-4 py-2.5 rounded-md bg-white hover:bg-[#EAF2F8] border border-[#C9DCEC] text-[#1D6FB8] font-bold text-[13px] cursor-pointer flex items-center gap-1.5 touch-manipulation"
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
              className="flex-1 sm:flex-none justify-center min-h-[48px] px-4 py-2.5 rounded-md bg-[#102A43] hover:bg-[#1B3A5C] text-white font-bold text-[13px] cursor-pointer flex items-center gap-1.5 touch-manipulation"
            >
              <Trophy className="w-4 h-4" aria-hidden="true" />
              View Leaderboard
            </button>
            <button
              type="button"
              onClick={startPractice}
              disabled={isLoading}
              className="flex-1 sm:flex-none justify-center min-h-[48px] px-4 py-2.5 rounded-md bg-white hover:bg-[#FFF3EC] border border-[#C3CCD4] text-[#102A43] font-bold text-[13px] cursor-pointer flex items-center gap-1.5 touch-manipulation"
            >
              <Play className="w-4 h-4" aria-hidden="true" />
              Attempt as Practice
            </button>
          </>
        )}
      </div>

      {state === 'upcoming' && registered && (
        <p className="mt-2 text-[12px] text-[#5B6570]">
          Registration saved on this device. Join the Telegram channel above for a reminder before the window opens.
        </p>
      )}
      {state === 'closed' && (
        <p className="mt-2 text-[12px] text-[#5B6570]">
          The live leaderboard for this day is closed. Practice attempts are recorded separately and do not change it.
        </p>
      )}

      {showToppers && state === 'closed' && (
        <div className="mt-4 pt-4 border-t border-[#DFE3E8]">
          {toppers.length === 0 ? (
            <p className="text-[13px] text-[#5B6570]">
              No recorded attempts on this live test yet — the leaderboard will appear here once students submit during a live window.
            </p>
          ) : (
            <ol className="space-y-1.5">
              {toppers.slice(0, 10).map((t) => (
                <li
                  key={t.rank}
                  className="flex items-center justify-between gap-2 px-3 py-2 rounded-md bg-[#F6F8F9] border border-[#DFE3E8] text-[13px]"
                >
                  <span className="min-w-0 flex items-center gap-2">
                    <strong className="text-[#102A43] shrink-0">#{t.rank}</strong>
                    <span className="font-semibold text-[#1C2733] truncate">{t.display_name}</span>
                  </span>
                  <strong className="text-[#1E7A46] tabular-nums shrink-0">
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
