import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  CalendarClock,
  Check,
  ChevronDown,
  ChevronUp,
  Copy,
  ExternalLink,
  Flag,
  Scale,
  ShieldCheck,
} from 'lucide-react';
import { trackEvent } from '../../analytics';

/**
 * Objection Helper — dropped/bonus questions + crowd-flagged questionable
 * questions from this shift, with a copy-ready objection draft per question
 * and step-by-step guidance for the official RRB objection portal.
 *
 * Props contract (all data already exists in AnswerKeyCheckerPanel):
 *   result          Parsed answer-key result (utils/answerKeyParser.js):
 *                   { examTitle, shiftDate, shiftTime, bonus,
 *                     questions: [{ qNo, id, section, snippet, fullQuestion,
 *                       options[], chosenOption, correctOption,
 *                       status: 'correct'|'wrong'|'bonus'|'unattempted' }] }
 *                   `status: 'bonus'` = officially dropped/bonus question.
 *   objectionData   Crowd objection flags already loaded by the panel via
 *                   fetchShiftObjectionCounts(result.shiftKey):
 *                   { counts: { [questionId]: number }, userFlagged: string[],
 *                     isLive: boolean }
 *   onToggleFlag    Optional. Panel's handleToggleQuestionFlag(questionId);
 *                   when passed, each questionable row can flag/unflag.
 *   objectionDeadline  Optional. Only pass when a real deadline is known from
 *                   an official RRB notice (Date, ISO string or display
 *                   string). When omitted, no date is shown — students are
 *                   told to check the official notice. Never guess a date.
 *   objectionPortalUrl Optional. Official objection-portal URL from the RRB
 *                   notice for this exam. When omitted, guidance refers to
 *                   the portal link given in the official notice instead of
 *                   linking anywhere unverified.
 *
 * Honesty rules: crowd flags are student reports, not proof that the
 * official key is wrong. Drafts contain a bracketed placeholder where the
 * student must add their own proof (book name / page) before submitting.
 */

const OPTION_LETTERS = { 1: 'A', 2: 'B', 3: 'C', 4: 'D' };

function optionLabel(q, optionNo) {
  if (!optionNo) return 'Not attempted';
  const letter = OPTION_LETTERS[optionNo] || String(optionNo);
  const text = Array.isArray(q?.options) ? q.options[Number(optionNo) - 1] : '';
  return text ? `Option ${letter} (${optionNo}) — ${text}` : `Option ${letter} (${optionNo})`;
}

function buildObjectionText(result, q) {
  const lines = [
    'Official RRB Answer Key Objection',
    `Exam: ${result?.examTitle || 'RRB CBT'}`,
    `Shift: ${[result?.shiftDate, result?.shiftTime].filter(Boolean).join(' · ') || 'As per response sheet'}`,
    q?.section ? `Section: ${q.section}` : null,
    `Question ID: ${q?.id ?? ''}`,
    q ? `Official answer key shown: ${optionLabel(q, q.correctOption)}` : null,
    q ? `My response: ${optionLabel(q, q.chosenOption)}` : null,
    q?.fullQuestion || q?.snippet ? `Question: ${q.fullQuestion || q.snippet}` : null,
    '',
    'Grounds for objection:',
    '[Write your reason here — for example: the official answer is incorrect / more than one option is correct / no option is correct / the question itself is wrong.]',
    '',
    'Supporting proof:',
    '[Add your reference here — standard textbook name, chapter and page number, or the official source that supports your answer. Attach a clear scan/photo of the page if the portal allows uploads.]',
    '',
    `Request: Kindly re-verify Question ID ${q?.id ?? ''} with subject experts and revise the answer key, or award full bonus marks for this question to all candidates if no single correct option exists.`,
  ];
  return lines.filter((line) => line !== null).join('\n');
}

function formatDeadline(deadline) {
  if (!deadline) return null;
  const parsed = deadline instanceof Date ? deadline : new Date(deadline);
  if (!Number.isNaN(parsed.getTime()) && /\d{4}-\d{2}-\d{2}|GMT|UTC/.test(String(deadline))) {
    return parsed.toLocaleString('en-IN', {
      day: 'numeric', month: 'short', year: 'numeric',
      hour: 'numeric', minute: '2-digit', hour12: true,
    });
  }
  return String(deadline);
}

async function copyText(text) {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    try {
      const ta = document.createElement('textarea');
      ta.value = text;
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      document.body.removeChild(ta);
      return true;
    } catch {
      return false;
    }
  }
}

export default function ObjectionHelper({
  result,
  objectionData = { counts: {}, userFlagged: [], isLive: false },
  onToggleFlag = null,
  objectionDeadline = null,
  objectionPortalUrl = null,
}) {
  const [openKey, setOpenKey] = useState(null);
  const [copiedKey, setCopiedKey] = useState(null);
  const [showSteps, setShowSteps] = useState(false);

  const questions = Array.isArray(result?.questions) ? result.questions : [];
  const counts = objectionData?.counts || {};
  const userFlagged = (objectionData?.userFlagged || []).map(String);

  const { dropped, questionable } = useMemo(() => {
    const byId = new Map(questions.map((q) => [String(q.id), q]));
    const droppedQs = questions.filter((q) => q.status === 'bonus');
    const droppedIds = new Set(droppedQs.map((q) => String(q.id)));

    const flaggedIds = new Set([
      ...Object.keys(counts).filter((qid) => Number(counts[qid]) > 0),
      ...userFlagged,
    ]);
    const rows = [...flaggedIds]
      .filter((qid) => !droppedIds.has(qid))
      .map((qid) => ({
        qid,
        q: byId.get(qid) || null, // null: flagged QID not in this sheet
        count: Number(counts[qid]) || 0,
        flaggedByMe: userFlagged.includes(qid),
      }))
      .sort((a, b) => b.count - a.count || (a.q?.qNo ?? 9999) - (b.q?.qNo ?? 9999));
    return { dropped: droppedQs, questionable: rows };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [result, objectionData]);

  if (!result || questions.length === 0) return null;

  const deadlineText = formatDeadline(objectionDeadline);
  const totalFlags = questionable.reduce((sum, r) => sum + r.count, 0);

  const handleCopy = async (key, text, qid) => {
    if (await copyText(text)) {
      setCopiedKey(key);
      setTimeout(() => setCopiedKey((k) => (k === key ? null : k)), 1800);
      trackEvent('answer_key_objection_copy', { qid: qid || key });
    }
  };

  const copyAllText = questionable
    .map((r) => buildObjectionText(result, r.q || { id: r.qid }))
    .join('\n\n------------------------------\n\n');

  const steps = [
    'Check the official RRB notice for this exam first. It states the objection window, the portal link, and any fee. Submit only within that window.',
    objectionPortalUrl
      ? 'Open the official objection portal (linked below), log in with your registration number and date of birth / password as asked on that portal.'
      : 'Open the objection portal from the link given in the official RRB notice (or your zone RRB website) and log in with your registration number and date of birth / password as asked on that portal.',
    'Select the Question ID exactly as shown in your response sheet, choose the objection type, and paste the draft copied from here after filling in your reason and proof.',
    'Attach clear proof wherever the portal allows it — a standard textbook page (book name, chapter, page) is stronger than a coaching PDF or a screenshot from social media.',
    'Pay the objection fee only if the official notice asks for one, and keep the payment receipt. Do not pay anyone outside the official portal.',
    'Submit before the deadline and save the acknowledgement / screenshot. One well-supported objection per question is enough; duplicate objections do not help.',
  ];

  return (
    <section
      aria-label="Objection helper"
      className="min-w-0 rounded-2xl border border-[#DFE3E8] dark:border-[#252B3B] bg-white dark:bg-[#141822] p-4 shadow-sm sm:p-5"
    >
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div className="min-w-0">
          <h3 className="flex items-center gap-2 text-base font-bold text-[#102A43] sm:text-lg">
            <Scale className="h-5 w-5 shrink-0 text-[#C24E0A]" aria-hidden="true" />
            Objection Helper
          </h3>
          <p className="mt-1 text-sm leading-relaxed text-[#5B6570]">
            Dropped questions in your shift and questions other students have flagged as
            possibly wrong in the official key — with a ready-to-paste objection draft for each.
          </p>
        </div>
        {questionable.length > 1 && (
          <button
            type="button"
            onClick={() => handleCopy('all', copyAllText, 'all')}
            className="inline-flex min-h-[44px] shrink-0 cursor-pointer items-center gap-1.5 rounded-lg border border-[#DFE3E8] dark:border-[#252B3B] bg-white dark:bg-[#141822] px-3.5 py-2 text-sm font-bold text-[#102A43] dark:text-[#F8FAFC] hover:bg-[#F7F9FB] dark:hover:bg-[#1B2230]"
          >
            {copiedKey === 'all' ? (
              <Check className="h-4 w-4 text-[#1E7A46]" aria-hidden="true" />
            ) : (
              <Copy className="h-4 w-4" aria-hidden="true" />
            )}
            {copiedKey === 'all' ? 'Copied all' : `Copy all ${questionable.length} drafts`}
          </button>
        )}
      </div>

      {/* Deadline — only ever shown when a real date is passed in */}
      <div className="mt-3 flex items-start gap-2 rounded-lg border border-[#F0C9A8] bg-[#FFF7F2] px-3.5 py-3 text-sm text-[#102A43]">
        <CalendarClock className="mt-0.5 h-4 w-4 shrink-0 text-[#C24E0A]" aria-hidden="true" />
        {deadlineText ? (
          <span>
            Objection deadline (as per the official notice):{' '}
            <strong>{deadlineText}</strong>. Submit well before it — portals slow down
            near closing time.
          </span>
        ) : (
          <span>
            Objection dates are announced only in the official RRB notice for this exam.
            Please check that notice (or your zone RRB website) for the exact window and
            deadline before you prepare an objection.
          </span>
        )}
      </div>

      {/* Dropped / bonus questions */}
      {dropped.length > 0 && (
        <div className="mt-4">
          <h4 className="flex items-center gap-1.5 text-sm font-bold text-[#102A43]">
            <ShieldCheck className="h-4 w-4 text-[#1E7A46]" aria-hidden="true" />
            Dropped / bonus questions in your shift ({dropped.length})
          </h4>
          <p className="mt-1 text-[13px] leading-5 text-[#5B6570]">
            These are already marked bonus in your response sheet, so no objection is
            needed for them.
          </p>
          <ul className="mt-2 space-y-2">
            {dropped.map((q) => (
              <li
                key={`${q.qNo}-${q.id}`}
                className="rounded-lg border border-[#DFE3E8] bg-[#ECFDF5] px-3.5 py-2.5 text-sm"
              >
                <span className="font-bold text-[#102A43]">Q.{q.qNo}</span>{' '}
                <span className="font-mono text-[13px] text-[#5B6570]">ID: {q.id}</span>
                {q.section && <span className="text-[#5B6570]"> · {q.section}</span>}
                {(q.snippet || q.fullQuestion) && (
                  <span className="mt-0.5 line-clamp-2 block text-[13px] leading-5 text-[#5B6570]">
                    {q.snippet || q.fullQuestion}
                  </span>
                )}
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Crowd-flagged questionable questions */}
      <div className="mt-4">
        <h4 className="flex items-center gap-1.5 text-sm font-bold text-[#102A43]">
          <Flag className="h-4 w-4 text-[#C24E0A]" aria-hidden="true" />
          Questions flagged by students ({questionable.length})
          {totalFlags > 0 && (
            <span className="font-semibold text-[#5B6570]">
              · {totalFlags.toLocaleString('en-IN')} flag{totalFlags === 1 ? '' : 's'} in this shift
            </span>
          )}
        </h4>

        {questionable.length === 0 ? (
          <p className="mt-2 rounded-lg border border-[#DFE3E8] bg-[#F7F9FB] px-3.5 py-3 text-sm leading-relaxed text-[#5B6570]">
            No question in this shift has been flagged yet. If you believe an official
            answer is wrong, flag it in “Review your questions” below — it will appear
            here with a ready objection draft.
          </p>
        ) : (
          <>
            <p className="mt-1 flex items-start gap-1.5 text-[13px] leading-5 text-[#5B6570]">
              <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#C24E0A]" aria-hidden="true" />
              Flags are student reports, not proof that the official key is wrong. Verify
              each question against a standard textbook before you object.
            </p>
            <ul className="mt-2 space-y-2">
              {questionable.map(({ qid, q, count, flaggedByMe }) => {
                const key = `q-${qid}`;
                const isOpen = openKey === key;
                const draft = buildObjectionText(result, q || { id: qid });
                return (
                  <li key={key} className="rounded-lg border border-[#DFE3E8] dark:border-[#252B3B] bg-white dark:bg-[#141822] px-3.5 py-3">
                    <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-sm">
                      {q && <span className="font-bold text-[#102A43]">Q.{q.qNo}</span>}
                      <span className="font-mono text-[13px] font-semibold text-[#1D6FB8]">
                        ID: {qid}
                      </span>
                      {q?.section && <span className="text-[#5B6570]">{q.section}</span>}
                      {count > 0 && (
                        <span className="rounded-full bg-[#FFF1F2] px-2 py-0.5 text-[11px] font-bold text-[#BE123C]">
                          {count.toLocaleString('en-IN')} student{count === 1 ? '' : 's'} flagged
                        </span>
                      )}
                      {flaggedByMe && (
                        <span className="rounded-full bg-[#FFF7F2] px-2 py-0.5 text-[11px] font-bold text-[#C24E0A]">
                          Flagged by you
                        </span>
                      )}
                      {q && (
                        <span
                          className={`rounded-full px-2 py-0.5 text-[11px] font-bold ${
                            q.status === 'wrong'
                              ? 'bg-[#FFF1F2] text-[#BE123C]'
                              : q.status === 'correct'
                                ? 'bg-[#ECFDF5] text-[#1E7A46]'
                                : 'bg-[#F7F9FB] text-[#5B6570]'
                          }`}
                        >
                          {q.status === 'wrong'
                            ? 'Marked wrong for you'
                            : q.status === 'correct'
                              ? 'Marked correct for you'
                              : 'Skipped by you'}
                        </span>
                      )}
                    </div>

                    {q && (q.snippet || q.fullQuestion) && (
                      <p className="mt-1.5 line-clamp-3 text-[13px] leading-5 text-[#5B6570]">
                        {q.snippet || q.fullQuestion}
                      </p>
                    )}
                    {!q && (
                      <p className="mt-1.5 text-[13px] leading-5 text-[#5B6570]">
                        This Question ID was flagged in your shift but is not in your
                        response sheet, so only a basic draft can be prepared for it.
                      </p>
                    )}
                    {q && (
                      <p className="mt-1.5 text-[13px] leading-5 text-[#5B6570]">
                        Official key: <strong className="text-[#102A43]">{optionLabel(q, q.correctOption)}</strong>
                        {' · '}Your response:{' '}
                        <strong className="text-[#102A43]">{optionLabel(q, q.chosenOption)}</strong>
                      </p>
                    )}

                    <div className="mt-2.5 flex flex-wrap gap-2">
                      <button
                        type="button"
                        onClick={() => handleCopy(key, draft, qid)}
                        className="inline-flex min-h-[44px] cursor-pointer items-center gap-1.5 rounded-lg bg-[#C24E0A] px-3.5 py-2 text-sm font-bold text-white hover:bg-[#B34A08]"
                      >
                        {copiedKey === key ? (
                          <Check className="h-4 w-4" aria-hidden="true" />
                        ) : (
                          <Copy className="h-4 w-4" aria-hidden="true" />
                        )}
                        {copiedKey === key ? 'Copied — fill in your proof' : 'Copy objection draft'}
                      </button>
                      <button
                        type="button"
                        aria-expanded={isOpen}
                        onClick={() => setOpenKey(isOpen ? null : key)}
                        className="inline-flex min-h-[44px] cursor-pointer items-center gap-1 rounded-lg border border-[#DFE3E8] dark:border-[#252B3B] bg-white dark:bg-[#141822] px-3.5 py-2 text-sm font-bold text-[#102A43] dark:text-[#F8FAFC] hover:bg-[#F7F9FB] dark:hover:bg-[#1B2230]"
                      >
                        {isOpen ? 'Hide draft' : 'Preview draft'}
                        {isOpen ? (
                          <ChevronUp className="h-4 w-4" aria-hidden="true" />
                        ) : (
                          <ChevronDown className="h-4 w-4" aria-hidden="true" />
                        )}
                      </button>
                      {onToggleFlag && q && (
                        <button
                          type="button"
                          onClick={() => onToggleFlag(q.id)}
                          className={`inline-flex min-h-[44px] cursor-pointer items-center gap-1.5 rounded-lg border px-3.5 py-2 text-sm font-bold ${
                            flaggedByMe
                              ? 'border-[#F5B8C4] bg-[#FFF1F2] text-[#BE123C]'
                              : 'border-[#DFE3E8] dark:border-[#252B3B] bg-white dark:bg-[#141822] text-[#102A43] dark:text-[#F8FAFC] hover:bg-[#F7F9FB] dark:hover:bg-[#1B2230]'
                          }`}
                        >
                          <Flag className="h-4 w-4" aria-hidden="true" />
                          {flaggedByMe ? 'Remove my flag' : 'Flag as wrong key'}
                        </button>
                      )}
                    </div>

                    {isOpen && (
                      <pre className="mt-2.5 max-h-72 overflow-auto whitespace-pre-wrap break-words rounded-lg border border-[#DFE3E8] bg-[#F7F9FB] p-3.5 font-sans text-[13px] leading-5 text-[#102A43]">
                        {draft}
                      </pre>
                    )}
                  </li>
                );
              })}
            </ul>
          </>
        )}
      </div>

      {/* Official portal guidance */}
      <div className="mt-4 border-t border-[#DFE3E8] pt-3">
        <button
          type="button"
          aria-expanded={showSteps}
          onClick={() => setShowSteps((s) => !s)}
          className="flex min-h-[44px] w-full cursor-pointer items-center justify-between gap-2 text-left text-sm font-bold text-[#102A43]"
        >
          How to submit on the official RRB objection portal
          {showSteps ? (
            <ChevronUp className="h-4 w-4 shrink-0" aria-hidden="true" />
          ) : (
            <ChevronDown className="h-4 w-4 shrink-0" aria-hidden="true" />
          )}
        </button>
        {showSteps && (
          <div className="mt-1">
            <ol className="space-y-2.5">
              {steps.map((step, i) => (
                <li key={i} className="flex gap-2.5 text-sm leading-relaxed text-[#5B6570]">
                  <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#102A43] text-xs font-bold text-white">
                    {i + 1}
                  </span>
                  <span>{step}</span>
                </li>
              ))}
            </ol>
            {objectionPortalUrl && (
              <a
                href={objectionPortalUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-3 inline-flex min-h-[44px] items-center gap-1.5 rounded-lg bg-[#102A43] px-4 py-2.5 text-sm font-bold text-white hover:bg-[#1B3A5C]"
              >
                Open official objection portal
                <ExternalLink className="h-4 w-4" aria-hidden="true" />
              </a>
            )}
            <p className="mt-3 text-[13px] leading-5 text-[#5B6570]">
              RailwayPrep cannot submit objections for you and never asks for your RRB
              password. Always confirm the portal link from the official notice before
              logging in.
            </p>
          </div>
        )}
      </div>
    </section>
  );
}
