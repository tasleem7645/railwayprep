import React from 'react';
import {
  BookOpen,
  Briefcase,
  CalendarDays,
  ChevronRight,
  ExternalLink,
  Eye,
  FileText,
  GraduationCap,
  IndianRupee,
  Layers,
  Play,
  Route,
  Scale,
  Users,
} from 'lucide-react';
import { Chip, LinkTile, MiniBar, SectionHeading, StatCard, StatGrid } from './VisualBits';
import {
  MEDICAL_VISION_NOTES,
  NTPC_POSTS,
  NTPC_POST_LAST_UPDATED,
  getNtpcPost,
  ntpcPostTitle,
} from '../data/ntpcPostData';
import { EXAM_INFO_KINDS, OFFICIAL_RRB_HOME, examInfoRouteKey, EXAM_INFO_EXAMS } from '../data/examInfoData';
import { SEO_PAGE, SEO_CARD, SEO_MUTED, SEO_HERO, SEO_TABLE_WRAP } from './SeoTemplateShell';
import InlineMiniPyqQuiz from './InlineMiniPyqQuiz';

// RRB NTPC post-wise pages. Facts come from src/data/ntpcPostData.js.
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
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-9">
        <nav aria-label="Breadcrumb" className="flex items-center gap-1 text-[13px] text-[#64748B] dark:text-[#94A3B8] mb-4 flex-wrap">
          <a href="/" onClick={nav('home')} className="hover:text-[#EA580C] hover:underline">Home</a>
          <ChevronRight className="w-3.5 h-3.5" aria-hidden="true" />
          <a href="/rrb-ntpc" onClick={nav('rrb-ntpc')} className="hover:text-[#EA580C] hover:underline">RRB NTPC</a>
          <ChevronRight className="w-3.5 h-3.5" aria-hidden="true" />
          <span className="text-[#111827] dark:text-[#F8FAFC] font-semibold">{post.name}</span>
        </nav>

        {/* Option 2 Charcoal Post Specification Masthead */}
        <header className={SEO_HERO}>
          <div className="flex flex-wrap items-center gap-2 mb-3">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#EA580C] text-white rp-keep-white text-[11px] font-black uppercase tracking-wider">
              <Briefcase className="w-3.5 h-3.5" aria-hidden="true" />
              {post.department}
            </span>
            <span className="px-3 py-1 rounded-full bg-white/10 border border-white/15 text-slate-200 text-[11px] font-bold">
              {post.cen}
            </span>
            <span className="px-3 py-1 rounded-full bg-sky-500/15 border border-sky-400/30 text-[#7DD3FC] text-[11px] font-bold">
              Pay Level {post.level}
            </span>
            <span className="px-3 py-1 rounded-full bg-emerald-500/15 border border-emerald-400/30 text-[#86EFAC] text-[11px] font-bold">
              Updated: {NTPC_POST_LAST_UPDATED}
            </span>
          </div>

          <h1 className="font-display text-[26px] sm:text-[35px] font-black tracking-tight text-white leading-tight max-w-4xl">
            {ntpcPostTitle(post)}
          </h1>
          <p className="mt-3 text-[14.5px] sm:text-[15.5px] text-slate-300 leading-relaxed max-w-3xl">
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
              className="inline-flex items-center gap-2 min-h-[44px] bg-[#EA580C] hover:bg-[#C24E0A] transition-colors text-white rp-keep-white font-extrabold text-[14px] px-5 py-2.5 rounded-xl"
            >
              <Play className="w-4 h-4 fill-white" aria-hidden="true" /> Try free NTPC mock test
            </a>
            <a
              href={OFFICIAL_RRB_HOME}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 min-h-[44px] bg-white/10 hover:bg-white/20 text-white rp-keep-white border border-white/20 transition-colors font-bold text-[14px] px-4 py-2.5 rounded-xl"
            >
              Official RRB website <ExternalLink className="w-4 h-4 text-[#FDBA74]" aria-hidden="true" />
            </a>
          </div>
        </header>

        <div className="mt-6">
          <StatGrid>
            <StatCard icon={Users} tone="orange" label="Vacancies" value={post.vacancies.toLocaleString('en-IN')} sub={cycleVacancies > post.vacancies ? `${Math.round((post.vacancies / cycleVacancies) * 100)}% of ${post.cen} posts tracked here · #${vacancyRank} by vacancy count` : undefined} barValue={post.vacancies} barMax={cycleVacancies} />
            <StatCard icon={IndianRupee} tone="green" label="Initial pay / month" value={`₹${post.initialPay.toLocaleString('en-IN')}`} sub={`Pay scale ₹${post.payScale}`} />
            <StatCard icon={Layers} tone="navy" label="Pay level" value={`Level ${post.level}`} sub={post.department} />
            <StatCard icon={Eye} tone="blue" label="Medical standard" value={post.medical} sub="Vision rule below — check before preferring" />
          </StatGrid>
        </div>

        {/* Option 2 65/35 Desktop Split: Main Specs & Quiz + Sticky Right NTPC Posts Directory */}
        <div className="mt-6 grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-8 space-y-6">
            <InlineMiniPyqQuiz
              examKey="ntpc"
              examLabel="RRB NTPC"
              contextTag={`post_${post.slug}`}
              user={user}
              onStartMock={onStartMock || (() => onNavigateTab?.('mock-tests', '?exam=ntpc-grad'))}
              onOpenAuth={onOpenAuth}
            />

            {selectionSteps.length > 0 && (
              <div className="flex flex-wrap items-center gap-1.5" aria-label="Selection stages">
                <span className="inline-flex items-center gap-1.5 text-[13px] font-bold text-[#111827] dark:text-[#F8FAFC] mr-1">
                  <Route className="w-4 h-4 text-[#EA580C]" aria-hidden="true" /> Selection:
                </span>
                {selectionSteps.map((step, i) => (
                  <span key={step} className="inline-flex items-center gap-1.5">
                    <Chip tone={i === 0 ? 'orange' : 'navy'}>{step}</Chip>
                    {i < selectionSteps.length - 1 && <span className="text-[#64748B]" aria-hidden="true">→</span>}
                  </span>
                ))}
              </div>
            )}

            <section>
              <SectionHeading icon={Scale} eyebrow="At a glance" title={`${post.name} — vacancy, salary and eligibility summary`} />
              <div className={`mt-3 ${SEO_TABLE_WRAP}`}>
                <table className="w-full min-w-[340px] text-[14.5px]">
                  <tbody>
                    {rows.map(([label, value]) => (
                      <tr key={label} className="border-b border-[#E5E7EB] dark:border-[#252B3B] last:border-0 hover:bg-[#F8FAFC] dark:hover:bg-[#1A202C]">
                        <th scope="row" className="px-4 py-3 text-left font-semibold text-[#111827] dark:text-[#F8FAFC] align-top w-44">
                          {label}
                        </th>
                        <td className="px-4 py-3 text-[#475569] dark:text-[#CBD5E1]">{value}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <div className="mt-3 border border-orange-200 dark:border-orange-800/60 border-l-4 border-l-[#EA580C] bg-orange-50/80 dark:bg-orange-950/30 rounded-2xl px-4 py-3.5 text-[14.5px] text-[#7C2D12] dark:text-[#FDBA74] leading-relaxed">
                <strong className="font-bold">Medical standard {post.medical}:</strong> {MEDICAL_VISION_NOTES[post.medical]} Check your vision against this standard before
                giving this post a high preference, because failing the medical standard at the final
                stage means losing the post even after clearing the CBT.
              </div>
            </section>

            <section className={`${SEO_CARD} p-5 sm:p-6`}>
              <SectionHeading icon={Briefcase} eyebrow="Job profile" title={`What does a ${post.name} actually do?`} />
              {post.jobProfile.map((para) => (
                <p key={para.slice(0, 40)} className="mt-3 text-[15px] text-[#475569] dark:text-[#CBD5E1] leading-relaxed">
                  {para}
                </p>
              ))}
            </section>

            <section className={`${SEO_CARD} p-5 sm:p-6`}>
              <SectionHeading icon={Scale} eyebrow="Preference guidance" title="Who should prefer this post?" />
              <p className="mt-3 text-[15px] text-[#475569] dark:text-[#CBD5E1] leading-relaxed">{post.prefer}</p>
              <p className="mt-3 text-[15px] text-[#475569] dark:text-[#CBD5E1] leading-relaxed">
                Preference order should reflect the job you actually want, your medical standard and
                the vacancy count together — not salary alone. A higher-pay post with very few
                vacancies can close at a much higher cutoff than a slightly lower-pay post with
                thousands of vacancies.
              </p>
            </section>

            {sameCyclePosts.length > 1 && (
              <section>
                <SectionHeading
                  icon={Users}
                  eyebrow={post.cen}
                  title="Vacancies compared with other posts in this cycle"
                  sub="Tracked vacancy counts for the posts in this recruitment. More vacancies generally means a wider shortlist, but cutoff also depends on how many candidates prefer the post."
                />
                <div className={`mt-3 ${SEO_CARD} divide-y divide-[#E5E7EB] dark:divide-[#252B3B] overflow-hidden`}>
                  {[...sameCyclePosts].sort((a, b) => b.vacancies - a.vacancies).map((p) => (
                    <a
                      key={p.slug}
                      href={`/${p.slug}`}
                      onClick={nav(p.slug)}
                      aria-current={p.slug === post.slug ? 'page' : undefined}
                      className={`block px-4 py-3.5 hover:bg-[#F8FAFC] dark:hover:bg-[#1A202C] ${p.slug === post.slug ? 'bg-orange-50/70 dark:bg-orange-950/30' : ''}`}
                    >
                      <span className="flex items-baseline justify-between gap-3 text-[15px]">
                        <span className={`font-semibold ${p.slug === post.slug ? 'text-[#C24E0A] dark:text-[#FB923C]' : 'text-[#111827] dark:text-[#F8FAFC]'}`}>
                          {p.name}{p.slug === post.slug ? ' (this post)' : ''}
                        </span>
                        <strong className="tabular-nums text-[#111827] dark:text-[#F8FAFC] shrink-0">{p.vacancies.toLocaleString('en-IN')}</strong>
                      </span>
                      <MiniBar value={p.vacancies} max={Math.max(...sameCyclePosts.map((x) => x.vacancies))} tone={p.slug === post.slug ? 'orange' : 'blue'} className="mt-2" />
                    </a>
                  ))}
                </div>
              </section>
            )}

            <section>
              <SectionHeading icon={FileText} eyebrow="Common questions" title={`${post.name} FAQs`} />
              <div className={`mt-3 ${SEO_CARD} divide-y divide-[#E5E7EB] dark:divide-[#252B3B] overflow-hidden`}>
                {post.faqs.map((faq) => (
                  <details key={faq.q} className="px-4 sm:px-5 py-3.5">
                    <summary className="font-semibold text-[#111827] dark:text-[#F8FAFC] text-[15px] cursor-pointer marker:text-[#EA580C]">{faq.q}</summary>
                    <p className="mt-2 text-[14.5px] sm:text-[15px] text-[#475569] dark:text-[#CBD5E1] leading-relaxed">{faq.a}</p>
                  </details>
                ))}
              </div>
            </section>

            <section className={`${SEO_CARD} p-5 sm:p-6`}>
              <h2 className="text-[18px] font-bold text-[#111827] dark:text-[#F8FAFC]">Start your preparation here</h2>
              <div className="mt-3 grid grid-cols-1 sm:grid-cols-2 gap-3">
                <LinkTile href="/mock-tests?exam=ntpc-grad" onClick={nav('mock-tests')} icon={Play} tone="orange" title="NTPC mock tests — Shift-1 free · save rank with Google" />
                <LinkTile href="/pyq-explorer" onClick={nav('pyq-explorer')} icon={FileText} tone="blue" title="Topic-wise previous-year questions (PYQs)" />
                <LinkTile href="/notes" onClick={nav('notes')} icon={BookOpen} tone="green" title="Maths, Reasoning and General Awareness notes" />
                <LinkTile href="/rrb-ntpc" onClick={nav('rrb-ntpc')} icon={GraduationCap} tone="navy" title="RRB NTPC pattern, syllabus & mock tests" />
              </div>

              <h3 className="mt-5 text-[15px] font-bold text-[#111827] dark:text-[#F8FAFC]">RRB NTPC updates</h3>
              <ul className="mt-2.5 flex flex-wrap gap-2 text-[14px]">
                {EXAM_INFO_KINDS.map((k) => (
                  <li key={k.kind}>
                    <a href={`/${examInfoRouteKey(NTPC_EXAM, k.kind)}`} onClick={nav(examInfoRouteKey(NTPC_EXAM, k.kind))} className={`${SEO_MUTED} inline-block px-3.5 py-1.5 font-semibold text-[#111827] dark:text-[#F8FAFC] hover:border-[#EA580C]`}>
                      RRB NTPC {k.label}
                    </a>
                  </li>
                ))}
              </ul>

              <h3 className="mt-5 text-[15px] font-bold text-[#111827] dark:text-[#F8FAFC]">Other NTPC post-wise pages</h3>
              <ul className="mt-2.5 flex flex-wrap gap-2 text-[14px]">
                {NTPC_POSTS.filter((p) => p.slug !== post.slug).map((p) => (
                  <li key={p.slug}>
                    <a href={`/${p.slug}`} onClick={nav(p.slug)} className={`${SEO_MUTED} inline-block px-3.5 py-1.5 font-semibold text-[#111827] dark:text-[#F8FAFC] hover:border-[#EA580C]`}>
                      {p.name}
                    </a>
                  </li>
                ))}
              </ul>
            </section>
          </div>

          {/* Sticky Right Option 2 Quick Directory (All 9 NTPC Posts) */}
          <aside className="lg:col-span-4 lg:sticky lg:top-20 space-y-4">
            <div className={`${SEO_CARD} p-4 sm:p-5`}>
              <p className="text-[11px] font-extrabold uppercase tracking-wider text-[#EA580C] dark:text-[#FB923C]">
                All {NTPC_POSTS.length} NTPC Posts Directory
              </p>
              <p className="text-xs text-[#64748B] dark:text-[#94A3B8] mt-0.5">
                Compare pay level &amp; vacancies across posts
              </p>
              <div className="mt-3 space-y-1.5">
                {NTPC_POSTS.map((p) => {
                  const isCurr = p.slug === post.slug;
                  return (
                    <a
                      key={p.slug}
                      href={`/${p.slug}`}
                      onClick={nav(p.slug)}
                      className={`flex items-center justify-between gap-2 px-3 py-2.5 rounded-xl border text-xs font-bold transition-colors ${
                        isCurr
                          ? 'bg-orange-50/80 dark:bg-orange-950/40 border-[#EA580C] text-[#C24E0A] dark:text-[#FB923C]'
                          : 'bg-[#F8FAFC] dark:bg-[#1A202C] border-transparent hover:border-[#DFE3E8] dark:hover:border-[#2A3244] text-[#111827] dark:text-[#F8FAFC]'
                      }`}
                    >
                      <span className="truncate">{p.name}</span>
                      <span className="px-2 py-0.5 rounded-full bg-white dark:bg-[#141822] border border-[#DFE3E8] dark:border-[#252B3B] text-[10.5px] font-extrabold shrink-0">
                        Lv {p.level}
                      </span>
                    </a>
                  );
                })}
              </div>
            </div>
          </aside>
        </div>

        <p className="mt-6 text-[13px] text-[#64748B] dark:text-[#94A3B8] leading-relaxed">
          RailwayPrep is an independent practice portal and is not affiliated with Indian Railways or the
          Railway Recruitment Boards. Vacancies, pay, eligibility and dates are final only as published in
          the official {post.cen} notification on your zone RRB website. Always check the official
          notification before applying or filling post preferences.
        </p>
      </div>
    </div>
  );
}
