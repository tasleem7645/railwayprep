import React, { useEffect, useState } from 'react';
import { ArrowRight, ChevronRight, ExternalLink, Play } from 'lucide-react';
import { RAILWAY_SYLLABUS } from '../data/railwaySyllabusData';
import {
  EXAM_INFO_EXAMS,
  EXAM_INFO_KINDS,
  EXAM_INFO_LAST_UPDATED,
  OFFICIAL_RRB_HOME,
  cenNumbersForExam,
  examInfoRouteKey,
  getExamInfoPage,
} from '../data/examInfoData';
import { NTPC_POSTS } from '../data/ntpcPostData';
import { SEO_PAGE, SEO_CARD, SEO_TABLE_WRAP } from './SeoTemplateShell';

// Exam info pages: vacancy / notification / admit card / result for the
// 6 exams. Facts come from railwaySyllabusData.js and the official-notice
// cache (public/live_notices_cache.json). Nothing is invented: where the
// current-cycle detail is not in repo data, the page says so and links to
// the official RRB websites.

const KIND_GUIDANCE = {
  vacancy: {
    intro: (exam) =>
      `${exam.fullName} vacancy details from the official notification data we track: total posts, post-wise breakup where available, eligibility, age limit and pay level. Vacancy counts can change through corrigenda, so always confirm the final figure in the official notification PDF on your zone RRB website.`,
    stepsTitle: 'How to check the official vacancy breakup',
    steps: [
      'Open your zone RRB website from the official links hub below.',
      'Find the CEN notification PDF for this exam and open the vacancy annexure (zone-wise and category-wise tables).',
      'Check post-wise eligibility and medical standard before choosing your RRB zone and post preferences.',
    ],
  },
  notification: {
    intro: (exam) =>
      `${exam.fullName} notification details we track: CEN number, application dates from the notification data, eligibility and the selection stages. If a date below has passed or a new corrigendum has been issued, the official RRB notice is the final word.`,
    stepsTitle: 'How to apply (official process)',
    steps: [
      'Apply only on the official RRB application portal linked from your zone RRB website. RailwayPrep never collects application forms or fees.',
      'Keep a recent photograph and signature ready in the exact size the notification specifies.',
      'After submitting, save the registration number and payment receipt for admit card and result stages.',
    ],
  },
  'apply-online': {
    intro: (exam) =>
      `How to apply online for ${exam.fullName} through the official RRB application portal. Applications are accepted only on the official portal linked from the zone RRB websites during the window given in the CEN notification. RailwayPrep never collects application forms, fees or documents, and no other website can submit your form for you. Where the current-cycle application dates are not in the data we track, this page says so plainly — confirm the live window on your zone RRB website.`,
    stepsTitle: 'How to apply online (official process)',
    steps: [
      'Open your zone RRB website from the official links hub below and follow the CEN apply-online link to the official application portal.',
      'Register with your own mobile number and email ID, then fill the form exactly as per your certificates — name, date of birth, category and qualification.',
      'Upload photograph and signature in the size and format the notification specifies, and choose your RRB zone and post preferences carefully; preferences usually cannot be changed later.',
      'Pay the application fee only through the payment options inside the official portal. RailwayPrep never collects fees.',
      'Submit before the last date, then save the registration number, submitted form printout and fee receipt for application status, admit card and result stages.',
    ],
  },
  'application-status': {
    intro: (exam) =>
      `How to check your ${exam.fullName} application status — whether your form was accepted, and what to do if it shows a rejection or a correction notice. Application status is published only on the official RRB websites / application portal for the CEN you applied under. RailwayPrep cannot check or change your application. Where the current-cycle status link is not in the data we track, check your zone RRB website for the official link.`,
    stepsTitle: 'How to check your application status',
    steps: [
      'Open your zone RRB website from the official links hub below and find the application status link for your CEN.',
      'Log in with your registration number and date of birth / password as given in the official notice.',
      'If the status shows accepted, save a screenshot or printout and wait for the exam city intimation and e-call letter on the same official link.',
      'If it shows rejected or a discrepancy, read the exact reason in the official notice. Corrections are possible only if the RRB opens a correction window — no agent or website can fix it outside that process.',
    ],
  },
  'exam-date': {
    intro: (exam) =>
      `${exam.fullName} exam date and schedule information we track, and how the official exam city intimation and e-call letter dates are announced. Exam dates are final only as published by the Railway Recruitment Boards; tentative schedules in the notification can shift through official notices. Where the current-cycle exam date is not in the data we track, this page says so plainly — confirm the schedule on your zone RRB website.`,
    stepsTitle: 'How exam dates are announced',
    steps: [
      'The CEN notification gives the tentative schedule; the firm exam date notice is published later on the zone RRB websites.',
      'Exam city intimation is usually released before the e-call letter, so you can plan travel to your allotted city.',
      'Your exact exam date, shift and centre are printed only on your e-call letter (admit card) — download it from the official link and check every detail.',
      'Use the remaining days for full mock tests in exam timing; start a free mock test below without logging in.',
    ],
  },
  'city-intimation-slip': {
    intro: (exam) =>
      `How to check the ${exam.fullName} exam city intimation slip — the advance information that tells you your exam city and date before the admit card is released. City intimation is published only on the official RRB websites. It is not the admit card: you still need the e-call letter and a valid original photo ID to enter the exam centre. RailwayPrep does not issue city intimation slips or admit cards.`,
    stepsTitle: 'How to check your exam city intimation',
    steps: [
      'Open your zone RRB website from the official links hub below when the city intimation link for your CEN is active.',
      'Log in with your registration number and date of birth / password as given in the official notice.',
      'Note your exam city and date, and plan travel and stay early — centres can be in a different city from your home.',
      'Download the e-call letter separately when it is released, usually a few days before the exam, from the same official link.',
    ],
  },
  'admit-card': {
    intro: (exam) =>
      `How to download the ${exam.fullName} e-call letter (admit card) and check exam city intimation. Admit cards are released only on the official RRB websites, usually a few days before the exam. RailwayPrep does not issue admit cards.`,
    stepsTitle: 'How to download your admit card',
    steps: [
      'Open your zone RRB website from the official links hub below when the e-call letter link is active.',
      'Log in with your registration number and date of birth / password as given in the official notice.',
      'Download and print the e-call letter, and carry a valid original photo ID to the exam centre.',
      'Exam city intimation is usually released before the admit card; check the same official link for your city and date.',
    ],
  },
  result: {
    intro: (exam) =>
      `How to check the ${exam.fullName} result, scorecard and category-wise cutoff. Results and panels are published only by the zone RRBs. The expected cutoff benchmarks on RailwayPrep are preparation estimates, not official cutoffs.`,
    stepsTitle: 'How to check your result and scorecard',
    steps: [
      'Open your zone RRB website from the official links hub below when the result notice is published.',
      'Check the provisional panel / shortlist PDF for your roll number, then log in to view your scorecard.',
      'Compare your normalized score with the official category-wise cutoff published with the result.',
    ],
  },
};

function formatDateKey(key) {
  return key
    .replace(/([A-Z])/g, ' $1')
    .replace(/^./, (c) => c.toUpperCase())
    .trim();
}

export default function ExamInfoPageView({ routeKey, onNavigateTab }) {
  const page = getExamInfoPage(routeKey);
  const [notices, setNotices] = useState([]);

  useEffect(() => {
    let cancelled = false;
    fetch('/live_notices_cache.json')
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (!cancelled && Array.isArray(data?.notices)) setNotices(data.notices);
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, []);

  if (!page) return null;
  const { exam, kind, label, heading } = page;
  const guidance = KIND_GUIDANCE[kind];
  const entries = exam.syllabusIds
    .map((id) => RAILWAY_SYLLABUS.find((e) => e.id === id))
    .filter(Boolean);
  const cens = cenNumbersForExam(exam, RAILWAY_SYLLABUS);
  const matchedNotices = notices
    .filter((n) => cens.includes(n.cen))
    .slice(0, 6);

  const nav = (tab, opts) => (e) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
    if (!onNavigateTab) return;
    e.preventDefault();
    onNavigateTab(tab, opts);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className={SEO_PAGE}>
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-9">
        <nav aria-label="Breadcrumb" className="flex items-center gap-1 text-[13px] text-[#5B6570] mb-3 flex-wrap">
          <a href="/" onClick={nav('home')} className="hover:text-[#102A43] hover:underline">Home</a>
          <ChevronRight className="w-3.5 h-3.5" aria-hidden="true" />
          <a href={`/${exam.landingRoute}`} onClick={nav(exam.landingRoute)} className="hover:text-[#102A43] hover:underline">{exam.name}</a>
          <ChevronRight className="w-3.5 h-3.5" aria-hidden="true" />
          <span className="text-[#102A43] font-semibold">{label}</span>
        </nav>

        <h1 className="text-[26px] sm:text-[32px] font-extrabold tracking-tight text-[#102A43] leading-tight">
          {exam.name} {heading}
        </h1>
        <p className="mt-2 text-[13px] text-[#5B6570]">Last updated: {EXAM_INFO_LAST_UPDATED}</p>
        <p className="mt-3 text-[15px] sm:text-base text-[#3D4A57] leading-relaxed max-w-3xl">
          {guidance.intro(exam)}
        </p>

        <div className="mt-5 flex flex-wrap gap-2.5">
          <a
            href={exam.mockHref}
            onClick={nav('mock-tests')}
            className="inline-flex items-center gap-1.5 bg-[#C24E0A] hover:bg-[#B34A08] transition-colors text-white font-semibold text-[15px] px-4 py-2.5 rounded-[10px]"
          >
            <Play className="w-4 h-4" aria-hidden="true" /> Start a free mock test without logging in
          </a>
          <a
            href={OFFICIAL_RRB_HOME}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 bg-white text-[#102A43] border border-[#C3CCD4] hover:border-[#102A43] transition-colors font-semibold text-[15px] px-4 py-2.5 rounded-[10px]"
          >
            Official RRB website <ExternalLink className="w-4 h-4" aria-hidden="true" />
          </a>
        </div>

        {entries.map((entry) => (
          <section key={entry.id} className="mt-9">
            <h2 className="text-[20px] sm:text-[22px] font-bold text-[#102A43]">{entry.name}</h2>
            <div className={`mt-3 ${SEO_TABLE_WRAP}`}>
              <table className="w-full min-w-[340px] text-[15px]">
                <tbody>
                  {entry.notificationNo && (
                    <tr className="border-b border-[#EEF1F4]">
                      <th scope="row" className="px-4 py-2.5 text-left font-semibold text-[#102A43] align-top w-44">Notification</th>
                      <td className="px-4 py-2.5">{entry.notificationNo}</td>
                    </tr>
                  )}
                  {entry.totalVacancies && (
                    <tr className="border-b border-[#EEF1F4]">
                      <th scope="row" className="px-4 py-2.5 text-left font-semibold text-[#102A43] align-top">Vacancies</th>
                      <td className="px-4 py-2.5">{entry.totalVacancies}</td>
                    </tr>
                  )}
                  {entry.payScale && (
                    <tr className="border-b border-[#EEF1F4]">
                      <th scope="row" className="px-4 py-2.5 text-left font-semibold text-[#102A43] align-top">Pay level</th>
                      <td className="px-4 py-2.5">{entry.payScale}</td>
                    </tr>
                  )}
                  {entry.ageLimit && (
                    <tr className="border-b border-[#EEF1F4]">
                      <th scope="row" className="px-4 py-2.5 text-left font-semibold text-[#102A43] align-top">Age limit</th>
                      <td className="px-4 py-2.5">{entry.ageLimit}</td>
                    </tr>
                  )}
                  {entry.qualification && (
                    <tr className="border-b border-[#EEF1F4]">
                      <th scope="row" className="px-4 py-2.5 text-left font-semibold text-[#102A43] align-top">Eligibility</th>
                      <td className="px-4 py-2.5">{entry.qualification}</td>
                    </tr>
                  )}
                  {entry.medicalStandard && (
                    <tr>
                      <th scope="row" className="px-4 py-2.5 text-left font-semibold text-[#102A43] align-top">Medical standard</th>
                      <td className="px-4 py-2.5">{entry.medicalStandard}</td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>

            {kind === 'vacancy' && Array.isArray(entry.postsList) && entry.postsList.length > 0 && (
              <>
                <h3 className="mt-6 text-[17px] font-bold text-[#102A43]">Post-wise vacancies (as tracked)</h3>
                <div className={`mt-3 ${SEO_TABLE_WRAP}`}>
                  <table className="w-full text-[15px] min-w-[560px]">
                    <thead>
                      <tr className="border-b border-[#DFE3E8] bg-[#F5F8FC] text-left">
                        <th scope="col" className="px-4 py-2.5 font-semibold text-[#102A43]">Post</th>
                        <th scope="col" className="px-4 py-2.5 font-semibold text-[#102A43]">Department</th>
                        <th scope="col" className="px-4 py-2.5 font-semibold text-[#102A43]">Level</th>
                        <th scope="col" className="px-4 py-2.5 font-semibold text-[#102A43] text-right">Vacancies</th>
                      </tr>
                    </thead>
                    <tbody>
                      {entry.postsList.map((row) => (
                        <tr key={row.post} className="border-b border-[#EEF1F4] last:border-0 hover:bg-[#F7F9FB]">
                          <td className="px-4 py-2.5">{row.post}</td>
                          <td className="px-4 py-2.5 text-[#3D4A57]">{row.dept}</td>
                          <td className="px-4 py-2.5 text-[#3D4A57]">{row.level}</td>
                          <td className="px-4 py-2.5 text-right tabular-nums font-semibold">{row.vacancies}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </>
            )}

            {['notification', 'apply-online', 'exam-date'].includes(kind) && entry.dates && (
              <>
                <h3 className="mt-6 text-[17px] font-bold text-[#102A43]">Important dates (from notification data)</h3>
                <div className={`mt-3 ${SEO_TABLE_WRAP}`}>
                  <table className="w-full min-w-[340px] text-[15px]">
                    <tbody>
                      {Object.entries(entry.dates).map(([key, value]) => (
                        <tr key={key} className="border-b border-[#EEF1F4] last:border-0 hover:bg-[#F7F9FB]">
                          <th scope="row" className="px-4 py-2.5 text-left font-semibold text-[#102A43] align-top w-44">
                            {formatDateKey(key)}
                          </th>
                          <td className="px-4 py-2.5">{value}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                <p className="mt-2 text-[13px] text-[#5B6570]">
                  Dates can change through corrigenda. Confirm the latest schedule on your zone RRB website before applying.
                </p>
              </>
            )}

            {Array.isArray(entry.pipeline) && entry.pipeline.length > 0 && (
              <>
                <h3 className="mt-6 text-[17px] font-bold text-[#102A43]">Selection stages</h3>
                <ol className="mt-3 space-y-2.5 text-[15px] list-none">
                  {entry.pipeline.map((step) => (
                    <li key={step.step} className={`${SEO_CARD} px-4 py-3`}>
                      <strong className="text-[#102A43]">{step.step}. {step.title}</strong>
                      <span className="text-[#3D4A57]"> — {step.desc}</span>
                    </li>
                  ))}
                </ol>
              </>
            )}
          </section>
        ))}

        <section className={`mt-9 ${SEO_CARD} p-4 sm:p-6`}>
          <h2 className="text-[20px] font-bold text-[#102A43]">{guidance.stepsTitle}</h2>
          <ol className="mt-3 space-y-2.5 text-[15px] text-[#3D4A57] list-decimal pl-5">
            {guidance.steps.map((step) => (
              <li key={step} className="leading-relaxed">{step}</li>
            ))}
          </ol>
          <p className="mt-4 text-[15px]">
            <a href="/tools/rrb-admit-card-links" onClick={nav('tools/rrb-admit-card-links')} className="inline-flex items-center gap-1.5 font-semibold text-[#1D6FB8] hover:underline">
              All 21 official RRB website links <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </a>
          </p>
        </section>

        {matchedNotices.length > 0 && (
          <section className="mt-9">
            <h2 className="text-[20px] font-bold text-[#102A43]">Latest official notices we tracked</h2>
            <ul className={`mt-3 ${SEO_CARD} divide-y divide-[#EEF1F4] overflow-hidden`}>
              {matchedNotices.map((notice) => (
                <li key={notice.uid} className="px-4 py-3 text-[15px]">
                  <a href={notice.link} target="_blank" rel="noopener noreferrer" className="font-semibold text-[#1D6FB8] hover:underline">
                    {notice.headline}
                  </a>
                  <span className="block text-[13px] text-[#5B6570] mt-0.5">
                    {notice.source} · {notice.published}
                  </span>
                </li>
              ))}
            </ul>
          </section>
        )}

        <section className={`mt-9 ${SEO_CARD} p-4 sm:p-6`}>
          <h2 className="text-[18px] font-bold text-[#102A43]">Start your preparation here</h2>
          <ul className="mt-3 space-y-2.5 text-[15px]">
            <li>
              <a href={`/${exam.landingRoute}`} onClick={nav(exam.landingRoute)} className="inline-flex items-center gap-1.5 font-semibold text-[#1D6FB8] hover:underline">
                {exam.name} pattern, syllabus &amp; mock tests <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </a>
            </li>
            <li>
              <a href={exam.mockHref} onClick={nav('mock-tests')} className="inline-flex items-center gap-1.5 font-semibold text-[#1D6FB8] hover:underline">
                {exam.mockLabel} — free mock test, no login required <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </a>
            </li>
            <li>
              <a href="/pyq-explorer" onClick={nav('pyq-explorer')} className="inline-flex items-center gap-1.5 font-semibold text-[#1D6FB8] hover:underline">
                Topic-wise previous-year questions (PYQs) <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </a>
            </li>
            <li>
              <a href="/daily-quiz" onClick={nav('daily-quiz')} className="inline-flex items-center gap-1.5 font-semibold text-[#1D6FB8] hover:underline">
                Today&apos;s daily quiz (10 questions) <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </a>
            </li>
            {exam.cutoffRoute && (
              <li>
                <a href={`/${exam.cutoffRoute}`} onClick={nav(exam.cutoffRoute)} className="inline-flex items-center gap-1.5 font-semibold text-[#1D6FB8] hover:underline">
                  {exam.name} expected cutoff benchmarks <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </a>
              </li>
            )}
          </ul>

          <h3 className="mt-5 text-[15px] font-bold text-[#102A43]">More {exam.name} pages</h3>
          <ul className="mt-2 flex flex-wrap gap-x-4 gap-y-2 text-[15px]">
            {EXAM_INFO_KINDS.filter((k) => k.kind !== kind).map((k) => (
              <li key={k.kind}>
                <a href={`/${examInfoRouteKey(exam, k.kind)}`} onClick={nav(examInfoRouteKey(exam, k.kind))} className="font-semibold text-[#1D6FB8] hover:underline">
                  {exam.name} {k.label}
                </a>
              </li>
            ))}
          </ul>

          {exam.key === 'ntpc' && (
            <>
              <h3 className="mt-5 text-[15px] font-bold text-[#102A43]">RRB NTPC post-wise pages</h3>
              <ul className="mt-2 flex flex-wrap gap-x-4 gap-y-2 text-[15px]">
                {NTPC_POSTS.map((post) => (
                  <li key={post.slug}>
                    <a href={`/${post.slug}`} onClick={nav(post.slug)} className="font-semibold text-[#1D6FB8] hover:underline">
                      {post.name}
                    </a>
                  </li>
                ))}
              </ul>
            </>
          )}

          <h3 className="mt-5 text-[15px] font-bold text-[#102A43]">{label} pages for other exams</h3>
          <ul className="mt-2 flex flex-wrap gap-x-4 gap-y-2 text-[15px]">
            {EXAM_INFO_EXAMS.filter((e) => e.key !== exam.key).map((e) => (
              <li key={e.key}>
                <a href={`/${examInfoRouteKey(e, kind)}`} onClick={nav(examInfoRouteKey(e, kind))} className="font-semibold text-[#1D6FB8] hover:underline">
                  {e.name} {label}
                </a>
              </li>
            ))}
          </ul>
        </section>

        <p className="mt-6 text-[13px] text-[#5B6570] leading-relaxed">
          RailwayPrep is an independent practice portal and is not affiliated with Indian Railways or the
          Railway Recruitment Boards. Vacancy, dates, admit card and result are final only as published on
          your zone RRB website. Always check the official notification before applying.
        </p>
      </div>
    </div>
  );
}
