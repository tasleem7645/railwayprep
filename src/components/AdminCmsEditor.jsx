import React, { useEffect, useMemo, useState } from 'react';
import { Copy, Eye, Plus, Trash2, Code2, Sparkles } from 'lucide-react';
import { supabase } from '../lib/supabaseClient';

const EMPTY_Q = () => ({
  question_en: '',
  question_hi: '',
  optA_en: '', optB_en: '', optC_en: '', optD_en: '',
  optA_hi: '', optB_hi: '', optC_hi: '', optD_hi: '',
  correctIndex: 0,
  explanation_en: '',
  explanation_hi: '',
  topic: '',
});

function parseBodySafe(body) {
  if (body && typeof body === 'object') return body;
  if (typeof body !== 'string') return {};
  try { return JSON.parse(body); } catch { return { text: body }; }
}

function hydrateVisualState(kind, bodyObj) {
  const b = parseBodySafe(bodyObj);
  if (kind === 'daily_quiz') {
    const rawQs = Array.isArray(b.questions) ? b.questions : [];
    const qs = rawQs.length ? rawQs.map((q) => {
      const oEn = Array.isArray(q.options?.en) ? q.options.en : Array.isArray(q.options_en) ? q.options_en : Array.isArray(q.options) ? q.options : [];
      const oHi = Array.isArray(q.options?.hi) ? q.options.hi : Array.isArray(q.options_hi) ? q.options_hi : [];
      return {
        question_en: String(q.question?.en ?? q.question_en ?? q.question ?? ''),
        question_hi: String(q.question?.hi ?? q.question_hi ?? ''),
        optA_en: oEn[0] || '', optB_en: oEn[1] || '', optC_en: oEn[2] || '', optD_en: oEn[3] || '',
        optA_hi: oHi[0] || '', optB_hi: oHi[1] || '', optC_hi: oHi[2] || '', optD_hi: oHi[3] || '',
        correctIndex: Number(q.correctIndex ?? q.correct_index ?? 0),
        explanation_en: String(q.explanation?.en ?? q.explanation_en ?? q.explanation ?? ''),
        explanation_hi: String(q.explanation?.hi ?? q.explanation_hi ?? ''),
        topic: String(q.topic || ''),
      };
    }) : [EMPTY_Q()];
    return {
      subject: String(b.subject || 'General Awareness & Science'),
      subTitle: String(b.subTitle || 'Published by RailwayPrep Editorial'),
      durationMins: String(b.durationMins || Math.max(5, qs.length)),
      questions: qs,
    };
  }
  if (kind === 'current_affairs') {
    const ptsEn = Array.isArray(b.points) ? b.points.map((x) => (typeof x === 'string' ? x : x?.en || '')).filter(Boolean).join('\n') : String(b.text || '');
    const ptsHi = Array.isArray(b.pointsHi) ? b.pointsHi.join('\n') : '';
    return {
      tag: String(b.tag || 'Railway & National Digest'),
      titleEn: String(b.titleEn || ''),
      titleHi: String(b.titleHi || ''),
      pointsText: ptsEn,
      pointsHiText: ptsHi,
    };
  }
  if (kind === 'banner') {
    return {
      pill: String(b.pill || 'ANNOUNCEMENT'),
      desc: String(b.desc || b.text || ''),
      cta: String(b.cta || 'Explore Now'),
      link: String(b.link || '/mock-tests'),
    };
  }
  return {
    text: typeof b.text === 'string' ? b.text : (Object.keys(b).length ? JSON.stringify(b, null, 2) : ''),
    link: String(b.link || ''),
  };
}

function serializeVisualToBody(kind, title, visual) {
  if (kind === 'daily_quiz') {
    const questions = (visual.questions || [])
      .map((q, qi) => {
        if (!q.question_en.trim() && !q.question_hi.trim()) return null;
        // Never filter blank options: removing a blank middle option shifts
        // every later option and silently changes which answer is correct,
        // and breaks the English/Hindi same A-D order rule. Require all 4.
        const optsEn = [q.optA_en, q.optB_en, q.optC_en, q.optD_en].map((s) => String(s || '').trim());
        const optsHi = [q.optA_hi, q.optB_hi, q.optC_hi, q.optD_hi].map((s) => String(s || '').trim());
        if (optsEn.some((o) => !o)) {
          throw new Error(`Question ${qi + 1}: fill all 4 English options (A-D). Blank options are not allowed because they shift the correct answer.`);
        }
        const hiFilled = optsHi.filter(Boolean).length;
        if (hiFilled > 0 && hiFilled < 4) {
          throw new Error(`Question ${qi + 1}: fill all 4 Hindi options in the same A-D order as English, or leave all 4 blank.`);
        }
        const correctIndex = Number(q.correctIndex || 0);
        if (!Number.isInteger(correctIndex) || correctIndex < 0 || correctIndex > 3) {
          throw new Error(`Question ${qi + 1}: choose the correct option (A-D).`);
        }
        return {
          topic: q.topic || 'Daily Quiz',
          question_en: q.question_en.trim() || q.question_hi.trim(),
          question_hi: q.question_hi.trim() || q.question_en.trim(),
          options_en: optsEn,
          options_hi: hiFilled === 4 ? optsHi : optsEn,
          correctIndex,
          explanation_en: q.explanation_en.trim(),
          explanation_hi: q.explanation_hi.trim() || q.explanation_en.trim(),
        };
      })
      .filter(Boolean);
    return {
      subject: visual.subject || 'General Awareness',
      subTitle: visual.subTitle || 'Published by RailwayPrep Editorial',
      durationMins: Math.max(5, Number(visual.durationMins || questions.length || 10)),
      questions,
    };
  }
  if (kind === 'current_affairs') {
    const points = String(visual.pointsText || '').split('\n').map((s) => s.trim()).filter(Boolean);
    const pointsHi = String(visual.pointsHiText || '').split('\n').map((s) => s.trim()).filter(Boolean);
    return {
      tag: visual.tag || 'Editorial Digest',
      titleEn: visual.titleEn || title,
      titleHi: visual.titleHi || visual.titleEn || title,
      points,
      pointsHi: pointsHi.length ? pointsHi : points,
    };
  }
  if (kind === 'banner') {
    return {
      pill: visual.pill || 'ANNOUNCEMENT',
      desc: visual.desc || '',
      cta: visual.cta || 'Explore Now',
      link: visual.link || '/mock-tests',
    };
  }
  const obj = { text: visual.text || '' };
  if (visual.link?.trim()) obj.link = visual.link.trim();
  return obj;
}

export default function AdminCmsEditor({
  cms = [],
  user,
  busy,
  act,
  initialKind = 'daily_quiz',
  inputCls,
  btnCls,
  ghostCls,
  cardCls,
}) {
  const [mode, setMode] = useState('visual'); // 'visual' | 'raw'
  const [form, setForm] = useState({
    id: null,
    kind: initialKind || 'daily_quiz',
    title: '',
    status: 'published',
    publish_date: new Date().toISOString().slice(0, 10),
    rawBody: '',
    visual: hydrateVisualState(initialKind || 'daily_quiz', {}),
  });
  const [filterStatus, setFilterStatus] = useState('all');
  const [filterKind, setFilterKind] = useState('all');

  useEffect(() => {
    if (initialKind && !form.id) {
      setForm((s) => ({
        ...s,
        kind: initialKind,
        visual: hydrateVisualState(initialKind, {}),
      }));
    }
  }, [initialKind]);

  const handleKindChange = (nextKind) => {
    setForm((s) => ({
      ...s,
      kind: nextKind,
      visual: hydrateVisualState(nextKind, s.rawBody || {}),
    }));
  };

  const setVisual = (patch) => setForm((s) => ({ ...s, visual: { ...s.visual, ...patch } }));

  const updateQuizQuestion = (idx, patch) => {
    setForm((s) => {
      const qs = [...(s.visual.questions || [])];
      qs[idx] = { ...qs[idx], ...patch };
      return { ...s, visual: { ...s.visual, questions: qs } };
    });
  };

  const switchMode = (targetMode) => {
    if (targetMode === mode) return;
    if (targetMode === 'raw') {
      const serialized = serializeVisualToBody(form.kind, form.title, form.visual);
      setForm((s) => ({ ...s, rawBody: JSON.stringify(serialized, null, 2) }));
    } else {
      setForm((s) => ({ ...s, visual: hydrateVisualState(s.kind, s.rawBody) }));
    }
    setMode(targetMode);
  };

  const loadRowIntoForm = (c, duplicate = false) => {
    const rawStr = typeof c.body === 'string' ? c.body : JSON.stringify(c.body || {}, null, 2);
    setForm({
      id: duplicate ? null : c.id,
      kind: c.kind,
      title: duplicate ? `${c.title} (Copy)` : c.title,
      status: duplicate ? 'draft' : c.status,
      publish_date: c.publish_date || new Date().toISOString().slice(0, 10),
      rawBody: rawStr,
      visual: hydrateVisualState(c.kind, c.body),
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const resetForm = () => setForm({
    id: null,
    kind: form.kind,
    title: '',
    status: 'published',
    publish_date: new Date().toISOString().slice(0, 10),
    rawBody: '',
    visual: hydrateVisualState(form.kind, {}),
  });

  const saveCms = () => act('cms', async () => {
    if (!form.title.trim()) throw new Error('Title is required.');
    let body;
    if (mode === 'raw') {
      try { body = form.rawBody.trim() ? JSON.parse(form.rawBody) : {}; }
      catch { throw new Error('Raw body is not valid JSON. Fix the JSON or switch to Visual Builder — nothing was saved.'); }
    } else {
      body = serializeVisualToBody(form.kind, form.title.trim(), form.visual);
      if (form.kind === 'daily_quiz' && (!body.questions || body.questions.length === 0)) {
        throw new Error('Add at least 1 valid MCQ with Question & 2+ options.');
      }
      if (form.kind === 'current_affairs' && (!body.points || body.points.length === 0)) {
        throw new Error('Add at least 1 bullet point for Current Affairs.');
      }
    }
    const row = {
      kind: form.kind,
      title: form.title.trim(),
      body,
      status: form.status,
      publish_date: form.publish_date || null,
      updated_at: new Date().toISOString(),
      ...(form.id ? {} : { created_by: user.id }),
    };
    const q = form.id
      ? supabase.from('cms_content').update(row).eq('id', form.id)
      : supabase.from('cms_content').insert(row);
    const { error } = await q;
    if (error) throw error;
    resetForm();
  }, form.id ? 'CMS content updated.' : 'CMS content saved.');

  const filteredCms = useMemo(() => cms.filter((c) => {
    if (filterStatus !== 'all' && c.status !== filterStatus) return false;
    if (filterKind !== 'all' && c.kind !== filterKind) return false;
    return true;
  }), [cms, filterStatus, filterKind]);

  return (
    <section className="grid lg:grid-cols-12 gap-4 items-start">
      <div className={cardCls + ' lg:col-span-7 space-y-3'}>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <p className="text-[11px] font-black uppercase tracking-wider text-[#EA580C]">CMS 2.0 • Live Pipeline</p>
            <h2 className="font-extrabold text-lg text-[#1C2733] dark:text-[#F8FAFC]">
              {form.id ? 'Edit CMS Content' : 'Create Live CMS Content'}
            </h2>
          </div>
          <div className="flex items-center gap-1.5">
            <button type="button" className={mode === 'visual' ? btnCls + ' !min-h-[34px] !py-1 !px-3 !text-xs' : ghostCls + ' !min-h-[34px] !py-1 !px-3 !text-xs'} onClick={() => switchMode('visual')}>
              <Sparkles className="inline w-3.5 h-3.5 mr-1" />Visual Builder
            </button>
            <button type="button" className={mode === 'raw' ? btnCls + ' !min-h-[34px] !py-1 !px-3 !text-xs' : ghostCls + ' !min-h-[34px] !py-1 !px-3 !text-xs'} onClick={() => switchMode('raw')}>
              <Code2 className="inline w-3.5 h-3.5 mr-1" />Raw JSON
            </button>
            {form.id && (
              <button type="button" className={ghostCls + ' !min-h-[34px] !py-1 !px-3 !text-xs'} onClick={resetForm}>New</button>
            )}
          </div>
        </div>

        <div className="grid sm:grid-cols-3 gap-2.5">
          <select className={inputCls} value={form.kind} onChange={(e) => handleKindChange(e.target.value)}>
            <option value="daily_quiz">Daily Quiz (Interactive)</option>
            <option value="current_affairs">Current Affairs (Capsule)</option>
            <option value="banner">Homepage Banner Slide</option>
            <option value="note">Study Note Update</option>
            <option value="notification">Broadcast Notice</option>
            <option value="help_faq">AI Help FAQ Entry</option>
          </select>
          <input type="date" className={inputCls} value={form.publish_date} onChange={(e) => setForm({ ...form, publish_date: e.target.value })} />
          <select className={inputCls} value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })}>
            <option value="published">Published (Live)</option>
            <option value="draft">Draft</option>
          </select>
        </div>

        <input className={inputCls} placeholder="Content Title / Quiz Headline / FAQ Question" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} />

        {mode === 'raw' ? (
          <textarea className={inputCls + ' font-mono !text-xs'} rows={12} placeholder="Raw JSON or plain text..." value={form.rawBody} onChange={(e) => setForm({ ...form, rawBody: e.target.value })} />
        ) : form.kind === 'daily_quiz' ? (
          <div className="space-y-3 rounded-xl border border-[#DFE3E8] dark:border-[#2A3347] bg-[#F8FAFC] dark:bg-[#0B0E14] p-3">
            <div className="grid sm:grid-cols-3 gap-2">
              <input className={inputCls} placeholder="Subject" value={form.visual.subject || ''} onChange={(e) => setVisual({ subject: e.target.value })} />
              <input className={inputCls} placeholder="Subtitle" value={form.visual.subTitle || ''} onChange={(e) => setVisual({ subTitle: e.target.value })} />
              <input type="number" min="3" className={inputCls} placeholder="Duration (mins)" value={form.visual.durationMins || ''} onChange={(e) => setVisual({ durationMins: e.target.value })} />
            </div>

            {(form.visual.questions || []).map((q, idx) => (
              <div key={idx} className="rounded-xl border border-[#DFE3E8] dark:border-[#252B3B] bg-white dark:bg-[#141822] p-3 space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-black uppercase text-[#EA580C]">Question #{idx + 1}</span>
                  {(form.visual.questions || []).length > 1 && (
                    <button type="button" className="text-xs font-bold text-[#DC2626] hover:underline cursor-pointer" onClick={() => setVisual({ questions: form.visual.questions.filter((_, i) => i !== idx) })}>
                      <Trash2 className="inline w-3.5 h-3.5 mr-0.5" />Remove
                    </button>
                  )}
                </div>
                <textarea className={inputCls} rows={2} placeholder="Question (English)" value={q.question_en} onChange={(e) => updateQuizQuestion(idx, { question_en: e.target.value })} />
                <textarea className={inputCls} rows={2} placeholder="Question (Hindi - optional)" value={q.question_hi} onChange={(e) => updateQuizQuestion(idx, { question_hi: e.target.value })} />
                <div className="grid sm:grid-cols-2 gap-2">
                  <input className={inputCls} placeholder="Option A (EN)" value={q.optA_en} onChange={(e) => updateQuizQuestion(idx, { optA_en: e.target.value })} />
                  <input className={inputCls} placeholder="Option B (EN)" value={q.optB_en} onChange={(e) => updateQuizQuestion(idx, { optB_en: e.target.value })} />
                  <input className={inputCls} placeholder="Option C (EN)" value={q.optC_en} onChange={(e) => updateQuizQuestion(idx, { optC_en: e.target.value })} />
                  <input className={inputCls} placeholder="Option D (EN)" value={q.optD_en} onChange={(e) => updateQuizQuestion(idx, { optD_en: e.target.value })} />
                </div>
                <div className="grid sm:grid-cols-2 gap-2">
                  <input className={inputCls} placeholder="Option A (HI - optional)" value={q.optA_hi} onChange={(e) => updateQuizQuestion(idx, { optA_hi: e.target.value })} />
                  <input className={inputCls} placeholder="Option B (HI - optional)" value={q.optB_hi} onChange={(e) => updateQuizQuestion(idx, { optB_hi: e.target.value })} />
                  <input className={inputCls} placeholder="Option C (HI - optional)" value={q.optC_hi} onChange={(e) => updateQuizQuestion(idx, { optC_hi: e.target.value })} />
                  <input className={inputCls} placeholder="Option D (HI - optional)" value={q.optD_hi} onChange={(e) => updateQuizQuestion(idx, { optD_hi: e.target.value })} />
                </div>
                <div className="grid sm:grid-cols-2 gap-2">
                  <select className={inputCls} value={q.correctIndex} onChange={(e) => updateQuizQuestion(idx, { correctIndex: Number(e.target.value) })}>
                    <option value={0}>Correct: Option A</option>
                    <option value={1}>Correct: Option B</option>
                    <option value={2}>Correct: Option C</option>
                    <option value={3}>Correct: Option D</option>
                  </select>
                  <input className={inputCls} placeholder="Topic tag (e.g. Polity)" value={q.topic} onChange={(e) => updateQuizQuestion(idx, { topic: e.target.value })} />
                </div>
                <input className={inputCls} placeholder="Solution Explanation (EN)" value={q.explanation_en} onChange={(e) => updateQuizQuestion(idx, { explanation_en: e.target.value })} />
              </div>
            ))}

            <button type="button" className={ghostCls + ' w-full'} onClick={() => setVisual({ questions: [...(form.visual.questions || []), EMPTY_Q()] })}>
              <Plus className="inline w-4 h-4 mr-1" />Add MCQ Question
            </button>
          </div>
        ) : form.kind === 'current_affairs' ? (
          <div className="space-y-2.5 rounded-xl border border-[#DFE3E8] dark:border-[#2A3347] bg-[#F8FAFC] dark:bg-[#0B0E14] p-3">
            <input className={inputCls} placeholder="Category Tag (e.g. Indian Railways • Budget)" value={form.visual.tag || ''} onChange={(e) => setVisual({ tag: e.target.value })} />
            <input className={inputCls} placeholder="Digest Title (English)" value={form.visual.titleEn || ''} onChange={(e) => setVisual({ titleEn: e.target.value })} />
            <input className={inputCls} placeholder="Digest Title (Hindi)" value={form.visual.titleHi || ''} onChange={(e) => setVisual({ titleHi: e.target.value })} />
            <textarea className={inputCls} rows={5} placeholder="Bullet Points EN (one takeaway per line)" value={form.visual.pointsText || ''} onChange={(e) => setVisual({ pointsText: e.target.value })} />
            <textarea className={inputCls} rows={4} placeholder="Bullet Points HI (one takeaway per line, optional)" value={form.visual.pointsHiText || ''} onChange={(e) => setVisual({ pointsHiText: e.target.value })} />
          </div>
        ) : form.kind === 'banner' ? (
          <div className="space-y-2.5 rounded-xl border border-[#DFE3E8] dark:border-[#2A3347] bg-[#F8FAFC] dark:bg-[#0B0E14] p-3">
            <input className={inputCls} placeholder="Badge Pill (e.g. LIMITED OFFER)" value={form.visual.pill || ''} onChange={(e) => setVisual({ pill: e.target.value })} />
            <textarea className={inputCls} rows={3} placeholder="Banner description shown on homepage carousel" value={form.visual.desc || ''} onChange={(e) => setVisual({ desc: e.target.value })} />
            <div className="grid sm:grid-cols-2 gap-2">
              <input className={inputCls} placeholder="CTA Button Label" value={form.visual.cta || ''} onChange={(e) => setVisual({ cta: e.target.value })} />
              <input className={inputCls} placeholder="Route/Link (e.g. /mock-tests)" value={form.visual.link || ''} onChange={(e) => setVisual({ link: e.target.value })} />
            </div>
          </div>
        ) : (
          <div className="space-y-2.5">
            <textarea className={inputCls} rows={6} placeholder="Markdown / plain text body..." value={form.visual.text || ''} onChange={(e) => setVisual({ text: e.target.value })} />
            <input className={inputCls} placeholder="Optional link (e.g. /notes)" value={form.visual.link || ''} onChange={(e) => setVisual({ link: e.target.value })} />
          </div>
        )}

        <button className={btnCls} disabled={busy === 'cms'} onClick={saveCms}>
          {form.id ? 'Update Published CMS Item' : 'Publish / Save CMS Item'}
        </button>
      </div>

      <div className="lg:col-span-5 space-y-3">
        <div className={cardCls + ' space-y-2.5'}>
          <div className="flex flex-wrap gap-1.5">
            {['all', 'published', 'draft'].map((st) => (
              <button key={st} type="button" className={filterStatus === st ? btnCls + ' !min-h-[34px] !py-1 !px-3 !text-xs' : ghostCls + ' !min-h-[34px] !py-1 !px-3 !text-xs'} onClick={() => setFilterStatus(st)}>
                {st[0].toUpperCase() + st.slice(1)}
              </button>
            ))}
          </div>
          <select className={inputCls + ' !py-2 !text-xs'} value={filterKind} onChange={(e) => setFilterKind(e.target.value)}>
            <option value="all">All Content Types ({cms.length})</option>
            <option value="daily_quiz">Daily Quiz</option>
            <option value="current_affairs">Current Affairs</option>
            <option value="banner">Banners</option>
            <option value="note">Notes</option>
            <option value="notification">Notifications</option>
            <option value="help_faq">Help FAQs</option>
          </select>
        </div>

        {filteredCms.map((c) => (
          <div key={c.id} className={cardCls}>
            <div className="flex items-start justify-between gap-2">
              <div className="min-w-0">
                <p className="text-[11px] font-black uppercase text-[#EA580C]">
                  {c.kind} • <span className={c.status === 'published' ? 'text-[#16A34A]' : 'text-[#64748B]'}>{c.status}</span> • {c.publish_date || 'Undated'}
                </p>
                <h3 className="font-extrabold text-[#1C2733] dark:text-[#F8FAFC] truncate mt-0.5">{c.title}</h3>
              </div>
            </div>
            <div className="flex flex-wrap gap-1.5 mt-3">
              <button className={ghostCls + ' !min-h-[34px] !py-1 !px-2.5 !text-xs'} onClick={() => loadRowIntoForm(c, false)}>Edit</button>
              <button className={ghostCls + ' !min-h-[34px] !py-1 !px-2.5 !text-xs'} onClick={() => loadRowIntoForm(c, true)}>
                <Copy className="inline w-3 h-3 mr-1" />Duplicate
              </button>
              <button className={ghostCls + ' !min-h-[34px] !py-1 !px-2.5 !text-xs'} onClick={() => act(`toggle-${c.id}`, async () => {
                const { error } = await supabase.from('cms_content').update({
                  status: c.status === 'published' ? 'draft' : 'published',
                  updated_at: new Date().toISOString(),
                }).eq('id', c.id);
                if (error) throw error;
              }, 'Status toggled.')}>
                <Eye className="inline w-3 h-3 mr-1" />{c.status === 'published' ? 'Unpublish' : 'Publish'}
              </button>
              <button className={ghostCls + ' !min-h-[34px] !py-1 !px-2.5 !text-xs text-[#DC2626]'} onClick={() => act(c.id, async () => {
                const { error } = await supabase.from('cms_content').delete().eq('id', c.id);
                if (error) throw error;
              }, 'Content deleted.')}>Delete</button>
            </div>
          </div>
        ))}
        {!filteredCms.length && (
          <div className={cardCls}>
            <p className="text-sm text-[#5B6570] dark:text-[#94A3B8]">No CMS items match current filters.</p>
          </div>
        )}
      </div>
    </section>
  );
}
