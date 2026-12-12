import React, { useEffect, useState } from 'react';
import { ArrowRight, ChevronRight, Play, Printer } from 'lucide-react';
import { PYQ_PAPERS, getPyqPaper, pyqPaperRouteKey } from '../data/examInfoData';
import { SEO_PAGE, SEO_CARD, SEO_TABLE_WRAP } from './SeoTemplateShell';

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

        <div className={`mt-4 ${SEO_TABLE_WRAP}`}>
          <table className="w-full min-w-[340px] text-[15px]">
            <tbody>
              <tr className="border-b border-[#EEF1F4]">
                <th scope="row" className="px-4 py-2.5 text-left font-semibold text-[#102A43] w-44">Exam</th>
                <td className="px-4 py-2.5">{paper.examLabel} ({paper.cen})</td>
              </tr>
              <tr className="border-b border-[#EEF1F4]">
                <th scope="row" className="px-4 py-2.5 text-left font-semibold text-[#102A43]">Shift</th>
                <td className="px-4 py-2.5">{paper.shiftLabel}</td>
              </tr>
              <tr className="border-b border-[#EEF1F4]">
                <th scope="row" className="px-4 py-2.5 text-left font-semibold text-[#102A43]">Questions</th>
                <td className="px-4 py-2.5">{paper.totalQuestions} questions · {paper.durationMinutes} minutes · +1 / −0.33 marking</td>
              </tr>
              <tr>
                <th scope="row" className="px-4 py-2.5 text-left font-semibold text-[#102A43]">Sections</th>
                <td className="px-4 py-2.5">{paper.sectionSummary}</td>
              </tr>
            </tbody>
          </table>
        </div>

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
          <h2 className="text-[20px] sm:text-[22px] font-bold text-[#102A43]">
            First 10 questions of the paper — with answers
          </h2>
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
                  <p className="text-[13px] font-semibold text-[#5B6570]">
                    Q{index + 1}{q?.section ? ` · ${q.section}` : ''}
                  </p>
                  <p className="mt-1.5 text-[15px] font-medium text-[#1C2733] leading-relaxed">
                    {questionText(q?.question, 'en')}
                  </p>
                  {questionText(q?.question, 'hi') && questionText(q?.question, 'hi') !== questionText(q?.question, 'en') && (
                    <p className="mt-1 text-[14px] text-[#3D4A57] leading-relaxed">{questionText(q?.question, 'hi')}</p>
                  )}
                  <ol className="mt-2.5 space-y-1.5 text-[15px] text-[#3D4A57] list-none">
                    {optionsEn.map((opt, oi) => (
                      <li key={oi} className={oi === correct ? 'font-semibold text-[#1E7A46]' : ''}>
                        {OPTION_LETTERS[oi] || oi + 1}. {typeof opt === 'string' ? opt : questionText(opt, 'en')}
                        {oi === correct ? ' ✓' : ''}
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

        <section className={`mt-9 ${SEO_CARD} p-4 sm:p-6`}>
          <h2 className="text-[18px] font-bold text-[#102A43]">Continue practising</h2>
          <ul className="mt-3 space-y-2.5 text-[15px]">
            <li>
              <a href={paper.mockHref} onClick={nav('mock-tests')} className="inline-flex items-center gap-1.5 font-semibold text-[#1D6FB8] hover:underline">
                All {paper.examLabel} timed mock tests <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </a>
            </li>
            <li>
              <a href="/pyq-explorer" onClick={nav('pyq-explorer')} className="inline-flex items-center gap-1.5 font-semibold text-[#1D6FB8] hover:underline">
                Topic-wise previous-year questions (PYQs) <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </a>
            </li>
            <li>
              <a href={`/${paper.landingRoute}`} onClick={nav(paper.landingRoute)} className="inline-flex items-center gap-1.5 font-semibold text-[#1D6FB8] hover:underline">
                {paper.examLabel} pattern &amp; syllabus <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </a>
            </li>
            <li>
              <a href="/daily-quiz" onClick={nav('daily-quiz')} className="inline-flex items-center gap-1.5 font-semibold text-[#1D6FB8] hover:underline">
                Today&apos;s daily quiz (10 questions) <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </a>
            </li>
          </ul>
          <h3 className="mt-5 text-[15px] font-bold text-[#102A43]">More {paper.examLabel} papers</h3>
          <ul className="mt-2 flex flex-wrap gap-x-4 gap-y-2 text-[15px]">
            {sameExamPapers.map((p) => (
              <li key={p.slug}>
                <a href={`/${pyqPaperRouteKey(p)}`} onClick={nav(pyqPaperRouteKey(p))} className="font-semibold text-[#1D6FB8] hover:underline">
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
