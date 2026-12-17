import React, { useCallback, useEffect, useState } from 'react';
import { CheckCircle2, XCircle } from 'lucide-react';
import { supabase } from '../lib/supabaseClient';
import ContributorRoleBadge from './ContributorRoleBadge';

const inputCls = 'w-full rounded-xl border border-[#DFE3E8] dark:border-[#2A3347] bg-white dark:bg-[#0B0E14] px-3.5 py-2.5 text-sm text-[#1C2733] dark:text-[#F8FAFC] outline-none focus:border-[#EA580C]';
const btnCls = 'min-h-[42px] rounded-xl bg-[#EA580C] hover:bg-[#C24E0A] px-4 py-2 text-sm font-extrabold text-white rp-keep-white cursor-pointer disabled:opacity-50 transition-colors';
const ghostCls = 'min-h-[40px] rounded-xl bg-white dark:bg-[#1C2230] border border-[#DFE3E8] dark:border-[#2A3347] px-4 py-2 text-[13px] font-bold text-[#1C2733] dark:text-[#E2E8F0] hover:border-[#EA580C] cursor-pointer disabled:opacity-50 transition-colors';
const cardCls = 'rounded-2xl bg-white dark:bg-[#141822] border border-[#DFE3E8] dark:border-[#252B3B] p-4 shadow-sm';

export default function ShiftQuestionAdmin({ setMsg }) {
  const [items, setItems] = useState([]);
  const [status, setStatus] = useState('pending');
  const [edits, setEdits] = useState({});
  const [busy, setBusy] = useState('');

  const load = useCallback(async () => {
    const { data, error } = await supabase.rpc('admin_list_shift_questions', { p_status: status });
    if (error) { setMsg?.(`Error: ${error.message}`); return; }
    setItems(Array.isArray(data) ? data : []);
  }, [status, setMsg]);
  useEffect(() => { load(); }, [load]);

  const review = async (item, action) => {
    const e = edits[item.id] || {};
    if (action === 'approve') {
      const opts = (e.options ?? (item.options || []).join('\n')).split('\n').map((x) => x.trim()).filter(Boolean);
      const correct = e.correct === undefined || e.correct === '' ? item.correct_option : Number(e.correct);
      if (opts.length < 2) { setMsg?.('Error: Add at least 2 options before approving.'); return; }
      if (correct === null || correct === undefined || correct === '' || Number(correct) < 0 || Number(correct) >= opts.length) {
        setMsg?.('Error: Confirm the correct option before approving — an approved question without an answer enters the Expected Test broken.');
        return;
      }
    }
    setBusy(item.id);
    const { error } = await supabase.rpc('admin_review_shift_question', {
      p_id: item.id, p_action: action,
      p_points: Number(e.points ?? 10),
      p_question: e.question ?? null,
      p_options: e.options ? e.options.split('\n').map((x) => x.trim()).filter(Boolean) : null,
      p_correct: e.correct === undefined || e.correct === '' ? null : Number(e.correct),
      p_note: e.note || '',
    });
    setBusy('');
    if (error) { setMsg?.(`Error: ${error.message}`); return; }
    setMsg?.(action === 'approve'
      ? `Approved. ${e.points ?? 10} points, credit and badge progress given to ${item.display_name}. Expected Test updated.`
      : 'Rejected.');
    load();
  };

  return (
    <section className="space-y-3">
      <div className="flex flex-wrap gap-2">
        {['pending', 'approved', 'rejected', 'duplicate', 'all'].map((s) => (
          <button key={s} className={status === s ? btnCls : ghostCls} onClick={() => setStatus(s)}>
            {s[0].toUpperCase() + s.slice(1)}
          </button>
        ))}
      </div>
      {items.map((it) => {
        const e = edits[it.id] || {};
        const set = (patch) => setEdits({ ...edits, [it.id]: { ...e, ...patch } });
        return (
          <div key={it.id} className={cardCls + ' space-y-3 ' + (it.status === 'pending' ? 'border-2 !border-[#EA580C] bg-[#FFF7ED] dark:bg-[#1F1711]' : '')}>
            <div>
              <p className="text-[11px] font-black uppercase text-[#EA580C]">
                {it.exam} • {it.exam_date} • {it.shift} • {it.subject}{it.topic ? ` • ${it.topic}` : ''} • {it.status}
              </p>
              <p className="mt-1 flex flex-wrap items-center gap-1.5 text-[12px] text-[#5B6570] dark:text-[#94A3B8]">By <strong className="text-[#1C2733] dark:text-[#F8FAFC]">{it.display_name}</strong><ContributorRoleBadge role={it.contributor_role} badge={it.contributor_badge} short /> • {new Date(it.created_at).toLocaleString('en-IN')}</p>
            </div>
            <textarea className={inputCls} rows={2} disabled={it.status !== 'pending' && it.status !== 'duplicate'} value={e.question ?? it.question_text} onChange={(ev) => set({ question: ev.target.value })} />
            <textarea className={inputCls} rows={4} placeholder="Options, one per line" disabled={it.status !== 'pending' && it.status !== 'duplicate'}
              value={e.options ?? (it.options || []).join('\n')} onChange={(ev) => set({ options: ev.target.value })} />
            {it.photo_data && <img src={it.photo_data} alt="Submitted question" className="max-h-56 rounded-xl border border-[#DFE3E8] dark:border-[#2A3347]" />}
            {it.explanation && <p className="text-[13px] text-[#33506E] dark:text-[#CBD5E1]">{it.explanation}</p>}
            {(it.pre_reviews || []).length > 0 && (
              <div className="rounded-2xl border border-[#86EFAC] dark:border-[#1E4631] bg-[#ECFDF5] dark:bg-[#0F2419] p-3">
                <p className="text-[12px] font-black uppercase text-[#16A34A] dark:text-[#4ADE80]">Trusted pre-reviews</p>
                <div className="mt-2 space-y-2">
                  {it.pre_reviews.map((review, index) => (
                    <div key={index} className="rounded-xl bg-white dark:bg-[#141822] border border-[#BBF7D0] dark:border-[#1E4631] px-3 py-2.5 text-[13px] text-[#33506E] dark:text-[#CBD5E1]">
                      <span className="flex flex-wrap items-center gap-1.5 font-extrabold text-[#1C2733] dark:text-[#F8FAFC]">
                        {review.reviewer_name}
                        <ContributorRoleBadge role={review.reviewer_role} short />
                        <span className="rounded-full bg-[#DCFCE7] dark:bg-[#143322] px-2 py-0.5 text-[10px] font-black uppercase text-[#15803D] dark:text-[#4ADE80]">{String(review.action).replaceAll('_', ' ')}</span>
                      </span>
                      {review.note ? <span className="mt-1 block">{review.note}</span> : null}
                    </div>
                  ))}
                </div>
              </div>
            )}
            {it.status === 'pending' || it.status === 'duplicate' ? (
              <div className="flex flex-wrap items-center gap-2">
                <select className={inputCls + ' !w-auto'} value={e.correct ?? (it.correct_option ?? '')} onChange={(ev) => set({ correct: ev.target.value })}>
                  <option value="">Answer not confirmed</option>
                  {['A', 'B', 'C', 'D'].map((x, i) => <option key={x} value={i}>Option {x} correct</option>)}
                </select>
                <select className={inputCls + ' !w-auto'} value={e.points ?? 10} onChange={(ev) => set({ points: ev.target.value })}>
                  {[5, 10, 15, 20, 30].map((p) => <option key={p} value={p}>{p} points reward</option>)}
                </select>
                <input className={inputCls + ' !w-auto flex-1 min-w-[180px]'} placeholder="Admin note (shown to contributor, e.g. reject reason)" value={e.note || ''} onChange={(ev) => set({ note: ev.target.value })} />
                <button className={btnCls} disabled={busy === it.id} onClick={() => review(it, 'approve')}>
                  <CheckCircle2 className="inline w-4 h-4 mr-1" />Approve & Reward
                </button>
                <button className={ghostCls} disabled={busy === it.id} onClick={() => review(it, 'reject')}>
                  <XCircle className="inline w-4 h-4 mr-1" />Reject
                </button>
              </div>
            ) : (
              <p className="text-[13px] font-bold text-[#33506E] dark:text-[#CBD5E1]">Reward: {it.reward_points} points{it.admin_note ? ` • ${it.admin_note}` : ''}</p>
            )}
          </div>
        );
      })}
      {!items.length && <div className={cardCls}><p className="text-sm text-[#5B6570] dark:text-[#94A3B8]">No {status} shift questions. Exam-day submissions will appear here urgently.</p></div>}
    </section>
  );
}
