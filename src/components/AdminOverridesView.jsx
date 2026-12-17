import React, { useCallback, useEffect, useState } from 'react';
import { CheckCircle2, EyeOff, RefreshCw, Search, Trash2, Wrench } from 'lucide-react';
import { supabase } from '../lib/supabaseClient';

export default function AdminOverridesView({
  user,
  prefill = null,
  onClearPrefill = null,
  setMsg,
  inputCls,
  btnCls,
  ghostCls,
  cardCls,
}) {
  const [rows, setRows] = useState([]);
  const [search, setSearch] = useState('');
  const [busy, setBusy] = useState(false);
  const [form, setForm] = useState({
    question_uid: '',
    test_id: '',
    question_no: '',
    question_en: '',
    question_hi: '',
    optionsEnText: '',
    optionsHiText: '',
    correct_index: '',
    explanation_en: '',
    explanation_hi: '',
    is_hidden: false,
  });

  const f = (k, v) => setForm((s) => ({ ...s, [k]: v }));

  const load = useCallback(async () => {
    const { data, error } = await supabase
      .from('question_overrides')
      .select('*')
      .order('updated_at', { ascending: false })
      .limit(200);
    if (error) setMsg?.(`Overrides Notice: ${error.message}`);
    else setRows(data || []);
  }, [setMsg]);

  useEffect(() => { load(); }, [load]);

  useEffect(() => {
    if (!prefill) return;
    setForm((prev) => ({
      ...prev,
      question_uid: prefill.question_uid || prefill.source_ref || '',
      test_id: prefill.test_id || '',
      question_no: prefill.question_no ?? '',
      question_en: prefill.question_en || prefill.question || '',
      explanation_en: prefill.explanation_en || prefill.explanation || '',
    }));
  }, [prefill]);

  const saveOverride = async () => {
    const uid = form.question_uid.trim();
    if (!uid) {
      setMsg?.('Error: Question UID (e.g. testId::qNo) is required.');
      return;
    }
    setBusy(true);
    setMsg?.('');
    try {
      const optsEn = form.optionsEnText.split('\n').map((s) => s.trim()).filter(Boolean);
      const optsHi = form.optionsHiText.split('\n').map((s) => s.trim()).filter(Boolean);
      // Validate instead of silently dropping a 1-option edit or saving a
      // correct_index that points outside the new options.
      if (optsEn.length === 1 || optsHi.length === 1) {
        throw new Error('Options need at least 2 lines in each language, or leave options blank to keep the originals.');
      }
      if (optsEn.length >= 2 && optsHi.length >= 2 && optsEn.length !== optsHi.length) {
        throw new Error(`English has ${optsEn.length} options but Hindi has ${optsHi.length}. Keep the same count and A-D order in both languages.`);
      }
      if (form.correct_index !== '') {
        const ci = Number(form.correct_index);
        const optCount = optsEn.length >= 2 ? optsEn.length : 4;
        if (!Number.isInteger(ci) || ci < 0 || ci >= optCount) {
          throw new Error(`Correct option index must be between 0 and ${optCount - 1} (0 = A).`);
        }
      }
      const payload = {
        question_uid: uid,
        test_id: form.test_id.trim() || (uid.includes('::') ? uid.split('::')[0] : null),
        question_no: form.question_no !== '' ? Number(form.question_no) : (uid.includes('::') ? Number(uid.split('::')[1]) || null : null),
        question_en: form.question_en.trim() || null,
        question_hi: form.question_hi.trim() || null,
        options_en: optsEn.length >= 2 ? optsEn : null,
        options_hi: optsHi.length >= 2 ? optsHi : null,
        correct_index: form.correct_index === '' ? null : Number(form.correct_index),
        explanation_en: form.explanation_en.trim() || null,
        explanation_hi: form.explanation_hi.trim() || null,
        is_hidden: Boolean(form.is_hidden),
        updated_by: user?.id || null,
        updated_at: new Date().toISOString(),
      };
      const { error } = await supabase.from('question_overrides').upsert(payload, { onConflict: 'question_uid' });
      if (error) throw error;
      setMsg?.(`Live Override saved for ${uid}. Active in all future CBT test loads!`);
      setForm({
        question_uid: '', test_id: '', question_no: '', question_en: '', question_hi: '',
        optionsEnText: '', optionsHiText: '', correct_index: '', explanation_en: '', explanation_hi: '', is_hidden: false,
      });
      onClearPrefill?.();
      await load();
    } catch (e) {
      setMsg?.(`Error: ${e.message}`);
    } finally {
      setBusy(false);
    }
  };

  const removeOverride = async (uid) => {
    setBusy(true);
    try {
      const { error } = await supabase.from('question_overrides').delete().eq('question_uid', uid);
      if (error) throw error;
      setMsg?.(`Override removed for ${uid}. Original question restored.`);
      await load();
    } catch (e) {
      setMsg?.(`Error: ${e.message}`);
    } finally {
      setBusy(false);
    }
  };

  const shown = rows.filter((r) => !search || `${r.question_uid} ${r.question_en || ''} ${r.question_hi || ''}`.toLowerCase().includes(search.toLowerCase()));

  return (
    <section className="grid lg:grid-cols-12 gap-4 items-start">
      <div className={cardCls + ' lg:col-span-6 space-y-3'}>
        <div>
          <p className="text-[11px] font-black uppercase tracking-wider text-[#EA580C]">Zero-Deploy Live Patch</p>
          <h2 className="font-extrabold text-lg text-[#1C2733] dark:text-[#F8FAFC]">
            Live Static Question Override
          </h2>
          <p className="text-xs text-[#5B6570] dark:text-[#94A3B8]">
            Patch any built-in mock/PYQ question (<code className="font-mono">testId::qNo</code>) or hide defective questions instantly without rebuilding the app.
          </p>
        </div>

        <input className={inputCls} placeholder="Question UID (e.g. alp_2025_cbt1_s1::14)" value={form.question_uid} onChange={(e) => f('question_uid', e.target.value)} />
        <textarea className={inputCls} rows={2} placeholder="Corrected Question (English - leave blank to keep existing)" value={form.question_en} onChange={(e) => f('question_en', e.target.value)} />
        <textarea className={inputCls} rows={2} placeholder="Corrected Question (Hindi - optional)" value={form.question_hi} onChange={(e) => f('question_hi', e.target.value)} />
        <div className="grid sm:grid-cols-2 gap-2">
          <textarea className={inputCls} rows={4} placeholder="Options EN (one per line)" value={form.optionsEnText} onChange={(e) => f('optionsEnText', e.target.value)} />
          <textarea className={inputCls} rows={4} placeholder="Options HI (one per line)" value={form.optionsHiText} onChange={(e) => f('optionsHiText', e.target.value)} />
        </div>
        <div className="grid sm:grid-cols-2 gap-2 items-center">
          <select className={inputCls} value={form.correct_index} onChange={(e) => f('correct_index', e.target.value)}>
            <option value="">Keep original correct option</option>
            <option value="0">Override Correct: Option A (0)</option>
            <option value="1">Override Correct: Option B (1)</option>
            <option value="2">Override Correct: Option C (2)</option>
            <option value="3">Override Correct: Option D (3)</option>
          </select>
          <label className="flex items-center gap-2 text-xs font-bold text-[#DC2626] cursor-pointer px-2">
            <input type="checkbox" className="accent-[#DC2626] w-4 h-4" checked={form.is_hidden} onChange={(e) => f('is_hidden', e.target.checked)} />
            <EyeOff className="w-4 h-4" />Hide / Drop Defective Q Globally
          </label>
        </div>
        <textarea className={inputCls} rows={2} placeholder="Updated Explanation (EN)" value={form.explanation_en} onChange={(e) => f('explanation_en', e.target.value)} />
        <textarea className={inputCls} rows={2} placeholder="Updated Explanation (HI - optional)" value={form.explanation_hi} onChange={(e) => f('explanation_hi', e.target.value)} />
        <button className={btnCls} disabled={busy || !form.question_uid.trim()} onClick={saveOverride}>
          <Wrench className="inline w-4 h-4 mr-1" />Save Live Override
        </button>
      </div>

      <div className="lg:col-span-6 space-y-3">
        <div className={cardCls + ' flex items-center gap-2'}>
          <Search className="w-4 h-4 text-[#7A8794] shrink-0" />
          <input className="w-full bg-transparent outline-none text-sm text-[#1C2733] dark:text-[#F8FAFC]" placeholder="Search live overrides..." value={search} onChange={(e) => setSearch(e.target.value)} />
          <button type="button" className={ghostCls + ' !min-h-[34px] !py-1 !px-2.5'} onClick={load}><RefreshCw className="w-3.5 h-3.5" /></button>
        </div>

        {shown.map((r) => (
          <div key={r.question_uid} className={cardCls}>
            <div className="flex items-center justify-between gap-2">
              <p className="text-[11px] font-black font-mono text-[#EA580C]">{r.question_uid}</p>
              <span className={`rounded-full px-2 py-0.5 text-[10px] font-black uppercase ${r.is_hidden ? 'bg-[#FEE2E2] text-[#DC2626]' : 'bg-[#DCFCE7] text-[#15803D]'}`}>
                {r.is_hidden ? 'Hidden Globally' : 'Live Patched'}
              </span>
            </div>
            {r.question_en && <p className="mt-1 text-sm font-bold text-[#1C2733] dark:text-[#F8FAFC]">{r.question_en}</p>}
            {r.correct_index !== null && r.correct_index !== undefined && (
              <p className="text-xs text-[#16A34A] font-bold mt-0.5"><CheckCircle2 className="inline w-3.5 h-3.5 mr-1" />Override Correct Option: {['A', 'B', 'C', 'D'][r.correct_index] || r.correct_index}</p>
            )}
            <div className="flex gap-2 mt-2.5">
              <button className={ghostCls + ' !min-h-[34px] !py-1 !px-3 !text-xs'} onClick={() => setForm({
                question_uid: r.question_uid,
                test_id: r.test_id || '',
                question_no: r.question_no ?? '',
                question_en: r.question_en || '',
                question_hi: r.question_hi || '',
                optionsEnText: Array.isArray(r.options_en) ? r.options_en.join('\n') : '',
                optionsHiText: Array.isArray(r.options_hi) ? r.options_hi.join('\n') : '',
                correct_index: r.correct_index ?? '',
                explanation_en: r.explanation_en || '',
                explanation_hi: r.explanation_hi || '',
                is_hidden: Boolean(r.is_hidden),
              })}>Edit</button>
              <button className={ghostCls + ' !min-h-[34px] !py-1 !px-3 !text-xs text-[#DC2626]'} disabled={busy} onClick={() => removeOverride(r.question_uid)}>
                <Trash2 className="inline w-3.5 h-3.5 mr-1" />Revert to Original
              </button>
            </div>
          </div>
        ))}
        {!shown.length && <div className={cardCls}><p className="text-sm text-[#5B6570] dark:text-[#94A3B8]">No live question overrides published yet.</p></div>}
      </div>
    </section>
  );
}
