import React from 'react';
import { CalendarDays, ExternalLink } from 'lucide-react';
import { getInfoPage, INFO_PAGES_LAST_VERIFIED } from '../data/infoPagesData';
import { withArchiveSections } from '../data/infoArchiveData';
import { SEO_CARD } from './SeoTemplateShell';

// SEO Batch 7 info pages (syllabus / salary / SSC cutoff / admit & result
// hubs / SSC exam calendar / archives). Content comes from
// src/data/infoPagesData.js — the same source the static generator and
// FAQPage schema use, so screen, static HTML and schema always match.
export default function InfoPageView({ routeKey = '', onNavigateTab }) {
  const page = withArchiveSections(getInfoPage(routeKey));
  if (!page) return null;
  const nav = (tab) => (e) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
    if (!onNavigateTab) return;
    e.preventDefault();
    onNavigateTab(tab);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };
  const h1 = page.title.replace(/ \| RailwayPrep.*$/, '');
  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 sm:pt-8 pb-10">
      <article className={`${SEO_CARD} p-4 sm:p-6`}>
        <h1 className="text-[20px] sm:text-[26px] font-extrabold text-[#111827] dark:text-[#F8FAFC] leading-snug">
          {h1}
        </h1>

        <section aria-label="Quick answer" className="mt-4 rounded-lg border border-[#F0C9A8] border-l-4 border-l-[#EA580C] bg-[#FFF7EF] dark:bg-[#1E293B] p-4">
          <h2 className="text-[16px] sm:text-[18px] font-extrabold text-[#111827] dark:text-[#F8FAFC]">
            {page.question}
          </h2>
          <p className="mt-2 text-[14px] sm:text-[15px] leading-relaxed text-[#1C2733] dark:text-[#E2E8F0]">
            {page.answer}
          </p>
          <div className="mt-4 overflow-x-auto">
            <table className="w-full text-[13px] sm:text-[14px] border-collapse">
              <caption className="text-left font-bold text-[#111827] dark:text-[#F8FAFC] pb-2">
                Key facts
              </caption>
              <tbody>
                {page.facts.map(([label, value]) => (
                  <tr key={label} className="border-t border-[#E5E7EB] dark:border-[#334155]">
                    <th scope="row" className="py-2 pr-3 text-left align-top font-semibold text-[#111827] dark:text-[#F8FAFC] w-28 sm:w-52">
                      {label}
                    </th>
                    <td className="py-2 break-words text-[#475569] dark:text-[#CBD5E1]">{value}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="mt-4 flex flex-wrap items-center gap-2.5">
            <a
              href={page.officialUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 min-h-[40px] px-4 py-2 rounded-lg bg-[#EA580C] hover:bg-[#C24E0A] transition-colors text-white rp-keep-white text-[13.5px] font-bold"
            >
              {page.officialLabel}
              <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
            </a>
            {page.hubRoute && (
              <a
                href={`/${page.hubRoute}`}
                onClick={nav(page.hubRoute)}
                className="inline-flex items-center min-h-[40px] px-4 py-2 rounded-lg border border-[#C3CCD4] dark:border-[#334155] text-[13.5px] font-bold text-[#102A43] dark:text-[#F8FAFC] hover:border-[#EA580C]"
              >
                {page.examName} hub
              </a>
            )}
            <a
              href={page.mockHref || '/mock-tests'}
              className="inline-flex items-center min-h-[40px] px-4 py-2 rounded-lg border border-[#C3CCD4] dark:border-[#334155] text-[13.5px] font-bold text-[#102A43] dark:text-[#F8FAFC] hover:border-[#EA580C]"
            >
              Free mock tests
            </a>
            <span className="inline-flex items-center gap-1 text-[12.5px] font-semibold text-[#64748B] dark:text-[#94A3B8]">
              <CalendarDays className="w-3.5 h-3.5" aria-hidden="true" />
              Last verified: {INFO_PAGES_LAST_VERIFIED}
            </span>
          </div>
        </section>

        {page.sections.map((section) => (
          <section key={section.heading} className="mt-7">
            <h2 className="text-[17px] sm:text-[19px] font-extrabold text-[#111827] dark:text-[#F8FAFC]">
              {section.heading}
            </h2>
            {(section.paragraphs || []).map((para) => (
              <p key={para.slice(0, 40)} className="mt-2 text-[14px] sm:text-[15px] leading-relaxed text-[#334155] dark:text-[#CBD5E1]">
                {para}
              </p>
            ))}
            {section.bullets?.length > 0 && (
              <ul className="mt-2 list-disc pl-5 space-y-1.5 text-[14px] sm:text-[15px] leading-relaxed text-[#334155] dark:text-[#CBD5E1]">
                {section.bullets.map((b) => <li key={b.slice(0, 40)}>{b}</li>)}
              </ul>
            )}
            {section.table && (
              <div className="mt-3 overflow-x-auto">
                <table className="w-full text-[12px] sm:text-[14px] border-collapse">
                  <thead>
                    <tr>
                      {section.table.columns.map((c) => (
                        <th key={c} scope="col" className="py-2 pr-1.5 sm:pr-3 text-left font-bold break-words [overflow-wrap:anywhere] sm:[overflow-wrap:normal] text-[#111827] dark:text-[#F8FAFC] border-b-2 border-[#E5E7EB] dark:border-[#334155]">
                          {c}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {section.table.rows.map((row, i) => (
                      <tr key={i} className="border-t border-[#E5E7EB] dark:border-[#252B3B]">
                        {row.map((cell, j) => (
                          <td key={j} className="py-2 pr-1.5 sm:pr-3 align-top break-words [overflow-wrap:anywhere] sm:[overflow-wrap:normal] text-[#334155] dark:text-[#CBD5E1]">
                            {/^\//.test(String(cell)) ? (
                              <a href={cell} onClick={nav(cell.replace(/^\//, ''))} className="font-semibold text-[#1D6FB8] dark:text-[#7DD3FC] underline">
                                Open page
                              </a>
                            ) : cell}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        ))}

        <section className="mt-8">
          <h2 className="text-[17px] sm:text-[19px] font-extrabold text-[#111827] dark:text-[#F8FAFC]">
            Frequently asked questions
          </h2>
          {page.faqs.map((f) => (
            <details key={f.q} className="border-t border-[#EEF1F4] dark:border-[#252B3B] py-3">
              <summary className="font-bold text-[14.5px] text-[#111827] dark:text-[#F8FAFC] cursor-pointer">
                {f.q}
              </summary>
              <p className="mt-2 text-[14px] leading-relaxed text-[#334155] dark:text-[#CBD5E1]">{f.a}</p>
            </details>
          ))}
        </section>

        <p className="mt-6 text-[12.5px] text-[#64748B] dark:text-[#94A3B8]">
          {page.board === 'ssc'
            ? 'RailwayPrep is an independent practice portal and is not affiliated with the Staff Selection Commission.'
            : 'RailwayPrep is an independent practice portal and is not affiliated with Indian Railways or the Railway Recruitment Boards.'}
        </p>
      </article>
    </div>
  );
}
