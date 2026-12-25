import React, { useCallback, useEffect, useState } from 'react';
import {
  AlertTriangle, Bell, CalendarClock, CheckCircle2, ChevronRight, Clock,
  Crown, History, RefreshCw, Search, Send, Tag,
  UserCheck, Users, Wallet, Wifi,
} from 'lucide-react';
import { supabase } from '../lib/supabaseClient';
import { formatIstDateTime } from '../utils/incomeLedgerExport';

// Admin Add-ons Batch 1 (2026-12-18): audit log screen, admin notes/tags/
// follow-up, pass expiry + inactive PRO, abandoned checkouts, online now,
// top inviters, user report export. All data comes from admin-only RPCs
// (admin_batch1_lists / admin_audit_log_list / admin_user_note_*); actions
// reuse existing RPCs (admin_bulk_action notify, admin_verify_payment).

const cardCls = 'rounded-2xl bg-white dark:bg-[#141822] border border-[#DFE3E8] dark:border-[#252B3B] p-4 sm:p-5 shadow-xs';
const inputCls = 'w-full rounded-xl border border-[#DFE3E8] dark:border-[#2A3347] bg-white dark:bg-[#0B0E14] px-3.5 py-2.5 text-sm text-[#111827] dark:text-[#F8FAFC] placeholder:text-[#64748B] outline-none focus:border-[#EA580C]';
const btnCls = 'min-h-[40px] rounded-xl bg-[#EA580C] hover:bg-[#C24E0A] px-4 py-2 text-[13px] font-extrabold text-white rp-keep-white cursor-pointer disabled:opacity-50 transition-colors';
const ghostCls = 'min-h-[38px] rounded-xl bg-white dark:bg-[#1C2230] border border-[#DFE3E8] dark:border-[#2A3347] px-3.5 py-1.5 text-[13px] font-bold text-[#111827] dark:text-[#E2E8F0] hover:border-[#EA580C] cursor-pointer disabled:opacity-50 transition-colors';
const mainText = 'text-[#111827] dark:text-[#F8FAFC]';
const subText = 'text-[#475569] dark:text-[#94A3B8]';
const labelCls = 'text-[11px] font-black uppercase tracking-wider';

const fmtDate = (v) => (v ? new Date(v).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }) : '—');
const fmtDateTime = (v) => (v ? formatIstDateTime(v) : '—');

function Avatar({ name }) {
  const initials = String(name || 'S').trim().split(/\s+/).slice(0, 2).map((w) => w[0]).join('').toUpperCase();
  return (
    <span className="w-9 h-9 shrink-0 rounded-full bg-[#EA580C] text-white rp-keep-white text-xs font-black flex items-center justify-center">
      {initials || 'S'}
    </span>
  );
}

// Inline reminder form: reuses the existing admin_bulk_action notify RPC.
function NotifyButton({ userId, presetTitle, presetBody, setMsg }) {
  const [openForm, setOpenForm] = useState(false);
  const [title, setTitle] = useState(presetTitle);
  const [body, setBody] = useState(presetBody);
  const [busy, setBusy] = useState(false);
  if (!userId) return null;
  if (!openForm) {
    return (
      <button type="button" className={ghostCls + ' !min-h-[36px] !py-1 !px-3 !text-xs shrink-0'} onClick={() => setOpenForm(true)}>
        <Bell className="inline w-3.5 h-3.5 mr-1" />Send Reminder
      </button>
    );
  }
  return (
    <div className="w-full space-y-2 rounded-xl border border-orange-200 dark:border-[#5C3218] bg-orange-50/70 dark:bg-[#1E1712] p-3">
      <input className={inputCls + ' !py-2'} value={title} onChange={(e) => setTitle(e.target.value)} aria-label="Notification title" />
      <textarea className={inputCls + ' !py-2'} rows={2} value={body} onChange={(e) => setBody(e.target.value)} aria-label="Notification message" />
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          className={btnCls + ' !min-h-[36px] !py-1.5 !text-xs'}
          disabled={busy || !title.trim()}
          onClick={async () => {
            setBusy(true);
            try {
              const { error } = await supabase.rpc('admin_bulk_action', {
                p_user_ids: [userId], p_action: 'notify', p_value: 0, p_plan: 'admin_grant',
                p_ad_free: false, p_title: title.trim(), p_body: body.trim(), p_link: null,
              });
              if (error) throw error;
              setMsg?.('Reminder notification sent to the student.');
              setOpenForm(false);
            } catch (e) {
              setMsg?.(`Error: ${e.message}`);
            } finally {
              setBusy(false);
            }
          }}
        >
          <Send className="inline w-3.5 h-3.5 mr-1" />{busy ? 'Sending…' : 'Send Notification'}
        </button>
        <button type="button" className={ghostCls + ' !min-h-[36px] !py-1.5 !text-xs'} onClick={() => setOpenForm(false)}>Cancel</button>
      </div>
    </div>
  );
}

function UserRow({ user, meta, onOpen360, children }) {
  const uid = user.id || user.user_id;
  return (
    <div className="rounded-xl border border-[#DFE3E8] dark:border-[#252B3B] bg-[#F8FAFC] dark:bg-[#0B0E14] px-3 py-2.5 space-y-2">
      <div className="flex items-center gap-3">
        <Avatar name={user.full_name || user.email || user.user_email} />
        <button
          type="button"
          disabled={!uid}
          onClick={() => uid && onOpen360?.(uid, user.full_name || user.email || user.user_email || 'User')}
          className="min-w-0 flex-1 text-left cursor-pointer disabled:cursor-default"
        >
          <span className={`flex flex-wrap items-center gap-1.5 text-[13px] font-extrabold ${mainText}`}>
            <span className="truncate">{user.full_name || 'Student'}</span>
            {user.is_pass_pro && (
              <span className="inline-flex items-center gap-1 rounded-full bg-[#181B22] text-white rp-keep-white px-2 py-0.5 text-[10px] font-black uppercase">
                <Crown className="w-3 h-3 text-[#FDBA74]" />{user.pass_pro_plan || 'PRO'}
              </span>
            )}
            {uid && <ChevronRight className="w-3.5 h-3.5 text-[#EA580C] shrink-0" />}
          </span>
          <span className={`block truncate text-[11px] ${subText}`}>{user.email || user.user_email || ''}{user.phone ? ` • ${user.phone}` : ''}</span>
          {meta && <span className={`block text-[11px] font-semibold ${subText}`}>{meta}</span>}
        </button>
      </div>
      {children}
    </div>
  );
}

function Section({ icon: Icon, title, count, accent = 'text-[#EA580C]', empty, children }) {
  return (
    <section className={cardCls + ' space-y-3'}>
      <h3 className={`flex items-center gap-2 text-sm font-black ${mainText}`}>
        <Icon className={`w-4 h-4 ${accent}`} />
        {title}
        <span className="rounded-full bg-[#F1F5F9] dark:bg-[#1C2230] px-2 py-0.5 text-[11px] font-black">{count}</span>
      </h3>
      {count === 0 ? <p className={`text-[13px] ${subText}`}>{empty}</p> : <div className="space-y-2">{children}</div>}
    </section>
  );
}

// Overview strip: due follow-ups / paid-not-activated / expiry / abandoned
// counts next to Needs Attention, one tap into the retention view.
export function Batch1AttentionStrip({ counts, onOpen }) {
  if (!counts) return null;
  const chips = [
    ['followups_due', 'Follow-ups due', true],
    ['paid_not_activated', 'Paid, not activated', true],
    ['expiry_7', 'Pass expiry in 7 days', true],
    ['expiry_30', 'Pass expiry in 8–30 days', false],
    ['inactive_pro', 'Inactive PRO (7d+)', false],
    ['abandoned_checkouts', 'Abandoned checkouts', false],
    ['online_now', 'Online now', false],
  ].filter(([k]) => Number(counts[k] || 0) > 0);
  if (!chips.length) return null;
  return (
    <section aria-label="Retention and follow-up summary" className={cardCls + ' !py-3.5 space-y-2'}>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className={`${labelCls} text-[#EA580C] dark:text-[#FB923C] flex items-center gap-1.5`}>
          <CalendarClock className="w-4 h-4" />Expiry, Checkouts &amp; Follow-ups
        </p>
        <button type="button" onClick={onOpen} className="text-[12px] font-extrabold text-[#EA580C] dark:text-[#FB923C] cursor-pointer hover:underline">
          Open full lists →
        </button>
      </div>
      <div className="flex flex-wrap gap-1.5">
        {chips.map(([k, lbl, urgent]) => (
          <button
            key={k}
            type="button"
            onClick={onOpen}
            className={`min-h-[34px] rounded-full px-3 py-1 text-[12px] font-extrabold cursor-pointer ${urgent ? 'bg-[#EA580C] text-white rp-keep-white' : 'bg-[#F1F5F9] dark:bg-[#1C2230] text-[#334155] dark:text-[#CBD5E1]'}`}
          >
            {lbl}: {counts[k]}
          </button>
        ))}
      </div>
    </section>
  );
}

function RetentionView({ onOpen360, setMsg }) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState('');
  const [busyPay, setBusyPay] = useState('');

  const load = useCallback(async () => {
    setLoading(true);
    setErr('');
    try {
      const { data: res, error } = await supabase.rpc('admin_batch1_lists');
      if (error) throw error;
      setData(res);
    } catch (e) {
      setErr(e.message || 'Could not load retention lists.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { load(); }, [load]);

  if (loading) return <div className={cardCls}><p className={`text-sm font-semibold ${subText}`}>Loading expiry, checkout and follow-up lists…</p></div>;
  if (err) return <div className={cardCls}><p className="text-sm font-bold text-[#DC2626]">{err}</p></div>;
  const d = data || {};

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className={`text-[12px] font-semibold ${subText}`}>
          Real data only — empty sections mean nothing is pending right now. Tap any student to open their 360 profile.
        </p>
        <button type="button" className={ghostCls + ' !min-h-[36px] !py-1.5 !text-xs'} onClick={load}>
          <RefreshCw className="inline w-3.5 h-3.5 mr-1" />Refresh
        </button>
      </div>

      <Section
        icon={AlertTriangle}
        title="Paid but Pass Not Activated"
        count={(d.paid_not_activated || []).length}
        accent="text-[#DC2626]"
        empty="No paid-but-not-activated payments. Razorpay payments that captured money but did not activate Pass Pro will appear here for one-tap activation."
      >
        {(d.paid_not_activated || []).map((p) => (
          <UserRow
            key={p.payment_id}
            user={p}
            onOpen360={onOpen360}
            meta={`₹${Number(p.amount || 0)} • ${p.plan_key || 'Pass Pro'} • paid ${fmtDateTime(p.created_at)} • ${p.utr_or_payment_id || ''}`}
          >
            <button
              type="button"
              className={btnCls + ' !min-h-[36px] !py-1.5 !text-xs'}
              disabled={busyPay === p.payment_id}
              onClick={async () => {
                setBusyPay(p.payment_id);
                try {
                  const { error } = await supabase.rpc('admin_verify_payment', { p_payment_id: p.payment_id, p_approve: true });
                  if (error) throw error;
                  setMsg?.('Pass Pro activated for the student.');
                  await load();
                } catch (e) {
                  setMsg?.(`Error: ${e.message}`);
                } finally {
                  setBusyPay('');
                }
              }}
            >
              <CheckCircle2 className="inline w-3.5 h-3.5 mr-1" />Activate Pass
            </button>
          </UserRow>
        ))}
      </Section>

      <Section
        icon={CalendarClock}
        title="Follow-ups Due"
        count={(d.followups_due || []).length}
        empty="No follow-ups due. Set a follow-up date in any student's 360 profile (Admin Notes) and it will appear here on that date."
      >
        {(d.followups_due || []).map((u) => (
          <UserRow
            key={u.id}
            user={u}
            onOpen360={onOpen360}
            meta={`Follow-up ${fmtDate(u.follow_up_date)}${(u.tags || []).length ? ` • ${u.tags.join(', ')}` : ''}${u.note ? ` • ${u.note}` : ''}`}
          >
            <NotifyButton userId={u.id} presetTitle="RailwayPrep reminder for you" presetBody="Your RailwayPrep admin team has a quick update for you. Open the app to continue your preparation." setMsg={setMsg} />
          </UserRow>
        ))}
      </Section>

      <div className="grid lg:grid-cols-2 gap-4 items-start">
        <Section
          icon={Clock}
          title="Pass Expiry in 7 Days"
          count={(d.expiry_7 || []).length}
          accent="text-[#DC2626]"
          empty="No Pass Pro expires in the next 7 days."
        >
          {(d.expiry_7 || []).map((u) => (
            <UserRow key={u.id} user={u} onOpen360={onOpen360} meta={`Expires ${fmtDate(u.pass_pro_expires_at)} (${u.days_left} day${u.days_left === 1 ? '' : 's'} left) • last active ${fmtDateTime(u.last_active_at)}`}>
              <NotifyButton userId={u.id} presetTitle="Your Pass Pro expires soon" presetBody={`Your RailwayPrep Pass Pro expires on ${fmtDate(u.pass_pro_expires_at)}. Renew now to keep all mock tests and PYQs unlocked without a break.`} setMsg={setMsg} />
            </UserRow>
          ))}
        </Section>

        <Section
          icon={Clock}
          title="Pass Expiry in 8–30 Days"
          count={(d.expiry_30 || []).length}
          empty="No Pass Pro expires in the next 8–30 days."
        >
          {(d.expiry_30 || []).map((u) => (
            <UserRow key={u.id} user={u} onOpen360={onOpen360} meta={`Expires ${fmtDate(u.pass_pro_expires_at)} (${u.days_left} days left) • last active ${fmtDateTime(u.last_active_at)}`}>
              <NotifyButton userId={u.id} presetTitle="Your Pass Pro renewal is coming up" presetBody={`Your RailwayPrep Pass Pro is valid till ${fmtDate(u.pass_pro_expires_at)}. Renew early and continue your preparation without interruption.`} setMsg={setMsg} />
            </UserRow>
          ))}
        </Section>
      </div>

      <Section
        icon={UserCheck}
        title="Inactive PRO Students (7+ Days)"
        count={(d.inactive_pro || []).length}
        empty="Every PRO student has been active in the last 7 days."
      >
        {(d.inactive_pro || []).map((u) => (
          <UserRow
            key={u.id}
            user={u}
            onOpen360={onOpen360}
            meta={u.last_active_at ? `Last active ${fmtDateTime(u.last_active_at)} (${u.inactive_days} days ago) • Pass till ${fmtDate(u.pass_pro_expires_at)}` : `No activity recorded yet • Pass till ${fmtDate(u.pass_pro_expires_at)}`}
          >
            <NotifyButton userId={u.id} presetTitle="We miss you on RailwayPrep" presetBody="Your Pass Pro is active but you have not practised recently. Come back and attempt today's mock test to keep your streak and rank improving." setMsg={setMsg} />
          </UserRow>
        ))}
      </Section>

      <Section
        icon={Wallet}
        title="Abandoned Checkouts"
        count={(d.abandoned_checkouts || []).length}
        empty="No abandoned checkouts. Students who start Pass Pro payment but do not complete it will appear here."
      >
        {(d.abandoned_checkouts || []).map((p) => (
          <UserRow
            key={p.payment_id}
            user={p}
            onOpen360={onOpen360}
            meta={`₹${Number(p.amount || 0)} • ${p.plan_key || 'Pass Pro'} • started ${fmtDateTime(p.created_at)} • status ${p.status}${p.is_pass_pro ? ' • already PRO now' : ''}`}
          >
            {!p.is_pass_pro && (
              <NotifyButton userId={p.user_id} presetTitle="Complete your Pass Pro payment" presetBody="You started Pass Pro payment on RailwayPrep but did not complete it. Complete it now to unlock all mock tests, PYQs and ad-free practice." setMsg={setMsg} />
            )}
          </UserRow>
        ))}
        {Number(d.checkout_in_progress_count || 0) > 0 && (
          <p className={`text-[12px] font-semibold ${subText}`}>
            {d.checkout_in_progress_count} checkout{d.checkout_in_progress_count === 1 ? ' is' : 's are'} in progress right now (started under 30 minutes ago) — not counted as abandoned yet.
          </p>
        )}
      </Section>

      <div className="grid lg:grid-cols-2 gap-4 items-start">
        <Section
          icon={Wifi}
          title="Online Now (Last 5 Minutes)"
          count={(d.online_now || []).length}
          accent="text-[#16A34A]"
          empty="No student is online right now. Students appear here while they are using the website or app."
        >
          {(d.online_now || []).map((u) => (
            <UserRow key={u.id} user={u} onOpen360={onOpen360} meta={`Last seen ${fmtDateTime(u.last_seen)}${u.page ? ` • ${u.page}` : ''}`} />
          ))}
        </Section>

        <Section
          icon={Users}
          title="Top Inviters"
          count={(d.top_inviters || []).length}
          accent="text-[#7C3AED]"
          empty="No invites yet. When students join through referral codes, top inviters will appear here with invite and PRO conversion counts."
        >
          {(d.top_inviters || []).map((u) => (
            <UserRow key={u.id} user={u} onOpen360={onOpen360} meta={`${u.invites} invited • ${u.pro_invites} became PRO • code ${u.referral_code || '—'}`} />
          ))}
        </Section>
      </div>

      {(d.followups_upcoming || []).length > 0 && (
        <Section icon={CalendarClock} title="Upcoming Follow-ups" count={d.followups_upcoming.length} empty="">
          {d.followups_upcoming.map((u) => (
            <UserRow
              key={u.id}
              user={u}
              onOpen360={onOpen360}
              meta={`Follow-up ${fmtDate(u.follow_up_date)}${(u.tags || []).length ? ` • ${u.tags.join(', ')}` : ''}${u.note ? ` • ${u.note}` : ''}`}
            />
          ))}
        </Section>
      )}
    </div>
  );
}

const ACTION_LABELS = {
  set_membership: 'Pass membership changed',
  grant_pass: 'Pass granted / revoked',
  adjust_points: 'Points adjusted',
  bulk_action: 'Bulk action / notification',
  manual_payment: 'Manual payment recorded',
  rollback_payment: 'Payment rolled back',
  payment_approve: 'Payment approved / Pass activated',
  payment_reject: 'Payment rejected',
  send_notification: 'Broadcast notification sent',
  credit_wallet_prize: 'Wallet prize credited',
  moderate_ai: 'AI content moderated',
  review_shift_question: 'Shift question reviewed',
  award_contribution_points: 'Contribution points awarded',
  contributor_role_grant: 'Contributor role granted',
  contributor_role_revoke: 'Contributor role revoked',
  user_note_save: 'Admin note / tags / follow-up saved',
  coupon_update: 'Coupon updated',
  coupon_delete: 'Coupon deleted',
  banner_update: 'Banner updated',
  banner_delete: 'Banner deleted',
  cms_insert: 'CMS content created',
  cms_update: 'CMS content updated',
  cms_delete: 'CMS content deleted',
  settings_insert: 'Site setting created',
  settings_update: 'Site setting updated',
  support_ticket_update: 'Support ticket updated / replied',
  support_reply_insert: 'Support reply sent',
  question_report_update: 'Question report updated',
};

function detailSummary(detail) {
  if (!detail || typeof detail !== 'object') return '';
  const parts = [];
  const show = (label, v) => { if (v !== null && v !== undefined && v !== '') parts.push(`${label}: ${v}`); };
  if (detail.old_plan || detail.new_plan) show('Plan', `${detail.old_plan || '—'} → ${detail.new_plan || detail.plan || '—'}`);
  else if (detail.plan) show('Plan', detail.plan);
  if (detail.days !== undefined) show('Days', detail.days);
  if (detail.old_expires_at || detail.new_expires_at) show('Expiry', `${fmtDate(detail.old_expires_at)} → ${fmtDate(detail.new_expires_at || detail.expires_at)}`);
  if (detail.delta !== undefined) show('Points', `${detail.delta > 0 ? '+' : ''}${detail.delta} (${detail.old_balance ?? '—'} → ${detail.new_balance ?? '—'})`);
  if (detail.amount !== undefined) show('Amount', `₹${detail.amount}`);
  if (detail.amount_inr !== undefined) show('Wallet', `₹${detail.amount_inr} (balance ₹${detail.new_balance_inr ?? '—'})`);
  if (detail.old_status || detail.new_status) show('Status', `${detail.old_status || '—'} → ${detail.new_status || '—'}`);
  if (detail.action && detail.count !== undefined) show('Bulk', `${detail.action} × ${detail.count}`);
  if (detail.title) show('Title', detail.title);
  if (detail.segment) show('Segment', detail.segment);
  if (detail.new_tags) show('Tags', (detail.new_tags || []).join(', ') || 'none');
  if (detail.new_follow_up_date !== undefined && detail.new_follow_up_date !== null) show('Follow-up', fmtDate(detail.new_follow_up_date));
  if (detail.note) show('Note', detail.note);
  if (detail.reason) show('Reason', detail.reason);
  if (detail.new?.code) show('Coupon', detail.new.code);
  if (detail.old?.code && !detail.new?.code) show('Coupon', detail.old.code);
  if (detail.new?.title && detail.table === 'cms_content') show('CMS', `${detail.new.kind || ''} ${detail.new.title}`.trim());
  if (detail.new?.key) show('Setting', detail.new.key);
  if (detail.new?.status && detail.table) show('Status', `${detail.old?.status || '—'} → ${detail.new.status}`);
  return parts.join(' • ');
}

function AuditLogView({ onOpen360 }) {
  const [rows, setRows] = useState([]);
  const [actions, setActions] = useState([]);
  const [total, setTotal] = useState(0);
  const [action, setAction] = useState('');
  const [search, setSearch] = useState('');
  const [from, setFrom] = useState('');
  const [to, setTo] = useState('');
  const [page, setPage] = useState(0);
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState('');
  const [expanded, setExpanded] = useState(null);
  const PAGE = 50;

  const load = useCallback(async () => {
    setLoading(true);
    setErr('');
    try {
      const { data, error } = await supabase.rpc('admin_audit_log_list', {
        p_action: action || null,
        p_search: search.trim() || null,
        p_from: from || null,
        p_to: to || null,
        p_limit: PAGE,
        p_offset: page * PAGE,
      });
      if (error) throw error;
      setRows(data?.rows || []);
      setTotal(Number(data?.total || 0));
      if ((data?.actions || []).length) setActions(data.actions);
    } catch (e) {
      setErr(e.message || 'Could not load the audit log.');
    } finally {
      setLoading(false);
    }
  }, [action, search, from, to, page]);

  useEffect(() => { load(); }, [load]);

  const totalPages = Math.max(1, Math.ceil(total / PAGE));

  return (
    <div className="space-y-4">
      <div className={cardCls + ' space-y-3'}>
        <p className={`text-[12px] font-semibold ${subText}`}>
          Every admin action is recorded here — when it happened, which student or item it affected, and what changed (old → new where available).
        </p>
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-2">
          <label className="space-y-1">
            <span className={`${labelCls} ${subText}`}>Action type</span>
            <select className={inputCls} value={action} onChange={(e) => { setAction(e.target.value); setPage(0); }}>
              <option value="">All actions</option>
              {actions.map((a) => (
                <option key={a.action} value={a.action}>{ACTION_LABELS[a.action] || a.action} ({a.count})</option>
              ))}
            </select>
          </label>
          <label className="space-y-1">
            <span className={`${labelCls} ${subText}`}>Search student / text</span>
            <span className="relative block">
              <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-[#64748B]" />
              <input className={inputCls + ' !pl-9'} placeholder="Name, email or keyword" value={search} onChange={(e) => { setSearch(e.target.value); setPage(0); }} />
            </span>
          </label>
          <label className="space-y-1">
            <span className={`${labelCls} ${subText}`}>From date</span>
            <input type="date" className={inputCls} value={from} onChange={(e) => { setFrom(e.target.value); setPage(0); }} />
          </label>
          <label className="space-y-1">
            <span className={`${labelCls} ${subText}`}>To date</span>
            <input type="date" className={inputCls} value={to} onChange={(e) => { setTo(e.target.value); setPage(0); }} />
          </label>
        </div>
        <p className={`text-[12px] font-bold ${subText}`}>{total} entr{total === 1 ? 'y' : 'ies'} • Page {page + 1} of {totalPages}</p>
      </div>

      {err && <div className={cardCls}><p className="text-sm font-bold text-[#DC2626]">{err}</p></div>}
      {loading && <div className={cardCls}><p className={`text-sm font-semibold ${subText}`}>Loading audit log…</p></div>}
      {!loading && !rows.length && !err && (
        <div className={cardCls}>
          <p className={`text-sm ${subText}`}>No audit entries match these filters yet. Admin actions you take (pass grant, points, notification, coupon, CMS, support reply, payment approval) will appear here.</p>
        </div>
      )}

      <div className="space-y-2">
        {rows.map((r) => {
          const summary = detailSummary(r.detail);
          const targetId = r.detail?.user_id;
          return (
            <div key={r.id} className={cardCls + ' !p-3.5 space-y-1.5'}>
              <div className="flex flex-wrap items-start justify-between gap-2">
                <p className={`flex items-center gap-2 text-[13px] font-extrabold ${mainText}`}>
                  <History className="w-4 h-4 text-[#EA580C] shrink-0" />
                  {ACTION_LABELS[r.action] || r.action}
                </p>
                <p className={`text-[11px] font-bold ${subText}`}>{fmtDateTime(r.created_at)}</p>
              </div>
              {(r.target_name || r.target_email) && (
                <p className={`text-[12px] ${subText}`}>
                  Student:{' '}
                  {targetId ? (
                    <button type="button" className="font-extrabold text-[#EA580C] dark:text-[#FB923C] cursor-pointer hover:underline" onClick={() => onOpen360?.(targetId, r.target_name || r.target_email || 'User')}>
                      {r.target_name || r.target_email}
                    </button>
                  ) : (
                    <b>{r.target_name || r.target_email}</b>
                  )}
                  {r.target_name && r.target_email ? ` • ${r.target_email}` : ''}
                </p>
              )}
              {summary && <p className={`text-[12px] font-semibold ${mainText} break-words`}>{summary}</p>}
              <button type="button" className="text-[11px] font-extrabold text-[#EA580C] dark:text-[#FB923C] cursor-pointer hover:underline" onClick={() => setExpanded(expanded === r.id ? null : r.id)}>
                {expanded === r.id ? 'Hide full detail' : 'Show full detail'}
              </button>
              {expanded === r.id && (
                <pre className="overflow-x-auto rounded-xl bg-[#F8FAFC] dark:bg-[#0B0E14] border border-[#DFE3E8] dark:border-[#252B3B] p-3 text-[11px] whitespace-pre-wrap break-words">{JSON.stringify(r.detail, null, 2)}</pre>
              )}
            </div>
          );
        })}
      </div>

      {totalPages > 1 && (
        <div className="flex items-center justify-between gap-2">
          <button type="button" className={ghostCls} disabled={page === 0} onClick={() => setPage((p) => Math.max(0, p - 1))}>Previous</button>
          <span className={`text-[12px] font-bold ${subText}`}>Page {page + 1} of {totalPages}</span>
          <button type="button" className={ghostCls} disabled={page + 1 >= totalPages} onClick={() => setPage((p) => p + 1)}>Next</button>
        </div>
      )}
    </div>
  );
}

export default function AdminBatch1View({ view, onOpen360, setMsg }) {
  if (view === 'auditlog') return <AuditLogView onOpen360={onOpen360} />;
  return <RetentionView onOpen360={onOpen360} setMsg={setMsg} />;
}

// --- Admin notes / tags / follow-up inside the 360 profile -------------------
const PRESET_TAGS = ['VIP', 'Payment Issue', 'Follow-up', 'At Risk', 'Topper', 'Support Open'];

export function AdminNotesCard({ userId }) {
  const [note, setNote] = useState('');
  const [tags, setTags] = useState([]);
  const [followUp, setFollowUp] = useState('');
  const [customTag, setCustomTag] = useState('');
  const [updatedAt, setUpdatedAt] = useState(null);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState('');

  const load = useCallback(async () => {
    if (!userId) return;
    setLoading(true);
    try {
      const { data, error } = await supabase.rpc('admin_user_note_get', { p_user_id: userId });
      if (error) throw error;
      setNote(data?.note || '');
      setTags(data?.tags || []);
      setFollowUp(data?.follow_up_date || '');
      setUpdatedAt(data?.updated_at || null);
    } catch (e) {
      setMsg(`Error: ${e.message}`);
    } finally {
      setLoading(false);
    }
  }, [userId]);

  useEffect(() => { setMsg(''); load(); }, [load]);

  const toggleTag = (t) => setTags((prev) => (prev.includes(t) ? prev.filter((x) => x !== t) : [...prev, t]));

  const save = async () => {
    setBusy(true);
    setMsg('');
    try {
      const { data, error } = await supabase.rpc('admin_user_note_save', {
        p_user_id: userId,
        p_note: note,
        p_tags: tags,
        p_follow_up_date: followUp || null,
      });
      if (error) throw error;
      setNote(data?.note || '');
      setTags(data?.tags || []);
      setFollowUp(data?.follow_up_date || '');
      setUpdatedAt(data?.updated_at || null);
      setMsg(followUp ? `Saved. Follow-up on ${fmtDate(followUp)} will appear in Expiry, Checkouts & Follow-ups.` : 'Admin note saved.');
    } catch (e) {
      setMsg(`Error: ${e.message}`);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="rounded-2xl border border-[#F59E0B] bg-amber-50/70 dark:bg-[#241A08] p-3.5 space-y-3">
      <p className={`${labelCls} text-[#B45309] dark:text-[#FBBF24] flex items-center gap-1.5`}>
        <Tag className="w-4 h-4" />Admin Notes, Tags &amp; Follow-up (only you can see this)
      </p>
      {loading ? (
        <p className={`text-xs font-semibold ${subText}`}>Loading admin notes…</p>
      ) : (
        <>
          <div className="flex flex-wrap gap-1.5">
            {[...new Set([...PRESET_TAGS, ...tags])].map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => toggleTag(t)}
                className={`min-h-[32px] rounded-full px-3 py-1 text-[11px] font-extrabold cursor-pointer ${tags.includes(t) ? 'bg-[#EA580C] text-white rp-keep-white' : 'bg-white dark:bg-[#1C2230] text-[#475569] dark:text-[#CBD5E1] border border-[#DFE3E8] dark:border-[#2A3347]'}`}
              >
                {t}
              </button>
            ))}
          </div>
          <div className="flex gap-2">
            <input
              className={inputCls + ' !py-2'}
              placeholder="Custom tag (e.g. YouTuber, Batch A)"
              value={customTag}
              onChange={(e) => setCustomTag(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && customTag.trim()) {
                  if (!tags.includes(customTag.trim())) setTags((prev) => [...prev, customTag.trim()]);
                  setCustomTag('');
                }
              }}
            />
            <button
              type="button"
              className={ghostCls + ' shrink-0'}
              disabled={!customTag.trim()}
              onClick={() => {
                if (!tags.includes(customTag.trim())) setTags((prev) => [...prev, customTag.trim()]);
                setCustomTag('');
              }}
            >
              Add Tag
            </button>
          </div>
          <textarea
            className={inputCls}
            rows={3}
            placeholder="Private admin note about this student (payment discussion, promise made, anything to remember)…"
            value={note}
            onChange={(e) => setNote(e.target.value)}
          />
          <div className="flex flex-wrap items-end gap-2">
            <label className="space-y-1">
              <span className={`${labelCls} ${subText}`}>Follow-up date</span>
              <input type="date" className={inputCls + ' !w-auto'} value={followUp || ''} onChange={(e) => setFollowUp(e.target.value)} />
            </label>
            {followUp && (
              <button type="button" className={ghostCls} onClick={() => setFollowUp('')}>Clear Date</button>
            )}
            <button type="button" className={btnCls} disabled={busy} onClick={save}>
              {busy ? 'Saving…' : 'Save Note'}
            </button>
          </div>
          {updatedAt && <p className={`text-[11px] ${subText}`}>Last updated {fmtDateTime(updatedAt)}</p>}
          {msg && <p className="text-xs font-bold text-[#16A34A] dark:text-[#4ADE80]">{msg}</p>}
        </>
      )}
    </div>
  );
}

// --- User 360 report export (CSV + print-friendly) ---------------------------
const csvCell = (v) => {
  const s = v === null || v === undefined ? '' : String(v);
  return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
};
const csvRow = (arr) => arr.map(csvCell).join(',');

export async function exportUser360Csv(data) {
  const p = data?.profile || {};
  let adminNote = null;
  try {
    const { data: n } = await supabase.rpc('admin_user_note_get', { p_user_id: p.id });
    adminNote = n;
  } catch { /* export still works without the note */ }
  const lines = [];
  lines.push(csvRow(['RailwayPrep User 360 Report', new Date().toISOString()]));
  lines.push('');
  lines.push(csvRow(['Section', 'Field', 'Value']));
  const add = (section, field, value) => lines.push(csvRow([section, field, value]));
  add('Profile', 'Name', p.full_name);
  add('Profile', 'Email', p.email);
  add('Profile', 'Phone', p.phone);
  add('Profile', 'Joined', p.created_at);
  add('Profile', 'Last sign-in', data?.auth?.last_sign_in_at);
  add('Profile', 'Last active', data?.presence?.last_seen);
  add('Profile', 'Pass plan', p.pass_pro_plan);
  add('Profile', 'Pass Pro active', p.is_pass_pro ? 'Yes' : 'No');
  add('Profile', 'Pass expires', p.pass_pro_expires_at);
  add('Profile', 'Paid until (ad-free)', p.paid_until);
  add('Profile', 'Wallet balance (INR)', p.wallet_balance_inr);
  add('Profile', 'Points balance', data?.points);
  add('Profile', 'RRB zone', p.rrb_zone);
  add('Profile', 'Category', p.category);
  add('Profile', 'Target exam', p.target_exam);
  add('Profile', 'Exam preferences', (p.exam_preferences || []).join('; '));
  add('Referral', 'Own referral code', p.referral_code);
  add('Referral', 'Invited by', data?.inviter ? `${data.inviter.full_name || ''} <${data.inviter.email || ''}>` : 'Direct join');
  add('Referral', 'Total invites', data?.referral_stats?.total_invites);
  add('Referral', 'Invites became PRO', data?.referral_stats?.pro_invites);
  add('Referral', 'Active invites (7d)', data?.referral_stats?.active_invites);
  add('Tests', 'Total attempts', data?.attempt_stats?.attempts);
  add('Tests', 'Avg accuracy %', data?.attempt_stats?.avg_accuracy);
  add('Tests', 'Best score %', data?.attempt_stats?.best_score_pct);
  add('Tests', 'Streak days', data?.study_state?.streak_days);
  if (adminNote) {
    add('Admin note (private)', 'Note', adminNote.note);
    add('Admin note (private)', 'Tags', (adminNote.tags || []).join('; '));
    add('Admin note (private)', 'Follow-up date', adminNote.follow_up_date);
  }
  lines.push('');
  lines.push(csvRow(['Payments', 'Date', 'Amount (INR)', 'Status', 'Plan', 'Method', 'Reference']));
  (data?.payments || []).forEach((x) => lines.push(csvRow(['', x.created_at, x.amount, x.status, x.plan_key, x.payment_method, x.utr_or_payment_id])));
  lines.push('');
  lines.push(csvRow(['Recent tests', 'Date', 'Test', 'Score', 'Total marks', 'Accuracy %']));
  (data?.recent_attempts || []).forEach((x) => lines.push(csvRow(['', x.created_at, x.test_title || x.test_id, x.score, x.total_marks, x.accuracy])));
  lines.push('');
  lines.push(csvRow(['Invited users', 'Name', 'Email', 'Joined', 'PRO', 'Tests']));
  (data?.invited_users || []).forEach((x) => lines.push(csvRow(['', x.full_name, x.email, x.created_at, x.is_pass_pro ? 'Yes' : 'No', x.attempts])));
  lines.push('');
  lines.push(csvRow(['Support tickets', 'Date', 'Subject', 'Status']));
  (data?.tickets || []).forEach((x) => lines.push(csvRow(['', x.created_at, x.subject, x.status])));
  lines.push('');
  lines.push(csvRow(['Activity timeline', 'Date', 'Type', 'Title', 'Detail']));
  (data?.timeline || []).forEach((x) => lines.push(csvRow(['', x.at, x.kind, x.title, x.detail])));

  const blob = new Blob(['\uFEFF' + lines.join('\n')], { type: 'text/csv;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  const safeName = String(p.full_name || p.email || 'user').replace(/[^a-z0-9]+/gi, '-').toLowerCase();
  a.href = url;
  a.download = `railwayprep-user360-${safeName}-${new Date().toISOString().slice(0, 10)}.csv`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
  return true;
}

const esc = (v) => String(v ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

export function printUser360(data) {
  const p = data?.profile || {};
  const w = window.open('', '_blank');
  if (!w) return false;
  const row = (k, v) => `<tr><td style="padding:6px 10px;border:1px solid #ddd;font-weight:700;width:220px">${esc(k)}</td><td style="padding:6px 10px;border:1px solid #ddd">${esc(v ?? '—')}</td></tr>`;
  const payments = (data?.payments || []).map((x) => `<tr><td style="padding:6px 10px;border:1px solid #ddd">${esc(fmtDateTime(x.created_at))}</td><td style="padding:6px 10px;border:1px solid #ddd">₹${esc(x.amount)}</td><td style="padding:6px 10px;border:1px solid #ddd">${esc(x.status)}</td><td style="padding:6px 10px;border:1px solid #ddd">${esc(x.plan_key || '')}</td></tr>`).join('');
  const timeline = (data?.timeline || []).slice(0, 60).map((x) => `<tr><td style="padding:6px 10px;border:1px solid #ddd">${esc(fmtDateTime(x.at))}</td><td style="padding:6px 10px;border:1px solid #ddd">${esc(x.kind)}</td><td style="padding:6px 10px;border:1px solid #ddd">${esc(x.title)}${x.detail ? ` — ${esc(x.detail)}` : ''}</td></tr>`).join('');
  w.document.write(`<!doctype html><html><head><title>User 360 Report — ${esc(p.full_name || p.email || 'Student')}</title></head>
<body style="font-family:Arial,sans-serif;color:#111;margin:32px">
<h1 style="margin:0">RailwayPrep — User 360 Report</h1>
<p style="color:#555">Generated ${esc(fmtDateTime(new Date().toISOString()))} (admin only)</p>
<h2>${esc(p.full_name || 'Student')}</h2>
<table style="border-collapse:collapse;width:100%">
${row('Email', p.email)}${row('Phone', p.phone)}${row('Joined', fmtDateTime(p.created_at))}
${row('Last sign-in', fmtDateTime(data?.auth?.last_sign_in_at))}${row('Last active', fmtDateTime(data?.presence?.last_seen))}
${row('Pass plan', `${p.pass_pro_plan || 'free'}${p.is_pass_pro ? ' (active)' : ''}`)}
${row('Pass expires', fmtDate(p.pass_pro_expires_at))}
${row('Wallet (INR)', p.wallet_balance_inr)}${row('Points', data?.points)}
${row('Referral code', p.referral_code)}
${row('Invited by', data?.inviter ? `${data.inviter.full_name || ''} <${data.inviter.email || ''}>` : 'Direct join')}
${row('Total invites', data?.referral_stats?.total_invites)}
${row('Tests attempted', data?.attempt_stats?.attempts)}
${row('Avg accuracy', data?.attempt_stats?.avg_accuracy != null ? `${data.attempt_stats.avg_accuracy}%` : '—')}
</table>
<h3>Payments</h3>
<table style="border-collapse:collapse;width:100%"><tr><th style="padding:6px 10px;border:1px solid #ddd;text-align:left">Date</th><th style="padding:6px 10px;border:1px solid #ddd;text-align:left">Amount</th><th style="padding:6px 10px;border:1px solid #ddd;text-align:left">Status</th><th style="padding:6px 10px;border:1px solid #ddd;text-align:left">Plan</th></tr>${payments || '<tr><td colspan="4" style="padding:6px 10px;border:1px solid #ddd">No payments</td></tr>'}</table>
<h3>Activity Timeline (latest 60)</h3>
<table style="border-collapse:collapse;width:100%"><tr><th style="padding:6px 10px;border:1px solid #ddd;text-align:left">Date</th><th style="padding:6px 10px;border:1px solid #ddd;text-align:left">Type</th><th style="padding:6px 10px;border:1px solid #ddd;text-align:left">Activity</th></tr>${timeline || '<tr><td colspan="3" style="padding:6px 10px;border:1px solid #ddd">No activity recorded</td></tr>'}</table>
<script>window.onload=function(){window.print()}</script>
</body></html>`);
  w.document.close();
  return true;
}
