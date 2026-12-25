import React, { useMemo, useState } from 'react';
import { MONETIZATION_CONFIG } from '../config/monetizationConfig';
import { pickEmbedQuiz } from './EmbedDailyQuiz';

// Reach-expansion pages:
// - /daily-quiz-widget (+ /hi/daily-quiz-widget): embed code for website owners
// - /telegram-daily-question (+ /hi/telegram-daily-question): daily question on Telegram
// Copy is professional English on English pages and Devanagari Hindi on Hindi pages.

const card = 'rounded-2xl border border-[#E3EAF2] dark:border-[#252B3B] bg-white dark:bg-[#141822] shadow-[0_4px_18px_rgba(16,42,67,0.06)] p-5 space-y-4';
const codeBox = 'w-full rounded-xl border border-[#E3EAF2] bg-[#F5F8FC] px-3 py-2.5 font-mono text-[12px] leading-relaxed text-[#102A43]';

function CopyBlock({ label, code, hi }) {
  const [copied, setCopied] = useState(false);
  const copy = async () => {
    try { await navigator.clipboard.writeText(code); } catch {}
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  };
  return (
    <div className="space-y-2">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-sm font-bold text-[#102A43]">{label}</p>
        <button
          type="button"
          onClick={copy}
          className="rounded-lg bg-[#C24E0A] px-3.5 py-2 text-[13px] font-black text-white hover:bg-[#B34A08]"
        >
          {copied ? (hi ? 'प्रतिलिपि हो गई ✓' : 'Copied ✓') : (hi ? 'कोड प्रतिलिपि करें' : 'Copy code')}
        </button>
      </div>
      <textarea readOnly rows={4} className={codeBox} value={code} onFocus={(e) => e.target.select()} aria-label={label} />
    </div>
  );
}

function embedCode({ width, height, lang, dark }) {
  const query = [lang === 'hi' ? 'lang=hi' : '', dark ? 'theme=dark' : ''].filter(Boolean).join('&');
  const src = `https://railwayprep.com/embed/daily-quiz${query ? `?${query}` : ''}`;
  return `<iframe src="${src}" width="${width}" height="${height}" style="border:0;max-width:100%" loading="lazy" title="Railway Daily Quiz by RailwayPrep PRO"></iframe>`;
}

function WidgetLanding({ lang, nav }) {
  const hi = lang === 'hi';
  const sizes = hi
    ? [
        ['प्रतिक्रियाशील (अनुशंसित) — पूरी चौड़ाई', embedCode({ width: '100%', height: 560, lang })],
        ['संकुचित — साइडबार / मोबाइल कॉलम (360 × 540)', embedCode({ width: 360, height: 540, lang })],
        ['चौड़ा — लेख के भीतर (728 × 500)', embedCode({ width: 728, height: 500, lang })],
        ['गहरा थीम (डार्क मोड वेबसाइटों के लिए)', embedCode({ width: '100%', height: 560, lang, dark: true })],
      ]
    : [
        ['Responsive (recommended) — full width', embedCode({ width: '100%', height: 560, lang })],
        ['Compact — sidebar / mobile column (360 × 540)', embedCode({ width: 360, height: 540, lang })],
        ['Wide — inside an article (728 × 500)', embedCode({ width: 728, height: 500, lang })],
        ['Dark theme — for dark-mode websites', embedCode({ width: '100%', height: 560, lang, dark: true })],
      ];

  const features = hi
    ? [
        'प्रतिदिन के नए प्रश्न: विज्ञान, गणित, तर्कशक्ति और सामान्य ज्ञान से पाँच प्रश्न, हर दिन स्वतः बदलते हैं।',
        'तत्काल परिणाम: विकल्प चुनते ही सही उत्तर दिखाई देता है; अंत में स्कोर और सटीकता भी मिलती है।',
        'कोई लॉगिन नहीं, कोई विज्ञापन नहीं: आपके पाठक बिना पंजीकरण के सीधे अभ्यास कर सकते हैं।',
        'मोबाइल अनुकूल: विजेट हर स्क्रीन आकार पर सही ढंग से प्रदर्शित होता है।',
        'हिंदी और अंग्रेज़ी: ऊपर दिए गए कोड में भाषा आपके पृष्ठ के अनुसार सेट है।',
      ]
    : [
        'Fresh questions every day: five questions from science, mathematics, reasoning and general awareness, updated automatically each day.',
        'Instant feedback: the correct answer is shown as soon as an option is selected, with a score and accuracy summary at the end.',
        'No login and no advertisements: your readers can practise immediately, without registering anywhere.',
        'Mobile friendly: the widget adapts to every screen size.',
        'Hindi and English: the code above is set to the language of this page.',
      ];

  const terms = hi
    ? [
        'विजेट निःशुल्क है। शर्त केवल यह है कि "RailwayPrep PRO" का श्रेय और railwayprep.com का लिंक विजेट में बना रहे — यह विजेट में पहले से शामिल है, कृपया इसे हटाएँ या छिपाएँ नहीं।',
        'प्रश्नों और उत्तरों में कोई परिवर्तन न करें, और यह न दर्शाएँ कि यह आधिकारिक RRB वेबसाइट है। RailwayPrep PRO एक स्वतंत्र अभ्यास मंच है।',
        'आप विजेट को अपनी वेबसाइट, ब्लॉग या शैक्षणिक पृष्ठ पर लगा सकते हैं। विजेट को किसी सशुल्क पाठ्यक्रम के भीतर पुनर्विक्रय करना अनुमत नहीं है।',
      ]
    : [
        'The widget is free to use. The only condition is that the "Powered by RailwayPrep PRO" credit and the railwayprep.com link remain visible — they are built into the widget, so please do not remove or hide them.',
        'Do not alter the questions or answers, and do not present the widget as an official RRB website. RailwayPrep PRO is an independent practice platform.',
        'You may place the widget on your website, blog or educational page. Reselling the widget inside a paid course is not permitted.',
      ];

  return (
    <div className="space-y-5">
      <section className={card}>
        <p className="text-[#3D4A57] leading-relaxed">
          {hi
            ? 'यदि आप रेलवे परीक्षा की तैयारी से जुड़ी वेबसाइट, ब्लॉग या शैक्षणिक पृष्ठ चलाते हैं, तो आप आज की दैनिक प्रश्नोत्तरी अपने पृष्ठ पर निःशुल्क लगा सकते हैं। नीचे दिया गया कोड प्रतिलिपि करके अपने पृष्ठ के HTML में चिपका दें — प्रश्न हर दिन स्वतः बदल जाएँगे, आपको कुछ भी अद्यतन नहीं करना होगा।'
            : 'If you run a website, blog or educational page for railway exam aspirants, you can add today\u2019s daily quiz to your page free of charge. Copy the code below and paste it into your page HTML — the questions update automatically every day, with nothing for you to maintain.'}
        </p>
        <ul className="list-disc space-y-1.5 pl-5 text-sm leading-relaxed text-[#3D4A57]">
          {features.map((f) => <li key={f}>{f}</li>)}
        </ul>
      </section>

      <section className={card}>
        <h2 className="text-lg font-black text-[#102A43]">{hi ? 'लाइव पूर्वावलोकन' : 'Live preview'}</h2>
        <p className="text-sm text-[#5B6570]">
          {hi
            ? 'यही विजेट आपकी वेबसाइट पर दिखाई देगा। आप यहाँ स्वयं प्रश्न हल करके देख सकते हैं।'
            : 'This is exactly what will appear on your website. You can attempt the questions here to try it.'}
        </p>
        <div className="rounded-2xl bg-[#F5F8FC] p-3">
          <iframe
            src={`/embed/daily-quiz${hi ? '?lang=hi' : ''}`}
            title={hi ? 'रेलवे दैनिक प्रश्नोत्तरी विजेट — पूर्वावलोकन' : 'Railway Daily Quiz widget — preview'}
            loading="lazy"
            className="h-[560px] w-full rounded-xl border-0 bg-white dark:bg-white"
          />
        </div>
      </section>

      <section className={card}>
        <h2 className="text-lg font-black text-[#102A43]">{hi ? 'एम्बेड कोड — आकार चुनें' : 'Embed code — choose a size'}</h2>
        <div className="space-y-5">
          {sizes.map(([label, code]) => <CopyBlock key={label} label={label} code={code} hi={hi} />)}
        </div>
        <p className="text-xs leading-relaxed text-[#5B6570]">
          {hi
            ? 'उन्नत उपयोगकर्ताओं के लिए: विजेट अपनी ऊँचाई आपके पृष्ठ को "railwayprep-embed-height" संदेश द्वारा भेजता है, जिससे आप iframe की ऊँचाई स्वतः समायोजित कर सकते हैं।'
            : 'For advanced users: the widget reports its height to your page through a "railwayprep-embed-height" message, so you can auto-resize the iframe if you wish.'}
        </p>
      </section>

      <section className={card}>
        <h2 className="text-lg font-black text-[#102A43]">{hi ? 'उपयोग की शर्तें (श्रेय)' : 'Terms of use (attribution)'}</h2>
        <ul className="list-disc space-y-1.5 pl-5 text-sm leading-relaxed text-[#3D4A57]">
          {terms.map((t) => <li key={t}>{t}</li>)}
        </ul>
        <div className="flex flex-wrap gap-2 pt-1">
          <button onClick={() => nav(hi ? 'hi/open-question-bank' : 'open-question-bank')} className="rounded-xl bg-[#C24E0A] px-4 py-2.5 font-black text-white">
            {hi ? 'खुला प्रश्न बैंक भी देखें' : 'See the Open Question Bank'}
          </button>
          <button onClick={() => nav(hi ? 'hi/tools/free-railway-tools' : 'tools/free-railway-tools')} className="rounded-xl border border-[#C9DCEC] px-4 py-2.5 font-bold text-[#102A43]">
            {hi ? 'मुफ़्त रेलवे टूल्स' : 'Free Railway Tools'}
          </button>
          <button onClick={() => nav(hi ? 'hi/telegram-daily-question' : 'telegram-daily-question')} className="rounded-xl border border-[#C9DCEC] px-4 py-2.5 font-bold text-[#102A43]">
            {hi ? 'Telegram पर दैनिक प्रश्न' : 'Daily Question on Telegram'}
          </button>
        </div>
      </section>
    </div>
  );
}

function TelegramDaily({ lang, nav }) {
  const hi = lang === 'hi';
  const { community } = MONETIZATION_CONFIG;
  const [revealed, setRevealed] = useState(false);
  const sample = useMemo(() => {
    const quiz = pickEmbedQuiz();
    const q = quiz?.questions?.[0];
    if (!q) return null;
    return {
      subject: quiz.subject,
      text: q.question?.[lang] || q.question?.en,
      options: q.options?.[lang] || q.options?.en || [],
      correctIndex: q.correctIndex,
    };
  }, [lang]);

  const schedule = hi
    ? [
        ['प्रातः 7:30', 'स्थैतिक सामान्य ज्ञान / विज्ञान कैप्सूल'],
        ['प्रातः 10:00 और सायं 6:00', 'द्विभाषी PYQ प्रश्नोत्तरी पोल — उत्तर चुनते ही समाधान दिखाई देता है'],
        ['दोपहर 1:30', 'सूत्र कार्ड (गणित / विज्ञान)'],
        ['सायं 8:00', 'समुदाय अभ्यास संदेश'],
        ['रात्रि 9:00', 'सुपर-3 त्वरित अभ्यास (गणित + विज्ञान + सामान्य ज्ञान)'],
      ]
    : [
        ['7:30 AM', 'Static general knowledge / science capsule'],
        ['10:00 AM and 6:00 PM', 'Bilingual PYQ quiz poll — the solution appears as soon as you answer'],
        ['1:30 PM', 'Formula card (mathematics / science)'],
        ['8:00 PM', 'Community practice prompt'],
        ['9:00 PM', 'Super-3 rapid practice (mathematics + science + general knowledge)'],
      ];

  const channels = [
    [community.telegramChannelName, community.telegramChannelUrl, hi ? 'मुख्य अध्ययन चैनल — दैनिक प्रश्न, कैप्सूल और सूत्र कार्ड' : 'Main study channel — daily questions, capsules and formula cards'],
    [community.telegramAlertsChannelName, community.telegramAlertsChannelUrl, hi ? 'अधिसूचना, प्रवेश पत्र और परिणाम संबंधी अलर्ट' : 'Notification, admit card and result alerts'],
    [community.telegramGroupName, community.telegramGroupUrl, hi ? 'चर्चा समूह — संदेह पूछें और साथियों के साथ अभ्यास करें' : 'Discussion group — ask doubts and practise with fellow aspirants'],
    [community.telegramBotName, community.telegramBotUrl, hi ? 'अध्ययन बॉट — नोट्स, PYQ और टूल्स के लिए आदेश भेजें' : 'Study bot — send commands for notes, PYQs and tools'],
  ];

  return (
    <div className="space-y-5">
      <section className={card}>
        <p className="leading-relaxed text-[#3D4A57]">
          {hi
            ? 'रोज़ का अभ्यास याद रखने का सबसे सरल उपाय है कि प्रश्न स्वयं आपके पास आए। हमारे Telegram चैनल पर प्रतिदिन द्विभाषी (हिंदी + अंग्रेज़ी) PYQ प्रश्नोत्तरी पोल प्रकाशित होते हैं — विकल्प चुनते ही सही उत्तर और समाधान दिखाई देता है। जुड़ना पूर्णतः निःशुल्क है।'
            : 'The simplest way to practise every day is to have the question come to you. Our Telegram channel publishes bilingual (Hindi + English) PYQ quiz polls every day — select an option and the correct answer with its solution appears immediately. Joining is completely free.'}
        </p>
        <div className="flex flex-wrap gap-2">
          <a
            href={community.telegramChannelUrl}
            target="_blank"
            rel="noopener noreferrer"
            data-telegram-placement="telegram-daily-question-page"
            className="rounded-xl bg-[#C24E0A] px-5 py-3 font-black text-white hover:bg-[#B34A08]"
          >
            {hi ? `Telegram चैनल से जुड़ें — ${community.telegramChannelName}` : `Join the Telegram channel — ${community.telegramChannelName}`}
          </a>
          <button onClick={() => nav(hi ? 'hi/daily-quiz' : 'daily-quiz')} className="rounded-xl border border-[#C9DCEC] px-4 py-3 font-bold text-[#102A43]">
            {hi ? 'आज की दैनिक प्रश्नोत्तरी दें' : 'Attempt today\u2019s daily quiz'}
          </button>
        </div>
      </section>

      <section className={card}>
        <h2 className="text-lg font-black text-[#102A43]">{hi ? 'दैनिक कार्यक्रम (भारतीय समय)' : 'Daily schedule (Indian Standard Time)'}</h2>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[420px] text-left text-sm">
            <thead>
              <tr className="border-b border-[#E3EAF2] text-[#5B6570]">
                <th className="py-2 pr-4 font-bold">{hi ? 'समय' : 'Time'}</th>
                <th className="py-2 font-bold">{hi ? 'क्या प्रकाशित होता है' : 'What is posted'}</th>
              </tr>
            </thead>
            <tbody>
              {schedule.map(([time, what]) => (
                <tr key={time} className="border-b border-[#EDF2F7] text-[#3D4A57]">
                  <td className="whitespace-nowrap py-2.5 pr-4 font-bold text-[#B34A08]">{time}</td>
                  <td className="py-2.5">{what}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="text-xs leading-relaxed text-[#5B6570]">
          {hi
            ? 'यह कार्यक्रम स्वचालित प्रणाली द्वारा संचालित है; किसी दिन तकनीकी कारण से समय में थोड़ा अंतर संभव है।'
            : 'This schedule is run by an automated system; timings may vary slightly on a given day for technical reasons.'}
        </p>
      </section>

      {sample && (
        <section className={card}>
          <h2 className="text-lg font-black text-[#102A43]">{hi ? 'आज का नमूना प्रश्न' : 'Sample question from today\u2019s quiz'}</h2>
          <p className="text-xs font-bold uppercase tracking-wide text-[#B34A08]">{sample.subject}</p>
          <p className="font-bold leading-relaxed text-[#102A43]">{sample.text}</p>
          <ol className="grid gap-2 sm:grid-cols-2">
            {sample.options.map((option, i) => (
              <li
                key={i}
                className={`rounded-lg border px-3.5 py-2.5 text-sm font-semibold ${
                  revealed && i === sample.correctIndex
                    ? 'border-emerald-500 bg-emerald-500/10 text-[#1E7A46]'
                    : 'border-[#E3EAF2] bg-[#EFF5FB] text-[#3D4A57]'
                }`}
              >
                <span className="mr-2 font-black text-[#C24E0A]">{'ABCD'[i]}.</span>{option}
                {revealed && i === sample.correctIndex ? ' ✓' : ''}
              </li>
            ))}
          </ol>
          {!revealed ? (
            <button onClick={() => setRevealed(true)} className="rounded-xl bg-[#102A43] px-4 py-2.5 text-sm font-black text-white ring-1 ring-[#C9DCEC]">
              {hi ? 'सही उत्तर देखें' : 'Reveal the correct answer'}
            </button>
          ) : (
            <p className="text-sm text-[#3D4A57]">
              {hi
                ? 'ऐसे ही प्रश्न प्रतिदिन Telegram पर पोल के रूप में मिलते हैं।'
                : 'Questions like this are posted on Telegram as polls every day.'}{' '}
              <a href={community.telegramChannelUrl} target="_blank" rel="noopener noreferrer" className="font-bold text-[#B34A08] hover:underline">
                {hi ? 'चैनल से जुड़ें' : 'Join the channel'}
              </a>
            </p>
          )}
        </section>
      )}

      <section className={card}>
        <h2 className="text-lg font-black text-[#102A43]">{hi ? 'हमारे Telegram चैनल और समूह' : 'Our Telegram channels and group'}</h2>
        <div className="grid gap-3 sm:grid-cols-2">
          {channels.map(([name, url, desc]) => (
            <a
              key={name}
              href={url}
              target="_blank"
              rel="noopener noreferrer"
              data-telegram-placement="telegram-daily-question-channels"
              className="rounded-xl border border-[#E3EAF2] bg-[#EFF5FB] p-4 hover:border-[#C24E0A]"
            >
              <p className="font-black text-[#102A43]">{name}</p>
              <p className="mt-1 text-sm text-[#3D4A57]">{desc}</p>
              <p className="mt-2 text-sm font-bold text-[#B34A08]">{hi ? 'Telegram पर खोलें →' : 'Open on Telegram →'}</p>
            </a>
          ))}
        </div>
        <div className="flex flex-wrap gap-2 pt-1">
          <button onClick={() => nav(hi ? 'hi/daily-quiz-widget' : 'daily-quiz-widget')} className="rounded-xl border border-[#C9DCEC] px-4 py-2.5 font-bold text-[#102A43]">
            {hi ? 'अपनी वेबसाइट पर क्विज़ विजेट लगाएँ' : 'Add the quiz widget to your website'}
          </button>
          <button onClick={() => nav('mock-tests')} className="rounded-xl bg-[#C24E0A] px-4 py-2.5 font-black text-white">
            {hi ? 'मुफ़्त मॉक टेस्ट शुरू करें' : 'Start a free mock test'}
          </button>
        </div>
      </section>
    </div>
  );
}

const TITLES = {
  'daily-quiz-widget': ['Free Daily Quiz Widget for Your Website', 'अपनी वेबसाइट के लिए मुफ़्त दैनिक प्रश्नोत्तरी विजेट'],
  'telegram-daily-question': ['Daily Railway Question on Telegram', 'Telegram पर प्रतिदिन रेलवे प्रश्न'],
};

export default function ReachExpansionView({ routeKey, onNavigateTab }) {
  const lang = String(routeKey).startsWith('hi/') ? 'hi' : 'en';
  const hi = lang === 'hi';
  const key = String(routeKey).replace(/^hi\//, '');
  const nav = (r) => { onNavigateTab && onNavigateTab(r, ''); window.scrollTo({ top: 0, behavior: 'smooth' }); };
  const title = (TITLES[key] || TITLES['daily-quiz-widget'])[hi ? 1 : 0];
  return (
    <main className="mx-auto max-w-5xl space-y-6 px-4 py-8 sm:px-6">
      <header className="space-y-2">
        <p className="text-xs font-bold tracking-wider text-[#B34A08]">
          RAILWAYPREP PRO • {hi ? 'निःशुल्क • लॉगिन आवश्यक नहीं' : 'FREE • NO LOGIN REQUIRED'}
        </p>
        <h1 className="text-3xl font-black text-[#102A43] sm:text-4xl">{title}</h1>
        <p className="text-sm text-[#68707A]">
          Hindi + English •{' '}
          <button className="font-bold text-[#C24E0A] underline" onClick={() => nav(hi ? key : `hi/${key}`)}>
            {hi ? 'View in English' : 'हिंदी में देखें'}
          </button>
        </p>
      </header>
      {key === 'daily-quiz-widget' && <WidgetLanding lang={lang} nav={nav} />}
      {key === 'telegram-daily-question' && <TelegramDaily lang={lang} nav={nav} />}
    </main>
  );
}
