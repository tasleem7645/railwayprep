import React, { useMemo, useState } from 'react';
import { History, RotateCcw, Trash2, Pencil, Check, X, Search, ShieldCheck } from 'lucide-react';
import { RRB_ZONES } from '../utils/cutoffCalculator';

const fmt = (n) => (n == null || Number.isNaN(Number(n)) ? '—' : Number(n).toFixed(2).replace(/\.?0+$/, ''));
const zoneName = (code) => RRB_ZONES.find((z) => z.code === code)?.name || code || '';

function checkedLabel(ts) {
  if (!ts) return '';
  try {
    return new Date(ts).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' });
  } catch { return ''; }
}

export default function PreviousChecks({ checks, onRecheck, onDelete, onClearAll, onRename, busyId = null, boardLabel = '' }) {
  const [query, setQuery] = useState('');
  const [editingId, setEditingId] = useState(null);
  const [draftName, setDraftName] = useState('');

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return checks;
    return checks.filter((c) => [c.nickname, c.candidateName, c.examTitle, c.examLabel, c.shiftLabel, c.category, zoneName(c.zoneCode)]
      .join(' ').toLowerCase().includes(q));
  }, [checks, query]);

  if (!checks?.length) return null;

  return (
    <section aria-label="Previous checks" className="rounded-2xl bg-white dark:bg-[#141822] border border-[#DFE3E8] dark:border-[#252B3B] p-4 space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 className="text-sm font-black text-[#102A43] dark:text-[#F8FAFC] inline-flex items-center gap-1.5">
          <History className="w-4 h-4 text-[#1D6FB8] dark:text-[#38BDF8]" /> Previous{boardLabel ? ` ${boardLabel}` : ''} checks
          <span className="text-[11px] font-bold text-[#5B6570] dark:text-slate-400">({checks.length})</span>
        </h3>
        <button type="button" onClick={onClearAll}
          className="text-[11px] font-bold text-[#BE123C] hover:underline cursor-pointer">
          Clear all{boardLabel ? ` ${boardLabel}` : ''} checks
        </button>
      </div>

      <p className="text-[11px] text-[#5B6570] leading-relaxed inline-flex items-start gap-1.5">
        <ShieldCheck className="w-3.5 h-3.5 text-[#1E7A46] shrink-0 mt-px" />
        <span>Saved on this device only. Names and answer-key links are never uploaded — tap Check again anytime for the latest rank and normalised marks, no need to fill anything again.</span>
      </p>

      {checks.length > 4 && (
        <div className="relative">
          <Search className="w-4 h-4 text-[#7A8794] absolute left-3 top-1/2 -translate-y-1/2" />
          <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search by name or exam"
            className="w-full rounded-xl border border-[#DFE3E8] pl-9 pr-3 py-2.5 text-sm text-[#102A43] placeholder-[#7A8794] focus:outline-none focus:border-[#C24E0A]" />
        </div>
      )}

      <div className="space-y-2">
        {visible.map((c) => {
          const displayName = c.nickname || c.candidateName || 'Student';
          const busy = busyId === c.id;
          return (
            <article key={c.id} className="rounded-xl border border-[#DFE3E8] dark:border-[#252B3B] bg-[#F8FAFC] dark:bg-[#0B0E14] p-3 space-y-2">
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  {editingId === c.id ? (
                    <div className="flex items-center gap-1.5">
                      <input autoFocus value={draftName} onChange={(e) => setDraftName(e.target.value)}
                        placeholder="Name / nickname" maxLength={40}
                        className="rounded-lg border border-[#DFE3E8] px-2 py-1.5 text-sm font-bold text-[#102A43] w-44 focus:outline-none focus:border-[#C24E0A]" />
                      <button type="button" aria-label="Save name" className="p-1.5 rounded-lg bg-[#ECFDF5] text-[#1E7A46] cursor-pointer"
                        onClick={() => { onRename(c.id, draftName.trim()); setEditingId(null); }}>
                        <Check className="w-4 h-4" />
                      </button>
                      <button type="button" aria-label="Cancel" className="p-1.5 rounded-lg bg-white dark:bg-[#141822] border border-[#DFE3E8] dark:border-[#252B3B] text-[#5B6570] dark:text-[#94A3B8] cursor-pointer"
                        onClick={() => setEditingId(null)}>
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                  ) : (
                    <div className="flex items-center gap-1.5">
                      <span className="font-black text-sm text-[#102A43] truncate">{displayName}</span>
                      <button type="button" aria-label={`Edit name for ${displayName}`}
                        className="p-1 rounded-md text-[#7A8794] hover:text-[#1D6FB8] cursor-pointer"
                        onClick={() => { setEditingId(c.id); setDraftName(c.nickname || c.candidateName || ''); }}>
                        <Pencil className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  )}
                  <div className="text-[11px] text-[#5B6570] leading-relaxed">
                    {c.examLabel || c.examTitle}{c.shiftLabel ? ` · ${c.shiftLabel}` : ''}
                  </div>
                  <div className="text-[11px] text-[#5B6570]">
                    {[c.category, zoneName(c.zoneCode)].filter(Boolean).join(' · ')}
                    {c.checkedAt ? ` · Checked ${checkedLabel(c.checkedAt)}` : ''}
                  </div>
                </div>
                <button type="button" aria-label={`Delete check for ${displayName}`}
                  className="p-1.5 rounded-lg text-[#7A8794] hover:text-[#BE123C] cursor-pointer shrink-0"
                  onClick={() => onDelete(c.id)}>
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>

              <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-[12px] font-bold text-[#102A43]">
                <span>Score {fmt(c.score)}{c.maxMarks ? `/${c.maxMarks}` : ''}</span>
                {c.normalised != null && <span>Normalised {fmt(c.normalised)}</span>}
                {c.rank ? <span>Rank #{c.rank}{c.rankTotal ? ` / ${c.rankTotal}` : ''}</span> : null}
              </div>

              <button type="button" disabled={busy} onClick={() => onRecheck(c)}
                className="w-full min-h-[42px] rounded-xl bg-[#EA580C] hover:bg-[#C24E0A] disabled:opacity-60 text-white rp-keep-white text-sm font-black inline-flex items-center justify-center gap-1.5 cursor-pointer transition-colors">
                <RotateCcw className="w-4 h-4" />
                {busy ? 'Checking again…' : 'Check again — latest rank'}
              </button>
            </article>
          );
        })}
        {visible.length === 0 && (
          <p className="text-xs text-[#5B6570] py-2">No saved check matches “{query}”.</p>
        )}
      </div>
    </section>
  );
}
