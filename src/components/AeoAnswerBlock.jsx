import React from 'react';
import { CalendarDays, ExternalLink } from 'lucide-react';
import { getHubAeo } from '../data/aeoAnswerData';
import { SEO_CARD } from './SeoTemplateShell';

// AEO answer layer (SEO Batch 3): direct-answer block + key-facts table +
// official source link + last-verified date at the top of every exam hub.
// Content comes from src/data/aeoAnswerData.js, the same source the static
// generator renders, so students, Google and AI assistants see one version.
export default function AeoAnswerBlock({ routeKey = '', onNavigateTab }) {
  const aeo = getHubAeo(routeKey);
  if (!aeo) return null;
  const hi = String(routeKey).startsWith('hi/');
  const nav = (tab) => (e) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
    if (!onNavigateTab) return;
    e.preventDefault();
    onNavigateTab(tab);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };
  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 sm:pt-8">
      <section aria-label={hi ? 'त्वरित उत्तर' : 'Quick answer'} className={`${SEO_CARD} p-4 sm:p-5 border-l-4 border-l-[#EA580C]`}>
        <h2 className="text-[16px] sm:text-[18px] font-extrabold text-[#111827] dark:text-[#F8FAFC]">
          {hi ? aeo.questionHi : aeo.questionEn}
        </h2>
        <p className="mt-2 text-[14px] sm:text-[15px] leading-relaxed text-[#1C2733] dark:text-[#E2E8F0]">
          {hi ? aeo.answerHi : aeo.answerEn}
        </p>
        <div className="mt-4 overflow-x-auto">
          <table className="w-full min-w-[320px] text-[13.5px] sm:text-[14px] border-collapse">
            <caption className="text-left font-bold text-[#111827] dark:text-[#F8FAFC] pb-2">
              {hi ? 'मुख्य तथ्य' : 'Key facts'}
            </caption>
            <tbody>
              {aeo.facts.map(([labelEn, labelHi, valueEn, valueHi]) => (
                <tr key={labelEn} className="border-t border-[#E5E7EB] dark:border-[#252B3B]">
                  <th scope="row" className="py-2 pr-3 text-left align-top font-semibold text-[#111827] dark:text-[#F8FAFC] w-32 sm:w-44">
                    {hi ? labelHi : labelEn}
                  </th>
                  <td className="py-2 text-[#475569] dark:text-[#CBD5E1]">{hi ? valueHi : valueEn}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="mt-4 flex flex-wrap items-center gap-2.5">
          <a
            href={aeo.officialUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 min-h-[40px] px-4 py-2 rounded-lg bg-[#EA580C] hover:bg-[#C24E0A] transition-colors text-white rp-keep-white text-[13.5px] font-bold"
          >
            {hi ? aeo.officialLabelHi : aeo.officialLabelEn}
            <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
          </a>
          <a
            href={`/${hi && aeo.board === 'ssc' ? `hi/${aeo.statusRoute}` : aeo.statusRoute}`}
            onClick={nav(hi && aeo.board === 'ssc' ? `hi/${aeo.statusRoute}` : aeo.statusRoute)}
            className="inline-flex items-center min-h-[40px] px-4 py-2 rounded-lg border border-[#C3CCD4] dark:border-[#334155] text-[13.5px] font-bold text-[#102A43] dark:text-[#F8FAFC] hover:border-[#EA580C]"
          >
            {hi ? aeo.statusLabelHi : aeo.statusLabelEn}
          </a>
          <span className="inline-flex items-center gap-1 text-[12.5px] font-semibold text-[#64748B] dark:text-[#94A3B8]">
            <CalendarDays className="w-3.5 h-3.5" aria-hidden="true" />
            {hi ? 'अंतिम सत्यापन' : 'Last verified'}: {aeo.lastVerified}
          </span>
        </div>
      </section>
    </div>
  );
}
