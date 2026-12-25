import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { BarChart3, Download, Trophy, Users } from 'lucide-react';
import { RRB_ZONES } from '../utils/cutoffCalculator';
import { trackEvent } from '../analytics';

const CATEGORY_OPTIONS = [
  ['ALL', 'All categories'],
  ['UR', 'General (UR)'],
  ['OBC', 'OBC'],
  ['EWS', 'EWS'],
  ['SC', 'SC'],
  ['ST', 'ST'],
  ['PwBD', 'PwBD'],
  ['EXSM', 'Ex-Serviceman'],
];

/**
 * Student-facing marks distribution + top 10 (All India / zone-wise /
 * category-wise), from students who checked their answer key here.
 * Aggregates only — no names, roll numbers or personal data ever shown.
 */
export default function AnswerKeyDistribution({
  examPreset,
  examLabel,
  shiftKey = null,
  cutoffEstimate = null,
  cutoffZoneCode = null,
  category = 'UR',
}) {
  const [scope, setScope] = useState('all'); // 'all' | 'zone'
  const [zoneCode, setZoneCode] = useState('ALL');
  const [selectedCategory, setSelectedCategory] = useState('ALL');
  const [useShift, setUseShift] = useState(false);
  const [distribution, setDistribution] = useState(null);
  const [top10, setTop10] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const activeZone = scope === 'zone' && zoneCode !== 'ALL' ? zoneCode : null;
  const activeShift = useShift && shiftKey ? shiftKey : null;
  const activeCategory = selectedCategory !== 'ALL' ? selectedCategory : null;

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const args = {
        p_exam_preset: examPreset || null,
        p_shift_key: activeShift,
        p_zone_code: activeZone,
        p_category: activeCategory,
      };
      const [{ supabase }] = await Promise.all([import('../lib/supabaseClient')]);
      const [distRes, topRes] = await Promise.all([
        supabase.rpc('get_answer_key_distribution', args),
        supabase.rpc('get_answer_key_top10', args),
      ]);
      if (distRes.error) throw distRes.error;
      setDistribution(distRes.data || null);
      setTop10(Array.isArray(topRes.data) ? topRes.data : []);
    } catch {
      setError('Marks data could not be loaded right now. Please try again in a while.');
      setDistribution(null);
      setTop10([]);
    } finally {
      setLoading(false);
    }
  }, [examPreset, activeShift, activeZone, activeCategory]);

  useEffect(() => {
    load();
  }, [load]);

  const participants = Number(distribution?.total_participants || 0);
  const buckets = useMemo(
    () => (Array.isArray(distribution?.buckets) ? distribution.buckets : []),
    [distribution]
  );
  const maxCount = Math.max(1, ...buckets.map((b) => Number(b.count || 0)));
  const zoneName = RRB_ZONES.find((z) => z.code === zoneCode)?.name || zoneCode;
  const categoryLabel =
    CATEGORY_OPTIONS.find(([id]) => id === selectedCategory)?.[1] || 'All categories';
  const scopeLabel = `${
    scope === 'zone' && zoneCode !== 'ALL'
      ? `${zoneName} zone${useShift && shiftKey ? ' · this shift' : ''}`
      : `All India${useShift && shiftKey ? ' · this shift' : ' · all shifts'}`
  } · ${categoryLabel}`;

  const handlePdf = async () => {
    trackEvent('answer_key_pdf_download', { exam_preset: examPreset, scope, category: selectedCategory });
    const { exportAnswerKeyDistributionPdf } = await import('../utils/answerKeyPdfExport');
    exportAnswerKeyDistributionPdf({
      examLabel: examLabel || 'RRB Exam',
      scopeLabel,
      distribution,
      top10,
      // The cutoff estimate is for the student's own zone + category.
      // Cutoff is zone-wise, so it is included only when this report's
      // scope is exactly that zone (never on an All India report).
      cutoffEstimate:
        cutoffZoneCode && scope === 'zone' && zoneCode === cutoffZoneCode &&
        (selectedCategory === 'ALL' || selectedCategory === category)
          ? cutoffEstimate
          : null,
      cutoffZoneCode,
      category: selectedCategory === 'ALL' ? category : selectedCategory,
      categoryLabel,
    });
  };

  return (
    <section
      id="ak-distribution"
      aria-label="Marks distribution and top scores"
      className="rounded-lg border border-[#DFE3E8] dark:border-[#252B3B] bg-white dark:bg-[#141822] p-4 sm:p-5 shadow-sm min-w-0 space-y-4"
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h3 className="inline-flex items-center gap-2 text-lg font-bold text-[#102A43]">
            <BarChart3 className="h-5 w-5 text-[#C24E0A]" />
            How many students scored how much?
          </h3>
          <p className="mt-1 text-sm text-[#5B6570]">
            Marks of students who checked their answer key here. All India is a reference view — cutoff and merit are decided zone-wise.
          </p>
        </div>
        <button
          type="button"
          onClick={handlePdf}
          disabled={!distribution || participants === 0}
          className="inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-[#C24E0A] px-4 py-2.5 text-sm font-bold text-white hover:brightness-95 disabled:opacity-50 cursor-pointer"
        >
          <Download className="h-4 w-4" /> Download PDF report — free
        </button>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <div className="inline-flex rounded-lg border border-[#DFE3E8] p-1" role="tablist" aria-label="Distribution scope">
          {[
            ['all', 'All India (reference)'],
            ['zone', 'Zone-wise'],
          ].map(([id, label]) => (
            <button
              key={id}
              type="button"
              role="tab"
              aria-selected={scope === id}
              onClick={() => setScope(id)}
              className={`min-h-[40px] rounded-md px-4 py-2 text-sm font-bold cursor-pointer ${
                scope === id ? 'bg-[#102A43] text-white' : 'text-[#102A43] hover:bg-[#F7F9FB]'
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        {scope === 'zone' && (
          <select
            value={zoneCode}
            onChange={(e) => setZoneCode(e.target.value)}
            aria-label="Select RRB zone"
            className="min-h-[44px] rounded-lg border border-[#DFE3E8] dark:border-[#252B3B] bg-white dark:bg-[#141822] px-3 py-2 text-sm font-semibold text-[#102A43] dark:text-[#F8FAFC]"
          >
            <option value="ALL">Select your zone</option>
            {RRB_ZONES.filter((z) => z.code !== 'ALL').map((z) => {
              const zoneTotal = distribution?.zones?.find((x) => x.zone_code === z.code)?.total;
              return (
                <option key={z.code} value={z.code}>
                  {z.name}
                  {zoneTotal ? ` (${zoneTotal} checked)` : ''}
                </option>
              );
            })}
          </select>
        )}

        {shiftKey && (
          <label className="inline-flex min-h-[44px] items-center gap-2 text-sm font-semibold text-[#102A43] cursor-pointer">
            <input
              type="checkbox"
              checked={useShift}
              onChange={(e) => setUseShift(e.target.checked)}
              className="h-4 w-4 accent-[#C24E0A]"
            />
            Only my shift
          </label>
        )}
      </div>

      <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Select category">
        <span className="text-sm font-bold text-[#102A43]">Category:</span>
        {CATEGORY_OPTIONS.map(([id, label]) => {
          const catTotal =
            id === 'ALL'
              ? null
              : distribution?.categories?.find((c) => c.category === id)?.total;
          return (
            <button
              key={id}
              type="button"
              aria-pressed={selectedCategory === id}
              onClick={() => setSelectedCategory(id)}
              className={`min-h-[40px] rounded-full border px-3.5 py-2 text-sm font-bold cursor-pointer ${
                selectedCategory === id
                  ? 'border-[#C24E0A] bg-[#C24E0A] text-white'
                  : 'border-[#DFE3E8] dark:border-[#252B3B] bg-white dark:bg-[#141822] text-[#102A43] dark:text-[#F8FAFC] hover:bg-[#F7F9FB] dark:hover:bg-[#1B2230]'
              }`}
            >
              {label}
              {catTotal != null ? ` (${Number(catTotal).toLocaleString('en-IN')})` : ''}
            </button>
          );
        })}
      </div>

      {loading ? (
        <p className="text-sm text-[#5B6570]" aria-busy="true">Loading marks data…</p>
      ) : error ? (
        <p className="text-sm font-semibold text-[#B42318]">{error}</p>
      ) : participants === 0 ? (
        <div className="rounded-lg border border-[#DFE3E8] bg-[#F7F9FB] p-4 text-sm text-[#5B6570]">
          <span className="inline-flex items-center gap-2 font-bold text-[#102A43]">
            <Users className="h-4 w-4" /> No student has checked here yet for this selection
            {selectedCategory !== 'ALL' ? ` (${categoryLabel})` : ''}.
          </span>
          <p className="mt-1">
            Check your answer key above and share this page with your shift group — the marks distribution and top 10
            will appear here as students check. You can also try “All categories” above.
          </p>
        </div>
      ) : (
        <>
          <p className="text-sm text-[#5B6570]">
            Based on{' '}
            <strong className="text-[#1C2733]">
              {participants.toLocaleString('en-IN')} student{participants === 1 ? '' : 's'}
            </strong>{' '}
            who checked here ({scopeLabel}).
            {participants < 100 && (
              <> This is a small sample, so treat the cutoff idea as early and indicative — it will change as more students check.</>
            )}
          </p>

          <div className="overflow-x-auto max-w-full">
            <table className="w-full min-w-[540px] text-sm">
              <thead>
                <tr className="border-b border-[#DFE3E8] text-left text-[#5B6570]">
                  <th className="py-2 pr-3 font-bold">Marks range</th>
                  <th className="py-2 pr-3 text-center font-bold">Students</th>
                  <th className="py-2 pr-3 text-center font-bold">Share</th>
                  <th className="py-2 font-bold" aria-hidden="true" />
                </tr>
              </thead>
              <tbody>
                {buckets.map((b) => (
                  <tr key={b.label} className="border-b border-[#EEF1F4]">
                    <td className="py-2 pr-3 font-semibold text-[#102A43]">{b.label}</td>
                    <td className="py-2 pr-3 text-center font-bold text-[#1C2733]">
                      {Number(b.count || 0).toLocaleString('en-IN')}
                    </td>
                    <td className="py-2 pr-3 text-center text-[#5B6570]">
                      {b.share_pct != null ? `${b.share_pct}%` : '—'}
                    </td>
                    <td className="py-2 w-[38%]">
                      <div
                        className="h-3 rounded bg-[#C24E0A]"
                        style={{ width: `${Math.max(2, (Number(b.count || 0) / maxCount) * 100)}%` }}
                        aria-hidden="true"
                      />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div>
            <h4 className="inline-flex items-center gap-2 font-bold text-[#102A43]">
              <Trophy className="h-4 w-4 text-[#C24E0A]" /> Top 10 scores — {scopeLabel}
            </h4>
            {top10.length ? (
              <div className="mt-2 overflow-x-auto max-w-full">
                <table className="w-full min-w-[540px] text-sm">
                  <thead>
                    <tr className="border-b border-[#DFE3E8] text-left text-[#5B6570]">
                      <th className="py-2 pr-3 text-center font-bold">Rank</th>
                      <th className="py-2 pr-3 font-bold">Student</th>
                      <th className="py-2 pr-3 text-center font-bold">Category</th>
                      <th className="py-2 pr-3 text-center font-bold">Zone</th>
                      <th className="py-2 pr-3 text-center font-bold">Accuracy</th>
                      <th className="py-2 text-right font-bold">Marks</th>
                    </tr>
                  </thead>
                  <tbody>
                    {top10.map((t) => (
                      <tr key={t.rank} className="border-b border-[#EEF1F4]">
                        <td className="py-2 pr-3 text-center font-black text-[#102A43]">{t.rank}</td>
                        <td className="py-2 pr-3 text-[#1C2733]">{t.display_name || `Student #${t.rank}`}</td>
                        <td className="py-2 pr-3 text-center text-[#5B6570]">{t.category || '—'}</td>
                        <td className="py-2 pr-3 text-center text-[#5B6570]">
                          {!t.zone_code || t.zone_code === 'ALL' ? '—' : t.zone_code}
                        </td>
                        <td className="py-2 pr-3 text-center text-[#5B6570]">
                          {t.accuracy != null ? `${t.accuracy}%` : '—'}
                        </td>
                        <td className="py-2 text-right font-black text-[#102A43]">
                          {t.raw_score}
                          {t.max_marks ? <span className="font-semibold text-[#5B6570]"> / {t.max_marks}</span> : null}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <p className="mt-2 text-sm text-[#5B6570]">No scores yet for this selection.</p>
            )}
            <p className="mt-2 text-xs text-[#5B6570]">
              Names are hidden for privacy. Teachers, bloggers and YouTubers can download the free PDF report above for
              cutoff and merit analysis.
            </p>
          </div>
        </>
      )}
    </section>
  );
}
