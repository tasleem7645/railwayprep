import React, { useEffect, useMemo, useRef, useState } from 'react';
import { SSC_JHT_DESCRIPTIVE_SETS } from '../data/sscJhtDescriptiveSets';

/**
 * SSC Junior Hindi Translator (JHT) Paper-II descriptive practice tool.
 *
 * 10 original RailwayPrep practice sets (not previous-year papers) in the
 * Paper-II pattern — Hindi -> English translation, English -> Hindi
 * translation, one Hindi essay and one English essay, 200 marks in
 * 2 hours — with a 120-minute countdown timer, per-section writing areas
 * with word counts, model answers hidden behind a confirm-then-reveal
 * step, and a rubric + self-check checklist for honest self-assessment.
 * Nothing is auto-marked: descriptive answers are checked by the student
 * against the model answer and rubric.
 *
 * Props: { onBack } — optional; when provided, a Back button is shown.
 * (Existing free tools navigate via onNavigateTab(route), but there is no
 * SSC JHT route yet, so the parent wires onBack to wherever it mounts.)
 */

// Styling conventions copied from FreeToolsContributionView (the existing
// typing / Stenographer dictation skill tools).
const card = 'rounded-2xl border border-[#E3EAF2] dark:border-[#252B3B] bg-white dark:bg-[#141822] shadow-[0_4px_18px_rgba(16,42,67,0.06)] p-5 space-y-4';
const inp = 'w-full rounded-xl border border-[#C9DCEC] dark:border-[#252B3B] bg-white dark:bg-[#141822] px-3 py-2.5 text-[#1C2733] dark:text-[#F8FAFC]';
const btnPrimary = 'px-4 py-2.5 rounded-xl bg-[#C24E0A] text-white font-black disabled:bg-[#D8DEE6] disabled:text-[#5B6570] disabled:cursor-not-allowed';
const btnGhost = 'px-3 py-2 rounded-lg border border-[#C9DCEC] text-[#102A43] text-sm font-bold disabled:opacity-50 disabled:cursor-not-allowed';
const passageBox = 'rounded-xl bg-[#EFF5FB] p-4 text-[#1C2733] leading-relaxed whitespace-pre-line';
const noticeBox = 'rounded-xl bg-[#FFF7F0] border border-[#F3C9A8] p-4 text-sm text-[#3D4A57] leading-relaxed';

const SECTIONS = [
  { key: 'hindiToEnglish', label: 'Hindi → English', short: 'Translation 1' },
  { key: 'englishToHindi', label: 'English → Hindi', short: 'Translation 2' },
  { key: 'essayHindi', label: 'Hindi Essay', short: 'Essay 1' },
  { key: 'essayEnglish', label: 'English Essay', short: 'Essay 2' },
];

const countWords = (text) => {
  const t = String(text || '').trim();
  return t ? t.split(/\s+/).filter(Boolean).length : 0;
};

const fmtClock = (totalSecs) => {
  const s = Math.max(0, totalSecs);
  const h = Math.floor(s / 3600);
  const m = String(Math.floor((s % 3600) / 60)).padStart(2, '0');
  const sec = String(s % 60).padStart(2, '0');
  return `${h}:${m}:${sec}`;
};

function Paragraphs({ text, lang }) {
  return (
    <div lang={lang} className="space-y-3">
      {String(text || '').split(/\n\s*\n/).filter(Boolean).map((para, i) => (
        <p key={i} className="leading-relaxed">{para}</p>
      ))}
    </div>
  );
}

export default function SscJhtDescriptiveToolView({ onBack = null }) {
  const [setId, setSetId] = useState(SSC_JHT_DESCRIPTIVE_SETS[0]?.id);
  const [section, setSection] = useState('hindiToEnglish');
  // Writing, reveals and checklist ticks are kept per set + section, so
  // switching sets or tabs never silently discards a student's work.
  const [answers, setAnswers] = useState({});
  const [revealed, setRevealed] = useState({});
  const [confirmKey, setConfirmKey] = useState(null);
  const [checks, setChecks] = useState({});

  const set = useMemo(
    () => SSC_JHT_DESCRIPTIVE_SETS.find((s) => s.id === setId) || SSC_JHT_DESCRIPTIVE_SETS[0],
    [setId],
  );
  const totalSecs = (set?.durationMin || 120) * 60;

  const [secondsLeft, setSecondsLeft] = useState(totalSecs);
  const [timerState, setTimerState] = useState('idle'); // idle | running | paused | done
  const endAtRef = useRef(null);

  useEffect(() => {
    if (timerState !== 'running') return undefined;
    const t = setInterval(() => {
      const remain = Math.round((endAtRef.current - Date.now()) / 1000);
      if (remain <= 0) {
        setSecondsLeft(0);
        setTimerState('done');
      } else {
        setSecondsLeft(remain);
      }
    }, 500);
    return () => clearInterval(t);
  }, [timerState]);

  const startTimer = () => {
    const from = secondsLeft > 0 ? secondsLeft : totalSecs;
    endAtRef.current = Date.now() + from * 1000;
    setSecondsLeft(from);
    setTimerState('running');
  };
  const pauseTimer = () => {
    setSecondsLeft(Math.max(0, Math.round((endAtRef.current - Date.now()) / 1000)));
    setTimerState('paused');
  };
  const resetTimer = () => {
    endAtRef.current = null;
    setSecondsLeft(totalSecs);
    setTimerState('idle');
  };

  const selectSet = (id) => {
    setSetId(id);
    setSection('hindiToEnglish');
    setConfirmKey(null);
    resetTimer();
  };

  if (!set) return null;
  const tasks = set.tasks || {};
  const keyFor = (secKey) => `${set.id}:${secKey}`;
  const answerFor = (secKey) => answers[keyFor(secKey)] || '';
  const setAnswer = (secKey, value) => setAnswers((prev) => ({ ...prev, [keyFor(secKey)]: value }));
  const totalWords = SECTIONS.reduce((sum, s) => sum + countWords(answerFor(s.key)), 0);
  const checkedCount = (set.selfCheck || []).filter((_, i) => checks[`${set.id}:check:${i}`]).length;
  const lowTime = timerState !== 'idle' && secondsLeft <= 600;

  const revealBlock = (secKey, heading, children) => {
    const k = keyFor(secKey);
    if (revealed[k]) {
      return (
        <div className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="font-black text-[#102A43]">{heading}</h3>
            <button type="button" className={btnGhost} onClick={() => setRevealed((p) => ({ ...p, [k]: false }))}>
              Hide model answer
            </button>
          </div>
          {children}
        </div>
      );
    }
    if (confirmKey === k) {
      return (
        <div className={noticeBox} role="alertdialog" aria-label="Confirm before showing the model answer">
          <p className="font-bold text-[#102A43]">Have you finished writing this section?</p>
          <p className="mt-1">
            In the real Paper-II there is no model answer to look at. Reveal it only after you have
            completed your own attempt, then compare honestly with the rubric below.
          </p>
          <div className="flex flex-wrap gap-2 mt-3">
            <button
              type="button"
              className={btnPrimary}
              onClick={() => { setRevealed((p) => ({ ...p, [k]: true })); setConfirmKey(null); }}
            >
              Yes, show model answer
            </button>
            <button type="button" className={btnGhost} onClick={() => setConfirmKey(null)}>
              Not yet, keep writing
            </button>
          </div>
        </div>
      );
    }
    return (
      <button type="button" className={btnPrimary} onClick={() => setConfirmKey(k)}>
        Show model answer
      </button>
    );
  };

  const writingArea = (secKey, { label, placeholder, lang, hint }) => {
    const words = countWords(answerFor(secKey));
    return (
      <div className="space-y-2">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <label htmlFor={`jht-write-${secKey}`} className="font-black text-[#102A43]">{label}</label>
          <span className="text-sm font-bold text-[#3D4A57]" aria-live="polite">
            {words} {words === 1 ? 'word' : 'words'}{hint ? ` · ${hint}` : ''}
          </span>
        </div>
        <textarea
          id={`jht-write-${secKey}`}
          lang={lang}
          rows={12}
          className={`${inp} leading-relaxed`}
          placeholder={placeholder}
          value={answerFor(secKey)}
          onChange={(e) => setAnswer(secKey, e.target.value)}
        />
      </div>
    );
  };

  const keyTermsTable = (terms, firstLang) => (
    <div className="space-y-2">
      <h4 className="font-black text-[#102A43]">Key terms</h4>
      <div className="overflow-x-auto rounded-xl border border-[#E3EAF2]">
        <table className="w-full text-sm">
          <thead>
            <tr className="bg-[#EFF5FB] text-left text-[#102A43]">
              <th className="px-3 py-2 font-black">{firstLang === 'hi' ? 'Hindi' : 'English'}</th>
              <th className="px-3 py-2 font-black">{firstLang === 'hi' ? 'English' : 'Hindi'}</th>
            </tr>
          </thead>
          <tbody>
            {(terms || []).map((term, i) => (
              <tr key={i} className="border-t border-[#E3EAF2]">
                <td lang={firstLang} className="px-3 py-2 text-[#1C2733]">{firstLang === 'hi' ? term.hi : term.en}</td>
                <td lang={firstLang === 'hi' ? 'en' : 'hi'} className="px-3 py-2 text-[#3D4A57]">{firstLang === 'hi' ? term.en : term.hi}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );

  const tipsList = (tips, lang) => (
    <div className={noticeBox}>
      <p className="font-black text-[#102A43]">{lang === 'hi' ? 'अनुवाद के लिए सुझाव' : 'Translation tips'}</p>
      <ul lang={lang} className="list-disc pl-5 mt-1 space-y-1">
        {(tips || []).map((tip, i) => <li key={i}>{tip}</li>)}
      </ul>
    </div>
  );

  const renderSection = () => {
    if (section === 'hindiToEnglish' || section === 'englishToHindi') {
      const isH2E = section === 'hindiToEnglish';
      const task = tasks[section] || {};
      const passage = isH2E ? task.passageHi : task.passageEn;
      const model = isH2E ? task.modelTranslationEn : task.modelTranslationHi;
      return (
        <div className="space-y-4">
          <div className="space-y-2">
            <h3 className="font-black text-[#102A43]">
              {isH2E ? 'Translate this Hindi passage into English' : 'Translate this English passage into Hindi'}
            </h3>
            <div className={passageBox}>
              <Paragraphs text={passage} lang={isH2E ? 'hi' : 'en'} />
            </div>
            <p className="text-xs font-bold text-[#5B6570]">Passage: {countWords(passage)} words</p>
          </div>
          {tipsList(task.tips, isH2E ? 'en' : 'hi')}
          {writingArea(section, {
            label: isH2E ? 'Your English translation' : 'आपका हिंदी अनुवाद',
            placeholder: isH2E
              ? 'Write your English translation here. Translate the meaning faithfully, paragraph by paragraph…'
              : 'अपना हिंदी अनुवाद यहाँ लिखें। मूल भाव को यथावत रखते हुए अनुच्छेद-दर-अनुच्छेद अनुवाद करें…',
            lang: isH2E ? 'en' : 'hi',
            hint: `passage ${countWords(passage)} words`,
          })}
          {revealBlock(section, isH2E ? 'Model translation (English)' : 'आदर्श अनुवाद (हिंदी)', (
            <div className="space-y-4">
              <div className="rounded-xl border border-[#F3C9A8] bg-[#FFF7F0] p-4 text-[#1C2733]">
                <Paragraphs text={model} lang={isH2E ? 'en' : 'hi'} />
              </div>
              {keyTermsTable(task.keyTerms, isH2E ? 'hi' : 'en')}
            </div>
          ))}
        </div>
      );
    }

    const isHindiEssay = section === 'essayHindi';
    const task = tasks[section] || {};
    const outline = isHindiEssay ? task.outlineHi : task.outlineEn;
    const words = countWords(answerFor(section));
    const limitHint = task.wordLimit ? `target ${task.wordLimit}` : '';
    const limitState = words === 0 ? '' : words < 250 ? ' — below the limit, develop your points further'
      : words > 300 ? ' — above the limit, trim repetition' : ' — within the limit';
    return (
      <div className="space-y-4">
        <div className="space-y-2">
          <h3 className="font-black text-[#102A43]">{isHindiEssay ? 'Write an essay in Hindi' : 'Write an essay in English'}</h3>
          <div className={passageBox}>
            <p lang={isHindiEssay ? 'hi' : 'en'} className="text-lg font-black text-[#102A43]">
              {isHindiEssay ? task.topicHi : task.topicEn}
            </p>
            <p lang={isHindiEssay ? 'en' : 'hi'} className="text-sm text-[#3D4A57] mt-1">
              {isHindiEssay ? task.topicEn : task.topicHi}
            </p>
            {task.wordLimit && (
              <p className="text-xs font-bold tracking-wider text-[#B34A08] mt-2">WORD LIMIT: {task.wordLimit.toUpperCase()}</p>
            )}
          </div>
        </div>
        {writingArea(section, {
          label: isHindiEssay ? 'आपका हिंदी निबंध' : 'Your English essay',
          placeholder: isHindiEssay
            ? 'अपना निबंध यहाँ लिखें — प्रस्तावना, मुख्य अनुच्छेद और निष्कर्ष के साथ…'
            : 'Write your essay here — introduction, developed body paragraphs and a conclusion…',
          lang: isHindiEssay ? 'hi' : 'en',
          hint: `${limitHint}${limitState}`,
        })}
        {revealBlock(section, isHindiEssay ? 'Suggested outline (Hindi)' : 'Suggested outline (English)', (
          <div className="rounded-xl border border-[#F3C9A8] bg-[#FFF7F0] p-4">
            <ol lang={isHindiEssay ? 'hi' : 'en'} className="list-decimal pl-5 space-y-1.5 text-[#1C2733] leading-relaxed">
              {(outline || []).map((point, i) => <li key={i}>{point}</li>)}
            </ol>
            <p className="text-sm text-[#3D4A57] mt-3">
              This is a suggested structure, not the only correct one — check that your essay covers the
              topic with a clear introduction, developed body paragraphs and a conclusion.
            </p>
          </div>
        ))}
      </div>
    );
  };

  const rubricColumn = (title, items) => (
    <div className="space-y-2">
      <h3 className="font-black text-[#102A43]">{title}</h3>
      <ul className="space-y-2">
        {(items || []).map((item, i) => (
          <li key={i} className="rounded-xl bg-[#EFF5FB] p-3 text-sm">
            <span className="font-black text-[#102A43]">{item.criterion}: </span>
            <span className="text-[#3D4A57]">{item.descriptor}</span>
          </li>
        ))}
      </ul>
    </div>
  );

  return (
    <main className="max-w-5xl mx-auto px-4 sm:px-6 py-8 space-y-6">
      <header className="space-y-2">
        <p className="text-xs font-bold tracking-wider text-[#B34A08]">SSC JHT PAPER-II • DESCRIPTIVE PRACTICE • FREE TOOL</p>
        <h1 className="text-3xl sm:text-4xl font-black text-[#102A43]">SSC JHT Descriptive Practice Tool</h1>
        <p className="text-[#3D4A57] text-sm leading-relaxed">
          Practise the descriptive Paper-II pattern — translation both ways plus one Hindi and one English
          essay — under a {set.durationMin || 120}-minute timer, then compare your writing with the model
          answer and rubric. Nothing here is auto-marked; honest self-checking is the practice.
        </p>
        <p className="inline-block rounded-full bg-[#FFF3EC] border border-[#F3C9A8] px-3 py-1 text-xs font-bold tracking-wide text-[#B34A08]">
          RAILWAYPREP PRACTICE SET — NOT A PREVIOUS-YEAR PAPER
        </p>
        {onBack && (
          <div>
            <button type="button" className={btnGhost} onClick={onBack}>← Back</button>
          </div>
        )}
      </header>

      <section className={noticeBox} aria-label="Paper-II pattern">
        <p className="font-black text-[#102A43]">Paper-II pattern: {set.totalMarks || 200} marks · {set.durationMin || 120} minutes (2 hours)</p>
        <p className="mt-1">
          One Hindi passage to translate into English, one English passage to translate into Hindi, and two
          essays — one in Hindi and one in English. Every set below follows this pattern with original
          RailwayPrep passages and topics; these are practice sets, not previous-year papers, and no official
          SSC question is reproduced.
        </p>
      </section>

      <section className={card} aria-label="Choose a practice set">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h2 className="text-xl font-black text-[#102A43]">Choose a practice set</h2>
          <span className="text-sm font-bold text-[#3D4A57]">{SSC_JHT_DESCRIPTIVE_SETS.length} sets · {set.totalMarks || 200} marks · {set.durationMin || 120} minutes each</span>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2" role="group" aria-label="Practice sets">
          {SSC_JHT_DESCRIPTIVE_SETS.map((s) => (
            <button
              key={s.id}
              type="button"
              onClick={() => selectSet(s.id)}
              aria-pressed={s.id === set.id}
              className={`px-3 py-2.5 rounded-xl border text-sm font-bold text-left ${s.id === set.id ? 'border-[#C24E0A] bg-[#FFF3EC] text-[#102A43] dark:text-[#F8FAFC]' : 'border-[#C9DCEC] dark:border-[#252B3B] bg-white dark:bg-[#141822] text-[#3D4A57] dark:text-[#CBD5E1]'}`}
            >
              {s.title}
            </button>
          ))}
        </div>
        <p className="text-xs font-bold text-[#5B6570]">
          {set.label || 'RailwayPrep Practice Set (not a previous-year paper)'} · Switching sets resets the
          timer; your writing in each set is kept while this page stays open.
        </p>
      </section>

      <div className="sticky top-14 sm:top-16 z-20 -mx-1 px-1 py-2 bg-[#F5F8FC]/95 backdrop-blur-md space-y-2">
        <section className={`${card} !p-4`} aria-label="Timer">
          <div className="flex flex-wrap items-center gap-3">
            <div className="min-w-[7.5rem]">
              <p className="text-xs font-bold tracking-wider text-[#B34A08]">TIME LEFT</p>
              <p className={`text-3xl font-black tabular-nums ${lowTime ? 'text-red-600' : 'text-[#102A43]'}`} aria-live="polite">
                {fmtClock(secondsLeft)}
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              {timerState !== 'running' ? (
                <button type="button" className={btnPrimary} onClick={startTimer}>
                  {timerState === 'paused' ? 'Resume timer' : timerState === 'done' ? 'Restart timer' : 'Start timer'}
                </button>
              ) : (
                <button type="button" className={btnPrimary} onClick={pauseTimer}>Pause timer</button>
              )}
              <button type="button" className={btnGhost} onClick={resetTimer} disabled={timerState === 'idle' && secondsLeft === totalSecs}>
                Reset
              </button>
            </div>
            <p className="text-sm font-bold text-[#3D4A57]">
              {set.title} · {totalWords} {totalWords === 1 ? 'word' : 'words'} written across all 4 sections
            </p>
          </div>
          <div className="h-2.5 rounded-full bg-[#E3EAF2] overflow-hidden" role="progressbar" aria-valuemin={0} aria-valuemax={100}
            aria-valuenow={Math.round((100 * (totalSecs - secondsLeft)) / totalSecs)} aria-label="Time used">
            <div className="h-full bg-[#C24E0A] rounded-full transition-[width] duration-500"
              style={{ width: `${(100 * (totalSecs - secondsLeft)) / totalSecs}%` }} />
          </div>
          {timerState === 'done' && (
            <p className="rounded-xl bg-[#FFF7F0] border border-[#F3C9A8] p-3 text-sm font-bold text-[#102A43]" role="alert">
              Time up — {set.durationMin || 120} minutes are over. In the real exam the paper would be collected
              now. You can keep writing here for practice, but first note honestly how much was finished in time,
              then reveal the model answers and complete the self-check below.
            </p>
          )}
          {timerState === 'paused' && (
            <p className="text-xs font-bold text-[#5B6570]">Timer paused. The real Paper-II does not pause — resume as soon as you can.</p>
          )}
        </section>

        <nav className="grid grid-cols-2 sm:grid-cols-4 gap-2" role="tablist" aria-label="Paper-II sections">
          {SECTIONS.map((s) => {
            const words = countWords(answerFor(s.key));
            const active = section === s.key;
            return (
              <button
                key={s.key}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => { setSection(s.key); setConfirmKey(null); }}
                className={`px-3 py-2.5 rounded-xl border text-sm font-bold text-left ${active ? 'border-[#C24E0A] bg-[#C24E0A] text-white' : 'border-[#C9DCEC] dark:border-[#252B3B] bg-white dark:bg-[#141822] text-[#3D4A57] dark:text-[#CBD5E1]'}`}
              >
                <span className="block text-[11px] font-bold tracking-wider opacity-80">{s.short.toUpperCase()}</span>
                {s.label}
                <span className="block text-xs font-bold opacity-80">{words} {words === 1 ? 'word' : 'words'}</span>
              </button>
            );
          })}
        </nav>
      </div>

      <section className={card} aria-label={SECTIONS.find((s) => s.key === section)?.label}>
        {renderSection()}
      </section>

      <section className={card} aria-label="Marking rubric and self-check">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h2 className="text-xl font-black text-[#102A43]">Marking rubric &amp; self-check</h2>
          <span className="text-sm font-bold text-[#3D4A57]">{checkedCount}/{(set.selfCheck || []).length} checked</span>
        </div>
        <p className="text-sm text-[#3D4A57] leading-relaxed">
          After revealing the model answers, judge your own writing against this rubric — the same qualities an
          examiner rewards — and tick each self-check point only when it is honestly true.
        </p>
        <div className="grid sm:grid-cols-2 gap-4">
          {rubricColumn('Translation rubric', set.rubric?.translation)}
          {rubricColumn('Essay rubric', set.rubric?.essay)}
        </div>
        <div className="space-y-2">
          <h3 className="font-black text-[#102A43]">Self-check checklist</h3>
          <ul className="space-y-2">
            {(set.selfCheck || []).map((item, i) => {
              const k = `${set.id}:check:${i}`;
              return (
                <li key={i}>
                  <label className="flex items-start gap-3 rounded-xl border border-[#E3EAF2] dark:border-[#252B3B] bg-white dark:bg-[#141822] p-3 text-sm text-[#3D4A57] dark:text-[#CBD5E1] cursor-pointer">
                    <input
                      type="checkbox"
                      className="mt-0.5 h-5 w-5 shrink-0 accent-[#C24E0A]"
                      checked={Boolean(checks[k])}
                      onChange={(e) => setChecks((p) => ({ ...p, [k]: e.target.checked }))}
                    />
                    <span className={checks[k] ? 'line-through opacity-70' : ''}>{item}</span>
                  </label>
                </li>
              );
            })}
          </ul>
          {checkedCount === (set.selfCheck || []).length && checkedCount > 0 && (
            <p className="rounded-xl bg-[#EFF5FB] p-3 text-sm font-bold text-[#102A43]">
              Self-check complete for {set.title}. Pick another set above and repeat under the timer —
              consistency across sets is what builds Paper-II speed and accuracy.
            </p>
          )}
        </div>
      </section>

      <p className="text-xs text-[#5B6570] leading-relaxed">
        {set.label || 'RailwayPrep Practice Set (not a previous-year paper)'} · Passages, topics, model
        translations and outlines are written by RailwayPrep for practice. For the official Paper-II pattern,
        syllabus and notifications, always check ssc.gov.in.
      </p>
    </main>
  );
}
