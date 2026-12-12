import React, { useEffect, useState } from 'react';
import { ArrowRight, CalendarDays, CheckCircle2, ChevronRight, Printer } from 'lucide-react';
import { getStudyPlanBySlug, studyPlanFaqs } from '../data/studyPlansData';
import {
  buildBreadcrumbListSchema,
  buildFaqPageSchema,
  injectPageJsonLd,
} from '../utils/seoConfig';
import { SEO_PAGE, SEO_CARD_SHELL, SEO_CARD } from './SeoTemplateShell';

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
    // Mock-test links carry ?exam= filters; let the browser load them fully.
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
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      <nav className="flex flex-wrap items-center gap-x-1 gap-y-1 text-[13px] text-[var(--rp-text-muted)]" aria-label="Breadcrumb">
        <a href={hi ? '/hi' : '/'} onClick={nav(hi ? 'hi' : 'home')} className="text-[var(--rp-link)] hover:underline">
          {hi ? 'होम' : 'Home'}
        </a>
        <ChevronRight className="w-3.5 h-3.5" aria-hidden="true" />
        <a
          href={hi ? `/hi/${plan.examRoute}` : plan.examHref}
          onClick={nav(hi ? `hi/${plan.examRoute}` : plan.examRoute)}
          className="text-[var(--rp-link)] hover:underline"
        >
          {plan.nameEn}
        </a>
        <ChevronRight className="w-3.5 h-3.5" aria-hidden="true" />
        <span className="text-[var(--rp-text)] font-semibold">
          {hi ? '30-दिन अध्ययन योजना' : '30-Day Study Plan'}
        </span>
      </nav>

      <header className="max-w-3xl">
        <h1 className="text-[26px] sm:text-[32px] font-extrabold text-[#102A43] leading-tight">
          {hi
            ? `${plan.nameHi} 30-दिन अध्ययन योजना`
            : `${plan.nameEn} 30-Day Study Plan`}
        </h1>
        <p className="text-[15px] leading-relaxed text-[var(--rp-text)] mt-3">
          {hi
            ? 'यह सुझाई गई दोहराव योजना सिलेबस और पिछले वर्षों के प्रश्नों के अध्याय-भार पर आधारित है — सबसे ज़्यादा पूछे जाने वाले अध्याय पहले। यह आधिकारिक कार्यक्रम नहीं है; परीक्षा तारीख़ के लिए RRB नोटिफिकेशन देखें।'
            : 'A suggested day-by-day revision plan built from the syllabus and previous-year chapter weightage — highest-volume chapters first. This is not an official schedule; check the RRB notification for exam dates.'}
        </p>
        <p className="text-[14px] text-[var(--rp-text-muted)] mt-2">{hi ? plan.patternHi : plan.patternEn}</p>

        <div className="flex flex-wrap items-center gap-2.5 mt-5">
          <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#E7F3EC] border border-[#BFDCCB] text-[#1E7A46] text-[13px] font-bold">
            <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
            {hi ? `${doneCount}/30 दिन पूरे` : `${doneCount}/30 days done`}
          </span>
          <button
            type="button"
            onClick={() => window.print()}
            className="min-h-[44px] px-4 py-2 rounded-[10px] bg-white border border-[#C3CCD4] hover:border-[#102A43] transition-colors text-[#102A43] font-bold text-[14px] inline-flex items-center justify-center gap-1.5 cursor-pointer text-center"
          >
            <Printer className="w-4 h-4" aria-hidden="true" />
            {hi ? 'चेकलिस्ट प्रिंट करें' : 'Print checklist'}
          </button>
          <a
            href={hi ? '/daily-quiz' : '/daily-quiz'}
            onClick={nav('daily-quiz')}
            className="min-h-[44px] px-4 py-2 rounded-[10px] bg-[#C24E0A] hover:bg-[#B34A08] text-white font-bold text-[14px] inline-flex items-center justify-center gap-1.5 text-center"
          >
            {hi ? 'आज का डेली क्विज़' : "Today's daily quiz"} <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </a>
          <a
            href={hi ? plan.path : plan.hiPath}
            onClick={nav(hi ? plan.routeKey : plan.hiRouteKey)}
            className="text-[14px] font-semibold text-[var(--rp-link)] hover:underline"
          >
            {hi ? 'English version' : 'हिंदी संस्करण'}
          </a>
        </div>
        <div className="mt-4 h-2 rounded-full bg-[#E4E9EF] overflow-hidden max-w-md" aria-hidden="true">
          <div
            className="h-full bg-[#1E7A46] transition-all"
            style={{ width: `${Math.round((doneCount / 30) * 100)}%` }}
          />
        </div>
      </header>

      {weeks.map(({ week, days }) => (
        <section key={week} aria-label={hi ? `सप्ताह ${week}` : `Week ${week}`}>
          <h2 className="text-[19px] font-extrabold text-[#102A43] flex flex-wrap items-center gap-x-2 gap-y-1">
            <CalendarDays className="w-5 h-5 text-[#B34A08]" aria-hidden="true" />
            {hi ? `सप्ताह ${week}` : `Week ${week}`}
            <span className="text-[13px] font-semibold text-[var(--rp-text-muted)]">
              ({hi ? 'दिन' : 'Days'} {days[0].day}–{days[days.length - 1].day})
            </span>
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">
            {days.map((d) => {
              const isDone = done.includes(d.day);
              return (
                <article
                  key={d.day}
                  className={`min-w-0 p-4 ${SEO_CARD_SHELL} ${isDone ? 'border-[#BFDCCB]' : 'border-[#E3EAF2]'}`}
                >
                  <label className="flex items-start gap-2.5 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={isDone}
                      onChange={() => toggleDay(d.day)}
                      className="mt-1 w-4 h-4 accent-[#1E7A46] cursor-pointer"
                      aria-label={hi ? `दिन ${d.day} पूरा` : `Mark day ${d.day} done`}
                    />
                    <span className="min-w-0">
                      <span className="block text-[12px] font-bold uppercase tracking-wide text-[#B34A08]">
                        {hi ? `दिन ${d.day}` : `Day ${d.day}`}
                      </span>
                      <span className={`block font-bold text-[15px] leading-snug ${isDone ? 'text-[var(--rp-text-muted)] line-through' : 'text-[#102A43]'}`}>
                        {hi ? d.focusHi : d.focusEn}
                      </span>
                    </span>
                  </label>
                  <ul className="mt-2.5 ml-6 list-disc text-[13.5px] leading-relaxed text-[var(--rp-text-muted)] space-y-1 break-words">
                    {(hi ? d.tasksHi : d.tasksEn).map((t) => (
                      <li key={t}>{t}</li>
                    ))}
                  </ul>
                  <div className="mt-3 ml-6 flex flex-wrap gap-x-4 gap-y-1.5 text-[13.5px]">
                    {d.links.map((l) => (
                      <a
                        key={l.href}
                        href={l.href}
                        onClick={nav(l.route)}
                        className="font-semibold text-[var(--rp-link)] hover:underline"
                      >
                        {hi ? l.labelHi || l.label : l.label}
                      </a>
                    ))}
                  </div>
                </article>
              );
            })}
          </div>
        </section>
      ))}

      <section className={`p-4 sm:p-6 ${SEO_CARD}`}>
        <h2 className="text-[19px] font-extrabold text-[#102A43]">
          {hi ? 'अक्सर पूछे जाने वाले प्रश्न' : 'Frequently asked questions'}
        </h2>
        <div className="mt-3 divide-y divide-[#EEF1F4]">
          {faqs.map((f) => (
            <details key={f.q} className="py-3">
              <summary className="font-bold text-[15px] text-[#102A43] cursor-pointer marker:text-[#B34A08]">{f.q}</summary>
              <p className="text-[15px] text-[var(--rp-text-muted)] mt-2 leading-relaxed">{f.a}</p>
            </details>
          ))}
        </div>
      </section>
      </div>
    </div>
  );
}
