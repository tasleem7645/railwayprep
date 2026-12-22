import React, { useEffect, useMemo, useState } from 'react';
import { Trophy, Users, Crown, Gift, Bell, Flame, Moon, Sun, Languages, LifeBuoy, Ticket, Wallet, TrendingUp, Check, KeyRound, Lock, Eye, EyeOff } from 'lucide-react';
import { supabase } from '../lib/supabaseClient';
import { myGroupHistory } from '../utils/groupTest';
import { getStoredTheme, setTheme } from '../utils/theme';
import PassDaysRemaining from './PassDaysRemaining';
import PassTypeBadge from './PassTypeBadge';
import { passTypeFromKey } from '../utils/passType';

const card = 'rounded-2xl bg-white dark:bg-[#141822] border border-[#DFE3E8] dark:border-[#252B3B] shadow-xs p-4 sm:p-5';
const title = 'text-base font-extrabold text-[#102A43] dark:text-[#F8FAFC]';
const sub = 'text-[13px] text-[#5B6570] dark:text-slate-400 leading-relaxed';
const btn = 'min-h-[44px] px-4 rounded-xl bg-[#EA580C] hover:bg-[#C24E0A] text-white rp-keep-white text-sm font-bold cursor-pointer disabled:opacity-60 transition-colors';
const ghost = 'min-h-[44px] px-4 rounded-xl bg-white dark:bg-[#0B0E14] border border-[#DFE3E8] dark:border-[#252B3B] hover:border-[#EA580C]/50 text-sm font-bold text-[#102A43] dark:text-[#F8FAFC] cursor-pointer disabled:opacity-60 transition-colors';
const input = 'w-full min-h-[44px] rounded-xl border border-[#DFE3E8] dark:border-[#252B3B] px-3 text-sm text-[#102A43] dark:text-[#F8FAFC] bg-white dark:bg-[#0B0E14] placeholder-[#7A8794]';

export function ScoreGraph({ attempts = [] }) {
  const points = useMemo(() => [...attempts].reverse().slice(-12).map((a) => ({
    label: a.test_title || 'Test',
    pct: a.total_marks > 0 ? Math.max(0, Math.min(100, (Number(a.score) / Number(a.total_marks)) * 100)) : Number(a.accuracy) || 0,
    date: a.created_at,
  })), [attempts]);
  if (!points.length) return <div className={card}><div className={title}>Score Graph</div><p className={sub + ' mt-1'}>Attempt a mock test and your score trend will appear here.</p></div>;
  const max = Math.max(100, ...points.map((p) => p.pct));
  const coords = points.map((p, i) => `${points.length === 1 ? 150 : (i / (points.length - 1)) * 300},${90 - (p.pct / max) * 80}`).join(' ');
  const avg = Math.round(points.reduce((s, p) => s + p.pct, 0) / points.length);
  const best = Math.round(Math.max(...points.map((p) => p.pct)));
  return (
    <div className={card} aria-label="Score graph">
      <div className="flex items-center justify-between gap-2"><div className={title}>Score Graph</div><span className="text-xs font-black text-[#EA580C]">Last {points.length} tests</span></div>
      <div className="mt-2 flex flex-wrap gap-4 text-[13px] text-[#3D4A57] dark:text-slate-300"><span>Average <b className="text-[#102A43] dark:text-[#F8FAFC]">{avg}%</b></span><span>Best <b className="text-[#16A34A] dark:text-emerald-400">{best}%</b></span><span>Latest <b className="text-[#1D6FB8] dark:text-[#38BDF8]">{Math.round(points[points.length - 1].pct)}%</b></span></div>
      <svg viewBox="0 0 300 100" className="mt-3 w-full h-28" role="img" aria-label={`Score trend average ${avg} percent`}>
        {[25, 50, 75].map((y) => <line key={y} x1="0" x2="300" y1={90 - y * 0.8} y2={90 - y * 0.8} className="stroke-[#E3EAF2] dark:stroke-[#252B3B]" strokeDasharray="3 3" />)}
        <polyline points={coords} fill="none" className="stroke-[#EA580C]" strokeWidth="3" strokeLinejoin="round" strokeLinecap="round" />
        {points.map((p, i) => <circle key={i} cx={points.length === 1 ? 150 : (i / (points.length - 1)) * 300} cy={90 - (p.pct / max) * 80} r="4.5" className="fill-[#181B22] dark:fill-[#F8FAFC] stroke-white dark:stroke-[#141822]" strokeWidth="1.5" />)}
      </svg>
      <div className="flex justify-between text-[11px] text-[#5B6570] dark:text-slate-400"><span>{points[0].date ? new Date(points[0].date).toLocaleDateString('en-IN') : ''}</span><span>{points[points.length - 1].date ? new Date(points[points.length - 1].date).toLocaleDateString('en-IN') : ''}</span></div>
    </div>
  );
}

export function FriendsPanel({ onNavigateTab, onClose }) {
  const [history, setHistory] = useState(null);
  const [rank, setRank] = useState(null);
  useEffect(() => {
    let live = true;
    myGroupHistory().then((d) => live && setHistory(Array.isArray(d) ? d : [])).catch(() => live && setHistory([]));
    supabase.rpc('get_leaderboard', { p_period: 'weekly', p_limit: 100, p_zone: null, p_category: null, p_gender: null })
      .then(({ data }) => { if (live) setRank((Array.isArray(data) ? data : []).find((r) => r.is_me) || null); })
      .catch(() => live && setRank(null));
    return () => { live = false; };
  }, []);
  const wins = (history || []).filter((h) => h.my_rank === 1).length;
  const go = (tab) => { onClose?.(); onNavigateTab?.(tab); };
  return (
    <div className="space-y-4">
      <div className="grid grid-cols-3 gap-2.5">
        <div className={card}><Trophy className="w-5 h-5 text-[#EA580C]" /><div className="mt-2 text-lg font-extrabold text-[#102A43] dark:text-[#F8FAFC]">{history === null ? '…' : wins}</div><div className="text-xs text-[#5B6570] dark:text-slate-400">Group Wins</div></div>
        <div className={card}><Users className="w-5 h-5 text-[#1D6FB8] dark:text-[#38BDF8]" /><div className="mt-2 text-lg font-extrabold text-[#102A43] dark:text-[#F8FAFC]">{history === null ? '…' : history.length}</div><div className="text-xs text-[#5B6570] dark:text-slate-400">Group Tests</div></div>
        <div className={card}><TrendingUp className="w-5 h-5 text-[#16A34A] dark:text-emerald-400" /><div className="mt-2 text-lg font-extrabold text-[#102A43] dark:text-[#F8FAFC]">{rank ? `#${rank.rank}` : '—'}</div><div className="text-xs text-[#5B6570] dark:text-slate-400">My Weekly Rank</div></div>
      </div>
      <div className={card}>
        <div className={title}>Friends Group Test</div>
        <p className={sub + ' mt-1'}>Play the same test with friends, compare every detail, and track who has won how many times.</p>
        <div className="mt-3 flex flex-wrap gap-2">
          <button type="button" className={btn} onClick={() => go('group-test')}>Open Group Test</button>
          <button type="button" className={ghost} onClick={() => go('leaderboard')}>View Leaderboard</button>
        </div>
      </div>
      {history?.length > 0 && (
        <div className={card}><div className={title}>Recent Group Results</div>
          <div className="mt-3 space-y-2">{history.slice(0, 5).map((h) => (
            <div key={h.code} className="flex items-center justify-between gap-3 rounded-xl border border-[#DFE3E8] dark:border-[#252B3B] bg-[#F8FAFC] dark:bg-[#0B0E14] p-3">
              <div className="min-w-0"><div className="truncate text-sm font-bold text-[#102A43] dark:text-[#F8FAFC]">{h.test_title}</div><div className="text-xs text-[#5B6570] dark:text-slate-400">Winner: {h.winner_name || 'Pending'} · {h.submitted}/{h.members} submitted</div></div>
              <span className="shrink-0 rounded-full bg-[#EA580C]/10 dark:bg-[#EA580C]/20 px-2.5 py-1 text-xs font-black text-[#EA580C] dark:text-[#FF8A3D]">{h.my_rank ? `Rank #${h.my_rank}` : 'Not attempted'}</span>
            </div>))}
          </div>
        </div>
      )}
    </div>
  );
}

export function PointsPassExtras({ user, profile, hasPassPro, onRefreshProfile, onOpenPassPro, onClose }) {
  const [points, setPoints] = useState(null);
  const [ledger, setLedger] = useState([]);
  const [payments, setPayments] = useState([]);
  const [coupon, setCoupon] = useState('');
  const [note, setNote] = useState('');
  const [busy, setBusy] = useState(false);
  const load = async () => {
    if (!user?.id) return;
    const [b, l, p] = await Promise.all([
      supabase.rpc('get_my_points_balance'),
      supabase.from('points_ledger').select('delta,reason,created_at').order('created_at', { ascending: false }).limit(8),
      supabase.from('pass_pro_payments').select('id,amount,status,plan_key,created_at').eq('user_id', user.id).order('created_at', { ascending: false }).limit(8),
    ]);
    setPoints(typeof b.data === 'number' ? b.data : b.data?.balance ?? b.data?.points_balance ?? 0);
    setLedger(l.data || []); setPayments(p.data || []);
  };
  useEffect(() => { load(); }, [user?.id]);
  const expiry = profile?.pass_pro_expires_at ? new Date(profile.pass_pro_expires_at) : null;
  const daysLeft = expiry ? Math.ceil((expiry.getTime() - Date.now()) / 86400000) : null;
  const redeemPoints = async () => {
    setBusy(true); setNote('');
    const { data, error } = await supabase.rpc('redeem_points');
    setBusy(false);
    if (error) { console.error('Points redemption failed:', error); setNote('Points could not be redeemed right now. Please try again.'); }
    else { setNote('Points redeemed. 7 days of Pass Pro added.'); load(); onRefreshProfile?.(); }
    return data;
  };
  const redeemCoupon = async () => {
    if (!coupon.trim()) return;
    setBusy(true); setNote('');
    const { data, error } = await supabase.rpc('redeem_coupon', { p_code: coupon.trim() });
    setBusy(false);
    if (error) { console.error('Coupon redemption failed:', error); setNote('Coupon could not be applied right now. Please check the code and try again.'); }
    else { setNote(data?.message || 'Coupon applied successfully.'); setCoupon(''); load(); onRefreshProfile?.(); }
  };
  return (
    <div className="space-y-4">
      <div className={card}>
        <div className="flex items-start justify-between gap-3">
          <div><div className={title + ' flex flex-wrap items-center gap-2'}><span><Crown className="inline w-5 h-5 text-[#C24E0A] mr-1" />Your Pass</span><PassTypeBadge profile={hasPassPro ? { ...profile, plan_key: profile?.plan_key || payments.find((p) => ['approved','verified'].includes(p.status))?.plan_key } : { pass_type: 'free' }} /></div>
          <p className={sub + ' mt-1'}>{hasPassPro && expiry ? `Active until ${expiry.toLocaleDateString('en-IN')} · ${Math.max(0, daysLeft)} days left` : '1 Yr + 6M Free · Pay ₹49 (was ₹350) · all tests, PYQs & notes unlocked.'}</p></div>
          <button type="button" className={btn} onClick={() => { onClose?.(); onOpenPassPro?.(); }}>{hasPassPro ? 'Renew' : 'Get Pass Pro'}</button>
        </div>
        {hasPassPro && profile && <div className="mt-3"><PassDaysRemaining profile={profile} onRenew={() => { onClose?.(); onOpenPassPro?.(); }} /></div>}
      </div>
      <div className={card}>
        <div className={title}><Gift className="inline w-5 h-5 text-[#1E7A46] mr-1" />Points Balance: {points === null ? '…' : points}</div>
        <p className={sub + ' mt-1'}>100 points = 7 days of Pass Pro. Earn points from streaks, contributions and referrals.</p>
        <button type="button" className={btn + ' mt-3'} disabled={busy || (points ?? 0) < 100} onClick={redeemPoints}>Redeem 100 Points</button>
        {ledger.length > 0 && <div className="mt-3 space-y-1.5">{ledger.map((r, i) => <div key={i} className="flex justify-between text-[13px]"><span className="text-[#5B6570]">{String(r.reason || 'Points').replaceAll('_', ' ')}</span><b className={r.delta >= 0 ? 'text-[#1E7A46]' : 'text-[#BE123C]'}>{r.delta >= 0 ? '+' : ''}{r.delta}</b></div>)}</div>}
      </div>
      <div className={card}>
        <div className={title}><Ticket className="inline w-5 h-5 text-[#5B3FA8] mr-1" />Coupon Code</div>
        <div className="mt-3 flex gap-2"><input className={input} value={coupon} onChange={(e) => setCoupon(e.target.value.toUpperCase())} placeholder="Enter coupon code" aria-label="Coupon code" /><button type="button" className={btn} disabled={busy || !coupon.trim()} onClick={redeemCoupon}>Apply</button></div>
      </div>
      <div className={card}>
        <div className={title}><Wallet className="inline w-5 h-5 text-[#1D6FB8] mr-1" />Payment History</div>
        {payments.length ? <div className="mt-3 space-y-2">{payments.map((p) => <div key={p.id} className="flex justify-between gap-3 text-[13px]"><span>{new Date(p.created_at).toLocaleDateString('en-IN')} · {passTypeFromKey(p.plan_key).label}</span><b>₹{p.amount} · {p.status}</b></div>)}</div>
        : <p className={sub + ' mt-1'}>No payments yet. Your Pass Pro payment history will appear here.</p>}
      </div>
      {note && <p className="rounded-xl bg-[#EEF5FC] p-3 text-[13px] font-bold text-[#102A43]" role="status">{note}</p>}
    </div>
  );
}

function Toggle({ label, desc, value, onChange }) {
  return <div className="flex items-center justify-between gap-3 py-2.5 border-b border-[#DFE3E8] dark:border-[#252B3B] last:border-0">
    <div><div className="text-sm font-bold text-[#102A43] dark:text-[#F8FAFC]">{label}</div><div className="text-xs text-[#5B6570] dark:text-slate-400">{desc}</div></div>
    <button type="button" role="switch" aria-checked={value} aria-label={label} onClick={() => onChange(!value)}
      className={`relative shrink-0 w-12 h-7 rounded-full cursor-pointer transition-colors ${value ? 'bg-[#EA580C]' : 'bg-[#B9C4CE] dark:bg-[#252B3B]'}`}>
      <span className={`absolute top-1 w-5 h-5 rounded-full bg-white shadow transition-all ${value ? 'left-6' : 'left-1'}`} />
    </button></div>;
}

// Same easy rule as signup: minimum 6 characters, anything the student
// likes — only letters, only numbers, no special-character rule.
const validateNewPassword = (pw) => {
  if (!pw || pw.length < 6) return 'Password must be at least 6 characters long — anything you like.';
  return '';
};

function PasswordField({ id, label, value, onChange, autoComplete, placeholder }) {
  const [show, setShow] = useState(false);
  return (
    <div>
      <label htmlFor={id} className="block text-xs font-bold text-[#5B6570] dark:text-slate-400">{label}</label>
      <div className="relative mt-1">
        <Lock className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-[#7A8794] pointer-events-none" aria-hidden="true" />
        <input id={id} type={show ? 'text' : 'password'} value={value} onChange={(e) => onChange(e.target.value)}
          autoComplete={autoComplete} placeholder={placeholder} required className={input + ' pl-9 pr-11'} />
        <button type="button" onClick={() => setShow((v) => !v)} aria-label={show ? `Hide ${label}` : `Show ${label}`} aria-pressed={show}
          className="absolute right-1.5 top-1/2 -translate-y-1/2 min-w-[36px] min-h-[36px] flex items-center justify-center rounded-lg text-[#64748B] dark:text-[#94A3B8] hover:text-[#111827] dark:hover:text-[#F8FAFC] cursor-pointer">
          {show ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
        </button>
      </div>
    </div>
  );
}

export function ChangePasswordCard({ user }) {
  const [current, setCurrent] = useState('');
  const [next, setNext] = useState('');
  const [confirm, setConfirm] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const providers = user?.app_metadata?.providers || (user?.app_metadata?.provider ? [user.app_metadata.provider] : []);
  const identityProviders = (user?.identities || []).map((i) => i.provider);
  const knownProviders = [...new Set([...providers, ...identityProviders])];
  const hasEmailPassword = knownProviders.length === 0 || knownProviders.includes('email');

  const submit = async (e) => {
    e.preventDefault();
    setError(''); setSuccess('');
    if (!current) { setError('Please enter your current password.'); return; }
    const pwError = validateNewPassword(next);
    if (pwError) { setError(pwError); return; }
    if (next === current) { setError('New password must be different from your current password.'); return; }
    if (next !== confirm) { setError('New password and confirm password do not match. Please re-enter both passwords.'); return; }
    setBusy(true);
    try {
      const { error: updateError } = await supabase.auth.updateUser({ password: next, current_password: current });
      if (updateError) throw updateError;
      setCurrent(''); setNext(''); setConfirm('');
      setSuccess('Password changed successfully. Use your new password the next time you log in.');
    } catch (err) {
      const msg = String(err?.message || '');
      setError(/current password|invalid login credentials/i.test(msg)
        ? 'Current password is incorrect. Please check and try again.'
        : /password.*(weak|short|at least|characters)|weak password/i.test(msg)
          ? 'Password must be at least 6 characters long — anything you like.'
          : 'Could not change password. Please try again.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className={card} id="change-password-card">
      <div className={title}><KeyRound className="inline w-5 h-5 text-[#C24E0A] mr-1" />Change Password</div>
      {!hasEmailPassword ? (
        <p className={sub + ' mt-1'}>You sign in with Google, so there is no RailwayPrep password to change. Your account stays protected by your Google account.</p>
      ) : (
        <form onSubmit={submit} className="mt-3 space-y-3">
          <PasswordField id="change-current-password" label="Current Password" value={current} onChange={(v) => { setCurrent(v); setError(''); }} autoComplete="current-password" placeholder="Enter your current password" />
          <div>
            <PasswordField id="change-new-password" label="New Password" value={next} onChange={(v) => { setNext(v); setError(''); }} autoComplete="new-password" placeholder="At least 6 characters — anything you like" />
            <p className="mt-1.5 text-[12px] leading-relaxed text-[#64748B] dark:text-[#94A3B8]">At least 6 characters — anything you like. Only letters or only numbers is fine.</p>
          </div>
          <PasswordField id="change-confirm-password" label="Confirm New Password" value={confirm} onChange={(v) => { setConfirm(v); setError(''); }} autoComplete="new-password" placeholder="Re-enter your new password" />
          {error && <p className="rounded-xl bg-[#FFF1F2] dark:bg-[#2A1218] p-3 text-[13px] font-bold text-[#BE123C] dark:text-rose-300" role="alert">{error}</p>}
          {success && <p className="rounded-xl bg-[#EEF5FC] dark:bg-[#1B2230] p-3 text-[13px] font-bold text-[#102A43] dark:text-[#F8FAFC]" role="status">{success}</p>}
          <button type="submit" className={btn} disabled={busy || !current || !next || !confirm}>{busy ? 'Changing…' : 'Change Password'}</button>
        </form>
      )}
    </div>
  );
}

export function SettingsExtras({ user, profile, onRefreshProfile }) {
  const [name, setName] = useState(profile?.full_name || '');
  const [goal, setGoal] = useState(profile?.daily_goal_questions || 20);
  const [prefs, setPrefs] = useState(() => ({ friend_attempts: true, live_tests: true, results: true, exam_alerts: true, ...(profile?.notification_prefs || {}) }));
  const [theme, setThemeState] = useState(getStoredTheme());
  const [lang, setLang] = useState(() => { try { return localStorage.getItem('railwayprep_lang_pref_v1') === 'en' ? 'en' : 'hi'; } catch { return 'hi'; } });
  const [tickets, setTickets] = useState([]);
  const [support, setSupport] = useState({ subject: '', message: '' });
  const [note, setNote] = useState('');
  useEffect(() => { setName(profile?.full_name || ''); setGoal(profile?.daily_goal_questions || 20); if (profile?.notification_prefs) setPrefs((p) => ({ ...p, ...profile.notification_prefs })); }, [profile]);
  const loadTickets = async () => {
    if (!user?.id) return;
    const { data } = await supabase.from('support_tickets').select('id,subject,message,status,admin_reply,created_at').eq('user_id', user.id).order('created_at', { ascending: false }).limit(10);
    setTickets(data || []);
  };
  useEffect(() => { loadTickets(); }, [user?.id]);
  const saveProfile = async (patch, ok) => {
    if (!user?.id) return;
    const { error } = await supabase.from('profiles').update(patch).eq('id', user.id);
    setNote(error ? 'Could not save. Please try again.' : ok);
    if (!error) onRefreshProfile?.();
  };
  const setPref = (key, value) => { const next = { ...prefs, [key]: value }; setPrefs(next); saveProfile({ notification_prefs: next }, 'Notification preferences saved.'); };
  const submitSupport = async () => {
    if (!support.subject.trim() || !support.message.trim()) return;
    const { error } = await supabase.from('support_tickets').insert({ user_id: user.id, email: user.email, subject: support.subject.trim(), message: support.message.trim() });
    if (error) setNote('Could not send. Please try again.');
    else { setNote('Support request sent. The reply will appear here.'); setSupport({ subject: '', message: '' }); loadTickets(); }
  };
  return (
    <div className="space-y-4">
      <div className={card}><div className={title}>Profile</div>
        <label className="mt-3 block text-xs font-bold text-[#5B6570]">Full name</label>
        <div className="mt-1 flex gap-2"><input className={input} value={name} onChange={(e) => setName(e.target.value)} aria-label="Full name" />
        <button type="button" className={btn} onClick={() => saveProfile({ full_name: name.trim() }, 'Profile saved.')}><Check className="inline w-4 h-4" /> Save</button></div>
        <p className={sub + ' mt-2'}>Zone, category and gender are in Leaderboard Settings below.</p>
      </div>
      <ChangePasswordCard user={user} />
      <div className={card}><div className={title}><Flame className="inline w-5 h-5 text-[#C24E0A] mr-1" />Daily Goal</div>
        <p className={sub + ' mt-1'}>Questions to practise every day. Your streak grows when you study daily.</p>
        <div className="mt-3 grid grid-cols-4 gap-2">{[10, 20, 30, 50].map((g) => (
          <button key={g} type="button" aria-pressed={goal === g} onClick={() => { setGoal(g); saveProfile({ daily_goal_questions: g }, `Daily goal set to ${g} questions.`); }}
            className={`min-h-[48px] rounded-xl border font-extrabold cursor-pointer transition-colors ${goal === g ? 'bg-[#EA580C]/10 dark:bg-[#EA580C]/20 border-[#EA580C] text-[#EA580C] dark:text-[#FF8A3D]' : 'bg-white dark:bg-[#0B0E14] border-[#DFE3E8] dark:border-[#252B3B] text-[#102A43] dark:text-slate-200'}`}>{g}</button>))}
        </div>
      </div>
      <div className={card}><div className={title}><Bell className="inline w-5 h-5 text-[#C24E0A] mr-1" />Notifications</div>
        <Toggle label="Friend attempts" desc="When a group friend attempts a test — beat him" value={prefs.friend_attempts !== false} onChange={(v) => setPref('friend_attempts', v)} />
        <Toggle label="Live tests" desc="Daily live test reminders" value={prefs.live_tests !== false} onChange={(v) => setPref('live_tests', v)} />
        <Toggle label="Results and ranks" desc="Rank changes and result updates" value={prefs.results !== false} onChange={(v) => setPref('results', v)} />
        <Toggle label="Exam alerts" desc="Vacancy, admit card and answer key notices" value={prefs.exam_alerts !== false} onChange={(v) => setPref('exam_alerts', v)} />
      </div>
      <div className={card}><div className={title}>Appearance and Language</div>
        <div className="mt-3 grid grid-cols-2 gap-2">
          <button type="button" className={ghost} onClick={() => { const t = theme === 'dark' ? 'light' : 'dark'; setTheme(t); setThemeState(t); }}>{theme === 'dark' ? <Sun className="inline w-4 h-4 mr-1" /> : <Moon className="inline w-4 h-4 mr-1" />}{theme === 'dark' ? 'Light Theme' : 'Dark Theme'}</button>
          <button type="button" className={ghost} onClick={() => { const l = lang === 'hi' ? 'en' : 'hi'; setLang(l); try { localStorage.setItem('railwayprep_lang_pref_v1', l); } catch {} setNote(l === 'hi' ? 'Study content language: Hindi. Refresh a test to apply.' : 'Study content language: English. Refresh a test to apply.'); }}><Languages className="inline w-4 h-4 mr-1" />Content: {lang === 'hi' ? 'Hindi' : 'English'}</button>
        </div>
      </div>
      <div className={card}><div className={title}><LifeBuoy className="inline w-5 h-5 text-[#1D6FB8] mr-1" />Help &amp; Support</div>
        <p className="text-[13px] text-[#5B6570] dark:text-slate-400 mt-2">Payment, Pass, test or account issue — instant answers and ticket tracking in one place.</p>
        <a href="/support" className={btn + ' mt-3 inline-block'}>Open Help &amp; Support</a>
        {tickets.length > 0 && <div className="mt-4 space-y-2">{tickets.map((t) => (
          <div key={t.id} className="rounded-xl border border-[#DFE3E8] dark:border-[#252B3B] bg-[#F8FAFC] dark:bg-[#0B0E14] p-3"><div className="flex justify-between gap-2"><b className="text-sm text-[#102A43] dark:text-[#F8FAFC]">{t.subject}</b><span className="text-xs font-black uppercase text-[#EA580C]">{t.status}</span></div>
          <p className="text-[13px] text-[#5B6570] dark:text-slate-400 mt-1">{t.message}</p>
          {t.admin_reply && <p className="mt-2 rounded-lg bg-[#EEF5FC] dark:bg-[#1B2230] p-2.5 text-[13px] text-[#102A43] dark:text-slate-200"><b>Reply:</b> {t.admin_reply}</p>}</div>))}
        </div>}
      </div>
      {note && <p className="rounded-xl bg-[#EEF5FC] dark:bg-[#1B2230] p-3 text-[13px] font-bold text-[#102A43] dark:text-[#F8FAFC]" role="status">{note}</p>}
    </div>
  );
}
