import { getToolSeoContent } from '../data/toolSeoContent.js';

// Visible topical content for tool pages. Same shared source as the
// prerendered static HTML + FAQPage schema (scripts/generate-seo-pages.mjs),
// so on-screen FAQ text always matches schema exactly.
export default function ToolSeoSection({ routeKey = '' }) {
  const c = getToolSeoContent(routeKey);
  if (!c) return null;
  const hi = String(routeKey).startsWith('hi/');
  const stepsLabel = hi ? 'कैसे उपयोग करें' : 'How to use';
  const faqLabel = hi ? 'अक्सर पूछे जाने वाले प्रश्न' : 'Frequently asked questions';
  return (
    <section className="mx-auto mt-8 w-full max-w-4xl rounded-2xl border border-slate-200 bg-white p-5 text-left shadow-sm dark:border-slate-800 dark:bg-slate-900 sm:p-7">
      <h2 className="text-xl font-extrabold text-slate-900 dark:text-white">{c.heading}</h2>
      {c.intro ? <p className="mt-3 text-sm leading-6 text-slate-600 dark:text-slate-300">{c.intro}</p> : null}
      {c.steps?.length ? (
        <>
          <h3 className="mt-5 text-base font-bold text-slate-900 dark:text-white">{stepsLabel}</h3>
          <ol className="mt-2 list-decimal space-y-1.5 pl-5 text-sm leading-6 text-slate-600 dark:text-slate-300">
            {c.steps.map((s) => <li key={s}>{s}</li>)}
          </ol>
        </>
      ) : null}
      {c.table ? (
        <div className="mt-5 overflow-x-auto">
          <table className="w-full min-w-[420px] border-collapse text-left text-sm">
            <thead>
              <tr>
                {c.table[0].map((h) => (
                  <th key={h} className="border border-slate-200 bg-slate-50 px-3 py-2 font-bold text-slate-800 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {c.table[1].map((row) => (
                <tr key={row.join('|')}>
                  {row.map((cell, i) => (
                    <td key={i} className="border border-slate-200 px-3 py-2 text-slate-600 dark:border-slate-700 dark:text-slate-300">{cell}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : null}
      {c.faqs?.length ? (
        <>
          <h3 className="mt-6 text-base font-bold text-slate-900 dark:text-white">{faqLabel}</h3>
          <div className="mt-2 space-y-3">
            {c.faqs.map(([q, a]) => (
              <div key={q}>
                <p className="text-sm font-bold text-slate-800 dark:text-slate-100">{q}</p>
                <p className="mt-1 text-sm leading-6 text-slate-600 dark:text-slate-300">{a}</p>
              </div>
            ))}
          </div>
        </>
      ) : null}
    </section>
  );
}
