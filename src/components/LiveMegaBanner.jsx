import React, { useState, useEffect, useMemo } from 'react';
import { Trophy, Clock, Users, Zap, Crown, ArrowRight, ChevronDown, ChevronUp, Sparkles, Swords } from 'lucide-react';
import {
  getWeeklyMegaMockStatus,
  createLiveMegaTestPayload,
  formatCountdownParts,
  getLiveMegaAttemptLocal,
} from '../utils/liveMegaMock';
import { buildCbtChallengeUrl } from '../utils/challengeLinkHelper';

export default function LiveMegaBanner({
  railwayTests = [],
  onStartLiveMega,
  onOpenMegaResult,
  loadingTestId = null,
  user = null,
}) {
  const [nowMs, setNowMs] = useState(() => Date.now());
  const [liveStats, setLiveStats] = useState(null);
  const [showToppers, setShowToppers] = useState(false);

  useEffect(() => {
    const t = setInterval(() => setNowMs(Date.now()), 1000);
    return () => clearInterval(t);
  }, []);

  const megaStatus = useMemo(
    () => getWeeklyMegaMockStatus(railwayTests, nowMs),
    [railwayTests, Math.floor(nowMs / 60000)]
  );

  const countdown = formatCountdownParts(
    megaStatus.isWeekendLive
      ? Math.max(0, megaStatus.endsAtMs - nowMs)
      : Math.max(0, megaStatus.startsAtMs - nowMs)
  );

  const activeLeaderboardId = megaStatus.isWeekendLive
    ? megaStatus.liveTestId
    : megaStatus.prevLiveTestId;
  const activeShift = megaStatus.isWeekendLive
    ? megaStatus.baseShift
    : megaStatus.prevBaseShift;
  const localAttempt = getLiveMegaAttemptLocal(megaStatus.liveTestId);
  const prevLocalAttempt = getLiveMegaAttemptLocal(megaStatus.prevLiveTestId);

  useEffect(() => {
    if (!activeLeaderboardId) return undefined;
    let cancelled = false;
    (async () => {
      try {
        const { supabase } = await import('../lib/supabaseClient');
        const { data } = await supabase.rpc('get_shift_leaderboard', {
          p_test_id: activeLeaderboardId,
          p_user_score: null,
        });
        if (!cancelled && data) setLiveStats(data);
      } catch {}
    })();
    return () => {
      cancelled = true;
    };
  }, [activeLeaderboardId]);

  if (!megaStatus.baseShift) return null;

  const handleLaunchWeekendMock = () => {
    if (megaStatus.isWeekendLive) {
      const payload = createLiveMegaTestPayload(megaStatus.baseShift, megaStatus.liveTestId, megaStatus.weekKey);
      if (payload && onStartLiveMega) onStartLiveMega(payload);
      return;
    }
    // Anti-cheat guard: on Mon-Fri never pre-launch the upcoming weekend's mixed paper.
    // Launch previous closed weekend's mixed paper in Practice Mode instead.
    if (megaStatus.prevBaseShift && megaStatus.prevLiveTestId) {
      const payload = createLiveMegaTestPayload(
        megaStatus.prevBaseShift,
        megaStatus.prevLiveTestId,
        megaStatus.prevWeekKey,
        { practice: true }
      );
      if (payload && onStartLiveMega) onStartLiveMega(payload);
    }
  };

  const handleOpenRanklistView = () => {
    const attemptToOpen = megaStatus.isWeekendLive ? localAttempt : prevLocalAttempt;
    if (attemptToOpen && onOpenMegaResult && activeShift) {
      const payload = createLiveMegaTestPayload(
        activeShift,
        activeLeaderboardId,
        megaStatus.isWeekendLive ? megaStatus.weekKey : megaStatus.prevWeekKey
      );
      onOpenMegaResult(payload, attemptToOpen);
    } else {
      setShowToppers((prev) => !prev);
    }
  };

  const participantsCount = liveStats?.total_participants ?? 0;
  const toppers = liveStats?.locked || megaStatus.isWeekendLive ? [] : (liveStats?.toppers || []);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-5">
      <div
        className={`rp-card-editorial rounded-lg border border-l-[6px] p-4 sm:p-5 bg-[#FFF7EF] shadow-[0_2px_8px_rgba(16,42,67,0.10)] ${
          megaStatus.isWeekendLive ? 'border-[#F0C9A8] border-l-[#B42318]' : 'border-[#F0C9A8] border-l-[#C24E0A]'
        }`}
      >
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="space-y-1.5 min-w-0">
            <div className="flex flex-wrap items-center gap-2 min-h-[24px]">
              <span
                className={`px-2.5 py-0.5 rounded-md text-[10px] font-bold uppercase tracking-wider flex items-center gap-1.5 border ${
                  megaStatus.isWeekendLive
                    ? 'bg-[#B42318] text-white border-[#B42318]'
                    : 'bg-[#102A43] text-white border-[#102A43]'
                }`}
              >
                <Crown className="w-3 h-3" />
                <span>
                  {megaStatus.isWeekendLive
                    ? 'ALL-INDIA WEEKEND MEGA LIVE'
                    : 'NEXT SAT–SUN ALL-INDIA LIVE MOCK'}
                </span>
              </span>

              {participantsCount > 0 && (
                <button type="button" onClick={() => setShowToppers((prev) => !prev)} aria-expanded={showToppers} className="px-2.5 py-0.5 min-h-[32px] rounded-md bg-[var(--rp-canvas)] border border-[var(--rp-border)] text-[11px] font-semibold text-[var(--rp-text-muted)] flex items-center gap-1 tabular-nums cursor-pointer touch-manipulation">
                  <Users className="w-3 h-3" aria-hidden="true" />
                  <span>{participantsCount} Aspirants Joined</span>
                </button>
              )}
            </div>

            <h3 className="font-display text-lg sm:text-xl font-extrabold text-[#102A43] leading-snug break-words">
              <button type="button" disabled={Boolean(loadingTestId)} onClick={megaStatus.isWeekendLive && localAttempt ? handleOpenRanklistView : handleLaunchWeekendMock} className="text-left cursor-pointer touch-manipulation hover:underline disabled:cursor-default">
                {megaStatus.baseShift.title}
              </button>
            </h3>
            <p className="text-[13px] leading-relaxed text-[#3D4A57]">
              {megaStatus.isWeekendLive
                ? 'Anti-Cheat Multi-Shift Mixed Paper live Saturday–Sunday! Scorecard, All-India Rank, Solutions & Winner Certificates unlock when weekend closes.'
                : 'Weekend Mega Mock runs every Sat–Sun from blended multi-shift pools. View last weekend\u2019s toppers or practice last weekend\u2019s paper free.'}
            </p>
          </div>

          {/* Right Countdown Digit Tiles + CTAs */}
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 shrink-0 min-w-0 lg:max-w-[55%]">
            <div className="px-3 py-2 rounded-md bg-[var(--rp-canvas)] border border-[var(--rp-border)] flex items-center justify-center gap-2">
              <div className="text-[10px] font-bold text-[var(--rp-text-muted)] uppercase hidden sm:flex items-center gap-1 pr-1 border-r border-[var(--rp-border)]">
                <Clock className="w-3 h-3 text-[#102A43]" />
                <span>{megaStatus.isWeekendLive ? 'Ends' : 'Starts'}</span>
              </div>
              <div className="flex items-center gap-1.5 tabular-nums font-mono">
                {[
                  { val: countdown.days, unit: 'D' },
                  { val: countdown.hours, unit: 'H' },
                  { val: countdown.minutes, unit: 'M' },
                  { val: countdown.seconds, unit: 'S' },
                ].map((seg) => (
                  <span
                    key={seg.unit}
                    className="px-2 py-1 rounded-md bg-[var(--rp-surface)] border border-[var(--rp-border)] text-xs font-bold text-[var(--rp-text)]"
                  >
                    {seg.val}
                    <span className="text-[10px] text-[var(--rp-text-muted)] ml-0.5">{seg.unit}</span>
                  </span>
                ))}
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2 min-h-[24px]">
              {megaStatus.isWeekendLive && !localAttempt && (
                <button
                  type="button"
                  onClick={handleLaunchWeekendMock}
                  disabled={Boolean(loadingTestId)}
                  className="flex-1 sm:flex-none justify-center min-h-[44px] px-4 py-2.5 rounded-md bg-[#C24E0A] hover:bg-[#B34A08] text-white font-bold text-[13px] cursor-pointer flex items-center gap-1.5 transition-colors text-center"
                >
                  <Zap className="w-4 h-4" />
                  <span>{user ? 'Join Live Mega Test' : '🔒 Login Free to Join Live Mega'}</span>
                </button>
              )}

              {megaStatus.isWeekendLive && localAttempt && (
                <button
                  type="button"
                  onClick={handleOpenRanklistView}
                  className="flex-1 sm:flex-none justify-center min-h-[44px] px-4 py-2.5 rounded-md bg-[#181B22] hover:opacity-90 text-white font-bold text-[13px] cursor-pointer flex items-center gap-1.5 text-center"
                >
                  <Trophy className="w-4 h-4 text-[#FBBF24]" />
                  <span>Sealed Receipt · Unlocks Sun Midnight</span>
                </button>
              )}

              {!megaStatus.isWeekendLive && megaStatus.prevBaseShift && (
                <button
                  type="button"
                  onClick={handleLaunchWeekendMock}
                  disabled={Boolean(loadingTestId)}
                  className="flex-1 sm:flex-none justify-center min-h-[44px] px-4 py-2.5 rounded-md bg-[#C24E0A] hover:bg-[#B34A08] text-white font-bold text-[13px] cursor-pointer flex items-center gap-1.5 transition-colors text-center"
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>Practice Last Weekend Paper</span>
                </button>
              )}

              <button
                type="button"
                onClick={() => setShowToppers((prev) => !prev)}
                className="flex-1 sm:flex-none justify-center min-h-[44px] px-3.5 py-2.5 rounded-md bg-white dark:bg-[#141822] hover:bg-[#FFF3EC] dark:hover:bg-[#1B2230] border border-[#C3CCD4] dark:border-[#252B3B] text-[var(--rp-text)] font-bold text-xs cursor-pointer flex items-center gap-1"
              >
                <Trophy className="w-3.5 h-3.5 text-[#102A43]" />
                <span>AIR Toppers</span>
                {showToppers ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
              </button>

              {localAttempt && activeShift && (
                <button
                  type="button"
                  onClick={() => {
                    const url = buildCbtChallengeUrl({
                      testId: activeShift.id,
                      testTitle: `Weekend Mega: ${activeShift.title}`,
                      score: localAttempt.score,
                      maxMarks: activeShift.maxMarks || 100,
                      accuracy: localAttempt.accuracy || 0,
                      challengerName: 'Me',
                    });
                    const msg = `*All-India Weekend Mega Mock Challenge!*\nI scored *${localAttempt.score}/${activeShift.maxMarks || 100}*.\nBeat my score here:\n${url}`;
                    window.open(`https://api.whatsapp.com/send?text=${encodeURIComponent(msg)}`, '_blank', 'noopener,noreferrer');
                  }}
                  className="flex-1 sm:flex-none justify-center min-h-[44px] px-3.5 py-2.5 rounded-md bg-white dark:bg-[#141822] hover:bg-[#FFF3EC] dark:hover:bg-[#1B2230] border border-[#C3CCD4] dark:border-[#252B3B] text-[#1D6FB8] font-bold text-xs cursor-pointer flex items-center gap-1"
                >
                  <Swords className="w-3.5 h-3.5" />
                  <span>Challenge Friend</span>
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Collapsible Live AIR Ranklist Preview */}
        {showToppers && (
          <div className="mt-4 pt-4 border-t border-[var(--rp-border)] space-y-2.5">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
              <span className="font-bold text-[#102A43] flex items-center gap-1.5">
                <Trophy className="w-4 h-4" />
                <span>
                  {megaStatus.isWeekendLive ? 'Current Weekend Live Toppers' : 'Last Weekend AIR Toppers'}
                </span>
              </span>
              {liveStats?.avg_score != null && (
                <span className="text-[11px] text-[var(--rp-text-muted)]">
                  Avg Score: <b className="text-[var(--rp-text)]">{liveStats.avg_score}</b> • Top:{' '}
                  <b className="text-[#102A43]">{liveStats.top_score}</b>
                </span>
              )}
            </div>

            {toppers.length === 0 ? (
              <div className="p-3 rounded-md bg-[var(--rp-canvas)] border border-[var(--rp-border)] text-xs text-[var(--rp-text-muted)]">
                Submissions for this weekend window are still being recorded. Submit your test to claim the first live Rank #1.
              </div>
            ) : (
              <div className="grid grid-cols-1 min-[400px]:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-2">
                {toppers.slice(0, 5).map((t) => (
                  <div
                    key={t.rank}
                    className={`p-2.5 rounded-md border text-xs flex items-center justify-between ${
                      t.is_me
                        ? 'bg-[var(--rp-surface-elevated)] border-[#102A43] text-[var(--rp-text)]'
                        : 'bg-[var(--rp-canvas)] border-[var(--rp-border)] text-[var(--rp-text)]'
                    }`}
                  >
                    <div className="min-w-0 flex items-center">
                      <span className="font-bold text-[#102A43] mr-1.5 shrink-0">#{t.rank}</span>
                      <span className="font-bold truncate">{t.display_name}</span>
                    </div>
                    <div className="font-bold text-[#1E7A46] shrink-0 ml-2">
                      {t.score}/{t.total_marks}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
