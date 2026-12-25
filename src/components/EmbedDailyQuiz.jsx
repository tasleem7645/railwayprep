import React, { useEffect, useMemo, useRef, useState } from 'react';
import { getVisibleDailyQuizzes, istTodayIso } from '../data/dailyQuizzesData';

// Lightweight embeddable daily-quiz widget served at /embed/daily-quiz.
// Designed to run inside an <iframe> on third-party websites:
// - no login, no site navigation, no advertisements
// - five questions from today's daily quiz pool with instant feedback
// - "Powered by RailwayPrep PRO" attribution link is always visible
// Optional query parameters: ?lang=hi  ?theme=dark
// The widget posts its height to the parent window so hosts can auto-resize:
//   window.addEventListener('message', e => { if (e.data?.type === 'railwayprep-embed-height') ... })

const SITE_URL = 'https://railwayprep.com';
const QUESTION_COUNT = 5;

function istDayIndex() {
  // Days since epoch in Asia/Kolkata, so the featured quiz rotates once a day.
  const ist = new Date(new Date().toLocaleString('en-US', { timeZone: 'Asia/Kolkata' }));
  return Math.floor(Date.UTC(ist.getFullYear(), ist.getMonth(), ist.getDate()) / 86400000);
}

export function pickEmbedQuiz() {
  const visible = getVisibleDailyQuizzes();
  // Prefer the dated set published for today (IST) so embeds stay fresh;
  // otherwise rotate through the evergreen live pool once a day.
  const datedToday = visible.find((q) => q.date === istTodayIso());
  if (datedToday) return datedToday;
  const today = visible.filter((q) => q.tag === 'TODAY LIVE' || q.tag === 'CBT-2 SPECIAL');
  const pool = today.length ? today : visible.filter((q) => q.tag === 'ARCHIVE');
  if (!pool.length) return null;
  return pool[istDayIndex() % pool.length];
}

const TEXT = {
  en: {
    heading: 'Railway Daily Quiz',
    questionOf: (i, n) => `Question ${i} of ${n}`,
    correct: 'Correct answer.',
    incorrect: 'Incorrect.',
    correctAnswerIs: 'The correct answer is highlighted above.',
    next: 'Next question',
    seeResult: 'See my score',
    yourScore: 'Your score',
    accuracy: 'Accuracy',
    correctCount: 'correct',
    playAgain: 'Play again',
    fullQuiz: 'Attempt the full daily quiz',
    freeMocks: 'Free railway mock tests',
    poweredBy: 'Powered by',
    noQuiz: 'Today\u2019s quiz is being prepared. Meanwhile, practise with free railway mock tests and previous-year questions.',
    start: 'Start the quiz',
    intro: (subject) => `Five ${subject} questions from today\u2019s RailwayPrep daily quiz. Select an option to see the answer immediately. No login required.`,
  },
  hi: {
    heading: 'रेलवे दैनिक प्रश्नोत्तरी',
    questionOf: (i, n) => `प्रश्न ${i} / ${n}`,
    correct: 'सही उत्तर।',
    incorrect: 'गलत उत्तर।',
    correctAnswerIs: 'सही उत्तर ऊपर चिह्नित है।',
    next: 'अगला प्रश्न',
    seeResult: 'मेरा स्कोर देखें',
    yourScore: 'आपका स्कोर',
    accuracy: 'सटीकता',
    correctCount: 'सही',
    playAgain: 'पुनः खेलें',
    fullQuiz: 'पूरी 10 प्रश्नों की दैनिक प्रश्नोत्तरी दें',
    freeMocks: 'मुफ़्त रेलवे मॉक टेस्ट',
    poweredBy: 'द्वारा संचालित',
    noQuiz: 'आज की प्रश्नोत्तरी तैयार की जा रही है। तब तक मुफ़्त रेलवे मॉक टेस्ट और पिछले वर्षों के प्रश्नों का अभ्यास करें।',
    start: 'प्रश्नोत्तरी प्रारंभ करें',
    intro: () => 'आज की RailwayPrep दैनिक प्रश्नोत्तरी के पाँच प्रश्न। विकल्प चुनते ही सही उत्तर तुरंत दिखाई देगा। लॉगिन आवश्यक नहीं है।',
  },
};

export default function EmbedDailyQuiz() {
  const params = useMemo(() => {
    try { return new URLSearchParams(window.location.search); } catch { return new URLSearchParams(); }
  }, []);
  const lang = params.get('lang') === 'hi' ? 'hi' : 'en';
  const dark = params.get('theme') === 'dark';
  const t = TEXT[lang];

  const quiz = useMemo(() => pickEmbedQuiz(), []);
  const questions = useMemo(
    () => (quiz?.questions || []).filter((q) => q?.question && q?.options).slice(0, QUESTION_COUNT),
    [quiz]
  );

  const [started, setStarted] = useState(false);
  const [index, setIndex] = useState(0);
  const [selected, setSelected] = useState(null);
  const [answers, setAnswers] = useState([]);
  const rootRef = useRef(null);

  // Report height to the host page for optional auto-resizing.
  useEffect(() => {
    const post = () => {
      try {
        const height = rootRef.current?.scrollHeight || document.body.scrollHeight;
        window.parent?.postMessage({ type: 'railwayprep-embed-height', height }, '*');
      } catch {}
    };
    post();
    const timer = setTimeout(post, 300);
    window.addEventListener('resize', post);
    return () => { clearTimeout(timer); window.removeEventListener('resize', post); };
  }, [started, index, selected, answers]);

  const shell = dark
    ? 'bg-[#0B1526] text-slate-100 border-slate-700'
    : 'bg-white dark:bg-[#141822] text-[#1C2733] dark:text-[#F8FAFC] border-[#DFE3E8] dark:border-[#252B3B]';
  const muted = dark ? 'text-slate-400' : 'text-[#68707A]';
  const optionBase = dark
    ? 'border-slate-700 bg-slate-900 hover:border-orange-400'
    : 'border-[#DFE3E8] dark:border-[#252B3B] bg-white dark:bg-[#141822] hover:border-[#C24E0A]';

  const attribution = (
    <footer className={`mt-4 flex flex-wrap items-center justify-between gap-2 border-t pt-3 text-[12px] ${dark ? 'border-slate-700' : 'border-[#DFE3E8]'}`}>
      <span className={muted}>
        {t.poweredBy}{' '}
        <a
          href={`${SITE_URL}/daily-quiz?utm_source=embed_widget&utm_medium=iframe`}
          target="_blank"
          rel="noopener noreferrer"
          className="font-black text-[#C24E0A] hover:underline"
        >
          RailwayPrep PRO
        </a>{' '}
        · railwayprep.com
      </span>
      <a
        href={`${SITE_URL}/mock-tests?utm_source=embed_widget&utm_medium=iframe`}
        target="_blank"
        rel="noopener noreferrer"
        className={`font-bold hover:underline ${dark ? 'text-teal-300' : 'text-[#1D6FB8]'}`}
      >
        {t.freeMocks}
      </a>
    </footer>
  );

  const header = (
    <header className="flex items-center gap-2.5">
      <img src="/logo.webp" alt="RailwayPrep PRO logo" width="34" height="34" className="h-[34px] w-[34px] rounded-lg object-cover" />
      <div className="min-w-0">
        <p className="truncate text-[15px] font-black leading-tight">{t.heading}</p>
        <p className={`truncate text-[12px] ${muted}`}>
          {new Date().toLocaleDateString(lang === 'hi' ? 'hi-IN' : 'en-IN', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'Asia/Kolkata' })}
          {quiz?.subject ? ` · ${quiz.subject}` : ''}
        </p>
      </div>
    </header>
  );

  if (!questions.length) {
    return (
      <div ref={rootRef} className={`mx-auto w-full max-w-[640px] rounded-2xl border p-4 sm:p-5 ${shell}`}>
        {header}
        <p className="mt-4 text-sm leading-relaxed">{t.noQuiz}</p>
        <a
          href={`${SITE_URL}/mock-tests?utm_source=embed_widget&utm_medium=iframe`}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-3 inline-block rounded-lg bg-[#C24E0A] px-4 py-2.5 text-sm font-black text-white"
        >
          {t.freeMocks}
        </a>
        {attribution}
      </div>
    );
  }

  const finished = started && index >= questions.length;
  const correctTotal = answers.filter(Boolean).length;
  const current = questions[Math.min(index, questions.length - 1)];
  const questionText = current.question?.[lang] || current.question?.en || '';
  const options = current.options?.[lang] || current.options?.en || [];

  const choose = (i) => {
    if (selected !== null) return;
    setSelected(i);
    setAnswers((prev) => [...prev, i === current.correctIndex]);
  };
  const next = () => { setSelected(null); setIndex((i) => i + 1); };
  const restart = () => { setStarted(false); setIndex(0); setSelected(null); setAnswers([]); };

  const shareText = lang === 'hi'
    ? `मैंने आज की रेलवे दैनिक प्रश्नोत्तरी में ${correctTotal}/${questions.length} अंक प्राप्त किए। आप भी प्रयास करें:`
    : `I scored ${correctTotal}/${questions.length} in today\u2019s Railway Daily Quiz. Try it yourself:`;

  return (
    <div ref={rootRef} className={`mx-auto w-full max-w-[640px] rounded-2xl border p-4 sm:p-5 ${shell}`}>
      {header}

      {!started && (
        <div className="mt-4">
          <p className="text-sm leading-relaxed">{t.intro(quiz?.subject || 'railway exam')}</p>
          <button
            type="button"
            onClick={() => setStarted(true)}
            className="mt-3 w-full rounded-lg bg-[#C24E0A] px-4 py-3 text-sm font-black text-white hover:bg-[#B34A08] sm:w-auto"
          >
            {t.start}
          </button>
        </div>
      )}

      {started && !finished && (
        <div className="mt-4">
          <div className="flex items-center justify-between gap-3">
            <p className={`text-[12px] font-bold ${muted}`}>{t.questionOf(index + 1, questions.length)}</p>
            <div className={`h-1.5 w-32 overflow-hidden rounded-full ${dark ? 'bg-slate-800' : 'bg-[#E8EDF1]'}`} aria-hidden="true">
              <div className="h-full bg-[#C24E0A]" style={{ width: `${((index + (selected !== null ? 1 : 0)) / questions.length) * 100}%` }} />
            </div>
          </div>
          <p className="mt-2 text-[15px] font-bold leading-relaxed">{questionText}</p>
          <div className="mt-3 grid gap-2">
            {options.map((option, i) => {
              const isCorrect = i === current.correctIndex;
              const isChosen = i === selected;
              let cls = optionBase;
              if (selected !== null && isCorrect) cls = 'border-emerald-500 bg-emerald-500/10';
              else if (selected !== null && isChosen) cls = 'border-rose-500 bg-rose-500/10';
              return (
                <button
                  key={i}
                  type="button"
                  onClick={() => choose(i)}
                  disabled={selected !== null}
                  className={`rounded-lg border px-3.5 py-2.5 text-left text-sm font-semibold transition-colors ${cls}`}
                >
                  <span className="mr-2 font-black text-[#C24E0A]">{'ABCD'[i]}.</span>
                  {option}
                  {selected !== null && isCorrect ? ' ✓' : ''}
                  {selected !== null && isChosen && !isCorrect ? ' ✗' : ''}
                </button>
              );
            })}
          </div>
          {selected !== null && (
            <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
              <p className={`text-sm font-bold ${selected === current.correctIndex ? 'text-emerald-600' : 'text-rose-600'}`} role="status">
                {selected === current.correctIndex ? t.correct : `${t.incorrect} ${t.correctAnswerIs}`}
              </p>
              <button
                type="button"
                onClick={next}
                className="rounded-lg bg-[#102A43] px-4 py-2.5 text-sm font-black text-white hover:bg-[#0D2238]"
              >
                {index + 1 === questions.length ? t.seeResult : t.next}
              </button>
            </div>
          )}
        </div>
      )}

      {finished && (
        <div className="mt-4 text-center">
          <p className={`text-[12px] font-bold uppercase tracking-wide ${muted}`}>{t.yourScore}</p>
          <p className="mt-1 text-4xl font-black tabular-nums">
            {correctTotal}<span className={`text-xl ${muted}`}> / {questions.length}</span>
          </p>
          <p className={`mt-1 text-sm ${muted}`}>
            {t.accuracy}: {Math.round((correctTotal / questions.length) * 100)}% · {correctTotal} {t.correctCount}
          </p>
          <div className="mt-4 flex flex-wrap justify-center gap-2">
            <a
              href={`${SITE_URL}/daily-quiz?utm_source=embed_widget&utm_medium=iframe`}
              target="_blank"
              rel="noopener noreferrer"
              className="rounded-lg bg-[#C24E0A] px-4 py-2.5 text-sm font-black text-white hover:bg-[#B34A08]"
            >
              {t.fullQuiz}
            </a>
            <button
              type="button"
              onClick={restart}
              className={`rounded-lg border px-4 py-2.5 text-sm font-bold ${dark ? 'border-slate-600' : 'border-[#C3CCD4]'}`}
            >
              {t.playAgain}
            </button>
            <a
              href={`https://wa.me/?text=${encodeURIComponent(`${shareText} ${SITE_URL}/daily-quiz`)}`}
              target="_blank"
              rel="noopener noreferrer"
              className="rounded-lg bg-emerald-600 px-4 py-2.5 text-sm font-black text-white hover:bg-emerald-700"
            >
              WhatsApp
            </a>
            <a
              href={`https://t.me/share/url?url=${encodeURIComponent(`${SITE_URL}/daily-quiz`)}&text=${encodeURIComponent(shareText)}`}
              target="_blank"
              rel="noopener noreferrer"
              className="rounded-lg bg-sky-600 px-4 py-2.5 text-sm font-black text-white hover:bg-sky-700"
            >
              Telegram
            </a>
          </div>
        </div>
      )}

      {attribution}
    </div>
  );
}
