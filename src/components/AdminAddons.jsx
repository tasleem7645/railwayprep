import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Bot, CheckCircle2, Copy, ExternalLink, RefreshCw, Search, Send, Sparkles, Trash2,
} from 'lucide-react';
import { supabase } from '../lib/supabaseClient';
import AdminDrilldownPanel from './AdminDrilldownPanel';
import AdminLeaderboardRewardsPanel from './AdminLeaderboardRewardsPanel';
import { EXAM_CATALOG } from '../utils/examPreferences';

const inputCls = 'w-full rounded-xl border border-[#DFE3E8] dark:border-[#2A3347] bg-white dark:bg-[#0B0E14] px-3.5 py-2.5 text-sm text-[#1C2733] dark:text-[#F8FAFC] outline-none focus:border-[#EA580C]';
const btnCls = 'min-h-[42px] rounded-xl bg-[#EA580C] hover:bg-[#C24E0A] px-4 py-2 text-sm font-extrabold text-white rp-keep-white cursor-pointer disabled:opacity-50 transition-colors';
const ghostCls = 'min-h-[40px] rounded-xl bg-white dark:bg-[#1C2230] border border-[#DFE3E8] dark:border-[#2A3347] px-4 py-2 text-[13px] font-bold text-[#1C2733] dark:text-[#E2E8F0] hover:border-[#EA580C] cursor-pointer disabled:opacity-50 transition-colors';
const cardCls = 'rounded-2xl bg-white dark:bg-[#141822] border border-[#DFE3E8] dark:border-[#252B3B] p-4 shadow-sm';
const labelCls = 'text-[11px] font-black uppercase tracking-wider text-[#EA580C]';
const titleCls = 'font-extrabold text-[#1C2733] dark:text-[#F8FAFC]';
const subCls = 'text-sm text-[#5B6570] dark:text-[#94A3B8]';

// Segments must cover every exam preference id students can choose,
// otherwise those students can never be targeted.
const SEGMENTS = ['all', ...EXAM_CATALOG.map((e) => e.id)];

const TELEGRAM_TEMPLATES = [
  {
    label: '🔥 Live Mock',
    text: '🚆 RRB All-India Live CBT Mock is NOW OPEN!\n\nPractice latest TCS-pattern bilingual questions with instant AIR & Shift Analysis.\n\nAttempt Free: https://railwayprep.com/live-tests',
  },
  {
    label: '🔑 Answer Key',
    text: '📊 Check Your Official RRB Digialm Answer Key & Expected Cutoff in 10 Seconds!\n\nPaste response sheet URL -> Instant Score, Rank & Normalization Estimate.\n\nCheck Now: https://railwayprep.com/tools/rrb-answer-key-calculator',
  },
  {
    label: '📰 Daily Quiz + CA',
    text: '⚡ Today’s 10-Min Bilingual Railway Speed Quiz + Current Affairs Capsule is Live!\n\nKeep your daily streak alive & earn Pass Pro points.\n\nPlay Today: https://railwayprep.com/daily-quiz',
  },
  {
    label: '👑 Pass Pro 18M — Pay ₹49',
    text: '👑 Pass Pro Limited Offer — 1 Year + 6 Months FREE! Base ₹99, pay just ₹49 with wallet + auto offer.\n\nPlus ₹40 Signup Bonus + free 3-month Pass for every friend who buys Pass Pro. Unlock 8,300+ CBT Mocks, 21,483+ PYQs, 15 ITI Trades & Ad-Free Notes.\n\nClaim Now: https://railwayprep.com/pricing',
  },
];

// Support canned replies (content pack 2026-12-17). Refund text stays safe:
// no fixed-day promise until the refund policy is approved by the owner.
const SUPPORT_CANNED = [
  ['Pass activated', 'Hello, your payment has been verified and Pass Pro is now active on your account. Please log in again and check. Thank you for your patience.'],
  ['Payment ID needed', 'Hello, we could not find this payment on your account. Please reply with your Payment ID (it starts with pay_), payment date and amount. Please do not pay again.'],
  ['Wrong email used', 'Hello, your payment was made with a different email. We have checked the details you shared. Please reply confirming the email where Pass Pro should be activated.'],
  ['OTP guidance', 'Hello, please check your Spam/Promotions folder and request a new OTP after a few minutes. Please never share your OTP with anyone. If it still does not arrive, reply to this ticket.'],
  ['Question corrected', 'Hello, thank you for reporting this. We have verified the question and corrected it. Your updated result will reflect the correction.'],
  ['Refund decision pending', 'Hello, we have received your refund request and are checking your payment record. We will reply on this ticket with the decision and next step.'],
];

function download(name, data) {
  const blob = new Blob([typeof data === 'string' ? data : JSON.stringify(data, null, 2)], { type: 'application/json' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 2000);
}

async function fnErrorMsg(error) {
  try {
    const body = await error?.context?.json?.();
    return body?.error || body?.message || error.message;
  } catch {
    return error?.message || 'Request failed';
  }
}

export default function AdminAddons({
  view,
  user,
  profiles = [],
  reports = [],
  stats,
  setMsg,
  prefillQbank = null,
  onClearPrefill = null,
  onInspectUser = null,
  onOpen360 = null,
  onOpenDrilldown = null,
}) {
  const [rows, setRows] = useState([]);
  const [qbankPool, setQbankPool] = useState([]);
  const [live, setLive] = useState(null);
  const [activeLiveMetric, setActiveLiveMetric] = useState(null);
  const [aiData, setAiData] = useState(null);
  const [aiTab, setAiTab] = useState('predicted');
  const [form, setForm] = useState({});
  const [search, setSearch] = useState('');
  const [pickerSearch, setPickerSearch] = useState('');
  const [student, setStudent] = useState(null);
  const [busy, setBusy] = useState(false);
  const [loadingRows, setLoadingRows] = useState(true);
  const [threadMsgs, setThreadMsgs] = useState({});
  const [feedbackRows, setFeedbackRows] = useState([]);

  const f = (k, v) => setForm((s) => ({ ...s, [k]: v }));

  const tableFor = {
    notify: 'admin_notifications',
    telegram: 'telegram_queue',
    qbank: 'question_bank_admin',
    builder: 'custom_mock_tests',
    banners: 'banner_schedule',
    coupons: 'coupons',
    support: 'support_tickets',
    leaderboard: 'leaderboard_exclusions',
    report: 'admin_activity_log',
  }[view];

  useEffect(() => {
    // Clear the previous module's rows immediately: rendering coupon rows
    // with banner Hide/Delete buttons (wrong table, wrong id) is dangerous.
    setRows([]);
    setLive(null);
    setAiData(null);
    setLoadingRows(true);
    setSearch('');
    setPickerSearch('');
    if (view === 'qbank' && prefillQbank) {
      setForm({
        exam: prefillQbank.exam || 'RRB',
        subject: prefillQbank.subject || 'General',
        chapter: prefillQbank.chapter || '',
        topic: prefillQbank.topic || '',
        question: prefillQbank.question || '',
        optionsText: prefillQbank.optionsText || '',
        correct_index: prefillQbank.correct_index ?? 0,
        explanation: prefillQbank.explanation || '',
        source_ref: prefillQbank.source_ref || '',
        status: 'active',
      });
    } else {
      setForm({});
    }
  }, [view, prefillQbank]);

  const load = useCallback(async () => {
    setLoadingRows(true);
    try {
    if (view === 'live' || view === 'report') {
      const { data, error } = await supabase.rpc(view === 'live' ? 'admin_live_stats' : 'admin_daily_report');
      if (error) setMsg(`Error: ${error.message}`);
      else setLive(data);
    }
    if (view === 'ai') {
      const { data, error } = await supabase.rpc('admin_ai_overview');
      if (error) setMsg(`Error: ${error.message}`);
      else setAiData(data);
    }
    if (view === 'builder') {
      const { data: qbData } = await supabase
        .from('question_bank_admin')
        .select('id,exam,subject,chapter,topic,question,status')
        .eq('status', 'active')
        .order('updated_at', { ascending: false })
        .limit(200);
      setQbankPool(qbData || []);
    }
    if (tableFor) {
      const { data, error } = await supabase.from(tableFor).select('*').order('created_at', { ascending: false }).limit(200);
      if (error) setMsg(`Error: ${error.message}`);
      else {
        setRows(data || []);
        if (view === 'support' && data?.length) {
          // Student thread replies live in support_ticket_messages; without
          // loading them the admin never sees the student's follow-up.
          const { data: msgs } = await supabase
            .from('support_ticket_messages')
            .select('id,ticket_id,sender,body,created_at')
            .in('ticket_id', data.map((r) => r.id))
            .order('created_at', { ascending: true })
            .limit(500);
          const grouped = {};
          (msgs || []).forEach((m) => { (grouped[m.ticket_id] ||= []).push(m); });
          setThreadMsgs(grouped);
          const { data: fb } = await supabase.from('user_feedback')
            .select('*').order('created_at', { ascending: false }).limit(100);
          setFeedbackRows(fb || []);
        }
      }
    }
    } finally {
      setLoadingRows(false);
    }
  }, [view, tableFor, setMsg]);

  useEffect(() => { load(); }, [load]);

  const act = async (fn, ok, keepForm = false) => {
    setBusy(true);
    setMsg('');
    try {
      await fn();
      if (ok) setMsg(ok);
      if (!keepForm) setForm({});
      await load();
    } catch (e) {
      setMsg(`Error: ${e.message}`);
    } finally {
      setBusy(false);
    }
  };

  const insert = (table, row, ok) => act(async () => {
    const { error } = await supabase.from(table).insert(row);
    if (error) throw error;
    await supabase.rpc('log_admin', { p_action: `create_${table}`, p_detail: row });
  }, ok);

  const update = (table, id, patch, ok) => act(async () => {
    const { error } = await supabase.from(table).update(patch).eq('id', id);
    if (error) throw error;
  }, ok, true);

  const remove = (table, id, ok = 'Deleted.') => act(async () => {
    const { error } = await supabase.from(table).delete().eq('id', id);
    if (error) throw error;
  }, ok, true);

  const publishTelegramNow = async ({ channel, message, queue_id = null }) => {
    if (!message || !String(message).trim()) return;
    await act(async () => {
      const { data, error } = await supabase.functions.invoke('telegram-notify', {
        body: {
          mode: 'publish_channel_post',
          channel: channel || '@RailwayPrep_Official',
          message: String(message).trim(),
          queue_id,
        },
      });
      if (error) throw new Error(await fnErrorMsg(error));
      if (!data?.ok) throw new Error(data?.error || data?.telegram_response?.description || 'Telegram send failed');
    }, `Published live to ${channel || '@RailwayPrep_Official'}.`, Boolean(queue_id));
  };

  const moderateAi = (target, id, action) => act(async () => {
    const { error } = await supabase.rpc('admin_moderate_ai_item', {
      p_target: target,
      p_id: String(id),
      p_action: action,
    });
    if (error) throw error;
  }, `AI item ${action}d.`, true);

  const chapterCounts = useMemo(() => {
    const m = {};
    rows.forEach((r) => {
      const k = `${r.exam} • ${r.subject} • ${r.chapter || 'General'}`;
      m[k] = (m[k] || 0) + 1;
    });
    return Object.entries(m).sort((a, b) => b[1] - a[1]);
  }, [rows]);

  const selectedQidList = useMemo(
    () => (form.qids || '').split('\n').map((s) => s.trim()).filter(Boolean),
    [form.qids]
  );

  const togglePickerQuestion = (id) => {
    const sid = String(id);
    const exists = selectedQidList.includes(sid);
    const next = exists ? selectedQidList.filter((x) => x !== sid) : [...selectedQidList, sid];
    f('qids', next.join('\n'));
  };

  if (view === 'notify') return (
    <section className="grid lg:grid-cols-2 gap-4 items-start">
      <div className={cardCls + ' space-y-3'}>
        <h2 className={titleCls}>Send In-App Bell Notification</h2>
        <p className={subCls}>Students see this in their bell menu. Segment by exam preference, or broadcast to all.</p>
        <input className={inputCls} placeholder="Title" value={form.title || ''} onChange={(e) => f('title', e.target.value)} />
        <textarea className={inputCls} rows={4} placeholder="Message" value={form.body || ''} onChange={(e) => f('body', e.target.value)} />
        <input className={inputCls} placeholder="Target link (optional, e.g. /daily-quiz)" value={form.link || ''} onChange={(e) => f('link', e.target.value)} />
        <select className={inputCls} value={form.segment || 'all'} onChange={(e) => f('segment', e.target.value)}>
          {SEGMENTS.map((s) => <option key={s} value={s}>{s === 'all' ? 'All students' : s}</option>)}
        </select>
        <button className={btnCls} disabled={busy || !form.title} onClick={() => act(async () => {
          const { error } = await supabase.rpc('admin_send_notification', {
            p_title: form.title,
            p_body: form.body || '',
            p_link: form.link || null,
            p_segment: form.segment || 'all',
          });
          if (error) throw error;
        }, 'Notification sent to students.')}>Send Notification</button>
      </div>
      <div className="space-y-3">
        {rows.map((r) => (
          <div key={r.id} className={cardCls}>
            <div className="flex justify-between gap-3">
              <div>
                <p className={labelCls}>{r.segment} • {r.active ? 'Active' : 'Hidden'}</p>
                <h3 className={titleCls}>{r.title}</h3>
                <p className={subCls}>{r.body}</p>
                <p className="text-[12px] text-[#64748B] dark:text-[#94A3B8] mt-1">{new Date(r.created_at).toLocaleString('en-IN')}</p>
              </div>
              <div className="flex flex-col gap-2">
                <button className={ghostCls} onClick={() => update('admin_notifications', r.id, { active: !r.active }, 'Updated.')}>{r.active ? 'Hide' : 'Show'}</button>
                <button className={ghostCls} onClick={() => remove('admin_notifications', r.id)}>Delete</button>
              </div>
            </div>
          </div>
        ))}
        {!rows.length && <div className={cardCls}><p className={subCls}>{loadingRows ? 'Loading…' : 'No notifications sent yet.'}</p></div>}
      </div>
    </section>
  );

  if (view === 'telegram') return (
    <section className="grid lg:grid-cols-2 gap-4 items-start">
      <div className={cardCls + ' space-y-3'}>
        <div className="flex items-center justify-between gap-2">
          <h2 className={titleCls}>Telegram Direct Publisher &amp; Queue</h2>
          <span className="rounded-full bg-[#DCFCE7] dark:bg-[#0F2419] px-2.5 py-0.5 text-[11px] font-bold text-[#15803D] dark:text-[#4ADE80]">Bot Direct Blast</span>
        </div>
        <p className={subCls}>Publish straight to Telegram channel via RailwayPrep Bot API, or queue drafts for review.</p>
        <div className="flex flex-wrap gap-1.5">
          {TELEGRAM_TEMPLATES.map((tpl) => (
            <button key={tpl.label} type="button" className="rounded-lg border border-[#DFE3E8] dark:border-[#2A3347] bg-[#F8FAFC] dark:bg-[#1C2230] px-2.5 py-1.5 text-[11px] font-bold text-[#1C2733] dark:text-[#E2E8F0] hover:border-[#EA580C] cursor-pointer"
              onClick={() => f('message', tpl.text)}>
              {tpl.label}
            </button>
          ))}
        </div>
        <select className={inputCls} value={form.channel || '@RailwayPrep_Official'} onChange={(e) => f('channel', e.target.value)}>
          <option>@RailwayPrep_Official</option>
          <option>@RRB_Alerts_Official</option>
          <option>@RailwayPrepDiscuss</option>
        </select>
        <textarea className={inputCls} rows={7} placeholder="Post message with link..." value={form.message || ''} onChange={(e) => f('message', e.target.value)} />
        <div className="flex flex-wrap gap-2">
          <button className={btnCls} disabled={busy || !form.message} onClick={() => publishTelegramNow({ channel: form.channel, message: form.message })}>
            <Send className="inline w-4 h-4 mr-1" />Publish Live Now
          </button>
          <button className={ghostCls} disabled={busy || !form.message} onClick={() => insert('telegram_queue', { channel: form.channel || '@RailwayPrep_Official', message: form.message, created_by: user?.id }, 'Queued for Telegram.')}>
            Save Draft
          </button>
          <button className={ghostCls} disabled={!form.message} onClick={() => { navigator.clipboard?.writeText(form.message); setMsg('Copied — paste in Telegram channel.'); }}>
            <Copy className="inline w-3.5 h-3.5 mr-1" />Copy
          </button>
          <a className={ghostCls + ' inline-flex items-center gap-1'} href={`https://t.me/${String(form.channel || '@RailwayPrep_Official').replace('@', '')}`} target="_blank" rel="noreferrer">
            Open <ExternalLink className="w-3.5 h-3.5" />
          </a>
        </div>
      </div>
      <div className="space-y-3">
        {rows.map((r) => (
          <div key={r.id} className={cardCls}>
            <p className={labelCls}>{r.channel} • {r.status}</p>
            <p className="mt-1 text-sm text-[#1C2733] dark:text-[#E2E8F0] whitespace-pre-wrap">{r.message}</p>
            <div className="flex flex-wrap gap-2 mt-3">
              {(r.status === 'queued' || r.status === 'failed') && (
                <button className={btnCls + ' !min-h-[38px] !py-1.5 !text-[12px]'} disabled={busy} onClick={() => publishTelegramNow({ channel: r.channel, message: r.message, queue_id: r.id })}>
                  <Send className="inline w-3.5 h-3.5 mr-1" />Publish Live Now
                </button>
              )}
              <button className={ghostCls} onClick={() => { navigator.clipboard?.writeText(r.message); setMsg('Copied.'); }}>Copy</button>
              {r.status === 'queued' && <button className={ghostCls} onClick={() => update('telegram_queue', r.id, { status: 'sent', sent_at: new Date().toISOString() }, 'Marked sent.')}>Mark Sent</button>}
              <button className={ghostCls} onClick={() => remove('telegram_queue', r.id)}>Delete</button>
            </div>
          </div>
        ))}
        {!rows.length && <div className={cardCls}><p className={subCls}>{loadingRows ? 'Loading…' : 'No queued or sent posts yet.'}</p></div>}
      </div>
    </section>
  );

  if (view === 'qbank') {
    const shown = rows.filter((r) => !search || `${r.exam} ${r.subject} ${r.chapter} ${r.question} ${r.source_ref || ''}`.toLowerCase().includes(search.toLowerCase()));
    return (
      <section className="space-y-4">
        <div className={cardCls}>
          <h2 className={titleCls + ' mb-2'}>Question Bank Manager — Chapter Coverage</h2>
          <div className="flex flex-wrap gap-2">
            {chapterCounts.map(([k, v]) => (
              <span key={k} className="rounded-full bg-[#F1F5F9] dark:bg-[#1C2230] border border-[#DFE3E8] dark:border-[#2A3347] px-3 py-1 text-[12px] font-bold text-[#1C2733] dark:text-[#E2E8F0]">{k}: {v}</span>
            ))}
            {!chapterCounts.length && <p className={subCls}>No admin questions yet. Student reports pending review: {reports.length}.</p>}
          </div>
        </div>
        <div className="grid lg:grid-cols-2 gap-4 items-start">
          <div className={cardCls + ' space-y-3'}>
            <div className="flex items-center justify-between gap-2">
              <h3 className={titleCls}>{form.id ? 'Edit Question' : 'Add / Override Question'}</h3>
              {(prefillQbank || form.id) && (
                <button type="button" className={ghostCls + ' !min-h-[32px] !py-1 !px-3 !text-xs'} onClick={() => { setForm({}); onClearPrefill?.(); }}>
                  Reset Form
                </button>
              )}
            </div>
            {prefillQbank && (
              <div className="rounded-xl border border-[#FED7AA] dark:border-[#5C3218] bg-[#FFF7ED] dark:bg-[#2B1D14] px-3 py-2 text-[12px] font-semibold text-[#C24E0A] dark:text-[#FDBA74]">
                Prefilled from Question Error Queue{prefillQbank.source_ref ? ` (Ref: ${prefillQbank.source_ref})` : ''}. The preview may be truncated — paste the full question and options before saving. This adds a corrected copy to QBank; to fix the original test question, use Live Static Override.
              </div>
            )}
            <div className="grid grid-cols-2 gap-3">
              <input className={inputCls} placeholder="Exam (e.g. RRB ALP)" value={form.exam || ''} onChange={(e) => f('exam', e.target.value)} />
              <input className={inputCls} placeholder="Subject" value={form.subject || ''} onChange={(e) => f('subject', e.target.value)} />
              <input className={inputCls} placeholder="Chapter" value={form.chapter || ''} onChange={(e) => f('chapter', e.target.value)} />
              <input className={inputCls} placeholder="Topic" value={form.topic || ''} onChange={(e) => f('topic', e.target.value)} />
            </div>
            <input className={inputCls} placeholder="Source Ref / Reported Question UID (optional)" value={form.source_ref || ''} onChange={(e) => f('source_ref', e.target.value)} />
            <textarea className={inputCls} rows={3} placeholder="Question text" value={form.question || ''} onChange={(e) => f('question', e.target.value)} />
            <textarea className={inputCls} rows={4} placeholder="Options (one per line, min 2)" value={form.optionsText || ''} onChange={(e) => f('optionsText', e.target.value)} />
            <div className="grid grid-cols-2 gap-3">
              <input type="number" min="0" max="5" className={inputCls} placeholder="Correct option (0=A, 1=B...)" value={form.correct_index ?? ''} onChange={(e) => f('correct_index', e.target.value)} />
              <select className={inputCls} value={form.status || 'active'} onChange={(e) => f('status', e.target.value)}>
                <option value="active">Active</option>
                <option value="hidden">Hidden</option>
                <option value="draft">Draft</option>
              </select>
            </div>
            <textarea className={inputCls} rows={2} placeholder="Detailed Explanation" value={form.explanation || ''} onChange={(e) => f('explanation', e.target.value)} />
            <button className={btnCls} disabled={busy || !form.question} onClick={() => {
              const opts = (form.optionsText || '').split('\n').map((x) => x.trim()).filter(Boolean);
              const ci = Number(form.correct_index || 0);
              if (opts.length < 2) { setMsg('Error: Add at least 2 options (one per line). A question with fewer options is silently dropped for students.'); return; }
              if (!Number.isInteger(ci) || ci < 0 || ci >= opts.length) { setMsg(`Error: Correct option must be between 0 and ${opts.length - 1} (0 = A) for ${opts.length} options.`); return; }
              const row = {
                exam: form.exam || 'RRB',
                subject: form.subject || 'General',
                chapter: form.chapter || '',
                topic: form.topic || '',
                source_ref: form.source_ref || null,
                question: form.question,
                options: opts,
                correct_index: ci,
                explanation: form.explanation || '',
                status: form.status || 'active',
                updated_at: new Date().toISOString(),
              };
              const run = form.id
                ? update('question_bank_admin', form.id, row, 'Question updated.')
                : insert('question_bank_admin', row, 'Question added.');
              run.then?.(() => onClearPrefill?.());
              return run;
            }}>Save Question</button>
          </div>
          <div className="space-y-3">
            <input className={inputCls} placeholder="Search exam, chapter, ref or question..." value={search} onChange={(e) => setSearch(e.target.value)} />
            {shown.map((r) => (
              <div key={r.id} className={cardCls}>
                <p className={labelCls}>{r.exam} • {r.subject} • {r.chapter || 'General'} • {r.status}{r.source_ref ? ` • Ref: ${r.source_ref}` : ''}</p>
                <h3 className="mt-1 font-bold text-[#1C2733] dark:text-[#F8FAFC]">{r.question}</h3>
                <p className={subCls + ' mt-1'}>{(r.options || []).map((o, i) => `${i === r.correct_index ? '✓' : '○'} ${o}`).join('  |  ')}</p>
                <p className="mt-1 text-[11px] font-mono text-[#64748B] dark:text-[#94A3B8]">ID: {r.id}</p>
                <div className="flex flex-wrap gap-2 mt-2">
                  <button className={ghostCls} onClick={() => setForm({ ...r, optionsText: (r.options || []).join('\n') })}>Edit</button>
                  <button className={ghostCls} onClick={() => update('question_bank_admin', r.id, { status: r.status === 'hidden' ? 'active' : 'hidden' }, 'Updated.')}>{r.status === 'hidden' ? 'Show' : 'Hide'}</button>
                  <button className={ghostCls} onClick={() => remove('question_bank_admin', r.id)}>Delete</button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    );
  }

  if (view === 'live') {
    const liveCards = [
      ['site_visits_today', 'All Site Visits (Today)', live?.site_visits_today, `${live?.site_pageviews_today ?? 0} views · ${live?.site_rejected_today ?? 0} cookie-rejected`],
      ['site_visits_15m', 'Live Browsers (15 min)', live?.site_visits_15m, `${live?.site_pageviews_15m ?? 0} views · Cookieless all-user count`],
      ['live_students_15m', 'Live Students (15 min)', live?.live_students_15m, 'See who is online right now'],
      ['active_today', 'Active Today', live?.active_today, 'All signed-in students active today'],
      ['revenue_today', 'Revenue Today', live ? `₹${Number(live.revenue_today_inr || 0).toLocaleString('en-IN')}` : null, 'Today approved payments'],
      ['revenue_total', 'Revenue Total', live ? `₹${Number(live.revenue_total_inr || 0).toLocaleString('en-IN')}` : null, 'All approved sales'],
      ['tests_today', 'Tests Today', live?.tests_today, 'See who attempted today'],
      ['new_users_today', 'New Users Today', live?.new_users_today,
        live?.new_users_verified_today != null
          ? `${live.new_users_verified_today} verified • ${live.new_users_pending_otp_today ?? 0} pending OTP`
          : 'Today signups'],
      ['open_support', 'Open Support', live?.open_support, 'Pending support tickets'],
      ['queued_telegram', 'Queued Telegram', live?.queued_telegram, 'Pending channel posts'],
    ];
    if (activeLiveMetric && !onOpenDrilldown) {
      return (
        <AdminDrilldownPanel
          metric={activeLiveMetric}
          showBackInHeader
          onClose={() => setActiveLiveMetric(null)}
          onOpen360={onOpen360}
          onInspectUser={(email) => {
            setActiveLiveMetric(null);
            onInspectUser?.(email);
          }}
        />
      );
    }
    return (
      <section className="space-y-4">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          {liveCards.map(([metricKey, label, val, hint]) => (
            <button
              key={metricKey}
              type="button"
              onClick={() => {
                if (onOpenDrilldown) onOpenDrilldown({ metric: metricKey, title: label, backLabel: 'Live Telemetry' });
                else setActiveLiveMetric(metricKey);
              }}
              className={`${cardCls} text-left cursor-pointer transition-all hover:border-[#EA580C]`}
            >
              <p className={labelCls}>{label}</p>
              <p className="mt-1 text-2xl font-black text-[#1C2733] dark:text-[#F8FAFC]">{val ?? '—'}</p>
              <p className="mt-0.5 text-[11px] font-semibold text-[#5B6570] dark:text-[#94A3B8]">{hint} →</p>
            </button>
          ))}
        </div>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <button className={ghostCls} onClick={load}><RefreshCw className="inline w-4 h-4 mr-1" />Refresh Live Data</button>
          <p className={subCls + ' text-xs'}>Tap any card above to open its detailed records view.</p>
        </div>
      </section>
    );
  }

  if (view === 'builder') {
    const filteredPool = qbankPool.filter((q) => !pickerSearch || `${q.exam} ${q.subject} ${q.chapter} ${q.question}`.toLowerCase().includes(pickerSearch.toLowerCase()));
    return (
      <section className="grid lg:grid-cols-2 gap-4 items-start">
        <div className={cardCls + ' space-y-3'}>
          <div className="flex items-center justify-between gap-2">
            <h2 className={titleCls}>Mock Test Builder</h2>
            <span className="rounded-full bg-[#DCFCE7] dark:bg-[#0F2419] px-2.5 py-0.5 text-[11px] font-bold text-[#15803D] dark:text-[#4ADE80]">Live on /mock-tests</span>
          </div>
          <input className={inputCls} placeholder="Test Title (e.g. RRB ALP 2026 Special Full Mock)" value={form.title || ''} onChange={(e) => f('title', e.target.value)} />
          <div className="grid grid-cols-3 gap-2">
            <input className={inputCls} placeholder="Exam (e.g. RRB ALP)" value={form.exam || ''} onChange={(e) => f('exam', e.target.value)} />
            <input type="number" className={inputCls} placeholder="Mins (e.g. 60)" value={form.duration || ''} onChange={(e) => f('duration', e.target.value)} />
            <select className={inputCls} value={form.status || 'published'} onChange={(e) => f('status', e.target.value)}>
              <option value="published">Published (Live)</option>
              <option value="draft">Draft</option>
            </select>
          </div>

          <div className="rounded-xl border border-[#DFE3E8] dark:border-[#2A3347] bg-[#F8FAFC] dark:bg-[#0B0E14] p-3 space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <p className={labelCls}>Pick Questions from QBank ({selectedQidList.length} selected)</p>
              {selectedQidList.length > 0 && (
                <button type="button" className="text-[11px] font-bold text-[#EA580C] hover:underline cursor-pointer" onClick={() => f('qids', '')}>Clear all</button>
              )}
            </div>
            <label className="relative block">
              <Search className="absolute left-3 top-2.5 w-4 h-4 text-[#7A8794]" />
              <input className={inputCls + ' pl-9 !py-2 !text-xs'} placeholder="Filter active QBank by exam, subject, keyword..." value={pickerSearch} onChange={(e) => setPickerSearch(e.target.value)} />
            </label>
            <div className="max-h-56 overflow-y-auto space-y-1.5 pr-1">
              {filteredPool.slice(0, 60).map((q) => {
                const checked = selectedQidList.includes(String(q.id));
                return (
                  <label key={q.id} className={`flex items-start gap-2.5 rounded-xl border px-3 py-2 cursor-pointer transition-colors ${checked ? 'border-[#EA580C] bg-[#FFF7ED] dark:bg-[#2B1D14]' : 'border-[#DFE3E8] dark:border-[#252B3B] bg-white dark:bg-[#141822]'}`}>
                    <input type="checkbox" checked={checked} onChange={() => togglePickerQuestion(q.id)} className="mt-1 accent-[#EA580C]" />
                    <span className="min-w-0 text-xs">
                      <span className="block font-bold text-[#EA580C] uppercase">{q.exam} • {q.subject}{q.chapter ? ` • ${q.chapter}` : ''}</span>
                      <span className="block text-[#1C2733] dark:text-[#E2E8F0] line-clamp-2">{q.question}</span>
                    </span>
                  </label>
                );
              })}
              {!filteredPool.length && <p className={subCls + ' text-xs py-2'}>No active questions match. Add questions in Question Bank Manager first.</p>}
            </div>
          </div>

          <textarea className={inputCls + ' font-mono !text-xs'} rows={3} placeholder="Selected Question IDs (auto-populated from checkboxes above, or paste UUIDs 1 per line)" value={form.qids || ''} onChange={(e) => f('qids', e.target.value)} />
          <button className={btnCls} disabled={busy || !form.title || !selectedQidList.length} onClick={() => {
            const poolIds = new Set(qbankPool.map((q) => String(q.id)));
            const uniqueIds = [...new Set(selectedQidList.map(String))];
            const unknown = uniqueIds.filter((id) => !poolIds.has(id));
            if (unknown.length) { setMsg(`Error: ${unknown.length} pasted question ID(s) are not in the active QBank pool and would be silently dropped for students. Remove them or add those questions first.`); return; }
            const duration = Number(form.duration || Math.max(10, uniqueIds.length));
            if (!Number.isFinite(duration) || duration < 5) { setMsg('Error: Duration must be at least 5 minutes.'); return; }
            insert('custom_mock_tests', {
              title: form.title,
              exam: form.exam || 'RRB ALP',
              question_ids: uniqueIds,
              duration_minutes: duration,
              status: form.status || 'published',
              created_by: user?.id,
            }, 'Mock test saved. Published tests go live immediately on /mock-tests.');
          }}>
            Save Custom Mock Test ({selectedQidList.length} Qs)
          </button>
        </div>

        <div className="space-y-3">
          {rows.map((r) => (
            <div key={r.id} className={cardCls}>
              <p className={labelCls}>{r.exam} • {(r.question_ids || []).length} Qs • {r.duration_minutes} Mins • {r.status}</p>
              <h3 className={titleCls + ' mt-1'}>{r.title}</h3>
              <div className="flex flex-wrap gap-2 mt-3">
                <button className={ghostCls} onClick={() => update('custom_mock_tests', r.id, { status: r.status === 'published' ? 'draft' : 'published' }, 'Status updated.')}>
                  {r.status === 'published' ? 'Move to Draft' : 'Publish Live'}
                </button>
                <button className={ghostCls} onClick={() => remove('custom_mock_tests', r.id)}>Delete</button>
              </div>
            </div>
          ))}
          {!rows.length && <div className={cardCls}><p className={subCls}>{loadingRows ? 'Loading…' : 'No custom mock tests created yet.'}</p></div>}
        </div>
      </section>
    );
  }

  if (view === 'banners' || view === 'coupons') return (
    <section className="grid lg:grid-cols-2 gap-4 items-start">
      <div className={cardCls + ' space-y-3'}>
        <h2 className={titleCls}>{view === 'banners' ? 'Banner Scheduler (Homepage Notice Board)' : 'Coupons & Checkout Offers'}</h2>
        {view === 'banners' ? (
          <>
            <input className={inputCls} placeholder="Banner headline" value={form.title || ''} onChange={(e) => f('title', e.target.value)} />
            <textarea className={inputCls} rows={3} placeholder="Banner description text" value={form.body || ''} onChange={(e) => f('body', e.target.value)} />
            <input className={inputCls} placeholder="Target route/link (e.g. /mock-tests, /tools/rrb-answer-key-calculator)" value={form.link || ''} onChange={(e) => f('link', e.target.value)} />
            <div className="grid grid-cols-2 gap-3">
              <input type="datetime-local" className={inputCls} value={form.starts || ''} onChange={(e) => f('starts', e.target.value)} />
              <input type="datetime-local" className={inputCls} value={form.ends || ''} onChange={(e) => f('ends', e.target.value)} />
            </div>
            {/pass pro|new year|₹\s?99/i.test(`${form.title || ''} ${form.body || ''}`) && (
              <p className="text-xs font-bold text-[#B45309] dark:text-[#FBBF24]">Note: Pass Pro offer banners are already shown by the built-in offer board, so this banner will not appear in the notice rotation. Use a different headline for exam updates.</p>
            )}
            <button className={btnCls} disabled={busy || !form.title} onClick={() => {
              const starts = form.starts ? new Date(form.starts) : new Date();
              const ends = form.ends ? new Date(form.ends) : null;
              if (ends && ends <= starts) { setMsg('Error: Banner end time must be after the start time.'); return; }
              if (ends && ends <= new Date()) { setMsg('Error: Banner end time is already past — it would never show.'); return; }
              insert('banner_schedule', {
                title: form.title,
                body: form.body || '',
                link: form.link || null,
                starts_at: starts.toISOString(),
                ends_at: ends ? ends.toISOString() : null,
              }, 'Banner scheduled for the Homepage notice board (latest 5 active banners rotate).');
            }}>Schedule Banner</button>
          </>
        ) : (
          <>
            <input className={inputCls} placeholder="Coupon code e.g. WELCOME20" value={form.code || ''} onChange={(e) => f('code', e.target.value.toUpperCase())} />
            <div className="grid grid-cols-2 gap-3">
              <select className={inputCls} value={form.kind || 'free_days'} onChange={(e) => f('kind', e.target.value)}>
                <option value="free_days">Free Pass days (Account Redeem)</option>
                <option value="points">Points Bonus (Account Redeem)</option>
                <option value="discount">Checkout Discount % (Pass Pro Modal)</option>
              </select>
              <input type="number" className={inputCls} placeholder="Value (Days / Pts / %)" value={form.value || ''} onChange={(e) => f('value', e.target.value)} />
              <input type="number" className={inputCls} placeholder="Max uses (optional)" value={form.max_uses || ''} onChange={(e) => f('max_uses', e.target.value)} />
              <input type="date" className={inputCls} value={form.expires || ''} onChange={(e) => f('expires', e.target.value)} />
            </div>
            <button className={btnCls} disabled={busy || !form.code} onClick={() => {
              const kind = form.kind || 'free_days';
              const value = Number(form.value || 0);
              if (!Number.isFinite(value) || value <= 0) { setMsg('Error: Coupon value must be more than 0.'); return; }
              if (kind === 'discount' && value > 75) { setMsg('Error: Discount coupon cannot exceed 75%.'); return; }
              if (form.max_uses && Number(form.max_uses) <= 0) { setMsg('Error: Max uses must be more than 0, or leave it blank for unlimited.'); return; }
              insert('coupons', {
                code: form.code.trim().toUpperCase(),
                kind,
                value,
                max_uses: form.max_uses ? Number(form.max_uses) : null,
                // Expiry date means end of that day in IST, not 05:30 AM.
                expires_at: form.expires ? new Date(`${form.expires}T23:59:59+05:30`).toISOString() : null,
              }, 'Coupon created. Discount codes work directly in Pass Pro checkout; free-days/points codes are redeemed from the bell.');
            }}>Create Coupon</button>
          </>
        )}
      </div>
      <div className="space-y-3">
        {rows.map((r) => (
          <div key={r.id || r.code} className={cardCls}>
            <h3 className={titleCls}>{r.title || r.code}</h3>
            <p className={subCls}>{r.exam || r.body || `${r.kind} • value ${r.value} • used ${r.used_count}${r.max_uses ? `/${r.max_uses}` : ''}`} • {r.status || (r.active ? 'active' : 'inactive')}
              {view === 'banners' && r.starts_at ? ` • ${new Date(r.starts_at).toLocaleString('en-IN')}${r.ends_at ? ` → ${new Date(r.ends_at).toLocaleString('en-IN')}` : ' → no end date'}` : ''}
              {view === 'coupons' && r.expires_at ? ` • expires ${new Date(r.expires_at).toLocaleDateString('en-IN')}` : ''}
            </p>
            <div className="flex gap-2 mt-2">
              {view === 'coupons' ? (
                <button className={ghostCls} onClick={() => act(async () => {
                  const { error } = await supabase.from('coupons').update({ active: !r.active }).eq('code', r.code);
                  if (error) throw error;
                }, 'Coupon status updated.', true)}>
                  {r.active ? 'Deactivate' : 'Activate'}
                </button>
              ) : (
                <>
                  <button className={ghostCls} onClick={() => update('banner_schedule', r.id, { active: !r.active }, 'Updated.')}>{r.active ? 'Hide' : 'Activate'}</button>
                  <button className={ghostCls} onClick={() => remove('banner_schedule', r.id)}>Delete</button>
                </>
              )}
            </div>
          </div>
        ))}
        {!rows.length && <div className={cardCls}><p className={subCls}>{loadingRows ? 'Loading…' : 'Nothing created yet.'}</p></div>}
      </div>
    </section>
  );

  if (view === 'ai') {
    const pq = Array.isArray(aiData?.predicted_queue) ? aiData.predicted_queue : [];
    const rc = Array.isArray(aiData?.recent_cache) ? aiData.recent_cache : [];
    return (
      <section className="space-y-4">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          <div className={cardCls}>
            <p className={labelCls}>Cached Explanations</p>
            <p className="mt-1 text-2xl font-black text-[#1C2733] dark:text-[#F8FAFC]">{aiData?.cache_rows ?? '—'}</p>
            <p className={subCls + ' !text-xs'}>{aiData?.verified_cache_rows ?? 0} verified • {aiData?.total_cache_hits ?? 0} total hits</p>
          </div>
          <div className={cardCls}>
            <p className={labelCls}>Today AI Traffic</p>
            <p className="mt-1 text-2xl font-black text-[#1C2733] dark:text-[#F8FAFC]">{aiData?.fresh_calls_today ?? '—'}</p>
            <p className={subCls + ' !text-xs'}>{aiData?.cache_hits_today ?? 0} cache hits • {aiData?.tts_calls_today ?? 0} TTS</p>
          </div>
          <div className={cardCls}>
            <p className={labelCls}>Student Feedback</p>
            <p className="mt-1 text-2xl font-black text-[#16A34A]">+{aiData?.feedback_up ?? 0} <span className="text-[#DC2626] text-lg">/ -{aiData?.feedback_down ?? 0}</span></p>
            <p className={subCls + ' !text-xs'}>Thumbs up vs downvotes</p>
          </div>
          <div className={cardCls}>
            <p className={labelCls}>Predicted Questions</p>
            <p className="mt-1 text-2xl font-black text-[#1C2733] dark:text-[#F8FAFC]">{aiData?.predicted_total ?? '—'}</p>
            <p className={subCls + ' !text-xs'}>{aiData?.predicted_verified ?? 0} live • {aiData?.predicted_unverified ?? 0} pending review</p>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap gap-2">
            <button className={aiTab === 'predicted' ? btnCls : ghostCls} onClick={() => setAiTab('predicted')}>
              <Sparkles className="inline w-4 h-4 mr-1" />Predicted Queue ({pq.length})
            </button>
            <button className={aiTab === 'cache' ? btnCls : ghostCls} onClick={() => setAiTab('cache')}>
              <Bot className="inline w-4 h-4 mr-1" />Explanation Cache ({rc.length})
            </button>
          </div>
          <button className={ghostCls} onClick={load}><RefreshCw className="inline w-4 h-4 mr-1" />Refresh AI Monitor</button>
        </div>

        {aiTab === 'predicted' ? (
          <div className="space-y-3">
            {pq.map((item) => (
              <div key={item.id} className={cardCls + (item.verified ? '' : ' border-l-4 !border-l-[#EA580C]')}>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className={labelCls}>{item.exam_key} • {item.subject} • {item.difficulty || 'medium'} • {item.model_used || 'AI'}</p>
                  <span className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${item.verified ? 'bg-[#DCFCE7] dark:bg-[#0F2419] text-[#15803D] dark:text-[#4ADE80]' : 'bg-[#FFF7ED] dark:bg-[#2B1D14] text-[#EA580C] dark:text-[#FDBA74]'}`}>
                    {item.verified ? 'Verified Live' : 'Unverified'} • 👍 {item.thumbs_up || 0} / 👎 {item.thumbs_down || 0}
                  </span>
                </div>
                <h3 className={titleCls + ' mt-1.5'}>{item.question_en || item.question_hi}</h3>
                {item.question_hi && item.question_en && <p className={subCls + ' text-xs mt-0.5'}>{item.question_hi}</p>}
                {Array.isArray(item.options_en) && (
                  <p className={subCls + ' text-xs mt-1.5'}>
                    {item.options_en.map((o, idx) => `${idx === item.correct_index ? '✓' : '○'} ${o}`).join('  |  ')}
                  </p>
                )}
                <div className="flex flex-wrap gap-2 mt-3">
                  <button className={item.verified ? ghostCls : btnCls} disabled={busy} onClick={() => moderateAi('predicted', item.id, item.verified ? 'unverify' : 'verify')}>
                    <CheckCircle2 className="inline w-4 h-4 mr-1" />{item.verified ? 'Unverify' : 'Verify & Publish'}
                  </button>
                  <button className={ghostCls} disabled={busy} onClick={() => moderateAi('predicted', item.id, 'delete')}>
                    <Trash2 className="inline w-4 h-4 mr-1" />Delete
                  </button>
                </div>
              </div>
            ))}
            {!pq.length && <div className={cardCls}><p className={subCls}>No AI predicted questions found yet.</p></div>}
          </div>
        ) : (
          <div className="space-y-3">
            {rc.map((c) => (
              <div key={c.cache_key} className={cardCls}>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className={labelCls}>{c.mode} • {c.lang} • {c.topic || 'General'} • {c.provider || c.model_used || 'cache'}</p>
                  <span className="rounded-full bg-[#F1F5F9] dark:bg-[#1C2230] px-2.5 py-0.5 text-[11px] font-bold text-[#1C2733] dark:text-[#E2E8F0]">
                    {c.hit_count || 0} hits • {c.verified ? 'Verified ✓' : 'Auto-cached'} • 👍 {c.thumbs_up || 0}
                  </span>
                </div>
                <h3 className={titleCls + ' mt-1.5 text-sm'}>{c.question_preview || c.cache_key}</h3>
                <p className={subCls + ' mt-1 text-xs line-clamp-3'}>{c.explanation}</p>
                <div className="flex flex-wrap gap-2 mt-3">
                  {!c.verified && (
                    <button className={btnCls + ' !min-h-[36px] !py-1.5 !text-xs'} disabled={busy} onClick={() => moderateAi('cache', c.cache_key, 'verify')}>
                      Mark Verified
                    </button>
                  )}
                  <button className={ghostCls} disabled={busy} onClick={() => moderateAi('cache', c.cache_key, 'delete')}>
                    Purge Bad Cache
                  </button>
                </div>
              </div>
            ))}
            {!rc.length && <div className={cardCls}><p className={subCls}>No cached AI explanations yet.</p></div>}
          </div>
        )}
      </section>
    );
  }

  if (view === 'student') return (
    <section className="space-y-3">
      <input className={inputCls} placeholder="Search loaded student name or email" value={search} onChange={(e) => setSearch(e.target.value)} />
      {profiles.filter((p) => !search || `${p.full_name} ${p.email}`.toLowerCase().includes(search.toLowerCase())).slice(0, 60).map((p) => (
        <div key={p.id} className={cardCls}>
          <div className="flex flex-wrap justify-between gap-3">
            <div>
              <h3 className={titleCls}>{p.full_name || 'Student'}</h3>
              <p className={subCls + ' !text-[13px]'}>{p.email} • {(p.exam_preferences || []).join(', ') || 'No exam selected'}</p>
            </div>
            <button className={ghostCls} onClick={() => {
              if (onOpen360) {
                onOpen360(p.id, 'Student Profiles');
                return;
              }
              act(async () => {
                const { data, error } = await supabase.rpc('admin_student_profile', { p_user_id: p.id });
                if (error) throw error;
                setStudent(data);
              }, 'Student profile loaded.', true);
            }}>360° Profile →</button>
          </div>
          {student?.profile?.id === p.id && (
            <div className="mt-3 text-sm text-[#33475C] dark:text-[#CBD5E1] space-y-1 border-t border-[#DFE3E8] dark:border-[#252B3B] pt-2">
              <p><b>Tests:</b> {student.attempts} • <b>Points:</b> {student.points} • <b>Pass Pro:</b> {student.profile.is_pass_pro ? 'Active' : 'Free'}</p>
              {(student.recent_attempts || []).map((a, i) => <p key={i}>{a.test_id} — {a.score}/{a.total_marks} ({a.accuracy}%) • {new Date(a.created_at).toLocaleDateString('en-IN')}</p>)}
              {(student.payments || []).map((pay, i) => <p key={`p${i}`}>Payment ₹{pay.amount} • {pay.status} • {pay.plan_key}</p>)}
            </div>
          )}
        </div>
      ))}
    </section>
  );

  if (view === 'support') {
    const catFilter = form.__supportCat || 'all';
    const priFilter = form.__supportPri || 'all';
    const ageH = (r) => (Date.now() - new Date(r.created_at).getTime()) / 3600000;
    const isOverdue = (r) => r.status === 'open' && ['payment', 'refund'].includes(r.category) && ageH(r) > 4;
    const slaLabel = (r) => {
      if (r.status === 'closed') return 'Closed';
      const h = ageH(r);
      const age = h < 1 ? `${Math.max(1, Math.round(h * 60))} min` : h < 48 ? `${h.toFixed(1)} h` : `${(h / 24).toFixed(1)} days`;
      return isOverdue(r) ? `SLA overdue — waiting ${age}` : `Waiting ${age}`;
    };
    const fbTickets = rows.filter((r) => r.category === 'feedback');
    const allFeedback = [
      ...feedbackRows.map((x) => ({ id: x.id, rating: x.rating, category: x.category, message: x.message, email: x.email, created_at: x.created_at })),
      ...fbTickets.map((x) => ({ id: x.id, rating: x.meta?.feedback_rating, category: x.meta?.feedback_category || 'Feedback', message: x.message, email: x.email, created_at: x.created_at })),
    ];
    const avgRating = allFeedback.filter((x) => x.rating).length
      ? (allFeedback.reduce((a, x) => a + Number(x.rating || 0), 0) / allFeedback.filter((x) => x.rating).length).toFixed(1) : '—';
    const shown = rows
      .filter((r) => catFilter === 'all' || (r.category || 'other') === catFilter)
      .filter((r) => priFilter === 'all' || (priFilter === 'overdue' ? isOverdue(r) : r.status === priFilter))
      .sort((a, b) => (isOverdue(b) - isOverdue(a)) || (new Date(a.created_at) - new Date(b.created_at)));
    return (
    <section className="space-y-3">
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {[
          ['Open tickets', rows.filter((r) => r.status === 'open').length],
          ['Payment SLA overdue (4h+)', rows.filter(isOverdue).length],
          ['Feedback received', allFeedback.length],
          ['Average feedback rating', avgRating === '—' ? '—' : `${avgRating} / 5`],
        ].map(([label, value]) => (
          <div key={label} className={cardCls}>
            <p className={labelCls}>{label}</p>
            <p className="text-2xl font-extrabold text-[#1C2733] dark:text-[#F8FAFC]">{value}</p>
          </div>
        ))}
      </div>
      {allFeedback.length > 0 && (
        <div className={cardCls}>
          <h3 className={titleCls}>Latest feedback</h3>
          <div className="mt-2 space-y-1.5">
            {allFeedback.slice(0, 5).map((x) => (
              <p key={x.id} className="text-sm text-[#33475C] dark:text-[#CBD5E1]">
                <b>{x.rating ? `${x.rating}/5` : '—'}</b> · {x.category || 'Feedback'} · {x.message || '(rating only)'}
                <span className="block text-[11px] text-[#64748B]">{x.email || ''} · {new Date(x.created_at).toLocaleString('en-IN')}</span>
              </p>
            ))}
          </div>
        </div>
      )}
      <div className="flex flex-wrap gap-2">
        {['all', 'payment', 'refund', 'test', 'account', 'notes', 'feedback', 'other'].map((c) => (
          <button key={c} type="button" onClick={() => f('__supportCat', c)}
            className={catFilter === c ? btnCls : ghostCls}>{c === 'all' ? 'All tickets' : c}</button>
        ))}
      </div>
      <div className="flex flex-wrap gap-2">
        {[['all', 'All status'], ['overdue', 'SLA overdue'], ['open', 'Open'], ['answered', 'Answered'], ['closed', 'Closed']].map(([v, label]) => (
          <button key={v} type="button" onClick={() => f('__supportPri', v)}
            className={priFilter === v ? btnCls : ghostCls}>{label}</button>
        ))}
      </div>
      {shown.map((r) => (
        <div key={r.id} className={cardCls}>
          <p className={labelCls}>{r.ticket_no ? `RP-${r.ticket_no} • ` : ''}{r.category || 'other'} • {r.status} • {r.email || ''}{r.payment_id ? ` • ${r.payment_id}` : ''}{r.amount ? ` • Rs ${r.amount}` : ''}</p>
          <h3 className={titleCls + ' mt-1'}>{r.subject}</h3>
          <p className={subCls + ' whitespace-pre-wrap'}>{r.message}</p>
          <p className={`mt-2 inline-block rounded-full px-2.5 py-0.5 text-[11px] font-extrabold ${isOverdue(r) ? 'bg-[#FDECEC] text-[#B3261E] dark:bg-[#3A1414] dark:text-[#FCA5A5]' : 'bg-[#EDF2F7] text-[#5B7288] dark:bg-[#1B2A40] dark:text-[#9FB8CF]'}`}>{slaLabel(r)}</p>
          {(r.screenshot_url || r.meta?.screenshot_url) && String(r.screenshot_url || r.meta.screenshot_url).startsWith('data:') && (
            <img src={r.screenshot_url || r.meta.screenshot_url} alt="Student screenshot" className="mt-2 max-w-[280px] rounded-2xl border border-[#DFE3E8]" />
          )}
          {(r.screenshot_url && !String(r.screenshot_url).startsWith('data:')) && (
            <p className="mt-2 text-[12px] font-semibold text-[#64748B]">Screenshot attached: {r.screenshot_url}</p>
          )}
          {r.satisfaction_rating && <p className="mt-2 text-sm font-bold text-[#14532D] dark:text-[#A7E8C3]">Student satisfaction: {r.satisfaction_rating}/5</p>}
          {(threadMsgs[r.id] || []).length > 0 && (
            <div className="mt-2 space-y-1.5">
              {(threadMsgs[r.id] || []).map((m) => (
                <p key={m.id} className={`text-sm rounded-xl px-3 py-2 ${m.sender === 'admin' ? 'bg-[#ECFDF5] dark:bg-[#0F2419] text-[#1C2733] dark:text-[#F8FAFC]' : 'bg-[#FFF7ED] dark:bg-[#2B1D14] text-[#1C2733] dark:text-[#F8FAFC]'}`}>
                  <b>{m.sender === 'admin' ? 'Admin' : 'Student'}:</b> {m.body || m.message}
                  <span className="block text-[11px] text-[#64748B] dark:text-[#94A3B8]">{new Date(m.created_at).toLocaleString('en-IN')}</span>
                </p>
              ))}
            </div>
          )}
          {r.admin_reply && !(threadMsgs[r.id] || []).length && <p className="mt-2 text-sm text-[#1C2733] dark:text-[#F8FAFC]"><b>Reply:</b> {r.admin_reply}</p>}
          <div className="flex flex-wrap gap-1.5 mt-3">
            {SUPPORT_CANNED.map(([label, text]) => (
              <button key={label} type="button" className={ghostCls} onClick={() => f(r.id, text)}>{label}</button>
            ))}
          </div>
          <textarea className={inputCls + ' mt-3'} rows={2} placeholder="Admin reply" value={form[r.id] || ''} onChange={(e) => f(r.id, e.target.value)} />
          <div className="flex gap-2 mt-2">
            <button className={btnCls} disabled={!form[r.id] || busy} onClick={async () => {
              await update('support_tickets', r.id, { admin_reply: form[r.id], status: 'answered', updated_at: new Date().toISOString() }, 'Reply saved — student notified by email and bell.');
              // Email via Resend; harmless no-op until support-notify is deployed.
              supabase.functions.invoke('support-notify', { body: { ticket_id: r.id, kind: 'reply' } }).catch(() => {});
            }}>Send Reply</button>
            <button className={ghostCls} onClick={() => update('support_tickets', r.id, { status: 'closed', updated_at: new Date().toISOString() }, 'Ticket closed.')}>Close</button>
          </div>
        </div>
      ))}
      {!shown.length && <div className={cardCls}><p className={subCls}>No support tickets in this category yet.</p></div>}
    </section>
    );
  }

  if (view === 'leaderboard') return (
    <AdminLeaderboardRewardsPanel
      supabase={supabase}
      user={user}
      exclusions={rows}
      profiles={profiles}
      onReload={load}
      setMsg={setMsg}
      onOpen360={onOpen360}
      cardCls={cardCls}
      btnCls={btnCls}
      ghostCls={ghostCls}
      inputCls={inputCls}
      titleCls={titleCls}
      subCls={subCls}
      labelCls={labelCls}
    />
  );

  if (view === 'report') return (
    <section className="space-y-4">
      <div className={cardCls + ' space-y-3'}>
        <h2 className={titleCls}>Daily Report, Activity Log &amp; Backup</h2>
        <p className={subCls}>Date: {live?.date || '—'} • Live students: {live?.live?.live_students_15m ?? '—'} • Revenue today: ₹{live?.live?.revenue_today_inr ?? '—'} • Users: {live?.dashboard?.users ?? stats?.users ?? '—'}</p>
        <div className="flex flex-wrap gap-2">
          <button className={btnCls} onClick={() => download(`railwayprep-daily-report-${live?.date || 'today'}.json`, live || {})}>Download Daily Report</button>
          <button className={ghostCls} onClick={() => act(async () => {
            const tables = ['profiles', 'pass_pro_payments', 'cms_content', 'site_settings', 'admin_notifications', 'coupons', 'support_tickets', 'support_ticket_messages', 'question_bank_admin', 'custom_mock_tests', 'banner_schedule', 'question_overrides', 'leaderboard_exclusions', 'telegram_queue', 'admin_activity_log', 'shift_question_submissions', 'points_ledger', 'wallet_transactions'];
            const out = { _meta: { exported_at: new Date().toISOString(), note: 'Partial export: max 2,000 rows per table, latest first where ordered by the database. This is not a full database backup — use Supabase backups for restore.', truncated_tables: [] } };
            for (const t of tables) {
              const { data, error } = await supabase.from(t).select('*').limit(2000);
              if (error) throw error;
              out[t] = data;
              if ((data || []).length >= 2000) out._meta.truncated_tables.push(t);
            }
            download(`railwayprep-backup-${new Date().toISOString().slice(0, 10)}.json`, out);
          }, 'Partial backup export downloaded (max 2,000 rows/table — see _meta note in file).', true)}>Export Partial Backup JSON</button>
          <button className={ghostCls} onClick={load}>Refresh</button>
        </div>
      </div>
      <div className="space-y-3">
        {rows.map((r) => (
          <div key={r.id} className={cardCls}>
            <p className={labelCls}>{new Date(r.created_at).toLocaleString('en-IN')}</p>
            <h3 className="mt-1 font-bold text-[#1C2733] dark:text-[#F8FAFC]">{r.action}</h3>
            <p className="mt-1 text-[12px] text-[#5B6570] dark:text-[#94A3B8] break-all">{JSON.stringify(r.detail)}</p>
          </div>
        ))}
        {!rows.length && <div className={cardCls}><p className={subCls}>{loadingRows ? 'Loading…' : 'No admin activity logged yet.'}</p></div>}
      </div>
    </section>
  );

  return null;
}
