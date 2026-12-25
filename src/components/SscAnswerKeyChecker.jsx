import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft, BarChart3, Copy, Flag, History, Share2, Upload, Users,
} from 'lucide-react';
import { SSC_EXAMS, SSC_STATES, SSC_CATEGORIES, qualifyingPct, scoreSscSheet, buildSscSampleHtml, equipercentileEstimate, getSscStageConfig } from '../utils/sscExamRules';
import { loadPreviousChecks, savePreviousCheck, clearPreviousChecks, previousCheckId } from '../utils/previousChecks';
import { fetchCutoffPredictor } from '../utils/cutoffPredictor';
import { getOrCreateAnonDeviceHash } from '../utils/shiftRankService';
import { supabase } from '../lib/supabaseClient';
import BoardExamStageSelector from './BoardExamStageSelector';
import { getStage, detectSelectionFromTitle } from '../utils/checkerBoards';

const ls = (k, d = '') => { try { return localStorage.getItem(k) || d; } catch { return d; } };
const lsSet = (k, v) => { try { localStorage.setItem(k, v); } catch { /* ignore */ } };

export default function SscAnswerKeyChecker({ initialExam = 'ssc-gd', onNavigateRoute = null }) {
  const [examId, setExamId] = useState(SSC_EXAMS[initialExam] ? initialExam : 'ssc-gd');
  const exam = SSC_EXAMS[examId];
  // Board → Exam → Stage/Tier compulsory before checking.
  const [selStage, setSelStage] = useState('');
  const [pendingMismatch, setPendingMismatch] = useState(null);
  const selectedStage = getStage('ssc', examId, selStage);
  const selectionComplete = Boolean(selectedStage);
  const [service, setService] = useState(() => {
    try {
      const open = sessionStorage.getItem('railwayprep_checker_open');
      sessionStorage.removeItem('railwayprep_checker_open');
      return open === 'check' ? 'check' : null;
    } catch { return null; }
  }); // null = All Services hub
  const [stateCode, setStateCode] = useState(() => ls('railwayprep_ssc_state'));
  const [category, setCategory] = useState(() => ls('railwayprep_ak_category', 'UR'));
  const [area, setArea] = useState(() => ls('railwayprep_ssc_area', 'G'));
  const [gender, setGender] = useState(() => ls('railwayprep_ssc_gender', 'male'));
  const [ageGroup, setAgeGroup] = useState(() => ls('railwayprep_ssc_age', '18-25'));
  const [ncc, setNcc] = useState('none');
  const [postGroup, setPostGroup] = useState(() => ls('railwayprep_ssc_post_group'));
  const cfg = getSscStageConfig(examId, selStage) || exam;
  const isStateWise = examId === 'ssc-gd' || examId === 'ssc-mts';
  const postGroupLabel = (exam.postGroups || []).find(([v]) => v === postGroup)?.[1] || (exam.postGroups?.[0]?.[1] || '');
  const [pasteText, setPasteText] = useState('');
  const [result, setResult] = useState(null);
  const [isSample, setIsSample] = useState(false);
  const [error, setError] = useState('');
  const [pool, setPool] = useState(null);
  const [publicData, setPublicData] = useState(null);
  const [previous, setPrevious] = useState(() => loadPreviousChecks('ssc'));
  const [copied, setCopied] = useState('');
  const fileRef = useRef(null);

  useEffect(() => { lsSet('railwayprep_ssc_state', stateCode); }, [stateCode]);
  useEffect(() => { lsSet('railwayprep_ak_category', category); }, [category]);
  useEffect(() => { lsSet('railwayprep_ssc_area', area); lsSet('railwayprep_ssc_gender', gender); lsSet('railwayprep_ssc_age', ageGroup); }, [area, gender, ageGroup]);

  const stateName = SSC_STATES.find((s) => s.code === stateCode)?.name || '';
  const genderLabel = gender === 'female' ? 'Female' : 'Male';
  const sliceLabel = examId === 'ssc-gd'
    ? `${stateName || 'Select state'} · ${{ G: 'General area', B: 'Border area', N: 'Naxal/Militancy area' }[area]} · ${genderLabel} · ${category}`
    : examId === 'ssc-mts'
      ? `${stateName || 'Select state'} · ${category} · Age ${ageGroup}`
      : [category, exam.fields?.includes('gender') ? genderLabel : '', exam.postGroups ? postGroupLabel : ''].filter(Boolean).join(' · ');

  async function loadPublic() {
    try {
      const data = await fetchCutoffPredictor({ examPreset: cfg.preset, zoneCode: isStateWise ? (stateCode || 'ALL') : 'ALL', category });
      setPublicData(data);
    } catch { setPublicData({ error: true }); }
  }
  useEffect(() => { if (service === 'public') loadPublic(); /* eslint-disable-next-line */ }, [service, examId, selStage, stateCode, category]);

  async function submitPool(r) {
    // Aggregate-only submission: score + slice fields, no name/roll/link.
    // zone_code carries the state code for SSC presets (exam-scoped rows).
    try {
      const { data, error: err } = await supabase.rpc('submit_answer_key_rank_v2', {
        p_shift_key: r.shiftKey, p_exam_title: r.examTitle, p_exam_preset: r.exam.preset,
        p_category: category, p_zone_code: isStateWise ? (stateCode || 'ALL') : 'ALL',
        p_raw_score: r.meritScore, p_norm_score: r.meritScore,
        p_max_marks: r.exam.meritMaxMarks, p_accuracy: r.accuracy,
        p_reservation: r.exam.id === 'ssc-gd' ? `${area}-${gender}` : r.exam.id === 'ssc-mts' ? ageGroup : [postGroup || exam.postGroups?.[0]?.[0] || '', exam.fields?.includes('gender') ? gender : ''].filter(Boolean).join('-'),
        p_device_hash: getOrCreateAnonDeviceHash(),
      });
      if (!err && data) setPool(data);
    } catch { /* local-only fallback: honest early-data state */ }
    import('../utils/toughestQuestions.js')
      .then((m) => m.submitAnswerKeyQuestionStats({
        result: { questions: r.questions }, examPreset: r.exam.preset,
        shiftKey: r.shiftKey, shiftLabel: `${r.exam.label} ${r.shiftDate} ${r.shiftTime}`.trim(),
      })).catch(() => {});
  }

  function runCheck(html, sample = false, opts = {}) {
    setError('');
    if (!selectionComplete && !sample && !opts.confirmMismatch) {
      setError('Please select Board, Exam and Stage/Tier first. Your score and rank will be calculated using the rules for that exam.');
      setService('check');
      return;
    }
    const r = scoreSscSheet(opts.examOverride || examId, html, opts.stageOverride || selStage);
    if (!r) { setError('The sheet could not be read. Please upload the response sheet HTML file or paste the complete HTML.'); return; }
    if (!sample && !opts.confirmMismatch) {
      const detected = detectSelectionFromTitle(r.examTitle);
      if (detected && (detected.board !== 'ssc' || detected.examId !== examId || detected.stageId !== selStage)) {
        setPendingMismatch({ html, detected, sheetTitle: r.examTitle });
        setService('check');
        return;
      }
    }
    setPendingMismatch(null);
    setResult(r); setIsSample(sample); setPool(null); setService('result');
    if (!sample) {
      submitPool(r);
      const id = previousCheckId({ candidateName: r.candidateName, shiftKey: r.shiftKey, examPreset: r.exam.preset });
      setPrevious(savePreviousCheck({
        board: 'ssc',
        id, candidateName: r.candidateName, examPreset: r.exam.preset, examLabel: `${r.exam.label} · ${r.stageLabel || selectedStage?.label || 'CBE'}`,
        shiftKey: r.shiftKey, shiftLabel: `${r.shiftDate} ${r.shiftTime}`.trim(),
        category, zoneCode: stateCode, score: r.meritScore, maxMarks: r.exam.meritMaxMarks,
        stateCode, area, gender, ageGroup, postGroup,
      }));
    }
  }

  async function onFile(e) {
    const f = e.target.files?.[0];
    if (!f) return;
    const text = await f.text();
    if (/<[a-z][\s\S]*>/i.test(text)) runCheck(text);
    else setError('No text could be extracted from the PDF. Please save the response sheet HTML file from your SSC login and upload it, or paste the HTML.');
  }

  const nccBonus = exam.nccBonus ? (exam.nccBonus[ncc] || 0) : exam.nccBonusPct ? ((exam.nccBonusPct[ncc] || 0) / 100) * (result?.exam.meritMaxMarks || cfg.meritMaxMarks || 0) : 0;
  const percentile = pool?.percentile ?? pool?.shift_percentile ?? null;
  const normEst = result ? equipercentileEstimate(result.meritScore + nccBonus, result.exam.meritMaxMarks, percentile) : null;
  const qualPct = exam.qualifying?.[category] ?? qualifyingPct(category);
  const shareText = result
    ? `My ${exam.label} ${result.stageLabel || ''} score is ${result.meritScore}/${result.exam.meritMaxMarks} (${sliceLabel}). Check your answer key: https://railwayprep.com${exam.route}`
    : '';

  const tiles = [
    { group: 'FOR STUDENTS — CHECK YOUR RESULT', items: [
      { key: 'check', icon: Upload, title: 'Check Score & Rank', sub: 'Upload response sheet' },
      { key: 'previous', icon: History, title: 'Previous SSC Checks', sub: 'Saved on this device — SSC checks only' },
      { key: 'challenge', icon: Users, title: 'Friend Challenge', sub: 'Check first, then challenge a friend' },
      { key: 'objection', icon: Flag, title: 'Objection Helper', sub: '₹50 per question on ssc.gov.in' },
    ] },
    { group: 'PUBLIC DATA — NO CHECK NEEDED', items: [
      { key: 'public', icon: BarChart3, title: isStateWise ? 'State-wise Cutoff & Toppers' : 'Category-wise Cutoff & Toppers', sub: 'No answer key paste, no login' },
    ] },
  ];

  function openTile(key) {
    setService(key);
  }

  const selectCls = 'w-full rounded-xl border border-[#D7E2EE] dark:border-[#252B3B] bg-white dark:bg-[#141822] px-3 py-2.5 text-sm font-semibold text-[#102A43] dark:text-[#F8FAFC]';
  const chip = (active) => `px-3 py-1.5 rounded-full text-sm font-bold border ${active ? 'bg-[#102A43] text-white border-[#102A43]' : 'bg-white dark:bg-[#141822] text-[#102A43] dark:text-[#F8FAFC] border-[#D7E2EE] dark:border-[#252B3B]'}`;

  const sliceFields = (
    <div className="grid grid-cols-2 gap-3">
      {isStateWise && (
      <label className="col-span-2 text-xs font-bold text-[#486581]">Your State / UT (domicile)
        <select className={selectCls} value={stateCode} onChange={(e) => setStateCode(e.target.value)}>
          <option value="">Select your state</option>
          {SSC_STATES.map((s) => <option key={s.code} value={s.code}>{s.name}</option>)}
        </select>
      </label>
      )}
      <label className="text-xs font-bold text-[#486581]">Category
        <select className={selectCls} value={category} onChange={(e) => setCategory(e.target.value)}>
          {SSC_CATEGORIES.map((c) => <option key={c}>{c}</option>)}
        </select>
      </label>
      {exam.fields?.includes('gender') && examId !== 'ssc-gd' && (
        <label className="text-xs font-bold text-[#486581]">Gender
          <select className={selectCls} value={gender} onChange={(e) => setGender(e.target.value)}>
            <option value="male">Male</option><option value="female">Female</option>
          </select>
        </label>
      )}
      {exam.fields?.includes('ncc') && examId !== 'ssc-gd' && (
        <label className="text-xs font-bold text-[#486581]">NCC Certificate (bonus)
          <select className={selectCls} value={ncc} onChange={(e) => setNcc(e.target.value)}>
            <option value="none">None</option><option value="A">A — 2% bonus</option><option value="B">B — 3% bonus</option><option value="C">C — 5% bonus</option>
          </select>
        </label>
      )}
      {examId === 'ssc-gd' && (<>
        <label className="text-xs font-bold text-[#486581]">Area
          <select className={selectCls} value={area} onChange={(e) => setArea(e.target.value)}>
            <option value="G">General area</option><option value="B">Border Guarding district</option><option value="N">Militancy / Naxal area</option>
          </select>
        </label>
        <label className="text-xs font-bold text-[#486581]">Gender
          <select className={selectCls} value={gender} onChange={(e) => setGender(e.target.value)}>
            <option value="male">Male</option><option value="female">Female</option>
          </select>
        </label>
        <label className="text-xs font-bold text-[#486581]">NCC Certificate (bonus)
          <select className={selectCls} value={ncc} onChange={(e) => setNcc(e.target.value)}>
            <option value="none">None</option><option value="A">A — +3.2 marks</option><option value="B">B — +4.8 marks</option><option value="C">C — +8 marks</option>
          </select>
        </label>
      </>)}
      {!isStateWise && exam.postGroups && (
        <label className="text-xs font-bold text-[#486581]">{examId === 'ssc-cgl' ? 'Post List' : examId === 'ssc-steno' ? 'Grade' : examId === 'ssc-je' ? 'Branch / Part' : examId === 'ssc-imd' ? 'Subject Stream' : examId === 'ssc-cpo-si' ? 'Force / Post' : 'Post Group'}
          <select className={selectCls} value={postGroup || exam.postGroups[0][0]} onChange={(e) => { setPostGroup(e.target.value); lsSet('railwayprep_ssc_post_group', e.target.value); }}>
            {exam.postGroups.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
          </select>
        </label>
      )}
      {examId === 'ssc-mts' && (
        <label className="text-xs font-bold text-[#486581]">Age Group
          <select className={selectCls} value={ageGroup} onChange={(e) => setAgeGroup(e.target.value)}>
            <option value="18-25">18–25 years</option><option value="18-27">18–27 years</option>
          </select>
        </label>
      )}
    </div>
  );

  return (
    <div className="space-y-5">
      <header>
        <span className="inline-block rounded-full bg-[#FFF1E6] text-[#C24E0A] text-xs font-extrabold px-3 py-1">ALL SSC EXAMS</span>
        <h2 className="text-2xl font-extrabold text-[#102A43] mt-2">SSC Answer Key Checker</h2>
        <p className="text-sm text-[#486581] mt-1">Upload your response sheet — score, live rank and expected cutoff in seconds. Free, no login.</p>
        <div className="mt-3">
          <BoardExamStageSelector
            board="ssc" examId={examId} stageId={selStage}
            onBoard={(b) => {
              const routes = {
                rrb: 'tools/rrb-answer-key-calculator',
                'up-police': 'tools/up-police-constable-answer-key-checker',
                ctet: 'tools/ctet-answer-key-checker',
                banking: 'tools/ibps-po-score-estimator',
                upsc: 'tools/upsc-prelims-answer-key-checker',
                state: 'tools/bihar-police-constable-answer-key-checker',
              };
              if (routes[b]) {
                try { sessionStorage.setItem('railwayprep_checker_open', 'check'); } catch { /* ignore */ }
                if (onNavigateRoute) onNavigateRoute(routes[b]);
                else window.location.href = `/${routes[b]}`;
              }
            }}
            onExam={(id) => { setExamId(id); setSelStage(''); setResult(null); setPendingMismatch(null); }}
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
          <h3 className="font-extrabold text-[#102A43]">Check Score & Rank — {exam.label}{selectedStage ? ` · ${selectedStage.label}` : ''}</h3>
          <p className="text-sm text-[#486581]">The SSC response sheet is available inside your login at ssc.gov.in. Upload the sheet HTML file or paste the complete HTML. Your name and roll number stay on this device and are never sent to our server.</p>
          {sliceFields}
          {pendingMismatch && (
            <div className="rounded-2xl border border-[#F0C9A8] bg-[#FEF6E7] p-4 space-y-3" role="alert">
              <p className="text-sm font-extrabold text-[#92400E]">Your sheet and selection do not match</p>
              <p className="text-xs leading-relaxed text-[#78350F]">
                You selected: <b>{exam.label}</b>. The sheet is titled: <b>{pendingMismatch.sheetTitle || 'exam name not found'}</b>.
                {pendingMismatch.detected ? ` This appears to be ${pendingMismatch.detected.exam.label} · ${pendingMismatch.detected.stage.label}.` : ''}
                {' '}An incorrect selection will produce an incorrect score and rank pool.
              </p>
              <div className="flex flex-wrap gap-2">
                {pendingMismatch.detected?.board === 'ssc' && (
                  <button className="min-h-[44px] px-4 py-2.5 rounded-xl bg-[#102A43] text-white font-bold text-sm"
                    onClick={() => {
                      const d = pendingMismatch.detected;
                      setExamId(d.examId); setSelStage(d.stageId);
                      runCheck(pendingMismatch.html, false, { confirmMismatch: true, examOverride: d.examId, stageOverride: d.stageId });
                    }}>
                    Use the exam on the sheet — {pendingMismatch.detected.exam.label}
                  </button>
                )}
                <button className="min-h-[44px] px-4 py-2.5 rounded-xl bg-white dark:bg-[#141822] border border-[#DFE3E8] dark:border-[#252B3B] text-[#102A43] dark:text-[#F8FAFC] font-bold text-sm"
                  onClick={() => runCheck(pendingMismatch.html, false, { confirmMismatch: true })}>
                  My selection is correct — check with this selection
                </button>
              </div>
            </div>
          )}
          <input ref={fileRef} type="file" accept=".html,.htm,.txt" className="hidden" onChange={onFile} />
          <button disabled={!selectionComplete} onClick={() => fileRef.current?.click()} className="w-full rounded-xl bg-[#EA580C] hover:bg-[#C24E0A] disabled:opacity-50 text-white rp-keep-white font-extrabold py-3 cursor-pointer">
            {selectionComplete ? 'Upload Response Sheet' : 'Select Exam and Stage/Tier First'}
          </button>
          <textarea value={pasteText} onChange={(e) => setPasteText(e.target.value)} rows={4}
            placeholder="Or paste the response sheet HTML here…"
            className="w-full rounded-xl border border-[#D7E2EE] p-3 text-sm" />
          <div className="flex gap-2">
            <button disabled={!selectionComplete} onClick={() => runCheck(pasteText)} className="flex-1 rounded-xl bg-[#102A43] disabled:opacity-50 text-white font-extrabold py-3">
              {selectionComplete ? 'Check My Score & Rank' : 'Select Exam and Stage/Tier First'}
            </button>
            <button onClick={() => { const st = selStage || (exam.stages ? (exam.stages.tier2 ? 'tier2' : exam.stages.paper2 ? 'paper2' : Object.keys(exam.stages)[0]) : 'cbe'); setSelStage(st); runCheck(buildSscSampleHtml(examId, st), true, { stageOverride: st }); }} className="rounded-xl border border-[#D7E2EE] font-bold px-4">Sample Demo</button>
          </div>
          {error && <p className="text-sm font-semibold text-[#B42318]">{error}</p>}
        </section>
      )}

      {service === 'result' && result && (
        <section className="space-y-4">
          {isSample && <p className="text-xs font-extrabold text-[#B45309] bg-[#FEF6E7] rounded-xl px-3 py-2">Sample preview — this is a demonstration sheet, not an actual result.</p>}
          {result.countWarning && <p className="text-sm font-semibold text-[#B45309]">{result.countWarning}</p>}
          <div className="bg-[#102A43] text-white rounded-2xl p-5">
            <p className="text-xs font-bold opacity-80">{exam.label} · {result.stageLabel} · {sliceLabel}</p>
            <p className="text-4xl font-extrabold mt-1">{result.meritScore}<span className="text-lg opacity-70">/{result.exam.meritMaxMarks}</span></p>
            <p className="text-sm opacity-90 mt-1">
              {result.meritNote || 'Merit score'} · Correct {result.meritCorrect} · Wrong {result.meritWrong} · Skipped {result.meritSkipped} · Accuracy {result.accuracy}%
            </p>
            {nccBonus > 0 && <p className="text-sm mt-1">NCC bonus +{nccBonus} → {(result.meritScore + nccBonus).toFixed(2)} (added to the normalised marks)</p>}
            {normEst != null
              ? <p className="text-sm mt-1">Normalised estimate (equipercentile, crowd data): <b>{normEst}</b> — this is an estimate, not the official SSC normalised score.</p>
              : <p className="text-sm mt-1 opacity-80">More student data is needed for a normalised estimate. SSC uses the equipercentile method, so exact normalised marks cannot be derived from a single sheet.</p>}
            {pool?.rank || pool?.shift_rank
              ? <p className="text-sm mt-1">Live rank among students who checked here: <b>#{pool.rank || pool.shift_rank}</b></p>
              : <p className="text-sm mt-1 opacity-80">Live rank: early data. As more students check their scores, the {isStateWise ? 'state and category' : 'category and post'} rank will appear here.</p>}
          </div>

          {result.sessionI && (
            <div className="bg-white dark:bg-[#141822] border border-[#E3EAF2] dark:border-[#252B3B] rounded-2xl p-5">
              <h4 className="font-extrabold text-[#102A43]">Session-I (Qualifying Only)</h4>
              <p className="text-sm text-[#486581] mt-1">{result.sessionI.score}/{result.sessionI.max} · Qualifying mark: {qualPct}% = {(result.sessionI.max * qualPct / 100).toFixed(1)} marks ({category}) — <b>{result.sessionI.score >= result.sessionI.max * qualPct / 100 ? 'Qualified ✓' : 'Not qualified ✗'}</b>. Session-I marks are not counted in the merit score.</p>
              <p className="text-sm text-[#486581] mt-1">Session-II qualifying: {qualPct}% = {(150 * qualPct / 100).toFixed(1)}/150 — <b>{result.meritScore >= 150 * qualPct / 100 ? 'Qualified ✓' : 'Not qualified ✗'}</b></p>
            </div>
          )}
          {!result.sessionI && (
            <div className="bg-white dark:bg-[#141822] border border-[#E3EAF2] dark:border-[#252B3B] rounded-2xl p-5">
              <h4 className="font-extrabold text-[#102A43]">Minimum Qualifying</h4>
              <p className="text-sm text-[#486581] mt-1">For {category}: {qualPct}% = {(result.exam.meritMaxMarks * qualPct / 100).toFixed(2)}/{result.exam.meritMaxMarks} — <b>{result.meritScore >= result.exam.meritMaxMarks * qualPct / 100 ? 'Qualified ✓' : 'Not qualified ✗'}</b>. This is the qualifying floor before normalisation and bonus; the actual cutoff follows the basis above: {exam.cutoffBasis}.</p>
            </div>
          )}

          {exam.sectionalGates && result.groups?.length > 0 && (
            <div className="bg-white dark:bg-[#141822] border border-[#E3EAF2] dark:border-[#252B3B] rounded-2xl p-5">
              <h4 className="font-extrabold text-[#102A43]">Sectional Qualifying Gates</h4>
              <p className="text-xs text-[#627D98] mt-1">Minimum qualifying for {category} is {qualPct}% in each section/module. Failing any gate removes the candidate regardless of the total. {examId === 'ssc-cgl' ? 'DEST is a separate qualifying test (8,000 KDPH).' : 'The Typing/Skill Test is a separate qualifying test for the post.'}</p>
              {result.groups.map((g) => (
                <div key={g.name} className="flex justify-between gap-3 py-2 border-b border-[#EEF3F8] last:border-0 text-sm">
                  <span className="text-[#243B53]">{g.name}</span>
                  <span><b className="text-[#102A43]">{g.score}/{g.maxMarks}</b> · <b className={g.score >= g.maxMarks * qualPct / 100 ? 'text-[#0F766E]' : 'text-[#B42318]'}>{g.score >= g.maxMarks * qualPct / 100 ? 'Qualified' : 'Not qualified'}</b></span>
                </div>
              ))}
            </div>
          )}

          <div className="bg-white dark:bg-[#141822] border border-[#E3EAF2] dark:border-[#252B3B] rounded-2xl p-5">
            <h4 className="font-extrabold text-[#102A43]">Section-wise Marks</h4>
            {result.sections.map((s) => (
              <div key={s.name} className="flex justify-between gap-3 py-2 border-b border-[#EEF3F8] last:border-0 text-sm">
                <span className="text-[#243B53]">{s.name}{s.merit ? '' : ' (qualifying)'}<span className="block text-xs text-[#627D98]">Correct {s.correct} · Wrong {s.wrong} · Skipped {s.skipped} · +{s.positive}/−{s.negative}</span></span>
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
              <button className="rounded-xl border border-[#D7E2EE] font-bold px-4 py-2.5 text-sm" onClick={() => setService('public')}>{isStateWise ? 'State-wise' : 'Category-wise'} Cutoff & Toppers</button>
            </div>
          </div>
        </section>
      )}

      {service === 'previous' && (
        <section className="bg-white dark:bg-[#141822] border border-[#E3EAF2] dark:border-[#252B3B] rounded-2xl p-5">
          <div className="flex items-center justify-between gap-2">
            <h3 className="font-extrabold text-[#102A43]">Previous SSC Checks</h3>
            {previous.length > 0 && (
              <button type="button" onClick={() => setPrevious(clearPreviousChecks('ssc'))}
                className="text-[11px] font-bold text-[#BE123C] hover:underline cursor-pointer">
                Clear all SSC checks
              </button>
            )}
          </div>
          {previous.length === 0 && <p className="text-sm text-[#486581] mt-2">No SSC checks are saved yet. Check your score first and it will be remembered here with the name and exam.</p>}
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
          {service === 'objection' ? (
            <p className="text-sm text-[#486581]">SSC objections can be submitted only through your ssc.gov.in login, at <b>₹50 per question</b>, usually within a 3–5 day window. Keep the question number, the correct answer and supporting evidence ready. Objections are not accepted against the final answer key. Check your score first; the list of incorrect questions will then appear in your result.</p>
          ) : (
            <p className="text-sm text-[#486581]">Check your score first, then challenge a friend from your result. Your friend can check their own score and compare.</p>
          )}
          <button onClick={() => setService(result ? 'result' : 'check')} className="rounded-xl bg-[#C24E0A] text-white font-extrabold px-5 py-3">
            {result ? 'Back to Result' : 'Check Score & Rank'}
          </button>
        </section>
      )}

      {service === 'public' && (
        <section className="bg-white dark:bg-[#141822] border border-[#E3EAF2] dark:border-[#252B3B] rounded-2xl p-5 space-y-4">
          <h3 className="font-extrabold text-[#102A43]">{isStateWise ? 'State-wise' : 'Category-wise'} Cutoff & Toppers — {exam.label}{selectedStage ? ` · ${selectedStage.label}` : ''}</h3>
          <p className="text-sm text-[#486581]">No answer-key check and no login required — for students, YouTubers, bloggers and teachers. {exam.cutoffNote}</p>
          {sliceFields}
          {isStateWise && !stateCode && <p className="text-sm font-semibold text-[#B45309]">Select your state. The cutoff is decided state-wise, so no All-India cutoff is shown.</p>}
          {!selectionComplete && <p className="text-sm font-semibold text-[#B45309]">Select Exam and Stage/Tier above to see data for that stage.</p>}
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
