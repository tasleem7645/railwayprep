import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Award, BadgeCheck, CheckCircle2, ClipboardCheck, Crown, Flag, Gift,
  History, Search, ShieldCheck, Sparkles, Star, Trophy, UserCheck, XCircle,
} from 'lucide-react';
import { supabase } from '../lib/supabaseClient';
import ContributorRoleBadge from './ContributorRoleBadge';
import { ROLE_LADDER, contributorRoleFromKey } from '../utils/contributorRole';

const cardCls = 'rounded-2xl bg-white dark:bg-[#141822] border border-[#DFE3E8] dark:border-[#252B3B] p-4 sm:p-5 shadow-xs';
const inputCls = 'w-full rounded-xl border border-[#DFE3E8] dark:border-[#2A3347] bg-[#FAF9F6] dark:bg-[#0B0E14] px-3.5 py-2.5 text-sm text-[#111827] dark:text-[#F8FAFC] outline-none focus:border-[#EA580C]';
const btnCls = 'min-h-[42px] rounded-xl bg-[#EA580C] hover:bg-[#C24E0A] px-4 py-2 text-sm font-extrabold text-white cursor-pointer disabled:opacity-50 transition-colors';
const ghostCls = 'min-h-[40px] rounded-xl bg-[#FAF9F6] dark:bg-[#1C2230] border border-[#DFE3E8] dark:border-[#2A3347] px-4 py-2 text-[13px] font-bold text-[#111827] dark:text-[#E2E8F0] hover:border-[#EA580C] cursor-pointer disabled:opacity-50 transition-colors';

export const DEMO_CONTRIBUTOR_PANEL = {
  role: 'trusted_contributor',
  role_label: 'Trusted Contributor',
  badge: 'Shift Hero',
  approved: 28,
  pending: 3,
  rejected: 1,
  duplicates: 2,
  submitted: 34,
  shifts_helped: 6,
  points_earned: 280,
  points_balance: 180,
  next_threshold: 50,
  next_label: 'Shift Champion badge',
  next_remaining: 22,
  can_pre_review: true,
  pre_reviews_done: 14,
  badges: [
    { badge_key: 'first_contributor', badge_label: 'First Contributor' },
    { badge_key: 'active_contributor', badge_label: 'Active Contributor' },
    { badge_key: 'question_star', badge_label: 'Question Star' },
    { badge_key: 'shift_hero', badge_label: 'Shift Hero' },
    { badge_key: 'trusted_contributor', badge_label: 'Trusted Contributor' },
  ],
  role_history: [
    { role: 'contributor', role_label: 'Contributor', source: 'automatic', granted_at: new Date().toISOString() },
    { role: 'question_star', role_label: 'Question Star', source: 'automatic', granted_at: new Date().toISOString() },
    { role: 'shift_hero', role_label: 'Shift Hero', source: 'automatic', granted_at: new Date().toISOString() },
    { role: 'trusted_contributor', role_label: 'Trusted Contributor', source: 'admin', granted_at: new Date().toISOString() },
  ],
  items: [],
};

export const DEMO_TRUSTED_QUEUE = [
  {
    id: 'demo-q1',
    contributor_name: 'Priya Singh',
    contributor_role: 'question_star',
    contributor_badge: 'Question Star',
    exam: 'RRB ALP',
    exam_date: new Date().toISOString().slice(0, 10),
    shift: 'Shift 1',
    subject: 'Maths',
    topic: 'Percentage',
    question_text: 'Sample preview: A number increases by 20% and then decreases by 20%. What is the net percentage change?',
    options: ['No change', '4% decrease', '4% increase', '2% decrease'],
    correct_option: 1,
    explanation: 'Net factor = 1.2 × 0.8 = 0.96.',
    possible_duplicates: 1,
    duplicate_candidates: [
      { id: 'demo-dup1', question: 'A number is increased by 20 percent and then decreased by 20 percent…', status: 'approved', shift: 'Shift 1', subject: 'Maths', similarity: 0.86 },
    ],
    pre_review_count: 1,
    created_at: new Date().toISOString(),
  },
];

function Stat({ label, value, sub }) {
  return (
    <div className={cardCls + ' text-center'}>
      <p className="text-[11px] font-black uppercase tracking-wide text-[#EA580C]">{label}</p>
      <p className="mt-1 text-xl font-black text-[#111827] dark:text-[#F8FAFC] tabular-nums">{value ?? '—'}</p>
      {sub ? <p className="text-[12px] text-[#64748B] dark:text-[#94A3B8] mt-0.5">{sub}</p> : null}
    </div>
  );
}

export function ContributorDashboardPanel({ profile = null, demo = false, onOpenTrusted = null }) {
  const [panel, setPanel] = useState(demo ? DEMO_CONTRIBUTOR_PANEL : null);
  const [msg, setMsg] = useState('');

  const load = useCallback(async () => {
    if (demo || !profile) return;
    const { data, error } = await supabase.rpc('get_my_contributor_panel');
    if (error) { console.error('Contributor panel load failed:', error); setMsg('Your contributor panel could not be loaded right now. Please try again.'); }
    else setPanel(data);
  }, [demo, profile]);

  useEffect(() => { load(); }, [load]);

  if (!profile && !demo) {
    return (
      <div className={cardCls}>
        <p className="text-sm text-[#475569] dark:text-[#94A3B8]">Sign in to see your persistent contributor role, badges, rewards and future role progress.</p>
      </div>
    );
  }
  if (!panel) return <div className={cardCls}><p className="text-sm text-[#475569] dark:text-[#94A3B8]">Loading your contributor panel…</p></div>;

  const role = contributorRoleFromKey(panel.role);
  const progress = panel.next_threshold
    ? Math.min(100, Math.round((Number(panel.approved || 0) / Number(panel.next_threshold)) * 100))
    : 100;

  return (
    <section className="space-y-4">
      {msg ? (
        <p className="rounded-xl bg-orange-50/80 dark:bg-orange-950/35 border border-orange-200 dark:border-orange-800/60 px-4 py-3 text-sm font-bold text-[#9A3412] dark:text-[#FDBA74]">
          {msg}
        </p>
      ) : null}
      <div className={`rp-keep-dark rounded-2xl border p-5 shadow-sm ${role.panelClass}`}>
        <p className="text-[11px] font-black uppercase tracking-widest opacity-85">My Community Role • Persistent</p>
        <div className="mt-2 flex flex-wrap items-center gap-2">
          <h2 className="font-display text-2xl font-black text-white">{panel.role_label}</h2>
          <ContributorRoleBadge role={panel.role} badge={panel.badge} />
        </div>
        <p className="mt-2 max-w-2xl text-sm text-white/90">{role.description}</p>
        <div className="mt-4 grid grid-cols-2 gap-3 text-sm sm:grid-cols-4">
          <div><p className="opacity-75 text-xs">Current badge</p><p className="font-black">{panel.badge}</p></div>
          <div><p className="opacity-75 text-xs">Approved</p><p className="font-black">{panel.approved} questions</p></div>
          <div><p className="opacity-75 text-xs">Points earned</p><p className="font-black">{panel.points_earned} pts</p></div>
          <div><p className="opacity-75 text-xs">Shifts helped</p><p className="font-black">{panel.shifts_helped}</p></div>
        </div>
        {panel.can_pre_review && onOpenTrusted ? (
          <button type="button" className="mt-4 min-h-[40px] rounded-xl bg-white px-4 py-2 text-xs font-extrabold text-[#111827] cursor-pointer" onClick={onOpenTrusted}>
            <ClipboardCheck className="mr-1.5 inline h-4 w-4 text-[#EA580C]" /> Open Trusted Review Panel
          </button>
        ) : null}
      </div>

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Stat label="Submitted" value={panel.submitted} sub={`${panel.pending} pending`} />
        <Stat label="Approved" value={panel.approved} sub={`${panel.duplicates} duplicates`} />
        <Stat label="Points Balance" value={panel.points_balance} sub="100 pts = 7 days Pass Pro" />
        <Stat label="Pre-reviews" value={panel.pre_reviews_done} sub={panel.can_pre_review ? 'Trusted access active' : 'Unlock with trusted role'} />
      </div>

      <div className={cardCls}>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="font-extrabold text-[#111827] dark:text-[#F8FAFC] flex items-center gap-2"><Trophy className="h-5 w-5 text-[#EA580C]" /> Future Role Progress</h3>
          <span className="text-[12px] font-extrabold text-[#64748B] dark:text-[#94A3B8]">
            {panel.next_threshold ? `${panel.next_remaining} more approved for ${panel.next_label}` : 'Highest badge milestone reached'}
          </span>
        </div>
        <div className="mt-3 h-2.5 overflow-hidden rounded-full bg-[#E2E8F0] dark:bg-[#252B3B]" aria-label={`Progress ${progress}%`}>
          <div className="h-full rounded-full bg-[#16A34A]" style={{ width: `${progress}%` }} />
        </div>
        <div className="mt-4 grid gap-2.5 sm:grid-cols-2 lg:grid-cols-5">
          {ROLE_LADDER.map((step) => {
            const earned = step.threshold != null
              ? Number(panel.approved || 0) >= step.threshold
              : panel.role === step.role || (panel.role_history || []).some((r) => r.role === step.role && !r.revoked_at);
            return (
              <div
                key={step.role}
                className={`rounded-xl border p-3 ${
                  earned
                    ? 'border-emerald-200 dark:border-emerald-800/70 bg-emerald-50/70 dark:bg-emerald-950/35'
                    : 'border-[#DFE3E8] dark:border-[#252B3B] bg-[#FAF9F6] dark:bg-[#0B0E14]'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <ContributorRoleBadge role={step.role} short />
                  {earned ? (
                    <CheckCircle2 className="h-4 w-4 text-[#16A34A]" />
                  ) : (
                    <span className="text-[10px] font-black uppercase text-[#64748B] dark:text-[#94A3B8]">Locked</span>
                  )}
                </div>
                <p className="mt-2 text-[13px] font-extrabold text-[#111827] dark:text-[#F8FAFC]">{step.label}</p>
                <p className="text-[12px] text-[#64748B] dark:text-[#94A3B8]">{step.detail}</p>
              </div>
            );
          })}
        </div>
        <p className="mt-3 text-[12px] leading-relaxed text-[#64748B] dark:text-[#94A3B8]">
          Automatic roles stay with your account for future exams. Trusted Contributor and Community Moderator Candidate are granted by admin after consistent, accurate contributions.
        </p>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <div className={cardCls}>
          <h3 className="font-extrabold text-[#111827] dark:text-[#F8FAFC] flex items-center gap-2"><Award className="h-5 w-5 text-[#EA580C]" /> My Badges</h3>
          <div className="mt-3 flex flex-wrap gap-2">
            {(panel.badges || []).map((badge) => (
              <span
                key={badge.badge_key}
                className="inline-flex items-center gap-1.5 rounded-full border border-orange-200 dark:border-orange-800/70 bg-orange-50/70 dark:bg-orange-950/35 px-3 py-1.5 text-[12px] font-extrabold text-[#EA580C] dark:text-[#FB923C]"
              >
                <Star className="h-3.5 w-3.5" /> {badge.badge_label}
              </span>
            ))}
            {!panel.badges?.length ? <p className="text-sm text-[#64748B] dark:text-[#94A3B8]">Your first approved question will unlock the First Contributor badge.</p> : null}
          </div>
        </div>
        <div className={cardCls}>
          <h3 className="font-extrabold text-[#111827] dark:text-[#F8FAFC] flex items-center gap-2"><History className="h-5 w-5 text-[#EA580C]" /> Role History</h3>
          <div className="mt-3 space-y-2">
            {(panel.role_history || []).map((item, index) => (
              <div
                key={`${item.role}-${item.granted_at}-${index}`}
                className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-[#FAF9F6] dark:bg-[#0B0E14] border border-[#DFE3E8] dark:border-[#252B3B] px-3 py-2.5"
              >
                <ContributorRoleBadge role={item.role} short />
                <span className="text-[12px] font-semibold text-[#64748B] dark:text-[#94A3B8]">
                  {item.source === 'admin' ? 'Admin granted' : 'Automatically earned'}
                  {item.revoked_at ? ' • Revoked' : ''}
                </span>
              </div>
            ))}
            {!panel.role_history?.length ? <p className="text-sm text-[#64748B] dark:text-[#94A3B8]">No role earned yet.</p> : null}
          </div>
        </div>
      </div>
    </section>
  );
}

export function TrustedReviewPanel({ demo = false }) {
  const [queue, setQueue] = useState(demo ? DEMO_TRUSTED_QUEUE : []);
  const [notes, setNotes] = useState({});
  const [duplicateOf, setDuplicateOf] = useState({});
  const [msg, setMsg] = useState('');
  const [busy, setBusy] = useState('');

  const load = useCallback(async () => {
    if (demo) return;
    const { data, error } = await supabase.rpc('trusted_list_shift_questions', { p_limit: 50 });
    if (error) { console.error('Trusted review queue load failed:', error); setMsg('The review queue could not be loaded right now. Please try again.'); }
    else setQueue(Array.isArray(data) ? data : []);
  }, [demo]);

  useEffect(() => { load(); }, [load]);

  const review = async (item, action) => {
    if (demo) {
      setMsg('Sample preview: in the live panel this pre-review is sent to admin. Final approval remains with admin.');
      return;
    }
    setBusy(`${item.id}:${action}`); setMsg('');
    const { data, error } = await supabase.rpc('trusted_pre_review_shift_question', {
      p_question_id: item.id,
      p_action: action,
      p_duplicate_of: action === 'report_duplicate' ? (duplicateOf[item.id] || item.duplicate_candidates?.[0]?.id || null) : null,
      p_note: notes[item.id] || '',
    });
    setBusy('');
    if (error) { console.error('Trusted pre-review failed:', error); setMsg('Your pre-review could not be sent right now. Please try again.'); }
    else {
      setMsg(data?.message || 'Pre-review sent to admin.');
      load();
    }
  };

  return (
    <section className="space-y-4">
      <div className="rp-keep-dark rounded-2xl border border-[#2A303E] bg-gradient-to-r from-[#181B22] to-[#242936] p-5 text-white shadow-sm">
        <p className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/20 border border-emerald-400/40 px-2.5 py-0.5 text-[10.5px] font-black uppercase tracking-wider text-[#4ADE80]">
          Trusted Panel • Pre-Review Access
        </p>
        <h2 className="mt-2 font-display text-2xl font-black text-white">Pre-review Shift Questions</h2>
        <p className="mt-1.5 max-w-2xl text-sm text-slate-300">
          Check accuracy, clarity and possible duplicates. You can recommend an action or report a duplicate; final approval remains with admin.
        </p>
      </div>
      {msg ? (
        <p className="rounded-xl bg-orange-50/80 dark:bg-orange-950/35 border border-orange-200 dark:border-orange-800/60 px-4 py-3 text-sm font-bold text-[#9A3412] dark:text-[#FDBA74]">
          {msg}
        </p>
      ) : null}
      {queue.map((item) => (
        <article key={item.id} className={cardCls + ' space-y-3'}>
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-[11px] font-black uppercase text-[#EA580C]">
              {item.exam} • {item.shift} • {item.subject}{item.topic ? ` • ${item.topic}` : ''}
            </span>
            <ContributorRoleBadge role={item.contributor_role} badge={item.contributor_badge} short />
            {Number(item.possible_duplicates) > 0 ? (
              <span className="rounded-full bg-red-50 dark:bg-red-950/50 border border-red-200 dark:border-red-800/70 px-2.5 py-0.5 text-[11px] font-black text-[#B91C1C] dark:text-[#FCA5A5]">
                {item.possible_duplicates} possible duplicate{item.possible_duplicates === 1 ? '' : 's'}
              </span>
            ) : null}
          </div>
          <p className="whitespace-pre-wrap font-bold text-[#111827] dark:text-[#F8FAFC]">{item.question_text}</p>
          {item.photo_data ? <img src={item.photo_data} alt="Submitted question" className="max-h-56 rounded-xl border border-[#DFE3E8] dark:border-[#252B3B]" /> : null}
          {(item.options || []).length ? (
            <ol className="grid gap-2 sm:grid-cols-2">
              {item.options.map((option, index) => (
                <li
                  key={index}
                  className={`rounded-xl border px-3 py-2.5 text-sm font-semibold ${
                    item.correct_option === index
                      ? 'border-[#16A34A] bg-emerald-50 dark:bg-emerald-950/50 text-[#15803D] dark:text-[#4ADE80]'
                      : 'border-[#DFE3E8] dark:border-[#252B3B] bg-[#FAF9F6] dark:bg-[#0B0E14] text-[#111827] dark:text-[#E2E8F0]'
                  }`}
                >
                  {'ABCD'[index]}. {option}
                </li>
              ))}
            </ol>
          ) : null}
          {item.explanation ? <p className="text-sm text-[#475569] dark:text-[#94A3B8]">{item.explanation}</p> : null}
          <p className="text-[12px] text-[#64748B] dark:text-[#94A3B8]">
            Submitted by {item.contributor_name} • {item.pre_review_count || 0} pre-review(s)
          </p>

          {(item.duplicate_candidates || []).length ? (
            <div className="rounded-xl border border-red-200 dark:border-red-800/60 bg-red-50/60 dark:bg-red-950/25 p-3">
              <p className="text-[12px] font-black uppercase text-[#B91C1C] dark:text-[#FCA5A5] flex items-center gap-1.5">
                <Flag className="h-4 w-4" /> Possible duplicates
              </p>
              <div className="mt-2 space-y-2">
                {item.duplicate_candidates.map((candidate) => (
                  <label
                    key={candidate.id}
                    className="flex gap-2.5 rounded-xl bg-white dark:bg-[#141822] border border-[#DFE3E8] dark:border-[#252B3B] px-3 py-2.5 text-[13px] text-[#334155] dark:text-[#CBD5E1]"
                  >
                    <input
                      type="radio"
                      name={`duplicate-${item.id}`}
                      className="mt-0.5 accent-[#EA580C]"
                      checked={(duplicateOf[item.id] || item.duplicate_candidates[0]?.id) === candidate.id}
                      onChange={() => setDuplicateOf({ ...duplicateOf, [item.id]: candidate.id })}
                    />
                    <span><strong>{Math.round(Number(candidate.similarity || 0) * 100)}% similar</strong> • {candidate.status} • {candidate.question}</span>
                  </label>
                ))}
              </div>
            </div>
          ) : null}

          <textarea
            className={inputCls}
            rows={2}
            placeholder="Pre-review note for admin (accuracy, clarity, answer or duplicate reason)"
            value={notes[item.id] || item.my_pre_review?.note || ''}
            onChange={(event) => setNotes({ ...notes, [item.id]: event.target.value })}
          />
          {item.my_pre_review ? (
            <p className="text-[12px] font-bold text-[#16A34A] dark:text-[#4ADE80]">
              Your current pre-review: {String(item.my_pre_review.action).replaceAll('_', ' ')}
            </p>
          ) : null}
          <div className="flex flex-wrap gap-2">
            <button type="button" className={btnCls} disabled={Boolean(busy)} onClick={() => review(item, 'recommend_approve')}>
              <CheckCircle2 className="mr-1 inline h-4 w-4" /> Recommend Approve
            </button>
            <button type="button" className={ghostCls} disabled={Boolean(busy)} onClick={() => review(item, 'needs_edit')}>Needs Edit</button>
            <button type="button" className={ghostCls} disabled={Boolean(busy) || !(item.duplicate_candidates || []).length} onClick={() => review(item, 'report_duplicate')}>
              <Flag className="mr-1 inline h-4 w-4" /> Report Duplicate
            </button>
            <button type="button" className={ghostCls} disabled={Boolean(busy)} onClick={() => review(item, 'recommend_reject')}>
              <XCircle className="mr-1 inline h-4 w-4" /> Recommend Reject
            </button>
          </div>
        </article>
      ))}
      {!queue.length ? (
        <div className={cardCls}><p className="text-sm text-[#64748B] dark:text-[#94A3B8]">No pending shift questions from other students right now.</p></div>
      ) : null}
    </section>
  );
}

export function AdminRoleManagementPanel({ setMsg = () => {} }) {
  const [rows, setRows] = useState([]);
  const [search, setSearch] = useState('');
  const [reason, setReason] = useState('');
  const [busy, setBusy] = useState('');

  const load = useCallback(async (term = '') => {
    const { data, error } = await supabase.rpc('admin_list_contributor_roles', { p_search: term });
    if (error) setMsg(`Error: ${error.message}`);
    else setRows(Array.isArray(data) ? data : []);
  }, [setMsg]);

  useEffect(() => { load(''); }, [load]);

  const candidates = useMemo(
    () => rows.filter((row) => Number(row.approved) >= 10 && !row.is_trusted),
    [rows],
  );

  const setRole = async (row, role, grant) => {
    setBusy(`${row.user_id}:${role}`);
    const { error } = await supabase.rpc('admin_set_contributor_role', {
      p_user_id: row.user_id,
      p_role: role,
      p_grant: grant,
      p_reason: reason,
    });
    setBusy('');
    if (error) setMsg(`Error: ${error.message}`);
    else {
      setMsg(`${grant ? 'Granted' : 'Revoked'} ${role === 'trusted_contributor' ? 'Trusted Contributor' : 'Community Moderator Candidate'} for ${row.name}.`);
      load(search);
    }
  };

  return (
    <section className="space-y-4">
      <div className="rp-keep-dark rounded-2xl border border-[#2A303E] bg-gradient-to-r from-[#181B22] to-[#252936] p-5 text-white shadow-sm">
        <p className="inline-flex items-center gap-1.5 rounded-full bg-[#EA580C]/20 border border-[#EA580C]/40 px-2.5 py-0.5 text-[11px] font-black uppercase tracking-wider text-[#FDBA74]">Admin Only • Community Roles</p>
        <h2 className="mt-2 font-display text-2xl font-black text-white">Contributor Roles &amp; Future Moderators</h2>
        <p className="mt-1.5 max-w-2xl text-sm text-[#CBD5E1]">
          Automatic Contributor, Question Star and Shift Hero roles are earned from approved questions.
          Only admin can grant or revoke Trusted Contributor and Community Moderator Candidate access.
        </p>
      </div>

      <div className="grid gap-3 lg:grid-cols-[1fr_1fr_auto]">
        <label className="relative block">
          <Search className="absolute left-3.5 top-3 h-5 w-5 text-[#7A8794]" />
          <input className={inputCls + ' pl-11'} placeholder="Search student name or email" value={search} onChange={(event) => setSearch(event.target.value)} />
        </label>
        <input className={inputCls} placeholder="Reason for grant / revoke (optional)" value={reason} onChange={(event) => setReason(event.target.value)} />
        <button type="button" className={btnCls} onClick={() => load(search)}>Search</button>
      </div>

      {candidates.length ? (
        <div className="rounded-2xl border border-[#86EFAC] dark:border-[#1E4631] bg-[#ECFDF5] dark:bg-[#0F2419] px-4 py-3 text-sm font-bold text-[#14532D] dark:text-[#4ADE80]">
          <Sparkles className="mr-1 inline h-4 w-4" />
          {candidates.length} trusted-role candidate{candidates.length === 1 ? '' : 's'} with 10+ approved questions.
        </div>
      ) : null}

      {rows.map((row) => (
        <article key={row.user_id} className={cardCls}>
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <h3 className="font-extrabold text-[#1C2733] dark:text-[#F8FAFC]">{row.name}</h3>
                <ContributorRoleBadge role={row.role} badge={row.badge} short />
                {Number(row.approved) >= 25 ? <Crown className="h-4 w-4 text-[#EA580C]" /> : null}
              </div>
              <p className="mt-1 break-all text-[13px] text-[#5B6570] dark:text-[#94A3B8]">{row.email}</p>
              <p className="mt-1 text-[13px] font-semibold text-[#33506E] dark:text-[#CBD5E1]">
                {row.approved} approved • {row.pending} pending • {row.points_earned} points earned • {row.pre_reviews_done} pre-reviews
              </p>
              <p className="text-[12px] text-[#64748B] dark:text-[#94A3B8]">Badge: {row.badge} • Exam: {row.target_exam || 'Not selected'}</p>
            </div>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                className={row.is_trusted ? ghostCls : btnCls}
                disabled={Boolean(busy)}
                onClick={() => setRole(row, 'trusted_contributor', !row.is_trusted)}
              >
                <BadgeCheck className="mr-1 inline h-4 w-4" />
                {row.is_trusted ? 'Revoke Trusted' : 'Grant Trusted'}
              </button>
              <button
                type="button"
                className={row.is_moderator_candidate ? ghostCls : btnCls}
                disabled={Boolean(busy)}
                onClick={() => setRole(row, 'community_moderator_candidate', !row.is_moderator_candidate)}
              >
                <ShieldCheck className="mr-1 inline h-4 w-4" />
                {row.is_moderator_candidate ? 'Revoke Moderator Candidate' : 'Grant Moderator Candidate'}
              </button>
            </div>
          </div>
          {(row.grants || []).length ? (
            <div className="mt-3 flex flex-wrap gap-2">
              {row.grants.slice(0, 6).map((grant, index) => (
                <span key={`${grant.role}-${grant.granted_at}-${index}`} className="rounded-full border border-[#DFE3E8] dark:border-[#2A3347] bg-[#F8FAFC] dark:bg-[#1C2230] px-2.5 py-1 text-[11px] font-bold text-[#33506E] dark:text-[#CBD5E1]">
                  {grant.role_label} • {grant.source}{grant.revoked_at ? ' • revoked' : ''}
                </span>
              ))}
            </div>
          ) : null}
        </article>
      ))}
      {!rows.length ? <div className={cardCls}><p className="text-sm text-[#5B6570] dark:text-[#94A3B8]">No contributors found yet. Approved shift-question contributors and role candidates will appear here.</p></div> : null}
      <p className="flex items-center gap-2 text-[12px] font-semibold text-[#5B6570] dark:text-[#94A3B8]">
        <UserCheck className="h-4 w-4 text-[#16A34A]" />
        Trusted access is limited to pre-review and duplicate reports. It does not grant admin, payment, user or final approval access.
      </p>
      <p className="flex items-center gap-2 text-[12px] font-semibold text-[#5B6570] dark:text-[#94A3B8]">
        <Gift className="h-4 w-4 text-[#EA580C]" />
        Earned badges and points remain with the student even if a trusted role is later revoked.
      </p>
    </section>
  );
}
