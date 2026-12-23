import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Award,
  Camera,
  ClipboardCheck,
  ClipboardList,
  Crown,
  Gift,
  PenLine,
  Send,
  ShieldCheck,
  Trophy,
  Users,
} from 'lucide-react';
import { supabase } from '../lib/supabaseClient';
import ContributorRoleBadge, { ContributorRoleLegend } from './ContributorRoleBadge';
import { ContributorDashboardPanel, TrustedReviewPanel } from './ContributorPanels';
import { ROLE_LADDER } from '../utils/contributorRole';
import DailyCrossPromoStrip from './DailyCrossPromoStrip';

const EXAMS = ['RRB ALP', 'RRB NTPC Graduate', 'RRB NTPC Undergraduate', 'RRB Group D', 'RRB Technician', 'RRB JE', 'RPF Constable', 'RPF SI', 'SSC GD', 'SSC MTS', 'SSC CGL', 'SSC CHSL', 'UP Police Constable', 'CTET', 'Banking', 'Other'];
const SUBJECTS = ['Maths', 'Reasoning', 'General Science', 'General Awareness', 'Current Affairs', 'English', 'Hindi', 'Technical / Trade', 'Computer', 'Other'];
const inputCls = 'w-full rounded-xl border border-[#DFE3E8] dark:border-[#2E3648] bg-[#FAF9F6] dark:bg-[#0B0E14] px-3.5 py-2.5 text-sm text-[#111827] dark:text-[#F8FAFC] outline-none focus:border-[#EA580C]';
const btnCls = 'min-h-[42px] rounded-xl bg-[#EA580C] hover:bg-[#C24E0A] px-5 py-2.5 text-sm font-extrabold text-white cursor-pointer disabled:opacity-50 transition';
const ghostCls = 'min-h-[40px] rounded-xl bg-[#FAF9F6] dark:bg-[#1C2230] border border-[#DFE3E8] dark:border-[#2E3648] hover:border-[#EA580C] px-4 py-2 text-[13px] font-bold text-[#111827] dark:text-[#E2E8F0] cursor-pointer disabled:opacity-50 transition';
const cardCls = 'rounded-2xl bg-white dark:bg-[#141822] border border-[#DFE3E8] dark:border-[#252B3B] p-4 sm:p-5 shadow-xs';
const todayIst = () => new Date(Date.now() + 5.5 * 3600e3).toISOString().slice(0, 10);

const DEMO_TESTS = [{ exam: 'RRB ALP', exam_date: todayIst(), shift: 'Shift 1', questions: 42, with_answer: 38, contributors: 17, attempts: 126 }];
const DEMO_CONTRIB = [
  { name: 'Aman Kumar', approved: 28, points: 280, badge: 'Shift Hero', contributor_role: 'trusted_contributor', shifts_helped: 4 },
  { name: 'Priya Singh', approved: 12, points: 120, badge: 'Question Star', contributor_role: 'question_star', shifts_helped: 2 },
  { name: 'Rahul Verma', approved: 6, points: 60, badge: 'Active Contributor', contributor_role: 'contributor', shifts_helped: 1 },
];

export default function ShiftQuestionsView({ profile = null, onOpenAuth = null, onNavigateTab = null }) {
  const isDemo = typeof window !== 'undefined' && new URLSearchParams(window.location.search).get('demo') === '1';
  const [view, setView] = useState(() => {
    const param = typeof window !== 'undefined' ? new URLSearchParams(window.location.search).get('view') : null;
    if (param === 'mine' || param === 'roles') return 'roles';
    if (param === 'tests' || param === 'contributors' || param === 'trusted' || param === 'submit') return param;
    return 'submit';
  });

  const [tests, setTests] = useState(isDemo ? DEMO_TESTS : []);
  const [contributors, setContributors] = useState(isDemo ? DEMO_CONTRIB : []);
  const [mine, setMine] = useState(null);
  const [msg, setMsg] = useState('');
  const [busy, setBusy] = useState(false);
  const [form, setForm] = useState({
    exam: 'RRB ALP',
    exam_date: todayIst(),
    shift: 'Shift 1',
    subject: 'Maths',
    topic: '',
    question: '',
    options: ['', '', '', ''],
    correct: '',
    explanation: '',
    photo: '',
    show_credit: true,
    memory: false,
  });
  const [activeTest, setActiveTest] = useState(null);
  const [questions, setQuestions] = useState([]);
  const [answers, setAnswers] = useState({});
  const [result, setResult] = useState(null);
  const [board, setBoard] = useState([]);
  const [startedAt, setStartedAt] = useState(0);

  const load = useCallback(async () => {
    if (isDemo) return;
    const [t, c] = await Promise.all([
      supabase.rpc('get_expected_tests'),
      supabase.rpc('get_shift_contributor_leaderboard'),
    ]);
    if (Array.isArray(t.data)) setTests(t.data);
    if (Array.isArray(c.data)) setContributors(c.data);
    if (profile) {
      const m = await supabase.rpc('get_my_shift_contributions');
      if (m.data) setMine(m.data);
    }
  }, [isDemo, profile]);
  useEffect(() => { load(); }, [load]);

  const onPhoto = (file) => {
    if (!file) return;
    const img = new Image();
    img.onload = () => {
      const scale = Math.min(1, 900 / Math.max(img.width, img.height));
      const canvas = document.createElement('canvas');
      canvas.width = Math.round(img.width * scale);
      canvas.height = Math.round(img.height * scale);
      canvas.getContext('2d').drawImage(img, 0, 0, canvas.width, canvas.height);
      setForm((f) => ({ ...f, photo: canvas.toDataURL('image/jpeg', 0.72) }));
      URL.revokeObjectURL(img.src);
    };
    img.src = URL.createObjectURL(file);
  };

  const submit = async () => {
    if (!profile) {
      onOpenAuth?.();
      setMsg('Please sign in first — rewards and credit are added to your account.');
      return;
    }
    if (!form.memory) {
      setMsg('Please confirm this question is from your memory of your own shift.');
      return;
    }
    setBusy(true);
    setMsg('');
    const { data, error } = await supabase.rpc('submit_shift_question', {
      p_exam: form.exam,
      p_exam_date: form.exam_date,
      p_shift: form.shift,
      p_subject: form.subject,
      p_topic: form.topic,
      p_question: form.question,
      p_options: form.options.map((o) => o.trim()).filter(Boolean),
      p_correct: form.correct === '' ? null : Number(form.correct),
      p_explanation: form.explanation,
      p_photo: form.photo || null,
      p_show_credit: form.show_credit,
    });
    setBusy(false);
    if (error) {
      console.error('Shift question submission failed:', error);
      setMsg('Your question could not be submitted right now. Please try again.');
      return;
    }
    setMsg(
      data?.duplicate
        ? 'This question was already submitted by another student, so it is marked duplicate. Try the next question you remember.'
        : 'Thank you! Your question is in admin review. On approval you earn points, name credit, and badge progress.'
    );
    setForm((f) => ({ ...f, question: '', options: ['', '', '', ''], correct: '', explanation: '', photo: '', topic: '' }));
    load();
  };

  const openTest = async (t) => {
    // Login wall: attempting an expected test needs a free account.
    if (!profile && !isDemo) {
      onOpenAuth?.();
      setMsg('Create your free account to attempt this test. Your ₹40 Study Wallet is ready.');
      return;
    }
    setActiveTest(t);
    setView('attempt');
    setResult(null);
    setAnswers({});
    setBoard([]);
    if (isDemo) {
      setQuestions([
        {
          id: 'd1',
          subject: 'Maths',
          topic: 'Percentage',
          question_text: 'Sample preview question: What is 15% of 200?',
          options: ['20', '30', '40', '50'],
          correct_option: 1,
          contributor: 'Aman Kumar',
          contributor_role: 'trusted_contributor',
          contributor_badge: 'Shift Hero',
        },
      ]);
      setStartedAt(Date.now());
      return;
    }
    const { data } = await supabase.rpc('get_expected_test_questions', { p_exam: t.exam, p_exam_date: t.exam_date, p_shift: t.shift });
    setQuestions(Array.isArray(data) ? data : []);
    setStartedAt(Date.now());
    const b = await supabase.rpc('get_expected_leaderboard', { p_exam: t.exam, p_exam_date: t.exam_date, p_shift: t.shift });
    if (Array.isArray(b.data)) setBoard(b.data);
  };

  const submitAttempt = async () => {
    setBusy(true);
    const secs = Math.round((Date.now() - startedAt) / 1000);
    if (isDemo) {
      setResult({ score: answers.d1 === 1 ? 1 : -1 / 3, total: 1, correct: answers.d1 === 1 ? 1 : 0, wrong: answers.d1 === 1 ? 0 : 1, skipped: 0 });
      setBusy(false);
      return;
    }
    const { data, error } = await supabase.rpc('submit_expected_attempt', {
      p_exam: activeTest.exam,
      p_exam_date: activeTest.exam_date,
      p_shift: activeTest.shift,
      p_name: profile?.full_name || 'Student',
      p_answers: answers,
      p_time_seconds: secs,
    });
    setBusy(false);
    if (error) {
      console.error('Expected test attempt submission failed:', error);
      setMsg('Your attempt could not be submitted right now. Please try again.');
      return;
    }
    setResult(data);
    const b = await supabase.rpc('get_expected_leaderboard', { p_exam: activeTest.exam, p_exam_date: activeTest.exam_date, p_shift: activeTest.shift });
    if (Array.isArray(b.data)) setBoard(b.data);
  };

  const tabs = [
    { id: 'submit', label: '1. Submit Shift Question', icon: PenLine },
    { id: 'tests', label: `2. Expected Shift Tests (${tests.length})`, icon: ClipboardList },
    { id: 'contributors', label: '3. Top Contributors', icon: Trophy },
    { id: 'roles', label: '4. My Rewards & Roles', icon: Gift },
    ...((isDemo || mine?.can_pre_review) ? [{ id: 'trusted', label: 'Trusted Review', icon: ClipboardCheck }] : []),
  ];

  return (
    <main className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 py-5 sm:py-7 space-y-5">
      {/* 1. Deep Charcoal Exam-Day Command Hero */}
      <header className="rp-keep-dark rounded-2xl bg-gradient-to-r from-[#181B22] to-[#242936] border border-[#2A303E] p-5 sm:p-6 text-white shadow-sm">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-emerald-500/20 border border-emerald-400/40 text-[#4ADE80] text-[10.5px] font-black uppercase tracking-wider">
                EXAM DAY · STUDENTS HELPING STUDENTS
              </span>
              {isDemo && (
                <span className="px-2.5 py-0.5 rounded-full bg-[#EA580C]/20 border border-[#EA580C]/45 text-[#FDBA74] text-[10.5px] font-black uppercase">
                  Sample Preview
                </span>
              )}
            </div>
            <h1 className="font-display text-2xl sm:text-3xl font-black text-white mt-2">
              Shift Questions &amp; Memory-Based Expected Tests
            </h1>
            <p className="text-[13.5px] text-slate-300 mt-1.5 max-w-2xl leading-relaxed">
              Send the questions you remember from your RRB shift. Approved questions earn <strong className="text-white">points (100 pts = 7 days Pass Pro), name credit &amp; badges</strong> while building live Expected Tests for upcoming shifts.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => setView('tests')}
              className="min-h-[42px] px-4 py-2 rounded-xl bg-[#EA580C] hover:bg-[#C24E0A] text-white text-xs font-extrabold cursor-pointer transition"
            >
              Attempt Expected Tests ({tests.length}) →
            </button>
            {onNavigateTab && (
              <button
                type="button"
                onClick={() => onNavigateTab('group-test')}
                className="min-h-[42px] px-4 py-2 rounded-xl bg-white/10 hover:bg-white/20 border border-white/15 text-white text-xs font-extrabold inline-flex items-center gap-1.5 cursor-pointer transition"
              >
                <Users className="w-3.5 h-3.5 text-[#FB923C]" /> Friends Group Test
              </button>
            )}
          </div>
        </div>
      </header>

      {msg && (
        <p className="rounded-xl bg-orange-50/80 dark:bg-orange-950/35 border border-orange-200 dark:border-orange-800/70 px-4 py-3 text-sm font-bold text-[#9A3412] dark:text-[#FDBA74]">
          {msg}
        </p>
      )}

      {/* 2. Option 3 Direct Horizontal Navigation Tabs */}
      <nav
        aria-label="Shift contributors workspace tabs"
        className="flex flex-wrap items-center gap-2 rounded-2xl bg-white dark:bg-[#141822] border border-[#DFE3E8] dark:border-[#252B3B] p-1.5 shadow-xs"
      >
        {tabs.map((t) => {
          const Icon = t.icon;
          const active = view === t.id || (view === 'attempt' && t.id === 'tests');
          return (
            <button
              key={t.id}
              type="button"
              aria-current={active ? 'page' : undefined}
              onClick={() => setView(t.id)}
              className={`min-h-[40px] px-4 py-2 rounded-xl text-[13px] font-extrabold inline-flex items-center gap-2 cursor-pointer transition ${
                active
                  ? 'bg-[#EA580C] text-white shadow-xs'
                  : 'text-[#475569] dark:text-[#94A3B8] hover:bg-[#FAF9F6] dark:hover:bg-[#1C2230] hover:text-[#111827] dark:hover:text-white'
              }`}
            >
              <Icon className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>{t.label}</span>
            </button>
          );
        })}
      </nav>

      {/* TAB 1: SUBMIT SHIFT QUESTION (60/40 BENTO WITH EXPECTED TESTS + LADDER) */}
      {view === 'submit' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          <section className={`lg:col-span-7 ${cardCls} space-y-3.5`} aria-label="Submit memory-based shift question">
            <div className="flex items-center justify-between gap-2">
              <div>
                <h2 className="text-lg font-extrabold text-[#111827] dark:text-[#F8FAFC]">Submit Memory-Based Shift Question</h2>
                <p className="text-xs text-[#64748B] dark:text-[#94A3B8]">Verified submissions earn points toward 7-Day Pass Pro &amp; Shift Hero status.</p>
              </div>
              <span className="px-2.5 py-0.5 rounded-full bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-800 text-[#15803D] dark:text-[#4ADE80] text-[10.5px] font-black uppercase">
                Earn Points
              </span>
            </div>

            <div className="grid sm:grid-cols-3 gap-3">
              <select className={inputCls} value={form.exam} onChange={(e) => setForm({ ...form, exam: e.target.value })}>
                {EXAMS.map((x) => <option key={x}>{x}</option>)}
              </select>
              <input type="date" className={inputCls} value={form.exam_date} max={todayIst()} onChange={(e) => setForm({ ...form, exam_date: e.target.value })} />
              <select className={inputCls} value={form.shift} onChange={(e) => setForm({ ...form, shift: e.target.value })}>
                {['Shift 1', 'Shift 2', 'Shift 3', 'Shift 4', 'Morning', 'Afternoon', 'Evening'].map((x) => <option key={x}>{x}</option>)}
              </select>
              <select className={inputCls} value={form.subject} onChange={(e) => setForm({ ...form, subject: e.target.value })}>
                {SUBJECTS.map((x) => <option key={x}>{x}</option>)}
              </select>
              <input
                className={inputCls + ' sm:col-span-2'}
                placeholder="Topic (optional) — e.g. Percentage, Blood Relation"
                value={form.topic}
                onChange={(e) => setForm({ ...form, topic: e.target.value })}
              />
            </div>

            <textarea
              className={inputCls}
              rows={3}
              placeholder="Write the question as you remember it (Hindi or English)"
              value={form.question}
              onChange={(e) => setForm({ ...form, question: e.target.value })}
            />

            <div className="grid sm:grid-cols-2 gap-3">
              {form.options.map((o, i) => (
                <input
                  key={i}
                  className={inputCls}
                  placeholder={`Option ${'ABCD'[i]} (optional)`}
                  value={o}
                  onChange={(e) => {
                    const options = [...form.options];
                    options[i] = e.target.value;
                    setForm({ ...form, options });
                  }}
                />
              ))}
            </div>

            <div className="grid sm:grid-cols-2 gap-3">
              <select className={inputCls} value={form.correct} onChange={(e) => setForm({ ...form, correct: e.target.value })}>
                <option value="">Correct answer — not sure (optional)</option>
                {['A', 'B', 'C', 'D'].map((x, i) => <option key={x} value={i}>Option {x} is correct</option>)}
              </select>
              <label className={ghostCls + ' flex items-center justify-center gap-2'}>
                <Camera className="w-4 h-4 text-[#EA580C]" /> {form.photo ? 'Photo added ✓' : 'Add photo (optional)'}
                <input type="file" accept="image/*" className="hidden" onChange={(e) => onPhoto(e.target.files?.[0])} />
              </label>
            </div>

            {form.photo && <img src={form.photo} alt="Question" className="max-h-48 rounded-xl border border-[#DFE3E8] dark:border-[#252B3B]" />}

            <textarea
              className={inputCls}
              rows={2}
              placeholder="Explanation or memory note (optional)"
              value={form.explanation}
              onChange={(e) => setForm({ ...form, explanation: e.target.value })}
            />

            <label className="flex gap-2.5 text-xs text-[#334155] dark:text-[#CBD5E1] font-semibold cursor-pointer">
              <input type="checkbox" className="mt-0.5 w-4 h-4 accent-[#EA580C]" checked={form.memory} onChange={(e) => setForm({ ...form, memory: e.target.checked })} />
              <span>This question is from my own memory of my shift. I did not copy it from any leaked or external website.</span>
            </label>

            <label className="flex gap-2.5 text-xs text-[#334155] dark:text-[#CBD5E1] font-semibold cursor-pointer">
              <input type="checkbox" className="mt-0.5 w-4 h-4 accent-[#EA580C]" checked={form.show_credit} onChange={(e) => setForm({ ...form, show_credit: e.target.checked })} />
              <span>Show my name as credit on the Expected Test</span>
            </label>

            <button className={btnCls + ' w-full'} disabled={busy || form.question.trim().length < 10} onClick={submit}>
              <Send className="inline w-4 h-4 mr-1.5" />{busy ? 'Sending…' : 'Send for Review & Earn'}
            </button>
            <p className="text-[11.5px] text-[#64748B] dark:text-[#94A3B8]">
              Duplicate detection runs automatically. Limit: 30 questions/day.
            </p>
          </section>

          {/* Right 40%: Live Expected Tests + Role Ladder + Top Contributors */}
          <div className="lg:col-span-5 space-y-4">
            <section className={cardCls + ' space-y-3'}>
              <div className="flex items-center justify-between gap-2">
                <h2 className="text-base font-extrabold text-[#111827] dark:text-[#F8FAFC]">Live Expected Shift Tests</h2>
                <button type="button" onClick={() => setView('tests')} className="text-xs font-extrabold text-[#EA580C] hover:underline cursor-pointer">
                  View All →
                </button>
              </div>
              {tests.length > 0 ? (
                tests.slice(0, 2).map((t) => (
                  <div key={`${t.exam}-${t.exam_date}-${t.shift}`} className="rounded-xl bg-[#FAF9F6] dark:bg-[#0B0E14] border border-[#DFE3E8] dark:border-[#252B3B] p-3.5 space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[10.5px] font-black uppercase text-[#EA580C]">{t.exam} — {t.shift}</span>
                      <span className="px-2 py-0.5 rounded-full bg-emerald-50 dark:bg-emerald-950/60 text-[#15803D] dark:text-[#4ADE80] text-[10px] font-black">FREE</span>
                    </div>
                    <p className="text-xs text-[#64748B] dark:text-[#94A3B8]">
                      {t.questions} questions · {t.contributors} contributors · {t.attempts} attempts
                    </p>
                    <button type="button" className={btnCls + ' w-full !min-h-[38px] !text-xs'} onClick={() => openTest(t)}>
                      Attempt Free →
                    </button>
                  </div>
                ))
              ) : (
                <p className="text-xs text-[#64748B] dark:text-[#94A3B8]">No Expected Test built yet today. Approved submissions appear here live!</p>
              )}
            </section>

            <section className={cardCls + ' space-y-3'}>
              <div className="flex items-center justify-between gap-2">
                <h2 className="text-base font-extrabold text-[#111827] dark:text-[#F8FAFC] flex items-center gap-1.5">
                  <Award className="w-4 h-4 text-[#EA580C]" /> Role Progression Ladder
                </h2>
                <button type="button" onClick={() => setView('roles')} className="text-xs font-extrabold text-[#EA580C] hover:underline cursor-pointer">
                  My Badges →
                </button>
              </div>
              <div className="grid grid-cols-2 gap-2">
                {ROLE_LADDER.slice(0, 4).map((step) => (
                  <div key={step.role} className="rounded-xl bg-[#FAF9F6] dark:bg-[#0B0E14] border border-[#DFE3E8] dark:border-[#252B3B] p-2.5">
                    <ContributorRoleBadge role={step.role} short />
                    <p className="mt-1 text-[11px] font-semibold text-[#64748B] dark:text-[#94A3B8]">{step.detail}</p>
                  </div>
                ))}
              </div>
            </section>

            <section className={cardCls + ' space-y-2.5'}>
              <div className="flex items-center justify-between gap-2">
                <h2 className="text-base font-extrabold text-[#111827] dark:text-[#F8FAFC]">Top Contributors</h2>
                <button type="button" onClick={() => setView('contributors')} className="text-xs font-extrabold text-[#EA580C] hover:underline cursor-pointer">
                  Full List →
                </button>
              </div>
              {contributors.slice(0, 3).map((c, i) => (
                <div key={i} className="flex items-center justify-between gap-2 rounded-xl bg-[#FAF9F6] dark:bg-[#0B0E14] border border-[#DFE3E8] dark:border-[#252B3B] px-3 py-2 text-xs">
                  <span className="font-bold text-[#111827] dark:text-[#F8FAFC] flex items-center gap-1.5 truncate">
                    #{i + 1} {c.name} <ContributorRoleBadge role={c.contributor_role} badge={c.badge} short />
                  </span>
                  <span className="font-black text-[#16A34A] dark:text-[#4ADE80] shrink-0">{c.points} pts</span>
                </div>
              ))}
              {!contributors.length && <p className="text-xs text-[#64748B] dark:text-[#94A3B8]">No approved contributions yet.</p>}
            </section>
          </div>
        </div>
      )}

      {/* TAB 2: EXPECTED TESTS */}
      {view === 'tests' && (
        <section className="space-y-3">
          {tests.map((t) => (
            <div key={`${t.exam}-${t.exam_date}-${t.shift}`} className={cardCls + ' flex flex-wrap items-center justify-between gap-3'}>
              <div>
                <p className="text-[11px] font-black uppercase text-[#EA580C]">Expected Test • Memory-Based</p>
                <h3 className="font-extrabold text-base text-[#111827] dark:text-[#F8FAFC]">{t.exam} — {t.shift}</h3>
                <p className="text-[13px] text-[#64748B] dark:text-[#94A3B8]">
                  {new Date(t.exam_date).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })} • {t.questions} questions ({t.with_answer} with answer) • {t.contributors} contributors • {t.attempts} attempts
                </p>
              </div>
              <button className={btnCls} onClick={() => openTest(t)}>Attempt Free</button>
            </div>
          ))}
          {!tests.length && (
            <div className={cardCls}>
              <p className="text-sm text-[#64748B] dark:text-[#94A3B8]">No Expected Test yet. On exam day, the first approved student questions build it here automatically.</p>
            </div>
          )}
        </section>
      )}

      {/* ATTEMPT EXPECTED TEST */}
      {view === 'attempt' && activeTest && (
        <section className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-lg font-extrabold text-[#111827] dark:text-[#F8FAFC]">
                Expected Test — {activeTest.exam} {activeTest.shift}
              </h2>
              <p className="text-xs text-[#64748B] dark:text-[#94A3B8]">
                Memory-based exam-day compilation (+1 correct, −0.33 wrong). Not an official paper.
              </p>
            </div>
            <button type="button" className={ghostCls} onClick={() => setView('tests')}>← All Expected Tests</button>
          </div>

          {questions.map((q, qi) => (
            <div key={q.id} className={cardCls}>
              <p className="text-[11px] font-black uppercase text-[#EA580C]">Q{qi + 1} • {q.subject}{q.topic ? ` • ${q.topic}` : ''}</p>
              <p className="font-bold text-[#111827] dark:text-[#F8FAFC] mt-1 whitespace-pre-wrap">{q.question_text}</p>
              {q.photo_data && <img src={q.photo_data} alt="Question" className="max-h-56 rounded-xl border border-[#DFE3E8] dark:border-[#252B3B] mt-2" />}
              <div className="grid sm:grid-cols-2 gap-2 mt-3">
                {(q.options || []).map((o, oi) => {
                  const picked = answers[q.id] === oi;
                  const show = result && q.correct_option != null;
                  return (
                    <button
                      key={oi}
                      type="button"
                      disabled={Boolean(result)}
                      onClick={() => setAnswers({ ...answers, [q.id]: oi })}
                      className={`text-left rounded-xl border px-3.5 py-2.5 text-sm font-semibold cursor-pointer transition ${
                        show && oi === q.correct_option
                          ? 'border-[#16A34A] bg-emerald-50 dark:bg-emerald-950/50 text-[#15803D] dark:text-[#4ADE80]'
                          : show && picked
                            ? 'border-[#DC2626] bg-red-50 dark:bg-red-950/50 text-[#B91C1C] dark:text-[#FCA5A5]'
                            : picked
                              ? 'border-[#EA580C] bg-orange-50/70 dark:bg-orange-950/40 text-[#111827] dark:text-[#F8FAFC]'
                              : 'border-[#DFE3E8] dark:border-[#252B3B] bg-[#FAF9F6] dark:bg-[#0B0E14] text-[#111827] dark:text-[#E2E8F0]'
                      }`}
                    >
                      {'ABCD'[oi]}. {o}
                    </button>
                  );
                })}
              </div>
              {result && q.explanation && <p className="text-xs text-[#475569] dark:text-[#94A3B8] mt-2">{q.explanation}</p>}
              <p className="mt-2.5 flex flex-wrap items-center gap-1.5 text-xs text-[#64748B] dark:text-[#94A3B8]">
                Contributed by <strong className="text-[#111827] dark:text-[#E2E8F0]">{q.contributor}</strong>
                <ContributorRoleBadge role={q.contributor_role} badge={q.contributor_badge} short />
              </p>
            </div>
          ))}
          {!questions.length && <div className={cardCls}><p className="text-sm text-[#64748B] dark:text-[#94A3B8]">Questions are being reviewed. Please check again shortly.</p></div>}
          {questions.length > 0 && !result && <button className={btnCls} disabled={busy} onClick={submitAttempt}>Submit Expected Test</button>}
          {result && (
            <div className="rp-keep-dark rounded-2xl bg-[#181B22] border border-[#2A303E] text-white p-5">
              <p className="text-[11px] font-black uppercase tracking-wider text-[#FDBA74]">Your Expected Test Result</p>
              <p className="text-3xl font-black mt-1 tabular-nums">{result.score} / {result.total}</p>
              <p className="text-sm text-slate-300 mt-0.5">{result.correct} correct • {result.wrong} wrong • {result.skipped} skipped</p>
            </div>
          )}
          {board.length > 0 && (
            <div className={cardCls}>
              <h3 className="font-extrabold text-[#111827] dark:text-[#F8FAFC] flex items-center gap-2"><Trophy className="w-5 h-5 text-[#EA580C]" /> Expected Test Leaderboard</h3>
              <div className="mt-3 space-y-2">
                {board.map((b, i) => (
                  <div key={i} className="flex items-center justify-between gap-3 rounded-xl bg-[#FAF9F6] dark:bg-[#0B0E14] border border-[#DFE3E8] dark:border-[#252B3B] px-3.5 py-2.5 text-sm">
                    <span className="flex flex-wrap items-center gap-1.5 font-bold text-[#111827] dark:text-[#F8FAFC]">
                      #{i + 1} {b.name}{i === 0 && <Crown className="inline w-4 h-4 text-[#D97706]" />}
                      <ContributorRoleBadge role={b.contributor_role} badge={b.contributor_badge} short />
                    </span>
                    <span className="font-black text-[#EA580C] tabular-nums">{b.score}/{b.total_questions}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </section>
      )}

      {/* TAB 3: CONTRIBUTOR LEADERBOARD */}
      {view === 'contributors' && (
        <div className="space-y-4">
          <section className={cardCls}>
            <h2 className="text-lg font-extrabold text-[#111827] dark:text-[#F8FAFC] flex items-center gap-2">
              <Users className="w-5 h-5 text-[#EA580C]" /> Top Shift Contributors
            </h2>
            <div className="mt-3 space-y-2">
              {contributors.map((c, i) => (
                <div key={i} className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-[#FAF9F6] dark:bg-[#0B0E14] border border-[#DFE3E8] dark:border-[#252B3B] px-3.5 py-2.5 text-sm">
                  <span className="flex flex-wrap items-center gap-1.5 font-bold text-[#111827] dark:text-[#F8FAFC]">
                    #{i + 1} {c.name}{i === 0 && <Crown className="inline w-4 h-4 text-[#D97706]" />}
                    <ContributorRoleBadge role={c.contributor_role} badge={c.badge} short />
                  </span>
                  <span className="text-xs text-[#64748B] dark:text-[#94A3B8]">{c.approved} questions • {c.shifts_helped} shifts</span>
                  <span className="rounded-full bg-orange-50 dark:bg-orange-950/50 border border-orange-200 dark:border-orange-800/70 text-[#EA580C] dark:text-[#FB923C] text-[11px] font-black px-2.5 py-1">
                    {c.badge} • {c.points} pts
                  </span>
                </div>
              ))}
              {!contributors.length && <p className="text-sm text-[#64748B] dark:text-[#94A3B8]">No approved contributions yet. Be the first contributor on exam day.</p>}
            </div>
          </section>
          <ContributorRoleLegend />
        </div>
      )}

      {/* TAB 4: MY REWARDS, ROLES & SUBMISSIONS */}
      {view === 'roles' && (
        <section className="space-y-4">
          {!profile && !isDemo && (
            <div className={cardCls}>
              <p className="text-sm text-[#475569] dark:text-[#94A3B8]">Sign in free to track your points, contributor badges, role upgrades &amp; submission history.</p>
              <button className={btnCls + ' mt-3'} onClick={() => onOpenAuth?.()}>Sign In</button>
            </div>
          )}
          <ContributorDashboardPanel profile={profile} demo={isDemo} onOpenTrusted={() => setView('trusted')} />
          {profile && mine && (
            <div className="space-y-2.5">
              <h3 className="text-base font-extrabold text-[#111827] dark:text-[#F8FAFC]">My Submitted Shift Questions</h3>
              {(mine.items || []).map((it) => (
                <div key={it.id} className={cardCls}>
                  <p className="text-[11px] font-black uppercase text-[#EA580C]">
                    {it.exam} • {it.shift} • {it.status}{it.reward_points ? ` • +${it.reward_points} pts` : ''}
                  </p>
                  <p className="text-sm font-semibold text-[#111827] dark:text-[#F8FAFC] mt-1">{it.question}…</p>
                  {it.admin_note && <p className="text-xs text-[#64748B] dark:text-[#94A3B8] mt-0.5">{it.admin_note}</p>}
                </div>
              ))}
              {!mine.items?.length && (
                <div className={cardCls}>
                  <p className="text-sm text-[#64748B] dark:text-[#94A3B8]">No submissions yet. Send your first remembered question to unlock the First Contributor badge!</p>
                </div>
              )}
            </div>
          )}
        </section>
      )}

      {view === 'trusted' && <TrustedReviewPanel demo={isDemo} />}

      <DailyCrossPromoStrip onNavigateTab={onNavigateTab} />
    </main>
  );
}
