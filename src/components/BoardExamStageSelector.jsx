import React from 'react';
import { CheckCircle2 } from 'lucide-react';
import { CHECKER_BOARDS, getBoard, getExam, getStage } from '../utils/checkerBoards';

// Cascading form-fill selector: Board → Exam → CBT Stage/Tier.
// All three are compulsory before checking so the score, rank pool and
// cutoff always follow the selected exam+stage rules.
export default function BoardExamStageSelector({
  board, examId, stageId, onBoard, onExam, onStage,
}) {
  const boardObj = getBoard(board);
  const examObj = getExam(board, examId);
  const stageObj = getStage(board, examId, stageId);
  const complete = Boolean(boardObj && examObj && stageObj);
  const stageLabel = board === 'rrb' ? 'CBT Stage' : 'Stage / Tier';

  const selectCls = (filled) =>
    `w-full min-h-[48px] rounded-xl border px-3 py-2.5 text-sm font-bold focus:outline-none focus:ring-2 focus:ring-[#EA580C]/25 ${
      filled
        ? 'border-[#BFD9F2] dark:border-[#38BDF8]/40 bg-[#EEF5FC] dark:bg-[#1B2230] text-[#102A43] dark:text-[#F8FAFC]'
        : 'border-[#DFE3E8] dark:border-[#252B3B] bg-white dark:bg-[#141822] text-[#102A43] dark:text-[#F8FAFC]'
    } disabled:opacity-50 disabled:bg-[#F7F9FB] dark:disabled:bg-[#0B0E14]`;
  const labelCls = 'flex items-center gap-1.5 text-[11px] font-black uppercase tracking-wider text-[#5B6570] dark:text-slate-400 mb-1.5';
  const stepCls = (done) =>
    `flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-[11px] font-black ${
      done ? 'bg-[#16A34A] text-white rp-keep-white' : 'bg-[#181B22] dark:bg-[#252B3B] text-white rp-keep-white'
    }`;

  return (
    <div className="rounded-2xl border border-[#DFE3E8] dark:border-[#252B3B] bg-[#F8FAFC] dark:bg-[#0B0E14] p-3.5 sm:p-4 space-y-3">
      <div className="flex items-center justify-between gap-2">
        <p className="text-sm font-extrabold text-[#102A43] dark:text-[#F8FAFC]">Select your exam first</p>
        <span className="px-2 py-0.5 rounded-md bg-[#EA580C]/10 text-[10px] font-black uppercase tracking-wide text-[#EA580C]">Required</span>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div>
          <label className={labelCls} htmlFor="checker-board">
            <span className={stepCls(Boolean(boardObj))}>1</span> Board *
          </label>
          <select
            id="checker-board"
            className={selectCls(Boolean(boardObj))}
            value={board || ''}
            onChange={(e) => onBoard(e.target.value)}
          >
            <option value="" disabled>Select board</option>
            {CHECKER_BOARDS.map((b) => (
              <option key={b.id} value={b.id} disabled={b.comingSoon}>
                {b.label}{b.comingSoon ? ' — Coming soon' : ''}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className={labelCls} htmlFor="checker-exam">
            <span className={stepCls(Boolean(examObj))}>2</span> Exam *
          </label>
          <select
            id="checker-exam"
            className={selectCls(Boolean(examObj))}
            value={examId || ''}
            disabled={!boardObj}
            onChange={(e) => onExam(e.target.value)}
          >
            <option value="" disabled>{boardObj ? 'Select exam' : 'Select board first'}</option>
            {(boardObj?.exams || []).map((e) => (
              <option key={e.id} value={e.id} disabled={e.comingSoon}>
                {e.label}{e.comingSoon ? ' — Coming soon' : ''}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className={labelCls} htmlFor="checker-stage">
            <span className={stepCls(Boolean(stageObj))}>3</span> {stageLabel} *
          </label>
          <select
            id="checker-stage"
            className={selectCls(Boolean(stageObj))}
            value={stageId || ''}
            disabled={!examObj}
            onChange={(e) => onStage(e.target.value)}
          >
            <option value="" disabled>{examObj ? `Select ${stageLabel.toLowerCase()}` : 'Select exam first'}</option>
            {(examObj?.stages || []).map((s) => (
              <option key={s.id} value={s.id}>{s.label} — {s.totalQuestions} questions</option>
            ))}
          </select>
        </div>
      </div>
      {complete ? (
        <p className="flex items-start gap-1.5 text-xs font-semibold text-[#1E7A46]">
          <CheckCircle2 className="w-4 h-4 shrink-0 mt-px" aria-hidden="true" />
          <span>
            {examObj.label} · {stageObj.label}: {stageObj.totalQuestions} questions, marking {stageObj.markingLabel},
            cutoff {stageObj.cutoffBasis}.{stageObj.note ? ` ${stageObj.note}` : ''}
          </span>
        </p>
      ) : (
        <p className="text-xs font-semibold text-[#B45309]">
          {!boardObj
            ? 'Select your board first — Railway, SSC, UP Police, CTET, Banking, UPSC or State Exams.'
            : !examObj
              ? 'Now select your exam. Your score will be calculated using the rules for that exam.'
              : `Now select the ${stageLabel.toLowerCase()}. Each stage has its own rules and rank pool.`}
        </p>
      )}
    </div>
  );
}
