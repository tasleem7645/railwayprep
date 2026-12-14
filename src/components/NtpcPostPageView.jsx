import React from 'react';
import { BookOpen, Briefcase, CalendarDays, ChevronRight, ExternalLink, Eye, FileText, GraduationCap, IndianRupee, Layers, Play, Route, Scale, Users } from 'lucide-react';
import { Chip, LinkTile, MiniBar, SectionHeading, StatCard, StatGrid } from './VisualBits';
import {
  MEDICAL_VISION_NOTES,
  NTPC_POSTS,
  NTPC_POST_LAST_UPDATED,
  getNtpcPost,
  ntpcPostTitle,
} from '../data/ntpcPostData';
import { EXAM_INFO_KINDS, OFFICIAL_RRB_HOME, examInfoRouteKey, EXAM_INFO_EXAMS } from '../data/examInfoData';
import { SEO_PAGE, SEO_CARD, SEO_TABLE_WRAP } from './SeoTemplateShell';
import InlineMiniPyqQuiz from './InlineMiniPyqQuiz';

// RRB NTPC post-wise pages. Facts come from src/data/ntpcPostData.js
// (December 2026 cycle, verified figures). Job-profile text is original.

const NTPC_EXAM = EXAM_INFO_EXAMS.find((e) => e.key === 'ntpc');

export default function NtpcPostPageView({ routeKey, onNavigateTab, user = null, onOpenAuth = null, onStartMock = null }) {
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

  const sameCyclePosts = NTPC_POSTS.filter((p) => p.cen === post.cen);
  const cycleVacancies = sameCyclePosts.reduce((sum, p) => sum + p.vacancies, 0);
  const vacancyRank = [...sameCyclePosts].sort((a, b) => b.vacancies - a.vacancies).findIndex((p) => p.slug === post.slug) + 1;
  const selectionSteps = (post.selectionShort || '').split(' → ').filter(Boolean);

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
        <div className="mt-3 flex flex-wrap items-center gap-2">
          <Chip tone="orange" icon={Briefcase}>{post.department}</Chip>
          <Chip tone="navy">{post.cen}</Chip>
          <Chip tone="blue" icon={Layers}>Pay Level {post.level}</Chip>
          <Chip tone="green" icon={CalendarDays}>Last updated: {NTPC_POST_LAST_UPDATED}</Chip>
        </div>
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
            <Play className="w-4 h-4" aria-hidden="true" /> Try free NTPC mock test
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

        <div className="mt-6">
          <StatGrid>
            <StatCard icon={Users} tone="orange" label="Vacancies" value={post.vacancies.toLocaleString('en-IN')} sub={cycleVacancies > post.vacancies ? `${Math.round((post.vacancies / cycleVacancies) * 100)}% of ${post.cen} posts tracked here · #${vacancyRank} by vacancy count` : undefined} barValue={post.vacancies} barMax={cycleVacancies} />
            <StatCard icon={IndianRupee} tone="green" label="Initial pay / month" value={`₹${post.initialPay.toLocaleString('en-IN')}`} sub={`Pay scale ₹${post.payScale}`} />
            <StatCard icon={Layers} tone="navy" label="Pay level" value={`Level ${post.level}`} sub={post.department} />
            <StatCard icon={Eye} tone="blue" label="Medical standard" value={post.medical} sub="Vision rule below — check before preferring" />
          </StatGrid>
        </div>

        <InlineMiniPyqQuiz
          examKey="ntpc"
          examLabel="RRB NTPC"
          contextTag={`post_${post.slug}`}
          user={user}
          onStartMock={onStartMock || (() => onNavigateTab?.('mock-tests', '?exam=ntpc-grad'))}
          onOpenAuth={onOpenAuth}
        />

        {selectionSteps.length > 0 && (
          <div className="mt-4 flex flex-wrap items-center gap-1.5" aria-label="Selection stages">
            <span className="inline-flex items-center gap-1.5 text-[13px] font-bold text-[#102A43] mr-1">
              <Route className="w-4 h-4 text-[#B34A08]" aria-hidden="true" /> Selection:
            </span>
            {selectionSteps.map((step, i) => (
              <span key={step} className="inline-flex items-center gap-1.5">
                <Chip tone={i === 0 ? 'orange' : 'navy'}>{step}</Chip>
                {i < selectionSteps.length - 1 && <span className="text-[#5B6570]" aria-hidden="true">→</span>}
              </span>
            ))}
          </div>
        )}

        <section className="mt-9">
          <SectionHeading icon={Scale} eyebrow="At a glance" title={`${post.name} — vacancy, salary and eligibility summary`} />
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
          <div className="mt-3 border border-l-[6px] border-[#C7DCEC] border-l-[#1D6FB8] bg-[#EAF2F8] rounded-2xl px-4 py-3 text-[15px] text-[#24425E] leading-relaxed">
            <strong className="text-[#102A43]">Medical standard {post.medical}:</strong> {MEDICAL_VISION_NOTES[post.medical]} Check your vision against this standard before
            giving this post a high preference, because failing the medical standard at the final
            stage means losing the post even after clearing the CBT.
          </div>
        </section>

        <section className={`mt-9 ${SEO_CARD} p-4 sm:p-6`}>
          <SectionHeading icon={Briefcase} eyebrow="Job profile" title={`What does a ${post.name} actually do?`} />
          {post.jobProfile.map((para) => (
            <p key={para.slice(0, 40)} className="mt-3 text-[15px] text-[#3D4A57] leading-relaxed max-w-3xl">
              {para}
            </p>
          ))}
        </section>

        <section className={`mt-9 ${SEO_CARD} p-4 sm:p-6`}>
          <SectionHeading icon={Scale} eyebrow="Preference guidance" title="Who should prefer this post?" />
          <p className="mt-3 text-[15px] text-[#3D4A57] leading-relaxed max-w-3xl">{post.prefer}</p>
          <p className="mt-3 text-[15px] text-[#3D4A57] leading-relaxed max-w-3xl">
            Preference order should reflect the job you actually want, your medical standard and
            the vacancy count together — not salary alone. A higher-pay post with very few
            vacancies can close at a much higher cutoff than a slightly lower-pay post with
            thousands of vacancies.
          </p>
        </section>

        {sameCyclePosts.length > 1 && (
          <section className="mt-9">
            <SectionHeading
              icon={Users}
              eyebrow={post.cen}
              title="Vacancies compared with other posts in this cycle"
              sub="Tracked vacancy counts for the posts in this recruitment. More vacancies generally means a wider shortlist, but cutoff also depends on how many candidates prefer the post."
            />
            <div className={`mt-3 ${SEO_CARD} divide-y divide-[#EEF1F4] overflow-hidden`}>
              {[...sameCyclePosts].sort((a, b) => b.vacancies - a.vacancies).map((p) => (
                <a
                  key={p.slug}
                  href={`/${p.slug}`}
                  onClick={nav(p.slug)}
                  aria-current={p.slug === post.slug ? 'page' : undefined}
                  className={`block px-4 py-3 hover:bg-[#F7F9FB] ${p.slug === post.slug ? 'bg-[#FFF3EC]' : ''}`}
                >
                  <span className="flex items-baseline justify-between gap-3 text-[15px]">
                    <span className={`font-semibold ${p.slug === post.slug ? 'text-[#B34A08]' : 'text-[#102A43]'}`}>
                      {p.name}{p.slug === post.slug ? ' (this post)' : ''}
                    </span>
                    <strong className="tabular-nums text-[#102A43] shrink-0">{p.vacancies.toLocaleString('en-IN')}</strong>
                  </span>
                  <MiniBar value={p.vacancies} max={Math.max(...sameCyclePosts.map((x) => x.vacancies))} tone={p.slug === post.slug ? 'orange' : 'blue'} className="mt-2" />
                </a>
              ))}
            </div>
          </section>
        )}

        <section className="mt-9">
          <SectionHeading icon={FileText} eyebrow="Common questions" title={`${post.name} FAQs`} />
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
          <div className="mt-3 grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            <LinkTile href="/mock-tests?exam=ntpc-grad" onClick={nav('mock-tests')} icon={Play} tone="orange" title="NTPC mock tests — Shift-1 free · save rank with Google" />
            <LinkTile href="/pyq-explorer" onClick={nav('pyq-explorer')} icon={FileText} tone="blue" title="Topic-wise previous-year questions (PYQs)" />
            <LinkTile href="/notes" onClick={nav('notes')} icon={BookOpen} tone="green" title="Maths, Reasoning and General Awareness notes" />
            <LinkTile href="/rrb-ntpc" onClick={nav('rrb-ntpc')} icon={GraduationCap} tone="navy" title="RRB NTPC pattern, syllabus & mock tests" />
          </div>

          <h3 className="mt-5 text-[15px] font-bold text-[#102A43]">RRB NTPC updates</h3>
          <ul className="mt-2 flex flex-wrap gap-x-4 gap-y-2 text-[15px]">
            {EXAM_INFO_KINDS.map((k) => (
              <li key={k.kind}>
                <a href={`/${examInfoRouteKey(NTPC_EXAM, k.kind)}`} onClick={nav(examInfoRouteKey(NTPC_EXAM, k.kind))} className="inline-block px-3 py-1.5 rounded-full bg-[#F5F8FC] border border-[#DFE3E8] font-semibold text-[#102A43] hover:border-[#102A43]">
                  RRB NTPC {k.label}
                </a>
              </li>
            ))}
          </ul>

          <h3 className="mt-5 text-[15px] font-bold text-[#102A43]">Other NTPC post-wise pages</h3>
          <ul className="mt-2 flex flex-wrap gap-x-4 gap-y-2 text-[15px]">
            {NTPC_POSTS.filter((p) => p.slug !== post.slug).map((p) => (
              <li key={p.slug}>
                <a href={`/${p.slug}`} onClick={nav(p.slug)} className="inline-block px-3 py-1.5 rounded-full bg-[#F5F8FC] border border-[#DFE3E8] font-semibold text-[#102A43] hover:border-[#102A43]">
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
