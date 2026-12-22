import React, { useEffect, useState } from 'react';
import {
  BookOpen, CalendarDays, CheckCircle2, ChevronRight, FileText, Gauge,
  GraduationCap, ListChecks, Play, Printer, Scale, Target, Timer,
} from 'lucide-react';
import { Chip, LinkTile, MiniBar, SectionHeading, StatCard, StatGrid } from './VisualBits';
import { PYQ_PAPERS, getPyqPaper, pyqPaperRouteKey } from '../data/examInfoData';
import { SEO_PAGE, SEO_CARD, SEO_MUTED, SEO_HERO } from './SeoTemplateShell';
import { pyqPaperFaqs } from '../data/aeoAnswerData';

// Individual previous-year paper pages. Lazy-loads first 10 questions preview;
// full paper attempted inside timed CBT simulator.
const PAPER_LOADERS = {
  ...import.meta.glob('../data/ntpcgrad/rrbNtpcGrad2025_shift*.json'),
  ...import.meta.glob('../data/groupd/rrbGroupD2025_shift*.json'),
};

const OPTION_LETTERS = ['A', 'B', 'C', 'D', 'E'];

function questionText(q, lang) {
  if (!q) return '';
  if (typeof q === 'string') return q;
  return q[lang] || q.en || q.hi || '';
}

export default function PyqPaperPageView({ routeKey, onNavigateTab }) {
  const paper = getPyqPaper(routeKey);
  const [questions, setQuestions] = useState(null);
  const [loadError, setLoadError] = useState(false);

  useEffect(() => {
    let cancelled = false;
    setQuestions(null);
    setLoadError(false);
    if (!paper) return undefined;
    const loader = PAPER_LOADERS[`../data/${paper.file}`];
    if (!loader) {
      setLoadError(true);
      return undefined;
    }
    loader()
      .then((mod) => {
        if (cancelled) return;
        const data = mod?.default || mod;
        setQuestions(Array.isArray(data) ? data : []);
      })
      .catch(() => {
        if (!cancelled) setLoadError(true);
      });
    return () => {
      cancelled = true;
    };
  }, [paper]);

  if (!paper) return null;

  const nav = (tab, opts) => (e) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
    if (!onNavigateTab) return;
    e.preventDefault();
    onNavigateTab(tab, opts);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const preview = (questions || []).slice(0, 10);
  const sectionParts = String(paper.sectionSummary || '')
    .split('|')
    .map((part) => {
      const m = part.trim().match(/^(.*?)\s+(\d+)$/);
      return m ? { name: m[1].trim(), count: Number(m[2]) } : { name: part.trim(), count: null };
    })
    .filter((part) => part.name);
  const sameExamPapers = PYQ_PAPERS.filter((p) => p.examKey === paper.examKey && p.slug !== paper.slug);

  return (
    <div className={SEO_PAGE}>
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-9">
        <nav aria-label="Breadcrumb" className="flex items-center gap-1 text-[13px] text-[#64748B] dark:text-[#94A3B8] mb-4 flex-wrap">
          <a href="/" onClick={nav('home')} className="hover:text-[#EA580C] hover:underline">Home</a>
          <ChevronRight className="w-3.5 h-3.5" aria-hidden="true" />
          <a href={`/${paper.landingRoute}`} onClick={nav(paper.landingRoute)} className="hover:text-[#EA580C] hover:underline">{paper.examLabel}</a>
          <ChevronRight className="w-3.5 h-3.5" aria-hidden="true" />
          <span className="text-[#111827] dark:text-[#F8FAFC] font-semibold">Previous Year Paper</span>
        </nav>

        {/* Option 3 Charcoal Solved Shift Paper Hero */}
        <header className={SEO_HERO}>
          <div className="flex flex-wrap items-center gap-2 mb-3">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/20 border border-emerald-400/35 text-[#86EFAC] text-[11px] font-bold uppercase tracking-wider">
              <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
              Official Shift · Verified Solutions
            </span>
            <span className="px-3 py-1 rounded-full bg-white/10 border border-white/15 text-slate-200 text-[11px] font-bold">
              {paper.examLabel} · {paper.cen}
            </span>
          </div>

          <h1 className="font-display text-[26px] sm:text-[34px] font-black tracking-tight text-white leading-tight max-w-4xl">
            {paper.title}
          </h1>
          <p className="mt-2.5 text-[14.5px] sm:text-[15.5px] text-slate-300 leading-relaxed max-w-3xl">
            Read this {paper.examLabel} ({paper.cen}) previous-year paper free of charge: {paper.totalQuestions}{' '}
            questions in a {paper.durationMinutes}-minute paper. The first 10 questions, with answers, are
            given below. To attempt the complete paper with a timer, start the timed mock test — you can
            begin with a free mock test without logging in.
          </p>

          <div className="mt-5 flex flex-wrap gap-2.5">
            <a
              href={paper.mockHref}
              onClick={nav('mock-tests')}
              className="inline-flex items-center gap-2 min-h-[44px] bg-[#EA580C] hover:bg-[#C24E0A] transition-colors text-white rp-keep-white font-extrabold text-[14px] px-5 py-2.5 rounded-xl"
            >
              <Play className="w-4 h-4 fill-white" aria-hidden="true" /> Take the timed mock test — free, no login required
            </a>
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-2 min-h-[44px] bg-white/10 hover:bg-white/20 text-white rp-keep-white border border-white/20 transition-colors font-bold text-[14px] px-4 py-2.5 rounded-xl cursor-pointer"
            >
              <Printer className="w-4 h-4 text-[#FDBA74]" aria-hidden="true" /> Print / save as PDF
            </button>
          </div>
        </header>

        <div className="mt-6">
          <StatGrid>
            <StatCard icon={ListChecks} tone="orange" label="Questions" value={paper.totalQuestions} sub={`${paper.examLabel} (${paper.cen})`} />
            <StatCard icon={Timer} tone="blue" label="Duration" value={`${paper.durationMinutes} min`} sub={paper.shiftLabel} />
            <StatCard icon={Scale} tone="green" label="Marking" value="+1 / −0.33" sub="Per correct / wrong answer" />
            <StatCard icon={Gauge} tone="navy" label="Time per question" value={`${Math.round((paper.durationMinutes * 60) / paper.totalQuestions)} sec`} sub="Average pace to finish" />
          </StatGrid>
        </div>

        {sectionParts.length > 0 && (
          <section className={`mt-5 ${SEO_CARD} p-5`}>
            <h2 className="text-[16px] font-bold text-[#111827] dark:text-[#F8FAFC]">Section weightage in this paper</h2>
            <ul className="mt-3 space-y-3">
              {sectionParts.map((part) => (
                <li key={part.name} className="text-[14px]">
                  <span className="flex items-baseline justify-between gap-3">
                    <span className="font-semibold text-[#111827] dark:text-[#F8FAFC]">{part.name}</span>
                    {part.count !== null && (
                      <span className="tabular-nums text-[#64748B] dark:text-[#94A3B8] shrink-0">
                        <strong className="text-[#111827] dark:text-[#F8FAFC]">{part.count}</strong> of {paper.totalQuestions} ({Math.round((part.count / paper.totalQuestions) * 100)}%)
                      </span>
                    )}
                  </span>
                  {part.count !== null && <MiniBar value={part.count} max={paper.totalQuestions} tone="blue" className="mt-1.5" />}
                </li>
              ))}
            </ul>
            <p className="mt-3 text-[13px] text-[#64748B] dark:text-[#94A3B8]">Sections: {paper.sectionSummary}</p>
          </section>
        )}

        <section className="mt-8">
          <SectionHeading
            icon={FileText}
            eyebrow="Free preview"
            title="First 10 questions of the paper — with answers"
            sub={`Showing 10 of ${paper.totalQuestions} questions. Attempt the full paper as a timed mock for the complete experience.`}
          />
          <MiniBar value={10} max={paper.totalQuestions} tone="orange" className="mt-3 max-w-xs" />
          {questions === null && !loadError && (
            <p className="mt-3 text-[15px] text-[#64748B] dark:text-[#94A3B8]">Loading questions…</p>
          )}
          {loadError && (
            <p className="mt-3 text-[15px] text-[#475569] dark:text-[#CBD5E1]">
              The questions could not be loaded here. The complete paper is available in the timed mock test — please start it using the button above.
            </p>
          )}
          <ol className="mt-4 space-y-4 list-none">
            {preview.map((q, index) => {
              const optionsEn = q?.options?.en || q?.options || [];
              const correct = typeof q?.correctIndex === 'number' ? q.correctIndex : null;
              return (
                <li key={q?.id ?? index} className={`${SEO_CARD} p-4 sm:p-5`}>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="inline-flex items-center justify-center min-w-8 h-8 px-2.5 rounded-lg bg-[#181B22] text-white rp-keep-white text-[13px] font-extrabold">Q{index + 1}</span>
                    {q?.section && <Chip tone="blue">{q.section}</Chip>}
                  </div>
                  <p className="mt-2.5 text-[15px] font-semibold text-[#111827] dark:text-[#F8FAFC] leading-relaxed">
                    {questionText(q?.question, 'en')}
                  </p>
                  {questionText(q?.question, 'hi') && questionText(q?.question, 'hi') !== questionText(q?.question, 'en') && (
                    <p className="mt-1 text-[14px] text-[#475569] dark:text-[#94A3B8] leading-relaxed">{questionText(q?.question, 'hi')}</p>
                  )}
                  <ol className="mt-3.5 grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-[14.5px] list-none">
                    {optionsEn.map((opt, oi) => (
                      <li
                        key={oi}
                        className={`flex items-start gap-2.5 rounded-xl border px-3.5 py-2.5 leading-snug ${
                          oi === correct
                            ? 'bg-emerald-50 dark:bg-emerald-950/50 border-[#16A34A] dark:border-emerald-700 font-semibold text-[#15803D] dark:text-[#4ADE80]'
                            : 'bg-[#F8FAFC] dark:bg-[#1A202C] border-[#DFE3E8] dark:border-[#2A3244] text-[#334155] dark:text-[#CBD5E1]'
                        }`}
                      >
                        <span
                          className={`inline-flex items-center justify-center w-6 h-6 rounded-full text-[12px] font-extrabold shrink-0 ${
                            oi === correct
                              ? 'bg-[#16A34A] text-white rp-keep-white'
                              : 'bg-white dark:bg-[#141822] border border-[#DFE3E8] dark:border-[#252B3B] text-[#111827] dark:text-[#F8FAFC]'
                          }`}
                        >
                          {OPTION_LETTERS[oi] || oi + 1}
                        </span>
                        <span className="min-w-0 break-words">
                          {typeof opt === 'string' ? opt : questionText(opt, 'en')}
                          {oi === correct && (
                            <span className="inline-flex items-center gap-1 ml-1.5 text-[#15803D] dark:text-[#4ADE80]">
                              <CheckCircle2 className="w-4 h-4" aria-hidden="true" /> Correct
                            </span>
                          )}
                        </span>
                      </li>
                    ))}
                  </ol>
                  {correct !== null && (
                    <details className="mt-3">
                      <summary className="text-[13.5px] font-bold text-[#C24E0A] dark:text-[#FB923C] cursor-pointer">
                        View the correct answer
                      </summary>
                      <p className={`mt-2 p-3 ${SEO_MUTED} text-[14px] text-[#334155] dark:text-[#CBD5E1] leading-relaxed`}>
                        Correct answer: {OPTION_LETTERS[correct]}. {questionText(q?.solution, 'en') || q?.solution?.approach || ''}
                      </p>
                    </details>
                  )}
                </li>
              );
            })}
          </ol>
          {questions && questions.length > preview.length && (
            <p className="mt-4 text-[15px] text-[#475569] dark:text-[#CBD5E1]">
              The remaining {questions.length - preview.length} questions are in the complete timed mock test,
              which provides a realistic exam experience with a timer, negative marking and result analysis.
            </p>
          )}
        </section>

        <section className="mt-8">
          <SectionHeading
            icon={Target}
            eyebrow="How to use this paper"
            title="Turn one previous-year paper into a full revision cycle"
            sub="Original study guidance for this paper — the questions above are from the shift named at the top of this page."
          />
          <div className="mt-4 grid grid-cols-1 md:grid-cols-3 gap-3.5">
            {[
              { icon: Timer, tone: 'orange', title: 'Attempt it like the real exam', body: `Sit for the full ${paper.durationMinutes} minutes without pausing, with +1 / −0.33 marking in mind. Guesswork that feels free in practice costs real marks in the CBT.` },
              { icon: ListChecks, tone: 'blue', title: 'Analyse section by section', body: 'Compare your section scores with the weightage bars above. The section where you lost the most marks — not the one you enjoy most — should get your next study sessions.' },
              { icon: BookOpen, tone: 'green', title: 'Revise the topics behind mistakes', body: 'For every wrong or skipped question, note the topic and revise it from notes and topic-wise PYQs before your next paper. One paper analysed well beats three papers attempted blindly.' },
            ].map((card) => (
              <div key={card.title} className={`${SEO_CARD} p-4 sm:p-5`}>
                <Chip tone={card.tone} icon={card.icon}>{card.title}</Chip>
                <p className="mt-2.5 text-[14px] text-[#475569] dark:text-[#CBD5E1] leading-relaxed">{card.body}</p>
              </div>
            ))}
          </div>
          <div className={`mt-4 ${SEO_CARD} divide-y divide-[#E5E7EB] dark:divide-[#252B3B] overflow-hidden`}>
            {[
              ...pyqPaperFaqs(paper),
              { q: 'Is this the complete paper?', a: `This page shows the first 10 of ${paper.totalQuestions} questions with answers as a free preview. The complete paper, with timer, negative marking and result analysis, is available as the timed mock test linked above.` },
              { q: 'How should I judge my score on this paper?', a: 'Judge it against consistency, not a single attempt: repeat full papers in exam timing and watch whether your score and accuracy hold across shifts. Official cutoffs are published only by the zone RRBs with the result.' },
              { q: 'What should I practise after this paper?', a: 'Attempt another shift of the same exam from the list below, then use topic-wise previous-year questions for the subjects where you lost marks.' },
            ].map((faq) => (
              <details key={faq.q} className="px-4 sm:px-5 py-3.5">
                <summary className="text-[15px] font-semibold text-[#111827] dark:text-[#F8FAFC] cursor-pointer marker:text-[#EA580C]">{faq.q}</summary>
                <p className="mt-2 text-[14.5px] sm:text-[15px] text-[#475569] dark:text-[#CBD5E1] leading-relaxed">{faq.a}</p>
              </details>
            ))}
          </div>
        </section>

        <section className={`mt-8 ${SEO_CARD} p-5 sm:p-6`}>
          <h2 className="text-[18px] font-bold text-[#111827] dark:text-[#F8FAFC]">Continue practising</h2>
          <div className="mt-3 grid grid-cols-1 sm:grid-cols-2 gap-3">
            <LinkTile href={paper.mockHref} onClick={nav('mock-tests')} icon={Play} tone="orange" title={`All ${paper.examLabel} timed mock tests`} />
            <LinkTile href="/pyq-explorer" onClick={nav('pyq-explorer')} icon={FileText} tone="blue" title="Topic-wise previous-year questions (PYQs)" />
            <LinkTile href={`/${paper.landingRoute}`} onClick={nav(paper.landingRoute)} icon={GraduationCap} tone="navy" title={`${paper.examLabel} pattern & syllabus`} />
            <LinkTile href="/daily-quiz" onClick={nav('daily-quiz')} icon={CalendarDays} tone="green" title="Today's daily quiz (10 questions)" />
          </div>
          <h3 className="mt-5 text-[15px] font-bold text-[#111827] dark:text-[#F8FAFC]">More {paper.examLabel} papers</h3>
          <ul className="mt-2.5 flex flex-wrap gap-2 text-[14px]">
            {sameExamPapers.map((p) => (
              <li key={p.slug}>
                <a href={`/${pyqPaperRouteKey(p)}`} onClick={nav(pyqPaperRouteKey(p))} className={`${SEO_MUTED} inline-block px-3.5 py-1.5 font-semibold text-[#111827] dark:text-[#F8FAFC] hover:border-[#EA580C]`}>
                  {p.shiftLabel} paper
                </a>
              </li>
            ))}
          </ul>
        </section>

        <p className="mt-6 text-[13px] text-[#64748B] dark:text-[#94A3B8] leading-relaxed">
          RailwayPrep is an independent practice portal and is not affiliated with Indian Railways or the
          Railway Recruitment Boards. Questions are reproduced for practice from previous exam shifts;
          official answer keys are published by the zone RRBs.
        </p>
      </div>
    </div>
  );
}
