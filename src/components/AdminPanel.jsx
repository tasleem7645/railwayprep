import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  BarChart3, Bell, BookOpen, CalendarDays, CheckCircle2, ClipboardList, Crown,
  Flag, Gift, LayoutDashboard, Megaphone, Newspaper, Search, Settings, ShieldCheck,
  Sparkles, Users, Wallet, XCircle, Download, Printer, RefreshCw, Send,
} from 'lucide-react';
import { supabase, isUserAdmin } from '../lib/supabaseClient';
import { ServiceHub, ServiceBackBar } from './ServiceHub';
import AdminAddons from './AdminAddons';
import ShiftQuestionAdmin from './ShiftQuestionAdmin';
import { AdminRoleManagementPanel } from './ContributorPanels';
import { exportIncomeProofCsv, exportUsersCrmCsv, printIncomeProofStatementPdf, formatIstDateTime } from '../utils/incomeLedgerExport';

const inputCls = 'w-full rounded-xl border border-[#DFE3E8] bg-white px-3.5 py-3 text-sm text-[#102A43] outline-none focus:border-[#C24E0A]';
const btnCls = 'min-h-[44px] rounded-full bg-[#C24E0A] px-5 py-2.5 text-sm font-extrabold text-white cursor-pointer disabled:opacity-50';
const ghostCls = 'min-h-[40px] rounded-full bg-white border border-[#DFE3E8] px-4 py-2 text-[13px] font-extrabold text-[#102A43] cursor-pointer disabled:opacity-50';
const cardCls = 'rounded-2xl bg-white border border-[#DFE3E8] p-4 shadow-sm';

function Stat({ label, value, sub }) {
  return (
    <div className={cardCls}>
      <p className="text-[11px] font-black uppercase tracking-wider text-[#C24E0A]">{label}</p>
      <p className="mt-1 text-2xl font-black text-[#102A43]">{value ?? '—'}</p>
      {sub ? <p className="text-[12px] text-[#5B6570]">{sub}</p> : null}
    </div>
  );
}

function Bars({ data, empty }) {
  const entries = Object.entries(data || {}).sort((a, b) => b[1] - a[1]);
  if (!entries.length) return <p className="text-sm text-[#5B6570]">{empty}</p>;
  const max = Math.max(...entries.map(([, v]) => Number(v) || 0), 1);
  return (
    <div className="space-y-2">
      {entries.map(([k, v]) => (
        <div key={k}>
          <div className="flex justify-between text-[13px] font-bold text-[#102A43]"><span className="truncate">{k}</span><span>{v}</span></div>
          <div className="h-2 rounded-full bg-[#EEF2F6]"><div className="h-2 rounded-full bg-[#C24E0A]" style={{ width: `${Math.max(4, (Number(v) / max) * 100)}%` }} /></div>
        </div>
      ))}
    </div>
  );
}

export default function AdminPanel({ user: userProp = null, onNavigateTab = null }) {
  const [user, setUser] = useState(userProp);
  const [checked, setChecked] = useState(Boolean(userProp));
  const [view, setView] = useState(null);
  const [stats, setStats] = useState(null);
  const [pending, setPending] = useState(null);
  const [profiles, setProfiles] = useState([]);
  const [payments, setPayments] = useState([]);
  const [reports, setReports] = useState([]);
  const [cms, setCms] = useState([]);
  const [settings, setSettings] = useState({});
  const [search, setSearch] = useState('');
  const [msg, setMsg] = useState('');
  const [busy, setBusy] = useState('');
  const [cmsForm, setCmsForm] = useState({ id: null, kind: 'current_affairs', title: '', body: '', status: 'draft', publish_date: '' });
  const [announcement, setAnnouncement] = useState('');
  const [bannerTitle, setBannerTitle] = useState('');
  const [syncingSheets, setSyncingSheets] = useState(false);
  const [connectingBot, setConnectingBot] = useState(false);

  const admin = isUserAdmin(user);

  useEffect(() => {
    if (userProp) { setUser(userProp); setChecked(true); return; }
    supabase.auth.getUser().then(({ data }) => { setUser(data?.user || null); setChecked(true); }).catch(() => setChecked(true));
  }, [userProp]);

  const load = useCallback(async () => {
    if (!admin) return;
    const [s, pend, p, pay, r, c, set] = await Promise.all([
      supabase.rpc('admin_dashboard_stats'),
      supabase.rpc('admin_pending_summary'),
      supabase.from('profiles').select('*').order('created_at', { ascending: false }).limit(500),
      supabase.from('pass_pro_payments').select('*').order('created_at', { ascending: false }).limit(500),
      supabase.from('question_reports').select('*').order('created_at', { ascending: false }).limit(200),
      supabase.from('cms_content').select('*').order('updated_at', { ascending: false }).limit(200),
      supabase.from('site_settings').select('*'),
    ]);
    if (!s.error) setStats(s.data);
    if (!pend.error) setPending(pend.data);
    if (!p.error) setProfiles(p.data || []);
    if (!pay.error) setPayments(pay.data || []);
    if (!r.error) setReports(r.data || []);
    if (!c.error) setCms(c.data || []);
    if (!set.error) {
      const map = Object.fromEntries((set.data || []).map((x) => [x.key, x.value]));
      setSettings(map);
      setAnnouncement(map.announcement?.text || '');
      setBannerTitle(map.home_banner?.title || '');
    }
    const firstErr = [s, p, pay, r, c, set].find((x) => x.error);
    if (firstErr) setMsg(`Notice: ${firstErr.error.message}`);
  }, [admin]);

  useEffect(() => { load(); }, [load]);

  const act = async (key, fn, ok) => {
    setBusy(key); setMsg('');
    try { await fn(); setMsg(ok); await load(); }
    catch (e) { setMsg(`Error: ${e.message}`); }
    finally { setBusy(''); }
  };

  const filteredProfiles = useMemo(() => profiles.filter((p) =>
    !search || `${p.full_name || ''} ${p.email || ''} ${(p.exam_preferences || []).join(' ')}`.toLowerCase().includes(search.toLowerCase())
  ), [profiles, search]);

  if (!checked) return <div className="mx-auto max-w-5xl px-4 py-10 text-sm text-[#5B6570]">Loading admin panel…</div>;
  if (!admin) {
    return (
      <div className="mx-auto max-w-xl px-4 py-12">
        <div className={cardCls + ' text-center space-y-3'}>
          <ShieldCheck className="mx-auto w-10 h-10 text-[#C24E0A]" />
          <h1 className="text-xl font-black text-[#102A43]">Admin Panel</h1>
          <p className="text-sm text-[#5B6570]">This area is restricted to the RailwayPrep administrator. Please sign in with the admin account.</p>
          {onNavigateTab ? <button className={btnCls} onClick={() => onNavigateTab('home')}>Go to Home</button> : null}
        </div>
      </div>
    );
  }

  const open = (v) => { setView(v); window.scrollTo({ top: 0 }); };
  const contributions = reports.filter((r) => String(r.issue_type || '').startsWith('Contribution:'));
  const openReports = reports.filter((r) => !String(r.issue_type || '').startsWith('Contribution:'));
  const pc = pending?.counts || {};
  const kindView = { payment: 'payments', report: 'reports', contribution: 'contributions', shift_question: 'shiftquestions', support: 'support', telegram: 'telegram', banner_expiring: 'banners', coupon_expiring: 'coupons' };
  const kindLabel = { payment: 'UPI Payments', report: 'Question Reports', contribution: 'Contributions', shift_question: 'Shift Questions', support: 'Support Tickets', telegram: 'Telegram Queue', banner_expiring: 'Banners Expiring', coupon_expiring: 'Coupons Expiring' };
  const urgencyOf = (kind) => {
    const items = (pending?.items || []).filter((i) => i.kind === kind);
    if (items.some((i) => i.urgency === 'critical')) return 'critical';
    if (items.some((i) => i.urgency === 'urgent') || Number(pc[kind]) > 0) return 'urgent';
    return undefined;
  };
  const ageLabel = (item) => {
    const h = Number(item.age_hours || 0);
    if (item.kind.endsWith('_expiring')) return h >= -1 ? 'Expires within 1 hour' : `Expires in ${Math.abs(Math.round(h))}h`;
    if (h < 1) return 'Just now';
    if (h < 24) return `${Math.round(h)}h old`;
    return `${Math.floor(h / 24)}d ${Math.round(h % 24)}h old`;
  };

  const saveCms = () => act('cms', async () => {
    let body;
    try { body = cmsForm.body.trim() ? JSON.parse(cmsForm.body) : {}; }
    catch { body = { text: cmsForm.body }; }
    const row = { kind: cmsForm.kind, title: cmsForm.title.trim(), body, status: cmsForm.status, publish_date: cmsForm.publish_date || null, updated_at: new Date().toISOString(), created_by: user.id };
    if (!row.title) throw new Error('Title is required');
    const q = cmsForm.id ? supabase.from('cms_content').update(row).eq('id', cmsForm.id) : supabase.from('cms_content').insert(row);
    const { error } = await q; if (error) throw error;
    setCmsForm({ id: null, kind: cmsForm.kind, title: '', body: '', status: 'draft', publish_date: '' });
  }, 'Content saved.');

  const saveSetting = (key, value) => act(key, async () => {
    const { error } = await supabase.from('site_settings').upsert({ key, value, updated_at: new Date().toISOString(), updated_by: user.id });
    if (error) throw error;
  }, 'Settings saved and live.');

  const fnError = async (error) => {
    try { const body = await error?.context?.json?.(); return body?.error || body?.message || error.message; }
    catch { return error?.message || 'Request failed'; }
  };
  const syncSheets = async () => {
    if (syncingSheets) return; setSyncingSheets(true); setMsg('');
    try {
      const { data, error } = await supabase.functions.invoke('sheets-sync', { body: { mode: 'full_sync' } });
      if (error) throw new Error(await fnError(error));
      if (data?.configured === false) setMsg('Google Sheet sync is not configured yet. Use Income Proof CSV or ITR / Bank Proof PDF below.');
      else if (data?.ok) setMsg(`Google Sheet synced (${data.sheet_response?.payments_synced ?? payments.length} payments + ${data.sheet_response?.users_synced ?? profiles.length} users).`);
      else setMsg(`Google Sheet sync notice: ${data?.error || 'Please check the sheet webhook setting.'}`);
    } catch (e) { setMsg(`Google Sheet sync failed: ${e.message}`); }
    finally { setSyncingSheets(false); }
  };
  const activateTelegramBot = async () => {
    if (connectingBot) return; setConnectingBot(true); setMsg('');
    try {
      const { data, error } = await supabase.functions.invoke('telegram-notify', { body: { mode: 'register_webhook' } });
      if (error) throw new Error(await fnError(error));
      if (data?.setup_needed) setMsg('Telegram admin bot setup is pending in server settings. The Telegram Post queue remains available.');
      else if (data?.ok) setMsg(`Telegram Admin Bot @${data.bot_username || 'AdminBot'} activated. Send /pending or /stats in Telegram.`);
      else setMsg(`Telegram bot setup notice: ${data?.error || data?.telegram_response?.description || 'Please check server settings.'}`);
    } catch (e) { setMsg(`Telegram bot activation failed: ${e.message}`); }
    finally { setConnectingBot(false); }
  };

  return (
    <main className="mx-auto w-full max-w-6xl px-4 py-6 space-y-5">
      <header className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-[11px] font-black uppercase tracking-wider text-[#C24E0A]">RailwayPrep Control Centre</p>
          <h1 className="font-display text-2xl sm:text-3xl font-black text-[#102A43]">Admin Panel &amp; CMS</h1>
          <p className="text-sm text-[#5B6570]">Users, payments, content, answer-key data and site settings — database controlled.</p>
        </div>
        <button className={ghostCls} onClick={load}>Refresh Data</button>
      </header>

      {msg ? <div className="rounded-2xl border border-[#F3D9C8] bg-[#FFF7EF] px-4 py-3 text-sm font-bold text-[#102A43]">{msg}</div> : null}

      {!view && pending && (
        Number(pending.total) > 0 ? (
          <section aria-label="Pending work needing attention" className={`rounded-2xl border-2 p-4 shadow-sm ${Number(pending.critical) > 0 ? 'border-[#B42318] bg-[#FFF5F4] ring-2 ring-[#F6CFCB]' : 'border-[#B45309] bg-[#FFFBEB] ring-2 ring-[#F3E2B8]'}`}>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className={`font-display text-lg font-black ${Number(pending.critical) > 0 ? 'text-[#B42318]' : 'text-[#B45309]'}`}>
                ⚠ Needs Attention — {pending.total} pending
              </h2>
              <span className="text-[12px] font-extrabold text-[#5B6570]">
                {Number(pending.critical) > 0 ? `${pending.critical} critical • ` : ''}{Number(pending.urgent) > 0 ? `${pending.urgent} urgent • ` : ''}oldest first
              </span>
            </div>
            <div className="mt-3 flex flex-wrap gap-2">
              {Object.entries(pc).filter(([, n]) => Number(n) > 0).map(([kind, n]) => (
                <button key={kind} onClick={() => open(kindView[kind])}
                  className={`min-h-[40px] rounded-full px-3 py-2 text-[12px] font-extrabold text-white cursor-pointer ${urgencyOf(kind) === 'critical' ? 'bg-[#B42318] animate-pulse' : 'bg-[#B45309]'}`}>
                  {kindLabel[kind]}: {n}
                </button>
              ))}
            </div>
            <div className="mt-3 space-y-2">
              {(pending.items || []).slice(0, 5).map((item) => (
                <button key={`${item.kind}-${item.ref}`} onClick={() => open(kindView[item.kind])}
                  className="flex w-full items-center justify-between gap-3 rounded-xl bg-white/80 border border-[#E8D9CF] px-3.5 py-2.5 text-left cursor-pointer">
                  <span className="min-w-0">
                    <span className="block truncate text-sm font-extrabold text-[#102A43]">{item.title}</span>
                    {item.detail ? <span className="block truncate text-[12px] text-[#5B6570]">{item.detail}</span> : null}
                  </span>
                  <span className={`shrink-0 rounded-full px-2 py-1 text-[10px] font-black uppercase ${item.urgency === 'critical' ? 'bg-[#B42318] text-white' : item.urgency === 'urgent' ? 'bg-[#B45309] text-white' : 'bg-[#EEF2F6] text-[#33506E]'}`}>
                    {ageLabel(item)}
                  </span>
                </button>
              ))}
            </div>
            <p className="mt-2.5 text-[12px] font-semibold text-[#5B6570]">New pending work also sends a notification to your bell. A pending summary arrives daily at 9:00 AM IST.</p>
          </section>
        ) : (
          <section className="rounded-2xl border border-[#BFE3CD] bg-[#F2FBF5] px-4 py-3 text-sm font-extrabold text-[#1E7A46]">
            ✓ All clear — no pending payments, reports, support tickets or queued posts.
          </section>
        )
      )}

      {!view && (
        <>
          <section className="grid grid-cols-2 lg:grid-cols-4 gap-3">
            <Stat label="Total Users" value={stats?.users} sub={`${stats?.pass_pro_users ?? '—'} active Pass Pro`} />
            <Stat label="Tests Attempted" value={stats?.tests_attempted} sub={`${stats?.tests_today ?? '—'} today`} />
            <Stat label="Pass Pro Sales" value={stats ? `₹${Number(stats.sales_inr || 0).toLocaleString('en-IN')}` : null} sub={`${stats?.pending_payments ?? '—'} payments pending`} />
            <Stat label="Points Balance" value={stats?.points_balance_total} sub={`${stats?.points_issued ?? '—'} points issued`} />
          </section>
          <section className="grid md:grid-cols-2 gap-3">
            <div className={cardCls}><h2 className="font-extrabold text-[#102A43] mb-3">Exam Preferences</h2><Bars data={stats?.exam_preferences} empty="No exam preferences saved yet." /></div>
            <div className={cardCls}><h2 className="font-extrabold text-[#102A43] mb-3">Answer Key Entries by Exam</h2><Bars data={stats?.answer_key_by_exam} empty="No answer-key entries yet." /></div>
          </section>
          <ServiceHub
            title="All Admin Services"
            subtitle="Choose a section to manage it."
            groups={[
              { label: 'Content CMS', tiles: [
                { icon: CalendarDays, title: 'Daily Quiz & Current Affairs', desc: 'Add or edit dated content', badge: `${cms.length} items`, onClick: () => open('cms') },
                { icon: BookOpen, title: 'Notes & Banners', desc: 'Notes, banner and notification content', onClick: () => open('cms') },
                { icon: Megaphone, title: 'Announcement', desc: settings.announcement?.text || 'Set the site announcement', onClick: () => open('settings') },
                { icon: Bell, title: 'Notifications', desc: 'Create notification content', onClick: () => { setCmsForm((f) => ({ ...f, kind: 'notification' })); open('cms'); } },
              ]},
              { label: 'Users & Revenue', color: 'text-[#1E7A46]', tiles: [
                { icon: Users, title: 'Users CRM', desc: 'Registered aspirants, Pass Pro and points', badge: `${profiles.length}`, onClick: () => open('users') },
                { icon: Wallet, title: 'UPI Approvals', desc: 'Verify UTR and approve or reject payments', badge: `${pc.payment ?? stats?.pending_payments ?? 0} pending`, urgency: urgencyOf('payment'), highlight: Number(pc.payment) > 0, onClick: () => open('payments') },
                { icon: Gift, title: 'Points', desc: 'Adjust student points', onClick: () => open('users') },
                { icon: Crown, title: 'Pass Pro', desc: 'Grant or revoke Pass Pro', onClick: () => open('users') },
                { icon: Download, title: 'Income & CRM Exports', desc: 'Google Sheet sync, income proof, users CRM, ITR PDF', onClick: () => open('ledger') },
              ]},
              { label: 'Quality & Data', color: 'text-[#1D6FB8]', tiles: [
                { icon: Flag, title: 'Question Error Queue', desc: 'Resolve reported question errors', badge: `${pc.report ?? stats?.open_reports ?? 0} open`, urgency: urgencyOf('report'), onClick: () => open('reports') },
                { icon: Sparkles, title: 'Contributions', desc: 'Approve and award points', badge: `${pc.contribution ?? stats?.open_contributions ?? 0} open`, urgency: urgencyOf('contribution'), onClick: () => open('contributions') },
                { icon: ClipboardList, title: 'Shift Questions Review', desc: 'Exam-day questions, approve, reward, build Expected Test', badge: `${pc.shift_question ?? 0} pending`, urgency: urgencyOf('shift_question'), highlight: Number(pc.shift_question) > 0, onClick: () => open('shiftquestions') },
                { icon: ShieldCheck, title: 'Contributor Roles', desc: 'Grant Trusted and Moderator Candidate roles', badge: 'ROLES', onClick: () => open('roles') },
                { icon: BarChart3, title: 'Answer Key Data', desc: 'Entries by exam overview', badge: `${stats?.answer_key_entries ?? 0}`, onClick: () => open('akdata') },
                { icon: Settings, title: 'Site Settings', desc: 'Banner and announcement control', onClick: () => open('settings') },
              ]},
              { label: 'Growth & Control — Sequence', color: 'text-[#7C3AED]', tiles: [
                { icon: Bell, title: '1. Send Notification', desc: 'All students or exam segment', onClick: () => open('notify') },
                { icon: Megaphone, title: '2. Telegram Post', desc: 'Compose and queue channel post', badge: Number(pc.telegram) > 0 ? `${pc.telegram} queued` : undefined, urgency: urgencyOf('telegram'), onClick: () => open('telegram') },
                { icon: BookOpen, title: '3. Question Bank Manager', desc: 'Search, edit, chapter counts', onClick: () => open('qbank') },
                { icon: BarChart3, title: '4. Live Students & Revenue', desc: 'Live now and today earnings', onClick: () => open('live') },
                { icon: Sparkles, title: '5. Mock Test Builder', desc: 'Create custom mock tests', onClick: () => open('builder') },
                { icon: CalendarDays, title: '5. Banner Scheduler', desc: 'Schedule offer banners', badge: Number(pc.banner_expiring) > 0 ? `${pc.banner_expiring} expiring` : undefined, urgency: urgencyOf('banner_expiring'), onClick: () => open('banners') },
                { icon: Gift, title: '5. Coupons & Offers', desc: 'Free days, points, discount codes', badge: Number(pc.coupon_expiring) > 0 ? `${pc.coupon_expiring} expiring` : undefined, urgency: urgencyOf('coupon_expiring'), onClick: () => open('coupons') },
                { icon: Users, title: '6. Student Profiles', desc: 'Tests, points and payments', onClick: () => open('student') },
                { icon: Flag, title: '6. Support Inbox', desc: 'Reply to student questions', badge: Number(pc.support) > 0 ? `${pc.support} open` : undefined, urgency: urgencyOf('support'), onClick: () => open('support') },
                { icon: Crown, title: '6. Leaderboard Control', desc: 'Exclude or restore students', onClick: () => open('leaderboard') },
                { icon: ClipboardList, title: '6. Daily Report & Backup', desc: 'Activity log and data export', onClick: () => open('report') },
              ]},
            ]}
          />
        </>
      )}

      {view && <ServiceBackBar title={{ cms: 'Content CMS', users: 'Users CRM', payments: 'UPI Approvals', ledger: 'Income & CRM Exports', reports: 'Question Error Queue', contributions: 'Contributions', shiftquestions: 'Shift Questions Review', roles: 'Contributor Roles & Future Moderators', akdata: 'Answer Key Data', settings: 'Site Settings', notify: 'Send Notification', telegram: 'Telegram Post', qbank: 'Question Bank Manager', live: 'Live Students & Revenue', builder: 'Mock Test Builder', banners: 'Banner Scheduler', coupons: 'Coupons & Offers', student: 'Student Profiles', support: 'Support Inbox', leaderboard: 'Leaderboard Control', report: 'Daily Report & Backup' }[view]} onBack={() => setView(null)} backLabel="Admin Home" />}

      {view === 'cms' && (
        <section className="grid lg:grid-cols-2 gap-4 items-start">
          <div className={cardCls + ' space-y-3'}>
            <h2 className="font-extrabold text-[#102A43]">{cmsForm.id ? 'Edit Content' : 'Add Content'}</h2>
            <select className={inputCls} value={cmsForm.kind} onChange={(e) => setCmsForm({ ...cmsForm, kind: e.target.value })}>
              <option value="daily_quiz">Daily Quiz</option><option value="current_affairs">Current Affairs</option>
              <option value="note">Note</option><option value="banner">Banner</option><option value="notification">Notification</option><option value="help_faq">Help Assistant Q&amp;A (title = question, content = answer)</option>
            </select>
            <input className={inputCls} placeholder="Title" value={cmsForm.title} onChange={(e) => setCmsForm({ ...cmsForm, title: e.target.value })} />
            <textarea className={inputCls} rows={8} placeholder={'Content text, or JSON for structured quiz/current-affairs data'} value={cmsForm.body} onChange={(e) => setCmsForm({ ...cmsForm, body: e.target.value })} />
            <div className="grid grid-cols-2 gap-3">
              <input type="date" className={inputCls} value={cmsForm.publish_date} onChange={(e) => setCmsForm({ ...cmsForm, publish_date: e.target.value })} />
              <select className={inputCls} value={cmsForm.status} onChange={(e) => setCmsForm({ ...cmsForm, status: e.target.value })}>
                <option value="draft">Draft</option><option value="published">Published</option>
              </select>
            </div>
            <button className={btnCls} disabled={busy === 'cms'} onClick={saveCms}>Save Content</button>
            <p className="text-[12px] text-[#5B6570]">Published CMS rows are stored in the database and publicly readable. Daily quiz/current-affairs pages continue to use scheduled sets until a published row is merged by the content pipeline.</p>
          </div>
          <div className="space-y-3">
            {cms.map((c) => (
              <div key={c.id} className={cardCls}>
                <div className="flex justify-between gap-3"><div><p className="text-[11px] font-black uppercase text-[#C24E0A]">{c.kind} • {c.status}</p><h3 className="font-extrabold text-[#102A43]">{c.title}</h3><p className="text-[12px] text-[#5B6570]">{c.publish_date || 'No date'}</p></div>
                <div className="flex flex-col gap-2">
                  <button className={ghostCls} onClick={() => setCmsForm({ id: c.id, kind: c.kind, title: c.title, body: typeof c.body?.text === 'string' ? c.body.text : JSON.stringify(c.body, null, 2), status: c.status, publish_date: c.publish_date || '' })}>Edit</button>
                  <button className={ghostCls} onClick={() => act(c.id, async () => { const { error } = await supabase.from('cms_content').delete().eq('id', c.id); if (error) throw error; }, 'Content deleted.')}>Delete</button>
                </div></div>
              </div>
            ))}
            {!cms.length && <div className={cardCls}><p className="text-sm text-[#5B6570]">No CMS content yet. Add the first item.</p></div>}
          </div>
        </section>
      )}

      {view === 'users' && (
        <section className="space-y-3">
          <label className="relative block"><Search className="absolute left-3.5 top-3.5 w-5 h-5 text-[#7A8794]" /><input className={inputCls + ' pl-11'} placeholder="Search name, email or exam" value={search} onChange={(e) => setSearch(e.target.value)} /></label>
          {filteredProfiles.map((p) => (
            <div key={p.id} className={cardCls}>
              <div className="flex flex-wrap justify-between gap-3">
                <div className="min-w-0"><h3 className="font-extrabold text-[#102A43] truncate">{p.full_name || 'Student'}</h3><p className="text-[13px] text-[#5B6570] break-all">{p.email}</p>
                <p className="text-[12px] text-[#5B6570]">Exams: {(p.exam_preferences || []).join(', ') || p.target_exam || 'Not selected'} • Plan: {p.pass_pro_plan || (p.is_pass_pro ? 'Pass Pro' : 'Free')}{p.is_pass_pro && p.pass_pro_expires_at ? ` until ${new Date(p.pass_pro_expires_at).toLocaleDateString('en-IN')}` : ''} • Ref: {p.referral_code || '-'} ({p.referral_count || 0} invites) • Joined: {formatIstDateTime(p.created_at)}</p></div>
                <div className="flex flex-wrap gap-2">
                  <button className={ghostCls} onClick={() => act(p.id, async () => { const { error } = await supabase.rpc('admin_grant_pass', { p_user_id: p.id, p_days: 365 }); if (error) throw error; }, 'Pass Pro granted for 1 year.')}>Grant 1 Year</button>
                  <button className={ghostCls} onClick={() => act(p.id, async () => { const { error } = await supabase.rpc('admin_grant_pass', { p_user_id: p.id, p_days: -3650 }); if (error) throw error; }, 'Pass Pro revoked.')}>Revoke</button>
                  <button className={ghostCls} onClick={() => act(p.id, async () => { const { error } = await supabase.rpc('admin_adjust_points', { p_user_id: p.id, p_delta: 100, p_reason: 'admin_bonus' }); if (error) throw error; }, '100 points added.')}>+100 Points</button>
                </div>
              </div>
            </div>
          ))}
        </section>
      )}

      {view === 'payments' && (
        <section className="space-y-3">
          {payments.map((p) => (
            <div key={p.id} className={cardCls}>
              <div className="flex flex-wrap justify-between gap-3">
                <div><h3 className="font-extrabold text-[#102A43]">₹{p.amount} • {p.plan_key || 'Pass Pro'}</h3>
                <p className="text-[13px] text-[#5B6570] break-all">{p.user_email} • UTR: {p.utr_or_payment_id}</p>
                <p className="text-[12px] font-bold uppercase text-[#C24E0A]">{p.status} • {new Date(p.created_at).toLocaleString('en-IN')}</p></div>
                {p.status === 'pending' && <div className="flex gap-2">
                  <button className={btnCls} onClick={() => act(p.id, async () => { const { error } = await supabase.rpc('admin_verify_payment', { p_payment_id: p.id, p_approve: true }); if (error) throw error; }, 'Payment approved and Pass Pro activated.')}><CheckCircle2 className="inline w-4 h-4 mr-1" />Approve</button>
                  <button className={ghostCls} onClick={() => act(p.id, async () => { const { error } = await supabase.rpc('admin_verify_payment', { p_payment_id: p.id, p_approve: false }); if (error) throw error; }, 'Payment rejected.')}><XCircle className="inline w-4 h-4 mr-1" />Reject</button>
                </div>}
              </div>
            </div>
          ))}
          {!payments.length && <div className={cardCls}><p className="text-sm text-[#5B6570]">No payments yet.</p></div>}
        </section>
      )}

      {(view === 'reports' || view === 'contributions') && (
        <section className="space-y-3">
          {(view === 'reports' ? openReports : contributions).map((r) => (
            <div key={r.id} className={cardCls}>
              <p className="text-[11px] font-black uppercase text-[#C24E0A]">{r.issue_type} • {r.status}</p>
              <h3 className="font-extrabold text-[#102A43]">{r.question_preview || r.shift_title || 'Report'}</h3>
              <p className="text-[13px] text-[#5B6570] whitespace-pre-wrap">{r.issue_note || ''}</p>
              <p className="text-[12px] text-[#5B6570]">{r.reporter_email || 'Guest'} • {new Date(r.created_at).toLocaleString('en-IN')}</p>
              <div className="flex flex-wrap gap-2 mt-3">
                {view === 'contributions' && r.reporter_id && [10, 20, 30].map((pts) => (
                  <button key={pts} className={ghostCls} onClick={() => act(r.id + pts, async () => { const { error } = await supabase.rpc('award_contribution_points', { p_report_id: r.id, p_points: pts }); if (error) throw error; }, `${pts} points awarded.`)}>Award {pts}</button>
                ))}
                <button className={ghostCls} onClick={() => act(r.id, async () => { const { error } = await supabase.from('question_reports').update({ status: 'resolved', resolved_at: new Date().toISOString() }).eq('id', r.id); if (error) throw error; }, 'Marked resolved.')}>Resolve</button>
                <button className={ghostCls} onClick={() => act(r.id, async () => { const { error } = await supabase.from('question_reports').update({ status: 'dismissed', resolved_at: new Date().toISOString() }).eq('id', r.id); if (error) throw error; }, 'Dismissed.')}>Dismiss</button>
              </div>
            </div>
          ))}
          {!(view === 'reports' ? openReports : contributions).length && <div className={cardCls}><p className="text-sm text-[#5B6570]">Nothing here yet.</p></div>}
        </section>
      )}

      {view === 'akdata' && (
        <section className="grid md:grid-cols-2 gap-3">
          <div className={cardCls}><h2 className="font-extrabold text-[#102A43] mb-3">Entries by Exam</h2><Bars data={stats?.answer_key_by_exam} empty="No entries yet." /></div>
          <div className={cardCls}><Stat label="Total Answer Key Entries" value={stats?.answer_key_entries} sub="Aggregate only — student names and roll numbers are never stored." /></div>
        </section>
      )}

      {view === 'settings' && (
        <section className="grid lg:grid-cols-2 gap-4 items-start">
          <div className={cardCls + ' space-y-3'}>
            <h2 className="font-extrabold text-[#102A43]">Site Announcement</h2>
            <textarea className={inputCls} rows={3} placeholder="Announcement text shown to students" value={announcement} onChange={(e) => setAnnouncement(e.target.value)} />
            <button className={btnCls} onClick={() => saveSetting('announcement', { text: announcement, active: Boolean(announcement.trim()) })}>Save Announcement</button>
          </div>
          <div className={cardCls + ' space-y-3'}>
            <h2 className="font-extrabold text-[#102A43]">Homepage Banner</h2>
            <input className={inputCls} placeholder="Banner headline" value={bannerTitle} onChange={(e) => setBannerTitle(e.target.value)} />
            <button className={btnCls} onClick={() => saveSetting('home_banner', { title: bannerTitle, active: Boolean(bannerTitle.trim()) })}>Save Banner</button>
            <p className="text-[12px] text-[#5B6570]">Stored in the database. The homepage banner reads this setting when present; otherwise the designed default slides are used.</p>
          </div>
        </section>
      )}
      {view === 'ledger' && (
        <section className="space-y-4">
          <section className="grid grid-cols-2 lg:grid-cols-4 gap-3">
            <Stat label="Settled Income" value={`₹${payments.filter((x) => x.status === 'approved').reduce((sum, x) => sum + Number(x.amount || 0), 0).toLocaleString('en-IN')}`} />
            <Stat label="Approved Transactions" value={payments.filter((x) => x.status === 'approved').length} />
            <Stat label="Registered Users" value={profiles.length} />
            <Stat label="Paid Users" value={profiles.filter((x) => x.pass_pro_plan === 'paid').length} />
          </section>
          <div className={cardCls + ' space-y-3'}>
            <h2 className="font-extrabold text-[#102A43]">Income Proof & Users CRM</h2>
            <p className="text-sm text-[#5B6570]">Sync the ledger to Google Sheet, or download income proof, the registered-users CRM and the ITR / bank statement PDF.</p>
            <div className="flex flex-wrap gap-2">
              <button className={btnCls} disabled={syncingSheets} onClick={syncSheets}><RefreshCw className={`inline w-4 h-4 mr-1 ${syncingSheets ? 'animate-spin' : ''}`} />{syncingSheets ? 'Syncing Sheet…' : 'Sync to Google Sheet'}</button>
              <button className={ghostCls} onClick={() => exportIncomeProofCsv(payments, profiles)}><Download className="inline w-4 h-4 mr-1" />Income Proof CSV</button>
              <button className={ghostCls} onClick={() => exportUsersCrmCsv(profiles)}><Download className="inline w-4 h-4 mr-1" />Users CRM CSV</button>
              <button className={ghostCls} disabled={connectingBot} onClick={activateTelegramBot}><Send className="inline w-4 h-4 mr-1" />{connectingBot ? 'Activating Bot…' : 'Activate Telegram Bot'}</button>
              <button className={ghostCls} onClick={() => printIncomeProofStatementPdf({ payments, profiles })}><Printer className="inline w-4 h-4 mr-1" />ITR / Bank Proof PDF</button>
            </div>
          </div>
        </section>
      )}
      {view === 'shiftquestions' && <ShiftQuestionAdmin setMsg={setMsg} />}
      {view === 'roles' && <AdminRoleManagementPanel setMsg={setMsg} />}
      {['notify','telegram','qbank','live','builder','banners','coupons','student','support','leaderboard','report'].includes(view) && (
        <AdminAddons view={view} user={user} profiles={profiles} reports={reports} stats={stats} setMsg={setMsg} />
      )}
    </main>
  );
}
