import React, { useMemo, useState } from 'react';
import { BookOpen, CheckCircle2, ChevronDown, FlaskConical, Lightbulb, Sigma, Sparkles, Table2, Timer, TriangleAlert } from 'lucide-react';
import { RichFormatText } from '../components/QuestionContentRenderer';
import { NOTES_V2_STRUCTURE, NOTES_V2_TEMPLATE } from './structure';
import { SAMPLE_CHAPTER } from './sampleElectricity';

const pick = (v, lang) => (v && typeof v === 'object' && !Array.isArray(v) ? v[lang] || v.en || '' : v);

function Diagram({ kind, lang }) {
  const stroke = '#0f2a52';
  const accent = '#f97316';
  if (kind === 'vi-graph') {
    return (
      <svg viewBox="0 0 320 190" className="w-full max-w-md mx-auto" role="img" aria-label="V-I graph">
        <line x1="45" y1="160" x2="300" y2="160" stroke={stroke} strokeWidth="2" />
        <line x1="45" y1="160" x2="45" y2="15" stroke={stroke} strokeWidth="2" />
        <line x1="45" y1="160" x2="270" y2="35" stroke={accent} strokeWidth="3" />
        {[0, 1, 2, 3].map((i) => (
          <g key={i}>
            <circle cx={45 + i * 75} cy={160 - i * 41.6} r="4" fill={stroke} />
            <line x1={45 + i * 75} y1="160" x2={45 + i * 75} y2={160 - i * 41.6} stroke="#94a3b8" strokeDasharray="3 3" />
          </g>
        ))}
        <text x="285" y="178" fontSize="13" fontWeight="700" fill={stroke}>I (A)</text>
        <text x="8" y="24" fontSize="13" fontWeight="700" fill={stroke}>V (V)</text>
        <text x="150" y="70" fontSize="12" fill={stroke}>{lang === 'hi' ? 'ढाल = R' : 'slope = R'}</text>
      </svg>
    );
  }
  if (kind === 'series-parallel') {
    return (
      <svg viewBox="0 0 340 200" className="w-full max-w-md mx-auto" role="img" aria-label="Series and parallel">
        <text x="20" y="20" fontSize="13" fontWeight="700" fill={stroke}>{lang === 'hi' ? 'श्रेणी' : 'Series'}</text>
        <rect x="20" y="35" width="130" height="55" fill="none" stroke={stroke} strokeWidth="2" rx="6" />
        {[45, 85].map((x) => (
          <g key={x}><rect x={x} y="28" width="26" height="14" fill="#fff7ed" stroke={accent} strokeWidth="2" /><text x={x + 4} y="39" fontSize="10" fill={stroke}>R</text></g>
        ))}
        <text x="55" y="115" fontSize="12" fill={stroke}>R = R₁ + R₂</text>
        <text x="200" y="20" fontSize="13" fontWeight="700" fill={stroke}>{lang === 'hi' ? 'पार्श्व' : 'Parallel'}</text>
        <rect x="205" y="35" width="115" height="70" fill="none" stroke={stroke} strokeWidth="2" rx="6" />
        <line x1="205" y1="70" x2="320" y2="70" stroke={stroke} strokeWidth="2" />
        {[245].map((x) => (
          <g key={x}>
            <rect x={x} y="28" width="26" height="14" fill="#fff7ed" stroke={accent} strokeWidth="2" />
            <rect x={x} y="63" width="26" height="14" fill="#fff7ed" stroke={accent} strokeWidth="2" />
          </g>
        ))}
        <text x="205" y="130" fontSize="12" fill={stroke}>1/R = 1/R₁ + 1/R₂</text>
        <text x="20" y="165" fontSize="12" fill="#475569">{lang === 'hi' ? 'श्रेणी: समान धारा · पार्श्व: समान वोल्टता' : 'Series: same current · Parallel: same voltage'}</text>
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 340 170" className="w-full max-w-md mx-auto" role="img" aria-label="Simple circuit">
      <rect x="35" y="35" width="270" height="95" fill="none" stroke={stroke} strokeWidth="2" rx="8" />
      <line x1="150" y1="22" x2="150" y2="48" stroke={accent} strokeWidth="4" />
      <line x1="165" y1="28" x2="165" y2="42" stroke={stroke} strokeWidth="2" />
      <text x="140" y="15" fontSize="12" fontWeight="700" fill={stroke}>{lang === 'hi' ? 'सेल' : 'Cell'}</text>
      <circle cx="85" cy="35" r="14" fill="#fff7ed" stroke={accent} strokeWidth="2" />
      <text x="80" y="40" fontSize="13" fontWeight="800" fill={stroke}>A</text>
      <circle cx="305" cy="82" r="16" fill="#fef9c3" stroke={accent} strokeWidth="2" />
      <path d="M296 73 L314 91 M314 73 L296 91" stroke={accent} strokeWidth="2" />
      <text x="282" y="122" fontSize="12" fill={stroke}>{lang === 'hi' ? 'बल्ब' : 'Bulb'}</text>
      <line x1="120" y1="130" x2="150" y2="112" stroke={stroke} strokeWidth="3" />
      <circle cx="118" cy="130" r="3" fill={stroke} /><circle cx="155" cy="130" r="3" fill={stroke} />
      <text x="118" y="152" fontSize="12" fill={stroke}>{lang === 'hi' ? 'कुंजी' : 'Key'}</text>
    </svg>
  );
}

const BLOCK_STYLE = {
  concept: 'border-sky-200 bg-sky-50',
  formula: 'border-orange-300 bg-orange-50',
  example: 'border-emerald-200 bg-emerald-50',
  activity: 'border-violet-200 bg-violet-50',
  didYouKnow: 'border-amber-200 bg-amber-50',
  box: 'border-indigo-200 bg-indigo-50',
  trap: 'border-rose-200 bg-rose-50',
  table: 'border-slate-200 bg-white',
  flowchart: 'border-teal-200 bg-teal-50',
  diagram: 'border-slate-200 bg-white',
  practice: 'border-navy-200 bg-slate-50',
};

function Block({ block, lang }) {
  const [picked, setPicked] = useState(null);
  const title = pick(block.title, lang);
  return (
    <section className={`rounded-2xl border p-4 sm:p-5 ${BLOCK_STYLE[block.type] || 'border-slate-200 bg-white'}`}>
      {title && (
        <h4 className="flex items-center gap-2 font-extrabold text-[#0f2a52] text-[15px] sm:text-base mb-2">
          {block.type === 'activity' ? <FlaskConical className="w-4 h-4 shrink-0" /> :
           block.type === 'formula' ? <Sigma className="w-4 h-4 shrink-0" /> :
           block.type === 'table' ? <Table2 className="w-4 h-4 shrink-0" /> :
           block.type === 'trap' ? <TriangleAlert className="w-4 h-4 shrink-0 text-rose-600" /> :
           block.type === 'didYouKnow' ? <Lightbulb className="w-4 h-4 shrink-0 text-amber-600" /> :
           <Sparkles className="w-4 h-4 shrink-0 text-orange-500" />}
          {title}
        </h4>
      )}
      {block.type === 'didYouKnow' && !title && (
        <h4 className="font-extrabold text-amber-800 mb-1">{lang === 'hi' ? 'क्या आप जानते हैं?' : 'Did you know?'}</h4>
      )}
      {block.type === 'trap' && !title && (
        <h4 className="font-extrabold text-rose-700 mb-1">{lang === 'hi' ? 'ट्रैप अलर्ट' : 'Trap alert'}</h4>
      )}

      {block.points && (
        <ul className="space-y-2 text-[15px] leading-relaxed text-slate-800">
          {block.points.map((p, i) => (
            <li key={i} className="flex gap-2"><span className="text-orange-500 font-black">•</span><RichFormatText text={pick(p, lang)} /></li>
          ))}
        </ul>
      )}
      {block.lines && (
        <div className="font-mono text-[13px] sm:text-sm leading-7 text-[#0f2a52] break-words">
          {block.lines.map((l, i) => <div key={i} className="py-0.5 border-b border-orange-100 last:border-0">{l}</div>)}
        </div>
      )}
      {block.body && <div className="text-[15px] leading-relaxed text-slate-800"><RichFormatText text={pick(block.body, lang)} /></div>}

      {block.type === 'diagram' && (
        <figure>
          <Diagram kind={block.kind} lang={lang} />
          <figcaption className="text-center text-sm text-slate-600 mt-1">{pick(block.caption, lang)}</figcaption>
        </figure>
      )}

      {block.type === 'flowchart' && (
        <ol className="space-y-0">
          {block.steps.map((s, i) => (
            <li key={i} className="flex flex-col items-center">
              <div className="w-full max-w-md text-center rounded-xl bg-white border border-teal-300 px-3 py-2 text-[15px] font-semibold text-[#0f2a52]">
                <span className="text-teal-600 font-black mr-1">{i + 1}.</span>{pick(s, lang)}
              </div>
              {i < block.steps.length - 1 && <ChevronDown className="w-5 h-5 text-teal-600 my-0.5" aria-hidden="true" />}
            </li>
          ))}
        </ol>
      )}

      {block.type === 'table' && (
        <div className="overflow-x-auto -mx-1 px-1">
          <table className="w-full text-left text-sm border-collapse min-w-[320px]">
            <thead>
              <tr>{block.headers.map((h, i) => (
                <th key={i} className="bg-[#0f2a52] text-white px-3 py-2 first:rounded-tl-lg last:rounded-tr-lg">{pick(h, lang)}</th>
              ))}</tr>
            </thead>
            <tbody>
              {block.rows.map((row, r) => (
                <tr key={r} className={r % 2 ? 'bg-slate-50' : 'bg-white'}>
                  {row.map((cell, c) => (
                    <td key={c} className={`px-3 py-2 border-b border-slate-100 align-top break-words ${c === 0 ? 'font-bold text-[#0f2a52]' : 'text-slate-700'}`}>{pick(cell, lang)}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {block.type === 'practice' && (
        <div>
          <p className="font-bold text-[#0f2a52] mb-3">{lang === 'hi' ? 'अभ्यास प्रश्न: ' : 'Practice: '}{pick(block.q, lang)}</p>
          <div className="grid gap-2">
            {block.options.map((opt, i) => {
              const state = picked === null ? '' : i === block.answer ? 'border-emerald-500 bg-emerald-50 text-emerald-900' : i === picked ? 'border-rose-400 bg-rose-50 text-rose-900' : 'opacity-70';
              return (
                <button key={i} type="button" onClick={() => setPicked(i)}
                  className={`text-left rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-[15px] font-medium min-h-[44px] ${state}`}>
                  {String.fromCharCode(65 + i)}. {pick(opt, lang)}
                </button>
              );
            })}
          </div>
          {picked !== null && (
            <p className="mt-3 text-sm font-semibold text-slate-700">
              {picked === block.answer ? '✅ ' : '❌ '}{pick(block.explain, lang)}
            </p>
          )}
        </div>
      )}
    </section>
  );
}

export default function NotesV2Preview() {
  const [lang, setLang] = useState('hi');
  const [done, setDone] = useState({});
  const [fontScale, setFontScale] = useState(1);
  const ch = SAMPLE_CHAPTER;
  const doneCount = useMemo(() => ch.topics.filter((t) => done[t.id]).length, [done, ch.topics]);

  return (
    <main className="min-h-screen bg-[#fffdf5] text-slate-900" style={{ fontSize: `${fontScale}rem` }}>
      <div className="max-w-3xl mx-auto px-4 py-6 sm:py-10">
        <div className="flex flex-wrap items-center gap-2 mb-4">
          <span className="rounded-full bg-orange-100 text-orange-800 border border-orange-200 px-3 py-1 text-xs font-extrabold">
            {lang === 'hi' ? 'नया नोट्स प्रारूप · पूर्वावलोकन' : 'New notes format · Preview'}
          </span>
          <div className="ml-auto flex gap-2">
            <button type="button" onClick={() => setFontScale((f) => Math.max(0.9, +(f - 0.1).toFixed(1)))} className="min-h-[40px] px-3 rounded-lg border border-slate-300 bg-white font-bold" aria-label="Decrease font size">A−</button>
            <button type="button" onClick={() => setFontScale((f) => Math.min(1.25, +(f + 0.1).toFixed(1)))} className="min-h-[40px] px-3 rounded-lg border border-slate-300 bg-white font-bold" aria-label="Increase font size">A+</button>
            <button type="button" onClick={() => setLang(lang === 'hi' ? 'en' : 'hi')} className="min-h-[40px] px-3 rounded-lg bg-[#0f2a52] !text-white font-bold">
              {lang === 'hi' ? 'English' : 'हिन्दी'}
            </button>
          </div>
        </div>

        <h1 className="text-2xl sm:text-3xl font-black text-[#0f2a52] flex items-start gap-2">
          <BookOpen className="w-7 h-7 mt-1 shrink-0 text-orange-500" />
          {lang === 'hi' ? 'NCERT नोट्स — नए सिरे से' : 'NCERT Notes — Rebuilt from Scratch'}
        </h1>
        <p className="mt-2 text-slate-700 leading-relaxed">
          {lang === 'hi'
            ? 'नीचे पूरा ढाँचा और एक संपूर्ण नमूना अध्याय है। शैली पसंद आए तो बाकी सभी अध्याय इसी प्रारूप में बनेंगे।'
            : 'Below is the full structure and one complete sample chapter. If this style works, every chapter will be rebuilt in the same format.'}
        </p>

        <section className="mt-6 rounded-3xl border border-slate-200 bg-white p-4 sm:p-6 shadow-sm">
          <h2 className="font-black text-lg text-[#0f2a52] mb-3">{lang === 'hi' ? 'हर अध्याय का प्रारूप' : 'Every chapter follows this template'}</h2>
          <ul className="grid sm:grid-cols-2 gap-2 text-[15px]">
            {NOTES_V2_TEMPLATE.map((t, i) => (
              <li key={i} className="flex gap-2"><CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />{pick(t, lang)}</li>
            ))}
          </ul>
        </section>

        <section className="mt-6 rounded-3xl border border-slate-200 bg-white p-4 sm:p-6 shadow-sm">
          <h2 className="font-black text-lg text-[#0f2a52] mb-4">{lang === 'hi' ? 'पूर्ण ढाँचा' : 'Full structure'}</h2>
          <div className="space-y-5">
            {NOTES_V2_STRUCTURE.map((subject) => (
              <div key={subject.id}>
                <h3 className="font-extrabold text-[#0f2a52]">{pick(subject.name, lang)}</h3>
                {subject.groups.map((group) => (
                  <div key={group.id} className="mt-2">
                    <p className="text-sm font-bold text-slate-500">{pick(group.name, lang)}</p>
                    <ol className="mt-1 grid sm:grid-cols-2 gap-x-4 gap-y-1 text-sm text-slate-700">
                      {group.chapters.map((c) => (
                        <li key={c.n} className="flex items-baseline gap-2 py-0.5">
                          <span className="text-slate-400 font-bold w-6 shrink-0">{c.n}.</span>
                          <span className="flex-1">{c.title}</span>
                          <span className={`text-[11px] font-extrabold rounded-full px-2 py-0.5 ${c.status === 'sample' ? 'bg-emerald-100 text-emerald-800' : c.status === 'queued' ? 'bg-sky-100 text-sky-800' : 'bg-slate-100 text-slate-600'}`}>
                            {c.status === 'sample' ? (lang === 'hi' ? 'नमूना तैयार' : 'Sample ready') : c.status === 'queued' ? (lang === 'hi' ? 'कतार में' : 'Queued') : (lang === 'hi' ? 'योजनाबद्ध' : 'Planned')}
                          </span>
                        </li>
                      ))}
                    </ol>
                  </div>
                ))}
              </div>
            ))}
          </div>
        </section>

        <section className="mt-8">
          <p className="text-sm font-extrabold tracking-wide text-orange-600">{pick(ch.subject, lang)}</p>
          <h2 className="text-2xl sm:text-3xl font-black text-[#0f2a52] mt-1">
            {lang === 'hi' ? `अध्याय ${ch.chapterNumber}: ${pick(ch.title, lang)}` : `Chapter ${ch.chapterNumber}: ${pick(ch.title, lang)}`}
          </h2>
          <p className="mt-2 text-slate-700 leading-relaxed">{pick(ch.intro, lang)}</p>
          <div className="mt-4 rounded-2xl bg-white border border-slate-200 p-3">
            <div className="flex justify-between text-sm font-bold text-slate-600">
              <span>{lang === 'hi' ? 'अध्याय प्रगति' : 'Chapter progress'}</span>
              <span>{doneCount}/{ch.topics.length}</span>
            </div>
            <div className="h-2.5 rounded-full bg-slate-100 mt-2 overflow-hidden">
              <div className="h-full bg-emerald-500 transition-all" style={{ width: `${(doneCount / ch.topics.length) * 100}%` }} />
            </div>
          </div>

          <div className="mt-6 space-y-6">
            {ch.topics.map((topic, ti) => (
              <article key={topic.id} className="rounded-3xl border border-slate-200 bg-white shadow-sm overflow-hidden">
                <header className="bg-[#0f2a52] text-white px-4 sm:px-6 py-4 flex items-start gap-3">
                  <span className="rounded-full bg-orange-500 text-white font-black w-8 h-8 grid place-items-center shrink-0">{ti + 1}</span>
                  <div className="flex-1 min-w-0">
                    <h3 className="font-black text-lg leading-snug">{pick(topic.title, lang)}</h3>
                    <p className="text-slate-300 text-sm flex items-center gap-1 mt-0.5"><Timer className="w-4 h-4" />{topic.minutes} {lang === 'hi' ? 'मिनट' : 'min'}</p>
                  </div>
                  <button type="button" onClick={() => setDone((d) => ({ ...d, [topic.id]: !d[topic.id] }))}
                    className={`min-h-[40px] px-3 rounded-lg font-bold text-sm shrink-0 ${done[topic.id] ? 'bg-emerald-500 text-white' : 'bg-white/10 text-white border border-white/30'}`}>
                    {done[topic.id] ? '✓ ' : ''}{lang === 'hi' ? 'पूर्ण' : 'Done'}
                  </button>
                </header>
                <div className="p-4 sm:p-6 space-y-4 bg-[linear-gradient(#fffdf5,#fffdf5)]">
                  {topic.blocks.map((block, bi) => <Block key={bi} block={block} lang={lang} />)}
                </div>
              </article>
            ))}
          </div>

          <section className="mt-6 rounded-3xl bg-[#0f2a52] text-white p-5 sm:p-6">
            <h3 className="font-black text-lg mb-3">⚡ {lang === 'hi' ? '60-सेकंड रिवीज़न' : '60-Second Revision'}</h3>
            <ul className="space-y-1.5 font-mono text-sm leading-relaxed">
              {ch.revision60.map((line, i) => <li key={i}>• {line}</li>)}
            </ul>
          </section>
        </section>
      </div>
    </main>
  );
}
