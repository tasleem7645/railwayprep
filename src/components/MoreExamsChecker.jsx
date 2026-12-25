import React, { useEffect, useState } from 'react';
import {
  ArrowLeft, BarChart3, Copy, Flag, History, Share2, Users,
} from 'lucide-react';
import { MORE_EXAMS, MORE_CATEGORIES, getMoreExam, getMoreStage, scoreManualEntry } from '../utils/moreExamRules';
import { SSC_STATES } from '../utils/sscExamRules';
import { loadPreviousChecks, savePreviousCheck, clearPreviousChecks, previousCheckId } from '../utils/previousChecks';
import { fetchCutoffPredictor } from '../utils/cutoffPredictor';
import { getOrCreateAnonDeviceHash } from '../utils/shiftRankService';
import { supabase } from '../lib/supabaseClient';
import BoardExamStageSelector from './BoardExamStageSelector';

const ls = (k, d = '') => { try { return localStorage.getItem(k) || d; } catch { return d; } };
const lsSet = (k, v) => { try { localStorage.setItem(k, v); } catch { /* ignore */ } };

const BOARD_SHORT_LABELS = {
  'up-police': 'UP Police',
  ctet: 'CTET',
  banking: 'Banking',
  upsc: 'UPSC',
  state: 'State Exams',
};

const BOARD_TITLES = {
  'up-police': 'UP Police Answer Key Checker',
  ctet: 'CTET Answer Key Checker',
  banking: 'Banking Score Estimator',
  upsc: 'UPSC Prelims Answer Key Checker',
  state: 'State Exams Answer Key Checker',
};

export default function MoreExamsChecker({ initialBoard = 'up-police', initialExam = '', onNavigateRoute = null }) {
  const boardExams = Object.values(MORE_EXAMS).filter((e) => e.board === initialBoard);
  const [examId, setExamId] = useState(MORE_EXAMS[initialExam]?.board === initialBoard ? initialExam : boardExams[0]?.id || '');
  const exam = getMoreExam(examId) || boardExams[0];
  const [selStage, setSelStage] = useState('');
  const stage = getMoreStage(examId, selStage);
  const selectionComplete = Boolean(stage);
  const [service, setService] = useState(() => {
    try {
      const open = sessionStorage.getItem('railwayprep_checker_open');
      sessionStorage.removeItem('railwayprep_checker_open');
      return open === 'check' ? 'check' : null;
    } catch { return null; }
  });
  const [category, setCategory] = useState(() => ls('railwayprep_ak_category', 'UR'));
  const [gender, setGender] = useState(() => ls('railwayprep_ssc_gender', 'male'));
  const [stateCode, setStateCode] = useState(() => ls('railwayprep_ssc_state'));
  const [booklet, setBooklet] = useState('');
  const [candidateName, setCandidateName] = useState('');
  const [entries, setEntries] = useState({});
  const [dropped, setDropped] = useState('');
  const [result, setResult] = useState(null);
  const [pool, setPool] = useState(null);
  const [publicData, setPublicData] = useState(null);
  const [previous, setPrevious] = useState(() => loadPreviousChecks(initialBoard));
  const [copied, setCopied] = useState('');
  const [error, setError] = useState('');

  useEffect(() => { lsSet('railwayprep_ak_category', category); }, [category]);
  useEffect(() => { lsSet('railwayprep_ssc_gender', gender); }, [gender]);
  useEffect(() => { lsSet('railwayprep_ssc_state', stateCode); }, [stateCode]);
  useEffect(() => { setEntries({}); setResult(null); setPool(null); setError(''); }, [examId, selStage]);

  const stateName = SSC_STATES.find((s) => s.code === stateCode)?.name || '';
  const sliceLabel = [
    exam.fields?.includes('state') ? (stateName || 'Select state') : '',
    category,
    exam.fields?.includes('gender') ? (gender === 'female' ? 'Female' : 'Male') : '',
  ].filter(Boolean).join(' · ');

  async function loadPublic() {
    if (!stage) return;
    try {
      const data = await fetchCutoffPredictor({
        examPreset: stage.preset,
        zoneCode: exam.fields?.includes('state') ? (stateCode || 'ALL') : 'ALL',
        category,
      });
      setPublicData(data);
    } catch { setPublicData({ error: true }); }
  }
  useEffect(() => { if (service === 'public') loadPublic(); /* eslint-disable-next-line */ }, [service, examId, selStage, stateCode, category]);

  async function submitPool(r) {
    try {
      const { data, error: err } = await supabase.rpc('submit_answer_key_rank_v2', {
        p_shift_key: `${r.stage.preset}:${booklet || 'manual'}`,
        p_exam_title: `${exam.label} ${r.stage.label}`,
        p_exam_preset: r.stage.preset,
        p_category: category,
        p_zone_code: exam.fields?.includes('state') ? (stateCode || 'ALL') : 'ALL',
        p_raw_score: r.score, p_norm_score: r.score,
        p_max_marks: r.meritMax, p_accuracy: r.accuracy,
        p_reservation: exam.fields?.includes('gender') ? gender : '',
        p_device_hash: getOrCreateAnonDeviceHash(),
      });
      if (!err && data) setPool(data);
    } catch { /* honest early-data fallback */ }
  }

  function runCheck() {
    setError('');
    if (!selectionComplete) {
      setError('Please select Board, Exam and Stage first. Your score will be calculated using the rules for that exam.');
      return;
    }
    const list = stage.sections.map((s, i) => ({
      correct: Number(entries[i]?.correct) || 0,
      wrong: Number(entries[i]?.wrong) || 0,
    }));
    if (list.every((e) => e.correct === 0 && e.wrong === 0)) {
      setError(exam.estimator
        ? 'Enter your attempted correct and wrong counts in at least one section.'
        : 'Enter your correct and wrong counts from the official answer key in at least one section.');
      return;
    }
    const r = scoreManualEntry(examId, selStage, list, { droppedQuestions: dropped });
    if (!r) { setError('The score could not be calculated. Please check the counts entered.'); return; }
    setResult(r); setPool(null); setService('result');
    submitPool(r);
    const id = previousCheckId({ candidateName: candidateName || 'Student', shiftKey: `${stage.preset}:${booklet || 'manual'}`, examPreset: stage.preset });
    setPrevious(savePreviousCheck({
      board: initialBoard,
      id, candidateName: candidateName || 'Student', examPreset: stage.preset,
      examLabel: `${exam.label} · ${stage.label}`,
      shiftKey: `${stage.preset}:${booklet || 'manual'}`,
      shiftLabel: booklet ? `Booklet/Set ${booklet}` : 'Manual entry',
      category, zoneCode: stateCode, score: r.score, maxMarks: r.meritMax,
      stateCode, gender,
    }));
  }

  const shareText = result
    ? `My ${exam.label} ${stage?.label || ''} ${exam.estimator ? 'estimated ' : ''}score is ${result.score}/${result.meritMax} (${sliceLabel}). Check yours: https://railwayprep.com${exam.route}`
    : '';

  const tiles = [
    { group: 'FOR STUDENTS — CHECK YOUR RESULT', items: [
      { key: 'check', icon: BarChart3, title: exam.estimator ? 'Estimate Score & Rank' : 'Check Score & Rank', sub: exam.estimator ? 'Attempts-based estimate — no answer key is published before the result' : 'Enter correct/wrong counts from the official key' },
      { key: 'previous', icon: History, title: `Previous ${BOARD_SHORT_LABELS[initialBoard] || ''} Checks`, sub: 'Saved on this device with name and exam' },
      { key: 'challenge', icon: Users, title: 'Friend Challenge', sub: 'Check first, then challenge a friend' },
      { key: 'objection', icon: Flag, title: 'Objection Helper', sub: 'Official process, fee and window' },
    ] },
    { group: 'PUBLIC DATA — NO CHECK NEEDED', items: [
      { key: 'public', icon: BarChart3, title: 'Cutoff & Toppers', sub: 'No check, no login — for students, YouTubers and teachers' },
    ] },
  ];

  function openTile(key) {
    setService(key);
  }

  function onBoard(b) {
    if (b === initialBoard) return;
    const routes = {
      rrb: 'tools/rrb-answer-key-calculator',
      ssc: 'tools/ssc-gd-answer-key-calculator',
      'up-police': 'tools/up-police-constable-answer-key-checker',
      ctet: 'tools/ctet-answer-key-checker',
      banking: 'tools/ibps-po-score-estimator',
      upsc: 'tools/upsc-prelims-answer-key-checker',
      state: 'tools/bihar-police-constable-answer-key-checker',
    };
    try { sessionStorage.setItem('railwayprep_checker_open', 'check'); } catch { /* ignore */ }
    if (onNavigateRoute) onNavigateRoute(routes[b]);
    else window.location.href = `/${routes[b]}`;
  }

  const selectCls = 'w-full rounded-xl border border-[#D7E2EE] dark:border-[#252B3B] bg-white dark:bg-[#141822] px-3 py-2.5 text-sm font-semibold text-[#102A43] dark:text-[#F8FAFC]';
  const numCls = 'w-full rounded-xl border border-[#D7E2EE] dark:border-[#252B3B] bg-white dark:bg-[#141822] px-3 py-2.5 text-sm font-semibold text-[#102A43] dark:text-[#F8FAFC]';

  const sliceFields = (
    <div className="grid grid-cols-2 gap-3">
      <label className="text-xs font-bold text-[#486581]">Candidate Name (saved on this device only)
        <input className={numCls} value={candidateName} onChange={(e) => setCandidateName(e.target.value)} placeholder="Optional" />
      </label>
      <label className="text-xs font-bold text-[#486581]">Category
        <select className={selectCls} value={category} onChange={(e) => setCategory(e.target.value)}>
          {MORE_CATEGORIES.map((c) => <option key={c}>{c}</option>)}
        </select>
      </label>
      {exam.fields?.includes('state') && (
        <label className="text-xs font-bold text-[#486581]">Your State / UT
          <select className={selectCls} value={stateCode} onChange={(e) => setStateCode(e.target.value)}>
            <option value="">Select your state</option>
            {SSC_STATES.map((s) => <option key={s.code} value={s.code}>{s.name}</option>)}
          </select>
        </label>
      )}
      {exam.fields?.includes('gender') && (
        <label className="text-xs font-bold text-[#486581]">Gender
          <select className={selectCls} value={gender} onChange={(e) => setGender(e.target.value)}>
            <option value="male">Male</option><option value="female">Female</option>
          </select>
        </label>
      )}
      {exam.fields?.includes('booklet') && (
        <label className="text-xs font-bold text-[#486581]">Booklet Series / Set / Shift
          <input className={numCls} value={booklet} onChange={(e) => setBooklet(e.target.value)} placeholder="e.g. Set A, Shift 2" />
        </label>
      )}
    </div>
  );

  const qualPct = stage?.qualifyingPctByCategory?.[category];
  const passVerdict = result && stage?.passMarks != null
    ? result.score >= stage.passMarks
    : result && qualPct != null
      ? result.score >= (result.meritMax * qualPct) / 100
      : null;

  return (
    <div className="space-y-5">
      <header>
        <span className="inline-block rounded-full bg-[#FFF1E6] text-[#C24E0A] text-xs font-extrabold px-3 py-1">
          {exam.estimator ? 'SCORE ESTIMATOR — UNOFFICIAL' : 'ANSWER KEY CHECKER'}
        </span>
        <h2 className="text-2xl font-extrabold text-[#102A43] mt-2">{BOARD_TITLES[initialBoard] || 'Answer Key Checker'}</h2>
        <p className="text-sm text-[#486581] mt-1">
          {exam.estimator
            ? 'No answer key is published before the result in banking exams, so enter your attempts and expected correct/wrong counts for an honest estimate. Free, no login.'
            : 'This is an OMR/manual-entry exam: count correct and wrong answers from the official key and enter them section-wise. Free, no login.'}
        </p>
        <div className="mt-3">
          <BoardExamStageSelector
            board={initialBoard} examId={examId} stageId={selStage}
            onBoard={onBoard}
            onExam={(id) => { setExamId(id); setSelStage(''); setResult(null); }}
            onStage={setSelStage}
          />
        </div>
        <p className="text-xs text-[#627D98] mt-2">{exam.cutoffNote}</p>
      </header>

      {service === null && (
        <section>
          <h3 className="text-lg font-extrabold text-[#102A43]">All Services</h3>
          <p className="text-sm text-[#486581]">Everything in one place — check your result, or open public data directly.</p>
          {tiles.map((g) => (
            <div key={g.group} className="mt-4">
              <p className={`text-xs font-extrabold tracking-wide ${g.group.startsWith('PUBLIC') ? 'text-[#0F766E]' : 'text-[#C24E0A]'}`}>{g.group}</p>
              <div className="grid grid-cols-2 gap-3 mt-2">
                {g.items.map((t) => (
                  <button key={t.key} onClick={() => openTile(t.key)} className="text-left bg-white dark:bg-[#141822] border border-[#E3EAF2] dark:border-[#252B3B] rounded-2xl p-4 shadow-[0_4px_18px_rgba(16,42,67,0.06)]">
                    <t.icon className="w-6 h-6 text-[#C24E0A]" />
                    <span className="block font-extrabold text-[#102A43] mt-2">{t.title}</span>
                    <span className="block text-xs text-[#627D98] mt-1">{t.sub}</span>
                  </button>
                ))}
              </div>
            </div>
          ))}
        </section>
      )}

      {service !== null && (
        <button onClick={() => setService(null)} className="inline-flex items-center gap-1 text-sm font-bold text-[#C24E0A]">
          <ArrowLeft className="w-4 h-4" /> All Services
        </button>
      )}

      {service === 'check' && (
        <section className="bg-white dark:bg-[#141822] border border-[#E3EAF2] dark:border-[#252B3B] rounded-2xl p-5 space-y-4">
          <h3 className="font-extrabold text-[#102A43]">{exam.estimator ? 'Estimate Score & Rank' : 'Check Score & Rank'} — {exam.label}{stage ? ` · ${stage.label}` : ''}</h3>
          {!selectionComplete && <p className="text-sm font-semibold text-[#B45309]">Select Board, Exam and Stage above first. Each exam and stage has its own marking rules and rank pool.</p>}
          {sliceFields}
          {stage && stage.sections.map((s, i) => (
            <div key={s.name} className="rounded-2xl border border-[#EEF3F8] p-3">
              <p className="text-sm font-bold text-[#102A43]">{s.name}
                <span className="block text-xs font-semibold text-[#627D98]">{s.questions} questions · {s.maxMarks} marks · +{+s.marksPerQ.toFixed(2)} / -{+s.negativePerWrong.toFixed(2)}{s.qualifyingPct ? ` · qualifying ${s.qualifyingPct}% in this section` : ''}</span>
              </p>
              <div className="grid grid-cols-2 gap-3 mt-2">
                <label className="text-xs font-bold text-[#486581]">Correct
                  <input type="number" min="0" max={s.questions} inputMode="numeric" className={numCls}
                    value={entries[i]?.correct ?? ''}
                    onChange={(e) => setEntries((p) => ({ ...p, [i]: { ...p[i], correct: e.target.value } }))} />
                </label>
                <label className="text-xs font-bold text-[#486581]">Wrong
                  <input type="number" min="0" max={s.questions} inputMode="numeric" className={numCls}
                    value={entries[i]?.wrong ?? ''}
                    onChange={(e) => setEntries((p) => ({ ...p, [i]: { ...p[i], wrong: e.target.value } }))} />
                </label>
              </div>
            </div>
          ))}
          {stage && stage.sections.length === 1 && !exam.estimator && (
            <label className="block text-xs font-bold text-[#486581]">Questions dropped/ignored in the final key (optional)
              <input type="number" min="0" inputMode="numeric" className={numCls} value={dropped}
                onChange={(e) => setDropped(e.target.value)} placeholder="0" />
            </label>
          )}
          <button disabled={!selectionComplete} onClick={runCheck}
            className="w-full rounded-xl bg-[#C24E0A] disabled:opacity-50 text-white font-extrabold py-3">
            {selectionComplete ? (exam.estimator ? 'Estimate My Score & Rank' : 'Check My Score & Rank') : 'Select Exam and Stage First'}
          </button>
          {error && <p className="text-sm font-semibold text-[#B42318]">{error}</p>}
          <p className="text-xs text-[#627D98]">Your name stays on this device and is never sent to our server. Only the score and category slice are added anonymously to the rank pool.</p>
        </section>
      )}

      {service === 'result' && result && (
        <section className="space-y-4">
          {exam.estimator && <p className="text-xs font-extrabold text-[#B45309] bg-[#FEF6E7] rounded-xl px-3 py-2">Unofficial estimate — no answer key is published before the result. The official score is normalised and may differ.</p>}
          <div className="bg-[#102A43] text-white rounded-2xl p-5">
            <p className="text-xs font-bold opacity-80">{exam.label} · {stage.label} · {sliceLabel}</p>
            <p className="text-4xl font-extrabold mt-1">{result.score}<span className="text-lg opacity-70">/{result.meritMax}</span></p>
            <p className="text-sm opacity-90 mt-1">Correct {result.totalCorrect} · Wrong {result.totalWrong} · Accuracy {result.accuracy}%</p>
            {result.droppedNote && <p className="text-sm mt-1">{result.droppedNote}</p>}
            {pool?.rank || pool?.shift_rank
              ? <p className="text-sm mt-1">Live rank among students who checked here: <b>#{pool.rank || pool.shift_rank}</b></p>
              : <p className="text-sm mt-1 opacity-80">Live rank: early data. As more students check, the category rank will appear here. We do not display invented figures.</p>}
          </div>

          {(stage.passMarks != null || qualPct != null) && (
            <div className="bg-white dark:bg-[#141822] border border-[#E3EAF2] dark:border-[#252B3B] rounded-2xl p-5">
              <h4 className="font-extrabold text-[#102A43]">Qualifying Verdict</h4>
              <p className="text-sm text-[#486581] mt-1">
                {stage.passMarks != null
                  ? <>Pass mark: {stage.passMarks}/{result.meritMax}{stage.concessionMarks ? ` (many recruiting authorities accept ${stage.concessionMarks} for SC/ST/OBC/PwD — verify with the recruiting body)` : ''} — </>
                  : <>Minimum qualifying for {category}: {qualPct}% = {((result.meritMax * qualPct) / 100).toFixed(2)}/{result.meritMax} — </>}
                <b className={passVerdict ? 'text-[#0F766E]' : 'text-[#B42318]'}>{passVerdict ? 'Qualified ✓' : 'Not qualified ✗'}</b>
              </p>
              <p className="text-xs text-[#627D98] mt-1">{exam.cutoffNote}</p>
            </div>
          )}

          {result.sections.some((s) => s.qualifyingPct) && (
            <div className="bg-white dark:bg-[#141822] border border-[#E3EAF2] dark:border-[#252B3B] rounded-2xl p-5">
              <h4 className="font-extrabold text-[#102A43]">Sectional Qualifying Gates</h4>
              {result.sections.filter((s) => s.qualifyingPct).map((s) => (
                <div key={s.name} className="flex justify-between gap-3 py-2 border-b border-[#EEF3F8] last:border-0 text-sm">
                  <span className="text-[#243B53]">{s.name} (min {s.qualifyingPct}%)</span>
                  <span><b className="text-[#102A43]">{s.score}/{s.maxMarks}</b> · <b className={s.score >= (s.maxMarks * s.qualifyingPct) / 100 ? 'text-[#0F766E]' : 'text-[#B42318]'}>{s.score >= (s.maxMarks * s.qualifyingPct) / 100 ? 'Qualified' : 'Not qualified'}</b></span>
                </div>
              ))}
              <p className="text-xs text-[#627D98] mt-1">Failing any sectional gate removes the candidate regardless of the total score.</p>
            </div>
          )}

          <div className="bg-white dark:bg-[#141822] border border-[#E3EAF2] dark:border-[#252B3B] rounded-2xl p-5">
            <h4 className="font-extrabold text-[#102A43]">Section-wise Marks</h4>
            {result.sections.map((s) => (
              <div key={s.name} className="flex justify-between gap-3 py-2 border-b border-[#EEF3F8] last:border-0 text-sm">
                <span className="text-[#243B53]">{s.name}
                  <span className="block text-xs text-[#627D98]">Correct {s.correct} · Wrong {s.wrong} · Skipped {s.skipped}</span></span>
                <b className="text-[#102A43]">{s.score}/{s.maxMarks}</b>
              </div>
            ))}
          </div>

          <div className="bg-white dark:bg-[#141822] border border-[#E3EAF2] dark:border-[#252B3B] rounded-2xl p-5 space-y-3">
            <h4 className="font-extrabold text-[#102A43]">Share & Challenge</h4>
            <div className="flex flex-wrap gap-2">
              <a className="rounded-xl bg-[#128C4B] text-white font-bold px-4 py-2.5 text-sm" target="_blank" rel="noreferrer" href={`https://wa.me/?text=${encodeURIComponent(shareText)}`}>WhatsApp</a>
              <a className="rounded-xl bg-[#229ED9] text-white font-bold px-4 py-2.5 text-sm" target="_blank" rel="noreferrer" href={`https://t.me/share/url?url=${encodeURIComponent(`https://railwayprep.com${exam.route}`)}&text=${encodeURIComponent(shareText)}`}>Telegram</a>
              <button className="rounded-xl border border-[#D7E2EE] font-bold px-4 py-2.5 text-sm inline-flex items-center gap-1"
                onClick={() => { navigator.clipboard?.writeText(shareText); setCopied('share'); }}>
                <Copy className="w-4 h-4" /> {copied === 'share' ? 'Copied' : 'Copy Challenge'}
              </button>
              <button className="rounded-xl border border-[#D7E2EE] font-bold px-4 py-2.5 text-sm" onClick={() => setService('objection')}>Objection Helper</button>
              <button className="rounded-xl border border-[#D7E2EE] font-bold px-4 py-2.5 text-sm" onClick={() => setService('public')}>Cutoff & Toppers</button>
            </div>
          </div>
        </section>
      )}

      {service === 'previous' && (
        <section className="bg-white dark:bg-[#141822] border border-[#E3EAF2] dark:border-[#252B3B] rounded-2xl p-5">
          <div className="flex items-center justify-between gap-2">
            <h3 className="font-extrabold text-[#102A43]">Previous {BOARD_SHORT_LABELS[initialBoard] || ''} Checks</h3>
            {previous.length > 0 && (
              <button type="button" onClick={() => setPrevious(clearPreviousChecks(initialBoard))}
                className="text-[11px] font-bold text-[#BE123C] hover:underline cursor-pointer">
                Clear all {BOARD_SHORT_LABELS[initialBoard] || ''} checks
              </button>
            )}
          </div>
          {previous.length === 0 && <p className="text-sm text-[#486581] mt-2">No checks are saved yet for this board. Check your score first and it will be remembered here with the name and exam.</p>}
          {previous.map((p) => (
            <div key={p.id} className="flex justify-between py-2 border-b border-[#EEF3F8] last:border-0 text-sm">
              <span><b className="text-[#102A43]">{p.nickname || p.candidateName || 'Student'}</b>
                <span className="block text-xs text-[#627D98]">{p.examLabel || p.examPreset} · {p.shiftLabel || ''} · {p.category || ''}</span></span>
              <b>{p.score != null ? `${p.score}/${p.maxMarks || ''}` : ''}</b>
            </div>
          ))}
        </section>
      )}

      {(service === 'challenge' || service === 'objection') && (
        <section className="bg-white dark:bg-[#141822] border border-[#E3EAF2] dark:border-[#252B3B] rounded-2xl p-5 space-y-3">
          <h3 className="font-extrabold text-[#102A43]">{service === 'challenge' ? 'Friend Challenge' : 'Objection Helper'}</h3>
          <p className="text-sm text-[#486581]">
            {service === 'objection' ? exam.objection : 'Check your score first, then challenge a friend from your result. Your friend can check their own score and compare.'}
          </p>
          <button onClick={() => setService(result ? 'result' : 'check')} className="rounded-xl bg-[#C24E0A] text-white font-extrabold px-5 py-3">
            {result ? 'Back to Result' : 'Check Score & Rank'}
          </button>
        </section>
      )}

      {service === 'public' && (
        <section className="bg-white dark:bg-[#141822] border border-[#E3EAF2] dark:border-[#252B3B] rounded-2xl p-5 space-y-4">
          <h3 className="font-extrabold text-[#102A43]">Cutoff & Toppers — {exam.label}{stage ? ` · ${stage.label}` : ''}</h3>
          <p className="text-sm text-[#486581]">No check and no login required — for students, YouTubers, bloggers and teachers. {exam.cutoffNote}</p>
          {sliceFields}
          {!selectionComplete && <p className="text-sm font-semibold text-[#B45309]">Select Exam and Stage above to see data for that stage.</p>}
          {exam.fields?.includes('state') && !stateCode && <p className="text-sm font-semibold text-[#B45309]">Select your state. The cutoff is decided state-wise, so no All-India cutoff is shown.</p>}
          {publicData?.error && <p className="text-sm text-[#486581]">The data could not be loaded. Please try again shortly.</p>}
          {publicData && !publicData.error && (
            <div className="text-sm text-[#243B53] space-y-2">
              <p>Students checked ({sliceLabel}): <b>{publicData.slice?.n ?? publicData.n ?? 0}</b></p>
              {(publicData.slice?.n ?? publicData.n ?? 0) < 30
                ? <p className="font-semibold text-[#B45309]">Early data — more students need to check their scores before a reliable cutoff estimate is possible. We do not display invented figures.</p>
                : <p>Average marks: <b>{publicData.slice?.avg ?? '—'}</b> · Top score: <b>{publicData.slice?.top ?? '—'}</b></p>}
              {Array.isArray(publicData.top10) && publicData.top10.length > 0 && (
                <div>{publicData.top10.slice(0, 10).map((t, i) => (
                  <div key={i} className="flex justify-between py-1 border-b border-[#EEF3F8]"><span>Student #{i + 1}</span><b>{t.score ?? t.raw_score}</b></div>
                ))}</div>
              )}
            </div>
          )}
          <div className="flex flex-wrap gap-2">
            <button className="rounded-xl border border-[#D7E2EE] font-bold px-4 py-2.5 text-sm inline-flex items-center gap-1"
              onClick={() => { navigator.clipboard?.writeText(`https://railwayprep.com${exam.route}`); setCopied('link'); }}>
              <Share2 className="w-4 h-4" /> {copied === 'link' ? 'Copied' : 'Copy Page Link'}
            </button>
          </div>
        </section>
      )}
    </div>
  );
}
