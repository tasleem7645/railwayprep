import React, { useCallback, useEffect, useState } from 'react';
import { CheckCircle2, XCircle } from 'lucide-react';
import { supabase } from '../lib/supabaseClient';

const inputCls = 'w-full rounded-xl border border-[#DFE3E8] bg-white px-3.5 py-3 text-sm text-[#102A43] outline-none focus:border-[#C24E0A]';
const btnCls = 'min-h-[44px] rounded-full bg-[#C24E0A] px-5 py-2.5 text-sm font-extrabold text-white cursor-pointer disabled:opacity-50';
const ghostCls = 'min-h-[40px] rounded-full bg-white border border-[#DFE3E8] px-4 py-2 text-[13px] font-extrabold text-[#102A43] cursor-pointer disabled:opacity-50';
const cardCls = 'rounded-2xl bg-white border border-[#DFE3E8] p-4 shadow-sm';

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
          <div key={it.id} className={cardCls + ' space-y-3 ' + (it.status === 'pending' ? 'border-2 !border-[#B45309] bg-[#FFFBEB]' : '')}>
            <div>
              <p className="text-[11px] font-black uppercase text-[#C24E0A]">
                {it.exam} • {it.exam_date} • {it.shift} • {it.subject}{it.topic ? ` • ${it.topic}` : ''} • {it.status}
              </p>
              <p className="text-[12px] text-[#5B6570]">By {it.display_name} • {new Date(it.created_at).toLocaleString('en-IN')}</p>
            </div>
            <textarea className={inputCls} rows={2} value={e.question ?? it.question_text} onChange={(ev) => set({ question: ev.target.value })} />
            <textarea className={inputCls} rows={4} placeholder="Options, one per line"
              value={e.options ?? (it.options || []).join('\n')} onChange={(ev) => set({ options: ev.target.value })} />
            {it.photo_data && <img src={it.photo_data} alt="Submitted question" className="max-h-56 rounded-xl border border-[#DFE3E8]" />}
            {it.explanation && <p className="text-[13px] text-[#33506E]">{it.explanation}</p>}
            {it.status === 'pending' || it.status === 'duplicate' ? (
              <div className="flex flex-wrap items-center gap-2">
                <select className={inputCls + ' !w-auto'} value={e.correct ?? (it.correct_option ?? '')} onChange={(ev) => set({ correct: ev.target.value })}>
                  <option value="">Answer not confirmed</option>
                  {['A', 'B', 'C', 'D'].map((x, i) => <option key={x} value={i}>Option {x} correct</option>)}
                </select>
                <select className={inputCls + ' !w-auto'} value={e.points ?? 10} onChange={(ev) => set({ points: ev.target.value })}>
                  {[5, 10, 15, 20, 30].map((p) => <option key={p} value={p}>{p} points reward</option>)}
                </select>
                <button className={btnCls} disabled={busy === it.id} onClick={() => review(it, 'approve')}>
                  <CheckCircle2 className="inline w-4 h-4 mr-1" />Approve & Reward
                </button>
                <button className={ghostCls} disabled={busy === it.id} onClick={() => review(it, 'reject')}>
                  <XCircle className="inline w-4 h-4 mr-1" />Reject
                </button>
              </div>
            ) : (
              <p className="text-[13px] font-bold text-[#33506E]">Reward: {it.reward_points} points{it.admin_note ? ` • ${it.admin_note}` : ''}</p>
            )}
          </div>
        );
      })}
      {!items.length && <div className={cardCls}><p className="text-sm text-[#5B6570]">No {status} shift questions. Exam-day submissions will appear here urgently.</p></div>}
    </section>
  );
}
