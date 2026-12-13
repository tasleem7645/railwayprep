import React, { useEffect, useMemo, useState } from 'react';
import { BookOpen, CalendarDays, HelpCircle, ListChecks, Radio, Trophy, Users } from 'lucide-react';
import { ServiceHub, ServiceBackBar } from './ServiceHub';
import LiveTestCard from './LiveTestCard';
import TelegramCta from './TelegramCta';
import { getLiveTestSchedule, formatLiveWindow, formatLiveDate } from '../utils/liveTestSchedule';
import { LIVE_TEST_FAQS, buildFaqPageSchema, buildBreadcrumbListSchema, injectPageJsonLd } from '../utils/seoConfig';
import { useLiveCatalog } from './useLiveCatalog';

/**
 * /live-tests — Daily All-India Live Test hub.
 * Today's full mock + subject test, next 3 days (register/remind) and
 * yesterday's closed test with its real leaderboard. Schedule is computed
 * from the IST date and the full test bank, so it is identical for everyone.
 */
export default function LiveTestsView({ railwayTests = [], onStartMock, onNavigateTab, loadingTestId = null }) {
  const [nowMs, setNowMs] = useState(() => Date.now());
  // Hub landing first; a tile opens exactly one section with a back bar.
  const [section, setSection] = useState(null); // 'today' | 'subject' | 'upcoming' | 'leaderboard' | 'how' | 'faq'
  // Nested depth: an upcoming-day / FAQ tile opens exactly that item.
  const [nestedDay, setNestedDay] = useState(null);
  const [nestedFaq, setNestedFaq] = useState(null);
  const openSection = (next) => {
    setNestedDay(null);
    setNestedFaq(null);
    setSection(next);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };
  useEffect(() => {
    const t = setInterval(() => setNowMs(Date.now()), 1000);
    return () => clearInterval(t);
  }, []);

  useEffect(
    () =>
      injectPageJsonLd([
        buildFaqPageSchema(LIVE_TEST_FAQS),
        buildBreadcrumbListSchema([
          { name: 'Home', path: '/' },
          { name: 'Live Tests', path: '/live-tests' },
        ]),
      ]),
    []
  );

  const { tests: catalog, catalogReady } = useLiveCatalog(railwayTests, { eager: true });
  const schedule = useMemo(
    () => (catalogReady ? getLiveTestSchedule(catalog, nowMs, 3) : null),
    // Recompute the pick at most once a minute; countdown uses nowMs directly.
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [catalog, catalogReady, Math.floor(nowMs / 60000)]
  );

  return (
    <div className="bg-[#F5F8FC] dark:bg-[#0B0E14]">
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-10">
      <header className="rp-keep-dark rounded-2xl bg-gradient-to-r from-[#181B22] to-[#252936] border border-[#2A303E] p-5 sm:p-7 text-white shadow-sm">
        <p className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-red-500/20 border border-red-400/40 text-[11px] font-extrabold uppercase tracking-wider text-red-200">
          <span className="w-2 h-2 rounded-full bg-red-500 animate-pulse" aria-hidden="true" />
          <Radio className="w-3.5 h-3.5 text-[#FB923C]" aria-hidden="true" /> Daily All-India Live Test Window ({formatLiveWindow()} IST)
        </p>
        <h1 className="mt-3 text-[24px] sm:text-[34px] font-extrabold tracking-tight text-white leading-[1.14]">
          One live railway mock every day, with a real All-India rank
        </h1>
        <p className="mt-2.5 text-[13.5px] sm:text-[15px] leading-relaxed text-slate-300 max-w-3xl">
          Every day a full-length paper rotates across RRB NTPC, ALP, Group D and Technician. Submit inside the{' '}
          <strong className="text-white">{formatLiveWindow()} IST</strong> window for All-India ranking, normalized score, and percentile — free &amp; bilingual.
        </p>
      </header>

      {section === null ? (
        <div className="mt-8">
          <ServiceHub
            title="All Services"
            subtitle={`Choose a live-test service. Today's live window is ${formatLiveWindow()} IST.`}
            ariaLabel="Live test services"
            groups={[
              {
                label: 'Live Tests',
                tiles: [
                  { icon: Radio, tint: 'bg-[#FFE3D3] text-[#C24E0A]', title: "Today's Live Mock", desc: schedule?.today?.full?.baseTest?.title || 'Full-length All-India live paper with real rank', badge: schedule?.today?.state === 'live' ? 'Live' : undefined, onClick: () => openSection('today') },
                  { icon: BookOpen, tint: 'bg-[#EEF5FC] text-[#1D6FB8]', title: 'Subject Test', desc: schedule?.today?.subject?.baseTest?.title || "Today's focused subject live test", badge: schedule?.today?.state === 'live' ? 'Live' : undefined, onClick: () => openSection('subject') },
                  { icon: CalendarDays, tint: 'bg-[#EEF5FC] text-[#1D6FB8]', title: 'Upcoming Tests', desc: 'Next 3 days — register for a reminder', onClick: () => openSection('upcoming') },
                  { icon: Trophy, tint: 'bg-[#FFE3D3] text-[#C24E0A]', title: 'Leaderboard & Results', desc: "Yesterday's final leaderboard and rank", onClick: () => openSection('leaderboard') },
                  { icon: Users, tint: 'bg-[#E7F8EE] text-[#1E7A46]', title: 'Friends Group Test', desc: 'Create a private room, invite friends, compare every detail', badge: 'FREE', onClick: () => onNavigateTab?.('group-test') },
                ],
              },
              {
                label: 'Guide',
                tiles: [
                  { icon: ListChecks, tint: 'bg-[#EEF5FC] text-[#1D6FB8]', title: 'How It Works', desc: 'Window, marking, rank and review explained', onClick: () => openSection('how') },
                  { icon: HelpCircle, tint: 'bg-[#FFE3D3] text-[#C24E0A]', title: 'Frequently Asked Questions', desc: 'Common questions about live tests', onClick: () => openSection('faq') },
                ],
              },
            ]}
          />
        </div>
      ) : (
        <div className="mt-8">
          <ServiceBackBar
            title={section === 'today' ? "Today's Live Mock" : section === 'subject' ? 'Subject Test' : section === 'upcoming' ? 'Upcoming Tests' : section === 'leaderboard' ? 'Leaderboard & Results' : section === 'how' ? 'How It Works' : 'Frequently Asked Questions'}
            onBack={() => openSection(null)}
          />
        </div>
      )}

      {section !== null && section !== 'how' && section !== 'faq' && (!catalogReady || !schedule ? (
        <div className="mt-8 rounded-2xl border border-[#E3EAF2] bg-white shadow-[0_4px_18px_rgba(16,42,67,0.06)] p-6 text-[14px] text-[#5B6570]" role="status">
          Loading today&rsquo;s live test…
        </div>
      ) : (
        <>
          {section === 'today' && (
          <section aria-label="Today's live mock" className="mt-6 space-y-4">
            <h2 className="text-xl sm:text-2xl font-extrabold tracking-tight text-[#102A43] flex items-center gap-2.5">
              Today&rsquo;s Live Mock
            </h2>
            {schedule.today.full ? (
              <LiveTestCard slot={schedule.today.full} nowMs={nowMs} onStartMock={onStartMock} loadingTestId={loadingTestId} />
            ) : (
              <p className="text-[13px] text-[#5B6570]">No live mock is scheduled for today.</p>
            )}
            {schedule.today.state === 'closed' && (
              <p className="text-[13px] text-[#5B6570]">
                Today&rsquo;s live window has closed. You can still attempt the paper as practice, or
                register for tomorrow&rsquo;s live test from Upcoming Tests.
              </p>
            )}
          </section>
          )}

          {section === 'subject' && (
          <section aria-label="Today's subject test" className="mt-6 space-y-4">
            <h2 className="text-xl sm:text-2xl font-extrabold tracking-tight text-[#102A43] flex items-center gap-2.5">
              Today&rsquo;s Subject Test
            </h2>
            {schedule.today.subject ? (
              <LiveTestCard slot={schedule.today.subject} nowMs={nowMs} onStartMock={onStartMock} loadingTestId={loadingTestId} />
            ) : (
              <p className="text-[13px] text-[#5B6570]">No subject test is scheduled for today.</p>
            )}
            {schedule.today.state === 'closed' && (
              <p className="text-[13px] text-[#5B6570]">
                Today&rsquo;s live window has closed. You can still attempt the paper as practice.
              </p>
            )}
          </section>
          )}

          {section === 'upcoming' && (
          <section aria-label="Upcoming live tests" className="mt-6 space-y-4">
            <h2 className="text-xl sm:text-2xl font-extrabold tracking-tight text-[#102A43] flex items-center gap-2.5">
              <span className="w-9 h-9 rounded-[10px] bg-[#EFF5FB] flex items-center justify-center shrink-0"><CalendarDays className="w-5 h-5 text-[#102A43]" aria-hidden="true" /></span>
              Upcoming — Register for a Reminder
            </h2>
            {nestedDay ? (
              <div className="space-y-4">
                <ServiceBackBar backLabel="Upcoming Tests" title={nestedDay.full?.label} onBack={() => setNestedDay(null)} />
                <LiveTestCard slot={nestedDay.full} nowMs={nowMs} onStartMock={onStartMock} loadingTestId={loadingTestId} showDate />
              </div>
            ) : (
              <ServiceHub
                title="Choose a Day"
                subtitle="Register for a reminder, or open a day to see its paper."
                ariaLabel="Upcoming live test days"
                groups={[{
                  label: 'Next 3 Days',
                  tiles: schedule.upcoming.filter((day) => day.full).map((day) => ({
                    icon: CalendarDays,
                    tint: 'bg-[#EEF5FC] text-[#1D6FB8]',
                    title: day.full.label || 'Live Mock Test',
                    desc: `${formatLiveDate(day.dateKey)} · ${formatLiveWindow()} IST · ${day.full.baseTest?.title || ''}`,
                    badge: 'Register',
                    onClick: () => setNestedDay(day),
                  })),
                }]}
              />
            )}
          </section>
          )}

          {section === 'leaderboard' && (
          <section aria-label="Yesterday's closed live test" className="mt-6 space-y-4">
            <h2 className="text-xl sm:text-2xl font-extrabold tracking-tight text-[#102A43] flex items-center gap-2.5">
              <span className="w-9 h-9 rounded-[10px] bg-[#EFF5FB] flex items-center justify-center shrink-0"><Trophy className="w-5 h-5 text-[#102A43]" aria-hidden="true" /></span>
              Yesterday&rsquo;s Live Test — Final Leaderboard
            </h2>
            {schedule.yesterday.full && (
              <LiveTestCard
                slot={schedule.yesterday.full}
                nowMs={nowMs}
                onStartMock={onStartMock}
                loadingTestId={loadingTestId}
                showDate
              />
            )}
          </section>
          )}
        </>
      ))}

      {section === 'how' && (
      <section aria-label="How the live test works" className="mt-6 max-w-3xl bg-white rounded-2xl border border-[#E3EAF2] shadow-[0_4px_18px_rgba(16,42,67,0.06)] p-5 sm:p-7">
        <h2 className="text-xl font-extrabold tracking-tight text-[#102A43]">How it works</h2>
        <ol className="mt-3 space-y-2 text-[14px] leading-relaxed text-[#3D4A57] list-decimal pl-5">
          <li>Register free for tomorrow&rsquo;s test, or start today&rsquo;s test inside the {formatLiveWindow()} IST window.</li>
          <li>Attempt the full paper in the TCS-pattern CBT interface with negative marking (-0.33).</li>
          <li>Submit to see your score, accuracy, live rank and percentile from real recorded attempts.</li>
          <li>Review solutions, check why marks were lost, and challenge a friend on the same paper.</li>
        </ol>
        <div className="mt-5">
          <ServiceHub
            title="Start Practising"
            ariaLabel="Practice options"
            groups={[{
              label: 'Practice',
              tiles: [
                { icon: ListChecks, tint: 'bg-[#EEF5FC] text-[#1D6FB8]', title: 'All Mock Tests', desc: 'Full CBT-pattern railway mock tests', badge: 'Free', onClick: () => onNavigateTab?.('mock-tests') },
                { icon: BookOpen, tint: 'bg-[#FFE3D3] text-[#C24E0A]', title: 'Daily Quiz', desc: "Today's free bilingual quiz with solutions", badge: 'Free', onClick: () => onNavigateTab?.('daily-quiz') },
              ],
            }]}
          />
        </div>
        <TelegramCta
          placement="live-tests"
          className="mt-5"
          title="Get the daily live-test reminder on Telegram"
          subtitle="Join the RailwayPrep Telegram channel free for the live-test reminder, daily quiz and exam updates."
        />
      </section>
      )}

      {section === 'faq' && (
      <section aria-label="Live test FAQs" className="mt-6 max-w-3xl bg-white rounded-2xl border border-[#E3EAF2] shadow-[0_4px_18px_rgba(16,42,67,0.06)] p-5 sm:p-7">
        <h2 className="text-xl font-extrabold tracking-tight text-[#102A43]">Frequently asked questions</h2>
        {nestedFaq ? (
          <div className="mt-4 space-y-4">
            <ServiceBackBar backLabel="All Questions" onBack={() => setNestedFaq(null)} />
            <div>
              <h3 className="font-bold text-[15px] text-[#102A43]">{nestedFaq.q}</h3>
              <p className="mt-1.5 text-[14px] leading-relaxed text-[#3D4A57]">{nestedFaq.a}</p>
            </div>
          </div>
        ) : (
          <div className="mt-4">
            <ServiceHub
              title="Choose a Question"
              subtitle={`${LIVE_TEST_FAQS.length} common questions about live tests.`}
              ariaLabel="Live test questions"
              groups={[{
                label: 'Questions',
                tiles: LIVE_TEST_FAQS.map((faq) => ({
                  icon: HelpCircle,
                  tint: 'bg-[#EEF5FC] text-[#1D6FB8]',
                  title: faq.q,
                  desc: 'Tap to read the answer',
                  onClick: () => setNestedFaq(faq),
                })),
              }]}
            />
          </div>
        )}
        <p className="mt-4 text-[12.5px] text-[#68707A]">
          RailwayPrep is an independent practice portal and is not affiliated with Indian Railways or
          the Railway Recruitment Boards. Live ranks are calculated only from real recorded attempts on
          this platform.
        </p>
      </section>
      )}
    </div>
    </div>
  );
}
