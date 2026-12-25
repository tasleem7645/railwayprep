import React, { useEffect, useMemo, useRef, useState } from 'react';
import { AGE_RELAXATION_CATEGORIES, RAILWAY_PAY_LEVELS, calculateRailwaySalary, evaluateRailwayAgeEligibility } from '../utils/ageAndSalaryCalculator';
import { RRB_ZONE_SEO_ENTRIES } from '../data/seoExpansionData';
import { supabase } from '../lib/supabaseClient';
import SscJhtDescriptiveToolView from './SscJhtDescriptiveToolView';
import SscDpHcSkillToolView from './SscDpHcSkillToolView';
import ToolSeoSection from './ToolSeoSection';

const UPDATED = '11 December 2026';
export const FREE_TOOL_KEYS = [
  'tools/free-railway-tools','tools/railway-eligibility-checker','tools/railway-salary-calculator',
  'tools/railway-marks-normalisation-calculator','tools/rrb-zone-finder','tools/railway-typing-test','tools/ssc-cgl-dest-typing-test','tools/ssc-chsl-typing-test','tools/ssc-stenographer-skill-test','tools/ssc-jht-descriptive-practice','tools/ssc-dp-head-constable-skill-test',
  'contribute','open-question-bank',
];
export const isFreeToolsRoute = (k='') => FREE_TOOL_KEYS.includes(String(k).replace(/^hi\//,''));

// [route, English title, Hindi title, English description, Hindi description]
const TOOLS = [
  ['tools/railway-eligibility-checker','Age & Eligibility Checker','आयु और पात्रता जाँच','Check which railway posts you are eligible for based on your date of birth, education and category.','जन्म तिथि, शिक्षा और श्रेणी के आधार पर जानें कि आप किन रेलवे पदों के लिए पात्र हैं।'],
  ['tools/railway-salary-calculator','Railway Salary Calculator','रेलवे वेतन कैलकुलेटर','Estimate your in-hand salary based on the post and pay level.','पद और वेतन स्तर के आधार पर अपने अनुमानित इन-हैंड वेतन की गणना करें।'],
  ['tools/railway-marks-normalisation-calculator','Marks & Normalisation Calculator','अंक और नॉर्मलाइज़ेशन कैलकुलेटर','Calculate your raw score from correct and incorrect answers, with an honest normalisation estimate.','सही और गलत उत्तरों से अपना रॉ स्कोर निकालें, नॉर्मलाइज़ेशन के ईमानदार अनुमान के साथ।'],
  ['tools/rrb-zone-finder','RRB Zone Finder','अपना RRB ज़ोन खोजें','Select your state to find your nearest RRB zone and view its page.','अपना राज्य चुनें और निकटतम RRB ज़ोन तथा उसका पृष्ठ देखें।'],
  ['tools/ssc-cgl-dest-typing-test','SSC CGL DEST Typing Practice','SSC CGL DEST टाइपिंग अभ्यास','Free SSC CGL Tier-II DEST practice: about 2,000 key depressions in 15 minutes with error percentage against UR 20%, OBC/EWS 25% and other-category 30% caps. No login required.','मुफ़्त SSC CGL Tier-II DEST अभ्यास: 15 मिनट में लगभग 2,000 की-डिप्रेशन, UR 20%, OBC/EWS 25% और अन्य श्रेणी 30% सीमा के अनुसार त्रुटि प्रतिशत सहित। लॉगिन आवश्यक नहीं है।'],
  ['tools/ssc-chsl-typing-test','SSC CHSL Typing / Skill Practice','SSC CHSL टाइपिंग / स्किल अभ्यास','Free SSC CHSL Tier-II typing practice: LDC/JSA English 35 wpm and Hindi 30 wpm (Mangal) in 10 minutes, DEO skill 8,000 and 15,000 key depressions per hour in 15 minutes, with speed and error percentage. No login required.','मुफ़्त SSC CHSL Tier-II टाइपिंग अभ्यास: LDC/JSA English 35 wpm और हिंदी 30 wpm (Mangal) 10 मिनट में, DEO स्किल 8,000 और 15,000 की-डिप्रेशन प्रति घंटा 15 मिनट में, गति और त्रुटि प्रतिशत सहित। लॉगिन आवश्यक नहीं है।'],
  ['tools/ssc-stenographer-skill-test','SSC Stenographer Dictation Skill Tool','SSC Stenographer डिक्टेशन स्किल टूल','Free SSC Stenographer Grade C & D skill practice: dictation at 100 wpm (Grade C) and 80 wpm (Grade D) in English and Hindi, then transcription typing with official time presets and error percentage. No login required.','मुफ़्त SSC Stenographer Grade C व D स्किल अभ्यास: English व हिंदी में 100 wpm (Grade C) और 80 wpm (Grade D) डिक्टेशन, फिर आधिकारिक समय में ट्रांसक्रिप्शन टाइपिंग, त्रुटि प्रतिशत सहित। लॉगिन आवश्यक नहीं है।'],
  ['tools/ssc-jht-descriptive-practice','SSC JHT Paper-II Descriptive Practice','SSC JHT Paper-II Descriptive अभ्यास','Free SSC JHT Paper-II descriptive practice: translation both ways plus Hindi and English essays, 10 original sets with model answers, rubric and 120-minute timer. Practice sets, not previous-year papers. No login required.','मुफ़्त SSC JHT Paper-II descriptive अभ्यास: दोनों ओर अनुवाद, हिंदी व English निबंध, मॉडल उत्तर, rubric और 120 मिनट टाइमर सहित 10 मौलिक सेट। अभ्यास सेट हैं, पिछले वर्ष के पेपर नहीं। लॉगिन आवश्यक नहीं है।'],
  ['tools/railway-typing-test','Typing Test + CBAT','टाइपिंग टेस्ट + CBAT','Check your 60-second typing speed and accuracy. No login required.','60 सेकंड में अपनी टाइपिंग गति और सटीकता जाँचें। लॉगिन आवश्यक नहीं है।'],
  ['contribute','Improve Questions, Earn Points','प्रश्न सुधारें, पॉइंट अर्जित करें','Correct an error, or submit a new question or notes, and earn points after review.','कोई त्रुटि सुधारें, या नया प्रश्न अथवा नोट्स भेजें, और समीक्षा के बाद पॉइंट अर्जित करें।'],
  ['open-question-bank','Open Question Bank','खुला प्रश्न बैंक','Teachers, blogs and channels may use our open PYQ pages with credit and a link.','शिक्षक, ब्लॉग और चैनल हमारे खुले PYQ पृष्ठों का उपयोग श्रेय और लिंक के साथ कर सकते हैं।'],
  ['daily-quiz-widget','Daily Quiz Widget for Your Website','अपनी वेबसाइट के लिए दैनिक प्रश्नोत्तरी विजेट','Add today\u2019s railway daily quiz to your website or blog with one line of embed code. Free, with attribution.','एक पंक्ति के एम्बेड कोड से आज की रेलवे दैनिक प्रश्नोत्तरी अपनी वेबसाइट या ब्लॉग पर लगाएँ। निःशुल्क, श्रेय सहित।'],
  ['telegram-daily-question','Daily Question on Telegram','Telegram पर प्रतिदिन प्रश्न','Free bilingual PYQ quiz polls on Telegram every day at 10 AM and 6 PM IST, with instant answers.','प्रतिदिन प्रातः 10 बजे व सायं 6 बजे Telegram पर द्विभाषी PYQ क्विज़ पोल, तत्काल उत्तर सहित।'],
];

function Share({text,path}) {
  const url = `https://railwayprep.com${path}`;
  const msg = encodeURIComponent(`${text}\n${url}`);
  return <div className="flex flex-wrap gap-2">
    <a className="px-3 py-2 rounded-lg bg-emerald-600 text-white text-sm font-bold" target="_blank" rel="noreferrer" href={`https://wa.me/?text=${msg}`}>Share on WhatsApp</a>
    <a className="px-3 py-2 rounded-lg bg-sky-600 text-white text-sm font-bold" target="_blank" rel="noreferrer" href={`https://t.me/share/url?url=${encodeURIComponent(url)}&text=${encodeURIComponent(text)}`}>Share on Telegram</a>
  </div>;
}
function Cta({nav,lang,shareText,path}) {
  const hi = lang==='hi';
  return <section className="rounded-2xl border border-[#F3C9A8] bg-[#FFF7F0] p-5 space-y-3">
    <h2 className="text-xl font-black text-[#102A43]">{hi?'अब मुफ़्त मॉक टेस्ट दें':'Start a Free Mock Test'}</h2>
    <p className="text-sm text-[#3D4A57]">{hi?'बिना लॉगिन पहला मॉक टेस्ट शुरू करें। यदि आपको यह उपयोगी लगे, तो PRO सीमित समय में Pay ₹49 (base ₹99, ₹350 की जगह) में पूरे 1 वर्ष + 6 महीने FREE (18 महीने) के लिए उपलब्ध है, ₹40 Signup बोनस के साथ, और दोस्त के Pass खरीदने पर 3 महीने का Pass मुफ़्त।':'Start your first mock test without logging in. Limited-time New Year Offer: Pass Pro 1 Year + 6 Months FREE (18 Months) — pay ₹49 (base ₹99, was ₹350), plus ₹40 Signup Bonus, and a free 3-month Pass for every friend who buys Pass Pro!'}</p>
    <div className="flex flex-wrap gap-2">
      <button onClick={()=>nav('mock-tests')} className="px-4 py-2.5 rounded-xl bg-[#C24E0A] text-white font-black">{hi?'मुफ़्त मॉक टेस्ट शुरू करें':'Start a Free Mock Test'}</button>
      <button onClick={()=>nav('pricing')} className="px-4 py-2.5 rounded-xl border border-[#C9DCEC] text-[#102A43] font-bold">{hi?'18M PRO Pay ₹49 ऑफर देखें':'View 18M Offer — Pay ₹49'}</button>
    </div>
    {shareText && <Share text={shareText} path={path} />}
  </section>;
}
const inp = 'w-full rounded-xl border border-[#C9DCEC] dark:border-[#252B3B] bg-white dark:bg-[#141822] px-3 py-2.5 text-[#1C2733] dark:text-[#F8FAFC]';
const card = 'rounded-2xl border border-[#E3EAF2] dark:border-[#252B3B] bg-white dark:bg-[#141822] shadow-[0_4px_18px_rgba(16,42,67,0.06)] p-5 space-y-4';

const EDU = [['10th','Class 10 pass',1],['12th','Class 12 pass',2],['iti','Class 10 + ITI',3],['diploma','Diploma / Engineering',4],['graduate','Graduate',5],['btech','B.Tech / B.Sc (Engg/Science)',6]];
const EDU_REQ = {
  'RRB ALP (CEN 01/2026)':[3,'Class 10 + ITI / Diploma'], 'RRB Technician Gr-III':[3,'Class 10 + ITI'],
  'RRB Technician Gr-I':[4,'Diploma / B.Sc / Engineering'], 'RRB NTPC (UG 12th)':[2,'Class 12 pass'],
  'RRB NTPC (Graduate)':[5,'Graduate'], 'RRB Group D (Level-1)':[1,'Class 10 pass'],
  'RPF Constable':[1,'Class 10 pass'], 'RPF Sub-Inspector':[5,'Graduate'],
};
function Eligibility({lang,nav}) {
  const hi = lang==='hi';
  const [dob,setDob]=useState(''); const [edu,setEdu]=useState('12th'); const [cat,setCat]=useState('UR');
  const res = useMemo(()=>dob?evaluateRailwayAgeEligibility(dob,'2026-07-01',cat):null,[dob,cat]);
  const eduLevel = EDU.find(e=>e[0]===edu)?.[2]||1;
  return <div className="space-y-5"><div className={card}>
    <div className="grid sm:grid-cols-3 gap-3">
      <label className="text-sm text-[#3D4A57]">{hi?'जन्म तिथि (DOB)':'Date of Birth (DOB)'}<input type="date" className={inp} value={dob} onChange={e=>setDob(e.target.value)} /></label>
      <label className="text-sm text-[#3D4A57]">{hi?'शिक्षा':'Education'}<select className={inp} value={edu} onChange={e=>setEdu(e.target.value)}>{EDU.map(e=><option key={e[0]} value={e[0]}>{e[1]}</option>)}</select></label>
      <label className="text-sm text-[#3D4A57]">{hi?'श्रेणी':'Category'}<select className={inp} value={cat} onChange={e=>setCat(e.target.value)}>{AGE_RELAXATION_CATEGORIES.map(c=><option key={c.id} value={c.id}>{c.label} (+{c.years} {hi?'वर्ष':'years'})</option>)}</select></label>
    </div>
    <p className="text-xs text-[#5B6570]">{hi?`आयु की गणना 1 जुलाई 2026 की तिथि के अनुसार की गई है। अंतिम अद्यतन: ${UPDATED}। यह केवल मार्गदर्शन है — आवेदन करने से पहले आधिकारिक अधिसूचना से पुष्टि अवश्य करें।`:`Age is calculated as on 1 July 2026. Last updated: ${UPDATED}. This is guidance only — please confirm the details in the official notification before applying.`}</p>
    {res && <div className="space-y-2"><p className="font-bold text-[#102A43]">{hi?`आपकी आयु: ${res.age.years} वर्ष ${res.age.months} माह ${res.age.days} दिन`:`Your age: ${res.age.years} years ${res.age.months} months ${res.age.days} days`}</p>
      {res.rows.map(r=>{const req=EDU_REQ[r.exam]||[1,'']; const ok=r.status==='eligible'&&eduLevel>=req[0];
        return <div key={r.exam} className="flex flex-wrap justify-between gap-2 rounded-xl bg-[#EFF5FB] p-3 text-sm">
          <span className="text-[#3D4A57]"><b>{r.exam}</b> — {r.post}<br/><span className="text-[#5B6570]">{hi?'आवश्यक शिक्षा':'Required'}: {req[1]} • {hi?'आयु':'Age'} {r.minAge}–{r.allowedMax} {hi?'वर्ष':'years'}</span></span>
          <span className={ok?'text-[#1E7A46] font-black':'text-[#B34A08] font-bold'}>{ok?(hi?'✓ आप पात्र प्रतीत होते हैं':'✓ Likely eligible'):r.status!=='eligible'?(r.status==='underage'?(hi?'आयु न्यूनतम सीमा से कम है':'Below the minimum age'):(hi?'आयु अधिकतम सीमा से अधिक है':'Above the maximum age')):(hi?'शिक्षा संबंधी आवश्यकता पूरी नहीं होती':'Education requirement not met')}</span>
        </div>;})}
    </div>}
  </div><Cta nav={nav} lang={lang} path="/tools/railway-eligibility-checker" shareText="I checked my railway exam eligibility on RailwayPrep. You can check yours without logging in:" /></div>;
}
function Salary({lang,nav}) {
  const hi = lang==='hi';
  const [level,setLevel]=useState('level1'); const [city,setCity]=useState('Y'); const [da,setDa]=useState(53);
  const r = useMemo(()=>calculateRailwaySalary({payLevelId:level,cityClass:city,daPercent:Number(da)||0}),[level,city,da]);
  const fmt=n=>'₹'+Number(n||0).toLocaleString('en-IN');
  return <div className="space-y-5"><div className={card}>
    <div className="grid sm:grid-cols-3 gap-3">
      <label className="text-sm text-[#3D4A57]">{hi?'पद / वेतन स्तर':'Post / Pay Level'}<select className={inp} value={level} onChange={e=>setLevel(e.target.value)}>{RAILWAY_PAY_LEVELS.map(p=><option key={p.id} value={p.id}>{p.label}</option>)}</select></label>
      <label className="text-sm text-[#3D4A57]">{hi?'शहर (HRA श्रेणी)':'City (HRA class)'}<select className={inp} value={city} onChange={e=>setCity(e.target.value)}><option value="X">{hi?'X — बड़ा शहर':'X — Large city'}</option><option value="Y">{hi?'Y — मध्यम आकार का शहर':'Y — Medium-sized city'}</option><option value="Z">{hi?'Z — छोटा शहर / गाँव':'Z — Small town / village'}</option></select></label>
      <label className="text-sm text-[#3D4A57]">DA %<input type="number" className={inp} value={da} onChange={e=>setDa(e.target.value)} /></label>
    </div>
    <div className="rounded-xl bg-[#EFF5FB] p-4 space-y-1 text-sm text-[#3D4A57]">
      <p className="text-2xl font-black text-[#102A43]">{hi?'अनुमानित इन-हैंड वेतन':'Estimated in-hand salary'}: {fmt(r.estimatedInHand)}/{hi?'माह':'month'}</p>
      <p>Basic {fmt(r.basicPay)} • DA {fmt(r.daAmount)} • HRA {fmt(r.hraAmount)} • Transport {fmt(r.transportAllowance)}{r.runningAllowance?` • ${hi?'रनिंग भत्ता (अनुमानित)':'Running allowance (estimate)'} ${fmt(r.runningAllowance)}`:''}</p>
      <p>{hi?'अनुमानित सकल वेतन':'Estimated gross salary'} {fmt(r.grossSalary)} • {hi?'NPS / कटौती (अनुमानित)':'NPS / deductions (estimate)'} {fmt((r.npsDeduction||0)+(r.miscDeductions||0))}</p>
    </div>
    <p className="text-xs text-[#5B6570]">{hi?`यह 7वें केंद्रीय वेतन आयोग की सामान्य गणना पर आधारित अनुमान है, आधिकारिक वेतन नहीं। वास्तविक राशि नियुक्ति स्थान, शहर, DA और कटौतियों के अनुसार बदल सकती है। अंतिम अद्यतन: ${UPDATED}।`:`This is an estimate based on the general 7th CPC calculation, not an official salary figure. The actual amount may vary with posting, city, DA and deductions. Last updated: ${UPDATED}.`}</p>
  </div><Cta nav={nav} lang={lang} path="/tools/railway-salary-calculator" shareText={`The estimated in-hand salary for Railway ${r.preset.label} is ${fmt(r.estimatedInHand)} per month. Calculate the estimate for your post:`} /></div>;
}
function Marks({lang,nav}) {
  const hi = lang==='hi';
  const [c,setC]=useState(60); const [w,setW]=useState(20); const [s,setS]=useState(20);
  const total=Math.max(1,Number(c)+Number(w)+Number(s)); const raw=Number(c)-Number(w)/3;
  const lo=Math.max(0,raw-2), hiRange=Math.min(total,raw+4); const acc=(Number(c)+Number(w))?Math.round(100*Number(c)/(Number(c)+Number(w))):0;
  return <div className="space-y-5"><div className={card}>
    <div className="grid grid-cols-3 gap-3">
      {[[hi?'सही उत्तर':'Correct answers',c,setC],[hi?'गलत उत्तर':'Incorrect answers',w,setW],[hi?'छोड़े गए प्रश्न':'Unattempted questions',s,setS]].map(([l,v,f])=><label key={l} className="text-sm text-[#3D4A57]">{l}<input type="number" min="0" className={inp} value={v} onChange={e=>f(e.target.value)} /></label>)}
    </div>
    <div className="rounded-xl bg-[#EFF5FB] p-4 text-[#3D4A57] space-y-1">
      <p className="text-2xl font-black text-[#102A43]">Raw score: {raw.toFixed(2)} / {total}</p>
      <p>{hi?'सटीकता':'Accuracy'}: {acc}% • {hi?'ऋणात्मक अंकन: प्रत्येक गलत उत्तर पर −1/3':'Negative marking: −1/3 for each incorrect answer'}</p>
      <p>{hi?'नॉर्मलाइज़ेशन के बाद अनुमानित सीमा':'Estimated range after normalisation'}: <b>{lo.toFixed(1)} – {hiRange.toFixed(1)}</b></p>
      <p className="text-xs text-[#5B6570]">{hi?'नॉर्मलाइज़ेशन शिफ्ट की कठिनाई पर निर्भर करता है; सभी शिफ्टों के आँकड़ों के बिना कोई भी निश्चित अंक या रैंक नहीं बता सकता। इसलिए हम अनुमानित सीमा देते हैं, कोई भ्रामक रैंक नहीं।':'Normalisation depends on the difficulty of each shift. Without data from all shifts, no one can state an exact score or rank, so we provide an estimated range rather than a misleading rank.'}</p>
    </div>
  </div><Cta nav={nav} lang={lang} path="/tools/railway-marks-normalisation-calculator" shareText={`My railway raw score is ${raw.toFixed(1)}/${total}. Calculate your score without logging in:`} /></div>;
}
const STATES=[['Uttar Pradesh (Eastern — Gorakhpur, Lucknow, Varanasi)','gorakhpur'],['Uttar Pradesh (Prayagraj, Kanpur, Agra, Jhansi)','prayagraj'],['Bihar (Patna region)','patna'],['Bihar (Northern — Muzaffarpur region)','muzaffarpur'],['Rajasthan','ajmer'],['Madhya Pradesh','bhopal'],['Maharashtra / Goa','mumbai'],['Gujarat','ahmedabad'],['West Bengal (Kolkata region)','kolkata'],['North Bengal','siliguri'],['Jharkhand','ranchi'],['Odisha','bhubaneswar'],['Chhattisgarh','bilaspur'],['Punjab / Haryana / Himachal / Delhi NCR','chandigarh'],['Jammu & Kashmir / Ladakh','jammu-srinagar'],['Assam / North-East','guwahati'],['Karnataka','bengaluru'],['Tamil Nadu / Puducherry','chennai'],['Kerala','thiruvananthapuram'],['Telangana / Andhra Pradesh','secunderabad'],['Malda / North Bengal–Bihar border','malda']];
function Zone({lang,nav}) {
  const hi = lang==='hi';
  const [slug,setSlug]=useState('gorakhpur'); const z=RRB_ZONE_SEO_ENTRIES.find(x=>x.slug===slug);
  return <div className="space-y-5"><div className={card}>
    <label className="text-sm text-[#3D4A57]">{hi?'अपना राज्य / क्षेत्र चुनें':'Select your state / region'}<select className={inp} value={slug} onChange={e=>setSlug(e.target.value)}>{STATES.map(([l,s])=><option key={s+l} value={s}>{l}</option>)}</select></label>
    {z && <div className="rounded-xl bg-[#EFF5FB] p-4 space-y-2 text-[#3D4A57]">
      <p className="text-xl font-black text-[#102A43]">{z.name}</p><p className="text-sm">{z.railwayZone} • {z.states}</p>
      <div className="flex flex-wrap gap-2"><button onClick={()=>nav(z.routeKey)} className="px-3 py-2 rounded-lg bg-[#C24E0A] text-white font-bold text-sm">{hi?'इस ज़ोन का पृष्ठ देखें':'View this zone page'}</button>
      <a href={z.officialUrl} target="_blank" rel="noreferrer" className="px-3 py-2 rounded-lg border border-[#C9DCEC] text-[#102A43] text-sm font-bold">{hi?'आधिकारिक वेबसाइट':'Official website'}</a></div>
      <p className="text-xs text-[#5B6570]">{hi?'ज़ोन का चयन आपका निर्णय है; आवेदन में केवल एक RRB चुनें और आधिकारिक अधिसूचना अवश्य पढ़ें।':'Choosing a zone is your decision. Select only one RRB in your application and read the official notification carefully.'}</p>
    </div>}
  </div><Cta nav={nav} lang={lang} path="/tools/rrb-zone-finder" shareText="Find your RRB zone without logging in:" /></div>;
}
const PASSAGE='Regular daily study is the most effective way to prepare for a railway examination. Practise mathematics questions within a time limit, revise your science notes, and record your weak areas in a mistake diary. With consistent effort and patience, every student can achieve their goal.';
function Typing({lang,nav}) {
  const hi = lang==='hi';
  const [text,setText]=useState(''); const [start,setStart]=useState(null); const [done,setDone]=useState(false);
  useEffect(()=>{ if(!start||done) return; const t=setInterval(()=>{ if(Date.now()-start>=60000) setDone(true); },500); return ()=>clearInterval(t); },[start,done]);
  const secs=start?Math.min(60,Math.max(1,(Date.now()-start)/1000)):0;
  const correct=[...text].filter((ch,i)=>ch===PASSAGE[i]).length;
  const wpm=secs?Math.round((correct/5)/(secs/60)):0; const acc=text.length?Math.round(100*correct/text.length):100;
  return <div className="space-y-5"><div className={card}>
    <p className="rounded-xl bg-[#EFF5FB] p-4 text-[#3D4A57] leading-relaxed">{PASSAGE}</p>
    <textarea disabled={done} rows={4} className={inp} placeholder={hi?'यहाँ टाइप करना शुरू करें — समय स्वतः प्रारंभ हो जाएगा (60 सेकंड)':'Start typing here — the timer will begin automatically (60 seconds)'} value={text}
      onChange={e=>{ if(!start) setStart(Date.now()); setText(e.target.value.slice(0,PASSAGE.length)); if(e.target.value.length>=PASSAGE.length) setDone(true); }} />
    <p className="text-[#102A43] font-bold">{hi?'गति':'Speed'}: {wpm} WPM • {hi?'सटीकता':'Accuracy'}: {acc}% {done?(hi?'• समय समाप्त / पूर्ण':'• Time ended / completed'):''}</p>
    <button onClick={()=>{setText('');setStart(null);setDone(false);}} className="px-3 py-2 rounded-lg border border-[#C9DCEC] text-[#102A43] text-sm font-bold">{hi?'पुनः प्रयास करें':'Try again'}</button>
    <p className="text-xs text-[#5B6570]">{hi?'ALP CBAT की तैयारी के लिए हमारा मुफ़्त सिमुलेटर भी उपलब्ध है: ':'Our free simulator for ALP CBAT preparation is also available: '}<button className="underline text-[#B34A08]" onClick={()=>nav('tools/alp-cbat-psycho-test')}>{hi?'CBAT साइको टेस्ट खोलें':'Open the CBAT Psycho Test'}</button></p>
  </div><Cta nav={nav} lang={lang} path="/tools/railway-typing-test" shareText={`My typing speed is ${wpm} WPM with ${acc}% accuracy. Take the test without logging in:`} /></div>;
}

const DEST_PASSAGE = 'The Staff Selection Commission conducts the Combined Graduate Level Examination every year to recruit candidates for various posts in ministries, departments and organisations of the Government of India. Tier-II is the main merit stage of this examination. Paper-I contains questions from mathematical abilities, reasoning and general intelligence, English language and comprehension, general awareness and computer knowledge. Every section has its own time limit, so a candidate must manage time carefully and attempt each section with a clear plan. The computer knowledge section and the data entry speed test are qualifying in nature, but a candidate who fails to qualify in any section cannot be considered for final selection. Regular practice with previous year papers helps a candidate understand the level of questions, the pattern of the paper and the areas where improvement is needed. Accuracy is as important as speed because every wrong answer carries a penalty. A disciplined daily routine, honest revision of weak topics and careful analysis of every mock test can steadily raise the score. Candidates should also read the official notification completely, check the eligibility conditions for every post, and keep their documents ready well before the document verification stage. Consistent effort over several months, rather than hurried study in the final week, is the surest path to a place in the final merit list. Typing practice should be done on a standard keyboard with correct finger placement, because speed built on wrong habits is difficult to correct later. Short daily sessions are better than one long session in a week. The candidate should first aim for complete accuracy at a comfortable speed and then gradually increase the pace while keeping errors within the permitted limit. In the examination hall, remain calm, read the passage quickly before starting, and do not stop to correct every small mistake, since the clock does not wait for anyone.';
const DEST_CAPS = [['UR', 20], ['OBC / EWS', 25], ['SC / ST / PwBD / Others', 30]];
function DestTyping({lang, nav}) {
  const hi = lang === 'hi';
  const [text, setText] = useState('');
  const [start, setStart] = useState(null);
  const [now, setNow] = useState(null);
  const [done, setDone] = useState(false);
  const [cat, setCat] = useState('UR');
  useEffect(() => {
    if (!start || done) return undefined;
    const t = setInterval(() => {
      const n = Date.now(); setNow(n);
      if (n - start >= 15 * 60 * 1000) setDone(true);
    }, 500);
    return () => clearInterval(t);
  }, [start, done]);
  const elapsed = start ? Math.min(900, Math.floor(((done ? start + 900000 : (now || start)) - start) / 1000)) : 0;
  const remain = 900 - elapsed;
  const mm = String(Math.floor(remain / 60)).padStart(2, '0');
  const ss = String(remain % 60).padStart(2, '0');
  const depressions = text.length;
  const errors = [...text].filter((ch, i) => ch !== DEST_PASSAGE[i]).length;
  const errorPct = depressions ? (100 * errors / depressions) : 0;
  const cap = (DEST_CAPS.find(([c]) => c === cat) || DEST_CAPS[0])[1];
  const completed = depressions >= DEST_PASSAGE.length;
  const qualified = done && completed && errorPct <= cap;
  const finish = () => { if (start) { setNow(Date.now()); setDone(true); } };
  return <div className="space-y-5"><div className={card}>
    <p className="text-sm text-[#3D4A57] leading-relaxed">{hi
      ? 'SSC CGL Tier-II Section-IV DEST (Data Entry Speed Test) सभी पदों के लिए अनिवार्य और केवल अर्हक है: 15 मिनट में लगभग 2,000 की-डिप्रेशन का गद्यांश टाइप करना होता है। अधिकतम त्रुटि सीमा — UR 20%, OBC/EWS 25%, अन्य सभी श्रेणियाँ 30%। DEST-निर्धारित और कंप्यूटर-दक्षता पदों के लिए SSC अलग से उच्च मानक तय करता है। SSC DEST के लिए कोई आधिकारिक शब्द-प्रति-मिनट आंकड़ा नहीं देता, इसलिए यहाँ गति की जगह की-डिप्रेशन और त्रुटि प्रतिशत दिखाया गया है।'
      : 'SSC CGL Tier-II Section-IV DEST (Data Entry Speed Test) is mandatory for all posts and qualifying only: type a passage of about 2,000 key depressions in 15 minutes. Maximum errors allowed — UR 20%, OBC/EWS 25%, all other categories 30%. DEST-prescribed and computer-proficiency posts have a higher standard fixed separately by SSC. SSC does not state an official words-per-minute figure for DEST, so this tool reports key depressions and error percentage, exactly like the exam.'}</p>
    <div className="flex flex-wrap items-center gap-3">
      <label className="text-sm text-[#3D4A57]">{hi ? 'अपनी श्रेणी चुनें' : 'Select your category'}
        <select className={inp} value={cat} onChange={(e) => setCat(e.target.value)}>
          {DEST_CAPS.map(([c, v]) => <option key={c} value={c}>{c} — {hi ? 'अधिकतम त्रुटि' : 'max error'} {v}%</option>)}
        </select>
      </label>
      <p className="text-[#102A43] font-black text-lg tabular-nums">{hi ? 'शेष समय' : 'Time left'}: {mm}:{ss}</p>
    </div>
    <p className="rounded-xl bg-[#EFF5FB] p-4 text-[#3D4A57] leading-relaxed select-none" aria-label="DEST passage">{DEST_PASSAGE}</p>
    <textarea disabled={done} rows={8} className={inp} placeholder={hi ? 'यहाँ टाइप करना शुरू करें — 15 मिनट का टाइमर स्वतः प्रारंभ हो जाएगा' : 'Start typing here — the 15-minute timer will begin automatically'} value={text}
      onChange={(e) => { if (!start) { setStart(Date.now()); setNow(Date.now()); } const v = e.target.value.slice(0, DEST_PASSAGE.length); setText(v); if (v.length >= DEST_PASSAGE.length) { setNow(Date.now()); setDone(true); } }} />
    <p className="text-[#102A43] font-bold tabular-nums">
      {hi ? 'की-डिप्रेशन' : 'Key depressions'}: {depressions} / {DEST_PASSAGE.length} • {hi ? 'त्रुटियाँ' : 'Errors'}: {errors} • {hi ? 'त्रुटि प्रतिशत' : 'Error %'}: {errorPct.toFixed(1)}% ({hi ? 'सीमा' : 'cap'} {cap}%)
    </p>
    {done && (
      <p className={`rounded-xl p-4 font-bold ${qualified ? 'bg-[#DCFCE7] text-[#15803D]' : 'bg-[#FEE2E2] text-[#B91C1C]'}`}>
        {qualified
          ? (hi ? `अर्हक (अभ्यास): गद्यांश पूरा हुआ और त्रुटि ${errorPct.toFixed(1)}% आपकी ${cap}% सीमा के अंदर है।` : `Qualified (practice): passage completed with ${errorPct.toFixed(1)}% errors, inside your ${cap}% cap.`)
          : (hi ? `अभी अर्हक नहीं (अभ्यास): ${completed ? `त्रुटि ${errorPct.toFixed(1)}% आपकी ${cap}% सीमा से अधिक है।` : `गद्यांश अधूरा रहा (${depressions}/${DEST_PASSAGE.length} की-डिप्रेशन)।`} रोज़ अभ्यास करें और फिर प्रयास करें।` : `Not qualified yet (practice): ${completed ? `error ${errorPct.toFixed(1)}% is above your ${cap}% cap.` : `passage incomplete (${depressions}/${DEST_PASSAGE.length} key depressions).`} Practise daily and try again.`)}
      </p>
    )}
    <div className="flex flex-wrap gap-2">
      {!done && start && <button onClick={finish} className="px-3 py-2 rounded-lg bg-[#C24E0A] text-white text-sm font-bold">{hi ? 'जमा करें और परिणाम देखें' : 'Submit and see result'}</button>}
      <button onClick={() => { setText(''); setStart(null); setNow(null); setDone(false); }} className="px-3 py-2 rounded-lg border border-[#C9DCEC] text-[#102A43] text-sm font-bold">{hi ? 'पुनः प्रयास करें' : 'Try again'}</button>
      <button onClick={() => nav('ssc-cgl-tier-2')} className="px-3 py-2 rounded-lg border border-[#C9DCEC] text-[#102A43] text-sm font-bold">{hi ? 'SSC CGL Tier-II मॉक टेस्ट' : 'SSC CGL Tier-II Mock Tests'}</button>
    </div>
  </div><Cta nav={nav} lang={lang} path="/tools/ssc-cgl-dest-typing-test" shareText={`My SSC CGL DEST practice: ${depressions} key depressions, ${errorPct.toFixed(1)}% errors. Practise free without logging in:`} /></div>;
}
// SSC CHSL Tier-II Typing/Skill practice — separate from the CGL DEST tool.
// Presets per CHSL notice: LDC/JSA English 35 wpm / Hindi 30 wpm (Mangal),
// 10 minutes; DEO 8,000 key depressions/hour (~2,000 passage) and Para 8.1
// DEO 15,000/hour (~3,700-4,000 passage), 15 minutes. The notice states no
// official error cap, so this tool shows error % and speed-target met/not
// met only; SSC fixes the final qualifying standard.
const CHSL_EN_PASSAGE = 'The Staff Selection Commission conducts the Combined Higher Secondary Level Examination to recruit candidates for posts such as Lower Division Clerk, Junior Secretariat Assistant and Data Entry Operator in ministries, departments and organisations of the Government of India. Tier-I is a shortlisting examination, while Tier-II decides the final merit. In Tier-II, mathematical abilities and reasoning together form the first section, and English language with general awareness forms the second section. Computer knowledge and the typing or skill test are qualifying in nature, but a candidate who fails to qualify in any section cannot be considered for final selection. For the typing test, a candidate for the post of Lower Division Clerk must type at a speed of thirty-five words per minute in English or thirty words per minute in Hindi. Data Entry Operators are tested on key depressions per hour instead of words per minute. Regular practice on a standard keyboard with correct finger placement is the surest way to build both speed and accuracy. Short daily sessions are better than one long session in a week. First aim for complete accuracy at a comfortable speed, and then gradually increase the pace while keeping errors low. In the examination hall, remain calm, read the passage quickly before starting, and do not stop to correct every small mistake, because the clock does not wait for anyone. Consistent effort over several months, honest revision of weak areas and careful analysis of every practice session will steadily raise your performance. Candidates should also read the official notification completely, check the eligibility conditions for every post and keep their documents ready well before the document verification stage. A candidate who practises a little every day, measures speed honestly and works on accuracy before chasing higher speed will find the skill test far easier on the day of the examination.';
const CHSL_HI_PASSAGE = 'कर्मचारी चयन आयोग भारत सरकार के मंत्रालयों, विभागों और संगठनों में अवर श्रेणी लिपिक, कनिष्ठ सचिवालय सहायक और डाटा एंट्री ऑपरेटर जैसे पदों पर भर्ती के लिए संयुक्त उच्चतर माध्यमिक स्तर परीक्षा आयोजित करता है। टियर-एक छँटनी परीक्षा है, जबकि टियर-दो में अंतिम मेरिट तय होती है। टियर-दो में गणितीय योग्यता और तर्कशक्ति मिलकर पहला अनुभाग बनाते हैं तथा अंग्रेजी भाषा और सामान्य जागरूकता दूसरा अनुभाग बनाते हैं। कंप्यूटर ज्ञान और टाइपिंग या कौशल परीक्षण अर्हक प्रकृति के हैं, परंतु किसी भी अनुभाग में अर्हता प्राप्त न करने वाला अभ्यर्थी अंतिम चयन के लिए विचार नहीं किया जा सकता। टाइपिंग परीक्षण में अवर श्रेणी लिपिक पद के अभ्यर्थी को अंग्रेजी में पैंतीस शब्द प्रति मिनट अथवा हिंदी में तीस शब्द प्रति मिनट की गति से टाइप करना होता है। नियमित अभ्यास, सही उँगली स्थिति और धैर्य ही गति और शुद्धता बढ़ाने का सबसे अच्छा मार्ग है। प्रतिदिन छोटे सत्र सप्ताह में एक लंबे सत्र से बेहतर होते हैं। पहले आरामदायक गति पर पूर्ण शुद्धता का लक्ष्य रखें, फिर धीरे-धीरे गति बढ़ाएँ और त्रुटियाँ कम रखें। परीक्षा भवन में शांत रहें, आरंभ करने से पहले गद्यांश को शीघ्र पढ़ें और प्रत्येक छोटी त्रुटि सुधारने के लिए न रुकें, क्योंकि समय किसी की प्रतीक्षा नहीं करता। कई महीनों का निरंतर प्रयास और हर अभ्यास सत्र का सावधानीपूर्वक विश्लेषण आपके प्रदर्शन को निरंतर बढ़ाएगा।';
const CHSL_DEO_PASSAGE = CHSL_EN_PASSAGE;
const CHSL_DEO15_PASSAGE = CHSL_EN_PASSAGE + ' ' + CHSL_EN_PASSAGE.replace('Combined Higher Secondary Level Examination', 'CHSL examination');
const CHSL_PRESETS = [
  { key: 'ldc-en', minutes: 10, kind: 'wpm', target: 35, passage: CHSL_EN_PASSAGE,
    label: 'LDC/JSA English — 35 wpm · 10 min', labelHi: 'LDC/JSA English — 35 wpm · 10 मिनट' },
  { key: 'ldc-hi', minutes: 10, kind: 'wpm', target: 30, passage: CHSL_HI_PASSAGE,
    label: 'LDC/JSA Hindi — 30 wpm · 10 min (Mangal)', labelHi: 'LDC/JSA हिंदी — 30 wpm · 10 मिनट (Mangal)' },
  { key: 'deo-8000', minutes: 15, kind: 'kdph', target: 8000, passage: CHSL_DEO_PASSAGE,
    label: 'DEO Skill — 8,000 key depressions/hour · 15 min', labelHi: 'DEO स्किल — 8,000 की-डिप्रेशन/घंटा · 15 मिनट' },
  { key: 'deo-15000', minutes: 15, kind: 'kdph', target: 15000, passage: CHSL_DEO15_PASSAGE,
    label: 'DEO (Para 8.1) — 15,000 key depressions/hour · 15 min', labelHi: 'DEO (Para 8.1) — 15,000 की-डिप्रेशन/घंटा · 15 मिनट' },
];
function ChslTyping({lang, nav}) {
  const hi = lang === 'hi';
  const [presetKey, setPresetKey] = useState('ldc-en');
  const preset = CHSL_PRESETS.find((p) => p.key === presetKey) || CHSL_PRESETS[0];
  const passage = preset.passage;
  const totalSecs = preset.minutes * 60;
  const [text, setText] = useState('');
  const [start, setStart] = useState(null);
  const [now, setNow] = useState(null);
  const [done, setDone] = useState(false);
  useEffect(() => {
    if (!start || done) return undefined;
    const t = setInterval(() => {
      const n = Date.now(); setNow(n);
      if (n - start >= totalSecs * 1000) setDone(true);
    }, 500);
    return () => clearInterval(t);
  }, [start, done, totalSecs]);
  const reset = (key) => { if (key) setPresetKey(key); setText(''); setStart(null); setNow(null); setDone(false); };
  const elapsed = start ? Math.min(totalSecs, Math.max(1, Math.floor(((done && now ? now : (now || start)) - start) / 1000))) : 0;
  const remain = totalSecs - elapsed;
  const mm = String(Math.floor(remain / 60)).padStart(2, '0');
  const ss = String(remain % 60).padStart(2, '0');
  const depressions = text.length;
  const errors = [...text].filter((ch, i) => ch !== passage[i]).length;
  const errorPct = depressions ? (100 * errors / depressions) : 0;
  const wpm = elapsed ? Math.round((depressions / 5) / (elapsed / 60)) : 0;
  const kdph = elapsed ? Math.round(depressions / (elapsed / 3600)) : 0;
  const speed = preset.kind === 'wpm' ? wpm : kdph;
  const completed = depressions >= passage.length;
  const targetMet = done && speed >= preset.target;
  const finish = () => { if (start) { setNow(Date.now()); setDone(true); } };
  return <div className="space-y-5"><div className={card}>
    <p className="text-sm text-[#3D4A57] leading-relaxed">{hi
      ? 'SSC CHSL Tier-II Typing/Skill केवल अर्हक है और मेरिट /360 में कभी नहीं जुड़ता। LDC/JSA: English टाइपिंग 35 wpm या हिंदी टाइपिंग 30 wpm (Mangal फ़ॉन्ट), 10 मिनट। DEO: 8,000 की-डिप्रेशन प्रति घंटा, और निर्दिष्ट विभागों (Para 8.1) हेतु 15,000 प्रति घंटा, 15 मिनट। नोटिस में कोई आधिकारिक त्रुटि सीमा नहीं दी गई है, इसलिए यहाँ त्रुटि प्रतिशत और गति लक्ष्य पूरा हुआ या नहीं — केवल यही दिखाया गया है; अंतिम अर्हक मानक SSC तय करता है।'
      : 'SSC CHSL Tier-II Typing/Skill is qualifying only and never adds to the merit /360. LDC/JSA: English typing 35 wpm or Hindi typing 30 wpm (Mangal font), 10 minutes. DEO: 8,000 key depressions per hour, and 15,000 per hour for the specified departments (Para 8.1), 15 minutes. The notice states no official error cap, so this tool shows your error percentage and whether the speed target is met — SSC fixes the final qualifying standard.'}</p>
    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2" role="group" aria-label={hi ? 'टाइपिंग प्रीसेट चुनें' : 'Choose typing preset'}>
      {CHSL_PRESETS.map((p) => (
        <button key={p.key} onClick={() => reset(p.key)}
          className={`px-3 py-2.5 rounded-xl border text-sm font-bold text-left ${p.key === presetKey ? 'border-[#C24E0A] bg-[#FFF3EC] text-[#102A43] dark:text-[#F8FAFC]' : 'border-[#C9DCEC] dark:border-[#252B3B] bg-white dark:bg-[#141822] text-[#3D4A57] dark:text-[#CBD5E1]'}`}>
          {hi ? p.labelHi : p.label}
        </button>
      ))}
    </div>
    {presetKey === 'ldc-hi' && (
      <p className="rounded-xl bg-[#FFF7F0] border border-[#F3C9A8] p-4 text-sm text-[#3D4A57] leading-relaxed">
        {hi
          ? 'महत्वपूर्ण: असली परीक्षा में हिंदी टाइपिंग Mangal फ़ॉन्ट में InScript कीबोर्ड लेआउट पर होती है। यहाँ अभ्यास के लिए आप अपने डिवाइस का हिंदी कीबोर्ड उपयोग कर सकते हैं, परंतु फोनेटिक (Roman से हिंदी) टाइपिंग असली परीक्षा से अलग होती है — परीक्षा से पहले डेस्कटॉप/लैपटॉप पर InScript लेआउट का अभ्यास अवश्य करें। यह टूल डेस्कटॉप पर सबसे अच्छा चलता है; फोन पर गति वास्तविक परीक्षा जैसी नहीं मापी जा सकती।'
          : 'Important: in the real exam, Hindi typing is in Mangal font on the InScript keyboard layout. You may practise here with your device Hindi keyboard, but phonetic (Roman-to-Hindi) typing is different from the real exam — practise the InScript layout on a desktop/laptop before the exam. This tool works best on desktop; speed on a phone does not match exam conditions.'}
      </p>
    )}
    <p className="text-[#102A43] font-black text-lg tabular-nums">{hi ? 'शेष समय' : 'Time left'}: {mm}:{ss}</p>
    <p className="rounded-xl bg-[#EFF5FB] p-4 text-[#3D4A57] leading-relaxed select-none" aria-label="Typing passage">{passage}</p>
    <textarea disabled={done} rows={8} className={inp}
      placeholder={hi ? 'यहाँ टाइप करना शुरू करें — टाइमर स्वतः प्रारंभ हो जाएगा' : 'Start typing here — the timer will begin automatically'}
      value={text}
      onChange={(e) => { if (!start) { setStart(Date.now()); setNow(Date.now()); } const v = e.target.value.slice(0, passage.length); setText(v); if (v.length >= passage.length) { setNow(Date.now()); setDone(true); } }} />
    <p className="text-[#102A43] font-bold tabular-nums">
      {preset.kind === 'wpm'
        ? <>{hi ? 'गति' : 'Speed'}: {wpm} wpm ({hi ? 'लक्ष्य' : 'target'} {preset.target} wpm)</>
        : <>{hi ? 'की-डिप्रेशन' : 'Key depressions'}: {depressions} / {passage.length} • {kdph.toLocaleString('en-IN')} {hi ? 'प्रति घंटा' : 'per hour'} ({hi ? 'लक्ष्य' : 'target'} {preset.target.toLocaleString('en-IN')})</>}
      {' '}• {hi ? 'त्रुटियाँ' : 'Errors'}: {errors} • {hi ? 'त्रुटि प्रतिशत' : 'Error %'}: {errorPct.toFixed(1)}%
    </p>
    {done && (
      <p className={`rounded-xl p-4 font-bold ${targetMet ? 'bg-[#DCFCE7] text-[#15803D]' : 'bg-[#FEE2E2] text-[#B91C1C]'}`}>
        {targetMet
          ? (hi ? `गति लक्ष्य पूरा हुआ (अभ्यास): ${preset.kind === 'wpm' ? `${wpm} wpm` : `${kdph.toLocaleString('en-IN')} की-डिप्रेशन/घंटा`}, त्रुटि ${errorPct.toFixed(1)}%। अंतिम अर्हक मानक SSC तय करता है।`
                : `Speed target met (practice): ${preset.kind === 'wpm' ? `${wpm} wpm` : `${kdph.toLocaleString('en-IN')} key depressions/hour`}, errors ${errorPct.toFixed(1)}%. SSC fixes the final qualifying standard.`)
          : (hi ? `गति लक्ष्य अभी पूरा नहीं हुआ (अभ्यास): ${preset.kind === 'wpm' ? `${wpm} wpm (लक्ष्य ${preset.target})` : `${kdph.toLocaleString('en-IN')} की-डिप्रेशन/घंटा (लक्ष्य ${preset.target.toLocaleString('en-IN')})`}${completed ? '' : ', गद्यांश अधूरा रहा'}, त्रुटि ${errorPct.toFixed(1)}%। रोज़ अभ्यास करें और फिर प्रयास करें।`
                : `Speed target not met yet (practice): ${preset.kind === 'wpm' ? `${wpm} wpm (target ${preset.target})` : `${kdph.toLocaleString('en-IN')} key depressions/hour (target ${preset.target.toLocaleString('en-IN')})`}${completed ? '' : ', passage incomplete'}, errors ${errorPct.toFixed(1)}%. Practise daily and try again.`)}
      </p>
    )}
    <div className="flex flex-wrap gap-2">
      {!done && start && <button onClick={finish} className="px-3 py-2 rounded-lg bg-[#C24E0A] text-white text-sm font-bold">{hi ? 'जमा करें और परिणाम देखें' : 'Submit and see result'}</button>}
      <button onClick={() => reset()} className="px-3 py-2 rounded-lg border border-[#C9DCEC] text-[#102A43] text-sm font-bold">{hi ? 'पुनः प्रयास करें' : 'Try again'}</button>
      <button onClick={() => nav('ssc-chsl')} className="px-3 py-2 rounded-lg border border-[#C9DCEC] text-[#102A43] text-sm font-bold">{hi ? 'SSC CHSL मॉक टेस्ट' : 'SSC CHSL Mock Tests'}</button>
    </div>
  </div><Cta nav={nav} lang={lang} path="/tools/ssc-chsl-typing-test" shareText={`My SSC CHSL typing practice: ${preset.kind === 'wpm' ? `${wpm} wpm` : `${kdph} key depressions/hour`}, ${errorPct.toFixed(1)}% errors. Practise free without logging in:`} /></div>;
}
// Contribution type values are submitted to the backend (issue_type), so they
// are kept unchanged; only the visible labels are professional copy.
const CONTRIBUTION_TYPES = [
  ['Galat sawal sudhar','Correct an incorrect question','गलत प्रश्न का सुधार'],
  ['Hindi anuvaad sudhar','Improve a Hindi translation','हिंदी अनुवाद का सुधार'],
  ['Naya sawal','Submit a new question','नया प्रश्न भेजें'],
  ['Notes','Submit notes','नोट्स भेजें'],
];
const REASON_LABELS = {
  contribution_award: ['Contribution approved','योगदान स्वीकृत'],
  redeem_pro_7d: ['Redeemed: 7 days PRO','रिडीम किया गया: 7 दिन PRO'],
};
function defaultAwardPoints(issueType='') {
  if (issueType.includes('Notes')) return 30;
  if (issueType.includes('Naya sawal')) return 20;
  return 10;
}
function PointsPanel({lang,onOpenAuth}) {
  const hi = lang==='hi';
  const [state,setState]=useState('loading'); // loading | guest | ready | error
  const [balance,setBalance]=useState(0); const [history,setHistory]=useState([]);
  const [isAdmin,setIsAdmin]=useState(false); const [pending,setPending]=useState([]);
  const [awardPts,setAwardPts]=useState({}); const [busy,setBusy]=useState('');
  const [msg,setMsg]=useState(''); const [err,setErr]=useState('');
  async function load() {
    try {
      const {data:{user}}=await supabase.auth.getUser();
      if (!user) { setState('guest'); return; }
      const [{data:bal,error:balErr},{data:rows},{data:prof}] = await Promise.all([
        supabase.rpc('get_my_points_balance'),
        supabase.from('points_ledger').select('delta,reason,created_at').order('created_at',{ascending:false}).limit(8),
        supabase.from('profiles').select('is_admin').eq('id',user.id).maybeSingle(),
      ]);
      if (balErr) throw balErr;
      setBalance(bal?.balance ?? 0); setHistory(rows||[]);
      const admin = Boolean(prof?.is_admin); setIsAdmin(admin);
      if (admin) {
        const {data:reports}=await supabase.from('question_reports')
          .select('id,reporter_id,reporter_email,issue_type,question_preview,created_at')
          .like('issue_type','Contribution:%').eq('status','open')
          .order('created_at',{ascending:true}).limit(20);
        setPending(reports||[]);
      }
      setState('ready');
    } catch(e) { setState('error'); }
  }
  useEffect(()=>{ load(); },[]);
  async function redeem() {
    setBusy('redeem'); setMsg(''); setErr('');
    const {data,error}=await supabase.rpc('redeem_points');
    if (error) {
      console.error('Points redemption failed:', error);
      setErr(hi?'रिडीम नहीं हो सका। कृपया पुनः प्रयास करें।':'Redemption could not be completed. Please try again.');
    } else {
      const until=data?.pass_pro_expires_at?new Date(data.pass_pro_expires_at).toLocaleDateString(hi?'hi-IN':'en-IN',{day:'numeric',month:'long',year:'numeric'}):'';
      setMsg(hi?`सफल रहा। 7 दिन का PRO सक्रिय कर दिया गया है${until?`, ${until} तक वैध`:''}।`:`Success. 7 days of PRO has been activated${until?`, valid until ${until}`:''}.`);
      await load();
    }
    setBusy('');
  }
  async function award(report) {
    const pts=awardPts[report.id] ?? defaultAwardPoints(report.issue_type);
    setBusy(report.id); setMsg(''); setErr('');
    const {error}=await supabase.rpc('award_contribution_points',{p_report_id:report.id,p_points:pts});
    if (error) setErr(error.message);
    else { setMsg(`Approved. ${pts} points awarded.`); setPending(p=>p.filter(r=>r.id!==report.id)); }
    setBusy('');
  }
  const pct=Math.min(100,Math.round((balance/100)*100));
  return <section className={card} aria-label={hi?'आपके पॉइंट':'Your points'}>
    <div className="flex flex-wrap items-end justify-between gap-3">
      <div>
        <h2 className="font-black text-[#102A43] text-lg">{hi?'आपके पॉइंट':'Your Points'}</h2>
        <p className="text-sm text-[#3D4A57]">{hi?'100 पॉइंट = 7 दिन PRO, सभी टेस्ट अनलॉक (विज्ञापन दिखेंगे; केवल पेड Pass Pro विज्ञापन-मुक्त है)। महीने में एक बार रिडीम करें। पॉइंट केवल प्रशासनिक स्वीकृति के बाद दिए जाते हैं।':'100 points = 7 days PRO with all tests unlocked (ads still show; only paid Pass Pro is ad-free). Redeem once a month. Points are awarded only after admin approval.'}</p>
      </div>
      {state==='ready' && <p className="text-3xl font-black text-[#102A43]">{balance} <span className="text-sm font-bold text-[#5B6570]">/ 100</span></p>}
    </div>
    {state==='loading' && <p className="text-sm text-[#5B6570]">{hi?'पॉइंट लोड हो रहे हैं…':'Loading your points…'}</p>}
    {state==='guest' && <div className="space-y-3">
      <p className="text-sm text-[#3D4A57]">{hi?'पॉइंट अर्जित करने और रिडीम करने के लिए कृपया पहले लॉगिन करें, ताकि स्वीकृत योगदान पर पॉइंट आपके खाते में जोड़े जा सकें।':'Please log in first to earn and redeem points, so points for an approved contribution can be credited to your account.'}</p>
      {onOpenAuth && <button onClick={()=>onOpenAuth()} className="px-4 py-2.5 rounded-xl bg-[#C24E0A] text-white font-black">{hi?'लॉगिन करें':'Log In'}</button>}
    </div>}
    {state==='error' && <p className="text-sm text-[#B3261E]">{hi?'आपके पॉइंट लोड नहीं हो सके। कृपया पृष्ठ पुनः लोड करें।':'Your points could not be loaded. Please reload the page.'}</p>}
    {state==='ready' && <>
      <div className="h-2.5 rounded-full bg-[#E3EAF2] overflow-hidden" role="progressbar" aria-valuenow={pct} aria-valuemin="0" aria-valuemax="100">
        <div className="h-full bg-[#C24E0A] rounded-full" style={{width:`${pct}%`}} />
      </div>
      <div className="flex flex-wrap items-center gap-3">
        <button onClick={redeem} disabled={balance<100||busy==='redeem'}
          className="px-4 py-2.5 rounded-xl bg-[#C24E0A] text-white font-black disabled:bg-[#D8DEE6] disabled:text-[#5B6570] disabled:cursor-not-allowed">
          {busy==='redeem'?(hi?'रिडीम हो रहा है…':'Redeeming…'):(hi?'100 पॉइंट रिडीम करें — 7 दिन PRO':'Redeem 100 Points — 7 Days PRO')}
        </button>
        {balance<100 && <p className="text-sm text-[#5B6570]">{hi?`रिडीम करने के लिए ${100-balance} पॉइंट और चाहिए।`:`${100-balance} more points needed to redeem.`}</p>}
      </div>
      {history.length>0 && <div>
        <h3 className="font-bold text-[#102A43] text-sm">{hi?'हाल की गतिविधि':'Recent activity'}</h3>
        <ul className="mt-2 divide-y divide-[#E3EAF2] text-sm">
          {history.map((h,i)=><li key={i} className="py-2 flex justify-between gap-3">
            <span className="text-[#3D4A57]">{(REASON_LABELS[h.reason]||[h.reason,h.reason])[hi?1:0]}<span className="text-[#5B6570]"> • {new Date(h.created_at).toLocaleDateString(hi?'hi-IN':'en-IN')}</span></span>
            <span className={h.delta>0?'font-black text-[#1E7A46]':'font-black text-[#B34A08]'}>{h.delta>0?'+':''}{h.delta}</span>
          </li>)}
        </ul>
      </div>}
    </>}
    {msg && <p className="text-sm font-bold text-[#1E7A46]">{msg}</p>}
    {err && <p className="text-sm font-bold text-[#B3261E]">{err}</p>}
    {isAdmin && <div className="border-t border-[#E3EAF2] pt-4 space-y-3">
      <h3 className="font-black text-[#102A43]">Admin: Pending Contributions ({pending.length})</h3>
      {pending.length===0 && <p className="text-sm text-[#5B6570]">No contributions are waiting for review.</p>}
      {pending.map(r=><div key={r.id} className="rounded-xl bg-[#EFF5FB] p-3 space-y-2 text-sm">
        <p className="text-[#3D4A57]"><b className="text-[#102A43]">{r.issue_type.replace('Contribution: ','')}</b> • {r.reporter_id?(r.reporter_email||'Logged-in contributor'):'Guest (cannot receive points)'}<br/>{r.question_preview||''}</p>
        <div className="flex flex-wrap gap-2 items-center">
          <select className="rounded-lg border border-[#C9DCEC] dark:border-[#252B3B] bg-white dark:bg-[#141822] px-2 py-2 text-[#1C2733] dark:text-[#F8FAFC]" value={awardPts[r.id] ?? defaultAwardPoints(r.issue_type)}
            onChange={e=>setAwardPts(p=>({...p,[r.id]:Number(e.target.value)}))}>
            {[10,20,30].map(n=><option key={n} value={n}>{n} points</option>)}
          </select>
          <button disabled={busy===r.id||!r.reporter_id} onClick={()=>award(r)}
            className="px-3 py-2 rounded-lg bg-[#1E7A46] text-white font-bold disabled:bg-[#D8DEE6] disabled:text-[#5B6570] disabled:cursor-not-allowed">
            {busy===r.id?'Approving…':'Approve & Award Points'}
          </button>
        </div>
      </div>)}
    </div>}
  </section>;
}
function Contribute({lang,nav,onOpenAuth}) {
  const hi = lang==='hi';
  const [type,setType]=useState('Galat sawal sudhar'); const [title,setTitle]=useState(''); const [details,setDetails]=useState(''); const [contact,setContact]=useState('');
  const [msg,setMsg]=useState(''); const [busy,setBusy]=useState(false);
  async function submit(e){ e.preventDefault(); setBusy(true); setMsg('');
    try{ const {data}=await supabase.auth.getUser().catch(()=>({data:null}));
      const {error}=await supabase.from('question_reports').insert({
        reporter_id:data?.user?.id||null, reporter_email:data?.user?.email||contact||'Guest Contributor',
        question_uid:`contrib_${Date.now()}`, issue_type:`Contribution: ${type}`,
        issue_note:`${details.trim()}${contact?`\nContact: ${contact}`:''}`, question_preview:title.trim().slice(0,220), status:'open'});
      if(error) throw error;
      supabase.functions.invoke('telegram-notify',{body:{mode:'report_alert',question_uid:'contribution'}}).catch(()=>{});
      setMsg(hi?'धन्यवाद। आपका योगदान समीक्षा के लिए भेज दिया गया है। सही पाए जाने पर आपको पॉइंट मिलेंगे।':'Thank you. Your contribution has been submitted for review. You will receive points if it is accepted.'); setTitle(''); setDetails('');
    }catch(err){ setMsg(hi?'आपका योगदान भेजा नहीं जा सका। कृपया अपना इंटरनेट कनेक्शन जाँचकर पुनः प्रयास करें, या support@railwayprep.com पर भेजें।':'Your contribution could not be submitted. Please check your internet connection and try again, or email support@railwayprep.com.'); }
    setBusy(false);
  }
  const rewardCards = [
    ['Correct an incorrect question','गलत प्रश्न का सुधार','10 points','10 पॉइंट'],
    ['Improve a Hindi translation','हिंदी अनुवाद का सुधार','10 points','10 पॉइंट'],
    ['Submit a new question (with answer and explanation)','नया प्रश्न भेजें (उत्तर और व्याख्या सहित)','20 points','20 पॉइंट'],
    ['Submit your notes','अपने नोट्स भेजें','30 points','30 पॉइंट'],
  ];
  const pointRules = hi ? [
    '100 पॉइंट = 7 दिन का मुफ़्त PRO। पॉइंट केवल समीक्षा में सही पाए गए योगदान पर मिलते हैं।',
    'प्रतिलिपि किए गए प्रश्न या नोट्स, गलत उत्तर, अथवा बिना स्रोत की जानकारी पर पॉइंट नहीं मिलेंगे।',
    'उत्तर अपने शब्दों में समझाकर भेजें; यदि प्रश्न आधिकारिक पेपर से है, तो परीक्षा और शिफ्ट का उल्लेख करें।',
    'सप्ताह के सर्वश्रेष्ठ योगदानकर्ताओं के नाम यहाँ और Telegram पर प्रकाशित किए जाएँगे।',
  ] : [
    '100 points = 7 days of PRO free. Points are awarded only for contributions accepted after review.',
    'Copied questions or notes, incorrect answers, and information without a source will not earn points.',
    'Explain the answer in your own words. If the question is from an official paper, mention the exam and shift.',
    'The names of the best contributors each week will be published here and on Telegram.',
  ];
  return <div className="space-y-5">
    <PointsPanel lang={lang} onOpenAuth={onOpenAuth} />
    <div className="grid sm:grid-cols-2 gap-3">
      {rewardCards.map(([enTitle,hiTitle,enPoints,hiPoints])=>
      <div key={enTitle} className="rounded-2xl border border-[#E3EAF2] dark:border-[#252B3B] bg-white dark:bg-[#141822] shadow-[0_4px_18px_rgba(16,42,67,0.06)] p-4"><p className="font-black text-[#102A43]">{hi?hiTitle:enTitle}</p><p className="text-[#B34A08] font-bold text-sm">{hi?hiPoints:enPoints} ({hi?'समीक्षा के बाद':'after review'})</p></div>)}
    </div>
    <div className={card}><h2 className="font-black text-[#102A43] text-lg">{hi?'पॉइंट कैसे कार्य करते हैं':'How points work'}</h2>
      <ul className="list-disc pl-5 text-sm text-[#3D4A57] space-y-1">
        {pointRules.map(rule=><li key={rule}>{rule}</li>)}
      </ul>
      <div className="rounded-xl bg-[#EFF5FB] p-4 text-sm text-[#3D4A57]"><b className="text-[#102A43]">{hi?'इस सप्ताह के शीर्ष योगदानकर्ता:':'Top contributors this week:'}</b> {hi?'अभी कोई नहीं है — आप पहले योगदानकर्ता बन सकते हैं। हम कोई काल्पनिक नाम प्रकाशित नहीं करते।':'There are none yet — you could be the first contributor. We do not publish invented names.'}</div>
    </div>
    <form onSubmit={submit} className={card}>
      <h2 className="font-black text-[#102A43] text-lg">{hi?'योगदान भेजें':'Submit a contribution'}</h2>
      <select className={inp} value={type} onChange={e=>setType(e.target.value)}>{CONTRIBUTION_TYPES.map(([value,enLabel,hiLabel])=><option key={value} value={value}>{hi?hiLabel:enLabel}</option>)}</select>
      <input required className={inp} placeholder={hi?'प्रश्न / नोट्स का संक्षिप्त शीर्षक':'Short title for the question / notes'} value={title} onChange={e=>setTitle(e.target.value)} />
      <textarea required rows={5} className={inp} placeholder={hi?'संपूर्ण विवरण लिखें: प्रश्न, सही उत्तर, व्याख्या सहित समाधान, और यदि ज्ञात हो तो परीक्षा/शिफ्ट':'Write the full details: the question, the correct answer, an explained solution, and the exam/shift if known'} value={details} onChange={e=>setDetails(e.target.value)} />
      <input className={inp} placeholder={hi?'नाम / ईमेल (पॉइंट के लिए, वैकल्पिक)':'Name / email (for points, optional)'} value={contact} onChange={e=>setContact(e.target.value)} />
      <button disabled={busy} className="px-4 py-2.5 rounded-xl bg-[#C24E0A] text-white font-black">{busy?(hi?'भेजा जा रहा है…':'Submitting…'):(hi?'योगदान भेजें':'Submit contribution')}</button>
      {msg && <p className="text-sm text-[#1E7A46]">{msg}</p>}
    </form>
    <Cta nav={nav} lang={lang} path="/contribute" shareText="Help improve questions on RailwayPrep, earn points and gain PRO access days:" />
  </div>;
}
function OpenBank({lang,nav}) {
  const hi = lang==='hi';
  const snippet='<a href="https://railwayprep.com/pyq-explorer">Railway PYQ — RailwayPrep PRO</a>';
  return <div className="space-y-5"><div className={card}>
    {hi
      ? <p className="text-[#3D4A57]">शिक्षक, ब्लॉग और Telegram चैनल संचालक हमारे खुले PYQ पृष्ठ अपने विद्यार्थियों के साथ साझा कर सकते हैं। शर्त केवल यह है: <b className="text-[#102A43]">RailwayPrep PRO का नाम और लिंक</b> साथ रहे, प्रश्न-उत्तर में कोई परिवर्तन न किया जाए, और यह न कहा जाए कि यह आधिकारिक RRB वेबसाइट है।</p>
      : <p className="text-[#3D4A57]">Teachers, blogs and Telegram channel owners may share our open PYQ pages with their students. The only conditions are that the <b className="text-[#102A43]">RailwayPrep PRO name and link</b> remain in place, the questions and answers are not altered, and it is not presented as an official RRB website.</p>}
    <div className="flex flex-wrap gap-2">
      <button onClick={()=>nav('pyq-explorer')} className="px-4 py-2.5 rounded-xl bg-[#C24E0A] text-white font-black">{hi?'PYQ बैंक खोलें':'Open PYQ Bank'}</button>
      <button onClick={()=>nav('contribute')} className="px-4 py-2.5 rounded-xl border border-[#C9DCEC] text-[#102A43] font-bold">{hi?'प्रश्न का योगदान दें':'Contribute a Question'}</button>
      <button onClick={()=>nav(hi?'hi/daily-quiz-widget':'daily-quiz-widget')} className="px-4 py-2.5 rounded-xl border border-[#C9DCEC] text-[#102A43] font-bold">{hi?'दैनिक प्रश्नोत्तरी विजेट लगाएँ':'Embed the Daily Quiz Widget'}</button>
    </div>
    <label className="text-sm text-[#3D4A57] block">{hi?'अपनी वेबसाइट पर लगाने के लिए लिंक कोड':'Link code to add to your website'}<textarea readOnly rows={2} className={inp} value={snippet} onFocus={e=>e.target.select()} /></label>
    <p className="text-xs text-[#5B6570]">{hi?'विद्यार्थियों द्वारा भेजे गए नोट्स और प्रश्न समीक्षा के बाद ही खुले बैंक में योगदानकर्ता के नाम सहित शामिल किए जाएँगे।':'Notes and questions submitted by students will be added to the open bank only after review, with the contributor’s name.'}</p>
  </div><Cta nav={nav} lang={lang} path="/open-question-bank" shareText="Use open railway PYQs with credit and a link:" /></div>;
}
// SSC Stenographer Grade C & D dictation skill practice — free tool.
// Skill test is qualifying only: 10-minute dictation (Grade C 100 wpm,
// Grade D 80 wpm, English or Hindi), transcription on computer
// (Grade C EN 40 / HI 55 min; Grade D EN 50 / HI 65 min; Hindi Mangal
// mandatory). Dictation uses the browser Web Speech API (free TTS);
// speed is calibrated by words-per-minute rate. Passages are written by
// RailwayPrep for practice. No official error cap is claimed — SSC fixes
// the qualifying standard; this tool shows error % only.
const STENO_EN_PASSAGE = 'The Staff Selection Commission conducts the Stenographer Grade C and D Examination every year to recruit stenographers for ministries, departments and organisations of the Government of India. The computer based examination contains questions from general intelligence and reasoning, general awareness and English language and comprehension. English carries one hundred questions and therefore half of the total marks, so a serious candidate gives this part the maximum practice time. After the written examination, shortlisted candidates appear in the skill test, which is qualifying in nature. In the skill test, a passage is dictated for ten minutes at a fixed speed, and the candidate first takes it down in shorthand and then transcribes it on the computer within the prescribed time. For Grade C the speed of dictation is one hundred words per minute, while for Grade D it is eighty words per minute. Accuracy matters as much as speed, because mistakes in transcription can lead to disqualification even after a good written score. Regular dictation practice, careful revision of shorthand outlines and honest checking of every transcription are the surest way to qualify. Candidates should also read the official notification completely, understand the eligibility conditions for both grades and keep their documents ready well before the document verification stage. A candidate who practises a little every day, measures speed honestly and works on accuracy before chasing higher speed will find the skill test far easier on the day of the examination.';
const STENO_HI_PASSAGE = 'कर्मचारी चयन आयोग भारत सरकार के मंत्रालयों, विभागों और संगठनों में आशुलिपिकों की भर्ती के लिए हर वर्ष आशुलिपिक ग्रेड सी और डी परीक्षा आयोजित करता है। कंप्यूटर आधारित परीक्षा में सामान्य बुद्धिमत्ता और तर्कशक्ति, सामान्य जागरूकता तथा अंग्रेजी भाषा और समझ के प्रश्न होते हैं। अंग्रेजी में सौ प्रश्न होते हैं, इसलिए कुल अंकों का आधा भाग इसी से आता है और गंभीर अभ्यर्थी इस भाग को सबसे अधिक अभ्यास समय देता है। लिखित परीक्षा के बाद छँटे हुए अभ्यर्थी कौशल परीक्षण में सम्मिलित होते हैं, जो केवल अर्हक प्रकृति का होता है। कौशल परीक्षण में दस मिनट तक निश्चित गति से गद्यांश बोला जाता है और अभ्यर्थी पहले उसे आशुलिपि में लिखता है, फिर निर्धारित समय में कंप्यूटर पर उसका लिप्यंतरण करता है। ग्रेड सी के लिए डिक्टेशन की गति सौ शब्द प्रति मिनट और ग्रेड डी के लिए अस्सी शब्द प्रति मिनट होती है। शुद्धता गति जितनी ही महत्वपूर्ण है, क्योंकि लिप्यंतरण की गलतियाँ अच्छे लिखित अंक के बाद भी अयोग्यता का कारण बन सकती हैं। नियमित डिक्टेशन अभ्यास, आशुलिपि रूपरेखाओं का सावधानीपूर्वक दोहराव और हर लिप्यंतरण की ईमानदार जाँच ही अर्हता प्राप्त करने का सबसे अच्छा मार्ग है। अभ्यर्थियों को आधिकारिक अधिसूचना पूरी पढ़नी चाहिए, दोनों ग्रेडों की पात्रता शर्तें समझनी चाहिए और दस्तावेज सत्यापन से बहुत पहले अपने दस्तावेज तैयार रखने चाहिए।';
const STENO_PRESETS = [
  { key: 'd-en', grade: 'D', langCode: 'en-IN', wpm: 80, transcribeMin: 50, passage: STENO_EN_PASSAGE,
    label: 'Grade D English — Dictation 80 wpm · Transcription 50 min', labelHi: 'Grade D English — डिक्टेशन 80 wpm · ट्रांसक्रिप्शन 50 मिनट' },
  { key: 'c-en', grade: 'C', langCode: 'en-IN', wpm: 100, transcribeMin: 40, passage: STENO_EN_PASSAGE,
    label: 'Grade C English — Dictation 100 wpm · Transcription 40 min', labelHi: 'Grade C English — डिक्टेशन 100 wpm · ट्रांसक्रिप्शन 40 मिनट' },
  { key: 'd-hi', grade: 'D', langCode: 'hi-IN', wpm: 80, transcribeMin: 65, passage: STENO_HI_PASSAGE,
    label: 'Grade D Hindi — Dictation 80 wpm · Transcription 65 min (Mangal)', labelHi: 'Grade D हिंदी — डिक्टेशन 80 wpm · ट्रांसक्रिप्शन 65 मिनट (Mangal)' },
  { key: 'c-hi', grade: 'C', langCode: 'hi-IN', wpm: 100, transcribeMin: 55, passage: STENO_HI_PASSAGE,
    label: 'Grade C Hindi — Dictation 100 wpm · Transcription 55 min (Mangal)', labelHi: 'Grade C हिंदी — डिक्टेशन 100 wpm · ट्रांसक्रिप्शन 55 मिनट (Mangal)' },
];
function StenoSkill({lang, nav}) {
  const hi = lang === 'hi';
  const [presetKey, setPresetKey] = useState('d-en');
  const preset = STENO_PRESETS.find((p) => p.key === presetKey) || STENO_PRESETS[0];
  const passage = preset.passage;
  const words = passage.split(/\s+/).filter(Boolean);
  const dictationSecs = Math.round((words.length / preset.wpm) * 60);
  const [phase, setPhase] = useState('ready'); // ready | dictation | transcribe | done
  const [text, setText] = useState('');
  const [start, setStart] = useState(null);
  const [now, setNow] = useState(null);
  const [showPassage, setShowPassage] = useState(false);
  const totalSecs = preset.transcribeMin * 60;
  useEffect(() => {
    if (phase !== 'transcribe' || !start) return undefined;
    const t = setInterval(() => {
      const n = Date.now(); setNow(n);
      if (n - start >= totalSecs * 1000) setPhase('done');
    }, 500);
    return () => clearInterval(t);
  }, [phase, start, totalSecs]);
  useEffect(() => () => { try { window.speechSynthesis && window.speechSynthesis.cancel(); } catch (e) { /* noop */ } }, []);
  const reset = (key) => {
    try { window.speechSynthesis && window.speechSynthesis.cancel(); } catch (e) { /* noop */ }
    if (key) setPresetKey(key);
    setPhase('ready'); setText(''); setStart(null); setNow(null); setShowPassage(false);
  };
  const speak = () => {
    try {
      const synth = window.speechSynthesis;
      if (!synth) return;
      synth.cancel();
      const utter = new SpeechSynthesisUtterance(passage);
      utter.lang = preset.langCode;
      // Calibrate: default TTS ~150-160 wpm at rate 1; scale to target wpm.
      utter.rate = Math.max(0.4, Math.min(1.4, preset.wpm / 155));
      const voices = synth.getVoices() || [];
      const voice = voices.find((v) => v.lang && v.lang.toLowerCase().startsWith(preset.langCode.slice(0, 2)));
      if (voice) utter.voice = voice;
      utter.onend = () => { setPhase('transcribe'); setStart(Date.now()); setNow(Date.now()); };
      setPhase('dictation');
      synth.speak(utter);
    } catch (e) { /* TTS unavailable: user can reveal passage and transcribe */ }
  };
  const skipDictation = () => {
    try { window.speechSynthesis && window.speechSynthesis.cancel(); } catch (e) { /* noop */ }
    setPhase('transcribe'); setStart(Date.now()); setNow(Date.now());
  };
  const elapsed = start ? Math.min(totalSecs, Math.max(1, Math.floor(((now || start) - start) / 1000))) : 0;
  const remain = totalSecs - elapsed;
  const mm = String(Math.floor(remain / 60)).padStart(2, '0');
  const ss = String(remain % 60).padStart(2, '0');
  const typedWords = text.trim() ? text.trim().split(/\s+/) : [];
  const errors = typedWords.filter((w, i) => w !== words[i]).length + Math.max(0, words.length - typedWords.length);
  const errorPct = words.length ? (100 * errors / words.length) : 0;
  const accuracy = Math.max(0, 100 - errorPct);
  return <div className="space-y-5"><div className={card}>
    <p className="text-sm text-[#3D4A57] leading-relaxed">{hi
      ? 'SSC Stenographer स्किल टेस्ट केवल अर्हक है और मेरिट CBE स्कोर से तय होती है। 10 मिनट का डिक्टेशन — Grade C 100 wpm, Grade D 80 wpm (English या हिंदी) — फिर कंप्यूटर पर ट्रांसक्रिप्शन: Grade C English 40 / हिंदी 55 मिनट, Grade D English 50 / हिंदी 65 मिनट। हिंदी ट्रांसक्रिप्शन Mangal फ़ॉन्ट में अनिवार्य है। नीचे प्रीसेट चुनें, डिक्टेशन सुनकर आशुलिपि में लिखें, फिर समय के अंदर ट्रांसक्रिप्शन टाइप करें। कोई आधिकारिक त्रुटि सीमा यहाँ नहीं बताई गई है — अंतिम अर्हक मानक SSC तय करता है; यह टूल त्रुटि प्रतिशत दिखाता है।'
      : 'The SSC Stenographer skill test is qualifying only; merit is the CBE score. A 10-minute dictation — Grade C 100 wpm, Grade D 80 wpm (English or Hindi) — then transcription on computer: Grade C English 40 / Hindi 55 minutes, Grade D English 50 / Hindi 65 minutes. Hindi transcription must be in Mangal font. Choose a preset below, take the dictation down in shorthand, then type the transcription inside the time. No official error cap is claimed here — SSC fixes the qualifying standard; this tool shows your error percentage.'}</p>
    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2" role="group" aria-label={hi ? 'स्किल प्रीसेट चुनें' : 'Choose skill preset'}>
      {STENO_PRESETS.map((p) => (
        <button key={p.key} onClick={() => reset(p.key)}
          className={`px-3 py-2.5 rounded-xl border text-sm font-bold text-left ${p.key === presetKey ? 'border-[#C24E0A] bg-[#FFF3EC] text-[#102A43] dark:text-[#F8FAFC]' : 'border-[#C9DCEC] dark:border-[#252B3B] bg-white dark:bg-[#141822] text-[#3D4A57] dark:text-[#CBD5E1]'}`}>
          {hi ? p.labelHi : p.label}
        </button>
      ))}
    </div>
    {preset.langCode === 'hi-IN' && (
      <p className="rounded-xl bg-[#FFF7F0] border border-[#F3C9A8] p-4 text-sm text-[#3D4A57] leading-relaxed">
        {hi
          ? 'महत्वपूर्ण: असली परीक्षा में हिंदी ट्रांसक्रिप्शन Mangal फ़ॉन्ट में InScript कीबोर्ड लेआउट पर होती है — दूसरा फ़ॉन्ट मूल्यांकित नहीं होगा। यहाँ अभ्यास के लिए अपने डिवाइस का हिंदी कीबोर्ड उपयोग कर सकते हैं, परंतु परीक्षा से पहले डेस्कटॉप/लैपटॉप पर InScript लेआउट का अभ्यास अवश्य करें। हिंदी आवाज़ आपके ब्राउज़र की हिंदी TTS आवाज़ पर निर्भर करती है।'
          : 'Important: in the real exam, Hindi transcription is in Mangal font on the InScript keyboard layout — any other font will not be evaluated. You may practise here with your device Hindi keyboard, but practise the InScript layout on a desktop/laptop before the exam. The Hindi voice depends on your browser Hindi TTS voice.'}
      </p>
    )}
    <p className="text-[#102A43] font-bold tabular-nums">
      {hi ? 'गद्यांश' : 'Passage'}: {words.length} {hi ? 'शब्द' : 'words'} • {hi ? 'डिक्टेशन गति' : 'Dictation speed'}: {preset.wpm} wpm (~{Math.floor(dictationSecs / 60)}:{String(dictationSecs % 60).padStart(2, '0')}) • {hi ? 'ट्रांसक्रिप्शन समय' : 'Transcription time'}: {preset.transcribeMin} {hi ? 'मिनट' : 'min'}
      {phase === 'transcribe' && <> • {hi ? 'शेष समय' : 'Time left'}: {mm}:{ss}</>}
    </p>
    {phase === 'ready' && (
      <div className="flex flex-wrap gap-2">
        <button onClick={speak} className="px-4 py-2.5 rounded-xl bg-[#C24E0A] text-white font-black">{hi ? '▶ डिक्टेशन शुरू करें (सुनें व आशुलिपि में लिखें)' : '▶ Start Dictation (listen & take shorthand)'}</button>
        <button onClick={skipDictation} className="px-3 py-2 rounded-lg border border-[#C9DCEC] text-[#102A43] text-sm font-bold">{hi ? 'डिक्टेशन छोड़कर ट्रांसक्रिप्शन अभ्यास' : 'Skip dictation, practise transcription'}</button>
      </div>
    )}
    {phase === 'dictation' && (
      <div className="space-y-3">
        <p className="rounded-xl bg-[#EFF5FB] p-4 text-[#3D4A57] font-bold">{hi ? 'डिक्टेशन चल रहा है… आशुलिपि में लिखते रहें। समाप्त होते ही ट्रांसक्रिप्शन टाइमर स्वतः शुरू होगा।' : 'Dictation playing… keep taking shorthand. The transcription timer starts automatically when it ends.'}</p>
        <button onClick={skipDictation} className="px-3 py-2 rounded-lg border border-[#C9DCEC] text-[#102A43] text-sm font-bold">{hi ? 'डिक्टेशन समाप्त करें, ट्रांसक्रिप्शन शुरू करें' : 'End dictation, start transcription'}</button>
      </div>
    )}
    {(phase === 'transcribe' || phase === 'done') && (
      <>
        <textarea disabled={phase === 'done'} rows={10} className={inp}
          placeholder={hi ? 'अपनी आशुलिपि से यहाँ ट्रांसक्रिप्शन टाइप करें…' : 'Type your transcription from your shorthand notes here…'}
          value={text} onChange={(e) => setText(e.target.value)} />
        <p className="text-[#102A43] font-bold tabular-nums">
          {hi ? 'टाइप किए शब्द' : 'Words typed'}: {typedWords.length} / {words.length} • {hi ? 'त्रुटियाँ (शब्द-वार)' : 'Errors (word-wise)'}: {errors} • {hi ? 'त्रुटि प्रतिशत' : 'Error %'}: {errorPct.toFixed(1)}% • {hi ? 'शुद्धता' : 'Accuracy'}: {accuracy.toFixed(1)}%
        </p>
      </>
    )}
    {phase === 'done' && (
      <p className="rounded-xl p-4 font-bold bg-[#EFF5FB] text-[#102A43]">
        {hi
          ? `अभ्यास पूर्ण: ${typedWords.length}/${words.length} शब्द, त्रुटि ${errorPct.toFixed(1)}%, शुद्धता ${accuracy.toFixed(1)}%। अंतिम अर्हक मानक SSC तय करता है — रोज़ डिक्टेशन अभ्यास करें और फिर प्रयास करें।`
          : `Practice complete: ${typedWords.length}/${words.length} words, errors ${errorPct.toFixed(1)}%, accuracy ${accuracy.toFixed(1)}%. SSC fixes the final qualifying standard — practise dictation daily and try again.`}
      </p>
    )}
    {showPassage && <p className="rounded-xl bg-[#EFF5FB] p-4 text-[#3D4A57] leading-relaxed" aria-label="Dictation passage">{passage}</p>}
    <div className="flex flex-wrap gap-2">
      {phase === 'transcribe' && <button onClick={() => setPhase('done')} className="px-3 py-2 rounded-lg bg-[#C24E0A] text-white text-sm font-bold">{hi ? 'जमा करें और परिणाम देखें' : 'Submit and see result'}</button>}
      <button onClick={() => setShowPassage((v) => !v)} className="px-3 py-2 rounded-lg border border-[#C9DCEC] text-[#102A43] text-sm font-bold">{showPassage ? (hi ? 'गद्यांश छिपाएँ' : 'Hide passage') : (hi ? 'गद्यांश देखें (जाँच हेतु)' : 'Reveal passage (to check)')}</button>
      <button onClick={() => reset()} className="px-3 py-2 rounded-lg border border-[#C9DCEC] text-[#102A43] text-sm font-bold">{hi ? 'पुनः प्रयास करें' : 'Try again'}</button>
      <button onClick={() => nav('ssc-stenographer')} className="px-3 py-2 rounded-lg border border-[#C9DCEC] text-[#102A43] text-sm font-bold">{hi ? 'SSC Stenographer मॉक टेस्ट' : 'SSC Stenographer Mock Tests'}</button>
    </div>
  </div><Cta nav={nav} lang={lang} path="/tools/ssc-stenographer-skill-test" shareText={`My SSC Stenographer dictation practice (Grade ${preset.grade}, ${preset.wpm} wpm): ${accuracy.toFixed(1)}% transcription accuracy. Practise free without logging in:`} /></div>;
}
function Hub({lang,nav}) {
  const hi = lang==='hi';
  return <div className="space-y-5">
    <div className="grid sm:grid-cols-2 gap-3">{TOOLS.map(([route,en,hiTitle,enDesc,hiDesc])=>
      <button key={route} onClick={()=>nav(hi?`hi/${route}`:route)} className="text-left rounded-2xl border border-[#E3EAF2] dark:border-[#252B3B] bg-white dark:bg-[#141822] shadow-[0_4px_18px_rgba(16,42,67,0.06)] p-5 hover:border-[#C24E0A]">
        <p className="font-black text-[#102A43] text-lg">{hi?hiTitle:en}</p><p className="text-sm text-[#3D4A57] mt-1">{hi?hiDesc:enDesc}</p>
        <p className="text-[#B34A08] font-bold text-sm mt-2">{hi?'मुफ़्त टूल खोलें →':'Open free tool →'}</p></button>)}
    </div>
    <div className={card}><h2 className="font-black text-[#102A43]">{hi?'अन्य मुफ़्त टूल्स':'More free tools'}</h2>
      <div className="flex flex-wrap gap-2">{[['tools/rrb-answer-key-calculator','Answer Key Checker'],['tools/alp-cbat-psycho-test','CBAT Simulator'],['tools/rrb-photo-signature-resizer','Photo Resizer'],['tools/rrb-admit-card-links','Admit Card Links'],['tools/rrb-ntpc-post-preference-generator','NTPC Post Preference'],['daily-quiz','Daily Quiz']].map(([r,l])=>
      <button key={r} onClick={()=>nav(r)} className="px-3 py-2 rounded-lg border border-[#C9DCEC] text-[#3D4A57] text-sm font-bold">{l}</button>)}</div>
    </div>
    <Cta nav={nav} lang={lang} path="/tools/free-railway-tools" shareText="Free tools for railway exam preparation — eligibility, salary, marks, zone finder and typing test, all without logging in:" />
  </div>;
}
const TITLES={
 'tools/free-railway-tools':['Free Railway Tools','मुफ़्त रेलवे टूल्स'],'tools/railway-eligibility-checker':['Railway Eligibility Checker','रेलवे पात्रता जाँच'],
 'tools/railway-salary-calculator':['Railway Salary Calculator','रेलवे वेतन कैलकुलेटर'],'tools/railway-marks-normalisation-calculator':['Marks & Normalisation Calculator','अंक और नॉर्मलाइज़ेशन कैलकुलेटर'],
 'tools/rrb-zone-finder':['RRB Zone Finder','अपना RRB ज़ोन खोजें'],'tools/railway-typing-test':['Railway Typing Test + CBAT','रेलवे टाइपिंग टेस्ट + CBAT'],'tools/ssc-cgl-dest-typing-test':['SSC CGL Tier-II DEST Typing Practice','SSC CGL Tier-II DEST टाइपिंग अभ्यास'],'tools/ssc-chsl-typing-test':['SSC CHSL Tier-II Typing / Skill Practice','SSC CHSL Tier-II टाइपिंग / स्किल अभ्यास'],'tools/ssc-stenographer-skill-test':['SSC Stenographer Dictation Skill Tool','SSC Stenographer डिक्टेशन स्किल टूल'],'tools/ssc-jht-descriptive-practice':['SSC JHT Paper-II Descriptive Practice','SSC JHT Paper-II Descriptive अभ्यास'],
 'contribute':['Improve Questions, Earn Points','प्रश्न सुधारें, पॉइंट अर्जित करें'],'open-question-bank':['Open Question Bank','खुला प्रश्न बैंक']};
export default function FreeToolsContributionView({routeKey,onNavigateTab,onOpenAuth}) {
  const lang=String(routeKey).startsWith('hi/')?'hi':'en';
  const hi = lang==='hi';
  const key=String(routeKey).replace(/^hi\//,'');
  const nav=(r)=>{ onNavigateTab && onNavigateTab(r,''); window.scrollTo({top:0,behavior:'smooth'}); };
  const title=(TITLES[key]||TITLES['tools/free-railway-tools'])[hi?1:0];
  return <main className="max-w-5xl mx-auto px-4 sm:px-6 py-8 space-y-6">
    <header className="space-y-2">
      <p className="text-xs font-bold tracking-wider text-[#B34A08]">RAILWAYPREP PRO • {hi?'मुफ़्त टूल • लॉगिन आवश्यक नहीं':'FREE TOOL • NO LOGIN REQUIRED'}</p>
      <h1 className="text-3xl sm:text-4xl font-black text-[#102A43]">{title}</h1>
      <p className="text-[#3D4A57] text-sm">{hi?'अंतिम अद्यतन':'Last updated'}: {UPDATED} • Hindi + English • <button className="underline text-[#B34A08] font-bold" onClick={()=>nav(hi?key:`hi/${key}`)}>{hi?'View in English':'हिंदी में देखें'}</button></p>
    </header>
    {key==='tools/free-railway-tools' && <Hub lang={lang} nav={nav} />}
    {key==='tools/railway-eligibility-checker' && <Eligibility lang={lang} nav={nav} />}
    {key==='tools/railway-salary-calculator' && <Salary lang={lang} nav={nav} />}
    {key==='tools/railway-marks-normalisation-calculator' && <Marks lang={lang} nav={nav} />}
    {key==='tools/rrb-zone-finder' && <Zone lang={lang} nav={nav} />}
    {key==='tools/railway-typing-test' && <Typing lang={lang} nav={nav} />}
    {key==='tools/ssc-cgl-dest-typing-test' && <DestTyping lang={lang} nav={nav} />}
    {key==='tools/ssc-chsl-typing-test' && <ChslTyping lang={lang} nav={nav} />}
    {key==='tools/ssc-stenographer-skill-test' && <StenoSkill lang={lang} nav={nav} />}
    {key==='tools/ssc-jht-descriptive-practice' && <SscJhtDescriptiveToolView onBack={() => nav('ssc-jht')} />}
    {key==='tools/ssc-dp-head-constable-skill-test' && <SscDpHcSkillToolView onBack={() => nav('ssc-delhi-police-head-constable')} />}
    {key==='contribute' && <Contribute lang={lang} nav={nav} onOpenAuth={onOpenAuth} />}
    {key==='open-question-bank' && <OpenBank lang={lang} nav={nav} />}
    <ToolSeoSection routeKey={routeKey} />
  </main>;
}
