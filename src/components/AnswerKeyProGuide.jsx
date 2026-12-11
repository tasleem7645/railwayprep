import React, { useState } from 'react';
import {
  CheckCircle2, Copy, Check, FileSearch, ListChecks,
  ShieldCheck, Target, TrendingDown, TrendingUp, Scale, Gavel,
} from 'lucide-react';
import { EXAM_GROUPS, BRANCH_OPTIONS, STATE_OPTIONS, buildObjectionSummary } from '../utils/answerKeyInsights';

const labelCls = 'text-[11px] font-bold text-slate-300 block mb-1';
const selectCls = 'w-full min-h-[44px] rounded-xl bg-slate-900 border border-slate-700 px-2.5 py-2 text-xs font-bold text-white';

/** 3-step guided progress: 1 Exam, 2 Response sheet, 3 Your details / Result. */
export function GuidedSteps({ hasSheet, hasResult }) {
  const steps = [
    { n: 1, label: 'Select exam', done: true, active: !hasSheet && !hasResult },
    { n: 2, label: 'Add response sheet', done: hasSheet || hasResult, active: !hasResult },
    { n: 3, label: 'Score, rank & analysis', done: hasResult, active: hasResult },
  ];
  return (
    <ol className="grid grid-cols-3 gap-1.5" aria-label="Answer key check progress">
      {steps.map((s) => (
        <li
          key={s.n}
          className={`rounded-xl border px-2 py-2 text-center ${
            s.done
              ? 'border-teal-500/50 bg-teal-500/10 text-teal-200'
              : s.active
              ? 'border-amber-400/50 bg-amber-400/10 text-amber-200'
              : 'border-slate-800 bg-slate-950 text-slate-400'
          }`}
        >
          <span className="flex items-center justify-center gap-1 text-[11px] font-black">
            {s.done ? <CheckCircle2 className="w-3.5 h-3.5" /> : <span>{s.n}.</span>}
            <span className="hidden sm:inline">{s.label}</span>
            <span className="sm:hidden">{s.label.split(' ')[0]}</span>
          </span>
        </li>
      ))}
    </ol>
  );
}

/** Cascading selector: Exam -> Stage/paper (All exams option included). */
export function CascadingExamSelector({ presets, examPreset, onSelectPreset }) {
  const currentGroup =
    EXAM_GROUPS.find((g) => g.presets && g.presets.includes(examPreset)) || EXAM_GROUPS[0];
  const [groupId, setGroupId] = useState(currentGroup.id);
  const group = EXAM_GROUPS.find((g) => g.id === groupId) || EXAM_GROUPS[0];
  const stageOptions = group.presets
    ? presets.filter((p) => group.presets.includes(p.id))
    : presets;

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
      <div>
        <label className={labelCls} htmlFor="ak-exam-group">Step 1 · Select exam</label>
        <select
          id="ak-exam-group"
          className={selectCls}
          value={groupId}
          onChange={(e) => {
            const next = EXAM_GROUPS.find((g) => g.id === e.target.value) || EXAM_GROUPS[0];
            setGroupId(next.id);
            if (next.presets && !next.presets.includes(examPreset)) onSelectPreset(next.presets[0]);
          }}
        >
          {EXAM_GROUPS.map((g) => (
            <option key={g.id} value={g.id}>{g.label}</option>
          ))}
        </select>
      </div>
      <div>
        <label className={labelCls} htmlFor="ak-exam-stage">Stage / paper</label>
        <select
          id="ak-exam-stage"
          className={selectCls}
          value={examPreset}
          onChange={(e) => onSelectPreset(e.target.value)}
        >
          {stageOptions.map((p) => (
            <option key={p.id} value={p.id}>{p.label} (Max {p.maxMarks})</option>
          ))}
        </select>
      </div>
    </div>
  );
}

/** Optional profile details used on the result summary and PDF report. */
export function ExtraProfileFields({
  gender, setGender, stateName, setStateName, branch, setBranch,
  reservation, ccaaPct, setCcaaPct, showBranch,
}) {
  return (
    <div className="space-y-2.5">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
        <div>
          <label className={labelCls} htmlFor="ak-gender">Gender (optional)</label>
          <select id="ak-gender" className={selectCls} value={gender} onChange={(e) => setGender(e.target.value)}>
            <option value="">Prefer not to say</option>
            <option value="Male">Male</option>
            <option value="Female">Female</option>
            <option value="Other">Other</option>
          </select>
        </div>
        <div>
          <label className={labelCls} htmlFor="ak-state">State (optional)</label>
          <select id="ak-state" className={selectCls} value={stateName} onChange={(e) => setStateName(e.target.value)}>
            {STATE_OPTIONS.map((s) => <option key={s} value={s}>{s}</option>)}
          </select>
        </div>
      </div>
      {showBranch && (
        <div>
          <label className={labelCls} htmlFor="ak-branch">Branch / trade (optional)</label>
          <select id="ak-branch" className={selectCls} value={branch} onChange={(e) => setBranch(e.target.value)}>
            {BRANCH_OPTIONS.map((b) => <option key={b} value={b}>{b}</option>)}
          </select>
        </div>
      )}
      {reservation === 'ccaa' && (
        <div>
          <label className={labelCls} htmlFor="ak-ccaa">CCAA certificate percentage</label>
          <input
            id="ak-ccaa" type="number" min="0" max="100" step="0.01" inputMode="decimal"
            className={selectCls} value={ccaaPct}
            onChange={(e) => setCcaaPct(e.target.value)} placeholder="e.g. 82.50"
          />
        </div>
      )}
      <p className="text-[11px] text-slate-400 leading-relaxed">
        Optional details appear only on your own result summary and PDF report. They are not required to calculate marks or rank.
      </p>
    </div>
  );
}

/** Explicit consent / privacy control for anonymous rank participation. */
export function PrivacyConsent({ shareAnon, setShareAnon }) {
  return (
    <label className="flex items-start gap-2.5 rounded-2xl border border-slate-800 bg-slate-950/90 p-3 cursor-pointer">
      <input
        type="checkbox" checked={shareAnon}
        onChange={(e) => setShareAnon(e.target.checked)}
        className="mt-0.5 h-4 w-4 shrink-0 accent-teal-500"
      />
      <span className="text-[11px] leading-relaxed text-slate-300">
        <span className="font-black text-white inline-flex items-center gap-1">
          <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" /> Include my score anonymously in shift rank
        </span>
        <br />
        Only your score, category and zone are used — never your name, roll number or response sheet.
        Untick to check privately; rank then uses existing student data only.
      </span>
    </label>
  );
}

/** Marks-lost + what-if analysis card (student's own sheet only). */
export function InsightsCard({ insights, onNavigateRoute }) {
  if (!insights || insights.isManual) return null;
  const cards = [
    { icon: Target, tone: 'text-teal-300', title: `${insights.accuracy}% accuracy`, body: `${insights.correct} right of ${insights.attempted} attempted · ${insights.attemptRate}% of the paper covered.` },
    { icon: TrendingDown, tone: 'text-rose-300', title: `-${insights.negativeLost} marks lost`, body: `Negative marking on ${insights.wrong} wrong answers. Leaving them blank would have scored ${insights.scoreIfWrongSkipped}.` },
    { icon: TrendingUp, tone: 'text-amber-300', title: `${insights.skipped} skipped`, body: insights.skipped > 0
      ? `At your own accuracy, attempting them was worth about ${insights.expectedFromSkipped >= 0 ? '+' : ''}${insights.expectedFromSkipped} marks. Attempting pays above ${insights.breakEvenAccuracy}% accuracy.`
      : 'You attempted the full paper — no marks left on the table.' },
    { icon: Scale, tone: 'text-cyan-300', title: insights.weakest ? `Weakest: ${insights.weakest.name}` : 'Section balance', body: insights.weakest
      ? `${insights.weakest.accuracy}% accuracy (${insights.weakest.correct}/${insights.weakest.correct + insights.weakest.wrong}). This section offers your fastest gain.`
      : 'Section data was not available in this sheet.' },
  ];
  return (
    <section className="rounded-3xl bg-slate-900/75 border border-slate-800 p-5 sm:p-6 space-y-4" aria-label="Attempt quality analysis">
      <div>
        <h3 className="text-base sm:text-lg font-black text-white flex items-center gap-2">
          <ListChecks className="w-5 h-5 text-teal-400" /> Where your marks went
        </h3>
        <p className="text-xs sm:text-sm text-slate-300 mt-1">{insights.verdict}</p>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {cards.map((c) => (
          <div key={c.title} className="rounded-2xl bg-slate-950/90 border border-slate-800 p-4 space-y-1">
            <div className={`font-black text-sm flex items-center gap-1.5 ${c.tone}`}>
              <c.icon className="w-4 h-4" /> {c.title}
            </div>
            <p className="text-[11px] text-slate-300 leading-relaxed">{c.body}</p>
          </div>
        ))}
      </div>
      <div className="flex flex-wrap gap-2">
        <a href="/pyq-explorer" onClick={(e) => { if (onNavigateRoute) { e.preventDefault(); onNavigateRoute('pyq-explorer'); } }}
          className="min-h-[40px] inline-flex items-center px-3.5 py-2 rounded-xl bg-teal-500/15 border border-teal-500/40 text-teal-200 text-xs font-black">
          Practise previous-year questions
        </a>
        <a href="/notes" onClick={(e) => { if (onNavigateRoute) { e.preventDefault(); onNavigateRoute('notes'); } }}
          className="min-h-[40px] inline-flex items-center px-3.5 py-2 rounded-xl bg-slate-950 border border-slate-700 text-slate-200 text-xs font-black">
          Revise notes for weak topics
        </a>
      </div>
    </section>
  );
}

/** Objection preparation guide with copyable summary. */
export function ObjectionGuide({ result, flaggedIds = [] }) {
  const [copied, setCopied] = useState(false);
  const steps = [
    'Check the objection window, fee and portal link in the official notice for your CEN — dates differ for every exam.',
    'Flag each question below where the official answer looks wrong, and note the Question ID.',
    'Keep a clear source ready for every challenge, such as a textbook page or an official document.',
    'Submit one objection per question on the official RRB portal and save the payment receipt.',
    'Track the final answer key on your RRB zone website; accepted objections usually become bonus marks.',
  ];
  const copySummary = async () => {
    try {
      await navigator.clipboard.writeText(buildObjectionSummary({ result, flaggedIds }));
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch { /* clipboard unavailable */ }
  };
  return (
    <section className="rounded-3xl bg-slate-900/75 border border-slate-800 p-5 sm:p-7 space-y-4" aria-label="Answer key objection guide">
      <div>
        <h3 className="text-base sm:text-lg font-black text-white flex items-center gap-2">
          <Gavel className="w-5 h-5 text-amber-300" /> Found a wrong official answer?
        </h3>
        <p className="text-xs sm:text-sm text-slate-300 mt-1 leading-relaxed">
          Most RRB exams open a short objection window after the provisional answer key. Prepare your challenge properly before you pay any fee.
        </p>
      </div>
      <ol className="space-y-2">
        {steps.map((s, i) => (
          <li key={s} className="flex gap-2.5 text-xs sm:text-sm text-slate-300 leading-relaxed">
            <span className="shrink-0 w-5 h-5 rounded-full bg-amber-400/15 border border-amber-400/40 text-amber-300 text-[11px] font-black flex items-center justify-center">{i + 1}</span>
            <span>{s}</span>
          </li>
        ))}
      </ol>
      {result && (
        <button type="button" onClick={copySummary}
          className="min-h-[44px] inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-amber-400/15 hover:bg-amber-400/25 border border-amber-400/40 text-amber-200 text-xs font-black cursor-pointer">
          {copied ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
          {copied ? 'Objection summary copied' : `Copy objection summary${flaggedIds.length ? ` (${flaggedIds.length} flagged)` : ''}`}
        </button>
      )}
      <p className="text-[11px] text-slate-400 flex items-start gap-1.5">
        <FileSearch className="w-3.5 h-3.5 shrink-0 mt-0.5" />
        <span>Use “Review your questions” in your result to flag questions and copy exact Question IDs. RailwayPrep cannot submit objections for you — only the official RRB portal can.</span>
      </p>
    </section>
  );
}
