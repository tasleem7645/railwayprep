import React, { useEffect, useState } from 'react';
import { BookOpen, CalendarDays, CheckCircle2, ChevronRight, FileText, Gauge, GraduationCap, ListChecks, Play, Printer, Scale, Target, Timer } from 'lucide-react';
import { Chip, LinkTile, MiniBar, SectionHeading, StatCard, StatGrid } from './VisualBits';
import { PYQ_PAPERS, getPyqPaper, pyqPaperRouteKey } from '../data/examInfoData';
import { SEO_PAGE, SEO_CARD } from './SeoTemplateShell';

// Individual previous-year paper pages. Questions are lazy-loaded from the
// existing repo question JSON for that shift; only a free preview (first 10
// questions with answers) is shown here, the full paper is attempted as a
// timed mock. No paper is invented: metadata comes from examInfoData.js,
// which mirrors the full-mock entries in the test data files.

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
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-9">
        <nav aria-label="Breadcrumb" className="flex items-center gap-1 text-[13px] text-[#5B6570] mb-3 flex-wrap">
          <a href="/" onClick={nav('home')} className="hover:text-[#102A43] hover:underline">Home</a>
          <ChevronRight className="w-3.5 h-3.5" aria-hidden="true" />
          <a href={`/${paper.landingRoute}`} onClick={nav(paper.landingRoute)} className="hover:text-[#102A43] hover:underline">{paper.examLabel}</a>
          <ChevronRight className="w-3.5 h-3.5" aria-hidden="true" />
          <span className="text-[#102A43] font-semibold">Previous Year Paper</span>
        </nav>

        <h1 className="text-[26px] sm:text-[32px] font-extrabold tracking-tight text-[#102A43] leading-tight">{paper.title}</h1>
        <p className="mt-3 text-[15px] sm:text-base text-[#3D4A57] leading-relaxed max-w-3xl">
          Read this {paper.examLabel} ({paper.cen}) previous-year paper free of charge: {paper.totalQuestions}{' '}
          questions in a {paper.durationMinutes}-minute paper. The first 10 questions, with answers, are
          given below. To attempt the complete paper with a timer, start the timed mock test — you can
          begin with a free mock test without logging in.
        </p>

        <div className="mt-5">
          <StatGrid>
            <StatCard icon={ListChecks} tone="orange" label="Questions" value={paper.totalQuestions} sub={`${paper.examLabel} (${paper.cen})`} />
            <StatCard icon={Timer} tone="blue" label="Duration" value={`${paper.durationMinutes} min`} sub={paper.shiftLabel} />
            <StatCard icon={Scale} tone="green" label="Marking" value="+1 / −0.33" sub="Per correct / wrong answer" />
            <StatCard icon={Gauge} tone="navy" label="Time per question" value={`${Math.round((paper.durationMinutes * 60) / paper.totalQuestions)} sec`} sub="Average pace to finish" />
          </StatGrid>
        </div>

        {sectionParts.length > 0 && (
          <section className={`mt-4 ${SEO_CARD} p-4 sm:p-5`}>
            <h2 className="text-[16px] font-bold text-[#102A43]">Section weightage in this paper</h2>
            <ul className="mt-3 space-y-3">
              {sectionParts.map((part) => (
                <li key={part.name} className="text-[14px]">
                  <span className="flex items-baseline justify-between gap-3">
                    <span className="font-semibold text-[#102A43]">{part.name}</span>
                    {part.count !== null && (
                      <span className="tabular-nums text-[#5B6570] shrink-0">
                        <strong className="text-[#102A43]">{part.count}</strong> of {paper.totalQuestions} ({Math.round((part.count / paper.totalQuestions) * 100)}%)
                      </span>
                    )}
                  </span>
                  {part.count !== null && <MiniBar value={part.count} max={paper.totalQuestions} tone="blue" className="mt-1.5" />}
                </li>
              ))}
            </ul>
            <p className="mt-3 text-[13px] text-[#5B6570]">Sections: {paper.sectionSummary}</p>
          </section>
        )}

        <div className="mt-5 flex flex-wrap gap-2.5">
          <a
            href={paper.mockHref}
            onClick={nav('mock-tests')}
            className="inline-flex items-center gap-1.5 bg-[#C24E0A] hover:bg-[#B34A08] transition-colors text-white font-semibold text-[15px] px-4 py-2.5 rounded-[10px]"
          >
            <Play className="w-4 h-4" aria-hidden="true" /> Take the timed mock test — free, no login required
          </a>
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-1.5 bg-white text-[#102A43] border border-[#C3CCD4] hover:border-[#102A43] transition-colors font-semibold text-[15px] px-4 py-2.5 rounded-[10px]"
          >
            <Printer className="w-4 h-4" aria-hidden="true" /> Print / save as PDF
          </button>
        </div>

        <section className="mt-9">
          <SectionHeading
            icon={FileText}
            eyebrow="Free preview"
            title="First 10 questions of the paper — with answers"
            sub={`Showing 10 of ${paper.totalQuestions} questions. Attempt the full paper as a timed mock for the complete experience.`}
          />
          <MiniBar value={10} max={paper.totalQuestions} tone="orange" className="mt-3 max-w-xs" />
          {questions === null && !loadError && (
            <p className="mt-3 text-[15px] text-[#5B6570]">Loading questions…</p>
          )}
          {loadError && (
            <p className="mt-3 text-[15px] text-[#3D4A57]">
              The questions could not be loaded here. The complete paper is available in the timed mock test — please start it using the button above.
            </p>
          )}
          <ol className="mt-4 space-y-4 list-none">
            {preview.map((q, index) => {
              const optionsEn = q?.options?.en || q?.options || [];
              const correct = typeof q?.correctIndex === 'number' ? q.correctIndex : null;
              return (
                <li key={q?.id ?? index} className={`${SEO_CARD} px-4 py-4 sm:p-5`}>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="inline-flex items-center justify-center min-w-8 h-8 px-2 rounded-[10px] bg-[#102A43] text-white text-[13px] font-extrabold">Q{index + 1}</span>
                    {q?.section && <Chip tone="blue">{q.section}</Chip>}
                  </div>
                  <p className="mt-1.5 text-[15px] font-medium text-[#1C2733] leading-relaxed">
                    {questionText(q?.question, 'en')}
                  </p>
                  {questionText(q?.question, 'hi') && questionText(q?.question, 'hi') !== questionText(q?.question, 'en') && (
                    <p className="mt-1 text-[14px] text-[#3D4A57] leading-relaxed">{questionText(q?.question, 'hi')}</p>
                  )}
                  <ol className="mt-3 grid grid-cols-1 sm:grid-cols-2 gap-2 text-[15px] list-none">
                    {optionsEn.map((opt, oi) => (
                      <li
                        key={oi}
                        className={`flex items-start gap-2 rounded-xl border px-3 py-2.5 leading-snug ${
                          oi === correct
                            ? 'bg-[#E6F4EA] border-[#BFE3CC] font-semibold text-[#14532D]'
                            : 'bg-[#F7F9FB] border-[#E3EAF2] text-[#3D4A57]'
                        }`}
                      >
                        <span className={`inline-flex items-center justify-center w-6 h-6 rounded-full text-[12px] font-extrabold shrink-0 ${oi === correct ? 'bg-[#1E7A46] text-white' : 'bg-white border border-[#C3CCD4] text-[#102A43]'}`}>
                          {OPTION_LETTERS[oi] || oi + 1}
                        </span>
                        <span className="min-w-0 break-words">
                          {typeof opt === 'string' ? opt : questionText(opt, 'en')}
                          {oi === correct && (
                            <span className="inline-flex items-center gap-1 ml-1.5 text-[#1E7A46]">
                              <CheckCircle2 className="w-4 h-4" aria-hidden="true" /> Correct
                            </span>
                          )}
                        </span>
                      </li>
                    ))}
                  </ol>
                  {correct !== null && (
                    <details className="mt-2.5">
                      <summary className="text-[14px] font-semibold text-[#1D6FB8] cursor-pointer">
                        View the correct answer
                      </summary>
                      <p className="mt-1.5 text-[14px] text-[#3D4A57] leading-relaxed">
                        Correct answer: {OPTION_LETTERS[correct]}. {questionText(q?.solution, 'en') || q?.solution?.approach || ''}
                      </p>
                    </details>
                  )}
                </li>
              );
            })}
          </ol>
          {questions && questions.length > preview.length && (
            <p className="mt-4 text-[15px] text-[#3D4A57]">
              The remaining {questions.length - preview.length} questions are in the complete timed mock test,
              which provides a realistic exam experience with a timer, negative marking and result analysis.
            </p>
          )}
        </section>

        <section className="mt-9">
          <SectionHeading
            icon={Target}
            eyebrow="How to use this paper"
            title="Turn one previous-year paper into a full revision cycle"
            sub="Original study guidance for this paper — the questions above are from the shift named at the top of this page."
          />
          <div className="mt-4 grid grid-cols-1 md:grid-cols-3 gap-3">
            {[
              { icon: Timer, tone: 'orange', title: 'Attempt it like the real exam', body: `Sit for the full ${paper.durationMinutes} minutes without pausing, with +1 / −0.33 marking in mind. Guesswork that feels free in practice costs real marks in the CBT.` },
              { icon: ListChecks, tone: 'blue', title: 'Analyse section by section', body: 'Compare your section scores with the weightage bars above. The section where you lost the most marks — not the one you enjoy most — should get your next study sessions.' },
              { icon: BookOpen, tone: 'green', title: 'Revise the topics behind mistakes', body: 'For every wrong or skipped question, note the topic and revise it from notes and topic-wise PYQs before your next paper. One paper analysed well beats three papers attempted blindly.' },
            ].map((card) => (
              <div key={card.title} className={`${SEO_CARD} p-4`}>
                <Chip tone={card.tone} icon={card.icon}>{card.title}</Chip>
                <p className="mt-2.5 text-[14px] text-[#3D4A57] leading-relaxed">{card.body}</p>
              </div>
            ))}
          </div>
          <div className={`mt-3 ${SEO_CARD} divide-y divide-[#EEF1F4] overflow-hidden`}>
            {[
              { q: 'Is this the complete paper?', a: `This page shows the first 10 of ${paper.totalQuestions} questions with answers as a free preview. The complete paper, with timer, negative marking and result analysis, is available as the timed mock test linked above.` },
              { q: 'How should I judge my score on this paper?', a: 'Judge it against consistency, not a single attempt: repeat full papers in exam timing and watch whether your score and accuracy hold across shifts. Official cutoffs are published only by the zone RRBs with the result.' },
              { q: 'What should I practise after this paper?', a: 'Attempt another shift of the same exam from the list below, then use topic-wise previous-year questions for the subjects where you lost marks.' },
            ].map((faq) => (
              <details key={faq.q} className="px-4 sm:px-5 py-3.5">
                <summary className="text-[15px] font-semibold text-[#102A43] cursor-pointer marker:text-[#B34A08]">{faq.q}</summary>
                <p className="mt-2 text-[15px] text-[#3D4A57] leading-relaxed">{faq.a}</p>
              </details>
            ))}
          </div>
        </section>

        <section className={`mt-9 ${SEO_CARD} p-4 sm:p-6`}>
          <h2 className="text-[18px] font-bold text-[#102A43]">Continue practising</h2>
          <div className="mt-3 grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            <LinkTile href={paper.mockHref} onClick={nav('mock-tests')} icon={Play} tone="orange" title={`All ${paper.examLabel} timed mock tests`} />
            <LinkTile href="/pyq-explorer" onClick={nav('pyq-explorer')} icon={FileText} tone="blue" title="Topic-wise previous-year questions (PYQs)" />
            <LinkTile href={`/${paper.landingRoute}`} onClick={nav(paper.landingRoute)} icon={GraduationCap} tone="navy" title={`${paper.examLabel} pattern & syllabus`} />
            <LinkTile href="/daily-quiz" onClick={nav('daily-quiz')} icon={CalendarDays} tone="green" title="Today's daily quiz (10 questions)" />
          </div>
          <h3 className="mt-5 text-[15px] font-bold text-[#102A43]">More {paper.examLabel} papers</h3>
          <ul className="mt-2 flex flex-wrap gap-x-4 gap-y-2 text-[15px]">
            {sameExamPapers.map((p) => (
              <li key={p.slug}>
                <a href={`/${pyqPaperRouteKey(p)}`} onClick={nav(pyqPaperRouteKey(p))} className="inline-block px-3 py-1.5 rounded-full bg-[#F5F8FC] border border-[#DFE3E8] font-semibold text-[#102A43] hover:border-[#102A43]">
                  {p.shiftLabel} paper
                </a>
              </li>
            ))}
          </ul>
        </section>

        <p className="mt-6 text-[13px] text-[#5B6570] leading-relaxed">
          RailwayPrep is an independent practice portal and is not affiliated with Indian Railways or the
          Railway Recruitment Boards. Questions are reproduced for practice from previous exam shifts;
          official answer keys are published by the zone RRBs.
        </p>
      </div>
    </div>
  );
}
