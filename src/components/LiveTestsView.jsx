import React, { useEffect, useMemo, useState } from 'react';
import {
  Award,
  CalendarClock,
  ChevronRight,
  Clock,
  Crown,
  FileCheck2,
  HelpCircle,
  Layers,
  Radio,
  ShieldCheck,
  Trophy,
  Users,
  Wallet,
  Zap,
} from 'lucide-react';
import {
  createLiveTestPayload,
  formatCountdown,
  formatLiveDate,
  formatLiveWindow,
  getLiveAttemptLocal,
  getLiveTestSchedule,
} from '../utils/liveTestSchedule';
import { useLiveCatalog } from './useLiveCatalog';
import LiveTestCard from './LiveTestCard';
import LeaderboardCard from './LeaderboardCard';
import LeaderboardView from './LeaderboardView';
import TelegramCta from './TelegramCta';
import {
  DEFAULT_LEADERBOARD_REWARDS_CONFIG,
  fetchLeaderboardRewardsConfig,
  formatLeaderboardCycleTag,
  formatLeaderboardPeriodLabel,
} from '../utils/leaderboardRewardsConfig';

const WORKSPACE_TABS = [
  { id: 'today', label: 'Live Arena', icon: Radio },
  { id: 'leaderboard', label: 'All-India Leaderboard', icon: Trophy },
  { id: 'upcoming', label: '3-Day Schedule', icon: CalendarClock },
  { id: 'rules', label: 'Prizes & FAQ', icon: Award },
];

export default function LiveTestsView({
  railwayTests = [],
  onStartMock,
  onViewClosedResult = null,
  onNavigateTab,
  loadingTestId = null,
  user = null,
  profile = null,
  attemptSummaries = {},
  onOpenAuth,
}) {
  const [section, setSection] = useState(() => { try { const v = new URLSearchParams(window.location.search).get('section'); return ['today','leaderboard','upcoming'].includes(v) ? v : 'today'; } catch { return 'today'; } });
  useEffect(() => {
    if (window.location.pathname !== '/live-tests') return;
    try {
      const url = new URL(window.location.href);
      if (section === 'today') url.searchParams.delete('section'); else url.searchParams.set('section', section);
      window.history.replaceState(window.history.state, '', url);
    } catch {}
  }, [section]);
  const [nowMs, setNowMs] = useState(() => Date.now());
  const [rewardsCfg, setRewardsCfg] = useState(DEFAULT_LEADERBOARD_REWARDS_CONFIG);

  const { tests: catalog, catalogReady } = useLiveCatalog(railwayTests, { eager: true });

  useEffect(() => {
    const t = setInterval(() => setNowMs(Date.now()), 1000);
    return () => clearInterval(t);
  }, []);

  useEffect(() => {
    let cancelled = false;
    import('../lib/supabaseClient')
      .then(({ supabase }) => fetchLeaderboardRewardsConfig(supabase))
      .then((cfg) => {
        if (!cancelled && cfg) setRewardsCfg(cfg);
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, []);

  const schedule = useMemo(
    () => (catalogReady ? getLiveTestSchedule(catalog, nowMs, 3) : null),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [catalog, catalogReady, Math.floor(nowMs / 60000)]
  );

  const fullSlot = schedule?.today?.full || null;
  const heroCountdownMs =
    fullSlot?.state === 'live'
      ? Math.max(0, fullSlot.endsAtMs - nowMs)
      : fullSlot?.state === 'upcoming'
        ? Math.max(0, fullSlot.startsAtMs - nowMs)
        : 0;

  const rewardPillText = rewardsCfg.active ? rewardsCfg.homeBadgeText : '';

  const heroLocalAttempt = fullSlot?.liveTestId ? getLiveAttemptLocal(fullSlot.liveTestId) : null;

  const handleHeroStart = () => {
    if (!fullSlot?.baseTest || !onStartMock) {
      setSection('today');
      return;
    }
    if (fullSlot.state === 'live') {
      if (heroLocalAttempt) {
        setSection('today');
        return;
      }
      const payload = createLiveTestPayload(fullSlot, { practice: false });
      if (payload) onStartMock(payload);
      return;
    }
    if (fullSlot.state === 'upcoming') {
      const ySlot = schedule?.yesterday?.full;
      if (ySlot?.baseTest) {
        const payload = createLiveTestPayload(ySlot, { practice: true });
        if (payload) onStartMock(payload);
      } else {
        setSection('today');
      }
      return;
    }
    if (heroLocalAttempt && onViewClosedResult) {
      onViewClosedResult(createLiveTestPayload(fullSlot), heroLocalAttempt);
      return;
    }
    const payload = createLiveTestPayload(fullSlot, { practice: true });
    if (payload) onStartMock(payload);
  };

  return (
    <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 py-5 sm:py-7 space-y-5">
      {/* 1. Deep Charcoal Command Hero (Option 1 + Option 5 Reward Pool) */}
      <section
        aria-label="All-India Railway Live Tests and Rewards"
        className="rp-keep-dark rounded-2xl bg-gradient-to-r from-[#181B22] to-[#242936] border border-[#2A303E] p-5 sm:p-6 text-white shadow-sm"
      >
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-5">
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-[#DC2626] text-white text-[10.5px] font-black uppercase tracking-wider rp-keep-white">
                <span aria-hidden="true">🔥</span> HOT CONTEST
              </span>
              <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-emerald-500/20 border border-emerald-400/40 text-[#4ADE80] text-[10.5px] font-black uppercase tracking-wider">
                <span className="w-1.5 h-1.5 rounded-full bg-[#4ADE80] animate-pulse" aria-hidden="true" />
                {fullSlot?.state === 'live'
                  ? `LIVE TODAY • ${formatLiveWindow()} IST`
                  : `DAILY WINDOW • ${formatLiveWindow()} IST`}
              </span>
              {rewardsCfg.active && (
                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-[#EA580C]/20 border border-[#EA580C]/45 text-[#FDBA74] text-[10.5px] font-black uppercase tracking-wider">
                  <Wallet className="w-3 h-3" aria-hidden="true" />
                  {formatLeaderboardCycleTag(rewardsCfg.activePeriod)}
                </span>
              )}
            </div>

            <h1 className="mt-2.5 text-2xl sm:text-3xl font-black tracking-tight text-white">
              All-India Railway Live Tests &amp; Topper Rewards
            </h1>
            <p className="mt-1.5 text-[13.5px] text-slate-300 max-w-2xl">
              Daily Full CBT + Subject Speed live windows on TCS pattern. Climb the{' '}
              <strong className="text-white">Daily / Weekly / 1-Year Leaderboard</strong> and earn{' '}
              <strong className="text-[#4ADE80]">{rewardsCfg.homeBadgeText}</strong>.
            </p>

            <div className="mt-4 flex flex-wrap items-center gap-2.5">
              {fullSlot && (
                <button
                  type="button"
                  onClick={handleHeroStart}
                  disabled={loadingTestId === fullSlot.liveTestId || loadingTestId === fullSlot.baseTest?.id}
                  className="min-h-[42px] px-5 py-2.5 rounded-xl bg-[#EA580C] hover:bg-[#C24E0A] text-white text-[13.5px] font-extrabold inline-flex items-center gap-1.5 cursor-pointer transition"
                >
                  <Zap className="w-4 h-4" aria-hidden="true" />
                  {fullSlot.state === 'live'
                    ? heroLocalAttempt
                      ? 'Submitted · Unlocks 9 PM IST'
                      : user
                        ? 'Start Today Full Live Mock →'
                        : '🔒 Login Free to Join Live Contest →'
                    : fullSlot.state === 'upcoming'
                      ? user
                        ? 'Practice Yesterday’s Live Paper →'
                        : '🔒 Login Free to Practice Live Paper →'
                      : heroLocalAttempt
                        ? 'Open Scorecard & 9 PM Gift →'
                        : user
                          ? 'Attempt Today Paper as Practice →'
                          : '🔒 Login Free to Practice →'}
                </button>
              )}

              {heroCountdownMs > 0 && (
                <span className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-white/10 border border-white/15 text-[13px] font-bold text-white tabular-nums">
                  <Clock className="w-4 h-4 text-[#FB923C]" aria-hidden="true" />
                  {formatCountdown(heroCountdownMs)}{' '}
                  <span className="text-slate-300 font-medium text-[11.5px]">
                    {fullSlot?.state === 'live' ? 'remaining' : 'until open'}
                  </span>
                </span>
              )}
            </div>
          </div>

          {/* Option 5 Right Reward Box */}
          {rewardsCfg.active && (
            <div className="lg:w-[330px] shrink-0 rounded-2xl bg-white/10 border border-white/15 p-4 backdrop-blur-xs">
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 text-[10.5px] font-black uppercase tracking-wider text-[#FDBA74]">
                  <Award className="w-3.5 h-3.5" aria-hidden="true" />
                  Live Reward Pool
                </span>
                <span className="px-2 py-0.5 rounded bg-emerald-500/20 text-[#4ADE80] text-[10px] font-black uppercase">
                  {formatLeaderboardPeriodLabel(rewardsCfg.activePeriod)}
                </span>
              </div>
              <p className="mt-1.5 text-[14px] font-extrabold text-white leading-snug">
                {rewardsCfg.headline}
              </p>
              <div className="mt-2.5 flex flex-wrap gap-1.5 text-[11px] font-bold text-slate-200">
                {rewardsCfg.tiers.slice(0, 3).map((t) => (
                  <span key={t.rankLabel} className="px-2 py-1 rounded-lg bg-[#11151E] border border-white/10">
                    {t.rankLabel}: <strong className="text-[#4ADE80]">{t.walletInr > 0 ? `₹${t.walletInr}` : 'Pass Pro'}</strong>
                  </span>
                ))}
              </div>
              <button
                type="button"
                onClick={() => setSection('leaderboard')}
                className="mt-3 text-[12px] font-bold text-[#FB923C] hover:underline cursor-pointer inline-flex items-center gap-1"
              >
                Check Standings &amp; Flexible 1-Year Ranks →
              </button>
            </div>
          )}
        </div>
      </section>

      {/* 2. Option 5 4-Tab Workspace Navigation Bar */}
      <nav
        aria-label="Live tests workspace tabs"
        className="flex flex-wrap items-center gap-2 rounded-2xl bg-white dark:bg-[#141822] border border-[#DFE3E8] dark:border-[#252B3B] p-1.5 shadow-xs"
      >
        {WORKSPACE_TABS.map((t) => {
          const Icon = t.icon;
          const active = section === t.id;
          return (
            <button
              key={t.id}
              type="button"
              aria-current={active ? 'page' : undefined}
              onClick={() => setSection(t.id)}
              className={`min-h-[40px] px-4 py-2 rounded-xl text-[13px] font-extrabold inline-flex items-center gap-2 cursor-pointer transition ${
                active
                  ? 'bg-[#EA580C] text-white shadow-xs'
                  : 'text-[#475569] dark:text-[#94A3B8] hover:bg-[#FAF9F6] dark:hover:bg-[#1C2230] hover:text-[#111827] dark:hover:text-white'
              }`}
            >
              <Icon className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>{t.label}</span>
            </button>
          );
        })}
      </nav>

      {/* TAB 1: LIVE ARENA (Today Full + Subject + Inline Leaderboard + Schedule Preview) */}
      {section === 'today' && (
        <div className="space-y-5">
          {!schedule ? (
            <div className="rounded-2xl bg-white dark:bg-[#141822] border border-[#DFE3E8] dark:border-[#252B3B] p-6 text-[13.5px] text-[#64748B] dark:text-[#94A3B8]" role="status">
              Loading today&rsquo;s All-India live schedule &amp; leaderboard…
            </div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
              {/* Left 60% Bento Column: Today's Active Live Tests + Challenge + 3-Day Preview */}
              <div className="lg:col-span-7 space-y-4">
                {schedule.today.full && (
                  <LiveTestCard
                    slot={schedule.today.full}
                    nowMs={nowMs}
                    onStartMock={onStartMock}
                    onViewClosedResult={onViewClosedResult}
                    onViewLeaderboard={() => setSection('leaderboard')}
                    loadingTestId={loadingTestId}
                    rewardPill={rewardPillText}
                    user={user}
                  />
                )}

                {schedule.today.subject && (
                  <LiveTestCard
                    slot={schedule.today.subject}
                    nowMs={nowMs}
                    onStartMock={onStartMock}
                    onViewClosedResult={onViewClosedResult}
                    onViewLeaderboard={() => setSection('leaderboard')}
                    loadingTestId={loadingTestId}
                    user={user}
                  />
                )}

                {/* Challenge Friends + Upcoming 3-Day Snapshot */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <div className="rounded-2xl bg-white dark:bg-[#141822] border border-[#DFE3E8] dark:border-[#252B3B] p-4 shadow-xs flex flex-col justify-between">
                    <div>
                      <span className="inline-flex items-center gap-1.5 text-[10.5px] font-black uppercase tracking-wider text-[#EA580C]">
                        <Users className="w-3.5 h-3.5" aria-hidden="true" />
                        Group Competition
                      </span>
                      <h3 className="mt-1.5 text-[15px] font-extrabold text-[#111827] dark:text-[#F8FAFC]">
                        Challenge Friends Group Test
                      </h3>
                      <p className="mt-1 text-[12.5px] text-[#64748B] dark:text-[#94A3B8]">
                        Create a shared exam room link &amp; compare instant group ranks.
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => onNavigateTab?.('group-test')}
                      className="mt-3 min-h-[38px] px-3.5 rounded-xl bg-[#FAF9F6] dark:bg-[#0B0E14] border border-[#DFE3E8] dark:border-[#2E3648] hover:border-[#EA580C] text-[12.5px] font-extrabold text-[#111827] dark:text-[#F8FAFC] cursor-pointer inline-flex items-center justify-between"
                    >
                      <span>Create / Join Group Room</span>
                      <ChevronRight className="w-4 h-4 text-[#EA580C]" aria-hidden="true" />
                    </button>
                  </div>

                  <div className="rounded-2xl bg-white dark:bg-[#141822] border border-[#DFE3E8] dark:border-[#252B3B] p-4 shadow-xs flex flex-col justify-between">
                    <div>
                      <span className="inline-flex items-center gap-1.5 text-[10.5px] font-black uppercase tracking-wider text-[#16A34A]">
                        <CalendarClock className="w-3.5 h-3.5" aria-hidden="true" />
                        Next 3 Days
                      </span>
                      <h3 className="mt-1.5 text-[15px] font-extrabold text-[#111827] dark:text-[#F8FAFC]">
                        Upcoming Live Tests
                      </h3>
                      <p className="mt-1 text-[12.5px] text-[#64748B] dark:text-[#94A3B8]">
                        {schedule.upcoming.slice(0, 2).map((u) => `${u.exam?.label || 'RRB'} (${formatLiveDate(u.dateKey).split(',')[0]})`).join(' · ')}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setSection('upcoming')}
                      className="mt-3 min-h-[38px] px-3.5 rounded-xl bg-[#FAF9F6] dark:bg-[#0B0E14] border border-[#DFE3E8] dark:border-[#2E3648] hover:border-[#EA580C] text-[12.5px] font-extrabold text-[#111827] dark:text-[#F8FAFC] cursor-pointer inline-flex items-center justify-between"
                    >
                      <span>View 3-Day Schedule &amp; Notify</span>
                      <ChevronRight className="w-4 h-4 text-[#EA580C]" aria-hidden="true" />
                    </button>
                  </div>
                </div>
              </div>

              {/* Right 40% Bento Column: Interactive Flexible Leaderboard Dock */}
              <div className="lg:col-span-5 lg:sticky lg:top-20 space-y-4">
                <LeaderboardCard
                  limit={7}
                  onOpenLeaderboard={() => setSection('leaderboard')}
                  initialPeriod={rewardsCfg.activePeriod}
                />

                <TelegramCta
                  compact
                  placement="live-tests"
                  title="Never miss a 9 AM live test or prize announcement"
                  subtitle="Daily reminders & instant rank PDFs on our official Telegram."
                />
              </div>
            </div>
          )}
        </div>
      )}

      {/* TAB 2: FULL ALL-INDIA LEADERBOARD & FILTERABLE STANDINGS */}
      {section === 'leaderboard' && (
        <LeaderboardView
          embedded
          user={user}
          profile={profile}
          attemptSummaries={attemptSummaries}
          onOpenAuth={onOpenAuth}
          onNavigateTab={onNavigateTab}
        />
      )}

      {/* TAB 3: UPCOMING 3-DAY SCHEDULE + YESTERDAY RESULTS */}
      {section === 'upcoming' && (
        <div className="space-y-6">
          {!schedule ? (
            <p className="text-[13.5px] text-[#64748B] dark:text-[#94A3B8]">Loading schedule…</p>
          ) : (
            <>
              <section className="space-y-3">
                <h2 className="text-lg font-extrabold text-[#111827] dark:text-[#F8FAFC]">
                  Next 3 Days Live Exam Calendar (09:00 AM – 09:00 PM IST)
                </h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {schedule.upcoming.map((day) => (
                    <React.Fragment key={day.dateKey}>
                      {day.full && (
                        <LiveTestCard
                          slot={day.full}
                          nowMs={nowMs}
                          onStartMock={onStartMock}
                          loadingTestId={loadingTestId}
                          compact
                          showDate
                          rewardPill={rewardPillText}
                        />
                      )}
                      {day.subject && (
                        <LiveTestCard
                          slot={day.subject}
                          nowMs={nowMs}
                          onStartMock={onStartMock}
                          loadingTestId={loadingTestId}
                          compact
                          showDate
                        />
                      )}
                    </React.Fragment>
                  ))}
                </div>
              </section>

              {schedule.yesterday && (schedule.yesterday.full || schedule.yesterday.subject) && (
                <section className="space-y-3 pt-2">
                  <h2 className="text-lg font-extrabold text-[#111827] dark:text-[#F8FAFC]">
                    Yesterday&rsquo;s Closed Live Tests (View Toppers &amp; Practice)
                  </h2>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {schedule.yesterday.full && (
                      <LiveTestCard
                        slot={schedule.yesterday.full}
                        nowMs={nowMs}
                        onStartMock={onStartMock}
                        onViewClosedResult={onViewClosedResult}
                        onViewLeaderboard={() => setSection('leaderboard')}
                        loadingTestId={loadingTestId}
                        compact
                        showDate
                        user={user}
                      />
                    )}
                    {schedule.yesterday.subject && (
                      <LiveTestCard
                        slot={schedule.yesterday.subject}
                        nowMs={nowMs}
                        onStartMock={onStartMock}
                        onViewClosedResult={onViewClosedResult}
                        onViewLeaderboard={() => setSection('leaderboard')}
                        loadingTestId={loadingTestId}
                        compact
                        showDate
                        user={user}
                      />
                    )}
                  </div>
                </section>
              )}
            </>
          )}
        </div>
      )}

      {/* TAB 4: PRIZE & WALLET RULES + LIVE FAQ */}
      {section === 'rules' && (
        <div className="space-y-5">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {rewardsCfg.tiers.map((t, i) => (
              <div key={t.rankLabel} className="rounded-2xl bg-white dark:bg-[#141822] border border-[#DFE3E8] dark:border-[#252B3B] p-5 shadow-xs">
                <span className="inline-flex items-center gap-1.5 text-[11px] font-black uppercase tracking-wider text-[#EA580C]">
                  {i === 0 ? <Crown className="w-3.5 h-3.5" /> : <Wallet className="w-3.5 h-3.5" />}
                  {t.rankLabel}
                </span>
                <p className="mt-2 text-lg font-black text-[#111827] dark:text-[#F8FAFC]">{t.bonusLabel}</p>
                <p className="mt-1 text-[12.5px] text-[#64748B] dark:text-[#94A3B8]">
                  Active Cycle: {formatLeaderboardPeriodLabel(rewardsCfg.activePeriod)} (Admin flexible across Daily / Weekly / Monthly / 1-Year).
                </p>
              </div>
            ))}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="rounded-2xl bg-white dark:bg-[#141822] border border-[#DFE3E8] dark:border-[#252B3B] p-5 space-y-3 shadow-xs">
              <h2 className="flex items-center gap-2 text-[16px] font-extrabold text-[#111827] dark:text-[#F8FAFC]">
                <ShieldCheck className="w-5 h-5 text-[#16A34A]" aria-hidden="true" />
                Anti-Cheat Rules, Gift Surprises &amp; Winner Certificates
              </h2>
              <ol className="space-y-2.5 text-[13.5px] leading-relaxed text-[#475569] dark:text-[#94A3B8]">
                <li><strong className="text-[#111827] dark:text-[#F8FAFC]">1. Mixed Multi-Shift Paper (Anti-Cheat):</strong> Every Live Test dynamically blends &amp; shuffles balanced section questions across 6–10 official shifts — no user can pre-solve the same PYQ paper beforehand.</li>
                <li><strong className="text-[#111827] dark:text-[#F8FAFC]">2. 09:00 PM IST Result &amp; Paper Unlock:</strong> Submissions seal immediately; your Scorecard, All-India Rank, Detailed Solutions &amp; Question Paper unlock together once the window closes at 9:00 PM IST.</li>
                <li><strong className="text-[#111827] dark:text-[#F8FAFC]">3. 9 PM Mystery Gift &amp; Streak Boxes:</strong> At 9 PM reveal, scratch your Live Gift Card (+Points / ₹5–₹10 Wallet / 3–7d Study Pass) + unlock Streak Gift Boxes on 3 / 7 / 14 / 30 consecutive days.</li>
                <li><strong className="text-[#111827] dark:text-[#F8FAFC]">4. Verified Winner Certificates:</strong> Top 10 ranked toppers &amp; Top 10% percentile distinction finishers get an instant downloadable HD Certificate with QR verification ID!</li>
              </ol>
            </div>

            <div className="rounded-2xl bg-white dark:bg-[#141822] border border-[#DFE3E8] dark:border-[#252B3B] p-5 space-y-2.5 shadow-xs">
              <h2 className="flex items-center gap-2 text-[16px] font-extrabold text-[#111827] dark:text-[#F8FAFC]">
                <HelpCircle className="w-5 h-5 text-[#EA580C]" aria-hidden="true" />
                Quick FAQ
              </h2>
              {[
                ['Why is my live scorecard locked before 9:00 PM IST?', 'Locking marks & solutions until 9:00 PM stops answer-sharing while the All-India exam window is live. Everything opens automatically at 9 PM.'],
                ['How do I win a Gift or Wallet Prize?', 'Top rankers win ₹50–₹250 Wallet + Pass Pro, while every valid live finisher (5+ Qs) unlocks a 9 PM Mystery Scratch Gift & 3/7/14/30-day Streak Gift Boxes.'],
                ['Who gets an Official Winner Certificate?', 'Top 10 rankers (#1 Gold, #2 Silver, #3 Bronze, #4–#10 Merit) and Top 10% Distinction candidates receive downloadable QR-verified PNG/PDF certificates.'],
              ].map(([q, a]) => (
                <div key={q} className="rounded-xl bg-[#FAF9F6] dark:bg-[#0B0E14] border border-[#DFE3E8] dark:border-[#252B3B] p-3">
                  <p className="text-[13px] font-extrabold text-[#111827] dark:text-[#F8FAFC]">{q}</p>
                  <p className="mt-1 text-[12px] leading-relaxed text-[#64748B] dark:text-[#94A3B8]">{a}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Persistent Cross-Promotion Row: 8,300+ Mock Series & Digialm Answer Key Checker */}
      {onNavigateTab && (
        <section aria-label="Promote CBT Mocks and Answer Key Checker" className="grid grid-cols-1 md:grid-cols-2 gap-3.5 pt-1">
          <button
            type="button"
            onClick={() => onNavigateTab('mock-tests')}
            className="text-left rounded-2xl bg-white dark:bg-[#141822] border border-[#DFE3E8] dark:border-[#252B3B] hover:border-[#EA580C] p-4 flex items-center justify-between gap-3 cursor-pointer transition shadow-xs"
          >
            <div>
              <span className="text-[10.5px] font-black uppercase tracking-wider text-[#EA580C]">Core Strength</span>
              <div className="mt-0.5 text-[15px] font-extrabold text-[#111827] dark:text-[#F8FAFC]">
                Explore 8,300+ CBT Mock Tests &amp; PYQ Shifts
              </div>
              <p className="text-[12px] text-[#64748B] dark:text-[#94A3B8] mt-0.5">
                RRB ALP, NTPC Grad/UG, Group D, Technician &amp; JE chapter/full series.
              </p>
            </div>
            <Layers className="w-6 h-6 text-[#EA580C] shrink-0" aria-hidden="true" />
          </button>

          <button
            type="button"
            onClick={() => onNavigateTab('cutoff-predictor')}
            className="text-left rounded-2xl bg-white dark:bg-[#141822] border border-[#DFE3E8] dark:border-[#252B3B] hover:border-[#16A34A] p-4 flex items-center justify-between gap-3 cursor-pointer transition shadow-xs"
          >
            <div>
              <span className="text-[10.5px] font-black uppercase tracking-wider text-[#16A34A]">Instant Rank Tool</span>
              <div className="mt-0.5 text-[15px] font-extrabold text-[#111827] dark:text-[#F8FAFC]">
                Check Digialm Answer Key Score &amp; Cutoff
              </div>
              <p className="text-[12px] text-[#64748B] dark:text-[#94A3B8] mt-0.5">
                Paste your official RRB response URL for normalized shift rank in 5 seconds.
              </p>
            </div>
            <FileCheck2 className="w-6 h-6 text-[#16A34A] shrink-0" aria-hidden="true" />
          </button>
        </section>
      )}
    </div>
  );
}
