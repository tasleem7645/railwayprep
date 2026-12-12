import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Award, Camera, ClipboardCheck, ClipboardList, Crown, Gift, PenLine, Send, ShieldCheck, Trophy, Users } from 'lucide-react';
import { supabase } from '../lib/supabaseClient';
import { ServiceHub, ServiceBackBar } from './ServiceHub';
import ContributorRoleBadge, { ContributorRoleLegend } from './ContributorRoleBadge';
import { ContributorDashboardPanel, TrustedReviewPanel } from './ContributorPanels';

const EXAMS = ['RRB ALP', 'RRB NTPC Graduate', 'RRB NTPC Undergraduate', 'RRB Group D', 'RRB Technician', 'RRB JE', 'RPF Constable', 'RPF SI', 'SSC GD', 'SSC MTS', 'SSC CGL', 'SSC CHSL', 'UP Police Constable', 'CTET', 'Banking', 'Other'];
const SUBJECTS = ['Maths', 'Reasoning', 'General Science', 'General Awareness', 'Current Affairs', 'English', 'Hindi', 'Technical / Trade', 'Computer', 'Other'];
const inputCls = 'w-full rounded-xl border border-[#DFE3E8] bg-white px-3.5 py-3 text-sm text-[#102A43] outline-none focus:border-[#C24E0A]';
const btnCls = 'min-h-[46px] rounded-full bg-[#C24E0A] px-6 py-2.5 text-sm font-extrabold text-white cursor-pointer disabled:opacity-50';
const ghostCls = 'min-h-[42px] rounded-full bg-white border border-[#DFE3E8] px-4 py-2 text-[13px] font-extrabold text-[#102A43] cursor-pointer disabled:opacity-50';
const cardCls = 'rounded-2xl bg-white border border-[#DFE3E8] p-4 shadow-sm';
const todayIst = () => new Date(Date.now() + 5.5 * 3600e3).toISOString().slice(0, 10);

const DEMO_TESTS = [{ exam: 'RRB ALP', exam_date: todayIst(), shift: 'Shift 1', questions: 42, with_answer: 38, contributors: 17, attempts: 126 }];
const DEMO_CONTRIB = [
  { name: 'Aman Kumar', approved: 28, points: 280, badge: 'Shift Hero', contributor_role: 'trusted_contributor', shifts_helped: 4 },
  { name: 'Priya Singh', approved: 12, points: 120, badge: 'Question Star', contributor_role: 'question_star', shifts_helped: 2 },
  { name: 'Rahul Verma', approved: 6, points: 60, badge: 'Active Contributor', contributor_role: 'contributor', shifts_helped: 1 },
];

export default function ShiftQuestionsView({ profile = null, onOpenAuth = null }) {
  const isDemo = typeof window !== 'undefined' && new URLSearchParams(window.location.search).get('demo') === '1';
  const [view, setView] = useState(() => new URLSearchParams(window.location.search).get('view')); // submit | tests | contributors | mine | roles | trusted | attempt
  const [tests, setTests] = useState(isDemo ? DEMO_TESTS : []);
  const [contributors, setContributors] = useState(isDemo ? DEMO_CONTRIB : []);
  const [mine, setMine] = useState(null);
  const [msg, setMsg] = useState('');
  const [busy, setBusy] = useState(false);
  const [form, setForm] = useState({
    exam: 'RRB ALP', exam_date: todayIst(), shift: 'Shift 1', subject: 'Maths', topic: '',
    question: '', options: ['', '', '', ''], correct: '', explanation: '', photo: '', show_credit: true, memory: false,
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
      canvas.width = Math.round(img.width * scale); canvas.height = Math.round(img.height * scale);
      canvas.getContext('2d').drawImage(img, 0, 0, canvas.width, canvas.height);
      setForm((f) => ({ ...f, photo: canvas.toDataURL('image/jpeg', 0.72) }));
      URL.revokeObjectURL(img.src);
    };
    img.src = URL.createObjectURL(file);
  };

  const submit = async () => {
    if (!profile) { onOpenAuth?.(); setMsg('Please sign in first — rewards and credit are added to your account.'); return; }
    if (!form.memory) { setMsg('Please confirm this question is from your memory of your own shift.'); return; }
    setBusy(true); setMsg('');
    const { data, error } = await supabase.rpc('submit_shift_question', {
      p_exam: form.exam, p_exam_date: form.exam_date, p_shift: form.shift,
      p_subject: form.subject, p_topic: form.topic, p_question: form.question,
      p_options: form.options.map((o) => o.trim()).filter(Boolean),
      p_correct: form.correct === '' ? null : Number(form.correct),
      p_explanation: form.explanation, p_photo: form.photo || null,
      p_show_credit: form.show_credit,
    });
    setBusy(false);
    if (error) { setMsg(error.message); return; }
    setMsg(data?.duplicate
      ? 'This question was already submitted by another student, so it is marked duplicate. Try the next question you remember.'
      : 'Thank you. Your question is in admin review. On approval you will get points, credit and badge progress.');
    setForm((f) => ({ ...f, question: '', options: ['', '', '', ''], correct: '', explanation: '', photo: '', topic: '' }));
    load();
  };

  const openTest = async (t) => {
    setActiveTest(t); setView('attempt'); setResult(null); setAnswers({}); setBoard([]);
    if (isDemo) {
      setQuestions([{ id: 'd1', subject: 'Maths', topic: 'Percentage', question_text: 'Sample preview question: What is 15% of 200?', options: ['20', '30', '40', '50'], correct_option: 1, contributor: 'Aman Kumar', contributor_role: 'trusted_contributor', contributor_badge: 'Shift Hero' }]);
      setStartedAt(Date.now()); return;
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
      setResult({ score: answers.d1 === 1 ? 1 : -0.33, total: 1, correct: answers.d1 === 1 ? 1 : 0, wrong: answers.d1 === 1 ? 0 : 1, skipped: 0 });
      setBusy(false); return;
    }
    const { data, error } = await supabase.rpc('submit_expected_attempt', {
      p_exam: activeTest.exam, p_exam_date: activeTest.exam_date, p_shift: activeTest.shift,
      p_name: profile?.full_name || 'Student', p_answers: answers, p_time_seconds: secs,
    });
    setBusy(false);
    if (error) { setMsg(error.message); return; }
    setResult(data);
    const b = await supabase.rpc('get_expected_leaderboard', { p_exam: activeTest.exam, p_exam_date: activeTest.exam_date, p_shift: activeTest.shift });
    if (Array.isArray(b.data)) setBoard(b.data);
  };

  const rewardTiles = useMemo(() => [
    { icon: PenLine, title: 'Send Shift Questions', desc: 'Remembered a question from your shift? Send it and earn rewards', badge: 'EARN', highlight: true, onClick: () => setView('submit') },
    { icon: ClipboardList, title: 'Expected Tests', desc: 'Attempt memory-based tests built from student questions', badge: `${tests.length} shifts`, onClick: () => setView('tests') },
    { icon: Trophy, title: 'Contributor Leaderboard', desc: 'Top students helping others on exam day', onClick: () => setView('contributors') },
    { icon: Gift, title: 'My Rewards & Badge', desc: mine ? `${mine.badge} • ${mine.points_earned} points earned` : 'Points, credit and badge progress', onClick: () => setView('mine') },
    { icon: ShieldCheck, title: 'My Role & Future Panel', desc: mine?.role_label ? `${mine.role_label} • persistent role, badges and next milestone` : 'Contributor to Shift Hero, Trusted and Moderator Candidate path', badge: mine?.role_label || 'ROLE', highlight: true, onClick: () => setView('roles') },
    ...((isDemo || mine?.can_pre_review) ? [{ icon: ClipboardCheck, title: 'Trusted Review Panel', desc: 'Pre-review pending questions and report duplicates for admin', badge: 'TRUSTED', onClick: () => setView('trusted') }] : []),
  ], [tests.length, mine, isDemo]);

  return (
    <main className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-5">
      <header className="rounded-3xl bg-[#102A43] text-white p-5 sm:p-7">
        <p className="text-[11px] font-black uppercase tracking-widest text-[#F6B17A]">Exam Day • Students Helping Students</p>
        <h1 className="font-display text-2xl sm:text-3xl font-black mt-1">Shift Questions & Expected Tests {isDemo && <span className="align-middle text-[12px] bg-[#FFF3EC] text-[#C24E0A] px-2.5 py-1 rounded-full">Sample preview</span>}</h1>
        <p className="text-sm text-[#C9D6E4] mt-2 max-w-2xl">
          Gave your exam today? Send the questions you remember from your shift. Approved questions earn you
          <strong className="text-white"> points, name credit, persistent badges and community roles</strong> — and together they build an
          <strong className="text-white"> Expected Test</strong> for the next shift students.
        </p>
        <p className="text-[12px] text-[#9FB3C8] mt-2">Memory-based student contributions only. This is not an official paper and questions may differ from the original.</p>
      </header>

      {msg && <p className="rounded-2xl bg-[#FFF7EF] border border-[#F3D9C8] px-4 py-3 text-sm font-semibold text-[#7A3B06]">{msg}</p>}

      {!view && (
        <>
          <ServiceHub title="All Services" subtitle="Choose what you want to do." groups={[
            { label: 'Contribute & Earn', tiles: rewardTiles },
          ]} />
          <section className={cardCls}>
            <h2 className="font-extrabold text-[#102A43] flex items-center gap-2"><Award className="w-5 h-5 text-[#C24E0A]" /> Rewards & Badges</h2>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 mt-3 text-[13px]">
              {[['1 approved', 'First Contributor'], ['5 approved', 'Active Contributor'], ['10 approved', 'Question Star'], ['25 approved', 'Shift Hero'], ['50 approved', 'Shift Champion'], ['100 approved', 'Shift Legend']].map(([n, b]) => (
                <div key={b} className="rounded-xl bg-[#F7F9FB] border border-[#DFE3E8] px-3 py-2.5"><p className="font-extrabold text-[#102A43]">{b}</p><p className="text-[#5B6570]">{n} questions</p></div>
              ))}
            </div>
            <p className="text-[13px] text-[#5B6570] mt-3">Every approved question earns points (100 points = 7 days of Pass Pro) and your name is credited on the Expected Test.</p>
            <div className="mt-4 grid gap-2.5 sm:grid-cols-2 lg:grid-cols-5">
              {[['contributor','1 approved'],['question_star','10 approved'],['shift_hero','25 approved'],['trusted_contributor','Admin granted'],['community_moderator_candidate','Admin granted']].map(([role, detail]) => (
                <div key={role} className="rounded-xl bg-[#F7F9FB] border border-[#DFE3E8] px-3 py-2.5">
                  <ContributorRoleBadge role={role} short />
                  <p className="mt-1.5 text-[12px] font-semibold text-[#5B6570]">{detail}</p>
                </div>
              ))}
            </div>
            <p className="text-[13px] text-[#5B6570] mt-3">Roles stay with your account for future exams. Trusted contributors can pre-review and report duplicates; final approval always remains with admin.</p>
          </section>
          <ContributorRoleLegend />
        </>
      )}

      {view && <ServiceBackBar title={{ submit: 'Send Shift Questions', tests: 'Expected Tests', contributors: 'Contributor Leaderboard', mine: 'My Rewards & Badge', roles: 'My Role & Future Panel', trusted: 'Trusted Review Panel', attempt: activeTest ? `Expected Test — ${activeTest.exam} ${activeTest.shift}` : 'Expected Test' }[view]} onBack={() => setView(view === 'attempt' ? 'tests' : null)} />}

      {view === 'submit' && (
        <section className={cardCls + ' space-y-3'}>
          <div className="grid sm:grid-cols-3 gap-3">
            <select className={inputCls} value={form.exam} onChange={(e) => setForm({ ...form, exam: e.target.value })}>{EXAMS.map((x) => <option key={x}>{x}</option>)}</select>
            <input type="date" className={inputCls} value={form.exam_date} max={todayIst()} onChange={(e) => setForm({ ...form, exam_date: e.target.value })} />
            <select className={inputCls} value={form.shift} onChange={(e) => setForm({ ...form, shift: e.target.value })}>
              {['Shift 1', 'Shift 2', 'Shift 3', 'Shift 4', 'Morning', 'Afternoon', 'Evening'].map((x) => <option key={x}>{x}</option>)}
            </select>
            <select className={inputCls} value={form.subject} onChange={(e) => setForm({ ...form, subject: e.target.value })}>{SUBJECTS.map((x) => <option key={x}>{x}</option>)}</select>
            <input className={inputCls + ' sm:col-span-2'} placeholder="Topic (optional) — e.g. Percentage, Blood Relation" value={form.topic} onChange={(e) => setForm({ ...form, topic: e.target.value })} />
          </div>
          <textarea className={inputCls} rows={3} placeholder="Write the question as you remember it (Hindi or English)" value={form.question} onChange={(e) => setForm({ ...form, question: e.target.value })} />
          <div className="grid sm:grid-cols-2 gap-3">
            {form.options.map((o, i) => (
              <input key={i} className={inputCls} placeholder={`Option ${'ABCD'[i]} (optional)`} value={o}
                onChange={(e) => { const options = [...form.options]; options[i] = e.target.value; setForm({ ...form, options }); }} />
            ))}
          </div>
          <div className="grid sm:grid-cols-2 gap-3">
            <select className={inputCls} value={form.correct} onChange={(e) => setForm({ ...form, correct: e.target.value })}>
              <option value="">Correct answer — not sure (optional)</option>
              {['A', 'B', 'C', 'D'].map((x, i) => <option key={x} value={i}>Option {x} is correct</option>)}
            </select>
            <label className={ghostCls + ' flex items-center justify-center gap-2'}>
              <Camera className="w-4 h-4" /> {form.photo ? 'Photo added ✓' : 'Add photo (optional)'}
              <input type="file" accept="image/*" className="hidden" onChange={(e) => onPhoto(e.target.files?.[0])} />
            </label>
          </div>
          {form.photo && <img src={form.photo} alt="Question" className="max-h-48 rounded-xl border border-[#DFE3E8]" />}
          <textarea className={inputCls} rows={2} placeholder="Explanation or memory note (optional)" value={form.explanation} onChange={(e) => setForm({ ...form, explanation: e.target.value })} />
          <label className="flex gap-2.5 text-[13px] text-[#33506E] font-semibold">
            <input type="checkbox" className="mt-0.5 w-4 h-4" checked={form.memory} onChange={(e) => setForm({ ...form, memory: e.target.checked })} />
            This question is from my own memory of my shift. I did not copy it from any official paper, leaked material or another website.
          </label>
          <label className="flex gap-2.5 text-[13px] text-[#33506E] font-semibold">
            <input type="checkbox" className="mt-0.5 w-4 h-4" checked={form.show_credit} onChange={(e) => setForm({ ...form, show_credit: e.target.checked })} />
            Show my name as credit on the Expected Test
          </label>
          <button className={btnCls} disabled={busy || form.question.trim().length < 10} onClick={submit}>
            <Send className="inline w-4 h-4 mr-1.5" />{busy ? 'Sending…' : 'Send for Review & Earn'}
          </button>
          <p className="text-[12px] text-[#5B6570]">Duplicate questions are detected automatically. Limit: 30 questions per day. Rewards are given after admin approval.</p>
        </section>
      )}

      {view === 'tests' && (
        <section className="space-y-3">
          {tests.map((t) => (
            <div key={`${t.exam}-${t.exam_date}-${t.shift}`} className={cardCls + ' flex flex-wrap items-center justify-between gap-3'}>
              <div>
                <p className="text-[11px] font-black uppercase text-[#C24E0A]">Expected Test • Memory-Based</p>
                <h3 className="font-extrabold text-[#102A43]">{t.exam} — {t.shift}</h3>
                <p className="text-[13px] text-[#5B6570]">{new Date(t.exam_date).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })} • {t.questions} questions ({t.with_answer} with answer) • {t.contributors} contributors • {t.attempts} attempts</p>
              </div>
              <button className={btnCls} onClick={() => openTest(t)}>Attempt Free</button>
            </div>
          ))}
          {!tests.length && <div className={cardCls}><p className="text-sm text-[#5B6570]">No Expected Test yet. On exam day, the first approved student questions will build it here.</p></div>}
        </section>
      )}

      {view === 'attempt' && activeTest && (
        <section className="space-y-3">
          <p className="text-[13px] font-semibold text-[#5B6570]">Expected (memory-based) test — not an official paper. Scoring: +1 correct, −0.33 wrong. Questions without a confirmed answer are for practice.</p>
          {questions.map((q, qi) => (
            <div key={q.id} className={cardCls}>
              <p className="text-[11px] font-black uppercase text-[#C24E0A]">Q{qi + 1} • {q.subject}{q.topic ? ` • ${q.topic}` : ''}</p>
              <p className="font-bold text-[#102A43] mt-1 whitespace-pre-wrap">{q.question_text}</p>
              {q.photo_data && <img src={q.photo_data} alt="Question" className="max-h-56 rounded-xl border border-[#DFE3E8] mt-2" />}
              <div className="grid sm:grid-cols-2 gap-2 mt-3">
                {(q.options || []).map((o, oi) => {
                  const picked = answers[q.id] === oi;
                  const show = result && q.correct_option != null;
                  return (
                    <button key={oi} disabled={Boolean(result)} onClick={() => setAnswers({ ...answers, [q.id]: oi })}
                      className={`text-left rounded-xl border px-3.5 py-2.5 text-sm font-semibold cursor-pointer ${show && oi === q.correct_option ? 'border-[#1E7A46] bg-[#E7F8EE] text-[#14532D]' : show && picked ? 'border-[#B42318] bg-[#FFF5F4] text-[#B42318]' : picked ? 'border-[#C24E0A] bg-[#FFF7EF] text-[#102A43]' : 'border-[#DFE3E8] bg-white text-[#102A43]'}`}>
                      {'ABCD'[oi]}. {o}
                    </button>
                  );
                })}
              </div>
              {result && q.explanation && <p className="text-[13px] text-[#33506E] mt-2">{q.explanation}</p>}
              <p className="mt-2 flex flex-wrap items-center gap-1.5 text-[12px] text-[#7A8794]">Contributed by <strong className="text-[#33506E]">{q.contributor}</strong><ContributorRoleBadge role={q.contributor_role} badge={q.contributor_badge} short /></p>
            </div>
          ))}
          {!questions.length && <div className={cardCls}><p className="text-sm text-[#5B6570]">Questions are being reviewed. Please check again shortly.</p></div>}
          {questions.length > 0 && !result && <button className={btnCls} disabled={busy} onClick={submitAttempt}>Submit Expected Test</button>}
          {result && (
            <div className="rounded-2xl bg-[#102A43] text-white p-5">
              <p className="text-[11px] font-black uppercase tracking-widest text-[#F6B17A]">Your Expected Test Result</p>
              <p className="text-3xl font-black mt-1">{result.score} / {result.total}</p>
              <p className="text-sm text-[#C9D6E4]">{result.correct} correct • {result.wrong} wrong • {result.skipped} skipped</p>
            </div>
          )}
          {board.length > 0 && (
            <div className={cardCls}>
              <h3 className="font-extrabold text-[#102A43] flex items-center gap-2"><Trophy className="w-5 h-5 text-[#C24E0A]" /> Expected Test Leaderboard</h3>
              <div className="mt-3 space-y-2">
                {board.map((b, i) => (
                  <div key={i} className="flex items-center justify-between gap-3 rounded-xl bg-[#F7F9FB] border border-[#DFE3E8] px-3.5 py-2.5 text-sm">
                    <span className="flex flex-wrap items-center gap-1.5 font-bold text-[#102A43]">#{i + 1} {b.name}{i === 0 && <Crown className="inline w-4 h-4 text-[#B45309]" />}<ContributorRoleBadge role={b.contributor_role} badge={b.contributor_badge} short /></span>
                    <span className="font-extrabold text-[#C24E0A]">{b.score}/{b.total_questions}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </section>
      )}

      {view === 'contributors' && (
        <section className={cardCls}>
          <h2 className="font-extrabold text-[#102A43] flex items-center gap-2"><Users className="w-5 h-5 text-[#C24E0A]" /> Top Shift Contributors</h2>
          <div className="mt-3 space-y-2">
            {contributors.map((c, i) => (
              <div key={i} className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-[#F7F9FB] border border-[#DFE3E8] px-3.5 py-2.5 text-sm">
                <span className="flex flex-wrap items-center gap-1.5 font-bold text-[#102A43]">#{i + 1} {c.name}{i === 0 && <Crown className="inline w-4 h-4 text-[#B45309]" />}<ContributorRoleBadge role={c.contributor_role} badge={c.badge} short /></span>
                <span className="text-[#5B6570]">{c.approved} questions • {c.shifts_helped} shifts</span>
                <span className="rounded-full bg-[#FFF3EC] text-[#C24E0A] text-[11px] font-black px-2.5 py-1">{c.badge} • {c.points} pts</span>
              </div>
            ))}
            {!contributors.length && <p className="text-sm text-[#5B6570]">No approved contributions yet. Be the first contributor on exam day.</p>}
          </div>
        </section>
      )}

      {view === 'roles' && (
        <ContributorDashboardPanel profile={profile} demo={isDemo} onOpenTrusted={() => setView('trusted')} />
      )}

      {view === 'trusted' && <TrustedReviewPanel demo={isDemo} />}

      {view === 'mine' && (
        <section className="space-y-3">
          {!profile && <div className={cardCls}><p className="text-sm text-[#5B6570]">Sign in to see your points, badge and submissions.</p><button className={btnCls + ' mt-3'} onClick={() => onOpenAuth?.()}>Sign In</button></div>}
          {profile && mine && (
            <>
              <div className="grid grid-cols-3 gap-3">
                {[['Role', mine.role_label || 'Student'], ['Badge', mine.badge], ['Points Earned', mine.points_earned]].map(([l, v]) => (
                  <div key={l} className={cardCls + ' text-center'}><p className="text-[11px] font-black uppercase text-[#C24E0A]">{l}</p><p className="font-black text-[#102A43] mt-1">{v}</p></div>
                ))}
              </div>
              {(mine.items || []).map((it) => (
                <div key={it.id} className={cardCls}>
                  <p className="text-[11px] font-black uppercase text-[#C24E0A]">{it.exam} • {it.shift} • {it.status}{it.reward_points ? ` • +${it.reward_points} pts` : ''}</p>
                  <p className="text-sm font-semibold text-[#102A43] mt-1">{it.question}…</p>
                  {it.admin_note && <p className="text-[12px] text-[#5B6570]">{it.admin_note}</p>}
                </div>
              ))}
              {!mine.items?.length && <div className={cardCls}><p className="text-sm text-[#5B6570]">No submissions yet. Send your first remembered question and earn the First Contributor badge.</p></div>}
            </>
          )}
        </section>
      )}
    </main>
  );
}
