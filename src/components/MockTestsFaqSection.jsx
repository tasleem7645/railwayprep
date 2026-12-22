import { MOCK_TESTS_FAQS } from '../data/aeoAnswerData.js';

// Visible FAQ on /mock-tests — same shared source as the static HTML +
// FAQPage schema, so on-screen text always matches schema exactly.
export default function MockTestsFaqSection() {
  return (
    <section className="mx-auto mt-8 w-full max-w-4xl rounded-2xl border border-slate-200 bg-white p-5 text-left shadow-sm dark:border-slate-800 dark:bg-slate-900 sm:p-7">
      <h2 className="text-xl font-extrabold text-slate-900 dark:text-white">Mock tests — frequently asked questions</h2>
      <div className="mt-3 space-y-3">
        {MOCK_TESTS_FAQS.map((f) => (
          <div key={f.q}>
            <p className="text-sm font-bold text-slate-800 dark:text-slate-100">{f.q}</p>
            <p className="mt-1 text-sm leading-6 text-slate-600 dark:text-slate-300">{f.a}</p>
          </div>
        ))}
      </div>
    </section>
  );
}
