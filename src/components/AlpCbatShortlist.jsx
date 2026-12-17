import React, { useMemo, useState } from 'react';
import { BadgeCheck, ChevronDown, ExternalLink, ListChecks, Search, XCircle } from 'lucide-react';
import { Chip, SectionHeading } from './VisualBits';
import { ALP_CBAT_ZONES } from '../data/alpCbatResultData';
import { SEO_CARD } from './SeoTemplateShell';

// Roll-number check + zone-wise shortlisted list for ALP CEN 01/2025 CBAT.
// Lists are extracted from each zone's official result PDF (see
// src/data/alpCbatShortlist.js) and loaded lazily so the page bundle
// stays light. The official PDF is always the final word.
let shortlistPromise = null;
function loadShortlist() {
  if (!shortlistPromise) {
    shortlistPromise = import('../data/alpCbatShortlist').then((m) => m.ALP_CBAT_SHORTLIST);
  }
  return shortlistPromise;
}

const OUT_ZONES = ALP_CBAT_ZONES.filter((z) => z.status === 'out');
const TOTAL_SHORTLISTED = OUT_ZONES.reduce((n, z) => n + (z.shortlisted || 0), 0);

export function AlpCbatRollCheck() {
  const [zoneName, setZoneName] = useState(OUT_ZONES[0]?.name || '');
  const [roll, setRoll] = useState('');
  const [result, setResult] = useState(null); // { found, zone }
  const [error, setError] = useState('');
  const [checking, setChecking] = useState(false);

  const zone = OUT_ZONES.find((z) => z.name === zoneName);

  async function handleCheck(event) {
    event.preventDefault();
    const cleaned = roll.replace(/\D/g, '');
    setResult(null);
    if (cleaned.length !== 16) {
      setError('Enter your full 16-digit roll number.');
      return;
    }
    setError('');
    setChecking(true);
    try {
      const lists = await loadShortlist();
      const list = lists[zoneName] || [];
      setResult({ found: list.includes(cleaned), zone: zoneName, roll: cleaned });
    } catch {
      setError('The list could not be loaded. Please open your zone official PDF below.');
    } finally {
      setChecking(false);
    }
  }

  return (
    <section id="alp-cbat-roll-check" className={`mt-5 ${SEO_CARD} p-5 sm:p-6 scroll-mt-24`} aria-label="Check your roll number in the DV shortlist">
      <SectionHeading
        icon={Search}
        eyebrow="DV shortlist · CEN 01/2025"
        title="Check your roll number"
        sub={`${TOTAL_SHORTLISTED.toLocaleString('en-IN')} candidates shortlisted for Document Verification across ${OUT_ZONES.length} RRB regions. Select your zone and enter your 16-digit roll number.`}
      />
      <form onSubmit={handleCheck} className="mt-4 grid grid-cols-1 sm:grid-cols-[1fr_1.4fr_auto] gap-3">
        <label className="block">
          <span className="block text-[13px] font-semibold text-[#475569] dark:text-[#94A3B8] mb-1.5">Your RRB zone</span>
          <select
            value={zoneName}
            onChange={(e) => { setZoneName(e.target.value); setResult(null); }}
            className="w-full min-h-[48px] rounded-xl border border-[#DFE3E8] dark:border-[#252B3B] bg-white dark:bg-[#141822] px-3.5 text-[15px] font-semibold text-[#111827] dark:text-[#F8FAFC]"
          >
            {OUT_ZONES.map((z) => (
              <option key={z.name} value={z.name}>{z.name} ({z.shortlisted.toLocaleString('en-IN')} shortlisted)</option>
            ))}
          </select>
        </label>
        <label className="block">
          <span className="block text-[13px] font-semibold text-[#475569] dark:text-[#94A3B8] mb-1.5">Roll number (16 digits)</span>
          <input
            value={roll}
            onChange={(e) => { setRoll(e.target.value.replace(/\D/g, '').slice(0, 16)); setResult(null); setError(''); }}
            inputMode="numeric"
            autoComplete="off"
            placeholder="e.g. 1612542600139151"
            className="w-full min-h-[48px] rounded-xl border border-[#DFE3E8] dark:border-[#252B3B] bg-white dark:bg-[#141822] px-3.5 text-[15px] font-semibold tabular-nums text-[#111827] dark:text-[#F8FAFC] placeholder:font-normal placeholder:text-[#94A3B8]"
          />
        </label>
        <div className="flex items-end">
          <button
            type="submit"
            disabled={checking}
            className="inline-flex items-center justify-center gap-2 w-full sm:w-auto min-h-[48px] bg-[#EA580C] hover:bg-[#C24E0A] disabled:opacity-60 transition-colors text-white rp-keep-white font-extrabold text-[15px] px-6 py-3 rounded-xl"
          >
            <Search className="w-5 h-5" aria-hidden="true" /> {checking ? 'Checking…' : 'Check'}
          </button>
        </div>
      </form>
      {error && <p className="mt-3 text-[14px] font-semibold text-[#B91C1C] dark:text-[#FCA5A5]">{error}</p>}
      {result && result.found && (
        <div className="mt-4 rounded-xl border border-[#16A34A]/40 bg-[#F0FDF4] dark:bg-[#052E16] p-4" role="status">
          <p className="flex items-center gap-2 text-[16px] font-extrabold text-[#15803D] dark:text-[#4ADE80]">
            <BadgeCheck className="w-5 h-5 shrink-0" aria-hidden="true" /> Shortlisted for DV — congratulations!
          </p>
          <p className="mt-1.5 text-[14.5px] text-[#334155] dark:text-[#CBD5E1] leading-relaxed">
            Roll number <strong className="tabular-nums">{result.roll}</strong> is in the {result.zone} CEN 01/2025 CBAT Document Verification shortlist. Your DV date, reporting time and venue will come in the DV e-call letter. Confirm in the{' '}
            <a href={zone?.url} target="_blank" rel="noopener noreferrer" className="font-bold text-[#C24E0A] dark:text-[#FB923C] hover:underline">official {result.zone} result PDF</a>{' '}
            — the official PDF is final.
          </p>
        </div>
      )}
      {result && !result.found && (
        <div className="mt-4 rounded-xl border border-[#DFE3E8] dark:border-[#252B3B] bg-[#F8FAFC] dark:bg-[#1A202C] p-4" role="status">
          <p className="flex items-center gap-2 text-[16px] font-extrabold text-[#111827] dark:text-[#F8FAFC]">
            <XCircle className="w-5 h-5 shrink-0 text-[#94A3B8]" aria-hidden="true" /> Not in this zone's list
          </p>
          <p className="mt-1.5 text-[14.5px] text-[#475569] dark:text-[#CBD5E1] leading-relaxed">
            Roll number <strong className="tabular-nums">{result.roll}</strong> is not in the {result.zone} DV shortlist. Check that you selected the RRB zone you applied under and typed the full 16-digit roll number, then confirm in the{' '}
            <a href={zone?.url} target="_blank" rel="noopener noreferrer" className="font-bold text-[#C24E0A] dark:text-[#FB923C] hover:underline">official {result.zone} result PDF</a>{' '}
            — the official PDF is final.
          </p>
        </div>
      )}
      <p className="mt-3 text-[13px] text-[#64748B] dark:text-[#94A3B8]">
        Lists are taken from each zone's official CEN 01/2025 CBAT result PDF. Zones whose result is awaited are not in this check yet.
      </p>
    </section>
  );
}

export function AlpCbatZoneListPanel({ zoneName, onClose }) {
  const [lists, setLists] = useState(null);
  const [filter, setFilter] = useState('');
  const zone = OUT_ZONES.find((z) => z.name === zoneName);

  React.useEffect(() => {
    let cancelled = false;
    setLists(null);
    setFilter('');
    loadShortlist()
      .then((data) => { if (!cancelled) setLists(data); })
      .catch(() => { if (!cancelled) setLists({}); });
    return () => { cancelled = true; };
  }, [zoneName]);

  const rolls = useMemo(() => {
    const all = lists?.[zoneName] || [];
    const q = filter.replace(/\D/g, '');
    return q ? all.filter((r) => r.includes(q)) : all;
  }, [lists, zoneName, filter]);

  if (!zone) return null;

  return (
    <div id="alp-cbat-zone-list" className={`mt-4 ${SEO_CARD} p-4 sm:p-5 scroll-mt-24`}>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h3 className="flex items-center gap-2 text-[16px] font-extrabold text-[#111827] dark:text-[#F8FAFC]">
          <ListChecks className="w-5 h-5 text-[#EA580C]" aria-hidden="true" />
          {zone.name} — shortlisted roll numbers
          <Chip tone="green" icon={BadgeCheck}>{zone.shortlisted.toLocaleString('en-IN')} for DV</Chip>
        </h3>
        <button
          type="button"
          onClick={onClose}
          className="inline-flex items-center gap-1 min-h-[40px] px-3 rounded-lg border border-[#DFE3E8] dark:border-[#252B3B] text-[13.5px] font-bold text-[#111827] dark:text-[#F8FAFC]"
        >
          Close <ChevronDown className="w-4 h-4 rotate-180" aria-hidden="true" />
        </button>
      </div>
      <div className="mt-3 flex flex-wrap items-center gap-3">
        <input
          value={filter}
          onChange={(e) => setFilter(e.target.value.replace(/\D/g, '').slice(0, 16))}
          inputMode="numeric"
          autoComplete="off"
          placeholder="Search in this list…"
          aria-label={`Search roll numbers in ${zone.name} list`}
          className="min-h-[44px] flex-1 min-w-[180px] rounded-xl border border-[#DFE3E8] dark:border-[#252B3B] bg-white dark:bg-[#141822] px-3.5 text-[14.5px] font-semibold tabular-nums text-[#111827] dark:text-[#F8FAFC] placeholder:font-normal placeholder:text-[#94A3B8]"
        />
        <a href={zone.url} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 font-bold text-[14px] text-[#C24E0A] dark:text-[#FB923C] hover:underline">
          Official PDF <ExternalLink className="w-4 h-4" aria-hidden="true" />
        </a>
      </div>
      {!lists ? (
        <p className="mt-4 text-[14.5px] text-[#475569] dark:text-[#94A3B8]">Loading list…</p>
      ) : rolls.length === 0 ? (
        <p className="mt-4 text-[14.5px] text-[#475569] dark:text-[#94A3B8]">No roll number in this list matches your search.</p>
      ) : (
        <>
          <p className="mt-3 text-[13px] text-[#64748B] dark:text-[#94A3B8]">
            Showing {rolls.length.toLocaleString('en-IN')} of {zone.shortlisted.toLocaleString('en-IN')} roll numbers, in ascending order as published (not merit order).
          </p>
          <div className="mt-2 max-h-[420px] overflow-y-auto rounded-xl border border-[#E5E7EB] dark:border-[#252B3B] p-3">
            <ol className="grid grid-cols-1 min-[420px]:grid-cols-2 lg:grid-cols-3 gap-x-4 gap-y-1.5">
              {rolls.map((r) => (
                <li key={r} className="text-[13.5px] tabular-nums font-medium text-[#111827] dark:text-[#F8FAFC]">{r}</li>
              ))}
            </ol>
          </div>
        </>
      )}
    </div>
  );
}
