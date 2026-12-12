import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { supabase } from '../lib/supabaseClient';

const inputCls = 'w-full rounded-xl border border-[#DFE3E8] bg-white px-3.5 py-3 text-sm text-[#102A43] outline-none focus:border-[#C24E0A]';
const btnCls = 'min-h-[44px] rounded-full bg-[#C24E0A] px-5 py-2.5 text-sm font-extrabold text-white cursor-pointer disabled:opacity-50';
const ghostCls = 'min-h-[40px] rounded-full bg-white border border-[#DFE3E8] px-4 py-2 text-[13px] font-extrabold text-[#102A43] cursor-pointer disabled:opacity-50';
const cardCls = 'rounded-2xl bg-white border border-[#DFE3E8] p-4 shadow-sm';
const SEGMENTS = ['all','rrb-alp','rrb-ntpc-grad','rrb-ntpc-ug','rrb-group-d','rrb-technician','rrb-je','ssc-gd','ssc-mts','ssc-cgl','ssc-chsl','up-police','ctet','banking','upsc'];

function download(name, data) {
  const blob = new Blob([typeof data === 'string' ? data : JSON.stringify(data, null, 2)], { type: 'application/json' });
  const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name; a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 2000);
}

export default function AdminAddons({ view, user, profiles = [], reports = [], stats, setMsg }) {
  const [rows, setRows] = useState([]);
  const [live, setLive] = useState(null);
  const [form, setForm] = useState({});
  const [search, setSearch] = useState('');
  const [student, setStudent] = useState(null);
  const [busy, setBusy] = useState(false);
  const f = (k, v) => setForm((s) => ({ ...s, [k]: v }));

  const tableFor = { notify: 'admin_notifications', telegram: 'telegram_queue', qbank: 'question_bank_admin',
    builder: 'custom_mock_tests', banners: 'banner_schedule', coupons: 'coupons',
    support: 'support_tickets', leaderboard: 'leaderboard_exclusions', report: 'admin_activity_log' }[view];

  const load = useCallback(async () => {
    if (view === 'live' || view === 'report') {
      const { data, error } = await supabase.rpc(view === 'live' ? 'admin_live_stats' : 'admin_daily_report');
      if (error) setMsg(`Error: ${error.message}`); else setLive(data);
    }
    if (tableFor) {
      const { data, error } = await supabase.from(tableFor).select('*').order('created_at', { ascending: false }).limit(200);
      if (error) setMsg(`Error: ${error.message}`); else setRows(data || []);
    }
  }, [view, tableFor, setMsg]);
  useEffect(() => { load(); }, [load]);

  const act = async (fn, ok) => {
    setBusy(true); setMsg('');
    try { await fn(); setMsg(ok); setForm({}); await load(); }
    catch (e) { setMsg(`Error: ${e.message}`); } finally { setBusy(false); }
  };
  const insert = (table, row, ok) => act(async () => {
    const { error } = await supabase.from(table).insert(row); if (error) throw error;
    await supabase.rpc('log_admin', { p_action: `create_${table}`, p_detail: row });
  }, ok);
  const update = (table, id, patch, ok) => act(async () => {
    const { error } = await supabase.from(table).update(patch).eq('id', id); if (error) throw error;
  }, ok);
  const remove = (table, id, ok = 'Deleted.') => act(async () => {
    const { error } = await supabase.from(table).delete().eq('id', id); if (error) throw error;
  }, ok);

  const chapterCounts = useMemo(() => {
    const m = {};
    rows.forEach((r) => { const k = `${r.exam} • ${r.subject} • ${r.chapter || 'General'}`; m[k] = (m[k] || 0) + 1; });
    return Object.entries(m).sort((a, b) => b[1] - a[1]);
  }, [rows]);

  if (view === 'notify') return (
    <section className="grid lg:grid-cols-2 gap-4 items-start">
      <div className={cardCls + ' space-y-3'}>
        <h2 className="font-extrabold text-[#102A43]">1. Send Notification</h2>
        <p className="text-[13px] text-[#5B6570]">Students see this in the bell. Segment by exam preference, or send to all.</p>
        <input className={inputCls} placeholder="Title" value={form.title || ''} onChange={(e) => f('title', e.target.value)} />
        <textarea className={inputCls} rows={4} placeholder="Message" value={form.body || ''} onChange={(e) => f('body', e.target.value)} />
        <input className={inputCls} placeholder="Link (optional, e.g. /daily-quiz)" value={form.link || ''} onChange={(e) => f('link', e.target.value)} />
        <select className={inputCls} value={form.segment || 'all'} onChange={(e) => f('segment', e.target.value)}>
          {SEGMENTS.map((s) => <option key={s} value={s}>{s === 'all' ? 'All students' : s}</option>)}
        </select>
        <button className={btnCls} disabled={busy || !form.title} onClick={() => act(async () => {
          const { error } = await supabase.rpc('admin_send_notification', { p_title: form.title, p_body: form.body || '', p_link: form.link || null, p_segment: form.segment || 'all' });
          if (error) throw error;
        }, 'Notification sent to students.')}>Send Notification</button>
      </div>
      <div className="space-y-3">{rows.map((r) => (
        <div key={r.id} className={cardCls}><div className="flex justify-between gap-3"><div>
          <p className="text-[11px] font-black uppercase text-[#C24E0A]">{r.segment} • {r.active ? 'Active' : 'Hidden'}</p>
          <h3 className="font-extrabold text-[#102A43]">{r.title}</h3><p className="text-sm text-[#5B6570]">{r.body}</p>
          <p className="text-[12px] text-[#5B6570]">{new Date(r.created_at).toLocaleString('en-IN')}</p></div>
          <div className="flex flex-col gap-2">
            <button className={ghostCls} onClick={() => update('admin_notifications', r.id, { active: !r.active }, 'Updated.')}>{r.active ? 'Hide' : 'Show'}</button>
            <button className={ghostCls} onClick={() => remove('admin_notifications', r.id)}>Delete</button>
          </div></div></div>))}
        {!rows.length && <div className={cardCls}><p className="text-sm text-[#5B6570]">No notifications sent yet.</p></div>}
      </div>
    </section>);

  if (view === 'telegram') return (
    <section className="grid lg:grid-cols-2 gap-4 items-start">
      <div className={cardCls + ' space-y-3'}>
        <h2 className="font-extrabold text-[#102A43]">2. Telegram Post</h2>
        <p className="text-[13px] text-[#5B6570]">Compose and queue a channel post. Copy it into Telegram, or mark sent after posting. Bot token never leaves the server.</p>
        <select className={inputCls} value={form.channel || '@RailwayPrep_Official'} onChange={(e) => f('channel', e.target.value)}>
          <option>@RailwayPrep_Official</option><option>@RRB_Alerts_Official</option><option>@RailwayPrepDiscuss</option>
        </select>
        <textarea className={inputCls} rows={7} placeholder="Post message with link" value={form.message || ''} onChange={(e) => f('message', e.target.value)} />
        <div className="flex flex-wrap gap-2">
          <button className={btnCls} disabled={busy || !form.message} onClick={() => insert('telegram_queue', { channel: form.channel || '@RailwayPrep_Official', message: form.message, created_by: user?.id }, 'Queued for Telegram.')}>Queue Post</button>
          <button className={ghostCls} disabled={!form.message} onClick={() => { navigator.clipboard?.writeText(form.message); setMsg('Copied — paste in Telegram channel.'); }}>Copy Message</button>
          <a className={ghostCls + ' inline-flex items-center'} href="https://t.me/RailwayPrep_Official" target="_blank" rel="noreferrer">Open Channel</a>
        </div>
      </div>
      <div className="space-y-3">{rows.map((r) => (
        <div key={r.id} className={cardCls}><p className="text-[11px] font-black uppercase text-[#C24E0A]">{r.channel} • {r.status}</p>
          <p className="text-sm text-[#102A43] whitespace-pre-wrap">{r.message}</p>
          <div className="flex gap-2 mt-3">
            <button className={ghostCls} onClick={() => { navigator.clipboard?.writeText(r.message); setMsg('Copied.'); }}>Copy</button>
            {r.status === 'queued' && <button className={ghostCls} onClick={() => update('telegram_queue', r.id, { status: 'sent', sent_at: new Date().toISOString() }, 'Marked sent.')}>Mark Sent</button>}
            <button className={ghostCls} onClick={() => remove('telegram_queue', r.id)}>Delete</button>
          </div></div>))}
        {!rows.length && <div className={cardCls}><p className="text-sm text-[#5B6570]">No queued posts.</p></div>}
      </div>
    </section>);

  if (view === 'qbank') {
    const shown = rows.filter((r) => !search || `${r.exam} ${r.subject} ${r.chapter} ${r.question}`.toLowerCase().includes(search.toLowerCase()));
    return (
    <section className="space-y-4">
      <div className={cardCls}><h2 className="font-extrabold text-[#102A43] mb-2">3. Question Bank Manager — Chapter Counts</h2>
        <div className="flex flex-wrap gap-2">{chapterCounts.map(([k, v]) => <span key={k} className="rounded-full bg-[#EEF2F6] px-3 py-1 text-[12px] font-bold text-[#102A43]">{k}: {v}</span>)}
        {!chapterCounts.length && <p className="text-sm text-[#5B6570]">No admin questions yet. Student reports: {reports.length}.</p>}</div></div>
      <div className="grid lg:grid-cols-2 gap-4 items-start">
        <div className={cardCls + ' space-y-3'}>
          <h3 className="font-extrabold text-[#102A43]">{form.id ? 'Edit Question' : 'Add Question'}</h3>
          <div className="grid grid-cols-2 gap-3">
            <input className={inputCls} placeholder="Exam" value={form.exam || ''} onChange={(e) => f('exam', e.target.value)} />
            <input className={inputCls} placeholder="Subject" value={form.subject || ''} onChange={(e) => f('subject', e.target.value)} />
            <input className={inputCls} placeholder="Chapter" value={form.chapter || ''} onChange={(e) => f('chapter', e.target.value)} />
            <input className={inputCls} placeholder="Topic" value={form.topic || ''} onChange={(e) => f('topic', e.target.value)} />
          </div>
          <textarea className={inputCls} rows={3} placeholder="Question" value={form.question || ''} onChange={(e) => f('question', e.target.value)} />
          <textarea className={inputCls} rows={4} placeholder={'Options, one per line'} value={form.optionsText || ''} onChange={(e) => f('optionsText', e.target.value)} />
          <div className="grid grid-cols-2 gap-3">
            <input type="number" min="0" className={inputCls} placeholder="Correct option no. (0-based)" value={form.correct_index ?? ''} onChange={(e) => f('correct_index', e.target.value)} />
            <select className={inputCls} value={form.status || 'active'} onChange={(e) => f('status', e.target.value)}><option value="active">Active</option><option value="hidden">Hidden</option><option value="draft">Draft</option></select>
          </div>
          <textarea className={inputCls} rows={2} placeholder="Explanation" value={form.explanation || ''} onChange={(e) => f('explanation', e.target.value)} />
          <button className={btnCls} disabled={busy || !form.question} onClick={() => {
            const row = { exam: form.exam || 'RRB', subject: form.subject || 'General', chapter: form.chapter || '', topic: form.topic || '',
              question: form.question, options: (form.optionsText || '').split('\n').filter(Boolean),
              correct_index: Number(form.correct_index || 0), explanation: form.explanation || '', status: form.status || 'active', updated_at: new Date().toISOString() };
            return form.id ? update('question_bank_admin', form.id, row, 'Question updated.') : insert('question_bank_admin', row, 'Question added.');
          }}>Save Question</button>
        </div>
        <div className="space-y-3">
          <input className={inputCls} placeholder="Search exam, chapter or question" value={search} onChange={(e) => setSearch(e.target.value)} />
          {shown.map((r) => <div key={r.id} className={cardCls}>
            <p className="text-[11px] font-black uppercase text-[#C24E0A]">{r.exam} • {r.subject} • {r.chapter} • {r.status}</p>
            <h3 className="font-bold text-[#102A43]">{r.question}</h3>
            <p className="text-[13px] text-[#5B6570]">{(r.options || []).map((o, i) => `${i === r.correct_index ? '✓' : ''} ${o}`).join('  |  ')}</p>
            <div className="flex gap-2 mt-2">
              <button className={ghostCls} onClick={() => setForm({ ...r, optionsText: (r.options || []).join('\n') })}>Edit</button>
              <button className={ghostCls} onClick={() => update('question_bank_admin', r.id, { status: r.status === 'hidden' ? 'active' : 'hidden' }, 'Updated.')}>{r.status === 'hidden' ? 'Show' : 'Hide'}</button>
              <button className={ghostCls} onClick={() => remove('question_bank_admin', r.id)}>Delete</button>
            </div></div>)}
        </div>
      </div>
    </section>);
  }

  if (view === 'live') return (
    <section className="space-y-4">
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {[['Live Students (15 min)', live?.live_students_15m], ['Active Today', live?.active_today],
          ['Revenue Today', live ? `₹${Number(live.revenue_today_inr || 0).toLocaleString('en-IN')}` : null],
          ['Revenue Total', live ? `₹${Number(live.revenue_total_inr || 0).toLocaleString('en-IN')}` : null],
          ['Tests Today', live?.tests_today], ['New Users Today', live?.new_users_today],
          ['Open Support', live?.open_support], ['Queued Telegram', live?.queued_telegram]].map(([l, v]) => (
          <div key={l} className={cardCls}><p className="text-[11px] font-black uppercase text-[#C24E0A]">{l}</p>
          <p className="text-2xl font-black text-[#102A43]">{v ?? '—'}</p></div>))}
      </div>
      <button className={ghostCls} onClick={load}>Refresh Live Data</button>
      <p className="text-[13px] text-[#5B6570]">Live students come from signed-in student heartbeat while the site is open.</p>
    </section>);

  if (view === 'builder' || view === 'banners' || view === 'coupons') return (
    <section className="grid lg:grid-cols-2 gap-4 items-start">
      <div className={cardCls + ' space-y-3'}>
        <h2 className="font-extrabold text-[#102A43]">{view === 'builder' ? '5. Mock Test Builder' : view === 'banners' ? '5. Banner Scheduler' : '5. Coupon / Offer'}</h2>
        {view === 'builder' && <>
          <input className={inputCls} placeholder="Test title" value={form.title || ''} onChange={(e) => f('title', e.target.value)} />
          <input className={inputCls} placeholder="Exam" value={form.exam || ''} onChange={(e) => f('exam', e.target.value)} />
          <textarea className={inputCls} rows={4} placeholder="Question IDs, one per line" value={form.qids || ''} onChange={(e) => f('qids', e.target.value)} />
          <div className="grid grid-cols-2 gap-3"><input type="number" className={inputCls} placeholder="Duration minutes" value={form.duration || ''} onChange={(e) => f('duration', e.target.value)} />
          <select className={inputCls} value={form.status || 'draft'} onChange={(e) => f('status', e.target.value)}><option value="draft">Draft</option><option value="published">Published</option></select></div>
          <button className={btnCls} disabled={busy || !form.title} onClick={() => insert('custom_mock_tests', { title: form.title, exam: form.exam || 'RRB ALP', question_ids: (form.qids || '').split('\n').filter(Boolean), duration_minutes: Number(form.duration || 60), status: form.status || 'draft', created_by: user?.id }, 'Mock test saved.')}>Save Mock Test</button>
        </>}
        {view === 'banners' && <>
          <input className={inputCls} placeholder="Banner headline" value={form.title || ''} onChange={(e) => f('title', e.target.value)} />
          <textarea className={inputCls} rows={3} placeholder="Banner text" value={form.body || ''} onChange={(e) => f('body', e.target.value)} />
          <input className={inputCls} placeholder="Link" value={form.link || ''} onChange={(e) => f('link', e.target.value)} />
          <div className="grid grid-cols-2 gap-3"><input type="datetime-local" className={inputCls} value={form.starts || ''} onChange={(e) => f('starts', e.target.value)} />
          <input type="datetime-local" className={inputCls} value={form.ends || ''} onChange={(e) => f('ends', e.target.value)} /></div>
          <button className={btnCls} disabled={busy || !form.title} onClick={() => insert('banner_schedule', { title: form.title, body: form.body || '', link: form.link || null, starts_at: form.starts ? new Date(form.starts).toISOString() : new Date().toISOString(), ends_at: form.ends ? new Date(form.ends).toISOString() : null }, 'Banner scheduled.')}>Schedule Banner</button>
        </>}
        {view === 'coupons' && <>
          <input className={inputCls} placeholder="Coupon code e.g. WELCOME7" value={form.code || ''} onChange={(e) => f('code', e.target.value.toUpperCase())} />
          <div className="grid grid-cols-2 gap-3">
            <select className={inputCls} value={form.kind || 'free_days'} onChange={(e) => f('kind', e.target.value)}><option value="free_days">Free Pass days</option><option value="points">Points</option><option value="discount">Discount %</option></select>
            <input type="number" className={inputCls} placeholder="Value" value={form.value || ''} onChange={(e) => f('value', e.target.value)} />
            <input type="number" className={inputCls} placeholder="Max uses (optional)" value={form.max_uses || ''} onChange={(e) => f('max_uses', e.target.value)} />
            <input type="date" className={inputCls} value={form.expires || ''} onChange={(e) => f('expires', e.target.value)} />
          </div>
          <button className={btnCls} disabled={busy || !form.code} onClick={() => insert('coupons', { code: form.code, kind: form.kind || 'free_days', value: Number(form.value || 7), max_uses: form.max_uses ? Number(form.max_uses) : null, expires_at: form.expires ? new Date(form.expires).toISOString() : null }, 'Coupon created. Students redeem it from their account.')}>Create Coupon</button>
        </>}
      </div>
      <div className="space-y-3">{rows.map((r) => (
        <div key={r.id || r.code} className={cardCls}>
          <h3 className="font-extrabold text-[#102A43]">{r.title || r.code}</h3>
          <p className="text-[13px] text-[#5B6570]">{r.exam || r.body || `${r.kind} • value ${r.value} • used ${r.used_count}${r.max_uses ? `/${r.max_uses}` : ''}`} • {r.status || (r.active ? 'active' : 'inactive')}</p>
          <div className="flex gap-2 mt-2">
            {view === 'coupons'
              ? <button className={ghostCls} onClick={() => act(async () => { const { error } = await supabase.from('coupons').update({ active: !r.active }).eq('code', r.code); if (error) throw error; }, 'Updated.')}>{r.active ? 'Deactivate' : 'Activate'}</button>
              : <><button className={ghostCls} onClick={() => update(tableFor, r.id, view === 'builder' ? { status: r.status === 'published' ? 'draft' : 'published' } : { active: !r.active }, 'Updated.')}>Toggle</button>
                <button className={ghostCls} onClick={() => remove(tableFor, r.id)}>Delete</button></>}
          </div></div>))}
        {!rows.length && <div className={cardCls}><p className="text-sm text-[#5B6570]">Nothing created yet.</p></div>}
      </div>
    </section>);

  if (view === 'student') return (
    <section className="space-y-3">
      <input className={inputCls} placeholder="Search student name or email" value={search} onChange={(e) => setSearch(e.target.value)} />
      {profiles.filter((p) => !search || `${p.full_name} ${p.email}`.toLowerCase().includes(search.toLowerCase())).map((p) => (
        <div key={p.id} className={cardCls}><div className="flex flex-wrap justify-between gap-3">
          <div><h3 className="font-extrabold text-[#102A43]">{p.full_name || 'Student'}</h3><p className="text-[13px] text-[#5B6570]">{p.email} • {(p.exam_preferences || []).join(', ') || 'No exam selected'}</p></div>
          <button className={ghostCls} onClick={() => act(async () => {
            const { data, error } = await supabase.rpc('admin_student_profile', { p_user_id: p.id });
            if (error) throw error; setStudent(data);
          }, 'Student profile loaded.')}>View Profile</button></div>
          {student?.profile?.id === p.id && <div className="mt-3 text-sm text-[#33475C] space-y-1">
            <p><b>Tests:</b> {student.attempts} • <b>Points:</b> {student.points} • <b>Pass Pro:</b> {student.profile.is_pass_pro ? 'Active' : 'Free'}</p>
            {(student.recent_attempts || []).map((a, i) => <p key={i}>{a.test_id} — {a.score}/{a.total_marks} ({a.accuracy}%) • {new Date(a.created_at).toLocaleDateString('en-IN')}</p>)}
            {(student.payments || []).map((pay, i) => <p key={`p${i}`}>Payment ₹{pay.amount} • {pay.status} • {pay.plan_key}</p>)}
          </div>}
        </div>))}
    </section>);

  if (view === 'support') return (
    <section className="space-y-3">{rows.map((r) => (
      <div key={r.id} className={cardCls}>
        <p className="text-[11px] font-black uppercase text-[#C24E0A]">{r.status} • {r.email || ''}</p>
        <h3 className="font-extrabold text-[#102A43]">{r.subject}</h3><p className="text-sm text-[#5B6570] whitespace-pre-wrap">{r.message}</p>
        {r.admin_reply && <p className="mt-2 text-sm text-[#102A43]"><b>Reply:</b> {r.admin_reply}</p>}
        <textarea className={inputCls + ' mt-3'} rows={2} placeholder="Admin reply" value={form[r.id] || ''} onChange={(e) => f(r.id, e.target.value)} />
        <div className="flex gap-2 mt-2">
          <button className={btnCls} disabled={!form[r.id]} onClick={() => update('support_tickets', r.id, { admin_reply: form[r.id], status: 'answered', updated_at: new Date().toISOString() }, 'Reply saved — student sees it in support.')}>Send Reply</button>
          <button className={ghostCls} onClick={() => update('support_tickets', r.id, { status: 'closed', updated_at: new Date().toISOString() }, 'Ticket closed.')}>Close</button>
        </div></div>))}
      {!rows.length && <div className={cardCls}><p className="text-sm text-[#5B6570]">No support tickets yet.</p></div>}
    </section>);

  if (view === 'leaderboard') return (
    <section className="space-y-3">
      <p className="text-sm text-[#5B6570]">Exclude a student from leaderboards. Excluded students: {rows.length}.</p>
      {profiles.map((p) => { const ex = rows.some((r) => r.user_id === p.id); return (
        <div key={p.id} className={cardCls}><div className="flex flex-wrap justify-between gap-3">
          <div><h3 className="font-extrabold text-[#102A43]">{p.full_name || 'Student'}</h3><p className="text-[13px] text-[#5B6570]">{p.email}</p></div>
          {ex
            ? <button className={ghostCls} onClick={() => act(async () => { const { error } = await supabase.from('leaderboard_exclusions').delete().eq('user_id', p.id); if (error) throw error; }, 'Restored to leaderboard.')}>Restore</button>
            : <button className={ghostCls} onClick={() => insert('leaderboard_exclusions', { user_id: p.id, reason: 'admin' }, 'Excluded from leaderboard.')}>Exclude</button>}
        </div></div>); })}
    </section>);

  if (view === 'report') return (
    <section className="space-y-4">
      <div className={cardCls + ' space-y-3'}>
        <h2 className="font-extrabold text-[#102A43]">Daily Report, Activity Log & Backup</h2>
        <p className="text-sm text-[#5B6570]">Date: {live?.date || '—'} • Live students: {live?.live?.live_students_15m ?? '—'} • Revenue today: ₹{live?.live?.revenue_today_inr ?? '—'} • Users: {live?.dashboard?.users ?? stats?.users ?? '—'}</p>
        <div className="flex flex-wrap gap-2">
          <button className={btnCls} onClick={() => download(`railwayprep-daily-report-${live?.date || 'today'}.json`, live || {})}>Download Daily Report</button>
          <button className={ghostCls} onClick={() => act(async () => {
            const tables = ['profiles','pass_pro_payments','cms_content','site_settings','admin_notifications','coupons','support_tickets','question_bank_admin','custom_mock_tests','banner_schedule'];
            const out = {};
            for (const t of tables) { const { data, error } = await supabase.from(t).select('*').limit(2000); if (error) throw error; out[t] = data; }
            download(`railwayprep-backup-${new Date().toISOString().slice(0,10)}.json`, out);
          }, 'Backup export downloaded.')}>Export Backup JSON</button>
          <button className={ghostCls} onClick={load}>Refresh</button>
        </div>
      </div>
      <div className="space-y-3">{rows.map((r) => (
        <div key={r.id} className={cardCls}><p className="text-[11px] font-black uppercase text-[#C24E0A]">{new Date(r.created_at).toLocaleString('en-IN')}</p>
        <h3 className="font-bold text-[#102A43]">{r.action}</h3>
        <p className="text-[12px] text-[#5B6570] break-all">{JSON.stringify(r.detail)}</p></div>))}
        {!rows.length && <div className={cardCls}><p className="text-sm text-[#5B6570]">No admin activity logged yet.</p></div>}
      </div>
    </section>);

  return null;
}
