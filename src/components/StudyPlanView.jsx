import React, { useEffect, useState } from 'react';
import { ArrowRight, CalendarDays, CheckCircle2, ChevronRight, Printer } from 'lucide-react';
import { getStudyPlanBySlug, studyPlanFaqs } from '../data/studyPlansData';
import {
  buildBreadcrumbListSchema,
  buildFaqPageSchema,
  injectPageJsonLd,
} from '../utils/seoConfig';
import { SEO_PAGE, SEO_CARD, SEO_HERO } from './SeoTemplateShell';
import LandingFunnelTiles from './LandingFunnelTiles';

// 30-day suggested study plan (/study-plan/rrb-ntpc, /hi/study-plan/rrb-alp…).
// Checklist progress is saved in localStorage per plan.
export default function StudyPlanView({ slug = '', lang = 'en', onNavigateTab = null }) {
  const plan = getStudyPlanBySlug(slug);
  const hi = lang === 'hi';
  const storageKey = plan ? `railwayprep_study_plan_${plan.slug}` : '';
  const [done, setDone] = useState(() => {
    try {
      const parsed = JSON.parse(localStorage.getItem(storageKey) || '[]');
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    if (!plan) return undefined;
    return injectPageJsonLd([
      buildBreadcrumbListSchema([
        { name: hi ? 'होम' : 'Home', path: hi ? '/hi' : '/' },
        { name: plan.nameEn, path: hi ? `/hi/${plan.examRoute}` : plan.examHref },
        {
          name: hi ? '30-दिन अध्ययन योजना' : '30-Day Study Plan',
          path: hi ? plan.hiPath : plan.path,
        },
      ]),
      buildFaqPageSchema(studyPlanFaqs(plan, lang)),
    ]);
  }, [plan, lang, hi]);

  if (!plan) return null;
  const faqs = studyPlanFaqs(plan, lang);
  const doneCount = done.length;

  const toggleDay = (day) => {
    setDone((prev) => {
      const next = prev.includes(day) ? prev.filter((d) => d !== day) : [...prev, day];
      try {
        localStorage.setItem(storageKey, JSON.stringify(next));
      } catch {}
      return next;
    });
  };

  const nav = (route) => (e) => {
    if (!onNavigateTab || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    if (route === 'mock-tests') return;
    e.preventDefault();
    onNavigateTab(route);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const weeks = [1, 2, 3, 4, 5]
    .map((w) => ({ week: w, days: plan.days.filter((d) => d.week === w) }))
    .filter((w) => w.days.length > 0);

  return (
    <div className={SEO_PAGE}>
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-7 space-y-7">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <nav className="flex flex-wrap items-center gap-x-1 gap-y-1 text-[13px] text-[#64748B] dark:text-[#94A3B8]" aria-label="Breadcrumb">
            <a href={hi ? '/hi' : '/'} onClick={nav(hi ? 'hi' : 'home')} className="hover:text-[#EA580C] hover:underline">
              {hi ? 'होम' : 'Home'}
            </a>
            <ChevronRight className="w-3.5 h-3.5" aria-hidden="true" />
            <a
              href={hi ? `/hi/${plan.examRoute}` : plan.examHref}
              onClick={nav(hi ? `hi/${plan.examRoute}` : plan.examRoute)}
              className="hover:text-[#EA580C] hover:underline"
            >
              {plan.nameEn}
            </a>
            <ChevronRight className="w-3.5 h-3.5" aria-hidden="true" />
            <span className="text-[#111827] dark:text-[#F8FAFC] font-semibold">
              {hi ? '30-दिन अध्ययन योजना' : '30-Day Study Plan'}
            </span>
          </nav>

          <a
            href={hi ? plan.path : plan.hiPath}
            onClick={nav(hi ? plan.routeKey : plan.hiRouteKey)}
            className="text-[13.5px] font-bold text-[#C24E0A] dark:text-[#FB923C] hover:underline"
          >
            {hi ? 'English version' : 'हिंदी संस्करण'}
          </a>
        </div>

        {/* Option 4 Charcoal Hero + Progress Meter */}
        <header className={SEO_HERO}>
          <div className="flex flex-wrap items-center gap-2 mb-3">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#EA580C] text-white rp-keep-white text-[11px] font-black uppercase tracking-wider">
              <CalendarDays className="w-3.5 h-3.5" aria-hidden="true" />
              {hi ? '30-दिन रोडमैप' : '30-Day Mastery Roadmap'}
            </span>
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/20 border border-emerald-400/35 text-[#86EFAC] text-[12px] font-bold tabular-nums">
              <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
              {hi ? `${doneCount}/30 दिन पूरे` : `${doneCount}/30 days done`}
            </span>
          </div>

          <h1 className="font-display text-[26px] sm:text-[34px] font-black text-white leading-tight max-w-3xl">
            {hi
              ? `${plan.nameHi} 30-दिन अध्ययन योजना`
              : `${plan.nameEn} 30-Day Study Plan`}
          </h1>
          <p className="text-[14.5px] sm:text-[15.5px] leading-relaxed text-slate-300 mt-2.5 max-w-3xl">
            {hi
              ? 'यह सुझाई गई दोहराव योजना सिलेबस और पिछले वर्षों के प्रश्नों के अध्याय-भार पर आधारित है — सबसे ज़्यादा पूछे जाने वाले अध्याय पहले। यह आधिकारिक कार्यक्रम नहीं है; परीक्षा तारीख़ के लिए RRB नोटिफिकेशन देखें।'
              : 'A suggested day-by-day revision plan built from the syllabus and previous-year chapter weightage — highest-volume chapters first. This is not an official schedule; check the RRB notification for exam dates.'}
          </p>
          <p className="text-[13.5px] text-[#FDBA74] font-semibold mt-2">{hi ? plan.patternHi : plan.patternEn}</p>

          <div className="mt-4 h-2.5 rounded-full bg-white/15 overflow-hidden max-w-md" aria-hidden="true">
            <div
              className="h-full bg-[#22C55E] transition-all"
              style={{ width: `${Math.max(2, Math.round((doneCount / 30) * 100))}%` }}
            />
          </div>

          <div className="flex flex-wrap items-center gap-2.5 mt-5">
            <a
              href="/daily-quiz"
              onClick={nav('daily-quiz')}
              className="min-h-[44px] px-5 py-2.5 rounded-xl bg-[#EA580C] hover:bg-[#C24E0A] text-white rp-keep-white font-extrabold text-[14px] inline-flex items-center justify-center gap-1.5"
            >
              {hi ? 'आज का डेली क्विज़' : "Today's daily quiz"} <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </a>
            <button
              type="button"
              onClick={() => window.print()}
              className="min-h-[44px] px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 border border-white/20 text-white rp-keep-white font-bold text-[14px] inline-flex items-center justify-center gap-1.5 cursor-pointer transition-colors"
            >
              <Printer className="w-4 h-4 text-[#FDBA74]" aria-hidden="true" />
              {hi ? 'चेकलिस्ट प्रिंट करें' : 'Print checklist'}
            </button>
          </div>
        </header>

        <LandingFunnelTiles
          source="study_plan"
          lang={hi ? 'hi' : 'en'}
          onNavigate={(route) => {
            if (onNavigateTab) {
              onNavigateTab(route);
              window.scrollTo({ top: 0, behavior: 'smooth' });
            } else {
              window.location.assign(`/${route}`);
            }
          }}
        />

        {/* Week Jump Pills */}
        <nav aria-label="Study weeks" className="flex items-center gap-2 overflow-x-auto pb-1 no-scrollbar">
          {weeks.map(({ week, days }) => {
            const wDone = days.filter((d) => done.includes(d.day)).length;
            return (
              <a
                key={week}
                href={`#plan-week-${week}`}
                className="px-3.5 py-1.5 rounded-full bg-white dark:bg-[#141822] border border-[#DFE3E8] dark:border-[#252B3B] text-xs font-bold text-[#111827] dark:text-[#F8FAFC] hover:border-[#EA580C] shrink-0 transition-colors"
              >
                {hi ? `सप्ताह ${week}` : `Week ${week}`} ({wDone}/{days.length})
              </a>
            );
          })}
        </nav>

        {weeks.map(({ week, days }) => (
          <section key={week} id={`plan-week-${week}`} className="scroll-mt-24" aria-label={hi ? `सप्ताह ${week}` : `Week ${week}`}>
            <h2 className="text-[19px] font-extrabold text-[#111827] dark:text-[#F8FAFC] flex flex-wrap items-center gap-x-2 gap-y-1">
              <CalendarDays className="w-5 h-5 text-[#EA580C]" aria-hidden="true" />
              {hi ? `सप्ताह ${week}` : `Week ${week}`}
              <span className="text-[13px] font-semibold text-[#64748B] dark:text-[#94A3B8]">
                ({hi ? 'दिन' : 'Days'} {days[0].day}–{days[days.length - 1].day})
              </span>
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">
              {days.map((d) => {
                const isDone = done.includes(d.day);
                return (
                  <article
                    key={d.day}
                    className={`${SEO_CARD} min-w-0 p-4 sm:p-5 transition-colors ${isDone ? '!border-emerald-300 dark:!border-emerald-700/60 bg-emerald-50/40 dark:bg-emerald-950/20' : ''}`}
                  >
                    <label className="flex items-start gap-2.5 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={isDone}
                        onChange={() => toggleDay(d.day)}
                        className="mt-1 w-4 h-4 accent-[#16A34A] cursor-pointer"
                        aria-label={hi ? `दिन ${d.day} पूरा` : `Mark day ${d.day} done`}
                      />
                      <span className="min-w-0">
                        <span className="block text-[11.5px] font-extrabold uppercase tracking-wide text-[#C24E0A] dark:text-[#FB923C]">
                          {hi ? `दिन ${d.day}` : `Day ${d.day}`}
                        </span>
                        <span className={`block font-bold text-[15px] leading-snug ${isDone ? 'text-[#64748B] dark:text-[#94A3B8] line-through' : 'text-[#111827] dark:text-[#F8FAFC]'}`}>
                          {hi ? d.focusHi : d.focusEn}
                        </span>
                      </span>
                    </label>
                    <ul className="mt-2.5 ml-6 list-disc text-[13.5px] leading-relaxed text-[#475569] dark:text-[#CBD5E1] space-y-1 break-words">
                      {(hi ? d.tasksHi : d.tasksEn).map((t) => (
                        <li key={t}>{t}</li>
                      ))}
                    </ul>
                    <div className="mt-3 ml-6 flex flex-wrap gap-x-4 gap-y-1.5 text-[13px]">
                      {d.links.map((l) => (
                        <a
                          key={l.href}
                          href={l.href}
                          onClick={nav(l.route)}
                          className="font-bold text-[#C24E0A] dark:text-[#FB923C] hover:underline"
                        >
                          {hi ? l.labelHi || l.label : l.label} →
                        </a>
                      ))}
                    </div>
                  </article>
                );
              })}
            </div>
          </section>
        ))}

        <section className={`p-5 sm:p-6 ${SEO_CARD}`}>
          <h2 className="text-[19px] font-extrabold text-[#111827] dark:text-[#F8FAFC]">
            {hi ? 'अक्सर पूछे जाने वाले प्रश्न' : 'Frequently asked questions'}
          </h2>
          <div className="mt-3 divide-y divide-[#E5E7EB] dark:divide-[#252B3B]">
            {faqs.map((f) => (
              <details key={f.q} className="py-3.5">
                <summary className="font-bold text-[15px] text-[#111827] dark:text-[#F8FAFC] cursor-pointer marker:text-[#EA580C]">{f.q}</summary>
                <p className="text-[14.5px] sm:text-[15px] text-[#475569] dark:text-[#CBD5E1] mt-2 leading-relaxed">{f.a}</p>
              </details>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
