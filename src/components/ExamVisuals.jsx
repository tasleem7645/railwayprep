import React from 'react';
import { ArrowRight, BookOpen, ChevronDown, Clock, FileCheck2, HelpCircle, Play, ShieldCheck, Target } from 'lucide-react';

// Shared visual building blocks for exam detail pages (ExamLandingView and
// SyllabusView), following the Flagship Paper Light + Cool Midnight Dark Mode system:
// Charcoal #181B22, Saffron #EA580C / #C24E0A, colour-coded stage cards, marks
// donut + bars, key-fact chips, stage journey stepper, expandable syllabus
// topic chips and a sticky mobile quick-action bar.
// Every number rendered here is parsed from the existing stage/pipeline data
// in railwaySyllabusData.js — nothing is invented.

export const STAGE_ACCENTS = [
  {
    main: '#181B22',
    soft: '#F1F5F9',
    softBg: 'bg-slate-100/80 dark:bg-[#1A202C]',
    textCls: 'text-[#111827] dark:text-[#F8FAFC]',
    badgeCls: 'bg-slate-100 dark:bg-[#1E2433] text-[#111827] dark:text-slate-200 border-[#DFE3E8] dark:border-[#2A3244]',
  },
  {
    main: '#0E7C7B',
    soft: '#E6F4F3',
    softBg: 'bg-teal-50/70 dark:bg-teal-950/35',
    textCls: 'text-[#0E7C7B] dark:text-teal-300',
    badgeCls: 'bg-teal-50 dark:bg-teal-950/50 text-[#0E7C7B] dark:text-teal-300 border-teal-200 dark:border-teal-800/60',
  },
  {
    main: '#6D4AC8',
    soft: '#F0EBFB',
    softBg: 'bg-violet-50/70 dark:bg-violet-950/35',
    textCls: 'text-[#6D4AC8] dark:text-violet-300',
    badgeCls: 'bg-violet-50 dark:bg-violet-950/50 text-[#6D4AC8] dark:text-violet-300 border-violet-200 dark:border-violet-800/60',
  },
  {
    main: '#EA580C',
    soft: '#FFF7ED',
    softBg: 'bg-orange-50/80 dark:bg-orange-950/35',
    textCls: 'text-[#C24E0A] dark:text-[#FB923C]',
    badgeCls: 'bg-orange-50 dark:bg-orange-950/50 text-[#C24E0A] dark:text-[#FB923C] border-orange-200 dark:border-orange-800/60',
  },
  {
    main: '#16A34A',
    soft: '#ECFDF5',
    softBg: 'bg-emerald-50/70 dark:bg-emerald-950/35',
    textCls: 'text-[#15803D] dark:text-[#4ADE80]',
    badgeCls: 'bg-emerald-50 dark:bg-emerald-950/50 text-[#15803D] dark:text-[#4ADE80] border-emerald-200 dark:border-emerald-800/60',
  },
  {
    main: '#DC2626',
    soft: '#FEF2F2',
    softBg: 'bg-rose-50/70 dark:bg-rose-950/35',
    textCls: 'text-[#BE123C] dark:text-[#FDA4AF]',
    badgeCls: 'bg-rose-50 dark:bg-rose-950/50 text-[#BE123C] dark:text-[#FDA4AF] border-rose-200 dark:border-rose-800/60',
  },
];

export const SUBJECT_COLORS = ['#EA580C', '#0284C7', '#16A34A', '#7C3AED', '#D97706', '#0E7C7B', '#2563EB', '#DC2626'];

const LABELS = {
  en: {
    questions: 'Questions', marks: 'Marks', stage: 'Stage',
    negative: 'Negative −0.33', noNegative: 'No negative marking',
    perCorrect: '+1 per correct answer', qualifying: 'Qualifying',
    markingNote: 'Marking', qualifyingNote: 'Qualifying criteria',
    shareOf: (pct) => `${pct}% of this stage`,
    topics: (n) => `${n} topic groups`,
    mock: 'Mock Tests', pyq: 'PYQs', notes: 'Notes', checker: 'Checker',
  },
  hi: {
    questions: 'प्रश्न', marks: 'अंक', stage: 'चरण',
    negative: 'नेगेटिव −0.33', noNegative: 'कोई नेगेटिव मार्किंग नहीं',
    perCorrect: 'हर सही उत्तर पर +1', qualifying: 'क्वालिफ़ाइंग',
    markingNote: 'मार्किंग', qualifyingNote: 'क्वालिफ़ाइंग मानदंड',
    shareOf: (pct) => `इस चरण का ${pct}%`,
    topics: (n) => `${n} टॉपिक समूह`,
    mock: 'मॉक टेस्ट', pyq: 'PYQ', notes: 'नोट्स', checker: 'चेकर',
  },
};

export function parseNumber(value) {
  if (typeof value === 'number' && Number.isFinite(value)) return value;
  if (typeof value === 'string' && /^\s*\d+(\.\d+)?\s*$/.test(value)) return parseFloat(value);
  return null;
}

// Key facts parsed from an existing stage record: question count, duration,
// negative marking / per-correct marks and qualifying requirement.
export function stageKeyFacts(stage, lang = 'en') {
  const L = LABELS[lang] || LABELS.en;
  const facts = [];
  if (stage?.totalQuestions != null && stage.totalQuestions !== '') {
    const n = parseNumber(stage.totalQuestions);
    facts.push({
      icon: HelpCircle,
      label: n != null ? `${n} ${L.questions}` : String(stage.totalQuestions),
    });
  }
  if (stage?.duration) facts.push({ icon: Clock, label: String(stage.duration) });
  const marking = String(stage?.marking || '');
  if (/no negative/i.test(marking)) {
    facts.push({ icon: ShieldCheck, label: L.noNegative });
  } else if (/-0\.33|-1\/3/.test(marking)) {
    facts.push({ icon: Target, label: L.negative });
  }
  if (/\+1/.test(marking)) facts.push({ icon: Target, label: L.perCorrect });
  const qualifying = marking.match(/(\d+(?:\.\d+)?)%\s*(?:qualifying|mandatory|pass)/i)
    || marking.match(/(?:mandatory|qualifying)[^0-9]*(\d+(?:\.\d+)?)%/i);
  if (qualifying) facts.push({ icon: ShieldCheck, label: `${L.qualifying} ${qualifying[1]}%` });
  return facts;
}

export function KeyFactChips({ facts, accent, darkHero = false, className = '' }) {
  if (!facts?.length) return null;
  return (
    <ul className={`flex flex-wrap gap-2 ${className}`} aria-label="Key facts">
      {facts.map((fact) => (
        <li
          key={fact.label}
          className={
            darkHero
              ? 'inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[12.5px] font-semibold bg-white/10 border border-white/20 text-white rp-keep-white'
              : `inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[12.5px] font-semibold border ${
                  accent?.badgeCls || 'bg-[#F8FAFC] dark:bg-[#1A202C] border-[#DFE3E8] dark:border-[#2A3244] text-[#111827] dark:text-[#F8FAFC]'
                }`
          }
        >
          {fact.icon && (
            <fact.icon
              className={`w-3.5 h-3.5 shrink-0 ${darkHero ? 'text-[#FDBA74]' : (accent?.textCls || 'text-[#C24E0A]')}`}
              aria-hidden="true"
            />
          )}
          {fact.label}
        </li>
      ))}
    </ul>
  );
}

// Donut of numeric row values (marks where available, otherwise questions).
function MarksDonut({ rows, total, unitLabel }) {
  const r = 42;
  const circumference = 2 * Math.PI * r;
  let offset = 0;
  const segments = rows.map((row, i) => {
    const fraction = total > 0 ? row.value / total : 0;
    const segment = {
      key: row.subject,
      color: SUBJECT_COLORS[i % SUBJECT_COLORS.length],
      dash: Math.max(fraction * circumference - 2, 0),
      gap: circumference,
      rotation: -90 + offset * 360,
    };
    offset += fraction;
    return segment;
  });
  return (
    <div className="relative shrink-0 w-[128px] h-[128px] mx-auto sm:mx-0" role="img"
      aria-label={`${total} ${unitLabel}: ${rows.map((row) => `${row.subject} ${row.value}`).join(', ')}`}>
      <svg viewBox="0 0 100 100" className="w-full h-full">
        <circle cx="50" cy="50" r={r} fill="none" className="stroke-slate-200 dark:stroke-[#252B3B]" strokeWidth="11" />
        {segments.map((s) => (
          <circle
            key={s.key}
            cx="50" cy="50" r={r} fill="none"
            stroke={s.color} strokeWidth="11" strokeLinecap="butt"
            strokeDasharray={`${s.dash} ${s.gap}`}
            transform={`rotate(${s.rotation} 50 50)`}
          />
        ))}
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center text-center px-3">
        <span className="text-[22px] leading-none font-extrabold text-[#111827] dark:text-[#F8FAFC] tabular-nums">{total}</span>
        <span className="mt-1 text-[11px] font-bold uppercase tracking-wide text-[#475569] dark:text-[#94A3B8]">{unitLabel}</span>
      </div>
    </div>
  );
}

// Colour-coded stage card: header, key-fact chips, donut + subject bars for
// numeric rows, chips for non-numeric rows, full marking/qualifying notes.
export function StageCard({ stage, index = 0, lang = 'en', subjectLabel = (name) => name }) {
  const L = LABELS[lang] || LABELS.en;
  const accent = STAGE_ACCENTS[index % STAGE_ACCENTS.length];
  const rows = (stage.table || []).map((row) => {
    const marks = parseNumber(row.marks);
    const questions = parseNumber(row.questions);
    return {
      ...row,
      marksNum: marks,
      questionsNum: questions,
      value: marks != null ? marks : questions,
      unit: marks != null ? 'marks' : questions != null ? 'questions' : null,
    };
  });
  const numericRows = rows.filter((row) => row.value != null);
  const unit = numericRows.some((row) => row.unit === 'marks') ? 'marks' : 'questions';
  const chartRows = numericRows.filter((row) => row.unit === unit);
  const total = chartRows.reduce((sum, row) => sum + row.value, 0);
  const max = chartRows.reduce((m, row) => Math.max(m, row.value), 0);
  const facts = stageKeyFacts(stage, lang);

  return (
    <div className="rounded-2xl border border-[#DFE3E8] dark:border-[#252B3B] bg-white dark:bg-[#141822] overflow-hidden shadow-xs">
      <div className={`px-5 sm:px-6 py-4 border-b border-[#DFE3E8] dark:border-[#252B3B] ${accent.softBg}`}>
        <div className="flex items-start gap-3">
          <span
            className="shrink-0 w-9 h-9 rounded-xl text-white rp-keep-white text-sm font-extrabold flex items-center justify-center shadow-xs"
            style={{ backgroundColor: accent.main }}
            aria-hidden="true"
          >
            {index + 1}
          </span>
          <div className="min-w-0">
            <p className={`text-[11px] font-bold uppercase tracking-wider ${accent.textCls}`}>
              {L.stage} {index + 1}
            </p>
            <h4 className="text-base sm:text-lg font-bold text-[#111827] dark:text-[#F8FAFC] leading-snug break-words">{stage.stageName}</h4>
          </div>
        </div>
      </div>
      <div className="p-5 sm:p-6">
        <KeyFactChips facts={facts} accent={accent} />

        <div className="mt-5 flex flex-col sm:flex-row gap-5 sm:gap-6">
          {chartRows.length >= 2 && total > 0 && (
            <div className="sm:order-2 sm:pt-1">
              <MarksDonut rows={chartRows} total={total} unitLabel={unit === 'marks' ? L.marks : L.questions} />
            </div>
          )}
          <ul className="flex-1 min-w-0 space-y-4">
            {rows.map((row, i) => {
              const color = SUBJECT_COLORS[i % SUBJECT_COLORS.length];
              const inChart = row.value != null && row.unit === unit && total > 0;
              const pct = inChart ? Math.round((row.value / total) * 100) : null;
              return (
                <li key={row.subject}>
                  <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
                    <span className="flex items-start gap-2 text-[15px] font-semibold text-[#111827] dark:text-[#F8FAFC] leading-snug min-w-0">
                      <span className="mt-1.5 w-2.5 h-2.5 rounded-full shrink-0" style={{ backgroundColor: color }} aria-hidden="true" />
                      <span className="break-words">{subjectLabel(row.subject)}</span>
                    </span>
                    <span className="flex flex-wrap gap-1.5 shrink-0">
                      {row.questionsNum != null ? (
                        <span className="px-2 py-0.5 rounded-full bg-[#F8FAFC] dark:bg-[#1A202C] border border-[#DFE3E8] dark:border-[#2A3244] text-[12px] font-bold text-[#111827] dark:text-[#F8FAFC] tabular-nums">
                          {row.questionsNum} {L.questions}
                        </span>
                      ) : row.questions != null && row.questions !== '' ? (
                        <span className="px-2 py-0.5 rounded-full bg-orange-50 dark:bg-orange-950/50 border border-orange-200 dark:border-orange-800/60 text-[12px] font-bold text-[#C24E0A] dark:text-[#FB923C]">
                          {row.questions}
                        </span>
                      ) : null}
                      {row.marksNum != null ? (
                        <span className="px-2 py-0.5 rounded-full bg-[#F8FAFC] dark:bg-[#1A202C] border border-[#DFE3E8] dark:border-[#2A3244] text-[12px] font-bold text-[#111827] dark:text-[#F8FAFC] tabular-nums">
                          {row.marksNum} {L.marks}
                        </span>
                      ) : row.marks != null && row.marks !== '' ? (
                        <span className="px-2 py-0.5 rounded-full bg-orange-50 dark:bg-orange-950/50 border border-orange-200 dark:border-orange-800/60 text-[12px] font-bold text-[#C24E0A] dark:text-[#FB923C]">
                          {row.marks}
                        </span>
                      ) : null}
                    </span>
                  </div>
                  {inChart && (
                    <div className="mt-2 flex items-center gap-2.5 pl-[18px]">
                      <div className="flex-1 h-2.5 rounded-full bg-slate-200 dark:bg-[#252B3B] overflow-hidden" aria-hidden="true">
                        <div
                          className="h-full rounded-full"
                          style={{ width: `${max > 0 ? Math.max((row.value / max) * 100, 3) : 0}%`, backgroundColor: color }}
                        />
                      </div>
                      <span className="text-[12px] font-semibold text-[#475569] dark:text-[#94A3B8] tabular-nums shrink-0">{L.shareOf(pct)}</span>
                    </div>
                  )}
                </li>
              );
            })}
          </ul>
        </div>

        {(stage.marking || stage.passPercentage) && (
          <div className="mt-5 pt-4 border-t border-[#E5E7EB] dark:border-[#252B3B] space-y-1.5 text-[13.5px] leading-relaxed text-[#475569] dark:text-[#CBD5E1]">
            {stage.marking && (
              <p><span className="font-bold text-[#111827] dark:text-[#F8FAFC]">{L.markingNote}: </span>{stage.marking}</p>
            )}
            {stage.passPercentage && (
              <p><span className="font-bold text-[#111827] dark:text-[#F8FAFC]">{L.qualifyingNote}: </span>{stage.passPercentage}</p>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

// Horizontal stage journey stepper (scrollable on mobile) with optional
// detail cards below so every pipeline description stays on the page.
export function StageJourney({ steps, showDetails = true, showStepper = true }) {
  if (!steps?.length) return null;
  return (
    <div>
      {showStepper && (
        <ol className="flex overflow-x-auto pb-2 -mx-1 px-1" aria-label="Selection journey">
          {steps.map((step, i) => {
            const accent = STAGE_ACCENTS[i % STAGE_ACCENTS.length];
            const last = i === steps.length - 1;
            return (
              <li key={`${step.title}-${i}`} className="relative flex-1 min-w-[118px] px-1 text-center">
                {!last && (
                  <span aria-hidden="true" className="absolute top-[18px] left-[calc(50%+22px)] right-[calc(-50%+22px)] h-0.5 rounded bg-[#DFE3E8] dark:bg-[#2A3244]" />
                )}
                <span
                  className="relative z-10 mx-auto w-9 h-9 rounded-full text-white rp-keep-white text-sm font-extrabold flex items-center justify-center ring-4 ring-white dark:ring-[#141822]"
                  style={{ backgroundColor: accent.main }}
                  aria-hidden="true"
                >
                  {step.step || i + 1}
                </span>
                <p className="mt-2 text-[12.5px] font-bold text-[#111827] dark:text-[#F8FAFC] leading-snug break-words">{step.title}</p>
                {step.type && (
                  <span
                    className={`mt-1.5 inline-block px-2 py-0.5 rounded-full border text-[11px] font-bold ${accent.badgeCls}`}
                  >
                    {step.type}
                  </span>
                )}
              </li>
            );
          })}
        </ol>
      )}
      {showDetails && (
        <div className={`${showStepper ? 'mt-4 ' : ''}grid grid-cols-1 sm:grid-cols-2 gap-3`}>
          {steps.map((step, i) => {
            const accent = STAGE_ACCENTS[i % STAGE_ACCENTS.length];
            return (
              <div
                key={`detail-${step.title}-${i}`}
                className="rounded-2xl border border-[#DFE3E8] dark:border-[#252B3B] bg-[#F8FAFC] dark:bg-[#1A202C] p-4"
                style={{ borderTop: `3px solid ${accent.main}` }}
              >
                <p className="text-[15px] font-bold text-[#111827] dark:text-[#F8FAFC] leading-snug">
                  <span className={accent.textCls}>{step.step || i + 1}. </span>{step.title}
                </p>
                {step.desc && <p className="mt-1.5 text-[14px] text-[#475569] dark:text-[#94A3B8] leading-relaxed">{step.desc}</p>}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

// Split a long topic string into chips on top-level commas (commas inside
// parentheses stay with their phrase). Joining the chips with ", " gives the
// original text back, so no syllabus content is lost.
export function splitTopicChips(topic) {
  const parts = [];
  let depth = 0;
  let current = '';
  const text = String(topic || '');
  for (let i = 0; i < text.length; i += 1) {
    const ch = text[i];
    if (ch === '(') depth += 1;
    if (ch === ')') depth = Math.max(depth - 1, 0);
    if (ch === ',' && depth === 0 && text[i + 1] === ' ') {
      parts.push(current.trim());
      current = '';
      i += 1;
    } else {
      current += ch;
    }
  }
  if (current.trim()) parts.push(current.trim());
  return parts.filter(Boolean);
}

// Expandable syllabus subject card with topic chips.
export function SyllabusSubjectCard({
  subject,
  index = 0,
  lang = 'en',
  subjectLabel = (name) => name,
  defaultOpen = false,
  practiceHref = null,
  onPracticeClick = null,
  practiceLabel = null,
}) {
  const L = LABELS[lang] || LABELS.en;
  const accent = STAGE_ACCENTS[index % STAGE_ACCENTS.length];
  const topics = subject.topics || [];
  return (
    <details open={defaultOpen} className="group rounded-2xl border border-[#DFE3E8] dark:border-[#252B3B] bg-[#F8FAFC] dark:bg-[#1A202C] overflow-hidden">
      <summary className="flex items-center gap-2.5 px-4 sm:px-5 py-4 cursor-pointer list-none [&::-webkit-details-marker]:hidden">
        <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ backgroundColor: accent.main }} aria-hidden="true" />
        <span className="flex-1 min-w-0 text-[15px] font-bold text-[#111827] dark:text-[#F8FAFC] leading-snug break-words">
          {subjectLabel(subject.subject)}
        </span>
        <span
          className={`shrink-0 px-2.5 py-0.5 rounded-full border text-[11px] font-bold ${accent.badgeCls}`}
        >
          {L.topics(topics.length)}
        </span>
        <ChevronDown className="w-4 h-4 shrink-0 text-[#64748B] dark:text-[#94A3B8] transition-transform duration-200 group-open:rotate-180" aria-hidden="true" />
      </summary>
      <div className="px-4 sm:px-5 pb-5 space-y-3">
        {topics.map((topic) => (
          <ul key={topic} className="flex flex-wrap gap-1.5" aria-label={topic}>
            {splitTopicChips(topic).map((chip, i) => (
              <li
                key={`${chip}-${i}`}
                className="px-2.5 py-1 rounded-full bg-white dark:bg-[#141822] border border-[#DFE3E8] dark:border-[#252B3B] text-[13px] text-[#334155] dark:text-[#CBD5E1] leading-snug break-words max-w-full"
              >
                {chip}
              </li>
            ))}
          </ul>
        ))}
        {practiceHref && (
          <div className="pt-2 border-t border-[#E5E7EB] dark:border-[#252B3B] flex justify-end">
            <a
              href={practiceHref}
              onClick={onPracticeClick}
              className="inline-flex items-center gap-1 text-[12.5px] font-extrabold text-[#C24E0A] dark:text-[#FB923C] hover:underline"
            >
              {practiceLabel || (lang === 'hi' ? 'PYQ अभ्यास करें' : 'Practise PYQs')}
              <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
            </a>
          </div>
        )}
      </div>
    </details>
  );
}

const QUICK_ICONS = { mock: Play, pyq: BookOpen, notes: BookOpen, checker: FileCheck2 };

// Sticky mobile quick-action bar (Mock / PYQ / Notes / Checker).
export function QuickActionBar({ actions, lang = 'en' }) {
  const L = LABELS[lang] || LABELS.en;
  if (!actions?.length) return null;
  return (
    <>
      <div className="h-[76px] sm:hidden" aria-hidden="true" />
      <nav
        aria-label={lang === 'hi' ? 'त्वरित कार्य' : 'Quick actions'}
        className="fixed inset-x-0 bottom-0 z-40 sm:hidden bg-white/95 dark:bg-[#141822]/95 backdrop-blur border-t border-[#DFE3E8] dark:border-[#252B3B] shadow-[0_-4px_20px_rgba(17,24,39,0.12)]"
        style={{ paddingBottom: 'env(safe-area-inset-bottom)' }}
      >
        <div className="grid grid-cols-4">
          {actions.slice(0, 4).map((action, i) => {
            const Icon = QUICK_ICONS[action.key] || Play;
            const primary = i === 0;
            const className = `flex flex-col items-center justify-center gap-1 min-h-[60px] px-1 py-2 text-[12px] font-bold ${
              primary ? 'text-[#C24E0A] dark:text-[#FB923C]' : 'text-[#111827] dark:text-[#F8FAFC]'
            }`;
            const inner = (
              <>
                <span className={`flex items-center justify-center w-9 h-9 rounded-full ${primary ? 'bg-[#EA580C] text-white rp-keep-white' : 'bg-[#F1F5F9] dark:bg-[#1E2433] text-[#111827] dark:text-[#F8FAFC]'}`}>
                  <Icon className="w-4 h-4" aria-hidden="true" />
                </span>
                {action.label || L[action.key] || action.key}
              </>
            );
            return action.href ? (
              <a key={action.key} href={action.href} onClick={action.onClick} className={className}>{inner}</a>
            ) : (
              <button key={action.key} type="button" onClick={action.onClick} className={`${className} cursor-pointer`}>{inner}</button>
            );
          })}
        </div>
      </nav>
    </>
  );
}

// Original preparation-strategy points derived only from the exam's own
// pattern/syllabus/pipeline data (weightage, pace, negative marking,
// qualifying stages, topic counts). No external facts are introduced.
export function buildPreparationStrategy(exam, lang = 'en', subjectLabel = (name) => name) {
  const hi = lang === 'hi';
  const points = [];
  const stages = exam?.stages || [];

  // Biggest scoring block across numeric stages.
  let best = null;
  stages.forEach((stage) => {
    const numeric = (stage.table || [])
      .map((row) => ({ subject: row.subject, marks: parseNumber(row.marks) }))
      .filter((row) => row.marks != null);
    const total = numeric.reduce((sum, row) => sum + row.marks, 0);
    numeric.forEach((row) => {
      if (total > 0 && (!best || row.marks / total > best.share)) {
        best = { ...row, total, share: row.marks / total, stageName: stage.stageName };
      }
    });
  });
  if (best) {
    const pct = Math.round(best.share * 100);
    points.push(hi
      ? {
          title: 'सबसे बड़े स्कोरिंग ब्लॉक को पहले मज़बूत करें',
          body: `${subjectLabel(best.subject)} — ${best.stageName} में ${best.total} में से ${best.marks} अंक (लगभग ${pct}%) — इस परीक्षा का सबसे बड़ा एकल स्कोरिंग हिस्सा है। अपने साप्ताहिक अध्ययन समय का सबसे बड़ा हिस्सा इसी विषय के टॉपिकों को दें और हर सप्ताह इसकी टॉपिक-वार प्रगति जाँचें।`,
        }
      : {
          title: 'Strengthen the biggest scoring block first',
          body: `${subjectLabel(best.subject)} carries ${best.marks} of ${best.total} marks (about ${pct}%) in ${best.stageName} — the single largest scoring block in this exam. Give it the biggest share of your weekly study time and review your topic-wise progress in it every week.`,
        });
  }

  // Pace from the first stage with numeric questions and a minute duration.
  const paceStage = stages.find((stage) => parseNumber(stage.totalQuestions) && /\d+\s*Minutes/i.test(String(stage.duration || '')));
  if (paceStage) {
    const questions = parseNumber(paceStage.totalQuestions);
    const minutes = parseInt(String(paceStage.duration).match(/(\d+)\s*Minutes/i)[1], 10);
    const seconds = Math.round((minutes * 60) / questions);
    points.push(hi
      ? {
          title: 'परीक्षा की गति के अनुसार अभ्यास करें',
          body: `${paceStage.stageName} में ${minutes} मिनट में ${questions} प्रश्न होते हैं — औसतन प्रति प्रश्न लगभग ${seconds} सेकंड। मॉक टेस्ट हमेशा इसी समय-सीमा में दें, आसान प्रश्न पहले हल करें और कठिन प्रश्नों को अंत के लिए चिह्नित करके छोड़ें।`,
        }
      : {
          title: 'Practise at exam pace',
          body: `${paceStage.stageName} gives you ${questions} questions in ${minutes} minutes — about ${seconds} seconds per question on average. Always attempt mock tests inside this exact time limit, solve the easy questions first, and mark difficult ones to return to at the end.`,
        });
  }

  // Negative-marking discipline / no-negative stages.
  const negativeStages = stages.filter((stage) => /-0\.33|-1\/3/.test(String(stage.marking || '')));
  const noNegativeStages = stages.filter((stage) => /no negative/i.test(String(stage.marking || '')));
  if (negativeStages.length) {
    points.push(hi
      ? {
          title: 'नेगेटिव मार्किंग में सटीकता बनाए रखें',
          body: `इस परीक्षा के CBT चरणों में हर गलत उत्तर पर 0.33 अंक कटता है, इसलिए अंदाज़े से उत्तर देने के बजाय संदेह वाले प्रश्न छोड़ना बेहतर है। हर मॉक के बाद अपनी सटीकता देखें और गलत हुए प्रश्नों को मिस्टेक डायरी में लिखकर दोहराएँ।`,
        }
      : {
          title: 'Protect accuracy under negative marking',
          body: `Every wrong answer deducts 0.33 marks in this exam's CBT stages, so skipping a doubtful question beats guessing. After every mock, check your accuracy and revise the questions you got wrong instead of only counting attempts.`,
        });
  }
  if (noNegativeStages.length) {
    points.push(hi
      ? {
          title: 'बिना नेगेटिव मार्किंग वाले चरण में सभी प्रश्न प्रयास करें',
          body: `${noNegativeStages.map((s) => s.stageName).join(', ')} में नेगेटिव मार्किंग नहीं है, इसलिए इस चरण में कोई प्रश्न खाली न छोड़ें — हर प्रश्न का उत्तर देना ही सही रणनीति है।`,
        }
      : {
          title: 'Attempt everything where there is no negative marking',
          body: `${noNegativeStages.map((s) => s.stageName).join(', ')} has no negative marking, so leaving a question blank there only loses marks — attempt every question in that stage.`,
        });
  }

  // Qualifying stages that candidates often ignore.
  const qualifyingStages = stages.filter((stage) => stage.passPercentage);
  if (qualifyingStages.length) {
    const first = qualifyingStages[0];
    points.push(hi
      ? {
          title: 'क्वालिफ़ाइंग मानदंड को नज़रअंदाज़ न करें',
          body: `${first.stageName} के लिए क्वालिफ़ाइंग मानदंड है: ${first.passPercentage}। तैयारी के दौरान यह जाँचते रहें कि आपका स्कोर इस न्यूनतम स्तर से सुरक्षित ऊपर रहता है, ताकि मेरिट से पहले ही बाहर न होना पड़े।`,
        }
      : {
          title: 'Do not ignore the qualifying criteria',
          body: `The qualifying criteria for ${first.stageName} are: ${first.passPercentage}. While preparing, keep checking that your mock scores stay safely above this minimum so you are not eliminated before merit is even considered.`,
        });
  }

  // Syllabus coverage from subjectBreakdown counts.
  const subjects = exam?.subjectBreakdown || [];
  const topicGroups = subjects.reduce((sum, s) => sum + (s.topics || []).length, 0);
  if (subjects.length) {
    points.push(hi
      ? {
          title: 'सिलेबस को टॉपिक-वार पूरा करें',
          body: `ऊपर दिए सिलेबस में ${subjects.length} विषय क्षेत्रों के ${topicGroups} टॉपिक समूह हैं। एक-एक टॉपिक पूरा करके चिह्नित करें, फिर उसी टॉपिक के पिछले वर्षों के प्रश्न हल करें — इस तरह कोई हिस्सा छूटेगा नहीं और दोहराव भी आसान होगा।`,
        }
      : {
          title: 'Cover the syllabus topic by topic',
          body: `The syllabus above lists ${topicGroups} topic groups across ${subjects.length} subject areas. Finish one topic at a time, mark it done, then solve previous-year questions from that same topic — nothing gets skipped and revision stays easy.`,
        });
  }

  // Plan backwards from the selection pipeline.
  const pipeline = exam?.pipeline || [];
  if (pipeline.length > 1) {
    const journey = pipeline.map((step) => step.title).join(' → ');
    points.push(hi
      ? {
          title: 'पूरी चयन यात्रा को ध्यान में रखकर योजना बनाएँ',
          body: `चयन प्रक्रिया इस क्रम में चलती है: ${journey}। केवल पहले चरण की तैयारी न करें — बाद के चरणों (जैसे दस्तावेज़ सत्यापन और मेडिकल) की आवश्यकताएँ पहले से समझकर रखें ताकि अंतिम समय में कोई रुकावट न आए।`,
        }
      : {
          title: 'Plan for the full selection journey',
          body: `Selection runs in this order: ${journey}. Do not prepare only for the first stage — understand what the later stages (such as document verification and the medical examination) require well in advance so nothing blocks you at the end.`,
        });
  }

  return points;
}
