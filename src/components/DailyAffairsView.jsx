import React, { useEffect, useMemo, useState } from 'react';
import { Newspaper, CheckCircle2, XCircle, ArrowRight, Calendar, Zap, Archive, ClipboardList, Layers, Target, TrainFront } from 'lucide-react';
import { ServiceHub, ServiceBackBar } from './ServiceHub';
import { getCurrentAffairsEntries, formatEntryDate } from '../data/currentAffairsData';
import { getVisibleDailyQuizzes } from '../data/dailyQuizzesData';
import { MONETIZATION_CONFIG } from '../config/monetizationConfig';
import { trackEvent } from '../utils/googleServices';
import AiInlineActionCard from './AiInlineActionCard';
import TelegramCta from './TelegramCta';
import CmsPublished from './CmsPublished';
import { parseCmsAffairsPayload } from '../utils/cmsBridge';

export default function DailyAffairsView({
  user = null,
  onOpenAuth = null,
  onOpenPassPro = null,
  onOpenDailyQuiz,
  onStartMock,
  onNavigateTab = null,
  lang = 'en',
}) {
  const hi = lang === 'hi';
  const [cmsEntries, setCmsEntries] = useState([]);
  useEffect(() => {
    let alive = true;
    import('../lib/supabaseClient')
      .then(({ supabase }) =>
        supabase
          .from('cms_content')
          .select('id,kind,title,body,publish_date,updated_at')
          .eq('status', 'published')
          .eq('kind', 'current_affairs')
          .order('updated_at', { ascending: false })
          .limit(15)
      )
      .then(({ data }) => {
        if (!alive) return;
        setCmsEntries((data || []).map(parseCmsAffairsPayload).filter(Boolean));
      })
      .catch(() => {});
    return () => { alive = false; };
  }, []);
  const entries = useMemo(() => [...cmsEntries, ...getCurrentAffairsEntries()], [cmsEntries]);
  const todayIso = new Date().toLocaleDateString('en-CA', { timeZone: 'Asia/Kolkata' });
  const hasTodayEntry = entries.some((e) => e.date === todayIso);
  const todayLabel = new Date().toLocaleDateString(hi ? 'hi-IN' : 'en-IN', {
    day: 'numeric', month: 'long', year: 'numeric', timeZone: 'Asia/Kolkata',
  });
  const nav = (e, route) => {
    if (!onNavigateTab) {
      if (e.currentTarget?.tagName === 'BUTTON') window.location.assign(`/${route}`);
      return;
    }
    e.preventDefault();
    onNavigateTab(route);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };
  const [selectedTag, setSelectedTag] = useState('All');
  // Hub landing first; a tile opens exactly one section with a back bar.
  const [section, setSection] = useState(null); // 'today' | 'quiz' | 'practice' | 'archive' | 'railway' | 'topics' | 'more'
  const openSection = (next) => {
    setNestedMonth(null);
    setNestedCapsule(null);
    setTopicOpen(false);
    setSection(next);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };
  const [quizAnswers, setQuizAnswers] = useState({});
  // Nested depth: a month / topic / capsule tile opens exactly that item.
  const [nestedMonth, setNestedMonth] = useState(null);
  const [nestedCapsule, setNestedCapsule] = useState(null);
  const [topicOpen, setTopicOpen] = useState(false);

  const tags = ['All', ...new Set(entries.map((c) => c.tag))];
  const visibleCapsules = entries.filter((c) =>
    selectedTag === 'All' ? true : c.tag === selectedTag
  );

  // Extract 5 bilingual practice MCQs from today's visible quiz pool
  // (dated set for today first; future-dated sets stay hidden).
  const quickMcqs = useMemo(() => {
    const out = [];
    for (const qz of getVisibleDailyQuizzes()) {
      for (const item of qz.questions || []) {
        out.push({ quizTitle: qz.title, ...item });
        if (out.length >= 5) return out;
      }
    }
    return out;
  }, []);

  const handlePickMcq = (qIdx, optIdx, correctIdx) => {
    if (quizAnswers[qIdx] !== undefined) return;
    setQuizAnswers((prev) => ({ ...prev, [qIdx]: optIdx }));
    trackEvent('current_affairs_quiz_answer', {
      question_index: qIdx,
      is_correct: optIdx === correctIdx,
    });
  };

  const { community } = MONETIZATION_CONFIG;
  const featuredQuiz = getVisibleDailyQuizzes()[0] || null;

  const datedEntries = entries.filter((e) => e.date);
  const todayEntries = entries.filter((e) => e.date === todayIso);
  const latestDated = datedEntries[0] || null;
  const railwayEntries = entries.filter((e) => /railway/i.test(e.tag || ''));
  const archiveMonths = datedEntries.reduce((groups, entry) => {
    const label = new Date(`${entry.date}T00:00:00+05:30`).toLocaleDateString(hi ? 'hi-IN' : 'en-IN', {
      month: 'long', year: 'numeric', timeZone: 'Asia/Kolkata',
    });
    const group = groups.find((g) => g.label === label);
    if (group) group.entries.push(entry);
    else groups.push({ label, entries: [entry] });
    return groups;
  }, []);

  const renderCapsule = (cap) => (
    <article
      key={cap.id}
      className="min-w-0 p-5 sm:p-6 rounded-2xl bg-white border border-[#DFE3E8] shadow-[0_1px_3px_rgba(16,42,67,0.07),0_4px_14px_rgba(16,42,67,0.04)] space-y-4"
    >
      <div className="flex flex-wrap items-center justify-between gap-x-2 gap-y-1.5">
        <span className="px-2.5 py-0.5 rounded-full bg-[#DCEBFA] text-[#102A43] text-[10px] font-black uppercase tracking-wide">
          {cap.tag}
        </span>
        <span className="text-[11px] font-bold text-[#5B6570] text-right break-words">{cap.date ? formatEntryDate(cap, lang) : (hi ? `रिवीज़न कैप्सूल · ${cap.dateLabel}` : `Revision capsule · ${cap.dateLabel}`)}</span>
      </div>
      <div>
        <h2 className="text-[17px] sm:text-lg font-bold text-[#102A43] leading-snug break-words">{hi ? cap.titleHi : cap.titleEn}</h2>
        <p className="text-[13px] text-[#5B6570] font-medium mt-1 leading-relaxed break-words">{hi ? cap.titleEn : cap.titleHi}</p>
      </div>
      <ul className="space-y-2.5 text-[13px] text-[#1C2733] leading-relaxed">
        {(hi && cap.pointsHi?.length ? cap.pointsHi : cap.points).map((pt, i) => (
          <li key={i} className="flex items-start gap-2.5">
            <span className="text-[#C24E0A] font-black shrink-0" aria-hidden="true">•</span>
            <span className="min-w-0 break-words">{pt}</span>
          </li>
        ))}
      </ul>
      <AiInlineActionCard
        title="AI Expected Exam Angle"
        buttonLabel="Expected 1-Mark MCQ"
        payloadBuilder={() => ({
          mode: 'concept_help',
          topic: `Current Affairs: ${cap.tag}`,
          conceptTitle: cap.titleEn,
          conceptSnippet: (cap.points || []).join(' | '),
        })}
        user={user}
        onOpenAuth={onOpenAuth}
        onOpenPassPro={onOpenPassPro}
        compact
      />
    </article>
  );

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-10 space-y-7 sm:space-y-9">
      <CmsPublished kinds={['current_affairs', 'notification']} />
      {/* Header — Option A light premium */}
      <div>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="flex items-center gap-2 text-[15px] font-bold text-[#102A43]">
            <Calendar className="w-5 h-5 text-[#5B6570]" aria-hidden="true" />
            {hi ? 'आज' : 'Today'} · {todayLabel}
          </p>
          <div className="flex items-center rounded-full bg-white border border-[#DFE3E8] p-1 shadow-[0_1px_3px_rgba(16,42,67,0.07)]" role="group" aria-label="Language">
            <a
              href="/hi/current-affairs"
              onClick={(e) => nav(e, 'hi/current-affairs')}
              aria-current={hi ? 'true' : undefined}
              className={`px-4 py-1.5 rounded-full text-sm font-bold ${hi ? 'bg-[#102A43] text-white' : 'text-[#5B6570] hover:text-[#102A43]'}`}
            >
              हिंदी
            </a>
            <a
              href="/current-affairs"
              onClick={(e) => nav(e, 'current-affairs')}
              aria-current={!hi ? 'true' : undefined}
              className={`px-4 py-1.5 rounded-full text-sm font-bold ${!hi ? 'bg-[#102A43] text-white' : 'text-[#5B6570] hover:text-[#102A43]'}`}
            >
              English
            </a>
          </div>
        </div>

        <h1 className="font-display text-[26px] leading-tight sm:text-4xl font-extrabold text-[#102A43] tracking-tight break-words mt-5">
          {hi ? `रेलवे करंट अफेयर्स — ${todayLabel}` : `Railway Current Affairs — ${todayLabel}`}
        </h1>
        <p className="text-sm text-[#5B6570] mt-2 max-w-3xl leading-relaxed">
          {hi
            ? 'RRB NTPC, ALP, Group D व Technician के लिए रेल, विज्ञान, ISRO और संविधान के सबसे ज़रूरी रिवीज़न बुलेट्स + तुरंत 5 MCQ अभ्यास।'
            : 'High-yield GK revision bullets on railways, science, ISRO and the Constitution for RRB NTPC, ALP, Group D & Technician, plus instant 5-MCQ practice.'}
        </p>
      </div>

      {section === null ? (
        <ServiceHub
          title={hi ? 'सभी सेवाएँ' : 'All Services'}
          subtitle={hi ? 'आज के अफेयर्स, डेली क्विज़, अभ्यास या रिवीज़न कैप्सूल चुनें।' : "Choose today's affairs, the daily quiz, practice or revision capsules."}
          ariaLabel={hi ? 'करंट अफेयर्स सेवाएँ' : 'Current affairs services'}
          groups={[
            {
              label: hi ? 'आज' : 'Today',
              tiles: [
                {
                  icon: Newspaper, tint: 'bg-[#FFE3D3] text-[#C24E0A]',
                  title: hi ? 'आज के करंट अफेयर्स' : "Today's Affairs",
                  desc: hasTodayEntry
                    ? (hi ? `${todayLabel} का कैप्सूल` : `Capsule for ${todayLabel}`)
                    : latestDated
                      ? (hi ? `नवीनतम कैप्सूल · ${formatEntryDate(latestDated, lang)}` : `Latest capsule · ${formatEntryDate(latestDated, lang)}`)
                      : (hi ? 'हाई-यील्ड रिवीज़न कैप्सूल' : 'High-yield revision capsules'),
                  badge: hasTodayEntry ? (hi ? 'नया' : 'New') : undefined,
                  onClick: () => openSection('today'),
                },
                {
                  icon: Zap, tint: 'bg-[#EEF5FC] text-[#1D6FB8]',
                  title: hi ? 'डेली क्विज़' : 'Daily Quiz',
                  desc: featuredQuiz
                    ? (hi ? `${featuredQuiz.questionsCount} प्रश्न · ${featuredQuiz.durationMins} मिनट · मुफ़्त` : `${featuredQuiz.questionsCount} questions · ${featuredQuiz.durationMins} mins · free`)
                    : (hi ? 'आज का मुफ़्त क्विज़' : "Today's free quiz"),
                  badge: 'Free',
                  onClick: () => (onOpenDailyQuiz ? onOpenDailyQuiz() : openSection('quiz')),
                },
                {
                  icon: Target, tint: 'bg-[#EEF5FC] text-[#1D6FB8]',
                  title: hi ? '5-MCQ अभ्यास' : '5-MCQ Practice',
                  desc: hi ? 'विकल्प चुनते ही उत्तर व व्याख्या' : 'Instant answers and explanations',
                  onClick: () => openSection('practice'),
                },
              ],
            },
            {
              label: hi ? 'रिवीज़न कैप्सूल' : 'Revision Capsules',
              tiles: [
                {
                  icon: Archive, tint: 'bg-[#EEF5FC] text-[#1D6FB8]',
                  title: hi ? 'आर्काइव (महीने अनुसार)' : 'Archive by Month',
                  desc: hi ? `${datedEntries.length} दिनांकित कैप्सूल` : `${datedEntries.length} dated capsules`,
                  onClick: () => openSection('archive'),
                },
                {
                  icon: TrainFront, tint: 'bg-[#FFE3D3] text-[#C24E0A]',
                  title: hi ? 'रेलवे समाचार व GK' : 'Railway News & GK',
                  desc: hi ? `${railwayEntries.length} रेलवे कैप्सूल` : `${railwayEntries.length} railway capsules`,
                  onClick: () => openSection('railway'),
                },
                {
                  icon: Layers, tint: 'bg-[#EEF5FC] text-[#1D6FB8]',
                  title: hi ? 'विषय अनुसार सभी कैप्सूल' : 'All Capsules by Topic',
                  desc: hi ? `${tags.length - 1} विषय · ${entries.length} कैप्सूल` : `${tags.length - 1} topics · ${entries.length} capsules`,
                  onClick: () => openSection('topics'),
                },
              ],
            },
            {
              label: hi ? 'और अभ्यास' : 'More Practice',
              tiles: [
                {
                  icon: ClipboardList, tint: 'bg-[#EEF5FC] text-[#1D6FB8]',
                  title: hi ? 'मुफ़्त मॉक टेस्ट' : 'Free Mock Tests',
                  desc: hi ? 'CBT-पैटर्न रेलवे मॉक टेस्ट' : 'CBT-pattern railway mock tests',
                  onClick: (e) => nav(e, 'mock-tests'),
                },
                {
                  icon: Target, tint: 'bg-[#FFE3D3] text-[#C24E0A]',
                  title: hi ? 'और अभ्यास व Telegram' : 'More Practice & Telegram',
                  desc: hi ? 'PYQ लिंक और रोज़ का GK अपडेट' : 'PYQ links and the daily GK update',
                  onClick: () => openSection('more'),
                },
              ],
            },
          ]}
        />
      ) : (
        <ServiceBackBar
          title={section === 'today' ? (hi ? 'आज के करंट अफेयर्स' : "Today's Affairs") : section === 'quiz' || section === 'practice' ? (hi ? 'डेली क्विज़ अभ्यास' : 'Daily Quiz Practice') : section === 'archive' ? (hi ? 'आर्काइव (महीने अनुसार)' : 'Archive by Month') : section === 'railway' ? (hi ? 'रेलवे समाचार व GK' : 'Railway News & GK') : section === 'topics' ? (hi ? 'विषय अनुसार सभी कैप्सूल' : 'All Capsules by Topic') : (hi ? 'और अभ्यास' : 'More Practice')}
          backLabel={hi ? 'सभी सेवाएँ' : 'All Services'}
          onBack={() => openSection(null)}
        />
      )}

      {section === 'today' && (
        <div className="space-y-5">
          {!hasTodayEntry && (
            <p className="text-sm px-4 py-3 rounded-xl border border-[#F0C9A8] bg-[#FFF7EF] text-[#7A3E0A] leading-relaxed">
              {hi
                ? 'आज का नया कैप्सूल अभी जोड़ा नहीं गया है — नीचे नवीनतम कैप्सूल है। रोज़ के अपडेट Telegram चैनल पर मिलते हैं।'
                : "Today's new capsule has not been added yet — the latest capsule is below. Daily updates are posted on our Telegram channel."}
            </p>
          )}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            {(todayEntries.length ? todayEntries : latestDated ? [latestDated] : entries.slice(0, 1)).map((cap) => renderCapsule(cap))}
          </div>
        </div>
      )}

      {section === 'archive' && (
        <div className="space-y-5">
          {archiveMonths.length === 0 ? (
            <p className="text-sm text-[#5B6570]">{hi ? 'आर्काइव में अभी कोई दिनांकित कैप्सूल नहीं है।' : 'No dated capsules in the archive yet.'}</p>
          ) : nestedMonth ? (
            <>
              <ServiceBackBar backLabel={hi ? 'सभी महीने' : 'All Months'} title={nestedMonth.label} onBack={() => setNestedMonth(null)} />
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
                {nestedMonth.entries.map((cap) => renderCapsule(cap))}
              </div>
            </>
          ) : (
            <ServiceHub
              title={hi ? 'महीना चुनें' : 'Choose a Month'}
              subtitle={hi ? `${datedEntries.length} दिनांकित कैप्सूल` : `${datedEntries.length} dated capsules`}
              ariaLabel={hi ? 'आर्काइव महीने' : 'Archive months'}
              groups={[{ label: hi ? 'महीने' : 'Months', tiles: archiveMonths.map((group) => ({
                icon: Archive,
                tint: 'bg-[#EEF5FC] text-[#1D6FB8]',
                title: group.label,
                desc: hi ? `${group.entries.length} कैप्सूल` : `${group.entries.length} ${group.entries.length === 1 ? 'capsule' : 'capsules'}`,
                badge: String(group.entries.length),
                onClick: () => setNestedMonth(group),
              })) }]}
            />
          )}
        </div>
      )}

      {section === 'railway' && (
        nestedCapsule ? (
          <div className="space-y-5">
            <ServiceBackBar backLabel={hi ? 'रेलवे कैप्सूल' : 'Railway Capsules'} onBack={() => setNestedCapsule(null)} />
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">{renderCapsule(nestedCapsule)}</div>
          </div>
        ) : (
          <ServiceHub
            title={hi ? 'कैप्सूल चुनें' : 'Choose a Capsule'}
            ariaLabel="Revision capsules"
            groups={[{ label: 'Railway News & GK', tiles: railwayEntries.map((cap) => ({
              icon: Newspaper,
              tint: 'bg-[#EEF5FC] text-[#1D6FB8]',
              title: hi ? cap.titleHi : cap.titleEn,
              desc: `${cap.date ? formatEntryDate(cap, lang) : cap.dateLabel} · ${(cap.points || []).length} ${hi ? 'मुख्य बिंदु' : 'key points'}`,
              badge: cap.tag,
              onClick: () => setNestedCapsule(cap),
            })) }]}
          />
        )
      )}

      {section === 'quiz' && (
        <>
      {/* Daily Quiz card — real format from quiz data (10 questions, 10 minutes), free */}
      {featuredQuiz && (
        <div className="rounded-2xl bg-white border border-[#DFE3E8] border-l-4 border-l-[#C24E0A] shadow-[0_1px_3px_rgba(16,42,67,0.07),0_4px_14px_rgba(16,42,67,0.04)] p-5 sm:p-6">
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2.5">
                <h2 className="font-display text-[22px] sm:text-2xl font-extrabold text-[#102A43] tracking-tight">{hi ? 'डेली क्विज़' : 'Daily Quiz'}</h2>
                <span className="px-2.5 py-0.5 rounded-full bg-[#D9F2E3] text-[#1E7A46] text-[11px] font-black uppercase tracking-wide">Free</span>
              </div>
              <p className="text-sm font-semibold text-[#5B6570] mt-1">
                {featuredQuiz.questionsCount} {hi ? 'प्रश्न' : 'Questions'} · {featuredQuiz.durationMins} {hi ? 'मिनट' : 'Mins'}
              </p>
            </div>
            <Zap className="w-6 h-6 text-[#C24E0A] shrink-0 mt-1" aria-hidden="true" />
          </div>
          <button
            type="button"
            onClick={() => onOpenDailyQuiz?.()}
            className="mt-4 w-full min-h-[52px] rounded-xl bg-[#C24E0A] hover:bg-[#B34A08] text-white font-black text-[15px] flex items-center justify-center gap-2 cursor-pointer transition-colors"
          >
            <span>{hi ? 'डेली क्विज़ शुरू करें' : 'Start Daily Quiz'}</span>
            <ArrowRight className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>
      )}

        </>
      )}

      {section === 'topics' && (
        topicOpen ? (
          <div className="space-y-5">
            <ServiceBackBar backLabel={hi ? 'सभी विषय' : 'All Topics'} title={selectedTag === 'All' ? (hi ? 'सभी कैप्सूल' : 'All Capsules') : selectedTag} onBack={() => setTopicOpen(false)} />
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
              {visibleCapsules.map((cap) => renderCapsule(cap))}
            </div>
          </div>
        ) : (
          <ServiceHub
            title={hi ? 'विषय चुनें' : 'Choose a Topic'}
            subtitle={hi ? `${tags.length - 1} विषय · ${entries.length} कैप्सूल` : `${tags.length - 1} topics · ${entries.length} capsules`}
            ariaLabel={hi ? 'कैप्सूल विषय' : 'Capsule topics'}
            groups={[{ label: hi ? 'विषय' : 'Topics', tiles: tags.map((t) => {
              const count = t === 'All' ? entries.length : entries.filter((c) => c.tag === t).length;
              return {
                icon: Layers,
                tint: 'bg-[#EEF5FC] text-[#1D6FB8]',
                title: t === 'All' ? (hi ? 'सभी कैप्सूल' : 'All Capsules') : t,
                desc: hi ? `${count} रिवीज़न कैप्सूल` : `${count} revision ${count === 1 ? 'capsule' : 'capsules'}`,
                badge: String(count),
                onClick: () => { setSelectedTag(t); setTopicOpen(true); },
              };
            }) }]}
          />
        )
      )}

      {section === 'practice' && (
        <>
      {/* Quick 5 MCQ Practice */}
      <div className="rounded-2xl bg-white border border-[#DFE3E8] shadow-[0_1px_3px_rgba(16,42,67,0.07),0_4px_14px_rgba(16,42,67,0.04)] p-5 sm:p-8 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-lg sm:text-xl font-extrabold text-[#102A43] flex items-center gap-2">
              <Newspaper className="w-5 h-5 text-[#C24E0A] shrink-0" />
              <span className="min-w-0 break-words">Instant 5-Question Digest Practice</span>
            </h2>
            <p className="text-[13px] text-[#5B6570] mt-0.5">
              {hi ? 'विकल्प चुनते ही सही उत्तर व व्याख्या तुरंत देखें:' : 'Select an option to see the correct answer and explanation immediately.'}
            </p>
          </div>
          <button
            type="button"
            onClick={() => onOpenDailyQuiz?.()}
            className="min-h-[48px] w-full sm:w-auto justify-center px-5 py-2.5 rounded-xl bg-[#C24E0A] hover:bg-[#B34A08] text-white text-sm font-black cursor-pointer flex items-center gap-1.5 text-center transition-colors"
          >
            Full Daily Quizzes <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="space-y-4">
          {quickMcqs.map((q, qIdx) => {
            const picked = quizAnswers[qIdx];
            const answered = picked !== undefined;
            return (
              <div key={q.id || qIdx} className="min-w-0 p-4 sm:p-5 rounded-xl bg-[#F7F9FB] border border-[#DFE3E8] space-y-3">
                <div className="text-sm font-bold text-[#102A43] leading-relaxed break-words">
                  <span className="text-[#C24E0A] mr-1.5">Q.{qIdx + 1}</span>
                  {q.question?.en || q.question?.hi}
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                  {(q.options?.en || []).map((opt, optIdx) => {
                    const isCorrect = optIdx === q.correctIndex;
                    const isPicked = picked === optIdx;
                    let cls = 'bg-white border-[#DFE3E8] text-[#1C2733] hover:border-[#102A43]';
                    if (answered) {
                      if (isCorrect) cls = 'bg-[#EAF7EF] border-[#1E7A46] text-[#1E7A46] font-bold';
                      else if (isPicked) cls = 'bg-rose-50 border-[#B42318] text-[#B42318]';
                    }
                    return (
                      <button
                        key={optIdx}
                        type="button"
                        onClick={() => handlePickMcq(qIdx, optIdx, q.correctIndex)}
                        className={`min-h-[44px] p-3 rounded-xl border text-left text-[13px] flex items-center justify-between gap-2 cursor-pointer transition-colors ${cls}`}
                      >
                        <span className="min-w-0 break-words">
                          {String.fromCharCode(65 + optIdx)}. {opt}
                        </span>
                        {answered && isCorrect && <CheckCircle2 className="w-4 h-4 text-[#1E7A46] shrink-0" />}
                        {answered && isPicked && !isCorrect && <XCircle className="w-4 h-4 text-[#B42318] shrink-0" />}
                      </button>
                    );
                  })}
                </div>
                {answered && q.solution?.hi && (
                  <div className="text-[12px] leading-relaxed text-[#1C2733] bg-white border border-[#DFE3E8] p-3 rounded-xl break-words">
                    {q.solution.hi}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

        </>
      )}

      {section === 'more' && (
        <div className="space-y-5">
          <ServiceHub
            title={hi ? 'और अभ्यास चुनें' : 'Choose More Practice'}
            ariaLabel="More practice"
            groups={[
              { label: hi ? 'अभ्यास' : 'Practice', tiles: [
                { icon: Zap, tint: 'bg-[#FFE3D3] text-[#C24E0A]', title: hi ? 'डेली क्विज़' : 'Daily Quiz', desc: hi ? 'आज का मुफ़्त द्विभाषी क्विज़' : "Today's free bilingual quiz", badge: 'Free', onClick: (e) => nav(e, 'daily-quiz') },
                { icon: ClipboardList, tint: 'bg-[#EEF5FC] text-[#1D6FB8]', title: hi ? 'मुफ़्त मॉक टेस्ट' : 'Free Mock Tests', desc: hi ? 'CBT-पैटर्न रेलवे मॉक टेस्ट' : 'CBT-pattern railway mock tests', badge: 'Free', onClick: (e) => nav(e, 'mock-tests') },
              ]},
              { label: 'PYQs', tiles: [
                { icon: Target, tint: 'bg-[#EEF5FC] text-[#1D6FB8]', title: hi ? 'राजव्यवस्था PYQ' : 'Indian Polity PYQs', desc: hi ? 'विषय अनुसार पिछले वर्ष के प्रश्न' : 'Topic-wise previous-year questions', onClick: (e) => nav(e, 'pyq/indian-polity') },
                { icon: Target, tint: 'bg-[#FFE3D3] text-[#C24E0A]', title: hi ? 'पुरस्कार-खेल PYQ' : 'Awards & Sports PYQs', desc: hi ? 'विषय अनुसार पिछले वर्ष के प्रश्न' : 'Topic-wise previous-year questions', onClick: (e) => nav(e, 'pyq/awards-sports-books') },
              ]},
            ]}
          />
      {/* Telegram + Mock Footer CTA */}
      <div className="space-y-3">
        <TelegramCta
          placement="current-affairs"
          lang={lang}
          title={hi ? 'रोज़ सुबह Telegram पर GK कैप्सूल व क्विज़ पाएँ' : 'Get the GK capsule & quiz on Telegram every morning'}
          subtitle={`${community.telegramChannelName} · ${community.telegramAlertsChannelName}`}
        />
        <button
          type="button"
          onClick={() => onStartMock?.()}
          className="min-h-[48px] w-full sm:w-auto px-6 py-3 rounded-xl bg-[#C24E0A] hover:bg-[#B34A08] text-white font-black text-sm cursor-pointer text-center transition-colors"
        >
          Start Free CBT Mock
        </button>
      </div>
        </div>
      )}
    </div>
  );
}
