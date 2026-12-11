import React, { useEffect, useMemo, useState } from 'react';
import { ArrowRight, Radio } from 'lucide-react';
import LiveTestCard from './LiveTestCard';
import { getLiveTestSchedule } from '../utils/liveTestSchedule';
import { useLiveCatalog } from './useLiveCatalog';

/**
 * Compact homepage entry for today's Daily All-India Live Test.
 * Renders only once the full catalog is available so the daily pick matches
 * the /live-tests page for every visitor.
 */
export default function LiveTestHomeCard({ railwayTests = [], onStartMock, onOpenLiveTests, loadingTestId = null }) {
  const [nowMs, setNowMs] = useState(() => Date.now());
  useEffect(() => {
    const t = setInterval(() => setNowMs(Date.now()), 1000);
    return () => clearInterval(t);
  }, []);

  const { tests: catalog, catalogReady, ref } = useLiveCatalog(railwayTests);
  const schedule = useMemo(
    () => (catalogReady ? getLiveTestSchedule(catalog, nowMs, 1) : null),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [catalog, catalogReady, Math.floor(nowMs / 60000)]
  );

  // After today's window closes, promote tomorrow's registration instead.
  const slot = schedule?.today?.full
    ? schedule.today.state === 'closed'
      ? schedule.upcoming[0]?.full
      : schedule.today.full
    : null;

  return (
    <section ref={ref} aria-label="Daily All-India Live Test" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-5">
      {!slot && (
        <div className="rounded-lg border border-[#DFE3E8] bg-[#F6F8F9] p-4 text-[13px] text-[#5B6570]" role="status">
          Loading today&rsquo;s live test…
        </div>
      )}
      {slot && (
        <>
      <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
        <h2 className="text-[17px] sm:text-[20px] font-semibold text-[#102A43] tracking-tight flex items-center gap-2">
          <span className="w-[3px] h-4 rounded-sm bg-[#F06414]" aria-hidden="true" />
          <Radio className="w-5 h-5 text-[#B42318]" aria-hidden="true" />
          Daily All-India Live Test
        </h2>
        <button
          type="button"
          onClick={() => onOpenLiveTests?.()}
          className="min-h-[44px] px-3 py-2 rounded-md text-[13px] font-bold text-[#1D6FB8] hover:bg-[#EAF2F8] cursor-pointer flex items-center gap-1 touch-manipulation"
        >
          All live tests <ArrowRight className="w-4 h-4" aria-hidden="true" />
        </button>
      </div>
      <LiveTestCard slot={slot} nowMs={nowMs} onStartMock={onStartMock} loadingTestId={loadingTestId} compact showDate={slot.state === 'upcoming'} />
        </>
      )}
    </section>
  );
}
