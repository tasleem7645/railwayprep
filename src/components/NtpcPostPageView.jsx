import React from 'react';
import { ArrowRight, ChevronRight, ExternalLink, Play } from 'lucide-react';
import {
  MEDICAL_VISION_NOTES,
  NTPC_POSTS,
  NTPC_POST_LAST_UPDATED,
  getNtpcPost,
  ntpcPostTitle,
} from '../data/ntpcPostData';
import { EXAM_INFO_KINDS, OFFICIAL_RRB_HOME, examInfoRouteKey, EXAM_INFO_EXAMS } from '../data/examInfoData';
import { SEO_PAGE, SEO_CARD, SEO_TABLE_WRAP } from './SeoTemplateShell';

// RRB NTPC post-wise pages. Facts come from src/data/ntpcPostData.js
// (December 2026 cycle, verified figures). Job-profile text is original.

const NTPC_EXAM = EXAM_INFO_EXAMS.find((e) => e.key === 'ntpc');

export default function NtpcPostPageView({ routeKey, onNavigateTab }) {
  const post = getNtpcPost(routeKey);
  if (!post) return null;

  const nav = (tab, opts) => (e) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
    if (!onNavigateTab) return;
    e.preventDefault();
    onNavigateTab(tab, opts);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const rows = [
    ['Recruitment', `${post.cycleLabel} — ${post.cen}`],
    ['Vacancies', post.vacancies.toLocaleString('en-IN')],
    ['Department', post.department],
    ['Pay level', `Level ${post.level}`],
    ['Initial pay', `₹${post.initialPay.toLocaleString('en-IN')} per month`],
    ['Pay scale', `₹${post.payScale}`],
    ['Qualification', post.qualification],
    ...(post.age ? [['Age limit', post.age]] : []),
    ...(post.applications ? [['Application dates', post.applications]] : []),
    ['Medical standard', post.medical],
    ['Selection stages', post.selection],
  ];

  return (
    <div className={SEO_PAGE}>
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-9">
        <nav aria-label="Breadcrumb" className="flex items-center gap-1 text-[13px] text-[#5B6570] mb-3 flex-wrap">
          <a href="/" onClick={nav('home')} className="hover:text-[#102A43] hover:underline">Home</a>
          <ChevronRight className="w-3.5 h-3.5" aria-hidden="true" />
          <a href="/rrb-ntpc" onClick={nav('rrb-ntpc')} className="hover:text-[#102A43] hover:underline">RRB NTPC</a>
          <ChevronRight className="w-3.5 h-3.5" aria-hidden="true" />
          <span className="text-[#102A43] font-semibold">{post.name}</span>
        </nav>

        <h1 className="text-[26px] sm:text-[32px] font-extrabold tracking-tight text-[#102A43] leading-tight">
          {ntpcPostTitle(post)}
        </h1>
        <p className="mt-2 text-[13px] text-[#5B6570]">Last updated: {NTPC_POST_LAST_UPDATED}</p>
        <p className="mt-3 text-[15px] sm:text-base text-[#3D4A57] leading-relaxed max-w-3xl">
          {post.name} is a Level {post.level} post under {post.cen} ({post.cycleLabel}) with{' '}
          {post.vacancies.toLocaleString('en-IN')} vacancies and initial pay of ₹
          {post.initialPay.toLocaleString('en-IN')} per month. This page summarises the verified
          vacancy, salary, eligibility, medical standard and selection stages, with an original
          job-profile overview and preference guidance to help you fill your post preferences
          sensibly.
          {post.separateRecruitment
            ? ' Please note: Station Master in this cycle is a separate recruitment under CEN 08/2026, not part of the NTPC Graduate CEN 06/2026 post list.'
            : ''}
        </p>

        <div className="mt-5 flex flex-wrap gap-2.5">
          <a
            href="/mock-tests?exam=ntpc-grad"
            onClick={nav('mock-tests')}
            className="inline-flex items-center gap-1.5 bg-[#C24E0A] hover:bg-[#B34A08] transition-colors text-white font-semibold text-[15px] px-4 py-2.5 rounded-[10px]"
          >
            <Play className="w-4 h-4" aria-hidden="true" /> Start a free NTPC mock test without logging in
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

        <section className="mt-9">
          <h2 className="text-[20px] sm:text-[22px] font-bold text-[#102A43]">
            {post.name} — vacancy, salary and eligibility summary
          </h2>
          <div className={`mt-3 ${SEO_TABLE_WRAP}`}>
            <table className="w-full min-w-[340px] text-[15px]">
              <tbody>
                {rows.map(([label, value]) => (
                  <tr key={label} className="border-b border-[#EEF1F4] last:border-0 hover:bg-[#F7F9FB]">
                    <th scope="row" className="px-4 py-2.5 text-left font-semibold text-[#102A43] align-top w-44">
                      {label}
                    </th>
                    <td className="px-4 py-2.5">{value}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="mt-3 text-[15px] text-[#3D4A57] leading-relaxed">
            {MEDICAL_VISION_NOTES[post.medical]} Check your vision against this standard before
            giving this post a high preference, because failing the medical standard at the final
            stage means losing the post even after clearing the CBT.
          </p>
        </section>

        <section className={`mt-9 ${SEO_CARD} p-4 sm:p-6`}>
          <h2 className="text-[20px] font-bold text-[#102A43]">What does a {post.name} actually do?</h2>
          {post.jobProfile.map((para) => (
            <p key={para.slice(0, 40)} className="mt-3 text-[15px] text-[#3D4A57] leading-relaxed max-w-3xl">
              {para}
            </p>
          ))}
        </section>

        <section className={`mt-9 ${SEO_CARD} p-4 sm:p-6`}>
          <h2 className="text-[20px] font-bold text-[#102A43]">Who should prefer this post?</h2>
          <p className="mt-3 text-[15px] text-[#3D4A57] leading-relaxed max-w-3xl">{post.prefer}</p>
          <p className="mt-3 text-[15px] text-[#3D4A57] leading-relaxed max-w-3xl">
            Preference order should reflect the job you actually want, your medical standard and
            the vacancy count together — not salary alone. A higher-pay post with very few
            vacancies can close at a much higher cutoff than a slightly lower-pay post with
            thousands of vacancies.
          </p>
        </section>

        <section className="mt-9">
          <h2 className="text-[20px] font-bold text-[#102A43]">{post.name} FAQs</h2>
          <div className={`mt-3 ${SEO_CARD} divide-y divide-[#EEF1F4] overflow-hidden`}>
            {post.faqs.map((faq) => (
              <details key={faq.q} className="px-4 sm:px-5 py-3.5">
                <summary className="font-semibold text-[#102A43] text-[15px] cursor-pointer marker:text-[#B34A08]">{faq.q}</summary>
                <p className="mt-2 text-[15px] text-[#3D4A57] leading-relaxed">{faq.a}</p>
              </details>
            ))}
          </div>
        </section>

        <section className={`mt-9 ${SEO_CARD} p-4 sm:p-6`}>
          <h2 className="text-[18px] font-bold text-[#102A43]">Start your preparation here</h2>
          <ul className="mt-3 space-y-2.5 text-[15px]">
            <li>
              <a href="/mock-tests?exam=ntpc-grad" onClick={nav('mock-tests')} className="inline-flex items-center gap-1.5 font-semibold text-[#1D6FB8] hover:underline">
                NTPC mock tests — free mock test, no login required <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </a>
            </li>
            <li>
              <a href="/pyq-explorer" onClick={nav('pyq-explorer')} className="inline-flex items-center gap-1.5 font-semibold text-[#1D6FB8] hover:underline">
                Topic-wise previous-year questions (PYQs) <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </a>
            </li>
            <li>
              <a href="/notes" onClick={nav('notes')} className="inline-flex items-center gap-1.5 font-semibold text-[#1D6FB8] hover:underline">
                Maths, Reasoning and General Awareness notes <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </a>
            </li>
            <li>
              <a href="/rrb-ntpc" onClick={nav('rrb-ntpc')} className="inline-flex items-center gap-1.5 font-semibold text-[#1D6FB8] hover:underline">
                RRB NTPC pattern, syllabus &amp; mock tests <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </a>
            </li>
          </ul>

          <h3 className="mt-5 text-[15px] font-bold text-[#102A43]">RRB NTPC updates</h3>
          <ul className="mt-2 flex flex-wrap gap-x-4 gap-y-2 text-[15px]">
            {EXAM_INFO_KINDS.map((k) => (
              <li key={k.kind}>
                <a href={`/${examInfoRouteKey(NTPC_EXAM, k.kind)}`} onClick={nav(examInfoRouteKey(NTPC_EXAM, k.kind))} className="font-semibold text-[#1D6FB8] hover:underline">
                  RRB NTPC {k.label}
                </a>
              </li>
            ))}
          </ul>

          <h3 className="mt-5 text-[15px] font-bold text-[#102A43]">Other NTPC post-wise pages</h3>
          <ul className="mt-2 flex flex-wrap gap-x-4 gap-y-2 text-[15px]">
            {NTPC_POSTS.filter((p) => p.slug !== post.slug).map((p) => (
              <li key={p.slug}>
                <a href={`/${p.slug}`} onClick={nav(p.slug)} className="font-semibold text-[#1D6FB8] hover:underline">
                  {p.name}
                </a>
              </li>
            ))}
          </ul>
        </section>

        <p className="mt-6 text-[13px] text-[#5B6570] leading-relaxed">
          RailwayPrep is an independent practice portal and is not affiliated with Indian Railways or the
          Railway Recruitment Boards. Vacancies, pay, eligibility and dates are final only as published in
          the official {post.cen} notification on your zone RRB website. Always check the official
          notification before applying or filling post preferences.
        </p>
      </div>
    </div>
  );
}
