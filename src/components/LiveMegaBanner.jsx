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
    const targetShift = megaStatus.isWeekendLive ? megaStatus.baseShift : megaStatus.baseShift;
    const targetEventId = megaStatus.isWeekendLive ? megaStatus.liveTestId : megaStatus.liveTestId;
    const payload = createLiveMegaTestPayload(targetShift, targetEventId, megaStatus.weekKey);
    if (payload && onStartLiveMega) {
      onStartLiveMega(payload);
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
  const toppers = liveStats?.toppers || [];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-5">
      <div
        className={`rp-card-editorial rounded-lg border p-4 sm:p-5 bg-[var(--rp-surface)] ${
          megaStatus.isWeekendLive ? 'border-[#102A43]' : 'border-[var(--rp-border)]'
        }`}
      >
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="space-y-1.5">
            <div className="flex flex-wrap items-center gap-2 min-h-[24px]">
              <span
                className={`px-2.5 py-0.5 rounded-md text-[10px] font-bold uppercase tracking-wider flex items-center gap-1.5 border ${
                  megaStatus.isWeekendLive
                    ? 'bg-[var(--rp-surface-elevated)] text-[#102A43] border-[var(--rp-border)]'
                    : 'bg-[var(--rp-surface-elevated)] text-[#102A43] border-[var(--rp-border)]'
                }`}
              >
                <Crown className="w-3 h-3" />
                <span>
                  {megaStatus.isWeekendLive
                    ? 'ALL-INDIA WEEKEND LIVE MOCK TEST'
                    : 'NEXT SAT–SUN ALL-INDIA LIVE MOCK'}
                </span>
              </span>

              {participantsCount > 0 && (
                <span className="px-2.5 py-0.5 rounded-md bg-[var(--rp-canvas)] border border-[var(--rp-border)] text-[11px] font-semibold text-[var(--rp-text-muted)] flex items-center gap-1 tabular-nums">
                  <Users className="w-3 h-3" />
                  <span>{participantsCount} aspirants have joined</span>
                </span>
              )}
            </div>

            <h3 className="font-display text-base sm:text-xl font-bold text-[var(--rp-text)]">
              {megaStatus.baseShift.title}
            </h3>
            <p className="text-xs text-[var(--rp-text-muted)]">
              {megaStatus.isWeekendLive
                ? 'Free for all aspirants during the Saturday–Sunday window. Submit the test to view your all-India rank, percentile and zone cutoff estimate.'
                : 'An all-India live mock test runs every Saturday and Sunday. View last weekend’s rankings or start practising now.'}
            </p>
          </div>

          {/* Right Countdown Digit Tiles + CTAs */}
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 shrink-0">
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
                    <span className="text-[9px] text-[var(--rp-text-muted)] ml-0.5">{seg.unit}</span>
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
                  className="px-4 py-2.5 rounded-md bg-[#F06414] hover:opacity-90 text-white font-bold text-xs cursor-pointer flex items-center gap-1.5 transition-colors"
                >
                  <Zap className="w-4 h-4" />
                  <span>Join the Live Mock Test</span>
                </button>
              )}

              {megaStatus.isWeekendLive && localAttempt && (
                <button
                  type="button"
                  onClick={handleOpenRanklistView}
                  className="px-4 py-2.5 rounded-md bg-[#1E7A46] hover:opacity-90 text-white font-bold text-xs cursor-pointer flex items-center gap-1.5"
                >
                  <Trophy className="w-4 h-4" />
                  <span>My Rank and Solutions ({localAttempt.score})</span>
                </button>
              )}

              {!megaStatus.isWeekendLive && (
                <button
                  type="button"
                  onClick={handleLaunchWeekendMock}
                  disabled={Boolean(loadingTestId)}
                  className="px-4 py-2.5 rounded-md bg-[#F06414] hover:opacity-90 text-white font-bold text-xs cursor-pointer flex items-center gap-1.5 transition-colors"
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>Early Practice Shift</span>
                </button>
              )}

              <button
                type="button"
                onClick={() => setShowToppers((prev) => !prev)}
                className="px-3.5 py-2.5 rounded-md bg-[var(--rp-surface)] hover:bg-[var(--rp-surface-elevated)] border border-[var(--rp-border)] text-[var(--rp-text)] font-bold text-xs cursor-pointer flex items-center gap-1"
              >
                <Trophy className="w-3.5 h-3.5 text-[#102A43]" />
                <span>Rankings</span>
                {showToppers ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
              </button>

              {localAttempt && activeShift && (
                <button
                  type="button"
                  onClick={() => {
                    const url = buildCbtChallengeUrl({
                      testId: activeShift.id,
                      testTitle: `Weekend Live Mock: ${activeShift.title}`,
                      score: localAttempt.score,
                      maxMarks: activeShift.maxMarks || 100,
                      accuracy: localAttempt.accuracy || 0,
                      challengerName: 'Me',
                    });
                    const msg = `I scored *${localAttempt.score}/${activeShift.maxMarks || 100}* in the all-India weekend live mock test on RailwayPrep. Try the test and compare your score:\n${url}`;
                    window.open(`https://api.whatsapp.com/send?text=${encodeURIComponent(msg)}`, '_blank', 'noopener,noreferrer');
                  }}
                  className="px-3.5 py-2.5 rounded-md bg-[var(--rp-surface)] hover:bg-[var(--rp-surface-elevated)] border border-[var(--rp-border)] text-[#1D6FB8] font-bold text-xs cursor-pointer flex items-center gap-1"
                >
                  <Swords className="w-3.5 h-3.5" />
                  <span>Share Challenge</span>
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
                  {megaStatus.isWeekendLive ? 'Current Weekend Rankings' : 'Last Weekend’s Rankings'}
                </span>
              </span>
              {liveStats?.avg_score != null && (
                <span className="text-[11px] text-[var(--rp-text-muted)]">
                  Average score: <b className="text-[var(--rp-text)]">{liveStats.avg_score}</b> • Top:{' '}
                  <b className="text-[#102A43]">{liveStats.top_score}</b>
                </span>
              )}
            </div>

            {toppers.length === 0 ? (
              <div className="p-3 rounded-md bg-[var(--rp-canvas)] border border-[var(--rp-border)] text-xs text-[var(--rp-text-muted)]">
                Submissions for this weekend are being recorded. Submit the test to appear in the live rankings.
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-2">
                {toppers.slice(0, 5).map((t) => (
                  <div
                    key={t.rank}
                    className={`p-2.5 rounded-md border text-xs flex items-center justify-between ${
                      t.is_me
                        ? 'bg-[var(--rp-surface-elevated)] border-[#102A43] text-[var(--rp-text)]'
                        : 'bg-[var(--rp-canvas)] border-[var(--rp-border)] text-[var(--rp-text)]'
                    }`}
                  >
                    <div className="min-w-0">
                      <span className="font-bold text-[#102A43] mr-1.5">#{t.rank}</span>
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
